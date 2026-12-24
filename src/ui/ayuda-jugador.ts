/**
 * Rótulo con los controles del personaje (S03).
 *
 * Como `ayuda-vuelo`, solo informa: no decide nada (AGENTS.md §4). Se
 * oculta cuando se entra en la vista libre, y viceversa.
 */
export function mostrarAyudaJugador(contenedor: HTMLElement): HTMLElement {
  const rótulo = document.createElement('div');
  rótulo.className = 'ayuda-vuelo';
  rótulo.textContent =
    'WASD o flechas: moverte · Espacio: saltar · Q/E o botón izquierdo ' +
    'para girar la cámara · V: vista libre';
  contenedor.appendChild(rótulo);
  return rótulo;
}
