import { createFromSource } from "fumadocs-core/search/server";
import { llms } from "fumadocs-core/source";
import {
  basePath,
  htmlPath,
  markdownPath,
  origin,
  searchPath,
  siteName,
  siteUrl,
} from "./site";
import { source } from "./source";

const llmExports = llms(source, {
  renderName: (node) => (node.type === "root" ? siteName : String(node.name)),
  renderUrl: (node) => {
    const page = source.getPageByUrl(node.url);
    return page
      ? origin + basePath + markdownPath(page.path)
      : origin + node.url;
  },
  renderPage: async (page) => {
    const body = await page.data.getText("processed");
    return (
      (page.slugs.length ? `# ${page.data.title}\n\n${body}` : body).trimEnd() +
      "\n"
    );
  },
});

const search = createFromSource(source, { language: "multilingual" });

export async function staticPaths() {
  const pages = source.getPages();
  if (pages.length === 0) {
    throw new Error(
      'No documentation pages found. Check `defineDocs({ dir: "docs" })` in src/lib/source.ts.',
    );
  }

  return {
    pages: [...new Set(pages.map((page) => htmlPath(page.slugs)))],
    files: [
      searchPath,
      "/llms.txt",
      "/llms-full.txt",
      "/sitemap.xml",
      ...pages.map((page) => markdownPath(page.path)),
    ],
  };
}

export async function getStaticResource(path: string) {
  if (path === searchPath) return search.staticGET();

  if (path === "/sitemap.xml") {
    const urls = await Promise.all(
      source.getPages().map(async (page) => {
        const { lastModified } = await page.data.load();
        const url = (siteUrl + htmlPath(page.slugs)).replaceAll("&", "&amp;");
        const date = lastModified
          ? `<lastmod>${lastModified.toISOString()}</lastmod>`
          : "";
        return `  <url><loc>${url}</loc>${date}</url>`;
      }),
    );
    return new Response(
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls,
        "</urlset>",
      ].join("\n"),
      { headers: { "Content-Type": "application/xml; charset=utf-8" } },
    );
  }

  if (path === "/llms.txt" || path === "/llms-full.txt") {
    const body =
      path === "/llms.txt" ? llmExports.index() : await llmExports.full();
    return new Response(body, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  if (path.endsWith(".md")) {
    const page = source
      .getPages()
      .find((page) => markdownPath(page.path) === path);
    if (page) {
      return new Response(await llmExports.page(page), {
        headers: { "Content-Type": "text/markdown; charset=utf-8" },
      });
    }
  }
}
