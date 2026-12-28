@echo off
setlocal
cd /d "%~dp0"
rem Comprobar node y npm
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js no encontrado
    exit /b 1
)
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: npm no encontrado
    exit /b 1
)
rem Iniciar el servidor npm run dev
echo Iniciando servidor...
npm run dev >nul 2>&1 &
timeout /t 5 /nobreak >nul
echo Abriendo navegador...
cmd /c start "" "http://localhost:5173"