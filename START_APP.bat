
@echo off
setlocal

set "ROOT=%~dp0"
set "BACKEND_DIR=%ROOT%backend"
set "FRONTEND_DIR=%ROOT%frontend"
set "VENV_DIR=%BACKEND_DIR%\.venv"
set "PYTHON_EXE=%VENV_DIR%\Scripts\python.exe"

set "BACKEND_PID_FILE=%TEMP%\folio_backend.pid"
set "FRONTEND_PID_FILE=%TEMP%\folio_frontend.pid"

echo ============================================================
echo  FOLIO - Employee Management System
echo ============================================================
echo Project root: %ROOT%
echo.

where python >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found.
    goto :error
)

where npm >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js and npm not found.
    goto :error
)

if not exist "%PYTHON_EXE%" (
    echo Creating Python virtual environment...
    python -m venv "%VENV_DIR%"
    if errorlevel 1 goto :error
)

echo Installing backend dependencies...
"%PYTHON_EXE%" -m pip install -r "%BACKEND_DIR%\requirements.txt"
if errorlevel 1 goto :error

if not exist "%BACKEND_DIR%\.env" (
    if exist "%BACKEND_DIR%\.env.example" (
        copy "%BACKEND_DIR%\.env.example" "%BACKEND_DIR%\.env" >nul
    )
)

echo.
echo Starting FastAPI backend...

powershell -NoProfile -Command "$p = Start-Process -FilePath '%PYTHON_EXE%' -ArgumentList @('-m','uvicorn','app.main:app','--host','127.0.0.1','--port','8000') -WorkingDirectory '%BACKEND_DIR%' -PassThru -WindowStyle Normal; $p.Id | Set-Content '%BACKEND_PID_FILE%'"

if errorlevel 1 goto :error

echo Backend process launched.
echo Waiting for backend...

set /a COUNT=0

:wait_backend
powershell -NoProfile -Command "try { $r = Invoke-RestMethod 'http://127.0.0.1:8000/api/health' -TimeoutSec 2; if ($r.status -eq 'ok') { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>&1

if not errorlevel 1 goto :backend_ok

set /a COUNT+=1
if %COUNT% GEQ 30 goto :backend_timeout

timeout /t 1 >nul
goto :wait_backend

:backend_timeout
echo WARNING: Backend health check timed out.
echo Check the backend terminal window.
goto :start_frontend

:backend_ok
echo Backend is healthy.

:start_frontend

if not exist "%FRONTEND_DIR%\package.json" (
    echo ERROR: Frontend package.json not found.
    goto :error
)

echo.
echo Checking frontend dependencies...

if not exist "%FRONTEND_DIR%\node_modules" (
    echo Installing frontend dependencies. Please wait...
    pushd "%FRONTEND_DIR%"
    call npm install
    if errorlevel 1 (
        popd
        goto :error
    )
    popd
)

echo Starting React frontend...

powershell -NoProfile -Command "$p = Start-Process -FilePath 'cmd.exe' -ArgumentList '/k npm run dev' -WorkingDirectory '%FRONTEND_DIR%' -PassThru -WindowStyle Normal; $p.Id | Set-Content '%FRONTEND_PID_FILE%'"

if errorlevel 1 goto :error

echo Frontend process launched.
timeout /t 5 >nul

echo.
echo ============================================================
echo  FOLIO STARTUP COMPLETE
echo  Frontend : http://localhost:5173
echo  Backend  : http://127.0.0.1:8000
echo  API Docs : http://127.0.0.1:8000/docs
echo ============================================================

start "" "http://localhost:5173"

echo.
echo Keep both server windows open.
echo Use STOP_APP.bat to stop FOLIO.
pause
exit /b 0

:error
echo.
echo ERROR: Startup could not be completed.
echo Check the message above.
pause
exit /b 1
