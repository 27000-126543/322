import { useRef, useMemo, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '@/store/useAppStore';
import type { HeatmapZone } from '@/types';

const heatmapVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const heatmapFragmentShader = `
  varying vec2 vUv;
  uniform float uDensity;
  uniform float uTime;
  uniform vec3 uColorLow;
  uniform vec3 uColorMid;
  uniform vec3 uColorHigh;

  vec3 getHeatColor(float t) {
    if (t < 0.5) {
      return mix(uColorLow, uColorMid, t * 2.0);
    } else {
      return mix(uColorMid, uColorHigh, (t - 0.5) * 2.0);
    }
  }

  void main() {
    vec2 center = vec2(0.5, 0.5);
    float dist = distance(vUv, center);
    float radial = 1.0 - smoothstep(0.0, 0.75, dist);

    float noise = sin(vUv.x * 20.0 + uTime * 0.5) * cos(vUv.y * 20.0 + uTime * 0.3) * 0.1;
    float intensity = clamp(radial * uDensity * 0.012 + noise, 0.0, 1.0);

    vec3 heatColor = getHeatColor(intensity);

    float wave = sin(dist * 15.0 - uTime * 1.5) * 0.5 + 0.5;
    float rings = smoothstep(0.48, 0.5, wave) * smoothstep(0.52, 0.5, wave);
    float ringGlow = rings * 0.25;

    float edgeFade = smoothstep(0.45, 0.5, 1.0 - dist);
    float alpha = edgeFade * (0.45 + uDensity * 0.003 + ringGlow);

    vec3 finalColor = heatColor + ringGlow * heatColor * 0.8;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

function HeatmapZoneItem({ zone }: { zone: HeatmapZone }) {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const borderRef = useRef<THREE.Mesh>(null);

  const width = zone.bounds[2] - zone.bounds[0];
  const depth = zone.bounds[3] - zone.bounds[1];
  const centerX = (zone.bounds[0] + zone.bounds[2]) / 2;
  const centerZ = (zone.bounds[1] + zone.bounds[3]) / 2;

  const uniforms = useMemo(() => ({
    uDensity: { value: zone.density },
    uTime: { value: 0 },
    uColorLow: { value: new THREE.Color('#00FF88') },
    uColorMid: { value: new THREE.Color('#FFD500') },
    uColorHigh: { value: new THREE.Color('#FF3B30') },
  }), [zone.density]);

  const borderColor = useMemo(() => {
    if (zone.density > zone.threshold) return '#FF3B30';
    if (zone.density > 70) return '#FFAA00';
    return '#00FF88';
  }, [zone.density, zone.threshold]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = t;
      shaderRef.current.uniforms.uDensity.value = zone.density;
    }
    if (borderRef.current) {
      const pulse = (Math.sin(t * 2 + zone.id.length) + 1) * 0.5;
      const mat = borderRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = zone.density > zone.threshold
        ? 1.5 + pulse * 2
        : zone.density > 70
        ? 1 + pulse * 1.2
        : 0.6 + pulse * 0.6;
    }
  });

  return (
    <group position={[centerX, 0.02, centerZ]}>
      {/* 区域边界 - RoundedBox 边框效果 */}
      <RoundedBox
        ref={borderRef as RefObject<THREE.Mesh>}
        args={[width + 0.4, 0.15, depth + 0.4]}
        radius={0.6}
        smoothness={4}
      >
        <meshStandardMaterial
          color={borderColor}
          emissive={borderColor}
          emissiveIntensity={1}
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
        />
      </RoundedBox>

      {/* 边界发光线框 */}
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[width + 0.15, 0.01, depth + 0.15]} />
        <meshBasicMaterial color={borderColor} transparent opacity={0.25} />
      </mesh>

      {/* 内边缘发光条 */}
      <mesh position={[0, 0.015, (depth + 0.3) / 2]}>
        <boxGeometry args={[width + 0.25, 0.02, 0.04]} />
        <meshStandardMaterial color={borderColor} emissive={borderColor} emissiveIntensity={2} transparent opacity={0.8} />
      </mesh>
      <mesh position={[0, 0.015, -(depth + 0.3) / 2]}>
        <boxGeometry args={[width + 0.25, 0.02, 0.04]} />
        <meshStandardMaterial color={borderColor} emissive={borderColor} emissiveIntensity={2} transparent opacity={0.8} />
      </mesh>
      <mesh position={[(width + 0.3) / 2, 0.015, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[depth + 0.25, 0.02, 0.04]} />
        <meshStandardMaterial color={borderColor} emissive={borderColor} emissiveIntensity={2} transparent opacity={0.8} />
      </mesh>
      <mesh position={[-(width + 0.3) / 2, 0.015, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[depth + 0.25, 0.02, 0.04]} />
        <meshStandardMaterial color={borderColor} emissive={borderColor} emissiveIntensity={2} transparent opacity={0.8} />
      </mesh>

      {/* ShaderMaterial 热力图平面 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <planeGeometry args={[width, depth, 32, 32]} />
        <shaderMaterial
          ref={shaderRef}
          vertexShader={heatmapVertexShader}
          fragmentShader={heatmapFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 角标标签 */}
      <Html
        position={[-width / 2 + 0.5, 0.25, depth / 2 + 0.2]}
        distanceFactor={14}
        zIndexRange={[50, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div
          style={{
            background: 'rgba(10, 22, 40, 0.75)',
            border: `1px solid ${borderColor}88`,
            borderRadius: '6px',
            padding: '4px 8px',
            fontSize: '10px',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            whiteSpace: 'nowrap',
            boxShadow: `0 0 10px ${borderColor}33`,
          }}
        >
          <div style={{ color: '#e2e8f0', fontWeight: 600, marginBottom: '2px' }}>{zone.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: borderColor,
                boxShadow: `0 0 4px ${borderColor}`,
              }}
            />
            <span style={{ color: borderColor, fontWeight: 700 }}>{Math.round(zone.density)}%</span>
            {zone.density > zone.threshold && (
              <span style={{ color: '#FF3B30', fontWeight: 700, fontSize: '9px', marginLeft: '2px' }}>超限</span>
            )}
          </div>
        </div>
      </Html>
    </group>
  );
}

export default function CrowdHeatmap() {
  const heatmapZones = useAppStore(s => s.heatmapZones);
  const showHeatmap = useAppStore(s => s.showHeatmap);

  if (!showHeatmap) return null;

  return (
    <group>
      {heatmapZones.map(zone => (
        <HeatmapZoneItem key={zone.id} zone={zone} />
      ))}
    </group>
  );
}
