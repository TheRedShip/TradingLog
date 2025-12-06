@echo off
echo Starting Frontend and Backend Servers in Windows Terminal...
echo.

REM Get the directory where this script is located
set SCRIPT_DIR=%~dp0

REM Start Windows Terminal with split panes
wt -w 0 new-tab --title "Dev Servers" cmd /k "cd /d %SCRIPT_DIR%backend && python main.py" ; split-pane --title "Frontend" cmd /k "cd /d %SCRIPT_DIR%frontend && npm run dev"

echo.
echo Servers started in Windows Terminal with split panes.
echo.