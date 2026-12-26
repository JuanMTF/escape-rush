/**
 * Vista del personaje (S03b): el GLB de Tavi con sus animaciones.
 *
 * Es PRESENTACIÓN pura: no decide nada, solo copia el estado que le da el
 * controlador y elige la animación que toca (`animaciones.ts`, lógica
 * probada con Vitest). Si el GLB no se puede cargar, se queda la cápsula
 * provisional de la S03: el juego nunca se queda sin personaje.
 *
 * La colisión NO vive aquí: Rapier sigue usando su propia cápsula
 * (`controlador.ts`), igual que antes (AGENTS.md §9).
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CONFIG } from '../config';
import { animacionDe, type NombreAnimacion } from './animaciones';
import type { EstadoJugador } from './controlador';

/** Lo que necesita el bucle para dibujar al personaje. */
export interface VistaJugador {
  /** Grupo que se añade a la escena (en los PIES del cuerpo). */
  grupo: THREE.Group;
  /** Coloca el grupo donde está el cuerpo (posición y giro) y elige pose. */
  sincronizar: (estado: EstadoJugador) => void;
  /** Avanza las animaciones con el tiempo real del fotograma. */
  paso: (dt: number) => void;
}

/** Ruta relativa a la página (funciona con `base: "./"` en GitHub Pages). */
const RUTA_TAVI = 'modelos/tavi.glb';

/** Fundido entre animaciones, en segundos: ni corto (tirones) ni largo. */
const DIFUMINADO = 0.15;

/** Color de acento de la cápsula de respaldo (D016). */
const COLOR_ACENTO = 0xff4d6d;
/** Color base de la cápsula de respaldo: crema, como la caliza (D016). */
const COLOR_CUERPO = 0xf5e7c8;

/**
 * Crea la vista del personaje.
 *
 * Es ASÍNCRONA a propósito: el GLB se lee de disco antes de arrancar el
 * bucle, así el primer fotograma (el que espera la herramienta de
 * captura) ya sale con Tavi en el sitio.
 *
 * @throws solo si algo distinto del modelo falla; el modelo ausente o
 * roto cae a la cápsula con un aviso en consola.
 */
export async function crearVistaJugador(): Promise<VistaJugador> {
  const grupo = new THREE.Group();

  let mezclador: THREE.AnimationMixer | null = null;
  let acciones = new Map<string, THREE.AnimationAction>();
  let actual: NombreAnimacion | null = null;

  try {
    const gltf = await new GLTFLoader().loadAsync(RUTA_TAVI);
    if (gltf.animations.length === 0) {
      throw new Error('El GLB no trae animaciones');
    }
    grupo.add(prepararTavi(gltf.scene));

    mezclador = new THREE.AnimationMixer(gltf.scene);
    acciones = new Map(
      gltf.animations.map((clip) => [clip.name, mezclador!.clipAction(clip)]),
    );
  } catch (error) {
    // Sin Tavi sigue habiendo juego: se dibuja la cápsula de la S03 y
    // se avisa (aviso, no error: la captura sigue en verde).
    console.warn(
      `No se pudo cargar "${RUTA_TAVI}": se usa la cápsula provisional. ` +
        `¿Falta regenerarlo con blender --background --factory-startup ` +
        `--python herramientas/personaje_glb.py? (${String(error)})`,
    );
    grupo.add(crearCapsula());
  }

  /**
   * Cambia de animación con fundido. Si al GLB le falta la que toca, se
   * queda la anterior: mejor una pose rara que un personaje congelado.
   */
  const cambiarA = (nombre: NombreAnimacion): void => {
    if (mezclador === null || nombre === actual) return;
    const nueva = acciones.get(nombre);
    if (nueva === undefined) return;
    if (actual !== null) {
      acciones.get(actual)?.fadeOut(DIFUMINADO);
    }
    nueva.reset().fadeIn(DIFUMINADO).play();
    actual = nombre;
  };

  return {
    grupo,
    sincronizar: (estado: EstadoJugador): void => {
      grupo.position.set(
        estado.posicion.x,
        estado.posicion.y,
        estado.posicion.z,
      );
      // Con rotation.y = giro, el +Z local apunta a (sin giro, 0, cos giro),
      // que es exactamente el "adelante" que usa el controlador. Tavi
      // exporta mirando a −Y en Blender, que glTF convierte en +Z.
      grupo.rotation.y = estado.giro;
      cambiarA(animacionDe(estado));
    },
    paso: (dt: number): void => {
      mezclador?.update(dt);
    },
  };
}

/**
 * Pone el GLB en forma para el juego: los pies en el origen del grupo
 * (como la cápsula, `sincronizar` pone el grupo en los pies del cuerpo)
 * y la altura ajustada a `CONFIG.alturaJugador`.
 *
 * Medir aquí en vez de fiarse de la medida de Blender hace que el
 * modelo aguante cualquier cambio de escala en el modelado.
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
      malla.castShadow = true;
      malla.receiveShadow = true;
    }
  });
  return contenido;
}

/**
 * Cápsula provisional (S03): se dibuja solo si el GLB no está. Total =
 * alturaJugador (cilindro + las dos tapas esféricas), en los pies del
 * grupo, con franja y nariz para leer el giro.
 */
function crearCapsula(): THREE.Group {
  const grupo = new THREE.Group();
  const radio = CONFIG.radioJugador;

  const materialCuerpo = new THREE.MeshStandardMaterial({
    color: COLOR_CUERPO,
    roughness: 0.9,
  });
  const materialAcento = new THREE.MeshStandardMaterial({
    color: COLOR_ACENTO,
    roughness: 0.6,
  });

  // La geometría nace centrada en el origen: se sube a la mitad para
  // que el GRUPO quede en los pies.
  const cuerpo = new THREE.Mesh(
    new THREE.CapsuleGeometry(radio, CONFIG.alturaJugador - 2 * radio, 6, 16),
    materialCuerpo,
  );
  cuerpo.position.y = CONFIG.alturaJugador / 2;
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  grupo.add(cuerpo);

  // Franja horizontal: se ve de lejos y al girar se entiende el giro.
  const franja = new THREE.Mesh(
    new THREE.TorusGeometry(radio * 1.04, 0.05, 8, 24),
    materialAcento,
  );
  franja.rotation.x = Math.PI / 2;
  franja.position.y = CONFIG.alturaJugador * 0.62;
  grupo.add(franja);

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
