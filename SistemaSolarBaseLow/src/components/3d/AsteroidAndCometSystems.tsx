/**
 * Sistemas de asteroides y cometas del Sistema Solar 3D Interactivo
 * 
 * Renderiza:
 * - Cinturón principal de asteroides (2,500 partículas) entre Marte y Júpiter
 * - Cinturón de Kuiper (2,000 partículas) más allá de Neptuno
 * - Cometa Halley con órbita excéntrica e inclinada alta
 */

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SolarSystemData, SolarSystemConfig, CelestialBody } from '../../types/astronomy';
import { getBodyPositionAtTime } from '../../utils/keplerPhysics';

// ============================================================================
// PROPS
// ============================================================================

export interface AsteroidAndCometSystemsProps {
  solarSystemData: SolarSystemData;
  config: SolarSystemConfig;
  time: number;
}

// ============================================================================
// FACTOR DE ESCALA DIDÁCTICA
// ============================================================================

/**
 * Factor de escala para las distancias orbitales en modo didáctico.
 * Debe coincidir con el factor que usa applyDidacticScale en SolarSystemScene
 * (multiplica semiMajorAxis por 200) para que los cinturones queden
 * a la misma distancia visual que los planetas.
 */
const DIDACTIC_DISTANCE_SCALE = 200;

/**
 * Devuelve el factor de escala de distancias según el modo:
 * - 'didactic': ×200 (mismo factor que applyDidacticScale)
 * - 'realistic': ×1 (unidades reales en UA)
 */
function getDistanceScaleFactor(scaleMode: 'didactic' | 'realistic'): number {
  return scaleMode === 'didactic' ? DIDACTIC_DISTANCE_SCALE : 1;
}

// ============================================================================
// CINTURÓN PRINCIPAL DE ASTEROIDES (2,500 partículas)
// ============================================================================

const AsteroidBelt: React.FC<{ count: number; distanceScale: number }> = ({ count, distanceScale }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  
  // Generar posiciones de asteroides en el cinturón principal (entre Marte y Júpiter)
  const positions = useMemo(() => {
    const posArray = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Radio orbital entre 2.1 y 3.3 UA (entre Marte y Júpiter), escalado según el modo
      const radius = (2.1 + Math.random() * 1.2) * distanceScale;
      // Ángulo aleatorio en el plano orbital
      const angle = Math.random() * Math.PI * 2;
      // Pequeña variación vertical para dar profundidad, escalada según el modo
      // (en modo didáctico los radios son ×200, así que la altura también debe escalar)
      const height = (Math.random() - 0.5) * 0.3 * distanceScale;
      
      posArray[i * 3] = radius * Math.cos(angle);
      posArray[i * 3 + 1] = height;
      posArray[i * 3 + 2] = radius * Math.sin(angle);
    }
    return posArray;
  }, [count, distanceScale]);
  
  // Subir las posiciones a la InstancedMesh: sin esto los 2.500 asteroides
  // se renderizarían todos en el origen (la matriz de instancia por defecto es identidad)
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      const x = positions[i * 3];
      const y = positions[i * 3 + 1];
      const z = positions[i * 3 + 2];
      matrix.makeTranslation(x, y, z);
      mesh.setMatrixAt(i, matrix);
    }
    // Marcar la matriz de instancias como modificada para que Three.js la suba a la GPU
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions, count]);
  
  // Actualizar posiciones en useFrame (rotación lenta del cinturón)
  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.01; // Rotación muy lenta
    }
  });
  
  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.02, 8, 8]} />
      <meshStandardMaterial color="#888888" roughness={0.9} metalness={0.1} />
    </instancedMesh>
  );
};

// ============================================================================
// CINTURÓN DE KUIPER (2,000 partículas)
// ============================================================================

const KuiperBelt: React.FC<{ count: number; distanceScale: number }> = ({ count, distanceScale }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  
  // Generar posiciones de objetos en el cinturón de Kuiper (más allá de Neptuno)
  const positions = useMemo(() => {
    const posArray = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Radio orbital entre 30 y 50 UA (más allá de Neptuno), escalado según el modo
      const radius = (30 + Math.random() * 20) * distanceScale;
      // Ángulo aleatorio en el plano orbital
      const angle = Math.random() * Math.PI * 2;
      // Pequeña variación vertical para dar profundidad, escalada según el modo
      // (en modo didáctico los radios son ×200, así que la altura también debe escalar)
      const height = (Math.random() - 0.5) * 1.0 * distanceScale;
      
      posArray[i * 3] = radius * Math.cos(angle);
      posArray[i * 3 + 1] = height;
      posArray[i * 3 + 2] = radius * Math.sin(angle);
    }
    return posArray;
  }, [count, distanceScale]);
  
  // Subir las posiciones a la InstancedMesh: sin esto los 2.000 objetos
  // se renderizarían todos en el origen (la matriz de instancia por defecto es identidad)
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      const x = positions[i * 3];
      const y = positions[i * 3 + 1];
      const z = positions[i * 3 + 2];
      matrix.makeTranslation(x, y, z);
      mesh.setMatrixAt(i, matrix);
    }
    // Marcar la matriz de instancias como modificada para que Three.js la suba a la GPU
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions, count]);
  
  // Actualizar posiciones en useFrame (rotación lenta del cinturón)
  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.005; // Rotación aún más lenta
    }
  });
  
  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.01, 6, 6]} />
      <meshStandardMaterial color="#AAAAAA" roughness={0.8} metalness={0.2} />
    </instancedMesh>
  );
};

// ============================================================================
// COMETA HALLEY CON COLA DE PARTÍCULAS
// ============================================================================

const CometHalley: React.FC<{ body: CelestialBody; time: number; distanceScale: number }> = ({ body, time, distanceScale }) => {
  const groupRef = useRef<THREE.Group>(null!);
  const tailRef = useRef<THREE.Points>(null!);
  
  // Posición del cometa usando física orbital de Kepler.
  // En modo didáctico las distancias orbitales se multiplican ×200 (mismo factor que
  // applyDidacticScale en SolarSystemScene), así que el semieje mayor del cometa debe
  // escalarse con el mismo factor; si no, su órbita quedaría ~1/200 de la distancia
  // visual esperada. Se crea una COPIA del body (sin mutar los datos originales)
  // solo para el cálculo de posición.
  const position = useMemo(() => {
    const scaledBody: CelestialBody = {
      ...body,
      orbitalData: {
        ...body.orbitalData,
        semiMajorAxis: body.orbitalData.semiMajorAxis * distanceScale,
      },
    };
    return getBodyPositionAtTime(scaledBody, time);
  }, [body, time, distanceScale]);
  
  // Generar cola de partículas (5000 partículas según datos)
  const tailPositions = useMemo(() => {
    const count = body.specificConfig?.cometConfig?.tail?.particleCount ?? 5000;
    const posArray = new Float32Array(count * 3);
    
    // La cola se extiende en dirección opuesta al Sol
    // Simplificación: cola en dirección -X (ajustar según posición real del cometa)
    for (let i = 0; i < count; i++) {
      const t = i / count;
      // La cola se alarga con la distancia al Sol
      const length = 5 * t; // Longitud relativa
      posArray[i * 3] = -length; // Dirección opuesta al Sol (simplificado)
      posArray[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
      posArray[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
    }
    return posArray;
  }, [body.specificConfig?.cometConfig?.tail?.particleCount]);
  
  // Actualizar posición del grupo en useFrame
  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.set(position.x, position.y, position.z);
    }
  });
  
  return (
    <group ref={groupRef}>
      {/* Núcleo del cometa */}
      <mesh>
        <sphereGeometry args={[body.radiusDidactic, 16, 16]} />
        <meshStandardMaterial 
          color={body.baseColorHex} 
          roughness={0.7} 
          metalness={0.3}
          emissive={body.baseColorHex}
          emissiveIntensity={0.5}
        />
      </mesh>
      
      {/* Cola de partículas */}
      {body.specificConfig?.cometConfig?.tail?.enabled && (
        <points ref={tailRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              array={tailPositions}
              count={tailPositions.length / 3}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.05}
            color="#FFFFFF"
            transparent
            opacity={body.specificConfig.cometConfig.tail.opacity}
            sizeAttenuation
          />
        </points>
      )}
    </group>
  );
};

// ============================================================================
// COMPONENTE PRINCIPAL: SISTEMAS DE ASTEROIDES Y COMETAS
// ============================================================================

const AsteroidAndCometSystems: React.FC<AsteroidAndCometSystemsProps> = ({
  solarSystemData,
  config,
  time,
}) => {
  // Renderizar cinturones solo si se muestran
  const showAsteroidBelt = config.showAsteroidBelt;
  
  // Factor de escala de distancias según el modo (didáctico ×200, real ×1)
  const distanceScale = getDistanceScaleFactor(config.scaleMode);
  
  return (
    <group>
      {/* Cinturón principal de asteroides (2,500 partículas) */}
      {showAsteroidBelt && <AsteroidBelt count={2500} distanceScale={distanceScale} />}
      
      {/* Cinturón de Kuiper (2,000 partículas) */}
      {showAsteroidBelt && <KuiperBelt count={2000} distanceScale={distanceScale} />}
      
      {/* Cometa Halley con cola de partículas.
          Se pasa distanceScale para que su órbita (semieje mayor) se escale igual
          que los planetas en modo didáctico (×200). */}
      {solarSystemData.comets.map((comet) => (
        <CometHalley key={comet.id} body={comet} time={time} distanceScale={distanceScale} />
      ))}
    </group>
  );
};

export default AsteroidAndCometSystems;