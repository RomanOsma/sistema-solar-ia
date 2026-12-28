/**
 * ============================================================================
 *  src/components/3d/CelestialBody.tsx
 *  Un cuerpo celeste individual: malla, rotación axial real, atmósfera
 *  Fresnel, nubes, luces de ciudad nocturnas, anillos con sombra, trayectoria
 *  orbital, etiqueta 3D y esfera de colisión ampliada para clic fácil.
 *
 *  Arquitectura de posiciones:
 *   - El Sol queda en el origen.
 *   - Planetas, planetas enanos y cometas posicionan SU PROPIO grupo cada
 *     frame con la ecuación de Kepler + compresión de escala heliocéntrica.
 *   - Las lunas se montan HIJAS del grupo de su planeta (children) y
 *     posicionan su grupo en coordenadas locales alrededor del planeta.
 * ============================================================================
 */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';

import type { CelestialBodyData, EclipseDemo, SimClock } from '../../types/astronomy';
import type { SceneConfig } from '../../utils/keplerPhysics';
import { AU_KM, bodyPhase, keplerPositionAu, orbitPathPoints } from '../../utils/keplerPhysics';
import {
  createAtmosphereMaterial,
  createCoronaMaterial,
  createNightLightsMaterial,
  createRingMaterial,
  createSunMaterial,
  getBodyTexture,
  getCityLightsTexture,
  getCloudTexture,
  getEarthRoughness,
  getSaturnRingTexture,
  getUranusRingTexture,
  remapRingUv,
} from '../../utils/proceduralShadersAndTextures';

/* Vectores reutilizados en cada frame para no asignar memoria. */
const _pos = new THREE.Vector3();
const _sunLocal = new THREE.Vector3();
const _demoDir = new THREE.Vector3();

export interface CelestialBodyProps {
  /** Datos del cuerpo. */
  body: CelestialBodyData;
  /** Configuración de escala activa (didáctica o real). */
  config: SceneConfig;
  /** Reloj mutable de simulación. */
  clock: SimClock;
  /** Radio de escena del planeta primario (obligatorio para lunas). */
  parentRadiusScene?: number;
  /** Casco orbital didáctico de la luna (precomputado por planeta para que
   *  las lunas hermanas no se solapen entre sí). Si se pasa, manda sobre la
   *  fórmula de compresión de config.moonDistance; en escala real se omite
   *  y la luna usa su distancia exacta. */
  moonOrbitRadius?: number;
  /** Mostrar la trayectoria orbital. */
  showOrbits: boolean;
  /** Mostrar la etiqueta 3D con el nombre. */
  showLabels: boolean;
  /** Este cuerpo está seleccionado (muestra anillo indicador). */
  isSelected: boolean;
  /** Notifica el clic sobre el cuerpo. */
  onSelect: (id: string) => void;
  /** Registra/desregistra el grupo 3D para el seguimiento de cámara. */
  register: (id: string, obj: THREE.Group | null) => void;
  /** Demo de eclipse activa (solo la Luna la usa: fija la alineación exacta
   *  Sol-Tierra-Luna mientras el botón del dock esté encendido). */
  eclipseDemoRef?: RefObject<EclipseDemo>;
  /** Lunas anidadas (se renderizan dentro del grupo de este cuerpo). */
  children?: ReactNode;
}

export default function CelestialBody({
  body,
  config,
  clock,
  parentRadiusScene = 0,
  moonOrbitRadius,
  showOrbits,
  showLabels,
  isSelected,
  onSelect,
  register,
  eclipseDemoRef,
  children,
}: CelestialBodyProps) {
  const isSun = body.category === 'estrella';
  const isMoon = body.category === 'luna';
  const isGiant = body.category === 'gigante-gas' || body.category === 'gigante-hielo';

  const groupRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const ringMeshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  /* Radio y esfera de colisión en unidades de escena. Las LUNAS usan un suelo
     pequeño capado por su distancia orbital: en la escala real orbitan a menos
     de 3 u de su planeta (¡Fobos a 0,06 u de Marte!) y una esfera de clic de
     20 u se tragaría los clics del planeta primario. El resto de cuerpos
     heliocéntricos están separados cientos de unidades y usan el suelo general. */
  const sceneRadius = useMemo(
    () => config.bodyRadius(body.radiusKm, isSun),
    [config, body.radiusKm, isSun],
  );
  const hitRadius = isMoon
    ? Math.min(
        Math.max(sceneRadius * 2.5, 0.05),
        (moonOrbitRadius ?? config.moonDistance(body.elements.aKm, parentRadiusScene)) * 0.4,
      )
    : config.hitRadius(sceneRadius);

  /* ------------------------------------------------------------------ */
  /* Registro para el seguimiento de cámara                              */
  /* ------------------------------------------------------------------ */
  useLayoutEffect(() => {
    const g = groupRef.current;
    if (g) register(body.id, g);
    return () => register(body.id, null);
  }, [body.id, register]);

  /* El cursor vuelve a la normalidad al desmontar. */
  useEffect(
    () => () => {
      document.body.style.cursor = 'auto';
    },
    [],
  );

  /* ------------------------------------------------------------------ */
  /* Materiales (se crean una vez y se liberan al desmontar)             */
  /* ------------------------------------------------------------------ */
  const surfaceMat = useMemo<THREE.Material>(() => {
    if (isSun) return createSunMaterial();
    const tex = getBodyTexture(body.texture);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      bumpMap: tex,
      bumpScale: isGiant ? 0.006 : 0.03,
      roughness: isGiant ? 0.8 : 0.96,
      metalness: 0,
    });
    if (body.cityLights) mat.roughnessMap = getEarthRoughness();
    return mat;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [body.id, isSun, isGiant, body.texture]);

  const atmoMat = useMemo<THREE.ShaderMaterial | null>(
    () =>
      body.atmosphereColor
        ? createAtmosphereMaterial(body.atmosphereColor, body.atmosphereIntensity ?? 1)
        : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [body.id, body.atmosphereColor, body.atmosphereIntensity],
  );

  const nightMat = useMemo<THREE.ShaderMaterial | null>(
    () => (body.cityLights ? createNightLightsMaterial(getCityLightsTexture()) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [body.id, body.cityLights],
  );

  const sunMat = isSun ? (surfaceMat as THREE.ShaderMaterial) : null;
  const coronaMat = useMemo<THREE.ShaderMaterial | null>(
    () => (isSun ? createCoronaMaterial() : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isSun],
  );

  /* Anillos: geometría radial con UV remapeada + material con sombra. */
  const ringData = useMemo<{ geo: THREE.RingGeometry; mat: THREE.ShaderMaterial } | null>(() => {
    if (!body.rings) return null;
    const [inner, outer, tex] =
      body.rings === 'saturno'
        ? ([sceneRadius * 1.24, sceneRadius * 2.27, getSaturnRingTexture()] as const)
        : ([sceneRadius * 1.55, sceneRadius * 2.05, getUranusRingTexture()] as const);
    const geo = new THREE.RingGeometry(inner, outer, 128, 1);
    remapRingUv(geo, inner, outer);
    const mat = createRingMaterial(tex, sceneRadius);
    return { geo, mat };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [body.id, body.rings, sceneRadius]);

  /* Liberación de recursos GPU propios al desmontar. */
  useEffect(
    () => () => {
      surfaceMat.dispose();
      atmoMat?.dispose();
      nightMat?.dispose();
      coronaMat?.dispose();
      ringData?.geo.dispose();
      ringData?.mat.dispose();
    },
    [surfaceMat, atmoMat, nightMat, coronaMat, ringData],
  );

  /* ------------------------------------------------------------------ */
  /* Trayectoria orbital (línea)                                         */
  /* ------------------------------------------------------------------ */
  const orbitPoints = useMemo(
    () =>
      showOrbits && !isSun
        ? orbitPathPoints(body, config, isMoon ? parentRadiusScene : 0, 256, moonOrbitRadius)
        : null,
    [showOrbits, isSun, body, config, isMoon, parentRadiusScene, moonOrbitRadius],
  );

  /* ------------------------------------------------------------------ */
  /* Actualización por frame                                             */
  /* ------------------------------------------------------------------ */
  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;

    if (isSun) {
      // Plasma y corona animados con el tiempo real de render.
      const t = state.clock.elapsedTime;
      if (sunMat) sunMat.uniforms.uTime.value = t;
      if (coronaMat) coronaMat.uniforms.uTime.value = t;
      return;
    }

    // Posición kepleriana exacta (acelera en perihelio, frena en afelio).
    keplerPositionAu(body.elements, clock.days, bodyPhase(body.id), _pos);
    const rAu = _pos.length();
    if (rAu > 1e-12) {
      _pos.divideScalar(rAu); // dirección unitaria orbital
      const dist = isMoon
        ? (moonOrbitRadius ?? config.moonDistance(rAu * AU_KM, parentRadiusScene))
        : config.helioDistance(rAu);

      /* Demo de eclipse: la Luna se reposiciona para mantener la alineación
         exacta Sol-Tierra-Luna mientras la demo esté activa. El cono de sombra
         y el oscurecido los dibuja EclipseShadows leyendo esta posición real.
         El grupo padre (la Tierra) solo se traslada, nunca rota, así que su
         posición es la posición mundial de la Tierra. */
      if (isMoon && eclipseDemoRef && eclipseDemoRef.current !== 'none' && g.parent) {
        const parentPos = g.parent.position;
        const dir =
          eclipseDemoRef.current === 'solar'
            ? _demoDir.copy(parentPos).negate() // Tierra → Sol
            : _demoDir.copy(parentPos); // Tierra → lado nocturno
        if (dir.lengthSq() > 1e-12) {
          dir.normalize();
          g.position.copy(dir).multiplyScalar(dist);
        } else {
          g.position.copy(_pos).multiplyScalar(dist);
        }
      } else {
        g.position.copy(_pos).multiplyScalar(dist);
      }
    }

    // Rotación axial determinista (día/año simulados → giro exacto).
    if (spinRef.current) {
      spinRef.current.rotation.y = ((clock.days * 24) / body.rotationPeriodHours) * Math.PI * 2;
    }
    if (cloudsRef.current) {
      // Las nubes derivan un poco más rápido que la superficie.
      cloudsRef.current.rotation.y =
        ((clock.days * 24) / body.rotationPeriodHours) * Math.PI * 2 * 1.12 + clock.days * 0.02;
    }

    // Dirección al Sol en el plano de los anillos (para la sombra planetaria).
    if (ringMeshRef.current && ringData) {
      _sunLocal.set(0, 0, 0); // el Sol está en el origen del mundo
      ringMeshRef.current.worldToLocal(_sunLocal);
      _sunLocal.normalize();
      ringData.mat.uniforms.uSunDir.value.copy(_sunLocal);
    }
  });

  /* ------------------------------------------------------------------ */
  /* Eventos de puntero                                                  */
  /* ------------------------------------------------------------------ */
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(body.id);
  };
  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };
  const handleOut = () => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  /* ------------------------------------------------------------------ */
  /* Render                                                              */
  /* ------------------------------------------------------------------ */
  const segments = isSun ? 64 : 40;

  return (
    <>
      {/* Trayectoria orbital. Se renderiza FUERA del grupo móvil propio:
          para lunas acaba anidada dentro del grupo del planeta (coordenadas
          locales) y para el resto queda en la raíz de la escena. */}
      {orbitPoints && (
        <Line
          points={orbitPoints}
          color={body.color}
          lineWidth={1}
          transparent
          opacity={isMoon ? 0.22 : 0.38}
          depthWrite={false}
        />
      )}

      <group ref={groupRef}>
        {/* Lunas anidadas: este grupo solo se traslada (nunca rota), así
            que las lunas siguen al planeta sin heredar su giro axial. */}
        {children}

        {/* Inclinación axial real (oblicuidad). */}
        <group rotation={[0, 0, THREE.MathUtils.degToRad(body.axialTiltDeg)]}>
          {/* Superficie */}
          <mesh ref={spinRef} material={surfaceMat}>
            <sphereGeometry args={[sceneRadius, segments, segments]} />
          </mesh>

          {/* Capa de nubes independiente (Tierra y Venus). */}
          {body.cloudLayer && !isSun && (
            <mesh ref={cloudsRef} scale={1.02}>
              <sphereGeometry args={[sceneRadius, segments, segments]} />
              <meshStandardMaterial
                map={getCloudTexture()}
                color={body.id === 'venus' ? '#f2d9a6' : '#ffffff'}
                transparent
                opacity={0.88}
                depthWrite={false}
                roughness={1}
                metalness={0}
              />
            </mesh>
          )}

          {/* Luces de ciudad (solo lado nocturno, Tierra). */}
          {nightMat && (
            <mesh material={nightMat} scale={1.004}>
              <sphereGeometry args={[sceneRadius, segments, segments]} />
            </mesh>
          )}

          {/* Halo atmosférico Fresnel. */}
          {atmoMat && (
            <mesh material={atmoMat} scale={1.07}>
              <sphereGeometry args={[sceneRadius, segments, segments]} />
            </mesh>
          )}

          {/* Anillos (Saturno: grandes; Urano: finos y verticales). */}
          {ringData && (
            <mesh
              ref={ringMeshRef}
              geometry={ringData.geo}
              material={ringData.mat}
              rotation={[-Math.PI / 2, 0, 0]}
            />
          )}
        </group>

        {/* Corona solar pulsante (fuera de la inclinación axial). */}
        {isSun && coronaMat && (
          <mesh material={coronaMat} scale={1.45}>
            <sphereGeometry args={[sceneRadius, 48, 48]} />
          </mesh>
        )}

        {/* Anillo indicador de selección (plano de la eclíptica). */}
        {isSelected && !isSun && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[sceneRadius * 1.45, sceneRadius * 1.62, 64]} />
            <meshBasicMaterial
              color="#7dd3fc"
              transparent
              opacity={0.6}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Esfera de colisión invisible ampliada para clic fácil. */}
        <mesh onClick={handleClick} onPointerOver={handleOver} onPointerOut={handleOut}>
          <sphereGeometry args={[hitRadius, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Etiqueta 3D con el nombre. */}
        {showLabels && (
          <Html
            position={[0, sceneRadius * 1.75 + 0.4, 0]}
            center
            zIndexRange={[40, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div className={`body-label ${hovered ? 'body-label-hovered' : ''}`}>
              {body.emoji} {body.name}
            </div>
          </Html>
        )}
      </group>
    </>
  );
}