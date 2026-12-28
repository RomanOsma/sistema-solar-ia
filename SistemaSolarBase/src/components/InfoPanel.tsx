// Panel educativo adaptable a los 58 cuerpos (RF-5, RF-10, CA-5, CA-6).
// Muestra nombre, tipo y parámetros orbitales cuando estén disponibles.
// Si el cuerpo no tiene datos del panel de la Spec 007 (cuerpos nuevos), muestra
// sus elementos orbitales (semieje, excentricidad, período, inclinación)
// y la fuente de referencia. Los 8 planetas mantienen sus 7 datos fijos.
// Todos los textos visibles en español; código en inglés (RNF-3).

import type { CelestialBody } from '../data/planets'

interface InfoPanelProps {
  /** Cuerpo celeste seleccionado. */
  body: CelestialBody | null
}

// Formato numérico en español: coma decimal y punto de miles.
const numberFormat = new Intl.NumberFormat('es-ES', { useGrouping: true })

export function InfoPanel({ body }: InfoPanelProps) {
  if (!body) {
    return (
      <section
        aria-label="Datos del planeta"
        className="rounded-lg bg-slate-900/80 p-4 backdrop-blur"
      >
        <h2 className="pb-2 text-base font-semibold text-slate-100">
          Datos del planeta
        </h2>
        <p className="text-sm text-slate-300">
          Elige un cuerpo de la lista para ver sus datos.
        </p>
      </section>
    )
  }

  const isClassicPlanet = body.group === 'planetas' && body.distanceMillionsKm !== undefined

  if (isClassicPlanet) {
    // Los 8 planetas clásicos: mostrar los 7 datos fijos + descripción
    const diameterKm = body.diameterKm
    const massEarth = body.massEarthMasses

    const rows: Array<[label: string, value: string]> = [
      ['Nombre', body.name],
      ['Tipo', body.type],
      [
        'Distancia media al Sol',
        `${numberFormat.format(body.distanceMillionsKm)} millones de km`,
      ],
      ['Diámetro', `${numberFormat.format(diameterKm)} km`],
      ['Masa', `${numberFormat.format(massEarth)} masas terrestres`],
      ['Período orbital', `${numberFormat.format(body.orbitalPeriodYears)} años terrestres`],
      ['Nº de lunas', numberFormat.format(body.moons)],
    ]

    return (
      <section
        aria-label={`Datos de ${body.name}`}
        className="rounded-lg bg-slate-900/80 p-4 backdrop-blur"
      >
        <h2 className="pb-2 text-base font-semibold text-slate-100">
          {body.name}
        </h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-slate-400">{label}</dt>
              <dd className="font-medium text-slate-100">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 border-t border-slate-700/60 pt-3 text-sm leading-relaxed text-slate-300">
          {body.description}
        </p>
      </section>
    )
  }

  // Cuerpos nuevos (planetas enanos, asteroides, cometas): mostrar nombre y tipo,
  // y añadir elementos orbitales disponibles + fuente de referencia.
  const orbitalRows: Array<[label: string, value: string]> = []

  // Añadir campos orbitales que tienen valor (no undefined/null)
  if (body.a !== undefined) {
    orbitalRows.push(['Semieje mayor (UA)', numberFormat.format(body.a)])
  }
  if (body.e !== undefined) {
    orbitalRows.push(['Excentricidad', String(body.e).substring(0, 5)])
  }
  if (body.orbitalPeriodYears !== undefined) {
    orbitalRows.push(['Período orbital (años)', numberFormat.format(body.orbitalPeriodYears)])
  }
  if (body.inclinationDeg !== undefined) {
    orbitalRows.push(['Inclinación (°)', numberFormat.format(body.inclinationDeg)])
  }

  // Fuente de referencia cuando el cuerpo no tiene datos del panel Spec 007
  const referenceText = body.group === 'cometas'
    ? 'Fuente: NASA/JPL Small-Body Database'
    : body.group === 'asteroides'
      ? 'Fuente: NASA/JPL Small-Body Database'
      : body.group === 'enanos'
        ? 'Fuente: NASA/JPL Small-Body Database / UAI Planetary Fact Sheet'
        : ''

  return (
    <section
      aria-label={`Datos de ${body.name}`}
      className="rounded-lg bg-slate-900/80 p-4 backdrop-blur"
    >
      <h2 className="pb-2 text-base font-semibold text-slate-100">
        {body.name}
      </h2>

      {/* Nombre y tipo siempre visibles */}
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <div key="nombre" className="contents">
          <dt className="text-slate-400">Nombre</dt>
          <dd className="font-medium text-slate-100">{body.name}</dd>
        </div>
        <div key="tipo" className="contents">
          <dt className="text-slate-400">Tipo</dt>
          <dd className="font-medium text-slate-100">{body.type}</dd>
        </div>
      </dl>

      {/* Elementos orbitales cuando estén disponibles */}
      {orbitalRows.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm mt-2">
          {orbitalRows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-slate-400">{label}</dt>
              <dd className="font-medium text-slate-100">{value}</dd>
            </div>
          ))}
          {referenceText && (
            <div key="referencia" className="contents">
              <dt className="text-slate-400">Fuente</dt>
              <dd className="text-slate-400 text-xs italic">{referenceText}</dd>
            </div>
          )}
        </dl>
      )}

      {/* Descripción cuando esté disponible (planetas enanos y algunos asteroides) */}
      {body.description && (
        <p className="mt-3 border-t border-slate-700/60 pt-3 text-sm leading-relaxed text-slate-300">
          {body.description}
        </p>
      )}
    </section>
  )
}