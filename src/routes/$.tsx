import { createFileRoute } from "@tanstack/react-router";
import { loadPage, pageHead, RenderPage } from "../components/doc-page";
import { getStaticResource } from "../lib/exports.server";
import { basePath } from "../lib/site";

export const Route = createFileRoute("/$")({
  server: {
    handlers: {
      GET: async ({ request, next }) => {
        const path = new URL(request.url).pathname
          .slice(basePath.length)
          .replace(/\/$/, "");
        return (await getStaticResource(path)) ?? next();
      },
    },
  },
  loader: ({ params }) => loadPage(params._splat ?? ""),
  head: ({ loaderData }) => (loaderData ? pageHead(loaderData) : {}),
  component: () => <RenderPage path={Route.useLoaderData().path} />,
});
