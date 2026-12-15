@echo off
setlocal EnableExtensions
cd /d "%~dp0"
echo ==========================================
echo  JR AUDIO - HOREG Three.js Local Installer
echo ==========================================
echo.
where npm >nul 2>&1
if errorlevel 1 (
 echo [GAGAL] Perintah npm tidak ditemukan.
 echo Install Node.js LTS, buka ulang terminal, lalu coba lagi.
 pause
 exit /b 1
)
set "TMP3=%TEMP%\jraudio-horeg-three-%RANDOM%-%RANDOM%"
mkdir "%TMP3%" >nul 2>&1
echo Mengambil Three.js 0.180.0 dengan npm ke folder sementara...
call npm install --prefix "%TMP3%" --no-save --no-package-lock --no-audit --no-fund three@0.180.0
if errorlevel 1 goto install_error
set "SOURCE=%TMP3%\node_modules\three"
set "TARGET=%~dp0public\assets\horeg\vendor"
if not exist "%TARGET%\addons\controls" mkdir "%TARGET%\addons\controls"
if not exist "%TARGET%\addons\utils" mkdir "%TARGET%\addons\utils"
if not exist "%SOURCE%\build\three.module.js" goto files_error
if not exist "%SOURCE%\build\three.core.js" goto files_error
if not exist "%SOURCE%\examples\jsm\controls\OrbitControls.js" goto files_error
if not exist "%SOURCE%\examples\jsm\utils\BufferGeometryUtils.js" goto files_error
copy /Y "%SOURCE%\build\three.module.js" "%TARGET%\three.module.js" >nul
if errorlevel 1 goto files_error
copy /Y "%SOURCE%\build\three.core.js" "%TARGET%\three.core.js" >nul
if errorlevel 1 goto files_error
copy /Y "%SOURCE%\examples\jsm\controls\OrbitControls.js" "%TARGET%\addons\controls\OrbitControls.js" >nul
if errorlevel 1 goto files_error
copy /Y "%SOURCE%\examples\jsm\utils\BufferGeometryUtils.js" "%TARGET%\addons\utils\BufferGeometryUtils.js" >nul
if errorlevel 1 goto files_error
echo.
echo [BERHASIL] Three.js, OrbitControls, dan BufferGeometryUtils tersimpan lokal.
echo Halaman /game/horeg akan otomatis memakai library lokal setelah Ctrl+F5.
echo Jika ingin menguji CDN, buka /game/horeg?cdn=jsdelivr atau ?cdn=unpkg.
echo Tidak ada perubahan pada database ataupun fitur rental.
rmdir /S /Q "%TMP3%" >nul 2>&1
pause
exit /b 0
:install_error
echo.
echo [GAGAL] npm tidak bisa mengunduh Three.js. Cek koneksi/registry npm.
rmdir /S /Q "%TMP3%" >nul 2>&1
pause
exit /b 1
:files_error
echo.
echo [GAGAL] File Three.js tidak ditemukan atau gagal disalin.
rmdir /S /Q "%TMP3%" >nul 2>&1
pause
exit /b 1
