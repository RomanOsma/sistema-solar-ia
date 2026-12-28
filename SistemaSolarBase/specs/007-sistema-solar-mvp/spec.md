# Spec 007 — Sistema Solar 3D interactivo (MVP)

Estado: implementada

## Contexto y objetivo

Queremos un simulador espacial 3D que funcione en el navegador y
permita explorar el sistema solar de forma visual e intuitiva: ver
los planetas orbitando el Sol, ajustar la velocidad de la simulación,
seguir un planeta concreto y aprender datos de él en un panel
educativo. Está dirigido a estudiantes, docentes y entusiastas de
la astronomía que quieren explorar sin instalar nada.

## Usuarios

- **Estudiante**: explora el sistema solar por curiosidad; quiere
  ver cómo se mueven los planetas y aprender datos de cada uno.
- **Docente**: usa la app como apoyo en clase para explicar órbitas
  y planetas; necesita que sea clara y estable en un proyectores
  o pantallas compartidas.
- **Entusiasta de la astronomía**: usa la app en su ordenador o
  tablet para explorar libremente.

## Historias de usuario

- HU-1. Como estudiante, quiero ver el Sol y los planetas
  orbitando en una escena 3D, para entender cómo se mueve el
  sistema solar de un vistazo.
- HU-2. Como estudiante, quiero fijar la velocidad de la simulación
  (PAUSA, 1×, 2×, 5× o 10×) para ver órbitas completas en minutos
  en vez de esperar horas reales.
- HU-3. Como docente, quiero seleccionar un planeta y que la cámara
  lo siga, para señalarlo y explicarlo en clase.
- HU-4. Como entusiasta, quiero acercar y alejar la cámara, para
  observar un planeta de cerca o el conjunto desde lejos.
- HU-5. Como estudiante, quiero ver un panel con datos del planeta
  seleccionado, para aprender mientras exploro.

## Definiciones

- **Pausa de la simulación**: estado en el que el tiempo de la
  simulación no avanza; los planetas dejan de moverse.
- **Seguimiento**: la cámara mantiene al planeta seleccionado en el
  centro de la vista mientras la simulación avanza. Se activa
  automáticamente al seleccionar un planeta y se suelta con el botón
  «Vista libre» (que además devuelve la cámara a la vista general).
- **Velocidad de simulación**: botones PAUSA / 1× / 2× / 5× / 10×.
  «1×» significa 1 día terrestre por segundo de tiempo real: la
  Tierra completa una órbita en ~6 minutos a 1× y en ~36 segundos a
  10×. PAUSA equivale a velocidad 0.
- **Tiempo de simulación**: fecha del sistema solar simulada. Se
  muestra en la interfaz (RF-9) y se maneja en hora local, nunca en
  UTC (constitución).
- **Escala exagerada/compuesta**: el MVP NO usa la escala real de
  distancias ni de tamaños. Usa proporciones aproximadas y
  reducidas para que el Sol y los 8 planetas se vean juntos y la
  escena sea usable. Evita el malentendido de «escala real».
- **Órbita circular**: cada planeta recorre una órbita circular
  simplificada alrededor del Sol (centro en el Sol, radio fijo por
  planeta). No hay órbitas elípticas con excentricidad real.
- **Datos del panel**: conjunto fijo de datos por planeta, definido
  en la spec (RF-7), sin APIs externas ni datos en vivo.

## Requisitos funcionales

- RF-1: EL SISTEMA muestra una escena 3D con el Sol en el centro y
  los 8 planetas clásicos (Mercurio, Venus, Tierra, Marte, Júpiter,
  Saturno, Urano y Neptuno) en órbitas circulares alrededor, cada
  planeta identificable visualmente (tamaño y color distintos).
- RF-2: MIENTRAS la simulación está en marcha, EL SISTEMA avanza el
  tiempo de simulación y los planetas recorren sus órbitas de forma
  continua y visible.
- RF-3: EL SISTEMA ofrece exactamente cinco controles de velocidad:
  PAUSA, 1×, 2×, 5× y 10× (1× = 1 día terrestre por segundo de
  tiempo real). CUANDO la persona pulsa uno de ellos, EL SISTEMA
  aplica esa velocidad a todo el sistema solar de forma inmediata y
  visible.
- RF-4: EL SISTEMA ofrece una lista fija con los 8 planetas como vía
  principal de selección. CUANDO la persona elige un planeta en la
  lista O lo pulsa en la escena 3D, EL SISTEMA lo marca como
  «seleccionado» (resaltándolo también en la lista) y el panel
  educativo muestra sus datos. El clic en la escena 3D es una vía
  adicional de conveniencia; la lista es la vía fiable y testeable.
- RF-5: CUANDO la persona selecciona un planeta, EL SISTEMA activa el
  seguimiento: la cámara mantiene ese planeta centrado en la vista
  mientras la simulación avanza. SI ya hay seguimiento activo y la
  persona selecciona otro planeta, ENTONCES EL SISTEMA pasa el
  seguimiento al nuevo planeta. CUANDO la persona pulsa «Vista
  libre», EL SISTEMA suelta el seguimiento y devuelve la cámara a la
  vista general.
- RF-6: CUANDO la persona usa el control de zoom (rueda del ratón o
  controles en pantalla en escritorio; pellizco táctil en tablet),
  EL SISTEMA acerca o aleja la cámara limitando la distancia cámara-
  Sol a un mínimo de 5 y un máximo de 400 unidades de escena (valores
  de referencia; el plan los fija en las mismas unidades en que se
  construya la escena). El botón «Vista libre» (RF-5) restablece la
  distancia máxima, de modo que siempre hay forma de volver a la
  vista general.
- RF-7: EL SISTEMA muestra un panel educativo con los datos fijos del
  planeta seleccionado, según la tabla «Datos fijos del panel» de esta
  spec: nombre, tipo, distancia media al Sol (millones de km),
  diámetro (km), masa (masas terrestres), período orbital (años
  terrestres) y nº de lunas, más una descripción corta. Sin APIs
  externas ni datos en vivo. SI no hay ningún planeta seleccionado,
  ENTONCES EL SISTEMA muestra en el panel una instrucción clara de
  cómo elegir uno (lista o clic en la escena).
- RF-8: EL SISTEMA muestra toda la interfaz en español.
- RF-9: EL SISTEMA muestra en la interfaz la fecha de simulación
  (formato fecha legible en español, p. ej. «12 de marzo de 2026»),
  y MIENTRAS la simulación avanza, esa fecha se actualiza
  proporcionalmente a la velocidad elegida (a 1× avanza 1 día por
  segundo de tiempo real).

## Datos fijos del panel (tabla de referencia)

Valores reales aproximados, fijos en la spec (viven en el código como
datos estáticos; sin APIs externas). Unidades fijas: distancia media
al Sol en millones de km, diámetro en km, masa en masas terrestres,
período orbital en años terrestres. El nº de lunas es el conocido a
fecha de redacción (2026-12) y queda congelado en el MVP.

| Planeta  | Tipo        | Distancia media al Sol (millones km) | Diámetro (km) | Masa (masas terrestres) | Período orbital (años) | Nº de lunas |
|----------|-------------|--------------------------------------|---------------|-------------------------|------------------------|-------------|
| Mercurio | Rocosos     | 57,9                                 | 4.879         | 0,055                   | 0,24                   | 0           |
| Venus    | Rocosos     | 108,2                                  | 12.104        | 0,815                   | 0,62                   | 0           |
| Tierra   | Rocosos     | 149,6                                  | 12.742        | 1                       | 1,00                   | 1           |
| Marte    | Rocosos     | 227,9                                  | 6.779         | 0,107                   | 1,88                   | 2           |
| Júpiter  | Gigante gaseoso | 778,5                               | 139.820       | 317,8                   | 11,86                  | 95          |
| Saturno  | Gigante gaseoso | 1.434,0                                | 116.460       | 95,2                    | 29,46                  | 146         |
| Urano    | Gigante helado  | 2.871,0                                | 50.724        | 14,5                    | 84,01                  | 28          |
| Neptuno  | Gigante helado  | 4.495,0                                | 49.244        | 17,1                    | 164,80                 | 16          |

Cada planeta incluye además una descripción corta de 1-2 frases en
español, también fija en la spec/plan.

## Requisitos no funcionales

- RNF-1: La escena se mantiene interactiva en un ordenador de gama
  media: objetivo de 30 fotogramas por segundo o más con los 8
  planetas en órbita (criterio medible: comprobar en navegador real
  con las herramientas de desarrollo).
- RNF-2: La lógica de los cálculos orbitales y de tiempos queda
  separada de la interfaz y se prueba con tests automáticos, según
  la constitución (lógica separada de interfaz; tests como puerta).
- RNF-3: Los textos visibles de la interfaz van en español; el
  código, en inglés.
- RNF-4: La app funciona sin instalación alguna (solo abrir una
  dirección web) en navegadores modernos de escritorio (Chrome, Edge,
  Firefox, Safari actuales) y en tablet con viewport ≥ 768 px de
  ancho. Criterio de usabilidad medible en tablet: los controles
  (velocidad, lista de planetas, «Vista libre») son visibles y
  alcanzables sin solaparse entre sí ni tapar la escena de forma que
  impida interactuar.
- RNF-5: En tablet de gama media la escena se mantiene interactiva
  con ≥ 24 fotogramas por segundo con los 8 planetas en órbita
  (objetivo justificado: 24 fps es el estándar mínimo aceptable de
  animación y la escena del MVP es sencilla; el escritorio mantiene
  el objetivo de 30 fps del RNF-1). Criterio medible: comprobar en
  navegador real con las herramientas de desarrollo.

## Casos límite

- Velocidad 0 (PAUSA): los planetas se congelan sin saltos ni
  superposiciones al reanudar.
- A velocidad máxima (10×): las órbitas siguen siendo continuas, sin
  saltos de posición entre fotogramas. La posición de cada planeta se
  calcula siempre desde el tiempo de simulación transcurrido total,
  nunca acumulando pequeños pasos por fotograma (así no deriva con el
  framerate ni salta al cambiar de velocidad).
- Selección de un planeta muy pequeño o lejano: la selección siempre es
  posible porque la lista de planetas es la vía principal (RF-4); el
  clic 3D es solo un extra.
- Zoom al máximo acerca/aleja: los límites de RF-6 (mín. 5 / máx. 400
  unidades de escena) impiden quedar «fuera» del sistema; el botón
  «Vista libre» devuelve siempre a la vista general.
- Ventana de escritorio/tablet estrecha: el panel educativo y los
  controles no deben tapar la escena de forma que impida interactuar
  (criterio medible del RNF-4).
- Recargar la página: la app empieza siempre en el estado inicial
  definido en «Criterios de finalización» (sin persistencia, decisión
  tomada); no debe romperse nada ni mostrarse estados a medio.

## Fuera de alcance

- Plutón, planetas enanos, lunas, asteroides y cometas: el MVP solo
  incluye los 8 planetas clásicos.
- Órbitas elípticas con excentricidad real y física de gravedad
  (efemérides científicas): el MVP usa órbitas circulares
  simplificadas.
- Escala real de distancias y tamaños: el MVP usa escala
  exagerada/compuesta (ver Definiciones).
- Persistencia de estado: NINGUNA. La app empieza siempre en limpio
  al cargar o recargar (sin localStorage ni guardado local). Porqué:
  simplicidad primero (constitución); la persistencia podría ser una
  spec futura.
- Teléfonos móviles: el MVP es solo escritorio/tablet (ratón,
  teclado y táctil de tablet).
- Cuentas de usuario, guardado en la nube y uso simultáneo.
- Multidioma/idiomas distintos del español.
- Realidad virtual/aumentada y soporte para mandos de consola.

## Criterios de finalización

1. RF-1 a RF-9 se cumplen y sus partes lógicas tienen tests en verde
   con el comando de tests definido en «Comandos útiles».
2. Verificación en navegador real (MCP chrome-devtools): escena 3D
   visible, controles operativos, consola sin errores y vista de
   tablet (viewport ≥ 768 px) con el criterio de usabilidad del RNF-4
   cumplido.
3. Al recargar la página, la app vuelve siempre a este estado inicial
   concreto (sin persistencia, por decisión de alcance): velocidad 1×,
   ningún planeta seleccionado, cámara en la vista general (distancia
   máxima de RF-6) y fecha de simulación = día actual en hora local.

## Dudas abiertas

Ninguna. Las 6 dudas de alcance se resolvieron el 2026-12-20 y el
revisor QA pasó la revisión el mismo día: sus observaciones (velocidad
1× = 1 día/s, lista de selección obligatoria, seguimiento automático
con «Vista libre», fecha de simulación visible, límites de zoom
medibles, tabla de datos fijos del panel, criterio de tablet, estado
inicial concreto, cálculo de posición desde el tiempo simulado y el
typo «Múltioma») están todas incorporadas arriba.