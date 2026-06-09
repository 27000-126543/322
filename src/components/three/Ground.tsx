import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Ground() {
  const gridRef = useRef<THREE.LineSegments>(null)

  useFrame((state) => {
    if (gridRef.current) {
      const mat = gridRef.current.material
      const opacity = 0.15 + Math.sin(state.clock.getElapsedTime() * 0.5) * 0.05
      if (Array.isArray(mat)) {
        mat.forEach((m) => {
          if ('opacity' in m) (m as THREE.LineBasicMaterial).opacity = opacity
        })
      } else if ('opacity' in mat) {
        (mat as THREE.LineBasicMaterial).opacity = opacity
      }
    }
  })

  const gridGeometry = useMemo(() => {
    const size = 150
    const divisions = 30
    const step = size / divisions
    const halfSize = size / 2

    const vertices: number[] = []

    for (let i = 0; i <= divisions; i++) {
      const v = i * step - halfSize
      vertices.push(-halfSize, 0.001, v, halfSize, 0.001, v)
      vertices.push(v, 0.001, -halfSize, v, 0.001, halfSize)
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
    return geometry
  }, [])

  const dotPositions = useMemo(() => {
    const dots: [number, number, number][] = []
    for (let x = -70; x <= 70; x += 5) {
      for (let z = -70; z <= 70; z += 5) {
        if (Math.random() > 0.5) {
          dots.push([x, 0.008, z])
        }
      }
    }
    return dots
  }, [])

  return (
    <group>
      {/* 主草地地面 */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[150, 150, 50, 50]} />
        <meshStandardMaterial
          color="#0a2818"
          metalness={0.05}
          roughness={0.95}
        />
      </mesh>

      {/* 草地纹理层 - 稍微高一点避免z-fighting */}
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[150, 150, 30, 30]} />
        <meshStandardMaterial
          color="#0d3322"
          transparent
          opacity={0.6}
          metalness={0.02}
          roughness={1}
          wireframe={false}
        />
      </mesh>

      {/* 科技感网格线 */}
      <lineSegments ref={gridRef} geometry={gridGeometry}>
        <lineBasicMaterial
          color="#00ffaa"
          transparent
          opacity={0.18}
        />
      </lineSegments>

      {/* 外围发光边界 */}
      <mesh position={[0, 0.01, 75]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[150, 0.5]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.3} />
      </mesh>
      <mesh position={[0, 0.01, -75]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[150, 0.5]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.3} />
      </mesh>
      <mesh position={[75, 0.01, 0]} rotation={[-Math.PI / 2, Math.PI / 2, 0]}>
        <planeGeometry args={[150, 0.5]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.3} />
      </mesh>
      <mesh position={[-75, 0.01, 0]} rotation={[-Math.PI / 2, Math.PI / 2, 0]}>
        <planeGeometry args={[150, 0.5]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.3} />
      </mesh>

      {/* 角落装饰发光点 */}
      {[
        [70, 70],
        [-70, 70],
        [70, -70],
        [-70, -70],
      ].map(([x, z], i) => (
        <group key={`corner-${i}`} position={[x, 0.02, z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.8, 1.2, 32]} />
            <meshBasicMaterial color="#00ffff" transparent opacity={0.6} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.3, 0.5, 32]} />
            <meshBasicMaterial color="#00ff88" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.15, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}

      {/* 随机发光小点增加科技感 */}
      {dotPositions.map((pos, i) => (
        <mesh key={`dot-${i}`} position={pos} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.06, 6]} />
          <meshBasicMaterial color="#00ff88" transparent opacity={0.5} />
        </mesh>
      ))}

      {/* 中心区域标记圆环 */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[22, 22.5, 64]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[18, 18.2, 64]} />
        <meshBasicMaterial color="#00ffaa" transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>

      {/* 对角线装饰 */}
      <group position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <planeGeometry args={[0.15, 80]} />
          <meshBasicMaterial color="#0088ff" transparent opacity={0.12} />
        </mesh>
      </group>
      <group position={[0, 0.01, 0]} rotation={[-Math.PI / 2, Math.PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[0.15, 80]} />
          <meshBasicMaterial color="#0088ff" transparent opacity={0.12} />
        </mesh>
      </group>
    </group>
  )
}
