/**
 * Rótulo con los controles de la cámara de vuelo (S02).
 *
 * Es interfaz que solo informa: no decide nada de la carrera, así que
 * encaja con la regla de AGENTS.md §4 ("la interfaz no decide").
 * Cuando lleguen los menús reales en la S08, esto se sustituye.
 */
export function mostrarAyudaVuelo(contenedor: HTMLElement): void {
  const rótulo = document.createElement('div');
  rótulo.className = 'ayuda-vuelo';
  rótulo.textContent =
    'Vista libre · arrastra el ratón para mirar · WASD para moverte · ' +
    'Espacio sube, C baja · Mayús acelera';
  contenedor.appendChild(rótulo);
}
