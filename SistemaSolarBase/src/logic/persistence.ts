// Lógica pura de persistencia (sin localStorage): RF-7, RF-8, RNF-4.
// Valida y serializa el estado v1. Nunca toca localStorage (el
// envoltorio con try/catch vive en storage.ts, T4).

import type { SpeedKey } from './simulation'

export const STORAGE_KEY = 'sistema-solar:state'
export const SCHEMA_VERSION = 1

export type CameraMode = 'seguimiento' | 'libre'

export interface PersistedState {
  schemaVersion: number
  speed: SpeedKey
  simulatedDateLocal: string
  selectedBodyId: string | null
  cameraMode: CameraMode
}

// Estado inicial de la app cuando no hay persistencia confiable (RF-8).
// No incluye schemaVersion porque es el resultado ya aplicado.
export interface AppInitialState {
  speed: SpeedKey
  simulatedDateLocal: string
  selectedBodyId: string | null
  cameraMode: CameraMode
}

const VALID_SPEEDS: ReadonlySet<string> = new Set(['PAUSA', '1x', '2x', '5x', '10x'])
const VALID_CAMERA_MODES: ReadonlySet<string> = new Set(['seguimiento', 'libre'])

// Serializa el estado como JSON versionado (contrato v1).
export function serializeState(state: PersistedState): string {
  return JSON.stringify({
    schemaVersion: SCHEMA_VERSION,
    speed: state.speed,
    simulatedDateLocal: state.simulatedDateLocal,
    selectedBodyId: state.selectedBodyId,
    cameraMode: state.cameraMode,
  })
}

function initialState(todayLocalText: string): AppInitialState {
  return {
    speed: '1x',
    simulatedDateLocal: todayLocalText,
    selectedBodyId: null,
    cameraMode: 'libre',
  }
}

// Valida una fecha local en formato AAAA-MM-DD usando componentes locales.
// Nunca usa toISOString() ni new Date("AAAA-MM-DD") (constitución: hora local).
function isValidLocalDateText(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  // La comparación de componentes confirma que no hubo "desbordamiento"
  // (p. ej. 2026-02-30 se convertiría en marzo).
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isSpeed(value: unknown): value is SpeedKey {
  return typeof value === 'string' && VALID_SPEEDS.has(value)
}

function isCameraMode(value: unknown): value is CameraMode {
  return typeof value === 'string' && VALID_CAMERA_MODES.has(value)
}

// Carga y valida el estado persistido aplicando las 3 salidas de RF-8:
// - v1 válido: restaura completo
// - id inexistente con resto v1 válido: conserva velocidad/fecha/modo y selección null
// - no confiable/no soportado/corrupto: estado inicial por defecto
export function loadPersistedState(
  raw: string | null,
  validIds: ReadonlySet<string>,
  todayLocalText: string,
): AppInitialState {
  if (raw === null) return initialState(todayLocalText)

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return initialState(todayLocalText)
  }

  if (!isRecord(parsed)) return initialState(todayLocalText)
  if (parsed.schemaVersion !== SCHEMA_VERSION) return initialState(todayLocalText)

  // Validación de campos del dominio (v1). Si algo falla => estado inicial.
  if (!isSpeed(parsed.speed)) return initialState(todayLocalText)
  if (!isValidLocalDateText(parsed.simulatedDateLocal)) return initialState(todayLocalText)
  if (!isCameraMode(parsed.cameraMode)) return initialState(todayLocalText)

  const selectedBodyId = parsed.selectedBodyId
  if (selectedBodyId !== null && typeof selectedBodyId !== 'string') {
    return initialState(todayLocalText)
  }

  // Estado no confiable: seguimiento sin selección (la app nunca lo genera).
  if (parsed.cameraMode === 'seguimiento' && selectedBodyId === null) {
    return initialState(todayLocalText)
  }

  // Id inexistente con resto v1 válido: conserva resto y selección null.
  const resolvedSelection =
    selectedBodyId === null
      ? null
      : validIds.has(selectedBodyId)
        ? selectedBodyId
        : null

  return {
    speed: parsed.speed,
    simulatedDateLocal: parsed.simulatedDateLocal,
    selectedBodyId: resolvedSelection,
    cameraMode: parsed.cameraMode,
  }
}
