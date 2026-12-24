import { describe, expect, it } from 'vitest';
import { giroAJaw, leerVistaDeRevision } from '../src/escena/vista-revision';

/**
 * La vista de revisión (S03) es la que usa `herramientas/captura.mjs`
 * para fotografiar siempre el mismo sitio. Aquí se comprueba lo que es
 * lógica pura: leer la URL y pasar el giro del juego al yaw de three.
 */

describe('lectura de la URL', () => {
  it('sin parámetros no hay vista (lo normal en la partida)', () => {
    expect(leerVistaDeRevision('')).toBeNull();
    expect(leerVistaDeRevision('?otra=1')).toBeNull();
  });

  it('acepta el interrogante inicial o sin él', () => {
    const esperado = {
      posicion: { x: 0, y: 3, z: -27 },
      giro: 90,
      inclinacion: 0,
    };
    expect(leerVistaDeRevision('?camara=0,3,-27&giro=90')).toEqual(esperado);
    expect(leerVistaDeRevision('camara=0,3,-27&giro=90')).toEqual(esperado);
  });

  it('sin giro ni inclinación se mira recto a +Z', () => {
    expect(leerVistaDeRevision('?camara=1,2,3')).toEqual({
      posicion: { x: 1, y: 2, z: 3 },
      giro: 0,
      inclinacion: 0,
    });
  });

  it('lee la inclinación (positiva = hacia arriba)', () => {
    expect(
      leerVistaDeRevision('?camara=0,1,0&inclinacion=-12')?.inclinacion,
    ).toBe(-12);
  });

  it('una cámara mal escrita se ignora en vez de romper el vuelo', () => {
    expect(leerVistaDeRevision('?camara=0,3')).toBeNull();
    expect(leerVistaDeRevision('?camara=uno,dos,tres')).toBeNull();
    expect(leerVistaDeRevision('?camara=0,3,-27&giro=arriba')).toBeNull();
  });
});

describe('giro del juego a yaw de three', () => {
  it('giro 0 (hacia +Z) es yaw 180°: three mira a −Z por defecto', () => {
    expect(giroAJaw(0)).toBeCloseTo(Math.PI, 10);
  });

  it('giro 90° (hacia +X) es yaw −90°', () => {
    expect(giroAJaw(90)).toBeCloseTo(-Math.PI / 2, 10);
  });

  it('el giro de 180° apunta a −Z, que es el adelante de three', () => {
    expect(giroAJaw(180)).toBeCloseTo(0, 10);
  });
});
