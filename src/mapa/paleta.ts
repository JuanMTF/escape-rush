/**
 * Paleta del nivel 1 "Templo de las Tres Aguas" (D016, ADR-0006).
 *
 * Está aquí y no en `config.ts` a propósito: `config.ts` guarda los
 * números del MOTOR (fps, sombras, cámara), mientras que estos colores
 * son CONTENIDO del templo. El motor no tiene por qué saber de qué color
 * es la caliza; si un día se añade el nivel 2 con otra paleta, este
 * fichero se queda igual y no se toca el motor.
 *
 * En el blockout solo se usan como "firmas": cada cultura se reconoce de
 * un vistazo aunque todo lo demás sea gris.
 */
export const PALETA = {
  /** Caliza clara: muros egipcios y suelos del circuito. */
  caliza: 0xc4bda9,
  /** Estuco rojo maya: la pirámide y sus tieres. */
  estucoRojo: 0xa8503f,
  /** Agua turquesa: la amenaza que sube (D005, S11). */
  aguaTurquesa: 0x3fb6b2,
  /** Oro egipcio: dintel del pilono y disco de salida. */
  oro: 0xd9a441,
  /** Gris neutro del blockout: lo que aún no tiene material. */
  grisNeutro: 0x9c9c9c,
  /** Gris oscuro: piedras que caen y sombras de aviso. */
  grisOscuro: 0x6f6f6f,
  /** Losa mojada con musgo: tramo resbaladizo (T3). */
  musgo: 0x7fa07a,
  /** Madera de los puestos del lobby-mercado (D017). */
  madera: 0x8a6a44,
  /** Animales que cruzan el recorrido (U1). */
  animal: 0x9c7b4f,
  /** Figura de escala del blockout: un jugador de 1,7 m (S02). */
  referencia: 0xff2d78,
  /** Tela de la ropa tendida que empuja al pasar (U4). */
  tela: 0xc98b6a,
  /** Sombra de aviso bajo las piedras: se ve venir (principio "justo"). */
  sombra: 0x1b1b1b,
} as const;
