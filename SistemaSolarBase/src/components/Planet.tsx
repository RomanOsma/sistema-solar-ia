// Malla de cuerpo esférico (RF-4): los 8 planetas y los 10 planetas
// enanos. La posición se calcula cada fotograma desde la lógica pura
// (sceneBodyPosition) usando el tiempo simulado total, nunca acumulada
// por fotograma (sin saltos a 10× y sin deriva por framerate).
// El clic para selección (RF-5) llama al mismo handler que usa la lista.
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'
import type { CelestialBody } from '../data/planets'
import { sceneBodyPosition, scenePlanetRadius } from '../logic/orbits'

interface PlanetProps {
  body: CelestialBody
  // Getter del tiempo simulado total (días). Función estable que lee el
  // reloj vigente en cada fotograma.
  getSimulatedDays: () => number
  // Mismo handler de selección que usa la lista.
  onSelect: (bodyId: string) => void
  /** El cuerpo seleccionado se resalta en la escena (RF-5). */
  selected?: boolean
}

export function Planet({ body, getSimulatedDays, onSelect, selected = false }: PlanetProps) {
  const meshRef = useRef<Mesh>(null)
  const radius = scenePlanetRadius(body.diameterKm)

  // Con PAUSA, daysPerSecond = 0 y la escena se congela sin saltos al
  // reanudar: la posición depende solo del tiempo total, no del delta.
  useFrame(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const { x, y, z } = sceneBodyPosition(getSimulatedDays(), body)
    mesh.position.set(x, y, z)
  })

  return (
    <mesh
      ref={meshRef}
      position={[0, 0, 0]}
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
      <sphereGeometry args={[radius, 32, 32]} />
      <meshStandardMaterial
        color={body.color}
        roughness={0.9}
        metalness={0}
        emissive={selected ? '#38bdf8' : '#000000'}
        emissiveIntensity={selected ? 0.7 : 0}
      />
    </mesh>
  )
}
