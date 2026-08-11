# ShopSphere Control Tower - One-Click Startup
# Run: powershell -ExecutionPolicy Bypass -File Start.ps1

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendPath = Join-Path $projectRoot "backend"
$frontendPath = Join-Path $projectRoot "frontend"

Write-Host "Starting Backend on :8000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit -Command Set-Location '$backendPath'; .\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000"

Start-Sleep 3

Write-Host "Starting Frontend on :5173..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit -Command Set-Location '$frontendPath'; npm run dev"

Start-Sleep 3

Write-Host ""
Write-Host "READY!" -ForegroundColor Green
Write-Host "App:      http://localhost:5173" -ForegroundColor White
Write-Host "API Docs: http://localhost:8000/api/docs" -ForegroundColor White
Write-Host "Login:    admin@shopsphere.com / admin123" -ForegroundColor Gray

Start-Process "http://localhost:5173"
