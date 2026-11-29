@echo off
title ZYX Code
cd /d "%~dp0"

where py >nul 2>nul
if %errorlevel%==0 (
  py -3.11 -c "import torch, tokenizers" >nul 2>nul
  if %errorlevel%==0 (
    start "" py -3.11 "%~dp0train\zyxcode.py"
    exit /b
  )
)

where python >nul 2>nul
if %errorlevel%==0 (
  start "" python "%~dp0train\zyxcode.py"
  exit /b
)

echo Python 3.11 with torch and tokenizers is required.
echo Install it, then run this file again.
pause
