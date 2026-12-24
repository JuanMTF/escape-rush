/**
 * Vista del personaje provisional (S03): una cápsula con franja de color
 * y una "nariz" que marca hacia dónde mira.
 *
 * Es PRESENTACIÓN pura: no decide nada, solo copia el estado que le da el
 * controlador. Cuando entre el modelo GLB (sección 9 de AGENTS.md) solo
 * se sustituye este módulo; el controlador no se entera.
 */
import * as THREE from 'three';
import { CONFIG } from '../config';
import type { EstadoJugador } from './controlador';

/** Lo que necesita el bucle para dibujar al personaje. */
export interface VistaJugador {
  /** Grupo que se añade a la escena. */
  grupo: THREE.Group;
  /** Coloca el grupo donde está el cuerpo (posición y giro). */
  sincronizar: (estado: EstadoJugador) => void;
}

/** Color de acento: destaca sobre la piedra clara del templo (D016). */
const COLOR_ACENTO = 0xff4d6d;
/** Color base de la cápsula: crema, como la caliza del escenario. */
const COLOR_CUERPO = 0xf5e7c8;

export function crearVistaJugador(): VistaJugador {
  const grupo = new THREE.Group();
  const radio = CONFIG.radioJugador;

  const materialCuerpo = new THREE.MeshStandardMaterial({
    color: COLOR_CUERPO,
    roughness: 0.9,
  });
  const materialAcento = new THREE.MeshStandardMaterial({
    color: COLOR_ACENTO,
    roughness: 0.6,
  });

  // Cápsula: total = alturaJugador (cilindro + las dos tapas esféricas).
  const cuerpo = new THREE.Mesh(
    new THREE.CapsuleGeometry(radio, CONFIG.alturaJugador - 2 * radio, 6, 16),
    materialCuerpo,
  );
  // La geometría nace centrada en el origen y el grupo se pone en los
  // PIES: así `sincronizar` solo copia la posición del cuerpo.
  cuerpo.position.y = CONFIG.alturaJugador / 2;
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  grupo.add(cuerpo);

  // Franja horizontal: se ve de lejos y al girar se entiende el giro.
  const franja = new THREE.Mesh(
    new THREE.TorusGeometry(radio * 1.04, 0.05, 8, 24),
    materialAcento,
  );
  franja.rotation.x = Math.PI / 2;
  franja.position.y = CONFIG.alturaJugador * 0.62;
  grupo.add(franja);

  // Nariz: un bulto en la cara delantera (+Z local) para saber hacia
  // dónde mira el cuerpo cuando está quieto.
  const nariz = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.12, 0.12),
    materialAcento,
  );
  nariz.position.set(0, CONFIG.alturaJugador * 0.76, radio * 0.92);
  grupo.add(nariz);

  return {
    grupo,
    sincronizar: (estado: EstadoJugador): void => {
      grupo.position.set(
        estado.posicion.x,
        estado.posicion.y,
        estado.posicion.z,
      );
      // Con rotation.y = giro, el +Z local apunta a (sin giro, 0, cos giro),
      // que es exactamente el "adelante" que usa el controlador.
      grupo.rotation.y = estado.giro;
    },
  };
}
