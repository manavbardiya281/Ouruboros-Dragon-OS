# ⚙️ Project Ouroboros — Startup Script (Windows)
# Run this from the project root: c:\Users\Manav\GitHub\ouroboros

Write-Host ""
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "  PROJECT OUROBOROS - HACKATHON DEMO LAUNCHER" -ForegroundColor Cyan  
Write-Host "  Self-Optimizing, Self-Defending AI Engine" -ForegroundColor Cyan
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Python is available
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Python not found. Please install Python 3.10+" -ForegroundColor Red
    exit 1
}

# Check if Node.js is available
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Node.js not found. Please install Node.js 18+" -ForegroundColor Red
    exit 1
}

Write-Host "[1/4] Installing Python backend dependencies..." -ForegroundColor Yellow
Set-Location backend
pip install -r requirements.txt --quiet
Set-Location ..

Write-Host "[2/4] Installing Node.js frontend dependencies..." -ForegroundColor Yellow
Set-Location frontend
npm install --silent
Set-Location ..

Write-Host "[3/4] Starting Ouroboros Backend API (port 8000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\backend'; python run.py" -WindowStyle Normal

Write-Host "[4/4] Starting React Frontend (port 5173)..." -ForegroundColor Green
Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\frontend'; npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "=====================================================" -ForegroundColor Green
Write-Host "  OUROBOROS IS NOW RUNNING!" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend:  http://localhost:5173" -ForegroundColor Cyan
Write-Host "  API Docs:  http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host "  API Base:  http://localhost:8000/api" -ForegroundColor Cyan
Write-Host "=====================================================" -ForegroundColor Green
Write-Host ""
Write-Host "DEMO INSTRUCTIONS:" -ForegroundColor Yellow
Write-Host "  1. Open http://localhost:5173 in your browser" -ForegroundColor White
Write-Host "  2. Click 'DEMO 1: CPU Overload Crash' to trigger CPU anomaly" -ForegroundColor White
Write-Host "  3. Click 'DEMO 2: Port Scan Cyber Attack' to show security breach" -ForegroundColor White
Write-Host "  4. Click 'DEMO 3: Memory Leak Risk' to show memory pressure" -ForegroundColor White
Write-Host "  5. Go to 'Multi-Agent Orchestration' tab to see live AI reasoning" -ForegroundColor White
Write-Host "  6. Go to 'AMD NPU/GPU Hardware Metrics' tab for ROCm telemetry" -ForegroundColor White
Write-Host ""
