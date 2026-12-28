# Inventario de los proyectos Sistema Solar

Generado 2026-12-26T15:23:05.620Z

| Proyecto | Ficheros | Tamaño | Rama | Sin guardar | package.json |
|---|---:|---:|---|---|---|
| SistemaSolar | 15 | 102 KB | - | sí | sistema-solar-3d |
| SistemaSolarBase | 221 | 1168 KB | - | sí | sistema-solar |
| SistemaSolarBaseLow | 197 | 1106 KB | main | sí | sistema-solar-3d-interactivo |
| SistemaSolarLow | 19 | 307 KB | main | no | sistema-solar-cinematografico |

## SistemaSolar

- **Último commit:** -
- **Rama:** - · **cambios sin guardar:** sí
- **Scripts:** start
- **Dependencias:** -

```
app.js
index.html
package.json
README.md
server.js
start.bat
vendor/
  examples/
    jsm/
```

## SistemaSolarBase

- **Último commit:** -
- **Rama:** - · **cambios sin guardar:** sí
- **Scripts:** dev, build, lint, preview, test
- **Dependencias:** @react-three/drei, @react-three/fiber, @tailwindcss/vite, react, react-dom, tailwindcss, three, @types/node, @types/react, @types/react-dom, @types/three, @vitejs/plugin-react, oxlint, typescript, vite, vitest

```
AGENTS.md
CHANGELOG.md
CLAUDE.md
docs/
  comandos-opencode.md
  constitution.md
index.html
LEEME-PRIMERO.txt
LICENSE
memory/
  archive/
    MEMORY-pre-capas.md
  areas/
    errors.md
    process.md
    technical.md
  index.md
MEMORY.md
opencode.json
package-lock.json
package.json
public/
  favicon.svg
  icons.svg
README.md
scripts/
  comprobar-entorno.ps1
  instalar-opencode.ps1
  nuevo-proyecto.ps1
  pedir-clave.ps1
  publicar-version.ps1
  verificar-plantilla.ps1
skills-lock.json
snapshot.txt
specs/
  000-plantilla/
    plan.md
    spec.md
    tasks.md
  001-auditoria-plantilla/
    plan.md
    spec.md
    tasks.md
  001-todo-list/
    plan.md
    spec.md
    tasks.md
  002-arranque-novato/
    plan.md
    spec.md
    tasks.md
  003-arranque-amable/
    plan.md
    spec.md
    tasks.md
  004-memoria-escalable/
    medida/
    plan.md
    spec.md
    tasks.md
  006-publicar-version/
    plan.md
    spec.md
    tasks.md
    tests/
  007-sistema-solar-mvp/
    plan.md
    spec.md
    tasks.md
  008-sistema-extendido/
    plan.md
    spec.md
    tasks.md
  009-sistema-3d-cinematografico/
    plan.md
    spec.md
    tasks.md
  README.md
src/
  App.tsx
  assets/
    hero.png
    react.svg
    vite.svg
  components/
    BodyList.tsx
    CameraRig.tsx
    InfoPanel.tsx
    Marker.tsx
    OrbitLine.tsx
    Planet.tsx
    Scene.tsx
    SimulatedDate.tsx
    SpeedControls.tsx
  data/
    planets.test.ts
    planets.ts
  index.css
  logic/
    dates.test.ts
    dates.ts
    orbits.test.ts
    orbits.ts
    persistence.test.ts
    persistence.ts
    simulation.test.ts
    simulation.ts
    storage.ts
  main.tsx
tsconfig.app.json
tsconfig.json
tsconfig.node.json
vite.config.ts
```

## SistemaSolarBaseLow

- **Último commit:** e3441cc 2026-12-22 feat: primera version de la plantilla Base con specs SDD
- **Rama:** main · **cambios sin guardar:** sí
- **Scripts:** dev, build, preview, test
- **Dependencias:** @react-three/drei, @react-three/fiber, @react-three/postprocessing, react, react-dom, tailwindcss, three, @types/react, @types/react-dom, @types/three, @vitejs/plugin-react, autoprefixer, postcss, typescript, vite

```
AGENTS.md
CHANGELOG.md
CLAUDE.md
docs/
  comandos-opencode.md
  constitution.md
index.html
LEEME-PRIMERO.txt
LICENSE
memory/
  archive/
    MEMORY-pre-capas.md
  areas/
    errors.md
    process.md
    technical.md
  index.md
MEMORY.md
opencode.json
package-lock.json
package.json
postcss.config.js
README.md
scripts/
  comprobar-entorno.ps1
  instalar-opencode.ps1
  nuevo-proyecto.ps1
  pedir-clave.ps1
  publicar-version.ps1
  verificar-plantilla.ps1
skills-lock.json
specs/
  000-plantilla/
    plan.md
    spec.md
    tasks.md
  001-auditoria-plantilla/
    plan.md
    spec.md
    tasks.md
  001-todo-list/
    plan.md
    spec.md
    tasks.md
  002-arranque-novato/
    plan.md
    spec.md
    tasks.md
  003-arranque-amable/
    plan.md
    spec.md
    tasks.md
  004-memoria-escalable/
    medida/
    plan.md
    spec.md
    tasks.md
  006-publicar-version/
    plan.md
    spec.md
    tasks.md
    tests/
  007-exploracion-interactiva-sistema-solar/
    plan.md
    spec.md
    tasks.md
  README.md
src/
  App.tsx
  components/
    3d/
    ui/
  data/
    solarSystemData.ts
  index.css
  main.tsx
  types/
    astronomy.ts
  utils/
    keplerPhysics.ts
    proceduralShadersAndTextures.ts
tailwind.config.js
tsconfig.json
tsconfig.node.json
vite.config.ts
```

## SistemaSolarLow

- **Último commit:** bdacaf5 2026-12-23 Eclipses con sombra real, dock en 3 grupos y orbitas de lunas sin solaparse
- **Rama:** main · **cambios sin guardar:** no
- **Scripts:** dev, build, preview
- **Dependencias:** @react-three/drei, @react-three/fiber, @react-three/postprocessing, postprocessing, react, react-dom, three, @tailwindcss/vite, @types/react, @types/react-dom, @types/three, @vitejs/plugin-react, tailwindcss, typescript, vite

```
index.html
opencode.json
package-lock.json
package.json
src/
  App.tsx
  components/
    3d/
    ui/
  data/
    solarSystemData.ts
  index.css
  main.tsx
  types/
    astronomy.ts
  utils/
    keplerPhysics.ts
    proceduralShadersAndTextures.ts
tsconfig.json
vite.config.ts
```
