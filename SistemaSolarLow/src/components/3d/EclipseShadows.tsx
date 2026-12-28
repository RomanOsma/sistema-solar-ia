/**
 * ============================================================================
 *  src/components/3d/EclipseShadows.tsx
 *  La geometría real de los eclipses Sol-Tierra-Luna, para enseñar por qué
 *  ocurren y qué es la sombra (umbra):
 *
 *   - ECLIPSE SOLAR: la Luna se interpone entre el Sol y la Tierra. El cono
 *     de sombra que sale de la Luna (alejándose del Sol) toca la Tierra y
 *     esta se oscurece.
 *   - ECLIPSE LUNAR: la Tierra se interpone entre el Sol y la Luna. El cono
 *     de sombra que sale de la Tierra cubre la Luna y esta se oscurece.
 *
 *  Cada frame se mide el ángulo Sol-Tierra-Luna visto desde la Tierra:
 *  ~0° = eclipse solar, ~180° = eclipse lunar. Con la inclinación real de la
 *  órbita lunar (5,1°) los eclipses naturales son raros, así que el dock
 *  ofrece una demostración que fija la alineación exacta (la Luna se
 *  reposiciona en CelestialBody leyendo eclipseDemoRef) y el cono de sombra +
 *  el oscurecido se dibujan aquí leyendo las posiciones reales del registro.
 * ============================================================================
 */

import { useEffect, useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

import type { SceneConfig } from '../../utils/keplerPhysics';
import type { EclipseKind } from '../../types/astronomy';
import { BODY_BY_ID } from '../../data/solarSystemData';

/* Vectores temporales por frame (cero asignaciones en el bueno). */
const _earthPos = new THREE.Vector3();
const _moonPos = new THREE.Vector3();
const _toSun = new THREE.Vector3();
const _toMoon = new THREE.Vector3();
const _axis = new THREE.Vector3();
const _anchor = new THREE.Vector3();
const _UP = new THREE.Vector3(0, 1, 0);

/* Tolerancia de alineación (grados del ángulo visto desde la Tierra). */
const SOLAR_TOLERANCE_DEG = 1.8;
const LUNAR_TOLERANCE_DEG = 2.4;

export interface EclipseShadowsProps {
  /** Registro compartido id → grupo 3D (posiciones mundiales de Tierra y Luna). */
  registryRef: RefObject<Map<string, THREE.Group>>;
  /** Escala activa (radios de escena de la Tierra y la Luna). */
  config: SceneConfig;
  /** Notifica el inicio/fin de un eclipse (solo en las transiciones). */
  onEclipseEvent: (kind: EclipseKind | null) => void;
}

export default function EclipseShadows({ registryRef, config, onEclipseEvent }: EclipseShadowsProps) {
  const earthRadius = config.bodyRadius(BODY_BY_ID['tierra'].radiusKm, false);
  const moonRadius = config.bodyRadius(BODY_BY_ID['luna'].radiusKm, false);

  const coneRef = useRef<THREE.Mesh>(null);
  const shadeRef = useRef<THREE.Mesh>(null);
  const lastKindRef = useRef<EclipseKind | null>(null);

  /* Geometrías unitarias (se reescalan cada frame) + materiales dedicados. */
  const coneGeo = useMemo(() => new THREE.ConeGeometry(1, 1, 24, 1, true), []);
  const shadeGeo = useMemo(() => new THREE.SphereGeometry(1, 32, 32), []);
  /* El cono se tiñe de gris azulado (no de negro): sobre el fondo espacial
     negro un cono oscuro sería invisible y el niño no vería la geometría de
     la sombra. El gris lo hace legible sin dejar de leerse como sombra. */
  const coneMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#8b98ad',
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const shadeMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#000004',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  );

  useEffect(
    () => () => {
      coneGeo.dispose();
      shadeGeo.dispose();
      coneMat.dispose();
      shadeMat.dispose();
    },
    [coneGeo, shadeGeo, coneMat, shadeMat],
  );

  useFrame(() => {
    const cone = coneRef.current;
    const shade = shadeRef.current;
    const earthEntry = registryRef.current.get('tierra');
    const moonEntry = registryRef.current.get('luna');

    if (!cone || !shade || !earthEntry || !moonEntry) {
      if (cone) cone.visible = false;
      if (shade) shade.visible = false;
      if (lastKindRef.current !== null) {
        lastKindRef.current = null;
        onEclipseEvent(null);
      }
      return;
    }

    earthEntry.getWorldPosition(_earthPos);
    moonEntry.getWorldPosition(_moonPos);

    /* Ángulo visto desde la Tierra entre la dirección al Sol y la a la Luna:
       ~0° = eclipse solar, ~180° = eclipse lunar. */
    _toSun.copy(_earthPos).negate().normalize();
    _toMoon.copy(_moonPos).sub(_earthPos);
    const moonDist = _toMoon.length();
    if (moonDist < 1e-9) {
      cone.visible = false;
      shade.visible = false;
      if (lastKindRef.current !== null) {
        lastKindRef.current = null;
        onEclipseEvent(null);
      }
      return;
    }
    _toMoon.divideScalar(moonDist);
    const dot = THREE.MathUtils.clamp(_toSun.dot(_toMoon), -1, 1);
    const angleDeg = Math.acos(dot) * (180 / Math.PI);

    let kind: EclipseKind | null = null;
    let darkness = 0;
    if (angleDeg <= SOLAR_TOLERANCE_DEG) {
      kind = 'solar';
      darkness = 1 - angleDeg / SOLAR_TOLERANCE_DEG;
    } else if (angleDeg >= 180 - LUNAR_TOLERANCE_DEG) {
      kind = 'lunar';
      darkness = 1 - (180 - angleDeg) / LUNAR_TOLERANCE_DEG;
    }

    /* El banner del HUD solo se actualiza en las transiciones (rarísimo). */
    if (kind !== lastKindRef.current) {
      lastKindRef.current = kind;
      onEclipseEvent(kind);
    }

    if (kind === null) {
      cone.visible = false;
      shade.visible = false;
      return;
    }

    /* Cono de umbra: base en el cuerpo que tapa la luz, ápice alejándose del
       Sol. El cono se exagera lo necesario para que se vea con claridad a la
       distancia de encuadre de la cámara (la umbra física es muy fina). En el
       eclipse solar la umbra converge en un punto oscuro sobre la Tierra; en
       el lunar la sombra terrestre es más ancha y larga para que la Luna quede
       claramente dentro de ella. */
    const occluder = kind === 'solar' ? _moonPos : _earthPos;
    const eclipsed = kind === 'solar' ? _earthPos : _moonPos;
    const eclipsedRadius = kind === 'solar' ? earthRadius : moonRadius;
    _axis.copy(eclipsed).sub(occluder);
    const axisLen = _axis.length();
    if (axisLen < 1e-9) {
      cone.visible = false;
      shade.visible = false;
      return;
    }
    _axis.divideScalar(axisLen);
    const coneHeight = axisLen * (kind === 'solar' ? 1.5 : 2.2);
    const coneBase =
      kind === 'solar'
        ? Math.max(moonRadius * 3, earthRadius * 0.3)
        : earthRadius * 1.45;
    _anchor.copy(occluder).addScaledVector(_axis, coneHeight / 2);

    cone.position.copy(_anchor);
    cone.quaternion.setFromUnitVectors(_UP, _axis);
    cone.scale.set(coneBase, coneHeight, coneBase);
    cone.visible = true;

    /* Oscurecido del cuerpo eclipseado: esfera negra casi igual al cuerpo,
       con opacidad proporcional a la alineación perfecta. */
    shade.position.copy(eclipsed);
    const shadeScale = eclipsedRadius * 1.04;
    shade.scale.set(shadeScale, shadeScale, shadeScale);
    shadeMat.opacity = 0.82 * darkness;
    shade.visible = true;
  });

  return (
    <group>
      {/* Cono de sombra (umbra) del cuerpo que tapa la luz. */}
      <mesh ref={coneRef} geometry={coneGeo} material={coneMat} visible={false} />
      {/* Esfera de oscurecido sobre el cuerpo eclipseado. */}
      <mesh ref={shadeRef} geometry={shadeGeo} material={shadeMat} visible={false} renderOrder={10} />
    </group>
  );
}