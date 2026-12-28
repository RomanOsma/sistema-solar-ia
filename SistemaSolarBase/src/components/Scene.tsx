// Escena 3D de la Spec 008 T5 (RF-3, RF-4): Sol emisivo en el centro,
// 18 esferas (8 planetas + 10 enanos), 40 marcadores puntuales
// (30 asteroides + 10 cometas) y 58 órbitas elípticas Keplerianas.
// Todas las posiciones se calculan desde el tiempo simulado total
// (nunca acumuladas por fotograma) con la lógica pura de orbits.ts.
import { Canvas } from '@react-three/fiber'
import { BODIES, type CelestialBody } from '../data/planets'
import { CameraRig } from './CameraRig'
import { OrbitLine } from './OrbitLine'
import { Planet } from './Planet'

// Radio del Sol en la escena. La spec/plan no lo fija (la escala es
// exagerada/compuesta); se elige mayor que cualquier cuerpo para que
// domine el centro sin tapar la órbita de Mercurio (radio 20 u).
const SUN_RADIUS = 10

// Reparto por tipo (RF-4). Se calcula una vez al cargar el módulo: el
// catálogo es estático, así que no hay trabajo por renderizado.
// RF-8: solo mostramos planetas y planetas enanos por defecto;
 // asteroides/cometas se ocultan para reducir el "menú lateral largo"
// y enfocar la visualización en las trayectorias de los 8 planetas principales.
const MAIN_BODIES = BODIES.filter(
  (body) => body.group === 'planetas' || body.group === 'enanos',
)

// Sol emisivo en el centro de la escena.
function Sun() {
  return (
    <mesh>
      <sphereGeometry args={[SUN_RADIUS, 32, 32]} />
      <meshStandardMaterial
        color="#ffb733"
        emissive="#ffb733"
        emissiveIntensity={1.6}
      />
    </mesh>
  )
}

interface SceneProps {
  // Getter del tiempo simulado total (días): función estable que lee el
  // reloj vigente en cada fotograma (el cambio de velocidad no
  // re-renderiza el árbol R3F).
  getSimulatedDays: () => number
  // Cuerpo seleccionado (RF-5): si no es null, la cámara lo sigue.
  selectedBody: CelestialBody | null
  // Señal de «Vista libre»: al incrementarse, CameraRig devuelve la
  // cámara a la vista general y suelta el seguimiento (RF-5, RF-6).
  resetSignal: number
  // Selección en escena 3D: mismo handler que usa la lista.
  onSelectBody: (bodyId: string) => void
}

export function Scene({
  getSimulatedDays,
  selectedBody,
  resetSignal,
  onSelectBody,
}: SceneProps) {
  const selectedId = selectedBody?.id ?? null

  return (
    <div className="w-full h-screen relative">
      <Canvas>
      <color attach="background" args={['#04060f']} />

      {/* Luz del Sol: decay 0 para iluminar por igual todas las
          órbitas (la escala de la escena es exagerada/compuesta). */}
      <pointLight position={[0, 0, 0]} intensity={2.5} decay={0} color="#fff3d6" />
      <ambientLight intensity={0.18} />

      <Sun />

      {/* 8 órbitas de planetas + enanos (RF-8: filtro principal). */}
      {MAIN_BODIES.map((body) => (
        <OrbitLine key={body.id} body={body} selected={body.id === selectedId} />
      ))}

      {/* 18 esferas: planetas + planetas enanos. */}
      {MAIN_BODIES.map((body) => (
        <Planet
          key={body.id}
          body={body}
          getSimulatedDays={getSimulatedDays}
          onSelect={onSelectBody}
          selected={body.id === selectedId}
        />
      ))}

      {/* Cámara con seguimiento de cualquier cuerpo, «Vista libre» y
          zoom limitado a 5–400 u (RF-5, RF-6). */}
      <CameraRig
        selectedBody={selectedBody}
        getSimulatedDays={getSimulatedDays}
        resetSignal={resetSignal}
      />
    </Canvas>
    </div>
  )
}
