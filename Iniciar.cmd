@echo off
cd /d "%~dp0"
if not exist node_modules call npm ci --ignore-scripts --no-audit --no-fund
if not exist node_modules exit /b 1
echo Abra http://127.0.0.1:4318/ no navegador.
node local.mjs
pause
