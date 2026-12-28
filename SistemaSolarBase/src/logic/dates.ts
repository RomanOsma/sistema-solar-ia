// Lógica pura de fechas en hora local (skill local-dates): RF-9.
// Las fechas se manejan como texto «AAAA-MM-DD» en la zona horaria
// local del usuario. Nunca toISOString() (devuelve UTC) ni
// new Date("AAAA-MM-DD") (se interpreta como UTC).

const MONTHS_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

// Convierte texto «AAAA-MM-DD» en una Date local usando los
// componentes locales (new Date(año, mes - 1, día)).
function parseLocalDate(dateText: string): Date {
  const [year, month, day] = dateText.split('-').map(Number)
  return new Date(year, month - 1, day)
}

// Rellena con un cero delante (5 → «05»), en hora local.
function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

// Formatea una Date como texto «AAAA-MM-DD» usando solo métodos
// locales del Date (getFullYear/getMonth/getDate), nunca UTC.
function toLocalDateText(date: Date): string {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${year}-${pad2(month)}-${pad2(day)}`
}

// Fecha de hoy en la zona horaria local como texto «AAAA-MM-DD»
// (T9 / RF-9): solo métodos locales del Date, nunca UTC. Se calcula
// una sola vez al cargar la app y es la fecha base de la simulación.
export function todayLocal(): string {
  return toLocalDateText(new Date())
}

// Fecha de simulación: suma días enteros a una fecha base en hora
// local. Usa setDate(getDate() + n), nunca milisegundos: 24 h no
// siempre es un día de calendario por los cambios de hora.
export function simulationDate(startDateText: string, totalDays: number): string {
  const date = parseLocalDate(startDateText)
  date.setDate(date.getDate() + Math.floor(totalDays))
  return toLocalDateText(date)
}

// Formatea «AAAA-MM-DD» como fecha legible en español:
// «12 de marzo de 2026» (mes en minúscula, sin cero delante del día).
export function formatDateSpanish(dateText: string): string {
  const [year, month, day] = dateText.split('-').map(Number)
  return `${day} de ${MONTHS_ES[month - 1]} de ${year}`
}