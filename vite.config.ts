import { globSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { getSlugs } from "fumadocs-core/source";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { defineConfig, type UserConfig } from "vite";
import {
  basePath,
  htmlPath,
  markdownPath,
  pageSlugs,
  searchPath,
} from "./src/lib/site.ts";

const docPaths = globSync("**/*.{md,mdx}", { cwd: "docs" })
  .sort()
  .flatMap((file) => [
    htmlPath(pageSlugs(file, getSlugs(file))),
    markdownPath(file),
  ]);

const base = basePath + "/";
const outDir = "out";
const preview = { host: "127.0.0.1", port: 4173 };

const app = {
  base,
  server: { port: 3000 },
  preview,
  environments: {
    client: { build: { outDir } },
    ssr: { build: { outDir: ".tanstack/server" } },
  },
  resolve: {
    noExternal: ["fumadocs-core", "fumadocs-ui"],
  },
  plugins: [
    fumadocsMdx({ index: false }),
    tailwindcss(),
    tanstackStart({
      router: { basepath: basePath },
      prerender: {
        enabled: true,
        autoStaticPathsDiscovery: false,
        crawlLinks: false,
      },
      pages: [
        ...docPaths,
        searchPath,
        "/llms.txt",
        "/llms-full.txt",
        "/sitemap.xml",
      ].map((path) => ({
        path,
        prerender: {
          outputPath: path.endsWith("/") ? path + "index.html" : path,
        },
      })),
    }),
    react(),
  ],
} satisfies UserConfig;

export default defineConfig(({ isPreview, mode }) =>
  isPreview && mode === "static-preview"
    ? { base, preview, appType: "mpa", build: { outDir } }
    : app,
);
