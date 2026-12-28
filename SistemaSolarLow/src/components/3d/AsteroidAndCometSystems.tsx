/**
 * ============================================================================
 *  src/components/3d/AsteroidAndCometSystems.tsx
 *  Cinturón de Asteroides (2.500 rocas), Cinturón de Kuiper (2.000 rocas)
 *  y el cometa Halley con cola aditiva siempre apuntando hacia afuera del Sol.
 *
 *  Rendimiento (60 FPS garantizados): cada cinturón se divide en "cáscaras"
 *  concéntricas; cada cáscara es un único <instancedMesh> (1 draw call) cuyas
 *  rocas giran con la velocidad angular kepleriana real de su radio (3ª ley de
 *  Kepler: T² ∝ a³), por lo que las rocas internas superan a las externas.
 *  Solo se rotan ~9 grupos por frame en lugar de 4.500 instancias.
 * ============================================================================
 */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';

import type { SimClock } from '../../types/astronomy';
import { HALLEY } from '../../data/solarSystemData';
import type { SceneConfig } from '../../utils/keplerPhysics';
import { AU_KM, bodyPhase, keplerPositionAu, orbitPathPoints } from '../../utils/keplerPhysics';
import { createCometTailMaterial, getBodyTexture } from '../../utils/proceduralShadersAndTextures';

/* --------------------------------------------------------------------------
 * Generador aleatorio determinista (mulberry32): la misma "semilla" produce
 * siempre el mismo cinturón, así la escena es estable entre recargas.
 * ------------------------------------------------------------------------ */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* --------------------------------------------------------------------------
 * Geometría de roca irregular: icosaedro subdividido con vértices
 * deformados. El desplazamiento se indexa por posición REDONDEADA para que
 * los vértices duplicados (la geometría no es indexada) reciban exactamente
 * el mismo desplazamiento y la roca quede estanca, sin grietas.
 * ------------------------------------------------------------------------ */

function createRockGeometry(): THREE.IcosahedronGeometry {
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const pos = geo.attributes.position;
  const rnd = mulberry32(987654321);
  const scaleByKey = new Map<string, number>();
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const key = `${v.x.toFixed(4)}|${v.y.toFixed(4)}|${v.z.toFixed(4)}`;
    let s = scaleByKey.get(key);
    if (s === undefined) {
      s = 0.68 + rnd() * 0.6;
      scaleByKey.set(key, s);
    }
    v.multiplyScalar(s);
    // Aplastamos un poco en Y para que ninguna roca parezca una bola perfecta.
    v.y *= 0.78 + 0.3 * s;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/* --------------------------------------------------------------------------
 * Una "cáscara" del cinturón: N rocas instanciadas que comparten un único
 * grupo rotatorio con velocidad angular kepleriana ω = 2π / T(a).
 * ------------------------------------------------------------------------ */

const _dummy = new THREE.Object3D();

interface BeltShellProps {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  count: number;
  /** Radio interior de la cáscara en unidades de escena. */
  rMin: number;
  /** Radio exterior de la cáscara en unidades de escena. */
  rMax: number;
  /** Esparcimiento vertical (espesor del disco) en unidades de escena. */
  spread: number;
  /** Velocidad angular kepleriana de la cáscara en radianes/día simulado. */
  omega: number;
  /** Desplazamiento angular inicial (para que las cáscaras no estén alineadas). */
  phase: number;
  /** Tamaño base de cada roca en unidades de escena. */
  rockSize: number;
  seed: number;
  clock: SimClock;
}

function BeltShell({
  geometry,
  material,
  count,
  rMin,
  rMax,
  spread,
  omega,
  phase,
  rockSize,
  seed,
  clock,
}: BeltShellProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  /* Se colocan las rocas UNA sola vez: matrices estáticas por instancia. */
  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const rnd = mulberry32(seed);
    for (let i = 0; i < count; i++) {
      const angle = rnd() * Math.PI * 2;
      const radius = rMin + Math.sqrt(rnd()) * (rMax - rMin);
      // mayor densidad cerca del plano central del disco
      const y = (rnd() + rnd() - 1) * spread * 0.5;
      _dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      _dummy.rotation.set(rnd() * Math.PI * 2, rnd() * Math.PI * 2, rnd() * Math.PI * 2);
      const s = rockSize * (0.45 + rnd() * rnd() * 1.9);
      _dummy.scale.set(s, s * (0.7 + rnd() * 0.5), s * (0.7 + rnd() * 0.5));
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count, rMin, rMax, spread, rockSize, seed]);

  /* Cada frame: una única rotación de grupo (la física diferencial real
     entre radios se aproxima por cáscaras, invisible al ojo y barata). */
  useFrame(() => {
    const mesh = meshRef.current;
    if (mesh) mesh.rotation.y = phase + clock.days * omega;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, count]}
      frustumCulled={false}
      raycast={() => null}
    />
  );
}

/* --------------------------------------------------------------------------
 * Cinturón completo: divide [innerAu, outerAu] en cáscaras concéntricas.
 * ------------------------------------------------------------------------ */

interface AsteroidBeltProps {
  config: SceneConfig;
  clock: SimClock;
  /** Número total de rocas (se reparte entre cáscaras). */
  count: number;
  /** Radio interior del cinturón en UA. */
  innerAu: number;
  /** Radio exterior del cinturón en UA. */
  outerAu: number;
  /** Esparcimiento vertical real del disco en UA (para el modo escala real). */
  spreadAu: number;
  color: string;
  seed: number;
  /** Número de cáscaras (draw calls) en las que se divide el cinturón. */
  shells: number;
}

function AsteroidBelt({
  config,
  clock,
  count,
  innerAu,
  outerAu,
  spreadAu,
  color,
  seed,
  shells,
}: AsteroidBeltProps) {
  /* Geometría y material compartidos por todas las cáscaras (se liberan al
     desmontar el cinturón completo). */
  const geometry = useMemo(() => createRockGeometry(), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.97,
        metalness: 0.04,
        flatShading: true,
      }),
    [color],
  );
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  /* Distribución de la geometría según el modo de escala activo. */
  const layout = useMemo(() => {
    const rIn = config.helioDistance(innerAu);
    const rOut = config.helioDistance(outerAu);
    const spread =
      config.mode === 'real'
        ? config.helioDistance(spreadAu) * 2
        : Math.max((rIn + rOut) * 0.028, 0.6);
    // Tamaño visual de las rocas: en didáctica se engordan para que el
    // cinturón se vea desde lejos; en escala real mantienen proporciones
    // honestas (apenas visibles desde la Tierra, se aprecian al acercarse).
    const rockSize =
      config.mode === 'real'
        ? THREE.MathUtils.clamp(rIn * 0.0004, 0.015, 1.5)
        : THREE.MathUtils.clamp(rIn * 0.0045, 0.24, 90);
    const base = Math.floor(count / shells);
    const remainder = count - base * shells;
    const bands: {
      rMin: number;
      rMax: number;
      n: number;
      omega: number;
      phase: number;
      meanAu: number;
    }[] = [];
    const rnd = mulberry32(seed ^ 0x5f3759df);
    for (let s = 0; s < shells; s++) {
      const f0 = s / shells;
      const f1 = (s + 1) / shells;
      const a0 = innerAu + (outerAu - innerAu) * f0;
      const a1 = innerAu + (outerAu - innerAu) * f1;
      const meanAu = (a0 + a1) * 0.5;
      bands.push({
        rMin: rIn + (rOut - rIn) * f0,
        rMax: rIn + (rOut - rIn) * f1,
        // la cáscara extra de rocas se reparte entre las primeras
        n: base + (s < remainder ? 1 : 0),
        // 3ª ley de Kepler: T = 365,25 · a^1,5 días → ω = 2π / T (rad/día)
        omega: (Math.PI * 2) / (365.25 * Math.pow(meanAu, 1.5)),
        phase: rnd() * Math.PI * 2,
        meanAu,
      });
    }
    return { rIn, rOut, spread, rockSize, bands };
  }, [config, innerAu, outerAu, spreadAu, count, shells, seed]);

  return (
    <group>
      {layout.bands.map((band, i) => (
        <BeltShell
          key={i}
          geometry={geometry}
          material={material}
          count={band.n}
          rMin={band.rMin}
          rMax={band.rMax}
          spread={layout.spread}
          omega={band.omega}
          phase={band.phase}
          rockSize={layout.rockSize}
          seed={seed + i * 7919}
          clock={clock}
        />
      ))}
    </group>
  );
}

/* --------------------------------------------------------------------------
 * Cometa Halley: órbita excéntrica e inclinada real (e = 0,967, i = 162°),
 * cola aditiva que SIEMPRE apunta en dirección opuesta al Sol y se enciende
 * al acercarse a él (actividad ∝ proximidad al perihelio).
 * ------------------------------------------------------------------------ */

const _cometPos = new THREE.Vector3();
const _cometDir = new THREE.Vector3();
const _UP = new THREE.Vector3(0, 1, 0);

export interface CometProps {
  config: SceneConfig;
  clock: SimClock;
  showOrbits: boolean;
  showLabels: boolean;
  isSelected: boolean;
  onSelect: (id: string) => void;
  register: (id: string, obj: THREE.Group | null) => void;
}

function HalleyComet({
  config,
  clock,
  showOrbits,
  showLabels,
  isSelected,
  onSelect,
  register,
}: CometProps) {
  const groupRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const nucleusRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  /* En escala real el núcleo mediría ~0,00004 u: le ponemos un tamaño visual
     mínimo para que sea visible y clicable, igual que en el modo didáctico. */
  const visualRadius = Math.max(
    config.bodyRadius(HALLEY.radiusKm, false),
    config.mode === 'real' ? 7 : 0.9,
  );
  const hitRadius = config.hitRadius(visualRadius);

  /* Perihelio y afelio reales de Halley, en UA (para la actividad de la cola). */
  const { periAU, apoAU } = useMemo(() => {
    const { aKm, e } = HALLEY.elements;
    return { periAU: (aKm * (1 - e)) / AU_KM, apoAU: (aKm * (1 + e)) / AU_KM };
  }, []);

  /* ------------------------------------------------------------------ */
  /* Materiales y geometría de la cola                                    */
  /* ------------------------------------------------------------------ */
  const nucleusMat = useMemo(() => {
    const tex = getBodyTexture(HALLEY.texture);
    return new THREE.MeshStandardMaterial({
      map: tex,
      bumpMap: tex,
      bumpScale: 0.06,
      roughness: 0.94,
      metalness: 0.02,
    });
  }, []);

  const tailMat = useMemo(() => createCometTailMaterial(), []);

  /* Cono abierto: la base (uv.y = 0) queda en el núcleo y la punta (uv.y = 1)
     en la dirección opuesta al Sol; se escala por frame según la actividad. */
  const tailGeo = useMemo(() => {
    const geo = new THREE.ConeGeometry(1, 1, 28, 1, true);
    geo.translate(0, 0.5, 0);
    return geo;
  }, []);

  useEffect(
    () => () => {
      nucleusMat.dispose();
      tailMat.dispose();
      tailGeo.dispose();
    },
    [nucleusMat, tailMat, tailGeo],
  );

  /* Registro para el seguimiento de cámara (lo exige la misión m4). */
  useLayoutEffect(() => {
    const g = groupRef.current;
    if (g) register(HALLEY.id, g);
    return () => register(HALLEY.id, null);
  }, [register]);

  /* El cursor vuelve a la normalidad al desmontar. */
  useEffect(
    () => () => {
      document.body.style.cursor = 'auto';
    },
    [],
  );

  /* Trayectoria orbital completa: 512 muestras por la alta excentricidad. */
  const orbitPoints = useMemo(
    () => (showOrbits ? orbitPathPoints(HALLEY, config, 0, 512) : null),
    [showOrbits, config],
  );

  /* ------------------------------------------------------------------ */
  /* Actualización por frame                                              */
  /* ------------------------------------------------------------------ */
  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;

    // Posición kepleriana exacta: acelera muchísimo en el perihelio.
    keplerPositionAu(HALLEY.elements, clock.days, bodyPhase(HALLEY.id), _cometPos);
    const rAu = _cometPos.length();
    let activity = 0.5;
    if (rAu > 1e-12) {
      _cometDir.copy(_cometPos).divideScalar(rAu);
      g.position.copy(_cometDir).multiplyScalar(config.helioDistance(rAu));

      // Actividad: 1 en el perihelio, 0 en el afelio (con curva suave).
      let act = (apoAU - rAu) / (apoAU - periAU);
      act = THREE.MathUtils.clamp(act, 0, 1);
      activity = Math.pow(act, 1.35);
    }

    // Cola: orientación opuesta al Sol (el Sol está en el origen del mundo)
    // y longitud/radio crecientes con la actividad.
    if (tailRef.current) {
      tailRef.current.quaternion.setFromUnitVectors(_UP, _cometDir);
      const unit = config.mode === 'real' ? 150 : 1;
      const len = unit * (1.1 + 21 * activity);
      const rad = unit * (0.2 + 0.55 * activity);
      tailRef.current.scale.set(rad, len, rad);
    }
    tailMat.uniforms.uActivity.value = 0.06 + activity * 0.94;
    tailMat.uniforms.uTime.value = state.clock.elapsedTime;

    // Coma: halo aditivo que engorda cerca del Sol.
    if (glowRef.current) {
      const mat = glowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.1 + activity * 0.42;
      const s = visualRadius * (1.7 + activity * 1.6);
      glowRef.current.scale.setScalar(s);
    }

    // Giro lento del núcleo.
    if (nucleusRef.current) {
      nucleusRef.current.rotation.y = clock.days * 0.12;
      nucleusRef.current.rotation.x = 0.35;
    }
  });

  /* ------------------------------------------------------------------ */
  /* Eventos de puntero                                                   */
  /* ------------------------------------------------------------------ */
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(HALLEY.id);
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
  /* Render                                                               */
  /* ------------------------------------------------------------------ */
  return (
    <>
      {/* Trayectoria en la raíz de la escena (fuera del grupo móvil). */}
      {orbitPoints && (
        <Line
          points={orbitPoints}
          color={HALLEY.color}
          lineWidth={1}
          transparent
          opacity={0.32}
          depthWrite={false}
        />
      )}

      <group ref={groupRef}>
        {/* Núcleo de hielo y roca. */}
        <mesh ref={nucleusRef} material={nucleusMat}>
          <sphereGeometry args={[visualRadius, 24, 24]} />
        </mesh>

        {/* Coma brillante (halo aditivo). */}
        <mesh ref={glowRef}>
          <sphereGeometry args={[1, 20, 20]} />
          <meshBasicMaterial
            color="#bfe9ff"
            transparent
            opacity={0.2}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Cola iónica: cono aditivo apuntando AWAY del Sol. */}
        <mesh ref={tailRef} geometry={tailGeo} material={tailMat} />

        {/* Anillo indicador de selección. */}
        {isSelected && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[visualRadius * 2.2, visualRadius * 2.5, 64]} />
            <meshBasicMaterial
              color="#7dd3fc"
              transparent
              opacity={0.6}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Esfera de colisión invisible ampliada. */}
        <mesh onClick={handleClick} onPointerOver={handleOver} onPointerOut={handleOut}>
          <sphereGeometry args={[hitRadius, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Etiqueta 3D. */}
        {showLabels && (
          <Html
            position={[0, visualRadius * 2.4 + 0.5, 0]}
            center
            zIndexRange={[40, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div className={`body-label ${hovered ? 'body-label-hovered' : ''}`}>
              {HALLEY.emoji} {HALLEY.name}
            </div>
          </Html>
        )}
      </group>
    </>
  );
}

/* --------------------------------------------------------------------------
 * Fachada: Cinturón de Asteroides (2.500 rocas entre Marte y Júpiter),
 * Cinturón de Kuiper (2.000 rocas más allá de Neptuno) y el cometa Halley.
 * ============================================================================
 */

export interface AsteroidAndCometSystemsProps {
  config: SceneConfig;
  clock: SimClock;
  /** Interruptor maestro de "cinturones y cometas" del HUD. */
  showBeltsAndComets: boolean;
  showOrbits: boolean;
  showLabels: boolean;
  /** Id del cuerpo seleccionado (para el anillo indicador del cometa). */
  selectedId: string | null;
  onSelect: (id: string) => void;
  register: (id: string, obj: THREE.Group | null) => void;
}

export default function AsteroidAndCometSystems({
  config,
  clock,
  showBeltsAndComets,
  showOrbits,
  showLabels,
  selectedId,
  onSelect,
  register,
}: AsteroidAndCometSystemsProps) {
  if (!showBeltsAndComets) return null;
  return (
    <>
      {/* Cinturón de Asteroides: entre ~2,2 y ~3,2 UA (entre Marte y Júpiter). */}
      <AsteroidBelt
        config={config}
        clock={clock}
        count={2500}
        innerAu={2.15}
        outerAu={3.3}
        spreadAu={0.16}
        color="#8f8677"
        seed={20260101}
        shells={4}
      />

      {/* Cinturón de Kuiper: entre ~30 y ~48 UA (fría y helada, más allá
          de Neptuno; hogar de Plutón, Eris y Makemake). */}
      <AsteroidBelt
        config={config}
        clock={clock}
        count={2000}
        innerAu={30}
        outerAu={48}
        spreadAu={1.8}
        color="#8fb0c9"
        seed={20261231}
        shells={5}
      />

      {/* Cometa Halley: órbita real muy excéntrica, clicable y registrable
          para que la cámara lo siga (misión m4 del modo quiz). */}
      <HalleyComet
        config={config}
        clock={clock}
        showOrbits={showOrbits}
        showLabels={showLabels}
        isSelected={selectedId === HALLEY.id}
        onSelect={onSelect}
        register={register}
      />
    </>
  );
}