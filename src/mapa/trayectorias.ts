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

/**
 * Opacidad de la sombra de aviso mientras el obstáculo no cae: 0 = no se
 * ve. Sube hasta `OPACIDAD_AVISO` a medida que la piedra baja, y ahí
 * queda hasta el final del ciclo.
 *
 * @param segundos tiempo desde el inicio de la carrera
 */
export function avisoEn(movimiento: Movimiento, segundos: number): number {
  if (movimiento.tipo !== 'cicloVertical') return 1;
  const ciclo = duracionCiclo(movimiento);
  const t = normalizar(segundos + (movimiento.desfase ?? 0), ciclo);
  const { esperaArriba, duracionCaida } = movimiento;

  // En lo alto (espera): la sombra aún no está, el suelo queda limpio.
  if (t < esperaArriba) return 0;
  // Cayendo: aparece poco a poco, igual que la piedra se acerca.
  const cayendo = t - esperaArriba;
  if (cayendo < duracionCaida) return cayendo / duracionCaida;
  // Apoyada: sombra completa (debajo de la propia piedra).
  return 1;
}

/**
 * Giro de rodadura a los `segundos` del ciclo: eje horizontal perpendicular
 * al recorrido y ángulo en radianes. Rodar sin resbalar: ángulo = metros
 * recorridos / radio, de modo que la parte alta de la roca avanza lo mismo
 * que el suelo por debajo (si el ángulo no acompaña, "arrastra").
 *
 * Petición del usuario del 2026-12-21: "las rocas que van por el suelo
 * deben rodar, no arrastrarse". Devuelve `null` cuando el movimiento no
 * rueda (el jabalí anda con las patas) o cuando no hay nada que rodar.
 *
 * @param radio distancia del centro de la roca al suelo: con ese radio el
 *   giro la mantiene apoyada sin hundirse ni flotar.
 */
export function rodaduraEn(
  movimiento: Movimiento,
  segundos: number,
  radio: number,
): { eje: Punto3; angulo: number } | null {
  if (
    movimiento.tipo !== 'recorrido' ||
    movimiento.rodar !== true ||
    radio <= 0
  ) {
    return null;
  }
  const ciclo = duracionCiclo(movimiento);
  const t = normalizar(segundos + (movimiento.desfase ?? 0), ciclo);
  // Mismo avance que `posicionRecorrido`: durante la espera, quieta.
  const avance = Math.min(t / movimiento.duracion, 1);

  const dx = movimiento.fin.x - movimiento.inicio.x;
  const dz = movimiento.fin.z - movimiento.inicio.z;
  const longitud = Math.hypot(dx, dz);
  if (longitud === 0) return null;

  // ŷ × dirección del recorrido: cruzando en +x sale (0, 0, −1), que
  // gira la parte alta de la roca hacia delante (rodar de verdad).
  const eje = { x: dz / longitud, y: 0, z: -dx / longitud };
  return { eje, angulo: (avance * longitud) / radio };
}

/**
 * Opacidad de la flecha de dirección a los `segundos` del juego: parpadea
 * siempre entre 0,25 y 1,0 con un ciclo de un segundo, para que se vea
 * "viva" desde el primer instante (petición del usuario 2026-12-21:
 * "una flecha verde que parpadea en la dirección correcta cuando empiece
 * el juego").
 *
 * Lógica pura: quien la dibuja (`cargador.ts`) solo pinta el resultado.
 *
 * @param segundos tiempo desde el inicio de la partida
 * @param periodo duración de un ciclo de parpadeo, en segundos
 */
export function parpadeoEn(segundos: number, periodo = 1): number {
  const seno = Math.sin((segundos / periodo) * Math.PI * 2);
  // 0,625 ± 0,375: el máximo (1,0) cae a un cuarto de ciclo y el mínimo
  // (0,25) a tres cuartos; nunca se apaga del todo ni se queda fija.
  return 0.625 + 0.375 * seno;
}

/** Punto intermedio entre dos posiciones (0 = `a`, 1 = `b`). */
function mezclar(a: Punto3, b: Punto3, t: number): Punto3 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
}
