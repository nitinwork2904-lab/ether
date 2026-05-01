/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, useScroll, ScrollControls, Scroll } from '@react-three/drei';
import * as THREE from 'three';

function Scene() {
  const scroll = useScroll();
  const sphereRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const s = scroll.offset;
    if (sphereRef.current) {
      sphereRef.current.rotation.y = s * Math.PI * 2;
      sphereRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
    }
    if (coreRef.current) {
      coreRef.current.rotation.x = s * Math.PI;
      coreRef.current.scale.setScalar(1 + s * 0.5);
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
      <pointLight position={[-10, -10, -10]} color="orange" intensity={0.5} />
      
      <Float speed={2} rotationIntensity={1} floatIntensity={1}>
        <Sphere ref={sphereRef} args={[1.5, 64, 64]} position={[2, 0, -2]}>
          <MeshDistortMaterial
            color="#3b82f6"
            attach="material"
            distort={0.4}
            speed={2}
            roughness={0}
            metalness={1}
          />
        </Sphere>
      </Float>

      <Float speed={3} rotationIntensity={0.5} floatIntensity={2}>
        <mesh ref={coreRef} position={[-2, -1, -5]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#ec4899" wireframe />
        </mesh>
      </Float>

      <gridHelper args={[100, 100, 0x444444, 0x222222]} position={[0, -5, 0]} />
    </>
  );
}

export default function Background3D({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-0 bg-[#020617]">
      <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
        <ScrollControls pages={3} damping={0.1}>
          <Scene />
          <Scroll html style={{ width: '100%', height: '100%' }}>
            {children}
          </Scroll>
        </ScrollControls>
      </Canvas>
    </div>
  );
}
