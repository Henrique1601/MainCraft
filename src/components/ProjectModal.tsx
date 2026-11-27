"use client";

import { useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink, Layers, Calendar, Globe, Code2 } from "lucide-react";
import type { ProjectItem } from "@/data/projects";

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-[#111115] shadow-2xl"
          >
            {/* Header visual */}
            <div
              className="relative h-48 w-full border-b border-white/10 bg-zinc-950"
              style={
                !project.screenshotUrl
                  ? {
                      background: `radial-gradient(circle at 80% 20%, ${project.accent}35, transparent 60%), linear-gradient(135deg, #13131a 0%, #09090b 100%)`,
                    }
                  : undefined
              }
            >
              {project.screenshotUrl ? (
                <Image
                  src={project.screenshotUrl}
                  alt={project.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 512px"
                  className="object-cover object-top"
                />
              ) : (
                <div className="flex h-full flex-col justify-end p-6">
                  <span
                    className="mb-2 h-1.5 w-10 rounded-full"
                    style={{ backgroundColor: project.accent }}
                  />
                  <span className="font-mono text-xs uppercase tracking-widest text-zinc-400">
                    {project.category}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar detalhes"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/70 text-zinc-300 backdrop-blur-md transition hover:bg-black hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Corpo */}
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-zinc-200">
                  <Globe className="h-3 w-3 text-indigo-400" />
                  {project.platform}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5">
                  <Layers className="h-3 w-3 text-sky-400" />
                  {project.category}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5">
                  <Calendar className="h-3 w-3 text-zinc-400" />
                  {project.year}
                </span>
              </div>

              <h3
                id="project-modal-title"
                className="mt-4 text-2xl font-semibold text-white"
              >
                {project.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                {project.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <span className="truncate font-mono text-xs text-zinc-500">
                  {project.url.replace("https://", "")}
                </span>
                <div className="flex items-center gap-2">
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/10"
                    >
                      <Code2 className="h-4 w-4" />
                      GitHub
                    </a>
                  )}
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
                  >
                    Abrir projeto
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
