# Tareas 007 — Sistema Solar 3D interactivo (MVP)

Orden de dependencia. Una tarea cada vez: primero el test en rojo,
luego el código mínimo, `npm test` en verde, marcar y parar.
Las tareas de lógica pura se prueban sin navegador; las de UI se
verifican en navegador real (T10, criterio 2 de la spec).

- [x] **T1. Andamiaje: Vite (plantilla react-ts) + Vitest + Tailwind v4; test de `daysPerSecond` (rojo→verde); añadir «`npm test` → Vitest» a «Comandos útiles» en AGENTS.md Y CLAUDE.md.** RF-3, RNF-2, RNF-3
  - Hecho cuando: `npm test` pasa en verde con el test de las 5 velocidades (PAUSA→0, 1x→1, 2x→2, 5x→5, 10x→10) y la línea del comando de tests está en los dos archivos.

- [x] **T2. Lógica de fechas en hora local: `simulationDate` (suma días con setDate, nunca UTC) y `formatDateSpanish` («12 de marzo de 2026»), con tests.** RF-9, RNF-2
  - Hecho cuando: los tests de `logic/dates.test.ts` pasan, incluido el caso del día del cambio de hora, y no hay `toISOString()` ni `new Date("AAAA-MM-DD")` en el código (checklist de la skill local-dates).

- [x] **T3. Lógica orbital pura: `planetAngle`, `planetPosition` y mapeos de escala exagerada (`sceneOrbitRadius`, `scenePlanetRadius`), con tests.** RF-1, RF-2, RNF-2
  - Hecho cuando: los tests de `logic/orbits.test.ts` pasan: Mercurio completa una vuelta en 0,24 años, posiciones sobre el radio correcto, mapeos monótonos con los extremos esperados (Mercurio 20 u, Neptuno 220 u).

- [x] **T4. Escena 3D estática: Sol en el centro, los 8 planetas en sus anillos de órbita con tamaño/color distintos, cámara en vista general.** RF-1
  - Hecho cuando: en el navegador se ven el Sol y los 8 planetas sobre sus órbitas circulares, cada uno identificable, sin errores en consola.

- [x] **T5. Reloj de simulación + controles de velocidad: acumulación de `totalDays` en eventos discretos (PAUSA/1x/2x/5x/10x) y movimiento continuo de los planetas.** RF-2, RF-3
  - Hecho cuando: en el navegador, a 10x la Tierra completa una órbita en ~36 s sin saltos entre fotogramas; PAUSA congela y reanudar no produce salto; el cambio de velocidad es inmediato.

- [x] **T6. Lista de planetas + panel educativo con los datos fijos de la spec; instrucción clara si no hay selección.** RF-4, RF-7, RF-8
  - Hecho cuando: al elegir un planeta en la lista se resalta y el panel muestra sus 7 datos + descripción exactos de la tabla de la spec; sin selección el panel muestra la instrucción; todos los textos en español.

- [x] **T7. Cámara: seguimiento automático al seleccionar, cambio de planeta seguido y botón «Vista libre» (suelta seguimiento y vuelve a distancia 400); zoom limitado a 5–400 unidades.** RF-5, RF-6
  - Hecho cuando: en el navegador el planeta seleccionado queda centrado mientras orbita; seleccionar otro pasa el seguimiento; «Vista libre» devuelve a la vista general; el zoom no permite pasar de 5 ni de 400 unidades de distancia.

- [x] **T8. Selección por clic en la escena 3D (vía extra sobre la lista).** RF-4
  - Hecho cuando: pulsar un planeta en la escena lo selecciona exactamente igual que la lista (resaltado, panel y seguimiento).

- [x] **T9. Fecha simulada visible en la interfaz, en español, avanzando con la velocidad.** RF-9
  - Hecho cuando: la barra muestra la fecha en formato «12 de marzo de 2026»; a 1x avanza 1 día por segundo y a 10x 10 días por segundo; con PAUSA se congela.

- [x] **T10. Verificación final en navegador real (MCP chrome-devtools): escritorio y tablet (viewport ≥768 px), consola sin errores, fps y estado inicial al recargar; corregir lo que falle.** RF-8, RNF-1, RNF-4, RNF-5
  - Hecho cuando: se cumple el criterio 2 de la spec (escena visible, controles operativos, consola limpia, tablet usable sin solapamientos, ≥30 fps escritorio y ≥24 fps tablet) y el criterio 3 (recargar devuelve velocidad 1x, sin selección, vista general y fecha = hoy local).