/**
 * Trayectorias de los obstáculos: lógica PURA, sin three ni DOM.
 *
 * Se puede probar con Vitest sin renderizar nada (AGENTS.md §3). El dibujo
 * lo hace `cargador.ts` preguntando aquí "¿dónde está esto a los t segundos".
 */
import type { Movimiento, Punto3 } from './tipos';

/** Segundos que dura un ciclo entero (y luego se repite). */
export function duracionCiclo(movimiento: Movimiento): number {
  if (movimiento.tipo === 'recorrido') {
    return movimiento.duracion + movimiento.espera;
  }
  return (
    movimiento.esperaArriba + movimiento.duracionCaida + movimiento.esperaSuelo
  );
}

/**
 * Posición del centro del obstáculo a los `segundos` del ciclo.
 *
 * Los ciclos se repiten: se toma el tiempo dentro del ciclo actual. Un
 * tiempo negativo se trata como 0 para no desbordar con el módulo.
 */
export function posicionEn(movimiento: Movimiento, segundos: number): Punto3 {
  const ciclo = duracionCiclo(movimiento);
  // `desfase` adelanta o retrasa el ciclo de este obstáculo concreto.
  const t = normalizar(segundos + (movimiento.desfase ?? 0), ciclo);

  return movimiento.tipo === 'recorrido'
    ? posicionRecorrido(movimiento, t)
    : posicionCaida(movimiento, t);
}

/** Recorrido lineal de `inicio` a `fin` y vuelta a empezar. */
function posicionRecorrido(
  movimiento: Extract<Movimiento, { tipo: 'recorrido' }>,
  t: number,
): Punto3 {
  // Durante `espera` se queda quieta en `fin`.
  const avance = Math.min(t / movimiento.duracion, 1);
  return mezclar(movimiento.inicio, movimiento.fin, avance);
}

/**
 * Caída con aceleración: no es lineal porque una piedra no baja a paso de
 * tortuga. Se usa t² (caída libre aproximada) para que el aviso previo
 * dure lo justo y el golpe sea seco.
 */
function posicionCaida(
  movimiento: Extract<Movimiento, { tipo: 'cicloVertical' }>,
  t: number,
): Punto3 {
  const { base, altura, esperaArriba, duracionCaida } = movimiento;
  const yAlto = base.y + altura;

  if (t < esperaArriba) {
    return { ...base, y: yAlto };
  }
  const cayendo = t - esperaArriba;
  if (cayendo < duracionCaida) {
    const u = cayendo / duracionCaida;
    return { ...base, y: yAlto - altura * u * u };
  }
  // Ya está en el suelo hasta que vuelva a empezar el ciclo.
  return { ...base };
}

/**
 * Tiempo dentro del ciclo: siempre `0 <= t < ciclo`.
 *
 * Al caer justo en el límite (`t % ciclo === 0`) se vuelve a 0, es decir,
 * al principio del ciclo: así un obstáculo que termina su recorrido
 * reaparece en el origen en el mismo fotograma en que le tocaría.
 */
function normalizar(segundos: number, ciclo: number): number {
  if (segundos <= 0) return 0;
  const resto = segundos % ciclo;
  // Por coma flotante, 3,8 % 3,8000000000000003 devuelve 3,8 en vez de
  // 0 (1,4 + 0,8 + 1,6 no es exactamente 3,8). Sin este redondeo el
  // ciclo nunca llegaría a cerrarse y el obstáculo no volvería al inicio.
  return ciclo - resto < 1e-9 ? 0 : resto;
}

/** Punto intermedio entre dos posiciones (0 = `a`, 1 = `b`). */
function mezclar(a: Punto3, b: Punto3, t: number): Punto3 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
}
