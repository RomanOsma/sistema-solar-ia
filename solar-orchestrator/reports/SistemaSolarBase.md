# Análisis de SistemaSolarBase

`code: 0`

Voy a leer el proyecto sin tocar nada: primero la estructura y los archivos clave (package.json, constitution, MEMORY, specs) y luego el código.
Ya tengo la base. Un vistazo rápido a la spec 008 y a la escena para ver qué existe hoy (texturas, anillos, etiquetas…):
Solo he leído: no he modificado, creado ni borrado ningún archivo.

1) Qué hace y arquitectura
App web (React 19, TypeScript, Vite, Three.js con @react-three/fiber y @react-three/drei, Tailwind v4, Vitest/oxlint). Entradas: index.html → src/main.tsx → src/App.tsx. UI en src/components (SpeedControls, BodyList, InfoPanel, Scene, CameraRig…); lógica pura en src/logic (orbits, simulation, dates, persistence, storage); catálogo de 58 cuerpos (8 planetas, 10 enanos, 30 asteroides, 10 cometas) en src/data/planets.ts. Posiciones calculadas desde el tiempo total simulado; velocidad PAUSA/1x/2x/5x/10x; selección lista/clic 3D; seguimiento de cámara; panel en español; fecha en hora local; persistencia v1 (localStorage). Specs 007/008 implementadas; spec 009 en borrador (realismo cinematográfico).

2) Lo bueno y lo que falta
Bien: separación lógica/UI, tests como puerta, órbitas Keplerianas, escala logarítmica acotada, zoom limitado 5–400, layout responsive, persistencia básica. Faltaría: texturas, sombras, anillos (p. ej. Saturno), lunas, etiquetas de cuerpos, bloom/DOF, visibilidad de asteroides/cometas (hoy ocultos por defecto), física n-body, persistencia de cámara.

3) 3 mejoras concretas y priorizadas
1. Realismo visual (spec 009 RF-2): texturas/procedimentales y sombras en src/components/Planet.tsx, Sun en src/components/Scene.tsx y assets nuevos en src/assets.
2. Interactividad: etiquetas (nuevo src/components/Label.tsx, drei Text), anillos/lunas (nuevo src/components/Ring.tsx), y mostrar asteroides/cometas en src/components/BodyList.tsx y src/components/Scene.tsx (hoy MAIN_BODIES filtra).
3. Estado completo: persistencia de cámara en src/logic/persistence.ts y src/components/CameraRig.tsx (junto a velocidad/fecha ya persistidas).

4) Señales en las otras variantes
Busco: texturas y post-procesado (bloom, DOF, shadows); geometría de lunas/anillos; tratamiento de asteroides/cometas; qué guarda la persistencia (cámara, velocidad, fecha, selección) y su versionado; escala/posición de cuerpos y Kepler vs circular; estructura de specs, tareas y tests por cuerpo; fuentes de datos (NASA/JPL vs sintéticas), ids en inglés y UI en español.

---
stderr:
```
[0m
> coordinator · openrouter/free
[0m
[0m→ [0mRead .
[0m→ [0mRead package.json
[0m→ [0mRead MEMORY.md
[0m→ [0mRead docs/constitution.md
[0m→ [0mRead specs
[0m→ [0mRead src
[0m→ [0mRead specs/007-sistema-solar-mvp
[0m→ [0mRead specs/008-sistema-extendido
[0m→ [0mRead src/data
[0m→ [0mRead src/components
[0m→ [0mRead src/logic
[0m→ [0mRead specs/007-sistema-solar-mvp/spec.md
[0m→ [0mRead src/App.tsx
[0m→ [0mRead src/main.tsx
[0m→ [0mRead src/logic/orbits.ts
[0m→ [0mRead src/logic/simulation.ts
[0m→ [0mRead specs/008-sistema-extendido/spec.md[90m [limit=120][0m
[0m→ [0mRead src/components/Scene.tsx
[0m→ [0mRead src/data/planets.ts[90m [limit=120][0m
[0m→ [0mRead specs/009-sistema-3d-cinematografico/spec.md[90m [limit=60][0m
[0m→ [0mRead src/components/Planet.tsx
[0m→ [0mRead src/components/BodyList.tsx[90m [limit=60][0m
```
