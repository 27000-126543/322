import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { XCircle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { RoadSegment, TrafficControl } from '../../types';

interface RoadBarrierProps {
  segment: RoadSegment;
}

function RoadBarrier({ segment }: RoadBarrierProps) {
  const barrierMaterialRef = useRef<THREE.MeshStandardMaterial>(null);
  const tapeRef = useRef<THREE.Mesh>(null);

  const direction = useMemo(() => {
    const s = new THREE.Vector3(...segment.start);
    const e = new THREE.Vector3(...segment.end);
    return e.clone().sub(s).normalize();
  }, [segment]);

  const midPoint = useMemo(() => {
    return [
      (segment.start[0] + segment.end[0]) / 2,
      (segment.start[1] + segment.end[1]) / 2,
      (segment.start[2] + segment.end[2]) / 2,
    ] as [number, number, number];
  }, [segment]);

  const length = useMemo(() => {
    const s = new THREE.Vector3(...segment.start);
    const e = new THREE.Vector3(...segment.end);
    return e.distanceTo(s);
  }, [segment]);

  const yawAngle = useMemo(() => {
    return Math.atan2(direction.x, direction.z);
  }, [direction]);

  const barrierCount = Math.max(2, Math.floor(length / 2.5));

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (barrierMaterialRef.current) {
      const pulse = 0.6 + 0.4 * Math.sin(t * 4);
      barrierMaterialRef.current.emissiveIntensity = 0.4 + pulse * 0.5;
    }
    if (tapeRef.current) {
      const mat = tapeRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.3 + 0.3 * Math.sin(t * 5);
    }
  });

  return (
    <group position={midPoint} rotation={[0, yawAngle, 0]}>
      {Array.from({ length: barrierCount }).map((_, i) => {
        const z = (i - (barrierCount - 1) / 2) * (length / barrierCount);
        return (
          <group key={`barrier-${i}`} position={[0, 0, z]}>
            <mesh position={[-segment.width / 2 - 0.3, 0.4, 0]} castShadow>
              <boxGeometry args={[0.2, 0.8, 0.15]} />
              <meshStandardMaterial ref={i === 0 ? barrierMaterialRef : undefined} color="#FF3B30" emissive="#FF3B30" emissiveIntensity={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[segment.width / 2 + 0.3, 0.4, 0]} castShadow>
              <boxGeometry args={[0.2, 0.8, 0.15]} />
              <meshStandardMaterial color="#FF3B30" emissive="#FF3B30" emissiveIntensity={0.6} roughness={0.4} />
            </mesh>

            {[0.6, 0.3, 0.0].map((y, yi) => (
              <mesh key={`bar-${yi}`} position={[0, y, 0]} ref={yi === 0 ? tapeRef : undefined}>
                <boxGeometry args={[segment.width + 0.8, 0.06, 0.08]} />
                <meshStandardMaterial
                  color="#FFD500"
                  emissive="#FFD500"
                  emissiveIntensity={0.4}
                  roughness={0.3}
                />
              </mesh>
            ))}

            {Array.from({ length: 6 }).map((_, si) => (
              <mesh
                key={`strip-${si}`}
                position={[
                  -segment.width / 2 - 0.05 + (si * (segment.width + 0.1)) / 5,
                  0.6,
                  0,
                ]}
              >
                <boxGeometry args={[0.15, 0.06, 0.1]} />
                <meshStandardMaterial color="#222" roughness={0.5} />
              </mesh>
            ))}
          </group>
        );
      })}

      {Array.from({ length: barrierCount - 1 }).map((_, i) => {
        const z1 = (i - (barrierCount - 1) / 2) * (length / barrierCount);
        const z2 = (i + 1 - (barrierCount - 1) / 2) * (length / barrierCount);
        const segLen = z2 - z1;
        return (
          <group key={`connect-${i}`}>
            <mesh position={[0, 1.0, (z1 + z2) / 2]}>
              <boxGeometry args={[segment.width + 0.6, 0.08, segLen * 0.85]} />
              <meshStandardMaterial
                color="#FF9500"
                emissive="#FF9500"
                emissiveIntensity={0.35}
                transparent
                opacity={0.6}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

interface DetourPathProps {
  path: [number, number, number][];
}

function DetourPath({ path }: DetourPathProps) {
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const arrowGroupRef = useRef<THREE.Group>(null);

  const curve = useMemo(() => {
    const vec3Points = path.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    return new THREE.CatmullRomCurve3(vec3Points, false, 'catmullrom', 0.5);
  }, [path]);

  const tubeGeometry = useMemo(() => {
    return new THREE.TubeGeometry(curve, 120, 0.18, 10, false);
  }, [curve]);

  const arrowCount = useMemo(() => Math.max(10, Math.floor(curve.getLength() / 2.5)), [curve]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (materialRef.current) {
      materialRef.current.emissiveIntensity = 0.5 + 0.3 * Math.sin(t * 3);
    }
    if (arrowGroupRef.current) {
      const offset = (t * 0.12) % 1;
      arrowGroupRef.current.children.forEach((child, i) => {
        const baseT = i / arrowCount;
        const animatedT = (baseT + offset) % 1;
        const pos = curve.getPointAt(animatedT);
        const tangent = curve.getTangentAt(animatedT).normalize();
        child.position.set(pos.x, pos.y + 0.15, pos.z);
        const angle = Math.atan2(tangent.x, tangent.z);
        child.rotation.set(0, angle, 0);
      });
    }
  });

  return (
    <group>
      <mesh geometry={tubeGeometry}>
        <meshStandardMaterial
          ref={materialRef}
          color="#FFD500"
          emissive="#FFD500"
          emissiveIntensity={0.6}
          transparent
          opacity={0.75}
          side={THREE.DoubleSide}
          roughness={0.3}
        />
      </mesh>

      <group ref={arrowGroupRef}>
        {Array.from({ length: arrowCount }).map((_, i) => (
          <group key={i}>
            <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.18, 0.35, 3]} />
              <meshBasicMaterial color="#FF6B00" transparent opacity={0.95} />
            </mesh>
            <mesh position={[0, 0, -0.15]} rotation={[-Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.2, 6]} />
              <meshBasicMaterial color="#FF6B00" transparent opacity={0.95} />
            </mesh>
          </group>
        ))}
      </group>

      {[0, curve.getLength()].map((_, i) => {
        const t = i === 0 ? 0 : 1;
        const p = curve.getPointAt(t);
        const tangent = curve.getTangentAt(t).normalize();
        const angle = Math.atan2(tangent.x, tangent.z);
        return (
          <group key={`sign-${i}`} position={[p.x, p.y + 0.6, p.z]} rotation={[0, angle, 0]}>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.9, 0.5, 0.04]} />
              <meshStandardMaterial color="#FFD500" emissive="#FFD500" emissiveIntensity={0.3} roughness={0.4} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

interface PendingTagProps {
  segment: RoadSegment;
  status: TrafficControl['status'];
  name: string;
}

function PendingTag({ segment, status, name }: PendingTagProps) {
  const midPoint: [number, number, number] = [
    (segment.start[0] + segment.end[0]) / 2,
    0.05,
    (segment.start[2] + segment.end[2]) / 2,
  ];

  const direction = useMemo(() => {
    const s = new THREE.Vector3(...segment.start);
    const e = new THREE.Vector3(...segment.end);
    return e.clone().sub(s).normalize();
  }, [segment]);

  const length = useMemo(() => {
    const s = new THREE.Vector3(...segment.start);
    const e = new THREE.Vector3(...segment.end);
    return e.distanceTo(s);
  }, [segment]);

  const yawAngle = Math.atan2(direction.x, direction.z);

  const statusMap: Record<TrafficControl['status'], { label: string; color: string; bg: string }> = {
    draft: { label: '草稿', color: '#8E8E93', bg: 'rgba(142,142,147,0.25)' },
    pending_traffic: { label: '待交管审批', color: '#FF9500', bg: 'rgba(255,149,0,0.22)' },
    pending_police: { label: '待公安会签', color: '#FF9500', bg: 'rgba(255,149,0,0.22)' },
    pending_gov: { label: '待政府审批', color: '#FF9500', bg: 'rgba(255,149,0,0.22)' },
    active: { label: '已实施', color: '#FF3B30', bg: 'rgba(255,59,48,0.25)' },
    closed: { label: '已关闭', color: '#8E8E93', bg: 'rgba(142,142,147,0.25)' },
    rejected: { label: '已拒绝', color: '#FF3B30', bg: 'rgba(255,59,48,0.2)' },
  };

  const info = statusMap[status];
  const isRejected = status === 'rejected';

  return (
    <group position={midPoint} rotation={[0, yawAngle, 0]}>
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[segment.width + 0.4, 0.02, length]} />
        <meshStandardMaterial
          color={isRejected ? '#FF3B30' : '#6c6c70'}
          transparent
          opacity={isRejected ? 0.18 : 0.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      <Html
        position={[0, 0.6, 0]}
        center
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        <div
          style={{
            background: info.bg,
            backdropFilter: 'blur(8px)',
            border: `1px solid ${info.color}88`,
            borderRadius: '6px',
            padding: '5px 10px',
            color: info.color,
            fontSize: '11px',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            boxShadow: `0 0 10px ${info.color}33`,
          }}
        >
          <div style={{ opacity: 0.85, fontSize: '10px', marginBottom: '2px' }}>{name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {isRejected ? (
              <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                <XCircle size={12} style={{ verticalAlign: 'middle' }} />
              </span>
            ) : (
              <span>🔒</span>
            )}
            {info.label}
          </div>
          {isRejected && (
            <div style={{ opacity: 0.75, fontSize: '10px', marginTop: '3px' }}>📝 点击查看详情</div>
          )}
        </div>
      </Html>
    </group>
  );
}

export default function TrafficBlocks() {
  const trafficControls = useAppStore((s) => s.trafficControls);

  return (
    <group name="traffic-blocks-group">
      {trafficControls.map((tc) => (
        <group key={tc.id}>
          {tc.status === 'active' ? (
            <>
              {tc.roadSegments.map((seg) => (
                <RoadBarrier key={seg.id} segment={seg} />
              ))}
              {tc.detourPath.length > 1 && (
                <DetourPath path={tc.detourPath} />
              )}
            </>
          ) : (
            tc.roadSegments.map((seg) => (
              <PendingTag key={seg.id} segment={seg} status={tc.status} name={tc.name} />
            ))
          )}
        </group>
      ))}
    </group>
  );
}
