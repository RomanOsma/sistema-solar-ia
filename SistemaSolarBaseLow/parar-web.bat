@echo off
setlocal EnableExtensions
title SistemaSolar - Parar web (puerto 5173)
cd /d "%~dp0"

set "NO_PAUSE="
set "EXIT_CODE=0"
if /i "%~1"=="nopause" set "NO_PAUSE=1"

echo ============================================================
echo  Sistema Solar 3D - Parar web
echo ============================================================
echo.

echo Buscando procesos en el puerto 5173...
set "PORT_PID="
for /f "tokens=*" %%P in ('powershell -NoProfile -Command "$c = @(Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue); if ($c.Count -gt 0) { $c.OwningProcess -join [char]32 }"') do set "PORT_PID=%%P"
if not defined PORT_PID goto :already_stopped

echo Cerrando el servidor web (PID: %PORT_PID%)...
for %%P in (%PORT_PID%) do taskkill /PID %%P /T /F >nul 2>nul

echo Esperando a que el puerto 5173 quede libre...
set /a WAIT_SECONDS=0
:wait_free
powershell -NoProfile -Command "$c = @(Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue); if ($c.Count -gt 0) { exit 1 } else { exit 0 }"
if not errorlevel 1 goto :port_free
set /a WAIT_SECONDS+=1
if %WAIT_SECONDS% GEQ 15 goto :port_busy
powershell -NoProfile -Command "Start-Sleep -Seconds 1"
goto :wait_free

:already_stopped
echo La web no estaba arrancada (el puerto 5173 esta libre).
set "EXIT_CODE=0"
goto :finish

:port_free
echo Web detenida. El puerto 5173 ya esta libre.
echo Si queda alguna ventana negra vacia sin texto, puedes cerrarla con la X.
set "EXIT_CODE=0"
goto :finish

:port_busy
echo AVISO: El puerto 5173 sigue ocupado tras 15 segundos.
echo Revisa la ventana "SistemaSolar - Servidor Web (5173)" o el Administrador de tareas.
set "EXIT_CODE=1"
goto :finish

:finish
echo.
if defined NO_PAUSE exit /b %EXIT_CODE%
pause
exit /b %EXIT_CODE%