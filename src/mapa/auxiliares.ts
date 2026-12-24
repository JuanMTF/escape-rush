/**
 * Librería de funciones para escribir niveles a mano (AGENTS.md §4 y D014:
 * el código repetido más de 2 veces va a una librería propia).
 *
 * Son ayudantes puras: devuelven datos (`Caja`, `Marca`) y no saben qué es
 * un THREE.Mesh. Así los niveles se leen como un plano, no como un montón
 * de números sueltos.
 */
import type { Caja, Marca, Movimiento, Punto3, TipoMarca } from './tipos';
import type { IdModelo } from './modelos';
import type { IdTextura } from './texturas';

/**
 * Caja colocada por su CENTRO.
 *
 * `alto` es la altura total, y `y` la altura del centro: para apoyar algo
 * en el suelo, `y = alto / 2`.
 */
export function caja(
  id: string,
  ancho: number,
  alto: number,
  fondo: number,
  x: number,
  y: number,
  z: number,
  color: number,
  descripcion?: string,
): Caja {
  return {
    id,
    posicion: { x, y, z },
    tamaño: { x: ancho, y: alto, z: fondo },
    color,
    descripcion,
  };
}

/**
 * Superficie pisable cuya cara superior queda EXACTAMENTE en y = 0.
 *
 * Todas las alturas del juego se miden desde ahí: el jugador mide 1,7 m
 * sobre y = 0, no sobre el centro de una caja. Evita el error clásico de
 * tener que adivinar medio metro cada vez.
 */
export function suelo(
  id: string,
  ancho: number,
  fondo: number,
  x: number,
  z: number,
  color: number,
  descripcion?: string,
): Caja {
  const grosor = 1;
  return caja(id, ancho, grosor, fondo, x, -grosor / 2, z, color, descripcion);
}

/**
 * Muro de un tramo recto entre dos puntos del plano (x1,z1) → (x2,z2),
 * con la base en `baseY`. Solo admite tramos horizontales o verticales:
 * el blockout no necesita diagonales y así no hay que calcular ángulos.
 */
export function paredLineal(
  id: string,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  alto: number,
  grosor: number,
  color: number,
  descripcion?: string,
  baseY = 0,
): Caja {
  const horizontal = Math.abs(x2 - x1) >= Math.abs(z2 - z1);
  if (horizontal && Math.abs(z2 - z1) > 0.001) {
    throw new Error(
      `El muro "${id}" no es horizontal ni vertical: (${x1},${z1}) → (${x2},${z2})`,
    );
  }
  if (!horizontal && Math.abs(x2 - x1) > 0.001) {
    throw new Error(
      `El muro "${id}" no es horizontal ni vertical: (${x1},${z1}) → (${x2},${z2})`,
    );
  }

  const largo = horizontal ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
  const ancho = horizontal ? largo : grosor;
  const fondo = horizontal ? grosor : largo;
  const centro: Punto3 = {
    x: (x1 + x2) / 2,
    y: baseY + alto / 2,
    z: (z1 + z2) / 2,
  };

  return caja(
    id,
    ancho,
    alto,
    fondo,
    centro.x,
    centro.y,
    centro.z,
    color,
    descripcion,
  );
}

/** Obstáculo que se mueve solo: caja con `movimiento` dentro. */
export function obstaculo(
  id: string,
  movimiento: Movimiento,
  ancho: number,
  alto: number,
  fondo: number,
  color: number,
  descripcion?: string,
): Caja {
  return {
    id,
    posicion: posicionInicial(movimiento),
    tamaño: { x: ancho, y: alto, z: fondo },
    color,
    movimiento,
    descripcion,
  };
}

/**
 * Posición inicial de un obstáculo: donde está a los 0 segundos.
 * Se calcula aquí para que el dato ya salga colocado aunque nadie lo anime.
 */
function posicionInicial(movimiento: Movimiento): Punto3 {
  return movimiento.tipo === 'recorrido'
    ? { ...movimiento.inicio }
    : { ...movimiento.base };
}

/** Marcador circular en el suelo (salida, checkpoint, meta, sala, aviso). */
export function marca(
  id: string,
  tipo: TipoMarca,
  x: number,
  z: number,
  radio: number,
  y = 0.06,
  descripcion?: string,
): Marca {
  return {
    id,
    tipo,
    posicion: { x, y, z },
    radio,
    descripcion,
  };
}

/**
 * Construye una fila de cajas igualadas (puestos del mercado, huecos de
 * una pared...) sin repetir el mismo objeto 6 veces a mano.
 *
 * @param cantidad cuántas
 * @param funcion devuelve la caja i-ésima
 */
export function fila(
  cantidad: number,
  funcion: (indice: number) => Caja,
): Caja[] {
  return Array.from({ length: cantidad }, (_vacio, indice) => funcion(indice));
}

/**
 * Las mismas cajas con una textura del catálogo. Sirve para texturizar un
 * bloque entero (los suelos, los muros) de una sola vez, sin repetir el
 * campo `textura` en cada línea (D014: código repetido, a una función).
 */
export function texturar(cajas: Caja[], textura: IdTextura): Caja[] {
  return cajas.map((caja) => ({ ...caja, textura }));
}

/**
 * La misma pieza dibujada con un modelo GLB del catálogo (`modelos.ts`:
 * roca, árbol, barril...) en vez de con una caja. Es el equivalente a
 * `texturar` para no repetir el campo en cada línea (D014).
 *
 * @param rotacionY giro en radianes; sirve para que diez piezas iguales no
 *   queden todas igual orientadas
 */
export function modelar(
  pieza: Caja,
  modelo: IdModelo,
  rotacionY?: number,
): Caja {
  return { ...pieza, modelo, rotacionY };
}
