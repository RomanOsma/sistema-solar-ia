# Spec 008 — Sistema Solar extendido

Estado: borrador

## Contexto y objetivo

La Spec 007 entrega un simulador 3D en navegador del sistema solar con
los 8 planetas clásicos, órbitas circulares simplificadas, controles de
velocidad (PAUSA/1×/2×/5×/10×), seguimiento de planeta, zoom, panel
educativo y fecha de simulación en hora local. No incluye persistencia
ni soporte de móvil estrecho.

Esta especificación amplía ese MVP para que la persona pueda explorar un
conjunto mayor de cuerpos reales del sistema solar (planetas enanos,
asteroides y cometas) con movimiento orbital calculado a partir de
parámetros orbitales Keplerianos, usar la app en pantallas de móvil y
retomar su sesión al recargar la página. El objetivo es aprendizaje y
exploración visual, no simulación astronómica de precisión de efemérides.

## Usuarios

- **Estudiante**: quiere ver, además de los planetas, otros cuerpos
  reales (planetas enanos, asteroides y cometas) y comparar sus órbitas.
- **Docente**: usa la app como apoyo en clase para explicar diferencias
  entre tipos de cuerpos y órbitas más alargadas o inclinadas.
- **Entusiasta**: explora libremente desde ordenador o móvil y espera que
  la app recuerde su última sesión.

## Historias de usuario

| ID | Historia |
|----|----------|
| HU-1 | Como estudiante, quiero ver planetas enanos reales junto a los 8 planetas, para conocer dónde están y sus datos básicos. |
| HU-2 | Como estudiante, quiero ver asteroides y cometas reales con órbitas más alargadas o inclinadas, para entender que no todos los cuerpos se mueven igual. |
| HU-3 | Como docente, quiero seleccionar cualquier cuerpo nuevo por nombre y ver su información, para señalarlo en clase. |
| HU-4 | Como usuario móvil, quiero usar la app en una pantalla estrecha con controles táctiles claros, para explorar sin solapamientos. |
| HU-5 | Como entusiasta, quiero que la simulación recuerde mi estado al recargar, para continuar donde lo dejé. |

## Definiciones

- **Cuerpo celeste**: objeto mostrado por la simulación. Incluye los 8
  planetas de la Spec 007 y los 50 cuerpos nuevos de esta spec (total 58).
- **Planeta enano**: cuerpo real reconocido como planeta enano (criterio
  UAI) incluido en la lista nominal de esta spec.
- **Asteroide**: cuerpo menor real incluido en la lista nominal de esta
  spec (cinturón principal, cercano a la Tierra o troyano, según el caso).
- **Cometa**: cuerpo menor real con órbita cometaria incluido en la lista
  nominal de esta spec.
- **Parámetros orbitales Keplerianos**: conjunto de datos estáticos por
  cuerpo usados para calcular su posición: semieje mayor (`a`), excentricidad
  (`e`), período orbital (`T`), inclinación (`i`) y, cuando aplique,
  longitud del nodo ascendente (`Ω`) y argumento del perihelio (`ω`). Los
  valores son de referencia publicados (p. ej. NASA/JPL Small-Body
  Database, UAI/NASA Planetary Fact Sheet) y se congelan como datos
  estáticos del proyecto; no se usan efemérides en tiempo real.
- **Órbita elíptica (modelo de esta spec)**: trayectoria calculada a partir
  de los parámetros Keplerianos del cuerpo. Es una aproximación visual
  estable para exploración educativa; no pretende precisión de posición
  astronómica al segundo ni perturbaciones gravitatorias.
- **Tiempo de simulación**: fecha simulada mostrada en la interfaz. Se
  calcula y se muestra en **hora local** (nunca UTC), coherente con la
  constitución y la Spec 007.
- **Estado persistido**: subconjunto del estado de la simulación guardado
  en `localStorage` para restaurarlo al recargar (ver RF-7).
- **Móvil (esta spec)**: viewport con ancho menor a 768 px.

## Cuerpos incluidos (lista nominal)

Los 50 cuerpos nuevos son **reales, identificados por nombre**, cada uno
con sus propios parámetros orbitales. Se **suman a los 8 planetas actuales**
(Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano, Neptuno), que se
mantienen. Total esperado: **58 cuerpos**.

### Planetas enanos (10) — confirmados

| # | Nombre | Tipo |
|---|--------|------|
| 1 | Plutón | Planeta enano |
| 2 | Ceres | Planeta enano |
| 3 | Eris | Planeta enano |
| 4 | Haumea | Planeta enano |
| 5 | Makemake | Planeta enano |
| 6 | Gonggong | Planeta enano |
| 7 | Quaoar | Planeta enano |
| 8 | Sedna | Planeta enano |
| 9 | Orcus | Planeta enano |
| 10 | Salacia | Planeta enano |

Plutón cuenta dentro de estos 10 (no se añade aparte).

### Asteroides (30) — confirmados

| # | Nombre | Tipo |
|---|--------|------|
| 1 | Vesta | Asteroide |
| 2 | Pallas | Asteroide |
| 3 | Higía | Asteroide |
| 4 | Juno | Asteroide |
| 5 | Eros | Asteroide |
| 6 | Psique | Asteroide |
| 7 | Davida | Asteroide |
| 8 | Interamnia | Asteroide |
| 9 | Eunomia | Asteroide |
| 10 | Bamberga | Asteroide |
| 11 | Thisbe | Asteroide |
| 12 | Cibeles | Asteroide |
| 13 | Sylvia | Asteroide |
| 14 | Lutetia | Asteroide |
| 15 | Mathilde | Asteroide |
| 16 | Ida | Asteroide |
| 17 | Gaspra | Asteroide |
| 18 | Bennu | Asteroide |
| 19 | Ryugu | Asteroide |
| 20 | Apophis | Asteroide |
| 21 | Toutatis | Asteroide |
| 22 | Itokawa | Asteroide |
| 23 | Didymos | Asteroide |
| 24 | Ganymed | Asteroide |
| 25 | Euphrosyne | Asteroide |
| 26 | Hebe | Asteroide |
| 27 | Iris | Asteroide |
| 28 | Fortuna | Asteroide |
| 29 | Anfitrite | Asteroide |
| 30 | Hektor | Asteroide |

### Cometas (10) — confirmados

| # | Nombre | Tipo |
|---|--------|------|
| 1 | Halley (1P/Halley) | Cometa |
| 2 | Encke (2P/Encke) | Cometa |
| 3 | Hale-Bopp (C/1995 O1) | Cometa |
| 4 | Hyakutake (C/1996 B2) | Cometa |
| 5 | Churyumov-Gerasimenko (67P) | Cometa |
| 6 | Wild 2 (81P/Wild) | Cometa |
| 7 | Tempel 1 (9P/Tempel) | Cometa |
| 8 | Wirtanen (46P/Wirtanen) | Cometa |
| 9 | Bernardinelli-Bernstein (C/2014 UN271) | Cometa |
| 10 | Pons-Brooks (12P/Pons-Brooks) | Cometa |

> Nota: la lista completa de 50 cuerpos nuevos (10 planetas enanos, 30
> asteroides y 10 cometas) está confirmada por el usuario. Los nombres son
> reales y quedan fijados en esta spec como catálogo nominal definitivo.

## Requisitos funcionales

- RF-1 (catálogo de cuerpos): EL SISTEMA incluye los 50 cuerpos nuevos de
  la lista nominal (10 planetas enanos, 30 asteroides, 10 cometas) además
  de los 8 planetas existentes, hasta un total de 58 cuerpos. Cada cuerpo
  tiene un identificador único, nombre visible en español (o designación
  reconocible), tipo, y sus propios parámetros orbitales Keplerianos
  (`a`, `e`, `T`, `i`; y `Ω`, `ω` cuando el modelo los use). Criterio
  observable: el catálogo de datos contiene exactamente los 58 nombres/ids
  esperados y no hay ids duplicados.

- RF-2 (parámetros y fuente de datos): EL SISTEMA almacena por cada cuerpo
  nuevo valores de referencia publicados (fuente de referencia: NASA/JPL
  Small-Body Database para cuerpos menores/planetas enanos y NASA
  Planetary Fact Sheet para planetas; los valores se congelan como datos
  estáticos). Para cada cuerpo nuevo se registra al menos: nombre, tipo,
  semieje mayor, excentricidad, período orbital e inclinación. Criterio
  observable: cada registro del catálogo nuevo tiene esos campos con valor
  numérico válido (`a > 0`, `0 <= e < 1` para órbitas elípticas cerradas
  representadas, `T > 0`).

- RF-3 (órbita elíptica): MIENTRAS la simulación está en marcha, EL SISTEMA
  calcula la posición de cada cuerpo a partir de sus parámetros orbitales
  Keplerianos y del tiempo de simulación transcurrido (no por acumulación
  de pasos por fotograma), de forma que la trayectoria representada sea
  elíptica cuando `e > 0` y coherente con su período e inclinación.
  Criterio observable: para un cuerpo con `e > 0` la distancia al Sol
  varía a lo largo de una órbita (perihelio != afelio) y el cuerpo
  completa una vuelta al avanzar el tiempo en un período equivalente a `T`;
  los 8 planetas existentes también pasan a calcularse con este modelo
  (ver «Cambios respecto a Spec 007»).

- RF-4 (representación visual por tipo): EL SISTEMA representa los cuerpos
  según su tipo para mantener legibilidad y rendimiento: (a) los 8 planetas
  y los 10 planetas enanos se muestran como esferas 3D distinguibles (con
  color/tamaño diferenciado por cuerpo); (b) los asteroides y cometas se
  muestran como marcadores puntuales 3D de tamaño fijo en pantalla mínima
  legible (no esferas detalladas). Cada cuerpo nuevo muestra su órbita como
  línea visible cuando la escala/visibilidad lo permite. Criterio
  observable: en la escena hay 18 esferas (8 planetas + 10 enanos) y 40
  marcadores puntuales (30 asteroides + 10 cometas), cada uno asociado a un
  id del catálogo.

- RF-5 (selección): CUANDO la persona elige un cuerpo desde la lista O lo
  selecciona en la escena 3D, EL SISTEMA marca ese cuerpo como seleccionado
  (resaltado en la lista y en la escena) y muestra su panel de información.
  La lista es la vía de selección fiable para todos los cuerpos. Para
  marcadores puntuales pequeños (asteroides/cometas), el área de selección
  en escena tiene un objetivo mínimo equivalente a 24 px de lado (área de
  puntería) para puntero y toque táctil. Criterio observable: cada uno de
  los 58 cuerpos es seleccionable desde la lista; al seleccionar uno, el
  panel muestra su nombre y tipo.

- RF-6 (lista navegable): EL SISTEMA presenta la lista de cuerpos agrupada
  por tipo (Planetas, Planetas enanos, Asteroides, Cometas) y ofrece un
  filtro de texto por nombre (búsqueda local, sin red) que reduce la lista
  a coincidencias. CUANDO el filtro no coincide con ningún cuerpo, EL
  SISTEMA muestra un mensaje vacío claro en español. Criterio observable:
  existen las 4 agrupaciones; escribir parte de un nombre deja visibles solo
  las coincidencias.

- RF-7 (persistencia en localStorage): CUANDO la persona cambia la velocidad,
  cambia la selección de cuerpo, cambia el modo de cámara (seguimiento/libre)
  o cambia la fecha de simulación local mostrada (el día local simulado pasa a
  otro valor), EL SISTEMA guarda en `localStorage` el estado persistible
  actual bajo una única clave versionada (`sistema-solar:state`) con esta
  estructura mínima: `schemaVersion` (número entero, valor 1), `speed` (una de
  PAUSA/1x/2x/5x/10x), `simulatedDateLocal` (fecha de simulación en formato
  local `YYYY-MM-DD`, nunca UTC), `selectedBodyId` (id o `null`), `cameraMode`
  (`seguimiento` o `libre`). CUANDO la página se carga, SI existe un estado
  guardado válido y compatible (ver RF-8), ENTONCES EL SISTEMA restaura esos
  valores. Criterio observable: después de cambiar cualquiera de esos campos y
  recargar la página, la velocidad, la fecha de simulación local, la selección
  y el modo de cámara coinciden con los últimos valores guardados.

- RF-8 (recuperación ante estado inválido y compatibilidad): Esta spec
  define `schemaVersion = 1` (primera versión del estado persistido).
  CUANDO la página se carga, EL SISTEMA lee el estado guardado y aplica una
  sola de estas salidas, en este orden:
  - **Estado válido y compatible (v1):** SI `schemaVersion` es 1 y los campos
    tienen valores válidos (`speed` es una de PAUSA/1x/2x/5x/10x,
    `simulatedDateLocal` es una fecha local válida en formato `YYYY-MM-DD`,
    `cameraMode` es `seguimiento` o `libre`, y `selectedBodyId` es un id
    existente en el catálogo actual o `null`), ENTONCES EL SISTEMA restaura
    el estado completo.
  - **Selección inexistente con resto válido (v1):** SI `schemaVersion` es 1 y
    el resto de campos es válido, pero `selectedBodyId` no existe en el
    catálogo actual, ENTONCES EL SISTEMA conserva la velocidad, la fecha de
    simulación local y el modo de cámara guardados, y establece la selección
    en `null` (sin error bloqueante).
  - **Estado no confiable / no soportado:** SI falta el valor, el JSON es
    corrupto, `schemaVersion` es desconocida/no soportada, o falta algún
    campo mínimo / algún campo tiene un valor fuera del dominio esperado,
    ENTONCES EL SISTEMA descarta el estado guardado y arranca con el estado
    inicial por defecto (velocidad 1×, sin selección, cámara en vista libre,
    fecha de simulación = día actual en hora local), sin mostrar error
    bloqueante.
  Compromiso de compatibilidad hacia atrás (constitución): un estado
  `schemaVersion = 1` válido debe restaurarse siempre. Cualquier cambio futuro
  de formato deberá incluir migración desde versiones anteriores compatibles;
  solo se recurre al estado inicial por defecto cuando los datos son
  desconocidos/no soportados, corruptos o no confiables, para recuperar la app
  de forma segura sin romperla. Criterio observable: (a) estado v1 válido se
  restaura; (b) id seleccionado inexistente con resto v1 válido conserva
  velocidad/fecha/modo y deja selección `null`; (c) JSON corrupto o versión
  desconocida/no soportada carga el estado inicial por defecto y no produce
  error no capturado.

- RF-9 (adaptación móvil < 768 px): SI el viewport es menor a 768 px de
  ancho, ENTONCES EL SISTEMA muestra una disposición adaptada: controles
  de velocidad y vista libre alcanzables por toque (objetivo táctil mínimo
  44 x 44 px CSS), panel/lista usable sin tapar por completo la escena, y
  contenido desplazable verticalmente cuando no quepa. La interacción de
  cámara soporta gesto de pellizco para zoom y arrastre para orientar la
  vista. Criterio observable: a 360 px y 390 px de ancho no hay solape que
  impida pulsar controles o seleccionar desde la lista; los controles
  principales son visibles sin depender de puntero fino.

- RF-10 (accesibilidad): EL SISTEMA mantiene contraste legible en
  texto/controles, foco visible por teclado, nombres accesibles en
  controles interactivos y estado seleccionado anunciado (p. ej. mediante
  atributo de estado accesible en la lista). Los controles no dependen solo
  del color para comunicar estado. Criterio observable: todos los botones
  tienen nombre accesible; la selección actual es perceptible por teclado y
  lector de pantalla.

## Requisitos no funcionales

- RNF-1 (rendimiento escritorio): Con los 58 cuerpos cargados y la
  simulación en marcha, la escena se mantiene interactiva en escritorio de
  gama media con objetivo de **>= 30 fps**. Criterio de verificación:
  prueba manual reproducible en navegador real (herramientas de desarrollo,
  panel de rendimiento/FPS) con la escena mostrando los 58 cuerpos, durante
  al menos 30 segundos, observando que la tasa se mantiene en torno a 30 fps
  o más en el caso normal.

- RNF-2 (rendimiento móvil): Con los 58 cuerpos cargados y la simulación en
  marcha, la escena se mantiene interactiva en móvil/tablet de gama media
  con objetivo de **>= 24 fps**. Criterio de verificación: prueba manual
  reproducible en navegador real (emulación de dispositivo o dispositivo
  real) en viewport < 768 px, durante al menos 30 segundos, observando que
  la tasa se mantiene en torno a 24 fps o más en el caso normal.

- RNF-3 (persistencia): La persistencia usa exclusivamente `localStorage`
  del navegador. No se usan IndexedDB, backend ni servicios externos.

- RNF-4 (hora local): Toda fecha/tiempo mostrado o persistido de la
  simulación se maneja en hora local, nunca en UTC (constitución).

- RNF-5 (pruebas de lógica): La lógica pura (cálculos orbitales/tiempo,
  transformación de datos del catálogo, lectura/escritura/validación del
  estado persistido) se mantiene separada de la interfaz y se cubre con
  tests automáticos en Vitest. Criterio de verificación: `npm test` en
  verde.

- RNF-6 (idioma): La interfaz y documentación visible van en español; el
  código y los identificadores técnicos en inglés.

- RNF-7 (coherencia de arquitectura): La solución mantiene la separación
  existente por responsabilidades (datos, lógica pura, interfaz) coherente
  con la Spec 007; los detalles de estructura de archivos se definen en el
  plan.

## Casos límite

- Cuerpo con excentricidad alta (cometa): la órbita se representa sin romper
  la escena; el cuerpo sigue siendo seleccionable y su posición no produce
  valores no finitos.
- Cuerpo muy lejano (p. ej. Sedna, Bernardinelli-Bernstein): permanece en el
  catálogo y seleccionable por lista; la cámara/escala permite localizarlo
  mediante selección (la lista es la vía fiable).
- Selección de marcador pequeño en pantalla táctil: el área de puntería de
  24 px (RF-5) permite seleccionarlo; si falla el toque en escena, la lista
  permite seleccionarlo con certeza.
- `localStorage` no disponible, bloqueado, cuota excedida o error de
  escritura: la app sigue funcionando sin persistencia y sin error
  bloqueante.
- JSON corrupto o valor no esperado en `localStorage`: se aplica RF-8
  (estado no confiable => estado inicial por defecto).
- `schemaVersion` desconocida/no soportada: se aplica RF-8 (estado no
  soportado => estado inicial por defecto). Un estado `schemaVersion = 1`
  válido se restaura (compatibilidad hacia atrás); cambios futuros de formato
  deberán migrar desde versiones anteriores compatibles.
- `selectedBodyId` guardado que ya no existe en el catálogo, con el resto del
  estado v1 válido: se aplica RF-8 (se conserva velocidad, fecha de simulación
  local y modo de cámara; la selección pasa a `null`).
- Falta un campo mínimo o algún campo tiene un valor fuera del dominio
  esperado (p. ej. velocidad desconocida, fecha local inválida, modo de
  cámara inválido): se aplica RF-8 (estado no confiable => estado inicial
  por defecto).
- Recarga de página: sin estado válido guardado, la app vuelve al estado
  inicial definido (velocidad 1×, sin selección, cámara vista libre, fecha
  de simulación = día actual local).
- Rendimiento con 58 cuerpos activos: si baja de umbral en un equipo, la
  verificación se registra como fallo de RNF-1/RNF-2; la spec no añade
  degradación automática en este alcance.
- Cambio de velocidad durante seguimiento: la cámara mantiene el cuerpo
  seguido y la órbita no salta (cálculo por tiempo total simulado).

## Fuera de alcance

- Simulación de interacción gravitatoria N-cuerpos.
- Efemérides en tiempo real, precisión astronómica de posición al instante
  exacto o perturbaciones orbitales.
- Renderizado de atmósferas, texturas foto-realistas, colas de cometas
  volumétricas o anillos detallados.
- Colisiones, destrucción o edición de cuerpos por el usuario.
- Persistencia en backend, cuentas de usuario o sincronización multi-dispositivo.
- Soporte de idiomas distintos del español.
- Búsqueda remota/datos en vivo desde APIs externas.

## Criterios de aceptación

| ID | Criterio | Cubre |
|----|----------|-------|
| CA-1 | El catálogo contiene 58 cuerpos: los 8 planetas originales + los 50 de la lista nominal, sin ids duplicados. | RF-1 |
| CA-2 | Cada cuerpo nuevo tiene nombre, tipo y parámetros Keplerianos válidos (`a>0`, `0<=e<1`, `T>0`, `i` definido). | RF-1, RF-2 |
| CA-3 | Un cuerpo con excentricidad > 0 muestra distancia al Sol variable a lo largo de su órbita y completa una vuelta al avanzar el tiempo en su período. | RF-3 |
| CA-4 | Se ven 18 esferas (planetas + planetas enanos) y 40 marcadores puntuales (asteroides + cometas) asociados al catálogo. | RF-4 |
| CA-5 | Los 58 cuerpos se pueden seleccionar desde la lista; al seleccionar uno se resalta y el panel muestra su nombre y tipo. | RF-5, RF-6 |
| CA-6 | La lista está agrupada por tipo y el filtro por nombre reduce resultados; sin coincidencias muestra mensaje vacío en español. | RF-6 |
| CA-7 | Tras cambiar velocidad, selección, modo de cámara o fecha de simulación local y recargar, se restauran esos valores desde `localStorage` (`sistema-solar:state`, `schemaVersion=1`). | RF-7, RNF-3, RNF-4 |
| CA-8 | (a) Un estado `schemaVersion=1` válido se restaura completo. (b) Si el `selectedBodyId` guardado no existe pero el resto del estado v1 es válido, se conserva velocidad/fecha local/modo y la selección queda en `null`. (c) Con JSON corrupto, versión desconocida/no soportada, campos fuera de dominio o `localStorage` bloqueado/inaccesible, la app arranca en estado inicial por defecto sin error bloqueante. | RF-8 |
| CA-9 | En viewport < 768 px (p. ej. 390 px) los controles principales son táctiles (>=44x44 px), no se solapan y la lista permite seleccionar cuerpos. | RF-9 |
| CA-10 | Controles con nombre accesible, foco visible y estado de selección perceptible sin depender solo del color. | RF-10 |
| CA-11 | La escena mantiene >=30 fps en escritorio y >=24 fps en móvil en prueba manual reproducible de 30 s con 58 cuerpos. | RNF-1, RNF-2 |
| CA-12 | `npm test` pasa en verde para la lógica pura cubierta por esta spec. | RNF-5 |
| CA-13 | La fecha de simulación se muestra y persiste en hora local (formato local), nunca en UTC. | RNF-4, RF-7 |

## Cambios respecto a Spec 007

- **Órbitas**: cambia de órbitas circulares simplificadas a órbitas
  calculadas con parámetros Keplerianos (elípticas según `e` e inclinación).
  Los 8 planetas originales adoptan este mismo modelo para mantener
  coherencia.
- **Catálogo**: se amplía de 8 planetas a 58 cuerpos (8 planetas + 10
  planetas enanos + 30 asteroides + 10 cometas).
- **Persistencia**: antes no había persistencia (la app siempre iniciaba en
  limpio). Ahora se guarda/restaura estado en `localStorage` (RF-7/RF-8).
- **Viewport**: antes el soporte era escritorio/tablet con viewport >= 768 px.
  Ahora se adapta también a viewport < 768 px (móvil).
- **Selección/lista**: la lista pasa de 8 planetas a 58 cuerpos agrupados por
  tipo con filtro por nombre.
- **Se mantiene sin cambios**: interfaz en español, controles de velocidad
  PAUSA/1×/2×/5×/10× (1× = 1 día terrestre por segundo), fecha de
  simulación visible en hora local, seguimiento de cuerpo seleccionado y
  botón «Vista libre», zoom con límites y restablecimiento por «Vista
  libre», sin backend/cuentas/datos en vivo.

## Decisiones

- Los 50 cuerpos nuevos son reales, identificados por nombre, con
  parámetros orbitales propios, y se suman a los 8 planetas existentes
  (total 58). (Decisión usuario)
- Los 10 planetas enanos confirmados son: Plutón, Ceres, Eris, Haumea,
  Makemake, Gonggong, Quaoar, Sedna, Orcus, Salacia. Plutón cuenta dentro
  de estos 10. (Decisión usuario)
- La lista nominal de 30 asteroides y 10 cometas queda confirmada tal cual
  la de esta spec (lista definitiva). (Decisión usuario)
- Persistencia solo con `localStorage` (sin IndexedDB/backend). (Decisión
  usuario)
- Recuperación de persistencia: si el `selectedBodyId` guardado no existe
  pero el resto del estado v1 es válido y compatible, se conserva el resto y
  la selección pasa a `null`; si el estado es no confiable (corrupto, versión
  desconocida/no soportada o campos fuera de dominio), se arranca en estado
  inicial por defecto. (Decisión usuario)
- Compatibilidad hacia atrás: `schemaVersion=1` se restaura siempre que sea
  válido; cambios futuros de formato deberán migrar desde versiones
  anteriores compatibles. (Constitución, principio 5)
- Breakpoint móvil: viewport < 768 px. (Decisión usuario)
- El modelo orbital usa parámetros Keplerianos estáticos de referencia
  (no efemérides en tiempo real) para mantener la solución simple y
  verificable.
- La representación visual se diferencia por tipo (esferas para
  planetas/planetas enanos; marcadores puntuales para asteroides/cometas)
  para equilibrar legibilidad y rendimiento.

## Dudas abiertas

- [SUPUESTO] Los parámetros orbitales se tomarán de fuentes de referencia
  públicas (NASA/JPL Small-Body Database, NASA Planetary Fact Sheet) y se
  congelarán como datos estáticos. Si se prefiere otra fuente canónica, hay
  que indicarlo antes del plan.
- [SUPUESTO] Para cuerpos con `e >= 1` en alguna fuente puntual (no esperado
  en la lista confirmada), se usará una representación equivalente acotada o
  se sustituirá el cuerpo; la lista confirmada asume órbitas cerradas (`e < 1`).
- [SUPUESTO] El estado inicial por defecto al no haber persistencia válida se
  mantiene igual al de Spec 007 (velocidad 1×, sin selección, vista libre,
  fecha de simulación = día actual en hora local).
- [SUPUESTO] La compatibilidad hacia atrás de la persistencia se interpreta
  así: `schemaVersion=1` válida se restaura siempre; una futura `schemaVersion`
  superior deberá migrar desde v1 (y las compatibles anteriores) antes de
  restaurar; si no hay migración posible o los datos no son confiables, se usa
  estado inicial por defecto (recuperación segura).
