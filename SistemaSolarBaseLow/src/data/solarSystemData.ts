/**
 * Datos astronómicos completos del Sistema Solar para el Sistema Solar 3D Interactivo
 * 
 * Contiene: Sol, 8 planetas, 6 planetas enanos (5 oficiales + Sedna, candidato), 10 lunas principales,
 * el Cometa Halley y referencias a cinturones de asteroides y Kuiper.
 * Los datos son de referencia aproximada en unidades astronómicas y días terrestres.
 */

import {
  CelestialBody,
  SolarSystemData,
  RockyBodyConfig,
} from '../types/astronomy';

// ============================================================================
// CONFIGURACIÓN CONFIABLE DE PLANETAS ROCOSOS
// ============================================================================

const rockyConfig: RockyBodyConfig = {
  bumpIntensity: 0.6,
  roughnessMapEnabled: true,
};

const rockyConfigMutable: RockyBodyConfig = { ...rockyConfig };

// ============================================================================
// SOL
// ============================================================================

const sun: CelestialBody = {
  id: 'sun',
  name: 'Sol',
  displayName: 'Sol',
  category: 'Sol',
  orbitalData: {
    semiMajorAxis: 0,
    eccentricity: 0,
    inclinationDegrees: 0,
    orbitalPeriodDays: 0,
  },
  rotationData: {
    // La rotación del Sol es diferencial; se adopta el periodo sideral a la
    // latitud 16° que usa la NASA: 609.12 h (≈ 25.38 días). El valor viejo
    // 24.47 era el periodo ecuatorial pero expresado en DÍAS y mal etiquetado
    // como horas (fuente: NASA Sun Fact Sheet, solar rotation).
    axialTiltDegrees: 7.25,
    rotationPeriodHours: 609.12,
  },
  // Radio real en UA: radio ecuatorial 695 700 km / 149 597 870.7 km por UA
  // (NASA Planetary Fact Sheet). Decisión D4 del plan 007.
  radiusDidactic: 10,
  radiusRealistic: 0.004651,
  baseColorHex: '#FFA500',
  textureType: 'rocky',
  atmosphere: undefined,
  specificConfig: undefined,
  // Datos clave verificados (RNF-3): diámetro ecuatorial NASA; «día» = periodo
  // de rotación sideral adoptado por la NASA. La distancia al Sol y el año no
  // aplican al Sol (es el centro del sistema): se dejan vacíos y la ventana los
  // oculta (decisión D10 / tarea T7).
  diameterKm: 1391400,
  dayDurationHours: 609.12,
  educationalInfo: {
    name: 'Sol',
    category: 'Sol',
    didYouKnow: 'El Sol es una estrella de masa media que brilla gracias a la fusión nuclear de hidrógeno en helio.',
  },
};

// ============================================================================
// PLANETAS ROCOSOS
// ============================================================================

const mercury: CelestialBody = {
  id: 'mercury',
  name: 'Mercurio',
  displayName: 'Mercurio',
  category: 'PlanetaRocoso',
  subcategory: 'RocosoCraterizado',
  orbitalData: {
    semiMajorAxis: 0.387,
    eccentricity: 0.2056,
    inclinationDegrees: 7.0,
    orbitalPeriodDays: 87.97,
  },
  rotationData: {
    axialTiltDegrees: 0.03,
    rotationPeriodHours: 1407.6,
  },
  // Radio real en UA: radio ecuatorial 2 439.5 km / 149 597 870.7 km por UA
  // (NASA Planetary Fact Sheet, diámetro ecuatorial 4 879 km). Decisión D4.
  radiusDidactic: 1.2,
  radiusRealistic: 0.00001631,
  baseColorHex: '#B5B5B5',
  textureType: 'rocky',
  diameterKm: 4879,
  distanceFromSunAU: 0.387,
  dayDurationHours: 1407.6,
  yearDurationDays: 87.97,
  specificConfig: {
    rockyBodyConfig: rockyConfigMutable,
  },
  educationalInfo: {
    name: 'Mercurio',
    category: 'PlanetaRocoso',
    subcategory: 'RocosoCraterizado',
    // Texto corregido (RF-14): el récord del «día más largo» es de Venus
    // (≈ 243 días terrestres), no de Mercurio. Aquí va un dato verdadero:
    // Mercurio es el planeta más pequeño y tiene el año más corto (88 días).
    didYouKnow: 'Mercurio es el planeta más pequeño y el más cercano al Sol: su año dura solo 88 días terrestres.',
  },
};

const venus: CelestialBody = {
  id: 'venus',
  name: 'Venus',
  displayName: 'Venus',
  category: 'PlanetaRocoso',
  subcategory: 'EnvueltoEnNubes',
  orbitalData: {
    semiMajorAxis: 0.723,
    eccentricity: 0.0068,
    inclinationDegrees: 3.39,
    orbitalPeriodDays: 224.7,
  },
  rotationData: {
    axialTiltDegrees: 177.4,
    rotationPeriodHours: -5832.5,
  },
  // Radio real en UA: radio ecuatorial 6 052 km / 149 597 870.7 km por UA
  // (NASA Planetary Fact Sheet, diámetro ecuatorial 12 104 km). Decisión D4.
  radiusDidactic: 2.6,
  radiusRealistic: 0.00004046,
  baseColorHex: '#E8C872',
  textureType: 'gaseous',
  atmosphere: undefined,
  // Datos clave verificados (RNF-3). El «día» de Venus dura 5 832.5 h
  // (≈ 243 días terrestres), el más largo del sistema solar; su rotación es
  // retrógrada (el signo negativo de rotationPeriodHours lo indica), así que
  // dayDurationHours se da en valor absoluto. Fuente: NASA Planetary Fact Sheet.
  diameterKm: 12104,
  distanceFromSunAU: 0.723,
  dayDurationHours: 5832.5,
  yearDurationDays: 224.7,
  specificConfig: {
    rockyBodyConfig: {
      ...rockyConfigMutable,
      bumpIntensity: 0.2,
      roughnessMapEnabled: false,
      dynamicClouds: {
        enabled: true,
        rotationSpeedMultiplier: 0,
        textureType: 'water',
      },
    },
  },
  educationalInfo: {
    name: 'Venus',
    category: 'PlanetaRocoso',
    subcategory: 'EnvueltoEnNubes',
    didYouKnow: 'Venus gira al revés que la mayoría de los planetas: el Sol sale por el oeste.',
  },
};

const earth: CelestialBody = {
  id: 'earth',
  name: 'Tierra',
  displayName: 'Tierra',
  category: 'PlanetaRocoso',
  subcategory: 'OcéanosYContinente',
  orbitalData: {
    semiMajorAxis: 1,
    eccentricity: 0.0167,
    inclinationDegrees: 0.01,
    orbitalPeriodDays: 365.25,
  },
  rotationData: {
    axialTiltDegrees: 23.44,
    rotationPeriodHours: 23.93,
  },
  // Radio real en UA: radio ecuatorial 6 378 km / 149 597 870.7 km por UA
  // (NASA Planetary Fact Sheet, diámetro ecuatorial 12 756 km). Decisión D4.
  radiusDidactic: 5,
  radiusRealistic: 0.00004263,
  baseColorHex: '#1E90FF',
  textureType: 'rocky',
  // Datos clave verificados (RNF-3). El «día» se da como el periodo de rotación
  // sideral (23.93 h), coherente con rotationData y con la animación de la
  // escena. Fuente: NASA Planetary Fact Sheet.
  diameterKm: 12756,
  distanceFromSunAU: 1,
  dayDurationHours: 23.93,
  yearDurationDays: 365.25,
  atmosphere: undefined,
  specificConfig: {
    rockyBodyConfig: {
      ...rockyConfigMutable,
      bumpIntensity: 0.8,
      roughnessMapEnabled: true,
      oceansSpecular: {
        enabled: true,
        reflectivity: 0.3,
        colorHex: '#1E90FF',
      },
      dynamicClouds: {
        enabled: true,
        rotationSpeedMultiplier: 1.2,
        textureType: 'water',
      },
      cityLights: {
        enabled: true,
        intensity: 0.7,
        colorHex: '#FFD700',
      },
    },
  },
  educationalInfo: {
    name: 'Tierra',
    category: 'PlanetaRocoso',
    subcategory: 'OcéanosYContinente',
    didYouKnow: 'La Tierra es el único planeta conocido con vida.',
  },
};

const mars: CelestialBody = {
  id: 'mars',
  name: 'Marte',
  displayName: 'Marte',
  category: 'PlanetaRocoso',
  subcategory: 'RocosoCraterizado',
  orbitalData: {
    semiMajorAxis: 1.524,
    eccentricity: 0.0934,
    inclinationDegrees: 1.85,
    orbitalPeriodDays: 686.98,
  },
  rotationData: {
    axialTiltDegrees: 25.19,
    rotationPeriodHours: 24.62,
  },
  // Radio real en UA: radio ecuatorial 3 396 km / 149 597 870.7 km por UA
  // (NASA Planetary Fact Sheet, diámetro ecuatorial 6 792 km). Decisión D4.
  radiusDidactic: 1.5,
  radiusRealistic: 0.0000227,
  baseColorHex: '#C1440E',
  textureType: 'rocky',
  // Datos clave verificados (RNF-3). Fuente: NASA Planetary Fact Sheet.
  diameterKm: 6792,
  distanceFromSunAU: 1.524,
  dayDurationHours: 24.62,
  yearDurationDays: 686.98,
  specificConfig: {
    rockyBodyConfig: rockyConfigMutable,
  },
  educationalInfo: {
    name: 'Marte',
    category: 'PlanetaRocoso',
    subcategory: 'RocosoCraterizado',
    didYouKnow: 'Marte tiene el volcán más grande del sistema solar: el Monte Olimpo.',
  },
};

// ============================================================================
// GIGANTES GASEOSOS
// ============================================================================

const jupiter: CelestialBody = {
  id: 'jupiter',
  name: 'Júpiter',
  displayName: 'Júpiter',
  category: 'GiganteGasoso',
  orbitalData: {
    semiMajorAxis: 5.203,
    eccentricity: 0.0489,
    inclinationDegrees: 1.3,
    orbitalPeriodDays: 4332.6,
  },
  rotationData: {
    axialTiltDegrees: 3.13,
    rotationPeriodHours: 9.93,
  },
  // Radio real en UA: radio ecuatorial 71 492 km / 149 597 870.7 km por UA
  // (NASA Planetary Fact Sheet, diámetro ecuatorial 142 984 km). Decisión D4.
  radiusDidactic: 10,
  radiusRealistic: 0.0004779,
  baseColorHex: '#D8B08C',
  textureType: 'gaseous',
  // Datos clave verificados (RNF-3). Fuente: NASA Planetary Fact Sheet.
  diameterKm: 142984,
  distanceFromSunAU: 5.203,
  dayDurationHours: 9.93,
  yearDurationDays: 4332.6,
  specificConfig: {
    gasGiantConfig: {
      bandsTurbulence: 0.9,
      giantRedSpot: {
        enabled: true,
        positionX: 0.05,
        sizeMultiplier: 0.1,
        colorHex: '#8B2500',
      },
    },
  },
  educationalInfo: {
    name: 'Júpiter',
    category: 'GiganteGasoso',
    didYouKnow: 'Caben más de 1,300 Tierras dentro de Júpiter.',
  },
};

const saturn: CelestialBody = {
  id: 'saturn',
  name: 'Saturno',
  displayName: 'Saturno',
  category: 'GiganteGasoso',
  orbitalData: {
    semiMajorAxis: 9.537,
    eccentricity: 0.0542,
    inclinationDegrees: 2.49,
    orbitalPeriodDays: 10759.2,
  },
  rotationData: {
    axialTiltDegrees: 26.73,
    rotationPeriodHours: 10.66,
  },
  // Radio real en UA: radio ecuatorial 60 268 km / 149 597 870.7 km por UA
  // (NASA Planetary Fact Sheet, diámetro ecuatorial 120 536 km). Decisión D4.
  radiusDidactic: 8,
  radiusRealistic: 0.0004029,
  baseColorHex: '#E8D5A0',
  textureType: 'gaseous',
  // Datos clave verificados (RNF-3). Fuente: NASA Planetary Fact Sheet.
  diameterKm: 120536,
  distanceFromSunAU: 9.537,
  dayDurationHours: 10.66,
  yearDurationDays: 10759.2,
  specificConfig: {
    gasGiantConfig: {
      bandsTurbulence: 0.4,
      giantRedSpot: undefined,
      rings: {
        enabled: true,
        innerRadiusRatio: 1.2,
        outerRadiusRatio: 2.1,
        segmentCount: 128,
        transparencyAlpha: 0.85,
        divisionOfCassini: true,
        colorHex: '#C8A860',
      },
    },
  },
  educationalInfo: {
    name: 'Saturno',
    category: 'GiganteGasoso',
    didYouKnow: 'Un día en Saturno dura menos que un día en la Tierra.',
  },
};

const uranus: CelestialBody = {
  id: 'uranus',
  name: 'Urano',
  displayName: 'Urano',
  category: 'GiganteHielo',
  orbitalData: {
    semiMajorAxis: 19.19,
    eccentricity: 0.0472,
    inclinationDegrees: 0.77,
    orbitalPeriodDays: 30685,
  },
  rotationData: {
    axialTiltDegrees: 97.77,
    rotationPeriodHours: 17.2,
  },
  // Radio real en UA: radio ecuatorial 25 559 km / 149 597 870.7 km por UA
  // (NASA Planetary Fact Sheet, diámetro ecuatorial 51 118 km). Decisión D4.
  radiusDidactic: 4,
  radiusRealistic: 0.0001709,
  baseColorHex: '#67B5FF',
  textureType: 'icy',
  // Datos clave verificados (RNF-3). Fuente: NASA Planetary Fact Sheet.
  diameterKm: 51118,
  distanceFromSunAU: 19.19,
  dayDurationHours: 17.2,
  yearDurationDays: 30685,
  atmosphere: undefined,
  specificConfig: {
    gasGiantConfig: {
      bandsTurbulence: 0.2,
      giantRedSpot: undefined,
      rings: {
        enabled: true,
        innerRadiusRatio: 1.05,
        outerRadiusRatio: 1.4,
        segmentCount: 64,
        transparencyAlpha: 0.3,
        divisionOfCassini: false,
        colorHex: '#8A7FB5',
      },
    },
  },
  educationalInfo: {
    name: 'Urano',
    category: 'GiganteHielo',
    didYouKnow: 'Urano rota de lado: su polo norte apunta hacia el Sol.',
  },
};

const neptune: CelestialBody = {
  id: 'neptune',
  name: 'Neptuno',
  displayName: 'Neptuno',
  category: 'GiganteHielo',
  orbitalData: {
    semiMajorAxis: 30.07,
    eccentricity: 0.0086,
    inclinationDegrees: 1.77,
    orbitalPeriodDays: 60190,
  },
  rotationData: {
    axialTiltDegrees: 28.32,
    rotationPeriodHours: 16.1,
  },
  // Radio real en UA: radio ecuatorial 24 764 km / 149 597 870.7 km por UA
  // (NASA Planetary Fact Sheet, diámetro ecuatorial 49 528 km). Decisión D4.
  radiusDidactic: 3.5,
  radiusRealistic: 0.0001656,
  baseColorHex: '#3B5BFF',
  textureType: 'icy',
  // Datos clave verificados (RNF-3). Fuente: NASA Planetary Fact Sheet.
  diameterKm: 49528,
  distanceFromSunAU: 30.07,
  dayDurationHours: 16.1,
  yearDurationDays: 60190,
  atmosphere: undefined,
  specificConfig: {
    gasGiantConfig: {
      bandsTurbulence: 0.6,
      giantRedSpot: undefined,
      rings: undefined,
    },
  },
  educationalInfo: {
    name: 'Neptuno',
    category: 'GiganteHielo',
    didYouKnow: 'Las tormentas en Neptuno son la más rápida del sistema solar.',
  },
};

// ============================================================================
// PLANETAS ENANOS
// ============================================================================

const ceres: CelestialBody = {
  id: 'ceres',
  name: 'Ceres',
  displayName: 'Ceres',
  category: 'PlanetaEnano',
  orbitalData: {
    semiMajorAxis: 2.77,
    eccentricity: 0.075,
    inclinationDegrees: 0.4,
    // Periodo corregido (RNF-3): JPL phys_par y Britannica dan 4.61 años
    // siderales = 1 684 días terrestres; el valor viejo 1 630 era inconsistente
    // con su propio semieje 2.77 UA (Kepler: 2.77^1.5 ≈ 4.61 años).
    orbitalPeriodDays: 1684,
  },
  rotationData: {
    axialTiltDegrees: 7.5,
    rotationPeriodHours: 9.07,
  },
  // Radio real en UA: radio medio 469.7 km / 149 597 870.7 km por UA
  // (JPL Solar System Dynamics, phys_par). Decisión D4.
  radiusDidactic: 0.5,
  radiusRealistic: 0.00000314,
  baseColorHex: '#A8A888',
  textureType: 'rocky',
  // Datos clave verificados (RNF-3). Diámetro medio ~940 km (2 × radio medio
  // 469.7 km, JPL phys_par) y rotación 9.07 h (JPL: 0.37809 d); año = periodo
  // orbital en días terrestres (4.61 años, JPL phys_par).
  diameterKm: 940,
  distanceFromSunAU: 2.77,
  dayDurationHours: 9.07,
  yearDurationDays: 1684,
  educationalInfo: {
    name: 'Ceres',
    category: 'PlanetaEnano',
    didYouKnow: 'Ceres está en el cinturón principal de asteroides.',
  },
};

const pluton: CelestialBody = {
  id: 'pluton',
  name: 'Plutón',
  displayName: 'Plutón',
  category: 'PlanetaEnano',
  orbitalData: {
    semiMajorAxis: 39.48,
    eccentricity: 0.2488,
    inclinationDegrees: 17.2,
    orbitalPeriodDays: 90560,
  },
  rotationData: {
    axialTiltDegrees: 122.5,
    rotationPeriodHours: 153.3,
  },
  radiusDidactic: 0.4,
  radiusRealistic: 0.21,
  baseColorHex: '#D0D0D8',
  textureType: 'icy',
  educationalInfo: {
    name: 'Plutón',
    category: 'PlanetaEnano',
    didYouKnow: 'Plutón es más pequeño que la Luna.',
  },
};

const eris: CelestialBody = {
  id: 'eris',
  name: 'Eris',
  displayName: 'Eris',
  category: 'PlanetaEnano',
  orbitalData: {
    semiMajorAxis: 67.7,
    eccentricity: 0.093,
    inclinationDegrees: 44.0,
    orbitalPeriodDays: 203400,
  },
  rotationData: {
    axialTiltDegrees: 14.0,
    rotationPeriodHours: 25.9,
  },
  radiusDidactic: 0.25,
  radiusRealistic: 0.15,
  baseColorHex: '#C8B0B0',
  textureType: 'icy',
  educationalInfo: {
    name: 'Eris',
    category: 'PlanetaEnano',
    didYouKnow: 'Eris tiene más masa que Plutón y las tierras juntas.',
  },
};

const makemake: CelestialBody = {
  id: 'makemake',
  name: 'Makemake',
  displayName: 'Makemake',
  category: 'PlanetaEnano',
  orbitalData: {
    semiMajorAxis: 45.9,
    eccentricity: 0.063,
    inclinationDegrees: 39.2,
    orbitalPeriodDays: 111800,
  },
  rotationData: {
    axialTiltDegrees: 25.0,
    rotationPeriodHours: 22.5,
  },
  radiusDidactic: 0.3,
  radiusRealistic: 0.32,
  baseColorHex: '#D0C8C8',
  textureType: 'icy',
  educationalInfo: {
    name: 'Makemake',
    category: 'PlanetaEnano',
    didYouKnow: 'Makemake tiene más masas que Plutón y Eris.',
  },
};

// ============================================================================
// LUNA PRINCIPAL
// ============================================================================

const moon: CelestialBody = {
  id: 'moon',
  name: 'Luna',
  displayName: 'Luna',
  category: 'SatéliteNatural',
  orbitalData: {
    semiMajorAxis: 0.00257,
    eccentricity: 0.0549,
    inclinationDegrees: 5.14,
    orbitalPeriodDays: 27.3,
  },
  rotationData: {
    axialTiltDegrees: 6.68,
    rotationPeriodHours: 27.32,
  },
  radiusDidactic: 0.5,
  radiusRealistic: 0.0027,
  baseColorHex: '#C0C0C8',
  textureType: 'rocky',
  educationalInfo: {
    name: 'Luna',
    category: 'SatéliteNatural',
    didYouKnow: 'La Luna tiene una superficie con cráteres que parecen lunas más pequeñas.',
  },
};

// ============================================================================
// COMETA HALLEY
// ============================================================================

const halleyComet: CelestialBody = {
  id: 'halley-comet',
  name: 'Cometa Halley',
  displayName: 'Cometa Halley',
  category: 'Cometa',
  orbitalData: {
    semiMajorAxis: 17.83,
    eccentricity: 0.967,
    inclinationDegrees: 162.2,
    orbitalPeriodDays: 27400,
  },
  rotationData: {
    axialTiltDegrees: 122.2,
    rotationPeriodHours: 0.5,
  },
  radiusDidactic: 0.5,
  radiusRealistic: 0.0071,
  baseColorHex: '#D0D8E8',
  textureType: 'comet',
  specificConfig: {
    cometConfig: {
      highEccentricity: true,
      tail: {
        enabled: true,
        particleCount: 5000,
        opacity: 0.6,
        lengthMultiplier: 5,
        alwaysPointsAwayFromSun: true,
      },
      nucleus: {
        enabled: true,
        brightnessMultiplier: 2,
        textureType: 'icy',
      },
    },
  },
  educationalInfo: {
    name: 'Cometa Halley',
    category: 'Cometa',
    didYouKnow: 'El Halley regresa aproximadamente cada 76 años.',
  },
};

// ============================================================================
// CONSTRUCCIÓN DEL SISTEMA SOLAR COMPLETO
// ============================================================================

export const solarSystemData: SolarSystemData = {
  sun,
  planets: [mercury, venus, earth, mars, jupiter, saturn, uranus, neptune],
  dwarfPlanets: [ceres, pluton, eris, makemake],
  moons: [moon],
  comets: [halleyComet],
};

// ============================================================================
// HELPERS DE ACCESO RÁPIDO A DATOS DE PLANETAS
// ============================================================================

export function getBodyById(id: string): CelestialBody | undefined {
  if (id === 'sun') return sun;
  if (solarSystemData.planets.some((p) => p.id === id)) {
    return solarSystemData.planets.find((p) => p.id === id);
  }
  if (solarSystemData.dwarfPlanets.some((p) => p.id === id)) {
    return solarSystemData.dwarfPlanets.find((p) => p.id === id);
  }
  if (solarSystemData.moons.some((p) => p.id === id)) {
    return solarSystemData.moons.find((p) => p.id === id);
  }
  if (solarSystemData.comets.some((p) => p.id === id)) {
    return solarSystemData.comets.find((p) => p.id === id);
  }
  return undefined;
}

export function getAllBodies(): CelestialBody[] {
  return [
    sun,
    ...solarSystemData.planets,
    ...solarSystemData.dwarfPlanets,
    ...solarSystemData.moons,
    ...solarSystemData.comets,
  ];
}

// Referencias exportadas para uso en tests
export const sunData = sun;
export const mercuryData = mercury;
export const venusData = venus;
export const earthData = earth;
export const marsData = mars;
export const jupiterData = jupiter;
export const saturnData = saturn;
export const uranusData = uranus;
export const neptuneData = neptune;
export const ceresData = ceres;
export const plutonData = pluton;
export const erisData = eris;
export const makemakeData = makemake;
export const moonData = moon;
export const halleyCometData = halleyComet;
