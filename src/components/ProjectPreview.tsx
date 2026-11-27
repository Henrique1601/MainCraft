"use client";

import Image from "next/image";
import { Globe } from "lucide-react";
import type { ProjectItem } from "@/data/projects";

export function StatusBadge({ project }: { project: ProjectItem }) {
  const offline = project.isOnline === false;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium backdrop-blur-md ${
        offline
          ? "border-amber-500/30 bg-amber-500/15 text-amber-300"
          : "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          offline ? "bg-amber-400" : "bg-emerald-400"
        }`}
      />
      {offline ? "Oscilando" : project.status}
    </span>
  );
}

interface ProjectPreviewProps {
  project: ProjectItem;
  sizes: string;
  heightClass?: string;
  showBadges?: boolean;
  hoverZoom?: boolean;
  draggable?: boolean;
}

export function ProjectPreview({
  project,
  sizes,
  heightClass = "h-44",
  showBadges = true,
  hoverZoom = true,
  draggable = true,
}: ProjectPreviewProps) {
  return (
    <div
      className={`relative ${heightClass} w-full overflow-hidden border-b border-white/10 bg-zinc-950`}
    >
      {project.screenshotUrl ? (
        <Image
          src={project.screenshotUrl}
          alt={`Preview de ${project.name}`}
          fill
          sizes={sizes}
          draggable={draggable}
          className={`object-cover object-top transition duration-500 ${
            hoverZoom ? "group-hover:scale-105" : ""
          }`}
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
              className="h-7 w-7 opacity-25"
              style={{ color: project.accent }}
            />
          </div>
        </div>
      )}

      {showBadges && (
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-full border border-white/15 bg-black/70 px-2.5 py-0.5 font-mono text-[10px] font-medium text-zinc-200 backdrop-blur-md">
            {project.platform}
          </span>
          <StatusBadge project={project} />
        </div>
      )}
    </div>
  );
}
