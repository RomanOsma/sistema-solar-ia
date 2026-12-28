# Tareas 008 – Sistema Solar extendido

Orden de dependencia. Una tarea cada vez: primero el test en rojo, luego el
código mínimo, `npm test` en verde, marcar la tarea y parar (SDD). Las
tareas de lÓgica pura se prueban sin navegador; las de interfaz se verifican
en navegador real en T9. Sin cÕdigo fuera de la spec aprobada: no se
implementan N-cuerpos, efÍmides en vivo ni backend.

- [x] **T1. CatÃlogo unificado de 58 cuerpos con parÃ¡metros Keplerianos.** RF-1, RF-2, RNF-6, CA-1, CA-2
  - Objetivo: ampliar `src/data/planets.ts` a los 58 cuerpos (8 planetas + 10 enanos + 30 asteroides + 10 cometas de la lista nominal confirmada), con `CelestialBody` (id, name, type, group, color, datos del panel y elementos `a`, `e`, `periodYears`, `inclinationDeg`, `Ï‰`, `Ï‰`, `M0` cuando aplique).
  - Archivos: `src/data/planets.ts`, `src/data/planets.test.ts`.
  - Pasos: (1) escribir el test de integridad en rojo; (2) convertir los 8 planetas actuales a `CelestialBody` conservando ids/datos del panel y aÃ±adiendo sus elementos reales (`a` derivado de `distanceMillionsKm/149.6`); (3) aÃ±adir los 50 cuerpos confirmados con valores NASA/JPL congelados y descripciÃ³n corta en espaÃ±ol; (4) exportar ayudas `BODIES`, `BODIES_BY_GROUP` y `bodyById(id)`.
  - Tests: `npm test` †' `planets.test.ts` comprueba 58 ids Únicos, los nombres exactos de las 4 listas, `a>0`, `0<=e<1`, `T>0`, `i` numérico y descripci³n no vacía.
  - Hecho cuando: `npm test` pasa en verde con la primera aserción en rojo vista antes del código, y el panel de la Spec 007 sigue teniendo los mismos 8 registros.

- [x] **T2. Lógica orbital Kepleriana pura y escala logarítmica, con tests primero.** RF-3, CA-3, RNF-5
  - Objetivo: calcular la posición 3D de cualquier cuerpo desde el tiempo total simulado (nunca por frame), resolviendo la ecuación de Kepler, con rotaciones ω/i/Ω y mapeo de escala acotado; generar los puntos de la línea de órbita.
  - Archivos: `src/logic/orbits.ts`, `src/logic/orbits.test.ts`.
  - Pasos: (1) tests en rojo; (2) `meanAnomaly(totalDays, periodYears, M0Deg)`; (3) `solveEccentricAnomaly(M, e)` con Newton acotado a 8 iteraciones y tolerancia 1e-10; (4) `keplerPosition(totalDays, body)` y `sceneBodyPosition(totalDays, body)` con `sceneOrbitRadius(a)=20+105.8·(log10(a)-log10(0.387))` recortado a `[20,360]`; (5) `orbitLinePoints(body, samples=96)`; (6) mantener `planetPosition`/`planetAngle` como envoltorios compatibles hasta la integración de T5.
  - Tests: `npm test` †' vuelta al origen al avanzar `T`; perihelio > afelio para `e>0`; `y>0` con `i>0`; determinismo; valores finitos para Halley (`e≈0,967`) y Sedna; extremos de escala Mercurio 20 u / Neptuno 220 u y monotonía.
  - Hecho cuando: `npm test` en verde y no aparece `performance.now()` ni acumulaci³n por fotograma en `logic/orbits.ts`.

- [x] **T3. Contrato de persistencia v1 (`sistema-solar:state`) como lógica pura, con tests primero.** RF-7, RF-8, RNF-3, RNF-4, RNF-5, CA-7, CA-8, CA-13
  - Objetivo: serializar y cargar el estado versionado con las tres salidas de recuperación, sin tocar `localStorage` en la lógica pura.
  - Archivos: `src/logic/persistence.ts` (nuevo), `src/logic/persistence.test.ts` (nuevo).
  - Pasos: (1) tests en rojo; (2) tipos `PersistedState`/`AppInitialState` y constantes `STORAGE_KEY='sistema-solar:state'`, `SCHEMA_VERSION=1`; (3) `serializeState(state)` con `schemaVersion`, `speed`, `simulatedDateLocal` (`AAAA-MM-DD` local), `selectedBodyId`, `cameraMode`; (4) `loadPersistedState(raw, validIds, todayLocalText)` aplicando: v1 válido †' restaurar completo; id inexistente con resto v1 válido †' conservar velocidad/fecha/modo y selección `null`; JSON corrupto, versión desconocida, campo ausente o fuera de dominio (incluida fecha inválida y `seguimiento` sin selección) †' estado inicial (1x, null, libre, hoy local); (5) validar la fecha con componentes locales (`new Date(y,m-1,d)` y comparación, nunca `toISOString()` ni `new Date("AAAA-MM-DD")`).
  - Tests: `npm test` †' los tres casos de CA-8, ida/vuelta de serialización, velocidades y modos inválidos, fecha en formato/wrong-value inválido y `raw=null`.
  - Hecho cuando: `npm test` en verde y las tres ramas de RF-8 tienen un test nominado que falló antes de implementar.

- [x] **T4. Estado de la app: arranque desde persistencia, guardado en eventos y fecha local.** RF-7, RF-8, RF-9, RNF-4, CA-7, CA-13
  - Objetivo: conectar `App.tsx` con `loadPersistedState`/`serializeState` a travÕs de `src/logic/storage.ts` (try/catch silencioso para `localStorage` bloqueado o lleno), manteniendo el reloj de la Spec 007.
  - Archivos: `src/logic/storage.ts` (nuevo), `src/App.tsx`.
  - Pasos: (1) init perezoso: leer/storage †' `loadPersistedState(raw, BODIES.map(id), todayLocal())`; (2) `startDateText` = fecha restaurada o `todayLocal()`, reloj `createClock(speedRestaurado, nowSec())`; (3) `selectedBody` y `cameraMode` desde el estado restaurado; (4) guardar tras cambiar velocidad, selecci³n o modo de cámara, serializando la fecha mostrada `simulationDate(startDateText, simulatedDays(clock, nowSec()))`; (5) comprobaci³n cada 1 s del dÕa mostrado para guardar tambiÕn cuando avanza solo por el reloj; (6) envolver `getItem`/`setItem` en `try/catch` sin error bloqueable.
  - Tests: `npm test` (T3 en verde; se ejecuta toda la suite de regresión). Comportamiento de `storage.ts` se valida en T9 con `localStorage` bloqueado/corrupto.
  - Hecho cuando: tras cambiar velocidad/selecci³n/modo y recargar se restauran los cuatro campos; con `localStorage` corrupto o inaccessible la app arranca en 1x/sin selecci³n/libre/hoy local sin error en consola.

- [x] **T5. Escena por tipo: 18 esferas, 40 marcadores y 58 órbitas elípticas.** RF-3, RF-4, RF-5, CA-3, CA-4
  - Objetivo: adaptar `Scene.tsx`/`Planet.tsx` a `CelestialBody`, crear `Marker.tsx` y `OrbitLine.tsx`, y alimentar `CameraRig` con posiciones Keplerianas.
  - Archivos: `src/components/Scene.tsx`, `src/components/Planet.tsx`, `src/components/Marker.tsx` (nuevo), `src/components/OrbitLine.tsx` (nuevo), `src/components/CameraRig.tsx`.
  - Pasos: (1) `Scene` recorre `BODIES` y reparte esferas (grupos planetas/enanos) y marcadores (asteroides/cometas); (2) cada cuerpo usa `sceneBodyPosition(getSimulatedDays(), body)` en `useFrame`; (3) `OrbitLine` calcula `orbitLinePoints(body)` una vez con `useMemo` y dibuja la línea elíptica; (4) `Marker` usa geometría mínima y una esfera invisible de puntera con radio `pickRadius(cameraDistance, fov, viewportHeight, 24)`; (5) `CameraRig` sigue a `selectedBody` con la misma posici³n Kepleriana; (6) mantener zoom 5–400 y «Vista libre».
  - Tests: `npm test` de regresi³n; recuento visual en navegador se verifica en T9 (18 + 40).
  - Hecho cuando: en navegador se cuentan 18 esferas y 40 marcadores, las órbitas son elipses (inclinadas cuando aplica), el seguimiento funciona con cualquier cuerpo y no hay errores en consola.

- [x] **T6. Lista agrupada con filtro, panel adaptable y accesibilidad.** RF-5, RF-6, RF-10, CA-5, CA-6, CA-10
  - Objetivo: sustituir `PlanetList.tsx` por `BodyList.tsx` con 4 grupos y bÚsqueda local, y hacer que `InfoPanel.tsx` muestre nombre/tipo/elementos orbitales de los 58 cuerpos.
  - Archivos: `src/components/BodyList.tsx` (nuevo; retirar `PlanetList.tsx`), `src/components/InfoPanel.tsx`, `src/App.tsx` (conexión del filtro y selección).
  - Pasos: (1) agrupar por `group` con encabezados «Planetas / Planetas enanos / Asteroides / Cometas»; (2) input de filtro por nombre con coincidencia local, sin red; (3) mensaje vacío claro en españa³l cuando no hay coincidencias; (4) botones con `aria-pressed`/`aria-current` y resaltado por borde + texto, no solo color; (5) `InfoPanel` añade semieje, excentricidad, período, inclinación y fuente de referencia cuando el cuerpo no tiene datos del panel de la Spec 007; (6) `aria-label` en todos los controles y `focus-visible` visible.
  - Tests: `npm test` de regresi³n; navegador y teclado se verifican en T9.
  - Hecho cuando: los 58 cuerpos se seleccionan desde la lista, el filtro reduce a coincidencias y muestra mensaje vacío, el panel muestra nombre y tipo, y la selección es perceptible con teclado/lector de pantalla.

- [x] **T7. Adaptación móvil (<768 px) y controles tàctiles.** RF-9, RF-5, CA-9
  - Objetivo: layout responsive con Tailwind (`md:` = 768 px), controles ≥44×44 px, lista/panel usables sin tapar la escena y contenido desplazable.
  - Archivos: `src/App.tsx`, `src/components/SpeedControls.tsx`, `src/components/BodyList.tsx`, `src/components/InfoPanel.tsx`, `src/components/CameraRig.tsx` (touches de OrbitControls), `src/index.css` si hace falta.
  - Pasos: (1) barra de velocidades/envuelve y «Vista libre» con min-height/min-width 44 px; (2) lista y panel en contenedor desplazable que deje ver la escena; (3) `overflow-y-auto` en el layout general; (4) confirmar `OrbitControls` con arrastre y pellizco (`touches` por defecto, sin controlador propio); (5) revisar que el Ã¡rea de puntería de 24 px de T5 responda al toque.
  - Tests: `npm test` de regresi³n; verificaci³n visual a 360 y 390 px en T9.
  - Hecho cuando: a 360/390 px no hay solape que impida pulsar controles ni seleccionar de la lista, y zoom/giro por gestos funciona.

- [x] **T8. Integración final y regresión de la Spec 007.** RF-3, RF-5, RF-6, RF-7, RF-8, RF-9, RNF-5, RNF-7, CA-12
  - Objetivo: cerrar el cableado de App con escena, lista, panel, persistencia y cámara; ejecutar la suite completa y comprobar que no se rompió nada de la Spec 007.
  - Archivos: `src/App.tsx`, ajustes puntuales de los archivos tocados en T1-T7.
  - Pasos: (1) unificar `selectedBodyId`/`selectedBody` y `cameraMode` en una sola fuente de verdad; (2) comprobar que «Vista libre» fija modo `libre` y selección `null`, y que seleccionar fija `seguimiento`; (3) verificar que el cambio de velocidad sigue acumulando por eventos discretos y que el reloj no se reinicia salvo al restaurar; (4) pasar `npm test` completo; (5) repasar que no queden imports de `PlanetList` ni tipos `PlanetData` huérfanos.
  - Tests: `npm test` en verde con todas las suites (T1-T4 + regresión 007).
  - Hecho cuando: la app compila, `npm test` pasa sin tests omitidos y las decisiones de la Spec 007 (velocidades, vista libre, zoom, fecha local, selección por clic) siguen funcionando.

- [x] **T9. Verificación manual en navegador real (cierre).** RNF-1, RNF-2, RF-7, RF-8, RF-9, RF-10, CA-7, CA-8, CA-9, CA-10, CA-11
  - Objetivo: validar en `chrome-devtools` los criterios que los tests puros no cubren y corregir lo que falle.
  - Archivos: ninguno por defecto; solo ajustes mínimos en los componentes si la verificación detecta fallos.
  - Pasos: (1) abrir `npm run dev` y comprobar 58 cuerpos, 18 esferas/40 marcadores y elipses; (2) selección por lista y por escena (incluido un marcador pequeño) y teclado/foco; (3) filtro con y sin coincidencias; (4) cambiar velocidad, selección, modo y día, recargar y confirmar restauración v1; forzar JSON corrupto, versión desconocida, id inexistente y `localStorage` bloqueado y aplicar RF-8; (5) medir fps ≥30 en escritorio y ≥24 en viewport 390 px durante 30 s con los 58 cuerpos; (6) consola sin errores y vista móvil sin solapes.
  - Tests: `npm test` final en verde tras cualquier corrección.
  - Hecho cuando: CA-7, CA-8, CA-9, CA-10 y CA-11 están comprobados en navegador real, la consola está limpia y `npm test` sigue en verde; se registra el veredicto de la spec en `sdd-status`.
