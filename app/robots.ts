import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const origin =
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://cdrc-design-studio.tayyab-nasir007.chatgpt.site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${origin}/sitemap.xml`,
  };
}
