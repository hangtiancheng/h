# AGENTS.md

Ignore chunks directory

## Docs site

- Fumadocs UI and MDX on TanStack Start. Configuration is in `vite.config.ts` and `source.config.ts`, content is in `docs/`, and static assets are in `public/`.
- `pnpm dev` / `pnpm build` / `pnpm preview`. GitHub Pages serves the static `out/` directory at base `/h`.
- Navigation is configured in `src/components/layout.tsx`. Each section's `meta.json` controls its sidebar order.
- MDX provides Fumadocs `Tabs`, `Tab`, `Callout`, `Accordions`, and `Accordion`. Mermaid fences render via `remarkMdxMermaid`.
- The build emits a sitemap, a static search index, `llms.txt`, `llms-full.txt`, and each page as Markdown alongside its HTML output.
