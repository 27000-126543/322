import { useMemo } from 'react'
import * as THREE from 'three'

export default function RoadNetwork() {
  const ROAD_WIDTH = 6
  const RING_RADIUS_X = 50
  const RING_RADIUS_Z = 45

  const zebraLines = useMemo(() => {
    const positions: Array<{ pos: [number, number, number]; rotY: number }> = []

    const crossingPoints = [
      { x: 0, z: RING_RADIUS_Z, rotY: 0 },
      { x: 0, z: -RING_RADIUS_Z, rotY: 0 },
      { x: RING_RADIUS_X, z: 0, rotY: Math.PI / 2 },
      { x: -RING_RADIUS_X, z: 0, rotY: Math.PI / 2 },
    ]

    crossingPoints.forEach((cp) => {
      for (let i = 0; i < 8; i++) {
        positions.push({
          pos: [
            cp.rotY === 0 ? cp.x - 2.4 + i * 0.7 : cp.x,
            0.02,
            cp.rotY === 0 ? cp.z : cp.z - 2.4 + i * 0.7,
          ],
          rotY: cp.rotY,
        })
      }
    })

    return positions
  }, [RING_RADIUS_X, RING_RADIUS_Z])

  return (
    <group>
      {/* 黑色地面基础层 */}
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[150, 150]} />
        <meshStandardMaterial color="#0a0f1a" metalness={0.1} roughness={0.9} />
      </mesh>

      {/* 外围环形路 - 由4段组成 */}
      {/* 北边路 */}
      <mesh position={[0, 0.01, -RING_RADIUS_Z]} receiveShadow>
        <boxGeometry args={[RING_RADIUS_X * 2 + ROAD_WIDTH, 0.02, ROAD_WIDTH]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.05} roughness={0.95} />
      </mesh>
      {/* 南边路 */}
      <mesh position={[0, 0.01, RING_RADIUS_Z]} receiveShadow>
        <boxGeometry args={[RING_RADIUS_X * 2 + ROAD_WIDTH, 0.02, ROAD_WIDTH]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.05} roughness={0.95} />
      </mesh>
      {/* 西边路 */}
      <mesh position={[-RING_RADIUS_X, 0.01, 0]} receiveShadow>
        <boxGeometry args={[ROAD_WIDTH, 0.02, RING_RADIUS_Z * 2 + ROAD_WIDTH]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.05} roughness={0.95} />
      </mesh>
      {/* 东边路 */}
      <mesh position={[RING_RADIUS_X, 0.01, 0]} receiveShadow>
        <boxGeometry args={[ROAD_WIDTH, 0.02, RING_RADIUS_Z * 2 + ROAD_WIDTH]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.05} roughness={0.95} />
      </mesh>

      {/* 环形路边缘线 - 北 */}
      <mesh position={[0, 0.015, -RING_RADIUS_Z - ROAD_WIDTH / 2 - 0.05]}>
        <boxGeometry args={[RING_RADIUS_X * 2 + ROAD_WIDTH, 0.01, 0.1]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0.015, -RING_RADIUS_Z + ROAD_WIDTH / 2 + 0.05]}>
        <boxGeometry args={[RING_RADIUS_X * 2 + ROAD_WIDTH, 0.01, 0.1]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
      </mesh>
      {/* 环形路边缘线 - 南 */}
      <mesh position={[0, 0.015, RING_RADIUS_Z - ROAD_WIDTH / 2 - 0.05]}>
        <boxGeometry args={[RING_RADIUS_X * 2 + ROAD_WIDTH, 0.01, 0.1]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0.015, RING_RADIUS_Z + ROAD_WIDTH / 2 + 0.05]}>
        <boxGeometry args={[RING_RADIUS_X * 2 + ROAD_WIDTH, 0.01, 0.1]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
      </mesh>
      {/* 环形路边缘线 - 西 */}
      <mesh position={[-RING_RADIUS_X - ROAD_WIDTH / 2 - 0.05, 0.015, 0]}>
        <boxGeometry args={[0.1, 0.01, RING_RADIUS_Z * 2 + ROAD_WIDTH]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[-RING_RADIUS_X + ROAD_WIDTH / 2 + 0.05, 0.015, 0]}>
        <boxGeometry args={[0.1, 0.01, RING_RADIUS_Z * 2 + ROAD_WIDTH]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
      </mesh>
      {/* 环形路边缘线 - 东 */}
      <mesh position={[RING_RADIUS_X - ROAD_WIDTH / 2 - 0.05, 0.015, 0]}>
        <boxGeometry args={[0.1, 0.01, RING_RADIUS_Z * 2 + ROAD_WIDTH]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[RING_RADIUS_X + ROAD_WIDTH / 2 + 0.05, 0.015, 0]}>
        <boxGeometry args={[0.1, 0.01, RING_RADIUS_Z * 2 + ROAD_WIDTH]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
      </mesh>

      {/* 环形路中心线虚线 - 北 */}
      {Array.from({ length: 30 }).map((_, i) => (
        <mesh
          key={`ndash-${i}`}
          position={[-RING_RADIUS_X + 1.5 + i * 3.4, 0.015, -RING_RADIUS_Z]}
        >
          <boxGeometry args={[2, 0.01, 0.12]} />
          <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.4} />
        </mesh>
      ))}
      {/* 环形路中心线虚线 - 南 */}
      {Array.from({ length: 30 }).map((_, i) => (
        <mesh
          key={`sdash-${i}`}
          position={[-RING_RADIUS_X + 1.5 + i * 3.4, 0.015, RING_RADIUS_Z]}
        >
          <boxGeometry args={[2, 0.01, 0.12]} />
          <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.4} />
        </mesh>
      ))}
      {/* 环形路中心线虚线 - 西 */}
      {Array.from({ length: 26 }).map((_, i) => (
        <mesh
          key={`wdash-${i}`}
          position={[-RING_RADIUS_X, 0.015, -RING_RADIUS_Z + 1.5 + i * 3.5]}
        >
          <boxGeometry args={[0.12, 0.01, 2]} />
          <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.4} />
        </mesh>
      ))}
      {/* 环形路中心线虚线 - 东 */}
      {Array.from({ length: 26 }).map((_, i) => (
        <mesh
          key={`edash-${i}`}
          position={[RING_RADIUS_X, 0.015, -RING_RADIUS_Z + 1.5 + i * 3.5]}
        >
          <boxGeometry args={[0.12, 0.01, 2]} />
          <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.4} />
        </mesh>
      ))}

      {/* 4条放射路 */}
      {/* 北向放射路 */}
      <mesh position={[0, 0.01, (-RING_RADIUS_Z - 75) / 2]} receiveShadow>
        <boxGeometry args={[ROAD_WIDTH, 0.02, 75 - RING_RADIUS_Z]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.05} roughness={0.95} />
      </mesh>
      {/* 南向放射路 */}
      <mesh position={[0, 0.01, (RING_RADIUS_Z + 75) / 2]} receiveShadow>
        <boxGeometry args={[ROAD_WIDTH, 0.02, 75 - RING_RADIUS_Z]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.05} roughness={0.95} />
      </mesh>
      {/* 西向放射路 */}
      <mesh position={[(-RING_RADIUS_X - 75) / 2, 0.01, 0]} receiveShadow>
        <boxGeometry args={[75 - RING_RADIUS_X, 0.02, ROAD_WIDTH]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.05} roughness={0.95} />
      </mesh>
      {/* 东向放射路 */}
      <mesh position={[(RING_RADIUS_X + 75) / 2, 0.01, 0]} receiveShadow>
        <boxGeometry args={[75 - RING_RADIUS_X, 0.02, ROAD_WIDTH]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.05} roughness={0.95} />
      </mesh>

      {/* 放射路连接到中心区域 - 内部道路 */}
      {/* 北向内部连接路 */}
      <mesh position={[0, 0.01, (-RING_RADIUS_Z - 10) / 2]} receiveShadow>
        <boxGeometry args={[ROAD_WIDTH - 1, 0.02, RING_RADIUS_Z - 10]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.05} roughness={0.95} />
      </mesh>
      {/* 南向内部连接路 */}
      <mesh position={[0, 0.01, (RING_RADIUS_Z + 10) / 2]} receiveShadow>
        <boxGeometry args={[ROAD_WIDTH - 1, 0.02, RING_RADIUS_Z - 10]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.05} roughness={0.95} />
      </mesh>
      {/* 西向内部连接路 */}
      <mesh position={[(-RING_RADIUS_X - 15) / 2, 0.01, 0]} receiveShadow>
        <boxGeometry args={[RING_RADIUS_X - 15, 0.02, ROAD_WIDTH - 1]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.05} roughness={0.95} />
      </mesh>
      {/* 东向内部连接路 */}
      <mesh position={[(RING_RADIUS_X + 15) / 2, 0.01, 0]} receiveShadow>
        <boxGeometry args={[RING_RADIUS_X - 15, 0.02, ROAD_WIDTH - 1]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.05} roughness={0.95} />
      </mesh>

      {/* 放射路中心线虚线 - 北向 */}
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh
          key={`ndashr-${i}`}
          position={[0, 0.015, -RING_RADIUS_Z - 2 - i * 5]}
        >
          <boxGeometry args={[0.12, 0.01, 2]} />
          <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.4} />
        </mesh>
      ))}
      {/* 放射路中心线虚线 - 南向 */}
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh
          key={`sdashr-${i}`}
          position={[0, 0.015, RING_RADIUS_Z + 2 + i * 5]}
        >
          <boxGeometry args={[0.12, 0.01, 2]} />
          <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.4} />
        </mesh>
      ))}
      {/* 放射路中心线虚线 - 西向 */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh
          key={`wdashr-${i}`}
          position={[-RING_RADIUS_X - 2 - i * 5, 0.015, 0]}
        >
          <boxGeometry args={[2, 0.01, 0.12]} />
          <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.4} />
        </mesh>
      ))}
      {/* 放射路中心线虚线 - 东向 */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh
          key={`edashr-${i}`}
          position={[RING_RADIUS_X + 2 + i * 5, 0.015, 0]}
        >
          <boxGeometry args={[2, 0.01, 0.12]} />
          <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.4} />
        </mesh>
      ))}

      {/* 斑马线 */}
      {zebraLines.map((z, i) => (
        <group key={`zebra-${i}`} position={z.pos} rotation={[0, z.rotY, 0]}>
          <mesh>
            <boxGeometry args={[0.4, 0.015, 4]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}

      {/* 路口转角圆形装饰 */}
      {[
        [RING_RADIUS_X, RING_RADIUS_Z],
        [-RING_RADIUS_X, RING_RADIUS_Z],
        [RING_RADIUS_X, -RING_RADIUS_Z],
        [-RING_RADIUS_X, -RING_RADIUS_Z],
      ].map(([x, z], i) => (
        <mesh key={`corner-${i}`} position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.5, 3, 24, 1, 0, Math.PI / 2]} />
          <meshStandardMaterial
            color="#00ffff"
            emissive="#00ffff"
            emissiveIntensity={0.6}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* 路灯杆 */}
      {[
        [-RING_RADIUS_X + 3, RING_RADIUS_Z + 3],
        [RING_RADIUS_X - 3, RING_RADIUS_Z + 3],
        [-RING_RADIUS_X + 3, -RING_RADIUS_Z - 3],
        [RING_RADIUS_X - 3, -RING_RADIUS_Z - 3],
        [0, RING_RADIUS_Z + 4],
        [0, -RING_RADIUS_Z - 4],
        [-RING_RADIUS_X - 4, 0],
        [RING_RADIUS_X + 4, 0],
      ].map(([x, z], i) => (
        <group key={`lamp-${i}`} position={[x, 0, z]}>
          <mesh position={[0, 4, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 8, 6]} />
            <meshStandardMaterial color="#222233" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[i % 2 === 0 ? 0.8 : -0.8, 8, 0]}>
            <boxGeometry args={[1.6, 0.1, 0.4]} />
            <meshStandardMaterial color="#222233" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[i % 2 === 0 ? 1.4 : -1.4, 7.9, 0]}>
            <boxGeometry args={[0.5, 0.15, 0.5]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#ffffcc"
              emissiveIntensity={1.5}
            />
          </mesh>
        </group>
      ))}

      {/* 道路指示箭头 - 北向路 */}
      {[-20, -30, -40, -55, -65].map((z, i) => (
        <group key={`arr-n-${i}`} position={[-1.5, 0.016, z]}>
          <mesh rotation={[-Math.PI / 2, 0, Math.PI]}>
            <coneGeometry args={[0.8, 1.5, 3]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
      {/* 道路指示箭头 - 南向路 */}
      {[20, 30, 40, 55, 65].map((z, i) => (
        <group key={`arr-s-${i}`} position={[1.5, 0.016, z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.8, 1.5, 3]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
