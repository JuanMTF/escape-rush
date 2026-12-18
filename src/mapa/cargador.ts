import * as THREE from 'three';
import { crearMarca } from './marcadores';
import { posicionEn } from './trayectorias';
import type { Caja, Movimiento, Nivel } from './tipos';

/**
 * El cargador: la ÚNICA función que convierte datos en mallas.
 *
 * Recibe un `Nivel` (números) y devuelve un grupo de three.js listo para
 * añadir a la escena. Así el motor no sabe nada del templo: el nivel 2
 * será otro fichero de datos y este fichero no se toca (AGENTS.md §4).
 */
export interface NivelDibujado {
  /** Grupo con todo el nivel dentro, listo para `escena.add(...)`. */
  grupo: THREE.Group;
  /**
   * Coloca los obstáculos en su sitio a los `segundos` indicados.
   * Se llama una vez por fotograma con el reloj de la lógica.
   */
  animar: (segundos: number) => void;
}

/**
 * Caja de 1×1×1 que se escala a cada medida. Compartir la geometría
 * entre todos los bloques ahorra memoria y hace más rápido el dibujado
 * (presupuesto de llamadas en AGENTS.md §6).
 */
const geometriaCaja = new THREE.BoxGeometry(1, 1, 1);

/** Un material por color: 65 cajas con 5 colores son 5 materiales. */
const materiales = new Map<number, THREE.MeshStandardMaterial>();

function materialPara(color: number): THREE.MeshStandardMaterial {
  const existente = materiales.get(color);
  if (existente !== undefined) return existente;

  const nuevo = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.9,
    metalness: 0,
  });
  materiales.set(color, nuevo);
  return nuevo;
}

/** Convierte una caja de datos en una malla colocada y con sombras. */
function crearMalla(datos: Caja): THREE.Mesh {
  const malla = new THREE.Mesh(geometriaCaja, materialPara(datos.color));
  malla.name = datos.id;
  malla.position.set(datos.posicion.x, datos.posicion.y, datos.posicion.z);
  malla.scale.set(datos.tamaño.x, datos.tamaño.y, datos.tamaño.z);
  malla.castShadow = true;
  malla.receiveShadow = true;
  return malla;
}

export function construirNivel(nivel: Nivel): NivelDibujado {
  const grupo = new THREE.Group();
  grupo.name = nivel.id;

  // Solo los obstáculos que se mueven: la lista se guarda ya preparada
  // para no comprobarlo en cada fotograma.
  const animados: { malla: THREE.Mesh; movimiento: Movimiento }[] = [];

  const añadir = (cajas: Caja[]): void => {
    for (const datos of cajas) {
      const malla = crearMalla(datos);
      grupo.add(malla);
      if (datos.movimiento !== undefined) {
        animados.push({ malla, movimiento: datos.movimiento });
      }
    }
  };

  añadir(nivel.suelos);
  añadir(nivel.estructura);
  añadir(nivel.obstaculos);

  for (const marca of nivel.marcas) {
    grupo.add(crearMarca(marca));
  }

  return {
    grupo,
    animar: (segundos: number): void => {
      for (const { malla, movimiento } of animados) {
        const posicion = posicionEn(movimiento, segundos);
        malla.position.set(posicion.x, posicion.y, posicion.z);
      }
    },
  };
}
