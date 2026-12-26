# Progreso del proyecto

> Fichero vivo: se actualiza **al empezar y al cerrar** cada sesión.
> Regla de oro: **no se dice "buenas noches" con nada a medias** (ADR-0004).

---

## Estado actual

- **Fecha:** 2026-12-25 (viernes) · **al mediodía**
- **Sesión:** **S03b · Personaje cartoon (Tavi)** → **✅ CERRADA**
  (23-12: comparación y elección; 24-12: textura, contorno, rig y
  animaciones; **25-12: `tavi.glb` exportado y cargado en el juego**,
  animándose, con respaldo a la cápsula si falta el modelo).
- **Siguiente sesión:** **S04 · Obstáculos que se mueven + caídas y
  muerte/vidas** (no empezar sin confirmar; ver `plan-2027-01-07.md`).
- **Checks de hoy (25-12), todos en verde:** `typecheck` ✅ · `lint` ✅ ·
  `format:check` ✅ · `pruebas` ✅ (148) · `build` ✅ · `captura` ✅
  **mirada** (2 fotos: `captura.png` a Tavi en el disco de salida y
  `captura-corriendo.png` en zancada por la calle; sin errores en
  consola).
- **Diseño:** `diseno.md` **APROBADO** por el usuario (2026-12-16).
- **Decisiones abiertas (no bloquean):** D001 (nombre), D002 (modo),
  D006 (estatuas), D007 (cooperación), D008 (táctil), D009 (red),
  D011 (cámara/texturas por jugador). **D030 (personaje Tavi) añadida
  2026-12-24 con ADR-0020 — ya ejecutada (GLB en juego 25-12).**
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
- **Ficheros tocados hoy (S03b, 25-12):** `herramientas/personaje_glb.py`
  (nuevo), `public/modelos/tavi.glb` y `tavi-textura.png` (regenerados),
  `src/jugador/animaciones.ts` (nuevo), `src/jugador/vista.ts` (GLB +
  mixer + respaldo), `src/main.ts` (vista asíncrona + `paso(dt)`),
  `pruebas/animaciones.test.ts` (nuevo, 8 pruebas),
  `herramientas/captura.mjs` (modo `corriendo`), `.prettierrc`
  (`endOfLine: auto`), `docs/` (sesión S03b, plan, este progreso).
  Borrado el temporal `herramientas/_ver_tavi.py`.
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
| S03b | Personaje cartoon: Tavi a GLB | ✅ |
| S04 | Obstáculos que se mueven + caídas y muerte/vidas | ⬜ pendiente |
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

- [x] La sesión actual está marcada en su checklist (`sesiones/`) → S03 ✅
      (hoy 2026-12-23: cámara dual cerrada, ver resumen abajo).
- [x] `npm run typecheck` pasa → **verde**.
- [x] `npm run pruebas` pasa → **verde**: **140 pruebas** (10 ficheros:
      entrada, cámara, controlador, colisiones, vista de revisión, nivel,
      trayectorias, azar, cargador y lógica).
- [x] `npm run build` pasa → **verde** (aviso de tamaño de chunk por
      three.js, pendiente de mirar en S14).
- [x] `npm run captura` **mirada** → **verde**: 3 fotos de hoy
      (`captura.png` tercera con «Seguir: no», `captura-primera.png`
      primera persona, `captura-mercado.png` fachada de la juguetería
      visible entre puestos). Sin errores en consola.
- [x] `npm run lint` pasa → **verde** (ESLint + typescript-eslint, D015).
- [x] `npm run format:check` pasa → **verde** (Prettier, D015).
- [x] Sin `any`, sin `@ts-ignore`, sin logs, sin código duplicado →
      `typecheck` estricto en verde y código revisado.
- [x] `docs/progreso.md` refleja el estado real de hoy.
- [x] Si algo quedó pendiente: está escrito **qué falta y el siguiente
      paso exacto**, y se avisa al usuario → recorte de cámara con rayo
      (S04/S07); S04 = obstáculos que se mueven + caídas y muerte/vidas;
      S06 = puestos girados + mercancías; S06-S07 = personajes de
      relleno; fuente en la `losa-resbaladiza`. **Commits y push: los hace
      el usuario** (D021); la propuesta con la lista de ficheros se le
      entrega al cerrar.
- [x] Decisiones nuevas → `decisiones.md` + ADR → **D028** (Rapier en
      S03, ADR-0018) y **D029** (cámara, ADR-0019) — **ambas aprobadas
      por el usuario hoy (2026-12-23)**.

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
