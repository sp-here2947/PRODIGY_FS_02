@echo off
setlocal EnableDelayedExpansion
set "FRONTEND_DIR=C:\Users\91934\Desktop\TASK 2\PRODIGY_FS_02\frontend"
set "PKG_MANAGER=npm"
echo === node_modules check ===
if exist "%FRONTEND_DIR%\node_modules" (echo EXISTS) else (echo MISSING)
echo === running powershell frontend start ===
powershell -NoProfile -Command "$p = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c','%PKG_MANAGER%','run','dev' -WorkingDirectory '%FRONTEND_DIR%' -WindowStyle Normal -PassThru; [System.IO.File]::WriteAllText('%TEMP%\frontend_batch_test.pid', $p.Id)"
echo powershell exit code: %errorlevel%
if exist "%TEMP%\frontend_batch_test.pid" (echo PID FILE WRITTEN) else (echo NO PID FILE)
