"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Search,
  ExternalLink,
  Info,
  Sparkles,
  Code2,
  ArrowUpDown,
} from "lucide-react";
import type {
  ProjectCategory,
  ProjectItem,
  ProjectPlatform,
} from "@/data/projects";
import { ProjectPreview } from "./ProjectPreview";

interface ProjectGridProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}

const CATEGORIES: Array<"Todos" | ProjectCategory> = [
  "Todos",
  "AI & Produtos",
  "Comercial & Landings",
  "Utilitários & Labs",
];

const PLATFORMS: Array<"Todas" | ProjectPlatform> = [
  "Todas",
  "Vercel",
  "Netlify",
  "Lovable",
  "GitHub",
];

type SortOption = "featured" | "recent" | "az";

function TiltProjectCard({
  project,
  index,
  onSelectProject,
}: {
  project: ProjectItem;
  index: number;
  onSelectProject: (project: ProjectItem) => void;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const spotX = useMotionValue(-200);
  const spotY = useMotionValue(-200);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [5, -5]), {
    stiffness: 260,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-5, 5]), {
    stiffness: 260,
    damping: 24,
  });

  const spotlight = useMotionTemplate`radial-gradient(260px circle at ${spotX}px ${spotY}px, ${project.accent}22, transparent 80%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x / rect.width);
    mouseY.set(y / rect.height);
    spotX.set(x);
    spotY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    spotX.set(-200);
    spotY.set(-200);
  };

  return (
    <motion.article
      ref={cardRef}
      layout="position"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.025, 0.2) }}
      whileHover={{ y: -4 }}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 900,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#111115]/85 backdrop-blur-md transition-colors hover:border-white/25 hover:bg-[#15151b]"
    >
      {/* Spotlight radial seguindo o cursor */}
      <motion.div
        aria-hidden="true"
        style={{ background: spotlight }}
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      <ProjectPreview
        project={project}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        heightClass="h-36"
      />

      <div className="relative z-20 flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-zinc-500">
              {project.category}
            </span>
            <span className="font-mono text-[10px] text-zinc-600">
              {project.year}
            </span>
          </div>

          <h3 className="mt-1.5 text-base font-semibold text-white transition group-hover:text-indigo-300">
            {project.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-400">
            {project.summary}
          </p>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-white/5 bg-white/[0.03] px-2 py-0.5 text-[11px] text-zinc-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelectProject(project)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
          >
            <Info className="h-3.5 w-3.5" />
            Explicação
          </motion.button>
          <div className="flex items-center gap-3">
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Repositório GitHub de ${project.name}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400 transition hover:text-white"
              >
                <Code2 className="h-3.5 w-3.5" />
                GitHub
              </a>
            )}
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 transition hover:text-indigo-200"
            >
              Abrir
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function ProjectGrid({
  projects,
  onSelectProject,
}: ProjectGridProps) {
  const [query, setQuery] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("q") || "";
  });
  const [selectedCategory, setSelectedCategory] = useState<
    "Todos" | ProjectCategory
  >(() => {
    if (typeof window === "undefined") return "Todos";
    const cat = new URLSearchParams(window.location.search).get("cat");
    return CATEGORIES.includes(cat as ProjectCategory)
      ? (cat as ProjectCategory)
      : "Todos";
  });
  const [selectedPlatform, setSelectedPlatform] = useState<
    "Todas" | ProjectPlatform
  >(() => {
    if (typeof window === "undefined") return "Todas";
    const plat = new URLSearchParams(window.location.search).get("plat");
    return PLATFORMS.includes(plat as ProjectPlatform)
      ? (plat as ProjectPlatform)
      : "Todas";
  });
  const [sortBy, setSortBy] = useState<SortOption>(() => {
    if (typeof window === "undefined") return "featured";
    const sort = new URLSearchParams(window.location.search).get("sort");
    return sort === "recent" || sort === "az" ? sort : "featured";
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (query) params.set("q", query);
    else params.delete("q");

    if (selectedCategory !== "Todos") params.set("cat", selectedCategory);
    else params.delete("cat");

    if (selectedPlatform !== "Todas") params.set("plat", selectedPlatform);
    else params.delete("plat");

    if (sortBy !== "featured") params.set("sort", sortBy);
    else params.delete("sort");

    const qs = params.toString();
    const nextUrl = qs
      ? `${window.location.pathname}?${qs}${window.location.hash}`
      : `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }, [query, selectedCategory, selectedPlatform, sortBy]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      const matchCat =
        selectedCategory === "Todos" || p.category === selectedCategory;
      const matchPlat =
        selectedPlatform === "Todas" || p.platform === selectedPlatform;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchPlat && matchQuery;
    });

    if (sortBy === "az") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    }
    if (sortBy === "recent") {
      return [...list].sort((a, b) => Number(b.year) - Number(a.year));
    }
    return [...list].sort(
      (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
    );
  }, [projects, query, selectedCategory, selectedPlatform, sortBy]);

  return (
    <div className="w-full">
      {/* Cabeçalho + Filtros */}
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-sky-300">
            <Sparkles className="h-3 w-3" />
            Índice Completo
          </span>
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Todos os Projetos no Ar
          </h2>
          <p className="mt-1.5 text-sm text-zinc-400">
            Explore os {projects.length} projetos publicados por categoria,
            plataforma ou palavra-chave.
          </p>
        </div>

        {/* Busca + Ordenação */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar projeto ou tag..."
              className="w-full rounded-xl border border-white/10 bg-zinc-900/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none backdrop-blur-md transition focus:border-indigo-500/60"
            />
          </div>

          <div className="relative flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Ordenar projetos"
              className="rounded-xl border border-white/10 bg-zinc-900/70 py-2.5 pl-8 pr-4 text-xs font-medium text-zinc-200 outline-none backdrop-blur-md transition focus:border-indigo-500/60"
            >
              <option value="featured">Destaques</option>
              <option value="recent">Mais recentes</option>
              <option value="az">Ordem A–Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Contador de resultados */}
      <div className="mb-4 flex items-center justify-between text-xs text-zinc-500">
        <span>
          Exibindo <strong className="text-zinc-300">{filtered.length}</strong>{" "}
          de {projects.length} projetos
        </span>
      </div>

      {/* Pills de Filtro com layoutId animado */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <motion.button
                key={cat}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setSelectedCategory(cat)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "text-zinc-950"
                    : "border border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="active-category-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/10 bg-zinc-900/60 p-1">
          {PLATFORMS.map((plat) => {
            const active = selectedPlatform === plat;
            return (
              <motion.button
                key={plat}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setSelectedPlatform(plat)}
                className={`relative rounded-full px-3 py-1 text-xs font-medium transition ${
                  active ? "text-indigo-100" : "text-zinc-400 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="active-platform-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-indigo-500/30"
                  />
                )}
                <span className="relative z-10">{plat}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Grid Clean com Tilt 3D & Spotlight */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#111115]/70 p-12 text-center">
          <p className="text-sm text-zinc-400">
            Nenhum projeto encontrado para esse filtro.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project, idx) => (
            <TiltProjectCard
              key={project.id}
              project={project}
              index={idx}
              onSelectProject={onSelectProject}
            />
          ))}
        </div>
      )}
    </div>
  );
}
