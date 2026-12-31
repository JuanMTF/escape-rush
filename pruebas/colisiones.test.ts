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
      cilindro: false,
      id: 'muro-prueba',
    });
  });

  it('respeta el giro de la caja', () => {
    expect(colisionDe({ ...caja, rotacionY: 1.5 }).rotacionY).toBe(1.5);
  });

  it('una caja `cilindro` queda marcada como tal (#166)', () => {
    expect(colisionDe({ ...caja, cilindro: true }).cilindro).toBe(true);
    expect(colisionDe(caja).cilindro).toBe(false);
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

  it('cubre el suelo y la estructura, menos lo que es soloDibujo o pasea', () => {
    // Lo que pasea (NPCs) tampoco va aquí: su colisión es cinemática y
    // la monta `fisica/npcs.ts` siguiendo el paseo.
    const chocables = NIVEL_1.estructura.filter(
      (c) => c.soloDibujo !== true && c.paseo === undefined,
    );
    expect(colisiones).toHaveLength(NIVEL_1.suelos.length + chocables.length);
  });

  it('los NPCs no están en las estáticas: choca con ellos npcs.ts', () => {
    const ids = new Set(colisiones.map((c) => c.id));
    const npcs = NIVEL_1.estructura.filter((c) => c.paseo !== undefined);
    expect(npcs).toHaveLength(4);
    for (const npc of npcs) {
      expect(ids.has(npc.id), `${npc.id} en colisiones estáticas`).toBe(false);
    }
  });

  it('la fuente: el GLB no choca, sus cajas invisibles sí', () => {
    const ids = new Set(colisiones.map((c) => c.id));
    // La pieza grande (8,1 × 3,79) es solo imagen: si además chocara,
    // el jugador tropezaría con la caja y no podría trepar la fuente
    // (petición de Juan, 2026-12-29: "que se pueda subir").
    expect(ids.has('fuente-maya')).toBe(false);
    expect(ids.has('fuente-escalón-1')).toBe(true);
    expect(ids.has('fuente-tazon')).toBe(true);
    expect(NIVEL_1.estructura.some((c) => c.soloColision === true)).toBe(true);
  });

  it('la losa y el tazón chocan como cilindro, no como caja (#166)', () => {
    // El dibujo es redondo: una caja cuadrada se le salía por las
    // esquinas y el jugador se apoyaba en aire invisible.
    const porId = new Map(colisiones.map((c) => [c.id, c]));
    expect(porId.get('fuente-losa')?.cilindro).toBe(true);
    expect(porId.get('fuente-tazon')?.cilindro).toBe(true);
    expect(porId.get('fuente-escalón-1')?.cilindro).toBe(false);
    expect(porId.get('fuente-columna')?.cilindro).toBe(true);
    expect(porId.get('fuente-manantial-base')?.cilindro).toBe(false);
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
