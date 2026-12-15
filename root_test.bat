@echo off
setlocal EnableDelayedExpansion
set "ROOT1=%~dp0"
set "ROOT2=%ROOT1:~0,-1%"
echo [ROOT1=^!ROOT1^!]
echo [ROOT2=^!ROOT2^!]
set "ROOT3=C:\Users\91934\Desktop\TASK 2\PRODIGY_FS_02"
echo [ROOT3=^!ROOT3^!]
if exist "!ROOT3!\backend\.env" (echo ROOT3 env EXISTS) else (echo ROOT3 env MISSING)
if exist "!ROOT2!\backend\.env" (echo ROOT2 env EXISTS) else (echo ROOT2 env MISSING)
