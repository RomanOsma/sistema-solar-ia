// Lista agrupada por tipo con filtro local y accesibilidad (RF-5, RF-6, CA-5, CA-6, CA-10).
// Sustituye a PlanetList.tsx: ahora filtrado a planetas + planetas enanos (RF-8)
// para coincidir con la escena y reducir el "menú lateral largo".
// Los asteroides y cometas se ocultan por defecto; el input de búsqueda
// aún busca localmente si el usuario los quiere activar.
import * as React from 'react'
import type { BodyGroup } from '../data/planets'
import { BODIES } from '../data/planets'

interface BodyListProps {
  /** Id del cuerpo seleccionado (o null). */
  selectedBodyId: string | null
  /** Llamado al seleccionar un cuerpo desde la lista. */
  onSelect: (bodyId: string) => void
}

export function BodyList({ selectedBodyId, onSelect }: BodyListProps) {
  // Estado interno para el texto de filtro (búsqueda local, sin red).
  const [filterText, setFilterText] = React.useState('')

  // Filtrar cuerpos por coincidencia local en el nombre (sin red).
// RF-8: solo mostramos planetas y planetas enanos para coincidir con la escena.
  const filteredBodies = BODIES.filter((body) =>
    (body.group === 'planetas' || body.group === 'enanos') &&
    body.name.toLowerCase().includes(filterText.toLowerCase())
  )

  // Grupos mostrados RF-8: planetas y planetas enanos.
  // Asteroides y cometas ocultos por defecto para reducir el menú lateral.
  const groups: BodyGroup[] = ['planetas', 'enanos']

  // Construir estructura agrupada: { group: [body, ...], label: label en español }
  const groupedBodies = groups.map((group) => {
    const bodies = filteredBodies.filter((b) => b.group === group)
    const groupLabels: Record<BodyGroup, string> = {
      planetas: 'Planetas',
      enanos: 'Planetas enanos',
      asteroides: '',
      cometas: '',
    }
    return { group, label: groupLabels[group], bodies }
  }).filter((g) => g.bodies.length > 0) // solo grupos con resultados

  const hasResults = filteredBodies.length > 0
  const noMatches = !hasResults && filterText.trim().length > 0

  return (
    <div
      role="region"
      aria-label="Cuerpos del sistema solar"
      className="flex flex-col gap-2"
    >
      {/* Encabezado: input de filtro y mensaje vacío */}
      <div className="flex flex-col sm:flex-row gap-2 pb-2">
        <input
          type="text"
          placeholder="Buscar nombre..."
          value={filterText}
          onInput={(e) => setFilterText((e.target as HTMLInputElement).value)}
          aria-label="Filtrar cuerpos por nombre"
          className="
            flex-1 rounded-lg border border-slate-500 bg-slate-900/80 p-2 text-sm text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2
            placeholder-slate-400
          "
        />
        {noMatches && (
          <span className="text-xs text-slate-400">
            No hay cuerpos que coincidan con "{filterText}"
          </span>
        )}
      </div>

      {/* Botones agrupados por tipo */}
      {groupedBodies.map(({ group, label, bodies }) => (
        <div
          key={group}
          role="group"
          aria-label={label}
          className="border-t border-slate-700/60 pb-2 pt-2"
        >
          <h3
            className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-400"
          >
            {label}
          </h3>
          {bodies.map((body) => {
            const active = body.id === selectedBodyId
            return (
              <button
                key={body.id}
                type="button"
                aria-pressed={active}
                aria-current={active ? 'true' : undefined}
                onClick={() => onSelect(body.id)}
                className={
                  active
                    ? 'flex items-center gap-2 rounded-md border border-sky-400 bg-sky-500/90 px-3 py-1.5 text-left text-sm font-semibold text-white shadow-sm'
                    : 'flex items-center gap-2 rounded-md border border-slate-500/50 bg-slate-900/80 px-3 py-1.5 text-left text-slate-300 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2'
                }
              >
                {/* Ícono/corpo por tipo: color pequeño + nombre */}
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: body.color }}
                />
                <span className="truncate">{body.name}</span>
              </button>
            )
          })}
          {/* Mostrar cuenta cuando hay muchos cuerpos en un grupo */}
          {bodies.length > 0 && (
            <span className="text-xs text-slate-500 ms-2">
              {bodies.length} de {getBodyCount(group)} total
            </span>
          )}
        </div>
      ))}

      {/* Mensaje vacío cuando no hay coincidencias en ningún grupo */}
      {!hasResults && filterText.trim().length > 0 && (
        <p className="mt-2 text-center text-slate-500 text-sm">
          No hay cuerpos que coincidan con "{filterText}"
        </p>
      )}
    </div>
  )
}

// Devolver el número total de cuerpos en un grupo (para el pie de grupo).
// RF-8: solo contamos planetas y planetas enanos.
function getBodyCount(group: BodyGroup): number {
  const map: Record<BodyGroup, number> = {
    planetas: BODIES.filter((b) => b.group === 'planetas').length,
    enanos: BODIES.filter((b) => b.group === 'enanos').length,
    asteroides: 0,
    cometas: 0,
  }
  return map[group]
}