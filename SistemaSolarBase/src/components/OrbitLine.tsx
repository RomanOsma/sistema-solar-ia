// Línea de órbita elíptica de un cuerpo (RF-3, RF-4). Los puntos se
// calculan UNA sola vez con la función pura orbitLinePoints (useMemo),
// nunca en cada fotograma: la geometría es estática porque los elementos
// orbitales del catálogo no cambian. Las rotaciones por ω/i/Ω ya están
// aplicadas en esos puntos, así que las órbitas inclinadas se ven
// inclinadas sin trabajo extra en el renderizado.
import { useEffect, useMemo } from 'react'
import {
  BufferGeometry,
  Float32BufferAttribute,
  Line,
  LineBasicMaterial,
} from 'three'
import type { CelestialBody } from '../data/planets'
import { orbitLinePoints } from '../logic/orbits'

interface OrbitLineProps {
  body: CelestialBody
  /** El cuerpo seleccionado resalta su órbita (RF-5). */
  selected?: boolean
}

export function OrbitLine({ body, selected = false }: OrbitLineProps) {
  // Una geometría por cuerpo, calculada una sola vez. `selected` solo
  // cambia la opacidad del material (abajo), no recalcula los puntos.
  const line = useMemo(() => {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(orbitLinePoints(body), 3))
    const material = new LineBasicMaterial({
      color: body.color,
      transparent: true,
      opacity: 0.35,
    })
    return new Line(geometry, material)
  }, [body])

  // Los objetos creados a mano no los libera React: hay que disponerlos
  // al desmontar para no acumular geometrías si la escena se recarga.
  useEffect(
    () => () => {
      line.geometry.dispose()
      ;(line.material as LineBasicMaterial).dispose()
    },
    [line],
  )

  useEffect(() => {
    ;(line.material as LineBasicMaterial).opacity = selected ? 0.85 : 0.35
  }, [line, selected])

  return <primitive object={line} />
}
