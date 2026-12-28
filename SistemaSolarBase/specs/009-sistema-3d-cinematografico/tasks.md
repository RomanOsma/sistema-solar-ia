# Tareas 009 – Sistema Solar 3D Cinematográfico

- [ ] **T1. Catálogo unificado de cuerpos celestes** (RF‑1, RF‑2, RNF‑6) 
  - Objetivo: crear `src/data/planets.ts` con 58 cuerpos, tipo `CelestialBody`, incluyendo parámetros orbitales y datos del panel.
  - Hecho cuando: `npm test` de `planets.test.ts` pasa en verde con la primera aserción roja.

- [ ] **T2. Lógica orbital Kepleriana pura** (RF‑3, RNF‑5) 
  - Objetivo: implementar `src/logic/orbits.ts` con funciones `meanAnomaly`, `solveEccentricAnomaly`, `keplerPosition`, `sceneOrbitRadius`, `sceneBodyPosition`, `orbitLinePoints`, `pickRadius` y su test suite.
  - Hecho cuando: todos los tests de `orbits.test.ts` pasan en verde sin uso de Three.js.

- [ ] **T3. Contrato de persistencia v1** (RF‑7, RF‑8, RNF‑4, RNF‑5) 
  - Objetivo: crear `src/logic/persistence.ts` con `serializeState`, `loadPersistedState` y tests.
  - Hecho cuando: `persistence.test.ts` cubre los casos de validación y serialización, y pasa en verde.

- [ ] **T4. Estado de la app y wrapper localStorage** (RF‑7, RF‑8, RF‑9, RNF‑4) 
  - Objetivo: implementar `src/logic/storage.ts` y conectar con `App.tsx` para inicializar y guardar el estado.
  - Hecho cuando: al cambiar velocidad, selección o modo, la aplicación persiste y restaura correctamente tras recarga.

- [ ] **T5. Renderizado 3D con efectos cinematográficos** (RF‑3, RF‑4) 
  - Objetivo: crear `components/Scene.tsx` usando `@react-three/fiber`, `@react-three/drei` y `EffectComposer` con Bloom y Depth‑of‑Field, renderizar cuerpos con escalas logarítmicas.
  - Hecho cuando: la escena muestra 58 cuerpos, 18 esferas y 40 marcadores, y los efectos se visualizan correctamente.

- [ ] **T6. CameraRig y selección de cuerpos** (RF‑5, RF‑9) 
  - Objetivo: desarrollar `components/CameraRig.tsx` que gestione el modo seguimiento/libre y la interpolación suave al seleccionar un cuerpo.
  - Hecho cuando: al hacer clic en un cuerpo o usar la lista, la cámara se centra suavemente y la selección queda visible.

- [ ] **T7. Interfaz responsiva y accesible** (RF‑5, RF‑6, RF‑9, RNF‑2) 
  - Objetivo: adaptar `App.tsx`, `SpeedControls.tsx`, `BodyList.tsx`, `InfoPanel.tsx` para pantallas <768 px con controles táctiles ≥44 × 44 px y foco visible.
  - Hecho cuando: la aplicación funciona sin solapamientos en móvil y los controles son accesibles vía teclado y lector de pantalla.

- [ ] **T8. Integración final y regresión** (RF‑3, RF‑5, RF‑6, RF‑7, RF‑8, RF‑9, RNF‑5, RNF‑7) 
  - Objetivo: cerrar la cadena de componentes, ejecutar `npm test` completo y garantizar que la Spec 007 sigue cumplida.
  - Hecho cuando: todos los tests pasan en verde y la app compila sin advertencias.

- [ ] **T9. Verificación manual en navegador real** (RNF‑1, RNF‑2, RF‑7, RF‑8, RF‑9, RF‑10) 
  - Objetivo: abrir `npm run dev`, comprobar FPS, interacción, persistencia y accesibilidad.
  - Hecho cuando: la aplicación funciona sin errores en consola, los requisitos de rendimiento se cumplen y la prueba manual se marca completa.
