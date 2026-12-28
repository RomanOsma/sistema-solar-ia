$ErrorActionPreference = 'Continue'
. (Join-Path $PSScriptRoot 'comun.ps1')

Write-Host ''
Write-Host '  Buscando procesos del Sistema Solar 3D para detenerlos...'

# Candidatos: PID en fichero + instancias que responden al endpoint de salud
$candidatos = @{}
if (Test-Path $script:PidFile) {
    try {
        $v = [int]((Get-Content $script:PidFile -Raw).Trim())
        if ($v -gt 0) { $candidatos[$v] = $true }
    } catch { }
}
foreach ($inst in @(Find-SolarInstances)) {
    $candidatos[$inst.pid] = $true
}

$detenidos = 0
foreach ($procId in @($candidatos.Keys)) {
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$procId" -ErrorAction SilentlyContinue
    if (-not $proc) { continue }

    # Seguridad: solo matar procesos node.exe que esten ejecutando server.js
    if ($proc.Name -eq 'node.exe' -and $proc.CommandLine -match 'server\.js') {
        Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
        Write-Host "  Detenido proceso node.exe (PID $procId)" -ForegroundColor Green
        $detenidos++
    } else {
        Write-Host "  AVISO: PID $procId existe pero no parece el servidor; no se toca." -ForegroundColor Yellow
    }
}

Start-Sleep -Milliseconds 600

# Segunda pasada por si alguno respondia en red pero no estaba en la primera lista
foreach ($inst in @(Find-SolarInstances)) {
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$($inst.pid)" -ErrorAction SilentlyContinue
    if ($proc -and $proc.Name -eq 'node.exe' -and $proc.CommandLine -match 'server\.js') {
        Stop-Process -Id $inst.pid -Force -ErrorAction SilentlyContinue
        Write-Host "  Detenido proceso adicional (PID $($inst.pid))" -ForegroundColor Green
        $detenidos++
    }
}

# Limpieza de ficheros de estado
foreach ($f in @($script:PidFile, $script:UrlFile)) {
    if (Test-Path $f) { Remove-Item $f -Force -ErrorAction SilentlyContinue }
}

$restantes = @(Find-SolarInstances)
if ($restantes.Count -gt 0) {
    Write-Host '  AVISO: Algun proceso sigue respondiendo en red.' -ForegroundColor Yellow
    exit 1
}

if ($detenidos -eq 0) {
    Write-Host '  No habia ningun servidor del proyecto en ejecucion.'
} else {
    Write-Host "  $detenidos proceso(s) detenido(s). Puerto 8080 libre. Todo parado." -ForegroundColor Green
}
exit 0
