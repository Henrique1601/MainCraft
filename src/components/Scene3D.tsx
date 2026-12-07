"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Html, OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import type { ProjectCategory, ProjectItem } from "@/data/projects";

const CONSTELLATION_FILTERS: Array<"Todos" | ProjectCategory> = [
  "Todos",
  "AI & Produtos",
  "Comercial & Landings",
  "Utilitários & Labs",
];

const COLOR_INDIGO = new THREE.Color("#6366f1");
const COLOR_EMERALD = new THREE.Color("#10b981");
const COLOR_VIOLET = new THREE.Color("#8b5cf6");

function damp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

function createConstellationData(
  count: number,
  radius: number,
  maxDistance: number
) {
  const pointPositions = new Float32Array(count * 3);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;

    pointPositions[i * 3] = Math.cos(theta) * r * radius;
    pointPositions[i * 3 + 1] = y * radius;
    pointPositions[i * 3 + 2] = Math.sin(theta) * r * radius;
  }

  const lineCoords: number[] = [];
  const maxDistSq = maxDistance * maxDistance;

  for (let i = 0; i < count; i++) {
    const ax = pointPositions[i * 3];
    const ay = pointPositions[i * 3 + 1];
    const az = pointPositions[i * 3 + 2];

    for (let j = i + 1; j < count; j++) {
      const dx = ax - pointPositions[j * 3];
      const dy = ay - pointPositions[j * 3 + 1];
      const dz = az - pointPositions[j * 3 + 2];
      const distSq = dx * dx + dy * dy + dz * dz;

      if (distSq <= maxDistSq) {
        lineCoords.push(
          ax,
          ay,
          az,
          pointPositions[j * 3],
          pointPositions[j * 3 + 1],
          pointPositions[j * 3 + 2]
        );
      }
    }
  }

  return {
    pointPositions,
    linePositions: new Float32Array(lineCoords),
  };
}

function ProjectOrbitNode({
  project,
  position,
  isHovered,
  dimmed,
  onHover,
  onSelect,
}: {
  project: ProjectItem;
  position: [number, number, number];
  isHovered: boolean;
  dimmed: boolean;
  onHover: (id: string | null) => void;
  onSelect: (project: ProjectItem) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (!meshRef.current) return;
    const targetScale = isHovered ? 1.75 : dimmed ? 0.55 : 1.05;
    meshRef.current.scale.setScalar(
      damp(meshRef.current.scale.x, targetScale, 12, dt)
    );
  });

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
          onHover(project.id);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "auto";
          onHover(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "auto";
          onSelect(project);
        }}
      >
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial
          color={project.accent}
          emissive={project.accent}
          emissiveIntensity={isHovered ? 2.4 : dimmed ? 0.2 : 1.25}
          transparent
          opacity={dimmed && !isHovered ? 0.22 : 1}
        />
      </mesh>

      {isHovered && (
        <Html
          center
          distanceFactor={7}
          style={{ pointerEvents: "none" }}
          position={[0, 0.16, 0]}
        >
          <div className="w-56 rounded-xl border border-white/20 bg-[#0d0d12]/95 p-3 text-left shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-indigo-300">
                {project.platform}
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                {project.isOnline === false ? "Oscilando" : project.status}
              </span>
            </div>
            <p className="mt-1 truncate text-xs font-semibold text-white">
              {project.name}
            </p>
            <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-zinc-400">
              {project.summary}
            </p>
            <p className="mt-2 font-mono text-[10px] text-sky-300">
              Clique para abrir detalhes →
            </p>
          </div>
        </Html>
      )}
    </group>
  );
}

function ScrollReactiveGlobe({
  targetProgress,
  pointerTarget,
  reducedMotion,
  interactive,
  projects,
  categoryFilter,
  onSelectProject,
}: {
  targetProgress: React.MutableRefObject<number>;
  pointerTarget: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  interactive: boolean;
  projects: ProjectItem[];
  categoryFilter: "Todos" | ProjectCategory;
  onSelectProject: (project: ProjectItem) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const globeRef = useRef<THREE.Group>(null);
  const outerOrbitRef = useRef<THREE.Group>(null);
  const innerOrbitRef = useRef<THREE.Group>(null);

  const pointsMatRef = useRef<THREE.PointsMaterial>(null);
  const linesMatRef = useRef<THREE.LineBasicMaterial>(null);
  const outerRingMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const satellite1MatRef = useRef<THREE.MeshStandardMaterial>(null);

  const smoothProgress = useRef(0);
  const smoothPointer = useRef({ x: 0, y: 0 });
  const tempColor = useRef(new THREE.Color());
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const { pointsGeo, linesGeo } = useMemo(() => {
    const { pointPositions, linePositions } = createConstellationData(
      300,
      1.22,
      0.42
    );

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pointPositions, 3));

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));

    return { pointsGeo: pGeo, linesGeo: lGeo };
  }, []);

  const projectNodes = useMemo(() => {
    const count = Math.max(1, projects.length);
    const { pointPositions } = createConstellationData(count, 1.48, 0.9);
    return projects.map((project, idx) => ({
      project,
      position: [
        pointPositions[idx * 3],
        pointPositions[idx * 3 + 1],
        pointPositions[idx * 3 + 2],
      ] as [number, number, number],
    }));
  }, [projects]);

  useEffect(() => {
    return () => {
      pointsGeo.dispose();
      linesGeo.dispose();
      document.body.style.cursor = "auto";
    };
  }, [pointsGeo, linesGeo]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;

    smoothProgress.current = damp(
      smoothProgress.current,
      targetProgress.current,
      6.5,
      dt
    );
    const p = smoothProgress.current;

    smoothPointer.current.x = damp(
      smoothPointer.current.x,
      reducedMotion || interactive ? 0 : pointerTarget.current.x,
      4.5,
      dt
    );
    smoothPointer.current.y = damp(
      smoothPointer.current.y,
      reducedMotion || interactive ? 0 : pointerTarget.current.y,
      4.5,
      dt
    );

    if (p < 0.55) {
      tempColor.current.lerpColors(COLOR_INDIGO, COLOR_EMERALD, p / 0.55);
    } else {
      tempColor.current.lerpColors(
        COLOR_EMERALD,
        COLOR_VIOLET,
        (p - 0.55) / 0.45
      );
    }

    const colorFactor = 1 - Math.exp(-5 * dt);
    if (pointsMatRef.current) {
      pointsMatRef.current.color.lerp(tempColor.current, colorFactor);
    }
    if (linesMatRef.current) {
      linesMatRef.current.color.lerp(tempColor.current, colorFactor);
    }
    if (outerRingMatRef.current) {
      outerRingMatRef.current.color.lerp(tempColor.current, colorFactor);
    }
    if (satellite1MatRef.current) {
      satellite1MatRef.current.color.lerp(tempColor.current, colorFactor);
    }

    if (groupRef.current) {
      const targetX = interactive
        ? 0
        : Math.sin(p * Math.PI * 2) * 1.35 +
          1.35 +
          smoothPointer.current.x * 0.18;
      const targetY = interactive
        ? 0
        : THREE.MathUtils.lerp(0.22, -0.45, p) + smoothPointer.current.y * 0.14;
      const targetZ = interactive
        ? 0.45
        : THREE.MathUtils.lerp(0, -1.4, Math.sin(p * Math.PI));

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
    }

    if (globeRef.current && !interactive) {
      globeRef.current.rotation.y = damp(
        globeRef.current.rotation.y,
        p * Math.PI * 3.0 + t * 0.14 + smoothPointer.current.x * 0.35,
        8,
        dt
      );
      globeRef.current.rotation.x = damp(
        globeRef.current.rotation.x,
        p * Math.PI * 1.1 + 0.18 - smoothPointer.current.y * 0.25,
        8,
        dt
      );
    }

    if (!reducedMotion) {
      if (outerOrbitRef.current) {
        outerOrbitRef.current.rotation.z += dt * 0.28;
        if (!interactive) {
          outerOrbitRef.current.rotation.x = damp(
            outerOrbitRef.current.rotation.x,
            Math.PI / 3 + p * 1.1,
            8,
            dt
          );
        }
      }

      if (innerOrbitRef.current) {
        innerOrbitRef.current.rotation.z -= dt * 0.38;
        if (!interactive) {
          innerOrbitRef.current.rotation.y = damp(
            innerOrbitRef.current.rotation.y,
            -Math.PI / 4 - p * 1.4,
            8,
            dt
          );
        }
      }
    }
  });

  return (
    <group ref={groupRef} position={[1.35, 0.22, 0]}>
      <Float
        speed={reducedMotion || interactive ? 0 : 1.3}
        rotationIntensity={reducedMotion || interactive ? 0 : 0.2}
        floatIntensity={reducedMotion || interactive ? 0 : 0.35}
      >
        <group ref={globeRef}>
          {/* Núcleo metálico escuro */}
          <mesh>
            <sphereGeometry args={[1.08, 32, 32]} />
            <meshStandardMaterial
              color="#090d1a"
              emissive="#17153b"
              emissiveIntensity={0.3}
              metalness={0.92}
              roughness={0.2}
              transparent
              opacity={0.86}
            />
          </mesh>

          {/* Arestas da Constelação 3D */}
          <lineSegments geometry={linesGeo}>
            <lineBasicMaterial
              ref={linesMatRef}
              color="#6366f1"
              transparent
              opacity={interactive ? 0.38 : 0.3}
            />
          </lineSegments>

          {/* Nós luminosos Fibonacci */}
          <points geometry={pointsGeo}>
            <pointsMaterial
              ref={pointsMatRef}
              color="#a5b4fc"
              size={0.036}
              sizeAttenuation
              transparent
              opacity={interactive ? 0.6 : 0.95}
            />
          </points>

          {/* Nós interativos dos projetos reais */}
          {interactive &&
            projectNodes.map(({ project, position }) => (
              <ProjectOrbitNode
                key={project.id}
                project={project}
                position={position}
                isHovered={hoveredId === project.id}
                dimmed={
                  categoryFilter !== "Todos" &&
                  project.category !== categoryFilter
                }
                onHover={setHoveredId}
                onSelect={onSelectProject}
              />
            ))}
        </group>

        {/* Órbita externa + satélite */}
        <group ref={outerOrbitRef} rotation={[Math.PI / 3, 0.2, 0]}>
          <mesh>
            <torusGeometry args={[1.68, 0.012, 8, 72]} />
            <meshStandardMaterial
              ref={outerRingMatRef}
              color="#818cf8"
              emissive="#4f46e5"
              emissiveIntensity={0.65}
              transparent
              opacity={0.45}
            />
          </mesh>
          <mesh position={[1.68, 0, 0]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshStandardMaterial
              ref={satellite1MatRef}
              color="#a5b4fc"
              emissive="#818cf8"
              emissiveIntensity={1.5}
            />
          </mesh>
        </group>

        {/* Órbita interna + satélite ciano */}
        <group ref={innerOrbitRef} rotation={[-Math.PI / 3, -0.4, 0]}>
          <mesh>
            <torusGeometry args={[1.42, 0.009, 8, 64]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0ea5e9"
              emissiveIntensity={0.6}
              transparent
              opacity={0.35}
            />
          </mesh>
          <mesh position={[-1.42, 0, 0]}>
            <sphereGeometry args={[0.036, 12, 12]} />
            <meshStandardMaterial
              color="#7dd3fc"
              emissive="#38bdf8"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

export default function Scene3D({
  projects = [],
  interactive = false,
  onSelectProject = () => {},
  onExitInteractive,
}: {
  projects?: ProjectItem[];
  interactive?: boolean;
  onSelectProject?: (project: ProjectItem) => void;
  onExitInteractive?: () => void;
}) {
  const targetProgress = useRef(0);
  const maxScrollRef = useRef(1);
  const pointerTarget = useRef({ x: 0, y: 0 });
  const [categoryFilter, setCategoryFilter] = useState<
    "Todos" | ProjectCategory
  >("Todos");
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener("change", onChange);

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

    const onPointerMove = (e: PointerEvent) => {
      pointerTarget.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    measureMaxScroll();
    const resizeObserver = new ResizeObserver(measureMaxScroll);
    resizeObserver.observe(document.documentElement);

    window.addEventListener("resize", measureMaxScroll, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      media.removeEventListener("change", onChange);
      resizeObserver.disconnect();
      window.removeEventListener("resize", measureMaxScroll);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 transition-all duration-500 ${
        interactive
          ? "pointer-events-auto z-30 bg-[#09090b]/92 opacity-100 backdrop-blur-md"
          : "pointer-events-none z-0 opacity-85"
      }`}
      aria-hidden={!interactive}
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
        <pointLight position={[6, 6, 6]} intensity={1.6} color="#818cf8" />
        <pointLight position={[-6, -4, 4]} intensity={1.1} color="#38bdf8" />

        <ScrollReactiveGlobe
          targetProgress={targetProgress}
          pointerTarget={pointerTarget}
          reducedMotion={reducedMotion}
          interactive={interactive}
          projects={projects}
          categoryFilter={categoryFilter}
          onSelectProject={onSelectProject}
        />

        {interactive && (
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={!reducedMotion}
            autoRotateSpeed={0.55}
            enableDamping
            dampingFactor={0.08}
          />
        )}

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

      {!interactive ? (
        <div className="absolute inset-0 bg-gradient-to-b from-[#09090b]/40 via-transparent to-[#09090b]" />
      ) : (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex flex-col items-center justify-center gap-2.5 px-4">
          {/* Filtro por categoria dentro da Constelação 3D */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#111115]/90 p-1 shadow-xl backdrop-blur-xl">
            {CONSTELLATION_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                  categoryFilter === cat
                    ? "bg-indigo-500 text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 rounded-full border border-white/15 bg-[#111115]/90 px-4 py-2 text-xs text-zinc-300 shadow-2xl backdrop-blur-xl">
            <span>
              Arraste para girar • Passe o mouse nos nós ({projects.length}{" "}
              projetos) • Clique para abrir
            </span>
            {onExitInteractive && (
              <button
                type="button"
                onClick={onExitInteractive}
                className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-zinc-950 transition hover:bg-zinc-200"
              >
                Voltar ao site
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
