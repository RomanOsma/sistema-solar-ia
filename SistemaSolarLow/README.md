# 🛰️ Sistema Solar 3D Cinematográfico

Una experiencia interactiva 3D del Sistema Solar con gráficos de nivel cinematográfico, eclipses con sombra real, órbitas de lunas y dock de 3 grupos. Diseñado para concursos y demo interactiva.

## ¿Qué es este proyecto?

Un simulador espacial 3D visualmente impactivo con:

- **Iluminación y post-procesado**: Bloom para el Sol, estrellas y cometas.
- **Texturas procedurales de alta resolución**: Sol (plasma animado, manchas solares), Tierra (océanos, continentes, nubes), Júpiter (Gran Mancha Roja, bandas), Saturno (anillos con división de Cassini).
- **Atmósferas Fresnel**: halos brillantes alrededor de gigantes gaseosos.
- **Física orbital de Kepler**: trayectorias elípticas reales con aceleración en perihelio.
- **Inclinaciones orbitales y axiales**: rotación real según datos astronómicos.
- **Selector de escala**: modo didáctico (todo visible) vs modo astronómico (proporciones exactas).
- **Interfaz educativa**: panel de control, control temporal (pausa a hipervelocidad 200x), ficha educativa, modo misión espacial con sistema de puntuación.

## Tecnologías Utilizadas

| Tecnología | Uso Principal |
|------------|---------------|
| **React** | Framework principal |
| **TypeScript** | Tipado estático |
| **Three.js / @react-three/fiber** | Renderizado 3D |
| **@react-three/drei** | Componentes y helpers |
| **@react-three/postprocessing** | Efectos visuales (Bloom, Fresnel) |
| **Tailwind CSS** | Estilos responsive |
| **Canvas API** | Generación procedural de texturas |

## Instalación

### Requisitos Previos
- Node.js 18 o superior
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
   Sirve la build desde http://localhost:5200.

### Alternativa con scripts `.bat` (Windows)

En la carpeta raíz también hay scripts de arranque (doble clic):

- `INSTALAR.bat` — instala dependencias (primera vez).
- `DESARROLLO.bat` — arranca Vite dev en http://localhost:5173 con hot-reload.
- `COMPILAR.bat` — ejecuta `tsc --noEmit && vite build` generando `dist/`.
- `PREVIEW.bat` — arranca `vite preview` en http://localhost:5200/ del `dist/`.
- `INICIAR_TODO.bat` — instala, compila, inicia dev (5173) + preview (5200), verifica HTTP y abre navegador.
- `ESTADO.bat` — muestra PIDs, HTTP 5173/5200, dependencias y estado de `dist/`.
- `PARAR_TODO.bat` — mata ambos servidores (dev + preview) y sus árboles de procesos.
- `_lanzar.bat` / `_vista_rapida.bat` — helpers internos (no ejecutar a mano).

**Flujo típico (primera vez):**

```bash
npm install        # instala node_modules
npm run dev        # abre http://localhost:5173
```

Para cerrar: `Ctrl+C` en la terminal o ejecuta `PARAR_TODO.bat`.

## Scripts Disponibles (package.json)

| Script | Qué hace |
|---|---|
| `npm run dev` | Arranca Vite dev en http://localhost:5173/ con hot-reload |
| `npm run build` | Ejecuta `tsc --noEmit && vite build` |
| `npm run preview` | Arranca `vite preview` en http://localhost:5200/ |
| `npm test` | (No definido en package.json; usar `node --test` si corresponde) |

## Licencia

MIT — Código abierto para educación y aprendizaje.

---

**🌟 Explora el Sistema Solar con gráficos cinematográficos y descubre eclipses, órbitas de lunas y misiones espaciales!**