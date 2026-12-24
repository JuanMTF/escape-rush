# ADR-0020 · Personaje Tavi y pipeline de modelado por guion

- **Fecha:** 2026-12-23 (elección) · 2026-12-24 (pipeline cerrado)
- **Estado:** Aprobada (D030, elección y visto bueno del usuario
  2026-12-23: "el 1... más rasgos y más detalles" y "aprobado, luego
  podemos cambiar, pero busca la máxima calidad")

## Contexto

La S03b exigía pasar de la **cápsula provisional** a un **personaje con
forma humana cartoon** (AGENTS §9), partiendo de dos candidatos
comparados en la misma escena. Además, el usuario pidió **detalle máximo
sin que relentice** el juego: "lo mirarán con lupa". Y como AGENTS §9
prevé **1 personaje base + 7 variantes** con el mismo rig, el modelo
tiene que poder **regenerarse** y **clonarse** sin repetir trabajo.

## Decisión

**Personaje: Tavi** (ficha 01), cartoon aventurero estilo Tadeo Jones
(bonachón, rasgos redondos y desproporcionados), manteniendo los cuernos
de madera y el pelo de hojas.

**Pipeline, todo por guion** (nada modelado a mano; se regenera
ejecutando los guiones de `herramientas/`):

1. **Forma** — `personaje_tavi.py`: primitivas con subdivisión solo en
   piezas blandas; esferas decimadas por presupuesto (`ESFERA_MIN`).
2. **Textura** — `personaje_textura.py`: una sola malla, atlas de UVs,
   **bake 1024²** y **1 solo material** (1 draw call); el PNG se empaqueta
   para que el GLB no dependa de rutas externas.
3. **Contorno** — casco invertido (Solidify, espesor +0,015, normales
   verificadas por código) para el estilo cartoon.
4. **Rig** — `personaje_rig.py`: 20 huesos, **pesos por pieza** (`PESOS`)
   en vez de peso automático, y 8 animaciones (reposo, caminar, correr,
   saltar, caer, aterrizar, interactuar, victoria) con bucle exacto.
5. **Exportación** — GLB embebido en `public/modelos/tavi.glb`; en el
   juego se carga con `GLTFLoader` + `AnimationMixer` y la lógica
   **estado → clip** queda como función pura testeable con Vitest.

**Presupuesto:** 14.460 triángulos con contorno (7.230 base), dentro del
rango 8.000-15.000 pedido; textura 1024².

## Consecuencias

- La **cápsula de Rapier no cambia**: el GLB es solo vista; la colisión
  sigue siendo la de `controlador.ts` (mismo alto 1,70 m).
- Las **7 variantes** futuras comparten rig, animaciones y UVs: cambian
  solo materiales/forma, sin rehacer el esqueleto (AGENTS §9).
- Si se toca la forma, se reejecutan los guiones y se rehornea la
  textura: el estado del modelo vive en código, no en un `.blend` de
  mano (el `.blend` de bloque solo es apoyo).
- Los fallos de pesado (piezas sueltas con el peso automático) quedan
  resueltos con reglas explícitas; ver `docs/sesiones/
  sesion-03b-personaje-cartoon.md` (notas técnicas 24-12).
- Queda pendiente, dentro de la S03b: GLB final + carga en el juego +
  captura de cierre.
