import { relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  remarkDirectiveAdmonition,
  remarkMdxMermaid,
} from "fumadocs-core/mdx-plugins";
import { replaceSource } from "fumadocs-core/mdx-plugins/stringifier";
import { getSlugs } from "fumadocs-core/source";
import { defineConfig } from "fumadocs-mdx/config";
import type { Root } from "mdast";
import remarkDirective from "remark-directive";
import type { Plugin } from "unified";
import { visit } from "unist-util-visit";
import { canonicalUrl } from "./src/lib/site.ts";

const docsDirectory = fileURLToPath(new URL("./docs/", import.meta.url));

const remarkMarkdownExportLinks: Plugin<[], Root> = () => (tree, file) => {
  const from = pathToFileURL(resolve(file.path));

  visit(tree, "link", (node) => {
    if (!node.url.startsWith("./") && !node.url.startsWith("../")) return;
    const target = new URL(node.url, from);
    if (!/\.mdx?$/.test(target.pathname)) return;

    const path = relative(docsDirectory, fileURLToPath(target))
      .split(sep)
      .join("/");
    const slugs = getSlugs(path).join("/");
    const exportPath = slugs ? `/${slugs}.md` : "/index.md";
    const url = canonicalUrl(`${exportPath}${target.hash}`);
    replaceSource(file, node, (s) => `[${s.inner(node)}](${url})`, "markdown");
  });
};

export default defineConfig({
  mdxOptions: {
    remarkPlugins: [
      remarkDirective,
      remarkDirectiveAdmonition,
      remarkMdxMermaid,
      remarkMarkdownExportLinks,
    ],
    rehypeCodeOptions: {
      filterMetaString: (meta) => `${meta} lineNumbers`,
    },
  },
});
