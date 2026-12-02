import {
  Link,
  useParams,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import type { Framework } from "fumadocs-core/framework";
import { type ComponentProps, useMemo } from "react";
import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import {
  basePath,
  origin,
  repository,
  resumePath,
  sections,
  siteName,
} from "../lib/site";

const resumeLink = { text: "resume", url: basePath + resumePath };

export const layoutOptions: BaseLayoutProps = {
  nav: {
    url: basePath + "/",
    title: (
      <>
        <img
          src={basePath + "/h-mark.svg"}
          width={24}
          height={24}
          alt=""
          className="dark:hidden"
        />
        <img
          src={basePath + "/h-icon.svg"}
          width={24}
          height={24}
          alt=""
          className="hidden dark:block"
        />
        {siteName}
      </>
    ),
  },
  links: [
    ...sections.map((section) => ({
      text: section,
      url: `${basePath}/${section}/`,
      active: "nested-url" as const,
    })),
    resumeLink,
  ],
  githubUrl: repository,
};

export const docsLayoutOptions: BaseLayoutProps = {
  ...layoutOptions,
  links: [resumeLink],
};

function SiteLink({
  href,
  prefetch,
  ...props
}: ComponentProps<"a"> & { prefetch?: boolean }) {
  const router = useRouter();
  if (
    !href ||
    (href !== basePath && !href.startsWith(basePath + "/")) ||
    props.download
  ) {
    return <a href={href} {...props} />;
  }

  const url = new URL(href, origin);
  const path = url.pathname.slice(basePath.length);
  if (/\.[^/]+$/.test(path) && !path.endsWith(".html")) {
    return <a href={href} {...props} />;
  }

  const to =
    path === "" || (!path.endsWith("/") && !path.endsWith(".html"))
      ? path + "/"
      : path;
  return (
    <Link
      {...props}
      to={to}
      search={url.search ? router.options.parseSearch(url.search) : undefined}
      hash={url.hash.slice(1) || undefined}
      preload={prefetch === false ? false : "intent"}
    />
  );
}

export const siteFramework: Framework = {
  Link: SiteLink,
  usePathname() {
    // Fumadocs matches the public URLs in its page tree. TanStack's pathname
    // is the internal route after removing the /h base.
    return useRouterState({
      select: ({ isLoading, resolvedLocation, location }) => {
        const { publicHref } = (isLoading && resolvedLocation) || location;
        return new URL(publicHref, origin).pathname.replace(/\/$/, "");
      },
    });
  },
  useParams: () => useParams({ strict: false }),
  useRouter() {
    const router = useRouter();
    return useMemo(
      () => ({
        push: (href: string) => router.navigate({ href }),
        refresh: () => router.invalidate(),
      }),
      [router],
    );
  },
};
