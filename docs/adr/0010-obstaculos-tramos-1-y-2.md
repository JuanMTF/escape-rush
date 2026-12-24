# ADR-0010 · Obstáculos aprobados del nivel 1: tramos 1 y 2

- **Fecha:** 2026-12-17
- **Estado:** Aprobada (D020)
- **Enmienda 2026-12-21:** el reparto real del blockout es **1 jabalí**
  en el tramo 1 (z=58) y **rocas repartidas en ambos tramos**; la
  "manada" del tramo 2 queda pendiente para cuando existan los tramos
  3-4. Detalle de las rocas en ADR-0016.

## Contexto

Pendiente de la S02: decidir el tipo de obstáculos del tramo inicial.
Se investigó lo que funciona en juegos (Crash Bandicoot, Fall Guys,
teoría de plataformas) y se hizo una lluvia de ideas con las 5 ideas del
usuario (animales, piedras cayendo, carro desbocado, ropa con viento,
caídas) más propuestas del agente. Informe completo:
[`../lluvia-obstaculos-nivel-1.md`](../lluvia-obstaculos-nivel-1.md).

## Decisión

El usuario aprueba **los tramos 1 y 2** del circuito para el blockout
de la S02 (los tramos 3 y 4 se decidirán al construirlos, iterando):

- **Tramo 1 · Salida (muy amable):** ropa tendida que vuelve con el
  viento (empuja al pasar), cosas cayendo **con sombra de aviso**, un
  animal cruzando.
- **Tramo 2 · Plaza (media):** piedras cayendo de tejados, losa
  resbaladiza (mojada/musgo), manada de animales huyendo.

Reglas de diseño que se aplican (de la investigación): aviso previo de
todo obstáculo peligroso, variedad, cadencia con descanso, y
**progresión** (D018): tramo 1 enseña, tramo 2 combina.

## Consecuencias

- El blockout de la S02 construye **solo los tramos 1 y 2**; no se
  diseña el tramo 3-4 por adelantado (evita diseños que luego cambian).
- Cada obstáculo es caja con trayectoria → barato en blockout y
  sustituible por modelo GLB después sin tocar reglas.
- Nada mata al instante: empujan, retrasan o resbalan (coherente con
  D017 y con "justo, no punitivo").
- Pendiente similar para S09 (trampas y caídas): decidir tramos 3-4
  cuando se llegue.
