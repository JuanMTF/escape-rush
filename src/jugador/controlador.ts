/**
 * Controlador del personaje (S03): INTENCIÓN → MOVIMIENTO con Rapier.
 *
 * La función `aplicar` es la única que toca Rapier; el cálculo de la
 * velocidad y del giro son funciones PURAS (`siguienteVelocidad`,
 * `siguienteGiro`) y por eso se prueban con Vitest sin abrir un mundo.
 *
 * La cámara solo entra como un NÚMERO (`giroCamara`): el movimiento no
 * sabe si hay cámara, ni de qué tipo (criterio de la sesión S03).
 */
import RAPIER from '@dimforge/rapier3d-compat';
import { gradosARadianes, normalizarAngulo } from '../angulos';
import { CONFIG } from '../config';
import type { MundoJuego } from '../fisica/mundo';
import type { Punto3 } from '../mapa/tipos';
import type { Entrada } from './entrada';

/** Todo lo que hace falta para dibujar al jugador y para las reglas. */
export interface EstadoJugador {
  /** Pies del personaje (no su centro). */
  posicion: Punto3;
  /** Velocidad actual en m/s. */
  velocidad: Punto3;
  /** Si tiene el suelo debajo (para poder saltar). */
  enSuelo: boolean;
  /** Hacia dónde mira el cuerpo, en radianes (0 = +Z, por donde se sale). */
  giro: number;
}

/** Intención de movimiento SIN salto: la usa el controlador y la cámara. */
type IntencionPlana = Pick<Entrada, 'adelante' | 'lateral'>;

/**
 * Ejes del mundo según el giro de la cámara: `adelante` es por dónde
 * mira (W) y `derecha` es la derecha de esa vista (D).
 *
 * Con giro 0 se mira a +Z, que es hacia dónde va el circuito, así que al
 * arrancar el jugador ve la carrera por delante.
 *
 * @param giro radianes alrededor de Y
 */
export function ejesDesdeGiro(giro: number): {
  adelante: Punto3;
  derecha: Punto3;
} {
  const seno = Math.sin(giro);
  const coseno = Math.cos(giro);
  // derecha = adelante × arriba, con arriba = (0,1,0)
  return {
    adelante: { x: seno, y: 0, z: coseno },
    derecha: { x: -coseno, y: 0, z: seno },
  };
}

/**
 * Velocidad a la que QUIERE ir el jugador en el plano. PURA.
 *
 * Si se pulsan dos ejes a la vez (W+D) la diagonal no puede ser más
 * rápida que el avance recto: por eso el vector se normaliza.
 *
 * @param intencion adelante/lateral en −1..1
 * @param giro radianes de la cámara
 */
export function velocidadDeseada(
  intencion: IntencionPlana,
  giro: number,
): Punto3 {
  const { adelante, derecha } = ejesDesdeGiro(giro);
  const x = adelante.x * intencion.adelante + derecha.x * intencion.lateral;
  const z = adelante.z * intencion.adelante + derecha.z * intencion.lateral;
  const modulo = Math.hypot(x, z);
  const limitado = modulo > 1 ? { x: x / modulo, z: z / modulo } : { x, z };
  return {
    x: limitado.x * CONFIG.velocidadJugador,
    y: 0,
    z: limitado.z * CONFIG.velocidadJugador,
  };
}

/** Acerca `actual` a `objetivo` sin pasarse de `paso` (aceleración). */
function acercar(actual: number, objetivo: number, paso: number): number {
  if (actual < objetivo) return Math.min(actual + paso, objetivo);
  return Math.max(actual - paso, objetivo);
}

/**
 * Velocidad del SIGUIENTE paso fijo. PURA: gravedad, aceleración y salto.
 *
 * @param velocidad velocidad actual
 * @param intencion intención del jugador
 * @param giro radianes de la cámara (solo para saber hacia dónde corre)
 * @param enSuelo si tiene el suelo debajo
 * @param dt siempre 1/60
 * @param saltoPermitido si este paso se puede saltar: suelo normal, coyote
 *   time o buffer de salto (S04). Por defecto vale el de siempre
 *   (`enSuelo` y la tecla), así las pruebas antiguas siguen valiendo.
 * @param aceleracion m/s² con la que se acerca a la velocidad deseada
 *   (la normal de `CONFIG`, o la baja de una losa resbaladiza)
 */
export function siguienteVelocidad(
  velocidad: Punto3,
  intencion: Entrada,
  giro: number,
  enSuelo: boolean,
  dt: number,
  saltoPermitido: boolean = enSuelo && intencion.saltar,
  aceleracion: number = CONFIG.aceleracionJugador,
): Punto3 {
  const deseada = velocidadDeseada(intencion, giro);
  const paso = aceleracion * dt;

  let vertical = velocidad.y;
  if (saltoPermitido) {
    // Salta también desde el aire (coyote time): por eso el orden cambia.
    vertical = CONFIG.velocidadSalto;
  } else if (enSuelo && vertical <= 0) {
    // En el suelo la caída se corta: si no, la gravedad acumulada haría
    // que el jugador se hundiera o que el salto saliese siempre igual.
    vertical = 0;
  } else {
    // En el aire —y también subiendo AUNQUE la cápsula roce una arista
    // del suelo— la gravedad frena la subida (#157): sin esta rama, un
    // roce con `enSuelo` mantendría la velocidad de salto intacta y el
    // personaje subiría en plano horizontal.
    vertical += CONFIG.gravedad * dt;
  }

  return {
    x: acercar(velocidad.x, deseada.x, paso),
    y: vertical,
    z: acercar(velocidad.z, deseada.z, paso),
  };
}

/** Lo que hace falta para decidir si se puede saltar (S04). */
export interface MomentoSalto {
  /** Tiene el suelo debajo en este paso. */
  enSuelo: boolean;
  /** Está pulsando el salto ahora mismo. */
  saltando: boolean;
  /** Segundos desde que dejó de tener suelo (0 si lo tiene). */
  sinSueloDesde: number;
  /** Segundos desde que pulsó saltar por última vez. */
  saltarDesde: number;
  /**
   * Hay un salto en marcha: hasta apoyar de verdad no sale otro (#157).
   * Sin esto, la cápsula que roza una arista al subir reporta `enSuelo`
   * y con Espacio mantenido el salto se re-disparaba cada fotograma
   * (el «coheté» que hacía volar al personaje en la fuente).
   */
  enSalto?: boolean;
  /** La velocidad vertical apunta hacia arriba (todavía subiendo). */
  subiendo?: boolean;
}

/**
 * ¿Se puede saltar en este paso? PURA.
 *
 * Dos tolerancias, ambas de `CONFIG`:
 * - **Coyote time:** unos instantes después de salirse del borde el salto
 *   sigue saliendo; sin esto, saltar en el límite se siente injusto.
 * - **Buffer de salto:** si pulsó antes de aterrizar, el salto sale en el
 *   primer fotograma con suelo en vez de perderse.
 *
 * Y un bloqueo: un salto en marcha no se repite hasta apoyar (#157).
 *
 * @param momento estado del jugador en este paso fijo
 */
export function puedeSaltar(momento: MomentoSalto): boolean {
  if (momento.enSalto === true) return false;
  const enElBorde =
    momento.enSuelo || momento.sinSueloDesde <= CONFIG.coyoteTime;
  const loRecuerda =
    momento.saltando || momento.saltarDesde <= CONFIG.bufferSalto;
  return enElBorde && loRecuerda;
}

/** Lo que los relojes del salto llevan al paso siguiente. */
export interface RelojesSalto {
  sinSueloDesde: number;
  saltarDesde: number;
  /** Si hay un salto en marcha para el paso siguiente. */
  enSalto: boolean;
}

/**
 * Relojes del salto para el SIGUIENTE paso. PURA.
 *
 * Un salto «gasta» el coyote time: `sinSueloDesde` sale a Infinity, así
 * que volver a pulsar Espacio 0,05 s después de saltar no regala un
 * segundo salto en el aire. Al pisar suelo vuelve a 0.
 *
 * Además lleva `enSalto`: el salto dura hasta apoyar de verdad (suelo
 * sin subir). Rozar una arista al subir NO lo termina (#157).
 *
 * @param momento estado de este paso (con el suelo ya conocido)
 * @param saltoPermitido si en este paso se ha saltado de verdad
 * @param dt siempre 1/60
 */
export function siguientesRelojes(
  momento: MomentoSalto,
  saltoPermitido: boolean,
  dt: number,
): RelojesSalto {
  let sinSueloDesde: number;
  if (saltoPermitido) sinSueloDesde = Number.POSITIVE_INFINITY;
  else if (momento.enSuelo) sinSueloDesde = 0;
  else sinSueloDesde = momento.sinSueloDesde + dt;

  const saltarDesde = momento.saltando ? 0 : momento.saltarDesde + dt;

  // El salto empieza al lanzarlo y termina al apoyar: contacto con el
  // suelo Y sin velocidad de subida. Mientras sube rozando, sigue en
  // salto y `puedeSaltar` sigue bloqueado.
  const apoyado = momento.enSuelo && momento.subiendo !== true;
  const enSalto = saltoPermitido || (momento.enSalto === true && !apoyado);

  return { sinSueloDesde, saltarDesde, enSalto };
}

/**
 * Giro del cuerpo para que mire por donde corre. PURA.
 *
 * No salta de un lado a otro: gira como mucho
 * `CONFIG.velocidadGiroJugador` radianes por paso. Si no se mueve, se
 * queda mirando a donde miraba (girar con el ratón mueve la cámara, no
 * el cuerpo).
 *
 * @param giro giro actual en radianes
 * @param velocidad velocidad actual del cuerpo
 * @param dt siempre 1/60
 */
export function siguienteGiro(
  giro: number,
  velocidad: Punto3,
  dt: number,
): number {
  if (Math.hypot(velocidad.x, velocidad.z) < 0.05) return giro;
  const deseado = Math.atan2(velocidad.x, velocidad.z);
  const diferencia = normalizarAngulo(deseado - giro);
  const maximo = CONFIG.velocidadGiroJugador * dt;
  return giro + Math.max(-maximo, Math.min(maximo, diferencia));
}

/** Lo que el resto del juego necesita para mover y dibujar al jugador. */
export interface ControladorJugador {
  /** Estado actual (posición de los pies, velocidad, suelo y giro). */
  estado: () => EstadoJugador;
  /**
   * Aplica la intención de este paso fijo. Debe llamarse ANTES de
   * `mundo.avanzar(dt)`, porque Rapier mueve el cuerpo al dar el paso.
   *
   * @param intención intención del jugador
   * @param giroCamara radianes de la cámara (0 si no la hay)
   * @param dt siempre 1/60
   * @param aceleracion m/s² de este paso: la normal de `CONFIG` o la de
   *   una superficie resbaladiza (S04)
   */
  aplicar: (
    intencion: Entrada,
    giroCamara: number,
    dt: number,
    aceleracion?: number,
  ) => void;
  /**
   * Arrastra al jugador en `direccion` a `fuerza` m/s (S04): es lo que le
   * pasa a quien lo pilla un animal que cruza. No mata, solo lo saca del
   * paso; se llama mientras haya roce con el obstáculo.
   *
   * @param direccion vector unitario en el plano XZ
   * @param fuerza velocidad en m/s que se le impone
   */
  empujar: (direccion: Punto3, fuerza: number) => void;
  /**
   * Pone los pies en `posicion` y corta la velocidad (S04): es la
   * reaparición tras caer o morir. La cámara la recoloca quien la manda.
   *
   * @param posicion pies del jugador
   */
  reubicar: (posicion: Punto3) => void;
}

/**
 * Monta la cápsula del jugador dentro del mundo.
 *
 * @param mundo mundo con las colisiones ya creadas
 * @param inicio PIES del jugador (el disco de salida del nivel)
 */
export function crearControladorJugador(
  mundo: MundoJuego,
  inicio: Punto3,
): ControladorJugador {
  const { mundo: fisica } = mundo;
  const mitadCuerpo = CONFIG.alturaJugador / 2;

  // La cápsula mide `alturaJugador` de alto: el cilindro del centro mide
  // lo que sobra entre las dos tapas esféricas de `radioJugador`.
  const mitadCilindro = (CONFIG.alturaJugador - 2 * CONFIG.radioJugador) / 2;

  const cuerpo = fisica.createRigidBody(
    RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(
      inicio.x,
      inicio.y + mitadCuerpo,
      inicio.z,
    ),
  );
  const colision = fisica.createCollider(
    RAPIER.ColliderDesc.capsule(mitadCilindro, CONFIG.radioJugador),
    cuerpo,
  );

  const controlador = fisica.createCharacterController(
    CONFIG.separacionColision,
  );
  // Con autostep la cápsula sube bordes de `saltoAutomatico` sin saltar:
  // si no, cualquier canto del blockout deja al jugador atascado. La
  // huella mínima es la de `huellaMinimaAutostep`: con 0,3 la fuente
  // (huellas de 0,10-0,29) era infranqueable andando (#157). Tras el
  // ensanche #165 las huellas miden 0,35 y el parámetro subió a 0,15.
  controlador.enableAutostep(
    CONFIG.saltoAutomatico,
    CONFIG.huellaMinimaAutostep,
    true,
  );
  controlador.setMaxSlopeClimbAngle(gradosARadianes(CONFIG.pendienteMaxima));
  controlador.setMinSlopeSlideAngle(
    gradosARadianes(CONFIG.pendienteResbaladiza),
  );
  // El jugador no empuja rocas ni cajas: eso sería de la S04 en adelante.
  controlador.setApplyImpulsesToDynamicBodies(false);

  let velocidad: Punto3 = { x: 0, y: 0, z: 0 };
  let enSuelo = true;
  let giro = 0;
  // Relojes del salto (S04): cuánto hace que no pisa suelo y cuánto hace
  // que pulsó Espacio. Se guardan aquí porque solo el controlador sabe
  // cuándo se pierde el suelo.
  let sinSueloDesde = 0;
  let saltarDesde = CONFIG.bufferSalto + 1;
  // Un salto en marcha no se repite hasta apoyar (#157): véase
  // `puedeSaltar` y `siguientesRelojes`.
  let enSalto = false;

  return {
    estado: (): EstadoJugador => {
      const p = cuerpo.translation();
      return {
        // La posición del cuerpo es el CENTRO de la cápsula: los pies
        // están `mitadCuerpo` por debajo (la cámara y las reglas usan pies).
        posicion: { x: p.x, y: p.y - mitadCuerpo, z: p.z },
        velocidad: { ...velocidad },
        enSuelo,
        giro,
      };
    },

    aplicar: (
      intencion: Entrada,
      giroCamara: number,
      dt: number,
      aceleracion: number = CONFIG.aceleracionJugador,
    ): void => {
      const momento: MomentoSalto = {
        enSuelo,
        saltando: intencion.saltar,
        sinSueloDesde,
        saltarDesde,
        enSalto,
        subiendo: velocidad.y > 0,
      };
      const saltoPermitido = puedeSaltar(momento);
      velocidad = siguienteVelocidad(
        velocidad,
        intencion,
        giroCamara,
        enSuelo,
        dt,
        saltoPermitido,
        aceleracion,
      );
      giro = siguienteGiro(giro, velocidad, dt);

      const desplazamiento = {
        x: velocidad.x * dt,
        y: velocidad.y * dt,
        z: velocidad.z * dt,
      };

      // Rapier devuelve por dónde se pudo mover de verdad (si chocó con
      // un muro, ese eje sale a 0): la velocidad sigue valiendo para el
      // siguiente paso, así el jugador no se queda "pegado" al muro.
      controlador.computeColliderMovement(colision, desplazamiento);
      const movido = controlador.computedMovement();
      enSuelo = controlador.computedGrounded();

      const p = cuerpo.translation();
      cuerpo.setNextKinematicTranslation({
        x: p.x + movido.x,
        y: p.y + movido.y,
        z: p.z + movido.z,
      });

      // Caída sobre el suelo: se corta la velocidad vertical para que la
      // gravedad no la siga acumulando debajo del suelo.
      if (enSuelo && velocidad.y < 0) velocidad.y = 0;

      // Relojes del salto (S04) con el suelo ya conocido de ESTE paso y
      // la velocidad ya recortada al apoyar.
      const relojes = siguientesRelojes(
        {
          ...momento,
          enSuelo,
          subiendo: velocidad.y > 0,
        },
        saltoPermitido,
        dt,
      );
      sinSueloDesde = relojes.sinSueloDesde;
      saltarDesde = relojes.saltarDesde;
      enSalto = relojes.enSalto;
    },

    empujar: (direccion: Punto3, fuerza: number): void => {
      // Solo el plano XZ: la velocidad vertical es asunto de la gravedad;
      // tocarla haría que el jugador "volara" al ser golpeado.
      velocidad = {
        x: direccion.x * fuerza,
        y: velocidad.y,
        z: direccion.z * fuerza,
      };
    },

    reubicar: (posicion: Punto3): void => {
      // La posición del cuerpo es el CENTRO de la cápsula: los pies van
      // `mitadCuerpo` por debajo (igual que al crearlo).
      const destino = {
        x: posicion.x,
        y: posicion.y + mitadCuerpo,
        z: posicion.z,
      };
      cuerpo.setTranslation(destino, true);
      // El destino kinemático seguía apuntando al sitio viejo: sin
      // cambiarlo, `mundo.avanzar` devolvería al jugador de golpe.
      cuerpo.setNextKinematicTranslation(destino);
      velocidad = { x: 0, y: 0, z: 0 };
      enSuelo = true;
      enSalto = false;
      sinSueloDesde = 0;
      saltarDesde = CONFIG.bufferSalto + 1;
    },
  };
}
