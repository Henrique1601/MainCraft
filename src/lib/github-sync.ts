import { PROJECTS, type ProjectItem } from "@/data/projects";
import { mergeGitHubRepos, type GitHubRepo } from "@/lib/github-merge";

export async function getAllProjects(): Promise<ProjectItem[]> {
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const res = await fetch(
      "https://api.github.com/users/Henrique1601/repos?per_page=100&sort=updated",
      {
        headers,
        next: { revalidate: 3600 },
      }
    );

    if (!res.ok) {
      return PROJECTS;
    }

    const repos: GitHubRepo[] = await res.json();
    return mergeGitHubRepos(PROJECTS, repos);
  } catch {
    return PROJECTS;
  }
}
