// Colisión de los NPCs que pasean (#159, petición de Juan 2026-12-31:
// «los NPCs no tienen colisión, los podemos atravesar»).
//
// Se comprueba con Rapier de verdad (mismo criterio que la fuente en
// `fuente.test.ts`): el nivel monta sus 4 cuerpos cinemáticos, el paseo
// avanza 20 s y el colisionador aparece SIEMPRE donde el dibujo deja al
// NPC — ni clavado en la caja de partida, ni desaparecido.
import { describe, expect, it } from 'vitest';
import RAPIER from '@dimforge/rapier3d-compat';
import { crearMundo, type MundoJuego } from '../src/fisica/mundo';
import { crearNpcs } from '../src/fisica/npcs';
import { NIVEL_1 } from '../src/mapa/nivel-1';
import { crearPaseo, pasear, type PaseoDibujado } from '../src/mapa/paseo';

const DT = 1 / 60;
/** Centro Y de la caja-dato de un NPC: sus colisionadores lo llevan. */
const CENTRO_NPC = 0.85;
/** Cara superior del colisionador: centro 0,85 + media altura 0,85. */
const CIMA_NPC = 1.7;

const npcs = NIVEL_1.estructura.filter((c) => c.paseo !== undefined);

/** Los estados, montados igual que los monta `cargador.ts`. */
function paseosDePrueba(): PaseoDibujado[] {
  const lista: PaseoDibujado[] = [];
  for (const caja of npcs) {
    const paseo = caja.paseo;
    if (paseo === undefined) continue;
    lista.push({ id: caja.id, estado: crearPaseo(paseo, caja.posicion) });
  }
  return lista;
}

/**
 * Altura de la cara superior del colisionador de un NPC bajo (x, z);
 * null si por ahí no pasa ninguno.
 *
 * El rayo solo acepta colisionadores cuyo CENTRO está a la altura de un
 * NPC (0,85): así el suelo, los muros y los puestos no se cuelan en la
 * cuenta aunque haya algo más bajo el punto.
 */
function alturaDeNpc(mundo: MundoJuego, x: number, z: number): number | null {
  const origen = 3;
  const rayo = new RAPIER.Ray({ x, y: origen, z }, { x: 0, y: -1, z: 0 });
  const golpe = mundo.mundo.castRay(
    rayo,
    origen + 1,
    true,
    undefined,
    undefined,
    undefined,
    undefined,
    (colisionador) =>
      Math.abs(colisionador.translation().y - CENTRO_NPC) < 1e-6,
  );
  return golpe === null ? null : origen - golpe.timeOfImpact;
}

describe('NPCs con colisión (paseo cinemático)', () => {
  it('el nivel monta 4 cuerpos, uno por NPC, en su caja de partida', async () => {
    const mundo = await crearMundo(NIVEL_1);
    const fisica = crearNpcs(mundo.mundo, NIVEL_1);
    expect(npcs).toHaveLength(4);

    const paseos = paseosDePrueba();
    expect(paseos).toHaveLength(4);
    fisica.sincronizar(paseos);
    mundo.avanzar(DT);

    for (const { id, estado } of paseos) {
      expect(alturaDeNpc(mundo, estado.x, estado.z), id).toBeCloseTo(
        CIMA_NPC,
        2,
      );
    }
  }, 30000);

  it('al pasear, el colisionador sigue al NPC (no se queda en el sitio)', async () => {
    const mundo = await crearMundo(NIVEL_1);
    const fisica = crearNpcs(mundo.mundo, NIVEL_1);
    const paseos = paseosDePrueba();
    const partida = new Map(
      paseos.map(({ id, estado }) => [id, { x: estado.x, z: estado.z }]),
    );

    // 20 s de paseo: con las esperas (≤ 3 s) y 0,8 m/s, todos los NPCs
    // recorren varios metros y pasan por al menos un waypoint.
    for (let paso = 0; paso < 1200; paso += 1) {
      for (const { estado } of paseos) pasear(estado, DT);
      fisica.sincronizar(paseos);
      mundo.avanzar(DT);
    }

    for (const { id, estado } of paseos) {
      const antes = partida.get(id);
      expect(antes, `${id} sin posición de partida`).toBeDefined();
      if (antes === undefined) continue;

      const distancia = Math.hypot(estado.x - antes.x, estado.z - antes.z);
      expect(distancia, `${id} no se movió (${distancia} m)`).toBeGreaterThan(
        0.5,
      );
      expect(
        alturaDeNpc(mundo, estado.x, estado.z),
        `${id} sin colisión donde el dibujo lo deja`,
      ).toBeCloseTo(CIMA_NPC, 2);
    }
  }, 60000);
});
