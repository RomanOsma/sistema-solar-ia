@echo off
setlocal
cd /d "%~dp0"
rem Comprobar que node y npm existen
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js no encontrado. Instala Node.js desde https://nodejs.org
    exit /b 1
)
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: npm no encontrado. Instala Node.js que incluye npm
    exit /b 1
)
rem Ejecutar el script de verificacion de entorno
powershell -ExecutionPolicy Bypass -File .\scripts\comprobar-entorno.ps1
rem Ejecutar npm install
call npm install
if errorlevel 1 (
    echo Error durante npm install
    exit /b 1
)
echo Instalacion completada exitosamente
rem Llamar a iniciar.bat
call "%~dp0iniciar.bat"