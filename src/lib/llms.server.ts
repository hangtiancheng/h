import { llms } from "fumadocs-core/source";
import { canonicalPageUrl, canonicalUrl, searchPath, siteBase } from "./site";
import { source } from "./source";

const markdown = llms(source, {
  section: () => false,
  renderUrl: (node) => canonicalUrl(node.url),
  renderPage: async (page) =>
    `# ${page.data.title} (${canonicalPageUrl(page.url)})\n\n${await page.data.getText("processed")}`,
});

export async function staticPaths() {
  const pages = source.getPages();
  if (pages.length === 0) {
    throw new Error(
      'No documentation pages found. Check `defineDocs({ dir: "docs" })` in src/lib/source.ts.',
    );
  }

  const pagePaths = new Set(
    pages.map((page) => `${page.url.replace(/\/$/, "")}/`),
  );

  return {
    pages: [...new Set(["/", ...pagePaths])],
    files: [searchPath, ...(await markdown.files())],
  };
}

export async function serveMarkdown(request: Request) {
  const path = new URL(request.url).pathname
    .slice(siteBase.length - 1)
    .replace(/\/$/, "");
  return (await markdown.serve(path)) ?? new Response(null, { status: 404 });
}
