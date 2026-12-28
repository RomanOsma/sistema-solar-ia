/**
 * ============================================================================
 *  src/components/3d/SolarSystemScene.tsx
 *  La escena 3D completa: canvas, iluminación cinematográfica, post-proceso
 *  (Bloom + tone mapping ACES + viñeta), campo de estrellas, rig de cámara
 *  con seguimiento suave y montaje de todos los cuerpos celestes.
 *
 *  Decisiones clave:
 *   - El reloj de simulación es una referencia mutable: avanza a 60 FPS sin
 *     provocar re-renders de React (los cuerpos leen clock.days por frame).
 *   - camera.far = 500000 y logarithmicDepthBuffer en escala real, donde
 *     1 UA = 1000 unidades y Neptuno está a 30.000 unidades.
 *   - Al seleccionar un cuerpo, la cámara hace una transición suave (lerp
 *     exponencial) y luego LO SIGUE dinámicamente mientras orbita el Sol.
 * ============================================================================
 */

import { Suspense, useCallback, useEffect, useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, useTexture } from '@react-three/drei';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

import type { ScaleMode, SimClock, VisibilityToggles } from '../../types/astronomy';
import type { EclipseDemo, EclipseKind } from '../../types/astronomy';
import {
  BODY_BY_ID,
  DWARF_PLANETS,
  MOONS_BY_PARENT,
  PLANETS,
  SUN,
} from '../../data/solarSystemData';
import { computeMoonShells, createSceneConfig, framingDistance } from '../../utils/keplerPhysics';
import type { SceneConfig } from '../../utils/keplerPhysics';
import CelestialBody from './CelestialBody';
import AsteroidAndCometSystems from './AsteroidAndCometSystems';
import EclipseShadows from './EclipseShadows';

/* Vectores temporales reutilizados cada frame (cero asignaciones por frame). */
const _bodyPos = new THREE.Vector3();
const _camDir = new THREE.Vector3();
const _desiredCam = new THREE.Vector3();
const _sunDir = new THREE.Vector3();
const _right = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _moonWorld = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _perp = new THREE.Vector3();

/* --------------------------------------------------------------------------
 * Distancia de encuadre considerando las lunas.
 * ------------------------------------------------------------------------ */

/**
 * Distancia a la que la cámara encuadra el cuerpo `id`. Si es un planeta con
 * lunas (cascos didácticos), se encuadra también la órbita más exterior para
 * que el sistema de lunas completo quede en el mismo cuadro: así el niño ve
 * cada luna en su propio anillo, sin solaparse. En escala real (moonShells
 * es null) devuelve el encuadre normal.
 */
function bodyFramingDistance(
  id: string,
  config: SceneConfig,
  moonShells: Map<string, number> | null,
  hHalf: number,
  vHalf: number,
): number {
  const body = BODY_BY_ID[id];
  const radius = body ? config.bodyRadius(body.radiusKm, body.category === 'estrella') : 1;
  const base = framingDistance(radius);
  let outer = 0;
  if (moonShells) {
    for (const moon of MOONS_BY_PARENT[id] ?? []) {
      outer = Math.max(outer, moonShells.get(moon.id) ?? 0);
    }
  }
  if (outer <= 0) return base;
  /* El 1,35 deja márgenes para que los anillos y las etiquetas no toquen
     los bordes del cuadro. */
  return Math.max(base, (outer * 1.35) / Math.max(hHalf, vHalf * 0.8));
}

/* --------------------------------------------------------------------------
 * Ajuste de la cámara al modo de escala.
 * En escala real el universo de la escena es 100× más grande que en el modo
 * didáctico: hace necesidad far=500000 y near muy pequeño (con buffer de
 * profundidad logarítmico activado en el Canvas para preservar la precisión).
 *
 * Regla anti-salto: si hay un cuerpo seleccionado, la cámara lo ENCUADRA
 * directamente (en vez de volar a la vista de conjunto y tener que volver).
 * Así cambiar de escala con un planeta seleccionado nunca "sale lejos" ni
 * cambia de ángulo de forma errónea. Sin selección, va a la vista de conjunto.
 * ------------------------------------------------------------------------ */

interface CameraSetupProps {
  mode: ScaleMode;
  /** Ref con la selección actual (el efecto solo corre al cambiar de escala). */
  selectedIdRef: RefObject<string | null>;
  registryRef: RefObject<Map<string, THREE.Group>>;
  config: SceneConfig;
  controlsRef: RefObject<OrbitControlsImpl | null>;
  /** Cascos didácticos de lunas (para encuadrar planeta + lunas juntas). */
  moonShells: Map<string, number> | null;
}

function CameraSetup({ mode, selectedIdRef, registryRef, config, controlsRef, moonShells }: CameraSetupProps) {
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (mode === 'real') {
      cam.near = 0.02;
      cam.far = 500000;
    } else {
      cam.near = 0.1;
      cam.far = 60000;
    }
    cam.updateProjectionMatrix();

    const id = selectedIdRef.current;
    const entry = id ? registryRef.current.get(id) : undefined;
    const controls = controlsRef.current;

    if (entry) {
      /* Encuadre directo del cuerpo seleccionado en las nuevas coordenadas:
         misma mezcla de dirección que el rig (sesgo al lado iluminado). */
      const vHalf = Math.tan(THREE.MathUtils.degToRad(cam.fov * 0.5));
      const hHalf = vHalf * Math.max(cam.aspect, 0.3);
      const desiredDist = bodyFramingDistance(id as string, config, moonShells, hHalf, vHalf);
      entry.getWorldPosition(_bodyPos);
      _sunDir.copy(_bodyPos);
      if (_sunDir.lengthSq() < 1e-12) _sunDir.set(-1, 0, 0);
      _sunDir.normalize().negate();
      _camDir.copy(cam.position).sub(_bodyPos);
      if (_camDir.lengthSq() < 1e-12) _camDir.set(0, 0.35, 1);
      _camDir.normalize();
      _camDir.lerp(_sunDir, 0.6).normalize();
      _desiredCam.copy(_bodyPos).addScaledVector(_camDir, desiredDist);
      cam.position.copy(_desiredCam);
      if (controls) {
        controls.target.copy(_bodyPos);
        controls.update();
      }
    } else {
      /* Vista de conjunto: todo el sistema en cuadro (Neptuno a 30.000 u). */
      cam.position.set(0, mode === 'real' ? 50400 : 171, mode === 'real' ? 120000 : 380);
      if (controls) {
        controls.target.set(0, 0, 0);
        controls.update();
      }
    }
  }, [camera, mode, config, selectedIdRef, registryRef, controlsRef, moonShells]);

  return null;
}

/* --------------------------------------------------------------------------
 * Campo de estrellas que viaja con la cámara: siempre hay cielo estrellado
 * detrás de los planetas, tanto en modo didáctico como en escala real.
 * ------------------------------------------------------------------------ */

function MilkyWaySkybox() {
  const texture = useTexture('/assets/skybox_via_lactea.png');
  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.needsUpdate = true;
  }, [texture]);

  return (
    <mesh scale={[-1, 1, 1]} renderOrder={-1}>
      <sphereGeometry args={[3600, 48, 24]} />
      <meshBasicMaterial
        map={texture}
        side={THREE.BackSide}
        depthWrite={false}
        toneMapped={false}
        transparent
        opacity={0.55}
      />
    </mesh>
  );
}

function StarField() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ camera }) => {
    if (groupRef.current) groupRef.current.position.copy(camera.position);
  });
  return (
    <group ref={groupRef}>
      <Suspense fallback={null}>
        <MilkyWaySkybox />
      </Suspense>
      <Stars radius={2400} depth={900} count={6500} factor={30} saturation={0.1} fade speed={0.35} />
    </group>
  );
}

/* --------------------------------------------------------------------------
 * Ticker del reloj de simulación: convierte segundos reales en días
 * simulados según la velocidad elegida (0 = pausa, 200 = 200 días/segundo).
 * El delta se limita a 0,1 s para que un cambio de pestaña no salte la fecha.
 * ------------------------------------------------------------------------ */

function SimTicker({ clock, speedRef }: { clock: SimClock; speedRef: RefObject<number> }) {
  useFrame((_, delta) => {
    clock.days += Math.min(delta, 0.1) * speedRef.current;
  });
  return null;
}

/* --------------------------------------------------------------------------
 * Rig de cámara: transición suave al seleccionar un cuerpo y seguimiento
 * dinámico posterior. Si el niño arrastra/hace zoom, la cámara deja de
 * forzar su posición pero el objetivo (controls.target) sigue pegado al
 * cuerpo en movimiento. Al deseleccionar, la cámara y el objetivo se QUEDAN
 * donde el niño los dejó (antes el objetivo volvía solo al Sol y la vista
 * "saltaba" a otro ángulo erróneo al deseleccionar).
 * ------------------------------------------------------------------------ */

interface CameraRigProps {
  selectedId: string | null;
  registryRef: RefObject<Map<string, THREE.Group>>;
  config: SceneConfig;
  controlsRef: RefObject<OrbitControlsImpl | null>;
  followingRef: RefObject<boolean>;
  /** Demo de eclipses: encuadra el sistema Tierra-Luna completo. */
  eclipseDemoRef?: RefObject<EclipseDemo>;
  /** Cascos didácticos de lunas (para encuadrar planeta + lunas juntas). */
  moonShells: Map<string, number> | null;
}

function CameraRig({
  selectedId,
  registryRef,
  config,
  controlsRef,
  followingRef,
  eclipseDemoRef,
  moonShells,
}: CameraRigProps) {
  const camera = useThree((state) => state.camera);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    /* Semianchos visible del frustum: en pantallas verticales (móviles) el
       ancho es mucho menor que en horizontal y las distancias de encuadre y
       los desplazamientos del objetivo deben adaptarse o los cuerpos se salen
       del cuadro. */
    const cam = camera as THREE.PerspectiveCamera;
    const vHalf = Math.tan(THREE.MathUtils.degToRad(cam.fov * 0.5));
    const hHalf = vHalf * Math.max(cam.aspect, 0.3);

    const entry = selectedId ? registryRef.current.get(selectedId) : undefined;
    if (entry) {
      /* Demo de eclipse activa con Tierra o Luna seleccionadas: el encuadre
         normal pondría la cámara entre la Tierra y la Luna (el cono de sombra
         quedaría DETRÁS de la cámara). En su lugar se encuadra el sistema
         Tierra-Luna completo desde un ángulo perpendicular a la línea
         Sol-Tierra-Luna: se ven los dos cuerpos y la umbra en un solo cuadro. */
      const eclipseMode =
        eclipseDemoRef !== undefined &&
        eclipseDemoRef.current !== 'none' &&
        (selectedId === 'tierra' || selectedId === 'luna');
      const earthEntry = registryRef.current.get('tierra');
      const moonEntry = registryRef.current.get('luna');

      if (eclipseMode && earthEntry && moonEntry) {
        earthEntry.getWorldPosition(_bodyPos);
        moonEntry.getWorldPosition(_moonWorld);
        _mid.copy(_bodyPos).add(_moonWorld).multiplyScalar(0.5);
        const span = Math.max(_bodyPos.distanceTo(_moonWorld), 1e-6);
        const earthRadius = config.bodyRadius(BODY_BY_ID['tierra'].radiusKm, false);
        /* Distancia que mantiene Tierra y Luna dentro del cuadro en cualquier
           proporción de pantalla: el ancho visible manda en las pantallas
           verticales, el alto en las horizontales muy estrechas. */
        const desiredDist = Math.max(
          (span * 0.5 * 1.45) / hHalf,
          (earthRadius * 1.9) / vHalf,
          1.5,
        );
        // Dirección perpendicular a la línea Sol-Tierra (plano casi horizontal).
        _sunDir.copy(_bodyPos).negate().normalize(); // Tierra → Sol
        if (_sunDir.lengthSq() < 1e-12) _sunDir.set(-1, 0, 0);
        _perp.set(-_sunDir.z, 0, _sunDir.x);
        if (_perp.lengthSq() < 1e-12) _perp.set(1, 0, 0);
        _perp.normalize();
        const k = 1 - Math.pow(0.0015, delta);
        if (followingRef.current) {
          _desiredCam.copy(_mid).addScaledVector(_perp, desiredDist);
          camera.position.lerp(_desiredCam, k);
        }
        controls.target.lerp(_mid, k);
      } else {
        entry.getWorldPosition(_bodyPos);
        // Distancia de encuadre: el cuerpo debe llenar ~1/3 del cuadro en
        // ambos modos de escala (en la real, la Tierra mide solo 0,043 u y
        // con un mínimo mayor se vería como un punto invisible). Si es un
        // planeta con lunas, se encuadra también la órbita más exterior para
        // que el niño vea cada luna en su propio anillo.
        const desiredDist = bodyFramingDistance(
          selectedId as string,
          config,
          moonShells,
          hHalf,
          vHalf,
        );
        // Suavizado exponencial independiente del framerate. Sin límite de
        // delta: con k ≤ 1 el lerp nunca sobrepasa el objetivo, así que la
        // transición completa siempre su duración real aunque los FPS caigan.
        const k = 1 - Math.pow(0.0015, delta);

        // Dirección del cuerpo hacia el Sol: es el lado que recibe la luz.
        // La cámara se sesga hacia ahí para ver siempre el lado iluminado.
        _sunDir.copy(_bodyPos);
        if (_sunDir.lengthSq() < 1e-12) _sunDir.set(-1, 0, 0);
        _sunDir.normalize().negate();

        if (followingRef.current) {
          // Transición: la cámara se desliza hasta la posición de encuadre,
          // mezclando su dirección actual con la del lado iluminado (60 %).
          _camDir.copy(camera.position).sub(_bodyPos);
          if (_camDir.lengthSq() < 1e-12) _camDir.set(0, 0.35, 1);
          _camDir.normalize();
          _camDir.lerp(_sunDir, 0.6).normalize();
          _desiredCam.copy(_bodyPos).addScaledVector(_camDir, desiredDist);
          camera.position.lerp(_desiredCam, k);
        }

        // El objetivo se desplaza un poco a la derecha del cuerpo para que
        // NO quede escondido tras el panel educativo lateral: el cuerpo
        // encuadra a la izquierda de la pantalla, junto al panel. El
        // desplazamiento se capa por el semiancho visible: en pantallas
        // verticales un sesgo grande sacaría al cuerpo del cuadro.
        _right.setFromMatrixColumn(camera.matrix, 0);
        const panelOffset = Math.min(0.3, Math.tan(hHalf) * 0.55) * desiredDist;
        _desiredTarget.copy(_bodyPos).addScaledVector(_right, panelOffset);
        controls.target.lerp(_desiredTarget, k);
      }
    }
    /* Sin selección: nada se mueve. La cámara se queda donde el niño la
       dejó y el objetivo donde quedó el último cuerpo (evita el salto de
       vista a otro ángulo erróneo al deseleccionar, p. ej. al fallar un clic
       en la escala real, donde los planetas son casi un píxel). */
    controls.update();
  });

  return null;
}

/* --------------------------------------------------------------------------
 * Escena principal (export default): monta el Canvas completo.
 * ------------------------------------------------------------------------ */

export interface SolarSystemSceneProps {
  /** Reloj mutable compartido de la simulación (días desde J2000). */
  clock: SimClock;
  /** Velocidad simulada en días por segundo real (0 = pausa). */
  speedRef: RefObject<number>;
  /** Modo de escala activo. */
  scaleMode: ScaleMode;
  /** Interruptores de visibilidad del HUD. */
  toggles: VisibilityToggles;
  /** Id del cuerpo seleccionado (cámara + panel educativo). */
  selectedId: string | null;
  /** Notifica selección (o null al deseleccionar). */
  onSelect: (id: string | null) => void;
  /** Clic en el vacío espacial: deselecciona el cuerpo activo. */
  onPointerMissed?: () => void;
  /** Demo de eclipses del dock (la Luna se alinea al activarla). */
  eclipseDemoRef?: RefObject<EclipseDemo>;
  /** Notifica el inicio/fin de un eclipse para el banner del HUD. */
  onEclipseEvent?: (kind: EclipseKind | null) => void;
}

export default function SolarSystemScene({
  clock,
  speedRef,
  scaleMode,
  toggles,
  selectedId,
  onSelect,
  onPointerMissed,
  eclipseDemoRef,
  onEclipseEvent,
}: SolarSystemSceneProps) {
  /* Configuración de escalas del modo activo (recalculada al cambiar). */
  const config = useMemo(() => createSceneConfig(scaleMode), [scaleMode]);

  /* Registro compartido id → grupo 3D (lo usan la cámara y las misiones). */
  const registryRef = useRef(new Map<string, THREE.Group>());
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const followingRef = useRef(true);

  /* Espejo de la selección en una ref: CameraSetup lo lee SOLO al cambiar de
     escala (así encuadra el cuerpo seleccionado sin volar a la vista de
     conjunto y volver, el bug "sale lejos" de la escala real). */
  const selectedIdRef = useRef<string | null>(null);
  selectedIdRef.current = selectedId;

  const register = useCallback((id: string, obj: THREE.Group | null) => {
    if (obj) registryRef.current.set(id, obj);
    else registryRef.current.delete(id);
  }, []);

  /* Cada vez que cambia la selección, la cámara inicia su transición. */
  useEffect(() => {
    followingRef.current = selectedId !== null;
  }, [selectedId]);

  /* Al cambiar la escala, el universo se redimensiona ×100: la cámara
     siempre vuelve a encadenar su transición para encuadrar de nuevo. */
  useEffect(() => {
    followingRef.current = true;
  }, [scaleMode]);

  /* Adaptador: los cuerpos avisan con string; la app acepta null también. */
  const handleSelect = useCallback((id: string) => onSelect(id), [onSelect]);

  /* Radios de escena de cada planeta: las lunas hijas los necesitan para
     colocar sus órbitas locales a la distancia correcta. */
  const planetSceneRadius = useMemo(() => {
    const map = new Map<string, number>();
    for (const planet of PLANETS) map.set(planet.id, config.bodyRadius(planet.radiusKm, false));
    return map;
  }, [config]);

  /* Cascos orbitales didácticos de las lunas: cada luna de un planeta recibe
     su propio anillo orbital, separado de sus hermanas para que nunca se
     solapen (computeMoonShells). En escala real es null: las lunas usan su
     distancia exacta de config.moonDistance. */
  const moonShells = useMemo(() => {
    if (config.mode !== 'didactica') return null;
    const map = new Map<string, number>();
    for (const planet of PLANETS) {
      const moons = (MOONS_BY_PARENT[planet.id] ?? []).map((moon) => ({
        id: moon.id,
        aKm: moon.elements.aKm,
        sceneRadius: config.bodyRadius(moon.radiusKm, false),
      }));
      if (moons.length === 0) continue;
      const planetRadius = planetSceneRadius.get(planet.id) ?? 1;
      /* Las lunas deben orbitar fuera del planeta y, si este tiene anillos,
         fuera de ellos (los anillos de Saturno llegan a 2,27 × su radio). */
      const clearance = planet.rings ? planetRadius * 2.45 : planetRadius * 1.7;
      for (const [id, dist] of computeMoonShells(moons, clearance)) map.set(id, dist);
    }
    return map;
  }, [config, planetSceneRadius]);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 171, 380], fov: 50, near: 0.1, far: 60000 }}
      onPointerMissed={onPointerMissed}
      gl={{
        antialias: true,
        logarithmicDepthBuffer: true,
        powerPreference: 'high-performance',
      }}
      style={{ position: 'absolute', inset: 0 }}
    >
      {/* Cielo espacial de fondo. */}
      <color attach="background" args={['#020409']} />

      <CameraSetup
        mode={scaleMode}
        selectedIdRef={selectedIdRef}
        registryRef={registryRef}
        config={config}
        controlsRef={controlsRef}
        moonShells={moonShells}
      />
      <SimTicker clock={clock} speedRef={speedRef} />
      <CameraRig
        selectedId={selectedId}
        registryRef={registryRef}
        config={config}
        controlsRef={controlsRef}
        followingRef={followingRef}
        eclipseDemoRef={eclipseDemoRef}
        moonShells={moonShells}
      />

      {/* Iluminación cinematográfica: el Sol es la única fuente fuerte;
          decay={0} mantiene la luz constante a cualquier distancia real. */}
      <pointLight position={[0, 0, 0]} intensity={3} decay={0} color="#fff3d6" />
      <hemisphereLight intensity={0.12} color="#cdd8ff" groundColor="#140a24" />

      <StarField />

      {/* Sol: plasma animado, corona y bloom (threshold 1.1 lo hace brillar). */}
      <CelestialBody
        body={SUN}
        config={config}
        clock={clock}
        showOrbits={toggles.orbitas}
        showLabels={toggles.etiquetas}
        isSelected={selectedId === SUN.id}
        onSelect={handleSelect}
        register={register}
      />

      {/* Los 8 planetas. Cada planeta actúa de padre: sus lunas se anidan
          como HIJOS de su grupo (solo se trasladan, nunca rotan). */}
      {PLANETS.map((planet) => (
        <CelestialBody
          key={planet.id}
          body={planet}
          config={config}
          clock={clock}
          showOrbits={toggles.orbitas}
          showLabels={toggles.etiquetas}
          isSelected={selectedId === planet.id}
          onSelect={handleSelect}
          register={register}
        >
          {toggles.enanosYLunas &&
            (MOONS_BY_PARENT[planet.id] ?? []).map((moon) => (
              <CelestialBody
                key={moon.id}
                body={moon}
                config={config}
                clock={clock}
                parentRadiusScene={planetSceneRadius.get(planet.id) ?? 1}
                moonOrbitRadius={moonShells?.get(moon.id)}
                /* Solo la Luna participa en la demo de eclipses Sol-Tierra-Luna. */
                eclipseDemoRef={moon.id === 'luna' ? eclipseDemoRef : undefined}
                showOrbits={toggles.orbitas}
                showLabels={toggles.etiquetas}
                isSelected={selectedId === moon.id}
                onSelect={handleSelect}
                register={register}
              />
            ))}
        </CelestialBody>
      ))}

      {/* Planetas enanos: Ceres, Plutón, Eris y Makemake. */}
      {toggles.enanosYLunas &&
        DWARF_PLANETS.map((dwarf) => (
          <CelestialBody
            key={dwarf.id}
            body={dwarf}
            config={config}
            clock={clock}
            showOrbits={toggles.orbitas}
            showLabels={toggles.etiquetas}
            isSelected={selectedId === dwarf.id}
            onSelect={handleSelect}
            register={register}
          />
        ))}

      {/* Geometría de eclipses: cono de umbra + oscurecido del cuerpo
          eclipseado, con banner educativo del HUD (ver EclipseShadows). */}
      {onEclipseEvent && (
        <EclipseShadows registryRef={registryRef} config={config} onEclipseEvent={onEclipseEvent} />
      )}

      {/* Cinturón de Asteroides (2.500 rocas), Cinturón de Kuiper (2.000)
          y el cometa Halley con cola dirigida hacia fuera del Sol. */}
      <AsteroidAndCometSystems
        config={config}
        clock={clock}
        showBeltsAndComets={toggles.cinturones}
        showOrbits={toggles.orbitas}
        showLabels={toggles.etiquetas}
        selectedId={selectedId}
        onSelect={handleSelect}
        register={register}
      />

      {/* Controles de órbita adaptados al modo de escala: en escala real,
          paneo y zoom más lentos porque el universo es 100× más grande. */}
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={scaleMode === 'real' ? 0.35 : 0.55}
        panSpeed={scaleMode === 'real' ? 0.5 : 0.9}
        zoomSpeed={scaleMode === 'real' ? 0.75 : 1.1}
        minDistance={scaleMode === 'real' ? 0.05 : 0.4}
        maxDistance={scaleMode === 'real' ? 300000 : 1400}
        onStart={() => {
          // El niño toma el control: la cámara deja de forzar su posición,
          // pero el objetivo sigue siguiendo al cuerpo seleccionado.
          followingRef.current = false;
        }}
      />

      {/* Post-proceso cinematográfico:
          1. Bloom umbral 1,1 → solo el plasma solar y las atmósferas brillan.
          2. Tone mapping ACES Filmic → colores de cine, sin quemados.
          3. Viñeta suave → enfoca la atención en el centro. */}
      <EffectComposer multisampling={4}>
        <Bloom luminanceThreshold={1.1} mipmapBlur intensity={1.4} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette eskil={false} offset={0.16} darkness={0.82} />
      </EffectComposer>
    </Canvas>
  );
}