import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshDistortMaterial, Float } from '@react-three/drei'
import * as THREE from 'three'

export default function MainStage() {
  const screenRef = useRef<THREE.Mesh>(null)
  const neonEdgeRef = useRef<THREE.MeshStandardMaterial>(null)

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    if (neonEdgeRef.current) {
      neonEdgeRef.current.emissiveIntensity = 0.8 + Math.sin(t * 2) * 0.4
    }
  })

  return (
    <group position={[0, 0, 0]}>
      {/* 舞台台面 */}
      <mesh position={[0, 0.3, 0]} receiveShadow castShadow>
        <boxGeometry args={[22, 0.6, 14]} />
        <meshStandardMaterial color="#0a1628" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* 舞台边缘霓虹条 - 前 */}
      <mesh position={[0, 0.65, 7.05]}>
        <boxGeometry args={[22, 0.1, 0.1]} />
        <meshStandardMaterial
          ref={neonEdgeRef}
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={1}
        />
      </mesh>
      {/* 舞台边缘霓虹条 - 后 */}
      <mesh position={[0, 0.65, -7.05]}>
        <boxGeometry args={[22, 0.1, 0.1]} />
        <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={1} />
      </mesh>
      {/* 舞台边缘霓虹条 - 左 */}
      <mesh position={[-11.05, 0.65, 0]}>
        <boxGeometry args={[0.1, 0.1, 14]} />
        <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={1} />
      </mesh>
      {/* 舞台边缘霓虹条 - 右 */}
      <mesh position={[11.05, 0.65, 0]}>
        <boxGeometry args={[0.1, 0.1, 14]} />
        <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={1} />
      </mesh>

      {/* 台阶 */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.15 + i * 0.15, 7.8 + i * 0.8]} receiveShadow>
          <boxGeometry args={[12, 0.3, 1.2]} />
          <meshStandardMaterial color="#1a2a4a" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}

      {/* 背景大屏 */}
      <group position={[0, 5, -6.5]}>
        <mesh ref={screenRef}>
          <planeGeometry args={[18, 9]} />
          <MeshDistortMaterial
            color="#001833"
            emissive="#004466"
            emissiveIntensity={0.6}
            distort={0.15}
            speed={1.5}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>
        {/* 大屏边框 */}
        <mesh position={[0, 0, -0.1]}>
          <boxGeometry args={[18.6, 9.6, 0.3]} />
          <meshStandardMaterial
            color="#0a1628"
            emissive="#003366"
            emissiveIntensity={0.3}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        {/* 大屏扫描线 */}
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[0, 4 - i * 1.1, 0.01]}>
            <planeGeometry args={[17.5, 0.02]} />
            <meshBasicMaterial color="#00ffff" transparent opacity={0.3} />
          </mesh>
        ))}
      </group>

      {/* 左侧音响塔 */}
      <group position={[-13, 0, -2]}>
        {/* 底座 */}
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[3, 1, 3]} />
          <meshStandardMaterial color="#1a1a2e" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* 塔身 */}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[0, 2 + i * 2.2, 0]} castShadow>
            <boxGeometry args={[2.5, 2, 2.5]} />
            <meshStandardMaterial color="#16213e" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
        {/* 音响单元 */}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={`sp-${i}`} position={[0, 2 + i * 2.2, 1.3]}>
            <cylinderGeometry args={[0.7, 0.7, 0.2, 16]} />
            <meshStandardMaterial color="#0f0f23" metalness={0.9} roughness={0.1} />
          </mesh>
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={`spi-${i}`} position={[0, 2 + i * 2.2, 1.45]}>
            <circleGeometry args={[0.5, 16]} />
            <meshStandardMaterial
              color="#001122"
              emissive="#00aaaa"
              emissiveIntensity={0.5}
              metalness={0.9}
            />
          </mesh>
        ))}
        {/* 塔顶指示灯 */}
        <Float speed={2} rotationIntensity={0} floatIntensity={0.3}>
          <mesh position={[0, 13.5, 0]}>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial
              color="#ff0055"
              emissive="#ff0055"
              emissiveIntensity={1.5}
            />
          </mesh>
        </Float>
        {/* 塔身霓虹条 */}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={`neon-${i}`} position={[0, 0.95 + i * 2.2, 1.31]}>
            <boxGeometry args={[2.4, 0.05, 0.02]} />
            <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={1} />
          </mesh>
        ))}
      </group>

      {/* 右侧音响塔 */}
      <group position={[13, 0, -2]}>
        {/* 底座 */}
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[3, 1, 3]} />
          <meshStandardMaterial color="#1a1a2e" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* 塔身 */}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[0, 2 + i * 2.2, 0]} castShadow>
            <boxGeometry args={[2.5, 2, 2.5]} />
            <meshStandardMaterial color="#16213e" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
        {/* 音响单元 */}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={`sp-${i}`} position={[0, 2 + i * 2.2, 1.3]}>
            <cylinderGeometry args={[0.7, 0.7, 0.2, 16]} />
            <meshStandardMaterial color="#0f0f23" metalness={0.9} roughness={0.1} />
          </mesh>
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={`spi-${i}`} position={[0, 2 + i * 2.2, 1.45]}>
            <circleGeometry args={[0.5, 16]} />
            <meshStandardMaterial
              color="#001122"
              emissive="#00aaaa"
              emissiveIntensity={0.5}
              metalness={0.9}
            />
          </mesh>
        ))}
        {/* 塔顶指示灯 */}
        <Float speed={2} rotationIntensity={0} floatIntensity={0.3}>
          <mesh position={[0, 13.5, 0]}>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial
              color="#ff0055"
              emissive="#ff0055"
              emissiveIntensity={1.5}
            />
          </mesh>
        </Float>
        {/* 塔身霓虹条 */}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={`neon-${i}`} position={[0, 0.95 + i * 2.2, 1.31]}>
            <boxGeometry args={[2.4, 0.05, 0.02]} />
            <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={1} />
          </mesh>
        ))}
      </group>

      {/* 舞台立柱 */}
      {[
        [-9, 0, -6],
        [9, 0, -6],
        [-9, 0, 6],
        [9, 0, 6],
      ].map((pos, i) => (
        <group key={i} position={pos as [number, number, number]}>
          <mesh position={[0, 5, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.25, 10, 8]} />
            <meshStandardMaterial color="#1a2a4a" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 5, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 10, 8]} />
            <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={0.8} />
          </mesh>
          <mesh position={[0, 10.2, 0]}>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial color="#ffffff" emissive="#00ffff" emissiveIntensity={2} />
          </mesh>
        </group>
      ))}

      {/* 顶部灯光架 */}
      <mesh position={[0, 10.5, 0]}>
        <boxGeometry args={[24, 0.3, 16]} />
        <meshStandardMaterial color="#0a1628" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* 顶部聚光灯 */}
      {[
        [-8, 10.3, 4],
        [0, 10.3, 4],
        [8, 10.3, 4],
        [-8, 10.3, -4],
        [0, 10.3, -4],
        [8, 10.3, -4],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <coneGeometry args={[0.3, 0.5, 8]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={2}
          />
        </mesh>
      ))}
    </group>
  )
}
