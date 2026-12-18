import * as THREE from 'three';
import { CONFIG } from '../config';

/** Lo mínimo que necesita el resto del juego para dibujar. */
export interface EscenaJuego {
  renderer: THREE.WebGLRenderer;
  escena: THREE.Scene;
  camara: THREE.PerspectiveCamera;
}

/**
 * Monta la escena base: renderer, cámara, luces, suelo y punto de inicio.
 * Dibuja solo; no decide nada de reglas (AGENTS.md §4).
 */
export function crearEscena(contenedor: HTMLElement): EscenaJuego {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  contenedor.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  escena.background = new THREE.Color(CONFIG.colorCielo);

  const camara = new THREE.PerspectiveCamera(
    CONFIG.campoVision,
    contenedor.clientWidth / contenedor.clientHeight,
    0.1,
    500,
  );
  camara.position.set(0, 8, 16);
  camara.lookAt(0, 1, 0);

  // Luz solar con sombras: el encuadre de la cámara de sombras se ajusta al
  // suelo para que no parpadeen (problema conocido en AGENTS.md §12).
  const sol = new THREE.DirectionalLight(0xffffff, CONFIG.intensidadLuzSolar);
  sol.position.set(25, 40, 15);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.camera.left = -60;
  sol.shadow.camera.right = 60;
  sol.shadow.camera.top = 60;
  sol.shadow.camera.bottom = -60;
  sol.shadow.camera.near = 1;
  sol.shadow.camera.far = 120;
  sol.shadow.bias = -0.0005;
  escena.add(sol);

  const ambiente = new THREE.AmbientLight(
    0xffffff,
    CONFIG.intensidadLuzAmbiente,
  );
  escena.add(ambiente);

  // Suelo: caja de 1 m de canto clavada a ras, para recibir sombras.
  const suelo = new THREE.Mesh(
    new THREE.BoxGeometry(CONFIG.tamañoSuelo, 1, CONFIG.tamañoSuelo),
    new THREE.MeshStandardMaterial({ color: 0x4f7a3a, roughness: 0.9 }),
  );
  suelo.position.y = -0.5;
  suelo.receiveShadow = true;
  escena.add(suelo);

  // Punto de salida dorado: referencia visual de por dónde empieza el recorrido.
  const salida = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 0.1, 48),
    new THREE.MeshStandardMaterial({
      color: 0xffd700,
      roughness: 0.4,
      metalness: 0.6,
    }),
  );
  salida.position.y = 0.05;
  salida.receiveShadow = true;
  escena.add(salida);

  return { renderer, escena, camara };
}
