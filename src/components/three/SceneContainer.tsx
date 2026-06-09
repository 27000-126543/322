import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';
import type { CameraTarget } from '../../types';
import Ground from './Ground';
import RoadNetwork from './RoadNetwork';
import Lights from './Lights';
import MainStage from './MainStage';
import Warehouse from './Warehouse';
import CommandCenter from './CommandCenter';
import SecurityGates from './SecurityGates';
import MedicalStations from './MedicalStations';
import CrowdHeatmap from './CrowdHeatmap';
import Volunteers from './Volunteers';
import Drones from './Drones';
import EvacuationRoutes from './EvacuationRoutes';
import TrafficBlocks from './TrafficBlocks';

const CAMERA_PRESETS: Record<
  CameraTarget,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  overview: { position: [70, 55, 70], target: [0, 0, 0] },
  stage: { position: [25, 22, 35], target: [0, 3, 0] },
  gates: { position: [0, 28, 55], target: [0, 0, 35] },
  medical: { position: [45, 35, 45], target: [25, 0, 25] },
  crowd: { position: [0, 40, 35], target: [0, 0, 15] },
  traffic: { position: [0, 35, -55], target: [0, 0, 0] },
};

const LERP_SPEED = 1.8;

interface CameraRigProps {
  controlsRef: React.RefObject<typeof OrbitControls.prototype>;
}

function CameraRig({ controlsRef }: CameraRigProps) {
  const cameraTarget = useAppStore((s) => s.cameraTarget);
  const updateSimulation = useAppStore((s) => s.updateSimulation);
  const { camera } = useThree();

  const targetPos = useMemo(
    () => new THREE.Vector3(...CAMERA_PRESETS[cameraTarget].position),
    [cameraTarget]
  );
  const targetLook = useMemo(
    () => new THREE.Vector3(...CAMERA_PRESETS[cameraTarget].target),
    [cameraTarget]
  );

  const lastFrameTime = useRef(performance.now());

  useFrame(() => {
    const now = performance.now();
    const deltaMs = now - lastFrameTime.current;
    lastFrameTime.current = now;

    updateSimulation(deltaMs);

    const t = Math.min(1, LERP_SPEED * (deltaMs / 1000));
    camera.position.lerp(targetPos, t);

    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLook, t);
      controlsRef.current.update();
    }
  });

  return null;
}

function SceneContent() {
  const controlsRef = useRef<typeof OrbitControls.prototype>(null);

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        minDistance={15}
        maxDistance={140}
        maxPolarAngle={Math.PI / 2.15}
        minPolarAngle={Math.PI / 8}
        enablePan
        panSpeed={0.8}
        rotateSpeed={0.6}
        zoomSpeed={0.9}
      />

      <CameraRig controlsRef={controlsRef} />

      <Lights />
      <Ground />
      <RoadNetwork />
      <MainStage />
      <Warehouse />
      <CommandCenter />
      <SecurityGates />
      <MedicalStations />
      <CrowdHeatmap />
      <Volunteers />
      <Drones />
      <EvacuationRoutes />
      <TrafficBlocks />

      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom
          intensity={0.85}
          luminanceThreshold={0.18}
          luminanceSmoothing={0.9}
          mipmapBlur
          radius={0.7}
        />
      </EffectComposer>

      <fog attach="fog" args={['#05101a', 90, 180]} />
      <color attach="background" args={['#030810']} />
    </>
  );
}

export default function SceneContainer() {
  return (
    <div className="w-full h-full relative">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          position: CAMERA_PRESETS.overview.position,
          fov: 50,
          near: 0.1,
          far: 500,
        }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
          powerPreference: 'high-performance',
        }}
      >
        <SceneContent />
      </Canvas>

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 40%, rgba(3,8,16,0.4) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-24"
        style={{
          background:
            'linear-gradient(to bottom, rgba(3,8,16,0.6), transparent)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
        style={{
          background:
            'linear-gradient(to top, rgba(3,8,16,0.5), transparent)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-20"
        style={{
          background:
            'linear-gradient(to right, rgba(3,8,16,0.5), transparent)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-20"
        style={{
          background:
            'linear-gradient(to left, rgba(3,8,16,0.5), transparent)',
        }}
      />
    </div>
  );
}
