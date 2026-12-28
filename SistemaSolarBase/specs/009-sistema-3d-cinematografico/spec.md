# Spec 009 — Sistema Solar 3D Cinematográfico

Estado: borrador

## Contexto y objetivo
El objetivo es desarrollar una experiencia de simulación del Sistema Solar de calidad cinematográfica, accesible en navegador, que permita a estudiantes, docentes y entusiastas explorar el espacio con un nivel alto de realismo visual y controles intuitivos. Se busca combinar la potencia de React y TypeScript con Three.js para renderizado 3D y Tailwind CSS para la interfaz, manteniendo la simplicidad de uso y la alta interactividad.

## Usuarios
- **Estudiante**: desea aprender sobre los cuerpos celestes mediante visualización realista y controles de cámara.
- **Docente**: necesita una herramienta estable y clara para explicar conceptos astronómicos en clase o a distancia.
- **Entusiasta**: explora libremente, busca una experiencia inmersiva sin requerir instalación ni conocimientos técnicos.

## Historias de usuario
1. HU-1: Como estudiante, quiero ver el Sistema Solar con efectos visuales cinematográficos (iluminación realista, sombras suaves, texturas de alta resolución) para comprender mejor la escala y movimiento de los cuerpos.
2. HU-2: Como docente, quiero poder seleccionar cualquier planeta o cuerpo y que la cámara se enfoque suavemente en él, con un zoom automático que ajuste la distancia para una vista clara.
3. HU-3: Como entusiasta, quiero que la simulación recuerde mi posición de cámara y velocidad de simulación entre sesiones (persistencia local) para continuar mi exploración sin perder progreso.
4. HU-4: Como usuario de dispositivos móviles, quiero que la experiencia se adapte a pantallas estrechas, con controles táctiles grandes y una interfaz que no obstruya la escena 3D.
5. HU-5: Como estudiante, quiero ver un panel educativo con datos fijos (nombre, tipo, distancia media, diámetro, masa, período orbital, número de lunas) de cualquier cuerpo seleccionado, sin requerir conexión a API externas.
6. HU-6: Como docente, quiero poder pausar la simulación y controlar la velocidad (PAUSA, 1×, 2×, 5×, 10×) con botones claramente visibles.

## Definiciones
- **Cuerpo celeste**: cualquier objeto representado en la simulación (planetas, planetas enanos, asteroides, cometas).
- **Cinemática**: efectos visuales que incluyen iluminación global, sombras dinámicas, materiales con mapas de texturas de alta resolución y post-procesamiento de cámara (depth of field, bloom).
- **Persistencia local**: uso de `localStorage` o `IndexedDB` para guardar estado de la simulación (posiciones de cámara, velocidad, cuerpo seleccionado).

## Requisitos funcionales
- RF-1: La escena 3D debe representar el Sol en el centro y los cuerpos celestes con sus órbitas y movimientos reales.
- RF-2: Se deben aplicar efectos cinematográficos (iluminación global, sombras suaves, texturas de alta resolución) a la escena.
- RF-3: El usuario puede seleccionar cualquier cuerpo desde una lista o haciendo clic en la escena; la cámara se centra suavemente sobre él.
- RF-4: La simulación permite pausar y ajustar velocidad con controles visibles.
- RF-5: Se muestra un panel educativo con los datos fijos del cuerpo seleccionado, sin llamadas a APIs externas.
- RF-6: El estado de la simulación (posición de cámara, velocidad, cuerpo seleccionado) se persiste localmente y se restaura al recargar.
- RF-7: La interfaz es responsiva y funcional en dispositivos móviles con pantallas estrechas.

## Requisitos no funcionales
- RNF-1: Rendimiento: la escena debe mantener al menos 60 FPS en un ordenador de gama media con pantalla de 1920×1080.
- RNF-2: La experiencia debe ser accesible: controles con teclado y ratón, soporte táctil, textos legibles y contraste adecuado.
- RNF-3: El código base debe estar escrito en TypeScript y React, con separación clara entre lógica de simulación y UI.
- RNF-4: La aplicación debe funcionar sin instalación, solo cargando la URL.
- RNF-5: Los recursos (texturas, modelos) deben estar optimizados para carga rápida (uso de formatos comprimidos, LOD).

## Casos límite
- Velocidad 0 (PAUSA): los cuerpos se detienen sin saltar posiciones entre fotogramas.
- Velocidad máxima (10×): las órbitas siguen siendo continuas; la simulación no acumula errores por framerate.
- Selección de cuerpo muy pequeño (asteroide): la selección sigue siendo posible mediante la lista principal.
- Zoom máximo/minimo: la cámara se mantiene dentro de límites predefinidos para evitar sobreposición con el Sol.
- Recarga de página: la aplicación restaura el estado persistido sin errores.

## Fuera de alcance
- Simulaciones de precisión científica (efemérides en tiempo real, perturbaciones gravitatorias).
- Soporte a dispositivos extremadamente pequeños (< 480 px) o muy grandes (> 2560 px). 
- Integración con sistemas de realidad virtual/augmentada.
- Soporte multilingüe distinto del español.

## Tecnologías (sin detalle de implementación)
- Frontend: React, TypeScript.
- Renderizado 3D: Three.js (con @react-three/fiber y @react-three/drei).
- Estilos: Tailwind CSS.
- Persistencia local: Web Storage API (localStorage o IndexedDB).

---

Esta especificación establece la visión general y los requisitos para una experiencia interactiva de alta calidad visual del Sistema Solar. Los detalles de implementación serán abordados en tareas posteriores siguiendo el flujo SDD.
