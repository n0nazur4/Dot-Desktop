@echo off
setlocal
chcp 65001 >nul
echo Remove Dot Desktop Standalone from this Windows user?
echo Your pairing and task history will be kept.
choice /C YN /N /M "Continue? [Y/N] "
if errorlevel 2 exit /b 0
if not errorlevel 1 exit /b 1
node --no-warnings "%~dp0install.cjs" --uninstall
if errorlevel 1 (
  echo Uninstall failed. Read the message above.
  pause
  exit /b 1
)
pause
