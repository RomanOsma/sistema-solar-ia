@echo off
setlocal EnableExtensions
title SistemaSolar - Iniciar Strata (puerto 8080)
cd /d "%~dp0"

set "SOLO_MODE="
set "EXIT_CODE=0"
set "STRATA_OK="
if /i "%~1"=="solo" set "SOLO_MODE=1"

echo ============================================================
echo  Sistema Solar 3D - Iniciar Strata
echo ============================================================
echo.

set "STRATA_CMD=%LOCALAPPDATA%\Strata\terminal\current\bin\strata.cmd"
if exist "%STRATA_CMD%" goto :strata_found
where strata >nul 2>nul
if errorlevel 1 goto :strata_missing
set "STRATA_CMD=strata"
:strata_found

echo Arrancando Strata (modelo compact, 128K) en el puerto 8080.
echo La primera vez puede tardar varios minutos mientras carga en VRAM...
if "%STRATA_CMD%"=="strata" goto :launch_plain
call "%STRATA_CMD%" launch --model compact --family qwen4-35b-a3b --context 128k --access local --port 8080 --restart --no-tui --yes
goto :launch_done
:launch_plain
call strata launch --model compact --family qwen4-35b-a3b --context 128k --access local --port 8080 --restart --no-tui --yes

:launch_done
set "STRATA_LAUNCH_CODE=%ERRORLEVEL%"
echo Comprobando el puerto 8080...
set "PORT8080="
for /f "tokens=*" %%P in ('powershell -NoProfile -Command "$c = @(Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue); if ($c.Count -gt 0) { $c.OwningProcess -join [char]32 }"') do set "PORT8080=%%P"
if not defined PORT8080 goto :strata_bad
if not "%STRATA_LAUNCH_CODE%"=="0" goto :strata_bad

echo Strata listo en http://127.0.0.1:8080/v1 (modelo compact 128K).
set "STRATA_OK=1"
set "EXIT_CODE=0"
if defined SOLO_MODE goto :finish
goto :start_web_from_strata

:strata_missing
echo No encuentro el comando de Strata. Revisa que Strata esta instalado en esta PC.
set "EXIT_CODE=1"
if defined SOLO_MODE goto :finish
goto :start_web_from_strata

:strata_bad
echo ERROR: Strata no quedo listo en el puerto 8080.
echo Suele deberse a VRAM ocupada por otro programa (ComfyUI, juegos...) o a un perfil incompatible.
echo Prueba a ejecutar parar-strata.bat y volver a intentarlo.
set "EXIT_CODE=1"
if defined SOLO_MODE goto :finish
goto :start_web_from_strata

:start_web_from_strata
echo.
echo Abriendo la web para la vista rapida...
call "%~dp0iniciar-web.bat" nopause
set "WEB_CODE=%ERRORLEVEL%"

echo.
echo ============================================================
echo  Resumen
echo ============================================================
if defined STRATA_OK goto :summary_strata_ok
echo Strata: NO LISTO (http://127.0.0.1:8080/v1)
echo         La web se puede ver igual; lo que no funcionara hasta arreglar Strata
echo         son los subagentes de IA que usen Strata.
goto :summary_web

:summary_strata_ok
echo Strata: listo en http://127.0.0.1:8080/v1 (modelo compact 128K)

:summary_web
if "%WEB_CODE%"=="0" goto :summary_web_ok
echo Web:    NO SE PUDO CONFIRMAR en http://localhost:5173 (revisa la ventana del servidor web).
set "EXIT_CODE=1"
goto :finish

:summary_web_ok
echo Web:    lista en http://localhost:5173 (vista rapida abierta en el navegador).
if not defined STRATA_OK set "EXIT_CODE=1"

:finish
echo.
pause
exit /b %EXIT_CODE%