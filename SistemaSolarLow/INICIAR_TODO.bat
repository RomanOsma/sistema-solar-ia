@echo off
setlocal
chcp 65001 >nul
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
cd /d "%ROOT%"
rem Los sub-scripts (INSTALAR/COMPILAR) no abren la vista rapida:
rem INICIAR_TODO termina abriendola una sola vez.
set "VISTA_RAPIDA_ACTIVE=1"
echo ============================================================
echo   SISTEMA SOLAR CINEMATOGRAFICO - INICIAR TODO
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 goto :sin_node
where npm >nul 2>nul
if errorlevel 1 goto :sin_node

echo [1/5] Comprobando dependencias...
if not exist "node_modules" (
  echo       No hay node_modules: instalando por primera vez...
  call "%ROOT%\INSTALAR.bat" --no-pause
  if errorlevel 1 goto :fin_error
) else (
  echo       [OK] node_modules presente
)

echo.
echo [2/5] Deteniendo instancias anteriores si las hubiera...
call "%ROOT%\PARAR_TODO.bat" --no-pause
if errorlevel 1 goto :fin_error

echo.
echo [3/5] Compilando produccion ^(TypeScript + Vite^)...
call "%ROOT%\COMPILAR.bat" --no-pause
if errorlevel 1 goto :fin_error

echo.
echo [4/5] Arrancando servidores en segundo plano...
call "%ROOT%\_lanzar.bat" "Preview produccion" "npm run preview -- --port 5200 --strictPort" "preview"
if errorlevel 1 goto :fin_error
call "%ROOT%\_lanzar.bat" "Desarrollo Vite" "npm run dev -- --port 5173 --strictPort" "dev"
if errorlevel 1 goto :fin_error

echo.
echo [5/5] Comprobando que los servidores respondan...
ping -n 4 127.0.0.1 >nul
set "IP_LAN="
for /f "delims=" %%I in ('powershell -NoProfile -Command "@(Get-NetIPAddress -AddressFamily IPv4 -IPAddress '192.168.*','10.*')[0].IPAddress"') do set "IP_LAN=%%I"

set "OK_PREVIEW="
set "OK_DEV="
for /f "delims=" %%C in ('curl.exe -s -o NUL -w "%%{http_code}" http://localhost:5200/ 2^>nul') do set "OK_PREVIEW=%%C"
for /f "delims=" %%C in ('curl.exe -s -o NUL -w "%%{http_code}" http://localhost:5173/ 2^>nul') do set "OK_DEV=%%C"

echo.
echo ============================================================
echo   TODO LISTO
echo ============================================================
if "%OK_PREVIEW%"=="200" (
  echo [OK] Produccion  : http://localhost:5200/
) else (
  echo [AVISO] Preview no responde aun; revisa .runtime\preview.log
)
if "%OK_DEV%"=="200" (
  echo [OK] Desarrollo  : http://localhost:5173/
) else (
  echo [AVISO] Desarrollo no responde aun; revisa .runtime\dev.log
)
if defined IP_LAN echo [OK] Desde movil/tablet : http://%IP_LAN%:5200/
echo.
echo Logs y PIDs : %ROOT%\.runtime
echo Parar todo  : PARAR_TODO.bat
echo ============================================================
echo.

call "%ROOT%\_vista_rapida.bat" todo
goto :fin

:sin_node
echo [ERROR] No se encontro Node.js / npm en el PATH.
echo         Instala Node.js LTS desde https://nodejs.org/ y vuelve a intentarlo.
goto :fin_error

:fin_error
echo.
echo [ERROR] No se pudo iniciar el proyecto. Revisa los mensajes de arriba.
if /i not "%~1"=="--no-pause" pause
endlocal
exit /b 1

:fin
if /i not "%~1"=="--no-pause" pause
endlocal
exit /b 0
