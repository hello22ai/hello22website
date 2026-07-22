import type { Metadata } from "next";
import PageShell from "@/components/site22/PageShell";
import BlogIndex from "@/components/site22/BlogIndex";
import { getAllPosts } from "@/lib/blog";

// Listing UI BlogIndex (client) mein hai — search/category/sort interactive hain.
// Content Sanity se aata hai (2026-07-22); server yahan fetch kar ke props mein deta hai.
export const metadata: Metadata = {
  title: "Blog",
  description:
    "Ideas, guides, and product news from hello22 — practical advice on answering every call, capturing more leads, and putting AI voice technology to work for your business.",
  alternates: { canonical: "/blog" },
};

// ISR — Sanity mein post publish/edit karne ke 60s baad live site par aa jata hai, bina naye
// deploy ke. (Static export build mein ye simply build-time content ban jata hai.)
export const revalidate = 60;

export default async function BlogPage() {
  const posts = await getAllPosts();
  // 1536 = homepage sections ka container — 1200 wide screens par narrow lag raha tha (user feedback)
  return (
    <PageShell current="/blog" maxWidth={1536}>
      <BlogIndex posts={posts} />
    </PageShell>
  );
}
