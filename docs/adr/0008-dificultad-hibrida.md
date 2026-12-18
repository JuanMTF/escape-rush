# ADR-0008 · Dificultad: híbrida (progresión fija por tramos + experimento adaptativo futuro)

- **Fecha:** 2026-12-17
- **Estado:** Aprobada (D018)

## Contexto

El usuario pide que la dificultad **suba poco a poco** (que el inicio
no aburra) y preguntó si existe algoritmo para **adaptar la dificultad
por jugador** en la misma partida (PC, móvil, online). Se investigó:
existe literatura sobre *Dynamic Difficulty Adjustment* (DDA) — revisión
Springer 2024, lógica difusa, KNN, ratings tipo Elo por jugador — con
tres necesidades clásicas: seguir la habilidad, equilibrar y **que la
adaptación no se note**. En multijugador, los estudios (MDPI 2026)
funcionan pero son costosos.

## Decisión

Opción **C · híbrida por fases**:

1. **Ahora (S02-S12): progresión fija por tramos.** El circuito sube
   de dificultad de salida a meta (tramo 1 amable, tramo final duro).
   Todos los jugadores ven lo mismo → coherente con el estado
   compartido (D009) y fácil de equilibrar y probar.
2. **Futuro (S15+, experimental): rating individual tipo Elo** que
   solo elige variantes **invisibles** (pistas del puzle más o menos
   evidentes, reapariciones más generosas), nunca un mapa más fácil
   para un jugador (sería injusto visible en carrera compartida).

## Consecuencias

- La dificultad adaptativa es **lógica pura** (paso fijo 1/60 s), sin
  coste de dibujado → no choca con los 60 fps ni con móvil.
- El rating del futuro se prueba con Vitest como cualquier regla.
- Si el experimento adaptativo no compensa, se descarta sin rehacer el
  mapa (la progresión fija ya está hecha).
