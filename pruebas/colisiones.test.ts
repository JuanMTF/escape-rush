import { describe, expect, it } from 'vitest';
import { colisionDe, colisionesEstaticas } from '../src/fisica/colisiones';
import { NIVEL_1 } from '../src/mapa/nivel-1';
import type { Caja } from '../src/mapa/tipos';

/**
 * Las colisiones salen de los datos del nivel (S03): si alguien cambia
 * una caja, la colisión cambia sola y no hay que tocar Rapier a mano.
 */

const caja: Caja = {
  id: 'muro-prueba',
  posicion: { x: 1, y: 2, z: 3 },
  tamaño: { x: 4, y: 2, z: 1 },
  color: 0xffffff,
};

describe('colisión de una caja', () => {
  it('copia la posición y el tamaño tal cual (origen en el centro)', () => {
    expect(colisionDe(caja)).toEqual({
      posicion: { x: 1, y: 2, z: 3 },
      tamaño: { x: 4, y: 2, z: 1 },
      rotacionY: 0,
      id: 'muro-prueba',
    });
  });

  it('respeta el giro de la caja', () => {
    expect(colisionDe({ ...caja, rotacionY: 1.5 }).rotacionY).toBe(1.5);
  });

  it('es una copia: cambiar la caja no cambia la colisión', () => {
    const copia = colisionDe(caja);
    caja.tamaño.x = 99;
    expect(copia.tamaño.x).toBe(4);
    caja.tamaño.x = 4;
  });
});

describe('colisiones del nivel 1', () => {
  const colisiones = colisionesEstaticas(NIVEL_1);

  it('cubre el suelo y la estructura, y nada más', () => {
    expect(colisiones).toHaveLength(
      NIVEL_1.suelos.length + NIVEL_1.estructura.length,
    );
  });

  it('no incluye los obstáculos, que se mueven solos', () => {
    const idsObstaculos = new Set(NIVEL_1.obstaculos.map((o) => o.id));
    const ids = new Set(colisiones.map((c) => c.id));
    for (const id of idsObstaculos) {
      expect(ids.has(id)).toBe(false);
    }
  });

  it('todas las colisiones tienen medidas positivas', () => {
    for (const colision of colisiones) {
      expect(colision.tamaño.x).toBeGreaterThan(0);
      expect(colision.tamaño.y).toBeGreaterThan(0);
      expect(colision.tamaño.z).toBeGreaterThan(0);
    }
  });

  it('hay colisión para los muros que cierran el circuito', () => {
    expect(colisiones.length).toBeGreaterThan(NIVEL_1.suelos.length);
  });
});
