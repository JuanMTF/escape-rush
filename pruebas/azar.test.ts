import { describe, expect, it } from 'vitest';
import { crearDado, RANGO_CAIDA, sortearAzar } from '../src/mapa/azar';
import { NIVEL_1 } from '../src/mapa/nivel-1';
import type { Marca } from '../src/mapa/tipos';

/**
 * El usuario pidió (2026-12-20) que los cruces tengan "un paso aleatorio
 * para que los jugadores piensen un poco". Estas pruebas son el check de
 * que el azar existe, que solo toca los cruces y que con la misma semilla
 * sale lo mismo (lo contrario no se podría probar ni repetir una carrera).
 */

/** Recorridos (cruces) y caídas del nivel, separados. */
function cruces() {
  return NIVEL_1.obstaculos.filter((o) => o.movimiento?.tipo === 'recorrido');
}
function caidas() {
  return NIVEL_1.obstaculos.filter(
    (o) => o.movimiento?.tipo === 'cicloVertical',
  );
}

describe('dado con semilla', () => {
  it('con la misma semilla da los mismos números', () => {
    const a = crearDado(12345);
    const b = crearDado(12345);
    for (let i = 0; i < 10; i += 1) expect(a()).toBe(b());
  });

  it('con semillas distintas da números distintos', () => {
    const a = crearDado(1);
    const b = crearDado(2);
    expect(a()).not.toBe(b());
  });

  it('siempre cae entre 0 y 1', () => {
    const dado = crearDado(999);
    for (let i = 0; i < 500; i += 1) {
      const valor = dado();
      expect(valor).toBeGreaterThanOrEqual(0);
      expect(valor).toBeLessThan(1);
    }
  });
});

describe('sorteo de la partida', () => {
  it('cambia los tiempos de los cruces según la semilla', () => {
    const uno = sortearAzar(NIVEL_1, 111);
    const otro = sortearAzar(NIVEL_1, 222);
    const ritmo = (n: typeof uno): string =>
      n.obstaculos
        .map((o) => {
          const movimiento = o.movimiento;
          return movimiento?.tipo === 'recorrido'
            ? `${movimiento.duracion}-${movimiento.espera}`
            : '';
        })
        .join('|');
    expect(ritmo(uno)).not.toBe(ritmo(otro));
  });

  it('con la misma semilla la carrera sale idéntica', () => {
    const a = sortearAzar(NIVEL_1, 4242);
    const b = sortearAzar(NIVEL_1, 4242);
    expect(a.obstaculos).toEqual(b.obstaculos);
    expect(a.marcas).toEqual(b.marcas);
  });

  it('los tiempos sorteados siguen dentro del rango jugable', () => {
    for (const semilla of [1, 7, 99999]) {
      const nivel = sortearAzar(NIVEL_1, semilla);
      for (const pieza of nivel.obstaculos) {
        const movimiento = pieza.movimiento;
        if (movimiento?.tipo !== 'recorrido') continue;
        expect(movimiento.duracion).toBeGreaterThanOrEqual(2.6);
        expect(movimiento.duracion).toBeLessThan(5);
        expect(movimiento.espera).toBeGreaterThanOrEqual(2);
        expect(movimiento.espera).toBeLessThan(5);
        const ciclo = movimiento.duracion + movimiento.espera;
        expect(movimiento.desfase ?? 0).toBeGreaterThanOrEqual(0);
        expect(movimiento.desfase ?? 0).toBeLessThan(ciclo);
      }
    }
  });

  it('no toca los TIEMPOS de las piedras que caen (su aviso depende)', () => {
    const pauta = (nivel: typeof NIVEL_1): unknown[] =>
      nivel.obstaculos
        .filter((o) => o.movimiento?.tipo === 'cicloVertical')
        .map((o) => {
          const m = o.movimiento;
          if (m?.tipo !== 'cicloVertical') return null;
          return [
            m.altura,
            m.esperaArriba,
            m.duracionCaida,
            m.esperaSuelo,
            m.desfase,
          ];
        });
    expect(pauta(sortearAzar(NIVEL_1, 777))).toEqual(pauta(NIVEL_1));
  });

  it('cambia el SITIO de las piedras que caen según la semilla (27-12)', () => {
    const zetas = (semilla: number): string =>
      sortearAzar(NIVEL_1, semilla)
        .obstaculos.filter((o) => o.movimiento?.tipo === 'cicloVertical')
        .map((o) =>
          o.movimiento?.tipo === 'cicloVertical'
            ? o.movimiento.base.z.toFixed(4)
            : '',
        )
        .join('|');
    expect(zetas(111)).not.toBe(zetas(222));
  });

  it('las piedras solo se mueven en Z y como mucho RANGO_CAIDA', () => {
    for (const semilla of [1, 7, 99999]) {
      const original = new Map(caidas().map((o) => [o.id, o]));
      for (const pieza of sortearAzar(NIVEL_1, semilla).obstaculos) {
        if (pieza.movimiento?.tipo !== 'cicloVertical') continue;
        const antes = original.get(pieza.id);
        expect(antes).toBeDefined();
        if (antes?.movimiento?.tipo !== 'cicloVertical') continue;
        expect(pieza.movimiento.base.x).toBe(antes.movimiento.base.x);
        expect(
          Math.abs(pieza.movimiento.base.z - antes.movimiento.base.z),
        ).toBeLessThanOrEqual(RANGO_CAIDA + 1e-9);
        expect(pieza.posicion.x).toBe(antes.posicion.x);
      }
    }
  });

  it('la sombra de aviso sigue el sitio de SU piedra', () => {
    for (const semilla of [3, 12345]) {
      const nivel = sortearAzar(NIVEL_1, semilla);
      for (const marca of nivel.marcas) {
        if (marca.vinculo === undefined) continue;
        const piedra = nivel.obstaculos.find((o) => o.id === marca.vinculo);
        expect(piedra).toBeDefined();
        if (piedra?.movimiento?.tipo !== 'cicloVertical') continue;
        expect(marca.posicion.x).toBe(piedra.movimiento.base.x);
        expect(marca.posicion.z).toBeCloseTo(piedra.movimiento.base.z, 10);
      }
    }
  });

  it('no toca nada que no sea un obstáculo ni su aviso', () => {
    const nivel = sortearAzar(NIVEL_1, 5);
    expect(nivel.suelos).toEqual(NIVEL_1.suelos);
    expect(nivel.estructura).toEqual(NIVEL_1.estructura);
    expect(nivel.vista).toEqual(NIVEL_1.vista);
    // De las marcas solo se mueven las sombras de aviso de las piedras
    // sorteadas; el resto (salida, checkpoints, flechas) ni se enteran.
    const avisos = (n: typeof NIVEL_1): Marca[] =>
      n.marcas.filter((m) => m.vinculo !== undefined);
    const sinAvisos = (n: typeof NIVEL_1): Marca[] =>
      n.marcas.filter((m) => m.vinculo === undefined);
    expect(sinAvisos(nivel)).toEqual(sinAvisos(NIVEL_1));
    expect(avisos(nivel).map((m) => m.id)).toEqual(
      avisos(NIVEL_1).map((m) => m.id),
    );
  });

  it('no modifica el nivel original (los datos son de solo lectura)', () => {
    const antes = JSON.stringify(NIVEL_1.obstaculos);
    sortearAzar(NIVEL_1, 31416);
    expect(JSON.stringify(NIVEL_1.obstaculos)).toBe(antes);
  });

  it('hay cruces que sortear', () => {
    expect(cruces().length).toBeGreaterThan(0);
  });
});
