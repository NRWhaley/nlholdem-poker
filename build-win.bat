@echo off
REM Build script for Windows - bypasses code signing issues
REM Run this instead of npm run build:win if you encounter permission errors

echo Building NL Hold'em Poker for Windows...
echo.

REM Disable code signing
set CSC_IDENTITY_AUTO_DISCOVERY=false
set CSC_LINK=
set CSC_KEY_PASSWORD=

REM Run electron-builder
call npx electron-builder --win --config.win.sign=null

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo Build successful!
    echo Output directory: dist\
    echo ========================================
    echo.
    dir /B dist\*.exe 2>nul
) else (
    echo.
    echo ========================================
    echo Build failed with error code %ERRORLEVEL%
    echo ========================================
)

pause
