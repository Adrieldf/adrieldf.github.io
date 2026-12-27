import type { MetadataRoute } from "next";
import { profile } from "@/content/site";

export const dynamic = "force-static";

/** /old is left out on purpose: it is noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${profile.url}/`, changeFrequency: "monthly", priority: 1 }];
}
