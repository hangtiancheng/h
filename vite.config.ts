import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { defineConfig, runnerImport, type UserConfig } from "vite";
import { basePath } from "./src/lib/site.ts";

const base = basePath + "/";
const outDir = "out";
const preview = { host: "127.0.0.1", port: 4173 };

export default defineConfig(
  async ({ command, isPreview, mode }): Promise<UserConfig> => {
    const { pages, files } =
      command === "build"
        ? await (
            await runnerImport<typeof import("./src/lib/exports.server.ts")>(
              "./src/lib/exports.server.ts",
              { plugins: [fumadocsMdx()] },
            )
          ).module.staticPaths()
        : { pages: [], files: [] };

    const app: UserConfig = {
      base,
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
        fumadocsMdx({ index: false }),
        tailwindcss(),
        tanstackStart({
          router: { basepath: basePath },
          prerender: {
            enabled: true,
            autoStaticPathsDiscovery: false,
            crawlLinks: false,
            failOnError: true,
            concurrency: 8,
          },
          pages: [...pages, ...files].map((path) => ({
            path,
            prerender: {
              outputPath: path.endsWith("/") ? path + "index.html" : path,
            },
          })),
        }),
        react(),
      ],
    };

    return isPreview && mode === "static-preview"
      ? { base, preview, appType: "mpa", build: { outDir } }
      : app;
  },
);
