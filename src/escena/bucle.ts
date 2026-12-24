import { CONFIG } from '../config';

/**
 * Bucle principal a PASO FIJO de 1/60 s.
 *
 * Por qué no multiplicar por el `dt` del fotograma: los navegadores entregan
 * fotogramas irregulares (30, 60, 144 fps...). Si la lógica dependiera de ese
 * dt, un mismo salto duraría distinto en cada PC. Aquí la lógica avanza siempre
 * trozos de 1/60 s y el dibujo se hace con lo que haya (AGENTS.md §3).
 *
 * Hay DOS callbacks aparte de dibujar, a propósito:
 * - `pasoFijo`: se llama 0 o más veces por fotograma, SIEMPRE con 1/60.
 *   Ahí va todo lo que es regla (reloj, físicas, movimiento).
 * - `actualizarVista`: una vez por fotograma, con el tiempo REAL de ese
 *   fotograma. Ahí va todo lo que es presentación (cámara, parpadeos),
 *   que sí puede ir a la velocidad que dé el navegador.
 *
 * @param dibujar llamada para pintar un fotograma (normalmente renderer.render)
 * @param pasoFijo llamada en cada paso de lógica, con dt = 1/60
 * @param actualizarVista llamada tras la lógica, con el dt del fotograma
 */
export function arrancarBucle(
  dibujar: () => void,
  pasoFijo: (dt: number) => void,
  actualizarVista: (dtFotograma: number) => void,
): void {
  let acumulado = 0;
  let instanteAnterior: number | null = null;
  // Tiempo real de ESTE fotograma (0 en el primero, que solo fija el
  // reloj): es el que recibe la presentación para suavizar la cámara.
  let dtFotograma = 0;

  const fotograma = (instanteAhora: number): void => {
    // Se pide el siguiente fotograma PRIMERO (recomendación de MDN): así
    // sigue habiendo agenda aunque este fotograma se pase de tiempo.
    requestAnimationFrame(fotograma);

    // El primer fotograma solo fija el reloj: los navegadores esperan
    // varios frames antes de arrancar y ese tiempo no es tiempo de juego.
    if (instanteAnterior === null) {
      instanteAnterior = instanteAhora;
      dtFotograma = 0;
    } else {
      const transcurrido = Math.min(
        (instanteAhora - instanteAnterior) / 1000,
        CONFIG.tiempoMaximoPorFotograma,
      );
      instanteAnterior = instanteAhora;
      acumulado += transcurrido;
      dtFotograma = transcurrido;

      let pasos = 0;
      while (
        acumulado >= CONFIG.pasoFijo &&
        pasos < CONFIG.maxPasosPorFotograma
      ) {
        pasoFijo(CONFIG.pasoFijo);
        acumulado -= CONFIG.pasoFijo;
        pasos += 1;
      }
      // Si el navegador se frena mucho, el tiempo sobrante se descarta:
      // mejor ir un poco lento que acumular retraso sin fin (espiral de
      // la muerte).
      if (pasos === CONFIG.maxPasosPorFotograma) {
        acumulado = 0;
      }
    }

    actualizarVista(dtFotograma);
    dibujar();
  };

  requestAnimationFrame(fotograma);
}
