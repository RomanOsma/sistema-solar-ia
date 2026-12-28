// Controles de velocidad de la simulación (RF-3): exactamente cinco
// botones — PAUSA, 1×, 2×, 5× y 10×. El botón de la velocidad vigente
// queda resaltado. Los textos visibles van en español (RNF-3); los
// identificadores de código, en inglés.
import type { SpeedKey } from '../logic/simulation'

interface SpeedControlsProps {
  speed: SpeedKey
  onSpeedChange: (speed: SpeedKey) => void
}

// Orden fijo de la spec: PAUSA primero, luego las velocidades crecientes.
const SPEEDS: SpeedKey[] = ['PAUSA', '1x', '2x', '5x', '10x']

// Etiqueta visible de cada botón (RF-8: interfaz en español).
function speedLabel(speed: SpeedKey): string {
  return speed === 'PAUSA' ? 'PAUSA' : `${speed.replace('x', '×')}`
}

export function SpeedControls({ speed, onSpeedChange }: SpeedControlsProps) {
  return (
    <div
      role="group"
      aria-label="Velocidad de la simulación"
      className="flex flex-wrap items-center gap-2 min-w-[44px] min-h-[44px]"
    >
      {SPEEDS.map((s) => {
        const active = s === speed
        return (
          <button
            key={s}
            type="button"
            aria-pressed={active}
            onClick={() => onSpeedChange(s)}
            className={
              active
                ? 'rounded-md bg-sky-500 min-w-[44px] min-h-[44px] px-3 py-2.5 text-sm font-semibold text-white'
                : 'rounded-md bg-slate-800/80 min-w-[44px] min-h-[44px] px-3 py-2.5 text-sm text-slate-200 hover:bg-slate-700'
            }
          >
            {speedLabel(s)}
          </button>
        )
      })}
    </div>
  )
}