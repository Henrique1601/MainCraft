"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ExternalLink,
  Layers,
  Calendar,
  Globe,
  Code2,
  Monitor,
  Smartphone,
  Eye,
  Image as ImageIcon,
  Copy,
  Check,
} from "lucide-react";
import type { ProjectItem } from "@/data/projects";
import { ProjectPreview, StatusBadge } from "./ProjectPreview";

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [viewMode, setViewMode] = useState<"print" | "live">("print");
  const [deviceMode, setDeviceMode] = useState<"desktop" | "mobile">("desktop");
  const [copied, setCopied] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const handleClose = () => {
    setViewMode("print");
    setDeviceMode("desktop");
    setCopied(false);
    onClose();
    requestAnimationFrame(() => previousFocusRef.current?.focus());
  };

  const handleCopyShareLink = async () => {
    if (!project) return;
    const shareUrl = `${window.location.origin}/?project=${encodeURIComponent(
      project.id
    )}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback silencioso
    }
  };

  useEffect(() => {
    if (!project) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = setTimeout(() => closeBtnRef.current?.focus(), 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setViewMode("print");
        setDeviceMode("desktop");
        onClose();
        requestAnimationFrame(() => previousFocusRef.current?.focus());
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  const canEmbedLive =
    project !== null && !project.url.includes("github.com");

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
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
            className={`relative max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-white/15 bg-[#111115] shadow-2xl transition-all ${
              viewMode === "live" ? "max-w-4xl" : "max-w-lg"
            }`}
          >
            {/* Barra superior de controle */}
            <div className="flex items-center justify-between border-b border-white/10 bg-zinc-950/80 px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setViewMode("print")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    viewMode === "print"
                      ? "bg-white text-zinc-950"
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Print
                </button>
                {canEmbedLive && (
                  <button
                    type="button"
                    onClick={() => setViewMode("live")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      viewMode === "live"
                        ? "bg-indigo-500 text-white"
                        : "text-zinc-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Ao vivo
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {viewMode === "live" && (
                  <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-0.5">
                    <button
                      type="button"
                      onClick={() => setDeviceMode("desktop")}
                      aria-label="Modo Desktop"
                      className={`rounded-md p-1 transition ${
                        deviceMode === "desktop"
                          ? "bg-white/15 text-white"
                          : "text-zinc-500 hover:text-zinc-200"
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeviceMode("mobile")}
                      aria-label="Modo Mobile"
                      className={`rounded-md p-1 transition ${
                        deviceMode === "mobile"
                          ? "bg-white/15 text-white"
                          : "text-zinc-500 hover:text-zinc-200"
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={handleClose}
                  aria-label="Fechar detalhes"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/70 text-zinc-300 transition hover:bg-black hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Área Visual: Print ou Live Iframe */}
            {viewMode === "live" && canEmbedLive ? (
              <div className="flex flex-col items-center border-b border-white/10 bg-zinc-950 p-3">
                <iframe
                  src={project.url}
                  title={`Preview ao vivo de ${project.name}`}
                  className={`h-[min(360px,44vh)] rounded-xl border border-white/10 bg-white transition-all duration-300 ${
                    deviceMode === "mobile" ? "w-[360px]" : "w-full"
                  }`}
                  loading="lazy"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                />
                <p className="mt-2 text-[11px] text-zinc-500">
                  Caso algum site bloqueie exibição embutida, clique em{" "}
                  <strong className="text-zinc-300">Abrir projeto</strong>.
                </p>
              </div>
            ) : (
              <ProjectPreview
                project={project}
                sizes="(max-width: 640px) 100vw, 512px"
                heightClass="h-48"
                showBadges={false}
                hoverZoom={false}
              />
            )}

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
                <StatusBadge project={project} />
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
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/10"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" />
                        Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copiar link
                      </>
                    )}
                  </button>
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
