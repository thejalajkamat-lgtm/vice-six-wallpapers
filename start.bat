@echo off
cd /d "%~dp0"
echo Starting the VICE SIX gallery at http://127.0.0.1:8080/
start "VICE SIX server" /min cmd /c "python -m http.server 8080 --bind 127.0.0.1"
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:8080/"
echo.
echo The gallery is running. Close the minimised "VICE SIX server" window to stop it.
