import { createFileRoute, notFound } from "@tanstack/react-router";
import { DocumentPage, pageHead } from "../components/doc-page";
import { source } from "../lib/source";

export const Route = createFileRoute("/$")({
  loader: async ({ params }) => {
    const page = source.getPage(params._splat?.split("/").filter(Boolean));
    if (!page) throw notFound();
    await page.data.load();
    return {
      slugs: page.slugs,
      title: page.data.title,
      description: page.data.description,
      url: page.url,
    };
  },
  head: ({ loaderData }) => (loaderData ? pageHead(loaderData) : {}),
  component: () => {
    const { slugs } = Route.useLoaderData();
    const page = source.getPage(slugs);
    if (!page) throw notFound();
    return <DocumentPage page={page} />;
  },
});
