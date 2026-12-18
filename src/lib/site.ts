export const siteName = "Yukino Homepage";
export const siteDescription = "Yukino knowledge base";
export const siteLanguage = "zh-CN";
export const siteLocale = "zh_CN";
export const siteOrigin = "https://hangtiancheng.github.io";
export const siteBase = "/h/";
export const githubUrl = "https://github.com/hangtiancheng/h";

export const searchPath = "/search.json";
export const resumePath = "/resume/";
export const sections = ["base", "backend", "frontend"];

export function publicPath(path: string) {
  return `${siteBase}${path.replace(/^\//, "")}`;
}

export function canonicalUrl(path: string) {
  return new URL(publicPath(path), siteOrigin).href;
}

export function canonicalPageUrl(url: string) {
  return canonicalUrl(url === "/" ? "/" : `${url}/`);
}

export function markdownPath(url: string) {
  return url === "/" ? "/index.md" : `${url}.md`;
}
