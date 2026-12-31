import { findSiblings } from "fumadocs-core/page-tree";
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
  canonicalUrl,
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
    links: [
      { rel: "canonical", href: url },
      {
        rel: "alternate",
        type: "text/markdown",
        href: canonicalUrl(markdownPath(page.url)),
      },
    ],
  };
}

function indexItems(url: string) {
  return findSiblings(source.getPageTree(), url).flatMap((node) => {
    if (node.type === "folder" && node.index) return [node.index];
    return node.type === "page" ? [node] : [];
  });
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

  const { title, description } = page.data;
  const body = <Body components={components} />;
  if (page.url === "/" || page.url === "/resume") {
    return (
      <HomeLayout {...layoutOptions}>
        {page.url === "/" ? (
          <article className="mx-auto w-full max-w-4xl px-6 py-12">
            <DocsTitle>{title}</DocsTitle>
            <DocsBody>{body}</DocsBody>
          </article>
        ) : (
          body
        )}
      </HomeLayout>
    );
  }

  const tree = source.getPageTree();
  const children = /\/index\.mdx?$/.test(page.path) ? indexItems(page.url) : [];
  const markdownUrl = markdownPath(page.url);
  const fileUrl = `main/docs/${encodeURI(page.path)}`;
  return (
    <DocsLayout {...docsLayoutOptions} tree={tree} tabMode="top">
      <DocsPage toc={toc}>
        <DocsTitle id={slug(title)}>{title}</DocsTitle>
        <DocsDescription>{description}</DocsDescription>
        <div className="flex flex-wrap items-center gap-2">
          <MarkdownCopyButton markdownUrl={markdownUrl} />
          <ViewOptionsPopover
            markdownUrl={markdownUrl}
            githubUrl={`${githubUrl}/blob/${fileUrl}`}
          />
        </div>
        <DocsBody>
          {body}
          {children.length > 0 && (
            <Cards>
              {children.map((item) => (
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <EditOnGitHub href={`${githubUrl}/edit/${fileUrl}`} />
          {lastModified !== undefined && <PageLastUpdate date={lastModified} />}
        </div>
      </DocsPage>
    </DocsLayout>
  );
}
