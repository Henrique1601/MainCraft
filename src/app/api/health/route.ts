import { NextResponse } from "next/server";
import { getAllProjects } from "@/lib/github-sync";

export const revalidate = 3600;

async function checkUrlOnline(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(2000),
      next: { revalidate: 3600 },
    });
    return res.ok || res.status === 405 || res.status === 403;
  } catch {
    return false;
  }
}

async function runWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let index = 0;

  async function next() {
    while (index < items.length) {
      const current = index++;
      results[current] = await worker(items[current]);
    }
  }

  const pool = Array.from({ length: Math.min(limit, items.length) }, () =>
    next()
  );
  await Promise.all(pool);
  return results;
}

export async function GET() {
  const projects = await getAllProjects();
  const statuses = await runWithConcurrency(projects, 8, async (project) => ({
    id: project.id,
    isOnline: await checkUrlOnline(project.url),
  }));

  const map: Record<string, boolean> = {};
  for (const item of statuses) {
    map[item.id] = item.isOnline;
  }

  return NextResponse.json(
    { statuses: map, checkedAt: new Date().toISOString() },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
      },
    }
  );
}
