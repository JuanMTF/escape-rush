/**
 * Colisiones de los obstáculos que se mueven (S04).
 *
 * Son cuerpos **cinemáticos de posición**: Rapier no los mueve solo, sino
 * que cada paso fijo se les dice dónde están. La posición sale de
 * `trayectorias.ts`, la MISMA función que usa `cargador.ts` para dibujarlos,
 * así que el choque y la imagen nunca se desincronizan.
 *
 * Por qué no son dinámicos: una piedra de 2 m que cayera con gravedad
 * acabaría rodando por el mapa y dejando de ser un obstáculo de diseño.
 */
import RAPIER from '@dimforge/rapier3d-compat';
import type { Movimiento, Nivel } from '../mapa/tipos';
import { posicionEn } from '../mapa/trayectorias';

/** Pieza que ya tiene su cuerpo montado en el mundo. */
interface PiezaMovil {
  cuerpo: RAPIER.RigidBody;
  movimiento: Movimiento;
}

/** Lo que necesita el bucle del juego para moverlos. */
export interface ObstaculosFisica {
  /**
   * Coloca todos los cuerpos en la posición del reloj `segundos`.
   * Se llama ANTES de `mundo.avanzar(dt)`, igual que el controlador.
   *
   * @param segundos reloj de la lógica (`tiempoTranscurrido()`)
   */
  sincronizar: (segundos: number) => void;
}

/**
 * Monta un cuerpo por cada obstáculo con `movimiento`.
 *
 * @param fisica mundo de Rapier ya cargado
 * @param nivel datos del nivel (solo se usa `nivel.obstaculos`)
 */
export function crearObstaculos(
  fisica: RAPIER.World,
  nivel: Nivel,
): ObstaculosFisica {
  const piezas: PiezaMovil[] = [];

  for (const caja of nivel.obstaculos) {
    const movimiento = caja.movimiento;
    if (movimiento === undefined) continue;

    const inicio = posicionEn(movimiento, 0);
    const cuerpo = fisica.createRigidBody(
      RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(
        inicio.x,
        inicio.y,
        inicio.z,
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
    piezas.push({ cuerpo, movimiento });
  }

  return {
    sincronizar: (segundos: number): void => {
      for (const { cuerpo, movimiento } of piezas) {
        const posicion = posicionEn(movimiento, segundos);
        // El giro de rodadura es solo visual (lo pinta `cargador.ts`): la
        // colisión es una caja, y para una roca rodando el rozamiento
        // extra no compensa el coste de recalcular las normales.
        cuerpo.setNextKinematicTranslation({
          x: posicion.x,
          y: posicion.y,
          z: posicion.z,
        });
      }
    },
  };
}
