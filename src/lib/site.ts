export const basePath = "/h";
export const origin = "https://hangtiancheng.github.io";
export const siteUrl = origin + basePath;
export const siteName = "Yukino Homepage";
export const description = "Yukino knowledge base";
export const repository = "https://github.com/hangtiancheng/h";
export const language = "zh-CN";

export const searchPath = "/search-index.json";
export const resumePath = "/resume/";
export const sections = ["base", "backend", "frontend"];

export function htmlPath(slugs: string[]) {
  const path = "/" + slugs.join("/");
  return slugs.length && !path.endsWith(".html") ? path + "/" : path;
}

export function pageSlugs(file: string, slugs: string[]) {
  if (/(^|\/)index\.mdx?$/.test(file)) return slugs;
  return [...slugs.slice(0, -1), slugs.at(-1) + ".html"];
}

export function markdownPath(file: string) {
  return (
    "/" +
    file
      .replace(/\.mdx$/, ".md")
      .split("/")
      .map(encodeURIComponent)
      .join("/")
  );
}
