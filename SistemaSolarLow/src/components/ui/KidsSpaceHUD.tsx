/**
 * ============================================================================
 *  src/components/ui/KidsSpaceHUD.tsx
 *  Interfaz completa del usuario (estilo nave espacial) pensada para niños
 *  de 7 a 12 años:
 *   - Panel superior: selector de escala, interruptores con iconos y control
 *     temporal con presets + deslizador continuo y fecha simulada.
 *   - Panel lateral educativo: insignia de categoría, comparaciones visuales,
 *     datos clave, "¿Sabías qué?" y narrador por voz en español.
 *   - Modo Misión Espacial 🚀 con retos, puntuación, rangos y celebración.
 *   - Dock inferior de salto rápido organizado en tres familias: planetas
 *     grandes, planetas pequeños y lunas (+ Sol y cometa Halley), con dos
 *     botones de demostración de eclipses (sombra/umbra sobre la Tierra).
 *   - Banner educativo de eclipse y indicador del vacío espacial.
 * ============================================================================
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  BodyCategory,
  CelestialBodyData,
  EclipseDemo,
  EclipseKind,
  MissionState,
  ScaleMode,
  SimClock,
  VisibilityToggles,
} from '../../types/astronomy';
import {
  ALL_BODIES,
  BODY_BY_ID,
  MISSIONS,
  RANKS,
} from '../../data/solarSystemData';
import { formatSimDate } from '../../utils/keplerPhysics';

/* --------------------------------------------------------------------------
 * Metadatos didácticos por categoría (insignia, color y texto).
 * ------------------------------------------------------------------------ */

const CATEGORY_META: Record<BodyCategory, { label: string; emoji: string; badge: string }> = {
  estrella: {
    label: 'Estrella',
    emoji: '☀️',
    badge: 'from-amber-400 to-orange-500 text-amber-950',
  },
  rocoso: {
    label: 'Planeta Rocoso',
    emoji: '🪨',
    badge: 'from-rose-400 to-red-500 text-rose-950',
  },
  'gigante-gas': {
    label: 'Gigante de Gas',
    emoji: '🌀',
    badge: 'from-orange-300 to-amber-500 text-amber-950',
  },
  'gigante-hielo': {
    label: 'Gigante de Hielo',
    emoji: '🧊',
    badge: 'from-cyan-300 to-sky-500 text-sky-950',
  },
  enano: {
    label: 'Planeta Enano',
    emoji: '🌍',
    badge: 'from-violet-300 to-purple-500 text-violet-950',
  },
  luna: {
    label: 'Satélite Natural',
    emoji: '🌙',
    badge: 'from-slate-300 to-slate-500 text-slate-900',
  },
  cometa: {
    label: 'Cometa',
    emoji: '☄️',
    badge: 'from-teal-300 to-emerald-500 text-teal-950',
  },
};

/* --------------------------------------------------------------------------
 * Presets de velocidad (días simulados por segundo real).
 * ------------------------------------------------------------------------ */

const SPEED_PRESETS: { value: number; label: string }[] = [
  { value: 0, label: '⏸' },
  /* Velocidades lentas para seguir la Luna y los eclipses con calma: a 0,2×
     la Luna tarda ~2 minutos en dar una vuelta alrededor de la Tierra. */
  { value: 0.2, label: '0.2×' },
  { value: 0.5, label: '0.5×' },
  { value: 1, label: '1×' },
  { value: 10, label: '10×' },
  { value: 50, label: '50×' },
  { value: 200, label: '200×' },
];

/* --------------------------------------------------------------------------
 * Narrador por voz en español (window.speechSynthesis) con limpieza
 * automática: se cancela al cambiar de cuerpo, cerrar el panel o desmontar.
 * ------------------------------------------------------------------------ */

function useNarrator(selectedId: string | null) {
  const [speaking, setSpeaking] = useState(false);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  /* Limpieza automática al cambiar de cuerpo o desmontar el HUD. */
  useEffect(() => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [selectedId]);

  useEffect(() => () => window.speechSynthesis.cancel(), []);

  const speak = useCallback((body: CelestialBodyData) => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(body.narration);
    utterance.lang = 'es-ES';
    const spanishVoice = synth
      .getVoices()
      .find((voice) => voice.lang.toLowerCase().startsWith('es'));
    if (spanishVoice) utterance.voice = spanishVoice;
    utterance.rate = 0.97;
    utterance.pitch = 1.06;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(utterance);
  }, []);

  return { speaking, speak, stop };
}

/* --------------------------------------------------------------------------
 * Panel superior estilo nave espacial: escala, interruptores y tiempo.
 * ------------------------------------------------------------------------ */

interface TopPanelProps {
  scaleMode: ScaleMode;
  onScaleMode: (mode: ScaleMode) => void;
  toggles: VisibilityToggles;
  onToggle: (key: keyof VisibilityToggles) => void;
  speed: number;
  onSpeed: (value: number) => void;
  clock: SimClock;
}

function ToggleButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-pressed={active}
      className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold tracking-wide transition-all duration-200 border ${
        active
          ? 'bg-sky-400/20 border-sky-300/70 text-sky-100 shadow-[0_0_14px_rgba(56,189,248,0.45)]'
          : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/25'
      }`}
    >
      <span aria-hidden>{icon}</span>
      <span className="hidden sm:inline">{label}</span>
      <span
        aria-hidden
        className={`ml-0.5 h-2 w-2 rounded-full ${active ? 'bg-emerald-400' : 'bg-slate-600'}`}
      />
    </button>
  );
}

function TopPanel({ scaleMode, onScaleMode, toggles, onToggle, speed, onSpeed, clock }: TopPanelProps) {
  /* La fecha simulada se refresca por dentro del HUD (5 veces por segundo)
     para no re-renderizar la escena 3D en cada frame. */
  const [simDate, setSimDate] = useState(() => formatSimDate(clock.days));
  useEffect(() => {
    const timer = window.setInterval(() => setSimDate(formatSimDate(clock.days)), 200);
    return () => window.clearInterval(timer);
  }, [clock]);

  return (
    <header className="pointer-events-auto absolute top-0 left-0 right-0 z-20 flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:px-5 bg-gradient-to-b from-slate-950/85 via-slate-950/55 to-transparent backdrop-blur-md border-b border-sky-300/10">
      {/* Marca de la nave. */}
      <div className="flex items-center gap-2 mr-1">
        <span className="text-2xl animate-float-slow" aria-hidden>🚀</span>
        <div className="leading-tight">
          <h1 className="text-sm sm:text-base font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-violet-300 to-amber-300">
            EXPLORADORES DEL SISTEMA SOLAR
          </h1>
          <p className="text-[10px] text-slate-400 hidden sm:block">
            Consola de control · Misión educativa
          </p>
        </div>
      </div>

      {/* Selector de escala didáctica ↔ real. */}
      <div className="flex items-center rounded-full border border-white/10 bg-white/5 p-0.5" role="group" aria-label="Escala">
        <button
          type="button"
          onClick={() => onScaleMode('didactica')}
          className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
            scaleMode === 'didactica'
              ? 'bg-violet-400/25 text-violet-100 shadow-[0_0_14px_rgba(167,139,250,0.5)]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          🎓 Didáctica
        </button>
        <button
          type="button"
          onClick={() => onScaleMode('real')}
          className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
            scaleMode === 'real'
              ? 'bg-amber-400/25 text-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.5)]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          🔭 Real
        </button>
      </div>

      {/* Interruptores de visibilidad con iconos. */}
      <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Visibilidad">
        <ToggleButton
          active={toggles.orbitas}
          icon="🛰️"
          label="Trayectorias"
          onClick={() => onToggle('orbitas')}
        />
        <ToggleButton
          active={toggles.etiquetas}
          icon="🏷️"
          label="Etiquetas"
          onClick={() => onToggle('etiquetas')}
        />
        <ToggleButton
          active={toggles.cinturones}
          icon="☄️"
          label="Cinturones y cometas"
          onClick={() => onToggle('cinturones')}
        />
        <ToggleButton
          active={toggles.enanosYLunas}
          icon="🌙"
          label="Enanos y lunas"
          onClick={() => onToggle('enanosYLunas')}
        />
      </div>

      {/* Control temporal: fecha simulada + presets + deslizador continuo. */}
      <div className="flex items-center gap-2 ml-auto">
        <span
          className="hidden md:block text-[11px] font-mono text-amber-200/90 bg-black/30 border border-amber-300/20 rounded-md px-2 py-1"
          title="Fecha simulada"
        >
          📅 {simDate}
        </span>
        <div className="flex items-center rounded-full border border-white/10 bg-white/5 p-0.5" role="group" aria-label="Velocidad">
          {SPEED_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => onSpeed(preset.value)}
              aria-pressed={speed === preset.value}
              className={`rounded-full px-2.5 py-1.5 text-xs font-black transition-all ${
                speed === preset.value
                  ? 'bg-emerald-400/25 text-emerald-100 shadow-[0_0_12px_rgba(52,211,153,0.5)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <input
          type="range"
          min={0}
          max={200}
          step={0.1}
          value={speed}
          onChange={(event) => onSpeed(Number(event.target.value))}
          className="cosmic-range w-24 sm:w-36"
          aria-label="Velocidad continua de la simulación"
          title="Velocidad continua (días simulados por segundo)"
        />
      </div>
    </header>
  );
}

/* --------------------------------------------------------------------------
 * Panel lateral educativo: insignia de categoría, comparaciones visuales,
 * datos clave, curiosidad y narrador por voz. Desplegable con animación.
 * ------------------------------------------------------------------------ */

function formatKm(value: number): string {
  return `${value.toLocaleString('es-ES')} km`;
}

interface InfoPanelProps {
  body: CelestialBodyData | null;
  onClose: () => void;
}

function InfoPanel({ body, onClose }: InfoPanelProps) {
  const { speaking, speak, stop } = useNarrator(body ? body.id : null);

  /* El narrador se detiene al cerrar el panel. */
  useEffect(() => {
    if (!body) stop();
  }, [body, stop]);

  if (!body) return null;

  const meta = CATEGORY_META[body.category];
  const parent = body.parentId ? BODY_BY_ID[body.parentId] : undefined;
  const distanceLabel =
    body.facts.distanceToSunAU === null
      ? parent
        ? `Orbita a ${parent.name}`
        : null
      : `${body.facts.distanceToSunAU.toLocaleString('es-ES', { maximumFractionDigits: 3 })} UA del Sol`;

  return (
    <aside className="pointer-events-auto absolute top-16 right-2 sm:right-4 z-20 w-[min(92vw,340px)] max-h-[calc(100vh-13rem)] overflow-y-auto thin-scroll rounded-2xl border border-sky-300/15 bg-slate-950/80 backdrop-blur-lg shadow-[0_0_40px_rgba(2,6,23,0.9)] animate-slide-in-right">
      {/* Cabecera con insignia de categoría. */}
      <div className="flex items-center gap-2 px-4 pt-3 pb-2">
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-black bg-gradient-to-r ${meta.badge} shadow-md`}>
          {meta.emoji} {meta.label}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto h-8 w-8 rounded-full bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:border-white/30 transition-colors"
          title="Cerrar ficha"
          aria-label="Cerrar ficha educativa"
        >
          ✕
        </button>
      </div>

      {/* Nombre con emoji grande. */}
      <div className="flex items-center gap-3 px-4 pb-2">
        <span className="text-4xl animate-float-slow" aria-hidden>{body.emoji}</span>
        <div>
          <h2 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-200 to-amber-200">
            {body.name}
          </h2>
          <p className="text-[11px] text-slate-400">
            {distanceLabel ?? 'Centro del sistema'}
          </p>
        </div>
      </div>

      {/* Comparación visual para niños. */}
      <section className="px-4 pb-2">
        <p className="text-[11px] font-bold uppercase tracking-widest text-sky-300/80 mb-1">
          📏 ¿Cómo es de grande?
        </p>
        <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 leading-relaxed">
          {body.facts.kidComparison}
        </div>
      </section>

      {/* Datos clave en cuadrícula. */}
      <section className="grid grid-cols-2 gap-2 px-4 pb-2">
        <div className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-2">
          <p className="text-[10px] uppercase tracking-widest text-slate-400">Diámetro</p>
          <p className="text-xs font-bold text-sky-200">{formatKm(body.facts.diameterKm)}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-2">
          <p className="text-[10px] uppercase tracking-widest text-slate-400">Temperatura media</p>
          <p className="text-xs font-bold text-amber-200">
            {body.facts.avgTemperatureC === 0
              ? 'Muy caliente 🔥'
              : `${body.facts.avgTemperatureC} °C`}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-2">
          <p className="text-[10px] uppercase tracking-widest text-slate-400">Duración del día</p>
          <p className="text-xs font-bold text-slate-200">{body.facts.dayLength}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-2">
          <p className="text-[10px] uppercase tracking-widest text-slate-400">Duración del año</p>
          <p className="text-xs font-bold text-slate-200">{body.facts.yearLength}</p>
        </div>
      </section>

      {/* ¿Sabías qué? */}
      <section className="px-4 pb-3">
        <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300/80 mb-1">
          💡 ¿Sabías qué?
        </p>
        <div className="rounded-xl border border-amber-300/15 bg-amber-950/25 px-3 py-2 text-sm text-amber-100 leading-relaxed">
          {body.facts.funFact}
        </div>
      </section>

      {/* Narrador por voz en español. */}
      <section className="px-4 pb-3">
        <button
          type="button"
          onClick={() => (speaking ? stop() : speak(body))}
          className={`w-full rounded-xl px-3 py-2.5 text-sm font-black transition-all border ${
            speaking
              ? 'bg-emerald-400/20 border-emerald-300/60 text-emerald-100 animate-pulse-glow'
              : 'bg-sky-400/15 border-sky-300/50 text-sky-100 hover:bg-sky-400/25 hover:shadow-[0_0_16px_rgba(56,189,248,0.45)]'
          }`}
        >
          {speaking ? '🔇 Detener narración' : '🔊 Escuchar narración'}
        </button>
        <p className="mt-1.5 text-[10px] text-slate-500">
          Usa la voz del navegador para contar la historia de {body.name}.
        </p>
      </section>
    </aside>
  );
}

/* --------------------------------------------------------------------------
 * Modo Misión Espacial 🚀: retos para encontrar cuerpos celestes,
 * puntuación de "Cadete Espacial", rangos y celebración con confeti.
 * ------------------------------------------------------------------------ */

function currentRank(score: number): { title: string; emoji: string; next: number | null } {
  let best = RANKS[0];
  let next: number | null = null;
  for (const rank of RANKS) {
    if (score >= rank.min) best = rank;
  }
  for (const rank of RANKS) {
    if (rank.min > score) {
      next = rank.min;
      break;
    }
  }
  return { title: best.title, emoji: best.emoji, next };
}

interface MissionPanelProps {
  mission: MissionState;
  onToggleMission: () => void;
  onExitMission: () => void;
}

function MissionPanel({ mission, onToggleMission, onExitMission }: MissionPanelProps) {
  const [hintVisible, setHintVisible] = useState(false);

  /* El confeti se muestra durante la ventana de celebración. */
  const [celebrating, setCelebrating] = useState(false);
  useEffect(() => {
    if (mission.celebrateUntil <= Date.now()) {
      setCelebrating(false);
      return;
    }
    setCelebrating(true);
    const timer = window.setTimeout(() => setCelebrating(false), Math.max(0, mission.celebrateUntil - Date.now()));
    return () => window.clearTimeout(timer);
  }, [mission.celebrateUntil, mission.active]);

  const finished = mission.active && mission.missionIndex >= MISSIONS.length;
  const currentMission = !finished && mission.active ? MISSIONS[mission.missionIndex] : null;
  const rank = currentRank(mission.score);

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 26 }, (_, index) => ({
        left: `${(index * 137) % 100}%`,
        delay: `${(index % 7) * 0.12}s`,
        duration: `${2.4 + (index % 5) * 0.35}s`,
        glyph: ['🎉', '⭐', '🚀', '✨', '🪐'][index % 5],
      })),
    [],
  );

  return (
    <>
      {/* Confeti de celebración. */}
      {celebrating &&
        confettiPieces.map((piece, index) => (
          <span
            key={index}
            className="confetti-piece"
            style={{
              left: piece.left,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
            }}
            aria-hidden
          >
            {piece.glyph}
          </span>
        ))}

      {mission.active ? (
        <div className="pointer-events-auto absolute bottom-28 left-1/2 -translate-x-1/2 z-20 w-[min(92vw,460px)] rounded-2xl border border-violet-300/20 bg-slate-950/80 backdrop-blur-lg px-4 py-3 shadow-[0_0_36px_rgba(139,92,246,0.25)]">
          <div className="flex items-center gap-2 pb-1.5">
            <img
              src="/assets/hud_insignia_explorador.png"
              alt="Insignia de Misión Espacial"
              className="h-8 w-8 rounded-full object-cover border border-amber-300/40 shadow-[0_0_12px_rgba(251,191,36,0.35)] animate-float-slow shrink-0"
            />
            <h3 className="text-sm font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-sky-300">
              MISIÓN ESPACIAL
            </h3>
            <span className="ml-auto text-xs font-bold text-amber-200">
              {rank.emoji} {rank.title} · ⭐ {mission.score} pts
            </span>
            <button
              type="button"
              onClick={onExitMission}
              className="h-7 w-7 rounded-full bg-white/5 border border-white/10 text-slate-300 hover:text-white"
              title="Terminar misión"
              aria-label="Terminar misión"
            >
              ✕
            </button>
          </div>

          {finished ? (
            <div className="rounded-xl border border-emerald-300/25 bg-emerald-950/30 px-3 py-2 text-center animate-celebration">
              <p className="text-sm font-black text-emerald-200">
                🏆 ¡MISIÓN COMPLETA! Eres {rank.title} {rank.emoji} con {mission.score} puntos
              </p>
            </div>
          ) : currentMission ? (
            <>
              <p className="text-sm text-slate-100 leading-relaxed">
                {mission.completed.length + 1}. {currentMission.prompt}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setHintVisible((visible) => !visible)}
                  className="rounded-lg px-2.5 py-1 text-xs font-bold bg-white/5 border border-white/10 text-slate-300 hover:text-amber-200 hover:border-amber-300/40 transition-colors"
                >
                  💡 {hintVisible ? 'Ocultar pista' : 'Ver pista'}
                </button>
                {hintVisible && (
                  <span className="text-xs text-amber-200/90 italic">{currentMission.hint}</span>
                )}
                <span className="ml-auto text-[10px] text-slate-400">
                  Toca el cuerpo en el espacio para completarla
                </span>
              </div>
              {mission.celebrateUntil > Date.now() && mission.missionIndex > 0 && (
                <div className="mt-2 rounded-xl border border-emerald-300/25 bg-emerald-950/30 px-3 py-2 text-xs font-bold text-emerald-200 animate-celebration">
                  ¡Correcto! {MISSIONS[mission.missionIndex - 1].successMessage}
                </div>
              )}
            </>
          ) : null}

          {/* Barra de progreso de la misión. */}
          <div className="mt-2 h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-400 to-sky-400 transition-all duration-500"
              style={{ width: `${Math.min(100, (mission.completed.length / MISSIONS.length) * 100)}%` }}
            />
          </div>
        </div>
      ) : (
        /* Botón para lanzar el modo misión (solo si no hay ficha abierta). */
        <button
          type="button"
          onClick={onToggleMission}
          className="pointer-events-auto absolute bottom-28 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 rounded-full pl-2 pr-5 py-1.5 text-sm font-black bg-gradient-to-r from-violet-500/40 to-sky-500/40 border border-violet-300/40 text-violet-100 hover:shadow-[0_0_24px_rgba(139,92,246,0.6)] transition-all animate-pulse-glow"
        >
          <img
            src="/assets/hud_insignia_explorador.png"
            alt=""
            aria-hidden
            className="h-7 w-7 rounded-full object-cover border border-amber-300/40"
          />
          ¡Misión Espacial!
        </button>
      )}
    </>
  );
}

/* --------------------------------------------------------------------------
 * Dock inferior deslizable de salto rápido, organizado en tres familias:
 * planetas grandes, planetas pequeños y lunas (más el Sol y el cometa
 * Halley). Incluye los dos botones de demostración de eclipses, que fijan
 * la alineación Sol-Tierra-Luna para ver la sombra (umbra) en acción.
 * ------------------------------------------------------------------------ */

function BodyChip({
  body,
  selected,
  onClick,
  title,
}: {
  body: CelestialBodyData;
  selected: boolean;
  onClick: () => void;
  title: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-bold transition-all ${
        selected
          ? 'border-amber-300/60 bg-amber-400/15 text-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.4)]'
          : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white'
      }`}
    >
      <span
        className="inline-block h-2.5 w-2.5 rounded-full border border-white/20"
        style={{ backgroundColor: body.color }}
        aria-hidden
      />
      <span aria-hidden>{body.emoji}</span>
      <span>{body.name}</span>
    </button>
  );
}

interface BottomDockProps {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** Demo de eclipses activa (chip encendido). */
  eclipseDemo: EclipseDemo;
  /** Enciende/apaga una demo de eclipse (solar o lunar). */
  onEclipseDemo: (kind: Exclude<EclipseDemo, 'none'>) => void;
}

function BottomDock({ selectedId, onSelect, eclipseDemo, onEclipseDemo }: BottomDockProps) {
  /* Las tres familias se calculan una sola vez (los datos son estáticos). */
  const families = useMemo(() => {
    const big = ALL_BODIES.filter(
      (body) => body.category === 'gigante-gas' || body.category === 'gigante-hielo',
    );
    const small = ALL_BODIES.filter((body) => body.category === 'rocoso' || body.category === 'enano');
    const moons = ALL_BODIES.filter((body) => body.category === 'luna');
    return { big, small, moons };
  }, []);

  const groupLabel = (emoji: string, label: string) => (
    <span className="flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-black/25 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-sky-300/80">
      <span aria-hidden>{emoji}</span>
      <span>{label}</span>
    </span>
  );

  const separator = () => <span className="shrink-0 self-center h-4 w-px bg-white/10" aria-hidden />;

  const eclipseButton = (
    kind: Exclude<EclipseDemo, 'none'>,
    emoji: string,
    label: string,
    title: string,
  ) => (
    <button
      type="button"
      onClick={() => onEclipseDemo(kind)}
      aria-pressed={eclipseDemo === kind}
      title={title}
      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-bold transition-all ${
        eclipseDemo === kind
          ? 'border-amber-300/60 bg-amber-400/15 text-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.4)]'
          : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white'
      }`}
    >
      <span aria-hidden>{emoji}</span>
      <span>{label}</span>
    </button>
  );

  return (
    <footer className="pointer-events-auto absolute bottom-0 left-0 right-0 z-20 px-3 py-2 sm:px-6 bg-gradient-to-t from-slate-950/85 via-slate-950/55 to-transparent border-t border-sky-300/10">
      <div className="flex items-center gap-2 pb-1.5">
        <span className="text-[10px] font-bold uppercase tracking-widest text-sky-300/70">
          🧭 Salto rápido · grandes, pequeños y lunas
        </span>
      </div>
      <div className="flex items-center gap-1.5 overflow-x-auto thin-scroll pb-1">
        {/* El centro del sistema y su visitante. */}
        <BodyChip
          body={BODY_BY_ID['sol']}
          selected={selectedId === 'sol'}
          onClick={() => onSelect('sol')}
          title="Ir al Sol"
        />
        <BodyChip
          body={BODY_BY_ID['halley']}
          selected={selectedId === 'halley'}
          onClick={() => onSelect('halley')}
          title="Ir al cometa Halley"
        />
        {separator()}

        {/* Planetas grandes: gigantes de gas y de hielo. */}
        {groupLabel('🌀', 'Grandes')}
        {families.big.map((body) => (
          <BodyChip
            key={body.id}
            body={body}
            selected={selectedId === body.id}
            onClick={() => onSelect(body.id)}
            title={`Ir a ${body.name}`}
          />
        ))}
        {separator()}

        {/* Planetas pequeños: rocosos y enanos (Ceres, Plutón, Eris, Makemake). */}
        {groupLabel('🪨', 'Pequeños')}
        {families.small.map((body) => (
          <BodyChip
            key={body.id}
            body={body}
            selected={selectedId === body.id}
            onClick={() => onSelect(body.id)}
            title={`Ir a ${body.name}`}
          />
        ))}
        {separator()}

        {/* Lunas: la cámara las sigue aunque orbiten su planeta. */}
        {groupLabel('🌙', 'Lunas')}
        {families.moons.map((body) => {
          const parent = body.parentId ? BODY_BY_ID[body.parentId] : undefined;
          return (
            <BodyChip
              key={body.id}
              body={body}
              selected={selectedId === body.id}
              onClick={() => onSelect(body.id)}
              title={parent ? `Ir a ${body.name} · orbita ${parent.name}` : `Ir a ${body.name}`}
            />
          );
        })}

        {/* Demo de eclipses: alineación exacta para ver la sombra en acción. */}
        {separator()}
        {eclipseButton('solar', '🌒', 'Eclipse solar', 'Demo: la Luna proyecta su sombra (umbra) sobre la Tierra')}
        {eclipseButton('lunar', '🌗', 'Eclipse lunar', 'Demo: la Luna atraviesa la sombra de la Tierra')}
      </div>
    </footer>
  );
}

/* --------------------------------------------------------------------------
 * Banner de eclipse: explica qué está pasando mientras un eclipse (natural
 * o de la demo del dock) está activo. Cede su sitio al indicador del vacío
 * espacial cuando ambos concurren.
 * ------------------------------------------------------------------------ */

function EclipseBanner({ kind }: { kind: EclipseKind }) {
  const solar = kind === 'solar';
  return (
    <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-20 w-[min(92vw,560px)] rounded-xl border border-amber-300/25 bg-slate-950/85 backdrop-blur px-3 py-2 flex items-center gap-3 animate-slide-in-right">
      {solar && (
        <img
          src="/assets/hud_ilustracion_eclipse.png"
          alt="Ilustración de eclipse solar"
          className="h-14 w-14 rounded-lg object-cover border border-amber-300/30 shrink-0"
        />
      )}
      <p className="text-[11px] text-amber-100/90 leading-relaxed text-left">
        {solar ? (
          <>
            🌒 <strong>¡Eclipse solar!</strong> La Luna está justo entre nosotros y el
            Sol. Su sombra —el cono gris que ves, llamado <strong>umbra</strong>— cae
            sobre la Tierra y por eso esta se oscurece. Si la sombra solo roza la Tierra,
            queda un anillo de Sol alrededor: es el <strong>eclipse anular</strong>.
          </>
        ) : (
          <>
            🌗 <strong>¡Eclipse lunar!</strong> La Tierra está justo entre el Sol y la
            Luna. La Luna atraviesa la sombra de la Tierra (el cono gris): se oscurece
            y se tiñe de rojo. Solo ocurre cuando la Luna está del lado nocturno de la
            Tierra, alineada con el Sol.
          </>
        )}
      </p>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Indicador del vacío espacial: aparece SOLO en la escala real, para que el
 * niño entienda por qué los planetas se ven tan separados y tan pequeños.
 * ------------------------------------------------------------------------ */

function VacuumIndicator() {
  return (
    <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-10 w-[min(92vw,520px)] rounded-xl border border-amber-300/20 bg-slate-950/75 backdrop-blur px-3 py-2 text-center animate-slide-in-right">
      <p className="text-[11px] text-amber-100/90 leading-relaxed">
        🌌 <strong>El vacío espacial es real:</strong> si el Sol fuera una pelota de
        1 metro, la Tierra sería otra pelota de casi 10 centímetros a 150 metros de
        distancia… ¡y Neptuno estaría a más de 30 kilómetros! Por eso, en esta escala
        los planetas se ven pequeños y lejanos. En la escala Didáctica los engordamos
        y acercamos para que puedas explorarlos mejor.
      </p>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * HUD principal (export default): compone todos los paneles de la interfaz.
 * ------------------------------------------------------------------------ */

export interface KidsSpaceHUDProps {
  /** Reloj mutable de la simulación (para mostrar la fecha simulada). */
  clock: SimClock;
  /** Velocidad actual en días simulados por segundo (estado de UI). */
  speed: number;
  /** Cambia la velocidad (presets o deslizador continuo). */
  onSpeed: (value: number) => void;
  /** Modo de escala activo. */
  scaleMode: ScaleMode;
  onScaleMode: (mode: ScaleMode) => void;
  /** Interruptores de visibilidad. */
  toggles: VisibilityToggles;
  onToggle: (key: keyof VisibilityToggles) => void;
  /** Cuerpo seleccionado (muestra su ficha educativa). */
  selectedId: string | null;
  /** Selección desde el dock (o null para deseleccionar). */
  onSelect: (id: string | null) => void;
  /** Estado del modo misión. */
  mission: MissionState;
  /** Activa o desactiva el modo misión. */
  onToggleMission: () => void;
  /** Sale del modo misión limpiando su estado. */
  onExitMission: () => void;
  /** Demo de eclipses activa del dock (chip encendido). */
  eclipseDemo: EclipseDemo;
  /** Enciende/apaga una demo de eclipse (solar o lunar). */
  onEclipseDemo: (kind: Exclude<EclipseDemo, 'none'>) => void;
  /** Eclipse detectado en la escena (banner educativo). */
  eclipseKind: EclipseKind | null;
}

export default function KidsSpaceHUD({
  clock,
  speed,
  onSpeed,
  scaleMode,
  onScaleMode,
  toggles,
  onToggle,
  selectedId,
  onSelect,
  mission,
  onToggleMission,
  onExitMission,
  eclipseDemo,
  onEclipseDemo,
  eclipseKind,
}: KidsSpaceHUDProps) {
  const selectedBody = selectedId ? BODY_BY_ID[selectedId] : null;

  return (
    <>
      <TopPanel
        scaleMode={scaleMode}
        onScaleMode={onScaleMode}
        toggles={toggles}
        onToggle={onToggle}
        speed={speed}
        onSpeed={onSpeed}
        clock={clock}
      />

      {/* Banner de eclipse activo (tiene prioridad sobre el aviso del vacío). */}
      {eclipseKind && <EclipseBanner kind={eclipseKind} />}

      {/* Aviso del vacío espacial solo en la escala real (y sin eclipse activo). */}
      {scaleMode === 'real' && !eclipseKind && <VacuumIndicator />}

      {/* Ficha educativa del cuerpo seleccionado. */}
      {selectedBody && (
        <InfoPanel body={selectedBody} onClose={() => onSelect(null)} />
      )}

      {/* Modo Misión Espacial con celebración y confeti. */}
      <MissionPanel
        mission={mission}
        onToggleMission={onToggleMission}
        onExitMission={onExitMission}
      />

      {/* Dock de salto rápido en tres familias + demos de eclipses. */}
      <BottomDock
        selectedId={selectedId}
        onSelect={onSelect}
        eclipseDemo={eclipseDemo}
        onEclipseDemo={onEclipseDemo}
      />
    </>
  );
}