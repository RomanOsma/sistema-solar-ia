import { describe, expect, it } from 'vitest'

import { changeSpeed, createClock, daysPerSecond, simulatedDays, type SpeedKey } from './simulation'

// RF-3: cinco velocidades; 1x = 1 día terrestre por segundo real.
describe('daysPerSecond', () => {
  it('PAUSA equivale a velocidad 0 (los planetas se congelan)', () => {
    expect(daysPerSecond('PAUSA')).toBe(0)
  })

  it('1x avanza 1 día por segundo', () => {
    expect(daysPerSecond('1x')).toBe(1)
  })

  it('2x avanza 2 días por segundo', () => {
    expect(daysPerSecond('2x')).toBe(2)
  })

  it('5x avanza 5 días por segundo', () => {
    expect(daysPerSecond('5x')).toBe(5)
  })

  it('10x avanza 10 días por segundo', () => {
    expect(daysPerSecond('10x')).toBe(10)
  })
})

// T5 — Reloj de simulación: el totalDays se acumula SOLO en eventos
// discretos (cambio de velocidad); la posición siempre sale del tiempo
// total (caso límite de la spec: sin saltos a 10×, sin deriva por
// framerate). El tiempo se inyecta como parámetro para que los tests
// sean deterministas (constitución: lógica separada de interfaz).
describe('reloj de simulación (acumulación en eventos discretos)', () => {
  it('PAUSA congela: no se acumula ningún día pase lo que pase el tiempo', () => {
    const clock = createClock('PAUSA', 0)
    expect(simulatedDays(clock, 10)).toBe(0)
    expect(simulatedDays(clock, 1000)).toBe(0)
  })

  it('el cambio de velocidad acumula exactamente los días del tramo a la velocidad anterior', () => {
    // A 1x durante 5 s reales → 5 días; al pasar a 10x el tramo se
    // cierra con la velocidad anterior (1 día/s), no con la nueva.
    const clock = changeSpeed(createClock('1x', 0), '10x', 5)
    expect(clock.totalDays).toBe(5)
    // Tras el cambio, avanza a 10 días/s: a t=8 hay 5 + 3×10 = 35 días.
    expect(simulatedDays(clock, 8)).toBe(35)
  })

  it('reanudar tras PAUSA no produce salto: el tramo en pausa aporta 0 días', () => {
    // A 10x durante 2 s → 20 días; pausa 8 s (no aporta nada); se
    // reanuda a 10x y solo cuenta el tiempo desde la reanudación.
    const paused = changeSpeed(createClock('10x', 0), 'PAUSA', 2)
    expect(paused.totalDays).toBe(20)
    const resumed = changeSpeed(paused, '10x', 10)
    expect(resumed.totalDays).toBe(20) // la pausa no suma días
    expect(simulatedDays(resumed, 12)).toBe(40) // 20 + 2 s × 10 días/s
  })

  it('el total es determinista: misma secuencia de eventos → mismo resultado', () => {
    const events: Array<[SpeedKey, number]> = [
      ['1x', 0],
      ['5x', 3],
      ['PAUSA', 7],
      ['2x', 20],
      ['10x', 25],
    ]
    const run = () => {
      let clock = createClock(events[0][0], events[0][1])
      for (const [speed, t] of events.slice(1)) {
        clock = changeSpeed(clock, speed, t)
      }
      return simulatedDays(clock, 30)
    }
    expect(run()).toBe(run())
  })

  it('cambiar a la misma velocidad no rompe el reloj (ni acumula de más)', () => {
    const clock = createClock('1x', 0)
    const same = changeSpeed(clock, '1x', 4)
    expect(same.totalDays).toBe(4) // 4 s × 1 día/s
    expect(simulatedDays(same, 6)).toBe(6) // sigue a 1 día/s sin saltos
  })
})