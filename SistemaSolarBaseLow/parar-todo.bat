@echo off
setlocal EnableExtensions
title SistemaSolar - Parar todo (web + Strata)
cd /d "%~dp0"

set "WEB_CODE=1"
set "STRATA_CODE=1"
set "EXIT_CODE=1"

echo ============================================================
echo  Sistema Solar 3D - Parar todo
echo ============================================================
echo.

echo [1/2] Parando la web (puerto 5173)...
call "%~dp0parar-web.bat" nopause
set "WEB_CODE=%ERRORLEVEL%"

echo.
echo [2/2] Parando Strata (puerto 8080)...
call "%~dp0parar-strata.bat" nopause
set "STRATA_CODE=%ERRORLEVEL%"

echo.
echo ============================================================
echo  Resumen
echo ============================================================
if "%WEB_CODE%"=="0" goto :web_ok
echo OJO: No se pudo confirmar que la web quedara parada (puerto 5173).
goto :summary_strata

:web_ok
echo Web parada (puerto 5173 libre).

:summary_strata
if "%STRATA_CODE%"=="0" goto :strata_ok
echo OJO: No se pudo confirmar que Strata quedara parado (puerto 8080).
set "EXIT_CODE=1"
goto :finish

:strata_ok
echo Strata parado (puerto 8080 libre).
set "EXIT_CODE=0"
if not "%WEB_CODE%"=="0" set "EXIT_CODE=1"

:finish
if "%EXIT_CODE%"=="0" echo Todo parado (web y Strata). OpenCode y tus otros programas siguen intactos.
echo.
pause
exit /b %EXIT_CODE%