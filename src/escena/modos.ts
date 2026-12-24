/**
 * Modos de vista (S03): personaje ⇄ vista libre de la S02, con la tecla V.
 *
 * Se queda la vista libre porque es la forma de revisar el circuito sin
 * tener que jugarlo (recorrido a mano, comprobar tramos). Mientras se
 * está en libre, el controlador NO recibe intención: el personaje se
 * queda quieto y solo se mueve la cámara.
 *
 * Este módulo es presentación: no toca reglas ni físicas.
 */
import * as THREE from 'three';
import { crearCamaraVuelo, type CamaraVuelo } from './camara-vuelo';

/** Tecla que alterna entre personaje y vista libre. */
const TECLA_VISTA_LIBRE = 'KeyV';

export interface ModosDeVista {
  /** ¿Se está viendo el circuito con la cámara libre? */
  esLibre: () => boolean;
  /** Cambia de modo y devuelve si se ha quedado en libre. */
  alternar: () => boolean;
  /** Mueve la cámara libre (no hace nada si no está activa). */
  actualizarLibre: () => void;
  /** Quita oyentes y destruye la cámara libre si existe. */
  destruir: () => void;
}

export interface OpcionesModos {
  /** Cámara de la escena (la comparten los dos modos). */
  camara: THREE.PerspectiveCamera;
  /** Lienzo, del que cuelgan los oyentes del ratón. */
  lienzo: HTMLCanvasElement;
  /** Rótulo de controles del personaje. */
  ayudaJugador: HTMLElement;
  /** Rótulo de controles de la vista libre. */
  ayudaVuelo: HTMLElement;
}

export function crearModosDeVista(opciones: OpcionesModos): ModosDeVista {
  const { camara, lienzo, ayudaJugador, ayudaVuelo } = opciones;
  let vuelo: CamaraVuelo | null = null;
  let libre = false;

  // Se arranca mostrando los controles del personaje (modo por defecto).
  ayudaVuelo.hidden = true;

  function alternar(): boolean {
    libre = !libre;
    if (libre) {
      // Al entrar en libre se arranca donde está la cámara del jugador:
      // no hay salto de encuadre.
      vuelo = crearCamaraVuelo(camara, lienzo);
    } else {
      vuelo?.destruir();
      vuelo = null;
    }
    ayudaJugador.hidden = libre;
    ayudaVuelo.hidden = !libre;
    return libre;
  }

  const alPulsar = (evento: KeyboardEvent): void => {
    if (evento.code !== TECLA_VISTA_LIBRE) return;
    alternar();
  };
  window.addEventListener('keydown', alPulsar);

  return {
    esLibre: (): boolean => libre,
    alternar,
    actualizarLibre: (): void => {
      vuelo?.actualizar();
    },
    destruir: (): void => {
      window.removeEventListener('keydown', alPulsar);
      vuelo?.destruir();
      vuelo = null;
    },
  };
}
