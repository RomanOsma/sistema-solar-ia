# Scripts de arranque (Windows)

Haz doble clic en los `.bat` de la raíz del proyecto. Todos se ejecutan desde la carpeta del proyecto y comprueban que Node.js esté instalado.

> 📖 **Documentación completa:** consulta [`BIBLIA_DEL_PROYECTO.md`](BIBLIA_DEL_PROYECTO.md) para conocer la arquitectura, los datos, la física, los eclipses, el HUD y todos los procesos.

| Script | Qué hace | Primer uso |
| --- | --- | --- |
| `INICIAR_TODO.bat` | Instala, compila, inicia dev (5173) + preview (5200), verifica HTTP y abre navegador. | Primera vez o tras detener con `PARAR_TODO.bat`. |
| `INSTALAR.bat` | Instala `node_modules` con `npm ci` (o `npm install`). | Primera vez que no hay `node_modules`. |
| `COMPILAR.bat` | Ejecuta `tsc --noEmit && vite build` generando `dist/`. | Tras instalar dependencias o modificar tipos. |
| `DESARROLLO.bat` | Arranca Vite dev en `http://localhost:5173/` con hot-reload. | Para editar código con recarga automática. |
| `PREVIEW.bat` | Arranca `vite preview` en `http://localhost:5200/` del `dist/`. | Para ver la versión final compilada. |
| `ESTADO.bat` | Muestra PIDs, HTTP 5173/5200, dependencias y estado de `dist/`. | Para diagnosticar si los servidores están arriba. |
| `PARAR_TODO.bat` | Mata ambos servidores (dev + preview) y sus árboles de procesos. | Para cerrar todo al terminar. |
| `_lanzar.bat` | Helper interno: lanza un servidor en segundo plano, guarda PID y log. | No ejecutar a mano; llamado por los scripts anteriores. |
| `_vista_rapida.bat` | Helper interno: garantiza que dev/preview estén arriba y abre el navegador. | Llamado automáticamente por los scripts de arranque (salvo `PARAR_TODO`). |
| `LEEME_SCRIPTS.md` | Guía rápida de uso de los scripts (este archivo). | Siempre visible en la raíz. |

**Regla general:** tras modificar `src/`, ejecuta `COMPILAR.bat` y recarga la pestaña del preview (puerto 5200), o trabaja directamente en `DESARROLLO.bat` (5173) que se actualiza solo.
