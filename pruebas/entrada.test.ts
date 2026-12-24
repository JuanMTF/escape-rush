import { describe, expect, it } from 'vitest';
import { intentosDeTeclas } from '../src/jugador/entrada';

/**
 * La entrada es la primera pieza del pipeline "entrada → intención →
 * movimiento" (S03): aquí se comprueba que de las teclas sale un número,
 * no una tecla, para que el controlador no sepa nada del teclado.
 */

describe('ejes de movimiento', () => {
  it('W y flecha arriba quieren ir adelante', () => {
    expect(intentosDeTeclas(new Set(['KeyW'])).adelante).toBe(1);
    expect(intentosDeTeclas(new Set(['ArrowUp'])).adelante).toBe(1);
  });

  it('S y flecha abajo quieren ir atrás', () => {
    expect(intentosDeTeclas(new Set(['KeyS'])).adelante).toBe(-1);
    expect(intentosDeTeclas(new Set(['ArrowDown'])).adelante).toBe(-1);
  });

  it('D es derecha y A es izquierda', () => {
    expect(intentosDeTeclas(new Set(['KeyD'])).lateral).toBe(1);
    expect(intentosDeTeclas(new Set(['KeyA'])).lateral).toBe(-1);
    expect(intentosDeTeclas(new Set(['ArrowRight'])).lateral).toBe(1);
    expect(intentosDeTeclas(new Set(['ArrowLeft'])).lateral).toBe(-1);
  });

  it('dos teclas opuestas se anulan (no avanzas a la vez que retrocedes)', () => {
    expect(intentosDeTeclas(new Set(['KeyA', 'KeyD'])).lateral).toBe(0);
    expect(intentosDeTeclas(new Set(['KeyW', 'KeyS'])).adelante).toBe(0);
  });

  it('se puede avanzar y girar a la vez', () => {
    const intencion = intentosDeTeclas(new Set(['KeyW', 'KeyA']));
    expect(intencion.adelante).toBe(1);
    expect(intencion.lateral).toBe(-1);
  });

  it('sin teclas no hay intención', () => {
    expect(intentosDeTeclas(new Set())).toEqual({
      adelante: 0,
      lateral: 0,
      saltar: false,
      girarCamara: 0,
    });
  });

  it('una tecla que no es de movimiento no mueve al personaje', () => {
    const intencion = intentosDeTeclas(new Set(['Digit1', 'F5']));
    expect(intencion.adelante).toBe(0);
    expect(intencion.lateral).toBe(0);
    expect(intencion.saltar).toBe(false);
  });
});

describe('giro de la cámara con teclas (S03)', () => {
  it('E gira a la derecha (+1) y Q a la izquierda (−1)', () => {
    expect(intentosDeTeclas(new Set(['KeyE'])).girarCamara).toBe(1);
    expect(intentosDeTeclas(new Set(['KeyQ'])).girarCamara).toBe(-1);
  });

  it('Q y E pulsadas a la vez se anulan', () => {
    expect(intentosDeTeclas(new Set(['KeyQ', 'KeyE'])).girarCamara).toBe(0);
  });

  it('girar la cámara no mueve al personaje', () => {
    const intencion = intentosDeTeclas(new Set(['KeyQ']));
    expect(intencion.adelante).toBe(0);
    expect(intencion.lateral).toBe(0);
    expect(intencion.saltar).toBe(false);
  });

  it('se puede mover y girar la cámara a la vez', () => {
    const intencion = intentosDeTeclas(new Set(['KeyW', 'KeyE']));
    expect(intencion.adelante).toBe(1);
    expect(intencion.girarCamara).toBe(1);
  });
});

describe('salto', () => {
  it('Espacio pide salto', () => {
    expect(intentosDeTeclas(new Set(['Space'])).saltar).toBe(true);
  });

  it('caminar no salta', () => {
    expect(intentosDeTeclas(new Set(['KeyW'])).saltar).toBe(false);
  });
});
