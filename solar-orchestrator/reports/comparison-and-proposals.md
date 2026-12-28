# Comparación y plan de mejora del Sistema Solar

Generado 2026-12-26T15:31:33.087Z

`code: 0`

# Plan de mejora compartido — 4 variantes del Sistema Solar

## 1. Tabla comparativa

| | **SistemaSolar** | **SistemaSolarBase** | **SistemaSolarBaseLow** | **SistemaSolarLow** |
|---|---|---|---|---|
| **Arquitectura** | Vanilla JS + Three.js r160 vendado offline; server.js estático; todo en `app.js` (857 líneas) | React 19 + TS + Vite + R3F/drei + Tailwind v4; lógica pura en `src/logic`; catálogo de 58 cuerpos | React 18 + TS + Vite + R3F + postprocessing; enfoque educativo 7-12 años; datos en `solarSystemData.ts` | React 19 + Three 0.175 + R3F; texturas 100% procedurales; jerarquía Sol→planeta→luna; HUD con misiones y narración |
| **Puntos fuertes** | Órbitas keplerianas, seguimiento de cámara, bloom, anillos con división de Cassini, cinturón InstancedMesh, offline total | Separación lógica/UI, Vitest como puerta de calidad, escala acotada, persistencia v1, specs 007/008 | Kepler con Newton, modo didáctico/real, HUD educativo, toggles | Lunas anidadas correctas, Halley con cola, cinturones por "cáscaras" (rendimiento), misiones, `speechSynthesis` en español |
| **Pendientes** | Efemérides reales (fases aleatorias), texturas planas, sin lunas ni enanos, sin modo 2D | Sin texturas, anillos, lunas, etiquetas ni bloom; asteroides/cometas ocultos por `MAIN_BODIES`; sin persistencia de cámara | **Selección rota** (sin raycast), Luna orbita al Sol, rotación no ligada al tiempo simulado, escala realista inconsistente, sin tests | Sin efemérides J2000 reales, sin inclinación axial, sin tests ni persistencia |
| **Tests** | Ninguno | Vitest + oxlint integrados en specs | Ninguno (`node --test` configurado pero sin usar) | Ninguno |

## 2. Cinco mejoras priorizadas

| # | Mejora | Impacto/Esfuerzo | Variantes | Archivos concretos |
|---|---|---|---|---|
| 1 | Arreglar selección: raycast/onClick + etiquetas (bug crítico) | Alto / Bajo | BaseLow (arreglar); Base y Solar (añadir etiquetas) | `CelestialBody.tsx`, `SolarSystemScene.tsx`, `App.tsx`; nuevo `Label.tsx` en Base; `app.js` en Solar |
| 2 | Lunas anidadas al planeta vía `parentBodyId` | Alto / Medio | Base, BaseLow, Solar | `keplerPhysics.ts` (posición relativa al padre), `solarSystemData.ts`, `planets.ts`, nuevo `Moon.tsx` |
| 3 | Efemérides reales (época J2000, M0 real) + rotación ligada al reloj simulado | Alto / Medio | Las 4 | `app.js` (`PLANETS`, `updateBodies`), `keplerPhysics.ts`, `logic/orbits.ts`, `logic/simulation.ts` |
| 4 | Realismo visual: texturas PBR/relieve, sombras, anillos, atmósferas | Medio / Alto | Base (sin nada), Solar (solo `map`), BaseLow (`atmosphere: undefined`) | `Planet.tsx`, `Scene.tsx`, `proceduralShadersAndTextures.ts` |
| 5 | Tests compartidos del solver de Kepler + vis-viva, y CI | Alto / Bajo | Solar, BaseLow, SolarLow (portar Vitest de Base) | Nuevos `tests/kepler.test.ts`, `vitest.config.js`, `package.json` |

## 3. Tres ideas de colaboración entre variantes

1. **BaseLow ← Solar + SolarLow**: copiar el patrón de raycaster/clic con seguimiento suave de cámara de `app.js` y las etiquetas de SolarLow, para desbloquear su panel educativo hoy inalcanzable.
2. **Base ← SolarLow**: adoptar la jerarquía anidada Sol→planeta→luna, el cometa Halley con cola orientada y los cinturones instanciados por cáscaras; rellena así sus asteroides/cometas hoy filtrados por `MAIN_BODIES`.
3. **Solar ← Base** (separación lógica/UI, Vitest y persistencia versionada localStorage); **Base/BaseLow ← Solar** (anillos con división de Cassini); **SolarLow ← Base** (catálogo de 58 cuerpos y proceso de specs con puertas de testing).

## 4. Riesgos y qué revisar antes de aplicar cambios

- **Copiar del correcto, no del roto**: la selección solo funciona hoy en Solar y Base; BaseLow debe portarla de ahí, nunca "terminar" su `onBodySelect` desconectado a ciegas.
- **Versiones divergentes**: Three r160 vs 0.175 y React 18 vs 19 implican APIs distintas (postprocessing, drei); revisar compatibilidad antes de pegar componentes o shaders entre variantes.
- **Escalas rompen cámaras**: el caso `radiusRealistic` de BaseLow (cámara a 500000) demuestra que cambiar a modo realista sin recalcular límites de zoom deja la escena inutilizable; recalibrar siempre junto a la escala.
- **Rendimiento móvil**: bloom + miles de instancias es el cuello de botella; medir FPS antes/después de cada mejora visual y preferir el patrón de "cáscaras" de SolarLow.
- **Persistencia**: cualquier cambio de esquema debe subir versión y migrar (patrón v1 de Base); nunca romper `localStorage` existente del usuario.
- **Checklist previo**: leer el archivo destino completo, ejecutar los tests/oxlint vigentes, confirmar rama limpia en git, un cambio por PR con test que lo cubra, y validar cualquier dato "real" contra NASA/JPL Horizons antes de llamarlo efeméride. Nada de este plan debe aplicarse sin verificar primero el estado actual de cada repositorio.

---
stderr:
```
[0m
> build · openrouter/free
[0m
```
