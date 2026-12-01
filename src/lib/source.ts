import { loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import { basePath, htmlPath, pageSlugs } from "./site";

const docs = defineDocs({
  dir: "docs",
  docs: {
    async: true,
    lastModified: true,
    postprocess: { includeProcessedMarkdown: true },
  },
});

export const source = loader({
  source: docs.toFumadocsSource(),
  baseUrl: basePath,
  slugs: (file, defaults) => pageSlugs(file.path, defaults()),
  url: (slugs) => basePath + htmlPath(slugs),
});

export type DocPage = typeof source.$inferPage;

export function findPage(path: string) {
  const slugs = path.split("/").filter(Boolean);
  if (slugs.at(-1) === "index.html") slugs.pop();

  const page = source.getPage(slugs);
  if (page || slugs.length === 0 || slugs.at(-1)?.includes(".")) return page;

  return source.getPage([...slugs.slice(0, -1), slugs.at(-1) + ".html"]);
}
