@echo off
setlocal
set "SCRIPT_DIR=%~dp0"

if exist "%SCRIPT_DIR%vilok.exe" (
    "%SCRIPT_DIR%vilok.exe" demo
    set "EXIT_CODE=%ERRORLEVEL%"
) else if exist "%SCRIPT_DIR%Cargo.toml" (
    where cargo >nul 2>&1
    if errorlevel 1 (
        echo ViLok could not find vilok.exe or Rust's cargo tool.
        echo If you downloaded a ZIP, make sure you extracted the whole folder first.
        echo See START-HERE.txt or docs\installation.md for help.
        set "EXIT_CODE=1"
    ) else (
        cargo run --manifest-path "%SCRIPT_DIR%Cargo.toml" -- demo
        set "EXIT_CODE=%ERRORLEVEL%"
    )
) else (
    echo ViLok could not find vilok.exe next to this launcher.
    echo Make sure you extracted the entire ZIP archive before double-clicking Try-ViLok.cmd.
    echo See START-HERE.txt for help.
    set "EXIT_CODE=1"
)

if not "%EXIT_CODE%"=="0" (
    echo.
    echo ViLok stopped with error code %EXIT_CODE%.
)
echo.
pause
exit /b %EXIT_CODE%
