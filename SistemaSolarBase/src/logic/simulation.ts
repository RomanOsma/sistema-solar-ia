// Lógica pura de la simulación (sin DOM ni Three.js): RF-2, RF-3.
// Claves de velocidad de la spec: PAUSA, 1x, 2x, 5x, 10x.

export type SpeedKey = 'PAUSA' | '1x' | '2x' | '5x' | '10x'

// Estado del reloj de la simulación (valor inmutable): días totales
// acumulados en el último evento discreto, velocidad vigente y momento
// (en segundos) de ese evento. El tiempo se recibe siempre como
// parámetro (nunca se llama a performance.now() aquí) para que la
// lógica sea determinista y testeable sin navegador (constitución).
export interface SimClock {
  totalDays: number
  speed: SpeedKey
  lastChangeSec: number
}

// Crea el reloj con la velocidad inicial y el tiempo dado (T5).
export function createClock(speed: SpeedKey, nowSec: number): SimClock {
  return { totalDays: 0, speed, lastChangeSec: nowSec }
}

// Evento discreto de cambio de velocidad (RF-3): acumula el tramo
// transcurrido a la velocidad ANTERIOR y reinicia el timestamp.
// Puro: devuelve un reloj nuevo, no muta el anterior.
export function changeSpeed(clock: SimClock, newSpeed: SpeedKey, nowSec: number): SimClock {
  return {
    totalDays: clock.totalDays + (nowSec - clock.lastChangeSec) * daysPerSecond(clock.speed),
    speed: newSpeed,
    lastChangeSec: nowSec,
  }
}

// Días de simulación vigentes en el instante `nowSec`: total acumulado
// más el tramo desde el último evento a la velocidad actual. La posición
// de cada planeta se calcula SIEMPRE desde este tiempo total, nunca
// acumulada por fotograma (caso límite de la spec: sin saltos a 10×).
export function simulatedDays(clock: SimClock, nowSec: number): number {
  return clock.totalDays + (nowSec - clock.lastChangeSec) * daysPerSecond(clock.speed)
}

// Días terrestres que avanza la simulación por cada segundo de
// tiempo real, según la velocidad elegida (RF-3). 1x = 1 día/s.
export function daysPerSecond(speed: SpeedKey): number {
  switch (speed) {
    case 'PAUSA':
      return 0
    case '1x':
      return 1
    case '2x':
      return 2
    case '5x':
      return 5
    case '10x':
      return 10
  }
}