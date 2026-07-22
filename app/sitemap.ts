import type { MetadataRoute } from "next";

// Static export (NEXT_EXPORT=1) ke liye zaroori — normal build par koi asar nahi (route pehle se static hai).
export const dynamic = "force-static";

// /sitemap.xml — site ab single landing page hai (2026-07-22: inner pages hata diye gaye).
// Naya page banao to yahan entry add karna.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://www.hello22.ai/", lastModified: new Date(), priority: 1.0 }];
}
