# 📖 BIBLIA DEL PROYECTO — Sistema Solar 3D

> **Manual completo para quien nunca ha visto este proyecto.**
> Aquí está todo: qué es, qué contiene cada carpeta y cada archivo, cómo funcionan todos los procesos `.bat` (y los `.ps1` que hay detrás), cómo se usa la aplicación, cómo está programada la parte 3D y qué hacer cuando algo falla.

---

## Índice

1. [¿Qué es este proyecto? (y puesta en marcha en 30 segundos)](#1-qué-es-este-proyecto-y-puesta-en-marcha-en-30-segundos)
2. [Requisitos e instalación desde cero en un PC nuevo](#2-requisitos-e-instalación-desde-cero-en-un-pc-nuevo)
3. [Todos los procesos `.bat` y cómo usarlos](#3-todos-los-procesos-bat-y-cómo-usarlos)
4. [Qué hay detrás de los `.bat`: los scripts PowerShell (`.ps1`)](#4-qué-hay-detrás-de-los-bat-los-scripts-powershell-ps1)
5. [El servidor (`server.js`) y el ciclo de vida del proceso](#5-el-servidor-serverjs-y-el-ciclo-de-vida-del-proceso)
6. [Inventario completo: qué contiene todo el proyecto](#6-inventario-completo-qué-contiene-todo-el-proyecto)
7. [La aplicación por dentro: `index.html`, `app.js` y `vendor/`](#7-la-aplicación-por-dentro-indexhtml-appjs-y-vendor)
8. [Guía de uso de la aplicación (ratón, paneles y teclado)](#8-guía-de-uso-de-la-aplicación-ratón-paneles-y-teclado)
9. [Solución de problemas (errores típicos y cómo arreglarlos)](#9-solución-de-problemas-errores-típicos-y-cómo-arreglarlos)
10. [Cómo modificar el proyecto sin romperlo (guía para desarrolladores)](#10-cómo-modificar-el-proyecto-sin-romperlo-guía-para-desarrolladores)
11. [Chuleta rápida (resumen imprimible de 1 página)](#11-chuleta-rápida-resumen-imprimible-de-1-página)

---

## 1. ¿Qué es este proyecto? (y puesta en marcha en 30 segundos)

Es una **aplicación web 3D interactiva del Sistema Solar**, escrita en JavaScript con **Three.js (r160)**, totalmente en **español** y pensada para ejecutarse **en local, sin conexión a Internet**.

Incluye:

- El **Sol**, los **8 planetas**, **5 planetas enanos** (Ceres, Plutón, Haumea, Makemake y Eris), **7 lunas** modeladas y un **cinturón de asteroides** de 2.000 rocas.
- **Órbitas keplerianas reales** (excentricidad, inclinación y periodo orbital verdaderos; la excentricidad hace que Mercurio acelere en el perihelio). Las distancias y los tamaños sí están comprimidos para que se vea todo a la vez.
- **Control del tiempo**: pausa, deslizador de velocidad y fecha simulada en vivo.
- **Seguimiento de cámara** de cualquier cuerpo, vistas rápidas (Panorámica, Cenital, Interior, Exterior, Anillos), **tour automático** y **panel de información** con datos en vivo (distancia al Sol y velocidad orbital por la ecuación de vis-viva).
- **Cero dependencias que instalar con `npm`**: Three.js ya viene en la carpeta `vendor/` y las imágenes en `assets/`.

### Puesta en marcha en 30 segundos (para alguien nuevo)

1. Asegúrate de tener **Node.js** instalado (versión LTS, de <https://nodejs.org/>). Para comprobarlo abre `cmd` y escribe `node -v`: debe salir algo como `v22.x.x` o `v26.x.x`.
2. Haz **doble clic en `inicio.bat`** (o en **`ver.bat`**, que es la *vista rápida*: si ya estaba encendido te abre la web casi al instante, y si está apagado lo enciende y te la abre).
   - Se abrirá una ventana negra que comprueba el entorno y lanza el servidor.
   - Al terminar te dirá que está listo y **abrirá tu navegador predeterminado** en `http://localhost:8080` (o el puerto libre que haya cogido), dejando la ventana esperando `Presione una tecla para continuar...`.
3. **Puedes cerrar esa ventana negra con calma**: el servidor sigue funcionando en segundo plano (oculto) y la web sigue abierta en el navegador.
4. Para apagarlo todo, haz **doble clic en `parar.bat`**. Eso sí detiene el servidor y libera el puerto. Cerrar la pestaña del navegador **no** apaga el servidor.

> ⚠️ **Nunca abras `index.html` haciendo doble clic directamente sobre él.** Los navegadores bloquean los módulos ES (`import ...`) cuando se abren con `file://`. Si lo haces, la página mostrará una pantalla negra con el aviso *«Necesitas un servidor local»*. Usa siempre `inicio.bat` (o `node server.js`).

---

## 2. Requisitos e instalación desde cero en un PC nuevo

### 2.1 Qué necesita el PC

| Requisito | Detalle |
|---|---|
| **Sistema operativo** | Windows 10 u 11 (los `.bat` usan `powershell.exe` de Windows PowerShell 5.1, que ya viene instalado de serie). |
| **Node.js** | Cualquier versión moderna (se ha probado con **v26.15.0**; vale LTS 18, 20, 22, 24…). No se usa `npm install` para nada. |
| **PowerShell** | Windows PowerShell 5.1 (incluido en Windows). Los `.bat` lo invocan con `-NoProfile -ExecutionPolicy Bypass`, así que **no hace falta** cambiar la política de ejecución del sistema. |
| **Navegador** | Cualquiera moderno con WebGL y soporte de *import maps*: Chrome, Edge o Firefox actualizados. |
| **Hardware gráfico** | Tarjeta gráfica o gráfica integrada con WebGL y aceleración por hardware activada en el navegador. |
| **Internet** | **Solo** para descargar Node.js la primera vez. La aplicación funciona 100 % sin conexión. |

### 2.2 Cómo copiar el proyecto a otro ordenador

1. Copia la **carpeta entera** (`SistemaSolar` completa, incluyendo `vendor/`, `assets/` y `scripts/`). No hace falta `node_modules` (no existe) ni `logs/` (se crea sola).
2. Puedes ponerla donde quieras: `C:\Users\Ana\Desktop\SistemaSolar`, `D:\proyectos\SistemaSolar`, una carpeta con espacios en el nombre (`D:\Mis Proyectos\Sistema Solar 3D`) o incluso un pendrive.
   - Todos los `.bat` usan `%~dp0` (la ruta de su propia carpeta).
   - Todos los `.ps1` calculan la raíz con `$PSScriptRoot` (`Split-Path -Parent $PSScriptRoot`).
   - `server.js` sirve archivos desde `__dirname`.
   - **Ninguna ruta está escrita a fuego** (salvo la ruta estándar de respaldo de Node `C:\Program Files\nodejs\node.exe` por si `node` no está en el `PATH`).
3. Haz doble clic en `inicio.bat`. La primera vez tarda unos 2–4 segundos.

### 2.3 Qué pasa si Node.js no está en el `PATH`

Los scripts buscan `node.exe` en este orden (`Get-NodeExe` en `scripts\comun.ps1` y `verificar-entorno.ps1`):

1. En el `PATH` (`Get-Command node`).
2. En la ruta típica de instalación en Windows: `C:\Program Files\nodejs\node.exe`.

Si Node se instaló en otro sitio (por ejemplo, mediante `nvm` o `fnm` y solo existe dentro de una sesión concreta), abre la terminal desde esa herramienta o añade su carpeta al `PATH` y vuelve a lanzar `inicio.bat`.

---

## 3. Todos los procesos `.bat` y cómo usarlos

Esta es la parte más importante para el día a día. Hay **5 `.bat` en la raíz** y **4 `.bat` individuales en `scripts\`**.

**Qué hace cada `.bat` al hacer doble clic (resumen rápido):**

| `.bat` | ¿Arranca el servidor si está parado? | ¿Abre la web en el navegador? | Para qué sirve |
|---|:---:|:---:|---|
| **`ver.bat`** | **Sí** (si no, solo verifica lo justo y arranca) | **Siempre (al instante si ya estaba encendido)** | **Vista rápida del resultado** |
| **`inicio.bat`** | **Sí** | **Sí** | Arranque completo y seguro |
| **`start.bat`** | **Sí** | **Sí** | Alias de `inicio.bat` |
| `scripts\arrancar-servidor.bat` | **Sí** | **Sí** | Arranque directo del servidor sin pasar por la verificación previa |
| `estado.bat` / `scripts\estado-servidor.bat` | No | Solo con el parámetro `-Abrir` | Comprobar que está encendido o apagado (ideal para verificar tras `parar.bat`) |
| `scripts\verificar-entorno.bat` | No | No | Diagnosticar Node.js y archivos sin arrancar |
| `parar.bat` / `scripts\parar-servidor.bat` | **Lo detiene** | **No** (abriría una página muerta) | Apagar todo y liberar el puerto |

### 3.1 Cómo funciona la arquitectura de arranque/parada (visión general)

Ningún `.bat` hace el trabajo sucio directamente: todos son **lanzadores finos** que llaman a PowerShell.

```
[inicio.bat]  ──┬─► powershell ... verificar-entorno.ps1   (Paso 1: ¿está todo y hay Node?)
                └─► powershell ... arrancar-servidor.ps1   (Paso 2: lanza node.exe oculto)
                                                          │
                                                          ▼
                                        ┌──────────────────────────────────┐
                                        │  node.exe server.js  (oculto)    │
                                        │  Escucha en http://localhost:... │
                                        │  Responde /__health              │
                                        └──────────────────────────────────┘
                                                          │
                                    escribe/lee           ▼
                                        ┌──────────────────────────────────┐
                                        │ logs\server.pid   (PID del proc.)│
                                        │ logs\url.txt      (URL real)     │
                                        │ logs\server.log   (salida)       │
                                        │ logs\server-error.log (errores)  │
                                        └──────────────────────────────────┘
                                                          ▲
[parar.bat]   ────► powershell ... parar-servidor.ps1 ────┘ (verifica, mata solo
                                                           los PID de este proyecto,
                                                           limpia pid/url)

[estado.bat]  ────► powershell ... estado-servidor.ps1   (busca instancias vivas
                                                          y muestra URL, PID y fecha)

[ver.bat]     ────► scripts\ver-servidor.ps1 (VISTA RÁPIDA)
                     ├─ ¿Ya está encendido? → NO repite verificación: abre la URL al instante
                     └─ ¿Está parado? → verificar-entorno.ps1 + arrancar-servidor.ps1 (abre navegador)
```

> 🌐 **Apertura en el navegador (todas las rutas que abren la web):** usan `Open-SolarBrowser` (de `scripts\comun.ps1`), diseñada para que **la página se vea de verdad en pantalla** y no se quede en segundo plano:
> 1. **`Get-RealBrowserExe`** localiza un navegador **realmente instalado**: primero revisa el navegador predeterminado de Windows (`UserChoice`), pero **comprueba en el registro que su ejecutable `.exe` existe en disco** (esto evita fallos como el de un `MSEdgeHTM` registrado cuando Edge ya no está instalado). Si el predeterminado está roto, busca por orden los navegadores instalados: **Chrome**, Edge, Brave y Firefox (`App Paths` y carpetas de `Program Files`).
> 2. Lanza el `.exe` del navegador directamente con la URL (si esto falla, prueba `Start-Process <url>`, `explorer.exe` y `rundll32.exe` en cadena).
> 3. **`Invoke-ForegroundWindow`** espera unos segundos a que aparezca la ventana con título `Sistema Solar 3D` y la **trae al primer plano de la pantalla** (`SetForegroundWindow` + `AttachThreadInput` + `ShowWindow(SW_RESTORE)`), por si estaba minimizada, detrás de otras ventanas o bloqueada por el *foreground lock* de Windows. Así no se queda escondida como pestaña de fondo detrás de YouTube u otra ventana.
> 4. Si ningún método abriera nada, imprime la URL en consola y **la copia al portapapeles** para pegarla con `Ctrl+V`.
>
> Con `-NoBrowser` se omite todo esto y solo queda el servidor arrancado.

**Qué hace siempre un `.bat` envoltorio:**

- `@echo off` y `chcp 65001 >nul` para que la consola muestre bien los acentos que imprime PowerShell.
- `title ...` para que la ventana diga qué está pasando.
- `cd /d "%~dp0"` (los de la raíz) para situarse en la carpeta del proyecto aunque lo hayas lanzado desde otro sitio.
- Llama a `powershell -NoProfile -ExecutionPolicy Bypass -File "..."` con los argumentos `%*` cuando corresponda.
- Mira `ERRORLEVEL` para saber si fue bien (`0`) o mal (`≠ 0`).
- Termina con **`pause`** (`Presione una tecla para continuar...`) para que la ventana **no desaparezca de golpe** cuando se hace doble clic.

> 💡 **Consecuencia importante de que el servidor vaya oculto en segundo plano:**
> - La ventana de `inicio.bat` se puede cerrar (pulsando una tecla o con la X) **sin apagar el servidor**.
> - Cerrar la pestaña del navegador **tampoco apaga el servidor**.
> - **La única forma limpia de apagarlo** (cuando se arrancó con `.bat`) es `parar.bat` / `parar-servidor.bat` (o cerrar sesión/apagar el PC).
> - `Ctrl+C` **solo** funciona si arrancaste el servidor manualmente en primer plano con `node server.js`.

---

### 3.2 Los `.bat` de la raíz (uso diario)

#### A) `inicio.bat` — El botón de encendido principal ⭐

**Qué hace, paso a paso:**

1. **Paso 1 de 2 — Verificar entorno**: ejecuta `scripts\verificar-entorno.ps1`.
   - Si falta Node.js o falta algún archivo obligatorio → salta a `:error_entorno`, muestra qué falló y termina con **código 1**. **No intenta arrancar** el servidor.
2. **Paso 2 de 2 — Iniciar servidor web**: ejecuta `scripts\arrancar-servidor.ps1` pasándole los argumentos que le hayas dado (`%*`).
   - Si ya hay una instancia del proyecto en ejecución, **no crea otra**: reutiliza la que ya corre, actualiza `logs\server.pid` y `logs\url.txt` y abre esa URL en el navegador (salvo que uses `-NoBrowser`). Es **idempotente**.
   - Si no hay ninguna, lanza `node.exe server.js` en una ventana oculta con `SOLAR_NO_OPEN=1` y `SOLAR_URL_FILE=logs\url.txt`.
   - Espera hasta **12 segundos** (40 intentos × 300 ms) a que `server.js` escriba `logs\url.txt` y responda correctamente en `/__health`.
   - Si todo va bien, escribe la URL confirmada en `logs\url.txt`, **abre el navegador por defecto** en esa URL y termina con **código 0**.
   - Si el servidor no llega a responder, muestra el contenido de `logs\server-error.log` si lo hay, mata el proceso que hubiera lanzado, borra `server.pid` y termina con **código 1**.

**Parámetros que acepta** (desde consola, no al hacer doble clic):

| Comando | Efecto |
|---|---|
| `inicio.bat` | Verifica, arranca en el puerto 8080 (o el siguiente libre) y abre el navegador. |
| `inicio.bat -NoBrowser` | Igual, pero **no abre el navegador** (útil para pruebas o servidores sin pantalla). |
| `inicio.bat -Port 9000` | Pide empezar a escuchar en el **puerto 9000** (si está ocupado, salta al 9001…). |
| `inicio.bat -Port 9000 -NoBrowser` | Se pueden combinar. |

**Códigos de salida (`ERRORLEVEL`):**
- `0`: todo arrancado (o ya estaba arrancado).
- `1`: falló la verificación del entorno (`error_entorno`) o el servidor no respondió a tiempo (`error_arranque`). Revisa la salida de pantalla y `logs\server-error.log`.

---

#### B) `parar.bat` — El botón de apagar todo ⭐

**Qué hace:**

Llama a `scripts\parar-servidor.ps1`, que hace una **parada segura en varias capas** (no es un `taskkill` a lo bruto):

1. Reúne **PID candidatos** de dos fuentes: el fichero `logs\server.pid` y las instancias vivas que encuentra consultando `/__health`.
2. Para cada PID candidato, consulta `Win32_Process` y **solo ejecuta `Stop-Process -Force` si se cumplen DOS condiciones a la vez**:
   - `Name` es exactamente `node.exe`.
   - `CommandLine` contiene `server.js`.
   - Si el PID existe pero no cumple eso (por ejemplo, Windows reutilizó el PID para otro programa), imprime un aviso amarillo: `PID ... existe pero no parece el servidor; no se toca.` y **lo respeta**.
3. Espera 600 ms y hace una **segunda pasada** buscando en red por si quedaba alguna instancia adicional respondiendo en `/__health`.
4. Borra los ficheros de estado `logs\server.pid` y `logs\url.txt` (**conserva** `server.log` y `server-error.log` para que puedas revisarlos).
5. Comprueba por última vez que no queda **ninguna** instancia respondiendo en `/__health`.

**Resultados y códigos de salida:**
- No había nada corriendo → imprime `No habia ningun servidor del proyecto en ejecucion.` y termina con **`0`**. (Se puede ejecutar las veces que quieras, es seguro.)
- Había servidor(es) y se detuvieron → imprime cuántos procesos detuvo y termina con **`0`**.
- Queda algún proceso respondiendo que no se pudo detener → aviso en amarillo y código **`1`**.

> 🛡️ **Por qué es seguro:** nunca ejecuta `taskkill /IM node.exe /F`. Si en tu PC hay otro proyecto Node.js corriendo (una API, Vite, un chatbot…), **no lo toca**.

---

#### C) `estado.bat` — Ver si está encendido

Llama a `scripts\estado-servidor.ps1`.

- **Si está en ejecución** (verde):
  ```
  Estado: EN EJECUCION
  URL:   http://localhost:8080
  PID:   12345
  Desde: 28/12/2026 10:15:30
  ```
  Si hubiera más de una instancia nuestra corriendo en puertos distintos, las lista todas.
- **Si está detenido** (amarillo):
  ```
  Estado: DETENIDO
  Para iniciarlo haz doble clic en inicio.bat
  ```

**Parámetro:**
- `estado.bat -Abrir` → además de mostrar el estado, **abre en el navegador** la URL de la primera instancia encontrada (si no está corriendo, no abre nada).

**Código de salida:** siempre `0` (es un comando informativo).

---

#### D) `start.bat` — Alias de compatibilidad

Contenido real: llama a `call "%~dp0inicio.bat" %*` y devuelve su mismo código de salida.

- Existe para no romper costumbres o documentación antigua que hablaba de `start.bat`.
- Hace **exactamente lo mismo que `inicio.bat`** (acepta `-NoBrowser` y `-Port`).

---

#### E) `ver.bat` — Vista rápida para ver el resultado ya ⭐ (NUEVO)

Llamada a `scripts\ver-servidor.ps1`. Está pensado para cuando solo quieres **hacer doble clic y ver el Sistema Solar 3D en el navegador cuanto antes**.

- **Si el proyecto ya está arrancado** (camino rápido):
  - No vuelve a verificar entorno ni espera tiempos de arranque.
  - Detecta la instancia viva (`Find-SolarInstances`), sincroniza `logs\server.pid` y `logs\url.txt` y abre su URL **inmediatamente** en el navegador (en un par de segundos).
  - No duplica procesos ni pestañas del servidor: simplemente abre la web en el navegador.
- **Si el servidor está parado**:
  - Ejecuta `verificar-entorno.ps1` y después `arrancar-servidor.ps1` (lo mismo que `inicio.bat`), arranca el servidor oculto y abre la URL en el navegador.

**Parámetros (opcionales, desde consola):**
- `ver.bat` → arranca si hace falta y abre el navegador.
- `ver.bat -Port 9000` → si está parado, arranca pidiendo el puerto 9000 (si ya corría, simplemente abre la instancia que ya existe).
- `ver.bat -NoBrowser` → asegura que el servidor queda arrancado pero **sin** abrir el navegador (útil para pruebas).

**Códigos de salida:** `0` si quedó arrancado (y se intentó abrir la web) y `1` si falló la verificación o el arranque.

---

### 3.3 Los `.bat` individuales de `scripts\` (por piezas)

Están pensados para ejecutarse **por separado**, también con doble clic. Los 4 terminan con `pause` y no se quedan colgados aunque falte algo.

| Archivo | Qué hace | Parámetros | Código de salida |
|---|---|---|---|
| `scripts\verificar-entorno.bat` | Solo comprueba Node.js y los archivos del proyecto. **No arranca ni para nada.** Ideal para diagnosticar un PC nuevo. | Ninguno útil (ignora lo extra). | `0` si todo obligatorio existe; `1` si falta algo. |
| `scripts\arrancar-servidor.bat` | Arranca **solo el servidor** y **abre el navegador** (o reutiliza el que ya corre y abre su web), **sin pasar por la verificación de entorno previa**. | `-Port <n>`, `-NoBrowser` | `0` OK / ya activo; `1` si no encuentra Node o no responde. |
| `scripts\parar-servidor.bat` | Para el servidor con la **misma lógica segura** que `parar.bat` (misma función `.ps1`, solo cambia la cabecera impresa). | No usa argumentos | `0` todo parado; `1` algo sigue vivo. |
| `scripts\estado-servidor.bat` | Igual que `estado.bat`. | `-Abrir` | Siempre `0`. |

**¿Cuándo usar los de `scripts\` en vez de los de la raíz?**
- Para probar un fallo de entorno sin esperar a arranques: `verificar-entorno.bat`.
- Cuando sabes que Node está bien y solo quieres relanzar rápido el servidor: `arrancar-servidor.bat`.
- Funcionan desde cualquier carpeta actual: aunque no hacen `cd /d`, usan `%~dp0` y PowerShell pasa `-WorkingDirectory $script:ProjectRoot` a `node.exe`, y `server.js` usa `__dirname` como raíz estática.

---

### 3.4 Ejemplos reales de uso desde consola (CMD o PowerShell)

```bat
REM --- Uso normal (CMD) ---
cd /d D:\proyectos\SistemaSolar
ver.bat                 REM vista rápida: abre la web (y arranca si hace falta)
inicio.bat
estado.bat
estado.bat -Abrir
parar.bat

REM --- Arranque limpio sin abrir navegador y comprobar código de error ---
cmd /c "inicio.bat -NoBrowser < NUL"
echo Codigo de salida: %ERRORLEVEL%
```

Trucos para quien lo quiera automatizar (scripts, pruebas, integración continua):

- **`< NUL`** al final dentro de `cmd /c "..."` hace que el `pause` final no se quede esperando una tecla. Indispensable si llamas a estos `.bat` desde otro script sin intervención humana.
- **Desde PowerShell 5.1** no existe el operador `<` nativo: usa siempre `cmd /c "inicio.bat -NoBrowser < NUL"` tal cual.
- **Llamar directamente al `.ps1`** (sin `pause`, ideal para tareas programadas):
  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File ".\scripts\arrancar-servidor.ps1" -Port 9000 -NoBrowser
  ```

### 3.5 Alternativas sin `.bat` (manuales o `npm`)

| Comando | Comportamiento |
|---|---|
| `node server.js` | Arranca **en primer plano** en esta consola. Abre el navegador solo. Para pararlo: **`Ctrl+C`** en esta consola. |
| `$env:PORT=8081; node server.js` (PowerShell) | Lo mismo pero en el puerto 8081 inicial. |
| `npm start` | Equivale exactamente a `node server.js` (primer plano, abre navegador). |
| `npm run inicio` | Lanza `inicio.bat` (en segundo plano y abre navegador). |
| `npm run ver` | Lanza `ver.bat` (vista rápida: abre la web al momento). |
| `npm run parar` | Lanza `parar.bat`. |

---

## 4. Qué hay detrás de los `.bat`: los scripts PowerShell (`.ps1`)

En la carpeta `scripts\` hay **6 archivos `.ps1`**. Los `.bat` los llaman, pero conviene conocerlos para entender el sistema o modificarlo. (Nota: `ver-servidor.ps1` no tiene un `.bat` dentro de `scripts\`; se llama desde **`ver.bat` en la raíz**.)

> ⚠️ No hagas doble clic en un `.ps1` directamente: Windows suele abrirlo con el Bloc de notas, y si lo ejecutas con clic derecho puede quedarse la ventana abierta o cerrarse sin ver nada por falta de `pause` y política de ejecución. Usa siempre sus `.bat` correspondientes.

### 4.1 `scripts\verificar-entorno.ps1`

Devuelve `0` o `1` y clasifica lo que revisa en **obligatorio** (si falta → `ERROR`, bloquea el arranque) y **opcional** (si falta → `AVISO` en amarillo, pero deja arrancar).

- **Comprobación 1/2 — Node.js:** busca `node.exe`, ejecuta `node --version` y muestra ruta y versión.
- **Comprobación 2/2 — Archivos obligatorios** (7):
  - `server.js`
  - `index.html`
  - `app.js`
  - `package.json`
  - `vendor\build\three.module.js`
  - `vendor\examples\jsm\controls\OrbitControls.js`
  - `vendor\examples\jsm\postprocessing\EffectComposer.js`
- **Archivos opcionales** (solo avisan si faltan):
  - `assets\skybox_via_lactea.png` (el cielo seguirá mostrando sus 7.000 estrellas de puntos, aunque sin el fondo fotográfico de la Vía Láctea).
  - `assets\cards` (las fichas simplemente no mostrarán imagen superior, gracias a `onerror="this.remove()"`).
- Recuerda en pantalla que **no hay dependencias npm**.

### 4.2 `scripts\comun.ps1` (librería compartida)

No se ejecuta sola: la cargan con `. (Join-Path $PSScriptRoot 'comun.ps1')` los scripts de arranque, parada y estado. Define:

- **Variables globales de script**:
  - `$script:ProjectRoot`: carpeta padre de `scripts\`.
  - `$script:LogsDir`: `<raíz>\logs`.
  - `$script:PidFile`: `<raíz>\logs\server.pid`.
  - `$script:UrlFile`: `<raíz>\logs\url.txt`.
- **`Get-NodeExe`**: localiza `node.exe` en `PATH` o en `C:\Program Files\nodejs\node.exe`.
- **`Get-RealBrowserExe`**: devuelve la ruta de un navegador realmente instalado en el equipo. Comprueba primero el `ProgId` de `UserChoice` verificando que su `shell\open\command` apunta a un `.exe` que existe (`Test-Path`), y si no existe busca en `App Paths` y rutas estándar (Chrome → Edge → Brave → Firefox). Devuelve `$null` si no encuentra ninguno.
- **`Invoke-ForegroundWindow -BrowserExe <ruta>`**: compila una vez la clase C# `SolarWindowFocus` (P/Invoke a `user32.dll`) y, haciendo sondeo cada 300 ms durante un máximo de 6 s, localiza una ventana visible del navegador cuyo título contiene `Sistema Solar 3D` (o su `MainWindowHandle` como respaldo) y la trae al primer plano con `AttachThreadInput` + `ShowWindow(SW_RESTORE)` + `SetForegroundWindow`.
- **`Open-SolarBrowser -Url <url>`**: coordina las dos anteriores y la cadena de respaldos (`Start-Process` → `explorer.exe` → `rundll32.exe` → `Set-Clipboard`). La usan `arrancar-servidor.ps1`, `estado-servidor.ps1` (con `-Abrir`) y `ver-servidor.ps1`.
- **`Test-HealthEndpoint -Url <url>`**: hace `GET <url>/__health` con timeout de 2 segundos y **solo** la reconoce como nuestra si el JSON cumple `ok -eq $true` y `name -eq 'sistema-solar-3d'`. Devuelve un objeto `{ pid, port, url }` o `$null`.
- **`Find-SolarInstances`**: busca todas las instancias vivas de nuestro proyecto sin hacer escaneos lentos de puertos cerrados:
  1. Mira qué puertos TCP están en estado `Listen` **entre 8080 y 8105** (`Get-NetTCPConnection`).
  2. Añade el puerto guardado en `logs\url.txt` si existe (por si se lanzó con un `-Port` alto, como 9000).
  3. A los puertos candidatos les pregunta `/__health` y deduplica por PID.
  4. Además, si existe `logs\server.pid`, comprueba con `Win32_Process` que ese PID sigue siendo un `node.exe ... server.js` y consulta en qué puertos locales escucha (`OwningProcess`), por si escapó del rango 8080–8105 y no había `url.txt`.

### 4.3 `scripts\arrancar-servidor.ps1`

- Parámetros: `[int]$Port = 8080` y `[switch]$NoBrowser`.
- Crea `logs\` si no existe.
- Antes de lanzar nada ejecuta `Find-SolarInstances`: si ya hay una viva, **la reutiliza** (escribe su PID en `server.pid`, su URL en `url.txt`, abre navegador si toca y sale con `0`).
- Configura en su entorno las variables `PORT`, `SOLAR_NO_OPEN='1'` y `SOLAR_URL_FILE`.
- Lanza con `Start-Process ... -WindowStyle Hidden -RedirectStandardOutput logs\server.log -RedirectStandardError logs\server-error.log -PassThru`.
  - **Detalle**: `-RedirectStandardOutput` **sobrescribe** el log en cada arranque nuevo (no lo va acumulando eternamente). Los logs que ves corresponden al **último** arranque realizado.
- Guarda el PID y espera activamente hasta 12 segundos a que `/__health` responda. Limpia todo si falla.

### 4.4 `scripts\parar-servidor.ps1` y `scripts\estado-servidor.ps1`

Explicados en detalle en las secciones de `parar.bat` (3.2.B) y `estado.bat` (3.2.C) respectivamente, ya que son exactamente los mismos scripts.

### 4.5 `scripts\ver-servidor.ps1`

Es el motor de **`ver.bat`** (raíz), explicado en la sección 3.2.E. Comprueba primero `Find-SolarInstances`: si ya hay algo vivo sale enseguida abriendo la URL; si no, invoca en procesos PowerShell hijos separados (para que sus `exit` no corten el flujo) a `verificar-entorno.ps1` y `arrancar-servidor.ps1`, propagando su `$LASTEXITCODE`.

---

## 5. El servidor (`server.js`) y el ciclo de vida del proceso

`server.js` (~80 líneas) es un servidor HTTP estático escrito únicamente con módulos nativos de Node (`http`, `fs`, `path`). No usa Express ni ningún paquete externo.

### 5.1 Qué hace exactamente

1. **Puerto inicial**: toma `process.env.PORT` (convertido a número) o `8080` por defecto. Guarda ese como `basePort`.
2. **Endpoint de salud `GET /__health`**: responde `200` con JSON:
   ```json
   { "ok": true, "name": "sistema-solar-3d", "pid": 29264, "port": 8081 }
   ```
   Es la "huella dactilar" que usan los scripts para distinguir nuestro servidor de cualquier otro programa.
3. **Servicio de archivos estáticos**:
   - `/` sirve `/index.html`.
   - Decodifica la URL (`decodeURIComponent`), ignora la query (`?...`) y normaliza la ruta.
   - **Protección contra salto de directorio (`../`)**: si la ruta resultante no empieza por la carpeta del proyecto (`root`), devuelve **`403 Prohibido`**.
   - Si el archivo no existe o no se puede leer → **`404 No encontrado`**.
   - Tipos MIME incluidos: `.html`, `.js`, `.mjs` (`text/javascript; charset=utf-8`, clave para los módulos ES), `.css`, `.json`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`, `.ico` (y cualquier otro como `application/octet-stream`).
   - Cabecera **`Cache-Control: no-cache`**: cada recarga (F5) pide la versión nueva a disco, lo que facilita modificar `app.js` o `index.html` sin pelearte con la caché del navegador.
4. **Salto automático de puerto (`EADDRINUSE`)**:
   - Si el puerto está ocupado, incrementa `currentPort++` y vuelve a intentar `server.listen`, hasta **20 saltos** por encima del puerto inicial (p. ej. 8080 → 8100 como máximo).
   - Si tras 20 saltos sigue ocupado o hay otro error grave, escribe el error en stderr y sale con código `1`.
5. **Al empezar a escuchar**:
   - Imprime la URL, el PID y el puerto en consola (que van a `logs\server.log` cuando se lanza desde `.bat`).
   - Si existe la variable de entorno `SOLAR_URL_FILE`, escribe ahí la URL final real (por ejemplo `http://localhost:8081` si saltó desde el 8080). Es el mecanismo por el que `arrancar-servidor.ps1` se entera del puerto elegido.
   - Salvo que `SOLAR_NO_OPEN` valga `'1'`, abre el navegador por defecto (`start "" "<url>"` en Windows, `open` en macOS, `xdg-open` en Linux). Si el `start` de Windows devuelve error, reintenta automáticamente con `explorer "<url>"`. (Cuando arrancas desde `.bat`, `SOLAR_NO_OPEN='1'` y el que abre la web es PowerShell mediante `Open-SolarBrowser`.)

### 5.2 Variables de entorno reconocidas por `server.js`

| Variable | Valor por defecto | Para qué sirve |
|---|---|---|
| `PORT` | `8080` | Puerto inicial donde intentar escuchar. |
| `SOLAR_NO_OPEN` | *(vacío)* | Si vale exactamente `'1'`, **no abre el navegador** al arrancar. |
| `SOLAR_URL_FILE` | *(vacío)* | Ruta de un archivo donde escribir la URL final (`http://localhost:PUERTO`). |

### 5.3 Mapa de vida de un proceso (qué esperar en cada situación)

| Cómo lo arrancaste | ¿Ventana visible del servidor? | ¿Cómo se apaga? | ¿Qué pasa al cerrar el navegador? |
|---|---|---|---|
| `inicio.bat`, `ver.bat` (o `start.bat`, `arrancar-servidor.bat`) | No, corre oculto en segundo plano | `parar.bat` (o `parar-servidor.bat`) | Nada: el servidor sigue vivo |
| `node server.js` / `npm start` | Sí, ocupa la consola actual | `Ctrl+C` en esa consola (o `parar.bat` desde otra) | Nada: el servidor sigue vivo hasta `Ctrl+C` |
| Cerrar la ventana negra de `inicio.bat` | — | **No lo apaga**, solo cierra la consola de estado | — |

---

## 6. Inventario completo: qué contiene todo el proyecto

### 6.1 Árbol de carpetas completo

```
SistemaSolar/
│
├── inicio.bat                 ← ARRANQUE PRINCIPAL (verifica + arranca + abre navegador)
├── ver.bat                    ← VISTA RÁPIDA (abre la web ya si corre, o arranca y abre)
├── parar.bat                  ← PARADA PRINCIPAL (detiene solo este proyecto y limpia)
├── estado.bat                 ← Estado del servidor (solo informa; abre web con -Abrir)
├── start.bat                  ← Alias de inicio.bat
│
├── index.html                 ← Página, estilos CSS, paneles HTML e import map
├── app.js                     ← Toda la lógica 3D, física orbital e interfaz (~1.015 líneas)
├── server.js                  ← Servidor web estático local sin dependencias (+ /__health)
├── package.json               ← Metadatos y scripts npm (sin dependencies)
├── README.md                  ← Documentación rápida de entrada
├── BIBLIA.md                  ← ESTE ARCHIVO (manual completo del proyecto)
├── .gitignore                 ← Ignora node_modules/, logs/ y .DS_Store en Git
│
├── assets/                    ← Imágenes locales (opcionales, la app funciona sin ellas)
│   ├── skybox_via_lactea.png      Fondo panorámico de la Vía Láctea (~2,1 MB)
│   └── cards/                     Ilustraciones para el panel de información (solo 4)
│       ├── sol.png                (~1,0 MB)
│       ├── tierra.png             (~1,1 MB)
│       ├── marte.png              (~0,9 MB)
│       └── jupiter.png            (~1,1 MB)
│
├── scripts/                   ← Motor de los procesos .bat
│   ├── verificar-entorno.bat      Envoltorio individual (.bat) ─┐
│   ├── arrancar-servidor.bat      Envoltorio individual (.bat)  │
│   ├── parar-servidor.bat         Envoltorio individual (.bat)  │
│   ├── estado-servidor.bat        Envoltorio individual (.bat) ─┘
│   ├── verificar-entorno.ps1      Lógica PowerShell de verificación
│   ├── arrancar-servidor.ps1      Lógica PowerShell de arranque en segundo plano
│   ├── parar-servidor.ps1         Lógica PowerShell de parada segura
│   ├── estado-servidor.ps1        Lógica PowerShell de consulta de estado
│   ├── ver-servidor.ps1           Lógica de ver.bat (vista rápida; sin .bat en scripts\)
│   └── comun.ps1                  Funciones compartidas (incl. Open-SolarBrowser)
│
├── vendor/                    ← Three.js r160 local (11 archivos, ~1,3 MB en total)
│   ├── build/
│   │   └── three.module.js        Núcleo de Three.js (r160)
│   └── examples/jsm/
│       ├── controls/
│       │   └── OrbitControls.js   Cámara orbital con ratón (rotar, zoom, paneo)
│       ├── postprocessing/
│       │   ├── EffectComposer.js  Pipeline de postprocesado
│       │   ├── Pass.js            Clase base de pasadas de render
│       │   ├── MaskPass.js         Pasada de máscara (dependencia interna de EffectComposer)
│       │   ├── RenderPass.js      Pasada que renderiza la escena
│       │   ├── ShaderPass.js      Pasada genérica basada en shaders
│       │   └── UnrealBloomPass.js Efecto de resplandor (bloom) del Sol y brillos
│       └── shaders/
│           ├── CopyShader.js                  Shader de copia (lo usa EffectComposer)
│           └── LuminosityHighPassShader.js    Filtro de brillo alto (lo usa UnrealBloomPass)
│
└── logs/                      ← Se crea automáticamente al arrancar (NO está en Git)
    ├── server.log                 Salida estándar del último arranque (URL, PID, puerto)
    ├── server-error.log           Errores del último arranque (vacío = sin errores)
    ├── server.pid                 PID del proceso (solo existe mientras está arrancado)
    └── url.txt                    URL real confirmada (solo existe mientras está arrancado)
```

### 6.2 Tabla resumen: qué es imprescindible y qué pasa si falta

| Elemento | ¿Obligatorio? | Si lo borras o falta… |
|---|---|---|
| `server.js` | **Sí** | No hay servidor local; `verificar-entorno` falla y `inicio.bat` se detiene con código 1. |
| `index.html` | **Sí** | La raíz `/` dará `404`. El verificador bloquea el arranque. |
| `app.js` | **Sí** | La web carga el HTML pero sale la pantalla de aviso *«Necesitas un servidor local»* (porque `window.__solarAppStarted` nunca se activa). El verificador bloquea el arranque. |
| `package.json` | **Sí** (según verificador) | `verificar-entorno` lo marca como obligatorio y bloquea el arranque aunque `node server.js` funcionaría sin él. |
| `vendor/` completo | **Sí** | Sin Three.js o sus addons el módulo `app.js` falla al importar y sale la pantalla de aviso. Los 3 archivos clave del verificador bloquean el arranque si faltan (ojo: los otros 8 de `vendor/` también son necesarios en ejecución porque `EffectComposer` y `UnrealBloomPass` los importan internamente). |
| Node.js | **Sí** | No se puede arrancar. `verificar-entorno` lo indica con instrucciones. |
| `scripts/` y los `.bat` | No para la web en sí, **sí** para el arranque cómodo | Siempre puedes arrancar manualmente con `node server.js`. |
| `assets/skybox_via_lactea.png` | **No** (opcional) | El espacio se ve negro con las 7.000 estrellas de puntos, pero todo lo demás funciona. `verificar-entorno` solo da un AVISO. |
| `assets/cards/*.png` | **No** (opcional) | Los paneles de Sol, Tierra, Marte y Júpiter no muestran la foto de cabecera (`onerror` elimina la etiqueta `<img>`). No afecta a los planetas 3D. |
| `logs/` | No (se recrea solo) | Se vuelve a crear en el siguiente `inicio.bat`. Borrarla con el servidor parado es totalmente seguro. |
| `README.md`, `BIBLIA.md` | No | Documentación; la app no las lee. |

> 📌 **Aclaración importante sobre las texturas:** las superficies de los planetas y del Sol en 3D **no usan los PNG de `assets/`**, se dibujan por código en un `<canvas>` al arrancar (*texturas procedurales* con semilla). Los PNG de `assets/` solo se usan para **el cielo de fondo (Vía Láctea)** y **las fotos ilustrativas de 4 fichas** del panel derecho.

---

## 7. La aplicación por dentro: `index.html`, `app.js` y `vendor/`

### 7.1 Cómo se cargan los módulos (`importmap` en `index.html`)

`index.html` declara este mapa de importación antes de cargar `app.js`:

```json
{
  "imports": {
    "three": "./vendor/build/three.module.js",
    "three/addons/": "./vendor/examples/jsm/"
  }
}
```

Por eso en `app.js` se puede escribir:

```js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
```

y el navegador los resuelve apuntando a `vendor/` sin necesidad de Node, bundlers (Vite/Webpack) ni CDN. Por eso el proyecto no necesita compilación.

### 7.2 Estructura de `index.html` (interfaz y estilos)

Toda la interfaz flota sobre un contenedor a pantalla completa (`#scene-container`) con paneles semitransparentes y desenfoque (`backdrop-filter: blur(12px)`), estilo *glassmorphism* oscuro:

| ID del elemento | Posición | Contenido / función |
|---|---|---|
| `#scene-container` | Fijo, toda la pantalla | Donde `app.js` inserta el `<canvas>` de WebGL. |
| `#titlebar` | Arriba izquierda | Título «Sistema Solar 3D» y miniayuda de ratón. |
| `#sidebar` | Izquierda (debajo del título) | Lista de botones generada por `app.js`: Sol, los 8 planetas, separador «Planetas enanos» y los 5 enanos. Scroll vertical si no caben. |
| `#views-bar` | Arriba centrado | Botones de vistas rápidas (`data-view`): `panoramica` 🌌, `cenital` 🧭, `interior` 🪨, `exterior` 🪐, `saturno` 💫, separador y botón `#btn-tour` ▶ Tour. |
| `#controls` | Abajo centrado | Barra principal de control (ver desglose abajo). |
| `#info` | Arriba derecha | Panel de información del cuerpo seleccionado (oculto con `.hidden` hasta que eliges uno). |
| `#help-backdrop` + `#help-modal` | Centrado modal | Ventana «Controles y atajos» con tabla de teclas. |

**Desglose de la barra inferior `#controls` (IDs que `app.js` espera encontrar):**
- `#btn-pause` (⏸ / ▶)
- `#speed` (`<input type="range" min="0" max="100" value="35" step="1">`) y su etiqueta `#speed-val`
- `#date` (fecha simulada) y `#btn-today` (📅 Hoy)
- Casillas `.toggle`: `#tgl-orbits` (Órbitas), `#tgl-labels` (Etiquetas), `#tgl-dwarfs` (Enanos), `#tgl-skybox` (Vía Láctea) — las cuatro vienen marcadas por defecto.
- `#btn-reset` (🎥 Vista inicial) y `#btn-help` (?).

Al final del `<body>` hay además un pequeño `<script>` clásico que espera 1,2 segundos tras `load` y comprueba `window.__solarAppStarted`. Si sigue sin existir (porque abriste con `file://` o `app.js` falló al cargar), inyecta el aviso a pantalla completa de *«Necesitas un servidor local»*.

### 7.3 Mapa de `app.js` (cómo está organizado el código)

`app.js` tiene unas **1.015 líneas** ordenadas en bloques comentados. Este es el mapa para encontrar cualquier cosa rápido:

#### 1) Escalas de visualización (líneas 14–19)
- `AU_KM = 149.6` (millones de km en 1 Unidad Astronómica, para mostrar distancias).
- Distancia de órbita a unidades de escena: `distScale(a) = 18 * a^0.55` (escala no lineal: comprime mucho a los gigantes exteriores para que quepan en pantalla).
- Radio del planeta a unidades de escena: `radScale(R) = 1.6 * R^0.4` (`R` son radios terrestres).
- Radio del Sol en escena: constante `SUN_R = 7` (no está a escala respecto a la Tierra —la Tierra mide 1,6 en escena—, para no tapar toda la pantalla).

Valores reales resultantes en la escena:

| Cuerpo | Semieje mayor real (`a` en UA) | Radio orbital aprox. en escena | Radio 3D en escena |
|---|---:|---:|---:|
| Mercurio | 0,387 | 10,7 | 1,09 |
| Venus | 0,723 | 15,1 | 1,57 |
| Tierra | 1,000 | 18,0 | 1,60 |
| Marte | 1,524 | 22,7 | 1,24 |
| Ceres | 2,77 | 31,5 | 0,56 |
| Júpiter | 5,203 | 44,6 | 4,21 |
| Saturno | 9,537 | 62,2 | 3,93 |
| Urano | 19,19 | 91,4 | 2,79 |
| Neptuno | 30,07 | 117,0 | 2,75 |
| Plutón | 39,48 | 135,9 | 0,82 |
| Eris | 67,78 | 183,0 | 0,81 |

*(Nota: como la órbita es elíptica, el radio orbital varía entre `aD*(1-e)` en perihelio y `aD*(1+e)` en afelio; la tabla da el orden de magnitud de `aD`.)*

#### 2) Datos astronómicos (líneas 21–87)
- `PLANETS`: array con los **8 planetas** en orden (`mercurio`, `venus`, `tierra`, `marte`, `jupiter`, `saturno`, `urano`, `neptuno`). **La posición en este array importa**: las teclas `1`…`8` seleccionan por índice aquí.
- `DWARF_PLANETS`: los **5 planetas enanos** (`ceres`, `pluton`, `haumea`, `makemake`, `eris`), todos con `isDwarf: true`.
- `ALL_BODIES = [...PLANETS, ...DWARF_PLANETS]`.
- `SUN_INFO`: datos del Sol (no entra en `ALL_BODIES` porque su órbita es el origen `(0,0,0)`).

Significado de los campos de cada planeta (todos usados por la lógica):

| Campo | Significado | Unidad / ejemplo |
|---|---|---|
| `key` | Identificador interno único (sin tildes) | `'tierra'`, `'jupiter'` |
| `name` | Nombre visible en UI y etiqueta 3D | `'Júpiter'` |
| `color` | Color hex para el punto de la lista y la línea de órbita | `'#d9a86c'` |
| `kind` | Tipo que aparece bajo el título en el panel de info | `'Gigante gaseoso'` |
| `isDwarf` | Solo en enanos (`true`): permite ocultarlos con el botón «Enanos» | opcional |
| `a` | Semieje mayor en UA | `5.203` |
| `e` | Excentricidad orbital | `0.0489` |
| `T` | Periodo orbital (traslación) en **días terrestres** | `4331` |
| `rotH` | Periodo de rotación en **horas** (negativo = retrógrado) | `9.93`, Venus `-5832.5` |
| `R` | Radio en radios terrestres | `11.21` |
| `inc` | Inclinación orbital en grados | `1.3` |
| `tilt` | Inclinación axial (oblicuidad) en grados sobre el eje Z local | `3.13`, Urano `97.77` |
| `moons` | Número de satélites que se muestra como dato informativo en la ficha (no todos se dibujan) | `95` |
| `tex` | Especificación de textura procedural (`type: 'rocky' | 'gas' | 'earth'`, colores, semilla `seed`, casquetes `poles` o mancha `spot`) | ver código |
| `fact` | Curiosidad en español al pie del panel de información | texto |

#### 3) Estado global y constantes (líneas 89–114)
- `state`: objeto mutable con:
  - `simDays`: días transcurridos desde la fecha en que se abrió la página (`startDate`).
  - `daysPerSec`: velocidad actual en días de simulación por segundo real.
  - `paused`, `lastSpeed` (para recordar a qué velocidad volver al despausar).
  - `follow` (clave del cuerpo al que persigue la cámara), `selected` (cuerpo cuya ficha está abierta; normalmente coinciden, pero se guardan aparte).
  - `transition` (datos de la animación de vuelo de cámara en curso).
  - `tour`, `tourTimer`, `tourIndex` (estado del tour automático).
- `CARD_IMAGES = new Set(['sol', 'tierra', 'marte', 'jupiter'])`: **únicos** cuerpos que muestran foto en `assets/cards/`. Para dar foto a otro planeta hay que añadir su clave aquí y poner el PNG correspondiente.
- `TOUR_KEYS` (12 paradas del tour, en orden): `sol`, `mercurio`, `venus`, `tierra`, `marte`, `ceres`, `jupiter`, `saturno`, `urano`, `neptuno`, `pluton`, `eris`.
- `CAMERA_VIEWS`:
  - `panoramica`: posición `[0, 80, 190]`, mira a `[0, 0, 0]`.
  - `cenital`: posición `[0, 460, 18]` (vista casi perpendicular al plano de la eclíptica).
  - `interior`: posición `[0, 34, 82]` (enfoca planetas rocosos y cinturón).
  - `exterior`: posición `[0, 210, 460]` (enfoca gigantes y planetas exteriores).
  - (El botón «💫 Anillos» usa la clave `saturno`, que no está en `CAMERA_VIEWS` sino que llama directamente a `selectBody('saturno')`.)
- **Función velocidad del deslizador** (escala exponencial): `sliderToSpeed(v) = 1.06^v - 1` días/s.
  - `v = 0` → `0` días/s (pausado).
  - `v = 35` (valor inicial) → **6,69 días/s**.
  - `v = 100` (máximo del deslizador) → **338,3 días/s ≈ 0,93 años/s**.
- Generador pseudoaleatorio con semilla `mulberry32(seed)`: hace que las texturas y las fases iniciales sean **idénticas en cada carga** (reproducibles).

#### 4) Texturas procedurales (líneas 126–296)
Se dibujan en un `<canvas>` 2D y se convierten con `THREE.CanvasTexture` (`SRGBColorSpace`, anisotropía máxima de la GPU):
- `rockyTexture`: superficie rocosa con 700 manchas/cráteres elípticos envueltos horizontalmente (sin costura en la esfera) y casquetes polares opcionales (`poles`).
- `gasTexture`: 30 bandas onduladas sinusoidales de frecuencia entera (sin costura) y mancha ovalada opcional (`spot`: Gran Mancha Roja en Júpiter, mancha oscura en Neptuno).
- `earthTexture`: océano azul degradado, 9 continentes sintéticos, 130 nubes y casquetes polares.
- `sunTexture`: gránulos solares en tonos amarillos/naranjas (usada en un `MeshBasicMaterial` para que brille por sí mismo sin depender de luces).
- `glowTexture`: degradado radial aditivo para el halo exterior del Sol (`THREE.Sprite`).
- `ringTexture`: anillos de Saturno con bandas finas y huecos oscuros simulando la **división de Cassini** (u≈0,62) y la **división de Encke** (u≈0,93).
- `labelTexture`: texto blanco con sombra para las etiquetas flotantes de cada cuerpo.

#### 5) Escena, cielo, Sol y planetas (líneas 298–513)
- `PerspectiveCamera` FOV 55°, `near=0.1`, `far=6000`, posición inicial `(0, 260, 640)` (después un zoom automático de bienvenida a `(0, 80, 190)` a los 250 ms).
- `WebGLRenderer` con `antialias`, `pixelRatio` limitado a 2 (para no fundir GPUs de pantallas 4K) y `ACESFilmicToneMapping`.
- `OrbitControls` con amortiguación (`dampingFactor = 0.06`), distancia mínima `4` y máxima `900`.
- Postprocesado: `EffectComposer` → `RenderPass` → `UnrealBloomPass` (fuerza 0.55, radio 0.6, umbral 0.6).
- Luces: luz ambiental azulada suave (`0x404860`, intensidad 0.55) + `PointLight` en el origen (el Sol) con `decay = 0` para que ilumine a todos los planetas por igual independientemente de su distancia.
- **Skybox Vía Láctea**: esfera de radio 2800 (`BackSide`, opacidad 0.72, `renderOrder = -10`) texturizada con `./assets/skybox_via_lactea.png`. Si la imagen falta, la esfera queda translúcida y se ve el campo de estrellas.
- **7.000 estrellas** (`THREE.Points`) distribuidas en una corteza esférica entre radios 1.300 y 2.700, con tintes azulados/blancos/amarillos/rojizos.
- **Sol**: esfera radio 7, halo `sunGlow` aditivo escalado a `SUN_R * 5` y etiqueta «Sol».
- **Por cada cuerpo de `ALL_BODIES`**:
  - `orbitGroup` inclinado `inc` grados en X.
  - `orbitLine`: `LineLoop` de 256 puntos con la elipse exacta centrada en `-aD * e` (para que **el Sol quede en un foco**, no en el centro geométrico).
  - `group` (posición orbital) → `tiltGroup` (inclinación axial `tilt` en Z) → `mesh` (`MeshStandardMaterial` rugoso 0.96).
  - Solo **Tierra**: capa atmosférica extra (`r * 1.22`) con un `ShaderMaterial` *Fresnel* aditivo azul.
  - Solo **Saturno**: `RingGeometry` entre `1.35*r` y `2.4*r` con UVs radiales corregidas para que la textura de anillos se proyecte circularmente bien (no en forma de cuadrícula).
  - Etiqueta `Sprite` encima de cada cuerpo.

#### 6) Lunas y cinturón de asteroides (líneas 515–558)
Se modelan **7 lunas** orbitando en círculos simples alrededor de su planeta (sus `T` son sus periodos reales en días):
- **Tierra**: la Luna (`dist 3.6`, `T 27.32` días).
- **Júpiter**: las 4 galileanas — Ío (1,769 d), Europa (3,551 d), Ganímedes (7,155 d) y Calisto (16,689 d).
- **Saturno**: Titán (15,945 d).
- **Plutón**: Caronte (6,387 d).

*(Las lunas son esferas pequeñas de color sólido, no son clicables; si quieres verlas de cerca, sigue a su planeta y haz zoom con la rueda.)*

- **Cinturón de asteroides**: `THREE.InstancedMesh` de **2.000** dodecaedros entre radios **27,5 y 34,5** (entre Marte, cuya órbita media está en 22,7, y Júpiter, en 44,6), con ligeras variaciones de altura (`y` entre -0,8 y +0,8) y tamaños aleatorios. Gira como un bloque rígido con periodo de referencia de 1.680 días.

#### 7) Mecánica orbital kepleriana (líneas 560–587)
- `solveKepler(M, e)`: resuelve la **ecuación de Kepler `M = E - e·sin(E)`** por el **método de Newton-Raphson** (5 iteraciones partiendo de `E₀ = M + e·sin M`), lo que da alta precisión sin iteraciones infinitas.
- `updateBodies(dtDays)`:
  - Anomalía media `M = M0 + 2π · t / T`, donde `M0` es una fase inicial pseudoaleatoria fija (semilla `1234`). Por eso **las posiciones de hoy son una representación plausible, no las posiciones astronómicas reales de hoy** (no son efemérides).
  - Posición sobre la elipse: `x = aD·(cos E - e)`, `z = bD·sin E` (con `bD = aD·√(1-e²)`). Al ser `E` la anomalía excéntrica y no el ángulo uniforme, la velocidad angular varía naturalmente: más rápido cerca del Sol (perihelio) y más lento lejos (afelio).
  - Rotación diaria: `spinAngle += (dtDays * 24 / rotH) * 2π` (si `rotH` es negativo, como en Venus o Urano, gira al revés).
  - Lunas y rotación del Sol (periodo ~25,05 días).

#### 8) Cámara, selección, vistas y tour (líneas 589–731)
- `selectBody(key)`: marca el botón activo en la lista, abre la ficha `showInfo(key)`, ajusta el zoom mínimo de `OrbitControls` (`max(r*2, …)` o 12 para el Sol), detiene el tour (salvo que venga del propio tour) y lanza `startFlyToBody(key)`.
- `startFlyToBody`: transición suave (`easeInOutCubic`) de **1,15 s** que vuela hasta situar la cámara a `flyDistance(key)` (`max(r*9, 10)`, o `46` para el Sol) en la dirección desde la que ya venía la cámara. Al terminar, activa `state.follow = key`.
- **Seguimiento (`state.follow`)**: en cada fotograma calcula cuánto se ha movido el planeta desde el fotograma anterior (`p - lastFollowPos`) y **suma ese mismo desplazamiento a la cámara**, manteniendo el objetivo (`controls.target`) en el planeta. Así puedes seguir orbitando y haciendo zoom alrededor del planeta mientras este viaja por su órbita.
- `Esc` / botón ✕ llama a `deselect()`, que detiene el seguimiento y el tour y oculta el panel de información (la cámara se queda donde está).
- **Tour (`startTour` / `stopTour` / `toggleTour`)**: recorre `TOUR_KEYS` en orden, **6,5 segundos por parada** (además del tiempo de vuelo), mostrando la ficha de cada uno y siguiéndolo. El botón cambia de «▶ Tour» a «⏹ Parar Tour». Seleccionar manualmente otro cuerpo o cambiar de vista predefinida detiene el tour automáticamente.

#### 9) Panel de información y control del tiempo (líneas 753–892)
- `showInfo(key)`:
  - Para el Sol: diámetro, masa, rotación, temperatura, edad y curiosidad.
  - Para planetas/enanos: distancia media (`UA` y millones de km), **distancia actual en vivo** (`#info-live-dist`), **velocidad orbital en vivo** (`#info-live-vel`), periodo orbital, rotación (indicando `retrógrada` si aplica), diámetro en km (`R * 12742`), inclinación axial, número de satélites y curiosidad.
  - Imagen opcional `assets/cards/<key>.png` solo si `key` está en `CARD_IMAGES`.
- `updateLiveInfo()` (se refresca cada **0,25 s**): calcula la velocidad orbital real con la **ecuación de vis-viva**: `v = 29.78 * sqrt(2/r - 1/a)` en km/s (donde 29,78 km/s es la velocidad media de la Tierra). Por eso verás a Mercurio moverse a ~59 km/s en su perihelio y ~39 km/s en su afelio.
- **Pausa (`togglePause`)**: al pausar guarda `lastSpeed`, pone el slider a 0 y cambia el icono a ▶. Al reanudar recupera `lastSpeed` (o 6,7 días/s si estabas a 0).
- **`📅 Hoy` (`#btn-today`)**: pone `state.simDays = 0`, es decir, **resetea el reloj a la fecha y hora en que abriste la página** (anula los días/meses que hayas avanzado o retrocedido con la velocidad). No calcula efemérides de la fecha actual.
- **Casillas**:
  - `Órbitas`: muestra/oculta líneas orbitales.
  - `Etiquetas`: muestra/oculta nombres flotantes.
  - `Enanos`: muestra/oculta los 5 planetas enanos (órbita, cuerpo, etiqueta, botones de la lista lateral y su separador) y sus líneas respetando además las otras dos casillas. Si estás siguiendo a un planeta enano al desactivar esta casilla, deja de seguirlo automáticamente.
  - `Vía Láctea`: muestra/oculta la esfera del skybox (quedan las estrellas de puntos).

#### 10) Ratón, teclado, bucle y depuración (líneas 905–1015)
- **Selección con clic**: guarda `(downX, downY)` en `pointerdown` y solo considera *clic* en `pointerup` si el ratón se movió **menos de 6 píxeles** (así arrastrar para girar la cámara no selecciona planetas por accidente). Usa `THREE.Raycaster` contra `pickMeshes` (Sol + 13 cuerpos). Al pasar el ratón por encima de un planeta cambia el cursor a `pointer` (mano), y fuera a `grab`.
- **Bucle principal `animate()`**:
  - Limita `dt` a un máximo de 0,1 s por fotograma (para que si minimizas la pestaña y vuelves no dé un salto temporal gigante).
  - Avanza `simDays`, cuerpos, cámara, controles, escalado de etiquetas según distancia (`clamp(dist*0.026, 0.9, 14)`) y desvanecimiento del halo del Sol (`updateSunGlow`) cuando la cámara se acerca a él (para que el brillo aditivo no te tiña toda la pantalla al acercarte al Sol o a Mercurio).
  - Cada 0,25 s actualiza la ficha en vivo y la fecha (`startDate + simDays` días, formateada en español `día de mes de año`).
  - Renderiza con `composer.render()` (no `renderer.render`, porque usa bloom).
- **Redimensionado**: al cambiar el tamaño de la ventana actualiza `camera.aspect`, el renderer y el composer.
- **Consola de depuración**: expone `window.__state = state`. Abriendo las herramientas de desarrollo del navegador (F12 → Consola) puedes escribir, por ejemplo:
  - `__state` → ver todo el estado actual.
  - `__state.simDays = 0` → saltar a la fecha inicial.
  - `__state.paused` → comprobar si está pausado.

---

## 8. Guía de uso de la aplicación (ratón, paneles y teclado)

### 8.1 Tabla completa de atajos de teclado (según el código real)

| Tecla | Acción |
|---|---|
| `Espacio` | Pausar / reanudar la simulación (recupera la última velocidad usada). |
| `↑` o `→` | Subir velocidad (+5 puntos en el deslizador, de 0 a 100). |
| `↓` o `←` | Bajar velocidad (-5 puntos en el deslizador, hasta 0). |
| `0` | Seguir el **Sol**. |
| `1` … `8` | Seguir planetas por orden: `1` Mercurio, `2` Venus, `3` Tierra, `4` Marte, `5` Júpiter, `6` Saturno, `7` Urano, `8` Neptuno. |
| `Esc` | Si la ayuda está abierta, la cierra. Si no, deja de seguir al cuerpo y oculta el panel de información. |
| `R` | Volver a la vista **Panorámica** inicial. |
| `O` | Mostrar / ocultar **Órbitas**. |
| `L` | Mostrar / ocultar **Etiquetas**. |
| `E` | Mostrar / ocultar **Enanos** (los 5 planetas enanos). |
| `G` | Mostrar / ocultar el fondo de la **Vía Láctea** (skybox). |
| `T` | Iniciar / detener el **Tour** cinemático. |
| `?` o `H` | Abrir / cerrar la ventana de ayuda (también el botón `?` inferior). |

*(Nota: si el foco está puesto sobre el deslizador de velocidad, las flechas las gestiona el propio `<input type="range">`, que sube/baja de 1 en 1.)*

### 8.2 Ratón y pantalla táctil

- **Arrastrar con botón izquierdo**: orbitar la cámara alrededor del objetivo actual (un punto del espacio o el planeta que estés siguiendo).
- **Rueda del ratón / pellizco táctil**: acercar y alejar (zoom).
- **Botón derecho arrastrando**: desplazar el punto de mira (paneo estándar de `OrbitControls`).
- **Clic corto sobre un planeta o el Sol**: seguirlo y abrir su ficha.

### 8.3 Qué verás en la interfaz al usarla

- **Lista izquierda**: haz clic en cualquier nombre para volar hasta él. La sección «Planetas enanos» desaparece entera si desmarcas «Enanos» abajo.
- **Barra superior de vistas**:
  - 🌌 **Panorámica** (`R`): la vista general recomendada para empezar.
  - 🧭 **Cenital**: te pone casi encima del Sol mirando hacia abajo, ideal para ver las inclinaciones y formas elípticas desde arriba (especialmente Plutón o Eris).
  - 🪨 **Interior**: acerca a la zona de los planetas rocosos y el cinturón de asteroides.
  - 🪐 **Exterior**: aleja para abarcar de golpe los gigantes gaseosos y helados.
  - 💫 **Anillos**: vuela directamente a Saturno para admirar sus anillos con las divisiones de Cassini y Encke.
  - ▶ **Tour** (`T`): paseo automático guiado por 12 cuerpos.
- **Panel derecho (ficha)**: se abre al seleccionar un cuerpo. Verás cómo cambian **«Distancia actual»** y **«Velocidad orbital»** en tiempo real si subes la velocidad del tiempo. En Mercurio y Plutón (alta excentricidad) el cambio de velocidad a lo largo de la órbita es especialmente llamativo.

---

## 9. Solución de problemas (errores típicos y cómo arreglarlos)

### 9.1 «Al hacer doble clic en `index.html` me sale una pantalla negra que dice *Necesitas un servidor local*»
- **Causa**: estás abriendo el archivo con `file:///D:/...` en vez de `http://localhost:...`. Los navegadores bloquean los módulos ES en `file://` por seguridad (CORS).
- **Solución**: cierra esa pestaña y haz doble clic en **`inicio.bat`**. Si ya tenías el servidor arrancado y aun así abriste `index.html` a mano, ejecuta `estado.bat -Abrir` para abrir la URL correcta automáticamente.

### 9.2 «`ERROR: No se encuentra Node.js instalado.`»
- **Causa**: Node.js no está instalado o no está en el `PATH` ni en `C:\Program Files\nodejs\node.exe`.
- **Solución**:
  1. Descarga la versión **LTS** desde <https://nodejs.org/> e instálala marcando la opción *Add to PATH* (viene marcada por defecto).
  2. Cierra cualquier ventana de terminal antigua y abre una nueva.
  3. Comprueba con `node -v`.
  4. Vuelve a ejecutar `inicio.bat` (o antes `scripts\verificar-entorno.bat`).

### 9.3 «No se pudo arrancar el servidor. Revisa los logs en la carpeta `logs\`»
- **Pasos para diagnosticar**:
  1. Abre `logs\server-error.log` y `logs\server.log` con el Bloc de notas. Ahí estará el mensaje real de Node.
  2. Ejecuta `scripts\verificar-entorno.bat` para descartar un archivo corrupto o borrado.
  3. Prueba arranque manual en primer plano para ver el error directamente en pantalla:
     ```bat
     node server.js
     ```
  4. Causas típicas:
     - **Puertos 8080 a 8100 todos ocupados** (muy raro, pero posible): usa `inicio.bat -Port 9200`.
     - **Antivirus / política de empresa bloqueando `Start-Process -WindowStyle Hidden` o `node.exe`**: prueba `node server.js` manual; si ahí funciona, revisa el antivirus.

### 9.4 «El servidor arranca, pero no se me abre el navegador (o se abre detrás sin verlo)»
- **Este problema ya está corregido en los scripts.** Antes ocurría por dos causas reales detectadas en este PC:
  1. El registro de Windows tenía como navegador predeterminado `MSEdgeHTM` (Edge), pero **Edge no estaba instalado**. Ahora `Get-RealBrowserExe` comprueba que el ejecutable exista y usa tu **Google Chrome** instalado automáticamente.
  2. Windows impedía que un proceso en segundo plano pusiera la ventana delante, abriendo la pestaña detrás de otras ventanas abiertas. Ahora `Invoke-ForegroundWindow` fuerza la ventana al **primer plano**.
- Si en otro PC aun así no se abriera nada: mira el mensaje en consola (te da la URL y, si falla todo, te la deja **copiada en el portapapeles** para pegarla con `Ctrl+V`).
- También puedes hacer doble clic en **`ver.bat`** (abre la web de inmediato) o ejecutar `estado.bat -Abrir`.
- Para cambiar el navegador preferido a mano en Windows: *Configuración → Aplicaciones → Aplicaciones predeterminadas* (elige Chrome y asígnalo a `.htm`, `.html`, `HTTP` y `HTTPS`).

### 9.5 «Puse `-Port 8080` pero abrió `http://localhost:8081` (u otro puerto)»
- No es un error: el 8080 estaba ocupado por otro programa tuyo y `server.js` hizo el salto automático (`EADDRINUSE`) para no estrellarse.
- `inicio.bat` abre automáticamente la URL real leída de `/__health` y `logs\url.txt`, así que no tienes que adivinar el puerto.
- Para saber qué programa ocupa el 8080:
  ```bat
  netstat -ano | findstr :8080
  tasklist /FI "PID eq <numero_PID_que_salga>"
  ```

### 9.6 «Ejecuté `parar.bat` y me dice `AVISO: Algun proceso sigue respondiendo en red` (código 1)»
- Pasa solo si hay un proceso que responde como `sistema-solar-3d` en `/__health` pero cuya línea de comandos no contiene literalmente `server.js` (por ejemplo, lo lanzaron con `node D:\ruta\server` sin extensión, o con un loader especial).
- Solución manual segura:
  1. Ejecuta `estado.bat` y anota el `PID` que muestra.
  2. Comprueba qué es ese proceso: `tasklist /FI "PID eq <PID>"`.
  3. Si confirmas que es un `node.exe` de este proyecto, ciérralo con `taskkill /PID <PID> /F`.
  4. Vuelve a lanzar `parar.bat` para que limpie `server.pid` y `url.txt`.

### 9.7 «La pantalla del espacio está negra del todo o el navegador va a tirones / pone WebGL»
- Asegúrate de que la **aceleración por hardware** está activada en tu navegador (en Chrome/Edge: Configuración → Sistema → *Usar aceleración gráfica cuando esté disponible*, y reinicia el navegador).
- Prueba en otro navegador (Edge o Chrome).
- Para mejorar el rendimiento en equipos modestos: acerca el zoom (menos estrellas a la vez no ayuda mucho, pero reducir la ventana o bajar la resolución del monitor sí reduce los píxeles del *bloom*). Las texturas ya están limitadas a 512×256 y el `pixelRatio` a 2 para que vaya fluido.

### 9.8 «Edité un `.bat` o `.ps1` y ahora salen caracteres raros (`├í` en vez de `á`) o errores de sintaxis»
- **Regla de oro en este proyecto (respétala al editar)**:
  - Los **`.bat`** se guardan en **UTF-8 sin BOM** (o ANSI) y sus propios textos `echo` / `goto` están escritos **sin tildes ni eñes** a propósito (`ejecucion`, `parar`, `detenidos`), llevando solo `chcp 65001 >nul` al principio. Los acentos bonitos los imprime PowerShell. Nunca pongas etiquetas `:error_canción` con tildes en un `.bat`.
  - Los **`.ps1`** deben guardarse en **UTF-8 con BOM** para que **Windows PowerShell 5.1** entienda que el archivo es UTF-8 y no ANSI. Si guardas un `.ps1` como UTF-8 **sin BOM** (lo que hace Visual Studio Code por defecto al guardar como UTF-8 normal) y tiene `Write-Host 'Configuración'`, PowerShell 5.1 lo leerá como ANSI y mostrará `Configuraci├│n`.
  - En VS Code: abajo a la derecha, clic en la codificación → *Save with Encoding* → **UTF-8 with BOM** para los `.ps1`.

---

## 10. Cómo modificar el proyecto sin romperlo (guía para desarrolladores)

### 10.1 Cambiar datos, textos o colores de planetas

Abre `app.js`, busca `PLANETS` (línea 22) o `DWARF_PLANETS` (línea 59) y edita los campos (`fact` para la curiosidad, `moons` para el número de satélites mostrado, `tex` para colores y semilla…).
- No hace falta reiniciar el servidor: `server.js` sirve con `Cache-Control: no-cache`. Basta con recargar la pestaña del navegador (`F5`).
- `seed` dentro de `tex` cambia el dibujo aleatorio de los cráteres/bandas/continentes. Cámbiala si quieres otro aspecto.

### 10.2 Añadir un planeta enano o modificar la lista de cuerpos

- Si añades un objeto a `DWARF_PLANETS` con `isDwarf: true` y `key` única (en minúsculas y sin tildes), automáticamente tendrá:
  - esfera 3D con textura procedural,
  - elipse orbital, etiqueta, inclinación axial,
  - botón en la lista lateral bajo «Planetas enanos»,
  - compatibilidad con las casillas «Enanos», «Órbitas» y «Etiquetas» y su panel de información.
- No aparecerá automáticamente en el tour salvo que añadas su `key` al array `TOUR_KEYS` (línea 104).
- **No reordenes `PLANETS`** si quieres conservar la correspondencia clásica de las teclas `1`–`8` (Mercurio=1 … Neptuno=8). Añadir un planeta extra a `PLANETS` desplazaría los índices de las teclas `0`–`8`.

### 10.3 Añadir una luna visual

En `app.js`, bloque `// Lunas` (líneas 529–535), usa `addMoon`:

```js
addMoon('marte', { dist: 2.4, T: 0.319, r: 0.16, color: 0xb0a090, inc: 1.1, phase: 0.4 }); // Fobos
```

Parámetros: `dist` (distancia a su planeta en unidades de escena), `T` (periodo en días terrestres), `r` (radio en unidades de escena), `color` (hex numérico `0x...`), `inc` (inclinación orbital de la luna en grados) y `phase` (ángulo inicial en radianes).
*(Recuerda que `moons` en la ficha es solo un número de texto informativo: si añades lunas reales al modelo, actualiza también `moons` en la definición del planeta si quieres que cuadren conceptualmente.)*

### 10.4 Poner imagen de ficha a otro planeta (por ejemplo Saturno)

1. Guarda la imagen como `assets/cards/saturno.png`.
2. En `app.js` línea 103, añade `'saturno'` al conjunto:
   ```js
   const CARD_IMAGES = new Set(['sol', 'tierra', 'marte', 'jupiter', 'saturno']);
   ```
   La ficha la mostrará automáticamente (`object-fit: cover`, 156 px de alto). Si el PNG no existe, `onerror` la oculta limpiamente.

### 10.5 Cambiar el puerto por defecto o quitar el salto de puerto

- Para cambiar el puerto por defecto de los `.bat`: en `scripts\arrancar-servidor.ps1` cambia `[int]$Port = 8080` por el que quieras (p. ej. `9000`). Ten en cuenta que `comun.ps1` escanea por defecto el rango 8080–8105 más lo que haya en `url.txt`/`server.pid`: como `url.txt` guarda la URL real, seguirá encontrándolo sin problema.
- Para cambiar también el puerto por defecto de `node server.js` manual: edita `8080` en `let currentPort = Number(process.env.PORT) || 8080;` de `server.js`.
- Para cambiar cuántos puertos alternativos prueba como máximo: cambia `< 20` en `server.js` (`err.code === 'EADDRINUSE' && currentPort - basePort < 20`).

### 10.6 Añadir un `.bat` nuevo (plantilla segura y recomendada)

Copia este patrón para que mantenga tildes correctas, rutas robustas y `pause` al hacer doble clic:

```bat
@echo off
chcp 65001 >nul
title Sistema Solar 3D - Mi tarea
cd /d "%~dp0"

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\mi-tarea.ps1" %*
set "RC=%ERRORLEVEL%"

echo.
pause
exit /b %RC%
```

Y en `scripts\mi-tarea.ps1`:
- Guárdalo en **UTF-8 con BOM**.
- Empieza con `. (Join-Path $PSScriptRoot 'comun.ps1')` si necesitas localizar instancias del servidor.
- Usa `exit 0` si salió bien y `exit 1` si falló, para que `RC` lo recoja.

### 10.7 Lista de comprobación tras hacer cambios

1. `scripts\verificar-entorno.bat` → debe terminar en verde con código 0.
2. `parar.bat` → limpia cualquier instancia previa.
3. `inicio.bat` → debe abrir la web en el navegador.
4. Pulsa `F12` en el navegador → pestaña **Consola**: no debe haber errores en rojo (`Uncaught ...`, `404` de scripts, etc.).
5. Prueba `Espacio`, `1`–`8`, `T` (tour), las 5 vistas superiores y las 4 casillas.
6. Ejecuta `parar.bat` → `estado.bat` debe decir `Estado: DETENIDO`.

---

## 11. Chuleta rápida (resumen imprimible de 1 página)

```
╔════════════════════════════════════════════════════════════════════════╗
║               SISTEMA SOLAR 3D — CHULETA RÁPIDA                        ║
╠════════════════════════════════════════════════════════════════════════╣
║ REQUISITO ÚNICO : Tener Node.js instalado (no hace falta npm install)  ║
║ VISTA RÁPIDA    : Doble clic en  ver.bat  (arranca si falta y ABRE web)║
║ ARRANCAR TODO   : Doble clic en  inicio.bat  (también abre navegador)  ║
║ PARAR TODO      : Doble clic en  parar.bat  (NO cierra otros node.exe) ║
║ VER ESTADO      : Doble clic en  estado.bat  (solo informa; -Abrir abre)║
║ ALIAS ANTIGUO   : start.bat = inicio.bat                               ║
║ INDIVIDUALES    : scripts\verificar-entorno.bat  (solo revisa)         ║
║                   scripts\arrancar-servidor.bat  (arranca y abre web)  ║
║                   scripts\parar-servidor.bat     (solo para)           ║
║                   scripts\estado-servidor.bat    (solo informa)        ║
║ OPCIONES CONSOLA: inicio.bat -NoBrowser  (sin abrir navegador)         ║
║                   inicio.bat -Port 9000  (puerto inicial distinto)     ║
║ MANUAL          : node server.js  -> parar con Ctrl+C                  ║
║ NUNCA HAGAS     : Abrir index.html con doble clic (falla file://)      ║
║                   Cerrar la ventana de inicio.bat pensando que apaga   ║
║                   taskkill /IM node.exe /F (mataría otros proyectos)   ║
╠════════════════════════════════════════════════════════════════════════╣
║ EN LA WEB (3D)                                                         ║
║   Arrastrar = girar cámara · Rueda = zoom · Clic = seguir cuerpo       ║
║   Espacio = pausa · ↑/↓ = velocidad · 0=Sol, 1..8=planetas             ║
║   Esc = dejar de seguir · R = vista inicial · T = Tour automático      ║
║   O = Órbitas · L = Etiquetas · E = Enanos · G = Vía Láctea            ║
║   ? o H = Ayuda                                                        ║
╠════════════════════════════════════════════════════════════════════════╣
║ SI ALGO FALLA                                                          ║
║   1. Ejecuta scripts\verificar-entorno.bat                             ║
║   2. Mira logs\server-error.log y logs\server.log                      ║
║   3. URL en marcha: mira logs\url.txt, ver.bat o estado.bat -Abrir     ║
║   4. Edición .ps1 = UTF-8 con BOM · .bat = textos ASCII (chcp 65001)   ║
║ DOCUMENTACIÓN   : README.md (resumen) · BIBLIA.md (todo el detalle)    ║
╚════════════════════════════════════════════════════════════════════════╝
```

¡Disfruta explorando el Sistema Solar! 🪐
