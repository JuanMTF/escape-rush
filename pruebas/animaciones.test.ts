import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import {
  ANIMACION_INICIAL,
  siguienteAnimacion,
  velocidadPlana,
  type EstadoAnimacion,
} from '../src/jugador/animaciones';
import type { EstadoJugador } from '../src/jugador/controlador';

/** Estado de pruebas: quieto, en el suelo, mirando a +Z. */
function estado(parcial: Partial<EstadoJugador> = {}): EstadoJugador {
  return {
    posicion: { x: 0, y: 0, z: 0 },
    velocidad: { x: 0, y: 0, z: 0 },
    enSuelo: true,
    giro: 0,
    ...parcial,
  };
}

/** Reproduce `pasos` fotogramas seguidos y devuelve el último estado. */
function correr(
  inicial: EstadoAnimacion,
  fotogramas: { estado: EstadoJugador; dt?: number }[],
): EstadoAnimacion {
  let actual = inicial;
  for (const paso of fotogramas) {
    actual = siguienteAnimacion(actual, paso.estado, paso.dt ?? 1 / 60);
  }
  return actual;
}

describe('velocidadPlana', () => {
  it('la vertical no cuenta (caer no es correr)', () => {
    expect(velocidadPlana(estado({ velocidad: { x: 3, y: -9, z: 4 } }))).toBe(
      5,
    );
  });
});

describe('en el suelo', () => {
  it('sin velocidad está en reposo', () => {
    const siguiente = siguienteAnimacion(ANIMACION_INICIAL, estado(), 1 / 60);
    expect(siguiente.clip).toBe('reposo');
  });

  it('por debajo de velocidadQuieta sigue en reposo', () => {
    const v = CONFIG.velocidadQuieta * 0.9;
    const siguiente = siguienteAnimacion(
      ANIMACION_INICIAL,
      estado({ velocidad: { x: v, y: 0, z: 0 } }),
      1 / 60,
    );
    expect(siguiente.clip).toBe('reposo');
  });

  it('por debajo de velocidadCaminar camina', () => {
    const v = (CONFIG.velocidadQuieta + CONFIG.velocidadCaminar) / 2;
    const siguiente = siguienteAnimacion(
      ANIMACION_INICIAL,
      estado({ velocidad: { x: v, y: 0, z: 0 } }),
      1 / 60,
    );
    expect(siguiente.clip).toBe('caminar');
  });

  it('por encima de velocidadCaminar corre', () => {
    const siguiente = siguienteAnimacion(
      ANIMACION_INICIAL,
      estado({ velocidad: { x: CONFIG.velocidadCaminar * 1.1, y: 0, z: 0 } }),
      1 / 60,
    );
    expect(siguiente.clip).toBe('correr');
  });
});

describe('en el aire', () => {
  it('subiendo sale «saltar»', () => {
    const siguiente = siguienteAnimacion(
      ANIMACION_INICIAL,
      estado({ enSuelo: false, velocidad: { x: 2, y: 5, z: 0 } }),
      1 / 60,
    );
    expect(siguiente.clip).toBe('saltar');
  });

  it('bajando sale «caer»', () => {
    const siguiente = siguienteAnimacion(
      ANIMACION_INICIAL,
      estado({ enSuelo: false, velocidad: { x: 2, y: -5, z: 0 } }),
      1 / 60,
    );
    expect(siguiente.clip).toBe('caer');
  });

  it('el aire manda sobre cualquier pose de suelo', () => {
    const volando = siguienteAnimacion(
      { clip: 'correr', segundos: 3 },
      estado({ enSuelo: false, velocidad: { x: 0, y: -1, z: 0 } }),
      1 / 60,
    );
    expect(volando.clip).toBe('caer');
  });
});

describe('aterrizar', () => {
  it('al tocar el suelo viniendo de «caer» entra «aterrizar»', () => {
    const siguiente = siguienteAnimacion(
      { clip: 'caer', segundos: 0.8 },
      estado(),
      1 / 60,
    );
    expect(siguiente.clip).toBe('aterrizar');
    expect(siguiente.segundos).toBe(0);
  });

  it('también después de «saltar» (caída corta)', () => {
    const siguiente = siguienteAnimacion(
      { clip: 'saltar', segundos: 0.2 },
      estado(),
      1 / 60,
    );
    expect(siguiente.clip).toBe('aterrizar');
  });

  it('se sostiene hasta duracionAterrizaje aunque esté corriendo', () => {
    const corriendo = estado({ velocidad: { x: 6, y: 0, z: 0 } });
    let actual: EstadoAnimacion = { clip: 'caer', segundos: 0.5 };
    let fotogramas = 0;
    while (
      (actual.clip === 'caer' || actual.clip === 'aterrizar') &&
      fotogramas < 60
    ) {
      actual = siguienteAnimacion(actual, corriendo, 1 / 60);
      fotogramas += 1;
    }
    // ~0,45 s a 60 fps: ni se corta ni se queda pegado para siempre.
    expect(actual.clip).toBe('correr');
    expect(fotogramas).toBeGreaterThanOrEqual(
      Math.round(CONFIG.duracionAterrizaje * 60) - 2,
    );
    expect(fotogramas).toBeLessThanOrEqual(
      Math.round(CONFIG.duracionAterrizaje * 60) + 4,
    );
  });

  it('si vuelve a salir del suelo, «saltar» corta el aterrizaje', () => {
    const siguiente = siguienteAnimacion(
      { clip: 'aterrizar', segundos: 0.1 },
      estado({ enSuelo: false, velocidad: { x: 0, y: 5, z: 0 } }),
      1 / 60,
    );
    expect(siguiente.clip).toBe('saltar');
  });
});

describe('el reloj del clip', () => {
  it('acumula segundos mientras dura el mismo clip', () => {
    const fotogramas = Array.from({ length: 6 }, () => ({ estado: estado() }));
    const resultado = correr(ANIMACION_INICIAL, fotogramas);
    expect(resultado.clip).toBe('reposo');
    expect(resultado.segundos).toBeCloseTo(6 / 60, 6);
  });

  it('al cambiar de clip el reloj vuelve a cero', () => {
    const fotogramas = [
      { estado: estado({ velocidad: { x: 6, y: 0, z: 0 } }) },
      { estado: estado({ velocidad: { x: 6, y: 0, z: 0 } }) },
      { estado: estado({ velocidad: { x: 6, y: 0, z: 0 } }) },
      { estado: estado() },
    ];
    const resultado = correr(ANIMACION_INICIAL, fotogramas);
    expect(resultado.clip).toBe('reposo');
    // El primer fotograma en reposo ya es el cambio de clip: ahí el
    // reloj vuelve a cero (y solo acumula a partir del siguiente).
    expect(resultado.segundos).toBe(0);
  });
});

describe('recorrido completo de un salto', () => {
  it('reposo → saltar → caer → aterrizar → reposo', () => {
    const trayectoria = [
      { estado: estado() },
      { estado: estado({ enSuelo: false, velocidad: { x: 0, y: 5, z: 0 } }) },
      { estado: estado({ enSuelo: false, velocidad: { x: 0, y: 4, z: 0 } }) },
      { estado: estado({ enSuelo: false, velocidad: { x: 0, y: -3, z: 0 } }) },
      { estado: estado() },
      // Sostiene «aterrizar» hasta pasada su duración…
      ...Array.from({ length: 40 }, () => ({ estado: estado() })),
      { estado: estado() },
    ];
    const vista: string[] = [];
    let actual = ANIMACION_INICIAL;
    for (const paso of trayectoria) {
      actual = siguienteAnimacion(actual, paso.estado, 1 / 60);
      if (vista[vista.length - 1] !== actual.clip) vista.push(actual.clip);
    }
    expect(vista).toEqual(['reposo', 'saltar', 'caer', 'aterrizar', 'reposo']);
  });
});
