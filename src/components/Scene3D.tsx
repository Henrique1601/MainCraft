"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";

const COLOR_INDIGO = new THREE.Color("#6366f1");
const COLOR_EMERALD = new THREE.Color("#10b981");
const COLOR_VIOLET = new THREE.Color("#8b5cf6");

function damp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

function ScrollReactiveSculpture({
  targetProgress,
  reducedMotion,
}: {
  targetProgress: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const coreMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const ringMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const smoothProgress = useRef(0);
  const tempColor = useRef(new THREE.Color());

  useFrame((state, rawDelta) => {
    // Clamp de delta evita saltos em picos de scroll rápido
    const dt = Math.min(rawDelta, 0.05);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;

    // Inércia exponencial suave independente de FPS
    smoothProgress.current = damp(
      smoothProgress.current,
      targetProgress.current,
      6.5,
      dt
    );
    const p = smoothProgress.current;

    // Transição suave de cor conforme a seção do scroll
    if (p < 0.55) {
      tempColor.current.lerpColors(COLOR_INDIGO, COLOR_EMERALD, p / 0.55);
    } else {
      tempColor.current.lerpColors(
        COLOR_EMERALD,
        COLOR_VIOLET,
        (p - 0.55) / 0.45
      );
    }

    if (coreMatRef.current) {
      coreMatRef.current.color.lerp(tempColor.current, 1 - Math.exp(-5 * dt));
    }
    if (ringMatRef.current) {
      ringMatRef.current.color.lerp(tempColor.current, 1 - Math.exp(-5 * dt));
    }

    if (groupRef.current) {
      const targetX = Math.sin(p * Math.PI * 2) * 1.4 + 1.35;
      const targetY = THREE.MathUtils.lerp(0.25, -0.5, p);
      const targetZ = THREE.MathUtils.lerp(0, -1.5, Math.sin(p * Math.PI));

      groupRef.current.position.x = damp(
        groupRef.current.position.x,
        targetX,
        8,
        dt
      );
      groupRef.current.position.y = damp(
        groupRef.current.position.y,
        targetY,
        8,
        dt
      );
      groupRef.current.position.z = damp(
        groupRef.current.position.z,
        targetZ,
        8,
        dt
      );

      groupRef.current.rotation.y = damp(
        groupRef.current.rotation.y,
        p * Math.PI * 3.2 + t * 0.12,
        8,
        dt
      );
      groupRef.current.rotation.x = damp(
        groupRef.current.rotation.x,
        p * Math.PI * 1.4 + 0.2,
        8,
        dt
      );
    }

    if (!reducedMotion) {
      if (outerRingRef.current) {
        outerRingRef.current.rotation.z += dt * 0.25;
        outerRingRef.current.rotation.x = damp(
          outerRingRef.current.rotation.x,
          Math.PI / 3 + p * 1.2,
          8,
          dt
        );
      }

      if (innerRingRef.current) {
        innerRingRef.current.rotation.y -= dt * 0.35;
        innerRingRef.current.rotation.z = damp(
          innerRingRef.current.rotation.z,
          -Math.PI / 4 - p * 1.5,
          8,
          dt
        );
      }

      if (coreRef.current) {
        coreRef.current.rotation.y += dt * 0.2;
        coreRef.current.rotation.x += dt * 0.1;
      }
    }
  });

  return (
    <group ref={groupRef} position={[1.35, 0.25, 0]}>
      <Float
        speed={reducedMotion ? 0 : 1.4}
        rotationIntensity={reducedMotion ? 0 : 0.3}
        floatIntensity={reducedMotion ? 0 : 0.45}
      >
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshStandardMaterial
            ref={coreMatRef}
            color="#6366f1"
            emissive="#312e81"
            emissiveIntensity={0.65}
            wireframe
            transparent
            opacity={0.55}
          />
        </mesh>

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

        <mesh ref={outerRingRef}>
          <torusGeometry args={[1.65, 0.015, 8, 64]} />
          <meshStandardMaterial
            ref={ringMatRef}
            color="#818cf8"
            emissive="#4f46e5"
            emissiveIntensity={0.7}
            transparent
            opacity={0.5}
          />
        </mesh>

        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.32, 0.01, 8, 56]} />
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
  const targetProgress = useRef(0);
  const maxScrollRef = useRef(1);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener("change", onChange);

    // Cacheia maxScroll fora do evento scroll para evitar layout thrashing/reflow
    const measureMaxScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      maxScrollRef.current = max > 0 ? max : 1;
      targetProgress.current = Math.min(
        1,
        Math.max(0, window.scrollY / maxScrollRef.current)
      );
    };

    const onScroll = () => {
      targetProgress.current = Math.min(
        1,
        Math.max(0, window.scrollY / maxScrollRef.current)
      );
    };

    measureMaxScroll();
    const resizeObserver = new ResizeObserver(measureMaxScroll);
    resizeObserver.observe(document.documentElement);

    window.addEventListener("resize", measureMaxScroll, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      media.removeEventListener("change", onChange);
      resizeObserver.disconnect();
      window.removeEventListener("resize", measureMaxScroll);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 opacity-80"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.25]}
        camera={{ position: [0, 0, 5.2], fov: 45 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <ambientLight intensity={0.45} />
        <pointLight position={[6, 6, 6]} intensity={1.4} color="#818cf8" />
        <pointLight position={[-6, -4, 4]} intensity={0.9} color="#38bdf8" />

        <ScrollReactiveSculpture
          targetProgress={targetProgress}
          reducedMotion={reducedMotion}
        />

        {!reducedMotion && (
          <Sparkles
            count={40}
            scale={[12, 8, 6]}
            size={1.4}
            speed={0.2}
            opacity={0.32}
            color="#a5b4fc"
          />
        )}
      </Canvas>

      <div className="absolute inset-0 bg-gradient-to-b from-[#09090b]/40 via-transparent to-[#09090b]" />
    </div>
  );
}
