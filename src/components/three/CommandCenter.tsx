import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

export default function CommandCenter() {
  const warningLightRef1 = useRef<THREE.MeshStandardMaterial>(null)
  const warningLightRef2 = useRef<THREE.MeshStandardMaterial>(null)
  const glassRef = useRef<THREE.MeshPhysicalMaterial[]>([])

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    if (warningLightRef1.current) {
      warningLightRef1.current.emissiveIntensity = 0.5 + Math.abs(Math.sin(t * 3)) * 2
    }
    if (warningLightRef2.current) {
      warningLightRef2.current.emissiveIntensity = 0.5 + Math.abs(Math.sin(t * 3 + 1.5)) * 2
    }
    glassRef.current.forEach((mat, i) => {
      if (mat) {
        mat.emissiveIntensity = 0.2 + Math.sin(t * 0.8 + i * 0.3) * 0.15
      }
    })
  })

  const addGlassRef = (el: THREE.MeshPhysicalMaterial | null, index: number) => {
    if (el) glassRef.current[index] = el
  }

  return (
    <group position={[-32, 0, -28]}>
      {/* 底座平台 */}
      <mesh position={[0, 1.5, 0]} receiveShadow castShadow>
        <boxGeometry args={[20, 3, 14]} />
        <meshStandardMaterial color="#0a1628" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* 底座入口 */}
      <mesh position={[0, 2, 7.1]} castShadow>
        <boxGeometry args={[8, 3, 0.2]} />
        <meshStandardMaterial color="#1a2a4a" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* 玻璃大门 */}
      <mesh position={[0, 2, 7.25]}>
        <boxGeometry args={[6, 2.5, 0.05]} />
        <meshPhysicalMaterial
          ref={(el) => addGlassRef(el, 0)}
          color="#002244"
          emissive="#0088cc"
          emissiveIntensity={0.3}
          transparent
          opacity={0.7}
          metalness={0.9}
          roughness={0.05}
          transmission={0.3}
        />
      </mesh>

      {/* 主楼 - 玻璃幕墙 */}
      <mesh position={[0, 11, 0]} castShadow receiveShadow>
        <boxGeometry args={[16, 16, 10]} />
        <meshStandardMaterial color="#0d1b2a" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* 正面玻璃幕墙 */}
      <mesh position={[0, 11, 5.1]}>
        <boxGeometry args={[15, 15, 0.2]} />
        <meshPhysicalMaterial
          ref={(el) => addGlassRef(el, 1)}
          color="#001833"
          emissive="#0066aa"
          emissiveIntensity={0.25}
          transparent
          opacity={0.6}
          metalness={0.95}
          roughness={0.05}
          transmission={0.4}
        />
      </mesh>

      {/* 背面玻璃幕墙 */}
      <mesh position={[0, 11, -5.1]}>
        <boxGeometry args={[15, 15, 0.2]} />
        <meshPhysicalMaterial
          ref={(el) => addGlassRef(el, 2)}
          color="#001833"
          emissive="#0066aa"
          emissiveIntensity={0.25}
          transparent
          opacity={0.6}
          metalness={0.95}
          roughness={0.05}
          transmission={0.4}
        />
      </mesh>

      {/* 左侧玻璃幕墙 */}
      <mesh position={[-8.1, 11, 0]}>
        <boxGeometry args={[0.2, 15, 9]} />
        <meshPhysicalMaterial
          ref={(el) => addGlassRef(el, 3)}
          color="#001833"
          emissive="#0066aa"
          emissiveIntensity={0.25}
          transparent
          opacity={0.6}
          metalness={0.95}
          roughness={0.05}
          transmission={0.4}
        />
      </mesh>

      {/* 右侧玻璃幕墙 */}
      <mesh position={[8.1, 11, 0]}>
        <boxGeometry args={[0.2, 15, 9]} />
        <meshPhysicalMaterial
          ref={(el) => addGlassRef(el, 4)}
          color="#001833"
          emissive="#0066aa"
          emissiveIntensity={0.25}
          transparent
          opacity={0.6}
          metalness={0.95}
          roughness={0.05}
          transmission={0.4}
        />
      </mesh>

      {/* 幕墙网格线 - 正面横向 */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={`hgf-${i}`} position={[0, 4 + i * 1.5, 5.25]}>
          <boxGeometry args={[15.2, 0.04, 0.05]} />
          <meshStandardMaterial color="#004466" emissive="#004466" emissiveIntensity={0.5} />
        </mesh>
      ))}
      {/* 幕墙网格线 - 正面纵向 */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={`vgf-${i}`} position={[-7 + i * 2, 11, 5.25]}>
          <boxGeometry args={[0.04, 15.2, 0.05]} />
          <meshStandardMaterial color="#004466" emissive="#004466" />
        </mesh>
      ))}
      {/* 幕墙网格线 - 背面横向 */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={`hgb-${i}`} position={[0, 4 + i * 1.5, -5.25]}>
          <boxGeometry args={[15.2, 0.04, 0.05]} />
          <meshStandardMaterial color="#004466" />
        </mesh>
      ))}
      {/* 幕墙网格线 - 背面纵向 */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={`vgb-${i}`} position={[-7 + i * 2, 11, -5.25]}>
          <boxGeometry args={[0.04, 15.2, 0.05]} />
          <meshStandardMaterial color="#004466" />
        </mesh>
      ))}

      {/* 楼层发光窗户格子效果 */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((row) =>
        [0, 1, 2, 3, 4, 5, 6].map((col) => {
          const isLit = (row + col) % 3 !== 0
          if (!isLit) return null
          return (
            <mesh
              key={`win-${row}-${col}`}
              position={[-6 + col * 2, 4.5 + row * 1.5, 5.22]}
            >
              <planeGeometry args={[1.6, 1.2]} />
              <meshBasicMaterial
                color={row % 2 === 0 ? '#00ccff' : '#00ffcc'}
                transparent
                opacity={0.4 + Math.random() * 0.3}
              />
            </mesh>
          )
        })
      )}

      {/* 顶部结构层 */}
      <mesh position={[0, 20, 0]} castShadow>
        <boxGeometry args={[17, 2, 11]} />
        <meshStandardMaterial color="#0a1628" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* 顶部设备层装饰 */}
      <mesh position={[0, 21.3, 0]}>
        <boxGeometry args={[12, 0.6, 8]} />
        <meshStandardMaterial color="#16213e" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* 顶部霓虹边 */}
      {[-1, 1].map((s, i) => (
        <mesh key={`tn-${i}`} position={[s * 8.5, 21.3, 0]}>
          <boxGeometry args={[0.15, 0.3, 11]} />
          <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={1.2} />
        </mesh>
      ))}
      {[-1, 1].map((s, i) => (
        <mesh key={`tn2-${i}`} position={[0, 21.3, s * 5.6]}>
          <boxGeometry args={[17, 0.3, 0.15]} />
          <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={1.2} />
        </mesh>
      ))}

      {/* 主天线 */}
      <mesh position={[0, 24, 0]}>
        <cylinderGeometry args={[0.08, 0.15, 5, 6]} />
        <meshStandardMaterial color="#555566" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, 26.8, 0]}>
        <cylinderGeometry args={[0.8, 0.08, 0.8, 6]} />
        <meshStandardMaterial color="#444455" metalness={0.9} roughness={0.1} />
      </mesh>
      <Float speed={2} rotationIntensity={0} floatIntensity={0.15}>
        <mesh position={[0, 27.2, 0]}>
          <sphereGeometry args={[0.25, 12, 12]} />
          <meshStandardMaterial
            ref={warningLightRef1}
            color="#ff0000"
            emissive="#ff0000"
            emissiveIntensity={2}
          />
        </mesh>
      </Float>

      {/* 副天线1 */}
      <mesh position={[-5, 22, -3]}>
        <cylinderGeometry args={[0.05, 0.1, 3, 6]} />
        <meshStandardMaterial color="#555566" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[-5, 23.7, -3]}>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshStandardMaterial color="#ffffff" emissive="#00ffff" emissiveIntensity={1.5} />
      </mesh>

      {/* 副天线2 */}
      <mesh position={[5, 22, 3]}>
        <cylinderGeometry args={[0.05, 0.1, 3, 6]} />
        <meshStandardMaterial color="#555566" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[5, 23.7, 3]}>
        <meshStandardMaterial color="#ffffff" emissive="#00ffff" emissiveIntensity={1.5} />
      </mesh>

      {/* 红色警示灯阵列 - 四角 */}
      {[
        [-7, 21.5, -4.5],
        [7, 21.5, -4.5],
        [-7, 21.5, 4.5],
        [7, 21.5, 4.5],
      ].map((pos, i) => (
        <group key={`warn-${i}`}>
          <mesh position={pos as [number, number, number]}>
            <cylinderGeometry args={[0.2, 0.25, 0.5, 8]} />
            <meshStandardMaterial color="#331111" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[pos[0], pos[1] + 0.4, pos[2]]}>
            <sphereGeometry args={[0.25, 12, 12]} />
            <meshStandardMaterial
              ref={i === 0 ? warningLightRef2 : undefined}
              color="#ff3300"
              emissive="#ff3300"
              emissiveIntensity={i === 0 ? 2 : 1.5}
            />
          </mesh>
        </group>
      ))}

      {/* 卫星天线 */}
      <group position={[4, 21.8, -2]} rotation={[0.3, -0.5, 0.1]}>
        <mesh>
          <cylinderGeometry args={[0.02, 0.02, 0.8, 6]} />
          <meshStandardMaterial color="#555566" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.5, 0.3]} rotation={[0.8, 0, 0]}>
          <cylinderGeometry args={[1.2, 0.1, 0.2, 16, 1, true]} />
          <meshStandardMaterial color="#888899" metalness={0.9} roughness={0.2} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.5, 0.1]} rotation={[0.8, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.5, 8]} />
          <meshStandardMaterial color="#666677" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* 建筑标识 */}
      <group position={[0, 18.5, 5.25]}>
        <mesh>
          <boxGeometry args={[10, 1.2, 0.15]} />
          <meshStandardMaterial
            color="#001133"
            emissive="#0088ff"
            emissiveIntensity={0.8}
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
      </group>

      {/* 侧面霓虹灯带 */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <mesh key={`sl-${i}`} position={[-8.2, 4 + i * 2.5, 0]}>
          <boxGeometry args={[0.08, 0.08, 10.2]} />
          <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={1} />
        </mesh>
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <mesh key={`sr-${i}`} position={[8.2, 4 + i * 2.5, 0]}>
          <boxGeometry args={[0.08, 0.08, 10.2]} />
          <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={1} />
        </mesh>
      ))}

      {/* 入口台阶 */}
      {[0, 1, 2].map((i) => (
        <mesh key={`step-${i}`} position={[0, 0.25 + i * 0.15, 8 + i * 0.8]} receiveShadow>
          <boxGeometry args={[10, 0.3, 1.2]} />
          <meshStandardMaterial color="#1a2a4a" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}

      {/* 入口两侧装饰柱 */}
      {[-1, 1].map((s, i) => (
        <group key={`col-${i}`} position={[s * 5.5, 0, 6]}>
          <mesh position={[0, 2, 0]} castShadow>
            <boxGeometry args={[0.8, 4, 0.8]} />
            <meshStandardMaterial color="#16213e" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 2, 0.42]}>
            <boxGeometry args={[0.6, 3.6, 0.05]} />
            <meshStandardMaterial
              color="#002244"
              emissive="#00aaff"
              emissiveIntensity={0.6}
              metalness={0.9}
            />
          </mesh>
          <mesh position={[0, 4.2, 0]}>
            <sphereGeometry args={[0.5, 12, 12]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#00ffff"
              emissiveIntensity={1.5}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}
