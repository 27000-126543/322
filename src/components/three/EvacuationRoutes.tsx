import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';

interface RouteTubeProps {
  points: [number, number, number][];
  color: string;
  emissiveColor: string;
}

function RouteTube({ points, color, emissiveColor }: RouteTubeProps) {
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const arrowGroupRef = useRef<THREE.Group>(null);

  const curve = useMemo(() => {
    const vec3Points = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    return new THREE.CatmullRomCurve3(vec3Points, false, 'catmullrom', 0.5);
  }, [points]);

  const tubeGeometry = useMemo(() => {
    return new THREE.TubeGeometry(curve, 120, 0.15, 12, false);
  }, [curve]);

  const arrowPositions = useMemo(() => {
    const positions: { pos: THREE.Vector3; tangent: THREE.Vector3 }[] = [];
    const count = Math.max(8, Math.floor(curve.getLength() / 3));
    for (let i = 0; i < count; i++) {
      const t = i / count;
      positions.push({
        pos: curve.getPointAt(t),
        tangent: curve.getTangentAt(t).normalize(),
      });
    }
    return positions;
  }, [curve]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (materialRef.current) {
      materialRef.current.emissiveIntensity = 0.5 + 0.3 * Math.sin(t * 3);
    }
    if (arrowGroupRef.current) {
      const offset = (t * 0.15) % 1;
      arrowGroupRef.current.children.forEach((child, i) => {
        const baseT = i / arrowPositions.length;
        const animatedT = (baseT + offset) % 1;
        const pos = curve.getPointAt(animatedT);
        const tangent = curve.getTangentAt(animatedT).normalize();
        child.position.set(pos.x, pos.y + 0.12, pos.z);
        const angle = Math.atan2(tangent.x, tangent.z);
        child.rotation.set(0, angle, 0);
        const mesh = child.children[0] as THREE.Mesh;
        if (mesh) {
          const mat = mesh.material as THREE.MeshBasicMaterial;
          mat.opacity = 0.5 + 0.5 * Math.abs(Math.sin(t * 4 + i * 0.5));
        }
      });
    }
  });

  return (
    <group>
      <mesh geometry={tubeGeometry}>
        <meshStandardMaterial
          ref={materialRef}
          color={color}
          emissive={emissiveColor}
          emissiveIntensity={0.6}
          transparent
          opacity={0.7}
          side={THREE.DoubleSide}
          roughness={0.3}
        />
      </mesh>

      <mesh geometry={tubeGeometry}>
        <meshBasicMaterial color={emissiveColor} transparent opacity={0.2} side={THREE.BackSide} />
      </mesh>

      <group ref={arrowGroupRef}>
        {arrowPositions.map((_, i) => (
          <group key={i}>
            <mesh>
              <coneGeometry args={[0.12, 0.25, 4]} />
              <meshBasicMaterial color="#fff" transparent opacity={0.9} />
            </mesh>
            <mesh position={[0, -0.08, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.12, 8]} />
              <meshBasicMaterial color="#fff" transparent opacity={0.9} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function StartMarker({ position, color, label }: { position: [number, number, number]; color: string; label: string }) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ringRef.current) {
      const s = 1 + 0.3 * Math.sin(t * 4);
      ringRef.current.scale.setScalar(s);
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.7 - 0.4 * Math.abs(Math.sin(t * 4));
    }
  });

  return (
    <group position={[position[0], position[1] + 0.1, position[2]]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.02, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.8}
          transparent
          opacity={0.6}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.7, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default function EvacuationRoutes() {
  const evacuation = useAppStore((s) => s.evacuation);

  if (!evacuation.active) return null;

  return (
    <group name="evacuation-group">
      {evacuation.escapeRoutes.map((route, i) => (
        <group key={`escape-${i}`}>
          <RouteTube
            points={route}
            color="#00C853"
            emissiveColor="#00FF88"
          />
          <StartMarker position={route[0]} color="#00FF88" label={`逃生出口${i + 1}`} />
        </group>
      ))}

      {evacuation.rescueRoutes.map((route, i) => (
        <group key={`rescue-${i}`}>
          <RouteTube
            points={route}
            color="#1565C0"
            emissiveColor="#2196F3"
          />
          <StartMarker position={route[0]} color="#2196F3" label={`救援通道${i + 1}`} />
        </group>
      ))}
    </group>
  );
}
