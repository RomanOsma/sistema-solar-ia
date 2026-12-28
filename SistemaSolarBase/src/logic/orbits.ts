// Lógica orbital pura (sin DOM ni Three.js): RF-3, CA-3, RNF-5.
// Órbitas elípticas Keplerianas y escala logarítmica acotada. La
// posición SIEMPRE se calcula desde el tiempo total simulado que se
// recibe como parámetro (nunca por acumulación por fotograma).

import type { CelestialBody } from '../data/planets'

// Un año terrestre de la simulación, fijado en el plan: 365,25 días.
const DAYS_PER_YEAR = 365.25
const TWO_PI = 2 * Math.PI
const DEG_TO_RAD = Math.PI / 180
const AU_KM = 149.6

// Newton acotado de la ecuación de Kepler (plan T2).
// Se aumentan las iteraciones para cuerpos con alta excentricidad
// (ej. Hale-Bopp con e≈0,9951), que requieren más pasos de convergencia.
const MAX_NEWTON_ITERATIONS = 15
const NEWTON_TOLERANCE = 1e-10

// Escala logarítmica: Mercurio (0,387 UA) → 20 u, Neptuno → ~220 u.
const SCALE_REFERENCE_AU = 0.387
const SCALE_K = 105.8
const ORBIT_MIN_RADIUS = 20
const ORBIT_MAX_RADIUS = 360

// Elementos mínimos que necesita el cálculo Kepleriano. CelestialBody
// los cumple; este tipo permite también los envoltorios de la Spec 007.
type KeplerElements = Pick<
  CelestialBody,
  | 'a'
  | 'e'
  | 'orbitalPeriodYears'
  | 'inclinationDeg'
  | 'ascendingNodeDeg'
  | 'perihelionArgDeg'
  | 'meanAnomalyDeg'
>

export interface Vec3 {
  x: number
  y: number
  z: number
}

// Forma mínima de un planeta para los envoltorios de compatibilidad
// de la Spec 007 (hasta la integración de T5).
export interface OrbitPlanet {
  distanceMillionsKm: number
  orbitalPeriodYears: number
}

// Anomalía media en radianes: M0 (grados) + 2π·t/T. Sin módulo:
// cos/sin ya son periódicos y así se conserva el tiempo total.
export function meanAnomaly(
  totalDays: number,
  periodYears: number,
  meanAnomalyDeg: number = 0,
): number {
  return meanAnomalyDeg * DEG_TO_RAD + (TWO_PI * totalDays) / (periodYears * DAYS_PER_YEAR)
}

// Resuelve E − e·sen E = M por Newton, con un máximo de 8 iteraciones
// y tolerancia 1e-10. Converge incluso para Halley (e ≈ 0,967).
export function solveEccentricAnomaly(M: number, e: number): number {
  let E = M
  for (let i = 0; i < MAX_NEWTON_ITERATIONS; i++) {
    const delta = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E))
    E -= delta
    if (Math.abs(delta) < NEWTON_TOLERANCE) break
  }
  return E
}

// Posición en UA desde una anomalía media ya calculada. Se trabajan
// primero las coordenadas del plano orbital (x', z' del plan) y se
// aplican las rotaciones Rz(ω), Rx(i), Rz(Ω). El eje 'arriba' de la
// escena es Y, por eso la componente normal de la órbita se devuelve
// en y y la segunda coordenada del plano en z.
function positionFromMeanAnomaly(M: number, body: KeplerElements): Vec3 {
  const E = solveEccentricAnomaly(M, body.e)
  const xp = body.a * (Math.cos(E) - body.e)
  const zp = body.a * Math.sqrt(1 - body.e * body.e) * Math.sin(E)

  const w = body.perihelionArgDeg * DEG_TO_RAD
  const inc = body.inclinationDeg * DEG_TO_RAD
  const node = body.ascendingNodeDeg * DEG_TO_RAD
  const cosW = Math.cos(w)
  const sinW = Math.sin(w)
  const cosInc = Math.cos(inc)
  const sinInc = Math.sin(inc)
  const cosNode = Math.cos(node)
  const sinNode = Math.sin(node)

  // Rz(ω): paso del perihelio al nodo ascendente.
  const x1 = xp * cosW - zp * sinW
  const y1 = xp * sinW + zp * cosW
  // Rx(i) y Rz(Ω): inclinación y orientación del nodo.
  return {
    x: x1 * cosNode - y1 * cosInc * sinNode,
    y: y1 * sinInc,
    z: x1 * sinNode + y1 * cosInc * cosNode,
  }
}

// Posición Kepleriana en UA a partir del tiempo total simulado.
export function keplerPosition(totalDays: number, body: KeplerElements): Vec3 {
  return positionFromMeanAnomaly(
    meanAnomaly(totalDays, body.orbitalPeriodYears, body.meanAnomalyDeg),
    body,
  )
}

// Radio de escena para el semieje mayor en UA. Mapeo logarítmico
// recortado a [20, 360]: mantiene los anclajes y hace localizables
// los cuerpos muy lejanos (Sedna, Bernardinelli-Bernstein).
export function sceneOrbitRadius(aUA: number): number {
  const radius = ORBIT_MIN_RADIUS + SCALE_K * (Math.log10(aUA) - Math.log10(SCALE_REFERENCE_AU))
  return Math.max(ORBIT_MIN_RADIUS, Math.min(ORBIT_MAX_RADIUS, radius))
}

// Posición en unidades de escena: se escalan las tres coordenadas
// Keplerianas por s = sceneOrbitRadius(a)/a para conservar la forma
// de la elipse (RF-3, decisión 3 del plan).
export function sceneBodyPosition(totalDays: number, body: KeplerElements): Vec3 {
  const scale = sceneOrbitRadius(body.a) / body.a
  const p = keplerPosition(totalDays, body)
  return { x: p.x * scale, y: p.y * scale, z: p.z * scale }
}

// Puntos de la línea de órbita (geometría estática, no por frame):
// se muestrea la anomalía media de 0 a 2π, con el primer y último
// punto coincidentes para cerrar la línea.
export function orbitLinePoints(body: KeplerElements, samples: number = 96): number[] {
  const scale = sceneOrbitRadius(body.a) / body.a
  const points: number[] = []
  for (let k = 0; k <= samples; k++) {
    const p = positionFromMeanAnomaly((TWO_PI * k) / samples, body)
    points.push(p.x * scale, p.y * scale, p.z * scale)
  }
  return points
}

// Radio (en unidades de escena) de la esfera invisible de puntería de un
// marcador puntual (RF-5). La altura visible del frustum a la distancia
// `cameraDistance` es 2·d·tan(fov/2); para que el DIÁMETRO de la esfera
// mida `minPx` píxeles en pantalla hace falta un radio de
// minPx·d·tan(fov/2)/viewportHeightPx. Entradas no finitas o fuera de
// dominio devuelven 0 (sin valores no finitos en la escena).
export function pickRadius(
  cameraDistance: number,
  fovDeg: number,
  viewportHeightPx: number,
  minPx: number = 24,
): number {
  const halfFovRad = (fovDeg * DEG_TO_RAD) / 2
  const inputs = [cameraDistance, fovDeg, viewportHeightPx, minPx, halfFovRad]
  if (
    inputs.some((value) => !Number.isFinite(value)) ||
    cameraDistance <= 0 ||
    fovDeg <= 0 ||
    fovDeg >= 180 ||
    viewportHeightPx <= 0 ||
    minPx < 0
  ) {
    return 0
  }
  return (minPx * cameraDistance * Math.tan(halfFovRad)) / viewportHeightPx
}

// Radio de escena para el diámetro real de un planeta (km):
// interpolación lineal entre Mercurio → 0,8 u y Júpiter → 4 u,
// recortada a [0,8, 4] (Spec 007, se mantiene sin cambios).
const SIZE_MIN_DIAMETER_KM = 4879
const SIZE_MAX_DIAMETER_KM = 139820
const SIZE_MIN_RADIUS = 0.8
const SIZE_MAX_RADIUS = 4

export function scenePlanetRadius(diameterKm: number): number {
  const t =
    (diameterKm - SIZE_MIN_DIAMETER_KM) /
    (SIZE_MAX_DIAMETER_KM - SIZE_MIN_DIAMETER_KM)
  const clamped = Math.min(1, Math.max(0, t))
  return SIZE_MIN_RADIUS + clamped * (SIZE_MAX_RADIUS - SIZE_MIN_RADIUS)
}

// --- Envoltorios de compatibilidad con la Spec 007 (hasta T5) ---

// Ángulo orbital (radián) tras `totalDays`: la anomalía media de un
// cuerpo circular con M0 = 0. Sin módulo: cos/sin ya son periódicos.
export function planetAngle(totalDays: number, orbitalPeriodYears: number): number {
  return meanAnomaly(totalDays, orbitalPeriodYears)
}

// Posición {x, z} en el plano para los componentes actuales (Spec 007):
// circunferencia con la nueva escala logarítmica derivada de la
// distancia media en millones de km. T5 sustituirá estos usos por
// sceneBodyPosition con los elementos Keplerianos del catálogo.
export function planetPosition(totalDays: number, planet: OrbitPlanet): { x: number; z: number } {
  const circular: KeplerElements = {
    a: planet.distanceMillionsKm / AU_KM,
    e: 0,
    orbitalPeriodYears: planet.orbitalPeriodYears,
    inclinationDeg: 0,
    ascendingNodeDeg: 0,
    perihelionArgDeg: 0,
    meanAnomalyDeg: 0,
  }
  const { x, z } = sceneBodyPosition(totalDays, circular)
  return { x, z }
}
