import type { MetadataRoute } from "next";

export const dynamic = "force-static";
import { projects } from "./content";

const origin =
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://cdrc-design-studio.tayyab-nasir007.chatgpt.site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/projects",
    "/about",
    "/services",
    "/contact",
    "/privacy",
  ];

  return [
    ...pages.map((path) => ({
      url: `${origin}${path}`,
      changeFrequency: path === "" ? ("monthly" as const) : ("yearly" as const),
      priority:
        path === ""
          ? 1
          : path === "/projects"
            ? 0.9
            : path === "/privacy"
              ? 0.2
              : 0.8,
    })),
    ...projects.map((project) => ({
      url: `${origin}/projects/${project.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
