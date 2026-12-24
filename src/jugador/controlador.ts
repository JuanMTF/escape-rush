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
 */
export function siguienteVelocidad(
  velocidad: Punto3,
  intencion: Entrada,
  giro: number,
  enSuelo: boolean,
  dt: number,
): Punto3 {
  const deseada = velocidadDeseada(intencion, giro);
  const paso = CONFIG.aceleracionJugador * dt;

  let vertical = velocidad.y;
  if (enSuelo) {
    // En el suelo la caída se corta: si no, la gravedad acumulada haría
    // que el jugador se hundiera o que el salto saliese siempre igual.
    if (intencion.saltar) vertical = CONFIG.velocidadSalto;
    else if (vertical < 0) vertical = 0;
  } else {
    vertical += CONFIG.gravedad * dt;
  }

  return {
    x: acercar(velocidad.x, deseada.x, paso),
    y: vertical,
    z: acercar(velocidad.z, deseada.z, paso),
  };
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
   */
  aplicar: (intencion: Entrada, giroCamara: number, dt: number) => void;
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
  // si no, cualquier canto del blockout deja al jugador atascado.
  controlador.enableAutostep(
    CONFIG.saltoAutomatico,
    CONFIG.saltoAutomatico,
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

    aplicar: (intencion: Entrada, giroCamara: number, dt: number): void => {
      velocidad = siguienteVelocidad(
        velocidad,
        intencion,
        giroCamara,
        enSuelo,
        dt,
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
    },
  };
}
