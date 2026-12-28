# Plan 009 — Sistema Solar 3D Cinematográfico

## Enfoque general y decisiones técnicas

1. **Catálogo unificado de cuerpos celestes**
   Se extiende `src/data/planets.ts` a los 58 cuerpos que aparecen en la Spec 009, manteniendo el tipo `CelestialBody`. La tabla incluye parámetros orbitales (`a`, `e`, `periodYears`, `inclinationDeg`, `ascendingNodeDeg`, `perihelionArgDeg`, `meanAnomalyDeg`) y datos del panel (nombre, tipo, distancia media, diámetro, masa, número de lunas).  
   - *Alternativa descartada*: crear un catálogo separado por tipo; duplicaría lógica de selección y rompería compatibilidad con tests de la Spec 007.

2. **Cálculo orbital Kepleriano puro**
   Se reutiliza el algoritmo de `src/logic/orbits.ts` de la Spec 008: anomalía media, ecuación de Kepler (Newton) y rotaciones.  
   - *Alternativa descartada*: integración numérica por frame; costosa y propensa a deriva.

3. **Persistencia local versionada**
   Se implementa `sistema-solar:state` en `localStorage` con esquema v1. Se serializa solo los cinco campos requeridos (speed, simulatedDateLocal, selectedBodyId, cameraMode).  
   - *Alternativa descartada*: usar IndexedDB o backend; la spec prohíbe cualquier persistencia externa.

4. **Cinemática visual**
   Se elige `@react-three/drei`'s `EffectComposer` con efectos de Bloom y Depth‑of‑Field, y un HDRI ambiente para iluminación global.  
   - *Alternativa descartada*: escribir efectos personalizados; requeriría mayor esfuerzo y riesgo de inconsistencias de calidad.

5. **Interfaz responsiva y accesible**
   Se mantiene el layout `md` de Tailwind, con controles táctiles de al menos 44 × 44 px y foco visible.  
   - *Alternativa descartada*: usar librerías de UI externas; aumentaría la deuda técnica y podría romper la coherencia visual.

6. **Control de cámara y selección**
   Se sigue usando `OrbitControls` de drei, pero se añade un `CameraRig` que gestiona el modo de seguimiento o libre, con zoom limitado entre 5 y 400 unidades de escena.  
   - *Alternativa descartada*: controlador propio; duplicaría funcionalidad ya probada.

## Archivos y responsabilidades

```
src/
  data/planets.ts          // Catálogo de 58 cuerpos (RF‑1, RF‑2, RNF‑6)
  logic/orbits.ts           // Kepler puro (RF‑3, RNF‑5)
  logic/persistence.ts     // Contrato v1 (RF‑7, RF‑8, RNF‑4, RNF‑5)
  logic/storage.ts         // Wrapper localStorage (RF‑7)
  logic/dates.ts           // Fechas locales (RNF‑4)
  components/Scene.tsx      // Renderizado 3D con efectos cinematográficos (RF‑3, RF‑4)
  components/Planet.tsx     // Esferas planetarias (RF‑4)
  components/Marker.tsx     // Marcadores asteroides/cometas (RF‑4)
  components/OrbitLine.tsx  // Líneas de órbita (RF‑3)
  components/CameraRig.tsx  // Seguimiento y modo libre (RF‑5, RF‑9)
  components/BodyList.tsx   // Lista agrupada (RF‑5, RF‑6, RNF‑7)
  components/InfoPanel.tsx  // Panel educativo (RF‑5, RNF‑7)
  components/SpeedControls.tsx // Controles de velocidad (RF‑4, RNF‑2)
  App.tsx                   // Estado global, persistencia y layout (RF‑7…RF‑10)
```

## Funciones puras (con «hoy»/tiempo como parámetro)

Todas en `src/logic/` sin acceso al DOM ni Three.js.

```
meanAnomaly(totalDays, periodYears, meanAnomalyDeg): number
  // Calcula M = M0 + 2π·totalDays / (periodYears·365.25)

solveEccentricAnomaly(M, e): number
  // Newton con máximo 8 iteraciones y tolerancia 1e‑10

keplerPosition(totalDays, body): {x: number, y: number, z: number}
  // Posición orbital en UA

sceneOrbitRadius(aUA): number
  // Escala logarítmica acotada [20,360]

sceneBodyPosition(totalDays, body): {x: number, y: number, z: number}
  // Posición en unidades de escena

orbitLinePoints(body, samples = 96): Float32Array
  // Coordenadas de la línea de órbita

pickRadius(cameraDistance, fovDeg, viewportHeightPx, minPx = 24): number
  // Radio de esfera invisible para selección táctil

serializeState(state): string
  // JSON con schemaVersion, speed, simulatedDateLocal, selectedBodyId, cameraMode

loadPersistedState(raw, validIds, todayLocalText): AppInitialState
  // Validación y restauración de estado
```
