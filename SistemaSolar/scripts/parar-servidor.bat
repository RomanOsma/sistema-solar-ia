@echo off
chcp 65001 >nul
title Sistema Solar 3D - Parar servidor
echo.
echo  === PARAR SERVIDOR ===
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0parar-servidor.ps1" %*
set "RC=%ERRORLEVEL%"
echo.
pause
exit /b %RC%
