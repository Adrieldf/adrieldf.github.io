import type { MetadataRoute } from "next";
import { profile } from "@/content/site";

export const dynamic = "force-static";

/** /old stays crawlable, so crawlers can read its noindex tag. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${profile.url}/sitemap.xml` };
}
