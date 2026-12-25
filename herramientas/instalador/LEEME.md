# Instalador de entorno · ESCAPE RUSH

Replica en otro PC de Windows lo que hay en este equipo: **OpenCode + sus
configuraciones + Blender + Python + el juego**.

## Cómo se usa (3 pasos)

1. Copia la carpeta `instalador/` (o el `.zip` ya descomprimido) al PC nuevo.
2. Haz **doble clic en `instalar.bat`**.
3. Sigue la ventana: instala lo que falte y, al final, te pide la **clave API**
   del provider `simarro` (eso no viaja en el ZIP por seguridad).

Al terminar, cierra y reabre la terminal, y ejecuta dentro de la carpeta del
juego: `npm run dev`.

## Qué instala

| Paso | Qué                                                                    | Cómo                               |
| ---- | ---------------------------------------------------------------------- | ---------------------------------- |
| 1    | Git, Node.js LTS, Python 3.15                                          | `winget` (se salta lo que ya esté) |
| 2    | `uv` / `uvx`                                                           | script oficial de astral.sh        |
| 3    | OpenCode CLI + plugins `opencode-qwencode-auth` y `opencode-qwen-auth` | `npm -g`                           |
| 4    | Blender 5.1.2 **portable** (~414 MB)                                   | descarga directa de blender.org    |
| 5    | Add-on `blender_mcp.py` + habilitarlo                                  | copia + `blender --background`     |
| 6    | Config global (`opencode.json`, `recuerdos.md`)                        | copia a `~\.config\opencode\`      |
| 7    | Repo del juego + `npm install`                                         | `git clone` + `npm`                |
| 8    | **Clave API**                                                          | te la pide a ti, al final          |

Es **re-ejecutable**: si algo ya está instalado, lo salta y sigue.

## Qué NO lleva

- ❌ Ninguna clave API ni token. La global lleva el marcador
  `PEGA_AQUI_TU_CLAVE_API` y se sustituye a mano al final.
- ❌ Historial de OpenCode, sesiones ni base de datos.
- ❌ `node_modules/` ni `dist/`.

## Ficheros

```text
instalador/
├── instalar.bat          ← doble clic aquí (lanzador)
├── instalar.ps1          ← el trabajo pesado (no hace falta tocarlo)
├── blender_mcp.py        ← add-on del MCP para Blender
└── configs/
    ├── opencode-global.json   ← config global (SIN la clave)
    ├── opencode-project.json  ← config del proyecto (MCP blender + qwen)
    ├── AGENTS.md              ← normas del agente
    └── recuerdos.md           ← instructions de la config global
```

## Requisitos del PC destino

- Windows 10/11 con **winget** (viene por defecto en los actualizados).
- Conexión a internet (baja ~500 MB en total).
- Cuenta de administrador para instalar por winget.

## Si algo falla

- **`winget` no aparece**: instala «Instalador de aplicaciones» desde la
  Microsoft Store y vuelve a ejecutar `instalar.bat`.
- **`uvx` no se encuentra** tras instalar: cierra y reabre la terminal.
- **Blender no arranca el add-on**: en Blender, `Editar > Preferencias >
Add-ons > Instalar > blender_mcp.py` y marca la casilla.
- **Falta la clave API**: edita `~\.config\opencode\opencode.json` y cambia
  `PEGA_AQUI_TU_CLAVE_API` por tu clave.
