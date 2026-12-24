import { describe, expect, it } from 'vitest';
import {
  avisoEn,
  duracionCiclo,
  parpadeoEn,
  posicionEn,
  rodaduraEn,
} from '../src/mapa/trayectorias';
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

describe('sombra de aviso de una piedra que cae', () => {
  it('no se ve mientras la piedra espera en lo alto', () => {
    expect(avisoEn(piedra, 0)).toBe(0);
    expect(avisoEn(piedra, 1.39)).toBe(0);
  });

  it('aparece poco a poco mientras la piedra cae', () => {
    // Empieza a caer en t = 1,4 y tarda 0,8 s: a mitad, media sombra.
    expect(avisoEn(piedra, 1.4)).toBe(0);
    expect(avisoEn(piedra, 1.8)).toBeCloseTo(0.5, 10);
    expect(avisoEn(piedra, 2.19)).toBeLessThan(1);
  });

  it('al apoyarse queda completa', () => {
    expect(avisoEn(piedra, 2.2)).toBe(1);
    expect(avisoEn(piedra, 3.7)).toBe(1);
  });

  it('respeta el desfase de su piedra', () => {
    const retrasada: Movimiento = { ...piedra, desfase: 1 };
    // Con1 s de desfase, a los 0 s aún no ha empezado a caer.
    expect(avisoEn(retrasada, 0)).toBe(0);
    expect(avisoEn(retrasada, 0.5)).toBeCloseTo(0.125, 10);
  });

  it('lo que no cae (los cruces) lleva la sombra visible', () => {
    expect(avisoEn(animal, 0)).toBe(1);
  });
});

describe('rodadura de una roca que rueda', () => {
  /** El mismo cruce que el jabalí, pero pidiendo rodar (12 m en 4 s). */
  const roca: Movimiento = { ...animal, rodar: true };
  /** Radio de rodadura real de las rocas: altura 1,4 m → 0,7 m. */
  const RADIO = 0.7;

  it('el jabalí no rueda: él anda con las patas', () => {
    expect(rodaduraEn(animal, 1, RADIO)).toBeNull();
  });

  it('una piedra que cae tampoco rueda (no va por el suelo)', () => {
    expect(rodaduraEn(piedra, 1, RADIO)).toBeNull();
  });

  it('el ángulo son los metros recorridos divididos entre el radio', () => {
    // Rodar sin resbalar: 6 m recorridos → 6 / 0,7 radianes de giro.
    expect(rodaduraEn(roca, 2, RADIO)?.angulo).toBeCloseTo(6 / 0.7, 10);
    expect(rodaduraEn(roca, 4, RADIO)?.angulo).toBeCloseTo(12 / 0.7, 10);
  });

  it('gira sobre un eje horizontal perpendicular al recorrido', () => {
    // Cruza en +x: eje (0, 0, −1), que hace avanzar la parte alta
    // hacia delante (rodar de verdad, no patinar).
    const giro = rodaduraEn(roca, 2, RADIO);
    expect(giro?.eje.x).toBeCloseTo(0, 10);
    expect(giro?.eje.y).toBeCloseTo(0, 10);
    expect(giro?.eje.z).toBeCloseTo(-1, 10);
  });

  it('durante la espera el giro se queda quieto', () => {
    expect(rodaduraEn(roca, 5, RADIO)?.angulo).toBeCloseTo(12 / 0.7, 10);
    expect(rodaduraEn(roca, 6.9, RADIO)?.angulo).toBeCloseTo(12 / 0.7, 10);
  });

  it('al reiniciar el ciclo vuelve a 0, como la posición', () => {
    expect(rodaduraEn(roca, 7, RADIO)?.angulo).toBeCloseTo(0, 10);
  });
});

describe('parpadeo de la flecha de dirección', () => {
  it('en un ciclo de 1 s el máximo está a un cuarto y el mínimo a tres cuartos', () => {
    expect(parpadeoEn(0)).toBeCloseTo(0.625, 10);
    expect(parpadeoEn(0.25)).toBeCloseTo(1, 10);
    expect(parpadeoEn(0.5)).toBeCloseTo(0.625, 10);
    expect(parpadeoEn(0.75)).toBeCloseTo(0.25, 10);
    // El ciclo se repite: a los 1,25 s vuelve al máximo.
    expect(parpadeoEn(1.25)).toBeCloseTo(1, 10);
  });

  it('la opacidad nunca se apaga del todo ni pasa de 1', () => {
    for (let t = 0; t < 10; t += 0.1) {
      const opacidad = parpadeoEn(t);
      expect(opacidad).toBeGreaterThanOrEqual(0.25);
      expect(opacidad).toBeLessThanOrEqual(1);
    }
  });
});
