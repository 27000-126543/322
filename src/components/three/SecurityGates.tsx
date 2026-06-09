import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '@/store/useAppStore';
import type { SecurityGate } from '@/types';

const statusColors: Record<SecurityGate['status'], { main: string; emissive: string }> = {
  normal: { main: '#00FF88', emissive: '#00FF88' },
  warning: { main: '#FFAA00', emissive: '#FF8800' },
  critical: { main: '#FF3B30', emissive: '#FF2D2D' },
};

function SecurityGateItem({ gate }: { gate: SecurityGate }) {
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const slidingDoorRef = useRef<THREE.Mesh>(null);
  const queueCount = Math.round(gate.queueCount);
  const colors = statusColors[gate.status];

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(() => {
    if (slidingDoorRef.current) {
      slidingDoorRef.current.position.x = gate.backupChannelProgress * 3.5;
    }

    if (instancedRef.current) {
      const maxInstances = 150;
      const cols = 5;
      for (let i = 0; i < maxInstances; i++) {
        if (i < queueCount) {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const offsetX = (col - 2) * 0.7;
          const offsetZ = -row * 0.8 - 2;
          const sway = Math.sin(Date.now() * 0.002 + i) * 0.05;
          dummy.position.set(offsetX, 0.5, offsetZ + sway);
          dummy.rotation.y = Math.sin(Date.now() * 0.001 + i * 0.5) * 0.1;
          dummy.updateMatrix();
          instancedRef.current.setMatrixAt(i, dummy.matrix);
          instancedRef.current.setColorAt(i, new THREE.Color(i % 3 === 0 ? '#4FC3F7' : '#81D4FA'));
        } else {
          dummy.position.set(0, -100, 0);
          dummy.updateMatrix();
          instancedRef.current.setMatrixAt(i, dummy.matrix);
        }
      }
      instancedRef.current.instanceMatrix.needsUpdate = true;
      if (instancedRef.current.instanceColor) {
        instancedRef.current.instanceColor.needsUpdate = true;
      }
    }
  });

  return (
    <group position={gate.position} rotation={[0, gate.rotation, 0]}>
      {/* 左侧岗亭 */}
      <RoundedBox args={[2.5, 2.8, 3]} radius={0.2} smoothness={4} position={[-3.5, 1.4, 0]} castShadow>
        <meshStandardMaterial color="#1a2332" metalness={0.6} roughness={0.3} emissive="#0a1628" emissiveIntensity={0.5} />
      </RoundedBox>
      {/* 岗亭窗户 */}
      <mesh position={[-3.5, 1.6, 1.51]}>
        <planeGeometry args={[1.8, 1.2]} />
        <meshStandardMaterial color="#00E5FF" emissive="#00B8D4" emissiveIntensity={1.2} transparent opacity={0.7} />
      </mesh>
      <mesh position={[-3.5, 1.6, -1.51]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.8, 1.2]} />
        <meshStandardMaterial color="#00E5FF" emissive="#00B8D4" emissiveIntensity={1.2} transparent opacity={0.7} />
      </mesh>

      {/* 右侧岗亭 */}
      <RoundedBox args={[2.5, 2.8, 3]} radius={0.2} smoothness={4} position={[3.5, 1.4, 0]} castShadow>
        <meshStandardMaterial color="#1a2332" metalness={0.6} roughness={0.3} emissive="#0a1628" emissiveIntensity={0.5} />
      </RoundedBox>
      <mesh position={[3.5, 1.6, 1.51]}>
        <planeGeometry args={[1.8, 1.2]} />
        <meshStandardMaterial color="#00E5FF" emissive="#00B8D4" emissiveIntensity={1.2} transparent opacity={0.7} />
      </mesh>
      <mesh position={[3.5, 1.6, -1.51]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.8, 1.2]} />
        <meshStandardMaterial color="#00E5FF" emissive="#00B8D4" emissiveIntensity={1.2} transparent opacity={0.7} />
      </mesh>

      {/* 雨棚 */}
      <RoundedBox args={[10, 0.3, 6]} radius={0.15} smoothness={4} position={[0, 4.2, 0]} castShadow>
        <meshStandardMaterial color="#0d1b2a" metalness={0.8} roughness={0.2} emissive="#1a3a5c" emissiveIntensity={0.3} />
      </RoundedBox>
      {/* 雨棚发光边缘 */}
      <mesh position={[0, 4.05, 3.02]}>
        <boxGeometry args={[10, 0.05, 0.02]} />
        <meshStandardMaterial color={colors.main} emissive={colors.emissive} emissiveIntensity={2} />
      </mesh>
      <mesh position={[0, 4.05, -3.02]}>
        <boxGeometry args={[10, 0.05, 0.02]} />
        <meshStandardMaterial color={colors.main} emissive={colors.emissive} emissiveIntensity={2} />
      </mesh>

      {/* 雨棚支撑柱 */}
      {[[-4.7, 2.1, 2.8], [4.7, 2.1, 2.8], [-4.7, 2.1, -2.8], [4.7, 2.1, -2.8]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} castShadow>
          <cylinderGeometry args={[0.12, 0.12, 4.2, 8]} />
          <meshStandardMaterial color="#2a3f5f" metalness={0.9} roughness={0.15} />
        </mesh>
      ))}

      {/* 主通道地面 */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[3, 0.04, 6]} />
        <meshStandardMaterial color={colors.main} emissive={colors.emissive} emissiveIntensity={0.8} transparent opacity={0.6} />
      </mesh>
      {/* 主通道边框灯带 */}
      <mesh position={[0, 0.05, 3.01]}>
        <boxGeometry args={[3, 0.03, 0.02]} />
        <meshStandardMaterial color={colors.main} emissive={colors.emissive} emissiveIntensity={2.5} />
      </mesh>
      <mesh position={[0, 0.05, -3.01]}>
        <boxGeometry args={[3, 0.03, 0.02]} />
        <meshStandardMaterial color={colors.main} emissive={colors.emissive} emissiveIntensity={2.5} />
      </mesh>

      {/* 排队人群 InstancedMesh */}
      <instancedMesh ref={instancedRef} args={[undefined, undefined, 150]} castShadow>
        <capsuleGeometry args={[0.18, 0.45, 4, 8]} />
        <meshStandardMaterial metalness={0.2} roughness={0.6} />
      </instancedMesh>

      {/* 备用通道 */}
      <group position={[5, 0, 0]}>
        {/* 备用通道地面 */}
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[3, 0.04, 6]} />
          <meshStandardMaterial
            color={gate.backupChannelProgress > 0.01 ? '#00BFFF' : '#334155'}
            emissive={gate.backupChannelProgress > 0.01 ? '#0091EA' : '#1e293b'}
            emissiveIntensity={gate.backupChannelProgress > 0.01 ? 0.6 : 0.2}
            transparent
            opacity={0.5}
          />
        </mesh>

        {/* 滑动门 - 左半 */}
        <mesh ref={slidingDoorRef} position={[-1.75, 1.5, 0]} castShadow>
          <boxGeometry args={[3.2, 3, 0.2]} />
          <meshStandardMaterial
            color="#1a2332"
            metalness={0.7}
            roughness={0.25}
            emissive={gate.backupChannelProgress > 0.01 ? '#00BFFF' : '#0a1628'}
            emissiveIntensity={gate.backupChannelProgress > 0.01 ? 0.4 : 0.3}
          />
        </mesh>
        {/* 滑动门 - 右半 */}
        <mesh position={[1.75 - gate.backupChannelProgress * 3.5, 1.5, 0]} castShadow>
          <boxGeometry args={[3.2, 3, 0.2]} />
          <meshStandardMaterial
            color="#1a2332"
            metalness={0.7}
            roughness={0.25}
            emissive={gate.backupChannelProgress > 0.01 ? '#00BFFF' : '#0a1628'}
            emissiveIntensity={gate.backupChannelProgress > 0.01 ? 0.4 : 0.3}
          />
        </mesh>

        {/* 备用通道指示灯 */}
        <mesh position={[-3.2, 3.8, 0]}>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshStandardMaterial
            color={gate.backupChannelOpen ? '#00FF88' : '#666'}
            emissive={gate.backupChannelOpen ? '#00FF88' : '#333'}
            emissiveIntensity={gate.backupChannelOpen ? 3 : 0.5}
          />
        </mesh>
      </group>

      {/* HUD 浮层 */}
      <Html position={[0, 5.5, 0]} center distanceFactor={10} zIndexRange={[100, 0]}>
        <div
          style={{
            background: 'rgba(10, 22, 40, 0.85)',
            backdropFilter: 'blur(8px)',
            border: `1px solid ${colors.main}`,
            borderRadius: '8px',
            padding: '10px 14px',
            minWidth: '160px',
            boxShadow: `0 0 20px ${colors.emissive}44`,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          <div style={{ color: colors.main, fontSize: '13px', fontWeight: 700, marginBottom: '6px', letterSpacing: '0.5px' }}>
            {gate.name}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px' }}>
            <span style={{ color: '#94a3b8' }}>排队人数</span>
            <span style={{ color: queueCount > 80 ? '#FF3B30' : queueCount > 50 ? '#FFAA00' : '#00FF88', fontWeight: 600 }}>
              {queueCount}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px' }}>
            <span style={{ color: '#94a3b8' }}>通过速率</span>
            <span style={{ color: '#4FC3F7', fontWeight: 600 }}>{gate.passRate.toFixed(1)} 人/min</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', marginTop: '6px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <span style={{ color: '#94a3b8' }}>状态</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: colors.main,
                  boxShadow: `0 0 8px ${colors.emissive}`,
                  animation: 'pulse 1.5s infinite',
                }}
              />
              <span style={{ color: colors.main, fontWeight: 600, fontSize: '10px' }}>
                {gate.status === 'normal' ? '正常' : gate.status === 'warning' ? '预警' : '紧急'}
              </span>
            </div>
          </div>
          {gate.backupChannelOpen && (
            <div style={{ marginTop: '5px', padding: '3px 6px', background: 'rgba(0, 191, 255, 0.15)', borderRadius: '4px', textAlign: 'center' }}>
              <span style={{ color: '#00BFFF', fontSize: '10px', fontWeight: 600 }}>备用通道已启用</span>
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}

export default function SecurityGates() {
  const securityGates = useAppStore(s => s.securityGates);

  return (
    <group>
      {securityGates.map(gate => (
        <SecurityGateItem key={gate.id} gate={gate} />
      ))}
    </group>
  );
}
