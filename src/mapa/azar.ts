/**
 * Azar de partida: lógica PURA (sin three, sin DOM, AGENTS.md §3).
 *
 * El usuario pidió (2026-12-20) que las rocas que cruzan tengan "un paso
 * aleatorio para que los jugadores piensen un poco": aquí se sortean sus
 * duración, espera y desfase al EMPEZAR la carrera, no en los datos.
 *
 * Por qué una semilla y no `Math.random()` dentro de las trayectorias:
 * con la semilla en mano la carrera es reproducible (misma semilla, mismo
 * comportamiento), así Vitest puede probarlo y una repetición se puede
 * volver a jugar igual. En partida real la semilla sale de `main.ts`.
 */
import type { Caja, Movimiento, Nivel } from './tipos';

/** Generador pseudoaleatorio con semilla (LCG de 32 bits, clásico). */
export type Dado = () => number;

/** Crea un dado con la `semilla` dada: mismos números en todas partes. */
export function crearDado(semilla: number): Dado {
  let estado = semilla >>> 0;
  return () => {
    // Numeración de Numerical Recipes: barata, determinista y suficiente
    // para repartir tiempos de obstáculos (no para criptografía).
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0;
    return estado / 0x100000000;
  };
}

/** Número entre `min` y `max` (el maximo no se alcanza, como Math.random). */
function entre(dado: Dado, min: number, max: number): number {
  return min + dado() * (max - min);
}

/**
 * Devuelve el nivel con los tiempos de los obstáculos que CRUZAN
 * (`recorrido`) sorteados con `semilla`. El resto del nivel no se toca:
 * las piedras que caen siguen su pauta fija porque su sombra de aviso y
 * sus pruebas dependen de ella.
 *
 * El objeto original no se modifica: se devuelven copias (los niveles son
 * datos y se pueden leer desde varios sitios a la vez).
 */
export function sortearAzar(nivel: Nivel, semilla: number): Nivel {
  const dado = crearDado(semilla);
  return {
    ...nivel,
    obstaculos: nivel.obstaculos.map((pieza) => sortearCruce(pieza, dado)),
  };
}

/** Copia de una pieza con su recorrido sorteado; el resto, igual. */
function sortearCruce(caja: Caja, dado: Dado): Caja {
  const movimiento = caja.movimiento;
  if (movimiento === undefined || movimiento.tipo !== 'recorrido') return caja;

  const duracion = entre(dado, 2.6, 5);
  const espera = entre(dado, 2, 5);
  const nuevo: Movimiento = {
    ...movimiento,
    // Rangos del juego: ni tan rápido que sea imposible de esquivar ni tan
    // lento que se pueda cruzar dormido. Sale de la media de los tiempos
    // que ya estaban en el blockout (3-4 s de cruce, 3-4 s de espera).
    duracion,
    espera,
    // Desfase sobre el ciclo NUEVO: así ningún cruce empieza igual.
    desfase: dado() * (duracion + espera),
  };
  return { ...caja, movimiento: nuevo };
}
