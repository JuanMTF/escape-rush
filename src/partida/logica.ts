/**
 * Lógica de juego PURA: sin three, sin DOM, sin red (AGENTS.md §4).
 * Así se puede probar con Vitest sin renderizar nada.
 *
 * De momento solo lleva el reloj de la carrera; las reglas llegan en la S05.
 */
let segundosTranscurridos = 0;

/** Avanza la lógica exactamente `dt` segundos (dt siempre es 1/60). */
export function pasoLogico(dt: number): void {
  segundosTranscurridos += dt;
}

/** Vuelve a cero el reloj (nueva carrera). */
export function reiniciarLogica(): void {
  segundosTranscurridos = 0;
}

/** Segundos de carrera transcurridos desde el último reinicio. */
export function tiempoTranscurrido(): number {
  return segundosTranscurridos;
}
