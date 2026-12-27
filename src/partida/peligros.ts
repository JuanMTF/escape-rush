/**
 * Peligros del circuito: qué le pasa al jugador si choca con un obstáculo
 * que se mueve (S04). Lógica PURA, sin Rapier ni three: se prueba con
 * Vitest y la aplica `main.ts` con las posiciones que ya calcula Rapier.
 *
 * Reglas decididas por el usuario (chat, 2026-12-27):
 * - Las rocas que CAEN matan.
 * - Lo que CRUZA (animal, ropa con viento) solo empuja, en su dirección.
 * - Nada de esto afecta al suelo ni a la estructura: esos ya colisionan.
 */
import { CONFIG } from '../config';
import type { Caja, Movimiento, Punto3 } from '../mapa/tipos';
import { posicionEn } from '../mapa/trayectorias';

/** Qué ocurre al tocar el obstáculo. */
export type ReaccionObstaculo = 'ninguna' | 'empujon' | 'muerte';

/** Resultado del choque: la reacción y, si empuja, hacia dónde. */
export interface GolpeObstaculo {
  reaccion: ReaccionObstaculo;
  /**
   * Dirección UNITARIA del empuje en el plano XZ (`null` si no empuja).
   * Es por donde va el obstáculo, no por donde mira el jugador.
   */
  direccion: Punto3 | null;
}

/** Caja girada: mitades del AABB que la rodea, en el mundo. */
interface AABB {
  centro: Punto3;
  mitad: Punto3;
}

/**
 * Caja del obstáculo ya MOVIDA a los `segundos` del reloj del juego, con
 * su giro de Y metido en las mitades (el AABB de una caja girada es más
 * ancho: sin esto, una losa girada se atravesaría por las esquinas).
 *
 * @param caja pieza del nivel (tiene `movimiento`)
 * @param segundos reloj de la lógica, el mismo que usa `cargador.ts`
 */
export function aabbObstaculo(caja: Caja, segundos: number): AABB {
  // Sin `movimiento` la caja se queda donde dice su dato (suelo, muro):
  // así la misma función sirve para comprobar toques contra piezas fijas.
  const movimiento = caja.movimiento;
  const centro =
    movimiento === undefined ? caja.posicion : posicionEn(movimiento, segundos);
  const giro = caja.rotacionY ?? 0;
  const seno = Math.abs(Math.sin(giro));
  const coseno = Math.abs(Math.cos(giro));
  const hx = caja.tamaño.x / 2;
  const hz = caja.tamaño.z / 2;
  return {
    centro,
    mitad: {
      x: coseno * hx + seno * hz,
      y: caja.tamaño.y / 2,
      z: seno * hx + coseno * hz,
    },
  };
}

/**
 * Distancia de un punto a una caja en el plano XZ (0 si está dentro).
 * Se usa con el eje vertical aparte, porque la cápsula es un segmento.
 */
function distanciaPlanoXZ(punto: Punto3, caja: AABB): number {
  const dx = Math.max(Math.abs(punto.x - caja.centro.x) - caja.mitad.x, 0);
  const dz = Math.max(Math.abs(punto.z - caja.centro.z) - caja.mitad.z, 0);
  return Math.hypot(dx, dz);
}

/**
 * ¿Toca la cápsula del jugador a la caja? PURA.
 *
 * La cápsula es un segmento vertical (de pies+radio a pies+altura−radio)
 * con radio `radioJugador`: la distancia mínima a una caja se saca eje
 * por eje, así que el resultado es exacto y no hay que muestrear puntos.
 *
 * @param posicion pies del jugador
 * @param caja caja ya colocada en el mundo (`aabbObstaculo`)
 * @param radio radio de la cápsula
 * @param altura altura total de la cápsula
 */
export function tocaCapsula(
  posicion: Punto3,
  caja: AABB,
  radio: number,
  altura: number,
): boolean {
  const distanciaXZ = distanciaPlanoXZ(posicion, caja);
  if (distanciaXZ > radio) return false;

  // Segmento vertical de la cápsula, en el eje Y.
  const yInferior = posicion.y + radio;
  const ySuperior = posicion.y + altura - radio;
  const yCaja0 = caja.centro.y - caja.mitad.y;
  const yCaja1 = caja.centro.y + caja.mitad.y;
  const distanciaY = Math.max(yCaja0 - ySuperior, yInferior - yCaja1, 0);
  return distanciaY <= radio;
}

/**
 * Qué le pasa al jugador si choca con este obstáculo en este instante. PURA.
 *
 * @param caja pieza con `movimiento`
 * @param segundos reloj del juego (mismo que `cargador.ts`)
 * @param posicionJugador pies del jugador
 */
export function golpeObstaculo(
  caja: Caja,
  segundos: number,
  posicionJugador: Punto3,
): GolpeObstaculo {
  const movimiento = caja.movimiento;
  if (movimiento === undefined) return sinGolpe();

  const cajaMovida = aabbObstaculo(caja, segundos);
  const toca = tocaCapsula(
    posicionJugador,
    cajaMovida,
    CONFIG.radioJugador,
    CONFIG.alturaJugador,
  );
  if (!toca) return sinGolpe();

  if (movimiento.tipo === 'cicloVertical') {
    // La piedra que cae es letal: no se esquiva «por los pelos».
    return { reaccion: 'muerte', direccion: null };
  }

  // Lo que cruza empuja por donde va. Si el recorrido no tiene dirección
  // (ida y vuelta al mismo sitio), se aparta del centro de la pieza.
  const direccion = direccionRecorrido(movimiento);
  return { reaccion: 'empujon', direccion };
}

function sinGolpe(): GolpeObstaculo {
  return { reaccion: 'ninguna', direccion: null };
}

/**
 * ¿El jugador pisa una superficie resbaladiza? PURA.
 *
 * Sirve para la losa mojada con musgo (S04): la caja se marca con
 * `resbaladiza: true` en el nivel y aquí solo se compara con ella, así
 * que vale para cualquier pieza futura con la misma marca.
 *
 * @param posicion pies del jugador
 * @param losa caja marcada como resbaladiza
 */
export function esResbaladiza(posicion: Punto3, losa: Caja): boolean {
  const caja = aabbObstaculo(losa, 0);
  if (distanciaPlanoXZ(posicion, caja) > 0) return false;
  // Pies cerca de la cara superior: ni volando por encima ni cayendo
  // por debajo del canto cuenta como pisarla.
  const cara = caja.centro.y + caja.mitad.y;
  return Math.abs(posicion.y - cara) <= CONFIG.margenResbaladiza;
}

/** Dirección unitaria del recorrido en XZ (o `null` si no se mueve). */
function direccionRecorrido(
  movimiento: Extract<Movimiento, { tipo: 'recorrido' }>,
): Punto3 | null {
  const dx = movimiento.fin.x - movimiento.inicio.x;
  const dz = movimiento.fin.z - movimiento.inicio.z;
  const modulo = Math.hypot(dx, dz);
  if (modulo < 1e-6) return null;
  return { x: dx / modulo, y: 0, z: dz / modulo };
}
