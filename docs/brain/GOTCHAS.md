# ⚠️ Gotchas & Armadilhas Conhecidas

1. **SSR vs WebGL (`window` / `Canvas`):** Componentes do `@react-three/fiber` precisam de `'use client'` e importação dinâmica (`next/dynamic` com `ssr: false`) para nunca quebrar o `next build` no servidor.
2. **React 19 + `@react-three/fiber`:** Caso haja conflito de peer dependencies com React 19, usar `@react-three/fiber@^9` ou `--legacy-peer-deps` se necessário. Verificar versão instalada do React antes.
3. **Imagens externas (Lovable screenshots):** Usar `<img>` padrão ou configurar `images.remotePatterns` no `next.config.ts` para `screenshot2.lovable.dev` se usar `next/image`.
4. **Performance 60fps:** Limitar partículas/geometrias no WebGL, usar `dpr={[1, 1.5]}` e respeitar `prefers-reduced-motion`.
