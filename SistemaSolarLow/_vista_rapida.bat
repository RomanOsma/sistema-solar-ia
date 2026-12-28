@echo off
setlocal
rem Ayuda interna: abre una vista solo cuando el servidor responde.
rem Uso: call _vista_rapida.bat dev | preview | todo
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
set "MODE=%~1"
if "%MODE%"=="" set "MODE=todo"
if /i "%MODE%"=="dev" goto :dev
if /i "%MODE%"=="preview" goto :preview
if /i not "%MODE%"=="todo" goto :error_modo

call :preparar_preview
if errorlevel 1 goto :error
call :asegar dev 5173 "npm run dev -- --port 5173 --strictPort"
if errorlevel 1 goto :error
goto :abrir_preview

:dev
call :asegar dev 5173 "npm run dev -- --port 5173 --strictPort"
if errorlevel 1 goto :error
echo [OK] Abriendo http://localhost:5173/
start "" "http://localhost:5173/"
if errorlevel 1 goto :error
exit /b 0

:preview
call :preparar_preview
if errorlevel 1 goto :error
:abrir_preview
echo [OK] Abriendo http://localhost:5200/
start "" "http://localhost:5200/"
if errorlevel 1 goto :error
exit /b 0

:preparar_preview
if exist "%ROOT%\dist\index.html" goto :iniciar_preview
echo [INFO] No hay compilacion: compilando antes de abrir la vista.
setlocal
set "VISTA_RAPIDA_ACTIVE=1"
call "%ROOT%\COMPILAR.bat" --no-pause
if errorlevel 1 (endlocal & exit /b 1)
endlocal
:iniciar_preview
call :asegar preview 5200 "npm run preview -- --port 5200 --strictPort"
exit /b 0

:asegar
set "SKEY=%~1"
set "SURL=http://localhost:%~2/"
set "SCMD=%~3"
call :comprobar
if not errorlevel 1 goto :listo
echo [INFO] Arrancando %SKEY% en %SURL% ...
call "%ROOT%\_lanzar.bat" "%SKEY%" "%SCMD%" "%SKEY%"
if errorlevel 1 exit /b 1
set /a INTENTOS=0
:esperar
set /a INTENTOS+=1
ping -n 2 127.0.0.1 >nul
call :comprobar
if not errorlevel 1 goto :listo
if %INTENTOS% gtr 6 exit /b 0
goto :esperar
:listo
echo [OK] Proyecto disponible en %SURL%
exit /b 0

:comprobar
rem Solo chequea HTTP 200; no busca texto en el cuerpo.
curl.exe -fs --max-time 2 "%SURL%" 2>nul
exit /b %errorlevel%

:error_modo
echo [ERROR] Modo de vista rapida desconocido: %MODE%
exit /b 1
:error
echo [ERROR] No se pudo abrir la vista rapida del proyecto.
exit /b 1
