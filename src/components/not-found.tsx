import { Link } from "@tanstack/react-router";

export function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-5 px-6">
      <h1 className="text-3xl font-semibold">页面未找到</h1>
      <Link
        to="/"
        className="w-fit text-fd-primary underline underline-offset-4"
      >
        返回首页
      </Link>
    </main>
  );
}
