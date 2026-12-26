@echo off
chcp 65001 > nul
echo ========================================================
echo   Instalador y Configurador de OpenCode - ESCAPE RUSH
echo ========================================================

REM Comprobar si git y node estan instalados
where git >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Git no esta instalado. Por favor instalalo antes de continuar.
    pause
    exit /b 1
)

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no esta instalado. Por favor instalalo antes de continuar.
    pause
    exit /b 1
)

echo [1/3] Clonando el repositorio ESCAPE RUSH...
git clone https://github.com/JuanMTF/escape-rush.git
cd escape-rush

echo [2/3] Instalando dependencias del proyecto...
npm install

echo [3/3] Configurando entorno de OpenCode...
if exist "opencode.json" (
    echo Archivo opencode.json detectado y listo.
)

echo.
echo ========================================================
echo   ¡Instalación y configuración completadas con éxito!
echo ========================================================
echo Ya puedes abrir esta carpeta con OpenCode o ejecutar 'npm run dev'.
pause
