import type { Metadata } from "next";
import PageShell from "@/components/site22/PageShell";
import BlogIndex from "@/components/site22/BlogIndex";
import Breadcrumbs from "@/components/site22/Breadcrumbs";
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
  // 1200 = editorial measure (2026-07-22). 1536 par grid 4-up ho jata tha: 328px ke cramped cards
  // aur 6 posts ki 4+2 ragged row. 1200 par 3-up = 3+3 balanced, aur cards saans lete hain.
  return (
    <PageShell current="/blog" maxWidth={1200}>
      {/* Home › Blog — post page ke breadcrumb ka hi pehla hissa, dono pages consistent rehte hain */}
      <div style={{ marginBottom: 18 }}>
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Blog" }]} />
      </div>
      <BlogIndex posts={posts} />
    </PageShell>
  );
}
