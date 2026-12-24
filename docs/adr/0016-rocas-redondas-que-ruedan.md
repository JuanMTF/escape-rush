# ADR-0016 · Rocas redondas que ruedan, con color por vértice

- **Fecha:** 2026-12-21
- **Estado:** Aprobada (D026)

## Contexto

Las rocas del blockout eran cajas grises que se movían sin girar: se
veían arrastradas. Petición del usuario: "las rocas que van por el suelo
deben rodar, no arrastrarse" y, en general, piedras redondas y con
tonos.

## Decisión

Tres cambios, todos con su parte pura y su parte dibujada:

1. **Rodadura** (`rodaduraEn` en `trayectorias.ts`): al moverse por un
   `recorrido`, la roca gira alrededor del eje perpendicular a su
   desplazamiento a razón de `distancia / radio` (rueda, no resbala).
   Probada con Vitest; `cargador.ts` la aplica al `quaternion` de la
   malla en `animar()`.
2. **Geometría redonda**: roca GLB de Blender con **subdivisión 3**
   (~320 triángulos), generada por guion (`herramientas/modelos.py`)
   con semilla fija: misma forma en todas las máquinas.
3. **Color por vértice** (`COLOR_0`): cada roca se tiñe en Blender con
   manchas (fases sacadas de la semilla) y un estiramiento
   (t−0,18)/0,64 que aclara la parte de arriba — luz cenital simulada.
   glTF exporta `COLOR_0` y three.js multiplica solo, sin materiales
   extra.

Los tonos salen de la semilla: cada semilla pinta una piedra distinta,
pero **siempre la misma**.

## Consecuencias

- El coste es 320 triángulos por roca compartiendo geometría: entra de
  sobra en el presupuesto de 60 fps.
- `modelos.py` con semilla es el patrón para el resto de piezas
  (barriles, arbustos, árboles ya lo usan).
- La rodadura solo aplica a `recorrido`; las piedras que **caen** siguen
  su pauta fija (su sombra de aviso depende de ella, ADR-0014).
