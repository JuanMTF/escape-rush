/**
 * Tipos de los niveles: solo DATOS, sin three, sin DOM, sin red
 * (AGENTS.md §4: "los mapas son datos").
 *
 * Un nivel describe el circuito con números; quién lo dibuja es
 * `cargador.ts`. Por eso añadir el nivel 2 no toca el motor.
 */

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
  /** Si existe, la caja se mueve sola en cada fotograma. */
  movimiento?: Movimiento;
  /** Para qué sirve, en una frase. Aparece en las pruebas y al depurar. */
  descripcion?: string;
}

/**
 * Marca en el suelo: salida, checkpoints, meta, sala o sombra de aviso.
 * Son círculos planos; la lógica de carrera llegará en la S05.
 */
export type TipoMarca = 'salida' | 'checkpoint' | 'meta' | 'sala' | 'aviso';

export interface Marca {
  id: string;
  tipo: TipoMarca;
  /** Centro del círculo. Para `aviso` la y es la del suelo. */
  posicion: Punto3;
  /** Radio en metros. */
  radio: number;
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
  /** Punto y radio del encuadre de sombras del sol (lo usa `escena.ts`). */
  sombra: { centro: Punto3; radio: number };
  /** Vista de cámara recomendada para ver el nivel entero de un vistazo. */
  vista: { posicion: Punto3; objetivo: Punto3 };
}
