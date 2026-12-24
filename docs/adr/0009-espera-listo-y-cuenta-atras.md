# ADR-0009 · Espera antes de la salida: botón "¡LISTO!" en red y cuenta atrás aleatoria 40-60 s en solitario

- **Fecha:** 2026-12-17
- **Estado:** Aprobada (D019)

## Contexto

La lluvia de ideas avisó de que una espera fija de 3-4 minutos en el
lobby mataría la **diversión inmediata** (criterio que puntúan los
evaluadores). El usuario propuso resolverlo por modos.

## Decisión

- **Modo red multijugador:** botón **"¡LISTO!"**; la cuenta atrás de
  salida empieza cuando todos están listos (o cuando el anfitrión lo
  indique).
- **Modo individual:** **cuenta atrás aleatoria entre 40 y 60 s** que
  da tiempo a pasear por el mercado, **con botón "¡LISTO!"** para
  lanzarla antes si el jugador ya está preparado.

## Consecuencias

- Nadie espera pegado a la pantalla: siempre hay forma de acelerar.
- La aleatoriedad (40-60 s) es un número mágico → va a `src/config.ts`
  (`ESPERA_MIN_S`, `ESPERA_MAX_S`); **todavía no existen** (2026-12-23):
  se crean en la sesión que implemente la espera.
- El estado de espera es **lógica pura** (temporizador + botón) → se
  prueba con Vitest antes de tocar la interfaz (S08).
- El "estallido" de salida de la idea original se conserva como
  efecto visual al comenzar la cuenta atrás final.
