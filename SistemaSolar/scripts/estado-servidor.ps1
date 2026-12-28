param([switch]$Abrir)

$ErrorActionPreference = 'Continue'
. (Join-Path $PSScriptRoot 'comun.ps1')

$instancias = @(Find-SolarInstances)
Write-Host ''
if ($instancias.Count -gt 0) {
    Write-Host '  Estado: EN EJECUCION' -ForegroundColor Green
    foreach ($inst in $instancias) {
        $p = Get-Process -Id $inst.pid -ErrorAction SilentlyContinue
        $desde = if ($p) { $p.StartTime.ToString('dd/MM/yyyy HH:mm:ss') } else { 'desconocida' }
        Write-Host "  URL:   $($inst.url)"
        Write-Host "  PID:   $($inst.pid)"
        Write-Host "  Desde: $desde"
    }
    if ($Abrir) {
        Open-SolarBrowser -Url $instancias[0].url
    }
} else {
    Write-Host '  Estado: DETENIDO' -ForegroundColor Yellow
    Write-Host '  Para iniciarlo haz doble clic en inicio.bat'
}
exit 0
