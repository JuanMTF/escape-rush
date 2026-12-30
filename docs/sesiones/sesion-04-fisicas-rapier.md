# Sesión S04 · Obstáculos que se mueven + caídas y muerte/vidas

- **Fecha:** 2026-12-27 · **Duración:** 2,5-3 h
- **Estado:** ✅ (código y checks cerrados; **falta la jugada manual**
  de Juan en el navegador)

> Nota: el plan original de esta sesión era «físicas con Rapier», pero
> Rapier se adelantó a la S03 (**D028/ADR-0018**). La S04 se quedó con
> los obstáculos que se mueven, las caídas y las vidas.

## Objetivo

Que el circuito tenga peligro real: el obstáculo que pasa choca de
verdad, caer tiene consecuencia y el jugador tiene vidas.

## Qué aprenderemos

Cuerpos cinemáticos de Rapier sincronizados con `trayectorias.ts`, y
estado de carrera (vidas/checkpoint) como lógica pura testeable.

## Decisiones tomadas (usuario por el chat, 2026-12-27, «1 si 2 si 3 si»)

- [x] Caer a un hueco → **1 vida y vuelta al último checkpoint**.
- [x] Sin vidas → **vuelta a la salida** con el cronómetro corriendo
      (vidas recargadas; el fin de carrera es de la S05).
- [x] **Coyote time + buffer de salto**; **rocas que caen matan**, lo
      que cruza empuja, la losa resbala.
      → Anotado como **D035/ADR-0025**.

## Plan de trabajo (hecho)

1. Lógica pura: `partida/estado.ts` (vidas, checkpoints, caídas) y
   `partida/peligros.ts` (AABB del obstáculo movido + toque de cápsula,
   reacción por tipo, losa resbaladiza).
2. `fisica/obstaculos.ts`: un cuerpo cinemático por obstáculo, movido
   con `posicionEn()` — la misma función que los dibuja.
3. Controlador: `puedeSaltar` (coyote + buffer), `empujar` y
   `reubicar`; la losa resbaladiza entra como aceleración del paso.
4. Integración en `main.ts` (`resolverPeligros`, `perderVida`) + HUD de
   vidas y avisos (`ui/hud.ts`).

## Cómo probarlo

- [x] `typecheck`, `lint`, `format:check`, `pruebas`, `build` en verde.
- [x] Captura **mirada**: HUD «Vidas: 3» arriba a la izquierda,
      personaje en el disco de salida, rocas en su ciclo, **sin errores
      en consola**.
- [ ] Probar a mano en el navegador: caer al vacío, morir bajo una roca,
      ser empujado por lo que cruza, resbalar en la losa y el
      coyote/buffer en el borde.

## Criterios para darla por terminada

- [x] Las reglas siguen sin depender de three/DOM (todo en `partida/`,
      probado con Vitest: **192 pruebas**).
- [x] Docs y checklist al día (D035 + ADR-0025, progreso y este
      fichero).
- [ ] La cámara no atraviesa paredes (recorte con rayo): **no se tocó
      hoy**; en el plan venía como «S04/S07» → propongo **S07** (pregunta
      abierta en el chat).

## Resumen (al cerrar)

- **Ficheros nuevos:** `src/partida/estado.ts`, `src/partida/peligros.ts`,
  `src/fisica/obstaculos.ts`, `src/ui/hud.ts`,
  `pruebas/estado.test.ts`, `pruebas/peligros.test.ts`.
- **Ficheros tocados:** `src/config.ts` (números de la S04),
  `src/mapa/tipos.ts` (campo `resbaladiza` en `Caja`),
  `src/mapa/nivel-1.ts` (la losa se marca resbaladiza),
  `src/jugador/controlador.ts` (coyote/buffer, `empujar`, `reubicar`),
  `src/main.ts` (peligros por paso fijo + HUD), `index.html` (estilos
  del HUD), `pruebas/controlador.test.ts` (+14 pruebas).
- **Checks:** `typecheck` ✅ · `lint` ✅ · `format:check` ✅ ·
  `pruebas` ✅ (**192**, +37 nuevas) · `build` ✅ · `captura` ✅
  **mirada**.
- **Pendiente:** jugada manual de Juan; quitar las **figuras de escala**
  del blockout (ADR-0012); recorte de cámara con rayo (propuesto S07);
  **commits: los hace el usuario** (D021).
