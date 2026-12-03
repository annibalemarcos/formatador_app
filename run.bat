@echo off
mode con: cols=68 lines=14
cd /d %~dp0
echo ========================================
echo Formatador de Listas - Flask porta 5442
echo ========================================
if not exist .venv (
    echo Criando ambiente virtual...
    python -m venv .venv
    if errorlevel 1 exit /b 1
    call .venv\Scripts\activate
    echo Instalando dependencias...
    python -m pip install -r requirements.txt
    if errorlevel 1 exit /b 1
    call .venv\Scripts\deactivate
)
echo Abrindo app em http://127.0.0.1:5442
call .venv\Scripts\python.exe app.py
pause
