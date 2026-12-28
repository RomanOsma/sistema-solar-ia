@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
set "RUNTIME=%ROOT%\.runtime"

echo ============================================================
echo   SISTEMA SOLAR CINEMATOGRAFICO - ESTADO
echo ============================================================
echo.

for %%K in (dev preview) do (
  set "PF=%RUNTIME%\%%K.pid"
  if exist "!PF!" (
    set "PID="
    set /p PID=<"!PF!"
    tasklist /FI "PID eq !PID!" /NH 2>nul | findstr /I "!PID!" >nul
    if not errorlevel 1 (
      echo [ACTIVO] %%K ^(PID !PID!^)
    ) else (
      echo [DETENIDO] %%K ^(PID guardado !PID! no existe^)
    )
  ) else (
    echo [DETENIDO] %%K ^(sin PID guardado^)
  )
)

echo.
set "CODE_DEV="
set "CODE_PREVIEW="
for /f "delims=" %%C in ('curl.exe -s -o NUL -w "%%{http_code}" --max-time 2 http://localhost:5173/ 2^>nul') do set "CODE_DEV=%%C"
for /f "delims=" %%C in ('curl.exe -s -o NUL -w "%%{http_code}" --max-time 2 http://localhost:5200/ 2^>nul') do set "CODE_PREVIEW=%%C"
echo Puerto 5173 ^(desarrollo^) : HTTP !CODE_DEV!
echo Puerto 5200 ^(produccion^): HTTP !CODE_PREVIEW!

echo.
if exist "%ROOT%\node_modules" (echo [OK] Dependencias instaladas) else (echo [FALTA] Dependencias: ejecuta INSTALAR.bat)
if exist "%ROOT%\dist\index.html" (echo [OK] Compilacion dist presente) else (echo [FALTA] Compilacion: ejecuta COMPILAR.bat)

echo.
echo Logs: %RUNTIME%\*.log
echo.
pause
endlocal
exit /b 0
