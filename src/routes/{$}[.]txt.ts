import { createFileRoute } from "@tanstack/react-router";
import { serveMarkdown } from "../lib/llms.server";

export const Route = createFileRoute("/{$}.txt")({
  server: { handlers: { GET: ({ request }) => serveMarkdown(request) } },
});
