import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import type { Caja } from '../src/mapa/tipos';
import {
  aabbObstaculo,
  esResbaladiza,
  golpeObstaculo,
  tocaCapsula,
} from '../src/partida/peligros';

/** Piedra que cae desde 6 m sobre su base, en el origen. */
const piedra: Caja = {
  id: 'piedra-1',
  posicion: { x: 0, y: 3, z: 40 },
  tamaño: { x: 2, y: 2, z: 2 },
  color: 0x888888,
  movimiento: {
    tipo: 'cicloVertical',
    base: { x: 0, y: 1, z: 40 },
    altura: 6,
    esperaArriba: 1,
    duracionCaida: 0.6,
    esperaSuelo: 2,
  },
};

/** Animal que cruza de −5 a 5 en X a lo largo de z = 18. */
const animal: Caja = {
  id: 'animal-1',
  posicion: { x: 0, y: 1, z: 18 },
  tamaño: { x: 2, y: 2, z: 3 },
  color: 0x996633,
  movimiento: {
    tipo: 'recorrido',
    inicio: { x: -5, y: 1, z: 18 },
    fin: { x: 5, y: 1, z: 18 },
    duracion: 4,
    espera: 1,
  },
};

/** Caja fija, sin movimiento (lo que no debe entrar en la S04). */
const muro: Caja = {
  id: 'muro-1',
  posicion: { x: 0, y: 2, z: 0 },
  tamaño: { x: 4, y: 4, z: 1 },
  color: 0x444444,
};

describe('caja del obstáculo movida', () => {
  it('sin giro, las mitades son la mitad del tamaño', () => {
    const caja = aabbObstaculo(piedra, 0);
    expect(caja.mitad).toEqual({ x: 1, y: 1, z: 1 });
    // En t = 0 la piedra espera arriba: base.y + altura.
    expect(caja.centro.y).toBe(7);
  });

  it('una caja girada 90° intercambia ancho y fondo', () => {
    const girada: Caja = { ...animal, rotacionY: Math.PI / 2 };
    const caja = aabbObstaculo(girada, 0);
    expect(caja.mitad.x).toBeCloseTo(1.5, 10);
    expect(caja.mitad.z).toBeCloseTo(1, 10);
  });
});

describe('la cápsula del jugador toca la caja', () => {
  const cajaQuieta = aabbObstaculo(muro, 0);

  it('lejos en XZ no toca', () => {
    expect(
      tocaCapsula(
        { x: 10, y: 0, z: 0 },
        cajaQuieta,
        CONFIG.radioJugador,
        CONFIG.alturaJugador,
      ),
    ).toBe(false);
  });

  it('encima de la caja, a más de una altura de salto, tampoco', () => {
    expect(
      tocaCapsula(
        { x: 0, y: 6, z: 0 },
        cajaQuieta,
        CONFIG.radioJugador,
        CONFIG.alturaJugador,
      ),
    ).toBe(false);
  });

  it('pegado al lateral, dentro del radio, toca', () => {
    // Muro de mitad 2 + radio 0,3 → a 2,2 m del centro en X ya hay roce.
    expect(
      tocaCapsula(
        { x: 2.2, y: 0, z: 0 },
        cajaQuieta,
        CONFIG.radioJugador,
        CONFIG.alturaJugador,
      ),
    ).toBe(true);
  });

  it('la altura cuenta: la cápsula llega hasta arriba', () => {
    // Muro de 4 m de alto (centro en y=2): de 0 a 4. La cápsula de 1,7
    // apoyada en el suelo la toca; si estuviera volando a 5 m, no.
    expect(
      tocaCapsula(
        { x: 0, y: 5, z: 0 },
        cajaQuieta,
        CONFIG.radioJugador,
        CONFIG.alturaJugador,
      ),
    ).toBe(false);
  });
});

describe('reacción ante cada obstáculo', () => {
  it('lo que no se mueve no mata ni empuja', () => {
    const golpe = golpeObstaculo(muro, 0, { x: 0, y: 0, z: 0 });
    expect(golpe.reaccion).toBe('ninguna');
    expect(golpe.direccion).toBeNull();
  });

  it('la piedra que está en lo alto no toca a nadie', () => {
    const golpe = golpeObstaculo(piedra, 0, { x: 0, y: 0, z: 40 });
    expect(golpe.reaccion).toBe('ninguna');
  });

  it('la piedra que llega al suelo mata', () => {
    // t = 1 (espera arriba) + 0,6 (caída) = 1,6 s: ya apoyada en base.
    const golpe = golpeObstaculo(piedra, 1.6, { x: 0, y: 0, z: 40 });
    expect(golpe.reaccion).toBe('muerte');
    expect(golpe.direccion).toBeNull();
  });

  it('lo que cruza empuja en la dirección del recorrido', () => {
    // t = 2 s de 4: el animal va de −5 a +5, así que avanza en +X.
    const golpe = golpeObstaculo(animal, 2, { x: 0, y: 0, z: 18 });
    expect(golpe.reaccion).toBe('empujon');
    expect(golpe.direccion).toEqual({ x: 1, y: 0, z: 0 });
  });

  it('si el animal pasa de largo, no hay golpe', () => {
    const golpe = golpeObstaculo(animal, 2, { x: 0, y: 0, z: 30 });
    expect(golpe.reaccion).toBe('ninguna');
  });
});

describe('superficie resbaladiza (la losa del musgo)', () => {
  // Losa del nivel 1: 10 × 14 m, cara superior en y = 0,15, centro en z = 86.
  const losa: Caja = {
    id: 'losa-resbaladiza',
    posicion: { x: 0, y: 0.075, z: 86 },
    tamaño: { x: 10, y: 0.15, z: 14 },
    color: 0x557744,
    resbaladiza: true,
  };

  it('pisar la cara superior cuenta como resbaladiza', () => {
    expect(esResbaladiza({ x: 2, y: 0.15, z: 86 }, losa)).toBe(true);
  });

  it('fuera de su superficie en el plano, no', () => {
    expect(esResbaladiza({ x: 8, y: 0.15, z: 86 }, losa)).toBe(false);
    expect(esResbaladiza({ x: 0, y: 0.15, z: 100 }, losa)).toBe(false);
  });

  it('saltando por encima (fuera del margen) no resbala', () => {
    const altura = 0.15 + CONFIG.margenResbaladiza + 0.01;
    expect(esResbaladiza({ x: 0, y: altura, z: 86 }, losa)).toBe(false);
  });

  it('cayendo por debajo del canto tampoco', () => {
    const debajo = 0.15 - CONFIG.margenResbaladiza - 0.01;
    expect(esResbaladiza({ x: 0, y: debajo, z: 86 }, losa)).toBe(false);
  });
});
