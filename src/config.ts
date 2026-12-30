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
  /**
   * Huella (fondo del escalón) mínima para que el autostep lo suba sin
   * saltar, en metros. Historia: estaba en 0,3 (= `saltoAutomatico`) y
   * la fuente quedaba infranqueable andando (sus huellas medían
   * 0,10-0,29, #157). Con esas huellas el barrido medido dio 0,07 como
   * único valor que subía los 6 escalones. El 2026-12-30 se ensancharon
   * las huellas a 0,35 (#165) y el parámetro sube a 0,15, el valor del
   * plan original (#163): con más margen de huella, la cápsula necesita
   * menos empuje para subir.
   */
  huellaMinimaAutostep: 0.15,
  /** Ángulo máximo que la cápsula puede subir sin resbalar, en grados. */
  pendienteMaxima: 50,
  /** Ángulo a partir del cual la cápsula RESBALA en vez de aguantar. */
  pendienteResbaladiza: 55,
  /** Pellejo entre la cápsula y el muro: si es 0, se queda pegada. */
  separacionColision: 0.02,

  /* ───────────── Paseo de los NPCs del mercado (P4, #159) ───────────── */

  /**
   * Velocidad del paseo de los NPCs, en m/s. Un paso tranquilo: bastante
   * por debajo del jugador que camina (2,5) para que se lean como
   * decoración viva y no compitan por la atención.
   */
  velocidadPaseoNpc: 0.8,
  /** Segundos que se queda el NPC mirando cada waypoint antes de seguir. */
  esperaPaseoNpc: 3,
  /**
   * Distancia (m) a la que un waypoint se considera alcanzado. El avance
   * por paso (0,8 × 1/60 ≈ 0,013) queda muy por debajo, así que el NPC
   * siempre planta EXACTAMENTE en el waypoint y no oscila alrededor.
   */
  llegadaPaseoNpc: 0.05,
  /**
   * Giro máximo del NPC paseando, en radianes por segundo. Por debajo del
   * giro del jugador (12) para que al girar hacia el siguiente waypoint
   * se note el cuerpo girando, no un teletransporte; un giro de 90° tarda
   * ~0,4 s.
   */
  velocidadGiroNpc: 4,

  /* ───────────── Obstáculos, caídas y vidas (S04) ───────────── */

  /**
   * Y por debajo de la cual se considera que el jugador ha caído al vacío
   * (metros). El circuito está sobre y = 0; el hueco roto baja a −2.
   */
  yCaida: -4,
  /** Vidas con las que se empieza la carrera. */
  vidasIniciales: 3,
  /**
   * Si al agotar las vidas se recargan al volver a la salida (S04). La
   * carrera no se corta: el reloj sigue corriendo. Pregunta hecha al
   * usuario por el chat el 2026-12-27.
   */
  recargarVidas: true,
  /**
   * Segundos durante los que el salto sigue valiendo después de salirse
   * del suelo («coyote time»): sin esto, saltar en el borde se siente
   * injusto porque el jugador ya no está «en el suelo».
   */
  coyoteTime: 0.1,
  /**
   * Segundos que un salto pulsado antes de aterrizar sigue recordándose
   * («buffer de salto»): el salto sale en el primer fotograma con suelo.
   */
  bufferSalto: 0.1,
  /**
   * Aceleración (m/s²) del jugador sobre una superficie resbaladiza (la
   * losa mojada con musgo). Con la normal (24) frena en seco; con esta
   * arranca y frena mal, así que se resbala. No se usa la fricción de
   * Rapier porque el jugador es cinemático: no la nota.
   */
  aceleracionResbaladiza: 8,
  /**
   * Margen (m) de altura alrededor de la cara superior de una losa
   * resbaladiza para contar que el jugador todavía la pisa.
   */
  margenResbaladiza: 0.2,
  /** Segundos que un aviso (checkpoint, caída) se queda en pantalla. */
  duracionAviso: 2.5,
  /**
   * Velocidad (m/s) que arrastra al jugador un obstáculo que lo cruza.
   * No mata: solo lo saca del paso (decisión del usuario 2026-12-27).
   */
  empujeObstaculo: 8,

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
