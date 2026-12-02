import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { RootProvider } from "fumadocs-ui/provider/base";
import { FrameworkProvider } from "fumadocs-core/framework";
import { layoutOptions, siteFramework } from "../components/layout";
import {
  basePath,
  description,
  language,
  searchPath,
  siteName,
} from "../lib/site";
import styles from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: siteName },
      { name: "description", content: description },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: siteName },
      { property: "og:locale", content: "zh_CN" },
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
        href: basePath + "/h-mark.svg",
        type: "image/svg+xml",
        media: "(prefers-color-scheme: light)",
      },
      {
        rel: "icon",
        href: basePath + "/h-icon.svg",
        type: "image/svg+xml",
        media: "(prefers-color-scheme: dark)",
      },
      {
        rel: "icon",
        href: basePath + "/h-mark.png",
        type: "image/png",
        sizes: "1024x1024",
        media: "(prefers-color-scheme: light)",
      },
      {
        rel: "icon",
        href: basePath + "/h-icon.png",
        type: "image/png",
        sizes: "1024x1024",
        media: "(prefers-color-scheme: dark)",
      },
      {
        rel: "apple-touch-icon",
        href: basePath + "/apple-touch-icon-180x180.png",
        sizes: "180x180",
      },
    ],
    scripts: [{ src: basePath + "/theme-icon.js" }],
  }),
  component: Root,
  notFoundComponent: NotFound,
});

function Root() {
  return (
    <html lang={language} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="flex min-h-screen flex-col">
        <FrameworkProvider {...siteFramework}>
          <RootProvider
            i18n={{
              translations: {
                "Search(search trigger)": "搜索文档",
                "Search(search dialog)": "搜索文档",
                "Open Search(search trigger)(aria-label)": "打开搜索",
                "Close Search(search dialog)(aria-label)": "关闭搜索",
                "No results found(search dialog)": "未找到结果",
                "On this page(table of contents)": "本页目录",
                "No Headings(table of contents)": "暂无标题",
                "Last updated on(page footer)": "最后更新于",
                "Edit on GitHub(edit page)": "在 GitHub 编辑",
                "Copied Markdown(page actions)": "已复制 Markdown",
                "Copy Markdown(page actions)": "复制 Markdown",
                "Open(page actions)": "打开",
                "View as Markdown(page actions)": "查看 Markdown",
                "Next Page(pagination)": "下一页",
                "Previous Page(pagination)": "上一页",
              },
            }}
            search={{ options: { type: "static", api: basePath + searchPath } }}
          >
            <Outlet />
          </RootProvider>
        </FrameworkProvider>
        <Scripts />
      </body>
    </html>
  );
}

function NotFound() {
  return (
    <HomeLayout {...layoutOptions}>
      <div className="mx-auto space-y-4 px-6 py-24">
        <h1 className="text-3xl font-semibold">页面未找到</h1>
        <Link className="text-fd-primary underline" to="/">
          返回首页
        </Link>
      </div>
    </HomeLayout>
  );
}
