"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  animate,
  motion,
  useMotionValue,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  Layers,
  Cpu,
  Globe,
  Code2,
  Terminal,
  Rocket,
} from "lucide-react";
import { ROADMAP_ITEMS, type ProjectItem } from "@/data/projects";
import Navbar from "./Navbar";
import ScrollSection3D from "./ScrollSection3D";
import Carousel3D from "./Carousel3D";
import ProjectGrid from "./ProjectGrid";
import ProjectModal from "./ProjectModal";
import CommandPalette from "./CommandPalette";
import SectionProgressNav from "./SectionProgressNav";

const Scene3D = dynamic(() => import("./Scene3D"), { ssr: false });

const STACK_PILLARS = [
  {
    title: "Frontend & Motion 3D",
    items:
      "Next.js 16, React 19, TypeScript, Tailwind CSS, Three.js, Framer Motion",
  },
  {
    title: "Dados & Backend",
    items:
      "Prisma, Drizzle, Neon Postgres, MongoDB, IndexedDB (Offline-first PWAs)",
  },
  {
    title: "IA & Automação",
    items:
      "Google Gemini API, RAG, MCP Servers, OCR, Agentes Autônomos Full-Mesh",
  },
];

function AnimatedCounter({ value }: { value: number }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));

  useEffect(() => {
    const controls = animate(count, value, {
      duration: 0.9,
      ease: "easeOut",
    });
    return () => controls.stop();
  }, [count, value]);

  return <motion.span>{rounded}</motion.span>;
}

const heroContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

export default function ShowcaseClient({
  projects: initialProjects,
}: {
  projects: ProjectItem[];
}) {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    () => {
      if (typeof window === "undefined") return null;
      const pid = new URLSearchParams(window.location.search).get("project");
      return pid ? initialProjects.find((p) => p.id === pid) ?? null : null;
    }
  );
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [constellationMode, setConstellationMode] = useState(false);
  const [healthMap, setHealthMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (selectedProject) {
      params.set("project", selectedProject.id);
    } else {
      params.delete("project");
    }
    const qs = params.toString();
    const nextUrl = qs
      ? `${window.location.pathname}?${qs}${window.location.hash}`
      : `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }, [selectedProject]);

  const { scrollY } = useScroll();
  const scrollHintOpacity = useTransform(scrollY, [0, 120], [1, 0]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === "Escape" && constellationMode && !selectedProject && !paletteOpen) {
        setConstellationMode(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [constellationMode, selectedProject, paletteOpen]);

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.statuses) {
          setHealthMap(data.statuses);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const projects = useMemo(
    () =>
      initialProjects.map((p) =>
        p.id in healthMap ? { ...p, isOnline: healthMap[p.id] } : p
      ),
    [initialProjects, healthMap]
  );

  const aiProjects = useMemo(
    () => projects.filter((p) => p.category === "AI & Produtos"),
    [projects]
  );

  const commercialProjects = useMemo(
    () => projects.filter((p) => p.category === "Comercial & Landings"),
    [projects]
  );

  const labsProjects = useMemo(
    () => projects.filter((p) => p.category === "Utilitários & Labs"),
    [projects]
  );

  return (
    <div id="topo" className="relative min-h-screen bg-[#09090b] text-zinc-50">
      <Scene3D
        projects={projects}
        interactive={constellationMode}
        onSelectProject={setSelectedProject}
        onExitInteractive={() => setConstellationMode(false)}
      />

      <Navbar
        totalProjects={projects.length}
        constellationMode={constellationMode}
        onToggleConstellation={() => setConstellationMode((prev) => !prev)}
        onOpenCommandPalette={() => setPaletteOpen(true)}
      />

      <SectionProgressNav />

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-28 pb-24 sm:px-6">
        {/* HERO CLEAN & STAGGER EDITORIAL */}
        <section className="relative flex min-h-[78vh] flex-col justify-center py-12">
          <motion.div
            variants={heroContainer}
            initial="hidden"
            animate="show"
            className="max-w-3xl"
          >
            <motion.div
              variants={heroItem}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
              Portfólio & Ecossistema Digital
            </motion.div>

            <motion.h1
              variants={heroItem}
              className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-6xl sm:leading-[1.08]"
            >
              Todos os meus projetos{" "}
              <span className="bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
                no ar
              </span>
              , em um só lugar.
            </motion.h1>

            <motion.p
              variants={heroItem}
              className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg"
            >
              Uma vitrine interativa e resumida reunindo plataformas de IA,
              aplicações SaaS, landing pages comerciais e projetos publicados
              na Vercel, Netlify, Lovable e GitHub.
            </motion.p>

            {/* Métricas com Count-Up */}
            <motion.div
              variants={heroItem}
              className="mt-8 grid max-w-xl grid-cols-3 gap-3 sm:gap-4"
            >
              <div className="rounded-2xl border border-white/10 bg-[#111115]/75 p-4 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <Globe className="h-3.5 w-3.5 text-indigo-400" />
                  Publicados
                </div>
                <p className="mt-1.5 text-2xl font-semibold text-white">
                  <AnimatedCounter value={projects.length} />
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#111115]/75 p-4 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <Cpu className="h-3.5 w-3.5 text-sky-400" />
                  IA & Craft
                </div>
                <p className="mt-1.5 text-2xl font-semibold text-white">
                  <AnimatedCounter value={aiProjects.length} />
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#111115]/75 p-4 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <Layers className="h-3.5 w-3.5 text-emerald-400" />
                  Comerciais
                </div>
                <p className="mt-1.5 text-2xl font-semibold text-white">
                  <AnimatedCounter value={commercialProjects.length} />
                </p>
              </div>
            </motion.div>

            <motion.div
              variants={heroItem}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <motion.a
                whileTap={{ scale: 0.97 }}
                href="#produtos"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
              >
                Explorar em 3D
                <ArrowDown className="h-4 w-4" />
              </motion.a>
              <motion.a
                whileTap={{ scale: 0.97 }}
                href="#catalogo"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-zinc-200 backdrop-blur-md transition hover:border-white/25 hover:bg-white/[0.08]"
              >
                Ver índice completo
              </motion.a>
            </motion.div>
          </motion.div>

          {/* Hint de Scroll reativo */}
          <motion.div
            style={{ opacity: scrollHintOpacity }}
            className="pointer-events-none mt-12 hidden items-center gap-2 text-xs text-zinc-500 sm:flex"
          >
            <motion.span
              animate={{ y: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
              className="inline-flex h-6 w-4 items-start justify-center rounded-full border border-white/20 p-1"
            >
              <span className="h-1.5 w-1 rounded-full bg-indigo-400" />
            </motion.span>
            <span>Role para animar em 3D</span>
          </motion.div>
        </section>

        {/* SEÇÃO 1: CARROSSEL 3D — AI & PRODUTOS */}
        <ScrollSection3D id="produtos" className="py-14 sm:py-18">
          <Carousel3D
            badge="Carrossel 3D • Ecossistema Craft & IA"
            title="Produtos Digitais & Inteligência Artificial"
            subtitle="Aplicações focadas em RAG, automação, carreira, precificação e catálogos inteligentes."
            projects={aiProjects}
            onSelectProject={setSelectedProject}
          />
        </ScrollSection3D>

        {/* SEÇÃO 2: CARROSSEL 3D — SITES COMERCIAIS & LANDINGS */}
        <ScrollSection3D id="comercial" className="py-14 sm:py-18">
          <Carousel3D
            badge="Carrossel 3D • Landings & Negócios"
            title="Sites Comerciais & Vitrine de Marcas"
            subtitle="Páginas de alta conversão para mobilidade elétrica, engenharia, moda e negócios locais."
            projects={commercialProjects}
            onSelectProject={setSelectedProject}
            autoPlayMs={6500}
          />
        </ScrollSection3D>

        {/* SEÇÃO 3: CARROSSEL 3D — UTILITÁRIOS, PWAS & LABS */}
        <ScrollSection3D id="labs" className="py-14 sm:py-18">
          <Carousel3D
            badge="Carrossel 3D • Operações & Labs"
            title="Utilitários, PWAs & Ferramentas de Campo"
            subtitle="Aplicações offline-first, leitura OCR de medidores, dashboards analíticos e ferramentas web."
            projects={labsProjects}
            onSelectProject={setSelectedProject}
            autoPlayMs={7000}
          />
        </ScrollSection3D>

        {/* BLOCO STACK & ECOSSISTEMA */}
        <ScrollSection3D className="py-10">
          <div className="rounded-3xl border border-white/10 bg-[#111115]/75 p-6 backdrop-blur-xl sm:p-8">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-sky-300">
              <Terminal className="h-3.5 w-3.5" />
              Stack & Ecossistema
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {STACK_PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-4"
                >
                  <h3 className="text-sm font-semibold text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    {pillar.items}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ScrollSection3D>

        {/* SEÇÃO 4: CATÁLOGO COMPLETO */}
        <ScrollSection3D id="catalogo" className="py-14 sm:py-18">
          <ProjectGrid
            projects={projects}
            onSelectProject={setSelectedProject}
          />
        </ScrollSection3D>

        {/* SEÇÃO 4.5: EM CONSTRUÇÃO / ROADMAP */}
        <ScrollSection3D className="py-10">
          <div className="rounded-3xl border border-white/10 bg-[#111115]/75 p-6 backdrop-blur-xl sm:p-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-amber-300">
                  <Rocket className="h-3.5 w-3.5" />
                  Em Construção • Roadmap
                </div>
                <h2 className="mt-1.5 text-xl font-semibold text-white">
                  Próximos lançamentos no radar
                </h2>
              </div>
              <span className="text-xs text-zinc-500">
                Sobem para os carrosséis 3D assim que forem para o ar
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {ROADMAP_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white">
                        {item.name}
                      </h3>
                      <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                        {item.eta}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                      {item.summary}
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-white/5 bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollSection3D>

        {/* SEÇÃO 5: CTA FINAL ENXUTO */}
        <ScrollSection3D className="pt-8 pb-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/10 bg-[#111115]/80 p-8 backdrop-blur-xl sm:flex-row sm:items-center sm:p-10">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-indigo-300">
                Código & Contato
              </span>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
                Quer explorar os repositórios ou conversar sobre um projeto?
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-zinc-400">
                Todo o ecossistema está organizado e versionado no GitHub com
                sincronização e deploy contínuo.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <motion.a
                whileTap={{ scale: 0.97 }}
                href="https://github.com/Henrique1601"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
              >
                <Code2 className="h-4 w-4" />
                GitHub @Henrique1601
              </motion.a>
              <motion.a
                whileTap={{ scale: 0.97 }}
                href="#topo"
                aria-label="Voltar ao topo"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.08]"
              >
                <ArrowUp className="h-4 w-4" />
                Topo
              </motion.a>
            </div>
          </div>
        </ScrollSection3D>
      </main>

      {/* Footer Minimalista */}
      <footer className="relative z-10 border-t border-white/10 bg-[#09090b]/80 py-8 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-zinc-500 sm:flex-row sm:px-6">
          <p>MainCraft Hub — Vitrine 3D de Projetos Publicados</p>
          <p className="font-mono">
            Next.js • React Three Fiber • Framer Motion • GitHub Auto-Sync
          </p>
        </div>
      </footer>

      <CommandPalette
        projects={projects}
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectProject={setSelectedProject}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
