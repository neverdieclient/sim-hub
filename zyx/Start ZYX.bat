@echo off
title ZYX
cd /d "%~dp0"

set PY=py -3.11
%PY% -c "import torch, tokenizers" >nul 2>nul
if not %errorlevel%==0 (
  where python >nul 2>nul
  if %errorlevel%==0 (
    set PY=python
  ) else (
    echo Python 3.11 with torch and tokenizers is required.
    echo Install it, then run this file again.
    pause
    exit /b
  )
)

echo Starting ZYX on http://127.0.0.1:7860/
echo Close this window to stop the model server.
start "" /b %PY% -c "import time, webbrowser; time.sleep(2); webbrowser.open('http://127.0.0.1:7860/')"
%PY% train\server.py --port 7860
pause
