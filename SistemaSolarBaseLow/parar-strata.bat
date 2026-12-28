@echo off
setlocal EnableExtensions
title SistemaSolar - Parar Strata (puerto 8080)
cd /d "%~dp0"

set "NO_PAUSE="
set "EXIT_CODE=0"
if /i "%~1"=="nopause" set "NO_PAUSE=1"

echo ============================================================
echo  Sistema Solar 3D - Parar Strata
echo ============================================================
echo.

set "STRATA_CMD=%LOCALAPPDATA%\Strata\terminal\current\bin\strata.cmd"
if exist "%STRATA_CMD%" goto :strata_found
where strata >nul 2>nul
if errorlevel 1 goto :strata_missing
set "STRATA_CMD=strata"
:strata_found

echo Deteniendo Strata (launch --stop)...
if "%STRATA_CMD%"=="strata" goto :stop_plain
call "%STRATA_CMD%" launch --stop
goto :stop_done
:stop_plain
call strata launch --stop
:stop_done

echo Esperando 5 segundos a que se libere el puerto 8080...
powershell -NoProfile -Command "Start-Sleep -Seconds 5"

set "PORT8080="
for /f "tokens=*" %%P in ('powershell -NoProfile -Command "$c = @(Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue); if ($c.Count -gt 0) { $c.OwningProcess -join [char]32 }"') do set "PORT8080=%%P"
if defined PORT8080 goto :still_listening

echo Strata detenido. Memoria de grafica (VRAM) liberada.
set "EXIT_CODE=0"
goto :finish

:strata_missing
echo No encuentro el comando de Strata. Revisa que Strata esta instalado en esta PC.
set "EXIT_CODE=1"
goto :finish

:still_listening
echo AVISO: El puerto 8080 sigue ocupado: puede que Strata se iniciara desde otra aplicacion.
echo Revisa el Administrador de tareas si quieres cerrarlo.
set "EXIT_CODE=1"
goto :finish

:finish
echo.
if defined NO_PAUSE exit /b %EXIT_CODE%
pause
exit /b %EXIT_CODE%