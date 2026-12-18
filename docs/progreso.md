# Progreso del proyecto

> Fichero vivo: se actualiza **al empezar y al cerrar** cada sesión.
> Regla de oro: **no se dice "buenas noches" con nada a medias** (ADR-0004).

---

## Estado actual

- **Fecha:** 2026-12-18 (viernes) · **al cerrar jornada**
- **Sesión:** S02 · Blockout del nivel 1 (templo) → **✅ terminada**
  (adelantada un día: la planificada era sáb 19-12)
- **Siguiente sesión:** **S03 · Personaje, controles y cámara dual**
  (dom 20-12, ver `plan-2027-01-07.md`)
- **Diseño:** `diseno.md` **APROBADO** por el usuario (2026-12-16).
- **Decisiones abiertas (no bloquean):** D001 (nombre), D002 (modo),
  D006 (estatuas), D007 (cooperación), D008 (táctil), D009 (red),
  D011 (cámara/texturas por jugador), **D022** (mapa como datos,
  `Propuesta` → necesita aprobación del usuario).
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
- **Ficheros tocados hoy (S02):** `src/config.ts`, `src/main.ts`,
  `src/escena/{escena,camara-vuelo}.ts`, `src/ui/ayuda-vuelo.ts`
  (nuevo), `src/mapa/{tipos,trayectorias,auxiliares,validacion,paleta,
  nivel-1,cargador,marcadores}.ts` (nuevos), `index.html` (rótulo de
  ayuda), `pruebas/{nivel-1,trayectorias,logica}.test.ts`,
  `capturas/captura.png`, `docs/decisiones.md` (D021-D022),
  `docs/adr/0011-*` y `0012-*` (nuevos),
  `docs/sesiones/sesion-02-*.md`, `docs/progreso.md`,
  `docs/prompts.md`; borrado `docs/Nuevo Documento de texto.txt` (vacío,
  se coló en el commit inicial).

## Estado de las sesiones

| Sesión | Tema | Estado |
|---|---|---|
| S00 | Cierre de alcance y docs | ✅ |
| S01 | Proyecto montado + escena + captura | ✅ |
| S02 | Blockout del nivel 1 (templo) | ✅ |
| S03 | Personaje, controles, cámara dual | ⬜ pendiente |
| S04 | Físicas (Rapier) | ⬜ pendiente |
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

- [ ] Leer este fichero y la última checklist de `sesiones/`.
- [ ] Mirar los **avisos del usuario** desde la última sesión.
- [ ] Comprobar que los checks del cierre anterior siguen en verde
      (`typecheck`, `pruebas`, `build`) — **a veces hay que repetir**:
      verificar antes de dar por bueno o por roto lo de ayer.
- [ ] Si algo quedó a medias, es lo **primero** de hoy; avisar si no se
      puede retomar.

## Check de cierre de jornada (antes de "buenas noches")

- [x] La sesión actual está marcada en su checklist (`sesiones/`) → S02 ✅.
- [x] `npm run typecheck` pasa → **verde**.
- [x] `npm run pruebas` pasa → **verde**: 35 pruebas (4 de la S01 + 24
      nuevas de trayectorias, validación del nivel y escala + 7 de
      configuración/lógica).
- [x] `npm run build` pasa → **verde** (aviso de tamaño de chunk por
      three.js, pendiente de mirar en S14).
- [x] `npm run captura` **mirada** → **verde**: recorrido completo con
      salida (disco amarillo + figura magenta de escala) y meta (disco
      blanco) y sala (violeta) al fondo, pirámide a la derecha, sin
      errores en consola. Varias iteraciones de cámara hasta que se leyó
      bien la escala del jugador.
- [x] `npm run lint` pasa → **verde** (ESLint + typescript-eslint, D015).
- [x] `npm run format:check` pasa → **verde** (Prettier, D015).
- [x] Sin `any`, sin `@ts-ignore`, sin logs, sin código duplicado →
      `typecheck` estricto en verde y código revisado.
- [x] `docs/progreso.md` refleja el estado real de hoy.
- [x] Si algo quedó pendiente: está escrito **qué falta y el siguiente
      paso exacto**, y se avisa al usuario → **D022 en estado Propuesta
      (falta su aprobación)**; recorrido a mano pendiente; tramos 3-4 y
      agua (D005) para S09-S12.
- [x] Decisiones nuevas → `decisiones.md` + ADR → **D021** (commits
      revisados por el usuario, ADR-0011, **aprobada**) y **D022** (mapa
      como datos con validación y figuras de escala, ADR-0012,
      **Propuesta**).
- [x] Fichero colado borrado → `docs/Nuevo Documento de texto.txt`
      (vacío, 0 líneas) eliminado.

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
- **Pendiente:** **D022 en `Propuesta`** (aprueba el usuario para
  pasarla a `Aprobada`); recorrido a mano en el navegador; tramos 3-4 y
  agua (D005) para S09-S12.
- **Próxima sesión:** S03 — personaje, controles y cámara dual (dom 20-12).

*(Irá copiando aquí un resumen por sesión: hecho, pendiente, pruebas.)*
