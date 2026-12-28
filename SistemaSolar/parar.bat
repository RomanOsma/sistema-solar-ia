@echo off
chcp 65001 >nul
title Sistema Solar 3D - Parar todo
cd /d "%~dp0"

echo.
echo  ============================================================
echo    SISTEMA SOLAR 3D - PARAR TODO
echo  ============================================================

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\parar-servidor.ps1"
set "RC=%ERRORLEVEL%"

echo.
if "%RC%"=="0" (
    echo  Todo detenido correctamente.
) else (
    echo  Algo sigue activo. Revisa los mensajes de arriba.
)
echo.
pause
exit /b %RC%
