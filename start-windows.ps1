$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$appUrl = "http://localhost:8000"
$ollamaUrl = "http://localhost:11434"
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
    Stop-WithMessage "Docker Desktop غير مثبت. ثبّته ثم شغّل السكربت مرة ثانية." "Docker Desktop is not installed. Install it, then run this script again."
}

cmd /c "docker info >nul 2>&1"
if ($LASTEXITCODE -ne 0) {
    Stop-WithMessage "Docker Desktop مثبت لكنه مو شغال. افتحه وانتظر حتى يجهز ثم أعد المحاولة." "Docker Desktop is installed but not running. Open it, wait until it is ready, then try again."
}

docker compose up -d --build
if ($LASTEXITCODE -ne 0) {
    Stop-WithMessage "فشل تشغيل الحاويات." "docker compose up failed."
}

Wait-ForUrl $ollamaUrl
Wait-ForUrl $appUrl

$modelList = docker compose exec -T ollama ollama list
if ($LASTEXITCODE -ne 0) {
    Stop-WithMessage "ما قدرت أقرأ قائمة النماذج من Ollama." "Could not read the model list from Ollama."
}

foreach ($neededModel in @($modelName, $embedModelName)) {
    if (-not ($modelList -match [regex]::Escape($neededModel))) {
        Write-Host "Downloading $neededModel ..."
        docker compose exec -T ollama ollama pull $neededModel
        if ($LASTEXITCODE -ne 0) {
            Stop-WithMessage "فشل تحميل النموذج $neededModel." "Downloading $neededModel failed."
        }
    }
}

Write-Host "Toyrag is on $appUrl" -ForegroundColor Green
Start-Process $appUrl
