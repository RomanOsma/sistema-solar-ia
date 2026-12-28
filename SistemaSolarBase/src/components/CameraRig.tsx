// Cámara de la app (RF-5): seguimiento automático de CUALQUIER cuerpo
// (planeta, enano, asteroide o cometa) con su posición Kepleriana,
// botón «Vista libre» (suelta el seguimiento y devuelve a la vista
// general) y zoom limitado a 5–400 unidades.
//
// Decisión sobre los límites de zoom (RF-6): OrbitControls limita la
// distancia cámara-objetivo a [minDistance, maxDistance]. En «Vista
// libre» el objetivo es el Sol (origen), así que el límite coincide con
// la distancia cámara-Sol que pide la spec. Con seguimiento activo el
// objetivo es el cuerpo, y el límite 5–400 queda referido a él: es la
// implementación más simple (OrbitControls ya lo hace nativamente) y la
// única que no «pelea» con el seguimiento — si los límites fueran siempre
// cámara-Sol, al seguir un cuerpo lejano OrbitControls empujaría la
// cámara cada fotograma para cumplirlos, produciendo deriva y saltos.
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { CelestialBody } from '../data/planets'
import { sceneBodyPosition } from '../logic/orbits'

// Vista general (T4): cámara a 400 u del origen con elevación 45°, de
// modo que la distancia cámara-Sol es exactamente CAMERA_DISTANCE.
const CAMERA_DISTANCE = 400
export const INITIAL_CAMERA_POSITION: [number, number, number] = [
  0,
  CAMERA_DISTANCE * Math.SQRT1_2,
  CAMERA_DISTANCE * Math.SQRT1_2,
]

// Límites de zoom de la spec (RF-6): 5–400 unidades de escena.
const MIN_DISTANCE = 5
const MAX_DISTANCE = 400

// Constante de tiempo del suavizado del seguimiento (segundos). Con un
// valor alto el objetivo sigue casi al instante al cuerpo; se elige 1/12 s
// como compromiso entre fluidez y latencia mínima.
const FOLLOW_TIME_CONSTANT = 1 / 12

interface CameraRigProps {
  // Cuerpo seguido (RF-5). null = sin seguimiento («Vista libre»).
  selectedBody: CelestialBody | null
  // Getter del tiempo simulado total (días): se usa para calcular la
  // posición del cuerpo seguido en cada fotograma.
  getSimulatedDays: () => number
  // Señal de «Vista libre»: al incrementarse, la cámara vuelve a la
  // posición inicial y el objetivo al Sol (RF-5, RF-6).
  resetSignal: number
}

export function CameraRig({ selectedBody, getSimulatedDays, resetSignal }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const camera = useThree((state) => state.camera)

  // «Vista libre»: devuelve la cámara a la vista general (posición inicial
  // de T4, objetivo en el Sol). Se salta la primera ejecución (montaje):
  // la cámara ya nace en esa posición y así se evita cualquier orden de
  // efectos inesperado con StrictMode.
  const isFirstReset = useRef(true)
  useEffect(() => {
    if (isFirstReset.current) {
      isFirstReset.current = false
      return
    }
    const controls = controlsRef.current
    if (!controls) return
    camera.position.set(...INITIAL_CAMERA_POSITION)
    controls.target.set(0, 0, 0)
    controls.update()
  }, [resetSignal, camera])

  // Seguimiento automático (RF-5): en cada fotograma el objetivo de los
  // controles se acerca a la posición del cuerpo seleccionado y la cámara
  // se traslada con el mismo delta, de modo que el offset cámara-cuerpo
  // queda constante: el cuerpo permanece centrado mientras orbita, el zoom
  // del usuario se conserva y cambiar de cuerpo pasa el seguimiento sin
  // saltos (el objetivo viaja suavemente al nuevo cuerpo).
  useFrame((_, delta) => {
    const controls = controlsRef.current
    if (!controls || !selectedBody) return

    const { x, y, z } = sceneBodyPosition(getSimulatedDays(), selectedBody)

    // Factor de interpolación independiente del framerate:
    // alpha = 1 - e^(-delta/τ). Con delta grande (tirones) se acerca más.
    const alpha = 1 - Math.exp(-delta / FOLLOW_TIME_CONSTANT)
    const target = controls.target
    const nextX = target.x + (x - target.x) * alpha
    const nextY = target.y + (y - target.y) * alpha
    const nextZ = target.z + (z - target.z) * alpha

    // La cámara se mueve exactamente lo que se mueve el objetivo: la
    // distancia y el ángulo cámara-objetivo no cambian por el seguimiento,
    // así que los límites min/maxDistance de OrbitControls no entran en
    // conflicto con él (solo limitan el zoom activo del usuario).
    camera.position.x += nextX - target.x
    camera.position.y += nextY - target.y
    camera.position.z += nextZ - target.z
    target.set(nextX, nextY, nextZ)

    // Drei ya llama a update() con prioridad -1 (antes que este callback);
    // se vuelve a llamar aquí para que la orientación (lookAt) de la cámara
    // coincida con la posición vigente en el renderizado de este fotograma.
    controls.update()
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
    />
  )
}
