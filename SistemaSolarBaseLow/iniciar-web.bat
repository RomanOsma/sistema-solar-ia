@echo off
setlocal EnableExtensions
title SistemaSolar - Iniciar web (puerto 5173)
cd /d "%~dp0"

set "NO_PAUSE="
set "EXIT_CODE=0"
if /i "%~1"=="nopause" set "NO_PAUSE=1"

echo ============================================================
echo  Sistema Solar 3D - Iniciar web
echo ============================================================
echo.

where npm >nul 2>nul
if errorlevel 1 goto :no_npm

if not exist "node_modules" goto :need_install
goto :check_port

:need_install
echo [1/3] No encuentro la carpeta node_modules.
echo       Instalando dependencias con npm install (puede tardar unos minutos)...
call npm install
if errorlevel 1 goto :install_failed
echo       Dependencias instaladas.
goto :check_port

:no_npm
echo ERROR: No encuentro npm en este equipo.
echo Instala Node.js LTS desde https://nodejs.org y vuelve a hacer doble clic.
set "EXIT_CODE=1"
goto :finish

:install_failed
echo ERROR: npm install fallo. Revisa tu conexion a Internet y vuelve a intentarlo.
set "EXIT_CODE=1"
goto :finish

:check_port
echo [2/3] Comprobando el puerto 5173...
set "PORT_PID="
for /f "tokens=*" %%P in ('powershell -NoProfile -Command "$c = @(Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue); if ($c.Count -gt 0) { $c.OwningProcess -join [char]32 }"') do set "PORT_PID=%%P"
if defined PORT_PID goto :already_running

echo       El puerto 5173 esta libre. Arrancando el servidor web...
start "SistemaSolar - Servidor Web (5173)" /D "%~dp0" cmd /k "npm run dev -- --port 5173 --strictPort"

echo       Esperando a que la web responda en http://localhost:5173 (hasta 90 segundos)...
set /a TRIES=0
:wait_http
powershell -NoProfile -Command "try { $r=Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:5173' -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; exit 1"
if not errorlevel 1 goto :http_ok
set /a TRIES+=1
if %TRIES% GEQ 45 goto :http_timeout
powershell -NoProfile -Command "Start-Sleep -Seconds 2"
goto :wait_http

:already_running
echo La web ya estaba arrancada en http://localhost:5173
echo Abriendo el navegador...
start "" "http://localhost:5173"
set "EXIT_CODE=0"
goto :finish

:http_ok
echo [3/3] La web esta arrancada en http://localhost:5173
echo Abriendo el navegador...
start "" "http://localhost:5173"
set "EXIT_CODE=0"
goto :finish

:http_timeout
echo ERROR: No se pudo confirmar que la web respondiera en 90 segundos.
echo Revisa la ventana "SistemaSolar - Servidor Web (5173)" para ver el mensaje de Vite.
set "EXIT_CODE=1"
goto :finish

:finish
echo.
if defined NO_PAUSE exit /b %EXIT_CODE%
pause
exit /b %EXIT_CODE%