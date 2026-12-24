# Sesión S03b · Personaje cartoon (Tavi + humano)

- **Fecha:** 2026-12-23 a 2026-12-24 · **Duración:** 2,5-3 h por día
- **Estado:** 🔄 (falta el GLB en el juego)

## Objetivo

Pasar de la **cápsula provisional** a un **personaje con forma humana
estilo cartoon** (AGENTS §9): primero **dos candidatos para comparar**
(Tavi de la ficha 01 y un humano aventurero), después el modelo elegido
hasta el GLB cargado en el juego.

## Decisiones tomadas por el usuario (2026-12-23)

- [x] **Los dos y comparo** (no uno solo).
- [x] Aspecto: **adorable + aventurero**, estilo **Tadeo Jones**:
  bonachón, rasgos redondos y algo desproporcionados.
- [x] **Mantener** los cuernos de madera y el pelo de hojas de Tavi.
- [x] Detalle **lo más alto posible sin que relentice** el juego
  (objetivo: 8.000-15.000 triángulos, textura 1024², outline).
- [x] **Modelar antes que la S04** (obstáculos y muerte quedan para la
  sesión siguiente).
- [x] **Elección (2026-12-23): Tavi (ficha 01)** — "el 1", con
  **más rasgos y más detalles** ("he visto que hay formas muy chulas"):
  redondeo por subdivisión, cara completa (ojos con blanco e iris,
  cejas, nariz, boca, mejillas), accesorios de ropa (cuello, hebilla,
  dobladillo, vuelta de botas, correas y mochila) y cuernos curvados.

## Plan de trabajo

1. [x] `herramientas/personaje_comparacion.py`: monta a los dos
       candidatos con las formas de `personaje_bloque.py` (importadas,
       no copiadas) y los renderiza juntos.
2. [x] `capturas/comparacion-personajes.png` (frente) y
       `capturas/comparacion-personajes-34.png` (tres cuartos)
       **miradas** → el usuario eligió **Tavi**.
3. [x] `herramientas/personaje_tavi.py`: Tavi detallado (forma) con
       redondeo por subdivisión, cara completa, ropa de explorador,
       cuernos curvados y corona de hojas. Fotos miradas:
       `capturas/tavi-detalle.png`, `tavi-detalle-34.png` y
       `tavi-detalle-cara.png` → **visto bueno dado** por el usuario
       (2026-12-23: "aprobado, luego podemos cambiar, pero busca la
       máxima calidad").
       Ajustes durante la iteración: vista `Standard` (AgX lavaba los
       colores y el cuello "desaparecía"), huecos de subdivisión
       cerrados (cuello-torso, cintura, falda-piernas), cuernos
       continuos, hojas más claras, vuelta de botas al tobillo.
4. [x] UVs → textura pintada → outline → rig → animaciones (24-12):
       atlas 1024² empaquetado, contorno por casco invertido (**14.460**
       triángulos con contorno), esqueleto de 20 huesos con **pesos por
       pieza** y 8 animaciones; 9 fotos de posas **miradas**.
5. [ ] GLB embebido en `public/modelos/tavi.glb` (script nuevo que
       reutiliza `construir_rig()`).
6. [ ] Carga en el juego (`GLTFLoader` + `AnimationMixer`), sustituyendo
       a la cápsula; colisión intacta (la cápsula de Rapier no cambia).
7. [ ] Checks + captura mirada + docs (D030, progreso, plan) — **docs
       hechas y checks en verde el 24-12; se repiten al cerrar tras el
       GLB.**

## Notas técnicas (24-12)

- El **peso automático** (calor) falla con piezas sueltas: la nariz
  acabó un 90 % pegada al cuello y la falda se movía con las manos.
  Sustituido por **reglas por pieza** (`PESOS` en `personaje_rig.py`):
  cada pieza va con su hueso, con reparto por altura (tronco, piernas)
  o por eje (brazos); si aparece una pieza nueva sin asignar, el guion
  se para en vez de dejarla sin hueso.
- Los **cortes de la pierna** se calculaban por la cabeza del hueso,
  pero esa cadena sube por padres: los cortes salían desplazados un
  hueso (la pantorrilla seguía al muslo) y la malla se estiraba en
  posas fuertes (hilos negros en `correr`). Arreglado con
  `corte_entre()`, que usa la **unión real** entre dos huesos
  contiguos (vale para cadenas que suben y que bajan).

## Cómo probarlo

- [x] `typecheck`, `lint`, `format:check`, `pruebas` (140), `build` en
       verde (24-12) y `captura` **mirada** (sin errores en consola).
- [x] La comparación se ve claramente y el usuario elige (Tavi, 23-12).
- [ ] El modelo en juego: escala correcta (1,70 m), orientación (mira a
      donde corre), animación reproduciéndose y sin errores en consola.

## Criterios para darla por terminada

- [ ] Hay al menos **un personaje humano cartoon** en la escena (o la
      elección del usuario hecha y anotada si se parte en dos sesiones).
- [ ] El GLB no depende de rutas rotas y entra por `GLTFLoader`.
- [ ] Docs y checklist al día.

## Resumen (al cerrar)

*(pendiente)*
