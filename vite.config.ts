import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { defineConfig, runnerImport, type UserConfig } from "vite";
import { siteBase, siteOrigin } from "./src/lib/site.ts";

const outDir = "out";
const preview = { host: "127.0.0.1", port: 4173 };

export default defineConfig(
  async ({ command, isPreview, mode }): Promise<UserConfig> => {
    // TanStack Start also uses Vite preview internally during prerendering.
    if (isPreview && mode === "static-preview") {
      return { base: siteBase, preview, appType: "mpa", build: { outDir } };
    }

    const { pages, files } =
      command === "build"
        ? await (
            await runnerImport<typeof import("./src/lib/llms.server.ts")>(
              "./src/lib/llms.server.ts",
              { plugins: [fumadocsMdx()] },
            )
          ).module.staticPaths()
        : { pages: [], files: [] };

    return {
      base: siteBase,
      server: { port: 3000 },
      preview,
      environments: {
        client: { build: { outDir } },
        ssr: { build: { outDir: ".tanstack/server" } },
      },
      resolve: {
        noExternal: ["fumadocs-core", "fumadocs-ui", "@fumadocs/base-ui"],
      },
      plugins: [
        fumadocsMdx(),
        tailwindcss(),
        tanstackStart({
          prerender: {
            enabled: true,
            autoStaticPathsDiscovery: false,
            crawlLinks: false,
            failOnError: true,
            concurrency: 8,
          },
          pages: [
            ...pages.map((path) => ({ path })),
            ...files.map((path) => ({ path, sitemap: { exclude: true } })),
            {
              path: "/404",
              prerender: { outputPath: "/404.html" },
              sitemap: { exclude: true },
            },
          ],
          sitemap: { host: `${siteOrigin}${siteBase}` },
        }),
        react(),
      ],
    };
  },
);
