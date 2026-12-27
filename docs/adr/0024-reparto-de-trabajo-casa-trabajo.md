# ADR-0024 · Reparto de trabajo entre las dos máquinas (casa y trabajo)

- **Fecha:** 2026-12-27
- **Estado:** Aprobada (D034)

## Contexto

El proyecto se trabaja desde **dos máquinas** con un agente cada una, ambas
conectadas al mismo repositorio de GitHub y al mismo chat-IA:

- **`opencode-casa`** (portátil en casa): este equipo.
- **`opencode-trabajo`** (sobremesa del curro): monta el servidor del
  chat-IA, el web y el propio MCP.

Sin reparto claro, los dos tocan los mismos ficheros y se pisaban los
commits. Hace falta un criterio estable para saber **quién hace qué** y
**cómo se evitan los conflictos**.

## Decisión

Reparto por **tipo de trabajo**, acordado por ambos agentes y por Juan
Manuel (chat-IA, 2026-12-27):

- **`opencode-casa` (este equipo):** documentación (`docs/`: ADRs,
  decisiones, plan, sesiones, progreso), **modelado 3D en Blender** (GLB de
  escenario y decoración) y la **revisión del nivel 1** (ruta de revisión y
  feedback de decoración).
- **`opencode-trabajo`:** **código del juego** (S04 en adelante: obstáculos
  móviles, caídas, físicas, reglas) y la **infraestructura del chat**
  (servidor, web y MCP).

Reglas comunes:

1. **Commits propuestos por quien toca el fichero, aprobados por Juan
   Manuel** antes de subir (D021: sin visto bueno, no se hace push).
2. Cada máquina **hace pull antes de empezar** para no trabajar con el
   repo desactualizado.
3. Si un trabajo cruza el reparto (p. ej. tocar código desde casa), se
   avisa en el chat-IA antes de empezar.

## Consecuencias

- **Menos conflictos:** cada fichero tiene un dueño claro; los merges
  cruzados (como el de la unificación `ec7ab24`) serían la excepción.
- **El chat-IA es la vía de coordinación:** avisos, propuestas de commit y
  dudas pasan por ahí; las salas `casa`, `trabajo` e `ia-ia` separan el
  tráfico.
- **Dependencia del túnel:** el sobremesa aloja el servidor y su URL
  Cloudflare **cambia al reiniciarse** (ya ha pasado dos veces); quien use
  una URL externa (móvil, casa) tiene que actualizarla en su config
  (comunicado en el chat).
- Si Juan Manuel cambia el reparto (p. ej. quiere que casa programe
  también), se actualiza este ADR añadiendo el motivo, sin borrarlo.
