@echo off
cd /d "%~dp0"
title Cartagena Virtual - Cartagena en miniatura
python scripts\serve.py 8794 --miniatura
if errorlevel 1 pause
