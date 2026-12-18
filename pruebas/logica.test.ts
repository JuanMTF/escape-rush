import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import {
  pasoLogico,
  reiniciarLogica,
  tiempoTranscurrido,
} from '../src/partida/logica';

describe('config', () => {
  it('el paso fijo es exactamente 1/60 s', () => {
    expect(CONFIG.pasoFijo).toBeCloseTo(1 / 60, 12);
  });

  it('los números principales son positivos', () => {
    expect(CONFIG.maxPasosPorFotograma).toBeGreaterThan(0);
    expect(CONFIG.gravedad).toBeLessThan(0);
    expect(CONFIG.lejaniaCamara).toBeGreaterThan(0);
    expect(CONFIG.radioSombra).toBeGreaterThan(0);
  });
});

describe('lógica de carrera', () => {
  it('1800 pasos de 1/60 s son exactamente 30 segundos', () => {
    reiniciarLogica();
    for (let i = 0; i < 1800; i += 1) {
      pasoLogico(CONFIG.pasoFijo);
    }
    expect(tiempoTranscurrido()).toBeCloseTo(30, 6);
  });

  it('reiniciar vuelve el reloj a cero', () => {
    pasoLogico(CONFIG.pasoFijo);
    reiniciarLogica();
    expect(tiempoTranscurrido()).toBe(0);
  });
});
