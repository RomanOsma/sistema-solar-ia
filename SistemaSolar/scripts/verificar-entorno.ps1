# Comprueba que todo lo necesario para ejecutar el proyecto esta presente
$root = Split-Path -Parent $PSScriptRoot
$errores = 0
$avisos = 0

Write-Host ''
Write-Host '  [1/2] Comprobando Node.js...'
$nodeExe = $null
$cmd = Get-Command node -ErrorAction SilentlyContinue
if ($cmd -and $cmd.Source) { $nodeExe = $cmd.Source }
elseif (Test-Path 'C:\Program Files\nodejs\node.exe') { $nodeExe = 'C:\Program Files\nodejs\node.exe' }

if ($nodeExe) {
    $ver = & $nodeExe --version 2>$null
    Write-Host "  OK  Node.js $ver encontrado en: $nodeExe" -ForegroundColor Green
} else {
    Write-Host '  ERROR: No se encuentra Node.js instalado.' -ForegroundColor Red
    Write-Host '         Descargalo desde https://nodejs.org/ (version LTS) e intentalo de nuevo.'
    $errores++
}

Write-Host ''
Write-Host '  [2/2] Comprobando archivos del proyecto...'
$obligatorios = @(
    'server.js',
    'index.html',
    'app.js',
    'package.json',
    'vendor\build\three.module.js',
    'vendor\examples\jsm\controls\OrbitControls.js',
    'vendor\examples\jsm\postprocessing\EffectComposer.js'
)
foreach ($rel in $obligatorios) {
    $full = Join-Path $root $rel
    if (Test-Path $full) {
        Write-Host "  OK  $rel" -ForegroundColor Green
    } else {
        Write-Host "  ERROR: Falta el archivo obligatorio $rel" -ForegroundColor Red
        $errores++
    }
}

$opcionales = @('assets\skybox_via_lactea.png', 'assets\cards')
foreach ($rel in $opcionales) {
    if (-not (Test-Path (Join-Path $root $rel))) {
        Write-Host "  AVISO: No se encuentra $rel (el proyecto funciona igual, sin esa imagen)." -ForegroundColor Yellow
        $avisos++
    }
}

Write-Host ''
Write-Host '  Dependencias npm: ninguna (Three.js esta incluido en vendor/, no hace falta npm install).'
if ($errores -gt 0) {
    Write-Host ''
    Write-Host "  No se puede iniciar: hay $errores error(es). Revisa los puntos anteriores." -ForegroundColor Red
    exit 1
}
Write-Host ''
Write-Host '  Entorno listo. Todo correcto.' -ForegroundColor Green
exit 0
