@echo off
chcp 65001 >nul
title Sistema Solar 3D - Estado del servidor
echo.
echo  === ESTADO DEL SERVIDOR ===
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0estado-servidor.ps1" %*
echo.
pause
exit /b 0
