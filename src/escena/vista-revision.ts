/**
 * Vista de revisión (S03): posición fija de la cámara libre que se pide
 * por la URL, así: `?camara=0,3,-27&giro=90&inclinacion=0`.
 *
 * Existe solo para que `herramientas/captura.mjs` pueda fotografiar un
 * sitio concreto del mapa (una tienda, un tramo) sin maniobrar con
 * teclas: antes la cámara se movía a pulsos y, como la velocidad de
 * vuelo depende de los fotogramas (con SwiftShader van a ~10/s y el
 * bucle limita el salto a 0,1 s), la foto salía distinta cada vez.
 *
 * Es lectura de números: no dibuja ni decide nada (AGENTS.md §4).
 */
import { gradosARadianes, normalizarAngulo } from '../angulos';
import type { Punto3 } from '../mapa/tipos';

/** Dónde y hacia dónde mira la cámara de revisión. */
export interface VistaRevision {
  /** Posición de la cámara en el mundo. */
  posicion: Punto3;
  /** Giro en grados, con la convención del juego: 0 = +Z, 90 = +X. */
  giro: number;
  /** Inclinación en grados: positivo mira hacia arriba. */
  inclinacion: number;
}

/**
 * Lee la vista de revisión de la URL. Sin `camara=` devuelve `null` (que
 * es lo normal: en la partida no se pasa nada).
 *
 * @param busqueda `location.search`, con interrogante o sin él
 * @returns la vista pedida, o `null` si no hay o está mal escrita
 */
export function leerVistaDeRevision(busqueda: string): VistaRevision | null {
  const limpio = busqueda.startsWith('?') ? busqueda.slice(1) : busqueda;
  const parametros = new URLSearchParams(limpio);
  const camara = parametros.get('camara');
  if (camara === null) return null;

  const partes = camara.split(',').map(Number);
  if (partes.length !== 3) return null;
  const [x, y, z] = partes;
  if (x === undefined || y === undefined || z === undefined) return null;
  if (![x, y, z].every((valor) => Number.isFinite(valor))) return null;

  const giro = Number(parametros.get('giro') ?? 0);
  const inclinacion = Number(parametros.get('inclinacion') ?? 0);
  if (!Number.isFinite(giro) || !Number.isFinite(inclinacion)) return null;

  return {
    posicion: { x, y, z },
    giro,
    inclinacion,
  };
}

/**
 * Giro del juego (0 = +Z) a `yaw` de three (cuyo adelante es −Z).
 *
 * @param giro grados del juego
 */
export function giroAJaw(giro: number): number {
  return normalizarAngulo(gradosARadianes(giro) + Math.PI);
}
