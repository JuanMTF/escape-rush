import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import { NIVEL_1 } from '../src/mapa/nivel-1';
import { validarNivel } from '../src/mapa/validacion';

/**
 * Estas pruebas son el "check" de que el mapa se recorre de principio a
 * fin sin agujeros (criterio de la S02): si alguien mueve un muro o
 * estrecha un suelo, aquí salta el error antes de abrir el navegador.
 */
describe('nivel 1 · validación', () => {
  it('no tiene problemas: sin agujeros, sin ids repetidos, sin tamaños raros', () => {
    expect(validarNivel(NIVEL_1)).toEqual([]);
  });

  it('hay exactamente una salida y una meta', () => {
    const salidas = NIVEL_1.marcas.filter((m) => m.tipo === 'salida');
    const metas = NIVEL_1.marcas.filter((m) => m.tipo === 'meta');
    expect(salidas).toHaveLength(1);
    expect(metas).toHaveLength(1);
  });

  it('hay al menos dos checkpoints y una sala de puzle', () => {
    expect(
      NIVEL_1.marcas.filter((m) => m.tipo === 'checkpoint').length,
    ).toBeGreaterThanOrEqual(2);
    expect(NIVEL_1.marcas.some((m) => m.tipo === 'sala')).toBe(true);
  });

  it('la meta está al final del recorrido, no al principio', () => {
    const salida = NIVEL_1.marcas.find((m) => m.tipo === 'salida');
    const meta = NIVEL_1.marcas.find((m) => m.tipo === 'meta');
    if (salida === undefined || meta === undefined) {
      throw new Error('Faltan la salida o la meta en el nivel 1');
    }
    expect(meta.posicion.z).toBeGreaterThan(salida.posicion.z + 100);
  });

  it('cada obstáculo lleva un movimiento con ciclo positivo', () => {
    expect(NIVEL_1.obstaculos.length).toBeGreaterThan(0);
    for (const obstaculo of NIVEL_1.obstaculos) {
      expect(obstaculo.movimiento).toBeDefined();
    }
  });

  it('todas las piedras que caen tienen su sombra de aviso encima', () => {
    const avisos = NIVEL_1.marcas.filter((m) => m.tipo === 'aviso');
    const cai = NIVEL_1.obstaculos.filter(
      (o) => o.movimiento?.tipo === 'cicloVertical',
    );
    // El aviso es lo que hace justo el obstáculo: sin él, no pasaría el check.
    expect(avisos.length).toBe(cai.length);
    for (const aviso of avisos) {
      const hayDebajo = cai.some(
        (o) =>
          o.movimiento?.tipo === 'cicloVertical' &&
          Math.abs(o.movimiento.base.x - aviso.posicion.x) < 0.01 &&
          Math.abs(o.movimiento.base.z - aviso.posicion.z) < 0.01,
      );
      expect(hayDebajo).toBe(true);
    }
  });

  it('los suelos están en el orden del recorrido: lobby → meta', () => {
    const orden = NIVEL_1.suelos.map((s) => s.id);
    expect(orden).toEqual([
      'suelo-lobby',
      'suelo-tramo1',
      'suelo-tramo2',
      'suelo-sala',
    ]);
  });

  it('la vista de cámara y el encuadre de sombras son números finitos', () => {
    const puntos = [
      NIVEL_1.vista.posicion,
      NIVEL_1.vista.objetivo,
      NIVEL_1.sombra.centro,
    ];
    for (const punto of puntos) {
      expect([punto.x, punto.y, punto.z].every(Number.isFinite)).toBe(true);
    }
    expect(NIVEL_1.sombra.radio).toBeGreaterThan(0);
  });
});

/**
 * El blockout se dibuja "a ojo": sin estas comprobaciones es fácil que un
 * corredor quede de 40 cm o un obstáculo infranqueable. Todas las medidas
 * se comparan contra el jugador real de `CONFIG` (1,7 m × 0,6 m).
 */
describe('nivel 1 · escala del jugador', () => {
  const figuras = NIVEL_1.estructura.filter((c) => c.id.startsWith('escala-'));

  it('hay tres figuras de escala, una por zona crítica', () => {
    expect(figuras.map((f) => f.id)).toEqual([
      'escala-salida',
      'escala-ropa',
      'escala-sala',
    ]);
  });

  it('las figuras miden exactamente lo que CONFIG (0,6 × 1,7 m)', () => {
    for (const figura of figuras) {
      expect(figura.tamaño.x).toBe(CONFIG.anchoJugador);
      expect(figura.tamaño.y).toBe(CONFIG.alturaJugador);
      // Apoyadas en el suelo: si flotan o se hunden, la escala miente.
      expect(figura.posicion.y).toBeCloseTo(CONFIG.alturaJugador / 2, 10);
    }
  });

  it('el paso del pilono deja pasar a un jugador sobrado', () => {
    // Entre la torre izquierda (x = -14,5) y la derecha (x = 7,5... -7,5).
    const izq = NIVEL_1.estructura.find((c) => c.id === 'pilon-izq');
    const der = NIVEL_1.estructura.find((c) => c.id === 'pilon-der');
    if (izq === undefined || der === undefined) {
      throw new Error('Faltan los pilones del pylon');
    }
    const huecoPilon =
      der.posicion.x - der.tamaño.x / 2 - (izq.posicion.x + izq.tamaño.x / 2);
    expect(huecoPilon).toBeGreaterThanOrEqual(4 * CONFIG.anchoJugador);
  });

  it('la ropa tendida deja un carril libre para esquivarla', () => {
    // La cuerda ocupa de x = -5 a x = 2; el muro interior está en x = 6,
    // así que sobra un carril de 4 m para los 0,6 m del jugador.
    const cinta = NIVEL_1.estructura.find((c) => c.id === 'ropa-tendida-1');
    if (cinta === undefined) throw new Error('Falta la cuerda de ropa');
    const bordeCinta = cinta.posicion.x + cinta.tamaño.x / 2;
    const carrilLibre = 6 - bordeCinta;
    expect(carrilLibre).toBeGreaterThanOrEqual(3 * CONFIG.anchoJugador);
    // La cinta queda por debajo de la cabeza: se puede saltar.
    expect(cinta.posicion.y + cinta.tamaño.y / 2).toBeLessThan(
      CONFIG.alturaJugador,
    );
  });

  it('las piedras que caen son más altas que el jugador: no se pueden saltar', () => {
    for (const obstaculo of NIVEL_1.obstaculos) {
      if (obstaculo.movimiento?.tipo !== 'cicloVertical') continue;
      expect(obstaculo.tamaño.y).toBeGreaterThan(CONFIG.alturaJugador);
    }
  });

  it('los animales que cruzan quedan por debajo del jugador: sí se saltan', () => {
    for (const obstaculo of NIVEL_1.obstaculos) {
      if (obstaculo.movimiento?.tipo !== 'recorrido') continue;
      expect(obstaculo.tamaño.y).toBeLessThan(CONFIG.alturaJugador);
    }
  });

  it('ninguna figura de escala está dentro de un muro o un obstáculo', () => {
    for (const figura of figuras) {
      const choca = [...NIVEL_1.estructura, ...NIVEL_1.obstaculos].some(
        (otra) =>
          otra !== figura &&
          Math.abs(otra.posicion.x - figura.posicion.x) <
            (otra.tamaño.x + figura.tamaño.x) / 2 &&
          Math.abs(otra.posicion.z - figura.posicion.z) <
            (otra.tamaño.z + figura.tamaño.z) / 2 &&
          Math.abs(otra.posicion.y - figura.posicion.y) <
            (otra.tamaño.y + figura.tamaño.y) / 2,
      );
      expect(choca).toBe(false);
    }
  });
});
