# Análisis de SistemaSolarBaseLow

`code: 0`

Now let me also check the index.css and AGENTS.md for completeness.
**1) Qué hace y arquitectura**
App web 3D educativa del Sistema Solar (7-12 años) en React 18 + TypeScript + Vite, Three.js r160 con @react-three/fiber, drei, postprocessing y Tailwind. Entry: `index.html → src/main.tsx → src/App.tsx` (estado: selección, tiempo, toggles). `SolarSystemScene.tsx` monta Canvas, Stars, OrbitControls, Bloom y órbitas; `CelestialBody.tsx` posiciona cada cuerpo con `keplerPhysics.ts` y texturas/shaders procedurales (`proceduralShadersAndTextures.ts`); `AsteroidAndCometSystems.tsx` añade cinturones instanciados (2500+2000) y Halley; `KidsSpaceHUD.tsx` es la UI. Datos en `solarSystemData.ts` (Sol, 8 planetas, 4 enanos, Luna, Halley), tipos en `astronomy.ts`.

**2) Bien / falta**
Bien: separación datos/física/render, Kepler con Newton, texturas deterministas, modo didáctico vs real, toggles, HUD con datos verificados y comentados.
Falta:
- **Selección rota**: ningún cuerpo tiene onClick/raycast; `onBodySelect` nunca se conecta, el panel educativo no se abre.
- La Luna orbita el Sol (`parentBodyId` ignorado) y solo hay una.
- Modo realista inconsistente (radios en UA, cámara 500000; `radiusRealistic` erróneo en Plutón/Eris/Makemake).
- Sin inclinación axial, atmósferas (`atmosphere: undefined`), ni etiquetas (`showLabels` sin uso).
- Rotación con `delta` real, no con tiempo simulado; `simulatedDate` sin uso; sin tests pese a `node --test`; cinturones aleatorios no orbitales.

**3) 3 mejoras priorizadas**
1. **Selección/hover + esfera de colisión:** `CelestialBody.tsx` (prop `onSelect`), `SolarSystemScene.tsx`, `App.tsx` → activa `KidsSpaceHUD`.
2. **Luna y escala realista:** `keplerPhysics.ts` (posición relativa al padre), `SolarSystemScene.tsx` (escala/cámara), `solarSystemData.ts` (`radiusRealistic`).
3. **Rotación/inclinación coherentes con el reloj simulado, etiquetas y tests:** `CelestialBody.tsx`, `App.tsx`, `keplerPhysics.ts`, nuevos `tests/`.

**4) Qué mirar en otras variantes**
Texturas/PBR reales, raycast + etiquetas, lunas por `parentBodyId`, elementos orbitales reales (nodo/perihelio, época J2000), fecha simulada afectando rotación, UI accesible/móvil, misiones/gamificación, tests y manejo de errores.

---
stderr:
```
0 matches[0m
[0m
[0m$ [0mls D:\proyectos\SistemaSolarBaseLow\specs 2>/dev/null; ls D:\proyectos\SistemaSolarBaseLow\dist 2>/dev/null
out-file : No se puede encontrar una parte de la ruta de acceso 'D:\dev\null'.
En l�nea: 1 Car�cter: 1
+ ls D:\proyectos\SistemaSolarBaseLow\specs 2>/dev/null; ls D:\proyecto ...
+ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : OpenError: (:) [Out-File], DirectoryNotFoundException
    + FullyQualifiedErrorId : FileOpenFailure,Microsoft.PowerShell.Commands.OutFileCommand
 
out-file : No se puede encontrar una parte de la ruta de acceso 'D:\dev\null'.
En l�nea: 1 Car�cter: 56
+ ... ecs 2>/dev/null; ls D:\proyectos\SistemaSolarBaseLow\dist 2>/dev/null
+                      ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : OpenError: (:) [Out-File], DirectoryNotFoundException
    + FullyQualifiedErrorId : FileOpenFailure,Microsoft.PowerShell.Commands.OutFileCommand
[0m
```
