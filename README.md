<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/h-icon.svg" />
  <img src="public/h-mark.svg" alt="Yukino Homepage" width="96" />
</picture>

# Homepage

**A personal technical knowledge base covering base engineering topics, frontend,
and backend — plus an algorithm notebook.**

Built with [Fumadocs](https://www.fumadocs.dev/) and [TanStack Start](https://tanstack.com/start), deployed to GitHub Pages at
<https://hangtiancheng.github.io/h/>.

![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Go](https://img.shields.io/badge/Go-1.26-00ADD8?logo=go&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-f5a623.svg)

</div>

---

## What's inside

| Area         | Topics                                                                                          |
| ------------ | ----------------------------------------------------------------------------------------------- |
| **Base**     | CSS, Git, JavaScript/TypeScript, Go, Linux, Networking, and a 15-chapter agent primer           |
| **Frontend** | React, Next.js, React Router, RSC, Vite, Vitest, Vue 3, Vue Router, Pinia, Zustand, Lit, Sentry |
| **Backend**  | MySQL, Redis                                                                                    |
| **QA**       | Interview-style question banks                                                                  |

The `scripts/` directory additionally holds an **algorithm notebook** — curated
solutions in Go and TypeScript for dynamic programming, graphs,
heaps, and other classic problem families — with an ACM-style stdin/stdout
harness.

## Getting started

Prerequisites: **Node.js 24** and **pnpm**.

```sh
pnpm install
pnpm dev       # start the dev server with HMR (http://localhost:3000/h/)
```

| Command          | Description                                   |
| ---------------- | --------------------------------------------- |
| `pnpm dev`       | Start the local dev server                    |
| `pnpm build`     | Statically build the site into `out/`         |
| `pnpm preview`   | Preview the build at http://127.0.0.1:4173/h/ |
| `pnpm typecheck` | Type-check the repo                           |
| `pnpm lint`      | Lint and auto-fix with ESLint                 |
| `pnpm format`    | Format the repo with Prettier                 |

## Chunk utilities

See the [scripts utilities guide](scripts/README.md) to generate ns-3 fixtures or scan dependencies.

## Repository layout

```
h/
├── docs/                        # Markdown/MDX and per-section meta.json
├── public/                      # static assets and robots.txt
├── src/                         # TanStack Start routes and Fumadocs UI
├── source.config.ts             # Fumadocs MDX plugins
├── vite.config.ts               # Vite and static prerendering at /h
└── scripts/                      # algorithm notebook (Go / TS)
```

## Machine-readable outputs

- `sitemap.xml`, `search.json`, `llms.txt`, and `llms-full.txt` are generated at the site root.
- Every page has a Markdown version at the same route with `.md` appended after
  removing the trailing slash (e.g. `/h/base/js/` ->
  <https://hangtiancheng.github.io/h/base/js.md>). Section landing pages map to
  `/h/base.md` and the home page maps to `/h/index.md`.
