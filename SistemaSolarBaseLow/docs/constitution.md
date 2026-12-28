# Constitución — Sistema Solar 3D Interactivo

Principios de trabajo de este proyecto. Toda spec, plan y tarea debe cumplirlos. (Plantilla: al copiar la carpeta, cambia el título y ajusta cada principio a tu proyecto.)

## Principios Fundamentales

### 1. **Educación primero**: Cada elemento visual y funcional debe tener un propósito educativo claro para niños de 7-12 años
   - Datos astronómicos deben ser precisos pero presentados de forma accesible
   - Comparaciones visuales ("Caben 1,300 Tierras dentro de Júpiter") ayudan a entender escalas incomprensibles
   - Curiosidades "¿Sabías qué?" adaptadas al lenguaje infantil

### 2. **La spec manda**: Nada se implementa si no está en la spec activa (`specs/NNN-*/`). Si falta una decisión, se para y se pregunta antes de continuar
   - Esto evita sobreingeniería y mantiene el foco en lo que realmente importa para los niños
   - Las specs deben ser claras, medibles y verificables

### 3. **Accesibilidad infantil obligatoria**: El diseño debe considerar las limitaciones motoras finas y cognitivas de niños pequeños
   - Esferas de colisión AMPLIADAS en lunas y planetas enanos (no usar radios reales)
   - Colores de alto contraste para distinguir fácilmente entre cuerpos celestes
   - Tamaños grandes, fuentes legibles, navegación intuitiva sin menús complejos

### 4. **Realismo científico con propósito educativo**: La física orbital debe ser realista pero comprensible
   - Implementar ecuación de Kepler (no órbitas circulares simples) para mostrar aceleración en perihelio
   - Inclinaciones orbitales y axiales reales según datos astronómicos
   - Selector de escala: modo didáctico por defecto + modo astronómico opcional

### 5. **Código completo, sin abreviaturas**: Cada archivo debe estar 100% implementado al crearse
   - Prohibido comentarios como `// ... resto de planetas`, `// TODO` o `/* estilos similares */`
   - Si falta algo, crear el archivo completo primero y luego iterar sobre él en otra tarea

### 6. **Shaders GLSL: probar simple antes que complejo**
   - Probar shaders con esfera geométrica simple antes de integrar en escenas complejas
   - Comentarios en español explicando cada sección del shader (niños pueden leer la documentación)
   - Compatibilidad Three.js r160+

### 7. **Datos astronómicos: precisión sobre aproximaciones**
   - Usar datos reales cuando estén disponibles (semiejes mayores, excentricidades, inclinaciones)
   - Documentar claramente qué es realista vs. comprimido para didáctica
   - Fuentes de datos: NASA JPL Horizons o Wikipedia con referencias verificadas

### 8. **Interfaz en español, código técnico en inglés**
   - Todo lo que ve el niño (botones, textos, etiquetas) debe estar en español natural y amigable
   - Nombres de variables, funciones y archivos en inglés según convenciones estándar

## Reglas de ejecución estrictas

### ✅ Siempre hacer:
- Leer `docs/constitution.md` antes de cualquier tarea nueva
- Verificar que la implementación esté cubierta por specs activas
- Actualizar `MEMORY.md` al terminar cada tarea con estado, decisiones y aprendizajes

### ⚠️ Cuidado con:
- **Claves API o secretos**: solo `.env.local`, nunca en el repositorio ni pegados en chat
- **Cambios de formato de datos**: si se cambia la estructura de un objeto de planeta, romperá compatibilidad con código existente

### 🚫 Nunca hacer:
- Escribir claves, tokens o secrets en archivos del repositorio
- Implementar fuera de la spec activa («la spec manda»)
- Usar abreviaturas prohibidas como `// ... resto de planetas`, `// TODO` sin resolver inmediatamente

## Verificación antes de completar tareas

### Para código TypeScript:
1. Compilación exitosa: `npx tsc --noEmit` (sin errores ni advertencias)
2. Tests automáticos verdes con el runner del proyecto

### Para gráficos 3D y shaders GLSL:
1. Shader compila sin errores en Three.js r160+
2. Renderizado visible en escena de desarrollo
3. Pruebas visuales manuales (no automatizadas fácilmente)

### Para interfaz web:
1. Funcionalidad completa según spec verificada en navegador real
2. Consola JavaScript sin errores
3. Vista móvil responsive y accesible (MCP `chrome-devtools`)

## Notas del proyecto

<!-- Decisiones importantes, enlaces y cosas a medias. -->
- **Tecnología base**: React + TypeScript + Three.js (@react-three/fiber, @react-three/drei, @react-three/postprocessing) + Tailwind CSS
- **Objetivo principal**: Fascinar y educar niños 7-12 años con gráficos cinematográficos accesibles
- **Principio más importante**: La educación infantil manda sobre el realismo técnico extremo
