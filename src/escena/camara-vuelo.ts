import * as THREE from 'three';
import { gradosARadianes } from '../angulos';
import { CONFIG } from '../config';
import { giroAJaw, leerVistaDeRevision } from './vista-revision';

/**
 * Cámara de vuelo libre para revisar el blockout (S02).
 *
 * No es la cámara del juego: eso llega en la S03 con el personaje y la
 * tercera persona (D003). Aquí solo hace falta poder mirar el circuito
 * desde cualquier sitio sin tener que esperar a un modelo.
 *
 * Controles:
 * - Arrastrar con el ratón → mirar alrededor.
 * - W / A / S / D → adelante, izquierda, atrás, derecha.
 * - Espacio → subir · C → bajar.
 * - Mayús → cuatro veces más rápido.
 *
 * Si la URL trae `?camara=x,y,z&giro=…`, la cámara arranca en ese sitio
 * en vez de heredar la del personaje (vista de revisión, S03).
 */
export interface CamaraVuelo {
  /** Llamar una vez por fotograma, antes de pintar. */
  actualizar: () => void;
  /** Quita los oyentes de teclado y ratón. */
  destruir: () => void;
}

/** Teclas que mueven la cámara, por su código (no dependen del idioma). */
const TECLAS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'Space',
  'KeyC',
  'ShiftLeft',
  'ShiftRight',
]);

export function crearCamaraVuelo(
  camara: THREE.PerspectiveCamera,
  lienzo: HTMLCanvasElement,
): CamaraVuelo {
  // Se parte de la orientación actual para no saltar al crearla.
  const direccion = new THREE.Vector3();
  camara.getWorldDirection(direccion);
  let yaw = Math.atan2(-direccion.x, -direccion.z);
  let pitch = Math.asin(THREE.MathUtils.clamp(direccion.y, -1, 1));
  // Vista de revisión por URL (`?camara=x,y,z&giro=…`): solo la pide
  // `herramientas/captura.mjs`, para fotografiar el mismo sitio siempre.
  const revision = leerVistaDeRevision(location.search);
  if (revision !== null) {
    camara.position.set(
      revision.posicion.x,
      revision.posicion.y,
      revision.posicion.z,
    );
    yaw = giroAJaw(revision.giro);
    pitch = gradosARadianes(revision.inclinacion);
  }
  camara.rotation.order = 'YXZ';

  const teclas = new Set<string>();
  let arrastrando = false;
  let instanteAnterior: number | null = null;

  const alPulsar = (evento: KeyboardEvent): void => {
    if (!TECLAS.has(evento.code)) return;
    // Sin esto, Espacio mueve la página hacia abajo y Mayús puede
    // disparar atajos del navegador.
    evento.preventDefault();
    teclas.add(evento.code);
  };

  const alSoltar = (evento: KeyboardEvent): void => {
    teclas.delete(evento.code);
  };

  const alBajarRaton = (evento: PointerEvent): void => {
    if (evento.button !== 0) return;
    arrastrando = true;
    lienzo.setPointerCapture(evento.pointerId);
  };

  const alSubirRaton = (evento: PointerEvent): void => {
    arrastrando = false;
    if (lienzo.hasPointerCapture(evento.pointerId)) {
      lienzo.releasePointerCapture(evento.pointerId);
    }
  };

  const alMoverRaton = (evento: PointerEvent): void => {
    if (!arrastrando) return;
    yaw -= gradosARadianes(evento.movementX * CONFIG.sensibilidadRaton);
    pitch -= gradosARadianes(evento.movementY * CONFIG.sensibilidadRaton);
    // Si no se limita la inclinación, al mirar hacia arriba la cámara
    // se da la vuelta y los controles quedan invertidos.
    const limite = gradosARadianes(CONFIG.inclinacionMaximaVuelo);
    pitch = THREE.MathUtils.clamp(pitch, -limite, limite);
  };

  window.addEventListener('keydown', alPulsar);
  window.addEventListener('keyup', alSoltar);
  lienzo.addEventListener('pointerdown', alBajarRaton);
  lienzo.addEventListener('pointerup', alSubirRaton);
  lienzo.addEventListener('pointercancel', alSubirRaton);
  lienzo.addEventListener('pointermove', alMoverRaton);

  return {
    actualizar: (): void => {
      camara.rotation.set(pitch, yaw, 0);

      // El desplazamiento usa el tiempo real del fotograma (no el paso
      // fijo): es presentación, no regla, y así va igual de rápido
      // tenga el navegador 30 o 144 fps.
      const ahora = performance.now();
      if (instanteAnterior === null) {
        instanteAnterior = ahora;
        return;
      }
      // Si la pestaña estuvo en segundo plano, se ignora el salto.
      const dt = Math.min((ahora - instanteAnterior) / 1000, 0.1);
      instanteAnterior = ahora;

      const impulso =
        teclas.has('ShiftLeft') || teclas.has('ShiftRight')
          ? CONFIG.factorImpulsoVuelo
          : 1;
      const velocidad = CONFIG.velocidadVuelo * impulso * dt;

      // Hacia dónde mira la cámara en el plano (sin inclinación).
      const adelante = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
      const derecha = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

      if (teclas.has('KeyW'))
        camara.position.addScaledVector(adelante, velocidad);
      if (teclas.has('KeyS'))
        camara.position.addScaledVector(adelante, -velocidad);
      if (teclas.has('KeyD'))
        camara.position.addScaledVector(derecha, velocidad);
      if (teclas.has('KeyA'))
        camara.position.addScaledVector(derecha, -velocidad);
      if (teclas.has('Space')) camara.position.y += velocidad;
      if (teclas.has('KeyC')) camara.position.y -= velocidad;
    },

    destruir: (): void => {
      window.removeEventListener('keydown', alPulsar);
      window.removeEventListener('keyup', alSoltar);
      lienzo.removeEventListener('pointerdown', alBajarRaton);
      lienzo.removeEventListener('pointerup', alSubirRaton);
      lienzo.removeEventListener('pointercancel', alSubirRaton);
      lienzo.removeEventListener('pointermove', alMoverRaton);
      teclas.clear();
    },
  };
}
