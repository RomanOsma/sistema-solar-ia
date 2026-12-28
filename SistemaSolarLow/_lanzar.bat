@echo off
rem ===========================================================================
rem  _lanzar.bat  -  Helper interno de arranque en segundo plano
rem  Uso: call "%~dp0_lanzar.bat" "Titulo" "comando a ejecutar" "clave_pid"
rem
rem  Lanza el comando en una ventana oculta, guarda el PID del proceso padre en
rem  .runtime\<clave>.pid y redirige toda la salida a .runtime\<clave>.log.
rem  PARAR_TODO.bat usa esos PIDs (con taskkill /T) para matar solo los
rem  procesos de este proyecto y no otros Node.js abiertos en el ordenador.
rem ===========================================================================
setlocal enabledelayedexpansion
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
set "RUNTIME=%ROOT%\.runtime"
set "TITLE_LABEL=%~1"
set "LAUNCH_CMD=%~2"
set "KEY=%~3"

if "%KEY%"=="" (
  echo [ERROR] Uso: _lanzar.bat "Titulo" "comando" "clave"
  exit /b 1
)
if not exist "%RUNTIME%" mkdir "%RUNTIME%"

rem Si ya habia una instancia anterior con esta misma clave, se detiene solo
rem a ella (y sus procesos hijos) antes de arrancar la nueva.
set "OLD_PID=%RUNTIME%\%KEY%.pid"
if exist "%OLD_PID%" (
  set "OLD="
  set /p OLD=<"%OLD_PID%"
  if defined OLD taskkill /PID !OLD! /T /F >nul 2>nul
  del /q "%OLD_PID%" >nul 2>nul
)

set "LAUNCH_LOG=%RUNTIME%\%KEY%.log"
set "LAUNCH_PID=%RUNTIME%\%KEY%.pid"
set "PROJ_ROOT=%ROOT%"

rem Los parametros se pasan por variables de entorno para evitar problemas de
rem comillas al construir la linea de comandos de PowerShell.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $line = 'chcp 65001 >nul & ' + $env:LAUNCH_CMD + ' >> \"' + $env:LAUNCH_LOG + '\" 2>&1'; $p = Start-Process -FilePath 'cmd.exe' -ArgumentList ('/c \"' + $line + '\"') -WorkingDirectory $env:PROJ_ROOT -WindowStyle Hidden -PassThru; Set-Content -LiteralPath $env:LAUNCH_PID -Value $p.Id -Encoding ascii; Write-Output ('  ' + $p.Id)"

if errorlevel 1 (
  echo [ERROR] No se pudo arrancar %TITLE_LABEL%
  exit /b 1
)
echo [OK] %TITLE_LABEL% arrancado en segundo plano ^(PID guardado^)
echo      Log: %LAUNCH_LOG%
endlocal
