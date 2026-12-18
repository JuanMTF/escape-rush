/**
 * Todos los números del juego viven aquí (AGENTS.md §4).
 * Nada de mágicos sueltos por el código: si un valor cambia, cambia aquí.
 */
export const CONFIG = {
  /** Segundos que avanza la lógica en cada paso fijo: 60 Hz (requisito). */
  pasoFijo: 1 / 60,
  /** Fotogramas máximo por salto: evita la "espiral de la muerte" si el
   * navegador se frena; el tiempo sobrante se descarta. */
  maxPasosPorFotograma: 5,
  /** Tope de segundos que se acumulan de golpe (pestaña en segundo plano). */
  tiempoMaximoPorFotograma: 0.25,
  /** Gravedad en m/s² para Rapier (se usa desde la S04). */
  gravedad: -9.8,
  /** Cielo de la escena (color en hexadecimal). */
  colorCielo: 0x87ceeb,
  /** Intensidad de la luz solar direccional. */
  intensidadLuzSolar: 1.6,
  /** Intensidad de la luz ambiental (rellena las sombras). */
  intensidadLuzAmbiente: 0.45,
  /** Lado del cuadrado del suelo, en metros. */
  tamañoSuelo: 100,
  /** Cámara: campo de vertical en grados. */
  campoVision: 60,
} as const;
