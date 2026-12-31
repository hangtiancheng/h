# AGENTS.md

Ignore scripts directory

## Docs site

- Fumadocs UI and MDX on TanStack Start. Configuration is in `vite.config.ts` and `source.config.ts`, content is in `docs/`, and static assets are in `public/`.
- `pnpm dev` / `pnpm build` / `pnpm preview`. GitHub Pages serves the static `out/` directory at base `/h`.
- Navigation is configured in `src/components/layout.tsx`. Each section's `meta.json` controls its sidebar order.
- MDX provides Fumadocs `Tabs`, `Tab`, `Callout`, `Accordions`, and `Accordion`, plus `:::note`/`:::tip`/`:::warning`/`:::danger` directive callouts. Mermaid fences render via `remarkMdxMermaid`.
- Internal document links use paths relative to the source file (for example `./next.mdx`); Fumadocs resolves them to page routes, and Markdown exports rewrite them to canonical `.md` URLs.
- The build emits a sitemap, `search.json`, `llms.txt`, `llms-full.txt`, and each page as Markdown alongside its HTML output.
