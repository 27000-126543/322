import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Tube } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';
import type { Drone, DroneAnomaly } from '../../types';

interface DroneMeshProps {
  drone: Drone;
}

function DroneMesh({ drone }: DroneMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const propellerRefs = useRef<THREE.Mesh[]>([]);

  useFrame((state, delta) => {
    propellerRefs.current.forEach((p) => {
      if (p) p.rotation.y += delta * 25;
    });

    if (groupRef.current) {
      const t = state.clock.elapsedTime;
      groupRef.current.position.y = drone.position[1] + Math.sin(t * 1.5) * 0.15;
    }
  });

  const armLength = 0.4;

  return (
    <group
      ref={groupRef}
      position={[drone.position[0], drone.position[1], drone.position[2]]}
    >
      <mesh castShadow>
        <boxGeometry args={[0.6, 0.15, 0.6]} />
        <meshStandardMaterial color="#2a2a2e" metalness={0.8} roughness={0.3} />
      </mesh>

      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz], i) => (
        <group key={`arm-${i}`}>
          <mesh position={[(sx * armLength) / 2, 0, (sz * armLength) / 2]} rotation={[0, sx * sz > 0 ? Math.PI / 4 : -Math.PI / 4, 0]}>
            <boxGeometry args={[armLength * 0.7, 0.04, 0.04]} />
            <meshStandardMaterial color="#3a3a3e" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh
            ref={(el) => {
              if (el) propellerRefs.current[i] = el;
            }}
            position={[sx * armLength, 0.08, sz * armLength]}
          >
            <cylinderGeometry args={[0.18, 0.18, 0.01, 4]} />
            <meshStandardMaterial color="#555" side={THREE.DoubleSide} transparent opacity={0.85} />
          </mesh>
          <mesh position={[sx * armLength, 0, sz * armLength]}>
            <cylinderGeometry args={[0.04, 0.04, 0.06, 8]} />
            <meshStandardMaterial color="#444" metalness={0.6} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, -0.14, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 0.06, 12]} />
        <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, -0.2, 0]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial
          color="#00e5ff"
          emissive="#00e5ff"
          emissiveIntensity={0.8}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>

      {[-1, 1].map((s, i) => (
        <mesh key={`led-${i}`} position={[s * 0.28, 0.1, 0]}>
          <sphereGeometry args={[0.025, 8, 8]} />
          <meshStandardMaterial
            color={i === 0 ? '#ff3b30' : '#00ff88'}
            emissive={i === 0 ? '#ff3b30' : '#00ff88'}
            emissiveIntensity={1.2}
          />
        </mesh>
      ))}
    </group>
  );
}

interface AnomalyMarkerProps {
  anomaly: DroneAnomaly;
}

function AnomalyMarker({ anomaly }: AnomalyMarkerProps) {
  const sphereRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (sphereRef.current) {
      const pulse = 0.6 + 0.4 * Math.sin(t * 5);
      sphereRef.current.scale.setScalar(1 + pulse * 0.3);
      const mat = sphereRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.5 + pulse * 0.8;
    }
  });

  const typeLabel = anomaly.type === 'gathering' ? '人群聚集' : '可疑物品';
  const typeColor = anomaly.type === 'gathering' ? '#FF9500' : '#FF3B30';
  const timeStr = new Date(anomaly.timestamp).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <group position={[anomaly.position[0], anomaly.position[1] + 0.5, anomaly.position[2]]}>
      <mesh ref={sphereRef}>
        <sphereGeometry args={[0.4, 24, 24]} />
        <meshStandardMaterial
          color={typeColor}
          emissive={typeColor}
          emissiveIntensity={0.8}
          transparent
          opacity={0.7}
        />
      </mesh>
      <mesh>
        <ringGeometry args={[0.5, 0.55, 32]} />
        <meshBasicMaterial color={typeColor} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>

      <Html
        position={[0, 1.2, 0]}
        center
        style={{
          pointerEvents: 'auto',
          userSelect: 'none',
          minWidth: '180px',
        }}
      >
        <div
          style={{
            background: 'rgba(20, 20, 28, 0.95)',
            border: `1px solid ${typeColor}`,
            borderRadius: '8px',
            padding: '8px 12px',
            boxShadow: `0 0 20px ${typeColor}55, 0 4px 12px rgba(0,0,0,0.4)`,
            color: '#fff',
            fontSize: '12px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '6px',
              fontWeight: 700,
              color: typeColor,
            }}
          >
            <span style={{ fontSize: '14px' }}>⚠</span>
            <span>{typeLabel}异常</span>
            <span
              style={{
                marginLeft: 'auto',
                background: typeColor,
                color: '#fff',
                fontSize: '10px',
                padding: '1px 6px',
                borderRadius: '4px',
              }}
            >
              未解决
            </span>
          </div>
          <div style={{ color: '#ddd', fontSize: '11px', lineHeight: 1.5 }}>
            {anomaly.description}
          </div>
          <div
            style={{
              marginTop: '6px',
              paddingTop: '6px',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              color: '#888',
              fontSize: '10px',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>🕐 {timeStr}</span>
            <span>ID: {anomaly.id.slice(-6)}</span>
          </div>
        </div>
      </Html>
    </group>
  );
}

export default function Drones() {
  const drones = useAppStore((s) => s.drones);
  const showDrones = useAppStore((s) => s.showDrones);

  const unresolvedAnomalies = useMemo(
    () => drones.flatMap((d) => d.anomalies.filter((a) => !a.resolved)),
    [drones]
  );

  if (!showDrones) return null;

  return (
    <group name="drones-group">
      {drones.map((drone) => (
        <DroneMesh key={drone.id} drone={drone} />
      ))}
      {unresolvedAnomalies.map((anomaly) => (
        <AnomalyMarker key={anomaly.id} anomaly={anomaly} />
      ))}
    </group>
  );
}
