@echo off
setlocal
set "IMPECCABLE_OFFLINE=1"
set "IMPECCABLE_NO_TELEMETRY=1"
set "IMPECCABLE_NO_UPDATE_CHECK=1"
set "IMPECCABLE_NO_STALENESS_CHECK=1"
set "IMPECCABLE_SKILL_DIR=%~dp0.."
set "IMPECCABLE_SELF=%~f0"
"%~dp0bin\windows-x64\impeccable.exe" %*
exit /b %errorlevel%
