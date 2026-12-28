@echo off
rem Alias de compatibilidad: arranca igual que inicio.bat
call "%~dp0inicio.bat" %*
exit /b %ERRORLEVEL%
