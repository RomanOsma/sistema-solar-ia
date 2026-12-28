@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
set "RUNTIME=%ROOT%\.runtime"

echo ============================================================
echo   SISTEMA SOLAR CINEMATOGRAFICO - PARAR TODO
echo ============================================================
echo.

set /a DETENIDOS=0

rem 1) Matar los procesos lanzados por nuestros scripts (arbol completo:
rem    cmd -^> npm -^> vite), usando los PIDs guardados en .runtime\*.pid.
for %%K in (dev preview) do (
  set "PF=%RUNTIME%\%%K.pid"
  if exist "!PF!" (
    set "PID="
    set /p PID=<"!PF!"
    if defined PID (
      taskkill /PID !PID! /T /F >nul 2>nul
      if not errorlevel 1 (
        echo [OK] Detenido %%K ^(PID !PID! y sus procesos hijos^)
        set /a DETENIDOS+=1
      ) else (
        echo [INFO] %%K ^(PID !PID!^) ya no estaba en ejecucion
      )
    )
    del /q "!PF!" >nul 2>nul
  )
)

rem 2) Barrido de seguridad: solo procesos de Vite/npm de ESTE proyecto
rem    (se identifica por la ruta del proyecto en la linea de comandos).
rem    Nunca se matan otros Node.js abiertos en el ordenador.
set "PARAR_ROOT=%ROOT%"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$root=$env:PARAR_ROOT; $procs = Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and $_.CommandLine -like ('*' + $root + '*') -and ($_.CommandLine -like '*vite*' -or $_.CommandLine -like '*npm run dev*' -or $_.CommandLine -like '*npm run preview*') }; $n=0; foreach ($p in $procs) { try { Stop-Process -Id $p.ProcessId -Force -ErrorAction Stop; $n++ } catch {} }; if ($n -gt 0) { Write-Output ('[OK] Barrido de seguridad: ' + $n + ' proceso(s) restante(s) detenido(s)') }"

echo.
if !DETENIDOS!==0 (
  echo [INFO] No habia servidores registrados en ejecucion.
) else (
  echo [OK] Total de servicios detenidos: !DETENIDOS!
)
echo      Los logs se conservan en: %RUNTIME%
echo.

if /i not "%~1"=="--no-pause" pause
endlocal
exit /b 0
