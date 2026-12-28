@echo off
setlocal
chcp 65001 >nul
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
cd /d "%ROOT%"

echo ============================================================
echo   SISTEMA SOLAR CINEMATOGRAFICO - PREVIEW DE PRODUCCION
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 goto :sin_node

if not exist "node_modules" (
  echo [AVISO] Faltan dependencias. Instalando primero...
  call "%ROOT%\INSTALAR.bat" --no-pause
  if errorlevel 1 goto :fin_error
)

if not exist "dist\index.html" (
  echo [AVISO] No hay compilacion previa. Compilando...
  call "%ROOT%\COMPILAR.bat" --no-pause
  if errorlevel 1 goto :fin_error
)

echo Arrancando servidor de produccion en el puerto 5200...
call "%ROOT%\_lanzar.bat" "Preview" "npm run preview -- --port 5200 --strictPort" "preview"
if errorlevel 1 goto :fin_error

echo.
echo [OK] Preview disponible en: http://localhost:5200/
echo      Para ver la version mas reciente tras editar codigo, ejecuta COMPILAR.bat
echo      Para pararlo: PARAR_TODO.bat
call "%ROOT%\_vista_rapida.bat" preview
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
echo [ERROR] No se pudo arrancar el preview.
if /i not "%~1"=="--no-pause" pause
endlocal
exit /b 1
