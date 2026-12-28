@echo off
setlocal
chcp 65001 >nul
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
cd /d "%ROOT%"

echo ============================================================
echo   SISTEMA SOLAR CINEMATOGRAFICO - COMPILAR PRODUCCION
echo ============================================================
echo.

if not exist "node_modules" (
  echo [AVISO] Faltan dependencias. Instalando primero...
  call "%ROOT%\INSTALAR.bat" --no-pause
  if errorlevel 1 goto :fin_error
)

echo Comprobando TypeScript y generando dist\ ...
echo.
call npm run build
if errorlevel 1 goto :error

echo.
echo [OK] Compilacion lista: %ROOT%\dist
echo      Abriendo vista rapida del resultado...
if not defined VISTA_RAPIDA_ACTIVE call "%ROOT%\_vista_rapida.bat" todo
goto :fin

:error
echo.
echo [ERROR] La compilacion fallo. Corrige los errores de TypeScript y reintenta.
goto :fin_error

:fin
if /i not "%~1"=="--no-pause" pause
endlocal
exit /b 0

:fin_error
if /i not "%~1"=="--no-pause" pause
endlocal
exit /b 1
