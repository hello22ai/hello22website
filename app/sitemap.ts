import type { MetadataRoute } from "next";
import { getAllPosts, postHref } from "@/lib/blog";

// Static export (NEXT_EXPORT=1) ke liye zaroori — normal build par koi asar nahi (route pehle se static hai).
export const dynamic = "force-static";

// /sitemap.xml — landing page + blog. Blog entries Sanity se aati hain (2026-07-22),
// isliye naya article publish karne par sitemap khud update ho jata hai.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const posts = await getAllPosts();
  return [
    { url: "https://www.hello22.ai/", lastModified, priority: 1.0 },
    // Keyword landing page (2026-07-23) — homepage ke baad sabse important entry point
    { url: "https://www.hello22.ai/ai-receptionist-australia", lastModified, priority: 0.9 },
    { url: "https://www.hello22.ai/blog", lastModified, priority: 0.8 },
    ...posts.map((p) => ({
      url: `https://www.hello22.ai${postHref(p.slug)}`,
      // date khaali ho to build time — Google ko invalid lastmod nahi bhejte
      lastModified: p.date ? new Date(p.date) : lastModified,
      priority: 0.6,
    })),
  ];
}
