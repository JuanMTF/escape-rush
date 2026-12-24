/**
 * Entrada del jugador: teclado y ratón → INTENCIÓN (S03).
 *
 * Separar "entrada → intención → movimiento" es lo que permite que la
 * lógica no sepa nada de la cámara ni de los dispositivos: el controlador
 * recibe un número (−1..1), no una tecla (AGENTS.md §3: lógica pura).
 *
 * La parte de mapeo (`intentosDeTeclas`) es pura y se prueba con Vitest;
 * los oyentes DOM se quedan en la capa fina (`crearEntrada`).
 */

/** Lo que el jugador quiere hacer en este instante. Sin teclas ni ratón. */
export interface Entrada {
  /** Adelante (+1) / atrás (−1) con W/S o flechas arriba/abajo. */
  adelante: number;
  /** Derecha (+1) / izquierda (−1) con D/A o flechas derecha/izquierda. */
  lateral: number;
  /** Quiere saltar (Espacio). El controlador decide si puede. */
  saltar: boolean;
  /**
   * Cuánto ha girado el ratón desde la última lectura, en grados
   * (x = derecha, y = abajo). La cámara y el giro del personaje lo
   * consumen; no es intención de movimiento.
   */
  mirada: { x: number; y: number };
  /**
   * Giro de cámara con teclas: +1 con E (derecha), −1 con Q (izquierda),
   * 0 si no se pulsa ninguna. Mismo signo que `mirada.x` para que la
   * cámara solo tenga que sumarlos (S03: no hacerse el ratón).
   */
  girarCamara: number;
}

/** Teclas de movimiento, por su código (no dependen del idioma). */
const TECLAS_MOVIMIENTO = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

/** Todas las teclas que la entrada escucha (para prevenir su uso). */
const TECLAS_ANCESTRO = new Set([
  ...TECLAS_MOVIMIENTO,
  'Space',
  'KeyQ',
  'KeyE',
]);

/**
 * Convierte el conjunto de teclas pulsadas en intención. PURA: misma
 * entrada, misma salida (se prueba sin DOM).
 *
 * W y flecha arriba dan lo mismo; si pulsas opuestas (A+D) se anulan a 0.
 * Q y E giran la cámara y también se anulan si se pulsan juntas.
 *
 * @param teclas códigos de tecla pulsados en este instante
 */
export function intentosDeTeclas(
  teclas: ReadonlySet<string>,
): Pick<Entrada, 'adelante' | 'lateral' | 'saltar' | 'girarCamara'> {
  const eje = (positiva: string, negativa: string): number =>
    (teclas.has(positiva) ? 1 : 0) - (teclas.has(negativa) ? 1 : 0);

  return {
    adelante: eje('KeyW', 'KeyS') || eje('ArrowUp', 'ArrowDown'),
    lateral: eje('KeyD', 'KeyA') || eje('ArrowRight', 'ArrowLeft'),
    saltar: teclas.has('Space'),
    girarCamara: eje('KeyE', 'KeyQ'),
  };
}

/** Devuelve la entrada del momento y reinicia los acumulados (ratón). */
export interface EntradaJugador {
  /** Lee la intención actual. La mirada se reinicia al leerla. */
  leer: () => Entrada;
  /** Quita todos los oyentes (por si se cambia de control). */
  destruir: () => void;
}

/**
 * Monta los oyentes de teclado y ratón sobre el lienzo del juego.
 * Esta es la ÚNICA parte con DOM de la entrada; la lógica no la ve.
 *
 * @param lienzo canvas del renderer (recibe el puntero)
 */
export function crearEntrada(lienzo: HTMLCanvasElement): EntradaJugador {
  const teclas = new Set<string>();
  let miradaX = 0;
  let miradaY = 0;
  let mirando = false;

  const alPulsar = (evento: KeyboardEvent): void => {
    if (!TECLAS_ANCESTRO.has(evento.code)) return;
    // Sin esto, Espacio hace scroll de la página y las flechas navegan.
    evento.preventDefault();
    teclas.add(evento.code);
  };

  const alSoltar = (evento: KeyboardEvent): void => {
    teclas.delete(evento.code);
  };

  // El ratón solo gira mientras se mantiene el botón izquierdo: así el
  // jugador no se vuelve loco al pasar a tocar un menú (y en la captura
  // automática, que no mueve el ratón, la cámara se queda quieta).
  const alBajarRaton = (evento: PointerEvent): void => {
    if (evento.button !== 0) return;
    mirando = true;
    lienzo.setPointerCapture(evento.pointerId);
  };

  const alSubirRaton = (evento: PointerEvent): void => {
    mirando = false;
    if (lienzo.hasPointerCapture(evento.pointerId)) {
      lienzo.releasePointerCapture(evento.pointerId);
    }
  };

  const alMoverRaton = (evento: PointerEvent): void => {
    if (!mirando) return;
    miradaX += evento.movementX;
    miradaY += evento.movementY;
  };

  window.addEventListener('keydown', alPulsar);
  window.addEventListener('keyup', alSoltar);
  lienzo.addEventListener('pointerdown', alBajarRaton);
  lienzo.addEventListener('pointerup', alSubirRaton);
  lienzo.addEventListener('pointercancel', alSubirRaton);
  lienzo.addEventListener('pointermove', alMoverRaton);

  return {
    leer: (): Entrada => {
      const tecla = intentosDeTeclas(teclas);
      const mirada = { x: miradaX, y: miradaY };
      // Se reinician al leer: la mirada es un DESPLAZAMIENTO por fotograma.
      miradaX = 0;
      miradaY = 0;
      return { ...tecla, mirada };
    },

    destruir: (): void => {
      window.removeEventListener('keydown', alPulsar);
      window.removeEventListener('keyup', alSoltar);
      lienzo.removeEventListener('pointerdown', alBajarRaton);
      lienzo.removeEventListener('pointerup', alSubirRaton);
      lienzo.removeEventListener('pointercancel', alSubirRaton);
      lienzo.removeEventListener('pointermove', alMoverRaton);
      teclas.clear();
    },
  };
}
