# Instrucciones para Claude Code — Sistema Solar 3D Interactivo

## De qué va este proyecto

**Experiencia interactiva 3D del Sistema Solar de calidad cinematográfica** diseñada para educar a niños de 7-12 años. Una aplicación web en **React + TypeScript + Three.js (@react-three/fiber, @react-three/drei, @react-three/postprocessing) + Tailwind CSS** que combina gráficos realistas con física orbital precisa e interfaz educativa amigable.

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

### Flujo para Claude Code

En Claude Code no existen comandos `/sdd-*` ni el agente `coordinator`. Para trabajar con rigor:

1. **Pide cada fase en texto** cargando la skill `sdd`:
   - Fase 1: `/sdd-spec` → Define qué se va a construir (si falta spec)
   - Fase 2: `/sdd-clarify` → Aclara dudas o decisiones pendientes
   - Fase 3: `/sdd-plan` → Planifica los pasos detallados
   - Fase 4: `/sdd-tasks` → Lista de tareas concretas
   - Fase 5: `/sdd-implement` → Implementa (tests primero en rojo, luego código)
   - Fase 6: `/sdd-validate` → Verifica que tests estén verdes

2. **Para cada tarea:**
   - Tests automáticos primero y en rojo ✅
   - Código de implementación
   - Tests en verde ✅
   - Marcar la tarea como completada y parar ⏸️

3. **/feature** tampoco existe aquí: para una idea pequeña, pide solo el plan en texto.

### Agentes `.opencode/` (solo OpenCode)

Los agentes `coordinator`, `planner`, `implementer`, `reviewer` existen solo en OpenCode (en `.opencode/agents/`). En Claude Code no los llames, usa las fases en texto de arriba con la skill `sdd`.

### Skills en `.claude/skills/`

Cárgalas cuando la tarea encaje con su `description`:
- **sdd**: Para el flujo SDD completo (spec → clarify → plan → tasks → implement → validate)
- **local-dates**: Para trabajar con fechas en hora local del usuario
- **frontend-design**: Cuando diseñes interfaces visuales nuevas o modifiques UI existente
- **web-design-guidelines**: Para auditar cumplimiento de accesibilidad y mejores prácticas web

### MCPs declarados (Claude Code)

En `.mcp.json`:
- **Local**: `google-cloud` y `chrome-devtools` (para pruebas en navegador real)
- **Remotos**: `context7`, `github`, `figma`, `supabase`

Sin claves API en los archivos: siempre variables de entorno del sistema/sesión. GitHub usa tu token por variable de entorno (`GITHUB_PERSONAL_ACCESS_TOKEN`). Figma y Supabase se conectan la primera vez con `/mcps`.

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
1. **Tests automáticos verdes** con los comandos del proyecto
2. Si hay interfaz web, verificar en navegador real (MCP `chrome-devtools`):
   - Funcionalidad completa
   - Consola sin errores
   - Vista móvil responsive

## Reglas específicas de gráficos 3D y shaders

### Para código GLSL (Shaders)
- Usa **nomenclatura consistente**: `vNormal`, `vPosition`, `iResolution`, `uTime`
- Comentarios en español para explicar cada sección del shader
- Prueba shaders primero con geometría simple antes de integrar en escenas complejas
- Mantén compatibilidad con Three.js r160+

### Para componentes React Three Fiber
- Usa hooks declarativos: `<useRef<THREE.Mesh>(null!)>`, `useFrame()`, `useThree()`
- Separa lógica orbital (Kepler) de renderizado visual
- Escalas y posiciones en unidades consistentes (métricas o astronómicas según contexto)

### Para texturas procedurales
- Canvas Offscreen 1024x512 como estándar mínimo
- Genera una sola textura por tipo de planeta, no per planetas individuales
- Usa `bumpMap` y `roughnessMap` para relieve realista

## Estructura del proyecto (para referencia)

```
src/
├── types/astronomy.ts           # Tipos TypeScript
├── data/solarSystemData.ts      # Datos astronómicos completos
├── utils/keplerPhysics.ts       # Física orbital de Kepler
├── utils/proceduralShadersAndTextures.ts  # Shaders y texturas GLSL
└── components/
    ├── 3d/
    │   ├── SolarSystemScene.tsx      # Escena principal con post-procesado
    │   ├── CelestialBody.tsx         # Componente de planeta/luna
    │   └── AsteroidAndCometSystems.tsx # Cinturones y cometas
    └── ui/KidsSpaceHUD.tsx           # Interfaz educativa infantil
└── App.tsx                          # Punto de entrada

specs/NNN-*/                        # Specs activas (SDD)
MEMORY.md                           # Memoria entre sesiones
docs/constitution.md                # Principios del proyecto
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
- **Primera tarea**: Crear estructura básica con tipos TypeScript y datos astronómicos
- **Prioridad alta**: Shaders para el Sol (plasma animado) y Tierra (océanos + nubes + luces nocturnas)
- **Accesibilidad infantil**: Colores de alto contraste, tamaños amplios, navegación intuitiva
