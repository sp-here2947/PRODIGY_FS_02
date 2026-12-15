@echo off
setlocal EnableDelayedExpansion
call "C:\Users\91934\Desktop\TASK 2\PRODIGY_FS_02\backend\.venv\Scripts\activate.bat"
set "FRONTEND_DIR=C:\Users\91934\Desktop\TASK 2\PRODIGY_FS_02\frontend"
echo PATH check: where npm
where npm
echo === starting frontend ===
powershell -NoProfile -Command "$p = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c','npm','run','dev' -WorkingDirectory '%FRONTEND_DIR%' -WindowStyle Normal -PassThru; [System.IO.File]::WriteAllText('%TEMP%\activate_frontend.pid', $p.Id)"
echo powershell exit: %errorlevel%
if exist "%TEMP%\activate_frontend.pid" (echo PID written) else (echo NO PID)
