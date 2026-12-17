@echo off
cd /d "%~dp0"
node -e "if(Number(process.versions.node.split('.')[0])<24)process.exit(1)"
if errorlevel 1 (
 echo Install Node.js 24 LTS from https://nodejs.org/ and then reopen this file.
 pause
 exit /b 1
)
node local/start.mjs --open
pause
