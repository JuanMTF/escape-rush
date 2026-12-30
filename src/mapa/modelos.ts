/**
 * Catálogo de modelos 3D del juego: lógica PURA (sin three, sin DOM), igual
 * que los niveles y las texturas (AGENTS.md §4). Aquí solo se dice QUÉ
 * modelos hay y cómo se llama el fichero; quién los dibuja es `cargador.ts`.
 *
 * Los GLB se generan con `herramientas/modelos.py` (Blender) y viven en
 * `public/modelos/`. Si se añade uno, hay que regenerarlos con:
 *
 *     blender --background --factory-startup --python herramientas/modelos.py
 *
 * Convenio de medida: el cargador escala el modelo por su ALTURA hasta
 * igualar `Caja.tamaño.y`; el ancho y el fondo los fija la propia malla
 * (una roca es ancha y un tronco estrecho, sin que el nivel tenga que
 * repetirlo).
 */
export interface Modelo {
  /** Nombre del fichero dentro de `public/modelos/`. */
  archivo: string;
}

export const MODELOS = {
  /** Roca mediana de la calle (≈1,4 m de alto en el GLB). */
  roca: { archivo: 'roca.glb' },
  /** Roca grande: las piedras que caen del cielo y los macizos. */
  'roca-grande': { archivo: 'roca-grande.glb' },
  /** Árbol de copa redonda (≈4 m). */
  arbol: { archivo: 'arbol.glb' },
  /** Árbol alto y estrecho (≈5,5 m), para esquinas. */
  'arbol-alto': { archivo: 'arbol-alto.glb' },
  /** Arbusto bajito (≈1,2 m) para junto a los muros. */
  arbusto: { archivo: 'arbusto.glb' },
  /** Barril de madera con aros (≈0,9 m): atrezzo del mercado. */
  barril: { archivo: 'barril.glb' },
  /** Jabalí que cruza el corredor (≈1 m): el único animal del nivel. */
  animal: { archivo: 'animal.glb' },
  /**
   * Fuente maya (P2, reparto D034): escalonada con tazón de agua
   * turquesa (≈3,8 m de alto). Ojo: este GLB NO sale de `modelos.py`
   * sino de `herramientas/fuente-maya.py` (se creó sola, 2026-12-27).
   */
  fuente: { archivo: 'fuente.glb' },
  /**
   * Puesto del mercado con toldo rayado (P1, reparto D034, modelado en
   * casa): mostrador, respaldo, tablón, frutas y toldo en una sola pieza
   * de 2,275 × 2,275 × 1,15 m. Tampoco sale de `modelos.py`.
   */
  puesto: { archivo: 'puestos.glb' },
  /** NPCs de relleno del mercado (P4): figuras de 1,70 m, solo dibujo. */
  'npc-1': { archivo: 'npc-1.glb' },
  'npc-2': { archivo: 'npc-2.glb' },
  'npc-3': { archivo: 'npc-3.glb' },
  'npc-4': { archivo: 'npc-4.glb' },
} as const;

/** Identificador de modelo válido (lo que va en `Caja.modelo`). */
export type IdModelo = keyof typeof MODELOS;
