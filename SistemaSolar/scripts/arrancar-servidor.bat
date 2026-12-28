@echo off
chcp 65001 >nul
title Sistema Solar 3D - Arrancar solo servidor
echo.
echo  === ARRANCAR SERVIDOR Y ABRIR EN NAVEGADOR ===
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0arrancar-servidor.ps1" %*
set "RC=%ERRORLEVEL%"
echo.
pause
exit /b %RC%
