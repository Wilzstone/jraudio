@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0"
title JR Audio - Laravel Lokal

where php >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Perintah php tidak dikenali. Buka lewat Laragon Terminal atau aktifkan PHP di PATH.
    pause
    exit /b 1
)
if not exist "vendor\autoload.php" (
    echo [ERROR] Folder vendor belum ada. Jalankan: composer install
    pause
    exit /b 1
)

if not exist "bootstrap\cache" mkdir "bootstrap\cache"
if not exist "storage\framework\cache\data" mkdir "storage\framework\cache\data"
if not exist "storage\framework\sessions" mkdir "storage\framework\sessions"
if not exist "storage\framework\views" mkdir "storage\framework\views"
if not exist "storage\logs" mkdir "storage\logs"

if not exist ".env" (
    if not exist ".env.example" (
        echo [ERROR] .env.example tidak ditemukan.
        pause
        exit /b 1
    )
    copy /Y ".env.example" ".env" >nul
    if errorlevel 1 (
        echo [ERROR] Gagal membuat .env dari .env.example.
        pause
        exit /b 1
    )
    echo [INFO] File .env dibuat. Membuat APP_KEY baru...
    php artisan key:generate
    if errorlevel 1 (
        echo [ERROR] APP_KEY gagal dibuat. Periksa ekstensi PHP dan konfigurasi.
        pause
        exit /b 1
    )
)

findstr /R /C:"^APP_KEY=$" ".env" >nul
if not errorlevel 1 (
    echo [INFO] APP_KEY masih kosong. Membuat APP_KEY baru...
    php artisan key:generate
    if errorlevel 1 (
        echo [ERROR] APP_KEY gagal dibuat. Periksa ekstensi PHP dan konfigurasi.
        pause
        exit /b 1
    )
)

php artisan optimize:clear
if errorlevel 1 (
    echo [ERROR] Laravel belum siap. Periksa PHP 8.2+, ekstensi, .env, dan database.
    pause
    exit /b 1
)
echo.
echo [INFO] Pastikan MySQL Laragon aktif dan database sesuai .env sudah ada.
echo [INFO] Migrasi database TIDAK dijalankan otomatis. Periksa panduan pemasangan.
echo [INFO] Buka alamat: http://127.0.0.1:8000/login
echo [INFO] Tekan Ctrl+C untuk berhenti.
echo.
php artisan serve --host=127.0.0.1 --port=8000
pause
