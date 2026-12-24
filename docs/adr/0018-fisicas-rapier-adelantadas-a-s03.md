# ADR-0018 · Físicas con Rapier adelantadas a la S03

- **Fecha:** 2026-12-23
- **Estado:** Aprobada (D028, visto bueno del usuario 2026-12-23)

## Contexto

El plan maestro (`plan-2027-01-07.md`) reservaba **Rapier para la S04**
(mundo físico, colisiones y controlador de cápsula). Pero durante la S03
hizo falta para que el personaje pudiera caminar y saltar **sin atravesar
el suelo ni los muros**: un movimiento "a pelo" con velocidad y gravedad
propia habría obligado a escribir colisiones a mano y a rehacerlo todo en
la S04.

## Decisión

Rapier entra en la **S03**, con estas piezas:

- `src/fisica/mundo.ts` — `RAPIER.init()`, mundo con la gravedad de
  `CONFIG` y **cuerpos fijos** construidos desde los datos del nivel.
- `src/fisica/colisiones.ts` — **pura** (sin Rapier ni three): de
  `nivel.suelos` + `nivel.estructura` a las cajas que Rapier necesita.
  Se prueba con Vitest (`pruebas/colisiones.test.ts`).
- `src/jugador/controlador.ts` — **cápsula** (`ColliderDesc.capsule`) +
  `createCharacterController`; solo `aplicar()` toca Rapier, y el cálculo
  de velocidad y giro son funciones puras.
- Solo colisiona lo que **no se mueve** (suelo y estructura): los
  obstáculos con `movimiento` quedan para S04/S09, como estaba previsto.

La S04 queda, por tanto, con lo que aún no está: **obstáculos sólidos que
se mueven, caídas y muerte/vidas** (más checkpoints extra, si hay tiempo).

## Consecuencias

- El jugador ya no atraviesa suelo ni muros en la S03; el criterio de la
  S04 ("no atraviesa suelo ni paredes") pasa a estar cumplido antes.
- Hay que avisar al usuario: es un cambio de alcance sobre el plan
  (ADR-0004). **Visto bueno dado el2026-12-23**: la decisión pasó a
  `Aprobada`.
- El WASM de Rapier ya estaba en el bundle desde S01: no hay dependencia
  nueva que anotar.
