import { getPageTreePeers } from "fumadocs-core/page-tree";
import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { Card, Cards } from "fumadocs-ui/components/card";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  EditOnGitHub,
  MarkdownCopyButton,
  PageLastUpdate,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/docs/page";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import { notFound } from "@tanstack/react-router";
import { slug } from "github-slugger";
import { use } from "react";
import { type DocPage, findPage, source } from "../lib/source";
import {
  htmlPath,
  markdownPath,
  siteUrl,
  repository,
  resumePath,
  siteName,
} from "../lib/site";
import { docsLayoutOptions, layoutOptions } from "./layout";
import { Mermaid } from "./mermaid";

export async function loadPage(path: string) {
  const page = findPage(path);
  if (!page) throw notFound();
  await page.data.load();
  return {
    path,
    title: page.data.title,
    description: page.data.description,
    url: htmlPath(page.slugs),
  };
}

export function pageHead(page: Awaited<ReturnType<typeof loadPage>>) {
  const title = page.url === "/" ? siteName : `${page.title} | ${siteName}`;
  const url = siteUrl + page.url;
  return {
    meta: [
      { title },
      { property: "og:title", content: title },
      { property: "og:url", content: url },
      ...(page.description
        ? [
            { name: "description", content: page.description },
            { property: "og:description", content: page.description },
          ]
        : []),
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export function RenderPage({ path }: { path: string }) {
  const page = findPage(path);
  if (!page) throw notFound();

  return <Document page={page} />;
}

function Document({ page }: { page: DocPage }) {
  const { body: Body, toc, lastModified } = use(page.data.load());
  const components = {
    ...defaultMdxComponents,
    a: ({ href, ...props }) => (
      <defaultMdxComponents.a
        {...props}
        href={href && source.resolveHref(href, page)}
      />
    ),
    Accordion,
    Accordions,
    Mermaid,
    Tab,
    Tabs,
  } satisfies MDXComponents;

  const path = htmlPath(page.slugs);
  if (path === "/" || path === resumePath) {
    return (
      <HomeLayout {...layoutOptions}>
        <div className={path === "/" ? "home-content" : undefined}>
          <Body components={components} />
        </div>
      </HomeLayout>
    );
  }

  const overview =
    page.path.endsWith("/index.mdx") || page.path.endsWith("/index.md");
  const markdownUrl = markdownPath(page.path);
  return (
    <DocsLayout {...docsLayoutOptions} tree={source.pageTree}>
      <DocsPage toc={toc}>
        <DocsTitle id={slug(page.data.title)}>{page.data.title}</DocsTitle>
        <DocsDescription>{page.data.description}</DocsDescription>
        <DocsBody className="document-content">
          <Body components={components} />
          {overview && (
            <Cards>
              {getPageTreePeers(source.pageTree, page.url).map((item) => (
                <Card
                  key={item.url}
                  id={slug(String(item.name))}
                  title={item.name}
                  description={item.description}
                  href={item.url}
                />
              ))}
            </Cards>
          )}
        </DocsBody>
        <div className="flex flex-wrap items-center gap-3">
          <MarkdownCopyButton markdownUrl={markdownUrl} />
          <ViewOptionsPopover
            markdownUrl={markdownUrl}
            githubUrl={`${repository}/blob/main/docs/${encodeURI(page.path)}`}
          />
          <EditOnGitHub
            href={`${repository}/edit/main/docs/${encodeURI(page.path)}`}
          />
          {lastModified !== undefined && <PageLastUpdate date={lastModified} />}
        </div>
      </DocsPage>
    </DocsLayout>
  );
}
