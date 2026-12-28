# Análisis de SistemaSolar

`code: 0`

**1) Qué hace y arquitectura**

Es un simulador/interactivo 3D del Sistema Solar en una sola página web. **Arquitectura:** HTML+CSS+JS con Three.js r160 (vendado localmente en `vendor/`, funciona offline) y un servidor estático mínimo en Node.js (`server.js`, puerto 8080; entrada `index.html` → `app.js`; `start.bat` lanza `node server.js`).

`app.js` (857 líneas) lo hace todo: escena Three.js con cámara Perspective, OrbitControls, EffectComposer + UnrealBloomPass; 8 planetas + Sol con **órbitas keplerianas reales** (excentricidad, inclinación, periodo, solver de Kepler `solveKepler`); escalas comprimidas (no lineal) para que todo quepa; texturas 100 % procedurales por canvas (lunas, anillos de Saturno con división de Cassini, cinturón de asteroides con InstancedMesh, 7000 estrellas, atmósfera terrestre con shader Fresnel); cámara con seguimiento suave de cuerpos, panel de datos en vivo (distancia y velocidad vía vis-viva), control de velocidad del tiempo, fecha de simulación, sidebar de selección, raycaster para clic, atajos de teclado. Datos astronómicos reales embebidos en `PLANETS` y `SUN_INFO`.

**2) Qué tiene bien y qué le falta (vs. versión ideal)**

Bien: órbitas físicamente plausibles, seguimiento de cámara, controles completos, totalmente offline, código autocontenido y documentado, UI usable y accesible (español, kbd, ARIA básico).

Falta: no son efemérides reales (fases iniciales aleatorias, no fecha exacta); solo planetas mayores (no Pluto/enanos ni todos los asteroides nombrados); sin visualización 2D/heliocéntrica alternativa; sin exportar/guardar estado; sin sonidos ni narrado; sin modo realidad virtual; texturas planas (sin mapas de relieve/normal/especular); rendimiento limitado en móviles (InstancedMesh 2000, bloom); sin pruebas unitarias ni CI; empaquetado como módulo ES solo vía servidor local.

**3) 3 mejoras concretas y priorizadas**

1. **Efemérides reales**: reemplazar `M0` aleatorio y `startDate` por cálculo de posiciones a partir de una fecha real (o importar datos JPL Horizons/NASA). Archivo: `app.js` (`updateBodies`, `PLANETS`, `startDate`).
2. **Mejoras visuales de texturas**: añadir mapas de relieve/normal y especularidad a `MeshStandardMaterial` en lugar de solo `map`. Archivo: `app.js` (`rockyTexture`/`gasTexture`/`earthTexture`, creación de materiales).
3. **Pruebas y empaquetado**: añadir tests unitarios de `solveKepler` y vis-viva, y un bundler (Vite/esbuild) para eliminar la dependencia del servidor local y los módulos ES sobre `file://`. Archivos: `package.json`, nuevo `vitest.config.js`/tests, `app.js` (separar lógica de UI).

**4) Qué aprender de las otras variantes**

No las veo, pero buscaría señales de: uso de datos efemérides reales (NASA SPICE/Horizons), render de lunas/asteroides enanos, modo 2D (top-down), exportación de estado/URL compartible, bundles/listas de pruebas, rendimiento (LOD, instancing), accesibilidad completa (teclado, lectores de pantalla), y modos VR/AR o anaglyph.

---
stderr:
```
r: 4
+ ls -la "D:\proyectos"
+    ~~~
    + CategoryInfo          : InvalidArgument: (:) [Get-ChildItem], ParameterBindingException
    + FullyQualifiedErrorId : NamedParameterNotFound,Microsoft.PowerShell.Commands.GetChildItemCommand
[0m
[0m✱ [0mGlob "**/*"[90m in . · 16 matches[0m
[0m
[0m$ [0mGet-ChildItem -LiteralPath "D:\proyectos" -Force | Select-Object Name, Mode
Name                  Mode  
----                  ----  
.git                  d--h--
Base                  d-----
Bat Strata            d-----
correspondencia-santa d-----
Curso-MoureDev-IA     d-----
ImagenVideo           d-----
revisora-modelos      d-----
rsc-city              d-----
SistemaSolar          d-----
SistemaSolarBase      d-----
SistemaSolarBaseLow   d-----
SistemaSolarLow       d-----
solar-orchestrator    d-----
[0m
[0m→ [0mRead package.json
[0m→ [0mRead app.js
[0m→ [0mRead server.js
[0m→ [0mRead index.html
[0m→ [0mRead README.md
[0m→ [0mRead start.bat
```
