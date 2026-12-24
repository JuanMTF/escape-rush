import { describe, expect, it } from 'vitest';
import { crearDado, sortearAzar } from '../src/mapa/azar';
import { NIVEL_1 } from '../src/mapa/nivel-1';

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

  it('no toca las piedras que caen (su aviso depende de esa pauta)', () => {
    const original = caidas().map((o) => o.movimiento);
    const sorteado = sortearAzar(NIVEL_1, 777)
      .obstaculos.filter((o) => o.movimiento?.tipo === 'cicloVertical')
      .map((o) => o.movimiento);
    expect(sorteado).toEqual(original);
  });

  it('no toca nada que no sea un obstáculo', () => {
    const nivel = sortearAzar(NIVEL_1, 5);
    expect(nivel.suelos).toEqual(NIVEL_1.suelos);
    expect(nivel.estructura).toEqual(NIVEL_1.estructura);
    expect(nivel.marcas).toEqual(NIVEL_1.marcas);
    expect(nivel.vista).toEqual(NIVEL_1.vista);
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
