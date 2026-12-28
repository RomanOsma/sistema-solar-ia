# BIBLIA DEL PROYECTO SistemaSolarBase

> **Última actualización:** 2026-12-28
> **Versión:** 1.0 (Spec 008 finalizada)

---

## 1. QUÉ ES ESTE PROYECTO

Un simulador espacial 3D interactivo con control de velocidad orbital, seguimiento dinámico de planetas, zoom y paneles educativos.

- **Público:** Estudiantes, docentes y entusiastas de la astronomía.
- **Tecnologías:** React, TypeScript, Three.js (`@react-three/fiber`, `@react-three/drei`) y Tailwind CSS v4.
- **Motor de build:** Vite (desarrollo) / `npm run build` (producción).
- **Tests:** Vitest, 74 tests en verde (5 suites).

## 2. ESTRUCTURA DE CARPETAS PRINCIPAL

```text
D:\proyectos\SistemaSolarBase
├── .agents/skills/        Skills reutilizables (sdd, local-dates, etc.)
├── .opencode/             Agentes y comandos propios (coordinator, planner, implementer, reviewer)
├── .vscode/               Ajustes y extensiones del editor
├── CHANGELOG.md           Historial de versiones publicadas
├── MEMORY.md              Memoria del proyecto entre sesiones
├── AGENTS.md / CLAUDE.md  Reglas para la IA (mismo contenido en ambos)
├── README.md              Presentación pública del proyecto
├── LEEME-PRIMERO.txt      Manual completo de la plantilla Base
├── scripts/               Scripts de primera configuración (ps1)
│   ├── comprobar-entorno.ps1
│   ├── instalar-opencode.ps1
│   ├── pedir-clave.ps1
│   ├── nuevo-proyecto.ps1
│   ├── publicar-version.ps1
│   └── verificar-plantilla.ps1
├── specs/                 Flujo SDD (spec → plan → tasks)
│   ├── 000-plantilla/         Molde de spec
│   ├── 007-sistema-solar/     Spec MVP (completada y validada)
│   └── 008-sistema-extendido/ Spec extendida (completada y validada)
├── src/                   Código fuente de la app (React + Three.js)
│   ├── components/            Componentes Three.js (Scene, Planet, Marker, OrbitLine, BodyList, InfoPanel, etc.)
│   ├── data/                  Catálogo de 58 cuerpos celestes (8 planetas + 10 enanos + 30 asteroides + 10 cometas)
│   ├── logic/                 Lógica Kepleriana, fechas, persistencia, simulación
│   └── App.tsx                Componente raíz con layout y controles
├── .env.example           Ejemplo de claves (nunca versionar)
├── .gitignore             Protege .env.local y configuración personal
├── .editorconfig          UTF-8 sin BOM en cualquier editor
├── vite.config.ts         Configuración de Vite (react + tailwind)
├── package.json           Scripts y dependencias (dev, build, test, preview)
├── opencode.json          Modelos y MCP para OpenCode
├── instalar.bat           Prepara el entorno: comprueba Node/npm, hace npm install si hace falta, y lanza iniciar.bat
├── iniciar.bat            Arranca la app: comprueba entorno, detecta si ya hay servidor vivo con PID guardado, si no lo arranca con npm run dev y abre http://localhost:5173
├── parar.bat              Detiene el servidor: lee el PID guardado, mata el proceso node/vite con taskkill /PID ... /T /F y borra el archivo de PID. Si no hay proceso en marcha, informa sin matar nada.
├── comprobar.bat          Verifica el proyecto: npm test + npm run build, muestra resumen y entonces lanza iniciar.bat para abrir la vista rápida en el navegador
└── BIBLIA.md              Este archivo: guía completa para alguien nuevo
```

## 3. LOS 4 .BAT EN LA RAÍZ (Para arranque/paro/rápido)

### `instalar.bat`
**Propósito:** Preparación inicial del entorno.
- Comprueba que `node` y `npm` existen (si falta, mensaje claro y `exit /b 1`).
- Ejecuta `scripts\comprobar-entorno.ps1` (revisa VS Code, OpenCode, etc.).
- Ejecuta `npm install` si `node_modules` no existe.
- Al final, llama a `iniciar.bat` para que el usuario vea el proyecto rápido.

### `iniciar.bat`
**Propósito:** Arranque rápido de la app en el navegador.
- **Comprueba si ya hay un servidor corriendo** con el PID guardado en `%TEMP%\sistema-solar-dev.pid`:
  - Si el proceso está vivo → solo abre el navegador en `http://localhost:5173` (no arranca otro).
  - Si no hay PID o el proceso murió → continúa con el arranque.
- **Lanza `npm run dev`** usando `start "" npm run dev` (comando nativo de `cmd`, evita el error `ForEach-Object` de PowerShell).
- **Espera 8 segundos** a que Vite inicie.
- **Abre el navegador** en `http://localhost:5173`.
- **Guarda el PID del proceso** en `%TEMP%\sistema-solar-dev.pid` (registro para que `parar.bat` pueda detenerlo).

### `parar.bat`
**Propósito:** Detener el servidor lanzado por cualquiera de los `.bat` de arranque.
- **Lee** el PID de `%TEMP%\sistema-solar-dev.pid`.
- **Si el archivo no existe** o el proceso ya no está → muestra mensaje claro: *"No hay proceso en marcha. No se mata nada."*
- **Si el proceso existe** → ejecuta `taskkill /PID <pid> /T /F` (el `/T` arrastra al hijo `node/vite` y evita procesos colgados) y **borra** el archivo de PID.
- **Nunca usa** `taskkill /IM node.exe` ni `/F /IM` genérico (para no matar otras apps).

### `comprobar.bat`
**Propósito:** Verificar que todo funciona y abrir vista rápida.
- Ejecuta `npm test` y `npm run build`.
- **Muestra resumen:**
  - Tests: `74 passed, 0 failed` → `[OK]` o `[FALLO]`.
  - Build: `successful` → `[OK]` o `[FALLO]`.
- **Después de mostrar el resumen, llama a `iniciar.bat`** para abrir `http://localhost:5173` en el navegador.
- Si tests o build fallan, avisa claramente pero **sigue abriendo la vista** para inspección rápida (el usuario puede ver los errores en la terminal).

## 4. SPEC 007 — Simulador 3D del sistema solar (MVP)

- **Estado:** IMPLEMENTADA y VALIDADA el 2026-12-21.
- **Tests:** 48 tests en verde, veredicto `@reviewer` APROBADO.
- **RF/RNF cubiertos:** RF-1..RF-9 y RNF-1..RNF-5: 60 fps escritorio y tablet; consola sin errores.
- **Decisiones clave:**
  - Solo 8 planetas clásicos (Plutón/enanos/asteroides/cometas fuera de alcance).
  - Panel educativo con datos fijos, sin APIs externas.
  - Sin persistencia (empieza en limpio al recargar).
  - Escala exagerada y órbitas circulares simplificadas (la escala real haría invisible a Neptuno).
  - Solo escritorio/tablet (viewport ≥ 768 px).
  - Velocidad: botones PAUSA/1×/2×/5×/10×; 1× = 1 día terrestre por segundo; posición calculada desde tiempo simulado total, nunca acumulada por frame.
  - Selección: lista fija + clic en escena 3D; seguimiento automático al seleccionar; botón "Vista libre" lo suelta.
  - Fecha de simulación en hora local, NUNCA UTC.
- **Veredicto final:** SPEC LISTA PARA APROBACIÓN.

## 5. SPEC 008 — Sistema Solar Extendido

- **Estado:** COMPLETADA y VALIDADA (T1-T9 todas `[x]`).
- **Tests:** 74 tests en verde (5 suites), `npm run build` successful.
- **Cuerpos:** 58 cuerpos reales (8 planetas + 10 planetas enanos + 30 asteroides + 10 cometas), con parámetros Keplerianos (`a`, `e`, `periodYears`, `inclinationDeg`, `Ω`, `ω`, `M0`).
- **Persistencia v1:** `localStorage`, clave `sistema-solar:state`, `schemaVersion=1`; campos `speed`, `simulatedDateLocal`, `selectedBodyId`, `cameraMode`; fecha siempre en hora local, nunca UTC.
- **Regla `selectedBodyId` inexistente:** si el resto del estado v1 es válido, conservar resto y poner selección a `null`; si JSON/versión/campos son inválidos, estado inicial por defecto.
- **Órbitas elípticas Keplerianas:** se muestran siempre (opacidad 0.35 normal, 0.85 cuando el cuerpo está seleccionado). Corrección T5: bloque `selectedBody && (...)` eliminado; ahora `OrbitLine` resalta por `selected={body.id === selectedId}`.
- **UI móvil < 768px:** sidebar con `max-h-screen overflow-y-auto`; objetivo ≥30 fps escritorio y ≥24 fps móvil; accesibilidad.
- **Panel educativo:** datos fijos en `src/data/planets.ts` con test de integridad.
- **Botón toggle de órbitas:** estado `showOrbits` (añadido en esta sesión), botón "Órbitas"/"Mostrar órbitas" en la barra de controles para alternar visibilidad de las 58 órbitas.
- **Veredicto `@reviewer`:** SPEC LISTA PARA APROBACIÓN. CA-7 a CA-11 verificadas en navegador real, consola limpia, FPS en rango.

## 6. FLUJO SDD (Spec-Driven Development)

Fases obligatorias por tarea (una a la vez):

1. **Spec** → `@planner` redacta `specs/NNN-nombre/spec.md`. Si devuelve preguntas, se las hace al usuario una por una.
2. **Clarificación** → `@reviewer` revisa la spec como QA (detecta problemas, no resuelve). Se enseña al usuario; si hay problemas, `@planner` corrige. **PARA** hasta que el usuario aprueba.
3. **Plan y tareas** → `@planner` genera `plan.md` y `tasks.md`. Se enseña un resumen y **PARA** hasta que el usuario los aprueba.
4. **Implementación** → `@implementer` implementa **una tarea** (T1, T2...), en orden. Tras cada tarea: `npm test` en verde; si falla, para y avisa.
5. **Validación** → `@reviewer` valida la spec RF por RF.
6. **Correcciones** → si `@reviewer` dice "CAMBIOS NECESARIOS", vuelve a `@implementer` con la lista exacta y después a `@reviewer`. Máximo 2 vueltas; si sigue fallando, para y explica al usuario.
7. **Cierre** → resume qué se hizo, veredicto de `@reviewer` y lo pendiente.

**Regla de no salto de aprobaciones:** Nunca se salta una aprobación del usuario (spec y plan con tareas). Si el usuario pide un cambio sobre una spec existente: `@planner` actualiza `spec.md`, se enseña el diff, con aprobación se actualizan `plan.md` y `tasks.md`, después se implementa.

## 7. REGLAS PARA LA IA (del AGENTS.md / CLAUDE.md)

- **Idioma:** Respuestas siempre en español, sencillo y paso a paso.
- **Explícame antes de hacer:** Si hay que crear o cambiar archivos, presentar los pasos y esperar confirmación `sí, hazlo`.
- **Secretos:** Ninguna clave en código ni en archivos del repo. Las claves viven en `.env.local` (fuera de git) o en gestor de secretos de la nube.
- **Git:** Mensajes de commit limpios y cortos, **sin** trailers de atribución (nada de `Co-Authored-By`).

## 7. REGLAS PARA LA IA (del AGENTS.md / CLAUDE.md)

- **Idioma:** Respuestas siempre en español, sencillo y paso a paso.
- **Explícame antes de hacer:** Si hay que crear o cambiar archivos, presentar los pasos y esperar confirmación `sí, hazlo`.
- **Secretos:** Ninguna clave en código ni en archivos del repo. Las claves viven en `.env.local` (fuera de git) o en gestor de secretos de la nube.
- **Git:** Mensajes de commit limpios y cortos, **sin** trailers de atribución (nada de `Co-Authored-By`).
- **Flujo SDD:** Leer `docs/constitution.md` (principios mandan sobre el resto), la spec activa en `specs/` y `MEMORY.md` al empezar. Actualizar `MEMORY.md` al terminar cada tarea.
- **Aprobaciones:** No implementar fuera de la spec activa. Si falta una decisión, parar y preguntar.
- **Tests:** Dar una tarea por terminada: `npm test` en verde con el comando de "Comandos útiles" de este proyecto. Si hay interfaz web, verificarla en navegador real (MCP `chrome-devtools`): funcionalidad, consola sin errores y vista móvil.
- **Comandos útiles:**
 - `npm test` → Vitest (74 passed, 0 failed)
 - `npm run build` → Vite build (successful)
 - `.\scripts\verificar-plantilla.ps1` → Comprueba la plantilla Base

 ## 8. MEMORY.md — Memoria entre sesiones

> **Regla:** leer al empezar y actualizar al terminar cada tarea. La memoria entre sesiones NO existe si no se escribe.

**Contenido actual (extracto, máximo ~50 líneas):**
- Estado actual: Spec 007 implementada y validada; Spec 008 completada y validada.
- Decisiones y por qué (MVP solo 8 planetas, sin persistencia, escala exagerada, órbitas circulares simplificadas, solo escritorio/tablet, velocidad en días terrestres/seg, selección lista+clic, fecha en hora local, stack Vite+Vitest+Tailwind v4, descripciones educativas en `src/data/planets.ts`, 58 cuerpos con orbitalPeriodYears, T5 corrección órbitas, sceneOrbitRadius toma UA, etc.).
- Aprendizajes y errores a evitar (UTF-8 sin BOM en .md, planner solo write specs, campo catálogo es `orbitalPeriodYears`, sceneOrbitRadius toma UA, coordinador sin permisos de escritura, corrección órbitas T5).
- Próximos pasos: commit inicial de la app; si se quiere continuar, Spec 009 u otras funcionalidades.

## 9. SOLUCIÓN DE PROBLEMAS FRECUENTES

| Síntoma | Causa probable | Solución |
|---|---|---|
| `npm test` falla / error extraño | Versión de Node antigua o `node_modules` corrupto | Ejecutar `scripts\instalador.bat` o `rm -Rf node_modules && npm install` |
| `npm run build` falla | Errores de tipos TypeScript | Ejecutar `npm run build` y revisar la terminal; si persiste, `git status` y abrir issue |
| La app muestra "dos sistemas solares superpuestos" | `App.tsx` renderizaba `<Scene>` dos veces (líneas 187-192 y 225-230) | **Solución aplicada:** eliminado el `<Scene>` duplicado de líneas 187-192; queda uno solo dentro del layout con paneles laterales. |
| Al arrancar, `ForEach-Object` error en PowerShell | `iniciar.bat` usaba PowerShell con pipes/comillas mal escapadas | **Solución:** `iniciar.bat` ahora usa `start "" npm run dev` (cmd nativo) y evita PowerShell para lanzar el servidor. |
| `parar.bat` no mata el proceso | PID guardado era incorrecto o proceso ya murió | `parar.bat` lee `%TEMP%\sistema-solar-dev.pid`; si no hay PID o el proceso ya no está, informa sin matar nada. Si el proceso sí está, usa `taskkill /PID <pid> /T /F`. |
| La página es "muy larga" en móvil | Sidebar fijo `w-24` con 18 botones | **Solución aplicada:** sidebar con `max-h-screen overflow-y-auto`; ya no hace la página excesivamente larga. |
| Los tests pasan pero el build falla | Algún componente con tipos incompatibles | Revisar la terminal de `npm run build`; suele ser importación o tipos faltantes. |
| No encuentro dónde están los cuerpos enanos/asteroides/cometas | Filtro `BodyList` muestra 4 grupos separados (planetas, enanos, asteroides, cometas) | Diseño intencionado por spec 008: 4 grupos para RF-5/RF-6 (accesibilidad y testeable). Cada grupo tiene su filtro. |

## 10. COMANDOS RÁPIDOS (Para abrir y cerrar la app)

Desde la raíz `D:\proyectos\SistemaSolarBase`, en una terminal PowerShell:

| Acción | Comando |
|---|---|
| Preparar entorno e instalar dependencias | `.\instalar.bat` |
| Arrancar la app y abrir navegador | `.\iniciar.bat` |
| Detener el servidor y limpiar PID | `.\parar.bat` |
| Verificar tests + build y abrir navegador | `.\comprobar.bat` |
| Salud del entorno (Node, npm, Git, VS Code, OpenCode) | `.\scripts\comprobar-entorno.ps1` |
| Ejecutar todos los tests (5 suites) | `npm test` |
| Build de producción | `npm run build` |
| Ver specs activas | Mirar carpetas en `specs/` (007, 008) |

## 11. ENLACES RÁPIDOS DESDE OTROS ARCHIVOS

- **README.md:** Una línea al final: `Para arranque rápido ver [BIBLIA.md](#) o usar los `.bat` de la raíz.`
- **AGENTS.md / CLAUDE.md:** Mismo contenido que este archivo; al final, añadido: `---\nPara guía completa y .bat, ver BIBLIA.md en la raíz del proyecto.`

## 12. LICENCIA

- **SistemaSolarBase:** MIT (ver `LICENSE`).
- **Skills de terceros:** Cada una conserva su propia licencia (la mayoría en su carpeta `LICENSE.txt`); procedencia y commit en `skills-lock.json`.

---
*Fin de la BIBLIA del proyecto.*