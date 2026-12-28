import { describe, expect, it } from 'vitest'

import { formatDateSpanish, simulationDate, todayLocal } from './dates'

// RF-9 / RNF-2: fechas en hora local (skill local-dates). Las fechas se
// manejan como texto «AAAA-MM-DD» en la zona horaria local; nunca UTC.
describe('simulationDate', () => {
  it('sumar 0 días devuelve la misma fecha', () => {
    expect(simulationDate('2026-03-12', 0)).toBe('2026-03-12')
  })

  it('suma 30 días cruzando fin de mes (enero → febrero)', () => {
    // 15 de enero + 30 días = 14 de febrero (enero tiene 31 días)
    expect(simulationDate('2026-01-15', 30)).toBe('2026-02-14')
  })

  it('suma 30 días cruzando fin de año (diciembre → enero)', () => {
    // 20 de diciembre + 30 días = 19 de enero del año siguiente
    expect(simulationDate('2026-12-20', 30)).toBe('2027-01-19')
  })

  it('respeta los años bisiesto (29 de febrero)', () => {
    // 2028 es bisiesto: 28 de febrero + 1 día = 29 de febrero
    expect(simulationDate('2028-02-28', 1)).toBe('2028-02-29')
    // y 29 de febrero + 1 día = 1 de marzo
    expect(simulationDate('2028-02-29', 1)).toBe('2028-03-01')
  })

  it('suma días correctos el día del cambio de hora (último domingo de marzo y octubre)', () => {
    // En la zona horaria local, setDate(getDate()+1) siempre avanza
    // exactamente un día de calendario, aunque ese día los relojes
    // salten una hora (marzo) o retrocedan (octubre).
    // Último domingo de marzo de 2026: 29 (entrada en horario de verano)
    expect(simulationDate('2026-03-28', 1)).toBe('2026-03-29')
    expect(simulationDate('2026-03-29', 1)).toBe('2026-03-30')
    // Último domingo de octubre de 2026: 25 (salida de horario de verano)
    expect(simulationDate('2026-10-24', 1)).toBe('2026-10-25')
    expect(simulationDate('2026-10-25', 1)).toBe('2026-10-26')
  })

  it('ignora la parte fraccionaria de los días (Math.floor)', () => {
    // El reloj acumula días decimales; solo se suman días enteros.
    expect(simulationDate('2026-03-12', 0.9)).toBe('2026-03-12')
    expect(simulationDate('2026-03-12', 1.5)).toBe('2026-03-13')
  })
})

describe('formatDateSpanish', () => {
  it('formatea «2026-03-12» como «12 de marzo de 2026»', () => {
    expect(formatDateSpanish('2026-03-12')).toBe('12 de marzo de 2026')
  })

  it('formatea enero sin cero delante del día', () => {
    expect(formatDateSpanish('2026-01-05')).toBe('5 de enero de 2026')
  })

  it('formatea diciembre', () => {
    expect(formatDateSpanish('2026-12-31')).toBe('31 de diciembre de 2026')
  })

  it('formatea un 29 de febrero de año bisiesto', () => {
    expect(formatDateSpanish('2028-02-29')).toBe('29 de febrero de 2028')
  })
})

// T9 / RF-9: la fecha base de la simulación es HOY en hora local,
// calculada una sola vez al cargar (skill local-dates).
describe('todayLocal', () => {
  it('devuelve la fecha de hoy en hora local como texto «AAAA-MM-DD»', () => {
    expect(todayLocal()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('es coherente con simulationDate: sumar 0 días no cambia la fecha', () => {
    const today = todayLocal()
    expect(simulationDate(today, 0)).toBe(today)
  })

  it('sumar 1 día produce otra fecha válida y distinta', () => {
    const today = todayLocal()
    const tomorrow = simulationDate(today, 1)
    expect(tomorrow).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(tomorrow).not.toBe(today)
  })
})