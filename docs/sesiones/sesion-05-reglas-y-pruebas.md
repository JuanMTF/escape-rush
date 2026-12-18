# Sesión S05 · Reglas de carrera + pruebas Vitest

- **Fecha prevista:** martes 22-12-2026 · **Duración:** 2,5-3 h
- **Estado:** ⬜

## Objetivo

La carrera como **lógica pura** (sin three, sin DOM, sin red) y con
**pruebas automáticas**: estados, salida, checkpoints, meta, cronómetro y
clasificación.

## Qué aprenderemos

Separar reglas de presentación, y probar el juego sin abrir el navegador
(con Vitest).

## Decisiones que necesito que tomes

- [ ] Estados de la partida: ¿espera → cuenta atrás → carrera →
      finalizada? (propuesta de la guía).
- [ ] ¿Se registran llegadas y tiempos o también posiciones?
- [ ] D002 (modo de juego): ¿todos contra todos se cierra aquí?

## Plan de trabajo

1. `partida/` o `reglas/`: `crearPartida(...)` + `paso(estado, dt,
   entradas)` → `estado` + `jugadas` (mismo patrón que Chispa).
2. Estados: espera, cuenta atrás, carrera, finalizada.
3. Salida, checkpoints, meta, cronómetro, orden de llegada.
4. `pruebas/partida.test.ts`: pruebas de cada regla (sin navegador).
5. Conectar a la escena solo al final: la presentación **lee** el estado.

## Cómo probarlo

- [ ] `npm run pruebas` en verde (mínimo: cuenta atrás no deja avanzar,
      checkpoint malo no cuenta, meta termina, cronómetro avanza).
- [ ] `typecheck`, `build` en verde.
- [ ] Captura: el HUD muestra estado/tiempo (si aún no hay HUD, mirar el
      estado por consola en la captura).

## Criterios para darla por terminada

- [ ] Las reglas se prueban **sin renderizar**.
- [ ] La UI no decide quién gana: solo pinta.
- [ ] Pruebas nuevas en verde y numeradas en `progreso.md`.
- [ ] Docs y checklist al día.

## Resumen (al cerrar)

*(pendiente)*
