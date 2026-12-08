@echo off
cd /d "%~dp0.."
echo Abrindo o portfolio em http://localhost:8000
echo Para parar o servidor, feche esta janela.
start "" http://localhost:8000
python -m http.server 8000 || py -m http.server 8000
pause
