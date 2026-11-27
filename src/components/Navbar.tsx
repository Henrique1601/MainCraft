"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { Boxes } from "lucide-react";

export default function Navbar({ totalProjects }: { totalProjects: number }) {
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
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            {totalProjects} no ar
          </span>
        </div>
      </div>
    </header>
  );
}
