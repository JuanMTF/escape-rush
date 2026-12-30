/**
 * Vista del personaje (S03b): el GLB de Tavi con sus animaciones.
 *
 * Es PRESENTACIÓN pura: no decide nada, solo dibuja el estado que le da el
 * controlador y elige el clip con `animaciones.ts` (lógica testeable).
 * La colisión sigue siendo la cápsula de Rapier: este módulo no la toca.
 *
 * Si el GLB no está o falla al cargar, se queda la cápsula provisional y
 * se avisa en consola: el juego nunca se queda sin personaje.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CONFIG } from '../config';
import {
  ANIMACION_INICIAL,
  siguienteAnimacion,
  type EstadoAnimacion,
} from './animaciones';
import type { EstadoJugador } from './controlador';

/** Lo que necesita el bucle para dibujar al personaje. */
export interface VistaJugador {
  /** Grupo que se añade a la escena. */
  grupo: THREE.Group;
  /**
   * Coloca el grupo donde está el cuerpo y actualiza la animación.
   *
   * @param estado posición (pies), giro y velocidad del cuerpo
   * @param dtFotograma tiempo real del fotograma en segundos (0 al
   *   situarlo la primera vez); mueve el mezclador de animaciones
   */
  sincronizar: (estado: EstadoJugador, dtFotograma?: number) => void;
}

/** Ruta del modelo: se sirve desde `public/` (igual que los del nivel). */
const RUTA_TAVI = 'modelos/tavi.glb';
/** Color de acento de la cápsula provisional (destaca sobre la piedra). */
const COLOR_ACENTO = 0xff4d6d;
/** Color base de la cápsula provisional (crema, como la caliza). */
const COLOR_CUERPO = 0xf5e7c8;
/** Clips que solo se ven UNA vez (si no, saltar y aterrizar en bucle). */
const CLIPS_UNA_VEZ = new Set(['saltar', 'aterrizar']);

/** GLB ya preparado: objeto para la escena y sus clips de animación. */
interface TaviCargado {
  objeto: THREE.Object3D;
  animaciones: THREE.AnimationClip[];
}

/**
 * Descarga Tavi. Si falta el fichero o está roto devuelve `null` y la
 * vista se queda con la cápsula: se avisa en consola pero el juego sigue.
 */
async function cargarTavi(): Promise<TaviCargado | null> {
  try {
    const gltf = await new GLTFLoader().loadAsync(RUTA_TAVI);
    return { objeto: prepararTavi(gltf.scene), animaciones: gltf.animations };
  } catch (error) {
    console.warn(
      `No se pudo cargar ${RUTA_TAVI}: se usará la cápsula provisional. ` +
        'Genéralo con blender --background --factory-startup ' +
        '--python herramientas/personaje_glb.py',
      error,
    );
    return null;
  }
}

/**
 * Recorta una geometría a `maxVertices` vértices: conserva los primeros
 * vértices y los índices que apunten a ellos. Sirve para los GLB de
 * prueba que trae muchas más de las que el juego necesita.
 */
function reducirMalla(malla: THREE.Mesh, maxVertices: number): void {
  const geo = malla.geometry as THREE.BufferGeometry;
  const pos = geo.getAttribute('position');
  if (pos === null || pos.count <= maxVertices) return;

  const nuevoPos = new THREE.Float32BufferAttribute(maxVertices, 3);
  for (let i = 0; i < maxVertices; i++) {
    nuevoPos.setXYZ(i, pos.getX(i), pos.getY(i), pos.getZ(i));
  }
  geo.setAttribute('position', nuevoPos);

  const idx = geo.getAttribute('index');
  if (idx !== null) {
    const nuevosIndices: number[] = [];
    for (let i = 0; i < idx.count; i++) {
      const v = idx.getX(i);
      if (v < maxVertices) nuevosIndices.push(v);
    }
    geo.setIndex(nuevosIndices);
  }
  geo.computeVertexNormals();
}

/**
 * Pone el GLB en forma para el juego (fusión de las dos ramas de la
 * S03b): los pies en el origen del grupo y la altura ajustada a
 * `CONFIG.alturaJugador`.
 *
 * Medir aquí en vez de fiarse de la medida de Blender hace que el
 * modelo aguante cualquier cambio de escala en el modelado. Si el GLB
 * ya viene perfecto, es un no-op.
 *
 * De paso quedan las sombras en todas las mallas (el resto del nivel,
 * igual).
 */
function prepararTavi(escena: THREE.Object3D): THREE.Group {
  escena.updateWorldMatrix(true, true);
  const caja = new THREE.Box3().setFromObject(escena);
  const centro = caja.getCenter(new THREE.Vector3());
  const alto = caja.getSize(new THREE.Vector3()).y;
  // Escala ANTES de calcular el desplazamiento: el desplazamiento se
  // aplica en el padre y no lo escala nadie (por eso va multiplicada).
  const escala = alto > 0 ? CONFIG.alturaJugador / alto : 1;

  const contenido = new THREE.Group();
  escena.position.set(
    -escala * centro.x,
    -escala * caja.min.y,
    -escala * centro.z,
  );
  escena.scale.setScalar(escala);
  contenido.add(escena);

  escena.traverse((nodo) => {
    const malla = nodo as THREE.Mesh;
    if (malla.isMesh) {
      // El GLB de prueba no trae texturas: se le asigna un material con
      // la textura de Isabela (vista frontal) para que el personaje sea
      // visible y con aspecto.
      const materialActual = malla.material;
      const sinTextura =
        materialActual === undefined ||
        (Array.isArray(materialActual)
          ? materialActual.every(
              (m) => (m as THREE.MeshStandardMaterial).map === undefined,
            )
          : (materialActual as THREE.MeshStandardMaterial).map === undefined);
      if (sinTextura) {
        const textura = new THREE.TextureLoader().load('texturas/isabela.png');
        malla.material = new THREE.MeshStandardMaterial({
          map: textura,
          roughness: 0.8,
          metalness: 0,
        });
      }
      // El GLB de prueba trae ~415k vértices: se recorta para el juego.
      reducirMalla(malla, CONFIG.maxVerticesMallaPrueba);
      malla.castShadow = true;
      malla.receiveShadow = true;
    }
  });
  return contenido;
}

/** Coloca el grupo en los pies del cuerpo con su giro (igual que antes). */
function colocar(grupo: THREE.Group, estado: EstadoJugador): void {
  grupo.position.set(estado.posicion.x, estado.posicion.y, estado.posicion.z);
  // Con rotation.y = giro, el +Z local apunta a (sin giro, 0, cos giro),
  // que es exactamente el "adelante" que usa el controlador.
  grupo.rotation.y = estado.giro;
}

/** Monta el mezclador y devuelve la vista que cambia de clip al volar. */
function crearVistaAnimada(
  grupo: THREE.Group,
  tavi: TaviCargado,
): VistaJugador {
  const mezclador = new THREE.AnimationMixer(tavi.objeto);
  const acciones = new Map<string, THREE.AnimationAction>();

  for (const clip of tavi.animaciones) {
    const accion = mezclador.clipAction(clip);
    if (CLIPS_UNA_VEZ.has(clip.name)) {
      // Sin bucle: «saltar» y «aterrizar» se ven una vez y se quedan en
      // su último fotograma hasta que el estado pide otro clip.
      accion.setLoop(THREE.LoopOnce, 1);
      accion.clampWhenFinished = true;
    }
    acciones.set(clip.name, accion);
  }

  let animacion: EstadoAnimacion = ANIMACION_INICIAL;
  let clipActual: string | null = null;
  let accionPrevia: THREE.AnimationAction | null = null;

  /** Pasa al clip nuevo con un fundido corto (evita el "teletransporte"). */
  const reproducir = (nombre: string): void => {
    const nueva = acciones.get(nombre);
    if (nueva === undefined || nueva === accionPrevia) return;
    // `saltar`/`aterrizar` ya se vieron: `reset` los rebobina para el
    // próximo salto o aterrizaje.
    nueva.reset().fadeIn(CONFIG.duracionMezclaAnimacion).play();
    accionPrevia?.fadeOut(CONFIG.duracionMezclaAnimacion);
    accionPrevia = nueva;
    clipActual = nombre;
  };

  reproducir(ANIMACION_INICIAL.clip);

  return {
    grupo,
    sincronizar: (estado: EstadoJugador, dtFotograma = 0): void => {
      colocar(grupo, estado);
      animacion = siguienteAnimacion(animacion, estado, dtFotograma);
      if (animacion.clip !== clipActual) {
        reproducir(animacion.clip);
      }
      mezclador.update(dtFotograma);
    },
  };
}

/** La cápsula provisional: se queda solo si el GLB no se puede cargar. */
function capsulaProvisional(): THREE.Group {
  const grupo = new THREE.Group();
  const radio = CONFIG.radioJugador;

  const materialCuerpo = new THREE.MeshStandardMaterial({
    color: COLOR_CUERPO,
    roughness: 0.8,
  });
  const materialAcento = new THREE.MeshStandardMaterial({
    color: COLOR_ACENTO,
    roughness: 0.5,
  });

  // PIES en el origen: así `sincronizar` solo copia la posición del cuerpo.
  const cuerpo = new THREE.Mesh(
    new THREE.CapsuleGeometry(radio, CONFIG.alturaJugador - 2 * radio, 4, 12),
    materialCuerpo,
  );
  cuerpo.position.y = CONFIG.alturaJugador / 2;
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  grupo.add(cuerpo);

  // Nariz: un bulto en la cara delantera (+Z local) para saber hacia
  // dónde mira el cuerpo cuando está quieto.
  const nariz = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.12, 0.12),
    materialAcento,
  );
  nariz.position.set(0, CONFIG.alturaJugador * 0.76, radio * 0.92);
  grupo.add(nariz);

  return grupo;
}

/**
 * Crea la vista del personaje. Es ASÍNCRONA: leer el GLB de disco tarda
 * (como los modelos del nivel en `mapa/cargador.ts`).
 */
export async function crearVistaJugador(): Promise<VistaJugador> {
  const grupo = new THREE.Group();
  const tavi = await cargarTavi();

  if (tavi === null) {
    grupo.add(capsulaProvisional());
    return {
      grupo,
      sincronizar: (estado: EstadoJugador): void => colocar(grupo, estado),
    };
  }

  grupo.add(tavi.objeto);
  return crearVistaAnimada(grupo, tavi);
}
