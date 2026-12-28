# Plan 008 — Sistema Solar extendido

Spec: `spec.md` (aprobada por el usuario). Este plan describe el CÓMO; la
spec manda sobre el QUÉ. Cada sección indica qué RF/RNF cubre. Se mantiene
la separación datos / lógica pura / interfaz de la Spec 007 (RNF-7) y se
reutiliza lo ya implementado en lugar de rehacerlo.

## Enfoque general y decisiones técnicas

1. **Un único catálogo, un único tipo de cuerpo (RF-1, RF-2, RNF-7).**
   Se amplía `src/data/planets.ts` con los 50 cuerpos nuevos y se unifica
   el tipo `PlanetData` en `CelestialBody`, que conserva los campos del
   panel de la Spec 007 (nombre, tipo, color, diámetro, masa, lunas,
   descripción) y añade los elementos orbitales: `a` (semieje en UA), `e`,
   `periodYears` (`T`), `inclinationDeg` (`i`) y, cuando aplica,
   `ascendingNodeDeg` (`Ω`), `perihelionArgDeg` (`ω`) y `meanAnomalyDeg`
   (`M0`). Un campo `group` ('planetas' | 'enanos' | 'asteroides' |
   'cometas') drive la agrupación de la lista y la representación visual.
   - Alternativa descartada: dos catálogos separados (planetas vs. nuevos).
     Obligaría a duplicar la lógica de selección y la lista, y rompería
     la compatibilidad con los tests de la Spec 007.
   - Los 8 planetas mantienen sus ids y datos actuales; se les deriva `a`
     desde `distanceMillionsKm / 149.6` y se les asignan sus valores reales
     de `e` e `i` (tabla NASA). Así el panel sigue mostrando lo mismo y
     todos pasan al modelo elíptico (RF-3, «Cambios respecto a Spec 007»).

2. **Modelo Kepleriano estático, calculado desde el tiempo total (RF-3).**
   Para cada cuerpo: anomalía media `M = M0 + 2π·(totalDays / (T·365.25))`;
   resolver `E − e·sen E = M` por Newton (8 iteraciones máx., tolerancia
   1e-10; converge incluso para Halley, `e ≈ 0.967`); posición orbital
   `x' = a·(cos E − e)`, `z' = a·√(1−e²)·sen E`; rotaciones por `ω`, `i`,
   `Ω` para obtener `(x, y, z)`. La posición se pide SIEMPRE con el tiempo
   total simulado como parámetro; nunca se acumula por fotograma. Esto
   conserva el caso límite ya resuelto en la Spec 007 (cambio a 10× sin
   saltos) y añade el de órbita elíptica (perihelio ≠ afelio) y el de
   inclinación (`y ≠ 0` cuando `i ≠ 0`).
   - Alternativa descartada: `newtons` / integración numérica por frame.
     Es más costosa (58 cuerpos × 60 fps), introduce deriva y viola la
     constitución (lógica pura y determinista).

3. **Escala exagerada, ahora logarítmica (RF-3, caso límite «cuerpo muy
   lejano»).** `sceneOrbitRadius(aUA) = 20 + K·(log10(a) − log10(0.387))`,
   con `K ≈ 105.8` para conservar los anclajes de la Spec 007 (Mercurio
   0,387 UA → 20 u; Neptuno 30,07 UA → 220 u) y recorte a `[20, 360]`.
   El factor de escena del cuerpo es `s = sceneOrbitRadius(a)/a`, aplicado
   a las tres coordenadas Keplerianas; así se preserva la forma de la
   elipse y Sedna o Bernardinelli-Bernstein quedan dentro de un rango
   manejable, localizables por selección desde la lista.
   - Alternativa descartada: mantener la interpolación lineal de la
     Spec 007. Con `a ≈ 500 UA` daría radios de miles de unidades y
     aplastaría las órbitas interiores; la cámara perdería utilidad.

4. **Persistencia mínima y versionada solo en `localStorage` (RF-7, RF-8,
   RNF-3, RNF-4).** Clave única `sistema-solar:state`; contrato v1:
   `{ schemaVersion: 1, speed, simulatedDateLocal, selectedBodyId,
   cameraMode }`. `simulatedDateLocal` es texto `AAAA-MM-DD` en hora local,
   nunca UTC. La lógica de lectura/escritura/validación va en funciones
   puras; el acceso a `localStorage` (que puede estar bloqueado o lleno)
   queda en un envoltorio con `try/catch` que falla en silencio.
   - Alternativa descartada: IndexedDB/backend. La spec lo prohíbe
     expresamente y el estado cabe en un objeto pequeño.
   - Se guarda en eventos discretos (velocidad, selección, vista libre) y
     cuando cambia el día mostrado (comprobación 1/s), nunca por frame.
   - Al restaurar se reinicia el reloj con `totalDays = 0` y fecha base =
     `simulatedDateLocal` guardada; no se persiste la fracción de día
     (la spec no exige precisión sub-diaria).

5. **Representación visual por tipo (RF-4, RF-5, RNF-1, RNF-2).**
   - 18 esferas (8 planetas + 10 enanos) reutilizan `Planet.tsx` con el
     tipo `CelestialBody` y radio derivado del diámetro.
   - 40 marcadores puntuales (30 asteroides + 10 cometas): mallas muy
     ligeras de tamaño fijo en pantalla (`sprite`/geometría de pocos
     segmentos), más una malla invisible de puntería cuyo radio se ajusta
     cada frame para garantizar ≥24 px de lado según distancia y FOV.
   - 58 órbitas: líneas muestreadas (≈96 puntos) con la misma función
     Kepleriana pura, calculadas una vez por cuerpo (`useMemo`), no en
     cada frame.
   - Alternativa descartada: usar la malla visible como área de clic.
     A 400 u un cuerpo de 0,8 u mide ~2 px y fallaría RF-5 en móvil.

6. **Cámara y selección (RF-5).** Se mantiene `OrbitControls` de drei con
   zoom 5–400 y el seguimiento actual, cambiando el tipo de
   `selectedPlanet` por `selectedBody: CelestialBody | null` y alimentando
   la posición Kepleriana. `cameraMode` ('seguimiento' | 'libre') pasa a ser
   estado explícito de la app porque forma parte del contrato v1; «Vista
   libre» sigue soltando la selección y devolviendo la vista general.
   - Alternativa descartada: controlador de cámara propio (ya descartada
     en la Spec 007; OrbitControls da pellizco y arrastre sin código extra,
     lo que además cubre RF-9).

7. **Interfaz móvil y accesibilidad (RF-9, RF-10).** Un solo layout
   responsive con Tailwind y breakpoint `md` (768 px): en `<768 px` la
   barra de controles se envuelve y los botones miden ≥44×44 px CSS, la
   lista pasa a un panel desplazable abajo/arriba que no tapa la escena, y
   el contenido general scrollea verticalmente. Foco visible (`focus-visible`),
   `aria-label` en todos los controles, `aria-pressed`/`aria-current` en la
   selección y resaltado con borde+texto (no solo color).

## Archivos y responsabilidades

```
src/
  data/planets.ts          Catálogo de 58 CelestialBody + descripciones.
                           RF-1, RF-2
  data/planets.test.ts     Integridad: 58 ids únicos, nombres de la lista
                           nominal, dominio de parámetros. RF-1, RF-2
  logic/orbits.ts          Kepler puro: anomalía media, ecuación de
                           Kepler, posición 3D, escala logarítmica,
                           puntos de la línea de órbita. RF-3
  logic/orbits.test.ts     Tests de los casos límite orbitales. RNF-5
  logic/persistence.ts     Contrato v1 puro: serializar, validar, cargar
                           con las 3 salidas. RF-7, RF-8, RNF-4, RNF-5
  logic/persistence.test.ts Tests de las 3 ramas de recuperación. RNF-5
  logic/storage.ts         Envoltorio try/catch de localStorage. RF-7
  logic/simulation.ts      Sin cambios de fondo (reloj y velocidades);
                           se reutiliza tal cual. RF-3
  logic/dates.ts           Sin cambios: fecha local y español. RF-9, RNF-4
  components/Scene.tsx     Sol, 18 esferas, 40 marcadores, 58 órbitas,
                           cámara. RF-3, RF-4
  components/Planet.tsx    Adaptado a CelestialBody (esferas). RF-4
  components/Marker.tsx    Marcador puntual + área de puntería 24 px.
                           RF-4, RF-5, RF-9
  components/OrbitLine.tsx Línea elíptica a partir de puntos puros. RF-3, RF-4
  components/CameraRig.tsx Seguimiento de cualquier cuerpo + vista libre.
                           RF-5, RF-9
  components/BodyList.tsx  Lista agrupada + filtro + estado vacío (sustituye
                           a PlanetList.tsx). RF-5, RF-6, RF-10
  components/InfoPanel.tsx Panel adaptable a los 4 tipos. RF-5, RF-10
  components/SpeedControls.tsx, SimulatedDate.tsx  Reutilizados, con
                           clases táctiles/accesibles nuevas. RF-3, RF-9, RF-10
  App.tsx                  Estado (velocidad, fecha base, selección,
                           cameraMode), init desde persistencia, guardado
                           en eventos, layout responsive. RF-7..RF-10
specs/008-sistema-extendido/
  plan.md, tasks.md         Este plan y las tareas (sin código).
```

## Funciones puras (con «hoy»/tiempo como parámetro)

Todas en `src/logic/`, sin DOM ni Three.js; los valores del reloj y la
fecha de hoy se reciben siempre como argumento (constitución, principio 3).

```
meanAnomaly(totalDays, periodYears, meanAnomalyDeg):
  M0 = meanAnomalyDeg · π/180
  return M0 + 2π · totalDays / (periodYears · 365.25)

solveEccentricAnomaly(M, e):             // Newton, acotado
  E = M
  repetir hasta 8 veces:
    d = (E - e·sen E - M) / (1 - e·cos E)
    E = E - d
    si |d| < 1e-10: cortar
  return E

keplerPosition(totalDays, body): {x, y, z}   // en UA
  M = meanAnomaly(totalDays, body.periodYears, body.meanAnomalyDeg)
  E = solveEccentricAnomaly(M, body.e)
  x' = body.a · (cos E - body.e)
  z' = body.a · √(1 - body.e²) · sen E
  aplicar rotaciones por ω, i, Ω  (grados → radianes)
  return {x, y, z}

sceneOrbitRadius(aUA): número
  r = 20 + 105.8 · (log10(aUA) - log10(0.387))
  return max(20, min(360, r))          // finito y acotado

sceneBodyPosition(totalDays, body): {x, y, z}  // unidades de escena
  s = sceneOrbitRadius(body.a) / body.a
  p = keplerPosition(totalDays, body)
  return { x: p.x·s, y: p.y·s, z: p.z·s }

orbitLinePoints(body, samples = 96): number[]   // geometría estática
  para k = 0..samples: M = 2π·k/samples
    sample = keplerPositionDeM(M, body) → sceneBodyPosition vía s
  return array de coordenadas (Float32Array)

pickRadius(cameraDistance, fovDeg, viewportHeightPx, minPx = 24): número
  // radio de la esfera invisible de puntería; crece con la distancia
  // para mantener ≥24 px de lado en pantalla.

loadPersistedState(raw, validIds, todayLocalText): AppInitialState
  SI raw es null → estado inicial (1x, null, libre, hoyLocalText)
  SI JSON inválido / schemaVersion !== 1 / campo ausente o fuera de
     dominio → estado inicial
  SI selectedBodyId no está en validIds y el RESTO es v1 válido →
     conservar speed, simulatedDateLocal, cameraMode; selección null
  SI todo válido → restaurar los 5 campos
  // dominio: speed ∈ {PAUSA,1x,2x,5x,10x};
  // simulatedDateLocal = fecha local válida AAAA-MM-DD;
  // cameraMode ∈ {seguimiento, libre}; selectedBodyId = id | null.

serializeState(state): string             // schemaVersion = 1
```

`simulationDate(startDateText, totalDays)` y `todayLocal()` ya existen en
`logic/dates.ts` y no se modifican: siguen usando `setDate(getDate()+n)` y
métodos locales (`getFullYear`, `getMonth`, `getDate`), nunca UTC.

## Estrategia de tests

- **Comando**: `npm test` (`vitest run`), definido en «Comandos útiles» de
  AGENTS.md. Todo avance con tests en rojo está prohibido (constitución).
- **Tests primero** para la lógica pura:
  - `data/planets.test.ts`: exactamente 58 cuerpos, ids únicos, los 10
    enanos / 30 asteroides / 10 cometas de la lista nominal, `a>0`,
    `0<=e<1`, `T>0`, `i` numérico y descripción no vacía. Cubre RF-1/RF-2
    (CA-1, CA-2).
  - `logic/orbits.test.ts`: cada cuerpo vuelve a su posición inicial al
    avanzar su período; `e>0` da distancias perihelio/afelio distintas;
    `i≠0` da `y≠0`; todos los valores finitos con cometas de alta `e`;
    determinismo (mismo `totalDays` → misma posición); escala monótona y
    acotada con extremos Mercurio/Neptuno. Cubre RF-3 (CA-3).
  - `logic/persistence.test.ts`: (a) v1 válido se restaura; (b) id
    inexistente conserva resto y selección `null`; (c) JSON corrupto,
    versión desconocida, campo ausente/fuera de dominio y raw `null`
    devuelven el estado inicial; ida/vuelta `serializeState` →
    `loadPersistedState`; fecha inválida en UTC-ish rechazada. Cubre
    RF-7/RF-8/RNF-4 (CA-7, CA-8, CA-13).
  - Se mantienen `simulation.test.ts` y `dates.test.ts` en verde (RF-3, RF-9).
- **UI en navegador real** (MCP `chrome-devtools`), sin añadir dependencias:
  selección de los 58 desde la lista, filtro y mensaje vacío, 18 esferas
  y 40 marcadores, foco/teclado, layout a 360/390 px, consola sin errores
  y medición de fps. Cubre RF-4..RF-10 y RNF-1/RNF-2.
  - Alternativa descartada: Testing Library/jest-dom. Añadiría paquetes
    y no cubre los criterios de la spec (fps, 3D, móvil real), que se
    verifican en navegador.

## Riesgos y rendimiento (58 cuerpos)

- 58 `useFrame` resolviendo Kepler cada frame: 8 iteraciones acotadas,
  sin asignaciones dentro del bucle; ±500 operaciones/frame, trivial
  frente al coste de renderizado. Si hiciera falta, el siguiente paso
  sería un único pase en `Scene` que escriba en refs (no se hace ahora:
  simplicidad primero).
- Las órbitas se calculan una sola vez por cuerpo (`useMemo`); los
  marcadores usan geometría mínima y material compartido.
- RNF-1/RNF-2 se verifican manualmente 30 s en escritorio y en viewport
  <768 px. La spec NO prevé degradación automática: si se baja del
  umbral, se registra como fallo (caso límite correspondiente).
- Cometas de alta excentricidad: `e<1` validado en datos; solvedor
  acotado y `√` de `1−e²` siempre positivo ⇒ sin valores no finitos.
- Cuerpos lejanos: recorte de escala a 360 u y selección por lista como
  vía fiable; `OrbitControls` con `maxDistance=400` permite alcanzarlos.

## Supuestos (declarados, coherentes con la spec)

- Los parámetros orbitales se toman de NASA/JPL Small-Body Database y
  NASA Planetary Fact Sheet y se congelan como datos estáticos (es el
  supuesto ya recogido en `spec.md`, «Dudas abiertas»).
- Toda la lista confirmada tiene órbitas cerradas (`e<1`); no se prevén
  sustituciones de cuerpos.
- Al restaurar, el reloj parte del día guardado con `totalDays=0`
  (no se persiste la fracción de día).
- La combinación `cameraMode='seguimiento'` con `selectedBodyId=null` se
  considera no confiable (la app nunca la genera) y cae al estado
  inicial, en aplicación del caso «campo fuera del dominio esperado».

## Cobertura RF/RNF por parte

| Parte | Cubre |
|---|---|
| Catálogo unificado + test de integridad | RF-1, RF-2, CA-1, CA-2, RNF-6 |
| Lógica Kepleriana + escala + tests | RF-3, CA-3, RNF-5 |
| Contrato de persistencia + tests | RF-7, RF-8, RNF-3, RNF-4, RNF-5, CA-7, CA-8, CA-13 |
| Reloj/estado en App + fecha local | RF-3, RF-7, RF-8, RF-9, RNF-4 |
| Escena por tipo + órbitas + cámara | RF-3, RF-4, RF-5, CA-4 |
| Lista agrupada/filtro/panel/accesibilidad | RF-5, RF-6, RF-10, CA-5, CA-6, CA-10 |
| Layout móvil + controles táctiles | RF-9, CA-9 |
| Integración y regresión Spec 007 | RF-3, RF-5, RF-6, RF-9, RNF-5, RNF-7, CA-12 |
| Verificación manual navegador (cierre) | RNF-1, RNF-2, CA-11, CA-7, CA-9 |
