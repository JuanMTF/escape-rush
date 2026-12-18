import { describe, expect, it } from 'vitest';
import { duracionCiclo, posicionEn } from '../src/mapa/trayectorias';
import type { Movimiento } from '../src/mapa/tipos';

/** Un animal que cruza: 4 s cruzando y 3 s esperando fuera. */
const animal: Movimiento = {
  tipo: 'recorrido',
  inicio: { x: -6, y: 0.7, z: 58 },
  fin: { x: 6, y: 0.7, z: 58 },
  duracion: 4,
  espera: 3,
};

/** Una piedra: 1,4 s avisando, 0,8 s cayendo y 1,6 s en el suelo. */
const piedra: Movimiento = {
  tipo: 'cicloVertical',
  base: { x: 0, y: 1.25, z: 8 },
  altura: 14,
  esperaArriba: 1.4,
  duracionCaida: 0.8,
  esperaSuelo: 1.6,
};

describe('duración del ciclo', () => {
  it('el recorrido dura cruzar + esperar', () => {
    expect(duracionCiclo(animal)).toBe(7);
  });

  it('la caída dura avisar + caer + descansar', () => {
    expect(duracionCiclo(piedra)).toBeCloseTo(3.8, 10);
  });
});

describe('recorrido de un animal que cruza', () => {
  it('empieza en el extremo de la izquierda', () => {
    expect(posicionEn(animal, 0).x).toBeCloseTo(-6, 10);
  });

  it('a mitad de la trayectoria está en el centro', () => {
    expect(posicionEn(animal, 2).x).toBeCloseTo(0, 10);
  });

  it('al terminar de cruzar llega al extremo derecho', () => {
    expect(posicionEn(animal, 4).x).toBeCloseTo(6, 10);
  });

  it('durante la espera se queda quieto en el final', () => {
    expect(posicionEn(animal, 5).x).toBeCloseTo(6, 10);
    expect(posicionEn(animal, 6.9).x).toBeCloseTo(6, 10);
  });

  it('al completar el ciclo vuelve a aparecer al principio', () => {
    expect(posicionEn(animal, 7).x).toBeCloseTo(-6, 10);
  });

  it('el ciclo se repite: 9 s es lo mismo que 2 s', () => {
    expect(posicionEn(animal, 9).x).toBeCloseTo(posicionEn(animal, 2).x, 10);
  });
});

describe('caída de una piedra', () => {
  it('empieza en lo alto, lista para caer', () => {
    expect(posicionEn(piedra, 0).y).toBeCloseTo(15.25, 10);
  });

  it('durante el aviso no se mueve', () => {
    expect(posicionEn(piedra, 1.399).y).toBeCloseTo(15.25, 10);
  });

  it('cae acelerado: a mitad de caída ha bajado una cuarta parte', () => {
    // t²: con u = 0,5 solo ha recorrido 0,5² = 0,25 de los 14 m.
    expect(posicionEn(piedra, 1.8).y).toBeCloseTo(11.75, 10);
  });

  it('acaba apoyada en el suelo', () => {
    expect(posicionEn(piedra, 2.2).y).toBeCloseTo(1.25, 10);
    expect(posicionEn(piedra, 3.7).y).toBeCloseTo(1.25, 10);
  });

  it('al cerrar el ciclo vuelve a lo alto', () => {
    expect(posicionEn(piedra, 3.8).y).toBeCloseTo(15.25, 10);
  });

  it('la piedra no atraviesa el suelo', () => {
    for (let t = 0; t < 20; t += 0.05) {
      expect(posicionEn(piedra, t).y).toBeGreaterThanOrEqual(1.25);
    }
  });
});

describe('desfase', () => {
  it('retrasa el ciclo para que no se muevan todos a la vez', () => {
    const retrasado: Movimiento = { ...animal, desfase: 1.2 };
    // A los 0 s, el retrasado lleva 1,2 s de ciclo.
    expect(posicionEn(retrasado, 0).x).toBeCloseTo(
      posicionEn(animal, 1.2).x,
      10,
    );
    // Y siempre se mantiene la misma distancia por detrás.
    expect(posicionEn(retrasado, 3).x).toBeCloseTo(
      posicionEn(animal, 4.2).x,
      10,
    );
  });

  it('un tiempo negativo se trata como el inicio (sin desbordar)', () => {
    expect(posicionEn(animal, -5).x).toBeCloseTo(-6, 10);
    expect(posicionEn(piedra, -5).y).toBeCloseTo(15.25, 10);
  });
});
