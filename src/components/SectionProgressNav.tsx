"use client";

import { useEffect, useState } from "react";

const CHAPTERS = [
  { id: "topo", label: "01 Hero" },
  { id: "produtos", label: "02 IA" },
  { id: "comercial", label: "03 Marcas" },
  { id: "labs", label: "04 Labs" },
  { id: "catalogo", label: "05 Índice" },
];

export default function SectionProgressNav() {
  const [activeId, setActiveId] = useState("topo");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 }
    );

    for (const ch of CHAPTERS) {
      const el = document.getElementById(ch.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <aside
      aria-label="Navegação por capítulos"
      className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-2 xl:flex"
    >
      {CHAPTERS.map((ch) => {
        const isActive = activeId === ch.id;
        return (
          <a
            key={ch.id}
            href={`#${ch.id}`}
            className={`group flex items-center justify-end gap-2 font-mono text-[11px] transition ${
              isActive
                ? "text-indigo-300"
                : "text-zinc-600 hover:text-zinc-300"
            }`}
          >
            <span
              className={`transition-opacity ${
                isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              }`}
            >
              {ch.label}
            </span>
            <span
              className={`h-1.5 rounded-full transition-all ${
                isActive
                  ? "w-5 bg-indigo-400"
                  : "w-1.5 bg-zinc-700 group-hover:bg-zinc-400"
              }`}
            />
          </a>
        );
      })}
    </aside>
  );
}
