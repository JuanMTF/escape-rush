# ADR-0014 · Marcas del suelo: colores con significado, niebla y flecha

- **Fecha:** 2026-12-21
- **Estado:** Aprobada (D024)

## Contexto

El usuario pidió aclarar las marcas del suelo ("¿qué significa cada
color?") y mejoró el dibujo de los checkpoints y la salida. Petición
literal: los checkpoints son "niebla de colores de arriba a bajo como un
cilindro transparente que lo cruzas", el disco blanco de la meta se
quita, y al empezar hay "una flecha verde que parpadea en la dirección
correcta".

## Decisión

**Colores con significado fijo** (documentados en `marcadores.ts`):

| Color | Marca | Significado |
|---|---|---|
| Amarillo | `salida` | Por dónde se empieza |
| Azul | `checkpoint` | Puntos de control (z = 66, 108, 150, 176) |
| Violeta | `sala` | Sala de puzle |
| Verde | `flecha` | Dirección a correr |
| Negro | `aviso` | Sombra de aviso de lo que cae |

**Dibujo de cada marca:**

- **Checkpoints = cilindros de niebla**: material azul transparente
  (opacidad 0,3, `depthWrite: false`, doble cara) de 4 m de alto
  (`ALTURAS.checkpoint = 4`) que el jugador **cruza**; el disco azul del
  suelo se mantiene debajo. Material compartido entre todos (son
  estáticos).
- **Flecha verde**: forma plana en el suelo apuntando a **+Z**, justo
  delante del disco de salida. Tiene su **propio material** y su
  opacidad la pinta `animar()` con `parpadeoEn(segundos)` de
  `trayectorias.ts` (lógica pura): parpadea siempre entre 0,25 y 1,0
  con ciclo de 1 s, nunca se apaga del todo.
- **Se quita el disco blanco de la meta**: desde hoy la meta es el hueco
  roto del fondo, marcado por el último checkpoint (ver ADR-0015).
  `TipoMarca` ya no incluye `'meta'`.
- **Sombra de aviso** (`OPACIDAD_AVISO = 0.55`): cada una tiene material
  propio y se repinta con el ciclo de su piedra; a 1,0 salía un agujero
  negro que no avisaba de nada.

La validación se adapta: ya no se exige "1 meta", se exige **1 salida y
≥1 checkpoint, y que el checkpoint más lejano no esté sobre la salida**.

## Consecuencias

- Los colores quedan fijados para todo el juego: el HUD (S08) puede
  reutilizarlos sin preguntar.
- `parpadeoEn` está probada con Vitest (máximo a 0,25 s, mínimo a
  0,75 s, nunca fuera de [0,25; 1]); el cableado en `cargador.ts` tiene
  su prueba aparte.
- Quitar la marca `meta` obligó a cambiar `comprobarMarcas` y dos
  pruebas: el tipo `'meta'` ya no existe en `TipoMarca`.
