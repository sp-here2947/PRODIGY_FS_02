@echo off
setlocal EnableDelayedExpansion

:: ============================================================
:: FOLIO - Employee Management System
:: START_APP.bat
:: Starts the FastAPI backend and the React/Vite frontend.
:: ============================================================

:: --- Detect project root automatically (folder containing this script) ---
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
    echo ERROR: Python is not installed or not on PATH.
    echo Please install Python from https://www.python.org/ and run this script again.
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
        echo ERROR: Failed to create the virtual environment.
        goto :pause_end
    )
    echo [OK] Virtual environment created.
) else (
    echo [OK] Backend virtual environment already exists.
)

:: ------------------------------------------------------------------
:: 3. Install backend dependencies if required
:: ------------------------------------------------------------------
echo Installing backend dependencies (this may take a moment)...
call "%VENV_DIR%\Scripts\activate.bat" >nul 2>&1
pip install -q -r "%BACKEND_DIR%\requirements.txt" >nul 2>&1
if errorlevel 1 (
    echo WARNING: pip install reported issues. The backend may still work if
    echo           dependencies were already installed.
) else (
    echo [OK] Backend dependencies ready.
)

:: ------------------------------------------------------------------
:: 4. Prepare backend .env (from .env.example if missing)
:: ------------------------------------------------------------------
echo DEBUG_STEP4_BEFORE
if exist "%BACKEND_DIR%\.env" (
    echo [OK] backend/.env already present.
) else (
    if exist "%BACKEND_DIR%\.env.example" (
        copy "%BACKEND_DIR%\.env.example" "%BACKEND_DIR%\.env" >nul
        echo NOTE: backend/.env created from .env.example (development only).
        echo       Edit backend/.env before using this for anything other than a demo.
    )
)
echo DEBUG_STEP4_AFTER


