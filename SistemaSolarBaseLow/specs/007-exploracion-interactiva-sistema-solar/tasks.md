# Tareas 007 — Exploración interactiva del sistema solar completo

Estado: borrador — pendiente de aprobación del usuario.

Plan de referencia: `specs/007-exploracion-interactiva-sistema-solar/plan.md`.
Spec de referencia: `specs/007-exploracion-interactiva-sistema-solar/spec.md`
(aprobada). Las decisiones D1-D11 del plan se aplican en estas tareas.

## Cómo se trabaja

- El implementador ejecuta UNA tarea cada vez, en este orden (cada tarea depende
  de las anteriores). El coordinator comprueba `npx tsc --noEmit` tras cada una.
- Verificación después de CADA tarea: `npx tsc --noEmit` (es el único gate
  automatizado del proyecto; `node --test` hoy encuentra 0 tests).
- La verificación en navegador real (RF por RF, vista móvil, consola) la hace el
  reviewer al final: NO es una tarea de esta lista.
- MEMORY.md lo actualiza el coordinator: NO es una tarea de esta lista.
- Datos astronómicos nuevos: siempre con fuente verificada (NASA JPL Horizons o
  Wikipedia con referencia) en comentario; períodos orbitales SIEMPRE en días
  terrestres; si un dato no se puede verificar, se pregunta al coordinator antes
  de guardarlo (RNF-3).

---

- [x] **T1. Ampliar los tipos para lunas y candidatos enanos.** RF-4, RF-5, RF-6
  - Objetivo: preparar el terreno de datos: las lunas necesitan saber a qué
    planeta están atadas y Sedna necesita una categoría propia.
  - Archivos: `src/types/astronomy.ts`
  - Qué hacer: añadir el campo opcional `parentBodyId?: string` a `CelestialBody`
    (el id del planeta o planeta enano que el cuerpo orbita; vacío para el Sol,
    planetas, enanos y cometas) y añadir `'PlanetaEnanoCandidato'` al union
    `CelestialCategory` (decisión D2 del plan).
  - Hecho cuando: los dos cambios existen en el tipo, son compatibles con los
    datos actuales (campos opcionales, sin romper nada existente) y
    `npx tsc --noEmit` pasa sin errores.
  - Verificación: `npx tsc --noEmit`

- [ ] **T2. Completar los planetas enanos (Haumea + Sedna) y corregir los 3 textos errados.** RF-5, RF-14, RNF-1, RNF-3
  - Objetivo: cerrar el grupo de planetas enanos del catálogo y arreglar los
    errores factuales conocidos que la spec ordena corregir (RF-14).
  - Archivos: `src/data/solarSystemData.ts`
  - Qué hacer: (1) añadir Haumea como `PlanetaEnano` oficial con datos orbitales
    verificados y (2) añadir Sedna con categoría `'PlanetaEnanoCandidato'` y su
    etiqueta educativa «Planeta enano candidato»; (3) llenar `diameterKm`,
    `distanceFromSunAU`, `dayDurationHours` y `yearDurationDays` del Sol, los 8
    planetas mayores y los 6 enanos (Sedna incluido) con datos verificados; (4)
    corregir los tres textos: el «día más largo» de Mercurio (ese récord es de
    Venus), «Makemake tiene más masas que Plutón y Eris» (falsa) y la frase
    incoherente sobre la masa de Eris; (5) normalizar los `radiusRealistic` de
    estos cuerpos a radios reales en UA con fuente en comentario (decisión D4).
  - Hecho cuando: el archivo contiene los 5 enanos oficiales + Sedna con datos
    clave llenos y verificados, los 3 textos errados corregidos, los períodos en
    días y `npx tsc --noEmit` pasa sin errores.
  - Verificación: `npx tsc --noEmit`

- [ ] **T3. Añadir las 10 lunas principales y los 3 cometas del catálogo.** RF-5, RF-6, RNF-1, RNF-3
  - Objetivo: completar el catálogo con las lunas y los cometas que faltan.
  - Archivos: `src/data/solarSystemData.ts`
  - Qué hacer: (1) añadir las 10 lunas nuevas de la lista principal de la spec
    con sus datos orbitales reales en días y `parentBodyId`: Fobos y Deimos
    (Marte), Ío, Europa, Ganímedes y Calisto (Júpiter), Titán y Encélado
    (Saturno), Tritón (Neptuno) y Caront (Plutón); (2) poner `parentBodyId:
    'earth'` a la Luna de la Tierra existente (se conserva, hoy orbita el Sol en
    los datos y se corrige); (3) añadir los cometas NEOWISE y Encke con
    `specificConfig.cometConfig` (cola activada como Halley) y datos orbitales
    verificados en días; (4) llenar los datos clave de lunas y cometas
    (`diameterKm`, `dayDurationHours`, `yearDurationDays`; la temperatura solo
    con dato fiable — decisión D10; la distancia se leerá de la órbita — D9);
    (5) completar los exports de referencia al final del archivo.
  - Hecho cuando: `moons` tiene 11 entradas (la Luna de la Tierra + las 10 del
    catálogo, cada una con `parentBodyId` válido) y `comets` tiene 3, todos los
    períodos en días terrestres, los datos clave llenos o deliberadamente
    ausentes (fila oculta) y `npx tsc --noEmit` pasa.
  - Verificación: `npx tsc --noEmit`

- [ ] **T4. Escala coherente por modo + cámara y estrellas que alcancen al cuerpo más lejano.** RF-1, RF-8, RF-9, RF-10, RF-11, RNF-3, RNF-4
  - Objetivo: una sola regla de escala para todos los elementos en cada modo y
    una cámara/estrellas derivadas del catálogo (elimina las escalas mixtas y
    el fondo de estrellas que se pierde).
  - Archivos: `src/components/3d/SolarSystemScene.tsx`,
    `src/components/3d/AsteroidAndCometSystems.tsx`
  - Qué hacer: (1) crear las funciones puras del plan (`getScaleFactorsForMode`,
    `getFurthestBodyDistanceAU`, `getCameraLimitsForMode`, `getStarRadiusForMode`);
    (2) aplicar `applyDidacticScale` SOLO en modo didáctico (hoy se aplica
    siempre) y usar el factor del modo en TODOS los elementos: planetas, enanos,
    lunas, cinturones y cometas (modo realista: 1 UA = 1000 unidades de escena,
    decisiones D3 y D4 ya normalizadas en T2/T3); (3) derivados de cámara
    (`far`, `maxDistance`, posición inicial) y de estrellas (radio) que cubran al
    cuerpo más lejano del catálogo con margen en cada modo (D5); (4) dentro de
    `AsteroidAndCometSystems`: los cinturones gated por `showAsteroidBelt` y los
    cometas renderizados SIEMPRE, y en `SolarSystemScene` quitar el gate global
    que hoy oculta los cometas al apagar los cinturones (D7, RF-11), manteniendo
    la exclusión de cometas de `allBodies` para no duplicarlos.
  - Hecho cuando: en el código no queda ninguna escala mixta (todo lee el mismo
    factor por modo), los cometas se renderizan con independencia del interruptor
    de cinturones y `npx tsc --noEmit` pasa sin errores.
  - Verificación: `npx tsc --noEmit`

- [ ] **T5. Las lunas orbitan su planeta, no el Sol.** RF-6, RF-7, RF-8, RNF-2
  - Objetivo: mover cada luna junto a su planeta en los dos modos (hoy la Luna
    de la Tierra orbita el Sol y desaparece dentro de él).
  - Archivos: `src/components/3d/SolarSystemScene.tsx` (y `CelestialBody.tsx`
    si la posición se resuelve allí)
  - Qué hacer: crear la función pura `resolveBodyPosition(body, parentPosition, t, factors)`
    del plan: un cuerpo con `parentBodyId` se posiciona en la posición de su
    padre + su propia órbita Kepler; en modo didáctico la distancia de la órbita
    de la luna se calcula con `getDidacticMoonOrbitDistance` como múltiplo del
    radio MOSTRADO del planeta (D6), para que ninguna luna quede tragada por la
    esfera de su planeta; en modo realista, distancia real en UA escalada con el
    factor del modo. Caront orbita Plutón (es un enano: funciona igual).
  - Hecho cuando: las 10 lunas se posicionan respecto a su padre en los dos
    modos (la Luna de la Tierra ya no orbita el Sol), la animación actual sigue
    funcionando y `npx tsc --noEmit` pasa sin errores. La confirmación visual
    (lunas junto a su planeta) la hace el reviewer al final.
  - Verificación: `npx tsc --noEmit`

- [ ] **T6. Clic en un cuerpo: selección, marcador y cancelación.** RF-2, RF-3, RF-7, RNF-2
  - Objetivo: que pulsar un cuerpo lo seleccione y se marque, y que el vacío o
    la «X» cancelemos la selección (hoy ningún cuerpo responde a clics).
  - Archivos: `src/components/3d/CelestialBody.tsx`,
    `src/components/3d/SolarSystemScene.tsx`, `src/App.tsx`
  - Qué hacer: (1) `onClick` en la malla de `CelestialBody` que llama a la
    selección con el id del cuerpo pulsado (una luna selecciona solo la luna,
    RF-2); (2) pasar `selectedBodyId` de `App.tsx` a la escena y dibujar el
    marcador visual del cuerpo seleccionado: anillo/halo de alto contraste
    (D8); (3) clic en el vacío de la escena (puntero fuera de los objetos) que
    cancele la selección y quite la marca (RF-3); (4) zona cliclable ampliada en
    lunas y planetas enanos en los DOS modos (D11, RF-7 y constitución).
  - Hecho cuando: pulsar un cuerpo lo selecciona y lo marca, pulsar el vacío
    cancela selección y marca, y `npx tsc --noEmit` pasa sin errores.
  - Verificación: `npx tsc --noEmit`

- [ ] **T7. Ventana de información completa con «X» y datos clave reales.** RF-3, RF-4, RNF-1, RNF-2
  - Objetivo: que la ventana muestre los datos clave que hoy salen vacíos y
    pueda cerrarse con «X» cancelando la selección.
  - Archivos: `src/components/ui/KidsSpaceHUD.tsx`
  - Qué hacer: (1) mostrar en la ventana: nombre, tipo (categoría), diámetro en
    km, distancia (al Sol para planetas/enanos/cometas; a su planeta para lunas,
    leído de `orbitalData.semiMajorAxis` — D9), año en días, día en horas y
    temperatura media SOLO si existe el dato; (2) ocultar toda fila sin dato
    (nunca vacía ni inventada); (3) botón «X» que cierre la ventana y cancele la
    selección (`onBodySelect(null)`) y quite el marcador (RF-3); (4) Sedna muestra
    «Planeta enano candidato» como tipo; (5) textos en español sencillo (RNF-1).
  - Hecho cuando: la ventana muestra los datos clave de los 29 cuerpos visibles
    (28 del catálogo + la Luna de la Tierra) sin filas inventadas, la «X»
    cancela la selección y `npx tsc --noEmit` pasa sin errores.
  - Verificación: `npx tsc --noEmit`

- [ ] **T8. Menú izquierdo por categorías + enfoque de cámara al elegir.** RF-12, RF-13, RNF-1, RNF-2
  - Objetivo: que el niño pueda elegir cualquier cuerpo sin vagar por el espacio.
  - Archivos: `src/components/ui/KidsSpaceHUD.tsx`,
    `src/components/3d/SolarSystemScene.tsx`, `src/App.tsx`
  - Qué hacer: (1) menú izquierdo con los grupos «Sol», «Planetas mayores»,
    «Planetas enanos» (Sedna con etiqueta «candidato»), «Lunas» y «Cometas», un
    botón grande por cuerpo con nombre en español, sin submenús (RF-12, RNF-2);
    (2) al elegir desde el menú: abrir la ventana de información y enfocar la
    cámara sobre el cuerpo (la escena reacciona a `selectedBodyId` — RF-13);
    (3) el menú debe caber en pantallas móviles sin tapar la ventana de
    información (RNF-2).
  - Hecho cuando: los 29 cuerpos visibles (28 del catálogo + la Luna de la
    Tierra, que se incluye en el grupo «Lunas» para cumplir HU-2; ver nota del
    plan sobre este recuento) son alcanzables desde el menú, la selección desde
    el menú enfoca la cámara y abre la ventana, y `npx tsc --noEmit` pasa sin
    errores.
  - Verificación: `npx tsc --noEmit`

- [ ] **T9. Selector de modo didáctico ↔ realista en la UI.** RF-10, RNF-2
  - Objetivo: que exista el botón que la spec pide para cambiar de escala (hoy
    no existe: `scaleMode` solo se lee).
  - Archivos: `src/components/ui/KidsSpaceHUD.tsx`, `src/App.tsx`
  - Qué hacer: (1) dos botones grandes «Modo didáctico» / «Modo realista» en el
    HUD, con el modo didáctico activo por defecto al arrancar (RF-10); (2) al
    cambiar, `App.tsx` actualiza `config.scaleMode` y la escena recalcula todo
    con la pipeline de T4: sin escalas residuales, sin cuerpos duplicados y con
    cinturones y cometas recolocados (RF-10); (3) botones con alto contraste y
    tamaño infantil (RNF-2).
  - Hecho cuando: el selector existe en la UI, cambiar de modo recalcula la
    escena limpiamente (la confirmación visual la hace el reviewer) y
    `npx tsc --noEmit` pasa sin errores.
  - Verificación: `npx tsc --noEmit`

- [ ] **T10. Revisión factual de todos los textos del catálogo.** RF-14 (criterio 4 de la spec)
  - Objetivo: cerrar la exactitud factual: revisar cada curiosidad y comparación
    del catálogo y corregir cualquier error nuevo detectado en esta misma spec.
  - Archivos: `src/data/solarSystemData.ts` (y `KidsSpaceHUD.tsx` si hay textos
    comparativos con datos incorrectos)
  - Qué hacer: recorrer los 29 cuerpos visibles (28 del catálogo + la Luna de la
    Tierra) y contrastar cada
    `didYouKnow` y cada comparación visual con fuentes verificables (NASA JPL o
    Wikipedia con referencia); corregir los errores encontrados (los 3 conocidos
    ya se corrigieron en T2; aquí se cazan los nuevos, si los hay); verificar que
    los períodos orbitales de todos los cuerpos estén en días terrestres
    (criterio 5).
  - Hecho cuando: los textos del catálogo revisados cuerpo por cuerpo sin error
    factual conocido y `npx tsc --noEmit` pasa sin errores.
  - Verificación: `npx tsc --noEmit`

---

## Resumen de cobertura

| Tarea | RF/RNF |
|-------|--------|
| T1 | RF-4, RF-5, RF-6 (base de tipos) |
| T2 | RF-5, RF-14, RNF-1, RNF-3 |
| T3 | RF-5, RF-6, RNF-1, RNF-3 |
| T4 | RF-1, RF-8, RF-9, RF-10, RF-11, RNF-3, RNF-4 |
| T5 | RF-6, RF-7, RF-8, RNF-2 |
| T6 | RF-2, RF-3, RF-7, RNF-2 |
| T7 | RF-3, RF-4, RNF-1, RNF-2 |
| T8 | RF-12, RF-13, RNF-1, RNF-2 |
| T9 | RF-10, RNF-2 |
| T10 | RF-14 (criterio 4) |

Todos los RF-1 a RF-14 y los RNF-1 a RNF-5 quedan cubiertos por las 10 tareas.
La verificación final en navegador (criterios 1, 2 y la confirmación visual de
T4-T9) la hace el reviewer al terminar; MEMORY.md lo actualiza el coordinator.
