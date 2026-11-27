# 🏛️ Decisões Arquiteturais (ADRs)

## ADR-001: Stack Next.js App Router + React Three Fiber + Framer Motion
- **Contexto:** O usuário pediu um hub moderno, clean, explicativo e resumido com animações 3D ligadas ao scroll e carrosséis 3D.
- **Decisão:** Utilizar Next.js (App Router, TypeScript, Tailwind CSS), `three` + `@react-three/fiber` + `@react-three/drei` para cena 3D reativa ao scroll, e Framer Motion + CSS 3D perspective para o carrossel 3D interativo e transições fluidas.
- **Motivo:** Carrossel 3D em CSS/Framer Motion garante nitidez máxima de tipografia, thumbnails e interação instantânea (arraste, clique, teclado, acessibilidade), enquanto o canvas WebGL React Three Fiber no fundo cria profundidade espacial real sincronizada com `window.scrollY`.

## ADR-002: Catálogo Centralizado em `src/data/projects.ts`
- **Contexto:** Os projetos vêm de múltiplas plataformas (Netlify, Lovable, Vercel).
- **Decisão:** Centralizar todos os projetos em um arquivo tipado `src/data/projects.ts` com categorias (`AI & Agents`, `SaaS & Tools`, `Comercial & Landing Pages`, `Experimentos & Labs`), stack, resumo explicativo e URL ao vivo.
