/**
 * Conversión de grados a radianes, compartida por la cámara, el
 * controlador y cualquier ajuste (D014: el código repetido más de dos
 * veces va a un módulo propio).
 */

/** Grados → radianes (three y Rapier trabajan en radianes). */
export function gradosARadianes(grados: number): number {
  return (grados * Math.PI) / 180;
}

/**
 * Pone un ángulo en la ventana [−π, π] para poder restarlos.
 *
 * Hace falta siempre que se compara un giro acumulado (que no deja de
 * crecer) con uno de destino: sin esto, la cámara daría la vuelta larga
 * al volver a seguir al personaje.
 *
 * @param angulo radianes
 */
export function normalizarAngulo(angulo: number): number {
  let valor = angulo;
  while (valor > Math.PI) valor -= 2 * Math.PI;
  while (valor < -Math.PI) valor += 2 * Math.PI;
  return valor;
}
