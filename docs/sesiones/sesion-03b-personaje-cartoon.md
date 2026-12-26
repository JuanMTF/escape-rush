# Sesión S03b · Personaje cartoon (Tavi + humano)

- **Fecha:** 2026-12-23 a 2026-12-24 · **Duración:** 2,5-3 h por día
- **Estado:** ✅ (25-12: GLB en el juego)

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
5. [x] GLB embebido en `public/modelos/tavi.glb` (script nuevo
       `herramientas/personaje_glb.py` que reutiliza `construir_rig()` y
       **reimporta el GLB para comprobarlo**: 8 animaciones, 1,734 m,
       pies en z=−0,012 — el 25-12).
6. [x] Carga en el juego (`GLTFLoader` + `AnimationMixer` en
       `jugador/vista.ts`), sustituyendo a la cápsula; colisión intacta
       (la cápsula de Rapier no cambia). Si el GLB falta o viene roto,
       **respaldo a la cápsula** con aviso en consola (no error). Elige
       pose con `jugador/animaciones.ts` (lógica pura, 8 pruebas nuevas).
7. [x] Checks + captura mirada + docs (D030, progreso, plan) —
       **cerrado el 25-12.**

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

- [x] `typecheck`, `lint`, `format:check`, `pruebas` (148), `build` en
       verde (24-12) y `captura` **mirada** (sin errores en consola).
- [x] La comparación se ve claramente y el usuario elige (Tavi, 23-12).
- [x] El modelo en juego: escala correcta (1,70 m medidos en la vista y
      ajustados al cargar), orientación (mira hacia +Z, la dirección de
      la carrera), animación reproduciéndose (foto `captura-corriendo.png`
      en zancada) y sin errores en consola.

## Criterios para darla por terminada

- [x] Hay al menos **un personaje humano cartoon** en la escena (o la
      elección del usuario hecha y anotada si se parte en dos sesiones).
- [x] El GLB no depende de rutas rotas y entra por `GLTFLoader`.
- [x] Docs y checklist al día.

## Resumen (al cerrar)

- **2026-12-25 · S03b cerrada.** `herramientas/personaje_glb.py` exporta
  `public/modelos/tavi.glb` (1,16 MB, 14.460 triángulos, 20 huesos, 8
  animaciones y textura embebida) reutilizando `construir_rig()`; el
  guion reimporta el GLB y comprueba animaciones y medida solo. En el
  juego, `jugador/vista.ts` lo carga con `GLTFLoader`, lo apoya en los
  pies y lo escala a `CONFIG.alturaJugador`, mueve el `AnimationMixer`
  con el dt real del fotograma y elige pose con `jugador/animaciones.ts`
  (reposo/caminar/correr/saltar/caer, lógica pura con 8 pruebas).
  Respaldos: si el GLB falta → cápsula de la S03 con aviso; si falta una
  animación concreta → se queda en la anterior.
- **Notas:** el exportador de Blender 5.1 trae las 8 acciones sin tocar
  nada (verificado leyendo el JSON del GLB). `read_factory_settings`
  dejaba el Cube de arranque y descuadraba la medida (arreglado limpiando
  la escena a mano). Nuevo modo `npm run captura -- corriendo` (foto con
  la W pulsada: soltarla antes hacía salir a Tavi en reposo, porque la
  deceleración frena en 0,25 s).
- **Checks (25-12):** `typecheck` ✅ · `lint` ✅ · `format:check` ✅ ·
  `pruebas` ✅ (148) · `build` ✅ · `captura` ✅ **mirada** (`captura.png`
  en el disco y `captura-corriendo.png` en zancada por la calle).
- **Commits: los hace el usuario** (D021) con la propuesta que se le
  entrega al cerrar.
