@echo off
setlocal
cd /d "%~dp0"

if not exist .venv\Scripts\python.exe (
    py -3 -m venv .venv
    if errorlevel 1 exit /b 1
)

call .venv\Scripts\python.exe -m pip install -r requirements-build.txt
if errorlevel 1 exit /b 1

call .venv\Scripts\python.exe -m PyInstaller --noconfirm --clean --onedir --name FormatadorApp --add-data "templates;templates" --add-data "static;static" app.py
if errorlevel 1 exit /b 1

echo.
echo Build concluido em dist\FormatadorApp\FormatadorApp.exe
echo Abra installer.iss no Inno Setup para gerar o instalador.
pause
