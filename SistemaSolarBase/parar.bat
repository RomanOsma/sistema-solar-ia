@echo off
setlocal
cd /d "%~dp0"
rem Leer el PID si existe (opcional)
set PIDFILE=%TEMP%\sistema-solar-dev.pid
if exist "%PIDFILE%" (
    for /f %%a in ("%PIDFILE%") do set SAVED_PID=%%a
    echo PID guardado: %SAVED_PID%
)
rem Detener todos los procesos node/vite relacionados
taskkill /IM node.exe /T /F 2>nul
if errorlevel 1 (
    echo No se pudieron detener los procesos node
) else (
    echo Procesos node detenidos correctamente
)
rem Borrar el archivo de PID
del "%PIDFILE%" 2>nul
echo Servidor detenido. Pulse cualquier tecla para salir.
pause >nul