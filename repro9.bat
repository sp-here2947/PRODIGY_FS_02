@echo off
setlocal EnableDelayedExpansion
set "ROOT=C:\Users\91934\Desktop\TASK 2\PRODIGY_FS_02"
set "BACKEND_DIR=%ROOT%\backend"
set "FRONTEND_DIR=%ROOT%\frontend"
set "VENV_DIR=%BACKEND_DIR%\.venv"
set "PYTHON_EXE=%VENV_DIR%\Scripts\python.exe"

set "BACKEND_PORT=8000"
set "FRONTEND_PORT=5173"
set "BACKEND_URL=http://127.0.0.1:%BACKEND_PORT%"
set "HEALTH_URL=%BACKEND_URL%/api/health"
set "DOCS_URL=http://127.0.0.1:%BACKEND_PORT%/docs"
set "FRONTEND_URL=http://localhost:%FRONTEND_PORT%"

set "BACKEND_PID_FILE=%TEMP%\folio_backend.pid"
set "FRONTEND_PID_FILE=%TEMP%\folio_frontend.pid"

:: Remove stale PID files from a previous run
if exist "%BACKEND_PID_FILE%" del "%BACKEND_PID_FILE%" >nul 2>&1
if exist "%FRONTEND_PID_FILE%" del "%FRONTEND_PID_FILE%" >nul 2>&1

echo ============================================================
echo  FOLIO - Employee Management System
echo  Starting backend and frontend...
echo ============================================================
echo Project root: %ROOT%
echo.

:: ------------------------------------------------------------------
:: 1. Check whether Python is installed
:: ------------------------------------------------------------------
where python >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found
    goto :pause_end
)
echo [OK] Python found.

:: ------------------------------------------------------------------
:: 2. Check whether the backend virtual environment exists
:: ------------------------------------------------------------------
if not exist "%PYTHON_EXE%" (
    echo Creating backend virtual environment...
    python -m venv "%VENV_DIR%"
    if errorlevel 1 (
        echo ERROR: Failed to create venv
        goto :pause_end
    )
    echo [OK] Virtual environment created.
) else (
    echo [OK] Backend virtual environment already exists.
)

echo Installing backend dependencies...
call "%VENV_DIR%\Scripts\activate.bat" >nul 2>&1
pip install -q -r "%BACKEND_DIR%\requirements.txt" >nul 2>&1
if errorlevel 1 (
    echo WARNING: pip issues
) else (
    echo [OK] Backend dependencies ready.
)

echo DEBUG_STEP4_BEFORE
if exist "%BACKEND_DIR%\.env" (
    echo [OK] backend/.env already present.
) else (
    if exist "%BACKEND_DIR%\.env.example" (
        copy "%BACKEND_DIR%\.env.example" "%BACKEND_DIR%\.env" >nul
        echo NOTE: .env created
    )
)
echo DEBUG_STEP4_AFTER
:pause_end
echo done
