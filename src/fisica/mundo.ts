/**
 * Mundo de físicas con Rapier (S03).
 *
 * Solo hay DOS cosas aquí: el mundo con su gravedad y los cuerpos fijos
 * del escenario. El personaje es asunto de `jugador/controlador.ts`.
 * La parte de "qué cajas se convierten en colisión" vive en
 * `colisiones.ts`, que es pura y se prueba sin Rapier.
 */
import RAPIER from '@dimforge/rapier3d-compat';
import { CONFIG } from '../config';
import type { Nivel } from '../mapa/tipos';
import { colisionesEstaticas } from './colisiones';

/** Lo mínimo que el resto del juego necesita para avanzar las físicas. */
export interface MundoJuego {
  /** El mundo de Rapier (lo usa el controlador del jugador). */
  mundo: RAPIER.World;
  /** Avanza exactamente `dt` segundos (siempre 1/60). */
  avanzar: (dt: number) => void;
}

/**
 * Crea el mundo y le pega todas las colisiones fijas del nivel.
 * `RAPIER.init()` carga el wasm: por eso la función es asíncrona.
 *
 * @param nivel datos del nivel (suelos + estructura)
 */
export async function crearMundo(nivel: Nivel): Promise<MundoJuego> {
  // Sin esto no hay físicas: el paquete compat trae el wasm dentro y hay
  // que decirle que se cargue a sí mismo (aviso de la guía del curso).
  await RAPIER.init();

  const mundo = new RAPIER.World({ x: 0, y: CONFIG.gravedad, z: 0 });

  for (const colision of colisionesEstaticas(nivel)) {
    const mitad = {
      x: colision.tamaño.x / 2,
      y: colision.tamaño.y / 2,
      z: colision.tamaño.z / 2,
    };
    // Las cajas del blockout se giran solo alrededor de Y; el cuaternión
    // de un giro de θ sobre Y es (0, sin θ/2, 0, cos θ/2).
    const medioGiro = colision.rotacionY / 2;
    const cuerpo = mundo.createRigidBody(
      RAPIER.RigidBodyDesc.fixed()
        .setTranslation(
          colision.posicion.x,
          colision.posicion.y,
          colision.posicion.z,
        )
        .setRotation({
          x: 0,
          y: Math.sin(medioGiro),
          z: 0,
          w: Math.cos(medioGiro),
        }),
    );
    // Cilindro (losa y tazón de la fuente, #166): Rapier pide la MITAD
    // de la altura y el radio (= mitad del ancho; la validación exige
    // tamaño.x == tamaño.z). La colisión redonda así no se sale del
    // dibujo redondo por las esquinas.
    mundo.createCollider(
      colision.cilindro
        ? RAPIER.ColliderDesc.cylinder(mitad.y, mitad.x)
        : RAPIER.ColliderDesc.cuboid(mitad.x, mitad.y, mitad.z),
      cuerpo,
    );
  }

  return {
    mundo,
    avanzar: (dt: number): void => {
      // El paso se fija en cada avance: si no, Rapier usaría su dt por
      // defecto y las físicas dejarían de ser de paso fijo (AGENTS §3).
      mundo.timestep = dt;
      mundo.step();
    },
  };
}
