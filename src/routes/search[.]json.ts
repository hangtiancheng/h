import { createFileRoute } from "@tanstack/react-router";
import { createFromSource } from "fumadocs-core/search/server";
import { source } from "../lib/source";

const search = createFromSource(source, {
  async buildIndex(page) {
    return {
      id: page.url,
      url: page.url,
      title: page.data.title,
      description: page.data.description,
      tag: page.slugs[0],
      structuredData: (await page.data.load()).structuredData,
    };
  },
});

export const Route = createFileRoute("/search.json")({
  server: { handlers: { GET: () => search.staticGET() } },
});
