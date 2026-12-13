$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

foreach ($tool in "python", "goose", "ollama") {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        Write-Host "Install $tool first. See the README, section Run on Windows."
        exit 1
    }
}

if (-not (Test-Path ".venv")) {
    python -m venv .venv
}

& .\.venv\Scripts\python.exe -m pip install --quiet -r requirements.txt

if (-not $env:OLLAMA_HOST) { $env:OLLAMA_HOST = "http://localhost:11434" }
if (-not $env:TOYRAG_WORK_FOLDER) { $env:TOYRAG_WORK_FOLDER = Join-Path $PSScriptRoot "workspace" }
New-Item -ItemType Directory -Force -Path $env:TOYRAG_WORK_FOLDER | Out-Null

Write-Host "Toyrag is on http://localhost:8000"
& .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
