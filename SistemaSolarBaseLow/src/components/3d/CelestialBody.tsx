/**
 * Componente reutilizable para renderizar cualquier cuerpo celeste
 * (Sol, planetas, planetas enanos, lunas y cometas)
 *
 * Renderiza:
 * - El cuerpo con textura procedural según su tipo
 * - Shader personalizado para el Sol (plasma animado con uTime)
 * - Material con bumpMap/roughnessMap para planetas rocosos con relieve
 * - Atmósfera Fresnel (halo) cuando el cuerpo tiene configuración atmosférica
 * - Rotación según el dato de rotación axial (useFrame)
 * - Posición calculada con la física orbital de Kepler
 */

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CelestialBody as CelestialBodyType, SolarSystemConfig } from '../../types/astronomy';
import {
  generateSunTexturePublic,
  createSunShaderMaterial,
  generateBodyTexture,
  generateBumpMap,
  generateRoughnessMap,
  createAtmosphereShaderMaterial,
} from '../../utils/proceduralShadersAndTextures';
import { getBodyPositionAtTime } from '../../utils/keplerPhysics';

// ============================================================================
// PROPS
// ============================================================================

export interface CelestialBodyProps {
  body: CelestialBodyType;
  time: number;
  config: SolarSystemConfig;
}

// ============================================================================
// COMPONENTE
// ============================================================================

const CelestialBody: React.FC<CelestialBodyProps> = ({
  body,
  time,
  config,
}) => {
  // Referencia a la malla para la rotación en useFrame
  const meshRef = useRef<THREE.Mesh>(null!);
  
  // Posición calculada con la física orbital de Kepler
  const position = useMemo(() => {
    const pos = getBodyPositionAtTime(body, time);
    return new THREE.Vector3(pos.x, pos.y, pos.z);
  }, [body, time]);
  
  // Radio efectivo según el modo de escala (didáctico o real)
  const effectiveRadius = useMemo(() => {
    if (config.scaleMode === 'realistic') {
      return body.radiusRealistic;
    }
    return body.radiusDidactic;
  }, [config.scaleMode, body]);
  
  // Textura procedural según el tipo de cuerpo
  const texture = useMemo(() => {
    if (body.id === 'sun') {
      return generateSunTexturePublic();
    }
    switch (body.textureType) {
      case 'rocky':
        return generateBodyTexture('rocky', { baseColor: body.baseColorHex, bodyId: body.id });
      case 'gaseous':
        return generateBodyTexture('gaseous', { baseColor: body.baseColorHex, bodyId: body.id });
      case 'icy':
        return generateBodyTexture('icy', { baseColor: body.baseColorHex, bodyId: body.id });
      default:
        return null;
    }
  }, [body.id, body.textureType, body.baseColorHex]);
  
  // Material específico según el tipo de cuerpo
  const material = useMemo(() => {
    if (body.id === 'sun') {
      // ShaderMaterial con plasma solar animado
      const shaderMaterial = createSunShaderMaterial({
        uTime: { value: 0 },
        uBaseColor: { value: new THREE.Color(body.baseColorHex) },
      });
      return shaderMaterial;
    }
    // Material estándar con textura y color de base
    const material = new THREE.MeshStandardMaterial({
      map: texture ?? undefined,
      color: new THREE.Color(body.baseColorHex),
      roughness: 0.9,
      metalness: 0.1,
    });
    return material;
  }, [body.id, texture, body.baseColorHex]);
  
  // BumpMap y roughnessMap solo para planetas rocosos con configuración
  const bumpMap = useMemo(() => {
    if (body.specificConfig?.rockyBodyConfig?.bumpIntensity) {
      return generateBumpMap();
    }
    return null;
  }, [body.specificConfig]);
  
  const roughnessMap = useMemo(() => {
    if (body.specificConfig?.rockyBodyConfig?.roughnessMapEnabled) {
      return generateRoughnessMap();
    }
    return null;
  }, [body.specificConfig]);
  
  // Fuerza los bumpMap/roughnessMap al material estándar (para planetas rocosos)
  // Nota: se aplica mediante props del mesh en el JSX siguiente
  
  // Rotación axial mediante useFrame con la velocidad de rotación del cuerpo
  useFrame((_, delta) => {
    if (meshRef.current) {
      const periodSeconds = body.rotationData.rotationPeriodHours * 3600;
      const angularSpeed = (2 * Math.PI) / periodSeconds;
      meshRef.current.rotation.y += angularSpeed * delta;
    }
  });
  
  // Material final (para planetas rocosos con relieve)
  const finalMaterial = useMemo(() => {
    if (bumpMap || roughnessMap) {
      if (material instanceof THREE.MeshStandardMaterial) {
        if (bumpMap) {
          material.bumpMap = bumpMap;
        }
        if (roughnessMap) {
          material.roughnessMap = roughnessMap;
        }
      }
    }
    return material;
  }, [material, bumpMap, roughnessMap]);
  
  // Atmósfera Fresnel si el cuerpo tiene configuración atmosférica
  const atmosphereMaterial = useMemo(() => {
    if (body.atmosphere) {
      return createAtmosphereShaderMaterial(body.atmosphere);
    }
    return null;
  }, [body.atmosphere]);
  
  return (
    <group position={position}>
      {/* Malla del cuerpo celeste */}
      <mesh ref={meshRef} material={finalMaterial as any}>
        <sphereGeometry args={[effectiveRadius, 64, 64]} />
      </mesh>
      
      {/* Atmósfera (halo Fresnel) - solo si aplica */}
      {atmosphereMaterial && (
        <mesh material={atmosphereMaterial}>
          <sphereGeometry args={[effectiveRadius * 1.15, 64, 64]} />
        </mesh>
      )}
    </group>
  );
};

export default CelestialBody;
