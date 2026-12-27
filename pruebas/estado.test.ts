import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import type { Marca } from '../src/mapa/tipos';
import {
  alcanzaCheckpoint,
  anotarCheckpoint,
  aplicarCaida,
  crearEstadoPartida,
  distanciaEnPlano,
  haCaido,
} from '../src/partida/estado';

const salida = { x: 0, y: 0, z: -4 };
const checkpoint1: Marca = {
  id: 'checkpoint-1',
  tipo: 'checkpoint',
  posicion: { x: 0, y: 0, z: 66 },
  radio: 3,
};
const marcaSalida: Marca = {
  id: 'salida',
  tipo: 'salida',
  posicion: salida,
  radio: 3,
};

describe('estado inicial de la carrera', () => {
  it('empieza con las vidas de configuración y apuntando a la salida', () => {
    const estado = crearEstadoPartida(salida);
    expect(estado.vidas).toBe(CONFIG.vidasIniciales);
    expect(estado.ultimoCheckpoint).toEqual(salida);
    expect(estado.idCheckpoint).toBeNull();
  });

  it('no comparte el objeto de la salida con el nivel (se puede tocar)', () => {
    const estado = crearEstadoPartida(salida);
    expect(estado.ultimoCheckpoint).not.toBe(salida);
  });
});

describe('alcanzar checkpoints', () => {
  it('la distancia se mide en el plano XZ, ignorando la altura', () => {
    expect(
      distanciaEnPlano({ x: 0, y: 0, z: 0 }, { x: 3, y: 12, z: 4 }),
    ).toBeCloseTo(5, 10);
  });

  it('cuenta el checkpoint al pisar su disco', () => {
    const posicion = { x: 1, y: 0, z: 66 };
    expect(alcanzaCheckpoint(posicion, checkpoint1, checkpoint1.radio)).toBe(
      true,
    );
  });

  it('no cuenta si el jugador pasa de largo, fuera del disco', () => {
    const posicion = { x: 0, y: 0, z: 72 };
    expect(alcanzaCheckpoint(posicion, checkpoint1, checkpoint1.radio)).toBe(
      false,
    );
  });

  it('una marca que no es checkpoint nunca se anota', () => {
    expect(alcanzaCheckpoint(salida, marcaSalida, 3)).toBe(false);
  });

  it('al anotarlo cambia el punto de reaparición', () => {
    const estado = anotarCheckpoint(crearEstadoPartida(salida), checkpoint1);
    expect(estado.ultimoCheckpoint).toEqual(checkpoint1.posicion);
    expect(estado.idCheckpoint).toBe('checkpoint-1');
  });

  it('repitir el mismo checkpoint no crea estado nuevo', () => {
    const estado = anotarCheckpoint(crearEstadoPartida(salida), checkpoint1);
    expect(anotarCheckpoint(estado, checkpoint1)).toBe(estado);
  });
});

describe('caídas y vidas', () => {
  it('caer es bajar de la cota del vacío', () => {
    expect(haCaido({ x: 0, y: 0, z: 10 })).toBe(false);
    expect(haCaido({ x: 0, y: CONFIG.yCaida - 0.1, z: 10 })).toBe(true);
  });

  it('con vidas, la caída las quita y vuelve al último checkpoint', () => {
    const inicial = anotarCheckpoint(crearEstadoPartida(salida), checkpoint1);
    const caida = aplicarCaida(inicial, salida);
    expect(caida.estado.vidas).toBe(CONFIG.vidasIniciales - 1);
    expect(caida.reapareceEn).toEqual(checkpoint1.posicion);
    expect(caida.reiniciado).toBe(false);
  });

  it('al agotarse vuelve a la salida y deja el checkpoint limpio', () => {
    const casi = {
      ...crearEstadoPartida(salida),
      vidas: 1,
      ultimoCheckpoint: { ...checkpoint1.posicion },
      idCheckpoint: 'checkpoint-1',
    };
    const caida = aplicarCaida(casi, salida);
    expect(caida.reiniciado).toBe(true);
    expect(caida.reapareceEn).toEqual(salida);
    expect(caida.estado.idCheckpoint).toBeNull();
    expect(caida.estado.vidas).toBe(
      CONFIG.recargarVidas ? CONFIG.vidasIniciales : 0,
    );
  });

  it('las vidas nunca quedan en negativo', () => {
    const cero = { ...crearEstadoPartida(salida), vidas: 0 };
    expect(aplicarCaida(cero, salida).estado.vidas).toBeGreaterThanOrEqual(0);
  });
});
