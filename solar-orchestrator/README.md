# solar-orchestrator

Orquestador que hace que **las 4 variantes del Sistema Solar** de `D:\proyectos` se analicen entre sí y generen un plan de mejora compartido, **sin modificar ningún proyecto**.

- `SistemaSolar` — Vanilla JS + Three.js r160 vendado, offline (`server.js` :8080, `app.js` monolítico)
- `SistemaSolarBase` — React 19 + TypeScript + Vite + Vitest, catálogo de 58 cuerpos, specs SDD
- `SistemaSolarBaseLow` — React 18 + TS, enfoque educativo 7–12 años
- `SistemaSolarLow` — React 19 + Three 0.175, misiones, narración en español, eclipses reales

## Uso

```powershell
cd D:\proyectos\solar-orchestrator

# Fase 1: inventario comparativo, sin LLM ni tokens (inmediato)
node orchestrator.mjs inventory

# Fase 2: un agente de lectura por variante + síntesis cruzada
node orchestrator.mjs propose

# Solo regenerar el plan comparativo a partir de los 4 análisis ya guardados
node orchestrator.mjs synthesize

# Forzar nuevo análisis de todas las variantes (ignora informes guardados)
node orchestrator.mjs propose --force
```

`propose` reutiliza los análisis que ya terminaron bien (`code: 0`) y solo repite los que falten; usa `--force` para rehacerlos todos.

## Salidas (`reports/`)

| Archivo | Contenido |
|---|---|
| `inventory.md` | Tabla: ficheros, tamaño, rama, estado git, scripts, dependencias + árbol de directorios de cada proyecto |
| `SistemaSolar.md`, `SistemaSolarBase.md`, `SistemaSolarBaseLow.md`, `SistemaSolarLow.md` | Análisis individual de cada variante: arquitectura, puntos fuertes, faltas, 3 mejoras priorizadas con archivos concretos |
| `comparison-and-proposals.md` | Plan compartido: tabla comparativa, 5 mejoras por impacto/esfuerzo, 3 ideas de colaboración entre variantes, riesgos previos a aplicar cambios |

**Última ejecución completa:** 26/12/2026 — los 4 análisis y el plan final se generaron correctamente.

## Cómo funciona

1. `inventory` recorre las carpetas con `fs` y `git` (sin LLM).
2. `propose` lanza `opencode run` **una vez por proyecto**, con cwd en su carpeta, un prompt de solo-lectura en español y título de sesión descriptivo.
3. `synthesize` lanza un quinto agente coordinador que recibe los 4 análisis y escribe el plan compartido.

### Detalles de Windows aprendidos durante el desarrollo

- El shim `opencode` de npm es un `.cmd`/`.ps1`: `spawn` sin shell da `ENOENT`, y contra el `.cmd` da `EINVAL`. Se llama directamente al `.exe` real: `%APPDATA%\npm\node_modules\opencode-ai\bin\opencode.exe`.
- `opencode run` se queda esperando si stdin queda abierto: se lanza con `stdio: ['ignore', 'pipe', 'pipe']`.
- **Modelo obsoleto en proyectos:** `SistemaSolarBaseLow` y `SistemaSolarLow` tienen en su `opencode.json` un modelo (`strata/qwen4-35b-a3b-compact`) que ya no existe en el proveedor, y `opencode run` falla siempre con *"Unexpected server error"*. El orquestador lo esquiva forzando `--model openrouter/openrouter/free` por encima de la configuración del proyecto, **sin editar los `opencode.json`** de esos proyectos. Si algún día quieres usar el modelo de cada proyecto, quita esa opción en `runAgent` (`orchestrator.mjs`).
- El proveedor gratuito devuelve a veces errores transitorios: `runAgent` reintenta hasta 3 veces con espera progresiva.

## Seguridad

- Los agentes reciben instrucción explícita de **no modificar archivos** y se lanzan **sin** `--auto` (sin auto-aprobación de permisos).
- El orquestador **solo escribe en `reports/`**, nunca dentro de las carpetas de los proyectos.
- Los análisis existentes con éxito no se repiten salvo `--force` (ahorra tokens).

## Personalización

- Lista de proyectos: constante `PROJECTS` al inicio de `orchestrator.mjs`.
- Carpeta de informes: constante `REPORTS`.
- Nombre de modelo forzado: argumentos de `spawn` en `once()`.
- Idioma y límite de palabras de los prompts: cadenas dentro de `propose()` y `synthPrompt()`.
