import test from "node:test";
import assert from "node:assert/strict";
import { mergeGitHubRepos, normalizeUrl } from "../src/lib/github-merge.ts";

test("normalizeUrl trims whitespace, trailing slashes and lowercases", () => {
  assert.equal(
    normalizeUrl("  HTTPS://Example.com/app/  "),
    "https://example.com/app"
  );
});

test("mergeGitHubRepos deduplicates known URLs, skips private/forks and adds valid public repos", () => {
  const base = [
    {
      id: "shots",
      name: "Shots",
      summary: "Mockups",
      description: "Mockups",
      url: "https://shots-app.vercel.app/",
      repoUrl: "https://github.com/Henrique1601/shots-studio",
      platform: "Vercel",
      category: "AI & Produtos",
      tags: ["Next.js"],
      accent: "#6366f1",
      status: "No ar",
      year: "2026",
    },
  ];

  const repos = [
    {
      id: 1,
      name: "shots-studio",
      description: "Duplicate by URL",
      html_url: "https://github.com/Henrique1601/shots-studio",
      homepage: "https://shots-app.vercel.app",
      language: "TypeScript",
      fork: false,
      private: false,
      pushed_at: "2026-11-01T00:00:00Z",
    },
    {
      id: 2,
      name: "private-app",
      description: "Should skip",
      html_url: "https://github.com/Henrique1601/private-app",
      homepage: "https://private.vercel.app",
      language: "TypeScript",
      fork: false,
      private: true,
      pushed_at: "2026-11-01T00:00:00Z",
    },
    {
      id: 3,
      name: "new-awesome-tool",
      description: "New tool",
      html_url: "https://github.com/Henrique1601/new-awesome-tool",
      homepage: "https://new-awesome-tool.vercel.app",
      language: "TypeScript",
      topics: ["nextjs", "ai"],
      fork: false,
      private: false,
      pushed_at: "2026-11-10T00:00:00Z",
    },
  ];

  const merged = mergeGitHubRepos(base, repos);
  assert.equal(merged.length, 2);
  assert.equal(merged[1].id, "gh-3");
  assert.equal(merged[1].name, "new awesome tool");
  assert.equal(merged[1].platform, "Vercel");
});
