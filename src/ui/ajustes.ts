/**
 * Ajustes mínimos del jugador (S03 / D003): cámara tercera/primera y
 * seguimiento al personaje.
 *
 * Es interfaz que solo avisa y cambia una presentación: no decide nada
 * de la carrera (AGENTS.md §4). El menú completo de ajustes llegará en
 * la S08 y sustituirá estos botones.
 */
import type { ModoCamara } from '../escena/camara-jugador';

/** Lo que el resto necesita para manejar los botones. */
export interface AjustesCamara {
  /** Pone el texto de los dos botones según el estado actual. */
  actualizar: (modo: ModoCamara, sigue: boolean) => void;
  /** Quita los botones de la pantalla. */
  destruir: () => void;
}

/** Texto del botón de modo de cámara. */
function textoModo(modo: ModoCamara): string {
  return modo === 'tercera' ? 'Cámara: tercera' : 'Cámara: primera';
}

/** Texto del botón de seguimiento. */
function textoSeguimiento(sigue: boolean): string {
  return sigue ? 'Seguir: sí' : 'Seguir: no';
}

/**
 * @param contenedor dónde se pegan los botones
 * @param alAlternar cambia la cámara y devuelve el modo nuevo
 * @param alAlternarSeguimiento cambia el seguimiento y devuelve el nuevo
 */
export function mostrarAjustesCamara(
  contenedor: HTMLElement,
  alAlternar: () => ModoCamara,
  alAlternarSeguimiento: () => boolean,
): AjustesCamara {
  // Caja común: sin ella, los dos botones fijos caerían uno encima del
  // otro en la misma esquina.
  const caja = document.createElement('div');
  caja.className = 'ajustes';

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'ajuste-camara';
  // Atributo para que `herramientas/captura.mjs` pueda pulsarlo y así
  // fotografiar los dos modos sin tener que mover el ratón.
  boton.dataset.ajuste = 'camara';

  const botonSeguir = document.createElement('button');
  botonSeguir.type = 'button';
  botonSeguir.className = 'ajuste-camara';
  botonSeguir.dataset.ajuste = 'seguir';

  function ponerModo(modo: ModoCamara): void {
    boton.textContent = textoModo(modo);
  }

  function ponerSeguimiento(sigue: boolean): void {
    botonSeguir.textContent = textoSeguimiento(sigue);
  }

  boton.addEventListener('click', () => ponerModo(alAlternar()));
  botonSeguir.addEventListener('click', () =>
    ponerSeguimiento(alAlternarSeguimiento()),
  );

  caja.append(boton, botonSeguir);
  contenedor.appendChild(caja);

  return {
    actualizar: (modo: ModoCamara, sigue: boolean): void => {
      ponerModo(modo);
      ponerSeguimiento(sigue);
    },
    destruir: (): void => {
      caja.remove();
    },
  };
}
