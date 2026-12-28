@echo off
setlocal
chcp 65001 >nul
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
cd /d "%ROOT%"

echo ============================================================
echo   SISTEMA SOLAR CINEMATOGRAFICO - INSTALAR DEPENDENCIAS
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 goto :sin_node
where npm >nul 2>nul
if errorlevel 1 goto :sin_node

echo [OK] Node.js detectado:
node -v
echo.

if exist "package-lock.json" (
  echo Instalando dependencias exactas desde package-lock.json ^(npm ci^)...
  echo Este paso solo hace falta la primera vez o si cambian las dependencias.
  echo.
  call npm ci
) else (
  echo No hay package-lock.json: instalando con npm install...
  echo.
  call npm install
)
if errorlevel 1 goto :error

echo.
echo [OK] Dependencias instaladas correctamente.
echo      Abriendo vista rapida del proyecto...
if not defined VISTA_RAPIDA_ACTIVE call "%ROOT%\_vista_rapida.bat" todo
goto :fin

:sin_node
echo [ERROR] No se encontro Node.js / npm en el PATH.
echo         Instala Node.js LTS desde https://nodejs.org/ y vuelve a intentarlo.
goto :fin_error

:error
echo.
echo [ERROR] La instalacion fallo. Revisa la conexion a Internet y vuelve a intentarlo.
goto :fin_error

:fin
if /i not "%~1"=="--no-pause" pause
endlocal
exit /b 0

:fin_error
if /i not "%~1"=="--no-pause" pause
endlocal
exit /b 1
