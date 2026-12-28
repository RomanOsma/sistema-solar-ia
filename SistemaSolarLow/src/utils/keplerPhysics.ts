/**
 * ============================================================================
 *  src/utils/keplerPhysics.ts
 *  Mecánica orbital kepleriana real + sistema de escalas de escena.
 *
 *  Resuelve la ecuación de Kepler  M = E − e·sin(E)  mediante el método de
 *  Newton-Raphson para obtener la anomalía excéntrica E(t) y, con ella, la
 *  posición 3D exacta de cada cuerpo en su órbita elíptica inclinada.
 *
 *  Convenciones:
 *   - Los ángulos orbitales (Ω, ω, i) se almacenan en radianes.
 *   - El plano de la eclíptica se mapea al plano XZ de three.js con Y arriba:
 *       (x_ecl, y_ecl, z_ecl)  →  (x, z_ecl, −y)   [mano derecha conservada]
 * ============================================================================
 */

import * as THREE from 'three';
import type { CelestialBodyData, ScaleMode } from '../types/astronomy';

/** Kilómetros por Unidad Astronómica. */
export const AU_KM = 149597870.7;

/** En modo escala real, cuántas unidades de escena equivale a 1 UA. */
export const REAL_AU_UNITS = 1000;

/** Epoch J2000: 1 de enero de 2000, 12:00 TT (referencia temporal de la simulación). */
export const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);

/* --------------------------------------------------------------------------
 * Resolutor de la ecuación de Kepler
 * ------------------------------------------------------------------------ */

/**
 * Resuelve M = E − e·sin(E) para E usando Newton-Raphson.
 * Converge en <8 iteraciones para e < 0.97 con tolerancia 1e-9.
 * @param M Anomalía media en radianes.
 * @param e Excentricidad orbital.
 * @returns Anomalía excéntrica E en radianes.
 */
export function solveKepler(M: number, e: number): number {
  const TWO_PI = Math.PI * 2;
  // Normaliza M al rango [0, 2π)
  let m = M % TWO_PI;
  if (m < 0) m += TWO_PI;
  // Semilla inicial: M para órbitas casi circulares, π para muy excéntricas
  let E = e < 0.8 ? m : Math.PI;
  for (let i = 0; i < 24; i++) {
    const f = E - e * Math.sin(E) - m;
    const fPrime = 1 - e * Math.cos(E);
    const delta = f / fPrime;
    E -= delta;
    if (Math.abs(delta) < 1e-9) break;
  }
  return E;
}

/** Convierte la anomalía excéntrica E en la anomalía verdadera ν. */
export function eccentricToTrue(E: number, e: number): number {
  return (
    2 *
    Math.atan2(
      Math.sqrt(1 + e) * Math.sin(E / 2),
      Math.sqrt(1 - e) * Math.cos(E / 2),
    )
  );
}

/**
 * Fase inicial determinista por id (los planetas no empiezan alineados).
 * Hash FNV-1a → [0, 2π).
 */
export function bodyPhase(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (((h >>> 0) % 100000) / 100000) * Math.PI * 2;
}

/* --------------------------------------------------------------------------
 * Estado orbital
 * ------------------------------------------------------------------------ */

/**
 * Posición eclíptica (en UA) de un cuerpo dado su elemento orbital y el día
 * de simulación. Usa la ecuación de Kepler completa: el cuerpo acelera en
 * perihelio y frena en afelio (segunda ley de Kepler).
 *
 * @param elements Elementos orbitales (a en km; se interna convierte a UA).
 * @param days Días desde el epoch J2000.
 * @param phaseOffset Fase inicial en radianes.
 * @param out Vector destino (evita allocaciones por frame).
 */
export function keplerPositionAu(
  elements: {
    aKm: number;
    e: number;
    iRad: number;
    omegRad: number;
    argPeriRad: number;
    periodDays: number;
  },
  days: number,
  phaseOffset: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  const { aKm, e, iRad, omegRad, argPeriRad, periodDays } = elements;
  const aAu = aKm / AU_KM;
  const meanMotion = (Math.PI * 2) / periodDays; // rad / día
  const M = meanMotion * days + phaseOffset;
  const E = solveKepler(M, e);
  const nu = eccentricToTrue(E, e);
  const rAu = aAu * (1 - e * Math.cos(E)); // radio vector en UA

  const u = argPeriRad + nu; // argumento de latitud
  const cosO = Math.cos(omegRad);
  const sinO = Math.sin(omegRad);
  const cosI = Math.cos(iRad);
  const sinI = Math.sin(iRad);
  const cosU = Math.cos(u);
  const sinU = Math.sin(u);

  // Rotación de los planos: periapsidio → nodo → eclíptica
  const xe = rAu * (cosO * cosU - sinO * sinU * cosI);
  const ye = rAu * (sinO * cosU + cosO * sinU * cosI);
  const ze = rAu * (sinU * sinI);

  // Eclíptica → three.js (Y arriba, mano derecha)
  return out.set(xe, ze, -ye);
}

/* --------------------------------------------------------------------------
 * Sistema de escalas de escena
 * ------------------------------------------------------------------------ */

export interface SceneConfig {
  /** Modo activo. */
  mode: ScaleMode;
  /** Radio de escena a partir del radio real en km. */
  bodyRadius(radiusKm: number, isSun: boolean): number;
  /** Distancia de escena para un radio orbital heliocéntrico dado en UA.
   *  Preserva la forma elíptica aplicando la compresión solo al radio. */
  helioDistance(auRadius: number): number;
  /** Distancia de escena de una luna: dado su radio orbital real en km y
   *  el radio de escena de su planeta. */
  moonDistance(orbitRadiusKm: number, parentRadiusScene: number): number;
  /** Radio de la esfera de colisión invisible para clic fácil. */
  hitRadius(sceneRadius: number): number;
}

/**
 * Crea la configuración de escalas para el modo indicado.
 *
 * MODO DIDÁCTICO (por defecto):
 *  - Radios con compresión de potencia (exponente 0.42) y suelo mínimo.
 *  - Distancias heliocéntricas comprimidas: d = 38 · UA^0.55
 *    (Mercurio ≈ 22 u, Neptuno ≈ 252 u, Plutón ≈ 280 u).
 *  - Lunas separadas con escala logarítmica respecto a su planeta.
 *
 * MODO ESCALA REAL (astronómica):
 *  - 1 UA = 1000 unidades de escena, proporciones matemáticas exactas.
 *  - La Tierra mide 0.043 u y orbita a 1000 u: ¡el vacío es de verdad!
 */
export function createSceneConfig(mode: ScaleMode): SceneConfig {
  if (mode === 'real') {
    return {
      mode,
      bodyRadius: (radiusKm: number) => (radiusKm / AU_KM) * REAL_AU_UNITS,
      helioDistance: (auRadius: number) => auRadius * REAL_AU_UNITS,
      moonDistance: (orbitRadiusKm: number) => (orbitRadiusKm / AU_KM) * REAL_AU_UNITS,
      /* En escala real los planetas miden centésimas de unidad: con una esfera
         de colisión de solo 1,2 u un clic casi nunca acertaba (el cuerpo queda
         a ~1.000 u de la cámara y la esfera era sub-píxel). El suelo de 20 u
         hace clicables a los planetas desde distancias navegables, sin solapar
         sus órbitas (están separadas cientos de unidades). */
      hitRadius: (sceneRadius: number) => Math.max(sceneRadius * 2.5, 20),
    };
  }
  return {
    mode,
    bodyRadius: (radiusKm: number, isSun: boolean) => {
      const rEarth = radiusKm / 6371;
      if (isSun) return Math.min(2.2 * Math.pow(rEarth, 0.42), 9.5);
      return Math.max(2.2 * Math.pow(rEarth, 0.42), 0.22);
    },
    helioDistance: (auRadius: number) => 38 * Math.pow(Math.max(auRadius, 1e-6), 0.55),
    moonDistance: (orbitRadiusKm: number, parentRadiusScene: number) =>
      parentRadiusScene + 1.4 + 1.6 * Math.log10(Math.max(orbitRadiusKm, 100) / 1000),
    hitRadius: (sceneRadius: number) => Math.max(sceneRadius * 2.2, 0.9),
  };
}

/* --------------------------------------------------------------------------
 * Órbitas didácticas de las lunas (cascos separados por hermanos)
 * ------------------------------------------------------------------------ */

/**
 * Asigna a cada luna de un mismo planeta una distancia orbital (casco) en el
 * modo didáctico. La fórmula logarítmica antigua apretaba todas las lunas en
 * la misma franja fina: las 4 lunas de Júpiter solapaban sus esferas porque
 * sus radios (1,2–1,5 u) eran mayores que la separación entre órbitas.
 *
 * Algoritmo (lunas ordenadas por distancia real):
 *  - El primer casco arranca justo fuera del planeta (o de sus anillos).
 *  - Cada casco siguiente se empuja al menos 1,5 × la suma de los dos radios:
 *    las esferas nunca se tocan ni se solapan.
 *  - Se añade un bonus proporcional al aumento de la distancia real, para
 *    respetar el orden real y la sensación de "más cerca / más lejos".
 *
 * El modo de escala real NO usa esta función: sus lunas orbitan a la
 * distancia exacta (config.moonDistance).
 */
export function computeMoonShells(
  moons: Array<{ id: string; aKm: number; sceneRadius: number }>,
  clearanceScene: number,
): Map<string, number> {
  const sorted = [...moons].sort((a, b) => a.aKm - b.aKm);
  const out = new Map<string, number>();
  let prevDist = 0;
  let prevRadius = 0;
  let prevA = 1;
  for (let i = 0; i < sorted.length; i++) {
    const moon = sorted[i];
    /* Separación mínima para que las esferas nunca se toquen. */
    const minGap = 1.5 * (prevRadius + moon.sceneRadius);
    /* Bonus que respeta cuánto más lejos es esta luna en el mundo real. */
    const realBonus = prevDist * (0.06 + 0.18 * Math.max(moon.aKm / prevA - 1, 0));
    const dist =
      i === 0
        ? clearanceScene + moon.sceneRadius * 1.15
        : prevDist + Math.max(minGap, realBonus);
    out.set(moon.id, dist);
    prevDist = dist;
    prevRadius = moon.sceneRadius;
    prevA = moon.aKm;
  }
  return out;
}

/* --------------------------------------------------------------------------
 * Trayectorias en coordenadas de escena
 * ------------------------------------------------------------------------ */

const _tmpDir = new THREE.Vector3();

/**
 * Genera los puntos de la trayectoria orbital completa (256 muestras por
 * defecto) ya transformados a coordenadas de escena.
 *
 * Para lunas devuelve puntos LOCALES (relativos al planeta): el grupo de la
 * línea se reposiciona cada frame bajo el planeta. Si se pasa
 * `moonOrbitRadius` (casco didáctico), la trayectoria es un círculo perfecto
 * a esa distancia; sin él se aplica la fórmula de compresión de config.
 */
export function orbitPathPoints(
  body: CelestialBodyData,
  config: SceneConfig,
  parentRadiusScene = 0,
  samples = 256,
  moonOrbitRadius?: number,
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  const { aKm, e, iRad, omegRad, argPeriRad } = body.elements;
  const aAu = aKm / AU_KM;
  const cosO = Math.cos(omegRad);
  const sinO = Math.sin(omegRad);
  const cosI = Math.cos(iRad);
  const sinI = Math.sin(iRad);

  for (let s = 0; s <= samples; s++) {
    const E = (s / samples) * Math.PI * 2;
    const nu = eccentricToTrue(E, e);
    const rAu = aAu * (1 - e * Math.cos(E));
    const u = argPeriRad + nu;
    const cosU = Math.cos(u);
    const sinU = Math.sin(u);

    const xe = rAu * (cosO * cosU - sinO * sinU * cosI);
    const ye = rAu * (sinO * cosU + cosO * sinU * cosI);
    const ze = rAu * (sinU * sinI);
    _tmpDir.set(xe, ze, -ye);

    const rLen = _tmpDir.length();
    if (rLen < 1e-12) {
      pts.push(new THREE.Vector3(0, 0, 0));
      continue;
    }
    _tmpDir.divideScalar(rLen);

    if (body.category === 'luna') {
      const dist = moonOrbitRadius ?? config.moonDistance(rAu * AU_KM, parentRadiusScene);
      pts.push(_tmpDir.clone().multiplyScalar(dist));
    } else {
      const dist = config.helioDistance(rAu);
      pts.push(_tmpDir.clone().multiplyScalar(dist));
    }
  }
  return pts;
}

/* --------------------------------------------------------------------------
 * Encuadre de cámara
 * ------------------------------------------------------------------------ */

/**
 * Distancia a la que la cámara encuadra un cuerpo de radio `radiusScene`:
 * el cuerpo debe llenar ~1/3 del cuadro en ambos modos de escala. El mínimo
 * (`radius + 0.08`) evita encuadrar cuerpos diminutos de la escala real
 * (lunas, enanos) desde una distancia donde serían un punto invisible.
 */
export function framingDistance(radiusScene: number): number {
  return Math.max(radiusScene * 3.2, radiusScene + 0.08);
}

/* --------------------------------------------------------------------------
 * Utilidades de calendario simulado
 * ------------------------------------------------------------------------ */

/** Convierte días desde J2000 en una Date del calendario gregoriano. */
export function daysToDate(days: number): Date {
  return new Date(J2000_MS + days * 86400000);
}

/** Días transcurridos entre J2000 y una fecha Date. */
export function dateToDays(date: Date): number {
  return (date.getTime() - J2000_MS) / 86400000;
}

/** Formatea una fecha simulada en español (ej. "14 de marzo de 2031"). */
export function formatSimDate(days: number): string {
  const d = daysToDate(days);
  return d.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}