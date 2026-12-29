# Maha Lakshmi Divine Fragrances — Local Dev Launcher (XAMPP MySQL + PHP 8 + Next.js)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot

Write-Host "Starting Maha Lakshmi Divine Fragrances stack..." -ForegroundColor Yellow

# Ensure MySQL (port 3306) is listening or start XAMPP MariaDB
$mysqlRunning = Get-NetTCPConnection -LocalPort 3306 -ErrorAction SilentlyContinue
if (-not $mysqlRunning) {
  Write-Host "Starting XAMPP MySQL..." -ForegroundColor Cyan
  Start-Process -FilePath "C:\xampp\mysql\bin\mysqld.exe" -ArgumentList "--defaults-file=C:\xampp\mysql\bin\my.ini","--standalone" -WindowStyle Minimized
  Start-Sleep -Seconds 3
}

# Start Core PHP 8 API on 127.0.0.1:8000
$phpRunning = Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue
if (-not $phpRunning) {
  Write-Host "Starting Core PHP 8 REST API on http://127.0.0.1:8000 ..." -ForegroundColor Cyan
  Start-Process -FilePath "C:\xampp\php\php.exe" -WorkingDirectory "$root\backend\public" -ArgumentList "-S","127.0.0.1:8000","index.php"
}

# Start Next.js Frontend (default port 3000, fallback 3001 if occupied)
$port = 3000
if (Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue) {
  $port = 3001
  Write-Host "Port 3000 is busy; launching Next.js on http://localhost:$port ..." -ForegroundColor Yellow
} else {
  Write-Host "Starting Next.js Frontend on http://localhost:$port ..." -ForegroundColor Green
}

Set-Location "$root\frontend"
npx next dev -p $port
