/**
 * Lógica de animación del personaje: a qué clip corresponde cada estado.
 *
 * Es PURA (sin three, sin DOM, sin red): se prueba con Vitest y la vista
 * solo pinta lo que aquí se decide (AGENTS.md §4).
 */
import { CONFIG } from '../config';
import type { EstadoJugador } from './controlador';

/** Los clips que trae el GLB de Tavi (los nombra `personaje_rig.py`). */
export type ClipTavi =
  | 'reposo'
  | 'caminar'
  | 'correr'
  | 'saltar'
  | 'caer'
  | 'aterrizar'
  | 'interactuar'
  | 'victoria';

/** Dónde está la reproducción: el clip actual y cuánto lleva en él. */
export interface EstadoAnimacion {
  /** Clip que se está viendo ahora. */
  clip: ClipTavi;
  /** Segundos que lleva reproduciéndose `clip` (para los de un solo acto). */
  segundos: number;
}

/** Estado con el que arranca la vista: quieto y en el suelo. */
export const ANIMACION_INICIAL: EstadoAnimacion = {
  clip: 'reposo',
  segundos: 0,
};

/** Velocidad en el plano XZ: el componente vertical no cuenta para
 *  elegir entre reposo, caminar y correr. */
export function velocidadPlana(estado: EstadoJugador): number {
  return Math.hypot(estado.velocidad.x, estado.velocidad.z);
}

/** Pasa al clip `clip`; si ya se estaba viendo, acumula el tiempo. */
function quedarse(
  actual: EstadoAnimacion,
  clip: ClipTavi,
  dt: number,
): EstadoAnimacion {
  return {
    clip,
    segundos: actual.clip === clip ? actual.segundos + dt : 0,
  };
}

/**
 * Siguiente estado de animación. PURA.
 *
 * Reglas, en orden:
 *
 * 1. En el aire manda la velocidad vertical: sube = `saltar`, baja = `caer`.
 * 2. `aterrizar` entra al tocar el suelo viniendo del aire y aguanta su
 *    duración (`CONFIG.duracionAterrizaje`), porque si no la vista la
 *    cambiaba al fotograma siguiente y nunca se llegaba a ver.
 * 3. En el suelo, la velocidad plana decide: quieta (`reposo`), despacio
 *    (`caminar`) o rápido (`correr`).
 *
 * `interactuar` y `victoria` no salen de aquí: los disparará la lógica
 * de carrera cuando exista (S04 en adelante).
 *
 * @param actual reproducción anterior
 * @param estado estado del jugador en este fotograma
 * @param dt tiempo real del fotograma, en segundos
 */
export function siguienteAnimacion(
  actual: EstadoAnimacion,
  estado: EstadoJugador,
  dt: number,
): EstadoAnimacion {
  // 1. El aire manda: corta cualquier pose de suelo (también «aterrizar»).
  if (!estado.enSuelo) {
    const aire: ClipTavi = estado.velocidad.y > 0 ? 'saltar' : 'caer';
    return quedarse(actual, aire, dt);
  }

  // 2. Aterrizaje en curso: se mantiene hasta cumplir su duración.
  if (
    actual.clip === 'aterrizar' &&
    actual.segundos < CONFIG.duracionAterrizaje
  ) {
    return quedarse(actual, 'aterrizar', dt);
  }

  // 3. Acaba de pisar el suelo viniendo del aire: entra «aterrizar».
  if (actual.clip === 'caer' || actual.clip === 'saltar') {
    return { clip: 'aterrizar', segundos: 0 };
  }

  // 4. En el suelo: la velocidad plana elige la pose.
  const plana = velocidadPlana(estado);
  const suelo: ClipTavi =
    plana < CONFIG.velocidadQuieta
      ? 'reposo'
      : plana < CONFIG.velocidadCaminar
        ? 'caminar'
        : 'correr';
  return quedarse(actual, suelo, dt);
}
