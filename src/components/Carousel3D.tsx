"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, ExternalLink, Info, Sparkles } from "lucide-react";
import type { ProjectItem } from "@/data/projects";
import { ProjectPreview } from "./ProjectPreview";

interface Carousel3DProps {
  projects: ProjectItem[];
  title: string;
  subtitle: string;
  badge?: string;
  onSelectProject: (project: ProjectItem) => void;
  autoPlayMs?: number;
}

export default function Carousel3D({
  projects,
  title,
  subtitle,
  badge,
  onSelectProject,
  autoPlayMs = 5500,
}: Carousel3DProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isCompact, setIsCompact] = useState(false);

  const total = projects.length;

  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const update = () => setIsCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const next = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = setInterval(next, autoPlayMs);
    return () => clearInterval(timer);
  }, [isPaused, next, autoPlayMs, total]);

  const getOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -45 || info.velocity.x < -300) {
      next();
    } else if (info.offset.x > 45 || info.velocity.x > 300) {
      prev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  const cardStepX = isCompact ? 205 : 290;

  return (
    <div
      className="relative w-full py-6 outline-none"
      tabIndex={0}
      role="region"
      aria-roledescription="carrossel 3D"
      aria-label={title}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Cabeçalho do Carrossel */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          {badge && (
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3 w-3" />
              {badge}
            </span>
          )}
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {title}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">{subtitle}</p>
        </div>

        {/* Controles */}
        <div className="flex items-center gap-2">
          <span className="mr-2 font-mono text-xs text-zinc-500">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </span>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={prev}
            aria-label="Projeto anterior"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-zinc-900/80 text-zinc-300 transition hover:border-white/25 hover:bg-zinc-800 hover:text-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={next}
            aria-label="Próximo projeto"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-zinc-900/80 text-zinc-300 transition hover:border-white/25 hover:bg-zinc-800 hover:text-white"
          >
            <ChevronRight className="h-5 w-5" />
          </motion.button>
        </div>
      </div>

      {/* Palco 3D Coverflow com suporte a Swipe */}
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.12}
        onDragEnd={handleDragEnd}
        className="perspective-1200 relative mx-auto h-[410px] w-full cursor-grab overflow-hidden active:cursor-grabbing sm:h-[430px]"
      >
        <div className="preserve-3d relative flex h-full w-full items-center justify-center">
          <AnimatePresence initial={false}>
            {projects.map((project, index) => {
              const offset = getOffset(index);
              const absOffset = Math.abs(offset);

              if (absOffset > 2) return null;

              const isCenter = offset === 0;
              const translateX = offset * cardStepX;
              const translateZ = -absOffset * 150;
              const rotateY = offset * -24;
              const scale = isCenter ? 1 : Math.max(0.76, 1 - absOffset * 0.12);
              const opacity = isCenter ? 1 : Math.max(0.32, 1 - absOffset * 0.34);
              const zIndex = 20 - absOffset;

              return (
                <motion.div
                  key={project.id}
                  initial={false}
                  animate={{
                    x: translateX,
                    z: translateZ,
                    rotateY,
                    scale,
                    opacity,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 220,
                    damping: 26,
                  }}
                  style={{ zIndex }}
                  data-active={isCenter ? "true" : "false"}
                  onClick={() => {
                    if (!isCenter) setActiveIndex(index);
                  }}
                  className={`absolute w-[300px] sm:w-[370px] ${
                    isCenter ? "cursor-default" : "cursor-pointer"
                  }`}
                >
                  <div
                    className={`group relative overflow-hidden rounded-2xl border bg-[#111115]/95 backdrop-blur-xl transition-all duration-300 ${
                      isCenter
                        ? "border-white/20 shadow-[0_24px_80px_-20px_rgba(99,102,241,0.35)]"
                        : "border-white/10 hover:border-white/20"
                    }`}
                  >
                    <ProjectPreview
                      project={project}
                      sizes="(max-width: 640px) 300px, 370px"
                      heightClass="h-44"
                      draggable={false}
                    />

                    <div className="p-5">
                      <h3 className="truncate text-lg font-semibold text-white">
                        {project.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 min-h-[40px] text-sm leading-relaxed text-zinc-400">
                        {project.summary}
                      </p>

                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {project.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-zinc-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div
                        className={`mt-5 flex items-center gap-2 border-t border-white/10 pt-4 ${
                          isCenter ? "" : "pointer-events-none"
                        }`}
                      >
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
                        >
                          Visitar site
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectProject(project);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/20 hover:bg-white/10"
                        >
                          <Info className="h-3.5 w-3.5" />
                          Resumo
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Indicadores */}
      <div className="mt-4 flex justify-center gap-1.5">
        {projects.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            aria-label={`Ir para ${p.name}`}
            onClick={() => setActiveIndex(idx)}
            className={`h-1.5 rounded-full transition-all ${
              idx === activeIndex
                ? "w-7 bg-indigo-400"
                : "w-1.5 bg-zinc-700 hover:bg-zinc-500"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
