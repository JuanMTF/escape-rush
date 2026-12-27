/**
 * Marcador de vidas y avisos de carrera (S04).
 *
 * Como el resto de `ui/`, solo pinta lo que le dicen: no decide nada
 * (AGENTS.md §4). Quien cambia las vidas es `main.ts` aplicando la
 * lógica pura de `partida/estado.ts`.
 */
import { CONFIG } from '../config';

/** Lo que el resto del juego necesita para enseñar el estado. */
export interface Hud {
  /**
   * Pinta las vidas que quedan.
   *
   * @param vidas vidas restantes
   */
  actualizar: (vidas: number) => void;
  /**
   * Muestra un aviso temporal (checkpoint, caída, muerte).
   *
   * @param texto una frase corta
   */
  aviso: (texto: string) => void;
}

/**
 * Crea el marcador dentro del contenedor del juego.
 *
 * @param contenedor dónde se pegan los rótulos
 */
export function mostrarHud(contenedor: HTMLElement): Hud {
  const marcador = document.createElement('div');
  marcador.className = 'hud';
  contenedor.appendChild(marcador);

  const cartel = document.createElement('div');
  cartel.className = 'hud-aviso';
  cartel.hidden = true;
  contenedor.appendChild(cartel);

  let temporizador: number | undefined;

  return {
    actualizar: (vidas: number): void => {
      marcador.textContent = `Vidas: ${vidas}`;
    },
    aviso: (texto: string): void => {
      cartel.textContent = texto;
      cartel.hidden = false;
      if (temporizador !== undefined) window.clearTimeout(temporizador);
      temporizador = window.setTimeout(() => {
        cartel.hidden = true;
      }, CONFIG.duracionAviso * 1000);
    },
  };
}
