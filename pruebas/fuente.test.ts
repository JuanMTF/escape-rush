// Fuente maya del nivel 1 (D036): trepabilidad y ausencia del «vuelo» (#157).
//
// El bug era: con Espacio mantenido, la cápsula que rozaba los escalones
// reportaba `enSuelo` y el salto se re-disparaba cada fotograma a 5,6 m/s
// («coheté»). Aquí se comprueba lo contrario con Rapier de verdad:
// la fuente se sube andando, cada salto es un arco con aterrizaje y
// parado en una huella estrecha el jugador se asienta sin ser lanzado.
import { describe, expect, it } from 'vitest';
import RAPIER from '@dimforge/rapier3d-compat';
import { CONFIG } from '../src/config';
import { crearMundo, type MundoJuego } from '../src/fisica/mundo';
import { crearControladorJugador } from '../src/jugador/controlador';
import type { Entrada } from '../src/jugador/entrada';
import { NIVEL_1 } from '../src/mapa/nivel-1';

const DT = 1 / 60;

function entrada(parcial: Partial<Entrada>): Entrada {
  return {
    adelante: 0,
    lateral: 0,
    saltar: false,
    mirada: { x: 0, y: 0 },
    girarCamara: 0,
    ...parcial,
  };
}

/**
 * Altura de la superficie justo debajo de (x, y, z); null si no hay.
 * El rayo sale POR DEBAJO de los pies para no dar contra la propia
 * cápsula del jugador.
 */
function soporteBajo(
  mundo: MundoJuego,
  x: number,
  y: number,
  z: number,
): number | null {
  const rayo = new RAPIER.Ray({ x, y: y - 0.001, z }, { x: 0, y: -1, z: 0 });
  const golpe = mundo.mundo.castRay(rayo, 100, true);
  return golpe === null ? null : y - 0.001 - golpe.timeOfImpact;
}

describe('fuente maya: trepabilidad (#157)', () => {
  it('caminando sin saltar llega hasta el agua del tazón (≥ 2,32 m)', async () => {
    const mundo = await crearMundo(NIVEL_1);
    const ctrl = crearControladorJugador(mundo, { x: 0, y: 0.15, z: 91 });
    let alturaMaxima = 0;
    let zMinimo = 91;
    for (let i = 0; i < 600; i += 1) {
      ctrl.aplicar(entrada({ adelante: 1 }), Math.PI, DT);
      mundo.avanzar(DT);
      const e = ctrl.estado();
      alturaMaxima = Math.max(alturaMaxima, e.posicion.y);
      zMinimo = Math.min(zMinimo, e.posicion.z);
    }
    const e = ctrl.estado();
    console.log(
      `andando: altura máx=${alturaMaxima.toFixed(3)} ` +
        `final=(${e.posicion.y.toFixed(3)}, z=${e.posicion.z.toFixed(3)}) ` +
        `zMin=${zMinimo.toFixed(3)}`,
    );
    // La columna (+1,10 m) no se sube andando: eso es salto. El agua sí.
    expect(alturaMaxima).toBeGreaterThanOrEqual(2.32);
  }, 60000);

  it('Espacio mantenido: salta en arco y aterriza (sin coheté)', async () => {
    const mundo = await crearMundo(NIVEL_1);
    const ctrl = crearControladorJugador(mundo, { x: 0, y: 0.15, z: 91 });
    let rachaCohete = 0;
    let rachaMaxima = 0;
    let aterrizajes = 0;
    let antesEnSuelo = true;
    let alturaMaxima = 0;
    for (let i = 0; i < 600; i += 1) {
      ctrl.aplicar(entrada({ adelante: 1, saltar: true }), Math.PI, DT);
      mundo.avanzar(DT);
      const e = ctrl.estado();
      alturaMaxima = Math.max(alturaMaxima, e.posicion.y);

      // El «coheté» era re-disparar el salto con el suelo rozando: varios
      // fotogramas seguidos «en suelo» y con la velocidad de salto clavada.
      const clavado = e.enSuelo && e.velocidad.y === CONFIG.velocidadSalto;
      rachaCohete = clavado ? rachaCohete + 1 : 0;
      rachaMaxima = Math.max(rachaMaxima, rachaCohete);

      // Aterrizar de verdad = pasar de «en el aire» a «en el suelo».
      if (e.enSuelo && !antesEnSuelo) aterrizajes += 1;
      antesEnSuelo = e.enSuelo;
    }
    console.log(
      `Espacio mantenido: racha coheté=${rachaMaxima} ` +
        `aterrizajes=${aterrizajes} altura máx=${alturaMaxima.toFixed(3)}`,
    );
    // Nunca dos fotogramas seguidos con el salto clavado en el suelo.
    expect(rachaMaxima).toBeLessThanOrEqual(1);
    // Y de verdad vuelve a tocar suelo (no se queda suspendido).
    expect(aterrizajes).toBeGreaterThanOrEqual(2);
  }, 60000);

  it('parado en una huella estrecha se asienta y no es lanzado', async () => {
    const mundo = await crearMundo(NIVEL_1);
    // Huella del escalón 4 (tras el ensanche #165): z ∈ (88,61 · 88,96],
    // cara superior en y = 1,25. Centro en 88,785. La cápsula (0,60 de
    // ancho) no cabe del todo en los 0,35 de huella: al parar la empuja
    // el escalón superior, pero el empujón es de UN escalón y acaba ahí.
    const inicio = { y: 1.25, z: 88.785 };
    const ctrl = crearControladorJugador(mundo, { x: 0, ...inicio });
    for (let i = 0; i < 30; i += 1) {
      ctrl.aplicar(entrada({}), Math.PI, DT);
      mundo.avanzar(DT);
    }
    const asentado = ctrl.estado().posicion;
    // A partir de ahí no se mueve: ni sigue subiendo ni sale volando.
    for (let i = 0; i < 60; i += 1) {
      ctrl.aplicar(entrada({}), Math.PI, DT);
      mundo.avanzar(DT);
      const e = ctrl.estado();
      expect(Math.abs(e.posicion.y - asentado.y)).toBeLessThan(0.01);
      expect(Math.abs(e.posicion.z - asentado.z)).toBeLessThan(0.01);
    }
    const e = ctrl.estado();
    console.log(
      `parado: de (${inicio.y.toFixed(3)}, ${inicio.z}) a ` +
        `(${e.posicion.y.toFixed(3)}, ${e.posicion.z.toFixed(3)})`,
    );
    // Como mucho un escalón de empujón (0,275) y sin despegar.
    expect(e.posicion.y - inicio.y).toBeLessThan(0.35);
    expect(e.posicion.y).toBeLessThan(1.525 + 0.1);
  }, 60000);

  it('caminando sobre el agua del tazón no flota', async () => {
    const mundo = await crearMundo(NIVEL_1);
    // Pies sobre la superficie del agua (2,32) al norte del centro.
    const ctrl = crearControladorJugador(mundo, { x: 0, y: 2.32, z: 87.2 });
    let flotacionMax = 0;
    for (let i = 0; i < 180; i += 1) {
      ctrl.aplicar(entrada({ adelante: 1 }), Math.PI, DT);
      mundo.avanzar(DT);
      const e = ctrl.estado();
      const soporte = soporteBajo(
        mundo,
        e.posicion.x,
        e.posicion.y,
        e.posicion.z,
      );
      if (e.enSuelo && soporte !== null) {
        flotacionMax = Math.max(flotacionMax, e.posicion.y - soporte);
      }
    }
    console.log(`agua: flotación máx=${flotacionMax.toFixed(3)}`);
    expect(flotacionMax).toBeLessThan(0.05);
  }, 60000);
});
