# Plan 007 — Sistema Solar 3D interactivo (MVP)

Spec: `spec.md` (aprobada). Este plan describe el CÓMO; la spec
manda sobre el QUÉ. Cada parte indica qué RF/RNF cubre.

## Base del proyecto (arranque)

El repo aún no tiene `package.json` ni `src/`. Se arranca con
**Vite** usando la plantilla `react-ts`
(`npm create vite@latest . -- --template react-ts`), y se añaden
**Vitest** (tests), **three + @react-three/fiber + @react-three/drei**
(3D) y **Tailwind CSS** (estilos, v4 con el plugin oficial
`@tailwindcss/vite`, la opción más simple: sin `tailwind.config.js`
ni PostCSS).

Decisiones de arranque con alternativa descartada:

- **Vite vs Create React App**: CRA está en modo mantenimiento y es
  más lento; Vite es el estándar actual y la plantilla react-ts da
  TypeScript listo. Descartada CRA.
- **Vite vs Next.js**: Next aporta SSR/enrutado que una app 3D de
  una sola página no necesita; añade complejidad contra la
  constitución (simplicidad primero). Descartado Next.
- **Vitest vs Jest**: Vitest usa la configuración y la resolución de
  módulos de Vite (cero configuración extra para TS/ESM); Jest
  exigiría babel/ts-jest y configuración paralela. Descartado Jest.
- **Comando de tests**: `npm test` → `vitest run` (script en
  `package.json`). La tarea T1 añade esa línea a «Comandos útiles»
  en AGENTS.md Y CLAUDE.md (los dos, igual).

## Archivos y responsabilidades

```
src/
  data/planets.ts          Datos fijos de la tabla de la spec +
                           descripciones cortas + mapeos a unidades
                           de escena (constantes, sin lógica).
  logic/orbits.ts          Funciones puras: ángulo y posición de un
                           planeta en órbita circular; mapeo de escala
                           exagerada.           RF-1, RF-2
  logic/simulation.ts      Funciones puras: velocidad → días por
                           segundo; acumulación del tiempo total de
                           simulación.          RF-2, RF-3
  logic/dates.ts           Funciones puras de fecha en hora local
                           (skill local-dates). RF-9
  logic/*.test.ts          Tests de las tres piezas (Vitest). RNF-2
  components/Scene.tsx     <Canvas> de R3F: Sol, planetas, anillos
                           de órbita, cámara.          RF-1, RF-6
  components/CameraRig.tsx Seguimiento del planeta seleccionado,
                           «Vista libre» y límites de zoom. RF-5, RF-6
  components/Planet.tsx    Malla del planeta + clic (selección). RF-1, RF-4
  components/SpeedControls.tsx  Botones PAUSA/1×/2×/5×/10×. RF-3
  components/PlanetList.tsx     Lista fija de 8 planetas. RF-4
  components/InfoPanel.tsx      Panel educativo + instrucción si no
                                hay selección. RF-7
  components/SimulatedDate.tsx  Fecha simulada en español. RF-9
  App.tsx                  Estado de la app (ver abajo) y layout.
                           RF-8 (todo en español)
  index.css                Tailwind + estilos base.
```

## Estado de la app (App.tsx)

Estado React simple con `useState`/`useRef` — **sin** librería
externa de estado (Redux/zustand descartadas: la constitución pide la
solución más sencilla y el estado cabe en 3 piezas):

- `speed: SpeedKey` («PAUSA» | «1x» | «2x» | «5x» | «10x»), inicial
  «1x» (criterio de finalización 3).
- `selectedPlanetId: string | null`, inicial `null`.
- `totalDays: number` en un `useRef` + estado versionado para pintar:
  el tiempo de simulación total. Se **acumula solo en eventos
  discretos** (cambio de velocidad, pausa/reanudar): al cambiar,
  `totalDays += segundos reales desde el último cambio × días por
  segundo de la velocidad anterior`. Dentro de cada fotograma la
  posición se calcula como `totalDays + (ahora - últimoCambio) ×
  díasPorSegundo`. Así la posición siempre sale del tiempo total
  (caso límite de la spec: sin saltos a 10×, sin deriva por
  framerate).
- Fecha inicial de simulación: hoy en hora local, texto «AAAA-MM-DD»
  (skill local-dates), calculada una sola vez al cargar.
- Recargar ⇒ todo se reinicia a estos valores (sin persistencia).

## Funciones puras (con pseudocódigo)

Todas en `src/logic/`, sin DOM ni Three.js, testeables con Vitest.

```
daysPerSecond(speed): número
  PAUSA → 0 · 1x → 1 · 2x → 2 · 5x → 5 · 10x → 10

planetAngle(totalDays, orbitalPeriodYears): número (radián)
  periodDays = orbitalPeriodYears × 365.25
  ángulo = 2π × (totalDays / periodDays)   [sin módulo: se usa en
  cos/sin, que ya son periódicos]

planetPosition(totalDays, planet): {x, z}
  r = sceneOrbitRadius(planet.distanceMillionsKm)
  { x: r·cos(planetAngle(...)), z: r·sin(planetAngle(...)) }
  (órbita en el plano XZ; Y = 0 para todos)

sceneOrbitRadius(distanceMillionsKm): número
  Escala exagerada/compuesta: mapeo monótono creciente de la
  distancia real al radio de escena. Propuesta: interpolación por
  rango (Mercurio 57,9 M km → 20 u; Neptuno 4.495 M km → 220 u),
  de modo que Mercurio..Marte queden separados y Júpiter..Neptuno
  no se aprieten de más. El mapeo exacto se fija en la tarea de
  datos y se testea: monotonía + extremos.

scenePlanetRadius(diameterKm): número
  Mapeo monótono creciente a radios de escena acotados
  (p. ej. 0,8..4 u): Júpiter mayor que la Tierra, pero sin escala
  real (Mercurio no sería invisible).

simulationDate(startDateText, totalDays): texto «AAAA-MM-DD»
  fecha = new Date(año, mes-1, día)  ← NUNCA new Date("AAAA-MM-DD")
  fecha.setDate(fecha.getDate() + Math.floor(totalDays))
  devuelve el texto con getFullYear/getMonth+1/getDate (skill
  local-dates; hora local, nunca UTC)

formatDateSpanish(dateText): texto
  «12 de marzo de 2026» — array fijo de meses en español, sin
  Intl obligatorio (aunque Intl.DateTimeFormat('es-ES') también
  vale; se prefiere lo más simple y testeable)

initialState(): { speed: '1x', selectedPlanetId: null,
                  startDate: hoyLocal(), cameraDistance: 400 }
  Criterio de finalización 3.
```

## Algoritmo no obvio: reloj de la simulación

```
AL CAMBIAR de velocidad (evento discreto):
  ahora = performance.now()/1000
  totalDays += (ahora - últimoCambioSeg) × daysPerSecond(velocidadAnterior)
  velocidadAnterior = nueva; últimoCambioSeg = ahora

EN CADA FOTOGRAMA (useFrame de R3F):
  daysNow = totalDays + (ahora - últimoCambioSeg) × daysPerSecond(velocidadActual)
  para cada planeta: posición = planetPosition(daysNow, planeta)
```

Con PAUSA, `daysPerSecond = 0` ⇒ los planetas se congelan sin saltos
al reanudar (el cambio acumula el tramo anterior correctamente).

## Interfaz (layout)

- Escena 3D a pantalla completa como fondo (`<Canvas>` de R3F).
- Barra de controles fija arriba: 5 botones de velocidad + fecha
  simulada en español (RF-3, RF-9).
- Lista de planetas fija a la izquierda (RF-4), resaltando el
  seleccionado.
- Panel educativo a la derecha (RF-7); con instrucción clara si no
  hay selección.
- Botón «Vista libre» visible junto a la lista o en la barra
  (RF-5).
- Tailwind: en escritorio (≥1024 px) paneles laterales flotantes
  sobre la escena; en tablet (≥768 px) paneles más estrechos,
  controles alcanzables sin solaparse (RNF-4). Debajo de 768 px no
  hay objetivo de usabilidad (teléfonos fuera de alcance), pero la
  app no debe romperse.
- Todos los textos visibles en español (RF-8); identificadores de
  código en inglés (RNF-3).

## Cámara, seguimiento y zoom (CameraRig)

- `<OrbitControls>` de drei con `minDistance={5}` y
  `maxDistance={400}` (RF-6): la distancia de drei es cámara-objetivo
  (el Sol en el origen), que coincide con la distancia cámara-Sol de
  la spec. Rueda de ratón y pellizco táctil los trae OrbitControls
  sin código extra.
- Seguimiento (RF-5): cuando hay planeta seleccionado, cada fotograma
  se recentra el objetivo de los controles en la posición del planeta
  (lerp suave para que no brinque). Se cambia de planeta siguiendo
  simplemente la nueva selección.
- «Vista libre»: pone `selectedPlanetId = null` (suelta seguimiento)
  y restablece la cámara a distancia 400 (vista general).
- Descartado: controlador de cámara propio a mano — OrbitControls ya
  da zoom con rueda/pellizco, límites y amortiguación testeados por
  miles; reimplementarlo violaría simplicidad primero.

## Estrategia de tests

- **Comando**: `npm test` (→ `vitest run`). T1 lo registra en
  «Comandos útiles» de AGENTS.md y CLAUDE.md.
- **Lógica pura (sin navegador)**: `logic/orbits.test.ts` (ángulo y
  posición: Mercurio completa su órbita en 0,24 años; posición en el
  radio correcto; monotonía del mapeo de escala),
  `logic/simulation.test.ts` (daysPerSecond para las 5 velocidades;
  acumulación de totalDays al cambiar velocidad: PAUSA congela, 10×
  acumula 10 días/s), `logic/dates.test.ts` (simulationDate suma
  días en hora local con setDate, incluido el día del cambio de hora;
  formatDateSpanish en español). Tests como puerta: nada avanza con
  rojo (constitución).
- **UI (navegador real)**: verificación manual con MCP chrome-devtools
  al final (criterio 2 de la spec): escena visible, controles, consola
  sin errores, tablet ≥768 px, fps (RNF-1/RNF-5) y estado inicial al
  recargar (criterio 3). No se introduce Testing Library en el MVP:
  la lógica crítica ya está testeada y la UI se verifica en navegador
  real, que es el criterio de la spec. Descartado: jest-dom/RTL
  (complejidad extra sin cubrir RF que los tests puros no cubran).

## Cobertura RF/RNF por parte

| Parte | Cubre |
|---|---|
| T1 andamiaje + comando de tests | RNF-2, RNF-3 |
| T2-T3 lógica pura (órbitas, velocidades, fechas) | RF-1, RF-2, RF-3, RF-9, RNF-2 |
| T4-T5 escena 3D + reloj + controles de velocidad | RF-1, RF-2, RF-3, RNF-1 |
| T6-T8 lista, panel, selección y clic 3D | RF-4, RF-7, RF-8 |
| T7 cámara (seguimiento, vista libre, zoom) | RF-5, RF-6 |
| T9 fecha simulada en UI | RF-9 |
| T10 verificación en navegador (desktop+tablet) | RF-8, RNF-1, RNF-4, RNF-5, criterios 2 y 3 |