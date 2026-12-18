# Progreso del proyecto

> Fichero vivo: se actualiza **al empezar y al cerrar** cada sesión.
> Regla de oro: **no se dice "buenas noches" con nada a medias** (ADR-0004).

---

## Estado actual

- **Fecha:** 2026-12-17 (jueves) · **al cerrar jornada**
- **Sesión:** S01 · Proyecto montado + escena + captura → **✅ terminada**
  (hecha un día antes de lo previsto)
- **Siguiente sesión:** **S02 · Blockout del nivel 1 (templo)**
  (sábado 19-12, ver `plan-2027-01-07.md`)
- **Diseño:** `diseno.md` **APROBADO** por el usuario (2026-12-16).
- **Decisiones abiertas (no bloquean):** D001 (nombre), D002 (modo),
  D006 (estatuas), D007 (cooperación), D008 (táctil), D009 (red),
  D011 (cámara/texturas por jugador).
- **Ampliación de la tarde (misma jornada):** investigación para la S02
  (`referencias-s02.md`), **lluvia de ideas** del usuario
  (`lluvia-ideas-nivel-1.md`), vídeos del profe (`videos-curso.md`),
  guía del juego 3D (`guia-curso-juego-3d.md`) y **cinco decisiones
  nuevas D016-D020** (temática, lobby/paintball, dificultad, espera,
  obstáculos tramos 1-2) con ADR-0006 a ADR-0010 — **aprobadas por el
  usuario hoy**. Lluvia de obstáculos en `lluvia-obstaculos-nivel-1.md`.
- **Aviso del usuario (2026-12-17):** el lunes 22-12 podrá configurar
  **git** y un **segundo OpenCode de ayuda en el trabajo**; a partir de
  ahí se trabajará con git (los commits los sigue haciendo el usuario —
  norma AGENTS §10.9). **Hasta el lunes: sin git, igual que ahora.**
  Si llega esa ayuda, valorar cómo repartir tareas sin pisarnos
  (revisar este fichero antes de empezar).
- **Primer día con código:** los cuatro checks en verde
  (`typecheck`, `pruebas`, `build`, `captura` **mirada**).
- **Mejoras de la tarde (D015, ADR-0005):** ESLint + Prettier como checks,
  TypeScript 6.0.3, `noUncheckedIndexedAccess`, captura por señal de
  "listo" y dos arreglos del bucle (MDN). Todo verificado en verde.
- **Ficheros tocados hoy:** `package.json`, `tsconfig.json`,
  `vite.config.ts`, `index.html`, `src/{config,main}.ts`,
  `src/escena/{escena,bucle}.ts`, `src/partida/logica.ts`,
  `pruebas/logica.test.ts`, `herramientas/captura.mjs`,
  `eslint.config.mjs`, `.prettierrc`, `.prettierignore`,
  `docs/sesiones/sesion-01-*.md`, `docs/adr/0005-*`, `docs/decisiones.md`,
  `docs/progreso.md`, `AGENTS.md` (comandos nuevos + formato de Prettier),
  `docs/referencias-s02.md` (investigación de la S02) y
  `docs/sesiones/sesion-02-*.md` (enlace a referencias),
  `docs/lluvia-ideas-nivel-1.md` (ideas de diseño),
  `docs/videos-curso.md` (los 15 vídeos del profe + aprendizajes),
  `docs/guia-curso-juego-3d.md` (las 4 sesiones de la guía del juego 3D y
  su correspondencia con nuestro plan), `docs/adr/0006-*` a `0010-*`
  (D016-D020), `docs/sesiones/sesion-02-*.md` (decisiones marcadas) y
  `docs/lluvia-obstaculos-nivel-1.md` (investigación y lluvia de
  obstáculos del nivel 1).

## Estado de las sesiones

| Sesión | Tema | Estado |
|---|---|---|
| S00 | Cierre de alcance y docs | ✅ |
| S01 | Proyecto montado + escena + captura | ✅ |
| S02 | Blockout del nivel 1 (templo) | ⬜ pendiente |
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

- [x] La sesión actual está marcada en su checklist (`sesiones/`) → S01 ✅.
- [x] `npm run typecheck` pasa → **verde** (detectó 1 import sin usar en
      `bucle.ts`; corregido y repetido en verde).
- [x] `npm run pruebas` pasa → **verde**: 4 pruebas (`pruebas/logica.test.ts`).
- [x] `npm run build` pasa → **verde** (aviso de tamaño de chunk por
      three.js, pendiente de mirar en S14).
- [x] `npm run captura` **mirada** → **verde**: cielo, suelo, disco de salida
      y sombras visibles, sin errores en consola (2.ª captura tras arreglar
      el 404 del favicon; 3.ª tras la mejora D015, por señal de "listo").
- [x] `npm run lint` pasa → **verde** (ESLint + typescript-eslint, D015).
- [x] `npm run format:check` pasa → **verde** (Prettier, D015).
- [x] Sin `any`, sin `@ts-ignore`, sin logs, sin código duplicado →
      `typecheck` estricto en verde y código revisado.
- [x] `docs/progreso.md` refleja el estado real de hoy.
- [x] Si algo quedó pendiente: está escrito **qué falta y el siguiente
      paso exacto**, y se avisa al usuario → S02 (esquema a mano + blockout
      del templo) + decisiones D001-D011 abiertas.
- [x] Decisiones nuevas → `decisiones.md` + ADR → **D015** (herramientas de
      calidad) con su ADR-0005, añadida al cerrar la jornada.
- [x] Decisiones de la tarde → **D016-D020** (temática, lobby/paintball,
      dificultad, espera, obstáculos tramos 1-2) con ADR-0006 a ADR-0010,
      aprobadas por el usuario y reflejadas en `decisiones.md` y en la S02.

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

*(Irá copiando aquí un resumen por sesión: hecho, pendiente, pruebas.)*
