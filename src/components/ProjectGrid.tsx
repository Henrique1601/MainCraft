"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, ExternalLink, Info, Sparkles } from "lucide-react";
import type { ProjectCategory, ProjectItem, ProjectPlatform } from "@/data/projects";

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

export default function ProjectGrid({
  projects,
  onSelectProject,
}: ProjectGridProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "Todos" | ProjectCategory
  >("Todos");
  const [selectedPlatform, setSelectedPlatform] = useState<
    "Todas" | ProjectPlatform
  >("Todas");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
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
  }, [projects, query, selectedCategory, selectedPlatform]);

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

        {/* Busca */}
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar projeto ou tag..."
            className="w-full rounded-xl border border-white/10 bg-zinc-900/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none backdrop-blur-md transition focus:border-indigo-500/60"
          />
        </div>
      </div>

      {/* Pills de Filtro */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                selectedCategory === cat
                  ? "bg-white text-zinc-950"
                  : "border border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-zinc-900/60 p-1">
          {PLATFORMS.map((plat) => (
            <button
              key={plat}
              type="button"
              onClick={() => setSelectedPlatform(plat)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedPlatform === plat
                  ? "bg-indigo-500/25 text-indigo-200"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {plat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Clean */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#111115]/70 p-12 text-center">
          <p className="text-sm text-zinc-400">
            Nenhum projeto encontrado para esse filtro.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.25) }}
              whileHover={{ y: -4 }}
              className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111115]/85 p-5 backdrop-blur-md transition hover:border-white/20 hover:bg-[#15151b]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: project.accent }}
                    />
                    <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                      {project.platform}
                    </span>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-400">
                    {project.category}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-semibold text-white transition group-hover:text-indigo-300">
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
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
                >
                  <Info className="h-3.5 w-3.5" />
                  Explicação
                </button>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 transition hover:text-indigo-200"
                >
                  Abrir site
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
