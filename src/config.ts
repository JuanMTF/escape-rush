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
  /**
   * Máximo de vértices por malla cuando se carga un GLB de prueba sin
   * geometría reducida (el GLB de white_mesh trae ~415k vértices, demasiado
   * para el juego; se recorta a esta cantidad al cargar).
   */
  maxVerticesMallaPrueba: 50000,
  /** Ancho de la cápsula de colisión del jugador, en metros. */
  anchoJugador: 0.6,
  /* ──────────────────────── Personaje (S03) ───────────────────────── */

  /** Radio de la cápsula del jugador, en metros (anchoJugador / 2). */
  radioJugador: 0.3,
  /** Velocidad máxima corriendo, en m/s. */
  velocidadJugador: 6,
  /** Aceleración en m/s²: cuánto tarda en llegar a la velocidad máxima. */
  aceleracionJugador: 24,
  /** Velocidad de salida del salto, en m/s (salta ~1,6 m con g=9,8). */
  velocidadSalto: 5.6,
  /** Giro máximo del personaje, en radianes por segundo. */
  velocidadGiroJugador: 12,
  /** Por debajo de esta velocidad plana el personaje está «quieto» (m/s). */
  velocidadQuieta: 0.15,
  /** Velocidad plana a partir de la cual corre en vez de caminar (m/s). */
  velocidadCaminar: 2.5,
  /** Segundos que se ve la pose de «aterrizar» antes de volver al suelo
   *  (la animación dura 0,5 s: si no se sostiene, la vista la cambia en
   *  el siguiente fotograma y nunca se llega a ver). */
  duracionAterrizaje: 0.45,
  /** Segundos del fundido al cambiar de animación (evita el salto raro). */
  duracionMezclaAnimacion: 0.15,
  /** Altura del ojo de la cámara sobre los pies, en metros. */
  alturaOjoJugador: 1.5,
  /** Distancia de la cámara de tercera persona al personaje, en metros. */
  distanciaCamaraTercera: 4.5,
  /** Seguimiento de la cámara: cuánto se acerca por segundo (lerp). */
  suavidadCamara: 12,
  /** Inclinación máxima de la cámara del personaje, en grados. */
  inclinacionMaximaCamara: 60,
  /** Inclinación al arrancar: negativa = cámara por encima de la cabeza. */
  inclinacionCamaraInicial: -7,
  /** Cota mínima de la cámara sobre los pies: no puede ir bajo el suelo. */
  alturaMinimaCamara: 0.5,
  /** Giro de la cámara con las teclas Q/E, en radianes por segundo. */
  velocidadGiroCamaraTeclas: 2.4,
  /**
   * A qué velocidad (rad/s) se acerca la cámara al giro del personaje
   * cuando está en modo seguimiento (S03). Por debajo del giro del cuerpo
   * (12) para que la cámara llegue detrás y no le gire el cuello, y
   * también por debajo de las teclas Q/E (2,4): el seguimiento automático
   * nunca debe ganarle las manos al jugador.
   *
   * Estaba en 6 y el usuario pidió bajarlo (2026-12-23): "marea y te
   * lleva donde no quieres". A 1,5 da media vuelta en ~2 s.
   */
  velocidadSeguimientoCamara: 1.5,
  /** Paso mínimo que la cápsula salta sola (bordes de 20 cm), en metros. */
  saltoAutomatico: 0.3,
  /** Ángulo máximo que la cápsula puede subir sin resbalar, en grados. */
  pendienteMaxima: 50,
  /** Ángulo a partir del cual la cápsula RESBALA en vez de aguantar. */
  pendienteResbaladiza: 55,
  /** Pellejo entre la cápsula y el muro: si es 0, se queda pegada. */
  separacionColision: 0.02,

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
