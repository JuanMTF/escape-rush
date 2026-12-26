# ADR-0021 · Blender MCP: Blender en vivo desde OpenCode

- **Fecha:** 2026-12-24
- **Estado:** Aprobada (D031)

## Contexto

El usuario pidió revisar <https://github.com/markshenouda/opencode-blender>
("un tutorial para dar más realismo con Blender") como primer paso para
mejorar a Tavi y, después, el nivel 1.

Al inspeccionar ese repositorio se vio que **no es un tutorial de realismo**:
es un "modo agente" que conecta OpenCode con Blender a través del **Blender
MCP Server**. Su valor para nosotros es doble:

1. **Técnico:** permite ejecutar Python en el Blender abierto y tomar
   capturas del viewport. Es justo lo que falta: una sonda propia comprobó
   que el **esculpido (`sculpt`) crashea en Blender en modo background**
   (`EXCEPTION_ACCESS_VIOLATION` en `voxel_remesh`), así que el pipeline por
   guion no puede esculpir. Con MCP sí.
2. **Método:** sus principios (primero el diseño visual, cambios pequeños y
   revisables, explicar cada cambio, vigilar los polígonos y preguntar en
   vez de asumir) encajan con nuestras normas.

Hallazgos de la instalación (todos comprobados, no supuestos):

- El repo que enlaza el usuario describe un servidor **HTTP en el puerto
  9191**, pero el add-on que enlaza (oficial de Blender Lab, v1.0.0) en la
  realidad es un **servidor TCP en `localhost:9876`** que habla JSON
  terminado en `\0` y solo entiende `{"type": "execute", ...}`.
- Ese add-on exige **Blender 5.1+** y además `bpy.app.online_access`
  ("Online access must be enabled"), si no, **no arranca**.
- El servidor MCP estándar para OpenCode es **`mcp-for-blender`** (antes
  `blender-mcp`), que va por **stdio** (que OpenCode sí soporta) y espera
  JSON **sin** terminador: con el add-on oficial la respuesta se queda a
  medias → *"Incomplete JSON response received"* y además no soporta su
  handshaking (`get_addon_status`, protocolo v23).

## Decisión

Montar el par **que está hecho el uno para el otro**:

1. **Blender 5.1.2 portable** en
   `C:\Users\juant\AppData\Local\Programs\Blender5.1` (el 4.5.17 instalado
   y los guiones del pipeline **no se tocan**: son el camino de exportación
   del GLB).
2. **Add-on `blender_mcp`** (v2.11, de `mcp-for-blender`) instalado en
   `%APPDATA%\Blender Foundation\Blender\5.1\scripts\addons\blender_mcp.py`
   y habilitado. El add-on oficial `mcp` (Blender Lab) queda
   **deshabilitado** para que no peleen por el puerto 9876.
3. **`opencode.json`** en la raíz del proyecto con el servidor MCP
   `blender`: `type: local`, comando `uvx mcp-for-blender`, variables
   `BLENDER_HOST=localhost`, `BLENDER_PORT=9876` y
   `DISABLE_TELEMETRY=true` (sin telemetría, como en el resto del proyecto).
4. **Uso:** para modelar/esculpir, el usuario abre Blender 5.1; el agente
   usa `execute_blender_code` (Python en vivo) y `look` (ver el viewport).
   El pipeline por guion (rig, animaciones, exportación GLB) **no cambia**.

## Consecuencias

- **Dependencias nuevas, avisadas y anotadas** (AGENTS §3): Blender 5.1.2
  portable (zip oficial de `download.blender.org`, 414 MB), add-on MCP y el
  paquete PyPI `mcp-for-blender` (ya existía `uv`/`uvx` en la máquina).
- **`opencode.json` es configuración nueva del proyecto**: OpenCode la
  recarga en caliente (sin reiniciar). Si se borra, se pierde el servidor
  `blender`.
- Las herramientas MCP **solo funcionan con Blender 5.1 abierto**; si el
  usuario lo cierra, los errores son "Could not connect to Blender" →
  avisar de abrirlo, no reintentar en bucle.
- Se gana: esculpido interactivo, ejecución de Python en la sesión viva,
  capturas del viewport y análisis de escena en tiempo real.
- Se pierde/limita: nada del pipeline actual; sí conviene recordar que
  cualquier cambio hecho "a mano" en la GUI debe volverse a plasmar en el
  guion (`herramientas/*.py`) si queremos reproducibilidad.
- El repositorio `opencode-blender` queda como **referencia de método**, no
  como dependencia: no se instala su modo agente.
