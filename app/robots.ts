import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap:
      "https://cdrc-design-studio.tayyab-nasir007.chatgpt.site/sitemap.xml",
  };
}
