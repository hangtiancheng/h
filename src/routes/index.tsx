import { createFileRoute } from "@tanstack/react-router";
import { loadPage, pageHead, RenderPage } from "../components/doc-page";

export const Route = createFileRoute("/")({
  loader: () => loadPage("/"),
  head: ({ loaderData }) => (loaderData ? pageHead(loaderData) : {}),
  component: () => <RenderPage path={Route.useLoaderData().path} />,
});
