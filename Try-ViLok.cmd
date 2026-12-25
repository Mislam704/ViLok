@echo off
if exist "%~dp0vilok.exe" (
    "%~dp0vilok.exe" demo
) else (
    cargo run --manifest-path "%~dp0Cargo.toml" -- demo
)
pause
