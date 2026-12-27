/**
 * Azar de partida: lógica PURA (sin three, sin DOM, AGENTS.md §3).
 *
 * El usuario pidió (2026-12-20) que las rocas que cruzan tengan "un paso
 * aleatorio para que los jugadores piensen un poco": aquí se sortean sus
 * duración, espera y desfase al EMPEZAR la carrera, no en los datos.
 *
 * El27-12, tras probar el juego, pidió además que **las piedras que caen
 * cambien de sitio en cada pasada** ("siempre caen en el mismo sitio...
 * que sea aleatorio"): se sortea la Z de su base dentro de un rango
 * seguro (X no se toca, para no salirse de la calle) y su sombra de
 * aviso se mueve con ellas.
 *
 * Por qué una semilla y no `Math.random()` dentro de las trayectorias:
 * con la semilla en mano la carrera es reproducible (misma semilla, mismo
 * comportamiento), así Vitest puede probarlo y una repetición se puede
 * volver a jugar igual. En partida real la semilla sale de `main.ts`.
 */
import type { Caja, Marca, Movimiento, Nivel } from './tipos';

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
 * Desplazamiento máximo (m) de la base de una piedra que cae, en el eje
 * Z de la calle. X no se mueve: así la piedra no puede acabar dentro de
 * un muro ni fuera del pasillo (decisión del usuario 2026-12-27).
 */
export const RANGO_CAIDA = 2.5;

/**
 * Devuelve el nivel con los tiempos de los obstáculos que CRUZAN
 * (`recorrido`) sorteados con `semilla` y el SITIO de las piedras que
 * caen (`cicloVertical`) desplazado dentro de `RANGO_CAIDA`. El resto del
 * nivel no se toca: las sombras de aviso siguen a su piedra (si no, el
 * aviso apuntaría a un sitio viejo).
 *
 * El objeto original no se modifica: se devuelven copias (los niveles son
 * datos y se pueden leer desde varios sitios a la vez).
 */
export function sortearAzar(nivel: Nivel, semilla: number): Nivel {
  const dado = crearDado(semilla);
  // Primero las caídas (apuntando cuánto se movió cada una) y después
  // los cruces: así se puede arrastrar la sombra de aviso correspondiente.
  const movidas = nivel.obstaculos.map((pieza) => sortearCaida(pieza, dado));
  const saltos = new Map(
    movidas
      .filter(({ deltaZ }) => deltaZ !== 0)
      .map(({ pieza, deltaZ }) => [pieza.id, deltaZ]),
  );
  const obstaculos = movidas.map(({ pieza }) => sortearCruce(pieza, dado));
  return {
    ...nivel,
    obstaculos,
    marcas: nivel.marcas.map((marca) => seguirAviso(marca, saltos)),
  };
}

/** Cada pieza con su desplazamiento (0 si no es una piedra que cae). */
interface PiezaMovida {
  pieza: Caja;
  deltaZ: number;
}

/**
 * Copia de una piedra que cae con la base (y la caja) movida en Z; si no
 * cae, devuelve la misma pieza y sin desplazamiento.
 */
function sortearCaida(caja: Caja, dado: Dado): PiezaMovida {
  const movimiento = caja.movimiento;
  if (movimiento === undefined || movimiento.tipo !== 'cicloVertical') {
    return { pieza: caja, deltaZ: 0 };
  }
  const deltaZ = entre(dado, -RANGO_CAIDA, RANGO_CAIDA);
  const nuevo: Movimiento = {
    ...movimiento,
    base: { ...movimiento.base, z: movimiento.base.z + deltaZ },
  };
  return {
    pieza: {
      ...caja,
      movimiento: nuevo,
      // `posicion` es la caja "en reposo" (la usa la validación y el
      // primer dibujo): se mueve con la base para no contradecirla.
      posicion: { ...caja.posicion, z: caja.posicion.z + deltaZ },
    },
    deltaZ,
  };
}

/** La sombra de aviso sigue a su piedra; el resto de marcas, igual. */
function seguirAviso(marca: Marca, saltos: Map<string, number>): Marca {
  const deltaZ =
    marca.vinculo === undefined ? undefined : saltos.get(marca.vinculo);
  if (deltaZ === undefined) return marca;
  return {
    ...marca,
    posicion: { ...marca.posicion, z: marca.posicion.z + deltaZ },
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
