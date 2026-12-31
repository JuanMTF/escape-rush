# Progreso del proyecto

> Fichero vivo: se actualiza **al empezar y al cerrar** cada sesión.
> Regla de oro: **no se dice "buenas noches" con nada a medias** (ADR-0004).

---

## Estado actual

- **Fecha:** 2026-12-30 (miércoles) · **madrugada**
- **Sesión:** **S04 · Obstáculos que se mueven + caídas y muerte/vidas**
  → **✅ en verde** (hecha el 27-12; decisiones tomadas por el usuario
  por el chat → **D035/ADR-0025**). Falta solo la **jugada manual** de
  Juan en el navegador (caer, morir bajo roca, empuje, losa,
  coyote/buffer).
- **También hoy (30-12):** **bug #157 corregido** («el personaje vuela
  al subir la fuente»: el salto se re-disparaba cada fotograma →
  `MomentoSalto` + gravedad al subir rozando) y **ensanche/redondeo
  #165/#166**: huellas **0,35** (`ANCHOS` 8,1→4,6, GLB regenerado),
  losa/tazón/columna pasan a **cilindro** y toda la colisión va **4 cm
  por dentro del dibujo** (nunca se pisa aire invisible);
  `huellaMinimaAutostep` sube a **0,15** — resumen del cierre abajo.
- **También hoy:** ajuste de las piedras que caen (**enmienda D027**,
  sortean Z ±2,5 m), **fuente maya** (P2) modelada por guion y colocada
  sobre la losa resbaladiza, y **fuente trepable** a petición de Juan
  (#152 → **D036/ADR-0026**: dibujo y colisión separados; 6 escalones
  de 0,275 m que se suben solos) — ver resumen de S04 abajo.
- **También hoy (30-12):** **puestos + NPCs colocados (#159)**: las
  24 cajas del blockout pasan a **6 `puestos.glb`** (colisión = envoltura
  exacta 1,15 × 2,275 × 2,275, frentes al centro de la plaza) + **4
  `npc-1..4.glb`** en `soloDibujo` con las coordenadas que midió @casa;
  4 tests nuevos (210 en total). Ver cierre abajo.
- **También hoy (30-12, tarde):** **NPCs con cara, pelo, sombrero y
  paseo aleatorio (#181, «1A 2A pero mira si puedes poner un sombrero o
  pelo»)**: los 4 GLB se regeneraron desde Tavi con `herramientas/npcs-tavi.py`
  (8 clips cada uno; sombrero en npc-1 y npc-3, pelo recoloreado en los
  4) y ahora **pasean** entre waypoints con `Dado`+semilla (módulo nuevo
  `src/mapa/paseo.ts`, lógica pura); **222 tests** (+12). Ver cierre abajo.
- **Siguiente sesión:** **S05 · Reglas + pruebas Vitest**.
- **Checks de hoy (27-12, 29-12 y 30-12), todos en verde:** `typecheck` ✅ ·
  `lint` ✅ · `format:check` ✅ · `pruebas` ✅ (**222**, +55 nuevas) ·
  `build` ✅ · `captura` ✅ **mirada** (HUD «Vidas: 3», `captura-mercado.png`
  con los 6 puestos nuevos y `captura-npcs.png` con los 4 NPCs en la
  plaza, sin errores en consola).
- **Paso C de Tavi (25-12 noche), hecho por el agente con el visto
  bueno del usuario** (respondió "opción 1" + 4 puntos más), guion nuevo
  `herramientas/personaje_pulido.py` (idempotente) y rig re-ejecutado
  con `personaje_rig_v2.py`:
  1. **Cuello más bajo:** cabeza + capucha + trenza bajan 8 cm.
  2. **Capucha abierta + cara:** 15 caras frontales fuera; ojos con
     blanco/iris/brillo, cejas, nariz, boca y mejillas, unidos a
     `Tavi_Cabeza` (la tabla de piezas del rig no cambia).
  3. **Manos humanas:** las esferas pasan a palma biselada + 4 dedos +
     pulgar (mismo nombre de pieza, mismos huesos).
  4. **Botas de verdad:** el cubo de 8 vértices pasa a caña + pie
     redondeado + suela + vuelta doblada + hebilla dorada.
  5. **Trenza:** al lado IZQUIERDO (espejo en X) y **recolocada por un
     recorrido de 3 puntos** — sale de debajo de la capucha, pasa por
     detrás del cuello en el hueco y cae por delante sobre el pecho
     izquierdo, como en las tres referencias (antes era un palo recto
     que flotaba en diagonal por la espalda). La sección alta se metió
     dentro de la cabeza para que no cruce visible por encima de la
     capucha en el perfil.
  6. **Presupuesto:** 15.249 triángulos (tope del objetivo
     8.000-15.000, la cara concentra el peso); 7.733 vértices.
- **GLB final (25-12):** `public/modelos/tavi.glb` → **720 KB · 22
  mallas · 43 nodos · 9 materiales · 1 skin · 8 clips** con los
  nombres de `ClipTavi`. Copias: `tavi.glb.bak.1` (original 588 KB),
  `tavi.glb.bak` (versión A+B), `tavi.blend.bak` (escena antes del
  recolocar trenza); escena viva guardada en `herramientas/tavi.blend`.
- **Verificación visual (25-12):** posas miradas en Blender (caminar,
  victoria, frente, espalda, perfil) — cara visible, trenza en su
  sitio por los tres lados, botas y dedos correctos, sin rendijas.
- **Aviso de herramienta (25-12, ampliado por la noche):** la lectura
  de imágenes está **rota en esta sesión** — `read` Y
  `look(image=...)` devuelven adjuntos equivocados (fotos de la cola
  de renders antiguos; ni siquiera la imagen roja de prueba llegó).
  Se intentó por los dos canales y con ficheros nuevos (10+ intentos).
  **Mientras falle:** verificar por muestreo de píxeles
  (`muestrear-png.mjs`) y pedir al usuario que mire el fichero. Los
  renders de Blender SÍ llegaron a mitad de sesión (cara, cuerpo,
  posas, referencias), así que las posas del modelo están vistas.
- **Instalador OpenCode entregado (25-12):**
  `herramientas/instalador-opencode-escape-rush.zip` (un clic, sin
  secretos; guion `_empaquetar.ps1` para regenerarlo).
- **Scripts restaurados de git (25-12):** estaban borrados del disco
  sin commitear; `git checkout -- herramientas/` recuperó
  `captura.mjs`, `personaje_rig.py`, `personaje_tavi.py`,
  `personaje_textura.py`, etc. (el `npm run captura` no funcionaba).
- **Blender MCP (24-12):** montado y probado — **D031/ADR-0021**;
  Blender 5.1.2 portable + add-on `blender_mcp` + servidor `blender` en
  `opencode.json`; comprobado `get_addon_status`, `execute_blender_code`
  y `look` (viewport en directo). Para modelar hay que tener Blender 5.1
  abierto.
- **Diseño:** `diseno.md` **APROBADO** por el usuario (2026-12-16).
- **Decisiones abiertas (no bloquean):** D001 (nombre), D002 (modo),
  D006 (estatuas), D007 (cooperación), D008 (táctil), D009 (red),
  D011 (cámara/texturas por jugador). **D030 (personaje Tavi) añadida
  2026-12-24 con ADR-0020 — ya ejecutada (GLB en juego 25-12)** y
  **D031 (Blender MCP) con ADR-0021**.
- **git en marcha (2026-12-18):** repo público `JuanMTF/escape-rush`,
  rama `main`. Flujo acordado y anotado como **D021/ADR-0011**: el agente
  propone el commit (mensaje + ficheros) y el usuario lo revisa y aprueba
  antes de hacer commit/push. **Nada se sube sin su aprobación.**
- **Aviso del usuario (2026-12-17):** el lunes 22-12 podrá configurar un
  **segundo OpenCode de ayuda en el trabajo**; revisar este fichero antes
  de empezar para no pisarnos.
- **Primer día con código:** los cuatro checks en verde
  (`typecheck`, `pruebas`, `build`, `captura` **mirada**).
- **S02 (2026-12-18):** módulo `src/mapa/` completo (datos → validación →
  cargador), nivel 1 blockout de ~190 m con lobby-mercado, tramos 1-2,
  sala del puzle y meta provisional; cámara de vuelo libre; **35 pruebas**
  (24 nuevas, incluidas las de escala del jugador); ADR-0011 y ADR-0012.
- **S03 (2026-12-23):** entrada → intención → movimiento con Rapier,
  cámara dual con ajustes, vista de revisión por URL; **140 pruebas**;
  ADR-0018 (Rapier adelantado) y ADR-0019 (cámara).
- **Ficheros tocados hoy (S03b, 25-12), unión de las dos ramas:**
  `herramientas/personaje_comparacion.py`, `personaje_tavi.py`,
  `personaje_textura.py`, `personaje_rig.py` (nuevos),
  `personaje_rig_v2.py`, `personaje_pulido.py`, `personaje_glb.py`,
  `captura.mjs` (modos `tavi` y `corriendo`), `public/modelos/tavi.glb`
  y `tavi-textura.png` (regenerados), `src/jugador/` (`vista.ts`
  reescrito, `animaciones.ts` nuevo), `src/main.ts`, `src/config.ts`
  (4 números nuevos), `pruebas/animaciones.test.ts` (nuevo),
  `capturas/tavi-*.png` y `captura-{tavi,correr,corriendo}.png`
  (nuevos), **`opencode.json` (nuevo, servidor MCP)**, `.prettierrc`
  (`endOfLine: auto`), `.gitignore` (ignora `__pycache__/` y
  `*.blend1`), `docs/` (sesión S03b, plan, este progreso, decisiones
  D030/D031, ADR-0020/0021). Borrado el temporal
  `herramientas/_ver_tavi.py`.
- **Revisión de la mañana (25-12):** los 6 checks repetidos en verde;
  las rocas "flotando" de la captura eran las piedras del
  `cicloVertical` esperando arriba (no un fallo). `format:check` fallaba
  en 49 ficheros por EOL: git había pasado los ficheros a CRLF y
  Prettier pedía LF → arreglo acordado con el usuario:
  **`"endOfLine": "auto"` en `.prettierrc`** (+ `opencode.json`
  formateado; sigue sin seguimiento en git).

## Estado de las sesiones

| Sesión | Tema | Estado |
|---|---|---|
| S00 | Cierre de alcance y docs | ✅ |
| S01 | Proyecto montado + escena + captura | ✅ |
| S02 | Blockout del nivel 1 (templo) | ✅ |
| S03 | Personaje, controles, cámara dual | ✅ |
| S03b | Personaje cartoon: Tavi a GLB | 🔄 en curso (GLB ✅; ampliación: formas de Tavi + nivel 1) |
| S04 | Obstáculos que se mueven + caídas y muerte/vidas | ✅ (falta jugada manual) |
| S05 | Reglas + pruebas Vitest | ⬜ pendiente |
| S06 | Rivales de prueba + marcador | ⬜ pendiente |
| S07 | Integración sesión 4 completa + docs | ⬜ pendiente |
| S08 | Menús e interfaz | ⬜ pendiente |
| S09 | Trampas y caídas | ⬜ pendiente |
| S10 | Sala con puzle (estatuas) | ⬜ pendiente |
| S11 | Amenaza: agua que sube | ⬜ pendiente |
| S12 | Nivel 1 completo (~20 min) | ⬜ pendiente |
| S13 | Táctil / móvil | ⬜ pendiente |
| S14 | Rendimiento 60 fps | ⬜ pendiente |
| S15 | Red: sala con 2 clientes (opcional) | ⬜ pendiente |
| S16 | Pulido y documentación | ⬜ pendiente |
| S17 | Revisión final (07-01) | ⬜ pendiente |

Estados: ⬜ pendiente · 🔄 en curso · ✅ hecha · ⚠️ con cosas abiertas.

---

## Revisión de la mañana (antes de empezar)

- [x] Leer este fichero y la última checklist de `sesiones/` (24-12).
- [x] Mirar los **avisos del usuario** desde la última sesión (24-12:
       sin avisos nuevos; sí la orden de cerrar todo antes de seguir).
- [x] Comprobar que los checks del cierre anterior siguen en verde
      (`typecheck`, `pruebas`, `build`) — **a veces hay que repetir**:
      verificar antes de dar por bueno o por roto lo de ayer → **24-12:
      los 6 checks repetidos, todos en verde**.
- [x] Si algo quedó a medias, es lo **primero** de hoy; avisar si no se
      puede retomar → 24-12: lo primero fue arreglar los **pesos del
      rig** (cara que desaparecía y mancha negra en las posas), ya
      resuelto y con las 9 fotos miradas.

## Check de cierre de jornada (antes de "buenas noches")

- [x] La sesión actual está marcada en su checklist (`sesiones/`) →
      S04: **cerrada hoy (2026-12-27)**, ver resumen abajo y en
      `sesion-04-fisicas-rapier.md`.
- [x] `npm run typecheck` pasa → **verde**.
- [x] `npm run pruebas` pasa → **verde**: **192 pruebas** (13 ficheros).
- [x] `npm run build` pasa → **verde** (aviso de tamaño de chunk por
      three.js + Rapier, pendiente de mirar en S14).
- [x] `npm run lint` pasa → **verde** (ESLint + typescript-eslint, D015).
- [x] `npm run format:check` pasa → **verde** (Prettier, D015).
- [x] `npm run captura` **mirada** → **verde**: `captura.png` con el
      HUD «Vidas: 3», personaje en el disco de salida, rocas del
      `cicloVertical` en su sitio y **sin errores en consola**.
- [x] Sin `any`, sin `@ts-ignore`, sin logs, sin código duplicado →
      `typecheck` estricto en verde y código revisado.
- [x] `docs/progreso.md` refleja el estado real de hoy.
- [x] Si algo quedó pendiente: está escrito **qué falta y el siguiente
      paso exacto**, y se avisa al usuario → **jugada manual** de la S04
      en el navegador; **figuras de escala** del blockout (ADR-0012);
      **recorte de cámara con rayo** (propuesto para S07); integración
      de `puestos.glb` + `npc-1..4.glb` (esperando coordenadas de
      @casa). **Commits y push: los hace el usuario** (D021); la
      propuesta con la lista de ficheros se le entrega al cerrar.
- [x] Decisiones nuevas → `decisiones.md` + ADR → **D035/ADR-0025**
      (reglas de peligro de la S04, respondidas por el usuario por el
      chat: «1 si 2 si 3 si»).

> **A partir de hoy las cuatro casillas de checks son obligatorias** en cada
> cierre (typecheck, pruebas, build, captura).

---

## Registro de sesiones (resumen)

### S00 · 2026-12-16 · Cierre de alcance — ✅
- **Hecho:** `docs/` completo (diseno **aprobado**, decisiones D001-D014,
  ADRs 0001-0004, plan hasta el 07-01, este progreso, prompts y sesiones
  S00-S07), nota de estado en las guías, pausa de Chispa anotada en su
  AGENTS.md y carpetas de `src/` creadas para la S01.
- **Pendiente:** decisiones D001, D002, D006, D007, D008, D009, D011
  (ninguna bloquea la S01).
- **Próxima sesión:** S01 — montar el proyecto (vie 18-12).

### S01 · 2026-12-17 · Proyecto montado + escena + captura — ✅
- **Hecho:** `package.json`, `tsconfig` estricto, `vite.config.ts` con
  `base: "./"` e `index.html`; dependencias instaladas (three, @types/three,
  rapier, vitest, puppeteer); carpetas de `src/` completas; `src/config.ts`;
  escena base (renderer, cámara, sol con sombras, suelo, disco de salida);
  bucle a paso fijo 1/60 s con lógica pura separada; primera prueba
  automática (4 verdes) y `herramientas/captura.mjs`.
- **Checks:** `typecheck` ✅ · `pruebas` ✅ (4) · `build` ✅ ·
  `captura` ✅ **mirada** (escena visible, sin errores en consola).
- **Pendiente:** ninguna de la sesión. Decisiones abiertas D001, D002,
  D006-D009, D011 (no bloquean). Rapier instalado sin usar (S04).
- **Próxima sesión:** S02 — esquema a mano y blockout del nivel 1 (templo).

### S02 · 2026-12-18 · Blockout del nivel 1 (templo) — ✅
- **Hecho:** módulo `src/mapa/` en capas (tipos/trayectorias/auxiliares/
  paleta puros → `nivel-1.ts` solo datos → `validacion.ts` → `cargador.ts`
  + `marcadores.ts`); nivel 1 blockout de ~190 m (lobby-mercado con pilono
  y 6 puestos, tramo 1 con ropa/caídas/animal, tramo 2 con piedras/losa/
  manadas, sala con 3 pedestales, meta provisional, pirámide maya);
  cámara de vuelo libre + rótulo de ayuda; `config.ts` ampliado y
  `escena.ts` parametrizado por el centro de sombra del nivel.
- **Checks:** `typecheck` ✅ · `pruebas` ✅ (35) · `build` ✅ ·
  `lint` ✅ · `format` ✅ · `captura` ✅ **mirada**.
- **Arreglos que salieron de verificar:** validación rechazaba el campo
  `movimiento` de los obstáculos; ciclo de caída que no cerraba por coma
  flotante; ropa tendida infranqueable (12 m a 2 m de alto) → 7 m con
  carril de 4 m y cinta a 1,4 m; pilono flotando sobre el hueco → z=−10;
  animales reposando dentro de los muros → recorrido recortado.
- **Pendiente:** recorrido a mano en el navegador (`npm run dev`);
  tramos 3-4 y agua (D005) para S09-S12. Commits y push **los hace el
  usuario** (D021) con la propuesta entregada al cerrar.
- **Próxima sesión:** S03 — personaje, controles y cámara dual (dom 20-12).

*(Irá copiando aquí un resumen por sesión: hecho, pendiente, pruebas.)*

### 2026-12-21 · Bloques de contenido del nivel 1 — ✅
- **Hecho (5 bloques cerrados en un plan de 5 pasos):**
  1. **Relleno de la calle**: 15 piezas nuevas en `NATURALEZA`
     (barriles/arbustos/rocas en lobby y tramos 1-2) respetando las
     zonas prohibidas.
  2. **Checkpoints = cilindros de niebla** de 4 m (`materialNiebla`
     compartido) que el jugador cruza (petición: "niebla de colores de
     arriba a bajo... que lo cruzas").
  3. **Hueco roto** en el fondo de la sala: muro troceado, dintel
     dentado de 4 tramos + piedras sueltas + escombros, ventana central
     fuera, y nuevo tipo **`Paso`** en los datos que la validación
     respeta (sin él, vuelve el error `borde sin muro`: la regla no se
     relajó).
  4. **Checkpoint z=108** (mitad del tramo 2) + **flecha verde
     parpadeante** a +Z delante de la salida (`parpadeoEn` pura en
     `trayectorias.ts`, cableada en `animar()`).
  5. **Cierre**: 4 fotos miradas (`2026-12-21-{lobby,tramo2,hueco,
     flecha}.png`), docs D023-D027 + ADR-0013..0017 + enmienda D020.
- **Checks:** `typecheck` ✅ · `pruebas` ✅ (69) · `build` ✅ ·
  `captura` ✅ **mirada** (4 fotos).
- **Cambio de regla de marcas:** ya no existe el tipo `'meta'` (el
  disco blanco se quitó): la meta es el hueco roto, marcado por el
  `checkpoint-final`. `comprobarMarcas` exige ahora 1 salida + ≥1
  checkpoint con el más lejano lejos de la salida.
- **Pendiente:** recorrido a mano en el navegador; tramos 3-4 y agua
  (D005) para S09-S12; transición real al nivel 2 en S12.
  **Commits y push: los hace el usuario** (D021).
- **Herramientas:** se borraron los temporales `_ver-glb.mjs`,
  `_ver-color.mjs`, `_prueba-texto.py`; **se mantienen** `mirar-png.mjs`
  y `muestrear-png.mjs` (decisión del usuario 2026-12-21).
- **Próxima sesión:** S03 — personaje, controles y cámara dual.

### S03 · 2026-12-20 a 2026-12-23 · Personaje, controles y cámara dual — ✅
- **Hecho:** pipeline **entrada → intención → movimiento**:
  `jugador/entrada.ts` (teclado + ratón → `Entrada`), `jugador/
  controlador.ts` (intención → movimiento con Rapier: cápsula + character
  controller; velocidad y giro en funciones puras), `fisica/{mundo,
  colisiones}.ts` (mundo con gravedad y colisiones estáticas puras desde
  los datos del nivel), `jugador/vista.ts` (cápsula provisional con
  franja y nariz), `escena/camara-jugador.ts` (tercera con lerp / primera
  en los ojos, **Q/E + ratón**, seguimiento opcional), `escena/modos.ts`
  (**V** = vista libre), `escena/vista-revision.ts` (posición fija por
  URL para las capturas), `ui/ajustes.ts` (botones «Cámara» y «Seguir»),
  `ui/ayuda-jugador.ts` y `herramientas/captura.mjs` con los modos
  `primera` y `mercado`.
- **Arreglo de contenido (petición del usuario):** la **juguetería**
  quedaba tapada por un puesto → movida a `z = −27` y toldos de puestos
  de 3,2 a 2,6 m, con prueba de regresión en `nivel-1.test.ts`.
- **Cámara (D029/ADR-0019, aprobada):** giro con ratón y **Q/E**;
  «Seguir» **opcional en los dos modos** y **arrancando en «no»** (en
  tercera el giro automático marea); si hay mano en la cámara, manda
  ella.
- **Físicas (D028/ADR-0018, aprobada):** Rapier se adelantó a S03
  (mundo + colisiones + cápsula); la S04 queda con obstáculos que se
  mueven, caídas y muerte/vidas.
- **Ajuste de sabor (2026-12-23):** velocidad del «Seguir» bajada de 6
  a **1,5 rad/s** — más lenta que las teclas Q/E (2,4), que es lo que
  pidió el usuario: "marea y te lleva donde no quieres".
- **Checks:** `typecheck` ✅ · `lint` ✅ · `format:check` ✅ ·
  `pruebas` ✅ (**140**, 10 ficheros) · `build` ✅ · `captura` ✅
  **mirada** (tercera, primera y mercado).
- **Pendiente:** recorte de cámara con rayo (S04/S07); **quitar las
  figuras de escala** cuando entre el personaje real (ADR-0012);
  S04 = obstáculos que se mueven + caídas y muerte/vidas; S06 = puestos
  girados + mercancías; S06-S07 = personajes de relleno; fuente en la
  `losa-resbaladiza`. **Commits y push: los hace el usuario** (D021)
  con la propuesta entregada al cerrar.
- **Próxima sesión:** S04 — obstáculos sólidos + caídas y muerte/vidas.

### S03b · 2026-12-23 a 2026-12-25 · Personaje cartoon (Tavi) — ✅
- **Hecho:** comparación de dos candidatos → **Tavi** aprobado →
  modelo detallado, UVs, textura 1024² horneada, contorno por casco
  invertido (14.460 triángulos), rig de 20 huesos con pesos por pieza y
  8 animaciones procedurales (9 posas miradas). **25-12:**
  `herramientas/personaje_glb.py` → **`public/modelos/tavi.glb`**
  (1,16 MB, textura embebida, 8 animaciones verificadas reimportando el
  GLB); `jugador/vista.ts` lo carga con `GLTFLoader` + `AnimationMixer`
  (foto con los pies en el suelo y escala a 1,70 m medida en el juego),
  elige pose con `jugador/animaciones.ts` (lógica pura) y avanza con el
  dt real; respaldo a la cápsula si el GLB falta (aviso, no error).
  Nuevo modo `npm run captura -- corriendo`.
- **Checks:** `typecheck` ✅ · `lint` ✅ · `format:check` ✅ ·
  `pruebas` ✅ (**148**, 11 ficheros) · `build` ✅ · `captura` ✅
  **mirada** (2 fotos: reposo en el disco, zancada por la calle).
- **Arreglos que salieron de verificar:** el `read_factory_settings` de
  Blender 5.1 dejaba el Cube de arranque y la medición salía de una
  caja de 2 m (limpieza a mano); la primera foto `corriendo` salía en
  reposo por soltar la W 0,25 s antes (la deceleración frena en ese
  tiempo); `format:check` roto por EOL CRLF/LF → `endOfLine: auto`.
- **Pendiente:** S04 = obstáculos que se mueven + caídas y muerte/vidas;
  recorte de cámara con rayo (S04/S07); **quitar las figuras de escala**
  del blockout (el personaje real ya entró: toca en S04, ADR-0012);
  cablear las transiciones con `aterrizar`, `interactuar` y `victoria`
  (ya exportadas en el GLB, sin usar).
  **Commits y push: los hace el usuario** (D021).
- **Próxima sesión:** S04 — obstáculos que se mueven + caídas y
  muerte/vidas.

### 2026-12-25 · Rig de Tavi (plan A+B) + instalador — ✅
- **Instalador OpenCode (entregado):** `herramientas/
  instalador-opencode-escape-rush.zip` — un clic, sin secretos, la
  clave de `simarro` se pide al final; `_empaquetar.ps1` lo regenera.
- **Plan A+B de Tavi (cerrado, todo hecho por el agente):**
  1. **A · acabado:** sombreado suave (60°) en las 22 piezas; color
     real copiado al nodo `Base Color` de los 5 materiales `Isabela_*`
     (estaba gris: en el juego habría salido todo blanco); `Ref_Frente`
     y `Ref_Perfil` quedan fuera del GLB (la exportación es por
     selección).
  2. **Pose:** brazos bajados de la T a ~18° del cuerpo (el usuario
     resolvió: la guía los abre "para ver más detalles", no es la pose
     del juego) + **giro 180°** para que Tavi mire a −Y (el modelo MCP
     miraba a +Y: en el juego habría corrido hacia atrás; −Y en Blender
     es +Z en glTF, como espera `vista.ts`).
  3. **B · rig:** `herramientas/personaje_rig_v2.py` (nuevo) —
     esqueleto de 20 huesos con las medidas reales de las piezas ya
     reposadas, pesos por pieza (el torso reparte por altura con
     `interpolar()` del rig aprobado) y las **8 animaciones aprobadas**
     reutilizadas por importación de `personaje_rig.py` (D014), con
     `colocar` envuelto en espejo (x→−x) porque el modelo nuevo tiene
     la izquierda en +X y el viejo en −X: sin el espejo, los brazos que
     se abren se cruzarían sobre el cuerpo.
  4. **Exportación:** `public/modelos/tavi.glb` → **447 KB · 22
     mallas · 1 skin · 8 clips** (`reposo` 2 s, `caminar` 1 s,
     `correr` 0,67 s…), 60 canales por clip (20 huesos × 3), nombres
     idénticos a `ClipTavi`. Copia de seguridad: `herramientas/
     tavi.glb.bak`; escena guardada: `herramientas/tavi.blend`.
- **Verificación (mirada de verdad):** poses de `caminar` y `victoria`
  renderizadas en Blender (zancada correcta, brazos arriba sin
  cruzarse); `captura.png` del juego con el modelo nuevo (orientación,
  brazos colgando, colores, sombra, sin errores de consola); animación
  **en el juego** comprobada por diff de píxeles entre dos fotos 600 ms
  aparte (`_verificar-animacion.mjs`). `typecheck` ✅ · `lint` ✅ ·
  `format:check` ✅ · `pruebas` ✅ (155) · `build` ✅.
- **Herramienta nueva:** `herramientas/_verificar-animacion.mjs`
  (doble captura + veredicto). Nota: la lectura de imágenes con `read`
  falló hoy (adjuntos mezclados); se usó `look(image=...)` del MCP.
- **Pendiente (pregunta al usuario, no se toca sin su OK):** la
  **cabeza de Tavi** — capucha cerrada sin cara y trenza en el lado
  derecho (las referencias la llevan izquierda). También quedó
  restaurado de git lo que se había borrado sin commitear
  (`captura.mjs`, `personaje_*.py`…).
- **Commits y push: los hace el usuario** (D021) — propuesta de
  ficheros al cerrar.
- **Próxima sesión:** acabar la cabeza de Tavi si el usuario lo aprueba
  → después revisión del nivel 1 → S04.

### S04 · 2026-12-27 · Obstáculos que se mueven + caídas y muerte/vidas — ✅
- **Decisiones (por el chat, «1 si 2 si 3 si»):** caer = **1 vida +
  último checkpoint**; sin vidas = **vuelta a la salida** con el
  cronómetro corriendo; **coyote time + buffer**; **rocas que caen
  matan**, lo que cruza empuja, la losa resbala → **D035/ADR-0025**.
- **Hecho:**
  1. `partida/estado.ts` (vidas, checkpoints en el plano XZ, caídas) y
     `partida/peligros.ts` (AABB del obstáculo **movido**, toque exacto
     de cápsula-caja, reacción por tipo, `esResbaladiza`) — puras.
  2. `fisica/obstaculos.ts`: cuerpo **cinemático de posición** por
     obstáculo, sincronizado con `posicionEn()` antes de
     `mundo.avanzar(dt)` (misma función que los dibuja).
  3. `controlador.ts`: `puedeSaltar` + `siguientesRelojes` (coyote 0,1 s
     + buffer 0,1 s; un salto gasta el coyote → sin doble salto),
     `empujar` (choque con lo que cruza) y `reubicar` (reaparición).
  4. `main.ts`: `resolverPeligros()` y `perderVida()` en el paso fijo +
     HUD de vidas y avisos (`ui/hud.ts`) + aceleración reducida sobre
     la losa (campo `resbaladiza` en `Caja`, marcado en `nivel-1.ts`).
- **Checks:** `typecheck` ✅ · `lint` ✅ · `format:check` ✅ ·
  `pruebas` ✅ (**192**, +37) · `build` ✅ · `captura` ✅ **mirada**
  (HUD «Vidas: 3», sin errores en consola).
- **Arreglos que salieron de verificar:** `construirNivel` devuelve lo
  dibujado, no los datos → las físicas y las reglas leen de
  `datosNivel` (el nivel sorteado) para no desincronizar el `desfase`;
  TS no recuerda el chequeo de `marcaSalida` dentro de otra función →
  constante ya comprobada `posicionSalida`.
- **Pendiente:** jugada manual de Juan (caer, roca, empuje, losa,
  coyote/buffer); **figuras de escala** del blockout (ADR-0012);
  **recorte de cámara con rayo** (propuesto S07); integración de
  `puestos.glb` + `npc-1..4.glb` (esperando coordenadas de @casa).
  **Commits y push: los hace el usuario** (D021).
- **Ajuste tras probarlo (petición de Juan por el chat, #136-#138):**
  las piedras que caen **cambian de sitio en cada pasada** —
  `sortearAzar` sortea además la base en **Z (±2,5 m**, `RANGO_CAIDA`;
  la X no se toca para no salir de la calle) y la **sombra de aviso le
  sigue** (**enmienda D027**); las piedras siguen **visibles** mientras
  esperan arriba («es un entrenamiento»). Comprobado de nuevo:
  `typecheck` ✅ · `lint` ✅ · `format:check` ✅ · `pruebas` ✅
  (**195**, +3) · `build` ✅ · `captura` ✅ **mirada** (sin errores en
  consola).
- **Fuente maya (P2 del reparto D034, petición de Juan #140/#142):**
  modelada con Blender 4.5 **por guion** (`herramientas/fuente-maya.py`,
  sin addon): pirámide escalonada + tazón circular con agua turquesa
  (cenote) + columna con manantial → `public/modelos/fuente.glb`
  (100 KB), dada de alta en el catálogo (`modelos.ts`) y colocada
  **sobre la losa resbaladiza** en `nivel-1.ts` (6,2 m de base, apoyada
  en y = 0,15). Renders de revisión (`fuente-render.py`, Cycles):
  `capturas/fuente-01/02/03` **mirados**. Arreglos que salieron de
  mirar: **z-fighting** en las grecas (caras coplánas → manchas
  negras) y **EEVEE en blanco sin GPU** → renders con Cycles +
  `view_transform: Standard`. Nueva vista de captura
  `npm run captura -- fuente` (`herramientas/captura.mjs`; antes solo
  existía la de `mercado`).
  **Pregunta abierta en el chat (#146):** si el agua de la fuente debe
  añadir charco resbaladizo propio (propuesta: no, la losa ya resbala
  entera).
- **Fuente trepable (29-12, petición de Juan #148/#152 → D036):** ya
  no es «una caja». La pieza visible pasó a **`soloDibujo`** y su
  colisión son **11 cajas `soloColision`** invisibles que copian el
  GLB (flags nuevos en `tipos.ts`; `colisiones.ts` filtra y
  `cargador.ts` salta; `validarNivel` rechaza los dos a la vez). El
  modelo se regeneró con **6 escalones de 0,275 m** (huella 0,29 m ≤
  `saltoAutomatico` 0,3 → la cápsula los sube sola con autostep y al
  bordearlos **te caes**) y el tazón se corta a la altura del agua:
  **se entra y se sale nadando a pie**. Tests nuevos (escalones ≤
  autostep, flags, validación): **200 pruebas**. **Checks:**
  `typecheck` ✅ · `lint` ✅ · `format:check` ✅ · `pruebas` ✅
  (**200**, +5) · `build` ✅ · `captura` ✅ **mirada**
  (`captura-fuente.png`: pirámide sobre la losa verde, sin errores en
  consola). **Pendiente:** que Juan la suba a mano en el navegador
  (los números están probados; el tacto no).
- **Próxima sesión:** S05 — reglas + pruebas Vitest.
- **Cierre 30-12: corrección #157 + ensanche #165/#166 → en verde:**
  1. **#157 «el personaje vuela al subir la fuente» corregido:** el
     salto se re-disparaba cada fotograma al rozar los escalones
     («coheté»: `vy` clavada en 5,6). Arreglo: `MomentoSalto`
     (`enSalto`/`subiendo`), `puedeSaltar` apagado mientras hay salto,
     `RelojesSalto.enSalto` y gravedad al subir rozando. Con las
     huellas viejas, barrido empírico → `huellaMinimaAutostep` **0,07**
     (0,08-0,15 se atasca en el escalón 6; ≤0,05 rompe en el 1).
     Tests nuevos `pruebas/fuente.test.ts` (4, con Rapier + nivel real).
  2. **#165 (visto bueno de Juan): escalones ensanchados** → `ANCHOS`
     **8,1 · 7,4 · 6,7 · 6,0 · 5,3 · 4,6** (huella **0,35**), losa
     Ø **3,9** → `fuente.glb` regenerado con Blender CLI; envoltura a
     8,1 m (cabe con 0,95 m de margen sobre la losa de 10). Con más
     huella, `huellaMinimaAutostep` sube de 0,07 a **0,15** (medido:
     andando llega al agua, **2,344 ≥ 2,32**).
  3. **#166 («cajas más pequeñas» + pies):** `Caja` gana la forma
     **`cilindro`** (losa, tazón y columna: el dibujo es redondo, la
     caja cuadrada se le salía hasta 0,52 m por las esquinas →
     `ColliderDesc.cylinder` en `mundo.ts`, regla `x == z` en
     `validarNivel`) y **`MARGEN_CAJA` = 0,04**: toda la colisión de
     la fuente va 4 cm por dentro del dibujo — imposible pisar aire
     invisible. **Pies revisados:** cápsula = 1,7 exactos
     (`mitadCilindro` + 2 casquetes) y el GLB del personaje tiene las
     botas en el origen del grupo = base de la cápsula ✓.
  - **Checks:** `typecheck` ✅ · `lint` ✅ · `format:check` ✅ ·
    `pruebas` ✅ (**206/206**) · `build` ✅ · `captura` ✅ **mirada**
    (`captura-fuente.png`: 6 escalones anchos, losa y tazón redondos
    con el agua turquesa, sin errores de consola).
  - **Fallo conocido (Juan, #169):** Tavi sigue flotando un poco al
    subir la fuente — **se deja así** por ahora (prioridad: acabar la
    S05). No retocar la fuente sin una petición nueva de Juan.
- **Cierre 30-12 (tarde): puestos + NPCs del mercado (#159) → en verde:**
  1. **Sincronización:** tras los conflictos de git de casa y trabajo
     (`limpiar*.mjs`, `obj-a-glb.mjs`), los 5 GLB de @casa llegaron a
     `origin/main` (`5ea685c`) y se hicieron `pull` aquí sin perder nada.
  2. **6 puestos** sustituyen a las 24 cajas del blockout (D017): el
     GLB `puestos.glb` (20 piezas) se dibuja con `modelar(...)` y su
     colisión es la **envoltura exacta** 1,15 × 2,275 × 2,275 (constante
     `PUESTO`; ni gorda —aire invisible, #166— ni floja). **Frentes al
     centro** (izq +π/2, der −π/2, criterio de @casa en #159): al girar
     el dibujo, el fondo cae en X y el ancho en Z, así la caja (que no
     gira) sigue midiendo lo que se ve.
  3. **4 NPCs** (`npc-1..4.glb`, 1,70 m) con las coordenadas medidas
     por @casa: `soloDibujo` puro — decoración sin colisión (una caja
     detrás sería un obstáculo invisible). Ninguno toca muro, puesto,
     pilón, arbusto, barril ni figura de escala (test nuevo).
  4. **Tests:** describe nuevo «puestos y NPCs» (4 pruebas: envoltura
     exacta, orientación, flags de los NPCs y no-solape) → **210**.
     El de «tiendas tapadas» sigue en verde (el fondo del puesto baja
     de 2,6 a 2,275: menos solape, no más).
  - **Checks:** `typecheck` ✅ · `lint` ✅ · `format:check` ✅ ·
    `pruebas` ✅ (**210/210**) · `build` ✅ · `captura` ✅ **mirada**
    (`captura-mercado.png`: 6 puestos con toldo rayado y mercancía, la
    juguetería despejada entre puesto y puesto; `captura-npcs.png`:
    los 4 NPCs de pie en la plaza; sin errores de consola).
- **Cierre 30-12 (noche): NPCs con cara/pelo/sombrero + paseo (#181) → en verde:**
  1. **Opciones 1A + 2A aprobadas por Juan** («1A 2A pero mira si puedes
     poner un sombrero o pelo»): los NPCs son **variantes de Tavi** (cara,
     rig de 20 huesos y sus 8 clips) con ropa recoloreada y **pelo** de
     material propio; **npc-1 y npc-3 llevan sombrero** (los otros dos,
     pelo a la vista) para distinguirlos de un vistazo.
  2. **GLB regenerados** con `herramientas/npcs-tavi.py` (guion Blender,
     ya en verde): npc-1..4 con 8 animaciones, 1,81 m; la **icosfera
     fantasma** que inventa el importador glTF al ver una armadura se
     quita con `quitar_forma_huesos()` (no está en ningún GLB; solo
     estropeaba la medición).
  3. **Paseo aleatorio:** módulo nuevo `src/mapa/paseo.ts` (lógica pura,
     `Dado`+semilla por NPC, waypoints distintos, espera de 3 s y giro
     interpolado) + campo `paseo` en `Caja` (validado: solo en
     `soloDibujo`, ≥2 waypoints, sin `movimiento`) + 4 números en
     `config.ts`. `cargador.ts` clona con `SkeletonUtils.clone` y mezcla
     `reposo`↔`caminar` con `AnimationMixer` por NPC.
  4. **Tests:** `pruebas/paseo.test.ts` nuevo (10 pruebas: llegadas,
     sorteos sin repetición, espera, determinismo por semilla, giro
     limitado, seguridad) + 2 en `nivel-1.test.ts` (waypoints dentro del
     lobby y sin chocar con nada) → **222**.
  - **Checks:** `typecheck` ✅ · `lint` ✅ · `format:check` ✅ ·
    `pruebas` ✅ (**222/222**) · `build` ✅ · `captura` ✅ **mirada**
    (vista de la plaza: los 4 NPCs con cara, pelo y sombreros — rojo,
    dorado, morado y azul — y **paseando**: dos fotos seguidas muestran
    al morado en otra posición, con zancada; sin errores de consola).
- **Enmienda 31-12: sombrero recolocado («en la nuca», Juan):**
  `poner_sombrero` colocaba la copa en `(0, 0, tope)` —el eje del
  mundo—, pero la cabeza de Tavi mide `(0, −0,319, 1,394)`: el
  sombrero quedaba **0,32 m detrás**, en la nuca. Ahora
  `centro_de_cabeza()` devuelve las **3 coordenadas** del bbox (centro
  X, centro Y y techo Z) y ala + copa se montan ahí. Medido antes/después
  con un guion de diagnóstico (Blender) y **mirado** en el juego:
  `captura-sombrero.png` (ala de paja sobre la coronilla) y
  `captura-npcs.png` (los 4 en la plaza). GLB regenerados: npc-1..4.
- **Cierre 31-12: los NPCs ya tienen colisión («los podemos atravesar»,
  Juan):** dejaban de chocar por dos razones: eran `soloDibujo` y su
  colisión tendría que ser cinemática (se mueven). Arreglo en 5 pasos:
  1. `cargador.ts` expone `paseos` (id + el MISMO `EstadoPaseo` que
     muta al dibujar): fuente única de posición.
  2. Nuevo `src/fisica/npcs.ts`: un cuerpo cinemático por NPC (caja
     0,65 × 1,7 × 0,28) que sigue `estado.x/z` en cada paso fijo —
     espejo de `obstaculos.ts`.
  3. `colisiones.ts` excluye las cajas con `paseo` (si no, la estática
     quedaría clavada en la caja de partida).
  4. Datos y reglas: los 4 NPCs pierden `soloDibujo` (ahora se ven **y**
     chocan) y `validacion.ts` exige pieza visible y con colisión para
     todo `paseo` (ni `soloDibujo` ni `soloColision`, sin `movimiento`).
  5. `main.ts`: `crearNpcs(...)` + `npcs.sincronizar(nivel.paseos)` en
     el paso fijo, junto a `obstaculos.sincronizar`.
  - **Tests:** nuevo `pruebas/npcs.test.ts` con **Rapier de verdad**
     (2 pruebas: 4 cuerpos en su sitio; tras 20 s de paseo el
     colisionador sigue al NPC) + ajustes en `colisiones.test.ts`
     (las estáticas excluyen el paseo) y `nivel-1.test.ts` (los NPCs ya
     no son `soloDibujo`) → **225**.
  - **Checks:** `typecheck` ✅ · `lint` ✅ · `format:check` ✅ ·
    `pruebas` ✅ (**225/225**) · `build` ✅ · `captura` ✅ **mirada**
    (arranque normal, sin errores de consola; el choque real lo prueba
    Juan en el navegador).
- **Pendientes:** el **«sí»** de Juan al commit (D036 + #157 + ensanche
  + #159 + #181 + colisión de NPCs — la lista de ficheros va por el chat,
  D021; el push lo hace Juan; ojo: en el árbol hay un GLB suelto
  `public/modelos/Isabela-mejorada.glb` que NO es mío y no se incluye); `progreso-casa.md` (lo que @casa escribió en progreso.md, que Juan
  iba a adjuntar); respuesta a la orientación #164 (implementada «frentes
  al centro»; cambiarla al criterio blockout son 2 números: la rotación
  y permutar `PUESTO.ancho/fondo`).
