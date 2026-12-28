@echo off
setlocal EnableExtensions
title SistemaSolar - Iniciar todo (Strata + web)
cd /d "%~dp0"

set "STRATA_CODE=1"
set "WEB_CODE=1"
set "EXIT_CODE=1"

echo ============================================================
echo  Sistema Solar 3D - Iniciar todo
echo ============================================================
echo.

echo [1/2] Arrancando Strata (modelo compact 128K, puerto 8080)...
call "%~dp0iniciar-strata.bat" solo
set "STRATA_CODE=%ERRORLEVEL%"
if "%STRATA_CODE%"=="0" goto :strata_ok

echo.
echo OJO: Strata no arranco. La web funcionara igual, pero los subagentes de IA de OpenCode
echo que usen el modelo Strata daran error de conexion hasta que Strata este en marcha.
echo Si cambias de modelo en OpenCode con /models a uno en la nube, no te afectara.
goto :start_web

:strata_ok
echo Strata listo en http://127.0.0.1:8080/v1.

:start_web
echo.
echo [2/2] Arrancando la web y abriendo el navegador...
call "%~dp0iniciar-web.bat" nopause
set "WEB_CODE=%ERRORLEVEL%"

echo.
echo ============================================================
echo  Resumen
echo ============================================================
if "%STRATA_CODE%"=="0" goto :summary_strata_ok
echo Strata: NO LISTO (http://127.0.0.1:8080/v1) - revisa los mensajes de arriba.
goto :summary_web

:summary_strata_ok
echo Strata: listo en http://127.0.0.1:8080/v1 (modelo compact 128K).

:summary_web
if "%WEB_CODE%"=="0" goto :summary_web_ok
echo Web:    NO SE PUDO CONFIRMAR en http://localhost:5173.
set "EXIT_CODE=1"
goto :finish

:summary_web_ok
echo Web:    lista en http://localhost:5173 (abierta en el navegador).
set "EXIT_CODE=0"
if not "%STRATA_CODE%"=="0" set "EXIT_CODE=1"

:finish
echo.
echo Para apagar todo cuando termines, ejecuta parar-todo.bat.
pause
exit /b %EXIT_CODE%