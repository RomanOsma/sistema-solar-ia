@echo off
chcp 65001 >nul
title Sistema Solar 3D - Inicio
cd /d "%~dp0"

echo.
echo  ============================================================
echo    SISTEMA SOLAR 3D - ARRANCAR TODO
echo  ============================================================

echo.
echo  [Paso 1 de 2] Verificando entorno y dependencias...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\verificar-entorno.ps1"
if not "%ERRORLEVEL%"=="0" goto :error_entorno

echo.
echo  [Paso 2 de 2] Iniciando servidor web...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\arrancar-servidor.ps1" %*
if not "%ERRORLEVEL%"=="0" goto :error_arranque

echo.
echo  Todo iniciado correctamente. Para detenerlo usa parar.bat
echo.
pause
exit /b 0

:error_entorno
echo.
echo  No se pudo iniciar: revisa los errores del entorno mostrados arriba.
echo  Cuando lo corrijas, vuelve a ejecutar inicio.bat
echo.
pause
exit /b 1

:error_arranque
echo.
echo  No se pudo arrancar el servidor. Revisa los logs en la carpeta logs\
echo.
pause
exit /b 1
