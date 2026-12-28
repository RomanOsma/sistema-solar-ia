// Marcador puntual de asteroides y cometas (RF-4, RF-5). Grupos
// 'asteroides' y 'cometas': mallas mínimas de tamaño fijo en pantalla,
// no esferas detalladas. La posición sale siempre de la lógica Kepleriana
// pura con el tiempo simulado total (nunca acumulada por fotograma).
//
// Área de puntería: una esfera invisible (material transparente, que sí
// recibe raycasts) cuyo radio se ajusta cada fotograma con `pickRadius`
// para garantizar 24 px de lado en pantalla, tanto con puntero como con
// toque. La malla visible no tiene handlers: solo los tiene la esfera
// grande, así que todo clic dentro del área cuenta como selección.
import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { Mesh } from 'three'
import type { CelestialBody } from '../data/planets'
import { pickRadius, sceneBodyPosition } from '../logic/orbits'

// Diámetro en píxeles del punto visible y mínimo del área de puntería.
const VISIBLE_PX = 6
const PICK_MIN_PX = 24
// La cámara por defecto es PerspectiveCamera; valor de seguridad por si
// se sustituyera por otra cámara sin campo `fov`.
const DEFAULT_FOV = 50

interface MarkerProps {
  body: CelestialBody
  getSimulatedDays: () => number
  onSelect: (bodyId: string) => void
  /** El marcador seleccionado se resalta (RF-5). */
  selected?: boolean
}

export function Marker({ body, getSimulatedDays, onSelect, selected = false }: MarkerProps) {
  const visibleRef = useRef<Mesh>(null)
  const pickRef = useRef<Mesh>(null)
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)

  useFrame(() => {
    const visible = visibleRef.current
    const pick = pickRef.current
    if (!visible || !pick) return

    const { x, y, z } = sceneBodyPosition(getSimulatedDays(), body)
    visible.position.set(x, y, z)
    pick.position.set(x, y, z)

    // Tamaño fijo en pantalla: al alejar la cámara, el radio en unidades
    // de escena crece para compensar. size.height son píxeles CSS, que es
    // la unidad que pide la spec para el objetivo táctil.
    const fov = 'fov' in camera ? camera.fov : DEFAULT_FOV
    const distance = camera.position.distanceTo(visible.position)
    const visibleRadius = pickRadius(distance, fov, size.height, VISIBLE_PX) / 2
    const pickRadiusWorld = pickRadius(distance, fov, size.height, PICK_MIN_PX)
    visible.scale.setScalar(Math.max(visibleRadius * (selected ? 1.8 : 1), 0.05))
    pick.scale.setScalar(Math.max(pickRadiusWorld, 0.05))
  })

  return (
    <group>
      {/* Punto visible: geometría mínima (6×4 segmentos). */}
      <mesh ref={visibleRef}>
        <sphereGeometry args={[1, 6, 4]} />
        <meshBasicMaterial color={selected ? '#ffffff' : body.color} />
      </mesh>

      {/* Área de puntería de 24 px: transparente al ojo, sensible al rayo. */}
      <mesh
        ref={pickRef}
        onClick={(event) => {
          event.stopPropagation()
          onSelect(body.id)
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          document.body.style.cursor = ''
        }}
      >
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}
