import * as THREE from 'three';
import type { Marca, TipoMarca } from './tipos';

/**
 * Dibuja los marcadores del suelo: salida, checkpoints, meta, sala y
 * sombras de aviso. Son círculos planos de color, sin lógica: quién decide
 * si has pasado un checkpoint llegará en la S05.
 */

/** Un color distinto por tipo, para reconocerlos de un vistazo. */
const COLORES: Record<TipoMarca, number> = {
  salida: 0xffd700,
  checkpoint: 0x4fa3ff,
  meta: 0xffffff,
  sala: 0xb46ee0,
  aviso: 0x1b1b1b,
};

/** Altura de cada disco. Las sombras de aviso van casi pegadas al suelo. */
const ALTURAS: Record<TipoMarca, number> = {
  salida: 0.12,
  checkpoint: 0.12,
  meta: 0.12,
  sala: 0.12,
  aviso: 0.02,
};

/**
 * Geometría compartida: un cilindro de radio 1 y alto 1 que cada marca
 * escala a su tamaño. Evita crear 12 geometrías casi idénticas.
 */
const geometria = new THREE.CylinderGeometry(1, 1, 1, 48);

/** Un material por color, reutilizado entre marcas. */
const materiales = new Map<number, THREE.MeshBasicMaterial>();

function materialPara(color: number): THREE.MeshBasicMaterial {
  const existente = materiales.get(color);
  if (existente !== undefined) return existente;

  // MeshBasicMaterial: sin luz, siempre se ve del mismo tono aunque pase
  // por debajo una sombra. Los marcadores son "interfaz en el suelo",
  // no objetos del mundo.
  const nuevo = new THREE.MeshBasicMaterial({ color });
  materiales.set(color, nuevo);
  return nuevo;
}

/** Crea la malla de una marca ya colocada en el suelo. */
export function crearMarca(marca: Marca): THREE.Mesh {
  const altura = ALTURAS[marca.tipo];
  const malla = new THREE.Mesh(geometria, materialPara(COLORES[marca.tipo]));
  malla.name = marca.id;
  malla.scale.set(marca.radio, altura, marca.radio);
  // Se medio eleva para que la base no quede encima de la cara del suelo:
  // dos caras en el mismo plano parpadean (z-fighting).
  malla.position.set(
    marca.posicion.x,
    marca.posicion.y + altura / 2,
    marca.posicion.z,
  );
  return malla;
}
