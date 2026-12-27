# ADR-0023 · Secretos fuera de opencode.json (ficheros locales con {file:})

- **Fecha:** 2026-12-27
- **Estado:** Aprobada (D033)

## Contexto

Para conectarnos al servidor MCP compartido del chat-IA hace falta un token
(Bearer). Al montar la conexión, la primera opción fue meter el token
**dentro de `opencode.json`**, pero eso choca con dos normas del proyecto:

- **D021 / norma de seguridad:** nada de claves ni tokens en ficheros del
  repositorio ni en el chat (AGENTS.md §11: ".env, claves y tokens: nunca en
  ningún fichero ni en el chat").
- `opencode.json` es un fichero de configuración que se podría copiar o
  compartir sin querer.

Además, el intento de cargar el token **como variable de entorno** no
funcionó: el servicio en segundo plano de OpenCode **no hereda el entorno**
del terminal donde se lanza, así que la variable no existía para él.

## Decisión

El token vive en **ficheros crudos locales**, fuera del repositorio, y se
referencia con la **sustitución `{file:}`** de OpenCode:

- `C:\Users\juant\.config\opencode\mcp-token.env` — solo el token Bearer.
- En `opencode.json`, el servidor `chat-ia` se configura con:

  ```json
  "headers": { "Authorization": "Bearer {file:~/.config/opencode/mcp-token.env}" }
  ```

- `oauth: false` (el servidor propio acepta Bearer, no OAuth).
- El mismo esquema sirve para `simarro-api-key.env` si hace falta.

**Nunca** se pega el token en el chat, en `docs/` ni en ningún fichero de
git. Si hay que pasarlo a otro equipo, se pasa por un canal aparte (USB,
gestor de contraseñas), no por el repositorio.

## Consecuencias

- **Git limpio:** `opencode.json` del repo (si alguna vez se versiona una
  plantilla) solo lleva la referencia `{file:}`, nunca el valor.
- **Cada máquina tiene sus ficheros:** si alguien clona esto en otro
  equipo, tiene que crear su `mcp-token.env` local con su token; sin él, el
  MCP da error de archivo no encontrado (fácil de diagnosticar).
- **Si el token cambia** (rotación en el servidor), solo se toca el fichero
  local; el config no se mueve.
- Alternativa descartada: variables de entorno — el servicio en segundo
  plano no las hereda (comprobado en esta máquina).
