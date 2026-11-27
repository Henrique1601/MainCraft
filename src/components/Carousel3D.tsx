"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence, type PanInfo } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Info,
  Globe,
  Sparkles,
} from "lucide-react";
import type { ProjectItem } from "@/data/projects";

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

  const total = projects.length;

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
          <button
            type="button"
            onClick={prev}
            aria-label="Projeto anterior"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-zinc-900/80 text-zinc-300 transition hover:border-white/25 hover:bg-zinc-800 hover:text-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Próximo projeto"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-zinc-900/80 text-zinc-300 transition hover:border-white/25 hover:bg-zinc-800 hover:text-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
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
              const translateX = offset * 290;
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
                  className={`absolute w-[310px] sm:w-[370px] ${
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
                    {/* Área visual / Preview */}
                    <div className="relative h-44 w-full overflow-hidden border-b border-white/10 bg-zinc-950">
                      {project.screenshotUrl ? (
                        <Image
                          src={project.screenshotUrl}
                          alt={`Preview de ${project.name}`}
                          fill
                          sizes="(max-width: 640px) 310px, 370px"
                          className="object-cover object-top transition duration-500 group-hover:scale-105"
                          draggable={false}
                        />
                      ) : (
                        <div
                          className="relative flex h-full w-full flex-col justify-between p-4"
                          style={{
                            background: `radial-gradient(circle at 80% 20%, ${project.accent}28, transparent 60%), linear-gradient(135deg, #121218 0%, #09090b 100%)`,
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span className="h-2 w-2 rounded-full bg-white/20" />
                              <span className="h-2 w-2 rounded-full bg-white/20" />
                              <span className="h-2 w-2 rounded-full bg-white/20" />
                            </div>
                            <span className="rounded-md border border-white/10 bg-black/40 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
                              {project.url.replace("https://", "")}
                            </span>
                          </div>

                          <div className="flex items-end justify-between">
                            <div>
                              <span
                                className="inline-block h-1.5 w-8 rounded-full"
                                style={{ backgroundColor: project.accent }}
                              />
                              <p className="mt-2 font-mono text-xs uppercase tracking-widest text-zinc-400">
                                {project.category}
                              </p>
                            </div>
                            <Globe
                              className="h-8 w-8 opacity-25"
                              style={{ color: project.accent }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Badge plataforma + status */}
                      <div className="absolute left-3 top-3 flex items-center gap-1.5">
                        <span className="rounded-full border border-white/15 bg-black/70 px-2.5 py-0.5 text-[11px] font-medium text-zinc-200 backdrop-blur-md">
                          {project.platform}
                        </span>
                        <span
                          className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium backdrop-blur-md ${
                            project.isOnline === false
                              ? "border-amber-500/30 bg-amber-500/15 text-amber-300"
                              : "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              project.isOnline === false
                                ? "bg-amber-400"
                                : "bg-emerald-400"
                            }`}
                          />
                          {project.isOnline === false ? "Oscilando" : project.status}
                        </span>
                      </div>
                    </div>

                    {/* Conteúdo resumido */}
                    <div className="p-5">
                      <h3 className="truncate text-lg font-semibold text-white">
                        {project.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 min-h-[40px] text-sm leading-relaxed text-zinc-400">
                        {project.summary}
                      </p>

                      {/* Tags */}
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

                      {/* Ações */}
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
