@echo off
setlocal
cd /d "%~dp0"
rem Ejecutar npm test y npm run build
call npm test
set TEST_ERRORLEVEL=%errorlevel%
call npm run build
set BUILD_ERRORLEVEL=%errorlevel%
rem Mostrar resumen
echo.
echo === Resumen de verificacion ===
echo Tests (npm test): %TEST_ERRORLEVEL%
echo Build (npm run build): %BUILD_ERRORLEVEL%
if %TEST_ERRORLEVEL% equ 0 (
    echo [OK] Tests superados
) else (
    echo [FALLO] Tests con errores
)
if %BUILD_ERRORLEVEL% equ 0 (
    echo [OK] Build completado exitosamente
) else (
    echo [FALLO] Errores en el build
)
echo.
pause