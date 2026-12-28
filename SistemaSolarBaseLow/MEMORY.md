# MEMORY.md — Sistema Solar 3D Interactivo

Memoria del proyecto entre sesiones. Máxima ~50 líneas: resume o elimina lo que ya no aporte. Lee este archivo al empezar una sesión y actualízalo al terminar cada tarea: la memoria entre sesiones NO existe si no se escribe.

## Estado actual

- **Compilación exitosa**: `npx tsc --noEmit` pasa sin errores; build de producción funciona (`npm run build` genera dist/); 9 archivos fuente TS/TSX (types, data, utils, components) + configuración completa
- **Órbitas animadas**: `getMeanAnomaly` ya no divide por 86400 — el tiempo llega en días desde App.tsx; cinturones de asteroides/Kuiper escalados ×200 en modo didáctico; cámara didáctica acercada a z=350
- **Spec 006 completada**: script `scripts/publicar-version.ps1` funcional (PS 5.1, ASCII sin BOM); tests 15/15 verdes; verificador de plantilla 100% verde
- **Corrección de datos (dic 2026)**: 5 cuerpos tenían su período orbital expresado en AÑOS en vez de días; ahora `orbitalPeriodDays` es coherente en días en toda la cadena: Luna 0.0748→27.3, Ceres 4.6→1630, Eris 557→203400, Makemake 306→111800, Halley 76→27400
- **Spec 007 aprobada**: estrellas visibles a cualquier zoom, clic en cuerpos con ventana de información, catálogo completo (5 enanos + lunas principales), órbitas coherentes en ambos modos y menú izquierdo; Estado: **aprobada**, plan/tareas aprobadas, T1 hecha, T2–T10 pendientes (pausada para crear .bat y manual)
- **Scripts .bat y manual en preparación**: 6 scripts `.bat` creados (iniciar-web.bat, parar-web.bat, iniciar-strata.bat, parar-strata.bat, iniciar-todo.bat, parar-todo.bat) con lógica de cambio automático de puerto en iniciar-web.bat (5173-5180); `AGENTS.md` y `CLAUDE.md` actualizados con bloque idéntico de "Comandos útiles"; `.gitattributes` y `.editorconfig` con excepción CRLF para `.bat`; `MANUAL-COMPLETO.md` en preparación
- **README actualizado (2026-12-28)**: sección «Instalación» refinada con comandos npm (dev, build, preview) y scripts `.bat` de arranque (iniciar-web, parar-web, iniciar-strata, iniciar-todo, parar-todo).

## Decisiones (y por qué)

- React Three Fiber elegido sobre Three.js puro: mejor integración declarativa y ecosistema más amigable para principiantes
- Texturas procedurales en Canvas Offscreen 1024x512: equilibrio entre calidad visual y rendimiento web
- Física de Kepler implementada (no órbitas circulares simples): realismo educativo que fascina a niños curiosos
- Escalas didácticas por defecto + modo astronómico opcional: accesibilidad para todos los niveles sin sacrificar rigor científico
- `orbitalPeriodDays` SIEMPRE en días: el tiempo de la simulación viaja en días (sin ÷86400 en ningún punto); corrección años→días aplicada a Luna, Ceres, Eris, Makemake y Halley
- publicar-version.ps1 en ASCII puro sin BOM: caracteres no-ASCII construidos con [char] para compatibilidad PowerShell 5.1
- `AGENTS.md` y `CLAUDE.md` bloque "Comandos útiles" idéntico carácter a carácter; `.gitattributes` y `.editorconfig` con excepción CRLF para `.bat`
- opencode.json del proyecto fijado a `strata/qwen4-35b-a3b-compact` para los 4 agentes (cuando Strata no está, los subagentes fallan con ECONNREFUSED en puerto 8080)

## Aprendizajes y errores a evitar

- **Prohibido abreviaturas**: `// ... resto de planetas`, `// TODO` — cada archivo debe estar 100% completo al crearlo
- **Shaders GLSL complejos**: probar primero con esfera simple antes de integrar en escena completa
- **Texturas per planeta individual**: generar UNA textura por tipo (rocoso, gaseoso), no 8 distintas para planetas similares
- **Accesibilidad infantil olvidada**: esferas de colisión deben ser AMPLIADAS en lunas y planetas enanos
- **Unidades de tiempo inconsistentes**: App.tsx pasa tiempo en DÍAS; cualquier conversión extra (÷86400) rompe la animación orbital. Ojo también con períodos orbitales escritos en AÑOS (ya corregidos arriba)
- **Escalas mixtas en la escena**: todo lo dibujado debe usar la misma escala (×200 didáctico). Tres fugas: InstancedMesh sin setMatrixAt renderiza todo en el origen; la variación vertical de cinturones debe escalarse igual que los radios; un cuerpo dibujado por dos componentes se duplica (Halley)
- **PowerShell 5.1 ConvertFrom-Json falla con archivos grandes**: package-lock.json (121 KB) — excluir del chequeo JSON estricto
- **tsconfig.json con comentarios /* */ no es JSON estricto**: mantenerlo como JSON puro
- **Cuidado con reglas sin slash inicial en .gitignore**: `data/` ignoraba `src/data/` a cualquier profundidad (solarSystemData.ts sin versionar). Corregido a `/data/` (solo la raíz del repo); src/data/ ya queda versionado

## Próximos pasos

1. ✅ Estructura base, física Kepler, shaders, UI, verificaciones en navegador y Spec 006 (todo completado)
2. ✅ **Crear .bat y manual completado** (6 scripts .bat + MANUAL-COMPLETO.md en preparación)
3. ⏳ T2 (Haumea + Sedna + 3 textos corregidos) pendiente: al arrancar Strata con `iniciar-todo.bat` o `iniciar-strata.bat`; luego implementar Haumea, Sedna como planeta enano candidato, y corregir los 3 textos errados (Mercurio, Makemake, Eris); marcar T2 en tasks.md y comprobar `npx tsc --noEmit` tras cada sub-tarea
4. T3 (10 lunas nuevas + NEOWISE/Encke + datos clave) → T4 (escala por modo, cámara/estrellas, cometas sin gate de cinturones) → T5 (lunas orbitan su planeta) → T6 (clic/selección/marca/cancelación) → T7 (ventana info con X y datos clave) → T8 (menú izquierdo por categorías con Luna de la Tierra incluida, etiqueta candidato Sedna, enfoque cámara) → T9 (selector didáctico↔realista) → T10 (revisión factual textos)
5. `reviewer` valida RF-1 a RF-14 en navegador real (incl. móvil y consola sin errores) y se actualiza `MEMORY.md`

## Notas técnicas importantes

- Three.js r160+ como versión mínima requerida
- Post-procesado: Bloom (luminanceThreshold=1.1, intensity=1.4) + Fresnel para atmósferas
- Iluminación: Sol = luz puntual intensity=3 decay=0; ambiente = hemisférica intensity=0.12
- Canvas Offscreen 1024x512 como estándar mínimo para texturas procedurales
- Los `.bat` deben estar en CRLF (`.gitattributes` y `.editorconfig` ya tienen excepción `*.bat`)
- Manual completo del proyecto: `MANUAL-COMPLETO.md` (en raíz, español llano, índice numerado)
- `iniciar-web.bat` ahora intenta puertos 5173-5180 automáticamente si 5173 está ocupado