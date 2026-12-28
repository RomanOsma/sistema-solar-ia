/**
 * ============================================================================
 *  src/types/astronomy.ts
 *  Modelo de datos fuertemente tipado de todo el sistema solar.
 * ============================================================================
 */

/** Categoría didáctica de cada cuerpo celeste. */
export type BodyCategory =
  | 'estrella'
  | 'rocoso'
  | 'gigante-gas'
  | 'gigante-hielo'
  | 'enano'
  | 'luna'
  | 'cometa';

/** Familia de generador de textura procedural. */
export type TextureKind =
  | 'mercurio'
  | 'venus'
  | 'tierra'
  | 'marte'
  | 'jupiter'
  | 'saturno'
  | 'urano'
  | 'neptuno'
  | 'rocoso'
  | 'helado'
  | 'volcanico'
  | 'enano-hielo'
  | 'nucleo';

/**
 * Elementos orbitales (keplerianos) de un cuerpo.
 * Ángulos en radianes, distancias en km (semieje mayor respecto a su primario).
 */
export interface OrbitalElements {
  /** Semieje mayor del astro primario (Sol o planeta) en kilómetros. */
  aKm: number;
  /** Excentricidad orbital (0 = círculo, 1 = parábola). */
  e: number;
  /** Inclinación respecto al plano de referencia, en radianes. */
  iRad: number;
  /** Longitud del nodo ascendente Ω, en radianes. */
  omegRad: number;
  /** Argumento del periapsidio ω, en radianes. */
  argPeriRad: number;
  /** Período orbital en días terrestres. */
  periodDays: number;
}

/** Datos educativos adaptados a niños de 7 a 12 años. */
export interface BodyFacts {
  /** Diámetro ecuatorial en km. */
  diameterKm: number;
  /** Distancia media al Sol en UA (null para la Luna/Estrella). */
  distanceToSunAU: number | null;
  /** Temperatura media en °C. */
  avgTemperatureC: number;
  /** Duración del día legible ("59 días terrestres"). */
  dayLength: string;
  /** Duración del año legible ("88 días terrestres"). */
  yearLength: string;
  /** Comparación visual para niños ("Caben 1.300 Tierras dentro"). */
  kidComparison: string;
  /** Curiosidad "¿Sabías qué?". */
  funFact: string;
}

/** Definición completa de un cuerpo celeste simulado. */
export interface CelestialBodyData {
  id: string;
  name: string;
  emoji: string;
  category: BodyCategory;
  /** Id del cuerpo que orbita (Sol o planeta). null = huérfano. */
  parentId: string | null;
  /** Radio medio real en km. */
  radiusKm: number;
  elements: OrbitalElements;
  /** Período de rotación en horas (negativo = rotación retrógrada). */
  rotationPeriodHours: number;
  /** Inclinación axial (oblicuidad) en grados. */
  axialTiltDeg: number;
  /** Color temático para órbitas, etiquetas y UI. */
  color: string;
  texture: TextureKind;
  /** Color del halo atmosférico Fresnel (si tiene atmósfera). */
  atmosphereColor?: string;
  /** Intensidad del halo atmosférico. */
  atmosphereIntensity?: number;
  /** Capa de nubes independiente (Tierra / Venus). */
  cloudLayer?: boolean;
  /** Anillos: 'saturno' = grandes y brillantes, 'urano' = finos y verticales. */
  rings?: 'saturno' | 'urano';
  /** Luces de ciudad en el lado nocturno (Tierra). */
  cityLights?: boolean;
  facts: BodyFacts;
  /** Narración completa para el narrador por voz (español). */
  narration: string;
}

/** Modo de escala visual. */
export type ScaleMode = 'didactica' | 'real';

/** Tipo de eclipse detectado (Solar: Luna tapa el Sol; Lunar: Tierra tapa la Luna). */
export type EclipseKind = 'solar' | 'lunar';

/** Estado de la demostración de eclipses del dock (none = natural). */
export type EclipseDemo = 'none' | 'solar' | 'lunar';

/** Velocidades de simulación presets (días simulados por segundo real). */
export type TimeSpeedPreset = 0 | 0.2 | 0.5 | 1 | 10 | 50 | 200;

/** Interruptores de visibilidad del HUD. */
export interface VisibilityToggles {
  orbitas: boolean;
  etiquetas: boolean;
  cinturones: boolean;
  enanosYLunas: boolean;
}

/** Reloj de simulación mutable compartido (se actualiza a 60 FPS sin re-render). */
export interface SimClock {
  /** Días simulados desde el epoch J2000 (2000-01-01 12:00 TT). */
  days: number;
}

/** Registro compartido de objetos 3D por id (para seguimiento de cámara). */
export interface BodyRegistry {
  get(id: string): { getWorldPosition(target: import('three').Vector3): import('three').Vector3 } | undefined;
}

/** Misión del modo quiz. */
export interface Mission {
  id: string;
  /** Reto escrito para el niño. */
  prompt: string;
  /** Pista corta. */
  hint: string;
  /** Id del cuerpo que debe encontrar. */
  targetId: string;
  /** Mensaje de celebración al acertar. */
  successMessage: string;
}

/** Estado completo del modo misión. */
export interface MissionState {
  active: boolean;
  missionIndex: number;
  score: number;
  /** Ids ya acertados (para no repetir). */
  completed: string[];
  /** Momento de la última celebración para animar el HUD. */
  celebrateUntil: number;
}