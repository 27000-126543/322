import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Lights() {
  const stageSpot1 = useRef<THREE.SpotLight>(null)
  const stageSpot2 = useRef<THREE.SpotLight>(null)
  const moonLight = useRef<THREE.DirectionalLight>(null)
  const pointLightRefs = useRef<THREE.PointLight[]>([])

  useFrame((state) => {
    const t = state.clock.getElapsedTime()

    if (stageSpot1.current) {
      stageSpot1.current.intensity = 1.5 + Math.sin(t * 1.2) * 0.3
    }
    if (stageSpot2.current) {
      stageSpot2.current.intensity = 1.5 + Math.sin(t * 1.2 + 1) * 0.3
    }

    pointLightRefs.current.forEach((light, i) => {
      if (light) {
        light.intensity = 0.8 + Math.sin(t * 1.5 + i * 0.8) * 0.4
      }
    })

    if (moonLight.current) {
      moonLight.current.intensity = 0.28 + Math.sin(t * 0.2) * 0.04
    }
  })

  const addPointLightRef = (el: THREE.PointLight | null, index: number) => {
    if (el) pointLightRefs.current[index] = el
  }

  return (
    <group>
      {/* 环境光 - 深蓝色冷色调 */}
      <ambientLight color={0x1a2a4a} intensity={0.4} />

      {/* 半球光 - 增加环境层次感 */}
      <hemisphereLight args={[0x1a3a5a, 0x0a1a0a, 0.3]} />

      {/* 方向光 - 月光 */}
      <directionalLight
        ref={moonLight}
        color={0xc8d8ff}
        intensity={0.3}
        position={[-50, 80, -30]}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={200}
        shadow-camera-left={-100}
        shadow-camera-right={100}
        shadow-camera-top={100}
        shadow-camera-bottom={-100}
        shadow-bias={-0.0001}
      />

      {/* 舞台区域聚光灯 */}
      <spotLight
        ref={stageSpot1}
        color={0xffffff}
        intensity={1.5}
        distance={50}
        angle={0.5}
        penumbra={0.4}
        decay={2}
        position={[-8, 15, 12]}
        target-position={[0, 1, 0]}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <spotLight
        ref={stageSpot2}
        color={0xffffff}
        intensity={1.5}
        distance={50}
        angle={0.5}
        penumbra={0.4}
        decay={2}
        position={[8, 15, 12]}
        target-position={[0, 1, 0]}
        castShadow
      />

      {/* 舞台背景聚光灯（打向大屏） */}
      <spotLight
        color={0x00aaff}
        intensity={0.8}
        distance={30}
        angle={0.6}
        penumbra={0.5}
        decay={2}
        position={[0, 8, 10]}
        target-position={[0, 5, -6.5]}
      />

      {/* 舞台周围点光源分布 */}
      {[
        { pos: [-10, 6, 6] as [number, number, number], color: 0x00ffff, name: 'stage' },
        { pos: [10, 6, 6] as [number, number, number], color: 0x00ffff, name: 'stage' },
        { pos: [-10, 6, -6] as [number, number, number], color: 0x00ffff, name: 'stage' },
        { pos: [10, 6, -6] as [number, number, number], color: 0x00ffff, name: 'stage' },
        { pos: [0, 8, 8] as [number, number, number], color: 0xffffff, name: 'stage' },
      ].map((light, i) => (
        <group key={`stage-point-${i}`}>
          <pointLight
            ref={(el) => addPointLightRef(el, i)}
            color={light.color}
            intensity={1}
            distance={20}
            decay={2}
            position={light.pos}
          />
          <mesh position={light.pos}>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshBasicMaterial color={light.color} />
          </mesh>
        </group>
      ))}

      {/* 安检口区域点光源（南侧入口方向） */}
      {[
        { pos: [-8, 5, 40] as [number, number, number], color: 0x00ffaa, name: 'security' },
        { pos: [-4, 5, 40] as [number, number, number], color: 0x00ffaa, name: 'security' },
        { pos: [0, 5, 40] as [number, number, number], color: 0x00ffaa, name: 'security' },
        { pos: [4, 5, 40] as [number, number, number], color: 0x00ffaa, name: 'security' },
        { pos: [8, 5, 40] as [number, number, number], color: 0x00ffaa, name: 'security' },
      ].map((light, i) => (
        <group key={`sec-point-${i}`}>
          <pointLight
            ref={(el) => addPointLightRef(el, 5 + i)}
            color={light.color}
            intensity={0.9}
            distance={18}
            decay={2}
            position={light.pos}
          />
          <mesh position={light.pos}>
            <sphereGeometry args={[0.15, 12, 12]} />
            <meshBasicMaterial color={light.color} />
          </mesh>
        </group>
      ))}

      {/* 物资仓库区域点光源 */}
      {[
        { pos: [22, 6, -25] as [number, number, number], color: 0x00aaff, name: 'warehouse' },
        { pos: [38, 6, -25] as [number, number, number], color: 0x00aaff, name: 'warehouse' },
        { pos: [30, 10, -18] as [number, number, number], color: 0x00ff88, name: 'warehouse' },
        { pos: [30, 10, -32] as [number, number, number], color: 0x00ff88, name: 'warehouse' },
      ].map((light, i) => (
        <group key={`wh-point-${i}`}>
          <pointLight
            ref={(el) => addPointLightRef(el, 10 + i)}
            color={light.color}
            intensity={0.85}
            distance={22}
            decay={2}
            position={light.pos}
          />
          <mesh position={light.pos}>
            <sphereGeometry args={[0.15, 12, 12]} />
            <meshBasicMaterial color={light.color} />
          </mesh>
        </group>
      ))}

      {/* 指挥中心区域点光源 */}
      {[
        { pos: [-40, 6, -28] as [number, number, number], color: 0xff8800, name: 'command' },
        { pos: [-24, 6, -28] as [number, number, number], color: 0xff8800, name: 'command' },
        { pos: [-32, 15, -20] as [number, number, number], color: 0xffaa00, name: 'command' },
        { pos: [-32, 15, -36] as [number, number, number], color: 0xffaa00, name: 'command' },
        { pos: [-32, 22, -28] as [number, number, number], color: 0xffffff, name: 'command' },
      ].map((light, i) => (
        <group key={`cmd-point-${i}`}>
          <pointLight
            ref={(el) => addPointLightRef(el, 14 + i)}
            color={light.color}
            intensity={0.8}
            distance={20}
            decay={2}
            position={light.pos}
          />
          <mesh position={light.pos}>
            <sphereGeometry args={[0.15, 12, 12]} />
            <meshBasicMaterial color={light.color} />
          </mesh>
        </group>
      ))}

      {/* 外围路灯点光源 */}
      {[
        { pos: [-47, 8, 48] as [number, number, number], color: 0xffffcc },
        { pos: [47, 8, 48] as [number, number, number], color: 0xffffcc },
        { pos: [-47, 8, -48] as [number, number, number], color: 0xffffcc },
        { pos: [47, 8, -48] as [number, number, number], color: 0xffffcc },
        { pos: [-54, 8, 0] as [number, number, number], color: 0xffffcc },
        { pos: [54, 8, 0] as [number, number, number], color: 0xffffcc },
        { pos: [0, 8, 49] as [number, number, number], color: 0xffffcc },
        { pos: [0, 8, -49] as [number, number, number], color: 0xffffcc },
      ].map((light, i) => (
        <group key={`road-point-${i}`}>
          <pointLight
            ref={(el) => addPointLightRef(el, 19 + i)}
            color={light.color}
            intensity={0.7}
            distance={25}
            decay={2}
            position={light.pos}
          />
          <mesh position={light.pos}>
            <sphereGeometry args={[0.2, 12, 12]} />
            <meshBasicMaterial color={0xffffcc} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
