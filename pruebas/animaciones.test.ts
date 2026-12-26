import { describe, expect, it } from 'vitest';
import {
  animacionDe,
  FACTOR_CORRER,
  UMBRAL_QUIETO,
} from '../src/jugador/animaciones';
import { CONFIG } from '../src/config';
import type { EstadoJugador } from '../src/jugador/controlador';

/**
 * La elección de animación (S03b) es lógica pura: con esto basta para
 * saber qué verá el jugador en cada situación, sin cargar el GLB ni
 * abrir un navegador. El nombre que sale tiene que ser EXACTAMENTE el
 * de una acción de `tavi.glb` (si no, la vista se quedaría sin pose).
 */

function estado(parcial: Partial<EstadoJugador>): EstadoJugador {
  return {
    posicion: { x: 0, y: 0, z: 0 },
    velocidad: { x: 0, y: 0, z: 0 },
    enSuelo: true,
    giro: 0,
    ...parcial,
  };
}

describe('animación en el suelo', () => {
  it('quieto se dibuja en reposo', () => {
    expect(animacionDe(estado({}))).toBe('reposo');
  });

  it('casi quieto también es reposo (no tiembla entre poses)', () => {
    const lenta = estado({ velocidad: { x: UMBRAL_QUIETO / 2, y: 0, z: 0 } });
    expect(animacionDe(lenta)).toBe('reposo');
  });

  it('a media velocidad se camina (fase de aceleración)', () => {
    const media = estado({ velocidad: { x: 2, y: 0, z: 0 } });
    expect(animacionDe(media)).toBe('caminar');
  });

  it('a velocidad máxima se corre', () => {
    const rapida = estado({
      velocidad: { x: 0, y: 0, z: CONFIG.velocidadJugador },
    });
    expect(animacionDe(rapida)).toBe('correr');
  });

  it('el umbral de correr es fracción de la velocidad máxima', () => {
    const justito = estado({
      velocidad: { x: FACTOR_CORRER * CONFIG.velocidadJugador, y: 0, z: 0 },
    });
    expect(animacionDe(justito)).toBe('correr');
  });
});

describe('animación en el aire', () => {
  it('subiendo se dibuja saltar', () => {
    const subiendo = estado({
      enSuelo: false,
      velocidad: { x: 3, y: 4, z: 0 },
    });
    expect(animacionDe(subiendo)).toBe('saltar');
  });

  it('bajando se dibuja caer', () => {
    const bajando = estado({
      enSuelo: false,
      velocidad: { x: 0, y: -4, z: 0 },
    });
    expect(animacionDe(bajando)).toBe('caer');
  });

  it('en el punto más alto del salto (velocidad 0) se dibuja caer', () => {
    const cumbre = estado({ enSuelo: false, velocidad: { x: 5, y: 0, z: 0 } });
    expect(animacionDe(cumbre)).toBe('caer');
  });
});
