# MANUAL COMPLETO DEL PROYECTO — Sistema Solar 3D Interactivo

> La «biblia» del proyecto: todo lo que contiene, todo lo que puede hacer,
> toda su configuración y cómo se usa. Escrito en español llano para que
> cualquier persona, aunque sea recién llegada, pueda entenderlo y usarlo.

## Índice

1. Qué es el proyecto y para quién es
2. Arranque rápido en 2 minutos
3. La biblia de los 6 scripts `.bat`
4. Mapa de todo el proyecto (carpeta por carpeta, archivo por archivo)
5. Cómo usarlo día a día (npm, OpenCode y los agentes)
6. Reglas de oro del proyecto
7. Solucionario de problemas típicos
8. Enlaces entre documentos

---

## 1. Qué es el proyecto y para quién es

**Sistema Solar 3D Interactivo** es una aplicación web educativa de calidad
cinematográfica que enseña astronomía a niños de 7 a 12 años. Muestra el
Sistema Solar en 3D con los planetas orbitando de forma realista (física de
Kepler, no círculos simples), con interfaces grandes y coloridas que un niño
puede usar sin ayuda.

**Tecnologías (en palabras normales):**

| Tecnología | Para qué sirve |
|---|---|
| React + TypeScript | Construir la interfaz con seguridad de tipos (avisa de errores antes de ejecutar) |
| Three.js (@react-three/fiber, @react-three/drei, @react-three/postprocessing) | Dibujar la escena 3D en el navegador (planetas, sol con plasma, cometas, cinturones de asteroides) |
| Tailwind CSS | Estilos visuales con colores de alto contraste y botones amplios para niños |
| Vite | Servidor de desarrollo rápido con recarga automática al guardar cambios |
| PowerShell 5.1 y scripts `.bat` | Arrancar y parar todo con doble clic en Windows |
| OpenCode (multiagente) | Asistentes de IA que ayudan a programar: coordinator, planner, implementer, reviewer |
| Strata | Tu IA local en la PC (puerto 8080, modelo compact de 128K de contexto) |

**Para quién es:** para niños curiosos que quieran explorar el espacio, para
docentes que busquen una herramienta visual para sus clases, y para cualquier
persona que quiera ver el Sistema Solar en 3D sin complicaciones técnicas.

---

## 2. Arranque rápido en 2 minutos

Hay 6 scripts `.bat` en la raíz del proyecto. Elige según lo que necesites:

| Si quieres... | Ejecuta (doble clic) |
|---|---|
| Solo ver la web 3D (lo más común) | `iniciar-web.bat` |
| Usar la IA multiagente Y ver la web | `iniciar-todo.bat` |
| Solo la IA local (sin web) | `iniciar-strata.bat` |
| Parar solo la web | `parar-web.bat` |
| Parar solo la IA (libera la memoria gráfica) | `parar-strata.bat` |
| Parar todo | `parar-todo.bat` |

**Con `iniciar-web.bat` verás:** una ventana negra con mensajes paso a paso,
y al final tu navegador se abrirá solo en la dirección del servidor
(usualmente `http://localhost:5173`). Verás el Sistema Solar 3D funcionando.

**Para apagarlo:** doble clic en `parar-web.bat`. Solo se cierra la web; tus
otros programas (OpenCode, editores, navegadores) siguen vivos.

---

## 3. La biblia de los 6 scripts `.bat`

Todos los `.bat` comparten estas reglas:
- Se ejecutan con **doble clic** desde el Explorador de Windows (no necesitan terminal).
- Son **ASCII puro** (sin tildes ni eñes dentro de los comandos, para que no se rompan en cualquier terminal) y guardados con saltos de línea **CRLF** (`.gitattributes` y `.editorconfig` ya lo protegen).
- **Nunca matan procesos por nombre** (jamás usarían `taskkill /IM node.exe`, que cerraría también OpenCode). Solo apagan el proceso exacto del puerto que les corresponde, o usan el comando oficial de parada de Strata.
- aceptan el parámetro opcional `nopause` cuando se llaman desde otro script (para que no esperen a que se pulse una tecla).

### 3.1 `iniciar-web.bat`
- **Para qué:** arranca la web del Sistema Solar y abre el navegador.
- **Qué comprueba:** que exista `npm` (Node.js); si no hay carpeta `node_modules`, instala las dependencias automáticamente (la primera vez puede tardar).
- **Puerto inteligente:** intenta el 5173; si está ocupado por otro proyecto, prueba 5174, 5175, ... hasta 5180 y usa el primero libre. El navegador se abrirá en el puerto real que usó.
- **Qué hace por dentro:** busca un puerto libre con `Get-NetTCPConnection`, lanza `npm run dev -- --port <puerto> --strictPort`, espera a que la web responda y abre el navegador.
- **Parada:** `parar-web.bat`.

### 3.2 `parar-web.bat`
- **Para qué:** apaga solo la web.
- **Qué hace:** pregunta al sistema quién escucha en el puerto 5173; si hay un proceso, lo apaga por su PID exacto y comprueba que el puerto quede libre. Si no había nada, te lo dice sin error.
- **Importante:** nunca toca otros `node.exe`. OpenCode y tus programas siguen intactos.

### 3.3 `iniciar-strata.bat`
- **Para qué:** arranca Strata (tu IA local en `http://127.0.0.1:8080/v1`) con el perfil **compact 128K** y, después, arranca la web con navegador para la vista rápida.
- **El comando que usa:** `strata launch --model compact --family qwen4-35b-a3b --context 128k --access local --port 8080 --restart --no-tui --yes`. Los flags `--no-tui --yes` evitan pantallas interactivas; `--restart` permite reutilizar Strata si ya corría con las mismas opciones, o cambiarlo limpio si estaba con otro perfil.
- **Dónde busca el comando:** `%LOCALAPPDATA%\Strata\terminal\current\bin\strata.cmd`; si no existe, busca `strata` en el PATH del sistema. Si no lo encuentra, te avisa claro.
- **Tiempo:** la primera vez puede tardar 1-3 minutos mientras el modelo carga en la memoria gráfica (VRAM).
- **Parámetro `solo`:** `iniciar-strata.bat solo` arranca Strata SIN abrir la web (lo usa `iniciar-todo.bat`).

### 3.4 `parar-strata.bat`
- **Para qué:** apaga Strata y **libera los 16 GB de VRAM** de tu tarjeta gráfica (RX 7800 XT).
- **Qué hace:** ejecuta `strata launch --stop`, espera unos segundos y comprueba que el puerto 8080 quedó libre. Si el puerto sigue ocupado (Strata arrancado desde otra aplicación), te lo informa honestamente y no mata procesos por nombre.

### 3.5 `iniciar-todo.bat` (maestro de inicio)
- **Para qué:** arranca Strata Y la web en el orden correcto, con vista rápida en el navegador. Es la opción «todo en uno».
- **Secuencia:** primero `iniciar-strata.bat solo`; si Strata falla, te avisa (la web funcionará igual, pero los subagentes de IA darán error de conexión hasta que Strata esté arriba) y continúa con la web. Después `iniciar-web.bat nopause` arranca la web y abre el navegador UNA sola vez. Muestra un resumen final con el estado de ambos.
- **Cuándo usarlo:** cuando quieras trabajar con OpenCode usando los agentes locales Y ver la simulación a la vez.

### 3.6 `parar-todo.bat` (maestro de parada)
- **Para qué:** apaga la web y Strata en el orden correcto.
- **Secuencia:** primero `parar-web.bat nopause` (puerto 5173), después `parar-strata.bat nopause` (puerto 8080, libera VRAM). Resumen final: «Todo parado. OpenCode y tus otros programas siguen intactos.»
- **ComfyUI queda fuera:** no se include en los `.bat` maestros porque compite con Strata por la VRAM de la misma tarjeta; se arranca aparte solo cuando lo necesites.

---

## 4. Mapa de todo el proyecto

### Raíz (`D:\proyectos\SistemaSolarBaseLow\`)

| Archivo | Qué contiene |
|---|---|
| `package.json` | Scripts npm: `dev` (servidor de desarrollo), `build` (versión de producción), `preview`, `test`. Lista las dependencias (React, Three.js, Tailwind, Vite...) |
| `vite.config.ts` | Configuración del servidor de desarrollo (puerto por defecto 5173) |
| `tsconfig.json` | Configuración de TypeScript. Es JSON puro (sin comentarios `/* */`, que romperían el chequeo estricto) |
| `tailwind.config.js` y `postcss.config.js` | Estilos: colores de alto contraste, tamaños infantiles, responsive |
| `index.html` | Página base donde React inserta toda la aplicación |
| `README.md` | Introducción rápida del proyecto y enlaces |
| `MANUAL-COMPLETO.md` | Este manual (la biblia) |
| `AGENTS.md` y `CLAUDE.md` | Reglas para agentes de IA. El bloque «Comandos útiles» es **idéntico carácter a carácter** en ambos (lo vigila `scripts/verificar-plantilla.ps1`) |
| `MEMORY.md` | Memoria entre sesiones: estado actual, decisiones y errores a evitar. Se actualiza al terminar cada tarea |
| `.gitattributes` y `.editorconfig` | Guardianes de formato: todo en LF excepto `*.bat`, que va en CRLF |
| `.gitignore` | Archivos que no se versionan. Ojo: la regla de datos es `/data/` (solo raíz), NO `data/` (que ignoraría también `src/data/`) |
| `opencode.json` | Configuración de OpenCode del proyecto: los 4 agentes fijados al modelo `strata/qwen4-35b-a3b-compact` y los MCPs declarados |
| Los 6 `.bat` | Arranque y parada (sección 3 de este manual) |

### `src/` (el código de la aplicación)

| Archivo | Qué contiene |
|---|---|
| `src/types/astronomy.ts` | Tipos TypeScript de los cuerpos celestes: nombre, radio, color, categoría (`'PlanetaEnanoCandidato'` ya incluido), `parentBodyId?` (para que las lunas se sepan orbitar su planeta) |
| `src/data/solarSystemData.ts` | Datos astronómicos completos: planetas, lunas, planetas enanos y cometas, con distancias, períodos orbitales **siempre en días**, textos educativos y datos clave |
| `src/utils/keplerPhysics.ts` | Física orbital de Kepler: el tiempo llega en **días** desde App.tsx y nunca se divide por 86400 en ningún punto |
| `src/utils/proceduralShadersAndTextures.ts` | Shaders GLSL (Sol con plasma animado y manchas, Tierra con océanos, continentes, nubes y luces nocturnas) y texturas procedurales en Canvas Offscreen de 1024x512 |
| `src/components/3d/SolarSystemScene.tsx` | Escena principal con post-procesado (Bloom y Fresnel), cámara didáctica (z=350) y modo astronómico |
| `src/components/3d/CelestialBody.tsx` | Componente reutilizable de planeta o luna, con esferas de colisión **ampliadas** para que los niños puedan clicar fácil |
| `src/components/3d/AsteroidAndCometSystems.tsx` | Cinturones de asteroides y cometas, y el cometa Halley (sin duplicarse en la escena) |
| `src/components/ui/KidsSpaceHUD.tsx` | Interfaz educativa infantil: menús, colores de alto contraste, tamaños amplios |
| `src/App.tsx` | Punto de entrada: estado global (cuerpo seleccionado, modo didáctico/realista) y tiempo de la simulación en días |

### Carpetas de configuración y documentación

| Carpeta | Qué contiene |
|---|---|
| `docs/` | `constitution.md` (los principios fundamentales; manda sobre todo lo demás) y `comandos-opencode.md` (referencia de comandos) |
| `specs/` | Especificaciones SDD numeradas. La activa es `specs/007-exploracion-interactiva-sistema-solar/` con `spec.md` (RF-1 a RF-14 y RNF-1 a RNF-5, **aprobada**), `plan.md` y `tasks.md` (T1 hecha; T2-T10 pendientes) |
| `scripts/` | `verificar-plantilla.ps1` (chequea que la plantilla se cumple: bloque idéntico en AGENTS/CLAUDE, sin BOM, sin secretos), `comprobar-entorno.ps1` (Node, Git, VS Code, OpenCode), `publicar-version.ps1` (publica una versión) |
| `.opencode/agents/` | Los 4 agentes: `coordinator` (hablas con él), `planner` (redacta specs/planes/tareas), `implementer` (implementa con tests), `reviewer` (valida RF por RF como QA) |
| `.agents/skills/` | Skills del proyecto: `sdd` (flujo completo de especificaciones) y `local-dates` (fechas en hora local) |

---

## 5. Cómo usarlo día a día

### En Visual Studio Code

1. Abre la carpeta: `Archivo > Abrir carpeta > D:\proyectos\SistemaSolarBaseLow`.
2. Comandos útiles en la terminal integrada:

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga automática (igual que `iniciar-web.bat`, pero desde terminal) |
| `npm run build` | Compila la versión de producción (genera `dist/`) |
| `npm run preview` | Sirve la versión de producción localmente para probarla |
| `npx tsc --noEmit` | **Verifica los tipos sin compilar. Debe dar exit 0. Es la verificación real del proyecto** (hoy `node --test` no encuentra tests) |
| `.\scripts\verificar-plantilla.ps1` | Chequea que la plantilla se cumple al 100% |

### Con OpenCode y los agentes

- **`coordinator`**: es el agente con el que hablas; reparte el trabajo.
- **`planner`**: redacta especificaciones, planes y listas de tareas (no toca código).
- **`implementer`**: implementa el plan aprobado, tests primero.
- **`reviewer`**: valida la implementación requisito por requisito como QA.
- Comandos del flujo SDD: `/sdd-spec`, `/sdd-clarify`, `/sdd-plan`, `/sdd-tasks`, `/sdd-implement`, `/sdd-validate`.

**Importante — Strata:** los 4 agentes del proyecto están fijados al modelo local
`strata/qwen4-35b-a3b-compact` en el puerto 8080. Si Strata está apagado, los
subagentes fallarán con `ECONNREFUSED`. Soluciones:
- Arranca Strata con `iniciar-todo.bat` o `iniciar-strata.bat`, o
- Cambia de modelo con `/models` a uno en la nube (no consume VRAM).

**Regla del flujo SDD:** la spec manda. Se sigue el orden: spec → clarificación
(QA del reviewer) → aprobación del usuario → plan y tareas → aprobación del
usuario → implementación tarea por tarea → validación RF por RF.

---

## 6. Reglas de oro

1. **Sin secretos en el repo:** ninguna clave, token o contraseña en ningún
   archivo del repositorio ni en el chat. Las claves viven en `.env.local`
   (fuera de git) o en el gestor de secretos de la nube.
2. **Commits cortos y limpios:** mensajes breves, solo a tu nombre, **sin**
   trailers de atribución (`Co-Authored-By` y similares). Ejemplo bueno:
   `docs: añade manual completo del proyecto`.
3. **Sin abreviaturas prohibidas:** nunca `// ... resto de planetas` ni
   `// TODO` sin resolver. Cada archivo debe estar 100% completo.
4. **La spec manda:** no implementes nada fuera de la spec activa. Si falta
   una decisión, se pregunta, no se adivina.
5. **Los `.bat` van en CRLF** y en ASCII puro (ya protegido por
   `.gitattributes` y `.editorconfig`).
6. **UI en español, código en inglés:** los textos que ve el usuario en
   español; los nombres de variables y funciones en inglés.
7. **Los `.ps1` van en UTF-8 sin BOM** (el BOM rompe los comandos `/sdd-*`).
8. **MEMORY.md se actualiza al terminar cada tarea:** estado, decisiones con
   su porqué y errores a evitar. Máximo ~50 líneas.
9. **Verificación antes de dar una tarea por terminada:** `npx tsc --noEmit`
   en verde y, si hay interfaz web, comprobación en navegador real.

---

## 7. Solucionario de problemas típicos

### «ECONNREFUSED» al conectar con el puerto 8080
Strata está apagado y los agentes no encuentran tu IA local.
**Solución:** `iniciar-todo.bat` o `iniciar-strata.bat` (espera 1-3 minutos la
primera vez mientras carga en VRAM). Si no quieres gastar VRAM, cambia de
modelo con `/models` a uno en la nube. Si Strata estaba con otro perfil
(64K o udq4_k_xl), `iniciar-strata.bat` lo cambia solo a compact 128K.

### El puerto 5173 está ocupado
Otro proyecto usa ese puerto. **Solución automática:** `iniciar-web.bat`
prueba 5174, 5175... hasta 5180 y usa el primero libre. El navegador se abre
en el puerto real y lo verás en pantalla.

### «npm no se reconoce como comando»
Node.js no está instalado. **Solución:** instala el LTS desde
https://nodejs.org, reinicia la PC y vuelve a intentarlo.

### Pantalla negra o errores de shader en el navegador
**Solución:** usa Chrome o Edge; actualiza los drivers de la gráfica; los
shaders están probados con Three.js r160+ y comentados en español en el código.

### `verificar-plantilla.ps1` da errores
Causas habituales: un `.ps1` con BOM (guárdalo en UTF-8 sin BOM), un `.bat`
en LF (asegúrate de que `.gitattributes` conserve la excepción `*.bat`), o un
texto que parece una clave secreta (elimínalo).

### La web se ve lenta o la VRAM está llena
Strata y ComfyUI compiten por los 16 GB de la RX 7800 XT. **Solución:** usa
`parar-strata.bat` para liberar la memoria cuando no necesites la IA local, o
`parar-todo.bat` para parar todo de golpe.

### Los `.bat` se ven raros o con caracteres extraños
Se guardaron con codificación o saltos de línea incorrectos. **Solución:**
los `.bat` deben ser ASCII puro con CRLF; VS Code ya lo respeta gracias a
`.editorconfig`. Si Git los toca, `.gitattributes` los mantiene en CRLF.

### Los períodos orbitales se ven mal animados
El tiempo de la simulación viaja en **días**. Si alguien añade una conversión
extra (÷86400) o escribe un período en años en vez de días, la animación se
rompe. Regla: `orbitalPeriodDays` SIEMPRE en días.

---

## 8. Enlaces entre documentos

- **`README.md`** → entrada rápida; enlaza a este manual y a la documentación.
- **`AGENTS.md` y `CLAUDE.md`** → reglas para agentes; el bloque «Comandos
  útiles» es idéntico en ambos y lo compara `scripts/verificar-plantilla.ps1`.
  **Nunca modifiques ese bloque en uno sin replicarlo en el otro.**
- **`MEMORY.md`** → memoria viva del proyecto; se actualiza al terminar cada tarea.
- **`docs/constitution.md`** → los principios fundamentales; manda sobre todo.
- **`specs/007-.../spec.md`** → la spec activa (aprobada); `tasks.md` tiene la
  tabla RF↔tarea y se marca `[x]` al completar cada tarea.
- **Este manual** → si cambias algo importante (un `.bat`, un puerto, un texto),
  actualiza también el manual y `MEMORY.md`.

---

*Fin del manual completo. Para cualquier duda sobre el uso diario, empieza por
la sección 2 (arranque rápido) y la sección 7 (solucionario).*