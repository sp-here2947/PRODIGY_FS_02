@echo off
setlocal EnableDelayedExpansion
set "VENV_DIR=C:\Users\91934\Desktop\TASK 2\PRODIGY_FS_02\backend\.venv"
set "BACKEND_DIR=C:\Users\91934\Desktop\TASK 2\PRODIGY_FS_02\backend"
call "%VENV_DIR%\Scripts\activate.bat" >nul 2>&1
pip install -q -r "%BACKEND_DIR%\requirements.txt" >nul 2>&1
echo pip_done errorlevel=%errorlevel%
echo DEBUG_STEP4_BEFORE
if not exist "%BACKEND_DIR%\.env" (
    echo env missing
) else (
    echo [OK] backend/.env already present.
)
echo DEBUG_STEP4_AFTER
