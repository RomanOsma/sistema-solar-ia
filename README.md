# Sistema Solar IA

> Cuatro aplicaciones independientes del Sistema Solar 3D, cada una generada con
> agentes de IA siguiendo una estrategia distinta, más un orquestador que las
> compara y propone un plan de mejora compartido. Un ejemplo público de
> **generación de software asistida por IA**.

El mismo encargo —«modela el Sistema Solar en 3D»— se entregó a cuatro
trabajos IA con diferentes enfoques (prototipo directo, harness SDD con
specs y tests, variante educativa y variante cinematográfica infantil).
El resultado se compara con `solar-orchestrator/`, que **no modifica** las
variantes: solo inventa su estado y genera propuestas.

Las fotos de este README se capturaron en un navegador real sobre las
aplicaciones funcionando (diciembre 2026).

## Las cuatro variantes

### 1. `SistemaSolar/` — prototipo directo (JavaScript vanilla)

JS vanilla + Three.js vendorizado (funciona 100% offline), con órbitas
keplerianas reales, bloom, anillos y cinturón de asteroides instanciado.
Es el mejor **producto/demo** de la comparativa, pero su código vive casi
todo en un `app.js` monolítico y sin tests.

![Variante directa](docs/vistas/sistema-solar.png)

### 2. `SistemaSolarBase/` — con harness SDD (React + TypeScript)

La variante de mayor **calidad de código**: React 19 + TS + Vite +
react-three-fiber, lógica pura separada en `src/logic/`, 48 tests en verde
con Vitest y un flujo completo de specs (SDD: spec → plan → tasks →
validate). Su producto visual es más austero que los anteriores.

![Variante harness](docs/vistas/sistema-solar-base.png)

### 3. `SistemaSolarLow/` — variante educativa

React + Three.js con texturas 100% procedurales, jerarquía Sol→planeta→luna,
cometa Halley con cola, eclipses con sombra real y misiones con narración
por voz en español. Destaca en el **contenido educativo**.

![Variante educativa](docs/vistas/sistema-solar-low.png)

### 4. `SistemaSolarBaseLow/` — variante cinematográfica infantil

React + TS + Vite con post-procesado (bloom), HUD pensado para niños de
7-12 años (controles de tiempo grandes, tarjetas educativas clicables) y
texturas procedurales de calidad visual alta.

![Variante cinematográfica](docs/vistas/sistema-solar-base-low.png)

## Comparación y plan de mejora

`solar-orchestrator/` compara las cuatro variantes sin tocarlas y genera un
plan compartido (`node orchestrator.mjs inventory | propose | synthesize`).
Los informes están en `solar-orchestrator/reports/`. Resumen de la tabla
comparativa:

| | SistemaSolar | SistemaSolarBase | SistemaSolarLow | SistemaSolarBaseLow |
|---|---|---|---|---|
| **Arquitectura** | Vanilla JS + Three.js offline | React 19 + TS + Vite + R3F | React 19 + R3F, texturas procedurales | React 18 + TS + Vite + R3F + postprocessing |
| **Puntos fuertes** | Órbitas keplerianas, bloom, anillos, offline total | Lógica/UI separada, 48 tests, specs SDD | Lunas anidadas, Halley, misiones y voz | Bloom, HUD infantil 7-12, shaders |
| **Tests** | Ninguno | Vitest + oxlint | Ninguno | Ninguno |

La conclusión de la revisión: **contratar el de `SistemaSolarBase`** por
calidad de código/mantenibilidad, y usar `SistemaSolar` como referencia de
prototipado 3D; el orquestador propone después fusionar lo mejor de las
cuatro (mejoras priorizadas en `reports/comparison-and-proposals.md`).

## Cómo ejecutar cada una

```powershell
# 1. SistemaSolar (directo, servidor estático)
cd SistemaSolar
node server.js            # http://localhost:8080

# 2-4. Las variantes React (Base, Low, BaseLow)
cd SistemaSolarBase       # o SistemaSolarLow / SistemaSolarBaseLow
npm install
npm run dev               # http://localhost:5173
```

Cada carpeta es un proyecto autónomo con su propio `README.md`, specs y
scripts; en el workspace original cada una tiene su git local. Este repositorio
es una **instantánea pública** para leer y comparar el trabajo.

## Estructura del repositorio

```
sistema-solar-ia/
├── README.md            ← este archivo
├── docs/vistas/         ← fotos reales de cada variante en el navegador
├── SistemaSolar/        ← variante directa (JS vanilla)
├── SistemaSolarBase/    ← variante con harness SDD (React+TS, 48 tests)
├── SistemaSolarLow/     ← variante educativa
├── SistemaSolarBaseLow/ ← variante cinematográfica infantil
└── solar-orchestrator/  ← compara las 4 y propone mejoras sin tocarlas
```

## Nota

Proyecto sin claves ni secretos: las variantes no usan APIs externas. Las
aplicaciones se verificaron en navegador real (escena 3D renderizada y
consola sin errores) antes de tomar las fotos.