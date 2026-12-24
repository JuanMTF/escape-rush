import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { gradosARadianes } from '../src/angulos';
import { CONFIG } from '../src/config';
import {
  crearCamaraJugador,
  direccionMirada,
  encuadrePrimera,
  encuadreTercera,
  necesitaSuavizado,
  siguienteGiroCamara,
  type CondicionesSeguimiento,
} from '../src/escena/camara-jugador';

/** Un jugador de pie en z = 10, mirando a +Z (por donde va el circuito). */
const pies = { x: 0, y: 0, z: 10 };
const inclinacionInicial = gradosARadianes(CONFIG.inclinacionCamaraInicial);

describe('hacia dónde mira la cámara', () => {
  it('con giro 0 e inclinación 0 mira a +Z', () => {
    expect(direccionMirada(0, 0)).toEqual({ x: 0, y: 0, z: 1 });
  });

  it('con inclinación negativa mira hacia abajo', () => {
    expect(direccionMirada(0, -Math.PI / 2).y).toBeCloseTo(-1, 10);
  });
});

describe('tercera persona', () => {
  const encuadre = encuadreTercera(pies, 0, inclinacionInicial);

  it('mira a la cabeza del jugador', () => {
    expect(encuadre.objetivo).toEqual({
      x: pies.x,
      y: pies.y + CONFIG.alturaOjoJugador,
      z: pies.z,
    });
  });

  it('queda detrás del jugador (en −Z, que es por donde viene)', () => {
    // La cámara se aleja `distanciaCamaraTercera` por la dirección de la
    // mirada, que está inclinada: por eso se proyecta sobre el plano.
    const atras = CONFIG.distanciaCamaraTercera * Math.cos(inclinacionInicial);
    expect(encuadre.posicion.z).toBeCloseTo(pies.z - atras, 10);
  });

  it('queda por encima de la cabeza con la inclinación de arranque', () => {
    expect(encuadre.posicion.y).toBeGreaterThan(
      pies.y + CONFIG.alturaOjoJugador,
    );
  });

  it('girando la cámara 90°, la cámara se va al lado del jugador', () => {
    const lateral = encuadreTercera(pies, Math.PI / 2, inclinacionInicial);
    const atras = CONFIG.distanciaCamaraTercera * Math.cos(inclinacionInicial);
    expect(lateral.posicion.x).toBeCloseTo(pies.x - atras, 10);
  });

  it('mirando hacia arriba no se mete bajo el suelo', () => {
    const arriba = encuadreTercera(pies, 0, gradosARadianes(60));
    expect(arriba.posicion.y).toBeGreaterThanOrEqual(
      pies.y + CONFIG.alturaMinimaCamara,
    );
  });
});

describe('primera persona', () => {
  const encuadre = encuadrePrimera(pies, 0, 0);

  it('la cámara está en los ojos', () => {
    expect(encuadre.posicion).toEqual({
      x: pies.x,
      y: pies.y + CONFIG.alturaOjoJugador,
      z: pies.z,
    });
  });

  it('mira un paso por delante de los ojos', () => {
    expect(encuadre.objetivo.z).toBeGreaterThan(encuadre.posicion.z);
  });
});

describe('suavizado', () => {
  it('la tercera persona sigue con lerp', () => {
    expect(necesitaSuavizado('tercera')).toBe(true);
  });

  it('la primera persona va sin retardo (si no, tiembla)', () => {
    expect(necesitaSuavizado('primera')).toBe(false);
  });
});

describe('giro de la cámara (S03)', () => {
  const dt = CONFIG.pasoFijo;
  /** Todo activado: moviéndose y con seguimiento. */
  const siguiendo: CondicionesSeguimiento = {
    intencionDeMoverse: true,
    seguir: true,
  };

  it('E (girarCamara +1) gira a la derecha: el giro baja', () => {
    expect(siguienteGiroCamara(0, 0, 0, 1, siguiendo, dt)).toBeLessThan(0);
  });

  it('Q (−1) gira a la izquierda: el giro sube', () => {
    expect(siguienteGiroCamara(0, 0, 0, -1, siguiendo, dt)).toBeGreaterThan(0);
  });

  it('gira como mucho `velocidadGiroCamaraTeclas` por fotograma', () => {
    const giro = siguienteGiroCamara(0, 0, 0, 1, siguiendo, dt);
    expect(Math.abs(giro)).toBeCloseTo(
      CONFIG.velocidadGiroCamaraTeclas * dt,
      10,
    );
  });

  it('con mano en la cámara manda el jugador, no el seguimiento', () => {
    // El personaje mira a +Z (objetivo 0) pero el jugador gira con Q
    // hacia +π: si siguiera al personaje, el giro bajaría.
    const giro = siguienteGiroCamara(0, Math.PI, 0, -1, siguiendo, dt);
    expect(giro).toBeGreaterThan(0);
    expect(giro).toBeLessThanOrEqual(
      CONFIG.velocidadGiroCamaraTeclas * dt + 1e-12,
    );
  });

  it('sin mano, la cámara se acerca al personaje sin pasarse', () => {
    const giro = siguienteGiroCamara(0, 0.0001, 0, 0, siguiendo, dt);
    expect(giro).toBeCloseTo(0.0001, 10);
  });

  it('nunca se acerca más de `velocidadSeguimientoCamara` por fotograma', () => {
    const giro = siguienteGiroCamara(0, 2, 0, 0, siguiendo, dt);
    expect(giro).toBeCloseTo(CONFIG.velocidadSeguimientoCamara * dt, 10);
  });

  it('elige el camino más corto al cruzar por ±π', () => {
    // Giro en 3,0 y personaje en −3,0: la distancia "en línea recta" es
    // de 6 rad (media vuelta), pero la corta es subir hacia π.
    const giro = siguienteGiroCamara(3, -3, 0, 0, siguiendo, dt);
    expect(giro).toBeGreaterThan(3);
  });

  it('si el jugador no pide moverse, la cámara se queda quieta', () => {
    const giro = siguienteGiroCamara(
      0,
      2,
      0,
      0,
      { ...siguiendo, intencionDeMoverse: false },
      dt,
    );
    expect(giro).toBe(0);
  });

  it('con mano en la cámara (ratón) da igual si el seguimiento está activo', () => {
    // El jugador apaga «Seguir» y aun así puede mirar a donde quiera.
    const giro = siguienteGiroCamara(
      0,
      2,
      10,
      0,
      { ...siguiendo, seguir: false },
      dt,
    );
    expect(giro).toBeCloseTo(
      -gradosARadianes(10 * CONFIG.sensibilidadRaton),
      10,
    );
  });

  it('en primera persona el ratón sigue girando la vista', () => {
    const giro = siguienteGiroCamara(0, 0, 10, 0, siguiendo, dt);
    expect(giro).toBeCloseTo(
      -gradosARadianes(10 * CONFIG.sensibilidadRaton),
      10,
    );
  });

  it('si se apaga el seguimiento en el menú, no se sigue', () => {
    const giro = siguienteGiroCamara(
      0,
      2,
      0,
      0,
      { ...siguiendo, seguir: false },
      dt,
    );
    expect(giro).toBe(0);
  });
});

describe('ajuste «Seguir» del menú', () => {
  it('arranca apagado: en tercera persona el giro automático marea', () => {
    const jugador = crearCamaraJugador(
      new THREE.PerspectiveCamera(),
      'tercera',
    );
    expect(jugador.seguir()).toBe(false);
  });

  it('el botón del menú lo activa y lo vuelve a apagar', () => {
    const jugador = crearCamaraJugador(
      new THREE.PerspectiveCamera(),
      'tercera',
    );
    expect(jugador.alternarSeguimiento()).toBe(true);
    expect(jugador.alternarSeguimiento()).toBe(false);
  });
});
