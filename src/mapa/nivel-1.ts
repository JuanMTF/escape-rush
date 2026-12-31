/**
 * NIVEL 1 · "Templo de las Tres Aguas" (D016) — blockout de la S02.
 *
 * Todo el circuito son DATOS: ni un THREE.Mesh en este fichero. Quien lo
 * dibuja es `cargador.ts`, y quien lo comprueba es `validacion.ts`.
 *
 * Alcance acordado (ADR-0010): lobby-mercado + tramos 1 y 2 + sala del
 * puzle + meta provisional. Los tramos 3 y 4 se añadirán cuando toque.
 *
 * Coordenadas: eje +Z avanza por el recorrido, +X a la derecha, +Y arriba.
 * La cara superior de todos los suelos está en y = 0.
 */
import {
  caja,
  fila,
  marca,
  modelar,
  obstaculo,
  paredLineal,
  suelo,
  texturar,
} from './auxiliares';
import { PALETA } from './paleta';
import type { Caja, Marca, Movimiento, Nivel, Punto3, Paso } from './tipos';
import type { IdModelo } from './modelos';
import type { IdTextura } from './texturas';

/** Grosor de todos los muros del blockout, en metros. */
const GROSOR_MURO = 1;
/** Alturas de muro por zona: corredores bajos, mercado abierto, sala alta. */
const ALTO_MURO_CORREDOR = 3.5;
const ALTO_MURO_LOBBY = 6;
const ALTO_MURO_SALA = 8;

/* ─────────────────────────── Suelos pisables ─────────────────────────── */

const SUELOS: Caja[] = [
  suelo('suelo-lobby', 34, 28, 0, -20, PALETA.caliza, 'Mercado (D017)'),
  suelo('suelo-tramo1', 14, 72, 0, 30, PALETA.caliza, 'Tramo 1 · D020'),
  suelo('suelo-tramo2', 18, 84, 0, 108, PALETA.caliza, 'Tramo 2 · D020'),
  suelo('suelo-sala', 24, 30, 0, 165, PALETA.caliza, 'Sala · D006'),
];

/* ─────────────────────── Muros y decoración ──────────────────────────── */

const MUROS: Caja[] = [
  // Lobby-mercado: se cierra por los cuatro lados menos por el pasillo.
  paredLineal(
    'muro-lobby-fondo',
    -16.5,
    -33.5,
    16.5,
    -33.5,
    ALTO_MURO_LOBBY,
    GROSOR_MURO,
    PALETA.grisNeutro,
    'Cierre trasero del mercado',
  ),
  paredLineal(
    'muro-lobby-izq',
    -16.5,
    -33.5,
    -16.5,
    -6.5,
    ALTO_MURO_LOBBY,
    GROSOR_MURO,
    PALETA.grisNeutro,
  ),
  paredLineal(
    'muro-lobby-der',
    16.5,
    -33.5,
    16.5,
    -6.5,
    ALTO_MURO_LOBBY,
    GROSOR_MURO,
    PALETA.grisNeutro,
  ),
  // El frente deja un hueco de 12 m (x -6..6) para entrar al tramo 1.
  paredLineal(
    'muro-lobby-frente-izq',
    -16.5,
    -6.5,
    -6,
    -6.5,
    ALTO_MURO_LOBBY,
    GROSOR_MURO,
    PALETA.grisNeutro,
    'Frente con puerta al tramo 1',
  ),
  paredLineal(
    'muro-lobby-frente-der',
    6,
    -6.5,
    16.5,
    -6.5,
    ALTO_MURO_LOBBY,
    GROSOR_MURO,
    PALETA.grisNeutro,
  ),

  // Tramo 1: corredor de 14 m de ancho (12 m libres entre muros).
  paredLineal(
    'muro-tramo1-izq',
    -6.5,
    -6,
    -6.5,
    66,
    ALTO_MURO_CORREDOR,
    GROSOR_MURO,
    PALETA.grisNeutro,
  ),
  paredLineal(
    'muro-tramo1-der',
    6.5,
    -6,
    6.5,
    66,
    ALTO_MURO_CORREDOR,
    GROSOR_MURO,
    PALETA.grisNeutro,
  ),

  // Tramo 2: se ensancha a 18 m (16 m libres).
  paredLineal(
    'muro-tramo2-izq',
    -8.5,
    66,
    -8.5,
    150,
    ALTO_MURO_CORREDOR,
    GROSOR_MURO,
    PALETA.grisNeutro,
  ),
  paredLineal(
    'muro-tramo2-der',
    8.5,
    66,
    8.5,
    150,
    ALTO_MURO_CORREDOR,
    GROSOR_MURO,
    PALETA.grisNeutro,
  ),
  // Donde el suelo se ensancha sobran 2 m de borde sin muro: aquí se
  // cierran. Sin estas dos piezas el jugador se caería al vacío.
  paredLineal(
    'muro-escalon-tramo1-izq',
    -8,
    66.5,
    -7,
    66.5,
    ALTO_MURO_CORREDOR,
    GROSOR_MURO,
    PALETA.grisNeutro,
    'Cierre del escalón tramo 1 → 2',
  ),
  paredLineal(
    'muro-escalon-tramo1-der',
    7,
    66.5,
    8,
    66.5,
    ALTO_MURO_CORREDOR,
    GROSOR_MURO,
    PALETA.grisNeutro,
  ),

  // Sala del puzle: más ancha y más alta que el corredor.
  paredLineal(
    'muro-sala-izq',
    -11.5,
    150,
    -11.5,
    180,
    ALTO_MURO_SALA,
    GROSOR_MURO,
    PALETA.grisNeutro,
  ),
  paredLineal(
    'muro-sala-der',
    11.5,
    150,
    11.5,
    180,
    ALTO_MURO_SALA,
    GROSOR_MURO,
    PALETA.grisNeutro,
  ),
  // Fondo de la sala con HUECO ROTO (petición del usuario 2026-12-21:
  // "yo pondría un hueco irregular como si se hubiera roto la pared para
  // pasar al otro nivel"). Los laterales llegan hasta ±2,4 y el dintel se
  // trocea en cuatro tramos con el borde inferior dentado (baja a 4,6 /
  // 3,6 / 4,2 / 5,0 m): el pasillo mide 4,8 m de ancho y nunca menos de
  // 3,6 m de alto, el doble que el jugador (1,7 m).
  paredLineal(
    'muro-sala-fondo-izq',
    -11,
    179.5,
    -2.4,
    179.5,
    ALTO_MURO_SALA,
    GROSOR_MURO,
    PALETA.grisNeutro,
    'Fondo de la sala · tramo izquierdo del hueco',
  ),
  paredLineal(
    'muro-sala-fondo-der',
    2.4,
    179.5,
    11,
    179.5,
    ALTO_MURO_SALA,
    GROSOR_MURO,
    PALETA.grisNeutro,
    'Fondo de la sala · tramo derecho del hueco',
  ),
  caja(
    'hueco-dintel-1',
    1.4,
    3.4,
    GROSOR_MURO,
    -1.7,
    6.3,
    179.5,
    PALETA.grisNeutro,
    'Dintel roto · tramo 1',
  ),
  caja(
    'hueco-dintel-2',
    1.2,
    4.4,
    GROSOR_MURO,
    -0.4,
    5.8,
    179.5,
    PALETA.grisNeutro,
    'Dintel roto · tramo 2',
  ),
  caja(
    'hueco-dintel-3',
    1.2,
    3.8,
    GROSOR_MURO,
    0.8,
    6.1,
    179.5,
    PALETA.grisNeutro,
    'Dintel roto · tramo 3',
  ),
  caja(
    'hueco-dintel-4',
    1.0,
    3.0,
    GROSOR_MURO,
    1.9,
    6.5,
    179.5,
    PALETA.grisNeutro,
    'Dintel roto · tramo 4',
  ),
  // Tres piedras que quedan mordiendo el agujero (dos en los quicios y
  // una colgada del dintel): el borde no es un rectángulo limpio, parece
  // reventado a mano.
  caja(
    'hueco-diente-izq',
    0.8,
    0.6,
    GROSOR_MURO,
    -2.0,
    2.9,
    179.5,
    PALETA.grisNeutro,
    'Piedra suelta en el quicio izquierdo',
  ),
  caja(
    'hueco-diente-der',
    0.7,
    0.6,
    GROSOR_MURO,
    2.05,
    1.7,
    179.5,
    PALETA.grisNeutro,
    'Piedra suelta en el quicio derecho',
  ),
  caja(
    'hueco-diente-arriba',
    0.6,
    0.6,
    GROSOR_MURO,
    -0.5,
    3.3,
    179.5,
    PALETA.grisNeutro,
    'Piedra colgada del dintel',
  ),
  // Escombros del desprendimiento, en el suelo delante del paso.
  caja(
    'hueco-escombro-1',
    1.3,
    0.5,
    0.9,
    -1.5,
    0.25,
    178.2,
    PALETA.grisOscuro,
    'Escombro del hueco',
  ),
  caja(
    'hueco-escombro-2',
    0.9,
    0.35,
    0.7,
    1.3,
    0.175,
    177.6,
    PALETA.caliza,
    'Escombro del hueco',
  ),
  caja(
    'hueco-escombro-3',
    0.7,
    0.8,
    0.6,
    0.4,
    0.4,
    178.7,
    PALETA.grisOscuro,
    'Escombro del hueco',
  ),
  paredLineal(
    'muro-escalon-sala-izq',
    -11,
    150.5,
    -9,
    150.5,
    ALTO_MURO_SALA,
    GROSOR_MURO,
    PALETA.grisNeutro,
    'Cierre del escalón tramo 2 → sala',
  ),
  paredLineal(
    'muro-escalon-sala-der',
    9,
    150.5,
    11,
    150.5,
    ALTO_MURO_SALA,
    GROSOR_MURO,
    PALETA.grisNeutro,
  ),
];

/* ─────────────────────────── Resto de estructura ─────────────────────── */

/** Posición en planta de los6 puestos del mercado (3 a cada lado). */
function posicionPuesto(indice: number): { x: number; z: number } {
  return { x: indice < 3 ? -13 : 13, z: -30 + (indice % 3) * 6 };
}

/**
 * Medidas de `puestos.glb` (P1, medidas por @casa en Blender): la
 * colisión de cada puesto es esta envoltura EXACTA, igual que el dibujo.
 * Con medidas mayores aparece aire invisible (#166); con menores, el
 * jugador se comería el toldo.
 */
const PUESTO = { ancho: 2.275, alto: 2.275, fondo: 1.15 } as const;

/**
 * Los 4 NPCs de relleno (P4): fichero, posición en planta y giro. Las
 * coordenadas las midió @casa sobre el terreno con Blender (#159) y el
 * giro apunta al sitio al que mira cada uno (puestos, entrada...).
 *
 * Desde el 2026-12-30 pasean (#159, «que se muevan de forma aleatoria»):
 * cada uno lleva sus waypoints (solo X y Z, la Y no se usa) y su semilla
 * del dado. Los waypoints están elegidos a mano para no cruzar nada
 * visible: puestos en x = ±13, pilones en z −13,5..−6,5 con |x| ≥ 7,5,
 * árbol en (0, −28), arbustos en (±7, −20) y barriles en z ≈ −31.
 * Las semillas van separadas ~1000 para que los primeros sorteos de los
 * cuatro no salgan casi iguales (el LCG arranca correlacionado con
 * semillas seguidas).
 */
const NPCS_MERCADO: {
  modelo: IdModelo;
  x: number;
  z: number;
  rot: number;
  semilla: number;
  waypoints: Punto3[];
}[] = [
  {
    modelo: 'npc-1',
    x: -10.3,
    z: -24,
    rot: -Math.PI / 2,
    semilla: 1013,
    // Barrio oeste: entre el puesto de x −13 y el arbusto de (−7, −20).
    waypoints: [
      { x: -10.5, y: 0, z: -27 },
      { x: -8.5, y: 0, z: -23 },
      { x: -10.8, y: 0, z: -19.5 },
      { x: -11.5, y: 0, z: -24.5 },
    ],
  },
  {
    modelo: 'npc-2',
    x: 10.3,
    z: -18,
    rot: Math.PI / 2,
    semilla: 2026,
    // Barrio este: por debajo del pilón derecho (z ≤ −13,5) y sin
    // rozar el arbusto de (7, −20).
    waypoints: [
      { x: 10.5, y: 0, z: -15.5 },
      { x: 8.8, y: 0, z: -19 },
      { x: 11, y: 0, z: -22 },
      { x: 9.8, y: 0, z: -16.5 },
    ],
  },
  {
    modelo: 'npc-3',
    x: -3,
    z: -26,
    rot: 0,
    semilla: 3039,
    // Centro-fondo: rodea el árbol del patio sin pisarle el tronco.
    waypoints: [
      { x: -4.5, y: 0, z: -26.8 },
      { x: -1.8, y: 0, z: -24.5 },
      { x: -4.8, y: 0, z: -22.5 },
      { x: -2.5, y: 0, z: -27.5 },
    ],
  },
  {
    modelo: 'npc-4',
    x: 6,
    z: -14,
    rot: 0,
    semilla: 4052,
    // Junto a la puerta del tramo 1: fuera del pilón y del arbusto.
    waypoints: [
      { x: 5.5, y: 0, z: -14.5 },
      { x: 4, y: 0, z: -18 },
      { x: 6.5, y: 0, z: -22 },
      { x: 5, y: 0, z: -16.5 },
    ],
  },
];

/* ─────────────────────── Fuente maya: colisión ──────────────────────── */

/**
 * Colisión invisible de la fuente maya (2026-12-29, petición de Juan:
 * «que se pueda subir y no sea una caja»; ensanchada y redondeada el
 * 2026-12-30 en #165/#166). Son 11 piezas `soloColision` que copian la
 * forma real del GLB —los mismos números que
 * `herramientas/fuente-maya.py`—: 6 escalones, la losa, el tazón, la
 * columna y el manantial. La pieza `fuente-maya` (que sí se ve) es
 * `soloDibujo`: si además chocara, el jugador tropezaría con una caja
 * de 8,1 × 3,79 y no podría trepar nunca.
 *
 * Los escalones miden 0,275 m (≤ `CONFIG.saltoAutomatico`) y su huella
 * 0,35 m (≥ `CONFIG.huellaMinimaAutostep` = 0,15): la cápsula los sube
 * sola (autostep) con las botas sobre la piedra. La losa, el tazón y
 * la columna son CILINDROS, no cajas: el dibujo es redondo y una caja
 * cuadrada se le salía por las esquinas (hasta 0,52 m de aire
 * invisible, #166). El tazón se pisa a la altura del agua (2,32 m): se
 * entra y se sale nadando a pie.
 */
const Z_FUENTE = 86;
/** Superficie de la losa resbaladiza: ahí apoya la fuente. */
const BASE_FUENTE = 0.15;
const ANCHOS_FUENTE = [8.1, 7.4, 6.7, 6.0, 5.3, 4.6];
const ESCALON_FUENTE = 0.275;
/**
 * Cuánto van las cajas de colisión por dentro del dibujo (en metros).
 * 4 cm: la piedra visible siempre sobresale bajo los pies y no se puede
 * pisar aire invisible (#166). Solo en x y z; la altura es exacta.
 */
const MARGEN_CAJA = 0.04;
/** Y de la superficie de cada pieza (medidas en el guion de Blender). */
const SUP_LOSA = BASE_FUENTE + 1.9; // 2,05: cima de la losa
const SUP_AGUA = SUP_LOSA + 0.27; // 2,32: agua del tazón (pisable)
const SUP_COLUMN = SUP_AGUA + 1.1; // 3,42: cima de la columna
const SUP_MANANTIAL = SUP_COLUMN + 0.22; // 3,64: base del manantial
const CIMA_FUENTE = BASE_FUENTE + 3.79; // 3,94: tazón del manantial

/**
 * Caja invisible de la fuente (solo choca; el dibujo es el GLB).
 *
 * La colisión va `MARGEN_CAJA` por DENTRO del dibujo en x y z: así la
 * piedra visible siempre sobresale un poco por debajo de los pies y es
 * imposible apoyarse en aire invisible (#166: «hacer las cajas de los
 * escalones más pequeñas»). En y no se toca: las caras superiores
 * tienen que coincidir con la piedra para pisar a la altura exacta.
 *
 * @param cilindro si la forma es un cilindro de radio `ancho / 2` en
 *   vez de caja (losa y tazón redondos, #166)
 */
function contra(
  id: string,
  ancho: number,
  alto: number,
  base: number,
  descripcion: string,
  cilindro = false,
): Caja {
  const cajaAncho = ancho - 2 * MARGEN_CAJA;
  return {
    id: `fuente-${id}`,
    posicion: { x: 0, y: base + alto / 2, z: Z_FUENTE },
    tamaño: { x: cajaAncho, y: alto, z: cajaAncho },
    color: PALETA.caliza,
    soloColision: true,
    ...(cilindro && { cilindro: true }),
    descripcion,
  };
}

const ESCALERA_FUENTE: Caja[] = [
  ...ANCHOS_FUENTE.map((ancho, i) =>
    contra(
      `escalón-${i + 1}`,
      ancho,
      ESCALON_FUENTE,
      BASE_FUENTE + i * ESCALON_FUENTE,
      `Escalón ${i + 1} de la fuente (se sube con autostep)`,
    ),
  ),
  contra(
    'losa',
    3.9,
    SUP_LOSA - (BASE_FUENTE + 6 * ESCALON_FUENTE),
    BASE_FUENTE + 6 * ESCALON_FUENTE,
    'Losa redonda bajo el tazón',
    true,
  ),
  // El tazón se corta a la altura del agua (0,27) y no del borde
  // (0,30): así se pisa el agua sin quedar flotando 3 cm en el aire.
  contra(
    'tazon',
    3.2,
    SUP_AGUA - SUP_LOSA,
    SUP_LOSA,
    'Pared del tazón (se entra al agua)',
    true,
  ),
  contra(
    'columna',
    0.7,
    SUP_COLUMN - SUP_AGUA,
    SUP_AGUA,
    'Columna del manantial',
    true,
  ),
  contra(
    'manantial-base',
    1.0,
    SUP_MANANTIAL - SUP_COLUMN,
    SUP_COLUMN,
    'Base del manantial',
  ),
  contra(
    'manantial-tazon',
    1.1,
    CIMA_FUENTE - SUP_MANANTIAL,
    SUP_MANANTIAL,
    'Tazón alto del manantial',
  ),
];

const ESTRUCTURA: Caja[] = [
  // Plataforma del templo. Su cara superior (y = −1) TOCA por debajo los
  // suelos (grosor 1 m, de y = −1 a y = 0): si quedara más abajo, todo el
  // circuito flotaría con un aire visible por debajo (hueco que se vio en
  // la revisión de la S02). Ahí irá el agua cuando suba (D005, S11).
  caja(
    'terreno',
    120,
    4,
    260,
    -30,
    -3,
    80,
    PALETA.grisOscuro,
    'Plataforma sobre la que se asienta el templo',
  ),

  // Pilono de entrada: firma egipcia, se ve desde el mercado (D016).
  // Los pilares acaban justo en el borde del lobby (z = −6,5): si no,
  // sobresaldrían sobre el hueco entre el lobby y el tramo 1 y se verían
  // flotando. El paso libre entre ellos mide 15 m.
  caja('pilon-izq', 7, 12, 7, -11, 6, -10, PALETA.caliza, 'Pilono egipcio'),
  caja('pilon-der', 7, 12, 7, 11, 6, -10, PALETA.caliza, 'Pilono egipcio'),
  caja('dintel-pilon', 30, 3, 7, 0, 13.5, -10, PALETA.oro, 'Dintel dorado'),

  // Pirámide escalonada maya con cresta: el hito que se ve desde cualquier
  // punto del circuito (ADR-0006). Con textura de piedra roja (bloques).
  ...texturar(
    fila(6, (i) =>
      caja(
        `piramide-nivel-${i}`,
        48 - i * 8,
        i === 0 ? 8 : 6,
        48 - i * 8,
        -62,
        i === 0 ? 2 : 6 + (i - 1) * 6 + 3,
        95,
        PALETA.estucoRojo,
        'Pirámide escalonada (silueta maya)',
      ),
    ),
    'piedra-roja',
  ),
  ...texturar(
    [
      caja(
        'piramide-cresta',
        8,
        8,
        1.5,
        -62,
        40,
        95,
        PALETA.estucoRojo,
        'Cresta (roof comb)',
      ),
    ],
    'piedra-roja',
  ),

  // Puestos del mercado: 3 a cada lado de la plaza (D017). El blockout
  // de 24 cajas (mostrador, respaldo, toldo y postes) se sustituye por el
  // GLB real (P1 + P4, reparto D034; medidas y posiciones medidas por
  // @casa con Blender, #159): la colisión es la envoltura EXACTA del
  // modelo, ni gorda (aire invisible por las esquinas, #166) ni floja.
  // La rotación ±π/2 deja la cara de los postes y el tablón mirando al
  // centro de la plaza; al girar el dibujo, el fondo (1,15) cae en X y
  // el ancho (2,275) en Z — así la caja, que no gira, sigue midiendo lo
  // que el ojo ve. Si se cambia a rotY = 0 hay que permutar esos dos.
  ...fila(6, (i) => {
    const { x, z } = posicionPuesto(i);
    return modelar(
      caja(
        `puesto-${i}`,
        PUESTO.fondo,
        PUESTO.alto,
        PUESTO.ancho,
        x,
        PUESTO.alto / 2,
        z,
        PALETA.madera,
        'Puesto del mercado (GLB: mostrador, tablón y toldo)',
      ),
      'puesto',
      i < 3 ? Math.PI / 2 : -Math.PI / 2,
    );
  }),

  // NPCs de relleno del mercado (P4, #159): 4 figuras de 1,70 m en las
  // posiciones que midió @casa — ninguna toca muro, pilón, arbusto,
  // barril, árbol ni figura de escala. Pasean por sus waypoints (P4b) y
  // CHOCAN (petición de Juan 2026-12-31: «los NPCs no tienen colisión,
  // los podemos atraversar»): ya no son `soloDibujo`; su colisión es
  // cinemática y la mueve `fisica/npcs.ts` con el mismo estado que el
  // dibujo, así que no se queda clavada en la caja de partida.
  ...NPCS_MERCADO.map((npc, i) => ({
    ...modelar(
      caja(
        `npc-${i + 1}`,
        0.65,
        1.7,
        0.28,
        npc.x,
        0.85,
        npc.z,
        PALETA.madera,
        'NPC de relleno del mercado (pasea y choca)',
      ),
      npc.modelo,
      npc.rot,
    ),
    paseo: { semilla: npc.semilla, waypoints: npc.waypoints },
  })),

  // ropa tendida que tira al pasar (U4, tramo 1). Altura de pecho para un
  // jugador de 1,7 m: o se esquiva por el carril de la derecha (≈4 m, de
  // sobra para los 0,6 m de ancho) o se salta (la cinta baja a 1,4 m).
  caja(
    'ropa-tendida-1',
    7,
    0.3,
    1,
    -1.5,
    1.25,
    18,
    PALETA.tela,
    'Ropa con viento (U4)',
  ),
  caja('posta-ropa-1-izq', 0.3, 1.6, 0.3, -5, 0.8, 18, PALETA.madera),
  caja('posta-ropa-1-der', 0.3, 1.6, 0.3, 2, 0.8, 18, PALETA.madera),
  // La segunda está girada al revés: el carril libre queda a la izquierda,
  // para que el obstáculo no se resuelva siempre igual.
  caja(
    'ropa-tendida-2',
    7,
    0.3,
    1,
    1.5,
    1.25,
    40,
    PALETA.tela,
    'Ropa con viento (U4)',
  ),
  caja('posta-ropa-2-izq', 0.3, 1.6, 0.3, -2, 0.8, 40, PALETA.madera),
  caja('posta-ropa-2-der', 0.3, 1.6, 0.3, 5, 0.8, 40, PALETA.madera),

  // Losa mojada con musgo: resbala (T3, tramo 2). El `resbaladiza` es el
  // dato que usa la S04 para quitarle aceleración al jugador que la pisa.
  {
    ...caja(
      'losa-resbaladiza',
      10,
      0.15,
      14,
      0,
      0.075,
      86,
      PALETA.musgo,
      'Losa resbaladiza (T3)',
    ),
    resbaladiza: true,
  },

  // Pedestales de la sala: sitio donde irán las estatuas del puzle (D006).
  caja('pedestal-1', 2, 1.5, 2, -6, 0.75, 160, PALETA.caliza, 'Estatua 1'),
  caja('pedestal-2', 2, 1.5, 2, 0, 0.75, 172, PALETA.caliza, 'Estatua 2'),
  caja('pedestal-3', 2, 1.5, 2, 6, 0.75, 160, PALETA.caliza, 'Estatua 3'),
  // ... y la FUENTE MAYA encima (P2 del reparto D034, petición de Juan
  // 2026-12-27: "hay que poner alguna fuente en donde está lo verde").
  // Solo DIBUJA: es un GLB con forma de pirámide, no una caja, así que
  // su colisión la dan las cajas invisibles de `ESCALERA_FUENTE` (petición
  // de Juan 2026-12-29: "que se pueda subir y no sea una caja").
  // Base de 8,1 m sobre los 10×14 de la losa: sobran ~0,95 m por lado
  // para esquivarla (y el suelo resbala).
  modelar(
    {
      ...caja(
        'fuente-maya',
        8.1,
        3.79,
        8.1,
        0,
        // La losa tiene el borde superior en y = 0,15: la fuente se apoya
        // AHÍ (si no, se hundiría medio metro en la losa).
        0.15 + 3.79 / 2,
        86,
        PALETA.caliza,
        'Fuente escalonada maya (P2)',
      ),
      soloDibujo: true,
    },
    'fuente',
  ),
  ...ESCALERA_FUENTE,
];

/* ───────────────────── Naturaleza y atrezzo de la calle ───────────────── */

/**
 * Piezas dibujadas con modelos GLB de Blender (`herramientas/modelos.py`)
 * en vez de cajas: aquí es donde la calle deja de ser todo rectangular.
 *
 * Convención igual que en el resto del nivel: `y` es el CENTRO de la pieza,
 * así que para apoyarla en el suelo va `alto / 2`. `tamaño.x` y `tamaño.z`
 * son una aproximación de lo que ocupa (la usan las validaciones para no
 * solapar con las figuras de escala); la altura sí es la real: el cargador
 * escala el modelo hasta `tamaño.y`.
 */
function arbol(
  id: string,
  x: number,
  z: number,
  alto: number,
  modelo: IdModelo,
  rotacionY: number,
  descripcion?: string,
): Caja {
  // La copa mide ~el 60 % del alto en diámetro (el 'arbol-alto' es más
  // estrecho, pero el margen de más solo ensancha la caja de validación).
  const ancho = alto * 0.6;
  return modelar(
    caja(id, ancho, alto, ancho, x, alto / 2, z, PALETA.musgo, descripcion),
    modelo,
    rotacionY,
  );
}

/** Roca: más ancha que alta (por eso el 1,4). */
function roca(
  id: string,
  x: number,
  z: number,
  alto: number,
  rotacionY: number,
  descripcion?: string,
): Caja {
  const ancho = alto * 1.4;
  return modelar(
    caja(
      id,
      ancho,
      alto,
      ancho,
      x,
      alto / 2,
      z,
      PALETA.grisOscuro,
      descripcion,
    ),
    'roca',
    rotacionY,
  );
}

function arbusto(id: string, x: number, z: number, rotacionY: number): Caja {
  return modelar(
    caja(id, 1.5, 0.9, 1.5, x, 0.45, z, PALETA.musgo, 'Arbusto junto al muro'),
    'arbusto',
    rotacionY,
  );
}

function barril(id: string, x: number, z: number, rotacionY: number): Caja {
  return modelar(
    caja(id, 0.8, 0.9, 0.8, x, 0.45, z, PALETA.madera, 'Barril de madera'),
    'barril',
    rotacionY,
  );
}

/**
 * Todo va pegado a los muros o en rincones: el carril central tiene que
 * quedar libre para el recorrido (los obstáculos ya ocupan lo suyo).
 * Las rotaciones están calculadas para que ninguna pieza iguale a otra.
 */
const NATURALEZA: Caja[] = [
  // Lobby-mercado: un árbol en el patio y atrezzo contra los muros.
  arbol(
    'arbol-lobby-centro',
    0,
    -28,
    4,
    'arbol',
    1.6,
    'Árbol del patio del mercado',
  ),
  arbusto('arbusto-lobby-fondo-izq', -15.1, -32.2, 0.4),
  arbusto('arbusto-lobby-fondo-der', 15.1, -32.2, 2.1),
  arbusto('arbusto-lobby-izq', -7, -20, 2.6),
  arbusto('arbusto-lobby-der', 7, -20, 1.1),
  barril('barril-lobby-1', -5.5, -31, 0.3),
  barril('barril-lobby-2', -4.6, -30.4, 1.2),
  barril('barril-lobby-3', 5.4, -31.2, 2.4),
  // Relleno de la calle (2026-12-21): los huecos que quedaban entre los
  // puestos y contra el muro de entrada, fuera de la zona de pilones (x
  // 7,5..14,5 en z −13,5..−6,5).
  barril('barril-lobby-4', -9.5, -31.6, 1.6),
  barril('barril-lobby-5', 9.2, -31.8, 2.9),
  arbusto('arbusto-lobby-5', -12, -15.2, 3.6),
  arbusto('arbusto-lobby-6', 12, -15.2, 0.8),

  // Tramo 1: árboles alternando lado y lado, arbustos y rocas sueltas.
  arbol('arbol-tramo1-1', -4.9, 12, 4, 'arbol', 0.3, 'Árbol del corredor'),
  arbol('arbol-tramo1-2', 4.9, 34, 4, 'arbol', 2.2, 'Árbol del corredor'),
  arbol('arbol-tramo1-3', -4.9, 54, 4, 'arbol', 4.1, 'Árbol del corredor'),
  arbusto('arbusto-tramo1-1', 4.9, 8, 0.9),
  arbusto('arbusto-tramo1-2', -4.9, 26, 1.7),
  arbusto('arbusto-tramo1-3', 4.9, 44, 3.3),
  roca('roca-tramo1-1', -5.2, 40, 1.1, 1.4, 'Roca contra el muro'),
  roca('roca-tramo1-2', 5, 56, 1.3, 3.8, 'Roca contra el muro'),
  roca('roca-tramo1-3', 5.2, 16, 1, 5.1, 'Roca contra el muro'),
  barril('barril-tramo1-1', 5.4, 20, 0.5),
  barril('barril-tramo1-2', -5.4, 46, 1.9),
  // Relleno de la calle (2026-12-21): tramos vacíos contra los muros.
  // Ojo: nada en z ≈ 58 (cruza el jabalí, hasta x ±4,7) ni encima de la
  // ropa tendida (postes en z = 18 y 40).
  barril('barril-tramo1-3', -5.4, 9, 3.5),
  roca('roca-tramo1-4', -5.1, 62, 1, 2.7),
  roca('roca-tramo1-5', 5.1, 37, 1.2, 4.6),
  barril('barril-tramo1-4', 5.4, 53, 0.9),

  // Tramo 2 (más ancho): más piezas y un árbol alto junto al paso a la
  // sala. Ojo con la línea de manadas (z ≈ 116 y ≈ 140): ahí no se pone
  // nada, los animales cruzarían por encima.
  arbol(
    'arbol-tramo2-1',
    6.6,
    74,
    4.5,
    'arbol',
    1.2,
    'Árbol del corredor ancho',
  ),
  arbol(
    'arbol-tramo2-2',
    -6.6,
    96,
    4,
    'arbol',
    3.4,
    'Árbol del corredor ancho',
  ),
  arbol(
    'arbol-tramo2-3',
    6.6,
    132,
    4,
    'arbol',
    5.2,
    'Árbol del corredor ancho',
  ),
  arbol(
    'arbol-alto-tramo2-1',
    -6.3,
    146,
    5.5,
    'arbol-alto',
    0.8,
    'Árbol alto junto a la sala',
  ),
  arbusto('arbusto-tramo2-1', 6.8, 84, 0.2),
  arbusto('arbusto-tramo2-2', -6.8, 110, 2.2),
  arbusto('arbusto-tramo2-3', 6.8, 124, 4.4),
  roca('roca-tramo2-1', 6.5, 90, 1.2, 0.7, 'Roca contra el muro'),
  roca('roca-tramo2-2', -6.5, 126, 1.4, 2.9, 'Roca contra el muro'),
  roca('roca-tramo2-3', -6.5, 88, 1.1, 5.5, 'Roca contra el muro'),
  barril('barril-tramo2-1', -7.1, 70, 0.6),
  barril('barril-tramo2-2', 7.1, 100, 2.8),
  barril('barril-tramo2-3', -7.3, 134, 1.3),
  // Relleno de la calle (2026-12-21): los huecos de los muros del tramo
  // ancho. Prohibido en z ≈ 114,7..118,8 y 138,2..142,3 (ahí cruzan las
  // rocas hasta x ±6,7) y fuera de la losa (x ±5 en z 79..93).
  barril('barril-tramo2-4', 7.1, 67, 4.1),
  roca('roca-tramo2-4', 6.6, 77, 1, 0.7),
  arbusto('arbusto-tramo2-4', -6.8, 82, 3.1),
  roca('roca-tramo2-5', -6.6, 99, 1.1, 4.9),
  arbusto('arbusto-tramo2-5', 6.8, 105.5, 1.8),
  roca('roca-tramo2-6', 6.6, 129, 1.2, 2.3),
  arbusto('arbusto-tramo2-6', 6.8, 146.5, 5.3),

  // Sala del puzle: arbustos en las cuatro esquinas, lejos de los
  // pedestales y de la figura de escala (6, 176).
  arbusto('arbusto-sala-1', -10, 153, 0.5),
  arbusto('arbusto-sala-2', 10, 153, 2.7),
  arbusto('arbusto-sala-3', -10, 177, 4.2),
  arbusto('arbusto-sala-4', 10, 177, 1.5),
  barril('barril-sala-1', -9, 166, 0.9),
  barril('barril-sala-2', 9, 168, 3.1),
];

/* ──────────────────────────── Fachadas (D023) ──────────────────────────── */

/** Grosor de las piezas de fachada: una lámina pegada al muro. */
const GROSOR_PLACA = 0.1;

/**
 * Pieza de fachada pegada a la cara interior de un muro (ventana, puerta,
 * cartel...): una caja fina con una textura `estirada`, es decir, con una
 * imagen que ES la pieza —un cartel con su texto— en vez de un patrón que
 * se repite (ver `texturas.ts`).
 *
 * @param eje eje perpendicular al muro: 'x' si el muro va en z (los
 *   corredores), 'z' si va en x (los muros del lobby)
 * @param cara coordenada de la cara interior del muro en ese eje
 * @param hacia +1 si el interior queda hacia positivo, −1 si hacia negativo
 * @param aLoLargo posición a lo largo del muro (z si `eje` es 'x')
 */
function placa(
  id: string,
  textura: IdTextura,
  eje: 'x' | 'z',
  cara: number,
  hacia: 1 | -1,
  aLoLargo: number,
  y: number,
  largo: number,
  alto: number,
  descripcion?: string,
): Caja {
  const centro = cara + (hacia * GROSOR_PLACA) / 2;
  const posicion =
    eje === 'x' ? { x: centro, y, z: aLoLargo } : { x: aLoLargo, y, z: centro };
  const tamaño =
    eje === 'x'
      ? { x: GROSOR_PLACA, y: alto, z: largo }
      : { x: largo, y: alto, z: GROSOR_PLACA };
  return {
    id,
    posicion,
    tamaño,
    // Con textura el color no se usa (mira `materialPara` en cargador.ts).
    color: 0xffffff,
    textura,
    descripcion,
  };
}

/**
 * Toldo horizontal que sale del muro: la cámara va alta, así que lo que se
 * ve es su cara superior, con las rayas bajando de la fachada a la calle.
 */
function toldo(
  id: string,
  eje: 'x' | 'z',
  cara: number,
  hacia: 1 | -1,
  aLoLargo: number,
  y: number,
  largo: number,
  saliente: number,
): Caja {
  const grosor = 0.08;
  const centro = cara + (hacia * saliente) / 2;
  const posicion =
    eje === 'x' ? { x: centro, y, z: aLoLargo } : { x: aLoLargo, y, z: centro };
  const tamaño =
    eje === 'x'
      ? { x: saliente, y: grosor, z: largo }
      : { x: largo, y: grosor, z: saliente };
  return {
    id,
    posicion,
    tamaño,
    color: 0xffffff,
    textura: 'toldo-rayas',
    descripcion: 'Toldo a rayas de la tienda',
  };
}

/**
 * Tienda completa contra un muro: escaparate, toldo y, si lleva, cartel
 * (D023, "calle con tiendas"). Las tres piezas comparten `aLoLargo` para
 * que se lean como una sola fachada. Las tiendas de la zona del templo se
 * quedan sin cartel: la calle se va calmando a medida que se avanza.
 */
function tienda(
  id: string,
  eje: 'x' | 'z',
  cara: number,
  hacia: 1 | -1,
  aLoLargo: number,
  cartel?: IdTextura,
): Caja[] {
  const piezas: Caja[] = [
    placa(
      `${id}-escaparate`,
      'escaparate',
      eje,
      cara,
      hacia,
      aLoLargo,
      1,
      3,
      1.6,
      'Escaparate de la tienda',
    ),
    toldo(`${id}-toldo`, eje, cara, hacia, aLoLargo, 2.05, 3, 1.2),
  ];
  if (cartel !== undefined) {
    piezas.push(
      placa(
        `${id}-cartel`,
        cartel,
        eje,
        cara,
        hacia,
        aLoLargo,
        2.9,
        3,
        0.8,
        'Cartel de la tienda (D023)',
      ),
    );
  }
  return piezas;
}

/**
 * Las fachadas del nivel. Van pegadas a las caras interiores de los
 * muros: 0,1 m de grueso, así no estrechan el carril libre. Ojo con las
 * medidas: los toldos salen 1,2 m y las zonas de cruce (z ≈ 116 y ≈ 140)
 * tienen que quedar despejadas.
 */
const FACHADAS: Caja[] = [
  // Lobby-mercado (D017): cartel grande al fondo, tiendas en los laterales.
  placa(
    'fachada-mercado',
    'cartel-mercado',
    'z',
    -33,
    1,
    0,
    4.6,
    4.5,
    1.5,
    'Cartel grande del mercado (D023)',
  ),
  placa(
    'fachada-lobby-fondo-izq',
    'ventana',
    'z',
    -33,
    1,
    -8,
    3.3,
    2.4,
    2.6,
    'Ventana alta del mercado',
  ),
  placa(
    'fachada-lobby-fondo-der',
    'ventana',
    'z',
    -33,
    1,
    8,
    3.3,
    2.4,
    2.6,
    'Ventana alta del mercado',
  ),
  ...tienda('lobby-cafe', 'x', -16, 1, -27, 'cartel-cafe'),
  placa(
    'fachada-lobby-izq-puerta',
    'puerta',
    'x',
    -16,
    1,
    -21,
    1.05,
    1.2,
    2.1,
    'Puerta de servicio',
  ),
  placa(
    'fachada-lobby-izq-ventana',
    'ventana',
    'x',
    -16,
    1,
    -12,
    3.6,
    2.4,
    2.6,
    'Ventana del mercado',
  ),
  // La juguetería va en el MISMO hueco que la cafetería, pero en el muro
  // opuesto: en z = −24 se quedaba justo detrás del toldo de un puesto y
  // su puerta no se veía (revisión del usuario, 2026-12-22).
  ...tienda('lobby-jugueteria', 'x', 16, -1, -27, 'cartel-jugueteria'),
  placa(
    'fachada-lobby-der-puerta',
    'puerta',
    'x',
    16,
    -1,
    -15,
    1.05,
    1.2,
    2.1,
    'Puerta de servicio',
  ),
  placa(
    'fachada-lobby-der-ventana',
    'ventana',
    'x',
    16,
    -1,
    -12,
    3.6,
    2.4,
    2.6,
    'Ventana del mercado',
  ),
  // El frente deja los pilones al descubierto: las ventanas van a los
  // extremos (x = ±15,5), fuera de su volumen (x ±14,5).
  placa(
    'fachada-frente-izq',
    'ventana',
    'z',
    -7,
    -1,
    -15.5,
    3.4,
    1.4,
    2.6,
    'Ventana del muro de entrada',
  ),
  placa(
    'fachada-frente-der',
    'ventana',
    'z',
    -7,
    -1,
    15.5,
    3.4,
    1.4,
    2.6,
    'Ventana del muro de entrada',
  ),

  // Tramo 1: la calle de las tiendas (panadería, bar, farmacia...).
  placa(
    'fachada-t1-izq-puerta',
    'puerta',
    'x',
    -6,
    1,
    4,
    1.05,
    1.2,
    2.1,
    'Puerta de la tienda',
  ),
  ...tienda('t1-izq-panaderia', 'x', -6, 1, 16, 'cartel-panaderia'),
  placa(
    'fachada-t1-izq-ventana-1',
    'ventana',
    'x',
    -6,
    1,
    22,
    2.65,
    1.4,
    1.5,
    'Ventana alta',
  ),
  ...tienda('t1-izq-bar', 'x', -6, 1, 32, 'cartel-bar'),
  placa(
    'fachada-t1-izq-ventana-2',
    'ventana',
    'x',
    -6,
    1,
    50,
    2.65,
    1.4,
    1.5,
    'Ventana alta',
  ),
  ...tienda('t1-der-farmacia', 'x', 6, -1, 12, 'cartel-farmacia'),
  placa(
    'fachada-t1-der-puerta',
    'puerta',
    'x',
    6,
    -1,
    26,
    1.05,
    1.2,
    2.1,
    'Puerta de la tienda',
  ),
  ...tienda('t1-der-frutas', 'x', 6, -1, 48, 'cartel-frutas'),

  // Tramo 2: la calle se calma hacia el templo (solo una tienda con
  // cartel). Las zonas de cruce de las rocas quedan despejadas: los
  // toldos terminan en x = ±6,8 y las rocas pasan hasta ±6,7.
  ...tienda('t2-izq-libreria', 'x', -8, 1, 78, 'cartel-libreria'),
  placa(
    'fachada-t2-izq-ventana-1',
    'ventana',
    'x',
    -8,
    1,
    92,
    2.65,
    1.4,
    1.5,
    'Ventana alta',
  ),
  placa(
    'fachada-t2-izq-puerta',
    'puerta',
    'x',
    -8,
    1,
    104,
    1.05,
    1.2,
    2.1,
    'Puerta de la tienda',
  ),
  ...tienda('t2-izq-tienda', 'x', -8, 1, 120),
  placa(
    'fachada-t2-izq-ventana-2',
    'ventana',
    'x',
    -8,
    1,
    130,
    2.65,
    1.4,
    1.5,
    'Ventana alta',
  ),
  placa(
    'fachada-t2-der-ventana-1',
    'ventana',
    'x',
    8,
    -1,
    70,
    2.65,
    1.4,
    1.5,
    'Ventana alta',
  ),
  ...tienda('t2-der-tienda-1', 'x', 8, -1, 94),
  placa(
    'fachada-t2-der-puerta',
    'puerta',
    'x',
    8,
    -1,
    108,
    1.05,
    1.2,
    2.1,
    'Puerta de la tienda',
  ),
  placa(
    'fachada-t2-der-ventana-2',
    'ventana',
    'x',
    8,
    -1,
    114,
    2.65,
    1.4,
    1.5,
    'Ventana alta',
  ),
  ...tienda('t2-der-tienda-2', 'x', 8, -1, 136),

  // Sala del puzle: ventanas altas (muro de 8 m), sin comercio.
  placa(
    'fachada-sala-izq-ventana-1',
    'ventana',
    'x',
    -11,
    1,
    156,
    5,
    2.4,
    2.6,
    'Ventana alta de la sala',
  ),
  placa(
    'fachada-sala-izq-puerta',
    'puerta',
    'x',
    -11,
    1,
    168,
    1.05,
    1.2,
    2.1,
    'Puerta lateral de la sala',
  ),
  placa(
    'fachada-sala-izq-ventana-2',
    'ventana',
    'x',
    -11,
    1,
    174,
    5,
    2.4,
    2.6,
    'Ventana alta de la sala',
  ),
  placa(
    'fachada-sala-der-ventana-1',
    'ventana',
    'x',
    11,
    -1,
    156,
    5,
    2.4,
    2.6,
    'Ventana alta de la sala',
  ),
  placa(
    'fachada-sala-der-ventana-2',
    'ventana',
    'x',
    11,
    -1,
    170,
    5,
    2.4,
    2.6,
    'Ventana alta de la sala',
  ),
  placa(
    'fachada-sala-fondo-izq',
    'ventana',
    'z',
    179,
    -1,
    -6,
    4.5,
    2.4,
    2.6,
    'Ventana del fondo de la sala',
  ),
  // La ventana central se quitó (2026-12-21): caería en medio del hueco
  // roto por el que se pasa al siguiente nivel.
  placa(
    'fachada-sala-fondo-der',
    'ventana',
    'z',
    179,
    -1,
    6,
    4.5,
    2.4,
    2.6,
    'Ventana del fondo de la sala',
  ),
];

/* ─────────────────────────── Figuras de escala ───────────────────────── */

/**
 * Un "jugador" de CARTÓN PIEDRA: 0,6 × 1,7 × 1,7 m (medidas de
 * `CONFIG.anchoJugador` y `CONFIG.alturaJugador`). No juega nada: existe
 * solo para ver en pantalla si los huecos, puertas y obstáculos encajan
 * con el personaje real. Se comprueba en `pruebas/nivel-1.test.ts`.
 *
 * Dónde está cada una y qué comprueba:
 * - `escala-salida`: el paso del pilono (15 m) frente al jugador.
 * - `escala-ropa`: el carril libre de la primera cuerda de ropa (4 m).
 * - `escala-sala`: la meta y el espacio de la sala de puzle.
 */
const ESCALA: Caja[] = [
  caja(
    'escala-salida',
    0.6,
    1.7,
    0.6,
    4.5,
    0.85,
    -4,
    PALETA.referencia,
    'Jugador de escala (S02)',
  ),
  caja(
    'escala-ropa',
    0.6,
    1.7,
    0.6,
    4,
    0.85,
    18,
    PALETA.referencia,
    'Jugador de escala (S02)',
  ),
  caja(
    'escala-sala',
    0.6,
    1.7,
    0.6,
    6,
    0.85,
    176,
    PALETA.referencia,
    'Jugador de escala (S02)',
  ),
];

/* ───────────────────────────── Obstáculos ────────────────────────────── */

/** Cae desde 14 m, avisa 1,4 s en lo alto y descansa 1,6 s en el suelo. */
function cai(id: string, x: number, z: number, desfase: number): Caja {
  return modelar(
    obstaculo(
      id,
      {
        tipo: 'cicloVertical',
        base: { x, y: 1.25, z },
        altura: 14,
        esperaArriba: 1.4,
        duracionCaida: 0.8,
        esperaSuelo: 1.6,
        desfase,
      },
      2.5,
      2.5,
      2.5,
      PALETA.grisOscuro,
      'Piedra que cae con sombra de aviso (U5/U2)',
    ),
    // En vez de una caja: una roca de Blender. La altura sigue siendo 2,5 m
    // (la comprueba la pruebas/nivel-1.test.ts: no se puede saltar).
    'roca-grande',
    // Giro distinto en cada piedra, derivado de su z: sin números mágicos
    // sueltos y sin que dos piedras queden idénticas.
    (z * 0.61) % (Math.PI * 2),
  );
}

/**
 * Movimiento compartido por todo lo que cruza de lado a lado.
 * Devuelve el tipo concreto de `recorrido` (no la unión entera) para que
 * quien quiera pueda añadirle `rodar` sin que TypeScript se queje.
 */
function movimientoCruce(
  z: number,
  duracion: number,
  espera: number,
  desfase: number,
  ancho: number,
): Extract<Movimiento, { tipo: 'recorrido' }> {
  return {
    tipo: 'recorrido',
    inicio: { x: -ancho, y: 0.7, z },
    fin: { x: ancho, y: 0.7, z },
    duracion,
    espera,
    desfase,
  };
}

/**
 * El único animal del nivel: un jabalí modelado en Blender (U1/D020) que
 * cruza el corredor. Mira hacia +X, que es hacia donde anda.
 */
function cruzaAnimal(
  id: string,
  z: number,
  duracion: number,
  espera: number,
  desfase: number,
  ancho: number,
): Caja {
  return modelar(
    obstaculo(
      id,
      movimientoCruce(z, duracion, espera, desfase, ancho),
      2.6,
      1.4,
      1.2,
      PALETA.animal,
      'Jabalí que cruza (U1)',
    ),
    'animal',
  );
}

/**
 * Roca que cruza: mismo recorrido que el animal, pero con modelo de
 * piedra. Es lo que queda de la "manada" (decisión del usuario
 * 2026-12-20: un solo animal y el resto rocas). Además RUEDA sobre el
 * suelo en vez de deslizarse (petición del usuario 2026-12-21); el
 * jabalí no, él anda.
 */
function rocaQueCruza(
  id: string,
  z: number,
  duracion: number,
  espera: number,
  desfase: number,
  ancho: number,
): Caja {
  const movimiento: Movimiento = {
    ...movimientoCruce(z, duracion, espera, desfase, ancho),
    rodar: true,
  };
  return modelar(
    obstaculo(
      id,
      movimiento,
      2.6,
      1.4,
      1.2,
      PALETA.grisOscuro,
      'Roca que cruza el corredor (rueda, no se arrastra)',
    ),
    'roca-grande',
    // Giro distinto por pieza, derivado de su z (sin números mágicos).
    (z * 0.61) % (Math.PI * 2),
  );
}

// Los extremos del cruce se dejan a 1,3 m del muro (medio animal): si no,
// el obstáculo esperaría fuera de escena medio dentro del muro.
const ANCHO_CRUCE_TRAMO1 = 4.7;
const ANCHO_CRUCE_TRAMO2 = 6.7;

const OBSTACULOS: Caja[] = [
  // Tramo 1 (muy amable: todo se ve venir).
  cai('piedra-tramo1-1', -2, 8, 0),
  cruzaAnimal('animal-tramo1', 58, 4, 3, 0, ANCHO_CRUCE_TRAMO1),
  cai('piedra-tramo1-2', 2.5, 28, 1.1),
  cai('piedra-tramo1-3', -1, 50, 2.3),

  // Tramo 2 (mezcla: timing + esquivar). Las cinco piezas que antes eran
  // una manada son ahora rocas; sus tiempos se sortean al empezar la
  // partida (`sortearAzar`), así que aquí solo se pone el reparto base.
  cai('piedra-tramo2-1', -3, 76, 0.4),
  rocaQueCruza('roca-cruza-1', 116, 3, 4, 0, ANCHO_CRUCE_TRAMO2),
  rocaQueCruza('roca-cruza-2', 116.5, 3, 4, 1.2, ANCHO_CRUCE_TRAMO2),
  rocaQueCruza('roca-cruza-3', 117.5, 3, 4, 2.4, ANCHO_CRUCE_TRAMO2),
  cai('piedra-tramo2-2', 3, 104, 1.7),
  cai('piedra-tramo2-3', -2, 128, 2.9),
  rocaQueCruza('roca-cruza-4', 139.5, 3.2, 3.8, 0.5, ANCHO_CRUCE_TRAMO2),
  rocaQueCruza('roca-cruza-5', 141, 3.2, 3.8, 2, ANCHO_CRUCE_TRAMO2),
];

/* ──────────────────────────── Marcadores ─────────────────────────────── */

const MARCAS_SIN_AVISO: Marca[] = [
  marca('salida', 'salida', 0, -4, 3, 0.06, 'Disco de salida'),
  // Flecha verde que parpadea desde el inicio apuntando a +Z (petición
  // 2026-12-21): su "radio" es la media longitud, así que mide 3 m y
  // queda justo delante del disco, en el carril.
  marca(
    'flecha-salida',
    'flecha',
    0,
    1,
    1.5,
    0.06,
    'Flecha verde que parpadea hacia el recorrido',
  ),
  // Checkpoints en niebla (cilindro de 4 m): z=108 reparte el tramo 2
  // (petición 2026-12-21, "otro a la mitad de calle") y el de z=176
  // marca el HUECO ROTO del fondo: desde hoy la meta ya no es un disco
  // blanco ("el circulo blanco lo quitas"), es ese paso al siguiente
  // nivel. En S02 sigue siendo provisional hasta que existan los tramos
  // 3 y 4 (ADR-0010).
  marca('checkpoint-1', 'checkpoint', 0, 66, 3, 0.06, 'Fin del tramo 1'),
  marca('checkpoint-2', 'checkpoint', 0, 108, 3, 0.06, 'Mitad del tramo 2'),
  marca('checkpoint-3', 'checkpoint', 0, 150, 3, 0.06, 'Fin del tramo 2'),
  marca(
    'checkpoint-final',
    'checkpoint',
    0,
    176,
    3,
    0.06,
    'Hueco roto al siguiente nivel',
  ),
  marca('sala-puzle', 'sala', 0, 165, 5, 0.06, 'Sala de estatuas (D006)'),
];

/**
 * Sombras de aviso de las piedras que caen: salen de las propias piezas,
 * una por piedra y en su misma posición, con `vinculo` a su id. Así no se
 * puede olvidar ninguna (si falta, el test lo ve) y la sombra se dibuja
 * al ritmo de SU piedra: aparece mientras cae, en vez de ser un punto
 * negro clavado en el suelo (queja del usuario, 2026-12-20).
 */
const AVISOS: Marca[] = OBSTACULOS.filter(
  (piedra) => piedra.movimiento?.tipo === 'cicloVertical',
).map((piedra) => ({
  ...marca(
    `aviso-${piedra.id}`,
    'aviso',
    piedra.posicion.x,
    piedra.posicion.z,
    2,
    0.04,
    `Dónde va a caer ${piedra.id}`,
  ),
  vinculo: piedra.id,
}));

const MARCAS: Marca[] = [...MARCAS_SIN_AVISO, ...AVISOS];

/**
 * Pasos intencionados del perímetro (2026-12-21): el hueco roto del
 * fondo de la sala. Va declarado sobre la línea del borde del suelo
 * (z = 180), que es donde muestrea `comprobarBordes`; sin esta
 * declaración, la validación exigiría muro en todo el borde y no se
 * podría abrir la salida al siguiente nivel.
 */
const PASOS: Paso[] = [
  {
    id: 'paso-hueco-sala',
    posicion: { x: 0, y: 0, z: 180 },
    ancho: 4.8,
    descripcion: 'Hueco roto: salida al siguiente nivel',
  },
];

/* ──────────────────────────────── Nivel ──────────────────────────────── */

export const NIVEL_1: Nivel = {
  id: 'nivel-1',
  nombre: 'Templo de las Tres Aguas',
  suelos: texturar(SUELOS, 'empedrado'),
  estructura: ESTRUCTURA.concat(
    texturar(MUROS, 'muro-caliza'),
    ESCALA,
    NATURALEZA,
    FACHADAS,
  ),
  obstaculos: OBSTACULOS,
  marcas: MARCAS,
  pasos: PASOS,
  // El encuadre de sombras tiene que cubrir el templo entero: sin esto
  // las sombras parpadean o desaparecen (problema conocido, AGENTS §12).
  sombra: { centro: { x: -30, y: 0, z: 75 }, radio: 135 },
  // Vista de cámara recomendada: la calle del tramo 2 con las rocas que
  // CRUZAN ruedan en medio del carril (petición del usuario 2026-12-21:
  // "las rocas que van por el suelo deben rodar, no arrastrarse"), el
  // checkpoint de niebla de la mitad (z = 108) y el relleno nuevo pegado
  // a los muros.
  vista: {
    posicion: { x: 6.5, y: 4.5, z: 97 },
    objetivo: { x: -2, y: 1, z: 124 },
  },
};
