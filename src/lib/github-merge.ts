import type { ProjectItem } from "../data/projects";

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  fork: boolean;
  private: boolean;
  pushed_at: string;
}

export function normalizeUrl(url: string): string {
  return url.trim().replace(/\/+$/, "").toLowerCase();
}

export function mergeGitHubRepos(
  baseProjects: ProjectItem[],
  repos: GitHubRepo[]
): ProjectItem[] {
  const knownUrls = new Set(baseProjects.map((p) => normalizeUrl(p.url)));
  const knownRepos = new Set(
    baseProjects.filter((p) => p.repoUrl).map((p) => normalizeUrl(p.repoUrl!))
  );

  const dynamicProjects: ProjectItem[] = [];

  for (const repo of repos) {
    if (repo.private || repo.fork || !repo.homepage) continue;

    const cleanHome = repo.homepage.trim();
    if (
      !cleanHome.startsWith("http") ||
      cleanHome.includes("github.com/Henrique1601") ||
      cleanHome.includes("maincraft-hub.vercel.app")
    ) {
      continue;
    }

    const normHome = normalizeUrl(cleanHome);
    const normRepo = normalizeUrl(repo.html_url);

    if (knownUrls.has(normHome) || knownRepos.has(normRepo)) {
      continue;
    }

    knownUrls.add(normHome);
    knownRepos.add(normRepo);

    const isVercel = cleanHome.includes("vercel.app");
    const isNetlify = cleanHome.includes("netlify.app");

    dynamicProjects.push({
      id: `gh-${repo.id}`,
      name: repo.name.replace(/[-_]/g, " "),
      summary:
        repo.description ||
        `Projeto publicado a partir do repositório ${repo.name}.`,
      description:
        repo.description ||
        `Aplicação sincronizada automaticamente do repositório GitHub ${repo.name}.`,
      url: cleanHome,
      repoUrl: repo.html_url,
      platform: isVercel ? "Vercel" : isNetlify ? "Netlify" : "GitHub",
      category: "Utilitários & Labs",
      tags:
        repo.topics && repo.topics.length > 0
          ? repo.topics.slice(0, 3)
          : [repo.language || "Web", "GitHub Sync"],
      accent: isVercel ? "#6366f1" : "#38bdf8",
      status: "No ar",
      year: new Date(repo.pushed_at).getFullYear().toString(),
    });
  }

  return [...baseProjects, ...dynamicProjects];
}
