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
import { caja, fila, marca, obstaculo, paredLineal, suelo } from './auxiliares';
import { PALETA } from './paleta';
import type { Caja, Marca, Nivel } from './tipos';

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
  paredLineal(
    'muro-sala-fondo',
    -11,
    179.5,
    11,
    179.5,
    ALTO_MURO_SALA,
    GROSOR_MURO,
    PALETA.grisNeutro,
    'Fondo de la sala',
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

const ESTRUCTURA: Caja[] = [
  // Plataforma del templo: 2 m por debajo del circuito. Ahí irá el agua
  // cuando suba (D005, S11); de momento solo da suelo a la vista.
  caja(
    'terreno',
    120,
    4,
    260,
    -30,
    -4,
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
  // punto del circuito (ADR-0006).
  ...fila(6, (i) =>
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

  // Puestos del mercado: 3 a cada lado de la plaza (D017).
  ...fila(6, (i) => {
    const izquierdo = i < 3;
    const x = izquierdo ? -13 : 13;
    const z = -30 + (i % 3) * 6;
    return caja(
      `puesto-${i}-mostrador`,
      5,
      1.2,
      2.5,
      x,
      0.6,
      z,
      PALETA.madera,
      'Puesto del mercado',
    );
  }),
  ...fila(6, (i) => {
    const izquierdo = i < 3;
    const x = izquierdo ? -13 : 13;
    const z = -30 + (i % 3) * 6;
    return caja(
      `puesto-${i}-toldo`,
      5.5,
      0.3,
      3.2,
      x,
      2.6,
      z,
      PALETA.tela,
      'Toldo del puesto',
    );
  }),
  ...fila(6, (i) => {
    const izquierdo = i < 3;
    const x = izquierdo ? -13 : 13;
    const z = -30 + (i % 3) * 6;
    return caja(
      `puesto-${i}-respaldo`,
      5,
      1.25,
      0.3,
      x,
      1.825,
      z,
      PALETA.madera,
      'Respaldo del puesto',
    );
  }),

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

  // Losa mojada con musgo: resbala (T3, tramo 2).
  caja(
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

  // Pedestales de la sala: sitio donde irán las estatuas del puzle (D006).
  caja('pedestal-1', 2, 1.5, 2, -6, 0.75, 160, PALETA.caliza, 'Estatua 1'),
  caja('pedestal-2', 2, 1.5, 2, 0, 0.75, 172, PALETA.caliza, 'Estatua 2'),
  caja('pedestal-3', 2, 1.5, 2, 6, 0.75, 160, PALETA.caliza, 'Estatua 3'),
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
  return obstaculo(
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
  );
}

/** Cruza el corredor de lado a lado. */
function cruza(
  id: string,
  z: number,
  duracion: number,
  espera: number,
  desfase: number,
  ancho: number,
): Caja {
  return obstaculo(
    id,
    {
      tipo: 'recorrido',
      inicio: { x: -ancho, y: 0.7, z },
      fin: { x: ancho, y: 0.7, z },
      duracion,
      espera,
      desfase,
    },
    2.6,
    1.4,
    1.2,
    PALETA.animal,
    'Animal que cruza (U1)',
  );
}

// Los extremos del cruce se dejan a 1,3 m del muro (medio animal): si no,
// el animal esperaría fuera de escena medio dentro del muro.
const ANIMAL_TRAMO1 = 4.7;
const ANIMAL_TRAMO2 = 6.7;

const OBSTACULOS: Caja[] = [
  // Tramo 1 (muy amable: todo se ve venir).
  cai('piedra-tramo1-1', -2, 8, 0),
  cruza('animal-tramo1', 58, 4, 3, 0, ANIMAL_TRAMO1),
  cai('piedra-tramo1-2', 2.5, 28, 1.1),
  cai('piedra-tramo1-3', -1, 50, 2.3),

  // Tramo 2 (mezcla: timing + esquivar).
  cai('piedra-tramo2-1', -3, 76, 0.4),
  cai('piedra-tramo2-2', 3, 104, 1.7),
  cruza('manada-1', 116, 3, 4, 0, ANIMAL_TRAMO2),
  cruza('manada-2', 116.5, 3, 4, 1.2, ANIMAL_TRAMO2),
  cruza('manada-3', 117.5, 3, 4, 2.4, ANIMAL_TRAMO2),
  cai('piedra-tramo2-3', -2, 128, 2.9),
  cruza('manada-4', 139.5, 3.2, 3.8, 0.5, ANIMAL_TRAMO2),
  cruza('manada-5', 141, 3.2, 3.8, 2, ANIMAL_TRAMO2),
];

/* ──────────────────────────── Marcadores ─────────────────────────────── */

const MARCAS: Marca[] = [
  marca('salida', 'salida', 0, -4, 3, 0.06, 'Disco de salida'),
  marca('checkpoint-1', 'checkpoint', 0, 66, 3, 0.06, 'Fin del tramo 1'),
  marca('checkpoint-2', 'checkpoint', 0, 150, 3, 0.06, 'Fin del tramo 2'),
  marca('sala-puzle', 'sala', 0, 165, 5, 0.06, 'Sala de estatuas (D006)'),
  // La meta está al final de la sala; en S02 es provisional hasta que
  // existan los tramos 3 y 4 (ADR-0010).
  marca('meta', 'meta', 0, 176, 4, 0.06, 'Meta provisional'),

  // Sombras de aviso: marcan dónde va a caer la piedra. Sin ellas el
  // obstáculo sería injusto (principio "justo, no punitivo").
  marca('aviso-caida-1', 'aviso', -2, 8, 2, 0.04),
  marca('aviso-caida-2', 'aviso', 2.5, 28, 2, 0.04),
  marca('aviso-caida-3', 'aviso', -1, 50, 2, 0.04),
  marca('aviso-piedra-1', 'aviso', -3, 76, 2, 0.04),
  marca('aviso-piedra-2', 'aviso', 3, 104, 2, 0.04),
  marca('aviso-piedra-3', 'aviso', -2, 128, 2, 0.04),
];

/* ──────────────────────────────── Nivel ──────────────────────────────── */

export const NIVEL_1: Nivel = {
  id: 'nivel-1',
  nombre: 'Templo de las Tres Aguas',
  suelos: SUELOS,
  estructura: ESTRUCTURA.concat(MUROS, ESCALA),
  obstaculos: OBSTACULOS,
  marcas: MARCAS,
  // El encuadre de sombras tiene que cubrir el templo entero: sin esto
  // las sombras parpadean o desaparecen (problema conocido, AGENTS §12).
  sombra: { centro: { x: -30, y: 0, z: 75 }, radio: 135 },
  // Vista de cámara recomendada: se ve el circuito entero hacia el fondo
  // (salida y meta) y en primer plano la figura de escala magenta, que es
  // la referencia del tamaño del jugador (1,7 m).
  vista: {
    posicion: { x: 20, y: 18, z: -50 },
    objetivo: { x: -4, y: -5, z: 60 },
  },
};
