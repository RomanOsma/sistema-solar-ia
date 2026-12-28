// Estado y layout de la app (spec 007 + spec 008). T5: reloj de
// simulaciòn con controles de velocidad (RF-2, RF-3). T6: lista de
// cuerpos agrupada con filtro y accesibilidad (RF-5, RF-6, RF-10).
// T8: integraciòn final y regresiòn de la Spec 007.

import { useCallback, useEffect, useRef, useState } from 'react'
import { InfoPanel } from './components/InfoPanel'
import { BodyList } from './components/BodyList'
import { Scene } from './components/Scene'
import { SimulatedDate } from './components/SimulatedDate'
import { SpeedControls } from './components/SpeedControls'
import { BODIES, type CelestialBody, bodyById } from './data/planets'
import { simulationDate, todayLocal } from './logic/dates'
import {
  loadPersistedState,
  serializeState,
  STORAGE_KEY,
  type CameraMode,
} from './logic/persistence'
import { readStorage, writeStorage } from './logic/storage'
import {
  changeSpeed,
  createClock,
  simulatedDays,
  type SimClock,
  type SpeedKey,
} from './logic/simulation'

// Segundos desde un epoch arbitrario (performance.now es monotoono):
// es la ǧnica fuente de tiempo del reloj. Se pasa como paramentro a la
// lògica pura, que nunca llama a performance.now() ella misma.
function nowSec(): number {
  return performance.now() / 1000
}

// Ids vòldidos del catòlogo (contrato v1: validaciòn de selectedBodyId).
const VALID_BODY_IDS = new Set(BODIES.map((body) => body.id))

function App() {
  // Init perezoso (T4): leer localStorage y validar con la lògica pura.
  // Si no hay estado confiable, loadPersistedState devuelve el inicial
  // por defecto (1x, sin selecciòn, libre, hoy local).
  const [initialState] = useState(() =>
    loadPersistedState(readStorage(STORAGE_KEY), VALID_BODY_IDS, todayLocal()),
  )

  // Velocidad restaurada (o inicial 1x).
  const [speed, setSpeed] = useState<SpeedKey>(initialState.speed)

  // Fecha base de la simulaciòn (T9 / RF-9, T4): fecha simulada local
  // restaurada o el dìa actual local. Text òAAAA-MM-DD cò, calculado
  // UNA sola fois al carregar (lazy initializer). La fecha visible se
  // deriva sempre de ella + el reloch (nunca UTC).
  const [startDateText] = useState(() => initialState.simulatedDateLocal)

  // Modo de càmara esplìcito (contratto v1): 'seguimiento' | 'libre'.
  const [cameraMode, setCameraMode] = useState<CameraMode>(initialState.cameraMode)
  const [showOrbits, setShowOrbits] = useState(true);
  // El reloj vive en un ref mutable: la acumulaciòn ocorre SOLO en el
  // event discret de change de velocidad (nunca per fotograma) i
  // fora del updater de setState, perquè StrictMode invoca els
  // updaters dos vegades en desenvolupament i duplicarà els dàm.
  const clockRef = useRef<SimClock | null>(null)
  if (clockRef.current === null) {
    clockRef.current = createClock(initialState.speed, nowSec())
  }

  // Getter estable que la escena llama en cada fotograma: lee el rellot
  // vigent en el moment de la chamada, amb el canvi de velocitat s'aplica
  // de immediat sense re-renderitzar l'arbre R3F.
  const getSimulatedDays = useCallback(() => {
    return simulatedDays(clockRef.current as SimClock, nowSec())
  }, [])

  // Selecciò de body (RF-4): la llista è la via principal i el clic
  // en la escena 3D (T8) reutilitza el mateix handler. Inicial des de la
  // persistencia (o null). T5/T6 migrarem els components a CelestialBody;
  // mentre tant s'hi manteni la compatibilitat amb PlanetData.
  const [selectedBodyId, setSelectedBodyId] = useState<string | null>(
    initialState.selectedBodyId,
  )
  const selectedBody: CelestialBody | null = selectedBodyId
    ? bodyById(selectedBodyId) ?? null
    : null

  // Persiste el estàtic actual (v1). S'escrigu només en esdeveniments discret
  // i quan canvia el dia mostrat (nunca per frame). La data persistida
  // és la data simulada local mostrada en aquest moment.
  const persistCurrentState = useCallback(
    (next: {
      speed: SpeedKey
      selectedBodyId: string | null
      cameraMode: CameraMode
    }) => {
      const simulatedDateLocal = simulationDate(
        startDateText,
        simulatedDays(clockRef.current as SimClock, nowSec()),
      )
      writeStorage(
        STORAGE_KEY,
        serializeState({
          schemaVersion: 1,
          speed: next.speed,
          simulatedDateLocal,
          selectedBodyId: next.selectedBodyId,
          cameraMode: next.cameraMode,
        }),
      )
    },
    [startDateText],
  )

  // Evente discret (RF-3): el trànsit transcurrit s'acumula a la
  // velocitat anterior i el rellot reinicia el timestamp. Inmediat.
  // Tambè persiste l'estat (T4).
  const handleSpeedChange = useCallback(
    (newSpeed: SpeedKey) => {
      clockRef.current = changeSpeed(
        clockRef.current as SimClock,
        newSpeed,
        nowSec(),
      )
      setSpeed(newSpeed)
      persistCurrentState({
        speed: newSpeed,
        selectedBodyId,
        cameraMode,
      })
    },
    [cameraMode, persistCurrentState, selectedBodyId],
  )

  const handleSelectBody = useCallback(
    (bodyId: string) => {
      setSelectedBodyId(bodyId)
      setCameraMode('seguimiento')
      persistCurrentState({
        speed,
        selectedBodyId: bodyId,
        cameraMode: 'seguimiento',
      })
    },
    [persistCurrentState, speed],
  )

  // 'Vista libre' (RF-5, RF-6): suelta el seguiment (selecciò a null)
  // i avisa a la càmara per que tornà a la vista general. El contador
  // s'incrementa en cada pulsaciò: CameraRig reacciona al canvi encara
  // que no hagués selecció activa (sempre hi ha forma de tornar a la vista
  // general, RF-6).
  const [viewResetCount, setViewResetCount] = useState(0)
  const handleFreeView = useCallback(() => {
    setSelectedBodyId(null)
    setCameraMode('libre')
    setViewResetCount((count) => count + 1)
    persistCurrentState({
      speed,
      selectedBodyId: null,
      cameraMode: 'libre',
    })
  }, [persistCurrentState, speed])

  // Guarda tambè quan avança el dia mostrat per el rellot (T4).
  // Comprovaciò llitja cada 1 s: només escriu si el dia ha canviat.
  const lastSavedDateRef = useRef<string>(initialState.simulatedDateLocal)
  useEffect(() => {
    const id = window.setInterval(() => {
      const currentDate = simulationDate(startDateText, getSimulatedDays())
      if (currentDate === lastSavedDateRef.current) return
      lastSavedDateRef.current = currentDate
      writeStorage(
        STORAGE_KEY,
        serializeState({
          schemaVersion: 1,
          speed,
          simulatedDateLocal: currentDate,
          selectedBodyId,
          cameraMode,
        }),
      )
    }, 1000)
    return () => window.clearInterval(id)
  }, [cameraMode, getSimulatedDays, selectedBodyId, speed, startDateText])

  return (
    <main className="relative h-screen w-full overflow-y-auto bg-[#04060f]">

      {/* Barra de controles fija arriba, responsive. En móvil (<768px) els
          butons s'envoltlen i tenen mínim 44×44 px (T7). */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-10 flex justify-center items-center px-2 pb-2 bg-slate-900/70 backdrop-blur md:flex-shrink-0">
        <div className="pointer-events-auto flex flex-col sm:flex-row items-center gap-2 w-full max-w-2xl">
          <SpeedControls speed={speed} onSpeedChange={handleSpeedChange} />
          {/* 'Vista libre' (RF-5): suelta el seguiment i devolve la
              càmara a la vista general. */}
          <span aria-hidden="true" className="h-6 w-px bg-slate-700" />
          <button
            type="button"
            onClick={handleFreeView}
            className="rounded-md border border-slate-600 bg-slate-800/80 px-3 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700 min-w-[44px] min-h-[44px]"
          >
            Vista libre
          </button>
          <button
            type="button"
            onClick={() => setShowOrbits((prev) => !prev)}
            className="rounded-md border border-slate-600 bg-slate-800/80 px-3 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700 min-w-[44px] min-h-[44px]"
          >
            <span aria-hidden="true" className="h-6 w-px bg-slate-700" />
            {showOrbits ? 'Órbitas' : 'Mostrar órbitas'}
          </button>
          {/* Fecha simulada en espanyol (T9 / RF-9): avança amb la
              velocitò llegint el rellot; amb PAUSA es congeli. */}
          <span aria-hidden="true" className="h-6 w-px bg-slate-700" />
          <SimulatedDate
            startDateText={startDateText}
            getSimulatedDays={getSimulatedDays}
          />
        </div>
      </div>

      {/* Contenedor principal: escena + paneles laterales.
          En móvil (<768px) els paneles son relatively positionats amb width
          limitada i desplaçables sense tapar la escena. En escritorio (md+)
          conserva el layout absolut. El layout general té overflow-y-auto per a
          contingenciar contingut llarg en móv. */}
      <div className="relative flex flex-col md:flex-row gap-2 p-2 md:p-4">
        <Scene
          getSimulatedDays={getSimulatedDays}
          selectedBody={selectedBody}
          resetSignal={viewResetCount}
          onSelectBody={handleSelectBody}
        />

        {/* BodyList: en mòbil (<768px) es mostra lateralment amb width
            limitada i desplaçable sense tapar la escena; en desktop (md+)
            conserva el position absolut. */}
        <div
          className="pointer-events-none w-24 md:w-44 flex-shrink-0 md:absolute left-3 top-1/2 -translate-y-1/2 max-h-screen overflow-y-auto"
        >
          <div className="rounded-lg bg-slate-900/70 p-3 backdrop-blur">
            <BodyList
              selectedBodyId={selectedBodyId}
              onSelect={handleSelectBody}
            />
          </div>
        </div>

        {/* InfoPanel: mateixa lògica que BodyList: relativ en mòbil, absolut
            en desktop. */}
        <div
          className="pointer-events-none w-24 md:w-72 flex-shrink-0 md:absolute right-3 top-1/2 -translate-y-1/2"
        >
          <div className="rounded-lg bg-slate-900/70 p-3 backdrop-blur">
            <InfoPanel body={selectedBody} />
          </div>
        </div>
      </div>
    </main>
  )
}

export default App