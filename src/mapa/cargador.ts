import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as clonarEsqueleto } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { CONFIG } from '../config';
import { crearMarca, OPACIDAD_AVISO } from './marcadores';
import { MODELOS, type IdModelo } from './modelos';
import {
  crearPaseo,
  pasear,
  type EstadoPaseo,
  type PaseoDibujado,
} from './paseo';
import { avisoEn, parpadeoEn, posicionEn, rodaduraEn } from './trayectorias';
import { TEXTURAS } from './texturas';
import type { Caja, Movimiento, Nivel, Punto3 } from './tipos';

/**
 * El cargador: la ÚNICA función que convierte datos en mallas.
 *
 * Recibe un `Nivel` (números) y devuelve un grupo de three.js listo para
 * añadir a la escena. Así el motor no sabe nada del templo: el nivel 2
 * será otro fichero de datos y este fichero no se toca (AGENTS.md §4).
 */
export interface NivelDibujado {
  /** Grupo con todo el nivel dentro, listo para `escena.add(...)`. */
  grupo: THREE.Group;
  /**
   * Coloca los obstáculos en su sitio a los `segundos` indicados.
   * Se llama una vez por fotograma con el reloj de la lógica.
   */
  animar: (segundos: number) => void;
  /**
   * Estados de paseo de los NPCs, con el MISMO objeto que `animar`
   * muta al dibujarlos. Los lee `fisica/npcs.ts` en cada paso fijo para
   * colocar sus colisiones: una sola fuente de posición = choque e
   * imagen siempre juntos.
   */
  paseos: readonly PaseoDibujado[];
}

/**
 * Caja de 1×1×1 que se escala a cada medida. Compartir la geometría
 * entre todos los bloques ahorra memoria y hace más rápido el dibujado
 * (presupuesto de llamadas en AGENTS.md §6). Las cajas texturizadas NO
 * la usan: necesitan su propia geometría, con las UV en metros (abajo).
 */
const geometriaCaja = new THREE.BoxGeometry(1, 1, 1);

/** Vector reutilizable al animar: no se crean objetos en cada fotograma. */
const ejeGiro = new THREE.Vector3();

/** Un material por combinación de color y textura. */
const materiales = new Map<string, THREE.MeshStandardMaterial>();

/** Texturas ya pedidas al navegador: una por fichero, compartida. */
const texturasCargadas = new Map<string, THREE.Texture>();

function cargarTextura(archivo: string): THREE.Texture {
  const existente = texturasCargadas.get(archivo);
  if (existente !== undefined) return existente;

  // Ruta relativa a la página: funciona con `base: "./"` (GitHub Pages).
  const nueva = new THREE.TextureLoader().load(`texturas/${archivo}`);
  nueva.wrapS = THREE.RepeatWrapping;
  nueva.wrapT = THREE.RepeatWrapping;
  nueva.colorSpace = THREE.SRGBColorSpace;
  texturasCargadas.set(archivo, nueva);
  return nueva;
}

function materialPara(datos: Caja): THREE.MeshStandardMaterial {
  const textura =
    datos.textura === undefined ? undefined : TEXTURAS[datos.textura];
  const clave = `${datos.color}|${textura?.archivo ?? ''}`;
  const existente = materiales.get(clave);
  if (existente !== undefined) return existente;

  // Con textura el color del dato no se usa: la imagen ya trae los suyos
  // y multiplicarla por el color la oscurecería.
  const nuevo = new THREE.MeshStandardMaterial({
    color: textura === undefined ? datos.color : 0xffffff,
    roughness: 0.9,
    metalness: 0,
    map: textura === undefined ? undefined : cargarTextura(textura.archivo),
  });
  materiales.set(clave, nuevo);
  return nuevo;
}

/** Geometrías texturizadas ya preparadas, una por tamaño de caja. */
const geometriasTexturadas = new Map<string, THREE.BoxGeometry>();

/** Geometrías estiradas ya preparadas, una por tamaño de caja. */
const geometriasEstiradas = new Map<string, THREE.BoxGeometry>();

/**
 * Caja del tamaño exacto con las UV de 0 a 1 en cada cara: la imagen se
 * estira a la pieza entera en vez de repetirse. Es lo que quieren las
 * fachadas (carteles, ventanas, puertas...): un cartel debe salir entero
 * y con sus letras de lado a lado, sin que se corte por el metro.
 *
 * `BoxGeometry` ya trae las UV de 0 a 1 en cada cara, así que aquí solo
 * hay que darle el tamaño (la texturizada de arriba es la que hay que
 * recalcular). Se exporta para poder probarlo con Vitest (sin navegador).
 */
export function geometriaEstirada(tamaño: Punto3): THREE.BoxGeometry {
  const clave = `${tamaño.x}|${tamaño.y}|${tamaño.z}`;
  const existente = geometriasEstiradas.get(clave);
  if (existente !== undefined) return existente;

  const geometria = new THREE.BoxGeometry(tamaño.x, tamaño.y, tamaño.z);
  geometriasEstiradas.set(clave, geometria);
  return geometria;
}

/**
 * Caja del tamaño exacto con las UV escaladas a METROS.
 *
 * `BoxGeometry` da a cada cara UV de 0 a 1: si la textura se repite igual
 * en todas, una losa de 34 m y un muro de 1 m tendrían sillares de
 * tamaños distintos. Aquí se multiplica cada cara por sus metros para que
 * las piedras midan lo mismo en todo el nivel.
 *
 * Orden de caras de `BoxGeometry`: +X, −X, +Y, −Y, +Z, −Z;4 vértices
 * cada una. Se exporta para poder probarlo con Vitest (sin navegador).
 */
export function geometriaTexturada(
  tamaño: Punto3,
  metros: number,
): THREE.BoxGeometry {
  const clave = `${tamaño.x}|${tamaño.y}|${tamaño.z}|${metros}`;
  const existente = geometriasTexturadas.get(clave);
  if (existente !== undefined) return existente;

  const geometria = new THREE.BoxGeometry(tamaño.x, tamaño.y, tamaño.z);
  const uv = geometria.getAttribute('uv') as THREE.BufferAttribute;
  const caras: [number, number][] = [
    [tamaño.z, tamaño.y], // +X: u recorre z, v recorre y
    [tamaño.z, tamaño.y], // −X
    [tamaño.x, tamaño.z], // +Y (suelo): u recorre x, v recorre z
    [tamaño.x, tamaño.z], // −Y
    [tamaño.x, tamaño.y], // +Z (muro): u recorre x, v recorre y
    [tamaño.x, tamaño.y], // −Z
  ];
  caras.forEach(([anchoCara, altoCara], indice) => {
    for (let vertice = indice * 4; vertice < indice * 4 + 4; vertice += 1) {
      uv.setXY(
        vertice,
        uv.getX(vertice) * (anchoCara / metros),
        uv.getY(vertice) * (altoCara / metros),
      );
    }
  });
  uv.needsUpdate = true;

  geometriasTexturadas.set(clave, geometria);
  return geometria;
}

/** Convierte una caja de datos en una malla colocada y con sombras. */
function crearMalla(datos: Caja, modelos: ModelosCargados): THREE.Object3D {
  if (datos.modelo !== undefined) return crearModelo(datos, modelos);

  const textura =
    datos.textura === undefined ? undefined : TEXTURAS[datos.textura];
  const geometria =
    textura === undefined
      ? geometriaCaja
      : textura.estirada === true
        ? geometriaEstirada(datos.tamaño)
        : geometriaTexturada(datos.tamaño, textura.metros);
  const malla = new THREE.Mesh(geometria, materialPara(datos));
  malla.name = datos.id;
  malla.position.set(datos.posicion.x, datos.posicion.y, datos.posicion.z);
  // Las dos texturizadas ya vienen con su tamaño; la plana se estira con
  // la escala (comparte la geometría de 1×1×1 con todas las demás).
  if (textura === undefined) {
    malla.scale.set(datos.tamaño.x, datos.tamaño.y, datos.tamaño.z);
  }
  malla.castShadow = true;
  malla.receiveShadow = true;
  return malla;
}

/**
 * Modelo GLB ya preparado: una plantilla que se CLONA por cada pieza del
 * nivel (clonar comparte geometría y material, así que diez rocas cuestan
 * lo mismo que una).
 */
export interface ModeloCargado {
  /** Plantilla centrada en el origen, lista para `clone()`. */
  objeto: THREE.Object3D;
  /** Altura del GLB en metros: el cargador escala hasta `tamaño.y`. */
  altura: number;
  /**
   * Clips que trae el GLB (`reposo`, `caminar`...); vacío si el modelo
   * no se anima. Los usan los NPCs paseando para elegir su clip.
   */
  animaciones: THREE.AnimationClip[];
}

/** Lo que `construirNivel` necesita saber de los modelos del nivel. */
export type ModelosCargados = ReadonlyMap<IdModelo, ModeloCargado>;

/**
 * Pone un GLB en forma para el juego: lo centra en el origen (la
 * convención del nivel es que `posicion` es el CENTRO de la pieza) y
 * mide su altura para poder escalarlo después.
 */
function prepararModelo(
  escena: THREE.Object3D,
  animaciones: THREE.AnimationClip[],
): ModeloCargado {
  escena.updateWorldMatrix(true, true);
  const caja = new THREE.Box3().setFromObject(escena);
  const centro = caja.getCenter(new THREE.Vector3());

  // Un grupo intermedio: así el centrado no se mezcla con la jerarquía
  // que trae el GLB y clonar sigue funcionando igual.
  const plantilla = new THREE.Group();
  escena.position.sub(centro);
  plantilla.add(escena);

  return {
    objeto: plantilla,
    altura: caja.getSize(new THREE.Vector3()).y,
    animaciones,
  };
}

/**
 * Descarga todos los modelos del catálogo. Es ASÍNCRONA a propósito:
 * leer un GLB de disco tarda, y el resto del juego es síncrono.
 *
 * @throws si falta un fichero (por ejemplo, si aún no se ha ejecutado
 * `herramientas/modelos.py`).
 */
export async function cargarModelos(): Promise<ModelosCargados> {
  const cargador = new GLTFLoader();
  const modelos = new Map<IdModelo, ModeloCargado>();

  for (const id of Object.keys(MODELOS) as IdModelo[]) {
    const archivo = MODELOS[id].archivo;
    try {
      const gltf = await cargador.loadAsync(`modelos/${archivo}`);
      modelos.set(id, prepararModelo(gltf.scene, gltf.animations));
    } catch (error) {
      throw new Error(
        `No se pudo cargar el modelo "${archivo}". ` +
          '¿Falta generarlo con blender --background --factory-startup ' +
          `--python herramientas/modelos.py? (${String(error)})`,
        { cause: error },
      );
    }
  }

  return modelos;
}

/**
 * Prepara la rodadura de una pieza que rueda (petición del usuario
 * 2026-12-21: "las rocas que van por el suelo deben rodar, no
 * arrastrarse").
 *
 * El radio es la MITAD DE LA ALTURA: el centro de la caja está a esa
 * altura sobre el suelo, así que girando a esa velocidad la roca apoya
 * sin hundirse ni flotar. `base` guarda la postura inicial (rotacionY)
 * para poder recomponerla después de cada giro de rodadura.
 */
function rodaduraDe(
  datos: Caja,
  malla: THREE.Object3D,
): { base: THREE.Quaternion; radio: number } | null {
  const movimiento = datos.movimiento;
  if (movimiento?.tipo !== 'recorrido' || movimiento.rodar !== true)
    return null;
  return { base: malla.quaternion.clone(), radio: datos.tamaño.y / 2 };
}

/** Clona el modelo, lo escala a la medida del dato y lo coloca. */
function crearModelo(datos: Caja, modelos: ModelosCargados): THREE.Object3D {
  const id = datos.modelo;
  if (id === undefined) {
    throw new Error(`La pieza "${datos.id}" llegó a crearModelo sin modelo`);
  }
  const plantilla = modelos.get(id);
  if (plantilla === undefined || plantilla.altura <= 0) {
    throw new Error(
      `La pieza "${datos.id}" pide el modelo "${id}", que no se cargó`,
    );
  }

  // Un modelo con rig y clips (los NPCs) NO se puede clonar a pelo:
  // `Object3D.clone()` deja los SkinnedMesh apuntando al esqueleto de la
  // plantilla, y al animar uno se moverían todos a la vez (AGENTS §9:
  // clonar con `SkeletonUtils.clone()`). Los modelos sin animación se
  // clonan a pelo, que es más barato y no tiene esqueleto que repartir.
  const instancia =
    plantilla.animaciones.length > 0
      ? clonarEsqueleto(plantilla.objeto)
      : plantilla.objeto.clone();
  instancia.name = datos.id;
  // La altura manda (por eso está en tamaño.y); el ancho lo fija la malla.
  instancia.scale.setScalar(datos.tamaño.y / plantilla.altura);
  instancia.rotation.y = datos.rotacionY ?? 0;
  instancia.position.set(datos.posicion.x, datos.posicion.y, datos.posicion.z);
  instancia.traverse((nodo) => {
    const malla = nodo as THREE.Mesh;
    if (malla.isMesh) {
      malla.castShadow = true;
      malla.receiveShadow = true;
    }
  });
  return instancia;
}

/** Un NPC paseando: su estado, su mezclador y los clips que puede sonar. */
interface Paseante {
  estado: EstadoPaseo;
  malla: THREE.Object3D;
  mezclador: THREE.AnimationMixer;
  /** Clip de parado (`reposo`) o `null` si el GLB no lo trae. */
  accionReposo: THREE.AnimationAction | null;
  /** Clip andando (`caminar`) o `null` si el GLB no lo trae. */
  accionCaminar: THREE.AnimationAction | null;
  /** Qué clip está sonando (para no refundir en cada fotograma). */
  clipActual: 'reposo' | 'caminar' | null;
}

/**
 * Monta el paseo y el mezclador de un NPC sobre SU copia del modelo.
 *
 * Si el GLB no trae `reposo` o `caminar` el NPC igual pasea: solo que se
 * quedará en su pose (defensa ante un GLB cambiado; los nuestros traen
 * los8 clips, ver `herramientas/npcs-tavi.py`).
 */
function crearPaseante(
  malla: THREE.Object3D,
  datos: Caja,
  modelos: ModelosCargados,
): Paseante {
  const paseo = datos.paseo;
  if (paseo === undefined) {
    throw new Error(`La pieza "${datos.id}" llegó a crearPaseante sin paseo`);
  }

  // El giro de arranque es el de la caja (los NPCs "frentes al centro"):
  // el paseo lo va cambiando a partir de ahí.
  const estado = crearPaseo(paseo, datos.posicion);
  estado.giro = datos.rotacionY ?? 0;
  malla.rotation.y = estado.giro;

  const plantilla =
    datos.modelo === undefined ? undefined : modelos.get(datos.modelo);
  const mezclador = new THREE.AnimationMixer(malla);
  let accionReposo: THREE.AnimationAction | null = null;
  let accionCaminar: THREE.AnimationAction | null = null;

  for (const clip of plantilla?.animaciones ?? []) {
    const accion = mezclador.clipAction(clip);
    if (clip.name === 'reposo') accionReposo = accion;
    if (clip.name === 'caminar') accionCaminar = accion;
  }
  // Arranca parado (la espera inicial lo mantiene quieto los primeros
  // fotogramas); al primer `pasear` que diga "caminando" se funde.
  accionReposo?.play();

  return {
    estado,
    malla,
    mezclador,
    accionReposo,
    accionCaminar,
    clipActual: accionReposo === null ? null : 'reposo',
  };
}

/**
 * Pasa al clip que toca con un fundido corto (mismo truco que la vista
 * del jugador: sin fundido, el cambio de pose se ve como un espasmo).
 */
function cambiarClip(paseante: Paseante, deseado: 'reposo' | 'caminar'): void {
  if (deseado === paseante.clipActual) return;
  const nueva =
    deseado === 'caminar' ? paseante.accionCaminar : paseante.accionReposo;
  const previa =
    paseante.clipActual === 'caminar'
      ? paseante.accionCaminar
      : paseante.accionReposo;

  nueva?.reset().fadeIn(CONFIG.duracionMezclaAnimacion).play();
  previa?.fadeOut(CONFIG.duracionMezclaAnimacion);
  // Aunque `nueva` no exista (GLB sin ese clip) se marca como actual:
  // si no, se reintentaría el fundido 60 veces por segundo para nada.
  paseante.clipActual = deseado;
}

export function construirNivel(
  nivel: Nivel,
  modelos: ModelosCargados,
): NivelDibujado {
  const grupo = new THREE.Group();
  grupo.name = nivel.id;

  // Solo los obstáculos que se mueven: la lista se guarda ya preparada
  // para no comprobarlo en cada fotograma. `rodadura` trae lo que necesita
  // el giro (postura inicial y radio) o null si la pieza no rueda.
  const animados: {
    malla: THREE.Object3D;
    movimiento: Movimiento;
    rodadura: { base: THREE.Quaternion; radio: number } | null;
  }[] = [];
  // Sombras de aviso ligadas a su piedra: se repintan con el ciclo de
  // esa pieza (aparecen al caer, no antes).
  const avisos: {
    material: THREE.MeshBasicMaterial;
    movimiento: Movimiento;
  }[] = [];
  // Flechas de dirección: material propio, parpadean con `parpadeoEn`.
  const flechas: THREE.MeshBasicMaterial[] = [];
  // NPCs paseando (P4, #159): su estado de paseo, su mezclador de
  // animaciones y el clip que están sonando ahora.
  const paseantes: Paseante[] = [];
  /**
   * Último tiempo visto por `animar`: de la diferencia sale el dt del
   * paseo y del mezclador (el reloj que llega es acumulado, no delta).
   */
  let relojPrevio = 0;

  const añadir = (cajas: Caja[]): void => {
    for (const datos of cajas) {
      // Pieza que solo choca (caja invisible de la fuente): no hay nada
      // que dibujar, pero su colisión sí la crea `colisiones.ts`.
      if (datos.soloColision === true) continue;
      const malla = crearMalla(datos, modelos);
      grupo.add(malla);
      if (datos.movimiento !== undefined) {
        animados.push({
          malla,
          movimiento: datos.movimiento,
          rodadura: rodaduraDe(datos, malla),
        });
      }
      if (datos.paseo !== undefined) {
        paseantes.push(crearPaseante(malla, datos, modelos));
      }
    }
  };

  añadir(nivel.suelos);
  añadir(nivel.estructura);
  añadir(nivel.obstaculos);

  // Emparejar id ↔ estado una sola vez: lo que expone `paseos` es el
  // MISMO estado que `animar` muta más abajo (no copias).
  const paseos: PaseoDibujado[] = paseantes.map((paseante) => ({
    id: paseante.malla.name,
    estado: paseante.estado,
  }));

  for (const marca of nivel.marcas) {
    const malla = crearMarca(marca);
    grupo.add(malla);
    if (marca.tipo === 'flecha') {
      flechas.push(malla.material as THREE.MeshBasicMaterial);
    }
    if (marca.vinculo === undefined) continue;

    const piedra = animados.find(
      ({ malla: pieza }) => pieza.name === marca.vinculo,
    );
    if (piedra === undefined) {
      throw new Error(
        `La sombra de aviso "${marca.id}" apunta al obstáculo ` +
          `"${marca.vinculo}", que no existe`,
      );
    }
    avisos.push({
      material: malla.material as THREE.MeshBasicMaterial,
      movimiento: piedra.movimiento,
    });
  }

  return {
    grupo,
    paseos,
    animar: (segundos: number): void => {
      // dt del reloj de la lógica: la primera llamada es 0 (o salta al
      // tiempo que haya) para no arrancar con un pelotón de segundos.
      const dt = Math.max(0, segundos - relojPrevio);
      relojPrevio = segundos;

      for (const paseante of paseantes) {
        const { estado, malla } = paseante;
        pasear(estado, dt);
        // La Y no se toca: el mercado es plano y la fija la caja.
        malla.position.set(estado.x, malla.position.y, estado.z);
        malla.rotation.y = estado.giro;
        cambiarClip(paseante, estado.caminando ? 'caminar' : 'reposo');
        paseante.mezclador.update(dt);
      }

      for (const { malla, movimiento, rodadura } of animados) {
        const posicion = posicionEn(movimiento, segundos);
        malla.position.set(posicion.x, posicion.y, posicion.z);
        if (rodadura === null) continue;
        const giro = rodaduraEn(movimiento, segundos, rodadura.radio);
        if (giro === null) continue;
        // Rodar sin resbalar: primero el giro en el mundo, después la
        // postura inicial de la pieza (rotacionY).
        ejeGiro.set(giro.eje.x, giro.eje.y, giro.eje.z);
        malla.quaternion
          .setFromAxisAngle(ejeGiro, giro.angulo)
          .multiply(rodadura.base);
      }
      for (const { material, movimiento } of avisos) {
        material.opacity = OPACIDAD_AVISO * avisoEn(movimiento, segundos);
      }
      for (const material of flechas) {
        material.opacity = parpadeoEn(segundos);
      }
    },
  };
}
