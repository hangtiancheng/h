import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { RootProvider } from "fumadocs-ui/provider/tanstack";
import { lazy } from "react";
import {
  publicPath,
  siteDescription,
  siteLanguage,
  siteLocale,
  siteName,
} from "../lib/site";
import styles from "../styles.css?url";

const SearchDialog = lazy(() => import("../components/search"));

const translations = {
  "Close Search(search dialog)(aria-label)": "关闭搜索",
  "Close Sidebar(aria-label)": "关闭侧栏",
  "Close Sidebar(sidebar)(aria-label)": "关闭侧栏",
  "Collapse Sidebar(sidebar)(aria-label)": "折叠侧栏",
  "Copied Markdown(page actions)": "已复制 Markdown",
  "Copy Anchor Link(heading anchor)(aria-label)": "复制标题链接",
  "Copy Markdown(page actions)": "复制 Markdown",
  "Copy Text(code block)(aria-label)": "复制代码",
  "Edit on GitHub(edit page)": "在 GitHub 上编辑",
  "Last updated on(page footer)": "最后更新于",
  "Next Page(pagination)": "下一页",
  "No results found(search dialog)": "没有找到相关文档",
  "On this page(table of contents)": "本页目录",
  "Open Search(search trigger)(aria-label)": "搜索文档",
  "Open Sidebar(aria-label)": "打开侧栏",
  "Open Sidebar(sidebar)(aria-label)": "打开侧栏",
  "Open(page actions)": "打开",
  "Open in GitHub(page actions)": "在 GitHub 中查看",
  "Open in ChatGPT(page actions)": "在 ChatGPT 中打开",
  "Open in Claude(page actions)": "在 Claude 中打开",
  "Open in Cursor(page actions)": "在 Cursor 中打开",
  "Open in Scira AI(page actions)": "在 Scira AI 中打开",
  "Read {url}, I want to ask questions about it.(page actions)":
    "请阅读 {url}，我想就这篇文档提问。",
  "Previous Page(pagination)": "上一页",
  "Search failed(search dialog)": "搜索失败",
  "Search(search dialog)": "搜索文档",
  "Search(search trigger)": "搜索文档",
  "Skip to Content(skip link)": "跳至正文",
  "Toggle Menu(home layout header)(aria-label)": "打开菜单",
  "Toggle Theme(theme switcher)(aria-label)": "切换主题",
  "View as Markdown(page actions)": "查看 Markdown",
};

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: siteName },
      { name: "description", content: siteDescription },
      { property: "og:description", content: siteDescription },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: siteName },
      { property: "og:locale", content: siteLocale },
      { name: "twitter:card", content: "summary" },
      {
        name: "theme-color",
        media: "(prefers-color-scheme: light)",
        content: "#f5f5f5",
      },
      {
        name: "theme-color",
        media: "(prefers-color-scheme: dark)",
        content: "#121212",
      },
    ],
    links: [
      { rel: "stylesheet", href: styles },
      {
        rel: "icon",
        href: publicPath("/h-mark.svg"),
        type: "image/svg+xml",
        media: "(prefers-color-scheme: light)",
      },
      {
        rel: "icon",
        href: publicPath("/h-icon.svg"),
        type: "image/svg+xml",
        media: "(prefers-color-scheme: dark)",
      },
      {
        rel: "icon",
        href: publicPath("/h-mark.png"),
        type: "image/png",
        sizes: "1024x1024",
        media: "(prefers-color-scheme: light)",
      },
      {
        rel: "icon",
        href: publicPath("/h-icon.png"),
        type: "image/png",
        sizes: "1024x1024",
        media: "(prefers-color-scheme: dark)",
      },
      {
        rel: "apple-touch-icon",
        href: publicPath("/apple-touch-icon-180x180.png"),
        sizes: "180x180",
      },
    ],
    scripts: [{ src: publicPath("/theme-icon.js") }],
  }),
  component: RootDocument,
});

function RootDocument() {
  return (
    <html lang={siteLanguage} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="flex min-h-dvh flex-col">
        <RootProvider i18n={{ translations }} search={{ SearchDialog }}>
          <Outlet />
        </RootProvider>
        <Scripts />
      </body>
    </html>
  );
}
