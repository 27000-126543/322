import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '@/store/useAppStore';
import type { MedicalStation } from '@/types';

function Ambulance({ position }: { position: [number, number, number] }) {
  const lightsRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (lightsRef.current) {
      const t = clock.getElapsedTime();
      const intensity = (Math.sin(t * 6) + 1) * 0.5;
      (lightsRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 1 + intensity * 2;
    }
  });

  return (
    <group position={position}>
      {/* 救护车底盘 */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[2.4, 0.5, 4.8]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* 救护车车厢主体 */}
      <RoundedBox args={[2.1, 1.6, 3.2]} radius={0.12} smoothness={4} position={[0, 1.45, -0.2]} castShadow>
        <meshStandardMaterial color="#ffffff" metalness={0.3} roughness={0.4} />
      </RoundedBox>

      {/* 车厢红十字 */}
      <mesh position={[1.06, 1.5, -0.2]}>
        <planeGeometry args={[0.7, 0.7]} />
        <meshStandardMaterial color="#FF3B30" emissive="#FF2D2D" emissiveIntensity={0.6} transparent opacity={0.95} />
      </mesh>
      <mesh position={[-1.06, 1.5, -0.2]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.7, 0.7]} />
        <meshStandardMaterial color="#FF3B30" emissive="#FF2D2D" emissiveIntensity={0.6} transparent opacity={0.95} />
      </mesh>

      {/* 红十字标志 - 横条 */}
      <mesh position={[1.065, 1.5, -0.2]}>
        <boxGeometry args={[0.02, 0.18, 0.55]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffcccc" emissiveIntensity={0.3} />
      </mesh>
      {/* 红十字标志 - 竖条 */}
      <mesh position={[1.065, 1.5, -0.2]}>
        <boxGeometry args={[0.02, 0.55, 0.18]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffcccc" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[-1.065, 1.5, -0.2]}>
        <boxGeometry args={[0.02, 0.18, 0.55]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffcccc" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[-1.065, 1.5, -0.2]}>
        <boxGeometry args={[0.02, 0.55, 0.18]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffcccc" emissiveIntensity={0.3} />
      </mesh>

      {/* 救护车车头 */}
      <RoundedBox args={[2, 1.4, 1.5]} radius={0.15} smoothness={4} position={[0, 1.3, 2.05]} castShadow>
        <meshStandardMaterial color="#ffffff" metalness={0.3} roughness={0.4} />
      </RoundedBox>

      {/* 车头挡风玻璃 */}
      <mesh position={[0, 1.5, 2.81]}>
        <planeGeometry args={[1.5, 0.9]} />
        <meshStandardMaterial color="#0a1628" emissive="#1a3a5c" emissiveIntensity={0.3} transparent opacity={0.7} metalness={0.9} roughness={0.1} />
      </mesh>

      {/* 车轮 */}
      {[[0.9, 0.35, 1.6], [-0.9, 0.35, 1.6], [0.9, 0.35, -1.6], [-0.9, 0.35, -1.6]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.35, 0.25, 20]} />
          <meshStandardMaterial color="#111111" metalness={0.5} roughness={0.8} />
        </mesh>
      ))}

      {/* 车顶警灯 */}
      <mesh ref={lightsRef} position={[0, 2.45, 0.5]}>
        <boxGeometry args={[1.2, 0.15, 0.4]} />
        <meshStandardMaterial color="#00BFFF" emissive="#00BFFF" emissiveIntensity={2} />
      </mesh>
      <mesh position={[-0.3, 2.45, 0.5]}>
        <boxGeometry args={[0.5, 0.12, 0.35]} />
        <meshStandardMaterial color="#FF3B30" emissive="#FF3B30" emissiveIntensity={2} />
      </mesh>
      <mesh position={[0.3, 2.45, 0.5]}>
        <boxGeometry args={[0.5, 0.12, 0.35]} />
        <meshStandardMaterial color="#00BFFF" emissive="#00BFFF" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

function MedicalStationItem({ station }: { station: MedicalStation }) {
  const indicatorRef = useRef<THREE.Mesh>(null);
  const crossVRef = useRef<THREE.Mesh>(null);
  const crossHRef = useRef<THREE.Mesh>(null);

  const bedOccupancy = station.occupiedBeds / station.totalBeds;
  const hasLowStock = useMemo(() => {
    return station.medicines.some(m => {
      const daysLeft = m.currentStock / m.dailyUsage;
      return daysLeft < m.thresholdDays;
    });
  }, [station.medicines]);

  const lowStockMeds = useMemo(() => {
    return station.medicines.filter(m => {
      const daysLeft = m.currentStock / m.dailyUsage;
      return daysLeft < m.thresholdDays;
    });
  }, [station.medicines]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pulse = (Math.sin(t * 3) + 1) * 0.5;

    if (indicatorRef.current) {
      const mat = indicatorRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.5 + pulse * 2;
    }
    if (crossVRef.current) {
      const mat = crossVRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.8 + pulse * 1.2;
    }
    if (crossHRef.current) {
      const mat = crossHRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.8 + pulse * 1.2;
    }
  });

  const bedColor = bedOccupancy > 0.8 ? '#FF3B30' : bedOccupancy > 0.6 ? '#FFAA00' : '#00FF88';

  return (
    <group position={station.position}>
      {/* 建筑底座平台 */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[11, 0.1, 11]} />
        <meshStandardMaterial color="#1a2332" metalness={0.5} roughness={0.6} />
      </mesh>

      {/* 主体建筑 */}
      <RoundedBox args={[8, 5, 8]} radius={0.3} smoothness={4} position={[0, 2.6, 0]} castShadow>
        <meshStandardMaterial color="#f0f4f8" metalness={0.2} roughness={0.5} />
      </RoundedBox>

      {/* 建筑窗户行 */}
      {[0.6, 2.2, 3.8].map((y, yi) => (
        <group key={yi}>
          {[-2.8, 0, 2.8].map((x, xi) => (
            <group key={xi}>
              <mesh position={[x, y, 4.01]}>
                <planeGeometry args={[1.6, 1]} />
                <meshStandardMaterial color="#00E5FF" emissive="#00B8D4" emissiveIntensity={0.8} transparent opacity={0.7} />
              </mesh>
              <mesh position={[x, y, -4.01]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[1.6, 1]} />
                <meshStandardMaterial color="#00E5FF" emissive="#00B8D4" emissiveIntensity={0.8} transparent opacity={0.7} />
              </mesh>
              <mesh position={[4.01, y, x]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[1.6, 1]} />
                <meshStandardMaterial color="#00E5FF" emissive="#00B8D4" emissiveIntensity={0.8} transparent opacity={0.7} />
              </mesh>
              <mesh position={[-4.01, y, x]} rotation={[0, -Math.PI / 2, 0]}>
                <planeGeometry args={[1.6, 1]} />
                <meshStandardMaterial color="#00E5FF" emissive="#00B8D4" emissiveIntensity={0.8} transparent opacity={0.7} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* 屋顶装饰边框 */}
      <mesh position={[0, 5.2, 0]}>
        <boxGeometry args={[8.4, 0.15, 8.4]} />
        <meshStandardMaterial color="#e8eef4" metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[0, 5.28, 0]}>
        <boxGeometry args={[8.4, 0.02, 8.4]} />
        <meshStandardMaterial color="#00BFFF" emissive="#0091EA" emissiveIntensity={1} />
      </mesh>

      {/* 正面红十字 - 竖条 */}
      <mesh ref={crossVRef} position={[0, 3, 4.06]} castShadow>
        <boxGeometry args={[0.8, 2.8, 0.12]} />
        <meshStandardMaterial color="#FF3B30" emissive="#FF2D2D" emissiveIntensity={1} />
      </mesh>
      {/* 正面红十字 - 横条 */}
      <mesh ref={crossHRef} position={[0, 3, 4.06]} castShadow>
        <boxGeometry args={[2.8, 0.8, 0.12]} />
        <meshStandardMaterial color="#FF3B30" emissive="#FF2D2D" emissiveIntensity={1} />
      </mesh>

      {/* 入口大门 */}
      <mesh position={[0, 1.4, 4.02]}>
        <boxGeometry args={[2.4, 2.8, 0.04]} />
        <meshStandardMaterial color="#0d1b2a" metalness={0.7} roughness={0.3} emissive="#00BFFF" emissiveIntensity={0.2} />
      </mesh>
      {/* 门框发光 */}
      <mesh position={[0, 1.4, 4.04]}>
        <boxGeometry args={[2.6, 3, 0.02]} />
        <meshStandardMaterial color="#00BFFF" emissive="#00BFFF" emissiveIntensity={1.5} transparent opacity={0.5} />
      </mesh>

      {/* 顶部指示灯柱 */}
      <mesh position={[0, 6.5, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 2, 8]} />
        <meshStandardMaterial color="#2a3f5f" metalness={0.9} roughness={0.15} />
      </mesh>
      {/* 发光指示灯 */}
      <mesh ref={indicatorRef} position={[0, 7.6, 0]}>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshStandardMaterial color={hasLowStock ? '#FFAA00' : '#00FF88'} emissive={hasLowStock ? '#FF8800' : '#00CC66'} emissiveIntensity={2} />
      </mesh>

      {/* 救护车 */}
      <Ambulance position={[0, 0, 7.5]} />

      {/* HUD 浮层 */}
      <Html position={[0, 9, 0]} center distanceFactor={12} zIndexRange={[100, 0]}>
        <div
          style={{
            background: 'rgba(10, 22, 40, 0.88)',
            backdropFilter: 'blur(8px)',
            border: `1px solid ${hasLowStock ? '#FFAA00' : '#00BFFF'}`,
            borderRadius: '10px',
            padding: '12px 16px',
            minWidth: '200px',
            boxShadow: hasLowStock
              ? `0 0 24px rgba(255, 170, 0, 0.35)`
              : `0 0 20px rgba(0, 191, 255, 0.25)`,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          <div style={{ color: '#00BFFF', fontSize: '13px', fontWeight: 700, marginBottom: '10px', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#FF3B30' }}>✚</span>
            {station.name}
          </div>

          {/* 床位占用率 */}
          <div style={{ marginBottom: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
              <span style={{ color: '#94a3b8' }}>床位占用</span>
              <span style={{ color: bedColor, fontWeight: 600 }}>
                {Math.round(station.occupiedBeds)}/{station.totalBeds} ({Math.round(bedOccupancy * 100)}%)
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: '6px',
                background: 'rgba(255,255,255,0.08)',
                borderRadius: '3px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${bedOccupancy * 100}%`,
                  background: `linear-gradient(90deg, ${bedColor}, ${bedColor}cc)`,
                  borderRadius: '3px',
                  boxShadow: `0 0 8px ${bedColor}66`,
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>

          {/* 药品库存警告 */}
          {hasLowStock && (
            <div
              style={{
                marginTop: '8px',
                padding: '8px 10px',
                background: 'rgba(255, 170, 0, 0.12)',
                border: '1px solid rgba(255, 170, 0, 0.4)',
                borderRadius: '6px',
                animation: 'blink 1s infinite',
              }}
            >
              <div style={{ color: '#FFAA00', fontSize: '10px', fontWeight: 700, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                ⚠ 药品库存不足
              </div>
              {lowStockMeds.slice(0, 2).map(m => {
                const daysLeft = m.currentStock / m.dailyUsage;
                return (
                  <div key={m.id} style={{ fontSize: '10px', color: '#cbd5e1', marginBottom: '2px', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{m.name}</span>
                    <span style={{ color: daysLeft < 2 ? '#FF3B30' : '#FFAA00', fontWeight: 600 }}>
                      剩{daysLeft.toFixed(1)}天
                    </span>
                  </div>
                );
              })}
              {lowStockMeds.length > 2 && (
                <div style={{ fontSize: '10px', color: '#94a3b8', textAlign: 'center', marginTop: '2px' }}>
                  还有 {lowStockMeds.length - 2} 种...
                </div>
              )}
            </div>
          )}

          {/* 指示灯状态 */}
          <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: '#94a3b8', fontSize: '10px' }}>运行状态</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <div
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: hasLowStock ? '#FFAA00' : '#00FF88',
                  boxShadow: `0 0 6px ${hasLowStock ? '#FF8800' : '#00FF88'}`,
                }}
              />
              <span style={{ color: hasLowStock ? '#FFAA00' : '#00FF88', fontSize: '10px', fontWeight: 600 }}>
                {hasLowStock ? '物资预警' : '正常运行'}
              </span>
            </div>
          </div>
        </div>
      </Html>
    </group>
  );
}

export default function MedicalStations() {
  const medicalStations = useAppStore(s => s.medicalStations);

  return (
    <group>
      {medicalStations.map(station => (
        <MedicalStationItem key={station.id} station={station} />
      ))}
    </group>
  );
}
