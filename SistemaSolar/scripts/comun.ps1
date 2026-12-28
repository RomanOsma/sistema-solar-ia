# Funciones compartidas por los scripts de arranque, parada y estado
$script:ProjectRoot = Split-Path -Parent $PSScriptRoot
$script:LogsDir = Join-Path $script:ProjectRoot 'logs'
$script:PidFile = Join-Path $script:LogsDir 'server.pid'
$script:UrlFile = Join-Path $script:LogsDir 'url.txt'

function Get-NodeExe {
    $cmd = Get-Command node -ErrorAction SilentlyContinue
    if ($cmd -and $cmd.Source) { return $cmd.Source }
    $default = 'C:\Program Files\nodejs\node.exe'
    if (Test-Path $default) { return $default }
    return $null
}

function Test-HealthEndpoint {
    param([string]$Url)
    try {
        $resp = Invoke-WebRequest -Uri ($Url.TrimEnd('/') + '/__health') -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop
        if ($resp.StatusCode -eq 200) {
            $json = $resp.Content | ConvertFrom-Json
            if ($json.name -eq 'sistema-solar-3d' -and $json.ok -eq $true) {
                return [pscustomobject]@{ pid = [int]$json.pid; port = [int]$json.port; url = $Url.TrimEnd('/') }
            }
        }
    } catch { }
    return $null
}

function Find-SolarInstances {
    $found = @()
    $seenPids = @{}
    # 1) Puertos candidatos con algun socket escuchando (rapido, sin timeouts innecesarios)
    $candidatePorts = @()
    try {
        $listeners = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue
        $candidatePorts += @($listeners | Where-Object { $_.LocalPort -ge 8080 -and $_.LocalPort -le 8105 } | Select-Object -ExpandProperty LocalPort)
    } catch { }
    # 2) Puerto guardado en url.txt si existe
    if (Test-Path $script:UrlFile) {
        try {
            $u = (Get-Content $script:UrlFile -Raw).Trim()
            if ($u -match ':(\d+)$') { $candidatePorts += [int]$Matches[1] }
        } catch { }
    }
    foreach ($port in ($candidatePorts | Sort-Object -Unique)) {
        $h = Test-HealthEndpoint -Url "http://localhost:$port"
        if ($h -and -not $seenPids.ContainsKey($h.pid)) {
            $seenPids[$h.pid] = $true
            $found += $h
        }
    }
    # 3) Comprobar PID guardado aunque no respondiera en el rango de puertos
    if (Test-Path $script:PidFile) {
        try {
            $savedPid = [int]((Get-Content $script:PidFile -Raw).Trim())
            if (-not $seenPids.ContainsKey($savedPid)) {
                $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$savedPid" -ErrorAction SilentlyContinue
                if ($proc -and $proc.Name -eq 'node.exe' -and $proc.CommandLine -match 'server\.js') {
                    $ports = Get-NetTCPConnection -State Listen -OwningProcess $savedPid -ErrorAction SilentlyContinue
                    foreach ($lp in ($ports | Select-Object -ExpandProperty LocalPort -Unique)) {
                        $h = Test-HealthEndpoint -Url "http://localhost:$lp"
                        if ($h) { $found += $h; break }
                    }
                }
            }
        } catch { }
    }
    return @($found)
}

function Get-RealBrowserExe {
    # 1) Intenta respetar el navegador predeterminado SOLO si existe realmente en disco
    try {
        $progId = (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\Shell\Associations\UrlAssociations\http\UserChoice' -ErrorAction Stop).ProgId
        if ($progId) {
            foreach ($base in @('HKCU:\Software\Classes', 'HKLM:\Software\Classes')) {
                $cmdKey = "$base\$progId\shell\open\command"
                $cmd = (Get-ItemProperty $cmdKey -ErrorAction SilentlyContinue).'(default)'
                if ($cmd -and ($cmd -match '^"?([^"]+\.exe)"?')) {
                    $exe = $Matches[1]
                    if (Test-Path $exe) { return $exe }
                }
            }
        }
    } catch { }

    # 2) Respaldo: navegadores realmente instalados (App Paths y rutas habituales)
    $candidatos = @()
    foreach ($name in @('chrome.exe', 'msedge.exe', 'brave.exe', 'firefox.exe')) {
        foreach ($hive in @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths', 'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths')) {
            $p = (Get-ItemProperty "$hive\$name" -ErrorAction SilentlyContinue).'(default)'
            if ($p) { $candidatos += $p }
        }
    }
    $candidatos += @(
        "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
        "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
        "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
        "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
        "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
        "$env:ProgramFiles\Mozilla Firefox\firefox.exe"
    )
    foreach ($c in $candidatos) {
        if ($c -and (Test-Path $c)) { return $c }
    }
    return $null
}

function Open-SolarBrowser {
    param([string]$Url)
    $urlLimpia = $Url.TrimEnd('/')
    Write-Host "  Abriendo navegador en: $urlLimpia" -ForegroundColor Cyan
    $abierto = $false
    $browserExe = Get-RealBrowserExe

    # Metodo 1: lanzar directamente el ejecutable del navegador instalado (evita asociaciones rotas)
    if ($browserExe) {
        try {
            Start-Process -FilePath $browserExe -ArgumentList "`"$urlLimpia`"" -ErrorAction Stop
            $abierto = $true
            Write-Host "  Navegador usado: $(Split-Path $browserExe -Leaf)" -ForegroundColor DarkGray
            Invoke-ForegroundWindow -BrowserExe $browserExe
        } catch { $abierto = $false }
    }

    # Metodo 2: asociacion normal de Windows
    if (-not $abierto) {
        try {
            Start-Process $urlLimpia -ErrorAction Stop
            $abierto = $true
        } catch { }
    }

    # Metodo 3: a traves de explorer.exe
    if (-not $abierto) {
        try {
            Start-Process -FilePath 'explorer.exe' -ArgumentList "`"$urlLimpia`"" -ErrorAction Stop
            $abierto = $true
        } catch { }
    }

    # Metodo 4: rundll32 url.dll
    if (-not $abierto) {
        try {
            Start-Process -FilePath 'rundll32.exe' -ArgumentList "url.dll,FileProtocolHandler `"$urlLimpia`"" -ErrorAction Stop
            $abierto = $true
        } catch { }
    }

    if ($abierto) {
        Write-Host "  Pagina abierta y puesta en primer plano en tu navegador." -ForegroundColor Green
    } else {
        Write-Host "  AVISO: No se pudo abrir el navegador automaticamente." -ForegroundColor Yellow
        Write-Host "         Copia y pega esta direccion en tu navegador: $urlLimpia" -ForegroundColor Yellow
        try {
            Set-Clipboard -Value $urlLimpia -ErrorAction Stop
            Write-Host "         (Direccion copiada al portapapeles: pegala con Ctrl+V)" -ForegroundColor Yellow
        } catch { }
    }
}

function Invoke-ForegroundWindow {
    param([string]$BrowserExe, [string]$TitlePart = 'Sistema Solar 3D', [int]$TimeoutMs = 6000)
    if (-not ('SolarWindowFocus' -as [type])) {
        Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class SolarWindowFocus {
    public delegate bool EnumProc(IntPtr hWnd, IntPtr lParam);
    [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr lParam);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr hWnd, StringBuilder sb, int max);
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int cmd);
    [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint a, uint b, bool attach);
    [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
}
"@
    }
    $procName = [System.IO.Path]::GetFileNameWithoutExtension($BrowserExe)
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $target = [IntPtr]::Zero

    while ($sw.ElapsedMilliseconds -lt $TimeoutMs) {
        $pids = @{}
        foreach ($pr in @(Get-Process -Name $procName -ErrorAction SilentlyContinue)) {
            $pids[[int]$pr.Id] = $true
        }
        $state = @{ Hwnd = [IntPtr]::Zero }
        $cb = [SolarWindowFocus+EnumProc]({
            param($hWnd, $lParam)
            if ($state.Hwnd -ne [IntPtr]::Zero) { return $false }
            if ([SolarWindowFocus]::IsWindowVisible($hWnd)) {
                $procId = [uint32]0
                [void][SolarWindowFocus]::GetWindowThreadProcessId($hWnd, [ref]$procId)
                if ($pids.ContainsKey([int]$procId)) {
                    $state.Hwnd = $hWnd
                    return $false
                }
            }
            return $true
        }).GetNewClosure()
        [void][SolarWindowFocus]::EnumWindows($cb, [IntPtr]::Zero)
        $target = $state.Hwnd
        if ($target -ne [IntPtr]::Zero) { break }
        Start-Sleep -Milliseconds 250
    }

    # Si no apareció el titulo exacto (p. ej. pagina aun cargando), usa la ventana principal del navegador
    if ($target -eq [IntPtr]::Zero) {
        $bp = Get-Process -Name $procName -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1
        if ($bp) { $target = $bp.MainWindowHandle }
    }

    if ($target -ne [IntPtr]::Zero) {
        try {
            $fg = [SolarWindowFocus]::GetForegroundWindow()
            $fgThread = [SolarWindowFocus]::GetWindowThreadProcessId($fg, [ref]([uint32]$null))
            $myThread = [SolarWindowFocus]::GetCurrentThreadId()
            [void][SolarWindowFocus]::AttachThreadInput($myThread, $fgThread, $true)
            [void][SolarWindowFocus]::ShowWindow($target, 9)   # SW_RESTORE (por si esta minimizada)
            [void][SolarWindowFocus]::SetForegroundWindow($target)
            [void][SolarWindowFocus]::AttachThreadInput($myThread, $fgThread, $false)
        } catch { }
    }
}
