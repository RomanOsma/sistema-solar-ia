# 📖 Biblia del Explorador 3D del Sistema Solar

> **Documentación completa del proyecto** · Versión 2.0 · Para cualquier persona que
> se incorpore al equipo, mantenga el código o lo presente en el concurso.
> Actualizada el 28/12/2026 · Idioma del proyecto: **español** (UI, datos, narración y comentarios).

---

## Índice

1. [Qué es este proyecto](#1-qué-es-este-proyecto)
2. [Requisitos y puesta en marcha](#2-requisitos-y-puesta-en-marcha)
3. [Los scripts `.bat`: todos los procesos y usos](#3-los-scripts-bat-todos-los-procesos-y-usos)
4. [Estructura de archivos](#4-estructura-de-archivos)
5. [Arquitectura y flujo de datos](#5-arquitectura-y-flujo-de-datos)
6. [Modelo de datos y catálogo celeste](#6-modelo-de-datos-y-catálogo-celeste)
7. [Física orbital, escalas y órbitas de lunas](#7-física-orbital-escalas-y-órbitas-de-lunas)
8. [Motor 3D, cámara y post-proceso](#8-motor-3d-cámara-y-post-proceso)
9. [Eclipses: la geometría de la sombra](#9-eclipses-la-geometría-de-la-sombra)
10. [Interfaz HUD y controles](#10-interfaz-hud-y-controles)
11. [Configuración de compilación](#11-configuración-de-compilación)
12. [Mantenimiento y extensiones](#12-mantenimiento-y-extensiones)
13. [Resolución de problemas](#13-resolución-de-problemas)
14. [Checklist antes del concurso](#14-checklist-antes-del-concurso)

---

## 1. Qué es este proyecto

Una **experiencia interactiva 3D cinematográfica del Sistema Solar** pensada para niños
de **7 a 12 años**, preparada para un concurso. Combina astronomía real con una
interfaz lúdica de "consola de nave espacial".

**Qué se puede hacer:**

- Explorar **24 cuerpos clicables**: el Sol, 8 planetas, 4 planetas enanos, 10 lunas y el cometa Halley.
- Alternar entre **escala Didáctica** (tamaños y distancias comprimidos para poder verlo todo)
  y **escala Real** (proporciones astronómicas exactas: 1 UA = 1000 unidades).
- Viajar en el tiempo a **velocidades desde 0,2× hasta 200×** (días simulados por segundo),
  con pausa y deslizador continuo.
- Ver **cómo se produce un eclipse** con la sombra real (cono de umbra gris) proyectada
  sobre el cuerpo eclipseado, tanto en demostración forzada como en alineaciones naturales.
- Observar **cada luna en su propia órbita**, sin solapamientos (cascos hermanos), y
  fuera de los anillos de Saturno.
- Escuchar la **ficha educativa narrada en español**, con comparaciones para niños y
  datos reales (diámetro, temperatura, duración del día y del año, «¿Sabías qué?»).
- Jugar al **modo Misión Espacial** (8 retos, pistas, puntos, rangos y confeti).

**Stack tecnológico:**

| Capa | Tecnología | Versión |
| --- | --- | --- |
| UI | React + TypeScript | 19 / TS 5.7 (estricto) |
| Build | Vite + `@vitejs/plugin-react` | 6.4 |
| Estilos | Tailwind CSS v4 (`@tailwindcss/vite`) | 4 |
| 3D | Three.js + React Three Fiber + Drei | 0.175 / 9 / 10 |
| Post-proceso | `@react-three/postprocessing` + `postprocessing` | 3 / 6.39 |
| Scripts | Batch de Windows (`.bat`) + PowerShell | — |

**Carácter offline:** una vez instaladas las dependencias (`npm ci`), la aplicación
**no necesita Internet**: todas las texturas se generan por código (procedurales) y los
tres PNG decorativos viven en `public/assets/`. Internet solo hace falta para instalar
`node_modules` la primera vez.

---

## 2. Requisitos y puesta en marcha

### 2.1 Requisitos del equipo

- **Windows 10/11** (los `.bat` usan `cmd.exe` y PowerShell 5.1, incluidos de serie).
- **Node.js LTS** con `npm` en el `PATH` (verificado en este equipo: Node `v26.15.0`, npm `11.21.3`).
  Si no está: https://nodejs.org/ → instalador LTS → reiniciar terminal.
- **Navegador moderno con WebGL2** (Chrome / Edge recomendados; también funciona en móvil/tablet).
- **RAM:** 4 GB o más (el motor 3D + post-proceso + 4.500 rocas instanciadas).
- **Opcional:** altavoces para la narración por voz (`speechSynthesis` del navegador).

### 2.2 Primer arranque (el camino más corto)

1. Abrir la carpeta `D:\proyectos\SistemaSolarLow`.
2. **Doble clic en `INICIAR_TODO.bat`**.
3. Ese script hace todo automáticamente:
   1. Comprueba `node` y `npm`.
   2. Si no existe `node_modules`, ejecuta `INSTALAR.bat` (`npm ci`).
   3. Detiene instancias anteriores (`PARAR_TODO.bat`).
   4. Compila (`COMPILAR.bat` → `tsc --noEmit && vite build`, genera `dist/`).
   5. Arranca **dos servidores en segundo plano**: desarrollo (5173) y preview (5200).
   6. Comprueba que ambos devuelvan HTTP 200, muestra la IP de la red local (p. ej.
      `http://192.168.1.18:5200/`) y abre el navegador en `http://localhost:5200/`.

> Para cerrar: **doble clic en `PARAR_TODO.bat`**.

### 2.3 Flujos de trabajo habituales

| Quieres… | Ejecuta | Resultado |
| --- | --- | --- |
| Empezar desde cero / demostración del concurso | `INICIAR_TODO.bat` | Instala si falta, compila, arranca 5173 + 5200 y abre navegador |
| Editar código con recarga automática | `DESARROLLO.bat` | Vite dev en `http://localhost:5173/`, hot-reload al guardar |
| Ver solo la versión compilada | `PREVIEW.bat` | `http://localhost:5200/` (compila antes si no hay `dist/`) |
| Validar Typescript y regenerar `dist/` | `COMPILAR.bat` | `tsc --noEmit && vite build`; luego basta **recargar** el preview |
| Volver a instalar dependencias | `INSTALAR.bat` | `npm ci` (o `npm install` si no hay `package-lock.json`) |
| Saber qué está arrancado | `ESTADO.bat` | PIDs activos, HTTP de cada puerto, dependencias y build |
| Apagar todo | `PARAR_TODO.bat` | Mata ambos servidores y sus hijos; conserva logs |

**Regla de oro:** tras modificar archivos de `src/`, ejecuta `COMPILAR.bat` y recarga
la pestaña del preview (puerto 5200), o trabaja directamente en `DESARROLLO.bat` (5173),
que se actualiza solo.

### 2.4 Guion sugerido para la demostración del concurso

1. Abrir `http://localhost:5200/` (o la URL LAN en el móvil).
2. En **Didáctica**, pulsar `0.2×` para que el movimiento sea pausado y comprensible.
3. En el dock, elegir **Júpiter** → la cámara encuadra planeta + sus 4 lunas en anillos
   separados (Ío, Europa, Ganímedes, Calisto). Explicar que cada luna tiene su propia órbita.
4. Elegir **Saturno** → las dos lunas (Titán, Encélado) orbitan **fuera** de los anillos.
5. Pulsar **🌒 Eclipse solar** → la cámara se sitúa perpendicular a la línea Sol-Tierra-Luna,
   aparece el **cono gris de umbra**, la Tierra se oscurece y el banner explica por qué.
6. Pulsar **🌗 Eclipse lunar** → la Luna entra en la sombra de la Tierra.
7. Cambiar a **🔭 Real** → se muestra el aviso del vacío espacial y las proporciones reales.
8. Lanzar **¡Misión Espacial!** y resolver algún reto con la pista y la narración.

---

## 3. Los scripts `.bat`: todos los procesos y usos

Todos viven en la raíz del proyecto, se ejecutan con doble clic y hacen `cd /d "%~dp0"`
para trabajar siempre desde la carpeta correcta (no importa dónde esté el explorador de archivos).
Los mensajes están en ASCII para evitar problemas de codificación en consolas Windows;
el propio script hace `chcp 65001 >nul`.

### 3.1 Mapa rápido

| Script | Tipo | Qué arranca / hace | PID guardado | Log |
| --- | --- | --- | --- | --- |
| `INICIAR_TODO.bat` | **Entrada principal** | Instala + para + compila + arranca dev y preview + abre navegador | `dev`, `preview` | `.runtime\dev.log`, `.runtime\preview.log` |
| `PARAR_TODO.bat` | **Apagado principal** | Detiene dev + preview y sus árboles de procesos | borra ambos `.pid` | conserva logs |
| `INSTALAR.bat` | Mantenimiento | `npm ci` / `npm install` | — | consola |
| `DESARROLLO.bat` | Servidor | `npm run dev -- --port 5173 --strictPort` | `dev` | `.runtime\dev.log` |
| `COMPILAR.bat` | Build | `npm run build` (`tsc --noEmit && vite build`) | — | consola |
| `PREVIEW.bat` | Servidor | `npm run preview -- --port 5200 --strictPort` | `preview` | `.runtime\preview.log` |
| `ESTADO.bat` | Consulta | Muestra PIDs, HTTP 5173/5200, dependencias y `dist/` | — | consola |
| `_lanzar.bat` | **Helper interno** | Lanza en segundo plano, guarda PID, gestiona reinicio de la misma clave | `.<clave>.pid` | `.runtime\<clave>.log` |
| `_vista_rapida.bat` | **Helper interno** | Garantiza que dev y preview estén arriba y abre el navegador en la URL | `dev`, `preview` | `.runtime\dev.log`, `.runtime\preview.log` |
| `LEEME_SCRIPTS.md` | Guía corta | Resumen de uso rápido de los `.bat` | — | — |

### 3.2 Detalle de cada script

#### `INICIAR_TODO.bat` — inicio completo
Secuencia numerada `[1/5]` a `[5/5]`:
1. **Dependencias:** comprueba `node`/`npm`; si falta `node_modules`, llama a `INSTALAR.bat --no-pause`.
2. **Limpieza:** llama a `PARAR_TODO.bat --no-pause` (evita conflictos de puerto y PIDs huérfanos).
3. **Compilación:** llama a `COMPILAR.bat --no-pause`; si `tsc` o Vite fallan, aborta con código 1.
4. **Arranque:** llama dos veces a `_lanzar.bat`:
   - `Preview produccion` → comando `npm run preview -- --port 5200 --strictPort`, clave `preview`.
   - `Desarrollo Vite` → comando `npm run dev -- --port 5173 --strictPort`, clave `dev`.
5. **Verificación:** espera ~3 s con `ping -n 4 127.0.0.1 >nul` (funciona incluso sin consola
   interactiva), obtiene la IP LAN con `Get-NetIPAddress`, consulta ambos puertos con
   `curl.exe -s -o NUL -w "%{http_code}"` e imprime el resumen. Finalmente
   `start "" "http://localhost:5200/"` abre el navegador.
   > La variable `VISTA_RAPIDA_ACTIVE` evita recursiones y `_vista_rapida.bat`
   garantiza que los servidores estén arriba antes de abrir el navegador.

#### `PARAR_TODO.bat` — parada completa
Dos fases:
1. **Por PID guardado:** para `dev` y `preview` leyendo `.runtime\<clave>.pid` y ejecutando
   `taskkill /PID <pid> /T /F`. El `/T` es crucial: mata el árbol `cmd.exe → npm.cmd → node.exe (vite)`;
   sin `/T` quedaría el hijo Vite escuchando el puerto.
2. **Barrido de seguridad:** un bloque PowerShell recorre `Win32_Process` y detiene únicamente
   procesos cuya `CommandLine` contiene **la ruta de este proyecto** **y** `vite`, `npm run dev`
   o `npm run preview`. **Nunca mata otros Node.js** (por ejemplo, servidores MCP o de otros proyectos).
3. Borra los `.pid` y **conserva los `.log`** para poder diagnosticar fallos.

#### `INSTALAR.bat` — dependencias
Comprueba `where node` y `where npm`, muestra `node -v` y ejecuta `npm ci` si existe
`package-lock.json` (reproducible) o `npm install` si no. Al terminar indica el siguiente paso.
> Tras finalizar, se abre una vista rápida del proyecto con `_vista_rapida.bat` si no hay servidores corriendo.

#### `DESARROLLO.bat` — Vite dev
Comprueba Node, instala dependencias si faltan y llama a `_lanzar.bat "Desarrollo"
"npm run dev -- --port 5173 --strictPort" "dev"`. Abre `http://localhost:5173/`.
> Se usa `_vista_rapida.bat` para garantizar que el servidor esté disponible antes de abrir la ventana.
Si ya había un `dev` arrancado, `_lanzar.bat` reinicia **solo** ese servicio sin tocar `preview`.

#### `COMPILAR.bat` — build de producción
Instala dependencias si faltan y ejecuta `call npm run build` ( primero `tsc --noEmit` con
`strict`, `noUnusedLocals`, `noUnusedParameters`; después `vite build` generando `dist/`).
Muestra los errores de TypeScript en consola si los hay.
> Al completar, `_vista_rapida.bat` abre la vista en `http://localhost:5200/` si el servidor no está corriendo.

#### `PREVIEW.bat` — servidor de producción
Comprueba Node y dependencias; si no existe `dist\index.html`, llama a `COMPILAR.bat`
antes de arrancar. Lanza `npm run preview -- --port 5200 --strictPort` con clave `preview`
y abre `http://localhost:5200/`. Reinicia solo `preview` si ya estaba en marcha.
> `_vista_rapida.bat` asegura que el preview esté accesible antes de mostrar la ventana.

#### `ESTADO.bat` — diagnóstico rápido
Para cada clave (`dev`, `preview`) lee el `.pid` y pregunta a `tasklist /FI "PID eq ..."`
si el proceso sigue vivo. Consulta `curl.exe --max-time 2` a los puertos 5173 y 5200,
e informa de `node_modules` y `dist\index.html`. Termina con `pause`.

#### `_lanzar.bat` — helper de arranque (no ejecutar a mano)
Firma: `call _lanzar.bat "Título" "comando" "clave"`.

- Recibe el comando por **variables de entorno** (`LAUNCH_CMD`, `LAUNCH_LOG`, `LAUNCH_PID`,
  `PROJ_ROOT`) para evitar todos los problemas de comillas entre `cmd` y PowerShell.
- Si ya existe `.runtime\<clave>.pid`, hace `taskkill /PID <old> /T /F` **solo de esa clave**
  y borra el PID antes de lanzar el nuevo (esto hace que los scripts individuales sean idempotentes).
- Usa PowerShell `Start-Process -FilePath 'cmd.exe' -ArgumentList ('/c "' + $line + '"')
  -WorkingDirectory $env:PROJ_ROOT -WindowStyle Hidden -PassThru` y guarda `$p.Id` en el `.pid`.
- El comando lanzado redirige `>> ".runtime\<clave>.log" 2>&1` con `chcp 65001 >nul`.

### 3.3 Gestión de procesos, PIDs y logs

```
.runtime/                 ← ignorado por Git (.gitignore)
├── dev.pid               ← PID del cmd.exe padre de Vite dev
├── dev.log               ← salida completa de Vite dev
├── preview.pid           ← PID del cmd.exe padre de Vite preview
└── preview.log           ← salida completa de Vite preview
```

- Si un servidor se cierra "a lo bravo" (botón X de la consola), el `.pid` queda obsoleto:
  `PARAR_TODO.bat` avisa de que «ya no estaba en ejecución» y limpia el archivo.
- Todos los scripts aceptan el argumento opcional `--no-pause` para encadenarlos sin que
  esperen a que el usuario pulse una tecla (lo usan `INICIAR_TODO`, `COMPILAR`, etc.).
- Los `.bat` devuelven `exit /b 0` (éxito) o `exit /b 1` (error), de modo que se pueden
  llamar desde otros scripts con `if errorlevel 1 goto :fin_error`.

### 3.4 Cambiar los puertos

Los puertos están **duplicados en los scripts** (no en `vite.config.ts`, que solo fija `host: true`).
Para moverlos, actualiza todas las apariciones:

| Puerto | Archivos a editar |
| --- | --- |
| `5173` (dev) | `INICIAR_TODO.bat`, `DESARROLLO.bat`, `ESTADO.bat` |
| `5200` (preview) | `INICIAR_TODO.bat`, `PREVIEW.bat`, `ESTADO.bat` |

Si además quieres fijarlos en la configuración de Vite, añade `server.port` y `preview.port`
en `vite.config.ts`.

---

## 4. Estructura de archivos

```
SistemaSolarLow/
├── INICIAR_TODO.bat               Arranca todo (instala, compila, dev + preview, navegador)
├── PARAR_TODO.bat                 Detiene todos los servidores del proyecto
├── INSTALAR.bat                   npm ci / npm install
├── DESARROLLO.bat                 Solo Vite dev (5173)
├── COMPILAR.bat                   tsc --noEmit && vite build
├── PREVIEW.bat                    Solo preview de dist/ (5200)
├── ESTADO.bat                     Estado de servidores, puertos y build
├── _lanzar.bat                    Helper interno de arranque con PID y log
├── LEEME_SCRIPTS.md               Guía rápida de los .bat
├── BIBLIA_DEL_PROYECTO.md         Este documento
├── package.json                   Dependencias y scripts npm
├── package-lock.json              Versiones exactas (para npm ci)
├── tsconfig.json                  TypeScript estricto, ES2022, noEmit
├── vite.config.ts                 Plugins React + Tailwind, host LAN, manualChunks
├── index.html                     Documento HTML base (lang="es", favicon 🪐)
├── .gitignore                     node_modules/, dist/, *.log, .runtime/, opencode.json
├── dist/                          Build generado (servido por preview)
├── public/assets/                 Recursos PNG decorativos (3 archivos)
│   ├── skybox_via_lactea.png      Vía Láctea de fondo (2,19 MB)
│   ├── hud_ilustracion_eclipse.png Ilustración del banner de eclipse solar (0,99 MB)
│   └── hud_insignia_explorador.png Insignia del modo Misión Espacial (0,76 MB)
├── .runtime/                      PIDs y logs de los .bat (no versionado)
└── src/
    ├── main.tsx                   createRoot + StrictMode + import de index.css
    ├── index.css                  Tailwind v4 + animaciones, scrollbars y etiquetas 3D
    ├── App.tsx                    Orquestador: estado UI + refs mutables compartidas
    ├── types/
    │   └── astronomy.ts           Interfaces y tipos de todo el dominio (143 líneas)
    ├── data/
    │   └── solarSystemData.ts     Catálogo de 24 cuerpos, misiones y rangos (947 líneas)
    ├── utils/
    │   ├── keplerPhysics.ts       Kepler, escalas, cascos de lunas, trayectorias (307 líneas)
    │   └── proceduralShadersAndTextures.ts  Texturas 1024×512 + shaders GLSL (1006 líneas)
    ├── components/3d/
    │   ├── SolarSystemScene.tsx   Canvas, luces, cámara, postproceso, montaje (559 líneas)
    │   ├── CelestialBody.tsx      Malla, rotación, atmósfera, anillos, clic, lunas (377 líneas)
    │   ├── AsteroidAndCometSystems.tsx  Cinturones instanciados + Halley (539 líneas)
    │   └── EclipseShadows.tsx     Cono de umbra + oscurecido + detección (184 líneas)
    └── components/ui/
        └── KidsSpaceHUD.tsx       Panel superior, ficha, narrador, misión, dock, banners (838 líneas)
```

---

## 5. Arquitectura y flujo de datos

### 5.1 Separación de responsabilidades

```
App.tsx  (estado de UI + referencias mutables)
   │
   ├── clockRef: { days }  ──┐   (ref mutable: avanza a 60 FPS, NO provoca re-render)
   ├── speedRef: number    ──┤
   └── eclipseDemoRef      ──┤
                             ▼
                  SolarSystemScene.tsx   ── registryRef: Map<id, THREE.Group>
                     │                       ▲
                     ├── SimTicker           │ (posiciones mundiales)
                     ├── CameraSetup         │
                     ├── CameraRig ──────────┤
                     ├── EclipseShadows ─────┤
                     ├── CelestialBody × 24 ─┘ (lunas anidadas como children)
                     └── AsteroidAndCometSystems
   │
   └── KidsSpaceHUD.tsx  (solo se re-renderiza cuando cambia la UI;
                          lee clock.days cada 200 ms para la fecha)
```

### 5.2 Estado en `App.tsx`

| Elemento | Tipo | Propósito |
| --- | --- | --- |
| `clockRef` | `RefObject<SimClock>` | Días simulados desde **J2000**; arranca en `dateToDays(new Date())` (fecha real actual). |
| `speedRef` | `RefObject<number>` | Días simulados por segundo real (0 = pausa). Se lee cada frame sin re-render. |
| `scaleMode` | `'didactica' \| 'real'` | Escala visual activa (por defecto `didactica`). |
| `toggles` | `VisibilityToggles` | `orbitas`, `etiquetas`, `cinturones`, `enanosYLunas` (todos `true` al inicio). |
| `speed` | `number` | Espejo en estado para el HUD (1 por defecto). |
| `selectedId` | `string \| null` | Cuerpo seleccionado → cámara + ficha educativa. |
| `mission` | `MissionState` | Activo, índice, puntuación, completados, `celebrateUntil`. |
| `eclipseDemoRef` / `eclipseDemo` | `EclipseDemo` | Demo forzada (`none`/`solar`/`lunar`): ref para la 3D, estado para el chip del HUD. |
| `eclipseKind` | `EclipseKind \| null` | Eclipse detectado por `EclipseShadows` → banner. |

`handleEclipseDemo(kind)` es un **toggle**: si ya estaba activo, lo apaga (`none`); si se
enciende, además selecciona `'tierra'` para que la cámara vaya al sistema Tierra-Luna.
`handleSelect(null)` se llama con `onPointerMissed` al hacer clic en el vacío.

### 5.3 Por qué se mantiene 60 FPS

1. **Reloj mutable:** `SimTicker` hace `clock.days += Math.min(delta, 0.1) * speedRef.current`
   cada frame. El `Math.min(..., 0.1)` evita saltos de fecha al cambiar de pestaña. Ningún
   `setState` por frame.
2. **Vectores temporales a nivel de módulo:** `_pos`, `_bodyPos`, `_camDir`, `_toSun`, etc.
   se reutilizan en `useFrame` → **cero asignaciones por frame**.
3. **Registro de grupos:** cada `CelestialBody` (y Halley) se registra en
   `registryRef.current` con `useLayoutEffect`. La cámara y `EclipseShadows` leen
   `getWorldPosition()` de ese mapa, sin pasar posiciones por React.
4. **Fecha del HUD:** un `setInterval` de 200 ms actualiza solo la cadena de texto de la fecha.
5. **Cinturones instanciados:** ~9 `InstancedMesh` en lugar de 4.500 mallas.

### 5.4 Anidamiento de las lunas

Las lunas se renderizan como **hijos del `<group>` de su planeta** en `SolarSystemScene.tsx`
(vía `children` de `CelestialBody`):

- El grupo del planeta **solo se traslada**; la rotación axial ocurre en un `<group>` interno
  independiente, de modo que las lunas **no heredan el giro** del planeta.
- La posición de cada luna es **local** al planeta; su órbita (`<Line>`) también se dibuja
  en coordenadas locales, dentro del grupo padre.
- `EclipseShadows` y `CameraRig` obtienen la posición **mundial** de la Luna con
  `getWorldPosition()`, que ya incluye el desplazamiento del planeta.

---

## 6. Modelo de datos y catálogo celeste

### 6.1 Tipos (`src/types/astronomy.ts`)

- `BodyCategory`: `'estrella' | 'rocoso' | 'gigante-gas' | 'gigante-hielo' | 'enano' | 'luna' | 'cometa'`.
- `TextureKind`: `'mercurio' | 'venus' | 'tierra' | 'marte' | 'jupiter' | 'saturno' | 'urano' | 'neptuno' | 'rocoso' | 'helado' | 'volcanico' | 'enano-hielo' | 'nucleo'`.
- `OrbitalElements`: `aKm`, `e`, `iRad`, `omegRad`, `argPeriRad`, `periodDays` (ángulos en **radianes**, distancias en **km**).
- `BodyFacts`: `diameterKm`, `distanceToSunAU`, `avgTemperatureC`, `dayLength`, `yearLength`, `kidComparison`, `funFact`.
- `CelestialBodyData`: `id`, `name`, `emoji`, `category`, `parentId`, `radiusKm`, `elements`,
  `rotationPeriodHours` (negativo = retrógrado), `axialTiltDeg`, `color`, `texture`,
  `atmosphereColor?`, `atmosphereIntensity?`, `cloudLayer?`, `rings? ('saturno'|'urano')`,
  `cityLights?`, `facts`, `narration`.
- `ScaleMode = 'didactica' | 'real'`; `EclipseKind = 'solar' | 'lunar'`;
  `EclipseDemo = 'none' | 'solar' | 'lunar'`.
- `TimeSpeedPreset = 0 | 0.2 | 0.5 | 1 | 10 | 50 | 200` (tipo documental; el HUD define
  la lista `SPEED_PRESETS` que se muestra en pantalla y usa `number`).
- `VisibilityToggles`, `SimClock`, `BodyRegistry`, `Mission`, `MissionState`.

### 6.2 Los 24 cuerpos (`src/data/solarSystemData.ts`)

**Todos los `id` están en español** y se usan como clave en el registro 3D, el dock y las misiones.

| Categoría | Cuerpos (`id` → nombre) | Notas visuales |
| --- | --- | --- |
| Estrella | `sol` → Sol | Plasma animado, corona, Bloom |
| Gigantes de gas | `jupiter` → Júpiter, `saturno` → Saturno | Saturno: anillos grandes con división de Cassini |
| Gigantes de hielo | `urano` → Urano, `neptuno` → Neptuno | Urano: anillos finos y casi verticales, rotación retrógrada de lado |
| Rocosos | `mercurio`, `venus`, `tierra`, `marte` | Venus y Tierra: capa de nubes; Tierra: luces de ciudad nocturnas + atmósfera |
| Enanos | `ceres`, `pluton`, `eris`, `makemake` | Se ocultan con el interruptor «Enanos y lunas» |
| Cometa | `halley` → Cometa Halley | `e = 0,967`, inclinación ~162°, cola aditiva opuesta al Sol |
| Lunas (10) | `luna` (Tierra), `fobos` y `deimos` (Marte), `io`, `europa`, `ganymede`, `callisto` (Júpiter), `titan` y `encelado` (Saturno), `triton` (Neptuno) | Ver tabla de padres abajo |

**Exportaciones principales:**
`SUN`, `PLANETS` (8), `DWARF_PLANETS` (4), `MOONS` (array de `MoonEntry { parentPlanetId, body }`, 10),
`HALLEY`, `ALL_BODIES` (24), `BODY_BY_ID` (mapa O(1)), `MOONS_BY_PARENT` (mapa planeta → lunas),
`MISSIONS` (8), `RANKS` (5).

**Agrupación de lunas (`MOONS_BY_PARENT`):**

| Planeta | Lunas | Casco didáctico (u de escena, aproximado) |
| --- | --- | --- |
| Tierra | `luna` | 5,2 u (radio lunar 1,26 u) |
| Marte | `fobos`, `deimos` | ~3,4 u y ~4,7 u (radios 0,22 u) |
| Júpiter | `io`, `europa`, `ganymede`, `callisto` | 11,7 → 15,5 → 19,6 → 24,1 u (radios 1,20–1,50 u) |
| Saturno | `encelado`, `titan` | 14,3 u → ~18,8 u (anillos hasta 12,65 u) |
| Neptuno | `triton` | ~7,8 u |

> Los valores los calcula `computeMoonShells` en tiempo de montaje; **no están escritos a mano**
> en los datos. En escala Real se ignoran y se usa la distancia orbital exacta en km.

### 6.3 Misiones y rangos

`MISSIONS` (en orden, **100 puntos** por acierto; se comprueba en `App.tsx` al seleccionar
el `targetId`):

| # | Objetivo (`targetId`) | Reto |
| --- | --- | --- |
| m1 | `urano` | El planeta que gira de lado como una pelota rodando |
| m2 | `io` | La luna volcánica más activa |
| m3 | `venus` | El planeta más caliente, con nubes de ácido |
| m4 | `halley` | El cometa que vuelve cada 75 años |
| m5 | `pluton` | El planeta enano con un corazón |
| m6 | `ganymede` | La luna más grande del sistema solar |
| m7 | `europa` | La luna con océano bajo la corteza de hielo |
| m8 | `marte` | El planeta rojo con el volcán más alto |

`RANKS`: 0 `🐣 Cadete Espacial` → 100 `🚀 Explorador Junior` → 300 `🛸 Piloto Estelar` →
500 `🌟 Comandante Orbital` → 700 `👑 Leyenda del Sistema Solar`.

---

## 7. Física orbital, escalas y órbitas de lunas

Todo en `src/utils/keplerPhysics.ts`.

### 7.1 Mecánica kepleriana real

- **Epoch J2000:** 1 de enero de 2000, 12:00 TT (`J2000_MS`). `dateToDays()` / `daysToDate()`
  / `formatSimDate()` convierten entre días simulados y fechas en español.
- **`solveKepler(M, e)`:** resuelve `M = E − e·sin(E)` por Newton-Raphson (≤24 iteraciones,
  tolerancia `1e-9`, converge en <8 para `e < 0,97`).
- **`eccentricToTrue(E, e)`:** anomalía excéntrica → anomalía verdadera `ν`.
- **`keplerPositionAu(elements, days, phaseOffset, out)`:** calcula `M = 2π·days/T + fase`,
  `E`, `ν`, el radio vector `r = a(1−e·cos E)` (**acelera en perihelio, frena en afelio**,
  2ª ley de Kepler) y aplica las rotaciones `ω → Ω → i`.
- **`bodyPhase(id)`:** hash **FNV-1a** determinista → fase inicial en `[0, 2π)`, para que
  los planetas no empiecen todos alineados y el universo sea estable entre recargas.
- **Mapeo a Three.js:** la eclíptica `(x_e, y_e, z_e)` pasa a `(x, z_e, −y_e)` con Y arriba
  y mano derecha conservada.

### 7.2 Las dos escalas (`createSceneConfig`)

| Magnitud | **Didáctica** (por defecto) | **Real** |
| --- | --- | --- |
| Radio de cuerpo | `2,2·(rKm/6371)^0,42`, suelo `0,22 u`; Sol tope `9,5 u` | `(rKm / AU_KM) · 1000` (Tierra ≈ `0,043 u`) |
| Distancia heliocéntrica | `38 · UA^0,55` (Mercurio ≈ 22 u, Neptuno ≈ 252 u, Plutón ≈ 280 u) | `UA · 1000` (Neptuno ≈ 30.000 u) |
| Distancia lunar | `radioPlaneta + 1,4 + 1,6·log10(aKm/1000)` (solo si no hay casco) | `(aKm / AU_KM) · 1000` (exacta) |
| `hitRadius` (clic) | `max(radio·2,2, 0,9)` | `max(radio·2,5, 20)` para heliocéntricos; **lunas capadas** a `min(max(radio·2,5,0,05), distanciaOrbital·0,4)` |
| `framingDistance` | `max(radio·3,2, radio+0,08)` | igual (evita cuerpos diminutos invisibles) |

> En escala Real el suelo de clic de 20 u hace clicables planetas que miden centésimas
> de unidad. Las lunas **no** usan ese suelo porque Fobos orbita a ~0,06 u de Marte:
> una esfera de 20 u se «comería» los clics del planeta.

### 7.3 Cascos orbitales de lunas (`computeMoonShells`)

**Problema resuelto:** la fórmula logarítmica didáctica comprimía las 4 lunas de Júpiter
en una franja de ~1,1 u, mientras cada luna mide 1,2–1,5 u de radio → las esferas se
solapaban y parecía que «se chocaban». Además, en Saturno los anillos llegan a `2,27×`
el radio del planeta y Encélado quedaba dentro de ellos.

**Solución:** en `SolarSystemScene.tsx` se calcula un mapa `moonShells: Map<id, distancia>`
**por planeta**, solo en modo didáctico (`null` en escala real). Se pasa a `CelestialBody`
como prop `moonOrbitRadius`, que manda sobre `config.moonDistance` en tres sitios:
posición por frame, `hitRadius` y `orbitPathPoints` (la trayectoria se vuelve un círculo
limpio a ese radio).

Algoritmo (lunas ordenadas por `aKm` real):

1. **Primer casco:** `clearance + radio_luna · 1,15`, donde
   `clearance = radioPlaneta · 1,7` (o `· 2,45` si el planeta tiene anillos).
2. **Cascos siguientes:** `dist_actual = dist_anterior + max(minGap, realBonus)`, con
   - `minGap = 1,5 · (radio_anterior + radio_actual)` → **garantiza que las esferas nunca se tocan**;
   - `realBonus = dist_anterior · (0,06 + 0,18 · max(aActual/aAnterior − 1, 0))` → conserva
     el orden real y la sensación de «más cerca / más lejos».
3. Resultado Júpiter: Ío `11,7 u` → Europa `15,5` → Ganímedes `19,6` → Calisto `24,1`
   (la órbita más externa, 24 u, no invade la vecindad de Saturno a 127 u).
4. Resultado Saturno: Encélado `14,3 u` > anillos `12,65 u` → **fuera de los anillos**.

Además, `bodyFramingDistance()` amplía el encuadre al seleccionar un planeta con lunas
para que **planeta + todas sus lunas** quepan en el mismo cuadro.

### 7.4 Trayectorias dibujadas

`orbitPathPoints(body, config, parentRadiusScene, samples = 256, moonOrbitRadius?)` genera
256 muestras de la órbita elíptica inclinada ya en coordenadas de escena, aplicando la
compresión solo al **radio** (conserva la forma de la elipse). Para lunas devuelve puntos
**locales** relativos al planeta. El cometa Halley usa 512 muestras.

---

## 8. Motor 3D, cámara y post-proceso

Todo en `src/components/3d/SolarSystemScene.tsx` y `CelestialBody.tsx`.

### 8.1 Canvas, luces y cielo

- `<Canvas dpr={[1,2]} camera={{ position:[0,171,380], fov:50, near:0.1, far:60000 }}>`
  con `antialias`, `logarithmicDepthBuffer: true` y `powerPreference: 'high-performance'`.
  En escala Real, `CameraSetup` cambia a `near = 0,02`, `far = 500000`.
- Fondo `#020409`.
- **Iluminación:** un único `pointLight` en el origen (el Sol) `intensity={3} decay={0}`
  color `#fff3d6` (`decay=0` mantiene la luz constante a 30.000 u) y una
  `hemisphereLight intensity={0.12}` para rellenar suavemente el lado nocturno.
- **Cielo:** `MilkyWaySkybox` (esfera de radio 3600, `BackSide`, `scale={[-1,1,1]}`,
  textura `/assets/skybox_via_lactea.png`, `opacity={0.55}`, `toneMapped={false}`,
  envuelta en `<Suspense>`) + `<Stars radius={2400} depth={900} count={6500} ...>`.
  Todo el `<StarField>` **sigue la posición de la cámara** cada frame para que siempre
  haya cielo detrás de los planetas.

### 8.2 Post-proceso cinematográfico

```tsx
<EffectComposer multisampling={4}>
  <Bloom luminanceThreshold={1.1} mipmapBlur intensity={1.4} />
  <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
  <Vignette eskil={false} offset={0.16} darkness={0.82} />
</EffectComposer>
```

El umbral `1.1` hace que **solo** el plasma solar y los halos brillantes produzcan Bloom;
ACES Filmic evita quemados y la viñeta centra la atención.

### 8.3 Sistema de cámara

| Pieza | Comportamiento |
| --- | --- |
| `CameraSetup` | Solo corre al **cambiar de escala**. Ajusta `near/far`. Si hay cuerpo seleccionado, lo encuadra **directamente** en las nuevas coordenadas (regla **anti-salto**: nunca vuela a la vista de conjunto y vuelve). Si no hay selección, va a la vista general: `(0,171,380)` en didáctica, `(0,50400,120000)` en real. |
| `CameraRig` | Cada frame calcula los semianchos del frustum `vHalf = tan(fov/2)`, `hHalf = vHalf·max(aspect, 0,3)` (clave en móviles verticales). Transición suave con lerp exponencial `k = 1 − 0,0015^delta`, independiente del framerate. Mezcla la dirección actual con la del **lado iluminado** (60 %) para mostrar siempre la cara soleada. Desplaza el objetivo un poco a la derecha (`panelOffset`) para que el cuerpo no quede tapado por la ficha lateral, capado por el semiancho. |
| Modo eclipse | Si la demo está activa con Tierra/Luna seleccionadas, encuadra **Tierra + Luna** desde una dirección **perpendicular a la línea Sol-Tierra**, a distancia `max(span·0,5·1,45/hHalf, radioTierra·1,9/vHalf, 1,5)`: se ven ambos cuerpos y el cono en un solo cuadro. |
| `bodyFramingDistance` | `max(framingDistance(radio), outerMoonOrbit·1,35 / max(hHalf, vHalf·0,8))`: incluye la órbita lunar más externa cuando se selecciona un planeta con lunas. |
| `OrbitControls` | `enableDamping`, `dampingFactor=0,08`; velocidades y límites más suaves en escala Real (`rotate 0,35 / pan 0,5 / zoom 0,75`, `min 0,05`, `max 300000`) que en Didáctica (`0,55 / 0,9 / 1,1`, `min 0,4`, `max 1400`). Al arrastrar (`onStart`), `followingRef=false`: el niño toma el control pero `controls.target` sigue pegado al cuerpo. **Al deseleccionar, la vista no salta**: se queda donde el niño la dejó. |

### 8.4 Un cuerpo celeste (`CelestialBody.tsx`)

- **Materiales:** `MeshStandardMaterial` con textura procedural como `map` y `bumpMap`
  (`bumpScale` 0,03 rocosos / 0,006 gigantes, `roughness` 0,96 / 0,8).
- **Sol:** `createSunMaterial()` (plasma y manchas con `uTime`), más corona pulsante
  (`createCoronaMaterial()`, escala 1,45).
- **Atmósfera:** shader Fresnel `AdditiveBlending` + `BackSide` (escala 1,07) cuando
  `atmosphereColor` está definido.
- **Nubes:** capa independiente a escala 1,02 en Tierra y Venus, gira un 12 % más rápido.
- **Luces de ciudad:** shader en el lado nocturno de la Tierra (escala 1,004) usando
  `getCityLightsTexture()` + `getEarthRoughness()` como máscara.
- **Anillos:** `RingGeometry` Saturno `[1,24·R, 2,27·R]` / Urano `[1,55·R, 2,05·R]`,
  UV remapeadas, textura procedural (división de Cassini en Saturno) y shader con
  **sombra del planeta** (`uSunDir` recalculado cada frame en el plano de los anillos).
- **Inclinación axial:** `<group rotation={[0,0,rad(axialTiltDeg)]}>`; la rotación diaria
  se aplica solo al `spinRef` con `(clock.days·24 / rotationPeriodHours)·2π`.
- **Selección:** anillo azul `#7dd3fc` (escala `1,45–1,62 × R`) en el plano de la eclíptica;
  es el indicador de selección **por diseño**, no un error.
- **Clic:** esfera invisible de `hitRadius` con `onClick`/`onPointerOver`/`onPointerOut`
  (cursor `pointer`). Etiqueta 3D con `<Html>` + clase `.body-label`.

### 8.5 Cinturones y Halley (`AsteroidAndCometSystems.tsx`)

| Sistema | Cantidad | Rango | Cáscaras | Semilla |
| --- | --- | --- | --- | --- |
| Cinturón de Asteroides | 2.500 rocas | 2,15–3,3 UA (entre Marte y Júpiter) | 4 `InstancedMesh` | `20260101` |
| Cinturón de Kuiper | 2.000 rocas | 30–48 UA (más allá de Neptuno) | 5 `InstancedMesh` | `20261231` |

- Geometría de roca: `IcosahedronGeometry(1,1)` deformada con `mulberry32` e indexando
  el desplazamiento por **posición redondeada** para que no haya grietas entre vértices duplicados.
- Cada cáscara gira con la **3ª ley de Kepler**: `ω = 2π / (365,25 · a^1,5)` rad/día →
  las rocas internas adelantan a las externas. Solo se rotan ~9 grupos por frame.
- Tamaño de roca adaptado al modo (engordado en didáctica, honesto en real).
- **Halley:** posición kepleriana real (`e = 0,967`, `i ≈ 162°`), órbita de 512 puntos,
  cola aditiva que **siempre apunta hacia fuera del Sol** y brilla más cerca del perihelio,
  clicable y registrable (objetivo de la misión m4).

### 8.6 Texturas y shaders procedurales (`proceduralShadersAndTextures.ts`)

- **Texturas equirectangulares 1024×512** generadas en Canvas 2D (`OffscreenCanvas` con
  fallback) a partir de `valueNoise` + `fBm` deterministas sin dependencias externas.
  Cacheadas por `TextureKind` (`getBodyTexture(kind)`), más mapas de nubes, luces,
  rugosidad terrestre y anillos (`getSaturnRingTexture`, `getUranusRingTexture`).
- **Shaders GLSL:** Sol (`SUN_SURFACE_FRAGMENT`), corona (`SUN_CORONA_FRAGMENT`),
  atmósfera Fresnel (`ATMO_FRAGMENT`), anillos con sombra (`RING_FRAGMENT`),
  luces nocturnas (`NIGHT_LIGHTS_FRAGMENT`) y cola de cometa (`COMET_TAIL_FRAGMENT`).
- `disposeAllTextures()` libera la caché; cada `CelestialBody` libera sus materiales y
  geometrías propias al desmontar.

---

## 9. Eclipses: la geometría de la sombra

Es la pieza clave del objetivo educativo: **enseñar al niño qué produce un eclipse**
mostrando la sombra REAL proyectada sobre el cuerpo eclipseado.

### 9.1 Física y detección (`EclipseShadows.tsx`)

Cada frame se mide el **ángulo Sol–Tierra–Luna visto desde la Tierra**:

- `~0°` → **Eclipse solar**: la Luna se interpone entre Sol y Tierra.
- `~180°` → **Eclipse lunar**: la Tierra se interpone entre Sol y Luna.
- Tolerancias: `SOLAR_TOLERANCE_DEG = 1,8°`, `LUNAR_TOLERANCE_DEG = 2,4°`.
- `darkness` crece conforme la alineación es más perfecta y modula la opacidad del oscurecido.
- `onEclipseEvent(kind)` solo se llama **en transiciones** (evita re-renders del HUD).

**Geometría dibujada:**

- **Cono de umbra:** `ConeGeometry(1,1,24,1,true)` reescalado cada frame.
  - Solar: altura `axisLen·1,5`, base `max(radioLuna·3, radioTierra·0,3)`.
  - Lunar: altura `axisLen·2,2`, base `radioTierra·1,45` (para que la Luna quede dentro).
  - Material `#8b98ad` (**gris azulado**), `opacity = 0,24`, `DoubleSide`, `depthWrite=false`.
    *Por qué gris y no negro:* sobre el fondo negro del espacio un cono negro sería
    invisible y el niño no podría ver la geometría de la sombra.
- **Oscurecido:** esfera `#000004` de radio `1,04 × radio del cuerpo eclipseado`,
  `opacity = 0,82 · darkness`, `renderOrder = 10` → el planeta/luna se oscurece de verdad.

### 9.2 Por qué hace falta la demo del dock

La órbita lunar tiene una **inclinación real de 5,145°**, así que en la simulación natural
los eclipses son rarísimos (igual que en la vida real). Los botones **🌒 Eclipse solar** y
**🌗 Eclipse lunar** del dock fijan la alineación exacta:

- En `CelestialBody.tsx`, mientras `eclipseDemoRef.current !== 'none'` y el cuerpo es `luna`,
  se reposiciona cada frame:
  - `solar`: dirección `−parentPos` (desde la Tierra **hacia el Sol**).
  - `lunar`: dirección `+parentPos` (lado **nocturno** de la Tierra).
  - a la distancia orbital activa (`moonOrbitRadius` en didáctica / exacta en real).
- `EclipseShadows` lee esa posición real del registro y dibuja el cono y el oscurecido.
- `App.tsx` selecciona `'tierra'` automáticamente y `CameraRig` entra en **modo eclipse**
  (vista perpendicular a la línea Sol–Tierra–Luna, con Tierra y Luna en cuadro).
- El mismo botón vuelve a pulsarse para apagar la demo (`'none'`).

### 9.3 Cómo explicarlo a un niño (texto del banner)

- **Solar:** «La Luna está justo entre nosotros y el Sol. Su sombra —el cono gris que ves,
  llamado **umbra**— cae sobre la Tierra y por eso esta se oscurece. Si la sombra solo roza
  la Tierra, queda un anillo de Sol alrededor: es el **eclipse anular**.»
- **Lunar:** «La Tierra está justo entre el Sol y la Luna. La Luna atraviesa la sombra de
  la Tierra (el cono gris): se oscurece y se tiñe de rojo. Solo ocurre cuando la Luna está
  del lado nocturno de la Tierra, alineada con el Sol.»

El banner solar incluye además la ilustración `/assets/hud_ilustracion_eclipse.png`.
Para seguir el proceso con calma se añadieron los presets **`0.2×`** (la Luna tarda
~2 minutos en dar una vuelta a la Tierra) y **`0.5×`**.

---

## 10. Interfaz HUD y controles

Todo en `src/components/ui/KidsSpaceHUD.tsx` (estilo nave espacial, Tailwind v4 + CSS custom).

| Zona | Componente | Controles |
| --- | --- | --- |
| Superior | `TopPanel` | Marca «EXPLORADORES DEL SISTEMA SOLAR»; selector **🎓 Didáctica / 🔭 Real**; 4 interruptores (**🛰️ Trayectorias**, **🏷️ Etiquetas**, **☄️ Cinturones y cometas**, **🌙 Enanos y lunas**); fecha simulada `📅`; presets **⏸ · 0.2× · 0.5× · 1× · 10× · 50× · 200×**; deslizador continuo `0–200` paso `0,1` |
| Lateral derecho | `InfoPanel` | Insignia de categoría, nombre y distancia, «📏 ¿Cómo es de grande?», 4 datos (diámetro, temperatura, día, año), «💡 ¿Sabías qué?», botón **🔊 Escuchar narración** y **✕** para cerrar (deselecciona) |
| Voz | `useNarrator` | `window.speechSynthesis`, `lang = 'es-ES'`, voz española si existe, `rate 0,97`, `pitch 1,06`; cancela al cambiar de cuerpo, cerrar el panel o desmontar |
| Centro inferior | `MissionPanel` | Botón **¡Misión Espacial!** (con insignia PNG), reto numerado, **💡 Ver pista**, barra de progreso, rango + puntos, mensaje de acierto, **confeti de 26 piezas** durante 4,2 s, **🏆 ¡MISIÓN COMPLETA!** |
| Inferior | `BottomDock` | Deslizable horizontalmente: **Sol** y **Halley** │ **🌀 Grandes** (Júpiter, Saturno, Urano, Neptuno) │ **🪨 Pequeños** (Mercurio, Venus, Tierra, Marte, Ceres, Plutón, Eris, Makemake) │ **🌙 Lunas** (las 10) │ **🌒 Eclipse solar** y **🌗 Eclipse lunar** |
| Banners | `EclipseBanner` / `VacuumIndicator` | Banner de eclipse (prioritario, con ilustración en solar); aviso «🌌 El vacío espacial es real» solo en escala Real y sin eclipse activo |

`src/index.css` define el fondo `#02030a`, tipografía, scrollbars delgadas `.thin-scroll`,
etiquetas `.body-label`, animaciones `float-slow`, `pulse-glow`, `slide-in-right`,
`celebration`, `confetti-piece` y el estilo del deslizador `.cosmic-range`.

---

## 11. Configuración de compilación

**`package.json`**
```json
"scripts": {
  "dev": "vite",
  "build": "tsc --noEmit && vite build",
  "preview": "vite preview"
}
```
Dependencias: `react`, `react-dom`, `three`, `@react-three/fiber`, `@react-three/drei`,
`@react-three/postprocessing`, `postprocessing`. Dev: `vite`, `@vitejs/plugin-react`,
`@tailwindcss/vite`, `tailwindcss`, `typescript`, `@types/*`.

**`vite.config.ts`**
- `plugins: [react(), tailwindcss()]`.
- `server.host = true` y `preview.host = true` → escucha en **todas las interfaces**
  (accesible desde móvil/tablet por `http://192.168.x.x:5173` o `:5200`).
- `build.chunkSizeWarningLimit = 1400` y `manualChunks.vendor3d` agrupa
  `three`, R3F, Drei y postprocesado en `dist/assets/vendor3d-*.js` (~1,27 MB) para
  cachearlo entre builds y eliminar el aviso de chunk grande.
- Resultado típico: `index-*.js` ~84 KB, `index-*.css` ~40 KB, `vendor3d-*.js` ~1.271 KB.

**`tsconfig.json`:** `target ES2022`, `module ESNext`, `moduleResolution bundler`,
`jsx react-jsx`, `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`,
`noEmit`, `skipLibCheck`. Incluye `src` y `vite.config.ts`.

**`index.html`:** `lang="es"`, viewport responsive, título «🪐 Explorador 3D del Sistema Solar»,
favicon SVG emoji 🪐, monta `/src/main.tsx`.

---

## 12. Mantenimiento y extensiones

### 12.1 Añadir un cuerpo celeste

1. `src/types/astronomy.ts`: si hace falta una nueva categoría o `TextureKind`, añadirla.
2. `src/data/solarSystemData.ts`: crear el objeto `CelestialBodyData` con:
   - `id` **en español** y único, `name`, `emoji`, `category`, `parentId`,
     `radiusKm`, `elements` (`aKm`, `e`, `iRad`, `omegRad`, `argPeriRad`, `periodDays`),
     `rotationPeriodHours`, `axialTiltDeg`, `color`, `texture`, `facts`, `narration`.
   - Añadirlo al array correspondiente (`PLANETS`, `DWARF_PLANETS`, `MOONS` con
     `parentPlanetId`, o `HALLEY`). `ALL_BODIES`, `BODY_BY_ID` y `MOONS_BY_PARENT` se
     construyen automáticamente a partir de esos arrays.
3. `src/utils/proceduralShadersAndTextures.ts`: si usas un `TextureKind` nuevo, crear su
   generador y registrarlo en `getBodyTexture()`.
4. `src/components/ui/KidsSpaceHUD.tsx`: el dock agrupa por categoría automáticamente;
   si quieres un reto nuevo, añádelo a `MISSIONS`.
5. `npm run build` (o `COMPILAR.bat`) y probar en 5173/5200.

### 12.2 Añadir una luna a un planeta existente

Solo hay que añadir una entrada a `MOONS` con `parentPlanetId` correcto. `MOONS_BY_PARENT`
y `computeMoonShells` recalcularán **automáticamente** su casco orbital separado de sus
hermanas y fuera de los anillos del padre. Comprobar que la órbita más externa no invada
la del siguiente planeta en modo didáctico.

### 12.3 Ajustes frecuentes

| Qué cambiar | Dónde |
| --- | --- |
| Velocidades del tiempo | `SPEED_PRESETS` en `KidsSpaceHUD.tsx` (y `TimeSpeedPreset` en `astronomy.ts`) |
| Compresión de tamaños/distancias | `createSceneConfig()` en `keplerPhysics.ts` |
| Separación entre lunas | `computeMoonShells()` en `keplerPhysics.ts` y `clearance` en `SolarSystemScene.tsx` |
| Fuerza del Bloom / viñeta | `<EffectComposer>` en `SolarSystemScene.tsx` |
| Tolerancias / tamaño del cono | `EclipseShadows.tsx` |
| Colores, textos y narraciones | `solarSystemData.ts` |
| Imágenes decorativas | `public/assets/` (rutas absolutas `/assets/...` en JSX) |
| Textos y colores del HUD | `KidsSpaceHUD.tsx` + `index.css` |

### 12.4 Estado de Git e historial

- `0036e91` — Explorador 3D del Sistema Solar: experiencia interactiva completa para concurso.
- `bdacaf5` — Eclipses con sombra real, dock en 3 grupos y órbitas de lunas sin solaparse.
- **Pendiente de commit** (trabajo posterior, ver `git status`): los scripts `.bat`,
  `.gitignore`, `LEEME_SCRIPTS.md`, esta biblia, y los cambios visuales con assets:
  `MilkyWaySkybox` (Vía Láctea en `SolarSystemScene.tsx`) e imágenes en el HUD
  (`hud_insignia_explorador.png`, `hud_ilustracion_eclipse.png` en `KidsSpaceHUD.tsx`),
  más `public/assets/`.

> Para commitear solo la infraestructura sin arrastrar cambios de terceros:
> `git add *.bat .gitignore LEEME_SCRIPTS.md BIBLIA_DEL_PROYECTO.md`

---

## 13. Resolución de problemas

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| «No se reconoce node/npm» | Node.js no instalado o no en el PATH | Instalar LTS desde https://nodejs.org/ y reiniciar la terminal |
| `EADDRINUSE` / puerto 5173 o 5200 ocupado | Otro servidor o instancia anterior viva | Ejecutar `PARAR_TODO.bat`; si persiste, `netstat -ano \| findstr :5173` y matar ese PID solo si es de este proyecto |
| `npm ci` falla | Sin conexión o `package-lock.json` desincronizado | Comprobar Internet; si hace falta, `npm install` y luego reintentar |
| Pantalla negra / «WebGL not supported» | Navegador sin aceleración por hardware | Activar aceleración de hardware en Chrome/Edge, actualizar drivers o probar otro navegador |
| No se oye la narración | Voz española no instalada o navegador silenciado | Comprobar volumen; en Windows añadir voz «España (Español)» en Configuración → Voz |
| Los cambios no aparecen en `5200` | El preview sirve `dist/` desde disco | Ejecutar `COMPILAR.bat` y **recargar** la página (o usar `DESARROLLO.bat` en 5173) |
| Error `Attempted to synchronously unmount a root` | Efecto secundario de React `StrictMode` **solo en development** | No afecta a producción (`5200`); se puede ignorar o compilar y usar preview |
| Capturas / animación congeladas al cambiar de pestaña | Los navegadores pausan `requestAnimationFrame` en pestañas de fondo | Volver a la pestaña activa; no es un fallo de la app |
| En «Real» los planetas parecen puntos | Es el comportamiento **correcto**: el vacío es real | Usar el botón **🎓 Didáctica** para explorar; en Real acercarse con zoom o elegir en el dock |
| Al cambiar de escala «sale lejos» o cambia de ángulo | Regla anti-salto activa: encuadra el seleccionado; si no hay selección, va a la vista general | Seleccionar el cuerpo antes de cambiar de escala |
| No se ve el cono de sombra | Solo aparece en alineación (≤1,8° / ≥178,2°) y es **gris azulado** semitransparente | Pulsar **🌒 Eclipse solar** o **🌗 Eclipse lunar** en el dock |
| Las lunas de Júpiter se tocaban | Bug corregido por `computeMoonShells` (commit `bdacaf5`) | Verificar que no se haya revertido `moonOrbitRadius` en `CelestialBody.tsx` |
| Caracteres raros en la consola de los `.bat` | Codepage del terminal | Los `.bat` ya ejecutan `chcp 65001`; si aun así falla, usar `chcp 65001` manualmente antes |
| Los `.log` no se borran | Comportamiento intencionado: los `.log` se conservan para diagnóstico; los `.pid` sí se borran al parar | Borrar `.runtime\` manualmente si se desea (está ignorado por Git) |

---

## 14. Checklist antes del concurso

- [ ] `INICIAR_TODO.bat` termina con `[OK] Produccion` y `[OK] Desarrollo` (HTTP 200).
- [ ] Abrir `http://localhost:5200/` **y** la URL LAN (`http://192.168.x.x:5200/`) en el móvil.
- [ ] Sin errores de consola en production (F12 → Console).
- [ ] Dock inferior: **3 grupos** (Grandes, Pequeños, Lunas) + Sol y Halley, **10 lunas**.
- [ ] **Júpiter**: 4 lunas visibles en órbitas separadas, sin choques.
- [ ] **Saturno**: Titán y Encélado fuera de los anillos.
- [ ] **🌒 Eclipse solar** y **🌗 Eclipse lunar**: cono gris + oscurecido + banner.
- [ ] Preset **`0.2×`** disponible y funcionando.
- [ ] **🔭 Escala Real**: encuadre correcto y aviso del vacío espacial.
- [ ] **¡Misión Espacial!**: retos, pistas, puntos, confeti y narración en español.
- [ ] Al cerrar: `PARAR_TODO.bat` deja los puertos 5173 y 5200 libres.

---

*Documentación generada a partir del código fuente real del proyecto. Si cambias la
arquitectura, los puertos o los scripts `.bat`, actualiza también esta biblia y
`LEEME_SCRIPTS.md`.*
