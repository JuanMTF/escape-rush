/**
 * Catálogo de texturas del juego: lógica PURA (sin three, sin DOM), igual
 * que los niveles (AGENTS.md §4). Aquí solo se dice QUÉ texturas hay y
 * cómo se pintan; quién las dibuja es `cargador.ts`.
 *
 * Hay dos familias:
 *
 * - **Patrones** (`metros`): imágenes que se REPITEN según el tamaño de
 *   cada caja, para que las piedras midan lo mismo en un suelo de 34 m
 *   que en uno de 14 m. Las genera `herramientas/texturas.py`.
 * - **Piezas** (`estirada`): la imagen ES la pieza entera —un cartel con
 *   su texto, una puerta con sus paneles— y se estira a la cara de la
 *   caja sin repetirse. Las genera `herramientas/carteles.py`.
 *
 * Para regenerarlas (desde la raíz del proyecto):
 *
 *     blender --background --factory-startup --python herramientas/texturas.py
 *     blender --background --factory-startup --python herramientas/carteles.py
 */
export type Textura =
  | {
      /** Nombre del fichero dentro de `public/texturas/`. */
      archivo: string;
      /**
       * Metros que cubre la imagen repetida. El cargador repite la textura
       * según el tamaño de cada caja, de modo que las piedras miden lo
       * mismo en el suelo de 34 m que en el de 14 m.
       */
      metros: number;
      /** Prohibido en un patrón: una imagen no puede repetirse y estirarse. */
      estirada?: never;
    }
  | {
      /** Nombre del fichero dentro de `public/texturas/`. */
      archivo: string;
      /** La imagen es la pieza entera: se estira a la cara de la caja. */
      estirada: true;
      /** Prohibido en una pieza: no tiene sentido cuántos metros cubre. */
      metros?: never;
    };

const CATALOGO = {
  /** Suelos del circuito: sillares uniformes de caliza (empedrado). */
  empedrado: { archivo: 'empedrado.png', metros: 4 },
  /** Pirámide: bloques rojos mayas con aparejo corrido. */
  'piedra-roja': { archivo: 'piedra-roja.png', metros: 4 },
  /** Muros: grandes sillares claros de caliza. */
  'muro-caliza': { archivo: 'muro-caliza.png', metros: 4 },

  /* ── Fachadas (D023, "calle con tiendas"): la imagen es la pieza ── */
  /** Carteles de tienda con su texto (768×256, proporción 3:1). */
  'cartel-bar': { archivo: 'cartel-bar.png', estirada: true },
  'cartel-farmacia': { archivo: 'cartel-farmacia.png', estirada: true },
  'cartel-panaderia': { archivo: 'cartel-panaderia.png', estirada: true },
  'cartel-jugueteria': { archivo: 'cartel-jugueteria.png', estirada: true },
  'cartel-mercado': { archivo: 'cartel-mercado.png', estirada: true },
  'cartel-cafe': { archivo: 'cartel-cafe.png', estirada: true },
  'cartel-frutas': { archivo: 'cartel-frutas.png', estirada: true },
  'cartel-libreria': { archivo: 'cartel-libreria.png', estirada: true },
  /** Ventana con marco de madera y cristal (280×300). */
  ventana: { archivo: 'ventana.png', estirada: true },
  /** Puerta de madera con paneles y pomo (260×460). */
  puerta: { archivo: 'puerta.png', estirada: true },
  /** Cristalera de tienda con repisa (768×408). */
  escaparate: { archivo: 'escaparate.png', estirada: true },
  /** Rayas de toldo: franjas que bajan de la fachada a la calle. */
  'toldo-rayas': { archivo: 'toldo-rayas.png', estirada: true },
} as const satisfies Record<string, Textura>;

/**
 * El catálogo. Cada entrada cumple el contrato `Textura` (el `satisfies`
 * de arriba lo comprueba al compilar), pero aquí se lee como `Textura`:
 * así `cargador.ts` puede preguntar `estirada` sin que TypeScript se
 * queje de que a unos les sobra y a otros les falta.
 */
export const TEXTURAS: Readonly<Record<keyof typeof CATALOGO, Textura>> =
  CATALOGO;

/** Identificador de textura válido (lo que va en `Caja.textura`). */
export type IdTextura = keyof typeof CATALOGO;
