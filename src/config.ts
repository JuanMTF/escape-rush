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
  /** Altura del jugador de referencia, en metros. Es la medida contra la
   *  que se comprueba el blockout: puertas, huecos y obstáculos tienen
   *  que encajar con un personaje de este tamaño (figuras magenta de
   *  `mapa/nivel-1.ts`). */
  alturaJugador: 1.7,
  /** Ancho de la cápsula de colisión del jugador, en metros. */
  anchoJugador: 0.6,
  /** Cielo de la escena (color en hexadecimal). */
  colorCielo: 0x87ceeb,
  /** Intensidad de la luz solar direccional. */
  intensidadLuzSolar: 1.6,
  /** Intensidad de la luz ambiental (rellena las sombras). */
  intensidadLuzAmbiente: 0.45,
  /** Cámara: campo de vertical en grados. */
  campoVision: 60,
  /** Lejanía del plano de recorte: el circuito mide ~200 m de largo. */
  lejaniaCamara: 1500,
  /** Radio (m) del encuadre de sombras alrededor del centro del nivel.
   *  Si queda pequeño, las sombras desaparecen o parpadean (AGENTS §12). */
  radioSombra: 135,
  /** Tamaño del mapa de sombras en píxeles: 2048 es el compromiso
   *  razonable en un equipo sin tarjeta gráfica. */
  tamañoMapaSombra: 2048,
  /** Desplazamiento de la cámara de vuelo libre, en m/s (S02). */
  velocidadVuelo: 24,
  /** Multiplicador de velocidad al mantener Mayús. */
  factorImpulsoVuelo: 4,
  /** Cuánto gira la cámara por píxel que se arrastra el ratón, en grados. */
  sensibilidadRaton: 0.25,
  /** Inclinación máxima de la cámara de vuelo, en grados. */
  inclinacionMaximaVuelo: 85,
} as const;
