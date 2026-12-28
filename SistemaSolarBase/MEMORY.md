# MEMORY.md — [SistemaSolarBase]

Memoria del proyecto entre sesiones. Máxima ~50 líneas: resume o elimina lo que ya no aporte. Lee este archivo al empezar una sesión y actualízalo al terminar cada tarea: la memoria entre sesiones NO existe si no se escribe.

## Estado actual

- Spec 007 (simulador 3D del sistema solar, MVP) IMPLEMENTADA y VALIDADA el 2026-12-21: T1-T10 completas, 48 tests en verde (`npm test`), veredicto del reviewer APROBADO (RF-1..RF-9 y RNF-1..RNF-5 cumplen; 60 fps escritorio y tablet; consola sin errores).
- La app funciona en desarrollo: `npm run dev` → http://localhost:5173. Pendiente solo de commit por parte del usuario.
- Spec 008 (sistema solar extendido): T1-T9 completadas (catálogo, órbitas Keplerianas, persistencia v1, escena por tipo, adaptación móvil, verificación en navegador real); `npm test`: 5 archivos, 74 tests en verde. Cierre de spec: CA-7..CA-11 verificadas en navegador real, consola limpia, `npm test` en verde.
- README actualizado (2026-12-28): sección 'Ejecutar el simulador' añadida con comandos npm (dev, build, preview, test) y scripts .bat (iniciar, parar, instalar).

## Decisiones (y por qué)

- MVP solo con los 8 planetas clásicos: Plutón/enanos/asteroides/cometas fuera de alcance (simplicidad primero; ampliable en spec futura).
- Panel educativo con datos fijos en la spec, sin APIs externas: menos complejidad y sin dependencias de red.
- Sin persistencia: la app empieza en limpio al recargar (constitución: simplicidad; aún no hay datos del usuario que proteger).
- Escala exagerada/compuesta y órbitas circulares simplificadas: la escala real haría invisible a Neptuno; el objetivo es entender el movimiento, no la precisión científica.
- Solo escritorio/tablet (viewport ≥ 768 px): móvil fuera de alcance del MVP.
- Velocidad: botones PAUSA/1×/2×/5×/10× con 1× = 1 día terrestre por segundo; la posición de cada planeta se calcula desde el tiempo simulado total, nunca acumulada por frame (cierra el caso límite de 10× sin saltos).
- Selección: lista fija como vía principal y testeable + clic en la escena 3D como extra.
- Seguimiento automático al seleccionar; botón «Vista libre» lo suelta y devuelve a la vista general. Con seguimiento activo, los límites de zoom 5–400 quedan referidos a cámara-planeta (decisión documentada en CameraRig.tsx; avalada por el plan).
- Fecha de simulación visible (RF-9), en hora local NUNCA UTC (constitución).
- Stack: Vite (plantilla react-ts) + Vitest + Tailwind v4; OrbitControls de drei para cámara/zoom. Descartados: CRA, Next, Jest, estado global (Redux/zustand), controlador de cámara propio.
- Descripciones educativas de los planetas redactadas por el implementer (opción 1 del usuario) y fijadas en src/data/planets.ts con test de integridad contra la tabla de la spec.
- 008: 58 cuerpos reales en un único catálogo (`CelestialBody`); posición siempre desde el tiempo total simulado, nunca por frame; escala logarítmica en UA recortada a [20, 360] para que Sedna/cometas lejanos sigan localizables.
- T5: `pickRadius` es lógica pura en `orbits.ts` (test en rojo primero): garantiza 24 px de lado con fov vertical y altura CSS del canvas. La esfera de puntería del `Marker` usa material transparente (opacity 0), NO `visible={false}`, porque R3F no raycastaría un objeto invisible; la malla visible no tiene handlers. `OrbitLine` crea la geometría con `useMemo` por cuerpo y el `selected` solo cambia la opacidad.

## Aprendizajes y errores a evitar

<!-- Trampas ya conocidas, para no repetirlas. -->
- En Windows, guarda los `.md` en UTF-8 **sin BOM**: con BOM
  (p. ej. `Set-Content -Encoding UTF8` en PowerShell 5.1) el
  frontmatter `---` deja de reconocerse y los comandos
  `/feature` y `/sdd-*` no aparecen en OpenCode.
- El subagente planner solo tiene permiso de escritura en specs/: MEMORY.md lo actualiza el implementer o el coordinador.
- El campo del catálogo es `orbitalPeriodYears` (el plan llama «periodYears»/T al concepto, no al identificador real); confundirlo da NaN en las órbitas.
- `sceneOrbitRadius` toma UA: `Scene.tsx` debe pasar `planet.a`, no `distanceMillionsKm`, para que anillos y planetas coincidan hasta T5.
- El coordinador no tiene herramienta de escritura de archivos: nunca busque «write_file» en el catálogo de Code Mode (no existe ahí); delega la escritura en un subagente.
- **Corrección de órbitas T5 (RF-3/RF-5)**: el bloque anterior envolvía `BODIES.map` en `selectedBody && (...)`, lo que ocultaba todas las órbitas al nothing seleccionado y rompía el flujo de selección lateral en la barra. La corrección consiste en mostrar siempre las 58 órbitas con opacidad normal (0.35) y dejar que el componente `OrbitLine` resalte la órbita del cuerpo seleccionado pasando `selected={body.id === selectedId}` (opacidad 0.85). Esto arregla: barra lateral que no marque asteroides/cometas, imágenes residuales, ventana larga y la trayectoria errónea de Hale-Bopp.

- Archivos .bat en la raíz: instalar.bat, iniciar.bat, parar.bat, comprobar.bat. PID guardado en %TEMP%\sistema-solar-dev.pid.
## Próximos pasos

- Commit inicial de la app (lo hace el usuario; mensajes cortos, sin trailers de atribución).
- Continuar Spec 008 en orden: T6 lista agrupada/filtro/panel, T7 móvil, T8 integración, T9 verificación en navegador. En T6 conviene migrar `PlanetList`/`InfoPanel` y los nombres `selectedPlanet` de App; T5 dejó `Scene` con `selectedBody`/`onSelectBody` y `CameraRig` con `selectedBody`.

## Cambios de layout en esta sesión (corrección SDD)

- **Scene.tsx**: Quitado `camera={{ position: INITIAL_CAMERA_POSITION }}` del `<Canvas>` y envuelto en `<div className="w-full h-screen relative">` para canvas 100% responsive sin width/height inline fijo (antes producía `<canvas style="width: 1695px; height: 150px;">`).
- **App.tsx**: Añadido `max-h-screen overflow-y-auto` al contenedor BodyList sidebar para móviles (<768px). Antes en móvil el sidebar tenía `w-24` ancho fijo con 18 botones, haciendo la página excesivamente larga. Ahora el sidebar tiene altura máxima de pantalla con scroll interno si los cuerpos superan la vista.
- **Resultados**: `npm test`: 74 passed; `npm run build`: successful; sin errores de consola nuevos.