/**
 * ============================================================================
 *  src/App.tsx
 *  Orquestador de la aplicación: estado de la UI (escala, interruptores,
 *  velocidad, selección y modo misión) + referencias mutables compartidas
 *  con la escena 3D (reloj de simulación y velocidad) para que el HUD y el
 *  espacio trabajen a 60 FPS sin re-renders innecesarios.
 * ============================================================================
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  EclipseDemo,
  EclipseKind,
  MissionState,
  ScaleMode,
  SimClock,
  VisibilityToggles,
} from './types/astronomy';
import { MISSIONS } from './data/solarSystemData';
import { dateToDays } from './utils/keplerPhysics';
import SolarSystemScene from './components/3d/SolarSystemScene';
import KidsSpaceHUD from './components/ui/KidsSpaceHUD';

export default function App() {
  /* ------------------------------------------------------------------
   * Referencias mutables compartidas con la escena (no re-renderizan).
   * El reloj arranca en la fecha actual y avanza según la velocidad.
   * ------------------------------------------------------------------ */
  const clockRef = useRef<SimClock>({ days: dateToDays(new Date()) });
  const speedRef = useRef<number>(1);

  /* ------------------------------------------------------------------
   * Estado de la interfaz.
   * ------------------------------------------------------------------ */
  const [scaleMode, setScaleMode] = useState<ScaleMode>('didactica');
  const [toggles, setToggles] = useState<VisibilityToggles>({
    orbitas: true,
    etiquetas: true,
    cinturones: true,
    enanosYLunas: true,
  });
  const [speed, setSpeed] = useState<number>(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mission, setMission] = useState<MissionState>({
    active: false,
    missionIndex: 0,
    score: 0,
    completed: [],
    celebrateUntil: 0,
  });
  /* Demo de eclipses del dock: ref mutable para la escena 3D (la Luna se
     reposiciona cada frame) + estado de UI para el chip activo y el banner. */
  const eclipseDemoRef = useRef<EclipseDemo>('none');
  const [eclipseDemo, setEclipseDemo] = useState<EclipseDemo>('none');
  const [eclipseKind, setEclipseKind] = useState<EclipseKind | null>(null);

  /* ------------------------------------------------------------------
   * Handlers estables (mantien la escena sin re-mounts).
   * ------------------------------------------------------------------ */

  const handleSpeed = useCallback((value: number) => {
    speedRef.current = value;
    setSpeed(value);
  }, []);

  const handleToggle = useCallback((key: keyof VisibilityToggles) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleSelect = useCallback((id: string | null) => {
    setSelectedId(id);
  }, []);

  const handleToggleMission = useCallback(() => {
    setMission((prev) =>
      prev.active
        ? { active: false, missionIndex: 0, score: 0, completed: [], celebrateUntil: 0 }
        : { active: true, missionIndex: 0, score: 0, completed: [], celebrateUntil: 0 },
    );
  }, []);

  const handleExitMission = useCallback(() => {
    setMission((prev) =>
      prev.active
        ? { active: false, missionIndex: 0, score: 0, completed: [], celebrateUntil: 0 }
        : prev,
    );
  }, []);

  /* Demo de eclipses: el mismo botón enciende/apaga; al encender, la cámara
     viaja a la Tierra (desde donde se ve mejor el cono de sombra). */
  const handleEclipseDemo = useCallback(
    (kind: EclipseDemo) => {
      const next: EclipseDemo = eclipseDemo === kind ? 'none' : kind;
      eclipseDemoRef.current = next;
      setEclipseDemo(next);
      if (next !== 'none') setSelectedId('tierra');
    },
    [eclipseDemo],
  );

  /* Eclipse detectado en la escena (natural o demo): banner del HUD. */
  const handleEclipseEvent = useCallback((kind: EclipseKind | null) => {
    setEclipseKind(kind);
  }, []);

  /* ------------------------------------------------------------------
   * Detección de misión completada: si el cuerpo seleccionado es el
   * objetivo del reto actual, se puntúa, se avanza y se celebra.
   * ------------------------------------------------------------------ */
  useEffect(() => {
    if (!mission.active || !selectedId) return;
    const current = MISSIONS[mission.missionIndex];
    if (!current) return; // Todas las misiones ya completadas.
    if (selectedId !== current.targetId) return;
    setMission((prev) => ({
      ...prev,
      score: prev.score + 100,
      completed: [...prev.completed, selectedId],
      missionIndex: prev.missionIndex + 1,
      celebrateUntil: Date.now() + 4200,
    }));
  }, [selectedId, mission.active, mission.missionIndex]);

  /* ------------------------------------------------------------------
   * Composición: escena 3D a pantalla completa + HUD por encima.
   * ------------------------------------------------------------------ */
  return (
    <div className="relative h-full w-full overflow-hidden">
      <SolarSystemScene
        clock={clockRef.current}
        speedRef={speedRef}
        scaleMode={scaleMode}
        toggles={toggles}
        selectedId={selectedId}
        onSelect={handleSelect}
        onPointerMissed={() => setSelectedId(null)}
        eclipseDemoRef={eclipseDemoRef}
        onEclipseEvent={handleEclipseEvent}
      />

      <KidsSpaceHUD
        clock={clockRef.current}
        speed={speed}
        onSpeed={handleSpeed}
        scaleMode={scaleMode}
        onScaleMode={setScaleMode}
        toggles={toggles}
        onToggle={handleToggle}
        selectedId={selectedId}
        onSelect={handleSelect}
        mission={mission}
        onToggleMission={handleToggleMission}
        onExitMission={handleExitMission}
        eclipseDemo={eclipseDemo}
        onEclipseDemo={handleEclipseDemo}
        eclipseKind={eclipseKind}
      />
    </div>
  );
}