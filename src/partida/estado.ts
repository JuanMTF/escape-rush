/**
 * Estado de la carrera: vidas, checkpoints y caídas (S04).
 *
 * Lógica PURA: sin three, sin DOM, sin Rapier y sin red, para probarla con
 * Vitest sin abrir un mundo (AGENTS.md §3). Quien la aplica es `main.ts`.
 *
 * Decisiones del usuario (chat, 2026-12-27):
 * - Caer a un hueco → 1 vida y vuelta al ÚLTIMO CHECKPOINT.
 * - Sin vidas → vuelta a la SALIDA con el cronómetro corriendo (la carrera
 *   no se corta; cuándo termina es asunto de la S05).
 */
import { CONFIG } from '../config';
import type { Marca, Punto3 } from '../mapa/tipos';

/** Lo que hace falta para dibujar y para decidir dónde reaparecer. */
export interface EstadoPartida {
  /** Vidas que quedan (nunca por debajo de 0). */
  vidas: number;
  /** Pies del último checkpoint alcanzado; al empezar, la salida. */
  ultimoCheckpoint: Punto3;
  /** Id de ese checkpoint (`null` mientras solo se conoce la salida). */
  idCheckpoint: string | null;
}

/**
 * Estado inicial de una carrera.
 *
 * @param salida pies del disco de salida del nivel
 */
export function crearEstadoPartida(salida: Punto3): EstadoPartida {
  return {
    vidas: CONFIG.vidasIniciales,
    ultimoCheckpoint: { ...salida },
    idCheckpoint: null,
  };
}

/**
 * Distancia en el plano XZ entre dos puntos.
 *
 * Los checkpoints son discos de suelo: lo que importa es dónde pisa el
 * jugador, no a qué altura está (una rampa no debería «pasar de largo»
 * sobre el disco).
 *
 * @param a primer punto
 * @param b segundo punto
 */
export function distanciaEnPlano(a: Punto3, b: Punto3): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

/**
 * ¿El jugador acaba de alcanzar este checkpoint? PURA.
 *
 * @param posicion pies del jugador
 * @param marca marca del suelo (solo valen los de tipo `checkpoint`)
 * @param radio metros del disco (los del nivel miden 3)
 */
export function alcanzaCheckpoint(
  posicion: Punto3,
  marca: Marca,
  radio: number,
): boolean {
  if (marca.tipo !== 'checkpoint') return false;
  return distanciaEnPlano(posicion, marca.posicion) <= radio;
}

/**
 * Devuelve el estado con el checkpoint anotado. No lo repite si ya era el
 * mismo (las pruebas pueden llamarlo cada paso sin gastar memoria).
 *
 * @param estado estado actual
 * @param marca checkpoint alcanzado
 */
export function anotarCheckpoint(
  estado: EstadoPartida,
  marca: Marca,
): EstadoPartida {
  // Mismo checkpoint: no se toca nada (se puede llamar en cada paso).
  if (estado.idCheckpoint === marca.id) return estado;
  return {
    ...estado,
    ultimoCheckpoint: { ...marca.posicion },
    idCheckpoint: marca.id,
  };
}

/** ¿Ha caído por debajo del vacío? PURA. */
export function haCaido(posicion: Punto3): boolean {
  return posicion.y < CONFIG.yCaida;
}

/** Lo que pasa tras una caída: estado nuevo y dónde reaparece. */
export interface Caida {
  estado: EstadoPartida;
  /** Pies donde vuelve a aparecer el jugador. */
  reapareceEn: Punto3;
  /** true si la caída agotó las vidas y volvió a la salida. */
  reiniciado: boolean;
}

/**
 * Aplica una caída: quita una vida y decide el sitio de reaparición. PURA.
 *
 * - Quedan vidas → vuelve al último checkpoint.
 * - Se agotan → vuelve a la salida; si `CONFIG.recargarVidas`, con las
 *   vidas recargadas (el reloj no se para: eso lo decide la S05).
 *
 * @param estado estado antes de caer
 * @param salida pies del disco de salida
 */
export function aplicarCaida(estado: EstadoPartida, salida: Punto3): Caida {
  const vidas = estado.vidas - 1;
  if (vidas > 0) {
    return {
      estado: { ...estado, vidas },
      reapareceEn: { ...estado.ultimoCheckpoint },
      reiniciado: false,
    };
  }
  return {
    estado: {
      vidas: CONFIG.recargarVidas ? CONFIG.vidasIniciales : 0,
      ultimoCheckpoint: { ...salida },
      idCheckpoint: null,
    },
    reapareceEn: { ...salida },
    reiniciado: true,
  };
}
