/**
 * Escena principal del Sistema Solar 3D Interactivo
 *
 * Configura la escena 3D completa:
 * - Canvas de React Three Fiber con color de fondo oscuro
 * - Post-procesado con Bloom (luminanceThreshold=1.1, intensity=1.4)
 * - Iluminación puntual del Sol (intensity=3, decay=0) + luz hemisférica sutil (intensity=0.12)
 * - OrbitControls para rotación y paneo manual
 * - Renderiza órbitas (Line de Drei), cuerpos celestes, cinturones y cometas
 */

import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Line, Stars } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { SolarSystemData, SolarSystemConfig, CelestialBody } from '../../types/astronomy';
import { getBodyPositionAtTime } from '../../utils/keplerPhysics';
import CelestialBodyComponent from './CelestialBody';
import AsteroidAndCometSystems from './AsteroidAndCometSystems';

// ============================================================================
// PROPS DE LA ESCENA
// ============================================================================

export interface SolarSystemSceneProps {
  solarSystemData: SolarSystemData;
  config: SolarSystemConfig;
  showOrbits: boolean;
  showAsteroidBelt: boolean;
  showDwarfPlanetsAndMoons: boolean;
  time: number;
}

// ============================================================================
// FUNCIÓN PARA OBTENER PUNTOS DE UNA ÓRBITA ELÍPTICA
// ============================================================================

/**
 * Genera los puntos de la órbita elíptica de un planeta (100 puntos)
 */
function getOrbitPoints(body: CelestialBody, steps = 100): THREE.Vector3[] {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * body.orbitalData.orbitalPeriodDays;
    const pos = getBodyPositionAtTime(body, t);
    points.push(new THREE.Vector3(pos.x, pos.y, pos.z));
  }
  return points;
}

// ============================================================================
// ESCALAS DIDÁCTICAS MEJORADAS
// ============================================================================

/**
 * Aplica una escala didáctica a los datos del sistema solar para que sea visualmente claro
 * Los valores están ajustados para que se vea bien en pantalla
 */
function applyDidacticScale(body: CelestialBody): CelestialBody {
  // Escalar radios para que sean visibles
  const scaledRadius = body.radiusDidactic * 4;
  
  // Escalar distancias orbitales para que haya separación visible
  // Multiplicar por un factor muy grande para separar los planetas claramente
  const scaledSemiMajorAxis = body.orbitalData.semiMajorAxis * 200;
  
  return {
    ...body,
    radiusDidactic: scaledRadius,
    orbitalData: {
      ...body.orbitalData,
      semiMajorAxis: scaledSemiMajorAxis,
    },
  };
}

// ============================================================================
// ESCENA PRINCIPAL
// ============================================================================

const SolarSystemScene: React.FC<SolarSystemSceneProps> = ({
  solarSystemData,
  config,
  showOrbits,
  showAsteroidBelt,
  showDwarfPlanetsAndMoons,
  time,
}) => {
  // Cuerpos a renderizar: Sol, planetas, planetas enanos (si se muestran) y lunas.
  // Los cometas se excluyen a propósito (ver nota dentro del useMemo):
  // AsteroidAndCometSystems es el único responsable de renderizarlos.
  const allBodies = useMemo(() => {
    const bodies: CelestialBody[] = [];
    
    // Aplicar escala didáctica al Sol
    const scaledSun = applyDidacticScale(solarSystemData.sun);
    bodies.push(scaledSun);
    
    // Aplicar escala didáctica a los planetas
    const scaledPlanets = solarSystemData.planets.map(applyDidacticScale);
    bodies.push(...scaledPlanets);
    
    if (showDwarfPlanetsAndMoons) {
      const scaledDwarfPlanets = solarSystemData.dwarfPlanets.map(applyDidacticScale);
      bodies.push(...scaledDwarfPlanets);
    }
    
    // Aplicar escala didáctica a las lunas
    const scaledMoons = solarSystemData.moons.map(applyDidacticScale);
    bodies.push(...scaledMoons);
    
    // NOTA: los cometas NO se incluyen aquí a propósito. AsteroidAndCometSystems ya
    // renderiza su propio CometHalley (con cola de partículas y órbita escalada por
    // distanceScale). Si los incluyéramos también aquí, con showAsteroidBelt=true se
    // verían dos Halley superpuestos. AsteroidAndCometSystems es el único responsable
    // del cometa.
    
    return bodies;
  }, [solarSystemData, showDwarfPlanetsAndMoons]);

  // Órbitas de los planetas (solo si showOrbits) - aplicar escala didáctica
  const orbitBodies = useMemo(() => {
    if (!showOrbits) return [];
    return solarSystemData.planets.map(applyDidacticScale);
  }, [solarSystemData, showOrbits]);

  // Distancia inicial de la cámara según el modo de escala
  // Modo didáctico: cámara más cercana (~350) para que los planetas se vean separados y grandes;
  // modo real: cámara muy lejana (unidades reales en UA)
  const cameraPosition = config.scaleMode === 'realistic'
    ? new THREE.Vector3(0, 0, 500000)
    : new THREE.Vector3(0, 0, 350);

  // Ajustar la proximidad y distancia de OrbitControls según el modo
  const controlsProps = useMemo(() => {
    if (config.scaleMode === 'realistic') {
      return {
        enableDamping: true,
        dampingFactor: 0.05,
        minDistance: 100000,
        maxDistance: 1000000,
        target: [0, 0, 0],
      };
    }
    return {
      enableDamping: true,
      dampingFactor: 0.05,
      minDistance: 50,
      maxDistance: 5000,
      target: [0, 0, 0],
    };
  }, [config.scaleMode]);

  return (
    <Canvas
      camera={{
        position: cameraPosition,
        fov: 60,
        near: 0.1,
        far: config.scaleMode === 'realistic' ? 500000 : 5000,
      }}
      dpr={[1, 2]}
      gl={{ antialias: true }}
    >
      {/* Fondo negro con estrellas de fondo */}
      <color attach="background" args={['#000014']} />
      <Stars
        radius={600}
        depth={50}
        count={3000}
        factor={4}
        saturation={0}
      />

      {/* Contenedor de post-procesado (Bloom + Fresnel) */}
      <EffectComposer>
        <Bloom
          luminanceThreshold={1.1}
          mipmapBlur
          intensity={1.4}
        />
      </EffectComposer>

      {/* Iluminación del Sol: luz puntual de alta intensidad + hemisférica sutil */}
      <pointLight
        intensity={3}
        decay={0}
        position={[0, 0, 0]}
        color="#FFF5E0"
      />
      <hemisphereLight intensity={0.12} groundColor="#000000" color="#4A6FA5" />
      <ambientLight intensity={0.05} />

      {/* Controles de cámara: rotación manual + paneo/zoom adaptados al modo */}
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.05}
        minDistance={controlsProps.minDistance}
        maxDistance={controlsProps.maxDistance}
        target={[0, 0, 0]}
      />

      {/* Órbitas elípticas (si se muestran) */}
      {showOrbits && orbitBodies.map((planet) => (
        <Line
          key={`orbit-${planet.id}`}
          points={getOrbitPoints(planet)}
          color={getOrbitColor(planet)}
          transparent
          opacity={0.35}
          lineWidth={1.5}
        />
      ))}

      {/* Cuerpos celestes (Sol, planetas, planetas enanos y lunas).
          Los cometas se excluyen a propósito: AsteroidAndCometSystems es el único
          responsable de renderizarlos (ver nota en allBodies). */}
      <group>
        {allBodies.map((body) => (
          <CelestialBodyComponent
            key={body.id}
            body={body}
            time={time}
            config={config}
          />
        ))}
      </group>

      {/* Sistemas de asteroides y cometas (Cinturón Principal 2500, Kuiper 2000, Cometa Halley) */}
      {showAsteroidBelt && (
        <AsteroidAndCometSystems
          solarSystemData={solarSystemData}
          config={config}
          time={time}
        />
      )}
      {/* Nota: config.scaleMode viaja dentro de config, por lo que AsteroidAndCometSystems
          ya recibe el modo de escala y escala los cinturones en consecuencia */}
    </Canvas>
  );
};

// ============================================================================
// COLORES TEMÁTICOS DE ÓRBITAS
// ============================================================================

function getOrbitColor(body: CelestialBody): string {
  const map: Record<string, string> = {
    mercury: '#B5B5B5',
    venus: '#E8C872',
    earth: '#4A90D9',
    mars: '#C1440E',
    jupiter: '#D8B08C',
    saturn: '#E8D5A0',
    uranus: '#67B5FF',
    neptune: '#3B5BFF',
    sun: '#FFA500',
    moon: '#C0C0C8',
  };
  return map[body.id] ?? '#888888';
}

export default SolarSystemScene;
