# Sesión S06 · Rivales de prueba (bots) + marcador

- **Fecha prevista:** miércoles 23-12-2026 · **Duración:** 2,5-3 h
- **Estado:** ⬜

## Objetivo

Poder jugar una carrera **sin red**: rivales controlados por la máquina y
un **marcador (HUD)** que muestre posiciones, tiempo y checkpoints.

## Qué aprenderemos

Rivales que devuelven una **intención** (la misma estructura que el
teclado) y usan el mismo motor que el jugador — así cuando llegue la red,
cada cliente es "un jugador más".

## Decisiones que necesito que tomes

- [ ] ¿Cuántos rivales en la prueba local? (propuesta: 3).
- [ ] ¿Cómo decide un rival? (ruta simple por checkpoints, sin IA
      complicada — estilo Chispa: intención → motor).
- [ ] ¿Qué muestra el HUD exactamente? (posiciones, tiempo, checkpoint
      actual, clasificación provisional).

## Plan de trabajo

1. `rivales/` o `bots/`: cerebro que mira el estado y devuelve `Entrada`.
2. Los bots entran en `paso()` de las reglas **igual que el jugador**.
3. HUD (HTML encima del lienzo): marcador, tiempo, clasificación.
4. Probar una carrera entera local con bots.

## Cómo probarlo

- [ ] `typecheck`, `pruebas`, `build` en verde.
- [ ] Captura: se ven bots y el marcador.
- [ ] Simulación/carrera completa: alguien termina y hay clasificación.

## Criterios para darla por terminada

- [ ] Los bots usan el MISMO motor y las MISMAS reglas que el jugador.
- [ ] El HUD solo pinta; no decide nada.
- [ ] La carrera se puede terminar de principio a fin.
- [ ] Docs y checklist al día.

## Resumen (al cerrar)

*(pendiente)*
