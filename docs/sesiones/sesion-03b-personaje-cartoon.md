# Sesión S03b · Personaje cartoon (Tavi + humano)

- **Fecha:** 2026-12-23 a 2026-12-24 · **Duración:** 2,5-3 h por día
- **Estado:** 🔄 (GLB en juego ✅; ampliación abierta: **mejora de
  formas** pedida por el usuario + revisión del nivel 1)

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
       `herramientas/personaje_glb.py` que reutiliza `construir_rig()`):
       **1.164 KB**, altura 1,734 m, suela en −0,012 m, 8 animaciones
       embebidas y textura empaquetada.
6. [x] Carga en el juego (`vista.ts` async con `GLTFLoader` +
       `AnimationMixer`, fundidos de 0,15 s y fallback a cápsula con
       aviso si el GLB falta); colisión intacta (la cápsula de Rapier no
       cambia). Lógica pura de clips en `jugador/animaciones.ts` con
       **15 pruebas nuevas**.
7. [x] Checks en verde el 24-12 (`typecheck`, `lint`, `format:check`,
       `pruebas` **155**, `build`) y capturas **miradas**:
       `captura.png`, `captura-tavi.png` (con lupa) y `captura-correr.png`.
       Docs: D030/ADR-0020 y este checklist; **D031/ADR-0021** añadidas
       por el montaje del Blender MCP.

## Ampliación pedida por el usuario (24-12)

- [ ] **"No me gustan las formas; pensaba que, aunque fuera cartoon,
  quedaría más real"** → investigación hecha (sondas en Blender 4.5:
  Skin+Subsurf, curvas Bézier+bevel, remesh por vóxeles, metaballs,
  lattice, curve deform y bake de AO **funcionan**; el **esculpido
  crashea en background**). Propuesta: **Opción A — reconstruir el
  cuerpo con Skin+Subsurf** manteniendo cara, ropa y rig.
- Para poder esculpir/ver Blender en vivo: montado el **Blender MCP**
  (**D031/ADR-0021**: Blender 5.1.2 portable + add-on `blender_mcp` +
  servidor en `opencode.json`), siguiendo la referencia del repo que
  pasó el usuario (`markshenouda/opencode-blender`).
- [ ] **Nivel 1 cosa por cosa:** "hasta que no te dé el OK no podrás
  pasar al siguiente nivel" → **la S04 no empieza** hasta que el usuario
  apruebe la mejora del nivel 1; él pasará la lista de puntos.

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

## Ampliación · plan A+B (25-12) — ✅

Dos pasos encargados al agente ("realiza los 2 pasos tu"), cerrados
el 25-12 (resumen completo en `docs/progreso.md`):

- [x] **A · acabado:** sombreado suave y color real en el nodo de los 5
      materiales; `Ref_*` excluidos del GLB.
- [x] **Pose:** brazos a ~18° (decisión del usuario: la guía los abre
      solo para ver detalles) + giro 180° a −Y (si no, en el juego
      correría hacia atrás).
- [x] **B · esqueleto y animaciones:** `herramientas/personaje_rig_v2.py`
      (nuevo) con 20 huesos, pesos por pieza y las 8 animaciones
      aprobadas importadas del rig viejo con espejo de giros Y/Z (el
      modelo nuevo es espejo del viejo: izquierda en +X).
- [x] **GLB exportado y verificado:** `public/modelos/tavi.glb` →
      447 KB, 22 mallas, 1 skin, 8 clips con los nombres de `ClipTavi`
      y duraciones exactas; poses miradas en Blender; en juego:
      `captura.png` mirada + animación comprobada por diff de píxeles
      (`_verificar-animacion.mjs`); checks en verde (155 pruebas).
- [x] Escena guardada en `herramientas/tavi.blend`; copia del GLB
      anterior en `herramientas/tavi.glb.bak`.

**Cierre del paso C (25-12 noche), aprobado por el usuario** (respondió
"opción 1" + 4 puntos más: manos, botas, cuello, trenza):

- [x] **Cabeza:** capucha **abierta** (15 caras fuera) y **cara**
      montada (ojos con blanco/iris/brillo, cejas, nariz, boca,
      mejillas) unida a `Tavi_Cabeza`; **cuello más bajo** (cabeza +
      capucha + trenza bajan 8 cm).
- [x] **Trenza al lado izquierdo** (espejo en X) y **recolocada** como
      en las referencias: sale de debajo de la capucha, pasa por
      detrás del cuello en el hueco y cae por delante sobre el pecho
      izquierdo (antes: palo recto flotando en diagonal por la
      espalda). La sección alta se metió dentro de la cabeza para que
      no cruce por encima de la capucha en el perfil.
- [x] **Manos humanas:** palma biselada + 4 dedos + pulgar (antes:
      esferas cuadradas).
- [x] **Botas:** caña + pie redondeado + suela + vuelta doblada +
      hebilla (antes: cubos de 8 vértices).
- [x] Guion nuevo `herramientas/personaje_pulido.py` (idempotente) +
      rig re-ejecutado con `personaje_rig_v2.py` + GLB reexportado:
      **720 KB · 22 mallas · 1 skin · 8 clips**; 15.249 triángulos
      (presupuesto: 8.000-15.000).
- [x] Posas miradas en Blender (caminar, victoria, frente, espalda,
      perfil) + captura del juego sin errores + animación en juego por
      diff de píxeles + todos los checks en verde.
- [x] **Pendiente solo de ojos del usuario:** mirar
      `capturas/captura.png` (la herramienta de imágenes de la sesión
      devolvía adjuntos equivocados; se verificó por muestreo de
      píxeles en su lugar).

## Cómo probarlo

- [x] `typecheck`, `lint`, `format:check`, `pruebas` (140), `build` en
       verde (24-12) y `captura` **mirada** (sin errores en consola).
- [x] La comparación se ve claramente y el usuario elige (Tavi, 23-12).
- [x] El modelo en juego: escala correcta (1,70 m), orientación (mira a
      donde corre), animación reproduciéndose (usuario: "tavi se mueve
      bien") y sin errores en consola.

## Criterios para darla por terminada

- [ ] Hay al menos **un personaje humano cartoon** en la escena (o la
      elección del usuario hecha y anotada si se parte en dos sesiones).
- [ ] El GLB no depende de rutas rotas y entra por `GLTFLoader`.
- [ ] Docs y checklist al día.

## Resumen (al cerrar)

*(pendiente)*
