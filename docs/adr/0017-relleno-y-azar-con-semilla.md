# ADR-0017 · Relleno de la calle y azar con semilla

- **Fecha:** 2026-12-21
- **Estado:** Aprobada (D027)

## Contexto

Tras colocar obstáculos y fachadas, la calle seguía demasiado vacía: hay
zonas (fondos del lobby, laterales de los tramos) donde la vista no
encuentra nada. Además, con todo fijo, cada partida se ve igual.

## Decisión

**1 · Relleno de la calle.** 15 piezas nuevas en `NATURALEZA`
(`nivel-1.ts`), respetando las zonas prohibidas (cruces, jabalí, pilones,
losa, piedras que caen, figuras de escala): barriles y arbustos en los
fondos del lobby, barriles y rocas pegados a los muros de los tramos 1 y
2, arbustos en las esquinas del tramo 2. Todo con los modelos
existentes (barril, roca, arbusto) — sin dependencias nuevas.

**2 · Azar real con semilla** (`azar.ts`): generador LCG de 32 bits con
semilla. `sortearAzar(nivel, semilla)` cambia los tiempos de los
obstáculos de `tipo: 'recorrido'`; el resto del nivel no se toca (las
piedras que caen mantienen su pauta porque su sombra de aviso depende de
ella). Con la misma semilla la carrera sale idéntica → reproducible en
pruebas y rejugable. La semilla se guarda en `main.ts` y se pasa desde
la partida.

## Consecuencias

- Añadir relleno es añadir filas a `NATURALEZA`; la validación sigue
  comprobando que no obstruye el recorrido.
- `pruebas/azar.test.ts` cubre: misma semilla = mismos números, semillas
  distintas = distintas, solo toca los cruces, carrera idéntica.
- Pendiente (S05): decidir de dónde sale la semilla en partida real
  (aleatoria por carrera, visible para repetir).
