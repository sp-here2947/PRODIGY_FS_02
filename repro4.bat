@echo off
setlocal EnableDelayedExpansion
set "ROOT=C:\Users\91934\Desktop\TASK 2\PRODIGY_FS_02"
set "BACKEND_DIR=%ROOT%\backend"
set "VENV_DIR=%BACKEND_DIR%\.venv"
set "PYTHON_EXE=%VENV_DIR%\Scripts\python.exe"
set "BACKEND_PID_FILE=%TEMP%\folio_backend.pid"

echo Project root: %ROOT%
echo.

where python >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found
    goto :pause_end
)
echo [OK] Python found.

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
