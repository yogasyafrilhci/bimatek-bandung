@echo off
title BIMATEK Website Server
echo ==================================================
echo   BIMATEK — PT Bintang Utama Teknologi
echo   Menjalankan Server Website Lokal...
echo ==================================================
echo.
cd /d "%~dp0"
if not exist "node_modules" (
  echo Menginstal paket yang dibutuhkan pertama kali...
  call npm install
)
echo.
echo Membuka server di http://localhost:3000
echo Admin Dashboard: http://localhost:3000/admin/login
echo Tekan Ctrl+C untuk menghentikan server.
echo.
start "" "http://localhost:3000"
node server/index.js
pause
