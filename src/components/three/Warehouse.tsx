import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

export default function Warehouse() {
  const windowLightsRef = useRef<THREE.MeshStandardMaterial[]>([])
  const warningLightRef = useRef<THREE.MeshStandardMaterial>(null)

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    windowLightsRef.current.forEach((mat, i) => {
      if (mat) {
        mat.emissiveIntensity = 0.6 + Math.sin(t * 1.5 + i * 0.7) * 0.3
      }
    })
    if (warningLightRef.current) {
      warningLightRef.current.emissiveIntensity = 0.5 + Math.abs(Math.sin(t * 4)) * 1.5
    }
  })

  const addToRef = (el: THREE.MeshStandardMaterial | null, index: number) => {
    if (el) windowLightsRef.current[index] = el
  }

  return (
    <group position={[30, 0, -25]}>
      {/* 主建筑 - 多层仓库 */}
      <mesh position={[0, 5, 0]} castShadow receiveShadow>
        <boxGeometry args={[24, 10, 16]} />
        <meshStandardMaterial color="#1a2332" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* 建筑顶部结构 */}
      <mesh position={[0, 10.3, 0]} castShadow>
        <boxGeometry args={[25, 0.6, 17]} />
        <meshStandardMaterial color="#0f1826" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* 屋顶装饰条 */}
      {[-1, 1].map((side, i) => (
        <mesh key={i} position={[side * 12, 10.8, 0]}>
          <boxGeometry args={[0.3, 0.4, 17]} />
          <meshStandardMaterial color="#0066aa" emissive="#0066aa" emissiveIntensity={0.6} />
        </mesh>
      ))}

      {/* 底层装卸平台 */}
      <mesh position={[0, 0.5, 8.5]} receiveShadow>
        <boxGeometry args={[22, 1, 5]} />
        <meshStandardMaterial color="#0a1628" metalness={0.5} roughness={0.5} />
      </mesh>

      {/* 装卸平台边缘霓虹 */}
      <mesh position={[0, 1.05, 11.05]}>
        <boxGeometry args={[22, 0.1, 0.1]} />
        <meshStandardMaterial color="#00ffaa" emissive="#00ffaa" emissiveIntensity={1} />
      </mesh>

      {/* 装卸货门（正面） */}
      {[-1, 0, 1].map((i) => (
        <group key={`door-${i}`} position={[i * 6, 0, 10.6]}>
          <mesh castShadow>
            <boxGeometry args={[4, 4, 0.3]} />
            <meshStandardMaterial color="#1a1a2e" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.16]}>
            <boxGeometry args={[3.6, 3.6, 0.05]} />
            <meshStandardMaterial
              color="#0a1628"
              emissive="#003344"
              emissiveIntensity={0.3}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 2.1, 0.2]}>
            <boxGeometry args={[4.2, 0.15, 0.1]} />
            <meshStandardMaterial color="#00ffaa" emissive="#00ffaa" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}

      {/* 窗户 - 正面 */}
      {[0, 1, 2].map((row) =>
        [-2, -1, 0, 1, 2].map((col) => (
          <mesh
            key={`fw-${row}-${col}`}
            position={[col * 4.5, 3.5 + row * 2.5, 8.1]}
          >
            <boxGeometry args={[2.5, 1.6, 0.15]} />
            <meshStandardMaterial
              ref={(el) => addToRef(el, row * 5 + col)}
              color="#001a33"
              emissive="#00aaff"
              emissiveIntensity={0.7}
              metalness={0.9}
              roughness={0.1}
            />
          </mesh>
        ))
      )}

      {/* 窗户 - 背面 */}
      {[0, 1, 2].map((row) =>
        [-2, -1, 0, 1, 2].map((col) => (
          <mesh
            key={`bw-${row}-${col}`}
            position={[col * 4.5, 3.5 + row * 2.5, -8.1]}
          >
            <boxGeometry args={[2.5, 1.6, 0.15]} />
            <meshStandardMaterial
              ref={(el) => addToRef(el, 15 + row * 5 + col)}
              color="#001a33"
              emissive="#00aaff"
              emissiveIntensity={0.7}
              metalness={0.9}
              roughness={0.1}
            />
          </mesh>
        ))
      )}

      {/* 窗户 - 左侧 */}
      {[0, 1, 2].map((row) =>
        [-1, 0, 1].map((col) => (
          <mesh
            key={`lw-${row}-${col}`}
            position={[-12.1, 3.5 + row * 2.5, col * 4]}
          >
            <boxGeometry args={[0.15, 1.6, 2.5]} />
            <meshStandardMaterial
              ref={(el) => addToRef(el, 30 + row * 3 + col)}
              color="#001a33"
              emissive="#00aaff"
              emissiveIntensity={0.7}
              metalness={0.9}
              roughness={0.1}
            />
          </mesh>
        ))
      )}

      {/* 窗户 - 右侧 */}
      {[0, 1, 2].map((row) =>
        [-1, 0, 1].map((col) => (
          <mesh
            key={`rw-${row}-${col}`}
            position={[12.1, 3.5 + row * 2.5, col * 4]}
          >
            <boxGeometry args={[0.15, 1.6, 2.5]} />
            <meshStandardMaterial
              ref={(el) => addToRef(el, 39 + row * 3 + col)}
              color="#001a33"
              emissive="#00aaff"
              emissiveIntensity={0.7}
              metalness={0.9}
              roughness={0.1}
            />
          </mesh>
        ))
      )}

      {/* 侧面霓虹灯条 */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={`vneon-${i}`} position={[-12.25, 1.5 + i * 2.5, 0]}>
          <boxGeometry args={[0.05, 0.1, 16.2]} />
          <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={1} />
        </mesh>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={`vneon2-${i}`} position={[12.25, 1.5 + i * 2.5, 0]}>
          <boxGeometry args={[0.05, 0.1, 16.2]} />
          <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={1} />
        </mesh>
      ))}

      {/* 顶部警示灯 */}
      <Float speed={3} rotationIntensity={0} floatIntensity={0.2}>
        <mesh position={[0, 11.5, 0]}>
          <cylinderGeometry args={[0.25, 0.3, 0.6, 8]} />
          <meshStandardMaterial color="#331111" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 12, 0]}>
          <sphereGeometry args={[0.4, 16, 16]} />
          <meshStandardMaterial
            ref={warningLightRef}
            color="#ff3300"
            emissive="#ff3300"
            emissiveIntensity={1.5}
          />
        </mesh>
      </Float>

      {/* 顶部天线 */}
      <mesh position={[-8, 11.5, -5]}>
        <cylinderGeometry args={[0.05, 0.08, 4, 6]} />
        <meshStandardMaterial color="#555566" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[-8, 13.7, -5]}>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshStandardMaterial color="#ffffff" emissive="#00ffff" emissiveIntensity={1.5} />
      </mesh>

      {/* LOGO标识 */}
      <group position={[0, 9.2, 8.15]}>
        <mesh>
          <boxGeometry args={[6, 0.8, 0.1]} />
          <meshStandardMaterial
            color="#001133"
            emissive="#0066aa"
            emissiveIntensity={0.8}
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
      </group>

      {/* 货物堆放区装饰 */}
      {[-8, -4, 4, 8].map((x, i) => (
        <mesh key={`cargo-${i}`} position={[x, 1 + (i % 2) * 1.2, 2]} castShadow>
          <boxGeometry args={[2.5, 2, 2.5]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#1a3344' : '#223344'}
            metalness={0.4}
            roughness={0.6}
          />
        </mesh>
      ))}

      {/* 入口坡道 */}
      <mesh position={[0, 0.3, 13.5]} rotation={[-0.15, 0, 0]} receiveShadow>
        <boxGeometry args={[8, 0.3, 4]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.3} roughness={0.7} />
      </mesh>
    </group>
  )
}
