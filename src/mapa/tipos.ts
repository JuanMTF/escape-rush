/**
 * Tipos de los niveles: solo DATOS, sin three, sin DOM, sin red
 * (AGENTS.md §4: "los mapas son datos").
 *
 * Un nivel describe el circuito con números; quién lo dibuja es
 * `cargador.ts`. Por eso añadir el nivel 2 no toca el motor.
 */
import type { IdModelo } from './modelos';
import type { IdTextura } from './texturas';

/** Punto o vector de 3 componentes en metros (ejes de three: y arriba). */
export interface Punto3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Movimiento de un obstáculo. Es un dato puro: la función que lo evalúa
 * vive en `trayectorias.ts` y se prueba con Vitest sin renderizar.
 *
 * - `recorrido`: va de `inicio` a `fin` en `duracion` s, espera `espera` s
 *   al llegar y vuelve a empezar. Sirve para animales que cruzan.
 * - `cicloVertical`: espera `esperaArriba` s en lo alto (el aviso), cae en
 *   `duracionCaida` s y descansa `esperaSuelo` s en el suelo. Sirve para
 *   piedras que caen.
 *
 * `desfase` retrasa el inicio del ciclo (en segundos) para que varios
 * obstáculos iguales no se muevan todos a la vez.
 */
export type Movimiento =
  | {
      tipo: 'recorrido';
      inicio: Punto3;
      fin: Punto3;
      duracion: number;
      espera: number;
      desfase?: number;
      /**
       * Si la pieza RUEDA sobre el suelo en vez de deslizarse (petición
       * del usuario 2026-12-21: "las rocas que van por el suelo deben
       * rodar, no arrastrarse"). El giro lo calcula `rodaduraEn` en
       * `trayectorias.ts`; solo tiene sentido en un recorrido.
       */
      rodar?: boolean;
    }
  | {
      tipo: 'cicloVertical';
      /** Posición del centro cuando está apoyado en el suelo. */
      base: Punto3;
      /** Metros que sube respecto a `base` antes de empezar a caer. */
      altura: number;
      esperaArriba: number;
      duracionCaida: number;
      esperaSuelo: number;
      desfase?: number;
    };

/**
 * Paseo aleatorio de un NPC decorativo (P4, #159): sortea con `Dado` y
 * semilla entre los `waypoints` y va de uno en uno. Es un dato, igual que
 * `Movimiento`; la función que lo evalúa vive en `paseo.ts` (lógica pura,
 * probada con Vitest sin renderizar).
 *
 * La semilla hace el paseo reproducible (misma semilla, mismo recorrido),
 * que es lo que permite probarlo y lo que usará `sortearAzar` si un día
 * se quiere variar en cada carrera.
 */
export interface Paseo {
  /** Semilla del dado del NPC (misma semilla → mismo recorrido). */
  semilla: number;
  /**
   * Destinos por los que va pasando. Solo se usan X y Z (la Y del NPC la
   * fija su caja): el mercado es plano y así un waypoint mal puesto no
   * puede hacer flotar a la figura. Hacen falta al menos 2.
   */
  waypoints: Punto3[];
}

/** Caja rectangular del blockout. El origen es su CENTRO. */
export interface Caja {
  /** Identificador único dentro del nivel (para depurar y validar). */
  id: string;
  /** Centro de la caja, en metros. */
  posicion: Punto3;
  /** Ancho (x) × alto (y) × fondo (z), en metros. Siempre > 0. */
  tamaño: Punto3;
  /** Color en hexadecimal. */
  color: number;
  /**
   * Id del catálogo `texturas.ts`. Si falta, la caja se pinta de `color`
   * plano: así el blockout funciona igual con o sin texturas.
   */
  textura?: IdTextura;
  /**
   * Id del catálogo `modelos.ts`. Si existe, la pieza se dibuja con ese
   * modelo GLB (roca, árbol...) en vez de con una caja. La altura del
   * modelo se escala hasta `tamaño.y`; `tamaño.x` y `tamaño.z` siguen
   * siendo la caja que usan las validaciones (para no tropezar con nada).
   */
  modelo?: IdModelo;
  /**
   * Giro alrededor del eje Y, en radianes. Sirve para que diez rocas con
   * el mismo modelo no queden todas giradas igual.
   */
  rotacionY?: number;
  /**
   * Si la cara superior resbala (S04: la losa mojada con musgo). El
   * jugador la pisa con menos aceleración, así que frena y arranca mal.
   * Solo tiene sentido en un suelo o en la estructura pisable.
   */
  resbaladiza?: boolean;
  /**
   * Solo choca, no se dibuja (fuente trepable, 2026-12-29): cajas
   * invisibles que dan la forma real por la que el jugador se mueve,
   * mientras la imagen la pone otra pieza con `modelo`.
   */
  soloColision?: boolean;
  /**
   * Solo se dibuja, no choca (pieza decorativa cuya colisión real dan
   * otras cajas `soloColision`: el modelo GLB no sirve como colisión
   * porque su forma no es una caja).
   */
  soloDibujo?: boolean;
  /**
   * La forma es un cilindro en vez de caja (fuente redonda, #166): el
   * radio es `tamaño.x / 2` y exige `tamaño.x == tamaño.z`. Una caja
   * cuadrada sobre un dibujo redondo se le va por las esquinas (hasta
   * 0,52 m de aire invisible en el tazón) y el jugador apoya en el vacío.
   */
  cilindro?: boolean;
  /** Si existe, la caja se mueve sola en cada fotograma. */
  movimiento?: Movimiento;
  /**
   * Si existe, la pieza pasea por sus waypoints (NPCs del mercado, #159):
   * va de uno en uno eligiendo el siguiente con un dado de semilla. La
   * pieza se ve Y choca: la colisión es cinemática y la mueve
   * `fisica/npcs.ts` con el mismo estado que el dibujo (ni `soloDibujo`
   * ni `soloColision`, y sin `movimiento` a la vez; lo comprueba
   * `validacion.ts`).
   */
  paseo?: Paseo;
  /** Para qué sirve, en una frase. Aparece en las pruebas y al depurar. */
  descripcion?: string;
}

/**
 * Tipo de una marca del suelo. La mayoría son círculos planos; los
 * checkpoints se dibujan además como cilindros de niebla de 4 m que se
 * cruzan y la `flecha` es una forma plana en el suelo que parpadea
 * apuntando por dónde correr (el dibujo está en `marcadores.ts`). La
 * lógica de carrera llegará en la S05.
 *
 * No hay `meta`: el usuario quitó el disco blanco (2026-12-21, "el
 * circulo blanco lo quitas") y la meta es ahora el hueco roto de la
 * pared del fondo, marcado con el último checkpoint.
 */
export type TipoMarca = 'salida' | 'checkpoint' | 'sala' | 'aviso' | 'flecha';

export interface Marca {
  id: string;
  tipo: TipoMarca;
  /** Centro del círculo. Para `aviso` la y es la del suelo. */
  posicion: Punto3;
  /** Radio en metros. */
  radio: number;
  /**
   * Id del obstáculo al que sigue la sombra de aviso (solo `aviso`).
   * La marca se hace visible al ritmo de esa pieza: la sombra de una
   * piedra que cae aparece mientras cae, no antes (queja del usuario
   * 2026-12-20: "un punto negro en el suelo, muy negro").
   */
  vinculo?: string;
  descripcion?: string;
}

/**
 * Paso intencionado en el perímetro: un hueco o puerta por el que SÍ se
 * sale del suelo a propósito (el hueco roto del nivel 1). Sin declararlo,
 * `validacion.ts` exigiría muro en todo el borde del suelo y no se podría
 * abrir una salida al siguiente nivel.
 *
 * `posicion` va SOBRE la línea del borde del suelo que abre (es donde
 * muestrea la validación) y `ancho` es lo que mide el hueco a lo largo
 * de ese borde.
 */
export interface Paso {
  id: string;
  posicion: Punto3;
  ancho: number;
  descripcion?: string;
}

/**
 * Un nivel completo. Los suelos se separan del resto a propósito: son los
 * únicos comprobados para la continuidad del recorrido.
 */
export interface Nivel {
  id: string;
  nombre: string;
  /** Superficies pisables: entre ellas tiene que haber camino sin agujeros. */
  suelos: Caja[];
  /** Muros, decoración y mobiliario: no se pisan. */
  estructura: Caja[];
  /** Obstáculos con `movimiento`. */
  obstaculos: Caja[];
  /** Marcadores del recorrido y sombras de aviso. */
  marcas: Marca[];
  /** Huecos intencionados del perímetro (puertas, huecos rotos). */
  pasos?: Paso[];
  /** Punto y radio del encuadre de sombras del sol (lo usa `escena.ts`). */
  sombra: { centro: Punto3; radio: number };
  /** Vista de cámara recomendada para ver el nivel entero de un vistazo. */
  vista: { posicion: Punto3; objetivo: Punto3 };
}
