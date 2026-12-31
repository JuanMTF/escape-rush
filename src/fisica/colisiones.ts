/**
 * Colisiones estáticas del escenario (S03): de los DATOS del nivel a las
 * formas que Rapier necesita. Pura, sin Rapier ni three, así se prueba con
 * Vitest (AGENTS.md §4: los mapas son datos).
 *
 * Por qué `suelos` + `estructura` y no los obstáculos: los obstáculos se
 * mueven solos (`movimiento`) y sus colisiones llegan en la S04/S09. Aquí
 * solo hace falta que el jugador NO atraviese el suelo ni los muros.
 */
import type { Caja, Nivel, Punto3 } from '../mapa/tipos';

/** Caja que ya está lista para crear un cuerpo fijo en Rapier. */
export interface ColisionEstatica {
  /** Centro de la caja (el origen de las cajas es su centro). */
  posicion: Punto3;
  /** Medidas completas de la caja; Rapier pide la MITAD. */
  tamaño: Punto3;
  /** Giro alrededor de Y, en radianes (0 si la caja no está girada). */
  rotacionY: number;
  /**
   * Si la forma es un cilindro (radio = `tamaño.x / 2 = tamaño.z / 2`)
   * en vez de caja: la colisión redonda de la fuente (#166).
   */
  cilindro: boolean;
  /** Identificador de la pieza: al depurar un atasco se sabe qué muro es. */
  id: string;
}

/**
 * Colisiones de todo lo que no se mueve: suelo, muros, decoración.
 *
 * Se saltan dos cosas: las piezas `soloDibujo` (imagen sin colisión
 * propia; ver fuente en `nivel-1.ts`) y las que `pasean` (NPCs): su
 * colisión es cinemática y la monta `fisica/npcs.ts`, que la sigue
 * mientras caminan. Dejarla aquí la clavaría en la caja de partida.
 *
 * @param nivel datos del nivel
 */
export function colisionesEstaticas(nivel: Nivel): ColisionEstatica[] {
  return [...nivel.suelos, ...nivel.estructura]
    .filter((caja) => caja.soloDibujo !== true && caja.paseo === undefined)
    .map(colisionDe);
}

/**
 * Colisión de una sola caja. Se mantiene aparte para poder probarla con
 * piezas sueltas (una caja girada, una sin rotación...).
 *
 * @param caja pieza del blockout
 */
export function colisionDe(caja: Caja): ColisionEstatica {
  return {
    posicion: { ...caja.posicion },
    tamaño: { ...caja.tamaño },
    rotacionY: caja.rotacionY ?? 0,
    cilindro: caja.cilindro === true,
    id: caja.id,
  };
}
