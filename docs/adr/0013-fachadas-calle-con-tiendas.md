# ADR-0013 · Fachadas con tono de "calle con tiendas"

- **Fecha:** 2026-12-21
- **Estado:** Aprobada (D023)

## Contexto

El blockout (S02) dejó los muros de la calle como cajas grises sin vida:
se veía un pasillo, no un sitio por el que correr. El usuario quiso darle
carácter sin tocar la geometría del circuito (que ya está validada por
`validarNivel()`): algo que se pueda pegar a los muros y cambiar sin
rehacer el mapa.

## Decisión

La calle se decora con **fachadas de tienda**: piezas finas (placas) que
se pegan a la cara de los muros, con sus carteles (bar, farmacia,
panadería, juguetería...), ventanas y toldos. El tono general es el de
una **"calle con tiendas"** (D023), no un templo abandonado.

- Las fachadas son `Caja` con `modelo?: IdModelo` (convención D022) y
  `rotacionY?`; los carteles usan textura de `texturas.ts`.
- Convención de medidas compartidas: las tres piezas de cada tienda
  (puerta, ventana, cartel) comparten `aLoLargo` para alinearse sin
  repetir números a mano.
- El lobby conserva su cartel grande de mercado.

## Consecuencias

- El mapa sigue siendo datos: cambiar el tono de la calle es cambiar
  `FACHADAS` en `nivel-1.ts`, sin tocar el cargador.
- Las fachadas son decoración **colgada de los muros**: no afectan a la
  validación de bordes ni al recorrido (no son obstáculos: van en
  `estructura`, pegadas al muro, fuera del carril).
- Si el nivel 2 tiene otra temática, se cambia `FACHADAS` sin tocar nada
  más.
