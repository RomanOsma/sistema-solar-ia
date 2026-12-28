# 🪐 Sistema Solar 3D interactivo

Visualización 3D del sistema solar construida con Three.js (incluido localmente, funciona sin conexión).

> 📖 **¿Llegas aquí por primera vez?** Lee **[`BIBLIA.md`](BIBLIA.md)**: el manual completo del proyecto.
> Explica todos los `.bat` (raíz y `scripts\`), sus opciones y cómo funcionan por dentro, qué contiene cada carpeta
> y archivo (`app.js`, `server.js`, `assets/`, `vendor/`), cómo usar la interfaz, solución de problemas y cómo modificarlo.

## Cómo abrirlo (scripts `.bat`)

### Uso rápido: doble clic

| Script | Qué hace |
|---|---|
| **`inicio.bat`** | **Arranca todo**: verifica Node.js y archivos, lanza el servidor en segundo plano y **abre el navegador**. Si ya estaba arrancado, no lo duplica y abre la web igualmente. |
| **`ver.bat`** | **Vista rápida**: si el servidor ya está encendido, abre la web **al instante** en el navegador (sin repetir comprobaciones); si está parado, lo arranca y abre la web. |
| **`parar.bat`** | **Para todo**: detiene el servidor (sin tocar procesos ajenos), libera el puerto y limpia los ficheros de estado. |
| **`estado.bat`** | Muestra si el servidor está activo, su PID, la URL y desde cuándo. |
| `start.bat` | Alias antiguo: equivale a `inicio.bat`. |

- **Scripts individuales** en la carpeta `scripts\` (también con doble clic):
  `verificar-entorno.bat`, `arrancar-servidor.bat`, `parar-servidor.bat`, `estado-servidor.bat`.
- **Logs y estado** en `logs\` (`server.log`, `server-error.log`, `server.pid`, `url.txt`). Se limpian al parar.
- **Parada segura**: solo detiene procesos `node.exe` ejecutando `server.js` (verificado por PID + endpoint `/__health`).
- **Puerto alternativo**: si el 8080 está ocupado, prueba automáticamente el 8081, 8082… y abre la URL real.
- **Apertura fiable del navegador**: detecta un navegador realmente instalado (usa tu Chrome aunque el registro apunte a otro) y **pone su ventana en primer plano** para que veas el proyecto enseguida (no se queda detrás de otras ventanas).

### Desde consola

```
inicio.bat              arranca todo y abre el navegador
ver.bat                 vista rápida: abre la web ya (o la arranca y abre)
inicio.bat -NoBrowser   arranca sin abrir navegador (útil en pruebas)
inicio.bat -Port 9000   pide un puerto concreto
parar.bat               detiene todo (no abre el navegador)
estado.bat              solo informa del estado (no abre nada salvo -Abrir)
estado.bat -Abrir       muestra el estado y abre el navegador si está activo
```

### Opción manual (sin `.bat`)

```
node server.js
```

Se abrirá automáticamente en `http://localhost:8080` (usa `$env:PORT=8081` para otro puerto).

> ⚠️ No se puede abrir `index.html` con doble clic directamente: los navegadores bloquean
> los módulos ES sobre `file://`. El servidor local es obligatorio.

## Controles

| Acción | Cómo |
|---|---|
| Orbitar la cámara | Arrastrar con el ratón |
| Zoom | Rueda del ratón / pellizcar (táctil) |
| **Seguir un planeta** | Clic sobre el planeta (o sobre su nombre en la lista lateral, o teclas `1`–`8`) |
| **Velocidad del sistema** | Deslizador inferior, teclas `↑`/`↓`, o `Espacio` para pausar |
| Seleccionar cuerpo | Teclas `0` (Sol) … `8` (Neptuno) |
| Dejar de seguir | `Esc` |
| Vista inicial | `R` |
| Órbitas / etiquetas / enanos / Vía Láctea | `O` / `L` / `E` / `G` |
| Tour automático | `T` |
| Ayuda | `?` o `H` |

## Qué incluye

- **Órbitas keplerianas reales**: excentricidad, inclinación y periodos verdaderos
  (Mercurio acelera en su perihelio, Venus gira hacia atrás, Urano rueda tumbado…).
- **Seguimiento de cámara** suave de cualquier planeta; el zoom y la órbita manual siguen funcionando.
- **Control del tiempo**: de pausado a ~0,93 años/s (338 días/s), con fecha de simulación en vivo.
- **Panel de datos en vivo**: distancia actual al Sol y velocidad orbital (ecuación de vis-viva) de cada planeta.
- 5 planetas enanos opcionales, vistas rápidas, tour automático, Saturno con anillos (divisiones de Cassini y Encke),
  la Luna, las lunas galileanas de Júpiter, Titán y Caronte, atmósfera terrestre, cinturón de asteroides
  (2000 instancias), campo de 7000 estrellas, brillo del Sol con *bloom* y etiquetas conmutables.
- Superficies 3D 100 % procedurales (canvas) y recursos locales en `assets/` (fondo de la Vía Láctea y fichas
  ilustrativas opcionales): no se descarga nada de Internet, funciona offline.

## Estructura

```
inicio.bat   arranca todo (entorno + servidor + abrir navegador)
ver.bat      vista rápida: abre la web al instante si ya corre, o la arranca y abre
parar.bat    para todo y libera el puerto
estado.bat   estado del servidor
start.bat    alias de inicio.bat
BIBLIA.md    manual completo (procesos .bat, estructura, uso y desarrollo)
scripts/     .bat individuales + lógica .ps1 (verificar, arrancar, parar, estado)
index.html   interfaz (UI, estilos, import map)
app.js       aplicación Three.js (escena, órbitas, interacción)
server.js    servidor estático sin dependencias (+ /__health)
assets/      imágenes (skybox y fichas de planetas)
vendor/      Three.js r160 + OrbitControls + postprocessing (local)
```

## Notas

- Distancias y tamaños están comprimidos (escala no lineal) para que todo sea visible;
  los periodos, excentricidades e inclinaciones son reales.
- Las posiciones son aproximadas (fases aleatorias), no son efemérides de fecha exacta.