@echo off
setlocal EnableDelayedExpansion
set "BACKEND_DIR=C:\Users\91934\Desktop\TASK 2\PRODIGY_FS_02\backend"
echo DEBUG_STEP4_BEFORE
if not exist "%BACKEND_DIR%\.env" (
    echo env missing
    if exist "%BACKEND_DIR%\.env.example" (
        echo example exists
        copy "%BACKEND_DIR%\.env.example" "%BACKEND_DIR%\.env" >nul
        echo copied
    )
) else (
    echo [OK] backend/.env already present.
)
echo DEBUG_STEP4_AFTER
