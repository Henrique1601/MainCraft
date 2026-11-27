"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { Boxes, Orbit, Search } from "lucide-react";

interface NavbarProps {
  totalProjects: number;
  constellationMode: boolean;
  onToggleConstellation: () => void;
  onOpenCommandPalette: () => void;
}

export default function Navbar({
  totalProjects,
  constellationMode,
  onToggleConstellation,
  onOpenCommandPalette,
}: NavbarProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#09090b]/75 backdrop-blur-xl">
      {/* Barra de progresso no scroll */}
      <motion.div
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400"
      />

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a
          href="#topo"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
            <Boxes className="h-4 w-4" />
          </span>
          <span>MainCraft</span>
        </a>

        <nav className="hidden items-center gap-6 text-xs font-medium text-zinc-400 md:flex">
          <a href="#produtos" className="transition hover:text-white">
            IA & Produtos
          </a>
          <a href="#comercial" className="transition hover:text-white">
            Comerciais
          </a>
          <a href="#labs" className="transition hover:text-white">
            Labs 3D
          </a>
          <a href="#catalogo" className="transition hover:text-white">
            Catálogo
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleConstellation}
            aria-pressed={constellationMode}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
              constellationMode
                ? "border-indigo-400/60 bg-indigo-500/25 text-indigo-100 shadow-[0_0_20px_rgba(99,102,241,0.35)]"
                : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
            }`}
          >
            <Orbit className="h-3.5 w-3.5 text-indigo-300" />
            <span>Constelação 3D</span>
          </button>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Abrir busca rápida (Ctrl+K)"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-zinc-300 transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
          >
            <Search className="h-3.5 w-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Buscar</span>
            <kbd className="hidden rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline">
              Ctrl K
            </kbd>
          </button>

          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300 sm:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            {totalProjects} no ar
          </span>
        </div>
      </div>
    </header>
  );
}
