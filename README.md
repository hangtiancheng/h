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

The `chunks/` directory additionally holds an **algorithm notebook** — curated
solutions in Go, JavaScript, and TypeScript for dynamic programming, graphs,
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

## Repository layout

```
h/
├── docs/                        # Markdown/MDX and per-section meta.json
├── public/                      # static assets, robots.txt, and 404.html
├── src/                         # TanStack Start routes and Fumadocs UI
├── source.config.ts             # Fumadocs MDX plugins
├── vite.config.ts               # Vite and static prerendering at /h
└── chunks/                      # algorithm notebook (Go / JS / TS)
```

## Machine-readable outputs

- `sitemap.xml`, `llms.txt`, and `llms-full.txt` are generated at the site root.
- Every page has a Markdown version: replace the `.html` suffix of its URL with
  `.md` (e.g. <https://hangtiancheng.github.io/h/base/js.md>). Section landing
  pages use `index.md` (e.g. <https://hangtiancheng.github.io/h/base/index.md>).
