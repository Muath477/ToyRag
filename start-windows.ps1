$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$appUrl = "http://localhost:8000"
$modelName = "qwen3.5:4b"
$embedModelName = "qwen3-embedding:0.6b"

function Stop-WithMessage($arabicText, $englishText) {
    Write-Host $arabicText -ForegroundColor Red
    Write-Host $englishText -ForegroundColor Red
    exit 1
}

function Wait-ForUrl($url) {
    for ($try = 1; $try -le 60; $try++) {
        try {
            Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 3 | Out-Null
            return
        } catch {
            Start-Sleep -Seconds 2
        }
    }
    Stop-WithMessage "ما اشتغل $url بعد دقيقتين. شغّل: docker compose logs" "$url did not start after 2 minutes. Run: docker compose logs"
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Stop-WithMessage "ما لقيت Docker Desktop. ثبّته وشغّل السكربت مرة ثانية." "Docker Desktop is not installed. Install it, then run this script again."
}

cmd /c "docker info >nul 2>&1"
if ($LASTEXITCODE -ne 0) {
    Stop-WithMessage "Docker Desktop مو شغال. افتحه وانتظر لين يجهز، ثم شغّل السكربت مرة ثانية." "Docker Desktop is installed but not running. Open it, wait until it is ready, then try again."
}

if (Get-Process -Name "ollama*" -ErrorAction SilentlyContinue) {
    Write-Host "Ollama شغال على ويندوز، وما يتعارض مع Toyrag." -ForegroundColor Yellow
    Write-Host "Toyrag يستخدم Ollama خاص فيه داخل Docker، فموديلات ويندوز ما تظهر فيه. لو جهازك بطيء، اقفل Ollama اللي على ويندوز." -ForegroundColor Yellow
    Write-Host "Ollama is running on Windows. Toyrag uses its own copy in Docker. Close the Windows one if your laptop is slow." -ForegroundColor Yellow
}

docker compose up -d --build
if ($LASTEXITCODE -ne 0) {
    Stop-WithMessage "ما اشتغل Toyrag. السبب مكتوب فوق. لو فيه port is already allocated، فبرنامج ثاني يستخدم المنفذ 8000. اقفله وشغّل السكربت مرة ثانية." "Toyrag did not start. The reason is above. If it says port is already allocated, close the program that uses port 8000."
}

Wait-ForUrl $appUrl

$modelList = docker compose exec -T ollama ollama list
if ($LASTEXITCODE -ne 0) {
    Stop-WithMessage "ما قدرت أقرأ قائمة الموديلات من Ollama." "Could not read the model list from Ollama."
}

foreach ($neededModel in @($modelName, $embedModelName)) {
    if (-not ($modelList -match [regex]::Escape($neededModel))) {
        Write-Host "Downloading $neededModel ..."
        docker compose exec -T ollama ollama pull $neededModel
        if ($LASTEXITCODE -ne 0) {
            Stop-WithMessage "ما نزل الموديل $neededModel. تأكد من النت وشغّل السكربت مرة ثانية." "Downloading $neededModel failed."
        }
    }
}

Write-Host "Toyrag is on $appUrl" -ForegroundColor Green
Start-Process $appUrl
