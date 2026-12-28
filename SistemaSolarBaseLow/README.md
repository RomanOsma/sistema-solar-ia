# 🌌 Sistema Solar 3D Interactivo — Experiencia Educativa Cinematográfica

## ¿Qué es este proyecto?

Una **experiencia interactiva 3D del Sistema Solar de calidad cinematográfica** diseñada para fascinar y educar a niños, utilizando tecnología web moderna. Los usuarios pueden explorar el sistema solar en tres dimensiones con gráficos realistas, física orbital precisa e información educativa adaptada a niños de 7-12 años.

## Características Principales

### 🎨 Gráficos 3D de Nivel Cinematográfico
- **Iluminación y Post-Procesado**: Efectos Bloom para el Sol brillante, estrellas y cometas
- **Texturas Procedurales de Alta Resolución**: 
  - Sol con shader personalizado (plasma animado, manchas solares)
  - Tierra con océanos especulares, continentes, nubes dinámicas y luces nocturnas
  - Júpiter con la Gran Mancha Roja y bandas turbulentas
  - Saturno con anillos de alta resolución y división de Cassini
- **Atmósferas Fresnel**: Halos brillantes alrededor de planetas gaseosos

### 🪐 Mecánica Celeste Realista
- **Física Orbital de Kepler**: Trayectorias elípticas reales con aceleración en perihelio
- **Inclinaciones Orbitales y Axiales**: Rotación real según datos astronómicos
- **Selector de Escala**: 
  - Modo Didáctico (por defecto): Todo visible claramente
  - Modo Astronómico: Proporciones exactas matemáticas

### 🎮 Interfaz Educativa Infantil
- **Panel de Control Espacial**: Interruptores para trayectorias, etiquetas y cuerpos celestes
- **Control Temporal**: Velocidades desde pausa hasta hipervelocidad (200x)
- **Ficha Educativa**: Datos clave, curiosidades "¿Sabías qué?" y narrador de voz en español
- **Modo Misión Espacial**: Retos interactivos con sistema de puntuación

## Para quién es este proyecto

**Niños de 7 a 12 años** que quieren aprender sobre el espacio de forma divertida e interactiva, así como educadores y padres buscando una herramienta educativa visualmente atractiva.

## Tecnologías Utilizadas

| Tecnología | Uso Principal |
|------------|---------------|
| **React** | Framework principal de la aplicación |
| **TypeScript** | Tipado estático robusto |
| **Three.js / @react-three/fiber** | Renderizado 3D en el navegador |
| **@react-three/drei** | Componentes y helpers para Three.js |
| **@react-three/postprocessing** | Efectos visuales (Bloom, Fresnel) |
| **Tailwind CSS** | Estilos de interfaz responsive |
| **Canvas API** | Generación procedural de texturas |

## Arquitectura del Proyecto

```
src/
├── types/astronomy.ts           # Tipos TypeScript para cuerpos celestes
├── data/solarSystemData.ts      # Datos astronómicos (planetas, lunas)
├── utils/keplerPhysics.ts       # Cálculos de física orbital
├── utils/proceduralShadersAndTextures.ts  # Shaders GLSL y texturas
└── components/
    ├── 3d/
    │   ├── SolarSystemScene.tsx      # Escena principal con iluminación
    │   ├── CelestialBody.tsx         # Componente de planeta/luna
    │   └── AsteroidAndCometSystems.tsx # Cinturones y cometas
    └── ui/KidsSpaceHUD.tsx           # Interfaz educativa infantil
└── App.tsx                          # Punto de entrada principal
```

## Instalación

### Requisitos Previos
- Node.js 18+ 
- npm o yarn

### Pasos de Instalación

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Iniciar el desarrollo:**
   ```bash
   npm run dev
   ```
   Se abrirá http://localhost:5173 en tu navegador.

3. **Compilar para producción:**
   ```bash
   npm run build
   ```
   Genera la carpeta `dist/` con los archivos optimizados.

4. **Ver la versión compilada:**
   ```bash
   npm run preview
   ```
   Sirve la build desde http://localhost:4173.

### Alternativa con scripts `.bat` (Windows)

En la carpeta raíz también hay scripts de arranque (doble clic):

- `iniciar-web.bat` — arranca el simulador en http://localhost:5173 y abre el navegador.
- `parar-web.bat` — detiene el servidor de desarrollo.
- `iniciar-strata.bat` — arranca Strata (puerto 8080) y también abre la web.
- `iniciar-todo.bat` — arranca Strata en 8080 y la web en 5173.
- `parar-strata.bat` — detiene solo Strata.
- `parar-todo.bat` — para la web y Strata (OpenCode y otros programas siguen intactos).

**Flujo típico (primera vez):**

```bash
npm install        # instala node_modules
npm run dev        # abre http://localhost:5173
```

Para cerrar: `Ctrl+C` en la terminal o ejecuta `parar-todo.bat`.

## Estructura de Archivos Detallada

### 1. `src/types/astronomy.ts`
Tipos TypeScript para:
- `CelestialBody`: Datos base de cualquier cuerpo celeste
- `OrbitalData`: Parámetros orbitales (semieje mayor, excentricidad)
- `AtmosphereConfig`: Configuración de atmósferas Fresnel
- `ShaderMaterialProps`: Propiedades para materiales shader

### 2. `src/data/solarSystemData.ts`
Datos completos del sistema solar:
- **8 Planetas principales** con texturas y datos reales
- **4 Planetas Enanos**: Ceres, Plutón, Eris, Makemake
- **10 Lunas principales**: Luna, Fobos, Deimos, Ío, Europa, Ganímedes, Calisto, Titán, Encélado, Tritón
- **Cometa Halley** con órbita excéntrica

### 3. `src/utils/keplerPhysics.ts`
Implementación de la ecuación de Kepler:
```javascript
M = E - e * sin(E)
```
Para calcular posiciones orbitales elípticas precisas.

### 4. `src/utils/proceduralShadersAndTextures.ts`
Generación procedural de texturas en Canvas Offscreen (1024x512):
- **Sol**: Ruido plasma animado + manchas solares + corona
- **Planetas rocosos**: Bump maps, roughness maps
- **Gigantes gaseosos**: Bandas turbulentas, atmósferas

### 5. `src/components/3d/SolarSystemScene.tsx`
Escena principal con:
- `<EffectComposer>` y `<Bloom>` para efectos cinematográficos
- Iluminación puntual del Sol (intensity=3) + hemisférica sutil (0.12)
- Sistema de cámara controlable

### 6. `src/components/3d/CelestialBody.tsx`
Componente reutilizable para planetas/lunas:
- ShaderMaterial personalizado por tipo de planeta
- Atmósfera Fresnel opcional
- Control de escala (didáctica vs astronómica)
- Colisión ampliada para fácil interacción infantil

### 7. `src/components/3d/AsteroidAndCometSystems.tsx`
Sistemas complejos:
- **Cinturón Principal**: 2,500 asteroides con `<instancedMesh>`
- **Cinturón de Kuiper**: 2,000 objetos
- **Cometa Halley**: Núcleo + cola de partículas translúcida

### 8. `src/components/ui/KidsSpaceHUD.tsx`
Interfaz educativa completa:
- Panel superior con controles y switches
- Dock inferior de salto rápido entre planetas
- Ficha lateral desplegable con datos educativos
- Sistema de misiones espaciales 🚀

## Características Educativas

### Navegación Inteligente para Niños
- Esferas de colisión ampliadas en cuerpos pequeños
- Transiciones suaves al seleccionar planetas
- Cámara que sigue dinámicamente el objeto seleccionado

### Panel Educativo Interactivo
Al hacer clic en un planeta:
1. **Insignia de categoría** (Planeta Rocoso, Gigante Gasoso, etc.)
2. **Comparaciones visuales**: "Caben 1,300 Tierras dentro de Júpiter"
3. **Datos clave**: Diámetro, distancia al Sol, temperatura, duración del día/año
4. **¿Sabías qué?:** Curiosidad fascinante adaptada a niños
5. **Botón Escuchar 🔊:** Narrador con `window.speechSynthesis`

### Modo Misión Espacial 🚀
Retos interactivos como:
- "Viaja hasta el único planeta que gira de lado"
- "Encuentra la luna volcánica más activa de Júpiter"
Sistema de puntuación "Cadete Espacial" con celebración visual.

## Reglas del Proyecto

### ✅ Siempre hacer:
- Leer `docs/constitution.md` antes de implementar
- Seguir la spec activa en `specs/NNN-*/`
- Actualizar `MEMORY.md` al terminar cada tarea
- Mantener código y documentación en español (código técnico en inglés)

### ⚠️ Cuidado con:
- Claves API o secretos (solo `.env.local`, nunca en el repo)
- Cambios de formato de datos guardados
- Implementar fuera de la spec activa

### 🚫 Nunca hacer:
- Escribir claves en archivos del repositorio ni en el chat
- Usar abreviaturas como `// ... resto de planetas`
- Comprometer la accesibilidad infantil (colores, tamaños)

## Scripts de primera configuración

Scripts en la carpeta `scripts/`:

- **comprobar-entorno.ps1**: mira qué tienes instalado y qué falta. No instala nada: solo informa.
- **instalar-opencode.ps1**: instala el CLI de OpenCode paso a paso (incluye el truco del permiso de npm y el aviso de la terminal nueva). Al final sugiere conectar tus proveedores con `opencode auth login` si quieres.
- **pedir-clave.ps1**: pide una clave oculta y la guarda en `.env.local` sin borrar el resto de claves.
- **nuevo-proyecto.ps1**: crea un proyecto nuevo desde esta plantilla (copia sin `.git` ni `node_modules`, `git init` y primer commit). Uso: `-Destino D:\proyectos\mi-proyecto`.
- **publicar-version.ps1**: publica una versión en main (valida rama y árbol limpio, añade la entrada al CHANGELOG, crea el commit y la etiqueta, y muestra los comandos `git push` manuales). Nunca hace push.
- **verificar-plantilla.ps1**: comprueba la plantilla Base (sintaxis de scripts, JSON, frontmatter, sincronía de skills, BOM, secretos y que todos los scripts estén en esta lista) y termina con error si algo falla.

## Comandos Útiles

```bash
# Verificar configuración inicial
.\scripts\verificar-plantilla.ps1

# Comprobar entorno
.\scripts\comprobar-entorno.ps1

# Tests TypeScript
npx tsc --noEmit

# Iniciar desarrollo
npm run dev
```

## Licencia

MIT — Código abierto para educación y aprendizaje.

---

**🌟 ¡Explora el Sistema Solar con gráficos cinematográficos y aprende mientras te diviertes!**
