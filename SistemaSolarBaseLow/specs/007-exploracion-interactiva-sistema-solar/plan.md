# Plan 007 — Exploración interactiva del sistema solar completo

Estado: borrador — pendiente de aprobación del usuario.

Spec de referencia: `specs/007-exploracion-interactiva-sistema-solar/spec.md`
(aprobada el 2026-12-23). Este plan traduce la spec a trabajo concreto en el
código actual. El usuario es principiante: cada decisión lleva su porqué y su
alternativa descartada.

## 1. Enfoque general: datos → escena → interfaz

Trabajamos en tres capas, en este orden, porque cada capa consume a la anterior:

1. **Datos** (`src/data/solarSystemData.ts` + tipos): primero el catálogo
   completo y correcto (RF-5, RF-14). Sin datos nuevos, la escena y el menú
   no tienen qué mostrar.
2. **Escena 3D** (física y renderizado): una sola regla de escala por modo
   (RF-8, RF-9), lunas junto a su planeta (RF-6), cámara y estrellas que
   alcancen al cuerpo más lejano (RF-1, RF-8, RF-9) y clic en los cuerpos
   (RF-2, RF-3, RF-7).
3. **Interfaz** (HUD): menú izquierdo (RF-12), ventana de información completa
   (RF-4, RF-3), selector de modo (RF-10) y enfoque de cámara al elegir desde
   el menú (RF-13).

Por qué este orden: los tipos y los datos son la base; la escena los consume;
la interfaz consume la selección que produce la escena. Así cada tarea queda
verificable con `npx tsc --noEmit` sin esperar a las siguientes.

**Nota sobre la Luna de la Tierra (recuento del catálogo):** la lista de «10
lunas principales» de la spec (Fobos, Deimos, Ío, Europa, Ganímedes, Calisto,
Titán, Encélado, Tritón y Caront) NO incluye la Luna de la Tierra, que ya
existe en los datos. La Luna de la Tierra se CONSERVA y se corrige para orbitar
la Tierra (RF-6 y RNF-4: no romper el renderizado actual). El catálogo de la
spec cuenta 28 cuerpos (Sol + 8 planetas + 6 enanos [5 oficiales + Sedna] + 10
lunas principales + 3 cometas); la escena y el menú muestran 29 (los 28 + la
Luna de la Tierra). La inclusion de la Luna de la Tierra en el menú cumple HU-2
(«encontrar cada cuerpo»); queda señalado en T8 para confirmación del usuario.

**Reglas del proyecto que este plan respeta (no las toca):**

- El tiempo viaja en **días** desde `App.tsx` (0,1 días por tick de 100 ms).
  El sistema de tiempo NO se modifica: `getMeanAnomaly` ya usa días y todos los
  períodos orbitales se guardan en días terrestres (regla vigente).
- Los períodos orbitales nuevos (lunas, cometas, Sedna, Haumea) se escriben
  SIEMPRE en días terrestres (criterio 5 de la spec).
- Código completo, sin abreviaturas ni `TODO` (constitución, principio 5).
- Interfaz en español, identificadores de código en inglés (principio 8).

## 2. Estado actual verificado (para no repetir errores)

Hechos comprobados en el código, que el plan corrige:

| # | Hallazgo en el código | Dónde | Lo corrige |
|---|----------------------|-------|------------|
| 1 | `applyDidacticScale` se aplica SIEMPRE, incluso en modo realista: los planetas se dibujan a escala didáctica en los dos modos | `SolarSystemScene.tsx` (líneas 96-111) | T4 / D3 |
| 2 | Los cinturones usan ×1 en modo realista pero los planetas ×200: escalas mixtas | `AsteroidAndCometSystems.tsx` (línea 43-45) | T4 / D3 |
| 3 | La Luna orbita el Sol (semieje 0,00257 UA desde el origen), no la Tierra | `solarSystemData.ts` (línea 492) | T3 / T5 |
| 4 | `radiusRealistic` está en unidades mezcladas: el Sol en UA (0,00465) y los planetas en radios terrestres (Tierra 1, Júpiter 11,2) | `solarSystemData.ts` | T2 / D4 |
| 5 | Los «Datos Clave» salen vacíos: ningún cuerpo tiene `diameterKm`, `distanceFromSunAU`, `dayDurationHours` ni `yearDurationDays` | `solarSystemData.ts` | T2 / T3 |
| 6 | La cámara didáctica corta en `maxDistance` 5000 y `far` 5000, pero Neptuno didáctico queda en 30,07×200 = 6014 y Sedna en ~101 000: el cuerpo más lejano es inalcanzable | `SolarSystemScene.tsx` (líneas 137-162) | T4 / D5 |
| 7 | Las estrellas tienen `radius` 600: se pierden al alejar la cámara en cualquiera de los dos modos | `SolarSystemScene.tsx` (línea 169) | T4 / D5 |
| 8 | Todo el componente de cinturones+cometas se gated por `showAsteroidBelt`: apagar cinturones oculta el cometa | `SolarSystemScene.tsx` (línea 232) | T4 / D7 |
| 9 | Ningún cuerpo responde a clic: el HUD promete «haz clic en cualquier cuerpo» pero no hay `onClick` ni `selectedBodyId` se llena nunca | `CelestialBody.tsx`, `App.tsx` | T6 |
| 10 | No existe selector de modo en la UI: `scaleMode` solo se lee, nadie lo cambia | `KidsSpaceHUD.tsx` | T9 |
| 11 | Falta Haumea (5º enano oficial) y Sedna; hay 3 textos con errores factuales (Mercurio «día más largo», Makemake «más masas que Plutón y Eris», frase incoherente de Eris) | `solarSystemData.ts` | T2 |
| 12 | Faltan las 10 lunas de la lista principal del catálogo (solo existe la Luna de la Tierra, que se conserva y se corrige) y 2 cometas | `solarSystemData.ts` | T3 |

## 3. Archivos y responsabilidades

| Archivo | Qué cambia | RF que cubre |
|---------|-----------|--------------|
| `src/types/astronomy.ts` | Campo opcional `parentBodyId?: string` en `CelestialBody`; nuevo valor `'PlanetaEnanoCandidato'` en `CelestialCategory` | RF-4, RF-5, RF-6 (base) |
| `src/data/solarSystemData.ts` | Catálogo completo: Haumea, Sedna, 10 lunas (con `parentBodyId`), 3 cometas; datos clave llenos; textos correctos | RF-5, RF-14, RNF-1, RNF-3 |
| `src/components/3d/SolarSystemScene.tsx` | Pipeline único de escala por modo; cámara/estrellas derivadas del cuerpo más lejano; lunas junto a su planeta; `selectedBodyId` como prop + marcador + clic en vacío + enfoque de cámara | RF-1, RF-2, RF-3, RF-6, RF-8, RF-9, RF-10, RF-13 |
| `src/components/3d/CelestialBody.tsx` | `onClick` de selección; zona cliclable ampliada en lunas y enanos | RF-2, RF-7, RNF-2 |
| `src/components/3d/AsteroidAndCometSystems.tsx` | Cinturones y cometas con el MISMO factor de escala del modo; cometas sin gate de cinturones | RF-9, RF-10, RF-11 |
| `src/components/ui/KidsSpaceHUD.tsx` | Menú izquierdo por categorías; ventana de información completa con «X»; selector de modo | RF-4, RF-10, RF-12, RF-13, RNF-1, RNF-2 |
| `src/App.tsx` | Conectar selección (clic y menú) y cambio de modo; pasar `selectedBodyId` a la escena | RF-2, RF-10, RF-13 |
| `src/utils/keplerPhysics.ts` | SIN CAMBIOS. La ecuación de Kepler ya funciona con tiempo en días y sirve para todos los cuerpos nuevos (incluida la órbita de cada luna respecto a su planeta) | — |

## 4. Funciones puras

La plantilla SDD pide funciones puras con «hoy» como parámetro. En este proyecto
no hay lógica de calendario en esta spec, así que el «hoy» se adapta a su
equivalente real: **el tiempo de simulación `t` (en días terrestres) se pasa
SIEMPRE como parámetro explícito**, nunca se lee de una variable global (coherente
con la regla vigente: el tiempo llega en días desde `App.tsx`).

Funciones puras que el plan introduce (sin React ni Three.js dentro):

- `getScaleFactorsForMode(mode: 'didactic' | 'realistic')` → factors de
  distancia y de radio de ese modo. Fuente única de verdad de las escalas
  (RF-8, RF-9, RF-10).
- `getFurthestBodyDistanceAU(bodies: CelestialBody[]): number` → la mayor
  distancia media al Sol del catálogo (la definición de «cuerpo más lejano»
  de RF-8/RF-9).
- `getCameraLimitsForMode(mode, furthestDistanceAU)` → posición inicial de la
  cámara, `far`, `minDistance` y `maxDistance` que cubran ese cuerpo con margen
  (RF-1, RF-8, RF-9).
- `getStarRadiusForMode(mode, furthestDistanceAU)` → radio de cobertura de las
  estrellas (RF-1).
- `resolveBodyPosition(body, parentPosition, t, factors)` → posición 3D de un
  cuerpo: si tiene `parentBodyId`, posición del padre + órbita propia; si no,
  órbita propia respecto al Sol (RF-6).
- `getDidacticMoonOrbitDistance(moonBody, planetDisplayedRadius)` → distancia
  de órbita didáctica de una luna que la saque claramente del radio mostrado
  del planeta (RF-6, RF-8).

## 5. Algoritmo (pseudocódigo de las DOS reglas decisivas)

Solo las reglas que son decisiones de diseño; el algoritmo fino lo escribe el
implementer (la ecuación de Kepler ya existe y se reutiliza).

```
// Regla de escala: UNA sola fuente, por modo (corrige las escalas mixtas)
función factoresDeModo(modo):
    si modo == didáctico:    devolver { distancia: ×200, radio: radiusDidactic × 4 }
    si modo == realista:     devolver { distancia: ×1000, radio: radiusRealistic en UA × 1000 }
    // 1 UA = 1000 unidades de escena en modo realista (ver decisión D3)

// Cámara y estrellas: derivadas del catálogo, NO constantes fijas
función límitesDeCámara(modo, cuerposDelCatálogo):
    alcance = mayorDistanciaAlSol(cuerpos) × factoresDeModo(modo).distancia
    devolver cámara/far/estrellas que cubran «alcance» con margen de seguridad
    // Así Sedna (~505 UA) queda alcanzable y las estrellas nunca se pierden

// Posición de una luna: siempre respecto a su planeta
función posiciónDe(cuerpo, t):
    si cuerpo.parentBodyId está vacío:
        devolver kepler(cuerpo, t) aplicado al factor de escala del modo
    padre = posiciónDe(cuerpoPadreDe(cuerpo), t)
    // En modo didáctico la órbita de la luna se multiplica por un múltiplo del
    // radio MOSTRADO del planeta, para que ninguna luna quede tragada por él
    // (ver decisión D6 y su justificación con números).
    devolver padre + kepler(órbitaDeLaLuna, t) escalada
```

## 6. Interfaz (qué verá el niño)

- **Menú izquierdo** (RF-12): panel con grupos «Sol», «Planetas mayores»,
  «Planetas enanos», «Lunas» y «Cometas». Un botón grande por cuerpo con su
  nombre en español. Sedna aparece con la etiqueta «Planeta enano candidato»
  para no confundir al niño. Sin submenús complejos (constitución, principio 3).
- **Ventana de información** (RF-4, RF-3): nombre, tipo, datos clave
  (diámetro en km, distancia según la definición — a lunas: distancia a su
  planeta —, año en días, día en horas y temperatura solo si existe dato
  fiable), curiosidad «¿Sabías qué?» y botón «X». Filas con datos faltantes se
  ocultan, nunca se inventan.
- **Selector de modo** (RF-10): dos botones grandes «Modo didáctico» /
  «Modo realista» en el HUD; didáctico es el default al arrancar.
- **Marcador de selección** (RF-3): anillo/halo de alto contraste alrededor
  del cuerpo seleccionado; se quita al cancelar.
- **Móvil** (RNF-2): el menú debe caber en pantallas móviles sin tapar la
  ventana de información (lo verifica el reviewer en vista móvil).

## 7. Decisiones de diseño (con alternativa descartada)

**D1. Las lunas se vinculan a su planeta con el campo `parentBodyId` en los datos.**
El tipo `CelestialBody` gana un campo opcional `parentBodyId?: string`. Las
lunas se mueven buscando su padre en los datos, no en código especial.
*Descartado:* mapa de «luna → planeta» hardcodeado dentro de la escena: se
reparte la información en dos sitios y se rompe cuando se añada una luna más.

**D2. Sedna entra con categoría nueva `'PlanetaEnanoCandidato'` en el tipo.**
El tipo `CelestialCategory` añade ese valor; así el campo «tipo» de la ventana
dice «Planeta enano candidato» de forma nativa (RF-4) y el menú la agrupa bien.
*Descartado:* solo una etiqueta en la UI usando `subcategory`: el tipo seguiría
mintiendo sobre qué es Sedna y cada pantalla tendría un caso especial.
*Nota de compatibilidad:* los campos nuevos son opcionales y el valor nuevo del
union no rompe datos existentes; los `switch` sobre categorías se completan en
cada archivo (sin abreviaturas).

**D3. Modo realista: 1 UA = 1000 unidades de escena para TODOS los elementos.**
Didáctico conserva sus factors ya vigentes y documentados (distancias ×200,
radios `radiusDidactic` ×4). Realista aplica ×1000 a distancias (planetas,
enanos, lunas, cinturones y cometas) y usa los radios reales en UA.
*Descartado A:* 1 UA = 1 unidad de escena: con la cámara a cientos de miles de
unidades, los cuerpos serían manchas de píxel y contradiría la cámara actual
(z=500 000). *Descartado B:* dejar las escalas mixtas actuales (planetas ×200
siempre + cinturones ×1): es exactamente el bug que describe la spec.

**D4. `radiusRealistic` se normaliza a radios reales en UA (RNF-3).**
Hoy el campo mezcla unidades (Sol en UA, planetas en radios terrestres, la Luna
con un valor dudoso 0,0027). Se reescribe con el valor real en UA y la fuente
verificada en comentario.
*Descartado:* mantener radios terrestres y convertir en el render: dos sistemas
de unidades en el mismo campo es la inconsistencia actual; la conversión viva en
la escena es donde se cuelan los errores.

**D5. Cámara, plano lejano y estrellas se derivan del cuerpo más lejano del
catálogo en cada modo, con margen.**
Ya no hay constantes fijas: `far`, `maxDistance` y el radio de las estrellas se
calculan desde la mayor distancia al Sol del catálogo × el factor del modo.
*Descartado:* constantes fijas (las de hoy): las estrellas se pierden al
alejarse (radius 600) y la cámara didáctica corta en 5000 cuando Neptuno
didáctico está en 6014 y Sedna en ~101 000.

**D6. Órbita didáctica de una luna = múltiplo del radio MOSTRADO de su planeta.**
En modo didáctico la distancia de la luna se calcula como un múltiplo del radio
que se le da al planeta (crece con la distancia real de la luna al planeta), así
ninguna luna queda dentro de la esfera del planeta.
*Descartado:* un factor único de escala para todas las lunas: no existe un factor
que funcione. Ejemplo con números reales: Júpiter se dibuja con radio 40
unidades; Ío (0,00282 UA) con factor ×2000 queda a 5,6 unidades (¡dentro de
Júpiter!); con ×20 000 sale a 56 pero Encélado (0,00159 UA) queda a 31,8 y
Saturno se dibuja con radio 32 (¡dentro de Saturno otra vez!). El múltiplo del
radio del planeta es la única regla que funciona para todos.

**D7. Los cometas tienen un único renderizador responsable y no dependen de los cinturones.**
`AsteroidAndCometSystems` sigue siendo el único que dibuja cometas (la nota
actual de `allBodies` se mantiene), pero dentro de ese componente los cinturones
se gated por `showAsteroidBelt` y los cometas se renderizan SIEMPRE.
*Descartado:* incluir cometas también en `allBodies`: duplicaría Halley al
encender cinturones (RF-11 lo prohíbe explícitamente).

**D8. Selección: clic en el cuerpo (`onClick` de la malla) + clic en el vacío
(puntero fuera de objetos de la escena) + botón «X» en la ventana; marcador =
anillo de alto contraste.**
Las dos vías de cancelación (RF-3) cierran la ventana y quitan la marca.
*Descartado A:* cambiar el color del cuerpo seleccionado: rompe las texturas
procedurales y la codificación de color educativa ya validada. *Descartado B:*
solo botón «X»: la spec exige además el clic en el vacío.

**D9. La «distancia a su planeta» de las lunas se lee de su `orbitalData.semiMajorAxis`.**
El semieje mayor de una luna ES su distancia media al planeta que orbita (p. ej.
la Luna: 0,00257 UA ≈ 384 400 km). La ventana lo muestra como «Distancia a su
planeta» para lunas y como «Distancia al Sol» para el resto.
*Descartado:* campo nuevo `distanceToPlanet`: duplica dato que ya existe y se
puede desincronizar.

**D10. Temperatura solo con fuente verificable; fila oculta si falta.**
`temperatureAvgCelsius` se llena solo para cuerpos con dato fiable de NASA/Wikipedia
(planetas sí; lunas y cometas casi nunca). Si falta, la ventana oculta la fila.
*Descartado:* estimar o inventar valores: RNF-3 lo prohíbe («nunca inventados»).

**D11. Zona cliclable ampliada en lunas y planetas enanos en los DOS modos.**
La spec (RF-7) la exige al menos en modo realista; la constitución (principio 3)
pide esferas de colisión ampliadas en lunas y enanos en general. Se hace siempre:
cumple las dos reglas a la vez y es más simple.
*Descartado:* solo en modo realista: obliga a un caso especial por modo y deja
el modo didáctico sin la protección que pide la constitución.

## 8. Estrategia de tests y verificación

- **Comando de verificación por tarea:** `npx tsc --noEmit` (chequeo de tipos,
  definido en «Comandos útiles» de AGENTS.md y en la constitución). Es el ÚNICO
  gate automatizado del proyecto: `node --test` hoy encuentra 0 tests (no hay
  suite de tests), así que no se inventa una: se documenta y se usa tsc.
- **Exactitud de datos:** tsc no valida números. Cada valor nuevo se contrasta
  con NASA JPL Horizons o Wikipedia con referencia verificada en comentario
  (RNF-3). El reviewer lo chequea en navegador al final.
- **Verificación RF por RF:** al terminar las tareas, el reviewer recorre los
  RF-1 a RF-14 en un navegador real (MCP chrome-devtools), incluida la vista
  móvil y la consola sin errores (criterios 1 y 2 de la spec). Eso NO es una
  tarea del implementer.
- **MEMORY.md:** lo actualiza el coordinator al final, no las tareas.

## 9. Cobertura de RF por parte del plan

| Parte del plan | RF/RNF que cubre |
|----------------|------------------|
| Tipos (T1) + datos (T2, T3) | RF-4 (datos), RF-5, RF-6 (base), RF-14 (textos), RNF-1, RNF-3 |
| Escala por modo + cámara/estrellas (T4, D3, D4, D5) | RF-1, RF-8, RF-9, RF-10 (recálculo), RNF-3, RNF-4 |
| Lunas junto a su planeta (T5, D1, D6) | RF-6, RF-7 (visual), RF-8 |
| Clic/marcador/cancelación (T6, D8, D11) | RF-2, RF-3, RF-7, RNF-2 |
| Ventana de información (T7, D9, D10) | RF-3 (cerrar), RF-4, RNF-1, RNF-2 |
| Menú + enfoque de cámara (T8) | RF-12, RF-13, RNF-1, RNF-2 |
| Selector de modo (T9) | RF-10, RNF-2 |
| Revisión factual (T10) | RF-14 (criterio 4) |
| Cometas independientes (T4, D7) | RF-11 |
| (sin secretos en el plan) | RNF-5 |

## 10. Riesgos y mitigaciones

1. **Sedna estira la escena didáctica**: ~505 UA ×200 ≈ 101 000 unidades de
   escena. La cámara y las estrellas crecen (D5, T4); a esa distancia Sedna se
   verá como un puntito. Mitigación: zona cliclable ampliada (D11) y el menú
   con enfoque de cámara (RF-13/T8) que acerca al niño a ella.
2. **`radiusRealistic` mezcla unidades hoy** (D4): si la normalización se salta,
   el modo realista dibuja tamaños errados y tsc NO lo detecta. Mitigación:
   contraste con fuentes (RNF-3) + chequeo visual del reviewer.
3. **Rendimiento**: 29 cuerpos en escena y menú (28 del catálogo + la Luna de la
   Tierra, que se conserva) + 3 colas de cometa (5000 partículas cada una)
   + 4500 partículas de cinturones. tsc no mide rendimiento. Mitigación: el
   reviewer comprueba la animación en navegador (RNF-4); si hace falta, se
   discuta como cambio de spec (la spec manda).
4. **Cambiar el tipo `CelestialCategory` obliga a completar todos los `switch`**
   (iconos, comparaciones, menú): la constitución prohíbe abreviaturas, así que
   cada archivo queda 100% completo en su tarea.
5. **Duplicación de cometas** si alguien los mete también en `allBodies`
   (RF-11): la regla D7 se documenta en el código con comentario.
6. **Datos dudosos de memoria** (órbitas de NEOWISE, Encke y Sedna): el plan NO
   inventa cifras; el implementador las fija con fuente verificada (RNF-3). Si
   una cifra no se puede verificar, se pregunta al coordinator antes de guardarla.

## 11. Qué NO hace este plan

- No modifica la física Kepler existente (`keplerPhysics.ts`): ya funciona con
  tiempo en días y se reutiliza para lunas y cometas nuevos.
- No toca el sistema de tiempo de `App.tsx` (días, 0,1 por tick).
- No rediseña shaders, texturas ni posprocesado (fuera de alcance de la spec).
- No implementa el sistema de misiones (fuera de alcance).
- No escribe los algoritmos finos de renderizado: eso es trabajo del implementer
  dentro de cada tarea; este plan fija las reglas y los límites.
