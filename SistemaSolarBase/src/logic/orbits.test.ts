import { describe, expect, it } from 'vitest'

import { bodyById } from '../data/planets'
import {
  keplerPosition,
  meanAnomaly,
  orbitLinePoints,
  pickRadius,
  planetAngle,
  planetPosition,
  sceneBodyPosition,
  sceneOrbitRadius,
  scenePlanetRadius,
  solveEccentricAnomaly,
} from './orbits'

// RF-3 / CA-3 / RNF-5: lógica orbital pura (órbitas elípticas
// Keplerianas, escala logarítmica y líneas de órbita). Sin DOM ni
// Three.js; el tiempo total se recibe siempre como parámetro.

const DAYS_PER_YEAR = 365.25
const AU_KM = 149.6

const MERCURY = { distanceMillionsKm: 57.9, orbitalPeriodYears: 0.24 }
const EARTH = { distanceMillionsKm: 149.6, orbitalPeriodYears: 1.0 }

const mercury = bodyById('mercurio')!
const neptune = bodyById('neptuno')!
const halley = bodyById('halley')!
const sedna = bodyById('sedna')!

// Cuerpo sintético circular, sin inclinación, con M0 = 0: permite
// comprobar la escala y los muestreos sin mezclar excentricidad.
const CIRCULAR = {
  ...bodyById('tierra')!,
  a: 1,
  e: 0,
  inclinationDeg: 0,
  ascendingNodeDeg: 0,
  perihelionArgDeg: 0,
  meanAnomalyDeg: 0,
}

describe('meanAnomaly y solveEccentricAnomaly', () => {
  it('en t = 0 la anomalía media es M0 en radianes; al avanzar T suma 2π', () => {
    const m0 = (100.46435 * Math.PI) / 180
    expect(meanAnomaly(0, 1, 100.46435)).toBeCloseTo(m0, 12)
    expect(meanAnomaly(DAYS_PER_YEAR, 1, 100.46435)).toBeCloseTo(m0 + 2 * Math.PI, 10)
  })

  it('resuelve la ecuación de Kepler con e alta (Halley) y residual < 1e-10', () => {
    for (const M of [0.01, 0.1, 0.7, Math.PI, 4.2, 6.1]) {
      const E = solveEccentricAnomaly(M, 0.9671)
      expect(Number.isFinite(E)).toBe(true)
      expect(E - 0.9671 * Math.sin(E)).toBeCloseTo(M, 10)
    }
  })

  it('con e = 0 la anomalía excéntrica coincide con la media', () => {
    expect(solveEccentricAnomaly(2.3, 0)).toBeCloseTo(2.3, 12)
  })
})

describe('keplerPosition', () => {
  it('vuelve a la posición inicial al avanzar un período completo', () => {
    for (const body of [mercury, halley, sedna]) {
      const periodDays = body.orbitalPeriodYears * DAYS_PER_YEAR
      const start = keplerPosition(0, body)
      const afterOneOrbit = keplerPosition(periodDays, body)
      expect(afterOneOrbit.x).toBeCloseTo(start.x, 7)
      expect(afterOneOrbit.y).toBeCloseTo(start.y, 7)
      expect(afterOneOrbit.z).toBeCloseTo(start.z, 7)
    }
  })

  it('la distancia al Sol varía para e > 0 (perihelio ≠ afelio)', () => {
    const periodDays = mercury.orbitalPeriodYears * DAYS_PER_YEAR
    const start = keplerPosition(0, mercury)
    const half = keplerPosition(periodDays / 2, mercury)
    expect(Math.hypot(start.x, start.y, start.z)).not.toBeCloseTo(
      Math.hypot(half.x, half.y, half.z),
      2,
    )
    // Con M0 = 0 el punto inicial es el perihelio y T/2 el afelio.
    const eccentric = {
      ...mercury,
      meanAnomalyDeg: 0,
      inclinationDeg: 0,
      ascendingNodeDeg: 0,
      perihelionArgDeg: 0,
    }
    const peri = keplerPosition(0, eccentric)
    const aphe = keplerPosition(periodDays / 2, eccentric)
    expect(Math.hypot(peri.x, peri.y, peri.z)).toBeCloseTo(mercury.a * (1 - mercury.e), 10)
    expect(Math.hypot(aphe.x, aphe.y, aphe.z)).toBeCloseTo(mercury.a * (1 + mercury.e), 10)
  })

  it('la inclinación i ≠ 0 saca el cuerpo del plano (y ≠ 0)', () => {
    const inclined = keplerPosition(0, halley)
    expect(Math.abs(inclined.y)).toBeGreaterThan(1e-3)
    const flat = keplerPosition(0, { ...halley, inclinationDeg: 0 })
    expect(flat.y).toBeCloseTo(0, 10)
  })

  it('aplica ω, i y Ω: con i = 90° el cuerpo está sobre el eje Y de escena', () => {
    const vertical = { ...CIRCULAR, inclinationDeg: 90 }
    const p = keplerPosition(DAYS_PER_YEAR / 4, vertical)
    expect(p.x).toBeCloseTo(0, 10)
    expect(p.y).toBeCloseTo(1, 10)
    expect(p.z).toBeCloseTo(0, 10)
  })

  it('es determinista: el mismo tiempo total da siempre la misma posición', () => {
    for (const body of [halley, sedna]) {
      for (const t of [0, 123.456, 1e6]) {
        expect(keplerPosition(t, body)).toEqual(keplerPosition(t, body))
      }
    }
    expect(keplerPosition(0, halley)).not.toEqual(keplerPosition(10, halley))
  })

  it('da valores finitos para Halley (e ≈ 0,967) y Sedna en varios tiempos', () => {
    for (const body of [halley, sedna]) {
      const periodDays = body.orbitalPeriodYears * DAYS_PER_YEAR
      for (const t of [0, periodDays / 3, periodDays * 2 + 5]) {
        const p = keplerPosition(t, body)
        const s = sceneBodyPosition(t, body)
        for (const v of [p.x, p.y, p.z, s.x, s.y, s.z]) {
          expect(Number.isFinite(v)).toBe(true)
        }
      }
    }
  })
})

describe('sceneOrbitRadius y sceneBodyPosition', () => {
  it('extremos de escala: Mercurio (0,387 UA) → 20 u; Neptuno → 220 u', () => {
    expect(sceneOrbitRadius(0.387)).toBeCloseTo(20, 10)
    expect(sceneOrbitRadius(mercury.a)).toBeCloseTo(20, 2)
    expect(sceneOrbitRadius(neptune.a)).toBeCloseTo(220, 1)
  })

  it('recorta la escala al rango [20, 360]', () => {
    expect(sceneOrbitRadius(0.001)).toBe(20)
    expect(sceneOrbitRadius(1e9)).toBe(360)
  })

  it('es monótona creciente con el semieje mayor', () => {
    const radii = [0.387, 0.72, 1, 1.52, 5.2, 9.5, 19.2, 30.07, 506].map(sceneOrbitRadius)
    for (let i = 1; i < radii.length; i++) {
      expect(radii[i]).toBeGreaterThan(radii[i - 1])
    }
  })

  it('sceneBodyPosition aplica el factor s = sceneOrbitRadius(a)/a', () => {
    const p = sceneBodyPosition(DAYS_PER_YEAR / 4, CIRCULAR)
    expect(Math.hypot(p.x, p.y, p.z)).toBeCloseTo(sceneOrbitRadius(1), 8)
  })
})

describe('orbitLinePoints', () => {
  it('genera 96 muestras (97 puntos) y cierra la órbita por defecto', () => {
    const points = orbitLinePoints(CIRCULAR)
    expect(points).toHaveLength((96 + 1) * 3)
    for (let axis = 0; axis < 3; axis++) {
      expect(points[axis]).toBeCloseTo(points[96 * 3 + axis], 8)
    }
  })

  it('coincide con sceneBodyPosition en las muestras de un cuerpo circular', () => {
    const points = orbitLinePoints(CIRCULAR, 8)
    expect(points).toHaveLength((8 + 1) * 3)
    for (const k of [0, 2, 5, 8]) {
      const expected = sceneBodyPosition((DAYS_PER_YEAR * k) / 8, CIRCULAR)
      expect(points[k * 3]).toBeCloseTo(expected.x, 8)
      expect(points[k * 3 + 1]).toBeCloseTo(expected.y, 8)
      expect(points[k * 3 + 2]).toBeCloseTo(expected.z, 8)
    }
  })

  it('da puntos finitos y fuera del plano para un cometa inclinado', () => {
    const points = orbitLinePoints(halley)
    expect(points.every(Number.isFinite)).toBe(true)
    expect(points.some((v, i) => i % 3 === 1 && Math.abs(v) > 1e-3)).toBe(true)
  })
})

describe('pickRadius (RF-5: área de puntería de 24 px)', () => {
  const FOV_DEG = 50
  const VIEWPORT_HEIGHT_PX = 800

  // Diámetro en pantalla de una esfera de radio `radius` a la distancia
  // `distance`: 2·radius / alturaMundo · alturaViewportPx.
  function diameterPx(radius: number, distance: number, fovDeg: number, heightPx: number) {
    const worldHeight = 2 * distance * Math.tan((fovDeg * Math.PI) / 360)
    return (2 * radius * heightPx) / worldHeight
  }

  it('garantiza 24 px de lado a 5, 50 y 400 unidades de cámara', () => {
    for (const distance of [5, 50, 400]) {
      const radius = pickRadius(distance, FOV_DEG, VIEWPORT_HEIGHT_PX)
      expect(diameterPx(radius, distance, FOV_DEG, VIEWPORT_HEIGHT_PX)).toBeCloseTo(24, 10)
    }
  })

  it('respeta un mínimo personalizado en píxeles', () => {
    const radius = pickRadius(100, FOV_DEG, VIEWPORT_HEIGHT_PX, 44)
    expect(diameterPx(radius, 100, FOV_DEG, VIEWPORT_HEIGHT_PX)).toBeCloseTo(44, 10)
  })

  it('crece con la distancia y mengua con la altura del viewport', () => {
    expect(pickRadius(400, FOV_DEG, VIEWPORT_HEIGHT_PX)).toBeGreaterThan(
      pickRadius(50, FOV_DEG, VIEWPORT_HEIGHT_PX),
    )
    expect(pickRadius(400, FOV_DEG, 400)).toBeGreaterThan(
      pickRadius(400, FOV_DEG, 800),
    )
  })

  it('devuelve 0 con entradas no finitas o fuera de dominio', () => {
    expect(pickRadius(0, FOV_DEG, VIEWPORT_HEIGHT_PX)).toBe(0)
    expect(pickRadius(400, 0, VIEWPORT_HEIGHT_PX)).toBe(0)
    expect(pickRadius(400, 180, VIEWPORT_HEIGHT_PX)).toBe(0)
    expect(pickRadius(400, FOV_DEG, 0)).toBe(0)
    expect(pickRadius(Number.NaN, FOV_DEG, VIEWPORT_HEIGHT_PX)).toBe(0)
  })
})

// --- Envoltorios de compatibilidad con la Spec 007 (hasta T5) ---

describe('planetAngle (compatibilidad)', () => {
  it('en t = 0 el ángulo es 0 y crece linealmente con el tiempo total', () => {
    expect(planetAngle(0, 0.24)).toBe(0)
    expect(planetAngle(0.24 * DAYS_PER_YEAR / 4, 0.24)).toBeCloseTo(Math.PI / 2, 10)
    expect(planetAngle(2 * DAYS_PER_YEAR, 1)).toBeCloseTo(
      2 * planetAngle(DAYS_PER_YEAR, 1),
      10,
    )
  })
})

describe('planetPosition (compatibilidad)', () => {
  it('en t = 0 Mercurio está en (20, 0) y a un cuarto de período en (0, 20)', () => {
    const start = planetPosition(0, MERCURY)
    expect(start.x).toBeCloseTo(20, 2)
    expect(start.z).toBeCloseTo(0, 8)
    const quarter = planetPosition((MERCURY.orbitalPeriodYears * DAYS_PER_YEAR) / 4, MERCURY)
    expect(quarter.x).toBeCloseTo(0, 8)
    expect(quarter.z).toBeCloseTo(20, 2)
  })

  it('tras un período vuelve al punto inicial y conserva el radio logarítmico', () => {
    const periodDays = MERCURY.orbitalPeriodYears * DAYS_PER_YEAR
    const start = planetPosition(0, MERCURY)
    const end = planetPosition(periodDays, MERCURY)
    expect(end.x).toBeCloseTo(start.x, 8)
    expect(end.z).toBeCloseTo(start.z, 8)
    const earth = planetPosition(123.456, EARTH)
    expect(Math.hypot(earth.x, earth.z)).toBeCloseTo(
      sceneOrbitRadius(EARTH.distanceMillionsKm / AU_KM),
      8,
    )
  })
})

describe('scenePlanetRadius (compatibilidad)', () => {
  it('extremos y monotonía de la Spec 007', () => {
    expect(scenePlanetRadius(4879)).toBeCloseTo(0.8, 10)
    expect(scenePlanetRadius(139820)).toBeCloseTo(4, 10)
    const radii = [4879, 6779, 12104, 12742, 49244, 50724, 116460, 139820].map(
      scenePlanetRadius,
    )
    for (let i = 1; i < radii.length; i++) {
      expect(radii[i]).toBeGreaterThan(radii[i - 1])
    }
    expect(scenePlanetRadius(1)).toBeCloseTo(0.8, 10)
    expect(scenePlanetRadius(1e9)).toBeCloseTo(4, 10)
  })
})
