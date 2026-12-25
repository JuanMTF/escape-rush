#Requires -Version 5.1
<#
  instalar.ps1  ·  Replica el entorno de OpenCode de este equipo en otro PC.

  Lo lanza instalar.bat (doble clic). No hace falta saber PowerShell.

  Qué instala, en orden:
    1. Git, Node.js y Python      (winget, solo si faltan)
    2. uv                          (necesario para arrancar el MCP de Blender)
    3. OpenCode CLI + plugins
    4. Blender 5.1.2 portable      (descarga ~414 MB)
    5. Add-on blender_mcp.py       (habilitado y guardado en las preferencias)
    6. Configs de OpenCode         (global + de proyecto, SIN la clave API)
    7. El repo del juego + npm install
    8. Al final te pide la clave API y la escribe tú

  Es re-ejecutable: si algo ya está instalado, lo salta.
#>

$ErrorActionPreference = 'Stop'
$ProgressPreference    = 'SilentlyContinue'   # sin esto, bajar 414 MB es 10x más lento

# ------------------------------------------------------------------
#  Configuración. Cámbiala aquí si algo cambia en el futuro.
# ------------------------------------------------------------------
$RepoUrl          = 'https://github.com/JuanMTF/escape-rush.git'
$DestinoRepo      = Join-Path $env:USERPROFILE 'escape-rush'

$PythonId         = 'Python.Python.3.15'      # igual que en el equipo original
$NodeId           = 'OpenJS.NodeJS.LTS'
$GitId            = 'Git.Git'

$BlenderZipUrl    = 'https://download.blender.org/release/Blender5.1/blender-5.1.2-windows-x64.zip'
$BlenderDir       = Join-Path $env:LOCALAPPDATA 'Programs\Blender5.1'
$BlenderMaj       = '5.1'                     # versión de la carpeta de add-ons

$OpencodeGlobal   = Join-Path $env:USERPROFILE '.config\opencode'
$ClaveMarcador    = 'PEGA_AQUI_TU_CLAVE_API'  # sustituido al final, a mano

$Raiz             = Split-Path -Parent $MyInvocation.MyCommand.Path
$DirCfg           = Join-Path $Raiz 'configs'
$DirAddons        = Join-Path $env:APPDATA "Blender Foundation\Blender\$BlenderMaj\scripts\addons"

# ------------------------------------------------------------------
#  Utilidades de impresión
# ------------------------------------------------------------------
function Paso([string]$t) {
    Write-Host ''
    Write-Host "==> $t" -ForegroundColor Cyan
}
function Ok([string]$m)    { Write-Host "    [OK]    $m" -ForegroundColor Green }
function Aviso([string]$m) { Write-Host "    [AVISO] $m" -ForegroundColor Yellow }
function Fallo([string]$m) { Write-Host "    [ERROR] $m" -ForegroundColor Red }

# Vuelve a leer Machine+User PATH: tras instalar algo, el PATH de esta
# sesión sigue viejo y los comandos nuevos "no existen" hasta reiniciar.
function Refrescar-Path {
    $m = [Environment]::GetEnvironmentVariable('Path', 'Machine')
    $u = [Environment]::GetEnvironmentVariable('Path', 'User')
    $env:Path = "$m;$u"
}

function Existe-Comando([string]$cmd) {
    return [bool](Get-Command $cmd -ErrorAction SilentlyContinue)
}

function Carpeta-Vacia([string]$ruta) {
    return (-not (Test-Path $ruta)) -or (-not (Get-ChildItem $ruta -Force | Select-Object -First 1))
}

# ------------------------------------------------------------------
#  0. Comprobaciones previas
# ------------------------------------------------------------------
Write-Host ''
Write-Host '=========================================================' -ForegroundColor White
Write-Host '  INSTALADOR DE ENTORNO - ESCAPE RUSH' -ForegroundColor White
Write-Host '  Replicando OpenCode + configs + Blender + Python' -ForegroundColor White
Write-Host '=========================================================' -ForegroundColor White

Refrescar-Path

if (-not (Existe-Comando 'winget')) {
    Fallo 'No hay winget. Instala "Instalador de aplicaciones" desde la Microsoft Store y vuelve a ejecutar este archivo.'
    exit 1
}
Ok 'winget disponible'

if (-not (Test-Path $DirCfg)) {
    Fallo "No encuentro la carpeta de configs: $DirCfg"
    Fallo 'Descomprime el ZIP entero antes de ejecutar instalar.bat (no sueltes el .bat suelto).'
    exit 1
}
Ok 'Carpeta de configs encontrada'

# ------------------------------------------------------------------
#  1. Git, Node.js y Python
# ------------------------------------------------------------------
Paso '1/8  Git, Node.js y Python'

function Instalar-Si-Falta([string]$Comando, [string]$Id, [string]$Nombre) {
    if (Existe-Comando $Comando) {
        Ok "$Nombre ya instalado"
        return
    }
    Aviso "Instalando $Nombre (puede tardar un poco)..."
    winget install --id $Id -e --source winget --accept-package-agreements --accept-source-agreements | Out-Null
    Refrescar-Path
    if (Existe-Comando $Comando) { Ok "$Nombre instalado" }
    else { Fallo "No se pudo instalar $Nombre. Instálalo a mano con winget: winget install --id $Id" }
}

Instalar-Si-Falta 'git'    $GitId   'Git'
Instalar-Si-Falta 'node'   $NodeId  'Node.js'
Instalar-Si-Falta 'python' $PythonId 'Python'

# ------------------------------------------------------------------
#  2. uv  (lo usa opencode.json para arrancar el MCP de Blender)
# ------------------------------------------------------------------
Paso '2/8  uv (gestor de Python del MCP de Blender)'

if (Existe-Comando 'uvx') {
    Ok 'uv ya instalado'
} else {
    Aviso 'Instalando uv desde astral.sh...'
    try {
        Invoke-RestMethod https://astral.sh/uv/install.ps1 | Invoke-Expression
        Refrescar-Path
        # El instalador de uv lo deja en .local\bin, que a veces no entra al PATH de la sesión
        $uvLocal = Join-Path $env:USERPROFILE '.local\bin\uv.exe'
        if (Test-Path $uvLocal) { $env:Path = "$env:Path;$($uvLocal | Split-Path)" }
    } catch {
        Fallo "uv no se pudo instalar: $($_.Exception.Message)"
    }
    if (Existe-Comando 'uvx') { Ok 'uv instalado' }
    else { Aviso 'uv no aparece en el PATH. Reinicia la terminal y vuelve a ejecutar el instalador.' }
}

# ------------------------------------------------------------------
#  3. OpenCode CLI + plugins
# ------------------------------------------------------------------
Paso '3/8  OpenCode CLI y plugins'

if (-not (Existe-Comando 'npm')) {
    Fallo 'npm no está disponible. Reinicia la terminal y vuelve a ejecutar el instalador.'
} else {
    if (Existe-Comando 'opencode') { Ok 'OpenCode ya instalado' }
    else {
        Aviso 'Instalando OpenCode CLI...'
        npm install -g @opencode/cli | Out-Null
        Refrescar-Path
        if (Existe-Comando 'opencode') { Ok 'OpenCode CLI instalado' }
        else { Fallo 'OpenCode no se instaló. Ejecuta a mano: npm install -g @opencode/cli' }
    }

    # El config del proyecto usa "opencode-qwen-auth" y el global "opencode-qwencode-auth"
    Aviso 'Instalando plugins de OpenCode...'
    npm install -g opencode-qwencode-auth opencode-qwen-auth | Out-Null
    Ok 'Plugins instalados'
}

# ------------------------------------------------------------------
#  4. Blender 5.1.2 portable
# ------------------------------------------------------------------
Paso '4/8  Blender 5.1.2 portable'

$blenderExe = Join-Path $BlenderDir 'blender.exe'

if (Test-Path $blenderExe) {
    Ok "Blender ya está en $BlenderDir"
} else {
    $zipTmp = Join-Path $env:TEMP 'blender-5.1.2-windows-x64.zip'
    $descomprimido = Join-Path $env:TEMP 'blender-5.1.2-extraido'

    try {
        Aviso 'Descargando Blender 5.1.2 (~414 MB). Paciencia...'
        Invoke-WebRequest -Uri $BlenderZipUrl -OutFile $zipTmp -UseBasicParsing
        Ok 'Descarga completada'

        Aviso 'Descomprimiendo...'
        if (Test-Path $descomprimido) { Remove-Item $descomprimido -Recurse -Force }
        Expand-Archive -Path $zipTmp -DestinationPath $descomprimido -Force

        # El ZIP trae una carpeta de nivel superior; la movemos al sitio final
        $carpetaInterior = Get-ChildItem $descomprimido -Directory | Select-Object -First 1
        New-Item -ItemType Directory -Path $BlenderDir -Force | Out-Null
        Get-ChildItem $carpetaInterior.FullName | Move-Item -Destination $BlenderDir -Force

        Remove-Item $zipTmp -Force -ErrorAction SilentlyContinue
        Remove-Item $descomprimido -Recurse -Force -ErrorAction SilentlyContinue

        if (Test-Path $blenderExe) { Ok "Blender instalado en $BlenderDir" }
        else { Fallo 'Blender se descargó pero no aparece blender.exe. Mira la carpeta a mano.' }
    } catch {
        Fallo "Fallo con Blender: $($_.Exception.Message)"
        Aviso 'Puedes descargarlo a mano desde https://www.blender.org/download/ y descomprimirlo en:'
        Aviso "  $BlenderDir"
    }
}

# ------------------------------------------------------------------
#  5. Add-on de Blender (blender_mcp.py) + habilitarlo
# ------------------------------------------------------------------
Paso '5/8  Add-on MCP for Blender'

$addonOrigen = Join-Path $Raiz 'blender_mcp.py'
$addonDest   = Join-Path $DirAddons 'blender_mcp.py'

if (-not (Test-Path $addonOrigen)) {
    Fallo "No encuentro blender_mcp.py junto al instalador."
} else {
    New-Item -ItemType Directory -Path $DirAddons -Force | Out-Null
    Copy-Item $addonOrigen $addonDest -Force
    Ok "Add-on copiado a $DirAddons"

    # Lo habilitamos y guardamos las preferencias desde Blender en modo consola.
    if (Test-Path $blenderExe) {
        Aviso 'Habilitando el add-on en Blender (primer arranque, tarda)...'
        $py = "import addon_utils, bpy; addon_utils.enable('blender_mcp'); bpy.ops.wm.save_userpref()"
        try {
            & $blenderExe --background --python-expr $py 2>&1 | Out-Null
            Ok 'Add-on habilitado y preferencias guardadas'
        } catch {
            Aviso 'No pude habilitarlo solito. Ábrelo tú en Blender:'
            Aviso '  Editar > Preferencias > Add-ons > instalar > blender_mcp.py > marcar casilla'
        }
    } else {
        Aviso 'Blender no está instalado aún, así que el add-on queda copiado pero sin habilitar.'
    }
}

# ------------------------------------------------------------------
#  6. Configs de OpenCode  (NUNCA llevan la clave API dentro)
# ------------------------------------------------------------------
Paso '6/8  Configuraciones de OpenCode'

New-Item -ItemType Directory -Path $OpencodeGlobal -Force | Out-Null

# 6a. Config global: providers + recuerdos (instructions)
$globalOrigen = Join-Path $DirCfg 'opencode-global.json'
$globalDest   = Join-Path $OpencodeGlobal 'opencode.json'
Copy-Item $globalOrigen $globalDest -Force
Ok "Config global -> $globalDest"

$recOrigen = Join-Path $DirCfg 'recuerdos.md'
if (Test-Path $recOrigen) {
    Copy-Item $recOrigen (Join-Path $OpencodeGlobal 'recuerdos.md') -Force
    Ok 'recuerdos.md copiado (instructions)'
}

# 6b. Config del proyecto: MCP de Blender + provider qwen
#     Se copia DESPUÉS de clonar el repo (ver paso 7)
Ok 'Config del proyecto preparada (se aplica al clonar)'

# ------------------------------------------------------------------
#  7. Repo del juego + npm install
# ------------------------------------------------------------------
Paso '7/8  Repositorio ESCAPE RUSH'

if (Test-Path (Join-Path $DestinoRepo '.git')) {
    Ok "Repo ya clonado en $DestinoRepo"
} else {
    Aviso "Clonando en $DestinoRepo ..."
    try {
        git clone $RepoUrl $DestinoRepo 2>&1 | Out-Null
        Ok 'Repositorio clonado'
    } catch {
        Fallo "No se pudo clonar: $($_.Exception.Message)"
    }
}

if (Test-Path $DestinoRepo) {
    # Sobrescribimos con las configs de este equipo (son las buenas)
    $projOrigen = Join-Path $DirCfg 'opencode-project.json'
    $projDest   = Join-Path $DestinoRepo 'opencode.json'
    if (Test-Path $projOrigen) {
        Copy-Item $projOrigen $projDest -Force
        Ok "Config del proyecto -> $projDest"
    }

    $agentsOrigen = Join-Path $DirCfg 'AGENTS.md'
    $agentsDest   = Join-Path $DestinoRepo 'AGENTS.md'
    if (Test-Path $agentsOrigen) {
        Copy-Item $agentsOrigen $agentsDest -Force
        Ok "AGENTS.md -> $agentsDest"
    }

    Aviso 'Instalando dependencias del juego (npm install)...'
    Push-Location $DestinoRepo
    try {
        npm install 2>&1 | Out-Null
        Ok 'Dependencias del juego instaladas'
    } catch {
        Fallo 'npm install falló. Ejecútalo a mano dentro de la carpeta del juego.'
    } finally {
        Pop-Location
    }
}

# ------------------------------------------------------------------
#  8. Clave API  (se pide aquí, nunca viaja en el ZIP)
# ------------------------------------------------------------------
Paso '8/8  Clave API del provider "simarro"'

$globalDest = Join-Path $OpencodeGlobal 'opencode.json'
if (Test-Path $globalDest) {
    $contenido = [System.IO.File]::ReadAllText($globalDest)

    if ($contenido.Contains($ClaveMarcador)) {
        Write-Host ''
        Write-Host '  Tu config necesita la clave API del provider "simarro"' -ForegroundColor White
        Write-Host '  (IES Doctor Lluís Simarro). No viene en el ZIP por seguridad.' -ForegroundColor White
        Write-Host ''
        $clave = Read-Host '  Pégala aquí y pulsa Enter (Enter en blanco = dejarlo para después)'

        if ($clave -and $clave.Trim() -ne '') {
            $contenido = $contenido.Replace($ClaveMarcador, $clave.Trim())
            [System.IO.File]::WriteAllText($globalDest, $contenido, (New-Object System.Text.UTF8Encoding($false)))
            Ok 'Clave API guardada en la config global'
        } else {
            Aviso 'Sin clave. Para ponerla luego, edita:'
            Aviso "  $globalDest"
            Aviso "y sustituye $ClaveMarcador por tu clave."
        }
    } else {
        Ok 'La config global ya tiene la clave (o no llevaba marcador)'
    }
}

# ------------------------------------------------------------------
#  Resumen
# ------------------------------------------------------------------
Write-Host ''
Write-Host '=========================================================' -ForegroundColor Green
Write-Host '  INSTALACIÓN TERMINADA' -ForegroundColor Green
Write-Host '=========================================================' -ForegroundColor Green
Write-Host ''
Write-Host '  Juego:      ' -NoNewline; Write-Host $DestinoRepo -ForegroundColor White
Write-Host '  Config:     ' -NoNewline; Write-Host $globalDest -ForegroundColor White
Write-Host '  Blender:    ' -NoNewline; Write-Host $blenderExe -ForegroundColor White
Write-Host ''
Write-Host '  Qué queda por tu parte:' -ForegroundColor Yellow
Write-Host '   1. Cierra y vuelve a abrir la terminal (para que el PATH se actualice).'
Write-Host '   2. Si saltó el aviso de la clave API, pégala en el fichero indicado.'
Write-Host '   3. Abre Blender una vez para confirmar que el add-on arranca solo.'
Write-Host '   4. Entra a la carpeta del juego y ejecuta:  npm run dev'
Write-Host ''
