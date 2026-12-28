// Fecha de simulación visible en la interfaz, en español (RF-9).
// La fuente de verdad es el reloj de la simulación (T5): este componente
// NO acumula días por su cuenta, solo lee `getSimulatedDays()` en un
// intervalo ligero y formatea. Con PAUSA el reloj devuelve siempre los
// mismos días y la fecha se congela sola; a 1× avanza 1 día/seg y a
// 10× 10 días/seg, proporcional a la velocidad (RF-9).
import { useEffect, useState } from 'react'
import { formatDateSpanish, simulationDate } from '../logic/dates'

interface SimulatedDateProps {
  // Fecha base de la simulación: hoy en hora local, texto «AAAA-MM-DD».
  startDateText: string
  // Getter estable del reloj (T5): días de simulación vigentes ahora.
  getSimulatedDays: () => number
}

// Cada cuántos ms se refresca el texto. Suficiente para una fecha con
// granularidad de día: a 1× cambia 1 día por segundo y a 10× 10 días
// por segundo; el intervalo no acumula tiempo, solo lee el reloj.
const REFRESH_MS = 250

function formatSimulatedDate(startDateText: string, totalDays: number): string {
  return formatDateSpanish(simulationDate(startDateText, totalDays))
}

export function SimulatedDate({
  startDateText,
  getSimulatedDays,
}: SimulatedDateProps) {
  // Estado inicial calculado una vez (lazy initializer): la fecha de hoy
  // se muestra de inmediato al cargar, sin esperar al primer intervalo.
  const [text, setText] = useState(() =>
    formatSimulatedDate(startDateText, getSimulatedDays()),
  )

  useEffect(() => {
    const id = window.setInterval(() => {
      setText(formatSimulatedDate(startDateText, getSimulatedDays()))
    }, REFRESH_MS)
    // Limpieza al desmontar: StrictMode (doble montaje en dev) no deja
    // intervalos huérfanos. El texto nunca se acumula aquí: se recalcula
    // siempre desde el reloj.
    return () => window.clearInterval(id)
  }, [startDateText, getSimulatedDays])

  return <span className="text-sm font-medium text-slate-200">{text}</span>
}