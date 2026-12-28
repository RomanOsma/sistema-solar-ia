/**
 * ============================================================================
 *  src/data/solarSystemData.ts
 *  Catálogo completo del Sistema Solar con elementos orbitales reales
 *  (aproximados a época J2000), datos físicos y fichas educativas infantiles.
 *
 *  Conversiones usadas:
 *   - 1 UA (Unidad Astronómica) = 149.597.870,7 km
 *   - Ángulos orbitales almacenados en RADIANES.
 * ============================================================================
 */

import type { CelestialBodyData, Mission } from '../types/astronomy';

const AU_KM = 149597870.7;
const DEG = Math.PI / 180;

/** Convierte una distancia en UA a kilómetros. */
const au = (v: number): number => v * AU_KM;
/** Convierte grados a radianes. */
const deg = (v: number): number => v * DEG;

/**
 * SOL — nuestra estrella. Un enorme reactor de fusión que contiene
 * el 99,86 % de toda la masa del Sistema Solar.
 */
export const SUN: CelestialBodyData = {
  id: 'sol',
  name: 'Sol',
  emoji: '☀️',
  category: 'estrella',
  parentId: null,
  radiusKm: 696340,
  elements: { aKm: 0, e: 0, iRad: 0, omegRad: 0, argPeriRad: 0, periodDays: 1 },
  rotationPeriodHours: 609, // ~25,4 días en el ecuador
  axialTiltDeg: 7.25,
  color: '#fdb813',
  texture: 'helado', // no se usa: el Sol tiene shader de plasma propio
  facts: {
    diameterKm: 1391400,
    distanceToSunAU: 0,
    avgTemperatureC: 5500,
    dayLength: '~25 días terrestres',
    yearLength: '230 millones de años (gira alrededor de la galaxia)',
    kidComparison: 'Caben más de 1.300.000 Tierras dentro del Sol',
    funFact:
      'El Sol es una estrella: una bola gigantesca de gases que brilla porque fusiona hidrógeno. ¡Su luz tarda 8 minutos y 20 segundos en llegar a la Tierra!',
  },
  narration:
    'Hola, explorador. Este es el Sol, la estrella de nuestro sistema solar. Es una bola de gases extremadamente caliente. Dentro del Sol cabrían más de un millón de planetas Tierra. Su luz nos da calor y permite que exista la vida.',
};

/**
 * PLANETAS — los 8 planetas con elementos orbitales keplerianos reales.
 */
export const PLANETS: CelestialBodyData[] = [
  {
    id: 'mercurio',
    name: 'Mercurio',
    emoji: '☿️',
    category: 'rocoso',
    parentId: 'sol',
    radiusKm: 2439.7,
    elements: {
      aKm: au(0.3871),
      e: 0.2056,
      iRad: deg(7.005),
      omegRad: deg(48.331),
      argPeriRad: deg(29.124),
      periodDays: 87.969,
    },
    rotationPeriodHours: 1407.6,
    axialTiltDeg: 0.034,
    color: '#9c8e82',
    texture: 'mercurio',
    facts: {
      diameterKm: 4879,
      distanceToSunAU: 0.39,
      avgTemperatureC: 167,
      dayLength: '59 días terrestres',
      yearLength: '88 días terrestres',
      kidComparison: 'Mercurio es casi tan pequeño como nuestra Luna',
      funFact:
        'Mercurio es el planeta más rápido: ¡tarda solo 88 días en dar la vuelta al Sol! Pero su día es larguísimo: un día solar allí dura 176 días terrestres.',
    },
    narration:
      'Mercurio es el planeta más pequeño y el más cercano al Sol. Es un mundo rocoso lleno de cráteres, muy parecido a nuestra Luna. De día arde de calor y de noche se congela.',
  },
  {
    id: 'venus',
    name: 'Venus',
    emoji: '♀️',
    category: 'rocoso',
    parentId: 'sol',
    radiusKm: 6051.8,
    elements: {
      aKm: au(0.7233),
      e: 0.0068,
      iRad: deg(3.395),
      omegRad: deg(76.68),
      argPeriRad: deg(54.884),
      periodDays: 224.701,
    },
    rotationPeriodHours: -5832.5, // retrógrado: gira al revés
    axialTiltDeg: 177.4,
    color: '#e8c56f',
    texture: 'venus',
    atmosphereColor: '#ffd9a0',
    atmosphereIntensity: 0.9,
    cloudLayer: true,
    facts: {
      diameterKm: 12104,
      distanceToSunAU: 0.72,
      avgTemperatureC: 464,
      dayLength: '243 días terrestres (¡gira al revés!)',
      yearLength: '225 días terrestres',
      kidComparison: 'Venus es casi del tamaño exacto de la Tierra, pero es su gemela calientita',
      funFact:
        'Venus es el planeta más caliente porque sus nubes de ácido atrapan el calor como un invernadero gigante. Además, gira al revés que la Tierra: allí el Sol sale por el oeste.',
    },
    narration:
      'Venus es el planeta más caliente de todos. Está cubierto por nubes muy gruesas de ácido que atrapan el calor. Su superficie podría derretir el plomo. Además, Venus gira al revés que los demás planetas.',
  },
  {
    id: 'tierra',
    name: 'Tierra',
    emoji: '🌍',
    category: 'rocoso',
    parentId: 'sol',
    radiusKm: 6371,
    elements: {
      aKm: au(1.0000),
      e: 0.0167,
      iRad: deg(0.0),
      omegRad: deg(-11.26),
      argPeriRad: deg(114.208),
      periodDays: 365.256,
    },
    rotationPeriodHours: 23.934,
    axialTiltDeg: 23.44,
    color: '#4f9de8',
    texture: 'tierra',
    atmosphereColor: '#6fb8ff',
    atmosphereIntensity: 1.0,
    cloudLayer: true,
    cityLights: true,
    facts: {
      diameterKm: 12742,
      distanceToSunAU: 1.0,
      avgTemperatureC: 15,
      dayLength: '24 horas',
      yearLength: '365,25 días',
      kidComparison: 'La Tierra es la única esfera azul: 71 % de su superficie es océano',
      funFact:
        'La Tierra es el único planeta donde sabemos que existe la vida. Su delgada capa de aire azul se ve desde el espacio, y su Luna nos ayuda a mantener el equilibrio al girar.',
    },
    narration:
      'La Tierra es nuestro hogar. Es el único planeta conocido con vida, y por eso se ve azul desde el espacio: la mayor parte es océano. Tiene una Luna que la acompaña en su viaje alrededor del Sol.',
  },
  {
    id: 'marte',
    name: 'Marte',
    emoji: '♂️',
    category: 'rocoso',
    parentId: 'sol',
    radiusKm: 3389.5,
    elements: {
      aKm: au(1.5237),
      e: 0.0934,
      iRad: deg(1.85),
      omegRad: deg(49.579),
      argPeriRad: deg(286.502),
      periodDays: 686.98,
    },
    rotationPeriodHours: 24.623,
    axialTiltDeg: 25.19,
    color: '#d1603d',
    texture: 'marte',
    atmosphereColor: '#ff9d6f',
    atmosphereIntensity: 0.45,
    facts: {
      diameterKm: 6779,
      distanceToSunAU: 1.52,
      avgTemperatureC: -63,
      dayLength: '24,6 horas (¡casi como la Tierra!)',
      yearLength: '687 días terrestres',
      kidComparison: 'Marte tiene el volcán más grande del sistema solar: el Monte Olimpo, ¡3 veces más alto que el Everest!',
      funFact:
        'Marte es rojo por el óxido de hierro, como el metal oxidado. Allí está el Olympus Mons, el volcán más alto conocido, ¡3 veces más alto que el Everest! Los científicos ya han enviado robots exploradores a caminar por su superficie.',
    },
    narration:
      'Marte es el planeta rojo, llamado así por el color del óxido de hierro de su superficie. Tiene el volcán más grande de todo el sistema solar y dos lunas-pequeñas llamadas Fobos y Deimos. ¡Los robots exploradores ya caminan por allí!',
  },
  {
    id: 'jupiter',
    name: 'Júpiter',
    emoji: '♃',
    category: 'gigante-gas',
    parentId: 'sol',
    radiusKm: 69911,
    elements: {
      aKm: au(5.2026),
      e: 0.0489,
      iRad: deg(1.303),
      omegRad: deg(100.464),
      argPeriRad: deg(273.867),
      periodDays: 4332.59,
    },
    rotationPeriodHours: 9.925,
    axialTiltDeg: 3.13,
    color: '#d8a56c',
    texture: 'jupiter',
    atmosphereColor: '#e8c088',
    atmosphereIntensity: 0.55,
    facts: {
      diameterKm: 139820,
      distanceToSunAU: 5.2,
      avgTemperatureC: -108,
      dayLength: '9,9 horas (el día más corto)',
      yearLength: '11,9 años terrestres',
      kidComparison: 'Caben 1.300 Tierras dentro de Júpiter',
      funFact:
        'Júpiter es el gigante del sistema solar: es tan grande que dentro cabrían más de 1.300 Tierras. Su Gran Mancha Roja es una tormenta más grande que nuestro planeta entero que lleva siglos girando.',
    },
    narration:
      'Júpiter es el planeta más grande de todos. Es un gigante de gas con bandas de nubes de colores y una tormenta gigante llamada Gran Mancha Roja, que es más grande que la Tierra entera. Tiene más de noventa lunas.',
  },
  {
    id: 'saturno',
    name: 'Saturno',
    emoji: '🪐',
    category: 'gigante-gas',
    parentId: 'sol',
    radiusKm: 58232,
    elements: {
      aKm: au(9.5549),
      e: 0.0565,
      iRad: deg(2.485),
      omegRad: deg(113.665),
      argPeriRad: deg(339.392),
      periodDays: 10759.22,
    },
    rotationPeriodHours: 10.656,
    axialTiltDeg: 26.73,
    color: '#e5c78a',
    texture: 'saturno',
    atmosphereColor: '#f0d9a8',
    atmosphereIntensity: 0.5,
    rings: 'saturno',
    facts: {
      diameterKm: 116460,
      distanceToSunAU: 9.54,
      avgTemperatureC: -139,
      dayLength: '10,7 horas',
      yearLength: '29,4 años terrestres',
      kidComparison: 'Saturno es tan liviano que flotaría en una piscina gigante… ¡si hubiera una piscina lo bastante grande!',
      funFact:
        'Los anillos de Saturno están hechos de millones de trozos de hielo y roca, desdeos de polvo del tamaño de un grano de arena hasta bloques del tamaño de una casa. ¡Y son finísimos: solo 10 metros de grosor!',
    },
    narration:
      'Saturno es el planeta de los anillos, el más bonito del sistema solar. Sus anillos están hechos de millones de trozos de hielo y roca. Es tan liviano que flotaría en el agua. Tiene más de ciento cincuenta lunas.',
  },
  {
    id: 'urano',
    name: 'Urano',
    emoji: '🧊',
    category: 'gigante-hielo',
    parentId: 'sol',
    radiusKm: 25362,
    elements: {
      aKm: au(19.2184),
      e: 0.0457,
      iRad: deg(0.773),
      omegRad: deg(74.006),
      argPeriRad: deg(96.999),
      periodDays: 30688.5,
    },
    rotationPeriodHours: -17.24, // retrógrado y de lado
    axialTiltDeg: 97.77, // ¡gira de lado!
    color: '#7fd4d4',
    texture: 'urano',
    atmosphereColor: '#a8ecec',
    atmosphereIntensity: 0.5,
    rings: 'urano',
    facts: {
      diameterKm: 50724,
      distanceToSunAU: 19.2,
      avgTemperatureC: -195,
      dayLength: '17,2 horas (al revés)',
      yearLength: '84 años terrestres',
      kidComparison: 'Urano gira de lado como una pelota rodando: su eje está tumbado 98 grados',
      funFact:
        'Urano es el planeta más raro: gira completamente de lado, como si rodara por su órbita. Los científicos creen que hace mucho tiempo algo gigante chocó con él y lo tumbaron.',
    },
    narration:
      'Urano es un gigante de hielo azul verdoso y es uno de los planetas más fríos conocidos. Es especial porque gira de lado, como una pelota rodando. Tiene anillos finos y muchas lunas con nombres raros.',
  },
  {
    id: 'neptuno',
    name: 'Neptuno',
    emoji: '🔱',
    category: 'gigante-hielo',
    parentId: 'sol',
    radiusKm: 24622,
    elements: {
      aKm: au(30.1104),
      e: 0.0113,
      iRad: deg(1.77),
      omegRad: deg(131.784),
      argPeriRad: deg(273.187),
      periodDays: 60195,
    },
    rotationPeriodHours: 16.11,
    axialTiltDeg: 28.32,
    color: '#3f66d4',
    texture: 'neptuno',
    atmosphereColor: '#5f8cff',
    atmosphereIntensity: 0.6,
    facts: {
      diameterKm: 49244,
      distanceToSunAU: 30.1,
      avgTemperatureC: -201,
      dayLength: '16,1 horas',
      yearLength: '165 años terrestres',
      kidComparison: 'En Neptuno soplan los vientos más rápidos: ¡hasta 2.100 km/h, más rápido que un avión de combate!',
      funFact:
        'Neptuno fue el primer planeta descubierto con matemáticas: los astrónomos calcularon dónde debía estar antes de verlo por el telescopio. ¡Y allí llueve diamantes según los científicos!',
    },
    narration:
      'Neptuno es el planeta más lejano del Sol. Es azul oscuro y tiene los vientos más fuertes de todo el sistema solar. Fue descubierto gracias a las matemáticas antes de ser visto por un telescopio.',
  },
];

/**
 * PLANETAS ENANOS — mundos fascinantes que no lograron
 * "limpiar su órbita" de otros escombros.
 */
export const DWARF_PLANETS: CelestialBodyData[] = [
  {
    id: 'ceres',
    name: 'Ceres',
    emoji: '⚪',
    category: 'enano',
    parentId: 'sol',
    radiusKm: 473,
    elements: {
      aKm: au(2.7675),
      e: 0.0758,
      iRad: deg(10.593),
      omegRad: deg(80.329),
      argPeriRad: deg(73.6),
      periodDays: 1679.7,
    },
    rotationPeriodHours: 9.074,
    axialTiltDeg: 4,
    color: '#8a8580',
    texture: 'enano-hielo',
    facts: {
      diameterKm: 946,
      distanceToSunAU: 2.77,
      avgTemperatureC: -105,
      dayLength: '9 horas',
      yearLength: '4,6 años terrestres',
      kidComparison: 'Ceres es el objeto más grande del cinturón de asteroides: contiene un tercio de toda la masa del cinturón',
      funFact:
        'Ceres es el único enano del cinturón de asteroides y puede tener océanos de agua salada bajo su superficie. La nave Dawn lo fotografó y vio cráteres brillantes hechos de sal.',
    },
    narration:
      'Ceres es el objeto más grande del cinturón de asteroides entre Marte y Júpiter. Es un mundo enano helado que quizá esconda un océano bajo su superficie.',
  },
  {
    id: 'pluton',
    name: 'Plutón',
    emoji: '💔',
    category: 'enano',
    parentId: 'sol',
    radiusKm: 1188.3,
    elements: {
      aKm: au(39.482),
      e: 0.2488,
      iRad: deg(17.16),
      omegRad: deg(110.299),
      argPeriRad: deg(113.763),
      periodDays: 90560,
    },
    rotationPeriodHours: -153.3,
    axialTiltDeg: 122.53,
    color: '#c9a98f',
    texture: 'enano-hielo',
    facts: {
      diameterKm: 2376,
      distanceToSunAU: 39.5,
      avgTemperatureC: -229,
      dayLength: '6,4 días terrestres',
      yearLength: '248 años terrestres',
      kidComparison: 'Plutón es más pequeño que nuestra Luna y tiene una enorme mancha en forma de corazón',
      funFact:
        'Plutón tiene un corazón gigante dibujado en su superficie llamado Tombaugh Region. Su órbita es tan extraña que a veces está más cerca del Sol que Neptuno.',
    },
    narration:
      'Plutón era el noveno planeta, pero ahora es un planeta enano. Es muy frío y pequeño, y tiene una extraña mancha en forma de corazón. Su órbita cruza la de Neptuno.',
  },
  {
    id: 'eris',
    name: 'Eris',
    emoji: '❄️',
    category: 'enano',
    parentId: 'sol',
    radiusKm: 1163,
    elements: {
      aKm: au(67.78),
      e: 0.4407,
      iRad: deg(44.04),
      omegRad: deg(35.951),
      argPeriRad: deg(151.5),
      periodDays: 203830,
    },
    rotationPeriodHours: 378,
    axialTiltDeg: 78,
    color: '#d8d8de',
    texture: 'enano-hielo',
    facts: {
      diameterKm: 2326,
      distanceToSunAU: 67.8,
      avgTemperatureC: -231,
      dayLength: '15,7 días terrestres',
      yearLength: '558 años terrestres',
      kidComparison: 'Eris es casi del tamaño de Plutón pero está 3 veces más lejos del Sol',
      funFact:
        'Eris es el enano más masivo conocido y su hallazgo en 2005 provocó el debate que "quitó" el puesto de planeta a Plutón. ¡Tarda 558 años en dar una vuelta al Sol!',
    },
    narration:
      'Eris es el mundo enano más lejano y masivo conocido. Su descubrimiento hizo que los científicos reclasificaran a Plutón. Es una bola de hielo perdida en la oscuridad del espacio.',
  },
  {
    id: 'makemake',
    name: 'Makemake',
    emoji: '🟤',
    category: 'enano',
    parentId: 'sol',
    radiusKm: 715,
    elements: {
      aKm: au(45.43),
      e: 0.159,
      iRad: deg(28.95),
      omegRad: deg(79.32),
      argPeriRad: deg(157.6),
      periodDays: 111900,
    },
    rotationPeriodHours: 544,
    axialTiltDeg: 0,
    color: '#b0785a',
    texture: 'enano-hielo',
    facts: {
      diameterKm: 1430,
      distanceToSunAU: 45.4,
      avgTemperatureC: -239,
      dayLength: '22,6 días terrestres',
      yearLength: '306 años terrestres',
      kidComparison: 'Makemake es rojo-anaranjado como el nombre del dios de la Pascua de la isla de Pascua',
      funFact:
        'Makemake debe su nombre al dios creador de los Rapa Nui (isla de Pascua). Es rojo como el pan tostado y tiene una luna descubierta en 2016 que todavía no tiene nombre.',
    },
    narration:
      'Makemake es un mundo enano helado de color rojizo, nombrado como el dios creador de la isla de Pascua. Tarda más de 300 años en completar una órbita alrededor del Sol.',
  },
];

/**
 * LUNAS PRINCIPALES — satellites de planetas y enanos.
 * parentPlanetId indica a qué planeta pertenece (para el dock y la lógica de escena).
 */
export interface MoonEntry {
  body: CelestialBodyData;
  /** Id del planeta al que orbita (para agrupación en la UI). */
  parentPlanetId: string;
}

export const MOONS: MoonEntry[] = [
  {
    parentPlanetId: 'tierra',
    body: {
      id: 'luna',
      name: 'Luna',
      emoji: '🌙',
      category: 'luna',
      parentId: 'tierra',
      radiusKm: 1737.4,
      elements: {
        aKm: 384400,
        e: 0.0549,
        iRad: deg(5.145),
        omegRad: deg(125.08),
        argPeriRad: deg(318.15),
        periodDays: 27.322,
      },
      rotationPeriodHours: 655.7,
      axialTiltDeg: 6.68,
      color: '#b8b5ad',
      texture: 'rocoso',
      facts: {
        diameterKm: 3475,
        distanceToSunAU: 1.0,
        avgTemperatureC: -20,
        dayLength: '29,5 días terrestres',
        yearLength: '27,3 días (gira alrededor de la Tierra)',
        kidComparison: 'La Luna es tan grande, en proporción, que es el satélite natural más grande respecto a su planeta',
        funFact:
          'La Luna se aleja de la Tierra 3,8 cm cada año ¡exactamente lo que crecen tus uñas! Siempre nos muestra la misma cara porque gira sobre sí misma en el mismo tiempo que tarda en dar la vuelta a la Tierra.',
      },
      narration:
        'La Luna es nuestro único satélite natural. Siempre nos muestra la misma cara y causa las mareas de los océanos. Los primeros astronautas caminaron sobre ella en 1969.',
    },
  },
  {
    parentPlanetId: 'marte',
    body: {
      id: 'fobos',
      name: 'Fobos',
      emoji: '🥔',
      category: 'luna',
      parentId: 'marte',
      radiusKm: 11.27,
      elements: {
        aKm: 9376,
        e: 0.0151,
        iRad: deg(1.093),
        omegRad: deg(104.4),
        argPeriRad: deg(218.5),
        periodDays: 0.319,
      },
      rotationPeriodHours: 7.66,
      axialTiltDeg: 0,
      color: '#7a6a5c',
      texture: 'rocoso',
      facts: {
        diameterKm: 22.5,
        distanceToSunAU: 1.52,
        avgTemperatureC: -40,
        dayLength: '7,7 horas',
        yearLength: '7,7 horas (¡gira en menos de un día!)',
        kidComparison: 'Fobos es más pequeño que una ciudad: ¡solo 22 km de largo, con forma de patata!',
        funFact:
          'Fobos se acerca a Marte 1,8 cm cada año y dentro de 50 millones de años se romperá en pedazos formando un anillo alrededor de Marte. ¡Es una luna con los días contados!',
      },
      narration:
        'Fobos es la luna más grande de Marte y tiene forma de patata. Gira tan rápido que da tres vueltas a Marte en un solo día marciano. Algún día se romperá y formará un anillo.',
    },
  },
  {
    parentPlanetId: 'marte',
    body: {
      id: 'deimos',
      name: 'Deimos',
      emoji: '🥔',
      category: 'luna',
      parentId: 'marte',
      radiusKm: 6.2,
      elements: {
        aKm: 23463,
        e: 0.0005,
        iRad: deg(1.791),
        omegRad: deg(188.4),
        argPeriRad: deg(275.6),
        periodDays: 1.263,
      },
      rotationPeriodHours: 30.3,
      axialTiltDeg: 0,
      color: '#8a7a6a',
      texture: 'rocoso',
      facts: {
        diameterKm: 12.4,
        distanceToSunAU: 1.52,
        avgTemperatureC: -40,
        dayLength: '30,3 horas',
        yearLength: '1,3 días marcianos',
        kidComparison: 'Deimos cabe dentro de un estadio de fútbol: solo mide 12 km',
        funFact:
          'Deimos es tan pequeño y irregular que probablemente sea un asteroide capturado por la gravedad de Marte. Quizá Fobos y Deimos sean asteroides perdidos hace millones de años.',
      },
      narration:
        'Deimos es la luna más pequeña de Marte, apenas doce kilómetros de ancho. Probablemente es un asteroide que la gravedad de Marte atrapó hace mucho tiempo.',
    },
  },
  {
    parentPlanetId: 'jupiter',
    body: {
      id: 'io',
      name: 'Ío',
      emoji: '🌋',
      category: 'luna',
      parentId: 'jupiter',
      radiusKm: 1821.6,
      elements: {
        aKm: 421700,
        e: 0.0041,
        iRad: deg(0.05),
        omegRad: deg(175.9),
        argPeriRad: deg(224.3),
        periodDays: 1.769,
      },
      rotationPeriodHours: 42.5,
      axialTiltDeg: 0,
      color: '#e8d44f',
      texture: 'volcanico',
      facts: {
        diameterKm: 3643,
        distanceToSunAU: 5.2,
        avgTemperatureC: -143,
        dayLength: '42,5 horas',
        yearLength: '1,8 días (gira en menos de 2 días)',
        kidComparison: 'Ío es del tamaño de nuestra Luna pero es el mundo más volcánico: ¡tiene 400 volcanes!',
        funFact:
          'Ío es aplastada como una masa de plastilina por la gravedad de Júpiter y eso la calienta por dentro. Por eso escupe columnas de azufre 400 km hacia el espacio: es la luna más activa de todo el sistema solar.',
      },
      narration:
        'Ío es la luna más volcánica del sistema solar. Es aplastada y estirada por la gravedad de Júpiter, y eso produce volcanes que escupen fuego cientos de kilómetros hacia el espacio.',
    },
  },
  {
    parentPlanetId: 'jupiter',
    body: {
      id: 'europa',
      name: 'Europa',
      emoji: '🧊',
      category: 'luna',
      parentId: 'jupiter',
      radiusKm: 1560.8,
      elements: {
        aKm: 671034,
        e: 0.009,
        iRad: deg(0.471),
        omegRad: deg(271.4),
        argPeriRad: deg(212.6),
        periodDays: 3.551,
      },
      rotationPeriodHours: 85.2,
      axialTiltDeg: 0.1,
      color: '#c8b8a8',
      texture: 'helado',
      facts: {
        diameterKm: 3122,
        distanceToSunAU: 5.2,
        avgTemperatureC: -171,
        dayLength: '3,5 días',
        yearLength: '3,6 días',
        kidComparison: 'Bajo el hielo de Europa cabe el doble de agua que en todos los océanos de la Tierra',
        funFact:
          'Europa es la candidata número uno a albergar vida: bajo su corteza de hielo hay un océano oscuro y secreto. La nave NASA Europa Clipper viajera llegó en 2024 para estudiarlo.',
      },
      narration:
        'Europa es una luna de hielo que esconde un océano gigante bajo su superficie. Los científicos creen que podría haber vida en esas aguas oscuras y secretas.',
    },
  },
  {
    parentPlanetId: 'jupiter',
    body: {
      id: 'ganymede',
      name: 'Ganímedes',
      emoji: '🌑',
      category: 'luna',
      parentId: 'jupiter',
      radiusKm: 2634.1,
      elements: {
        aKm: 1070412,
        e: 0.0013,
        iRad: deg(0.205),
        omegRad: deg(93.7),
        argPeriRad: deg(63.6),
        periodDays: 7.155,
      },
      rotationPeriodHours: 171.7,
      axialTiltDeg: 0.32,
      color: '#9a8f84',
      texture: 'rocoso',
      facts: {
        diameterKm: 5268,
        distanceToSunAU: 5.2,
        avgTemperatureC: -163,
        dayLength: '7,2 días',
        yearLength: '7,2 días',
        kidComparison: 'Ganímedes es más grande que Mercurio: ¡es la luna más grande de todo el sistema solar!',
        funFact:
          'Ganímedes es la única luna con campo magnético propio: ¡tiene su propio pequeño imán dentro de la enorme magnetosfera de Júpiter! Es la luna más grande de todas y un posible hogar futuro.',
      },
      narration:
        'Ganímedes es la luna más grande de todo el sistema solar, más grande que Mercurio. Es la única luna con su propio campo magnético y quizá tenga un océano subterráneo.',
    },
  },
  {
    parentPlanetId: 'jupiter',
    body: {
      id: 'callisto',
      name: 'Calisto',
      emoji: '🌑',
      category: 'luna',
      parentId: 'jupiter',
      radiusKm: 2410.3,
      elements: {
        aKm: 1882709,
        e: 0.0074,
        iRad: deg(0.283),
        omegRad: deg(130.7),
        argPeriRad: deg(48.2),
        periodDays: 16.689,
      },
      rotationPeriodHours: 400.5,
      axialTiltDeg: 0.28,
      color: '#6a5f55',
      texture: 'rocoso',
      facts: {
        diameterKm: 4821,
        distanceToSunAU: 5.2,
        avgTemperatureC: -139,
        dayLength: '16,7 días',
        yearLength: '16,7 días',
        kidComparison: 'Calisto es tan vieja como el sistema solar: su superficie está llena de cráteres de 4.000 millones de años',
        funFact:
          'Calisto es una de las superficies más antiguas del sistema solar: no ha cambiado en 4.000 millones de años. Los científicos sospechan que bajo su superficie polvorienta podría esconderse un océano.',
      },
      narration:
        'Calisto es una luna oscura y antiguísima, cubierta de cráteres. Es uno de los lugares más antiguos que se conoce y quizá esconda agua bajo su superficie.',
    },
  },
  {
    parentPlanetId: 'saturno',
    body: {
      id: 'titan',
      name: 'Titán',
      emoji: '🎈',
      category: 'luna',
      parentId: 'saturno',
      radiusKm: 2574.7,
      elements: {
        aKm: 1221870,
        e: 0.0288,
        iRad: deg(0.348),
        omegRad: deg(184.9),
        argPeriRad: deg(341.7),
        periodDays: 15.945,
      },
      rotationPeriodHours: 382.7,
      axialTiltDeg: 0.3,
      color: '#d8a852',
      texture: 'helado',
      atmosphereColor: '#e8b86f',
      atmosphereIntensity: 0.7,
      facts: {
        diameterKm: 5150,
        distanceToSunAU: 9.54,
        avgTemperatureC: -179,
        dayLength: '16 días',
        yearLength: '16 días',
        kidComparison: 'Titán es la única luna con atmósfera densa: ¡aire como la Tierra pero de metano!',
        funFact:
          'En Titán llueve metano líquido y cae en ríos y mares. La sonda Huygens cayó allí en 2005: ¡la primera vez que algo de la Tierra aterriza en una luna lejana!',
      },
      narration:
        'Titán es la luna más interesante después de la Tierra. Tiene un cielo naranja, ríos de metano líquido y mares gigantes. Allí la NASA dejó una sonda que aterrizó en el año 2005.',
    },
  },
  {
    parentPlanetId: 'saturno',
    body: {
      id: 'encelado',
      name: 'Encélado',
      emoji: '💦',
      category: 'luna',
      parentId: 'saturno',
      radiusKm: 252.1,
      elements: {
        aKm: 238042,
        e: 0.0047,
        iRad: deg(0.009),
        omegRad: deg(239.8),
        argPeriRad: deg(243.1),
        periodDays: 1.37,
      },
      rotationPeriodHours: 32.9,
      axialTiltDeg: 0,
      color: '#f0f0f5',
      texture: 'helado',
      facts: {
        diameterKm: 504,
        distanceToSunAU: 9.54,
        avgTemperatureC: -201,
        dayLength: '1,4 días',
        yearLength: '1,4 días',
        kidComparison: 'Encélado es tan brillante que refleja casi el 100 % de la luz: es la luna más reflectante',
        funFact:
          'Encélado escupe géiseres de agua congelada desde su polo sur. Esa agua sale de un océano secreto bajo el hielo ¡y contiene los químicos que podrían hacer vida!',
      },
      narration:
        'Encélado es una luna de hielo blanquísima que escupe géiseres de agua al espacio. Bajo su hielo hay un océano con todo lo necesario para que pudiera existir vida.',
    },
  },
  {
    parentPlanetId: 'neptuno',
    body: {
      id: 'triton',
      name: 'Tritón',
      emoji: '🧊',
      category: 'luna',
      parentId: 'neptuno',
      radiusKm: 1353.4,
      elements: {
        aKm: 354759,
        e: 0.000016,
        iRad: deg(156.865), // órbita retrógrada
        omegRad: deg(53.6),
        argPeriRad: deg(114.9),
        periodDays: -5.877, // retrógrado
      },
      rotationPeriodHours: -141.0,
      axialTiltDeg: 156.9,
      color: '#c8d8e0',
      texture: 'helado',
      facts: {
        diameterKm: 2707,
        distanceToSunAU: 30.1,
        avgTemperatureC: -235,
        dayLength: '5,9 días (al revés)',
        yearLength: '5,9 días (gira al revés)',
        kidComparison: 'Tritón es la única luna grande que gira al revés: ¡seguro fue capturada de otra región!',
        funFact:
          'Tritón gira en dirección contraria a Neptuno, así que los científicos creen que nació en el cinturón de Kuiper y Neptuno la atrapó. Escupa géiseres de nitrógeno a 8 km de altura.',
      },
      narration:
        'Tritón es la luna más rara de Neptuno: gira al revés, así que probablemente fue capturada desde el cinturón de Kuiper. Es muy fría y tiene géiseres de nitrógeno.',
    },
  },
];

/**
 * COMETA HALLEY — el cometa más famoso, visitable desde la antigüedad.
 * Órbita altamente excéntrica (e = 0,967) e inclinada 162° (retrógrada).
 */
export const HALLEY: CelestialBodyData = {
  id: 'halley',
  name: 'Cometa Halley',
  emoji: '☄️',
  category: 'cometa',
  parentId: 'sol',
  radiusKm: 5.5,
  elements: {
    aKm: au(17.834),
    e: 0.96714,
    iRad: deg(162.254),
    omegRad: deg(58.409),
    argPeriRad: deg(111.332),
    periodDays: 27510, // ~75,3 años
  },
  rotationPeriodHours: 52.8,
  axialTiltDeg: 0,
  color: '#9fd8ff',
  texture: 'nucleo',
  facts: {
    diameterKm: 11,
    distanceToSunAU: 17.8,
    avgTemperatureC: -70,
    dayLength: '2,2 días',
    yearLength: '75,3 años terrestres',
    kidComparison: 'El núcleo de Halley es más pequeño que la ciudad de México, pero su cola puede durar más de 100 millones de km',
    funFact:
      'Halley vuelve a visitarnos cada 75 años. Se vio en el año 1066 ¡y fue pintado en el Tapiz de Bayeux! Su próxima visita será en 2061. ¡Puede que tú lo veas!',
  },
  narration:
    'Este es el cometa Halley, el cometa más famoso. Su núcleo es una bola de hielo y roca del tamaño de una ciudad, pero cuando se acerca al Sol, su cola brillante puede ser más larga que mil Soles. Vuelve cada setenta y cinco años.',
};

/** Lista maestra de todos los cuerpos clicables (Sol + planetas + enanos + lunas + cometa). */
export const ALL_BODIES: CelestialBodyData[] = [
  SUN,
  ...PLANETS,
  ...DWARF_PLANETS,
  ...MOONS.map((m) => m.body),
  HALLEY,
];

/** Mapa id → datos, para acceso O(1). */
export const BODY_BY_ID: Record<string, CelestialBodyData> = Object.fromEntries(
  ALL_BODIES.map((b) => [b.id, b]),
);

/** Lunas agrupadas por planeta padre (para el panel de selección). */
export const MOONS_BY_PARENT: Record<string, CelestialBodyData[]> = {};
for (const m of MOONS) {
  (MOONS_BY_PARENT[m.parentPlanetId] ??= []).push(m.body);
}

/**
 * MISIONES ESPACIALES — retos de exploración para el modo quiz.
 * Se presentan en orden; cada acierto suma puntos de "Cadete Espacial".
 */
export const MISSIONS: Mission[] = [
  {
    id: 'm1',
    prompt: 'Viaja hasta el único planeta que gira de lado como una pelota rodando.',
    hint: 'Pista: es azul verdoso y muy, muy frío…',
    targetId: 'urano',
    successMessage: '¡Increíble! Urano realmente rueda de lado por su órbita.',
  },
  {
    id: 'm2',
    prompt: 'Encuentra la luna volcánica más activa de todo el sistema solar.',
    hint: 'Pista: orbita a Júpiter y está amarilla como el limón…',
    targetId: 'io',
    successMessage: '¡Eres un experto! Ío escupe volcanes de azufre al espacio.',
  },
  {
    id: 'm3',
    prompt: 'Busca el planeta más caliente, envuelto en nubes de ácido.',
    hint: 'Pista: es el gemelo calientita de la Tierra…',
    targetId: 'venus',
    successMessage: '¡Caliente! Venus alcanza los 464 °C bajo sus nubes.',
  },
  {
    id: 'm4',
    prompt: 'Encuentra el cometa legendario que vuelve cada 75 años y tiene una cola gigante.',
    hint: 'Pista: fue pintado en el tapiz de Bayeux en el año 1066…',
    targetId: 'halley',
    successMessage: '¡Misión cumplida! Halley deja una estela de hielo brillante.',
  },
  {
    id: 'm5',
    prompt: 'Visita el planeta enano que tiene un corazón dibujado en su superficie.',
    hint: 'Pista: es frío, pequeño y estaba en el libro de los planetas…',
    targetId: 'pluton',
    successMessage: '¡Corazón encontrado! La región de Tombaugh en Plutón es real.',
  },
  {
    id: 'm6',
    prompt: 'Encuentra la luna más grande de todo el sistema solar (¡más grande que Mercurio!).',
    hint: 'Pista: orbita a Júpiter y tiene campo magnético propio…',
    targetId: 'ganymede',
    successMessage: '¡Gigante! Ganímedes es la luna reina del sistema solar.',
  },
  {
    id: 'm7',
    prompt: 'Viaja a la luna que esconde un océano secreto bajo su corteza de hielo.',
    hint: 'Pista: orbita a Júpiter y es blanquito como el papel…',
    targetId: 'europa',
    successMessage: '¡Agua encontrada! Europa es candidata número uno a tener vida.',
  },
  {
    id: 'm8',
    prompt: 'Encuentra el planeta rojo con el volcán más alto de todo el sistema solar.',
    hint: 'Pista: tiene dos lunas con forma de patata…',
    targetId: 'marte',
    successMessage: '¡Olympus Mons! El volcán de Marte es 3 veces más alto que el Everest.',
  },
];

/** Títulos de rango según puntuación (sistema de "Cadete Espacial"). */
export const RANKS: { min: number; title: string; emoji: string }[] = [
  { min: 0, title: 'Cadete Espacial', emoji: '🐣' },
  { min: 100, title: 'Explorador Junior', emoji: '🚀' },
  { min: 300, title: 'Piloto Estelar', emoji: '🛸' },
  { min: 500, title: 'Comandante Orbital', emoji: '🌟' },
  { min: 700, title: 'Leyenda del Sistema Solar', emoji: '👑' },
];