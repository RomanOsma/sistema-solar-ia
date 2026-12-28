@echo off
setlocal
chcp 65001 >nul
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
cd /d "%ROOT%"

echo ============================================================
echo   SISTEMA SOLAR CINEMATOGRAFICO - MODO DESARROLLO
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 goto :sin_node

if not exist "node_modules" (
  echo [AVISO] Faltan dependencias. Instalando primero...
  call "%ROOT%\INSTALAR.bat" --no-pause
  if errorlevel 1 goto :fin_error
)

echo Arrancando Vite ^(recarga automatica al guardar archivos^)...
call "%ROOT%\_lanzar.bat" "Desarrollo" "npm run dev -- --port 5173 --strictPort" "dev"
if errorlevel 1 goto :fin_error

echo.
echo [OK] Desarrollo disponible en: http://localhost:5173/
echo      Para pararlo: PARAR_TODO.bat
call "%ROOT%\_vista_rapida.bat" dev
goto :fin

:sin_node
echo [ERROR] No se encontro Node.js / npm en el PATH.
echo         Instala Node.js LTS desde https://nodejs.org/
goto :fin_error

:fin
if /i not "%~1"=="--no-pause" pause
endlocal
exit /b 0

:fin_error
echo [ERROR] No se pudo arrancar el modo desarrollo.
if /i not "%~1"=="--no-pause" pause
endlocal
exit /b 1
