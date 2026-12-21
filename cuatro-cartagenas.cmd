@echo off
cd /d "%~dp0"
title Cartagena Virtual - Cuatro Cartagenas
python scripts\serve.py 8794 --epocas
if errorlevel 1 pause
