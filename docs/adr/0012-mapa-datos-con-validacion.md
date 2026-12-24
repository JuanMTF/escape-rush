# ADR-0012 · El mapa es un módulo de datos con validación y figuras de escala

- **Fecha:** 2026-12-18
- **Estado:** Aprobada (D022)
- **Enmienda 2026-12-23:** (1) la validación de marcas ya **no pide
  «1 meta»** (lo quitó ADR-0014): ahora exige 1 salida + ≥1 checkpoint y
  que el más lejano no esté sobre la salida; (2) las **figuras de escala
  siguen en el mapa** a pesar de lo que se decidió aquí: la S03 cerró con
  la **cápsula provisional**, así que **quitarlas queda pendiente** para
  cuando entre el personaje real.

## Contexto

S02: construir el blockout del nivel 1. AGENTS §4 exige que "los mapas
son datos" y que "añadir un nivel no debería tocar el motor", pero eso
solo se puede cumplir (y comprobar) si el mapa tiene una forma clara. El
riesgo de un blockout dibujado a mano es doble: (1) que se cuelen agujeros
por los que el jugador se caiga sin verse nada raro en pantalla, y (2) que
las medidas no encajen con el tamaño real del personaje (un corredor de
40 cm o un obstáculo infranqueable).

## Decisión

El mapa vive en `src/mapa/` dividido en capas, con **una sola función que
dibuja** (`cargador.ts`):

- `tipos.ts` · `trayectorias.ts` · `auxiliares.ts` · `paleta.ts` — lógica
  y utilidades **puras**, sin three.js: se prueban con Vitest.
- `nivel-1.ts` — **solo datos**: ids, tamaños, colores, movimientos y
  marcas. Ningún `THREE.Mesh`.
- `validacion.ts` — `validarNivel()` comprueba: ids únicos, tamaños y
  coordenadas finitas, marcas (1 salida, 1 meta, ≥1 checkpoint),
  trayectorias válidas, **continuidad de los suelos** (BFS) y que **todo
  borde sin suelo al lado tenga un muro**.
- `cargador.ts` — la ÚNICA función que convierte datos en mallas
  (geometría y materiales compartidos) y devuelve `animar(segundos)`.
- `marcadores.ts` — discos de salida, checkpoint, meta, sala y aviso.

Además, **figuras de escala magenta** de 0,6 × 1,7 m (las medidas de
`CONFIG.anchoJugador` / `CONFIG.alturaJugador`) colocadas en los tres
puntos críticos (salida, ropa tendida, meta), para ver a ojo si las
medidas encajan con el personaje. `pruebas/nivel-1.test.ts` las comprueba
contra `CONFIG`.

## Consecuencias

- Añadir el nivel 2 es añadir `nivel-2.ts` y una línea en `main.ts`; el
  cargador, la validación y el motor no se tocan.
- Un cambio en un muro o un suelo estrechado **falla en las pruebas**
  (sin abrir el navegador) en vez de descubrirse jugando.
- Las figuras de escala sobreviven al blockout: cuando entre el personaje
  real (S03) se comprueba que mide lo mismo y se quitan.
- Coste: ~4 ficheros más de los imprescindibles; a cambio, el mapa se
  explica solo y se puede validar en CI.
