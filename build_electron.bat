@echo off
setlocal
cd /d "%~dp0"

if not exist .venv\Scripts\python.exe (
    py -3 -m venv .venv
    if errorlevel 1 exit /b 1
)

call .venv\Scripts\python.exe -m pip install -r requirements-build.txt
if errorlevel 1 exit /b 1

call .venv\Scripts\python.exe -m PyInstaller --noconfirm --onedir --name FormatadorApp --add-data "templates;templates" --add-data "static;static" app.py
if errorlevel 1 exit /b 1

cd desktop
call npm install
if errorlevel 1 exit /b 1
call npm run dist
if errorlevel 1 exit /b 1

echo.
echo Instalador Electron gerado em release-electron\FormatadorApp-Electron-Setup-0.2.0.exe
pause
