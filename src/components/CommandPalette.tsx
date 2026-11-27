"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ExternalLink, Info, X } from "lucide-react";
import type { ProjectItem } from "@/data/projects";

interface CommandPaletteProps {
  projects: ProjectItem[];
  open: boolean;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

export default function CommandPalette({
  projects,
  open,
  onClose,
  onSelectProject,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(timer);
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects.slice(0, 8);
    return projects
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.platform.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 10);
  }, [projects, query]);

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-label="Busca rápida de projetos"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-[#111115] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") handleClose();
                  if (e.key === "Enter" && results[0]) {
                    handleClose();
                    onSelectProject(results[0]);
                  }
                }}
                placeholder="Buscar projeto, tecnologia ou plataforma..."
                className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 outline-none"
              />
              <button
                type="button"
                onClick={handleClose}
                aria-label="Fechar busca rápida"
                className="rounded-lg p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {results.length === 0 ? (
                <p className="py-8 text-center text-xs text-zinc-500">
                  Nenhum projeto encontrado.
                </p>
              ) : (
                results.map((project) => (
                  <div
                    key={project.id}
                    className="group flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition hover:bg-white/[0.06]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        onSelectProject(project);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: project.accent }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">
                          {project.name}
                        </p>
                        <p className="truncate text-xs text-zinc-400">
                          {project.platform} • {project.summary}
                        </p>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          handleClose();
                          onSelectProject(project);
                        }}
                        aria-label={`Detalhes de ${project.name}`}
                        className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-zinc-300 transition hover:bg-white/10 hover:text-white"
                      >
                        <Info className="h-3.5 w-3.5" />
                      </button>
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Abrir ${project.name}`}
                        className="rounded-lg bg-white/10 p-1.5 text-white transition hover:bg-white hover:text-zinc-950"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 bg-zinc-950/60 px-4 py-2 text-[11px] text-zinc-500">
              <span>Enter para abrir resumo</span>
              <span>Esc para fechar</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
