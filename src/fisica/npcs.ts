/**
 * Colisión de los NPCs que pasean (P4, #159, «los NPCs no tienen
 * colisión, los podemos atravesar», Juan 2026-12-31).
 *
 * Igual que los obstáculos de la S04: cuerpos **cinemáticos de
 * posición**. Rapier no los mueve solo; cada paso fijo se les dice dónde
 * están, con la POSICIÓN DEL PASEO que `cargador.ts` avanzó al dibujarlos
 * (mismo objeto `EstadoPaseo`, así choque e imagen no se desincronizan).
 *
 * Por qué no estático: la colisión quedaría clavada en la caja de
 * partida mientras el NPC se pasea por otro lado. Y por qué no dinámico:
 * un NPC con masa sería un móvil que empujaría el mapa él solo.
 */
import RAPIER from '@dimforge/rapier3d-compat';
import type { PaseoDibujado } from '../mapa/paseo';
import type { Caja, Nivel } from '../mapa/tipos';

/** Cuerpo montado de un NPC, con la altura fija de su caja. */
interface CuerpoNpc {
  cuerpo: RAPIER.RigidBody;
  /** Centro Y de la caja: el paseo solo cambia X y Z. */
  y: number;
}

/** Lo que necesita el bucle del juego para moverlos. */
export interface NpcsFisica {
  /**
   * Coloca cada cuerpo en la posición de SU paseo. Se llama en el paso
   * fijo, junto a `obstaculos.sincronizar`, antes de `mundo.avanzar`.
   *
   * @param paseos estados que expone `NivelDibujado.paseos`
   */
  sincronizar: (paseos: readonly PaseoDibujado[]) => void;
}

/**
 * Monta un cuerpo por cada pieza con `paseo` (los NPCs del mercado).
 *
 * @param fisica mundo de Rapier ya cargado
 * @param nivel datos del nivel (suelos y estructura)
 */
export function crearNpcs(fisica: RAPIER.World, nivel: Nivel): NpcsFisica {
  const cuerpos = new Map<string, CuerpoNpc>();

  const montar = (cajas: Caja[]): void => {
    for (const caja of cajas) {
      if (caja.paseo === undefined) continue;
      const cuerpo = fisica.createRigidBody(
        RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(
          caja.posicion.x,
          caja.posicion.y,
          caja.posicion.z,
        ),
      );
      fisica.createCollider(
        RAPIER.ColliderDesc.cuboid(
          caja.tamaño.x / 2,
          caja.tamaño.y / 2,
          caja.tamaño.z / 2,
        ),
        cuerpo,
      );
      cuerpos.set(caja.id, { cuerpo, y: caja.posicion.y });
    }
  };

  montar(nivel.suelos);
  montar(nivel.estructura);

  return {
    sincronizar: (paseos: readonly PaseoDibujado[]): void => {
      for (const { id, estado } of paseos) {
        const npc = cuerpos.get(id);
        if (npc === undefined) continue;
        // El giro es solo visual (lo pinta `cargador.ts`): la colisión
        // es una caja, igual que con los obstáculos que ruedan.
        npc.cuerpo.setNextKinematicTranslation({
          x: estado.x,
          y: npc.y,
          z: estado.z,
        });
      }
    },
  };
}
