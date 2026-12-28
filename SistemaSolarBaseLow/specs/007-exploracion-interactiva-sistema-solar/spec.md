# Spec 007 — Exploración interactiva del sistema solar completo

Estado: aprobada — 2026-12-23, aprobada por el usuario tras la QA del
reviewer, integrando las 3 notas opcionales pendientes de este reviewer.

## Contexto y objetivo

Hoy el sistema muestra 8 planetas, 4 planetas enanos, la Luna de la
Tierra y el cometa Halley, pero la experiencia para un niño está
incompleta en varios puntos verificados en el estado actual:

- Pulsar un planeta no hace nada: la interfaz promete «haz clic en
  cualquier cuerpo celeste para aprender sobre él», pero ningún cuerpo
  se puede seleccionar y la ventana de información no se abre con un
  clic.
- No hay menú para elegir cuerpos: para encontrar Plutón o una luna
  lejana, el niño tiene que vagar por el espacio con el ratón.
- Los planetas enanos existen en los datos pero en la práctica no se
  ven: en modo didáctico quedan por delante del alejamiento máximo de
  la cámara, y falta uno de los cinco enanos oficiales (Haumea).
- Solo existe la Luna de la Tierra y, además, está colocada orbitando
  el Sol en vez de la Tierra, con lo que desaparece dentro del Sol;
  faltan las lunas de los demás planetas.
- El fondo de estrellas se pierde al alejar la cámara: su alcance es
  demasiado pequeño para ambos modos de escala.
- El modo «realista» no funciona de forma coherente: los planetas se
  dibujan siempre a escala didáctica mientras los cinturones y el
  cometa no, y no existe ningún botón para cambiar de modo.
- El cometa se oculta al apagar el interruptor de cinturones de
  asteroides, aunque es un elemento independiente.
- Los «Datos Clave» de la ficha educativa salen vacíos: ningún cuerpo
  tiene registrados su diámetro, distancia, año ni día.
- Tres textos educativos contienen errores factuales: el «día más
  largo» atribuido a Mercurio (es de Venus), la afirmación de que
  Makemake «tiene más masas que Plutón y Eris» (falsa) y una frase
  incoherente sobre la masa de Eris.

Objetivo: convertir la experiencia en una exploración completa e
interactiva: catálogo con todos los cuerpos principales del sistema
solar (Sol, 8 planetas mayores, los 5 planetas enanos oficiales más
Sedna como candidato enano, las 10 lunas principales seleccionadas y
los 3 cometas Halley, NEOWISE y Encke), posibilidad de
pulsar cualquier cuerpo o elegirlo desde un menú izquierdo para ver su
información educativa, órbitas elípticas que funcionen de forma
coherente en los dos modos de escala, y un fondo de estrellas que no
se pierda nunca.

## Usuarios

- **Niños de 7-12 años**: usuarios principales; necesitan cuerpos
  grandes y clicables, menús simples y información correcta en español
  sencillo.
- **Docentes y familias**: guían el aprendizaje; necesitan que el
  catálogo sea completo y los datos exactos.
- **Persona mantenedora del proyecto**: que conserva la experiencia
  coherente con la constitución (educación primero, accesibilidad
  infantil y precisión científica).

## Historias de usuario

- HU-1. Como niño de 7-12 años, quiero pulsar cualquier cuerpo celeste
  y ver una ventana con su información, para aprender sobre él de forma
  fácil y directa.
- HU-2. Como niño, quiero un menú a la izquierda con los planetas, los
  planetas enanos, las lunas y los cometas, para elegir y encontrar
  cada cuerpo sin perderme en el espacio.
- HU-3. Como niño, quiero que al alejar la cámara siga habiendo
  estrellas y pueda llegar a los cuerpos más lejanos, para no perder la
  referencia de que estoy en el espacio.
- HU-4. Como estudiante, quiero un modo con distancias astronómicas
  reales que funcione de verdad para todos los cuerpos, para comparar
  lo visual con lo real del sistema solar.
- HU-5. Como niño, quiero ver las lunas de cada planeta junto a él y
  saber cuántas tiene, para entender que no todos los planetas están
  solos.

## Definiciones

- **Modo didáctico**: modo de escala en el que las distancias y los
  tamaños se ajustan para que todos los cuerpos sean visibles, grandes
  y fáciles de pulsar para un niño. Es el modo por defecto al arrancar.
- **Modo realista**: modo de escala que usa las distancias astronómicas
  reales (unidades astronómicas, UA) para todos los cuerpos de la escena
  a la vez. Es el mismo modo que `docs/constitution.md` llama «modo
  astronómico»; en esta spec se usa el nombre «modo realista» por ser el
  que aparece ya en la aplicación.
- **Catálogo completo**: conjunto de cuerpos celestes que el sistema
  debe mostrar y permitir navegar: el Sol, los 8 planetas mayores, los
  5 planetas enanos reconocidos oficiales más Sedna (candidato enano),
  las 10 lunas principales seleccionadas y los 3 cometas Halley,
  NEOWISE y Encke.
- **Planeta enano reconocido**: cuerpo celeste reconocido oficialmente
  como planeta enano por la Unión Astronómica Internacional: Ceres,
  Plutón, Haumea, Makemake y Eris.
- **Candidato enano**: cuerpo celeste no reconocido oficialmente como
  planeta enano por la Unión Astronómica Internacional, incluido en el
  catálogo por su interés educativo: Sedna. Debe distinguirse
  claramente de los planetas enanos oficiales en el menú y en la
  información, para no confundir al niño.
- **Luna principal**: luna seleccionada de los planetas mayores y de
  Plutón (no el conjunto completo de lunas, que son cientos). Lista
  confirmada: Fobos y Deimos (Marte), Ío, Europa, Ganímedes y Calisto
  (Júpiter), Titán y Encélado (Saturno), Tritón (Neptuno) y Caront
  (Plutón).
- **Ventana de información**: panel que muestra los datos educativos
  del cuerpo seleccionado: nombre, tipo, datos clave y curiosidad
  «¿Sabías qué?».
- **Cuerpo seleccionado**: el cuerpo que se elige pulsándolo en la
  escena o en el menú. Solo puede haber uno a la vez.
- **Distancia al Sol / distancia a su planeta**: para planetas,
  planetas enanos y cometas, la ventana de información muestra la
  distancia media al Sol; para las lunas, la distancia a su planeta.

## Requisitos funcionales

- RF-1: EL SISTEMA mantendrá el fondo de estrellas visible a cualquier
  distancia de cámara, en los dos modos de escala: desde la posición
  inicial hasta el alejamiento máximo permitido en cada modo.
  Verificación: al alejar la cámara al máximo en cada modo, las
  estrellas siguen visibles en pantalla y no solo un vacío negro.
- RF-2: CUANDO la persona pulse sobre un cuerpo celeste en la escena,
  EL SISTEMA lo seleccionará y abrirá la ventana de información con sus
  datos. SI el cuerpo pulsado es una luna, ENTONCES se seleccionará
  solo esa luna y no su planeta.
- RF-3: MIENTRAS haya un cuerpo seleccionado, EL SISTEMA lo marcará
  visualmente para que se distinga del resto. CUANDO la persona pulse
  sobre el vacío de la escena (espacio sin cuerpo), ENTONCES EL SISTEMA
  cancelará la selección y quitará la marca; la ventana de información
  tendrá un botón «X» para cerrarla, y al cerrarla se cancelará la
  selección y se quitará la marca. CUANDO se cancele la selección por
  cualquiera de las dos vías (clic en el vacío o botón «X»), ENTONCES
  EL SISTEMA cerrará también la ventana de información.
- RF-4: EL SISTEMA mostrará en la ventana de información, para cada
  cuerpo del catálogo: su nombre, su tipo (categoría), sus datos clave
  numéricos (diámetro en km, distancia según la definición, duración
  del año en días terrestres, duración del día y, cuando exista un dato
  fiable, la temperatura media) y una curiosidad «¿Sabías qué?»
  adaptada a niños de 7-12 años. La temperatura media se mostrará SOLO
  cuando exista un dato fiable y verificable (los datos fiables son
  escasos para lunas y cometas). SI un dato no está disponible para un
  cuerpo, ENTONCES EL SISTEMA ocultará esa fila en vez de mostrarla
  vacía o inventada. SI el cuerpo es Sedna, ENTONCES su campo «tipo»
  indicará «Planeta enano candidato», para que el niño no lo confunda
  con los planetas enanos oficiales (definición de «Candidato enano»).
- RF-5: EL SISTEMA incluirá en el catálogo, además del Sol y los 8
  planetas mayores: los 5 planetas enanos reconocidos oficiales (Ceres,
  Plutón, Haumea, Makemake y Eris; Haumea debe añadirse porque hoy
  falta), Sedna como candidato enano, las 10 lunas principales (Fobos,
  Deimos, Ío, Europa, Ganímedes, Calisto, Titán, Encélado, Tritón y
  Caront) y los 3 cometas Halley, NEOWISE y Encke, cada uno con sus
  datos orbitales reales (semieje mayor, excentricidad e inclinación
  orbital) y su información educativa.
- RF-6: MIENTRAS se muestre una luna, EL SISTEMA la moverá orbitando su
  planeta correspondiente (no el Sol; en el caso de Caront, el planeta
  enano Plutón), en los dos modos de escala, de modo que se vea junto a
  ese planeta.
- RF-7: MIENTRAS el modo sea realista, EL SISTEMA mantendrá las lunas y
  los planetas enanos visibles y clicables: su zona cliclable se
  ampliará para que pulsarlos sea fácil aunque su tamaño real sea muy
  pequeño (principio de accesibilidad infantil).
- RF-8: MIENTRAS el modo sea didáctico, EL SISTEMA mostrará órbitas
  elípticas (no circulares) con distancias proporcionales a las
  distancias astronómicas reales, y todos los cuerpos quedarán lo
  bastante grandes y visibles para pulsarlos con facilidad; la cámara
  podrá alejarse hasta alcanzar y ver el cuerpo más lejano del catálogo.
  El «cuerpo más lejano» se define como el de mayor distancia media al
  Sol entre los cuerpos del catálogo en ese modo.
- RF-9: MIENTRAS el modo sea realista, EL SISTEMA usará las distancias
  astronómicas reales para todos los elementos de la escena a la vez
  (planetas, planetas enanos, lunas, cinturones de asteroides y de
  Kuiper y cometa), sin mezclar escalas, y la cámara podrá alejarse
  hasta ver el cuerpo más lejano del catálogo.
- RF-10: EL SISTEMA ofrecerá un selector para cambiar entre el modo
  didáctico (por defecto al arrancar) y el modo realista. CUANDO se
  cambie de modo, EL SISTEMA recalculará toda la escena con la escala
  del nuevo modo: sin escalas mixtas residuales, sin cuerpos duplicados
  y con los cinturones y los cometas recolocados de forma coherente.
- RF-11: EL SISTEMA mostrará los 3 cometas (Halley, NEOWISE y Encke)
  con independencia del interruptor de cinturones de asteroides:
  apagar los cinturones no ocultará los cometas y encenderlos no los
  duplicará.
- RF-12: EL SISTEMA mostrará un menú de navegación en el lado izquierdo
  de la pantalla con los cuerpos del catálogo agrupados por categoría
  (Sol, planetas mayores, planetas enanos, lunas y cometas), con un
  botón por cuerpo y su nombre en español, lo bastante grande para que
  un niño lo pulse con facilidad y sin submenús complejos. La categoría
  de planetas enanos incluirá a Sedna con una etiqueta que distinga a
  los oficiales de los candidatos, para no confundir al niño, y la
  categoría de cometas listará los 3 cometas por su nombre.
- RF-13: CUANDO se seleccione un cuerpo desde el menú, EL SISTEMA abrirá
  su ventana de información y enfocará la cámara sobre él para que se vea
  y pueda pulsarse en la escena.
- RF-14: EL SISTEMA solo mostrará textos del catálogo con exactitud
  factual: ninguna curiosidad ni comparación de ningún cuerpo del
  catálogo puede contener un error factual. Los errores conocidos que
  esta spec corrige son: el «día más largo» atribuido a Mercurio (ese
  récord es de Venus), la afirmación de que Makemake «tiene más masas
  que Plutón y Eris» (falsa) y la frase incoherente sobre la masa de
  Eris.

## Requisitos no funcionales

- RNF-1: Todos los textos visibles en español sencillo y amigable para
  niños de 7-12 años, incluidos los nombres que ve el niño (menú,
  etiquetas y ventana de información, en español, como exige RF-12);
  los nombres técnicos en inglés se refieren solo a los identificadores
  de código (nombres de variables y archivos), no a la interfaz.
- RNF-2: Accesibilidad infantil: botones grandes, colores de alto
  contraste y zonas clicables ampliadas en lunas y planetas enanos; el
  menú izquierdo debe ser usable en pantallas móviles sin tapar la
  ventana de información.
- RNF-3: Datos astronómicos exactos: los valores orbitales provienen de
  fuentes reconocidas (NASA JPL o Wikipedia con referencias verificadas),
  los períodos orbitales siempre en días terrestres (regla vigente del
  proyecto) y queda documentado qué está comprimido y qué es real en el
  modo didáctico. Esto aplica también a los datos de los cuerpos
  incluidos en esta spec (los 3 cometas, Sedna y las 10 lunas
  principales) y a cualquier temperatura mostrada: solo valores fiables
  y verificables, nunca inventados.
- RNF-4: Añadir las lunas y Haumea no debe romper la animación ni el
  renderizado actuales: los comandos de verificación del proyecto
  (chequeo de tipos y tests) pasan sin errores.
- RNF-5: Sin secretos ni datos personales en el repositorio.

## Casos límite

- **Alejamiento máximo en cada modo**: deben seguir visibles las
  estrellas y alcanzable el cuerpo más lejano del catálogo (RF-1, RF-8,
  RF-9).
- **Cambio de modo con la animación en marcha**: la escena se recalcula
  limpiamente; sin escalas mixtas, sin duplicar el cometa y con los
  cinturones recolocados (RF-10).
- **Clic sobre una luna en modo realista**: su tamaño real es diminuto;
  la zona cliclable ampliada debe permitir seleccionarla (RF-7). Si la
  superposición con su planeta impide el clic, la selección desde el menú
  debe funcionar como alternativa (RF-13).
- **Cuerpo con datos faltantes**: la ventana de información oculta la
  fila que falta, no se rompe y no inventa valores (RF-4).
- **Temperatura de lunas y cometas**: los datos fiables son escasos;
  cuando no exista un dato fiable y verificable, la fila se oculta en
  vez de inventarse (RF-4).
- **Sedna en el menú y en la información**: debe quedar claramente
  distinguida como candidato enano para que el niño no la confunda
  con los planetas enanos oficiales (definición de «Candidato enano»,
  RF-4 y RF-12).
- **Selección del Sol**: el Sol también está en el catálogo y debe tener
  su propia ventana de información (es una estrella, no un planeta).
- **Apagar el interruptor de cinturones**: los 3 cometas permanecen
  visibles (RF-11).
- **Dos lunas del mismo planeta muy juntas en pantalla**: ambas deben
  ser seleccionables por separado, sea por clic o por menú.

## Fuera de alcance

- El conjunto completo de lunas del sistema solar (cientos): solo las
  10 lunas principales confirmadas.
- Las lunas de los planetas enanos distintos de Plutón (Caront ya está
  incluido en el catálogo).
- Candidatos enanos distintos de Sedna.
- Rediseño del estilo visual, los shaders, las texturas o el
  posprocesado: ya está validado y no se ha pedido.
- El sistema de misiones y puntuación definido en los tipos del proyecto
  pero no implementado.
- La corrección global de todos los textos educativos de la aplicación:
  solo se corrigen los errores de los textos del catálogo (RF-14 y el
  criterio 4 de finalización); los demás textos de la aplicación quedan
  fuera de alcance.
- El cómo se implementa (archivos, funciones y algoritmos): materia del
  plan, no de esta spec.

## Criterios de finalización

1. Los RF-1 a RF-14 se verifican uno a uno en un navegador real
   (incluida la vista móvil): pulsando cada tipo de cuerpo, usando el
   menú, cambiando de modo y alejando la cámara al máximo en los dos
   modos.
2. Sin errores de JavaScript en la consola durante la verificación
   anterior.
3. Los comandos de verificación del proyecto en verde: chequeo de tipos
   (`npx tsc --noEmit`) y tests (`node --test` o el runner del proyecto).
4. Los textos educativos del catálogo revisados por exactitud factual;
   los tres errores conocidos (Mercurio, Makemake y Eris) corregidos.
   SI durante la revisión se detecta un error factual nuevo en los
   textos del catálogo, ENTONCES se corrige en esta misma spec antes de
   darla por validada (es el mismo esfuerzo y la verificación ya está
   en marcha).
5. Los períodos orbitales en días terrestres coherentes en todos los
   cuerpos del catálogo (regla vigente del proyecto).
6. MEMORY.md actualizado con el estado y las decisiones de esta spec.

## Dudas abiertas

Resueltas (ronda de clarificación, decisiones del usuario):

1. **Lunas**: las 9 principales más Caront → 10 lunas en el catálogo
   (lunas de los planetas mayores y de Plutón; las de los demás
   planetas enanos siguen fuera de alcance).
2. **Ventana de información**: temperatura media incluida como dato
   clave opcional; se muestra solo cuando exista un dato fiable y
   verificable (escaso para lunas y cometas).
3. **Errores de textos**: los 3 errores conocidos (Mercurio, Makemake
   y Eris) se corrigen en esta spec (RF-14).
4. **Cometas**: Halley más NEOWISE y Encke → 3 cometas en el catálogo.
5. **Planetas enanos**: los 5 oficiales (añadiendo Haumea) más Sedna
   como candidato enano (categoría no oficial, claramente etiquetada).
6. **Cancelación de selección** (decisión del usuario): se cancela con
   CLIC EN EL VACÍO (espacio sin cuerpo) y la ventana de información
   tiene una «X» para cerrarla; al cerrarla se quita la marca (RF-3).

No quedan dudas pendientes.

---

*Traza de cambios: la ronda anterior fue la corrección del QA del
reviewer sobre esta spec (RF-3, RF-4, RF-5, RF-8, RF-14, RNF-1,
definiciones y casos límite); esta ronda integra las 3 notas
opcionales pendientes del reviewer.*