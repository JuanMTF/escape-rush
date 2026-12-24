import { describe, expect, it } from 'vitest';
import { normalizarAngulo } from '../src/angulos';
import { CONFIG } from '../src/config';
import {
  ejesDesdeGiro,
  siguienteGiro,
  siguienteVelocidad,
  velocidadDeseada,
} from '../src/jugador/controlador';
import type { Entrada } from '../src/jugador/entrada';

/** Intención de "no hacer nada". */
const quieta: Entrada = {
  adelante: 0,
  lateral: 0,
  saltar: false,
  mirada: { x: 0, y: 0 },
  girarCamara: 0,
};
/** Intención de avanzar a tope (W). */
const adelante: Entrada = { ...quieta, adelante: 1 };
const paso = CONFIG.pasoFijo;

describe('ejes según el giro de la cámara', () => {
  it('con giro 0 se mira a +Z, hacia donde va el circuito', () => {
    expect(ejesDesdeGiro(0).adelante).toEqual({ x: 0, y: 0, z: 1 });
  });

  it('la derecha de esa vista es −X (girar a la derecha es girar a −X)', () => {
    expect(ejesDesdeGiro(0).derecha).toEqual({ x: -1, y: 0, z: 0 });
  });

  it('al girar 90° el adelante pasa a ser +X', () => {
    const { adelante: mirada } = ejesDesdeGiro(Math.PI / 2);
    expect(mirada.x).toBeCloseTo(1, 10);
    expect(mirada.z).toBeCloseTo(0, 10);
  });
});

describe('velocidad a la que se quiere ir', () => {
  it('W con giro 0 avanza en +Z a la velocidad máxima', () => {
    const v = velocidadDeseada({ adelante: 1, lateral: 0 }, 0);
    expect(v.x).toBeCloseTo(0, 10);
    expect(v.z).toBeCloseTo(CONFIG.velocidadJugador, 10);
  });

  it('D va a la derecha de la vista (−X con giro 0)', () => {
    const v = velocidadDeseada({ adelante: 0, lateral: 1 }, 0);
    expect(v.x).toBeCloseTo(-CONFIG.velocidadJugador, 10);
    expect(v.z).toBeCloseTo(0, 10);
  });

  it('la diagonal W+D no va más rápida que en recto', () => {
    const v = velocidadDeseada({ adelante: 1, lateral: 1 }, 0);
    expect(Math.hypot(v.x, v.z)).toBeCloseTo(CONFIG.velocidadJugador, 10);
  });

  it('sin intención no hay velocidad', () => {
    expect(velocidadDeseada({ adelante: 0, lateral: 0 }, 1.2)).toEqual({
      x: 0,
      y: 0,
      z: 0,
    });
  });
});

describe('velocidad del siguiente paso (física del jugador)', () => {
  it('acelera desde el reposo y nunca se pasa de la máxima', () => {
    let velocidad = { x: 0, y: 0, z: 0 };
    for (let i = 0; i < 60; i += 1) {
      velocidad = siguienteVelocidad(velocidad, adelante, 0, true, paso);
    }
    expect(velocidad.z).toBeCloseTo(CONFIG.velocidadJugador, 10);
    expect(Math.hypot(velocidad.x, velocidad.z)).toBeLessThanOrEqual(
      CONFIG.velocidadJugador + 1e-10,
    );
  });

  it('el primer paso da la aceleración por paso fijo', () => {
    const v = siguienteVelocidad({ x: 0, y: 0, z: 0 }, adelante, 0, true, paso);
    expect(v.z).toBeCloseTo(CONFIG.aceleracionJugador * paso, 10);
  });

  it('en el aire la gravedad tira hacia abajo', () => {
    const v = siguienteVelocidad({ x: 0, y: 0, z: 0 }, quieta, 0, false, paso);
    expect(v.y).toBeCloseTo(CONFIG.gravedad * paso, 10);
  });

  it('en el suelo la caída no se acumula (no se hunde)', () => {
    const v = siguienteVelocidad({ x: 0, y: -3, z: 0 }, quieta, 0, true, paso);
    expect(v.y).toBe(0);
  });

  it('Espacio en el suelo lanza con la velocidad del salto', () => {
    const v = siguienteVelocidad(
      { x: 0, y: 0, z: 0 },
      { ...quieta, saltar: true },
      0,
      true,
      paso,
    );
    expect(v.y).toBe(CONFIG.velocidadSalto);
  });

  it('Espacio en el aire NO vuelve a saltar', () => {
    const v = siguienteVelocidad(
      { x: 0, y: 2, z: 0 },
      { ...quieta, saltar: true },
      0,
      false,
      paso,
    );
    expect(v.y).toBeLessThan(2);
  });

  it('un salto sube ~1,6 m y vuelve a tocar el suelo', () => {
    let altura = 0;
    let velocidadVertical = 0;
    let enSuelo = true;
    let saltar = true;
    let alturaMaxima = 0;
    let haTocado = false;

    // Mini-simulación: la lógica no calcula altura (eso lo hace Rapier),
    // así que aquí se suma la velocidad para comprobar el resultado.
    for (let i = 0; i < 300 && !haTocado; i += 1) {
      const v = siguienteVelocidad(
        { x: 0, y: velocidadVertical, z: 0 },
        { ...quieta, saltar },
        0,
        enSuelo,
        paso,
      );
      saltar = false;
      velocidadVertical = v.y;
      altura += velocidadVertical * paso;
      alturaMaxima = Math.max(alturaMaxima, altura);

      if (altura <= 0 && !enSuelo) {
        altura = 0;
        velocidadVertical = 0;
        enSuelo = true;
        haTocado = true;
      } else if (altura > 0) {
        enSuelo = false;
      }
    }

    expect(haTocado).toBe(true);
    expect(altura).toBe(0);
    // h = v² / (2·g) con v=5,6 y g=9,8 → 1,6 m. Con integración de Euler
    // el techo sale un pelín más alto (se suma la velocidad de un paso
    // entero), así que se admite hasta un paso de margen.
    const teorica =
      CONFIG.velocidadSalto ** 2 / (2 * Math.abs(CONFIG.gravedad));
    expect(alturaMaxima).toBeGreaterThan(teorica);
    expect(alturaMaxima).toBeLessThan(teorica + CONFIG.velocidadSalto * paso);
  });
});

describe('giro del cuerpo', () => {
  it('quieto no gira', () => {
    expect(siguienteGiro(1.3, { x: 0, y: 0, z: 0 }, paso)).toBe(1.3);
  });

  it('corriendo a +Z el cuerpo apunta a 0', () => {
    const giro = siguienteGiro(0.4, { x: 0, y: 0, z: 5 }, paso);
    expect(giro).toBeLessThan(0.4);
    expect(giro).toBeGreaterThan(0);
  });

  it('gira como mucho `velocidadGiroJugador` por paso (no salta)', () => {
    const maximo = CONFIG.velocidadGiroJugador * paso;
    const giro = siguienteGiro(0, { x: -5, y: 0, z: 0 }, paso);
    expect(Math.abs(giro)).toBeLessThanOrEqual(maximo + 1e-12);
  });

  it('normalizarAngulo deja el ángulo en [−π, π]', () => {
    expect(normalizarAngulo(3 * Math.PI)).toBeCloseTo(Math.PI, 10);
    expect(normalizarAngulo(-3 * Math.PI)).toBeCloseTo(-Math.PI, 10);
    expect(normalizarAngulo(0.5)).toBe(0.5);
  });
});
