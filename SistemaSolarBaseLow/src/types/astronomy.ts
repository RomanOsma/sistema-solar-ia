/**
 * Tipos TypeScript para el Sistema Solar 3D Interactivo
 * 
 * Definición completa de tipos para cuerpos celestes, datos orbitales,
 * materiales y configuraciones del sistema solar.
 */

// ============================================================================
// TIPOS BÁSICOS DE DATOS ASTRONÓMICOS
// ============================================================================

/**
 * Datos orbitales para calcular posición de cuerpos celestes usando ecuación de Kepler
 */
export interface OrbitalData {
  /** Semieje mayor en unidades astronómicas (1 UA = distancia Tierra-Sol) */
  semiMajorAxis: number;
  
  /** Excentricidad orbital (0 = círculo perfecto, < 1 = elipse) */
  eccentricity: number;
  
  /** Inclinación respecto a la eclíptica en grados */
  inclinationDegrees: number;
  
  /** Periodo orbital en días terrestres */
  orbitalPeriodDays: number;
}

/**
 * Datos de rotación axial (giro sobre su propio eje)
 */
export interface RotationData {
  /** Inclinación axial en grados (ángulo entre eje de rotación y perpendicular al plano orbital) */
  axialTiltDegrees: number;
  
  /** Periodo de rotación en horas terrestres */
  rotationPeriodHours: number;
}

/**
 * Configuración de atmósfera para efectos Fresnel (halos brillantes alrededor del planeta)
 */
export interface AtmosphereConfig {
  /** Altura relativa de la atmósfera (0-1, donde 1 es muy espesa) */
  height: number;
  
  /** Intensidad del efecto Fresnel (brillo en el horizonte) */
  intensity: number;
  
  /** Color hexadecimal de la atmósfera */
  colorHex: string;
}

/**
 * Configuración para shaders personalizados GLSL
 */
export interface ShaderMaterialProps {
  /** Uniformes pasados desde TypeScript al shader */
  uniforms?: Record<string, any>;
  
  /** Vertex shader source code (GLSL) */
  vertexShader?: string;
  
  /** Fragment shader source code (GLSL) */
  fragmentShader?: string;
}

// ============================================================================
// TIPO PRINCIPAL: CUERPO CELESTE
// ============================================================================

/**
 * Categoría o tipo de cuerpo celeste para clasificación educativa
 */
export type CelestialCategory = 
  | 'Sol'
  | 'PlanetaRocoso'      // Mercurio, Venus, Tierra, Marte
  | 'GiganteGasoso'      // Júpiter, Saturno
  | 'GiganteHielo'       // Urano, Neptuno
  | 'PlanetaEnano'       // Ceres, Plutón, Eris, Makemake
  | 'PlanetaEnanoCandidato' // Sedna: candidato no reconocido por la UAI (spec 007, plan D2)
  | 'SatéliteNatural'    // Lunas
  | 'Cometa';

/**
 * Subcategoría para mayor especificidad educativa
 */
export type CelestialSubcategory = 
  | 'RocosoCraterizado'      // Mercurio, Marte (parcialmente)
  | 'EnvueltoEnNubes'        // Venus
  | 'OcéanosYContinente'     // Tierra
  | 'GiganteGasosoTurbulento' // Júpiter
  | 'Anillado'               // Saturno
  | 'HieloAzulado'           // Urano, Neptuno
  | 'PlanetaEnanoCinturon'   // Ceres (cinturón de asteroides)
  | 'PlanetaEnanoKuiper';    // Plutón, Eris, Makemake

/**
 * Información educativa para niños sobre el cuerpo celeste
 */
export interface EducationalInfo {
  /** Nombre corto del cuerpo celestial */
  name: string;
  
  /** Categoría principal (para insignia en UI) */
  category: CelestialCategory;
  
  /** Subcategoría detallada */
  subcategory?: CelestialSubcategory;
  
  /** Comparación visual para niños ("Caben X Tierras dentro de Y") */
  funFactComparison?: string;
  
  /** Curiosidad "¿Sabías qué?" adaptada a niños de 7-12 años */
  didYouKnow: string;
}

/**
 * Datos completos de un cuerpo celeste para renderizado 3D e información educativa
 */
export interface CelestialBody {
  // Identificación única
  id: string;
  
  // Información básica
  name: string;
  displayName: string; // Nombre mostrado en UI (puede diferir del nombre científico)
  category: CelestialCategory;
  subcategory?: CelestialSubcategory;
  
  // Vínculo orbital con el cuerpo padre (spec 007, decisión D1 del plan):
  // id del planeta o planeta enano que este cuerpo orbita. Las lunas lo
  // llenan con el id de su planeta (p. ej. la Luna de la Tierra usa
  // 'earth') y se mueven junto a él en vez de orbitar el Sol; el Sol,
  // los planetas mayores, los planetas enanos y los cometas lo dejan
  // vacío (sin campo).
  parentBodyId?: string;
  
  // Datos orbitales para física de Kepler
  orbitalData: OrbitalData;
  
  // Datos de rotación axial
  rotationData: RotationData;
  
  // Geometría visual (escalada didácticamente o astronómicamente)
  radiusDidactic: number;   // Radio en modo educativo (visible a simple vista)
  radiusRealistic: number;  // Radio real en UA (para escala astronómica)
  
  // Color base del cuerpo celestial
  baseColorHex: string;
  
  // Configuración de atmósfera para efecto Fresnel
  atmosphere?: AtmosphereConfig;
  
  // Referencia a textura procedural generada
  textureType: 'rocky' | 'gaseous' | 'icy' | 'gasGiant' | 'comet';
  
  // Información educativa para niños
  educationalInfo: EducationalInfo;
  
  // Datos técnicos adicionales (opcional)
  diameterKm?: number;     // Diámetro real en km
  distanceFromSunAU?: number; // Distancia promedio al Sol en UA
  temperatureAvgCelsius?: number; // Temperatura media en °C
  dayDurationHours?: number; // Duración del día en horas terrestres
  yearDurationDays?: number; // Duración del año en días terrestres
  
  // Configuraciones específicas por tipo de cuerpo
  specificConfig?: {
    rockyBodyConfig?: RockyBodyConfig;
    gasGiantConfig?: GasGiantConfig;
    cometConfig?: CometConfig;
  };
}

/**
 * Configuración específica para cuerpos rocosos (Mercurio, Venus, Tierra, Marte)
 */
export interface RockyBodyConfig {
  /** Intensidad del bump map para cráteres y relieve */
  bumpIntensity: number;
  
  /** Mapa de rugosidad superficial */
  roughnessMapEnabled: boolean;
  
  /** Especularidad de océanos (solo Tierra) */
  oceansSpecular?: {
    enabled: boolean;
    reflectivity: number; // 0-1
    colorHex: string;     // Color del agua
  };
  
  /** Nubes dinámicas independientes (solo Tierra, Venus) */
  dynamicClouds?: {
    enabled: boolean;
    rotationSpeedMultiplier: number; // Velocidad relativa a la superficie
    textureType: 'water' | 'sulfuric';
  };
  
  /** Mapa de luces nocturnas (solo Tierra) */
  cityLights?: {
    enabled: boolean;
    intensity: number; // 0-1
    colorHex: string;
  };
}

/**
 * Configuración específica para gigantes gaseosos (Júpiter, Saturno, Urano, Neptuno)
 */
export interface GasGiantConfig {
  /** Bandas turbulentas de atmósfera */
  bandsTurbulence?: number; // Intensidad del ruido en la textura
  
  /** Gran Mancha Roja específica para Júpiter */
  giantRedSpot?: {
    enabled: boolean;
    positionX: number;      // Posición relativa (-1 a 1)
    sizeMultiplier: number; // Tamaño relativo
    colorHex: string;
  };
  
  /** Anillos del planeta (solo Saturno, Urano tiene anillos tenues) */
  rings?: {
    enabled: boolean;
    innerRadiusRatio: number;   // Radio interno relativo al planeta
    outerRadiusRatio: number;   // Radio externo relativo al planeta
    segmentCount: number;       // Número de segmentos para geometría del anillo
    transparencyAlpha: number;  // Transparencia (0-1)
    divisionOfCassini?: boolean; // División visible de Cassino (solo Saturno)
    colorHex: string;           // Color base de los anillos
  };
}

/**
 * Configuración específica para cometas
 */
export interface CometConfig {
  /** Excéntricidad orbital realista (cometas tienen órbitas muy excéntricas) */
  highEccentricity: boolean;
  
  /** Cola de partículas/malla cónica translúcida */
  tail?: {
    enabled: boolean;
    particleCount: number;     // Número de partículas en la cola
    opacity: number;           // Opacidad (0-1)
    lengthMultiplier: number;  // Longitud relativa a distancia del Sol
    alwaysPointsAwayFromSun: boolean; // Cola siempre opuesta al Sol
  };
  
  /** Núcleo brillante */
  nucleus?: {
    enabled: boolean;
    brightnessMultiplier: number; // Brillo relativo
    textureType: 'icy' | 'dusty';
  };
}

// ============================================================================
// TIPOS PARA DATOS DE SISTEMA SOLAR COMPLETO
// ============================================================================

/**
 * Lista completa de cuerpos celestes del sistema solar para renderizado
 */
export interface SolarSystemData {
  /** Sol central */
  sun: CelestialBody;
  
  /** 8 planetas principales en orden desde el Sol */
  planets: CelestialBody[];
  
  /** Planetas enanos (Ceres, Plutón, Eris, Makemake) */
  dwarfPlanets: CelestialBody[];
  
  /** Lunas principales seleccionadas */
  moons: CelestialBody[];
  
  /** Cometa Halley con órbita excéntrica e inclinada */
  comets: CelestialBody[];
}

/**
 * Configuración global del sistema solar (escalas, tiempos, etc.)
 */
export interface SolarSystemConfig {
  /** Modo de escala: 'didactic' o 'realistic' */
  scaleMode: 'didactic' | 'realistic';
  
  /** Multiplicador de velocidad temporal actual */
  timeSpeedMultiplier: number; // 0 = pausa, >1 = aceleración
  
  /** Fecha simulada en el calendario del sistema solar */
  simulatedDate?: Date;
  
  /** Mostrar trayectorias orbitales (líneas) */
  showOrbits: boolean;
  
  /** Mostrar etiquetas de nombres con HTML */
  showLabels: boolean;
  
  /** Mostrar cinturones de asteroides y cometas */
  showAsteroidBelt: boolean;
  
  /** Mostrar planetas enanos y lunas (por defecto sí) */
  showDwarfPlanetsAndMoons: boolean;
}

// ============================================================================
// TIPOS PARA COMPONENTES UI/UX INFANTIL
// ============================================================================

/**
 * Estado del panel educativo lateral desplegable
 */
export interface EducationalPanelState {
  /** Cuerpo celestial seleccionado actualmente (null si ninguno) */
  selectedBodyId: string | null;
  
  /** Panel abierto/cerrado */
  isOpen: boolean;
}

/**
 * Datos mostrados en la ficha educativa infantil
 */
export interface EducationalCardData {
  /** Insignia de categoría con icono y texto */
  categoryBadge: {
    type: CelestialCategory;
    icon: string; // Emoji o SVG path
    colorTheme: string; // Color hexadecimal para temas visuales
  };
  
  /** Comparaciones visuales fáciles de imaginar */
  visualComparisons: Array<{
    description: string;
    emoji: string;
  }>;
  
  /** Datos clave numéricos */
  keyStats: {
    diameterKm?: number;
    distanceFromSunAU?: number;
    temperatureAvgCelsius?: number;
    dayDurationHours?: number;
    yearDurationDays?: number;
  };
  
  /** Curiosidad fascinante adaptada a niños */
  didYouKnowSection: {
    question: string;
    answer: string;
  };
}

/**
 * Sistema de misiones espaciales interactivas
 */
export interface SpaceMissionSystem {
  /** Misión activa actualmente (null si ninguna) */
  activeMission: Mission | null;
  
  /** Puntuación total del cadete espacial */
  score: number;
  
  /** Historial de misiones completadas */
  completedMissions: string[]; // IDs de misiones completadas
}

/**
 * Definición de una misión espacial para niños
 */
export interface Mission {
  id: string;
  title: string;
  description: string;
  hint: string; // Pista si el niño se atasca
  
  /** Cuerpo celestial objetivo (respuesta correcta) */
  targetBodyId: string;
  
  /** Tipo de misión para categorización educativa */
  missionType: 'rotation' | 'distance' | 'size' | 'atmosphere' | 'orbit';
}

/**
 * Estado del control temporal en la UI
 */
export interface TimeControlState {
  /** Velocidad actual (0 = pausa, >1 = aceleración) */
  speedMultiplier: number;
  
  /** Fecha simulada actual */
  simulatedDate: Date;
  
  /** Posición del slider de velocidad (0-100) */
  sliderPosition: number;
}

// ============================================================================
// TIPOS PARA SHADERS GLSL PERSONALIZADOS
// ============================================================================

/**
 * Uniformes comunes para shaders de cuerpos celestes
 */
export interface CommonShaderUniforms {
  /** Tiempo en segundos para animaciones */
  uTime: Float32Array; // [time]
  
  /** Posición del Sol (dirección de luz) */
  uSunPosition: Float32Array; // [x, y, z]
  
  /** Color base del cuerpo celestial */
  uBaseColor: Float32Array; // [r, g, b]
}

/**
 * Uniformes específicos para shader del Sol (plasma animado)
 */
export interface SunShaderUniforms extends CommonShaderUniforms {
  /** Intensidad de las manchas solares */
  uSunSpotIntensity: number;
  
  /** Velocidad de rotación del plasma solar */
  uPlasmaSpeed: number;
  
  /** Temperatura base (afecta color) */
  uTemperature: number;
}

/**
 * Uniformes específicos para shader de gigantes gaseosos
 */
export interface GasGiantShaderUniforms extends CommonShaderUniforms {
  /** Intensidad de bandas turbulentas */
  uBandTurbulence: number;
  
  /** Posición y tamaño de la Gran Mancha Roja (si aplica) */
  uRedSpot?: {
    positionX: number;
    sizeMultiplier: number;
    intensity: number;
  };
}

/**
 * Uniformes específicos para atmósfera Fresnel
 */
export interface AtmosphereFresnelUniforms extends CommonShaderUniforms {
  /** Altura de la atmósfera (0-1) */
  uAtmosphereHeight: number;
  
  /** Intensidad del efecto Fresnel */
  uAtmosphereIntensity: number;
  
  /** Color de la atmósfera */
  uAtmosphereColor: Float32Array; // [r, g, b]
}

// ============================================================================
// EXPORTS PARA USABILIDAD
// ============================================================================

// Los tipos ya están exportados directamente con 'export interface' o 'export type'
// No es necesario volver a exportarlos aquí
