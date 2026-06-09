import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';
import type { Volunteer } from '../../types';

interface VolunteerMeshProps {
  volunteer: Volunteer;
}

function VolunteerMesh({ volunteer }: VolunteerMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyMaterialRef = useRef<THREE.MeshStandardMaterial>(null);
  const vestMaterialRef = useRef<THREE.MeshStandardMaterial>(null);
  const floatOffset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.position.y = volunteer.currentLocation[1] + Math.sin(t * 2 + floatOffset) * 0.08;
    }

    if (volunteer.inRestrictedZone) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 6);
      const red = new THREE.Color(1, 0.1 * pulse + 0.1, 0.1 * pulse + 0.1);
      if (bodyMaterialRef.current) bodyMaterialRef.current.color.copy(red);
      if (vestMaterialRef.current) vestMaterialRef.current.color.copy(red);
      if (bodyMaterialRef.current) bodyMaterialRef.current.emissive = new THREE.Color(1, 0, 0).multiplyScalar(pulse * 0.4);
      if (vestMaterialRef.current) vestMaterialRef.current.emissive = new THREE.Color(1, 0, 0).multiplyScalar(pulse * 0.4);
    }
  });

  const normalBlue = new THREE.Color(0.18, 0.45, 0.85);
  const vestBlue = new THREE.Color(0.1, 0.4, 0.8);

  return (
    <group
      ref={groupRef}
      position={[volunteer.currentLocation[0], volunteer.currentLocation[1], volunteer.currentLocation[2]]}
    >
      <mesh position={[0, 0.85, 0]}>
        <capsuleGeometry args={[0.12, 0.6, 8, 16]} />
        <meshStandardMaterial
          ref={bodyMaterialRef}
          color={normalBlue}
          emissive={normalBlue}
          emissiveIntensity={0.08}
          roughness={0.7}
        />
      </mesh>

      <mesh position={[0, 0.9, 0]}>
        <capsuleGeometry args={[0.16, 0.35, 8, 16]} />
        <meshStandardMaterial
          ref={vestMaterialRef}
          color={vestBlue}
          emissive={vestBlue}
          emissiveIntensity={0.15}
          roughness={0.5}
        />
      </mesh>

      <mesh position={[0, 1.35, 0]}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial color="#f5d0a9" roughness={0.8} />
      </mesh>

      <group position={[0, 1.45, 0]}>
        <mesh position={[-0.12, 0, 0]}>
          <sphereGeometry args={[0.025, 8, 8]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0.12, 0, 0]}>
          <sphereGeometry args={[0.025, 8, 8]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      </group>

      <Html
        position={[0, 1.8, 0]}
        center
        style={{
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        <div
          style={{
            background: volunteer.inRestrictedZone
              ? 'linear-gradient(135deg, rgba(255,59,48,0.95), rgba(255,107,107,0.95))'
              : 'linear-gradient(135deg, rgba(0,122,255,0.95), rgba(10,132,255,0.95))',
            color: '#fff',
            padding: '4px 10px',
            borderRadius: '6px',
            fontSize: '11px',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            boxShadow: volunteer.inRestrictedZone
              ? '0 0 12px rgba(255,59,48,0.6)'
              : '0 0 12px rgba(0,122,255,0.5)',
            border: '1px solid rgba(255,255,255,0.3)',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {volunteer.inRestrictedZone && <span style={{ color: '#FFD500' }}>⚠</span>}
            <span>{volunteer.name}</span>
          </div>
          <div style={{ fontSize: '9px', opacity: 0.9, marginTop: '1px' }}>{volunteer.position}</div>
        </div>
      </Html>
    </group>
  );
}

export default function Volunteers() {
  const volunteers = useAppStore((s) => s.volunteers);
  const showVolunteers = useAppStore((s) => s.showVolunteers);

  if (!showVolunteers) return null;

  return (
    <group name="volunteers-group">
      {volunteers.map((vol) => (
        <VolunteerMesh key={vol.id} volunteer={vol} />
      ))}
    </group>
  );
}
