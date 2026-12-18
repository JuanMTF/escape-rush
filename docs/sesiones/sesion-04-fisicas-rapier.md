# Sesión S04 · Físicas con Rapier

- **Fecha prevista:** lunes 21-12-2026 · **Duración:** 2,5-3 h
- **Estado:** ⬜

## Objetivo

Que el mundo se comporte de forma consistente: colisiones, gravedad,
controlador del personaje, detección de suelo, caídas y checkpoints.

## Qué aprenderemos

Mundo físico con Rapier (`@dimforge/rapier3d-compat`): trimesh del
escenario, cápsula del jugador y `KinematicCharacterController`.

## Decisiones que necesito que tomes

- [ ] Qué ocurre al caer a un hueco: ¿vuelta al último checkpoint o
      cuesta vida? (pendiente de D006/D007).
- [ ] Reglas de salto: coyote time y buffer de salto (¿los del nivel de
      plataformas de Chispa?).

## Plan de trabajo

1. Dependencia Rapier (avisar del peso del WASM en el bundle).
2. `fisica/mundo.ts`: cargar escenario como trimesh estático (marcas del
   mapa), gravedad y escalado.
3. Cápsula del personaje + `KinematicCharacterController` (autostep,
   snap, coyote, memoria de salto).
4. Conectar la intención de `entrada.ts` al controlador.
5. Zonas de caída y puntos de recuperación (checkpoints).
6. **Importante:** la física va en la parte de lógica/dibujo separada
   (paso fijo 1/60 s).

## Cómo probarlo

- [ ] `typecheck`, `pruebas`, `build` en verde.
- [ ] Captura: el personaje está en el suelo, no flota ni se hunde.
- [ ] Probar: caer, saltar, chocar contra muros, bajar escalones, caer en
      un hueco y recuperarse.

## Criterios para darla por terminada

- [ ] No atraviesa suelo ni paredes (revisado en vertical y horizontal).
- [ ] La cámara no atraviesa paredes (recorte con rayo).
- [ ] Las reglas siguen sin depender de three/DOM.
- [ ] Docs y checklist al día.

## Resumen (al cerrar)

*(pendiente)*
