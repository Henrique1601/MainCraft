"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";

function ScrollReactiveSculpture({
  scrollProgress,
}: {
  scrollProgress: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const p = scrollProgress.current;
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      // Movimento espacial 3D guiado pelo scroll
      const targetX = Math.sin(p * Math.PI * 2) * 1.4 + 1.35;
      const targetY = THREE.MathUtils.lerp(0.25, -0.5, p);
      const targetZ = THREE.MathUtils.lerp(0, -1.5, Math.sin(p * Math.PI));

      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        targetX,
        delta * 3
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        targetY,
        delta * 3
      );
      groupRef.current.position.z = THREE.MathUtils.lerp(
        groupRef.current.position.z,
        targetZ,
        delta * 3
      );

      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        p * Math.PI * 3.2 + t * 0.12,
        delta * 4
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        p * Math.PI * 1.4 + 0.2,
        delta * 4
      );
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.25;
      outerRingRef.current.rotation.x = Math.PI / 3 + p * 1.2;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.y -= delta * 0.35;
      innerRingRef.current.rotation.z = -Math.PI / 4 - p * 1.5;
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.2;
      coreRef.current.rotation.x += delta * 0.1;
    }
  });

  return (
    <group ref={groupRef} position={[1.35, 0.25, 0]}>
      <Float speed={1.6} rotationIntensity={0.35} floatIntensity={0.5}>
        {/* Núcleo geométrico wireframe */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshStandardMaterial
            color="#6366f1"
            emissive="#312e81"
            emissiveIntensity={0.65}
            wireframe
            transparent
            opacity={0.55}
          />
        </mesh>

        {/* Sólido interno translúcido */}
        <mesh>
          <octahedronGeometry args={[0.62, 0]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.45}
            roughness={0.2}
            metalness={0.85}
            transparent
            opacity={0.35}
          />
        </mesh>

        {/* Anel orbital externo */}
        <mesh ref={outerRingRef}>
          <torusGeometry args={[1.65, 0.015, 16, 100]} />
          <meshStandardMaterial
            color="#818cf8"
            emissive="#4f46e5"
            emissiveIntensity={0.7}
            transparent
            opacity={0.5}
          />
        </mesh>

        {/* Anel orbital interno */}
        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.32, 0.01, 16, 80]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0ea5e9"
            emissiveIntensity={0.6}
            transparent
            opacity={0.4}
          />
        </mesh>
      </Float>
    </group>
  );
}

export default function Scene3D() {
  const scrollProgress = useRef(0);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress.current =
        maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 opacity-80"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.2], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.45} />
        <pointLight position={[6, 6, 6]} intensity={1.4} color="#818cf8" />
        <pointLight position={[-6, -4, 4]} intensity={0.9} color="#38bdf8" />

        <ScrollReactiveSculpture scrollProgress={scrollProgress} />

        <Sparkles
          count={55}
          scale={[12, 8, 6]}
          size={1.4}
          speed={0.25}
          opacity={0.35}
          color="#a5b4fc"
        />
      </Canvas>

      {/* Gradiente sutil para legibilidade do texto */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#09090b]/40 via-transparent to-[#09090b]" />
    </div>
  );
}
