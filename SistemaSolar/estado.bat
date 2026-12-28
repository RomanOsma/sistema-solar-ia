@echo off
chcp 65001 >nul
title Sistema Solar 3D - Estado
cd /d "%~dp0"

echo.
echo  ============================================================
echo    SISTEMA SOLAR 3D - ESTADO DEL SERVICIO
echo  ============================================================

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\estado-servidor.ps1" %*

echo.
pause
exit /b 0
