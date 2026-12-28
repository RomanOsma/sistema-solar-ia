@echo off
chcp 65001 >nul
title Sistema Solar 3D - Vista rapida
cd /d "%~dp0"

echo.
echo  ============================================================
echo    SISTEMA SOLAR 3D - VISTA RAPIDA EN NAVEGADOR
echo  ============================================================
echo    Arranca el proyecto si hace falta y lo abre en el navegador.
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\ver-servidor.ps1" %*
set "RC=%ERRORLEVEL%"

echo.
if "%RC%"=="0" (
    echo  Listo. Para apagar el servidor usa parar.bat
) else (
    echo  No se pudo abrir. Revisa los mensajes de arriba.
)
echo.
pause
exit /b %RC%
