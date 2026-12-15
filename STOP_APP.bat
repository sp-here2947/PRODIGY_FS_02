@echo off
setlocal EnableDelayedExpansion

:: ============================================================
:: FOLIO - Employee Management System
:: STOP_APP.bat
:: Stops only the backend and frontend processes started by
:: START_APP.bat. Never kills unrelated Python, Node.js or other
:: applications.
:: ============================================================

:: --- Detect project root automatically (folder containing this script) ---
set "ROOT=%~dp0"
set "ROOT=%ROOT:~0,-1%"

set "BACKEND_DIR=%ROOT%\backend"
set "FRONTEND_DIR=%ROOT%\frontend"

set "BACKEND_PID_FILE=%TEMP%\folio_backend.pid"
set "FRONTEND_PID_FILE=%TEMP%\folio_frontend.pid"

echo ============================================================
echo  FOLIO - Employee Management System
echo  Shutting down...
echo ============================================================
echo.

set "STOPPED_ANY=0"

:: ------------------------------------------------------------------
:: Stop the backend process (if running, identified by PID file)
:: ------------------------------------------------------------------
if exist "%BACKEND_PID_FILE%" (
    set /p BACKEND_PID=<"%BACKEND_PID_FILE%" 2>nul
    if defined BACKEND_PID (
        echo Backend PID file found: !BACKEND_PID!
        :: Verify the process is still running before touching it
        tasklist /FI "PID eq !BACKEND_PID!" /FO CSV /NH 2>nul | findstr /C:"!BACKEND_PID!" >nul 2>&1
        if errorlevel 1 (
            echo    Backend process !BACKEND_PID! is not running (already stopped).
        ) else (
            echo    Stopping backend process !BACKEND_PID! ...
            taskkill /PID !BACKEND_PID! /T /F >nul 2>&1
            if errorlevel 1 (
                echo    WARNING: Could not stop backend process !BACKEND_PID!.
            ) else (
                echo    [OK] Backend stopped.
                set "STOPPED_ANY=1"
            )
        )
    )
    del "%BACKEND_PID_FILE%" >nul 2>&1
) else (
    echo No backend PID file found (backend may already be stopped).
)

:: ------------------------------------------------------------------
:: Stop the frontend process (if running, identified by PID file)
:: ------------------------------------------------------------------
if exist "%FRONTEND_PID_FILE%" (
    set /p FRONTEND_PID=<"%FRONTEND_PID_FILE%" 2>nul
    if defined FRONTEND_PID (
        echo Frontend PID file found: !FRONTEND_PID!
        :: Verify the process is still running before touching it
        tasklist /FI "PID eq !FRONTEND_PID!" /FO CSV /NH 2>nul | findstr /C:"!FRONTEND_PID!" >nul 2>&1
        if errorlevel 1 (
            echo    Frontend process !FRONTEND_PID! is not running (already stopped).
        ) else (
            echo    Stopping frontend process !FRONTEND_PID! ...
            taskkill /PID !FRONTEND_PID! /T /F >nul 2>&1
            if errorlevel 1 (
                echo    WARNING: Could not stop frontend process !FRONTEND_PID!.
            ) else (
                echo    [OK] Frontend stopped.
                set "STOPPED_ANY=1"
            )
        )
    )
    del "%FRONTEND_PID_FILE%" >nul 2>&1
) else (
    echo No frontend PID file found (frontend may already be stopped).
)

:: Clean up any leftover PID files
if exist "%BACKEND_PID_FILE%" del "%BACKEND_PID_FILE%" >nul 2>&1
if exist "%FRONTEND_PID_FILE%" del "%FRONTEND_PID_FILE%" >nul 2>&1

echo.
if "%STOPPED_ANY%"=="1" (
    echo ============================================================
    echo  FOLIO backend and frontend have been shut down.
    echo ============================================================
) else (
    echo ============================================================
    echo  Nothing was running (or already stopped). No action taken.
    echo ============================================================
)
echo.
echo Safe to run again at any time.
echo.
pause
