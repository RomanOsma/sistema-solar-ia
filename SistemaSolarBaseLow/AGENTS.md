# Instrucciones para agentes de IA (OpenCode, Antigravity, …) — Sistema Solar 3D Interactivo

## De qué va este proyecto

**Experiencia interactiva 3D del Sistema Solar de calidad cinematográfica** diseñada para educar a niños. Una aplicación web en **React + TypeScript + Three.js (@react-three/fiber, @react-three/drei, @react-three/postprocessing) + Tailwind CSS** que combina gráficos realistas con física orbital precisa e interfaz educativa amigable para niños de 7-12 años.

## Cómo trabajo yo (reglas)

- Responde siempre en **español**, sencillo y paso a paso: soy principiante y quiero entender el porqué de cada cosa.
- **Explícame antes de hacer:** si hay que crear o cambiar archivos, primero presenta los pasos y espera mi confirmación («sí, hazlo»). Para leer y explicar, no hace falta permiso.
- **Secretos:** ninguna clave en el código ni en archivos del repo. Las claves viven en `.env.local` (fuera de git) o en el gestor de secretos de la nube. Tampoco las pegues en el chat.
- **Git:** mensajes de commit limpios y cortos, **sin** trailers de atribución (nada de `Co-Authored-By`): el historial va solo a mi nombre.
- Si una guía o un vídeo menciona **Antigravity**, adapta el paso a mi setup (VS Code + Claude Code) en vez de pedirme cambiar de editor.

## Antes de trabajar en este proyecto

- Lee `docs/constitution.md` (principios de este proyecto: manda sobre el resto), la spec activa en `specs/NNN-*/` si existe, y `MEMORY.md` (ver sección Memoria).
- Si hay una spec activa, no implementes nada que no esté en ella («la spec manda»). Si falta una decisión, para y pregunta.

## Memoria

- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones tomadas.
- Al terminar una tarea, actualízalo: estado actual, decisiones importantes (con su porqué) y errores a evitar.
- Mantenlo breve (máximo ~50 líneas): resume o elimina lo que ya no aporte.
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md`/`CLAUDE.md` (los dos, igual) en lugar de dejarlo solo en la memoria.
- No guardes nunca datos sensibles (claves, tokens, datos personales).

## SDD y harness (rutas de este proyecto)

### Flujo SDD con OpenCode

En OpenCode existe el harness multiagente completo:

1. **Comandos `/sdd-*` integrados**:
   - `/sdd-spec`: Define o revisa la especificación del trabajo
   - `/sdd-clarify`: Aclara dudas, decisiones pendientes o requisitos ambiguos
   - `/sdd-plan`: Crea el plan detallado de implementación
   - `/sdd-tasks`: Genera lista de tareas concretas con dependencias
   - `/sdd-implement`: Implementa (tests primero en rojo, luego código)
   - `/sdd-validate`: Verifica que todos los tests estén verdes

2. **Agentes multiagente** (en `.opencode/agents/`):
   - `coordinator` (primary; con él hablas): delega en subagentes especializados
   - `planner`: Redacta spec, plan y tareas de la petición sin tocar código
   - `implementer`: Implementa el plan aprobado siguiendo tests primero
   - `reviewer`: Revisa la implementación RF por RF como QA, sin modificar nada

3. **Skills en `.agents/skills/`**:
   - Cárgalas cuando la tarea encaje con su `description`:
     - `sdd`: Para el flujo SDD completo (spec → clarify → plan → tasks → implement → validate)
     - `local-dates`: Para trabajar con fechas en hora local del usuario

### Agentes para tareas específicas

- **Gráficos 3D y Shaders**: Usa skill `frontend-design` o busca skills especializadas en WebGL/Three.js
- **UI/UX infantil**: Skill `web-design-guidelines` para accesibilidad, `frontend-design` para estética
- **Fechas locales**: Skill `local-dates` (obligatorio cuando trabajes con calendarios)

### Agentes en OpenCode vs Claude Code

| Funcionalidad | OpenCode | Claude Code |
|---------------|----------|-------------|
| Comandos `/sdd-*` | ✅ Integrados nativamente | ❌ No existen, usa skill `sdd` en texto |
| Agente coordinator | ✅ `.opencode/agents/coordinator.ts` | ❌ No existe |
| Subagentes planner/implementer/reviewer | ✅ Delegación automática | ❌ Usa fases manuales con `/feature` o texto |

## MCPs declarados (OpenCode)

En `opencode.json`:
- **Local**: `google-cloud` y `chrome-devtools` (para pruebas en navegador real, consola, vista móvil)
- **Remotos**: `context7`, `github`, `figma`, `supabase`

Sin claves API en el archivo: siempre variables de entorno del sistema/sesión. GitHub usa tu token por variable de entorno (`GITHUB_PERSONAL_ACCESS_TOKEN`). Figma y Supabase se conectan la primera vez con `/mcps`.

## Límites y verificación

### ✅ Siempre hacer:
- Leer `docs/constitution.md`, la spec activa en `specs/NNN-*/` y `MEMORY.md` antes de cada tarea
- Mantener textos e interfaz en **español**, código técnico en inglés
- Actualizar `MEMORY.md` al terminar cada tarea con estado, decisiones y aprendizajes

### ⚠️ Cuidado con:
- Crear archivos nuevos sin explicar primero (pregunta por confirmación)
- Cambiar el formato de datos guardados (riesgo de romper compatibilidad)
- Tocar secretos o claves API en archivos del repositorio

### 🚫 Nunca hacer:
- Escribir claves, tokens o secrets en archivos del repo ni pegarlos en el chat
- Implementar fuera de la spec activa («la spec manda»)
- Usar abreviaturas prohibidas como `// ... resto de planetas`, `// TODO` sin resolver

### Antes de dar una tarea por terminada:
1. **Tests automáticos verdes** con los comandos del proyecto (`node --test` o runner correspondiente)
2. Si hay interfaz web, verificar en navegador real (MCP `chrome-devtools`):
   - Funcionalidad completa según spec
   - Consola sin errores JavaScript
   - Vista móvil responsive y accesible

## Reglas específicas de gráficos 3D y shaders GLSL

### Para código GLSL (Shaders)
- **Nomenclatura consistente**: `vNormal`, `vPosition`, `iResolution`, `uTime`
- **Comentarios en español** para explicar cada sección del shader
- **Prueba primero** con geometría simple antes de integrar en escenas complejas
- **Compatibilidad Three.js r160+**

### Para componentes React Three Fiber
- **Hooks declarativos**: `<useRef<THREE.Mesh>(null!)>`, `useFrame()`, `useThree()`
- **Separa lógica orbital** (Kepler) de renderizado visual
- **Escalas y posiciones en unidades consistentes** (métricas o astronómicas según contexto)

### Para texturas procedurales
- **Canvas Offscreen 1024x512** como estándar mínimo
- **Genera una sola textura por tipo de planeta**, no per planetas individuales
- Usa `bumpMap` y `roughnessMap` para relieve realista

## Estructura del proyecto (para referencia)

```
src/
├── types/astronomy.ts           # Tipos TypeScript para cuerpos celestes
├── data/solarSystemData.ts      # Datos astronómicos completos
├── utils/keplerPhysics.ts       # Física orbital de Kepler
├── utils/proceduralShadersAndTextures.ts  # Shaders GLSL y texturas procedurales
└── components/
    ├── 3d/
    │   ├── SolarSystemScene.tsx      # Escena principal con post-procesado Bloom/Fresnel
    │   ├── CelestialBody.tsx         # Componente reutilizable de planeta/luna
    │   └── AsteroidAndCometSystems.tsx # Cinturones (2,500 + 2,000) y Cometa Halley
    └── ui/KidsSpaceHUD.tsx           # Interfaz educativa infantil completa
└── App.tsx                          # Punto de entrada principal

specs/NNN-*/                        # Specs activas para SDD (spec → plan → tasks → implement → validate)
MEMORY.md                           # Memoria entre sesiones del proyecto
docs/constitution.md                # Principios fundamentales del proyecto
```

## Comandos útiles

```bash
# Verificar configuración inicial de la plantilla Base
.\scripts\verificar-plantilla.ps1

# Comprobar entorno (Node, Git, VS Code, OpenCode instalados)
.\scripts\comprobar-entorno.ps1

# Tests TypeScript sin compilar (verificar tipos)
npx tsc --noEmit

# Iniciar servidor de desarrollo con Vite/HMR
npm run dev

# Ejecutar tests del proyecto
node --test  # o el runner específico que use el proyecto

# Scripts de arranque y parada (doble clic en Windows):
#   iniciar-web.bat     -> arranca la web en http://localhost:5173 y abre el navegador (vista rapida)
#   parar-web.bat       -> para solo la web (solo mata PIDs del puerto 5173)
#   iniciar-strata.bat  -> arranca Strata y tambien abre la web para la vista rapida
#   parar-strata.bat    -> para solo Strata (launch --stop)
#   iniciar-todo.bat    -> arranca Strata en 8080 (compact 128K) y la web en 5173
#   parar-todo.bat      -> para la web y Strata; OpenCode y otros programas siguen intactos
# Los 3 scripts iniciar arrancan la web en 5173 y abren el navegador para la vista rapida.
# Los scripts parar solo afectan a su parte; nunca se mata por nombre de proceso.
# Manual completo del proyecto: MANUAL-COMPLETO.md
```

## Notas del proyecto

<!-- Decisiones importantes, enlaces y cosas a medias. -->
- **Primera tarea**: Crear estructura básica con tipos TypeScript (`src/types/astronomy.ts`) y datos astronómicos (`src/data/solarSystemData.ts`)
- **Prioridad alta - Gráficos**: Shaders para el Sol (plasma animado + manchas solares), Tierra (océanos especulares, continentes, nubes dinámicas, luces nocturnas)
- **Prioridad alta - UI/UX**: Colores de alto contraste, tamaños amplios, navegación intuitiva para niños 7-12 años
- **Accesibilidad infantil**: Esferas de colisión ampliadas en lunas y planetas enanos para fácil interacción
