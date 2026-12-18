import * as THREE from 'three';
import { CONFIG } from '../config';
// Solo se importa el tipo: escena.ts no necesita saber qué contiene el
// nivel, solo que hay un punto con x, y e z.
import type { Punto3 } from '../mapa/tipos';

/** Lo mínimo que necesita el resto del juego para dibujar. */
export interface EscenaJuego {
  renderer: THREE.WebGLRenderer;
  escena: THREE.Scene;
  camara: THREE.PerspectiveCamera;
}

/**
 * Monta la escena base: renderer, cámara, luces y el sol con sus sombras.
 * Dibuja solo; no decide nada de reglas (AGENTS.md §4).
 *
 * El suelo, los muros y los obstáculos NO se crean aquí: los aporta el
 * nivel con `construirNivel()`. Esto es lo que permite que el motor no
 * sepa nada del templo y que el nivel 2 sea solo otro fichero de datos.
 *
 * @param centroSombra punto alrededor del cual se encuadran las sombras
 */
export function crearEscena(
  contenedor: HTMLElement,
  centroSombra: Punto3,
): EscenaJuego {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  contenedor.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  escena.background = new THREE.Color(CONFIG.colorCielo);

  // La cámara no se sitúa aquí: cada nivel propone su propia vista
  // (`Nivel.vista`) y es main.ts quien la coloca.
  const camara = new THREE.PerspectiveCamera(
    CONFIG.campoVision,
    contenedor.clientWidth / contenedor.clientHeight,
    0.1,
    CONFIG.lejaniaCamara,
  );

  // Luz solar con sombras. El encuadre se centra en el nivel y mide
  // `radioSombra`: si quedara como al principio (±60 m) solo se vería
  // sombra en una esquina del templo (problema conocido, AGENTS §12).
  const sol = new THREE.DirectionalLight(0xffffff, CONFIG.intensidadLuzSolar);
  sol.position.set(
    centroSombra.x + 90,
    centroSombra.y + 170,
    centroSombra.z - 70,
  );
  sol.target.position.set(centroSombra.x, centroSombra.y, centroSombra.z);
  sol.castShadow = true;
  sol.shadow.mapSize.set(CONFIG.tamañoMapaSombra, CONFIG.tamañoMapaSombra);
  sol.shadow.camera.left = -CONFIG.radioSombra;
  sol.shadow.camera.right = CONFIG.radioSombra;
  sol.shadow.camera.top = CONFIG.radioSombra;
  sol.shadow.camera.bottom = -CONFIG.radioSombra;
  sol.shadow.camera.near = 1;
  // La luz está a ~205 m del centro y el nivel ocupa ±135: con 500
  // sobra para que nada se quede fuera del recorte.
  sol.shadow.camera.far = 500;
  sol.shadow.bias = -0.0005;
  // El "objetivo" de una luz direccional hay que añadirlo a la escena:
  // three no lo añade solo y sin él la luz mira al origen.
  escena.add(sol.target);
  escena.add(sol);

  const ambiente = new THREE.AmbientLight(
    0xffffff,
    CONFIG.intensidadLuzAmbiente,
  );
  escena.add(ambiente);

  return { renderer, escena, camara };
}
