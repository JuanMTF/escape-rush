/**
 * Cámara del personaje (S03): tercera persona con lerp y primera.
 *
 * El cálculo del encuadre es una función PURA (`encuadreTercera`,
 * `encuadrePrimera`) que solo sabe de números: así se puede probar con
 * Vitest sin dibujar nada. Este módulo es la capa fina que copia esos
 * números a la cámara de three (AGENTS.md §4: la interfaz no decide).
 *
 * Los dos modos comparten el MISMO ratón y el MISMO giro: cambiar de
 * cámara no cambia hacia dónde se mira ni cómo se mueve el jugador.
 */
import * as THREE from 'three';
import { gradosARadianes, normalizarAngulo } from '../angulos';
import { CONFIG } from '../config';
import type { EstadoJugador } from '../jugador/controlador';
import type { Entrada } from '../jugador/entrada';
import type { Punto3 } from '../mapa/tipos';

/** Modo de cámara actual (D003: ambas, por defecto la tercera). */
export type ModoCamara = 'tercera' | 'primera';

/** Dónde debería estar la cámara y a dónde debería mirar. */
export interface Encuadre {
  posicion: Punto3;
  objetivo: Punto3;
}

/**
 * Hacia dónde mira la cámara: el giro (alrededor de Y) y la inclinación
 * (hacia arriba +, hacia abajo −).
 *
 * @param giro radianes
 * @param inclinacion radianes
 */
export function direccionMirada(giro: number, inclinacion: number): Punto3 {
  const horizontal = Math.cos(inclinacion);
  return {
    x: Math.sin(giro) * horizontal,
    y: Math.sin(inclinacion),
    z: Math.cos(giro) * horizontal,
  };
}

/**
 * Encuadre en TERCERA persona: un paso por detrás y un poco más alto que
 * los ojos, mirando a la cabeza.
 *
 * @param pies posición de los pies del jugador
 * @param giro radianes de la cámara
 * @param inclinacion radianes
 */
export function encuadreTercera(
  pies: Punto3,
  giro: number,
  inclinacion: number,
): Encuadre {
  const mirada = direccionMirada(giro, inclinacion);
  const pivot = {
    x: pies.x,
    y: pies.y + CONFIG.alturaOjoJugador,
    z: pies.z,
  };
  const posicion = {
    x: pivot.x - mirada.x * CONFIG.distanciaCamaraTercera,
    // Con la inclinación por defecto la cámara queda por encima de la
    // cabeza; sin este tope, mirando hacia arriba se iría bajo el suelo.
    y: Math.max(
      pivot.y - mirada.y * CONFIG.distanciaCamaraTercera,
      pies.y + CONFIG.alturaMinimaCamara,
    ),
    z: pivot.z - mirada.z * CONFIG.distanciaCamaraTercera,
  };
  return { posicion, objetivo: pivot };
}

/**
 * Encuadre en PRIMERA persona: la cámara está en los ojos y mira hacia
 * donde mira el jugador. Al ser tan próxima, no se le aplica suavidad.
 *
 * @param pies posición de los pies del jugador
 * @param giro radianes de la cámara
 * @param inclinacion radianes
 */
export function encuadrePrimera(
  pies: Punto3,
  giro: number,
  inclinacion: number,
): Encuadre {
  const mirada = direccionMirada(giro, inclinacion);
  const posicion = {
    x: pies.x,
    y: pies.y + CONFIG.alturaOjoJugador,
    z: pies.z,
  };
  return {
    posicion,
    objetivo: {
      x: posicion.x + mirada.x,
      y: posicion.y + mirada.y,
      z: posicion.z + mirada.z,
    },
  };
}

/**
 * ¿Debe suavizarse la cámara? En primera persona no: iría por detrás del
 * jugador y se vería temblorosa.
 *
 * @param modo modo actual
 */
export function necesitaSuavizado(modo: ModoCamara): boolean {
  return modo === 'tercera';
}

/** Condiciones que deciden si la cámara sigue al personaje (S03). */
export interface CondicionesSeguimiento {
  /** Si el jugador está pidiendo moverse (W/S/A/D o flechas). */
  intencionDeMoverse: boolean;
  /** El ajuste del menú: el jugador puede apagar el seguimiento. */
  seguir: boolean;
}

/**
 * Giro de la cámara para el siguiente fotograma. PURA (S03).
 *
 * Reglas, en orden:
 *
 *  1. **Si hay mano en la cámara, manda ella**: Q/E o el ratón apartan el
 *     seguimiento mientras tocas los controles (si no, la cámara pelearía
 *     contigo y no podrías mirar a otro lado).
 *  2. **Si no hay mano y se puede seguir**, el giro se acerca al del
 *     personaje por el camino más corto (por eso se normaliza la
 *     diferencia: el giro acumulado no deja de crecer). Vale igual en
 *     tercera y en primera persona (petición del usuario 2026-12-23): en
 *     primera no hay cámara detrás que dé vueltas, así que no marea; solo
 *     sirve al esquivar de lado, para que la mirada vaya hacia donde
 *     corres.
 *  3. Si el jugador no pide moverse, la cámara se queda donde está: si
 *     no, no podrías mirar alrededor estando quieto.
 *
 * @param giro giro actual de la cámara, en radianes
 * @param objetivo giro del personaje (hacia dónde mira el cuerpo)
 * @param miradaX grados que ha movido el ratón (+ derecha)
 * @param girarCamara +1 con E, −1 con Q, 0 sin teclas
 * @param condiciones intención de moverse y ajuste de seguimiento
 * @param dt segundos del fotograma
 */
export function siguienteGiroCamara(
  giro: number,
  objetivo: number,
  miradaX: number,
  girarCamara: number,
  condiciones: CondicionesSeguimiento,
  dt: number,
): number {
  if (miradaX !== 0 || girarCamara !== 0) {
    // Mismo signo para los dos: derecha (o E) = el giro baja.
    return (
      giro -
      gradosARadianes(miradaX * CONFIG.sensibilidadRaton) -
      girarCamara * CONFIG.velocidadGiroCamaraTeclas * dt
    );
  }

  const { intencionDeMoverse, seguir } = condiciones;
  if (!seguir || !intencionDeMoverse) return giro;

  const diferencia = normalizarAngulo(objetivo - giro);
  const maximo = CONFIG.velocidadSeguimientoCamara * dt;
  return giro + Math.max(-maximo, Math.min(maximo, diferencia));
}

export interface CamaraJugador {
  /**
   * Actualiza el encuadre. Se llama una vez por fotograma (no por paso
   * fijo): la cámara es presentación.
   *
   * @param estado estado del jugador
   * @param entrada intención de este fotograma (ratón, Q/E y moverse)
   * @param dt segundos del fotograma
   */
  actualizar: (estado: EstadoJugador, entrada: Entrada, dt: number) => void;
  /**
   * Coloca la cámara en su sitio SIN suavizar: se usa una sola vez al
   * arrancar, para que el primer fotograma ya salga bien (si no, la
   * cámara empezaría en la vista aérea del nivel).
   *
   * @param estado estado del jugador
   */
  situar: (estado: EstadoJugador) => void;
  /** Cambia al otro modo y devuelve el nuevo. */
  alternar: () => ModoCamara;
  /** Modo actual. */
  modo: () => ModoCamara;
  /** Giro actual de la cámara: lo usa el controlador para moverse. */
  giro: () => number;
  /** Ajuste de seguimiento (S03): ¿sigue al personaje al correr? */
  seguir: () => boolean;
  /** Cambia el seguimiento y devuelve el nuevo estado. */
  alternarSeguimiento: () => boolean;
}

/**
 * Monta la cámara del jugador sobre la cámara de three.
 *
 * @param camara cámara perspectiva de la escena
 * @param modoInicial modo al arrancar (D003: 'tercera')
 * @param seguirInicial ajuste de seguimiento, igual en tercera y en
 *   primera. Por defecto APAGADO: el usuario pidió (2026-12-22) que
 *   arranque en «no», porque en tercera persona el giro automático
 *   marea; quien quiera lo activa en el botón «Seguir».
 */
export function crearCamaraJugador(
  camara: THREE.PerspectiveCamera,
  modoInicial: ModoCamara,
  seguirInicial = false,
): CamaraJugador {
  let modo: ModoCamara = modoInicial;
  let seguir = seguirInicial;
  // Giro 0 = mirando a +Z, que es hacia dónde va el circuito: al arrancar
  // se ve la salida y el recorrido por delante.
  let giro = 0;
  let inclinacion = gradosARadianes(CONFIG.inclinacionCamaraInicial);

  /** Copia el encuadre calculado a la cámara de three. */
  function colocar(estado: EstadoJugador, suavizar: boolean, dt: number): void {
    const encuadre =
      modo === 'tercera'
        ? encuadreTercera(estado.posicion, giro, inclinacion)
        : encuadrePrimera(estado.posicion, giro, inclinacion);

    const destino = new THREE.Vector3(
      encuadre.posicion.x,
      encuadre.posicion.y,
      encuadre.posicion.z,
    );

    if (suavizar && necesitaSuavizado(modo)) {
      // Lerp exponencial: el mismo resultado a 30 y a 144 fps (a mayor
      // dt, mayor paso; nunca se salta por delante del objetivo).
      const factor = 1 - Math.exp(-CONFIG.suavidadCamara * dt);
      camara.position.lerp(destino, factor);
    } else {
      camara.position.copy(destino);
    }

    camara.lookAt(
      encuadre.objetivo.x,
      encuadre.objetivo.y,
      encuadre.objetivo.z,
    );
  }

  return {
    actualizar: (estado: EstadoJugador, entrada: Entrada, dt: number): void => {
      // El giro lo deciden Q/E, el ratón o el seguimiento (las reglas
      // están en `siguienteGiroCamara`); la inclinación solo la mueve el
      // ratón, porque es la cabeza la que asoma o agacha.
      giro = siguienteGiroCamara(
        giro,
        estado.giro,
        entrada.mirada.x,
        entrada.girarCamara,
        {
          intencionDeMoverse: entrada.adelante !== 0 || entrada.lateral !== 0,
          seguir,
        },
        dt,
      );
      inclinacion -= gradosARadianes(
        entrada.mirada.y * CONFIG.sensibilidadRaton,
      );
      const limite = gradosARadianes(CONFIG.inclinacionMaximaCamara);
      inclinacion = Math.max(-limite, Math.min(limite, inclinacion));
      colocar(estado, true, dt);
    },

    situar: (estado: EstadoJugador): void => {
      colocar(estado, false, 0);
    },

    alternar: (): ModoCamara => {
      modo = modo === 'tercera' ? 'primera' : 'tercera';
      return modo;
    },

    modo: (): ModoCamara => modo,
    giro: (): number => giro,
    seguir: (): boolean => seguir,
    alternarSeguimiento: (): boolean => {
      seguir = !seguir;
      return seguir;
    },
  };
}
