import type { MetadataRoute } from "next";

import { routing } from "@/i18n/routing";
import { getCanonicalUrls } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return getCanonicalUrls(routing.locales).map((url) => ({ url }));
}
