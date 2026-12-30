# ADR-0026 · Dibujo y colisión separados en las cajas del mapa

- **Fecha:** 2026-12-29
- **Estado:** Aprobada (D036)

## Contexto

La fuente maya (P2) se colocó sobre la losa resbaladiza como una única
`Caja` de 6,2 × 3,79 × 6,2 con `modelo: 'fuente'`. Esa caja es lo que
choca: el jugador no podía ni subirla ni entrar en ella. Juan la probó
y pidió (chat #152): *«que se pueda subir y no sea una caja»*.

El problema es de forma: el GLB es una pirámide escalonada, no un
rectángulo. Rapier solo recibe cajas (y trimeshes, que no queremos para
esto).

## Decisión

Separar **dibujar** y **chocar** con dos flags opcionales en `Caja`:

- **`soloDibujo`**: la pieza se dibuja (GLB) pero **no choca**. Su
  colisión la dan otras cajas.
- **`soloColision`**: la caja **choca pero no se dibuja** (invisible).
- **No pueden ir a la vez** (lo rechaza `validarNivel`: sería ni dibujo
  ni choque).

La fuente queda así: **1 pieza `soloDibujo`** (el GLB, tal cual se ve)
+ **11 cajas `soloColision`** que copian la forma real —6 escalones,
losa, tazón, columna y manantial— con los **mismos números** que
`herramientas/fuente-maya.py`.

Para que se pueda trepar, los escalones miden **0,275 m** y su huella
**0,29 m**: los dos ≤ `CONFIG.saltoAutomatico` (0,3 m), que es lo que
usa `enableAutostep` en el controlador — la cápsula los sube sola y al
bordearlos cae. El tazón se corta a la altura **del agua** (0,27 m) y
no del borde (0,30): así se entra nadando a pie sin quedar flotando
sobre un suelo invisible.

## Consecuencias

- `colisionesEstaticas()` filtra las `soloDibujo`; `construirNivel()`
  salta las `soloColision` (no hay malla que crear).
- Quien coloque un modelo con forma que no sea caja repite el patrón:
  pieza visible + escalera/caja invisible de colisión.
- La prueba de trepar (escalones ≤ `saltoAutomatico`) está en
  `pruebas/nivel-1.test.ts`: si alguien sube un escalón sin avisar y
  rompe la subida, el test avisa.
- El **subir/bajar a mano** lo tiene que confirmar Juan en el
  navegador (los números están comprobados, el tacto no).

## Actualización (2026-12-30, chat #165/#166)

Juan pidió ampliar los escalones («que quede genial») y hacer las
cajas más pequeñas («por eso parece que vuele»). Sin cambiar el patrón:

- **Huellas de 0,29 a 0,35 m:** `ANCHOS = [8.1, 7.4, 6.7, 6.0, 5.3,
  4.6]` y losa Ø 3,9 → GLB regenerado (`fuente-maya.py`); con más
  margen, `CONFIG.huellaMinimaAutostep` sube de 0,07 a **0,15**.
- **Forma `cilindro` en `Caja`** (nuevo flag, con regla `x == z` en
  `validarNivel`): losa, tazón y columna chocan redondo como se ven —
  una caja cuadrada se le salía por las esquinas (hasta 0,52 m de
  aire invisible, la causa del «vuelo» junto al bug #157).
- **`MARGEN_CAJA` = 0,04 m:** toda la colisión de la fuente va 4 cm
  por dentro del dibujo (solo en x/y… en x y z; la altura es exacta):
  la piedra visible siempre sobresale bajo los pies y no se puede
  apoyar en aire invisible.
