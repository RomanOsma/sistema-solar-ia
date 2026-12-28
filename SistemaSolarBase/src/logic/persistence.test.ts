import { describe, expect, it } from 'vitest'
import {
  STORAGE_KEY,
  SCHEMA_VERSION,
  serializeState,
  loadPersistedState,
  type PersistedState,
} from './persistence'

const VALID_IDS = new Set(['mercury', 'venus', 'earth', 'ceres', 'halley'])
const TODAY = '2026-03-12'

describe('persistence v1 (sistema-solar:state)', () => {
  it('expone la clave y la versión del contrato v1', () => {
    expect(STORAGE_KEY).toBe('sistema-solar:state')
    expect(SCHEMA_VERSION).toBe(1)
  })

  it('CA-8 (a): restaura completo un estado v1 válido', () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      speed: '5x',
      simulatedDateLocal: '2026-02-28',
      selectedBodyId: 'ceres',
      cameraMode: 'seguimiento',
    })

    const result = loadPersistedState(raw, VALID_IDS, TODAY)

    expect(result).toEqual({
      speed: '5x',
      simulatedDateLocal: '2026-02-28',
      selectedBodyId: 'ceres',
      cameraMode: 'seguimiento',
    })
  })

  it('CA-8 (b): id inexistente con resto v1 válido conserva velocidad/fecha/modo y pone selección null', () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      speed: '2x',
      simulatedDateLocal: '2025-12-31',
      selectedBodyId: 'pluto-old-id',
      cameraMode: 'libre',
    })

    const result = loadPersistedState(raw, VALID_IDS, TODAY)

    expect(result).toEqual({
      speed: '2x',
      simulatedDateLocal: '2025-12-31',
      selectedBodyId: null,
      cameraMode: 'libre',
    })
  })

  it('CA-8 (c): JSON corrupto devuelve el estado inicial por defecto', () => {
    const result = loadPersistedState('{no-es-json', VALID_IDS, TODAY)

    expect(result).toEqual({
      speed: '1x',
      simulatedDateLocal: TODAY,
      selectedBodyId: null,
      cameraMode: 'libre',
    })
  })

  it('CA-8 (c): versión desconocida/no soportada devuelve estado inicial', () => {
    const raw = JSON.stringify({
      schemaVersion: 99,
      speed: '5x',
      simulatedDateLocal: '2026-02-28',
      selectedBodyId: 'earth',
      cameraMode: 'seguimiento',
    })

    expect(resultFrom(raw)).toEqual(initialState())
  })

  it('CA-8 (c): raw null devuelve estado inicial', () => {
    expect(loadPersistedState(null, VALID_IDS, TODAY)).toEqual(initialState())
  })

  it('rechaza velocidad fuera de dominio', () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      speed: '20x',
      simulatedDateLocal: '2026-02-28',
      selectedBodyId: 'earth',
      cameraMode: 'libre',
    })
    expect(resultFrom(raw)).toEqual(initialState())
  })

  it('rechaza modo de cámara fuera de dominio', () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      speed: '1x',
      simulatedDateLocal: '2026-02-28',
      selectedBodyId: 'earth',
      cameraMode: 'orbita-loca',
    })
    expect(resultFrom(raw)).toEqual(initialState())
  })

  it('rechaza estado no confiable: seguimiento sin selección', () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      speed: '10x',
      simulatedDateLocal: '2026-02-28',
      selectedBodyId: null,
      cameraMode: 'seguimiento',
    })
    expect(resultFrom(raw)).toEqual(initialState())
  })

  it('rechaza fecha con formato inválido', () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      speed: '1x',
      simulatedDateLocal: '12/03/2026',
      selectedBodyId: null,
      cameraMode: 'libre',
    })
    expect(resultFrom(raw)).toEqual(initialState())
  })

  it('rechaza fecha con valor de calendario inválido', () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      speed: '1x',
      simulatedDateLocal: '2026-02-30',
      selectedBodyId: null,
      cameraMode: 'libre',
    })
    expect(resultFrom(raw)).toEqual(initialState())
  })

  it('rechaza campos ausentes', () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      speed: '1x',
      selectedBodyId: null,
      cameraMode: 'libre',
    })
    expect(resultFrom(raw)).toEqual(initialState())
  })

  it('ida y vuelta: serializeState -> loadPersistedState restaura el mismo estado', () => {
    const state: PersistedState = {
      schemaVersion: 1,
      speed: 'PAUSA',
      simulatedDateLocal: '2024-07-01',
      selectedBodyId: 'halley',
      cameraMode: 'seguimiento',
    }

    const raw = serializeState(state)
    const parsed = JSON.parse(raw)

    expect(parsed.schemaVersion).toBe(1)
    expect(loadPersistedState(raw, VALID_IDS, TODAY)).toEqual({
      speed: 'PAUSA',
      simulatedDateLocal: '2024-07-01',
      selectedBodyId: 'halley',
      cameraMode: 'seguimiento',
    })
  })
})

function initialState() {
  return {
    speed: '1x' as const,
    simulatedDateLocal: TODAY,
    selectedBodyId: null,
    cameraMode: 'libre' as const,
  }
}

function resultFrom(raw: string) {
  return loadPersistedState(raw, VALID_IDS, TODAY)
}
