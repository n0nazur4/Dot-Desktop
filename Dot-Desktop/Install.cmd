@echo off
setlocal
chcp 65001 >nul
node -e "if(Number(process.versions.node.split('.')[0])<24)process.exit(1)" >nul 2>&1
if errorlevel 1 (
  echo Please install Node.js 24 or later and run Install.cmd again.
  pause
  exit /b 1
)
node --no-warnings "%~dp0install.cjs"
if errorlevel 1 (
  echo Install failed. Read the message above.
  pause
  exit /b 1
)
pause
