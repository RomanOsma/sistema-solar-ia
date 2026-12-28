param(
    [int]$Port = 8080,
    [switch]$NoBrowser
)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'comun.ps1')

# Via rapida: si ya esta en marcha, no repite verificaciones ni arranques
$existentes = @(Find-SolarInstances)
if ($existentes.Count -gt 0) {
    $inst = $existentes[0]
    New-Item -ItemType Directory -Force -Path $script:LogsDir | Out-Null
    $inst.pid | Out-File -Encoding ascii $script:PidFile
    $inst.url | Out-File -Encoding utf8 $script:UrlFile

    Write-Host ''
    Write-Host "  El proyecto ya esta arrancado en: $($inst.url)" -ForegroundColor Green
    Write-Host '  Abriendo directamente para tu vista rapida...'
    if (-not $NoBrowser) { Open-SolarBrowser -Url $inst.url }
    exit 0
}

# Si esta parado, lo arranca completo (verificacion + servidor + navegador)
Write-Host ''
Write-Host '  El servidor esta parado. Arrancandolo ahora para que lo veas...'
Write-Host ''

& powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'verificar-entorno.ps1')
if ($LASTEXITCODE -ne 0) {
    Write-Host ''
    Write-Host '  No se pudo arrancar: revisa los errores del entorno mostrados arriba.' -ForegroundColor Red
    exit 1
}

$argsArr = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $PSScriptRoot 'arrancar-servidor.ps1'), '-Port', "$Port")
if ($NoBrowser) { $argsArr += '-NoBrowser' }
& powershell @argsArr
exit $LASTEXITCODE
