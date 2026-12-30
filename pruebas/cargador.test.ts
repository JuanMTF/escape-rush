import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { construirNivel, type ModelosCargados } from '../src/mapa/cargador';
import type { Caja, Marca, Movimiento, Nivel } from '../src/mapa/tipos';

/**
 * El cableado de la rodadura y del parpadeo en el dibujante (peticiones
 * del usuario 2026-12-21). La matemática pura ya está probada en
 * `trayectorias.test.ts`; aquí se comprueba que `animar` aplica de
 * verdad ese giro y esa opacidad a las mallas, que es lo que solo se
 * puede ver con three (sin renderizar: no se crea ningún canvas ni se
 * descarga ningún GLB: los modelos son grupos vacíos de mentira).
 */
describe('cargador · animación', () => {
  /** Modelos falsos: basta un grupo con su altura para clonar. */
  const modelos: ModelosCargados = new Map([
    [
      'roca-grande',
      { objeto: new THREE.Group(), altura: 1.4, animaciones: [] },
    ],
  ]);

  /** Giro inicial de la pieza: 1 radián sobre Y (para verlo conservado). */
  const GIRO_INICIAL = 1;

  const recorrido = (rodar: boolean): Movimiento => ({
    tipo: 'recorrido',
    inicio: { x: -6.7, y: 0.7, z: 0 },
    fin: { x: 6.7, y: 0.7, z: 0 },
    duracion: 3,
    espera: 4,
    ...(rodar ? { rodar: true } : {}),
  });

  const roca = (rodar: boolean): Caja => ({
    id: 'roca-prueba',
    posicion: { x: -6.7, y: 0.7, z: 0 },
    tamaño: { x: 2.6, y: 1.4, z: 1.2 },
    color: 0x888888,
    modelo: 'roca-grande',
    rotacionY: GIRO_INICIAL,
    movimiento: recorrido(rodar),
  });

  const nivel = (obstaculos: Caja[], marcas: Marca[] = []): Nivel => ({
    id: 'prueba',
    nombre: 'Prueba de cableado',
    suelos: [],
    estructura: [],
    obstaculos,
    marcas,
    sombra: { centro: { x: 0, y: 0, z: 0 }, radio: 10 },
    vista: { posicion: { x: 0, y: 5, z: -10 }, objetivo: { x: 0, y: 0, z: 0 } },
  });

  /** Postura inicial esperada: solo el giro de rotacionY. */
  const base = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    GIRO_INICIAL,
  );

  it('la roca rueda: el giro sigue a los metros recorridos', () => {
    const dibujado = construirNivel(nivel([roca(true)]), modelos);
    const malla = dibujado.grupo.getObjectByName('roca-prueba');
    expect(malla).toBeDefined();

    // A los 0 s no ha rodado aún: queda en su postura inicial.
    dibujado.animar(0);
    expect(malla?.quaternion.angleTo(base)).toBeCloseTo(0, 10);

    // A mitad de cruce (1,5 s de 3): la roca lleva 6,7 m de los 13,4
    // totales, con radio 0,7 m → 9,57 rad sobre el eje (0, 0, −1),
    // encima de su postura inicial.
    dibujado.animar(1.5);
    const giro = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 0, -1),
      6.7 / 0.7,
    );
    expect(malla?.quaternion.angleTo(giro.multiply(base))).toBeCloseTo(0, 5);
    // Y a la vez se ha movido: no gira en el sitio.
    expect(malla?.position.x).toBeCloseTo(0, 5);
  });

  it('sin la bandera `rodar` la pieza solo se desplaza (el jabalí)', () => {
    const dibujado = construirNivel(nivel([roca(false)]), modelos);
    const malla = dibujado.grupo.getObjectByName('roca-prueba');
    expect(malla).toBeDefined();

    dibujado.animar(1.5);
    expect(malla?.quaternion.angleTo(base)).toBeCloseTo(0, 10);
    expect(malla?.position.x).toBeCloseTo(0, 5);
  });

  it('la flecha de salida parpadea: su opacidad sube y baja con el tiempo', () => {
    const flecha: Marca = {
      id: 'flecha-salida',
      tipo: 'flecha',
      posicion: { x: 0, y: 0.06, z: 1 },
      radio: 1.5,
    };
    const dibujado = construirNivel(nivel([], [flecha]), modelos);
    // getObjectByName devuelve Object3D: aquí sí sabemos que es una malla.
    const malla = dibujado.grupo.getObjectByName('flecha-salida') as
      THREE.Mesh | undefined;
    expect(malla).toBeDefined();
    const material = malla?.material as THREE.MeshBasicMaterial;

    // A un cuarto de ciclo (0,25 s): máximo del parpadeo.
    dibujado.animar(0.25);
    expect(material.opacity).toBeCloseTo(1, 5);
    // A tres cuartos (0,75 s): mínimo, pero nunca apagada del todo.
    dibujado.animar(0.75);
    expect(material.opacity).toBeCloseTo(0.25, 5);
  });
});
