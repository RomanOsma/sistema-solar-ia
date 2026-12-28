@echo off
chcp 65001 >nul
title Sistema Solar 3D - Verificar entorno
echo.
echo  === VERIFICAR ENTORNO Y DEPENDENCIAS ===
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0verificar-entorno.ps1" %*
set "RC=%ERRORLEVEL%"
echo.
pause
exit /b %RC%
