param(
    [int]$Port = 8080,
    [switch]$NoBrowser
)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'comun.ps1')

New-Item -ItemType Directory -Force -Path $script:LogsDir | Out-Null
$outLog = Join-Path $script:LogsDir 'server.log'
$errLog = Join-Path $script:LogsDir 'server-error.log'

Write-Host ''
Write-Host '  Arrancando el servidor del Sistema Solar 3D...'

# Evitar duplicados: si ya hay una instancia viva, reutilizarla
$existentes = @(Find-SolarInstances)
if ($existentes.Count -gt 0) {
    $inst = $existentes[0]
    $inst.pid | Out-File -Encoding ascii $script:PidFile
    $inst.url | Out-File -Encoding utf8 $script:UrlFile
    Write-Host "  INFO: El servidor ya estaba en ejecucion en $($inst.url) (PID $($inst.pid))." -ForegroundColor Yellow
    if ($NoBrowser) {
        Write-Host '        Opcion -NoBrowser: no se abre el navegador; servidor listo.'
    } else {
    Write-Host '        Se abrira esa instancia en el navegador en lugar de duplicarla.'
        Open-SolarBrowser -Url $inst.url
    }
    exit 0
}

if (Test-Path $script:UrlFile) { Remove-Item $script:UrlFile -Force -ErrorAction SilentlyContinue }

$nodeExe = Get-NodeExe
if (-not $nodeExe) {
    Write-Host '  ERROR: No se encontro node.exe. Ejecuta scripts\verificar-entorno.bat' -ForegroundColor Red
    exit 1
}

# Variables para que el servidor use el puerto pedido y no abra el navegador por su cuenta
$env:PORT = "$Port"
$env:SOLAR_NO_OPEN = '1'
$env:SOLAR_URL_FILE = $script:UrlFile

try {
    $p = Start-Process -FilePath $nodeExe `
        -ArgumentList 'server.js' `
        -WorkingDirectory $script:ProjectRoot `
        -WindowStyle Hidden `
        -RedirectStandardOutput $outLog `
        -RedirectStandardError $errLog `
        -PassThru
} catch {
    Write-Host "  ERROR al lanzar node.exe: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

$p.Id | Out-File -Encoding ascii $script:PidFile
Write-Host "  Proceso lanzado en segundo plano (PID $($p.Id)). Esperando respuesta..."

$inst = $null
for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 300
    if ($p.HasExited) { break }
    if (Test-Path $script:UrlFile) {
        $url = (Get-Content $script:UrlFile -Raw).Trim()
        if ($url) {
            $inst = Test-HealthEndpoint -Url $url
            if ($inst) { break }
        }
    }
}

if (-not $inst) {
    Write-Host '  ERROR: El servidor no respondio a tiempo.' -ForegroundColor Red
    if (Test-Path $errLog) {
        $err = Get-Content $errLog -Raw -ErrorAction SilentlyContinue
        if ($err) { Write-Host "  Log de errores: $err" -ForegroundColor Red }
    }
    if (-not $p.HasExited) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue }
    Remove-Item $script:PidFile -Force -ErrorAction SilentlyContinue
    exit 1
}

# Asegurar que url.txt refleja el PID real por si hubo puerto alternativo
$inst.url | Out-File -Encoding utf8 $script:UrlFile

Write-Host "  OK  Servidor activo en: $($inst.url)" -ForegroundColor Green
Write-Host "      PID: $($inst.pid)  |  Logs: $($script:LogsDir)"
Write-Host '      Para parar todo usa: parar.bat'

if (-not $NoBrowser) {
    Open-SolarBrowser -Url $inst.url
}
exit 0
