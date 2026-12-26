/**
 * Elección de animación a partir del estado del jugador (S03b).
 *
 * Lógica PURA: sin three, sin DOM, sin red — se prueba con Vitest. La
 * vista (`vista.ts`) solo la consulta y le pasa el resultado al mezclador.
 *
 * Nota: el juego no tiene "andar" como velocidad de tecla (W va siempre
 * a velocidad máxima), así que `caminar` solo se ve en la aceleración y
 * al frenar; `correr` es lo habitual.
 */
import { CONFIG } from '../config';
import type { EstadoJugador } from './controlador';

/** Nombres de las acciones que trae `tavi.glb` (deben coincidir). */
export type NombreAnimacion =
  'reposo' | 'caminar' | 'correr' | 'saltar' | 'caer';

/** Por debajo de esta velocidad se considera quieto (m/s). */
export const UMBRAL_QUIETO = 0.3;

/**
 * Fracción de la velocidad máxima a partir de la cual se corre (m/s
 * reales: 0,6 × 6 = 3,6). Por debajo, el paso de la aceleración se
 * dibuja como caminata.
 */
export const FACTOR_CORRER = 0.6;

/**
 * Qué animación le toca a un estado.
 *
 * En el aire manda la velocidad VERTICAL: subiendo = `saltar`,
 * bajando = `caer` (al saltar al máximo o al despejar un bordo la
 * velocidad pasa por cero y se dibuja `caer`, que es lo que se ve).
 *
 * @param estado posición, velocidad, suelo y giro del controlador
 */
export function animacionDe(estado: EstadoJugador): NombreAnimacion {
  if (!estado.enSuelo) {
    return estado.velocidad.y > 0 ? 'saltar' : 'caer';
  }

  const horizontal = Math.hypot(estado.velocidad.x, estado.velocidad.z);
  if (horizontal < UMBRAL_QUIETO) return 'reposo';
  if (horizontal < FACTOR_CORRER * CONFIG.velocidadJugador) return 'caminar';
  return 'correr';
}
