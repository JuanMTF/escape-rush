# Vídeos del curso (aulaenla nube) · índice y aplicaciones

> Recogido el 2026-12-17 de
> <https://aulaenlanube.com/programacion-ia/video-semana/>
> (bitácora semanal del profe, 15 vídeos con guion). **Inspira, no manda**
> (AGENTS §2.6); si choca con algo acordado, manda lo acordado y se anota.

## Los 15 (qué trata cada uno)

| # | Título corto | Qué toca | ¿Para nosotros? |
|---|---|---|---|
| 01 | Cambio de método | Presentación del curso, clase aumentada | Contexto |
| 02 | Primer proyecto de una carpeta vacía | HTML/CSS/JS, GitHub | — |
| 03 | GitHub y APIs | push/pull, rúbrica, widget con API | — |
| 04 | GitHub Pages | publicar, commits atómicos, README técnico | Cómo publicar (AGENTS §5) |
| 05 | Conectar una API | JSON, F12, seguir el dato | — |
| 06 | Chatbot seguro | prompt de sistema, **nunca claves en JS** | Norma .env |
| 07 | Riqueza de medios | logo SVG, demo grabada, **rúbrica final** | Referencia de evaluación |
| 08 | Mejores webs de alumnos | **cómo elige el profe con la rúbrica** | Qué mira el evaluador |
| 09 | **OpenCode a fondo** | plan vs build, subagentes, permisos, AGENTS.md, skills, flujo, errores típicos | **Método de trabajo (ya lo seguimos)** |
| 10 | Primera CLI con agente | spec de 10 líneas, "lo que no sabes explicar, no lo entregas" | Actitud de entrega |
| 11 | Acciones en JSON | configuración externa, validar antes de ejecutar | Niveles = datos (S02) |
| 12 | Motor de la CLI | simular antes de tocar, subagente revisor, **primer ADR** | ADRs (ya los hacemos) |
| 13 | Clave no visible | .env, context7, interfaz para el modelo | Norma de claves |
| 14 | IA clasifica y pregunta | simular y confirmar, modo sin red | "Preguntar antes de decidir" |
| 15 | **Pruebas: verde ≠ correcto** | caja de arena, **romper a propósito**, cobertura, Actions 3 sistemas | **Cómo probamos** |

Enlaces directos: `…/video-semana/ep09/` y `…/video-semana/ep15/`
(guion completo de cada vídeo en su página).

## Lo que extraigo del vídeo 15 (pruebas) y cambia nuestra forma de probar

1. **"Una prueba que no sabes explicar no prueba nada":** en la defensa
   el profe señala un `assert` y pide explicarlo. → Cada `assert` de
   `pruebas/` debe poder explicarse en una frase.
2. **Romper el código a propósito (mutación a mano):** cambiar el código
   *para mal*, correr `npm run pruebas` y comprobar que **alguna se pone
   en rojo**; si nada falla, esa prueba no protegía nada. Después,
   `git restore`. → Se añade al ritual de cierre desde la S05 (pruebas
   de reglas) y como mínimo una vez por sesión con pruebas nuevas.
3. **La prueba dice lo que DEBE pasar:** si una prueba falla, se arregla
   **el código**, nunca la prueba (salvo que la prueba estuviera mal
   demostrado).
4. **Caja de arena:** ninguna prueba toca ficheros ni servicios reales.
   → Nuestras reglas son puras (sin DOM ni red), ya lo cumple; mantenerlo.
5. **Cobertura:** medir qué líneas se ejecutan y qué no (`vitest
   --coverage`), como pista de lo que falta probar — no como nota.
6. **GitHub Actions en 3 sistemas** en cada push: si algún día se sube a
   GitHub, añadir el workflow (opcional; el curso lo usa en la CLI).

## Lo que extraigo del vídeo 09 (OpenCode)

- **Plan antes que build**: pedir la estrategia antes de escribir una
  línea (lo hacemos: norma 1).
- **Permisos exactos** en `opencode.json` para automatizar (si algún día
  hay scripts con `opencode run`).
- Los **errores típicos** del agente: lo que no sabes explicar, no lo
  entregas (norma 9: código explicable por un alumno de 1.º de DAM).

## Lo que extraigo del 08 y 07 (cómo puntúa el profe)

- Evalúa con **rúbrica pública** y mira el repo "como lo revisa al
  corregir": commits atómicos, README técnico, issues.
- **Defensa oral:** preguntas de "¿por qué?" sobre cada fichero →
  nuestros ADRs y `decisiones.md` son la preparación directa.

## Acciones concretas (acotadas)

- [x] Índice de vídeos y aprendizajes (este fichero).
- [ ] Desde la S05: ritual de **mutación a propósito** en el cierre
      (romper una regla, ver rojo, restaurar) — anotar en `sesion-05`.
- [ ] Considerar `vitest --coverage` al llegar las reglas (S05).
- [ ] Preguntar al usuario cuáles son los vídeos "geniales para el
      proyecto" si no son estos (¿quizá los de otra lista?).
