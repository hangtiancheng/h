import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import {
  githubUrl,
  publicPath,
  resumePath,
  sections,
  siteName,
} from "../lib/site";

const resumeLink = { text: "resume", url: resumePath };

export const layoutOptions: BaseLayoutProps = {
  nav: {
    url: "/",
    title: (
      <>
        <img
          src={publicPath("/h-mark.svg")}
          width={24}
          height={24}
          alt=""
          className="dark:hidden"
        />
        <img
          src={publicPath("/h-icon.svg")}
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
      url: `/${section}/`,
      active: "nested-url" as const,
    })),
    resumeLink,
  ],
  githubUrl,
};

export const docsLayoutOptions: BaseLayoutProps = {
  ...layoutOptions,
  links: [resumeLink],
};
