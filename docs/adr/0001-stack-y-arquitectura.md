# ADR-0001 · Stack y arquitectura del código

- **Fecha:** 2026-12-16
- **Estado:** Aprobada (D014, norma anti-duplicados; el resto de la
  arquitectura se decidió aquí sin número de decisión propio)

## Contexto

Proyecto nuevo sin código. Requisitos: 60 fps, multijugador en red,
multiplataforma (ordenador y móvil), reglas del juego que se puedan probar
sin navegador, y un equipo de 1.º de DAM que tiene que entender y explicar
el código.

## Decisión

- **Stack:** Vite + TypeScript estricto + Three.js (gráficos) +
  Rapier `@dimforge/rapier3d-compat` (físicas) + Vitest (pruebas) +
  Blender por guion → GLB (modelos). Node.js + Socket.IO solo cuando se
  llegue a la parte de red.
- **Sin motor de juego ni framework** (React, Babylon...): no introducir
  ninguno.
- **Arquitectura por carpetas** (`escena/`, `jugador/`, `fisica/`, `mapa/`,
  `pruebas/`, `amenazas/`, `partida/`, `red/`, `ui/`), con las reglas como
  **lógica pura**: sin three, sin DOM, sin red → se prueban con Vitest.
- **Bucle a paso fijo de 1/60 s** para la lógica, dibujo aparte.
- Los números del juego viven en `src/config.ts`.
- **Norma anti-duplicados (D014):** cualquier código que se repita **más de
  2 veces** se saca a una librería/módulo propio e importado. Revisar el
  código recién escrito antes de darlo por bueno.

## Consecuencias

- Pruebas rápidas y sin navegador; el juego puede cambiarse de red sin
  tocar las reglas.
- Rapier pesa (WASM en el bundle): se acepta, es el del curso.
- Más ficheros pequeños y claros, menos gigantes.
- Hay que mantener la separación lógica/dibujo a medida que se crece.
