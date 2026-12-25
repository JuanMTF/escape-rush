@echo off
chcp 65001 >nul 2>&1
title Instalador de entorno OpenCode - ESCAPE RUSH
cd /d "%~dp0"

echo =========================================================
echo   INSTALADOR DE ENTORNO - ESCAPE RUSH
echo   Replica OpenCode + configs + Blender + Python
echo =========================================================
echo.
echo Se va a abrir una ventana de PowerShell que hara todo
echo el trabajo. No la cierres hasta el final.
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar.ps1"

echo.
echo ---------------------------------------------------------
echo   Proceso terminado. Revisa el resumen de arriba.
echo ---------------------------------------------------------
echo.
pause
