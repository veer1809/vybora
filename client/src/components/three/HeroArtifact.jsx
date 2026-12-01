import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, MeshTransmissionMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function VyboraCore({ reducedMotion }) {
  const groupRef = useRef();
  const outerRingRef = useRef();
  const innerRingRef = useRef();

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.28 + state.pointer.x * 0.35;
      groupRef.current.rotation.x = Math.sin(t * 0.4) * 0.12 - state.pointer.y * 0.25;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.22;
      outerRingRef.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.3) * 0.15;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 0.35;
      innerRingRef.current.rotation.y = Math.cos(t * 0.35) * 0.3;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={reducedMotion ? 0 : 1.6} rotationIntensity={0.25} floatIntensity={0.55}>
        {/* Faceted Obsidian-Burgundy Core */}
        <mesh castShadow receiveShadow>
          <octahedronGeometry args={[1.25, 1]} />
          <MeshTransmissionMaterial
            backside
            samples={4}
            thickness={1.4}
            roughness={0.14}
            metalness={0.2}
            ior={1.45}
            chromaticAberration={0.04}
            color="#722F43"
            attenuationColor="#29212A"
            attenuationDistance={1.2}
          />
        </mesh>

        {/* Inner Metallic Silver Wireframe Lattice */}
        <mesh scale={0.78}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#E5E5E5"
            metalness={0.95}
            roughness={0.18}
            wireframe
          />
        </mesh>

        {/* Baby Pink Heart/Spark Node inside */}
        <mesh scale={0.28}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#F4A6C1"
            emissive="#F4A6C1"
            emissiveIntensity={0.85}
            roughness={0.2}
          />
        </mesh>
      </Float>

      {/* Outer Metallic Silver Gyroscope Ring */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 3, 0.2, 0]}>
        <torusGeometry args={[2.05, 0.025, 16, 120]} />
        <meshStandardMaterial color="#E5E5E5" metalness={0.92} roughness={0.2} />
      </mesh>

      {/* Inner Dusty Burgundy Ring */}
      <mesh ref={innerRingRef} rotation={[-Math.PI / 4, 0.4, 0]}>
        <torusGeometry args={[1.68, 0.018, 16, 100]} />
        <meshStandardMaterial color="#A66B7D" metalness={0.8} roughness={0.25} />
      </mesh>
    </group>
  );
}

export default function HeroArtifact({ reducedMotion = false }) {
  return (
    <div className="w-full h-[380px] sm:h-[460px] lg:h-[520px] relative select-none">
      <Canvas
        camera={{ position: [0, 0, 5.4], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[5, 6, 5]} intensity={1.8} color="#FFFFFF" />
        <pointLight position={[-4, -3, 3]} intensity={2.2} color="#722F43" />
        <pointLight position={[3, 2, -2]} intensity={1.2} color="#F4A6C1" />

        <VyboraCore reducedMotion={reducedMotion} />

        {!reducedMotion && (
          <Sparkles
            count={45}
            scale={6}
            size={1.6}
            speed={0.35}
            opacity={0.45}
            color="#E5E5E5"
          />
        )}

        <Environment preset="studio" />
      </Canvas>
    </div>
  );
}
