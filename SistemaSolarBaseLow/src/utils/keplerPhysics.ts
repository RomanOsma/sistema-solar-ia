/**
 * Física orbital de Kepler para el Sistema Solar 3D Interactivo
 * 
 * Implementa la resolución de la ecuación de Kepler (M = E - e·sin(E)) para
 * calcular posiciones 3D exactas de planetas, lunas y planetas enanos.
 * Aplica inclinación orbital real respecto a la eclíptica.
 */

import { CelestialBody } from '../types/astronomy';

// ============================================================================
// UTILIDADES MATEMÁTICAS
// ============================================================================

const DEG_TO_RAD = Math.PI / 180;

function normalizeAngle(angle: number): number {
  angle = angle % (2 * Math.PI);
  if (angle > Math.PI) {
    angle -= 2 * Math.PI;
  } else if (angle < -Math.PI) {
    angle += 2 * Math.PI;
  }
  return angle;
}

/**
 * Normaliza un ángulo a [0, 2π)
 */
function normalizeAnglePositive(angle: number): number {
  let a = angle % (2 * Math.PI);
  if (a < 0) {
    a += 2 * Math.PI;
  }
  return a;
}

/**
 * Calcula la anomalía media M(t) en radianes a partir de la evolución orbital
 */
function getMeanAnomaly(body: CelestialBody, t: number): number {
  const periodDays = body.orbitalData.orbitalPeriodDays;
  if (periodDays <= 0) {
    return 0;
  }
  // El tiempo t ya llega en días desde App.tsx, así que se usa directamente
  // Progreso de la órbita desde la referencia
  const progress = (t % periodDays) / periodDays;
  const Mdeg = progress * 360;
  return normalizeAngle(Mdeg * DEG_TO_RAD);
}

/**
 * Resuelve la ecuación de Kepler M = E - e·sin(E) con el método de Newton-Raphson
 * 
 * @param M Anomalía media en radianes
 * @param e Excentricidad (0 ≤ e < 1)
 * @returns Eccentricidad orbital E
 */
function solveKeplerEquation(M: number, e: number): number {
  if (Math.abs(e) < 1e-9) {
    return M;
  }
  let E = M;
  for (let i = 0; i < 60; i++) {
    // f(E) = E - e·sin(E) - M
    const f = E - e * Math.sin(E) - M;
    // f'(E) = 1 - e·cos(E)
    const derivative = 1 - e * Math.cos(E);
    if (Math.abs(derivative) < 1e-14) {
      break;
    }
    const delta = f / derivative;
    E -= delta;
    if (Math.abs(delta) < 1e-14) {
      break;
    }
  }
  return E;
}

/**
 * Devuelve la posición orbital (x, y) en el plano eclíptico (coordenadas perifocales)
 * 
 * @param body Datos del cuerpo celeste
 * @param t Tiempo en días desde la referencia
 */
function getOrbitalPositionXY(
  body: CelestialBody,
  t: number
): { x: number; y: number } {
  const orbital = body.orbitalData;
  const M = getMeanAnomaly(body, t);
  const E = solveKeplerEquation(M, orbital.eccentricity);
  
  // Radio de la órbita en el sentido del movimiento (se calculan después)
  // x = a(cos E - e), y = a√(1 - e²)·sin E
  const a = orbital.semiMajorAxis;
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const x = a * (cosE - orbital.eccentricity);
  const y = a * Math.sqrt(1 - orbital.eccentricity * orbital.eccentricity) * sinE;
  return { x, y };
}

// ============================================================================
// POSICIÓN 3D FINAL
// ============================================================================

/**
 * Calcula la posición 3D de un cuerpo celeste en el instante dado.
 * Combina:
 * 1. Posición orbital en el plano eclíptica (ecuación de Kepler resuelta)
 * 2. Rotación orbital por la inclinación respecto a la eclíptica
 * 
 * @param body Datos del cuerpo celeste
 * @param t Tiempo en días desde la referencia
 * @returns Posición 3D (x, y, z) en unidades astronómicas
 */
export function getBodyPositionAtTime(
  body: CelestialBody,
  t: number
): { x: number; y: number; z: number } {
  // 1. Posición orbital en el plano eclíptico
  const { x, y } = getOrbitalPositionXY(body, t);
  
  // 2. Aplicar inclinación orbital (en radianes) como rotación alrededor del eje Z
  // El eje Z es el eje de rotación de la Tierra (normal al plano eclíptica)
  const inclinationRad = body.orbitalData.inclinationDegrees * DEG_TO_RAD;
  const cosInc = Math.cos(inclinationRad);
  const sinInc = Math.sin(inclinationRad);
  const xRotated = x * cosInc;
  const yRotated = x * sinInc + y * cosInc;
  const zRotated = y * sinInc;
  
  return {
    x: xRotated,
    y: yRotated,
    z: zRotated,
  };
}

// ============================================================================
// GRADOS DE ROTAJE PARA VERIFICACIÓN
// ============================================================================

/**
 * Devuelve el ángulo de posición (true longitude) del planeta en grados
 * Útil para depurar la evolución orbital en pruebas
 * 
 * @param body Datos del cuerpo celeste
 * @param t Tiempo en días desde la referencia
 */
export function getPlanetAngularPosition(body: CelestialBody, t: number): number {
  const M = getMeanAnomaly(body, t);
  // True longitude ≈ argumento del perihelio + E; simplificación para verificación
  return normalizeAnglePositive(M) * (180 / Math.PI);
}
