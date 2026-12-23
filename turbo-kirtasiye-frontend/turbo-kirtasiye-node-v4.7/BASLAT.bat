@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Node.js 24 veya daha yeni surum kurmaniz gerekiyor.
 pause
 exit /b 1
)
echo Tarayicida http://localhost:3000 adresini acin.
node server.js
pause
