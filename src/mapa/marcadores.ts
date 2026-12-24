import * as THREE from 'three';
import type { Marca, TipoMarca } from './tipos';

/**
 * Dibuja los marcadores del suelo: salida, checkpoints, sala, flecha de
 * dirección y sombras de aviso. Los de suelo son círculos planos de
 * color, sin lógica; los checkpoints son además cilindros de niebla que
 * se cruzan y la flecha es una forma plana que parpadea apuntando por
 * dónde correr (peticiones del usuario 2026-12-21). Quién decide si has
 * pasado un checkpoint llegará en la S05.
 */

/** Un color distinto por tipo, para reconocerlos de un vistazo. */
const COLORES: Record<TipoMarca, number> = {
  salida: 0xffd700,
  checkpoint: 0x4fa3ff,
  sala: 0xb46ee0,
  aviso: 0x1b1b1b,
  flecha: 0x33dd66,
};

/**
 * Altura de cada marca. Las sombras de aviso van casi pegadas al suelo;
 * el checkpoint mide 4 m porque es un cilindro de niebla de suelo a techo
 * que el jugador cruza (los demás siguen siendo discos de 12 cm; la
 * flecha es una forma plana, su altura solo la separa del suelo).
 */
const ALTURAS: Record<TipoMarca, number> = {
  salida: 0.12,
  checkpoint: 4,
  sala: 0.12,
  aviso: 0.02,
  flecha: 0.12,
};

/**
 * Opacidad máxima de la sombra de aviso: a1,0 sale un agujero negro que
 * parece que no se pueda pisar (queja del usuario, 2026-12-20). A 0,55
 * se lee como sombra sobre el empedrado.
 */
export const OPACIDAD_AVISO = 0.55;

/**
 * Geometría compartida: un cilindro de radio 1 y alto 1 que cada marca
 * escala a su tamaño. Evita crear 12 geometrías casi idénticas.
 */
const geometria = new THREE.CylinderGeometry(1, 1, 1, 48);

/** Un material por color, reutilizado entre marcas. */
const materiales = new Map<number, THREE.MeshBasicMaterial>();

/**
 * Niebla de los checkpoints: cilindro transparente de 4 m que se cruza
 * (petición del usuario 2026-12-21: "los checkpoint suelen ser como
 * niebla de colores de arriba a bajo, un cilindro transparente que lo
 * cruzas"). Un material compartido (todos iguales): `depthWrite: false`
 * para no tapar lo que hay detrás y `DoubleSide` para que se vea por
 * dentro al atravesarlo.
 */
const materialNiebla = new THREE.MeshBasicMaterial({
  color: COLORES.checkpoint,
  transparent: true,
  opacity: 0.3,
  depthWrite: false,
  side: THREE.DoubleSide,
});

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

/**
 * Geometría compartida de la flecha de dirección: una forma plana en el
 * suelo que apunta a +Z (por dónde hay que correr). Se dibuja en XY
 * (adelante = +y) y se gira un cuarto de vuelta sobre X para que quede
 * acostada apuntando a +z.
 */
function crearGeometriaFlecha(): THREE.ShapeGeometry {
  const forma = new THREE.Shape();
  forma.moveTo(-0.25, -1);
  forma.lineTo(0.25, -1);
  forma.lineTo(0.25, 0.1);
  forma.lineTo(0.7, 0.1);
  forma.lineTo(0, 1);
  forma.lineTo(-0.7, 0.1);
  forma.lineTo(-0.25, 0.1);
  forma.closePath();
  const geometria = new THREE.ShapeGeometry(forma);
  geometria.rotateX(Math.PI / 2);
  return geometria;
}

const geometriaFlecha = crearGeometriaFlecha();

/**
 * Material de cada marca. La sombra de aviso y la flecha tienen su PROPIO
 * material: se repintan por fotograma (la sombra al ritmo de su piedra,
 * la flecha parpadeando) y no pueden compartir opacidad con nadie. El
 * resto comparten material (son estáticas y del mismo color).
 */
function materialDeMarca(marca: Marca): THREE.MeshBasicMaterial {
  if (marca.tipo === 'aviso') {
    return new THREE.MeshBasicMaterial({
      color: COLORES.aviso,
      transparent: true,
      opacity: OPACIDAD_AVISO,
    });
  }
  if (marca.tipo === 'flecha') {
    // Doble cara: al estar acostada en el suelo se ve igual desde
    // cualquier ángulo (su normal apunta hacia abajo).
    return new THREE.MeshBasicMaterial({
      color: COLORES.flecha,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    });
  }
  if (marca.tipo === 'checkpoint') return materialNiebla;
  return materialPara(COLORES[marca.tipo]);
}

/** Crea la malla de una marca ya colocada en el suelo. */
export function crearMarca(marca: Marca): THREE.Mesh {
  const altura = ALTURAS[marca.tipo];
  const material = materialDeMarca(marca);
  // La flecha no es un disco: lleva su propia forma plana apuntando a +Z.
  const malla = new THREE.Mesh(
    marca.tipo === 'flecha' ? geometriaFlecha : geometria,
    material,
  );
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
