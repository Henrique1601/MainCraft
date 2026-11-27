# 🏛️ Decisões Arquiteturais (ADRs)

## ADR-001: Stack Next.js App Router + React Three Fiber + Framer Motion
- **Decisão:** Next.js 16 (App Router, TypeScript, Tailwind v4), `three` + `@react-three/fiber` para o globo 3D reativo ao scroll e Framer Motion para os 3 carrosséis 3D e transições.

## ADR-002: Catálogo Centralizado + GitHub Auto-Sync (ISR 1h)
- **Decisão:** Base curada em `src/data/projects.ts` mesclada com repositórios públicos via `src/lib/github-sync.ts` (suporta `GITHUB_TOKEN` opcional para evitar rate limit).

## ADR-003: Globo 3D Fibonacci + Inércia Exponencial
- **Decisão:** 460 pontos em espiral de Fibonacci em 1 draw call, núcleo metálico, 2 órbitas com satélites, parallax com mouse e damping exponencial com cache de `maxScroll` via `ResizeObserver` (zero reflow).

## ADR-004: Health Check Desacoplado (`/api/health`)
- **Decisão:** Verificação `HEAD` das URLs movida do SSR para `/api/health` com pool de concorrência (8 em 8) e cache CDN de 1h, mantendo o carregamento inicial instantâneo.

## ADR-005: Previews WebP + Componentização DRY
- **Decisão:** Previews convertidos de PNG (6.85 MB) para WebP (1.30 MB) e UI compartilhada via `ProjectPreview` e `StatusBadge`.
