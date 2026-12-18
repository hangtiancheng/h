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
import { slug } from "github-slugger";
import { use } from "react";
import { type DocPage, source } from "../lib/source";
import {
  canonicalPageUrl,
  githubUrl,
  markdownPath,
  siteName,
} from "../lib/site";
import { docsLayoutOptions, layoutOptions } from "./layout";
import { Mermaid } from "./mermaid";

export function pageHead(page: {
  title: string;
  description?: string;
  url: string;
}) {
  const title = page.url === "/" ? siteName : `${page.title} | ${siteName}`;
  const url = canonicalPageUrl(page.url);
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

export function DocumentPage({ page }: { page: DocPage }) {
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

  const isHome = page.url === "/" || page.url === "/resume";
  if (isHome) {
    return (
      <HomeLayout {...layoutOptions}>
        <div className={page.url === "/" ? "home-content" : undefined}>
          <Body components={components} />
        </div>
      </HomeLayout>
    );
  }

  const overview =
    page.path.endsWith("/index.mdx") || page.path.endsWith("/index.md");
  const markdownUrl = markdownPath(page.url);
  return (
    <DocsLayout {...docsLayoutOptions} tree={source.getPageTree()}>
      <DocsPage toc={toc}>
        <DocsTitle id={slug(page.data.title)}>{page.data.title}</DocsTitle>
        <DocsDescription>{page.data.description}</DocsDescription>
        <DocsBody className="document-content">
          <Body components={components} />
          {overview && (
            <Cards>
              {getPageTreePeers(source.getPageTree(), page.url).map((item) => (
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
            githubUrl={`${githubUrl}/blob/main/docs/${encodeURI(page.path)}`}
          />
          <EditOnGitHub
            href={`${githubUrl}/edit/main/docs/${encodeURI(page.path)}`}
          />
          {lastModified !== undefined && <PageLastUpdate date={lastModified} />}
        </div>
      </DocsPage>
    </DocsLayout>
  );
}
