import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageShell, { DISP, SUB } from "@/components/site22/PageShell";
import { formatDate, getAllPosts, getAllSlugs, getPost, postHref } from "@/lib/blog";
import PostBody, { extractHeadings, sanitizeCmsHtml } from "@/components/site22/PostBody";

// Har blog post ka page — content 100% Sanity se.
// Build par slugs Sanity se aate hain; ISR se naye posts 60s me khud add ho jate hain.
export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getAllSlugs()).map((slug) => ({ slug }));
}

// SEO poori tarah CMS-driven — Studio ke seoTitle/seoDescription/canonicalUrl/ogTitle/
// ogDescription/tags fields yahan use hote hain, jaise sanity-frontend project me.
// Field khaali ho to post ke apne title/description par gir jate hain.
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Article not found" };

  const seoTitle = post.seo.title || post.title;
  const seoDescription = post.seo.description || post.excerpt;

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: post.tags.length > 0 ? post.tags : undefined,
    alternates: { canonical: post.seo.canonicalUrl || postHref(post.slug) },
    openGraph: {
      title: post.seo.ogTitle || seoTitle,
      description: post.seo.ogDescription || seoDescription,
      type: "article",
      url: postHref(post.slug),
      publishedTime: post.date || undefined,
      images: post.cover ? [{ url: post.cover, width: 1200, height: 630, alt: post.coverAlt || post.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.seo.ogTitle || seoTitle,
      description: post.seo.ogDescription || seoDescription,
      images: post.cover ? [post.cover] : undefined,
    },
  };
}

// Layout (user feedback 2026-07-22: "sab center hi hai, isko sahi karo"):
// pehle poora page ek centered column tha — header center, title center, body center — jisse
// page flat aur khaali lagta tha. Ab editorial structure hai: left-aligned header, full-width
// cover, aur do column — sticky "On this page" rail + 740px reading column.
const CSS = `
.pt-layout{display:grid;grid-template-columns:236px minmax(0,740px);gap:64px;justify-content:center;margin-top:52px}
.pt-rail{position:sticky;top:104px;align-self:start}
.pt-toc{display:flex;flex-direction:column;gap:2px;margin-top:14px;border-left:1px solid var(--line2)}
.pt-toc a{display:block;padding:7px 0 7px 14px;margin-left:-1px;border-left:2px solid transparent;font-size:13.5px;line-height:1.45;color:var(--mut);text-decoration:none;transition:color .2s ease,border-color .2s ease}
.pt-toc a:hover{color:var(--num);border-left-color:var(--tint-bd)}
.pt-toc a.lvl3{padding-left:26px;font-size:13px}
.pt-eyebrow{font-family:${SUB};font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}
/* tablet/mobile: rail article ke upar chala jata hai, sticky nahi rehta. TOC lamba ho sakta hai
   (kuch posts me 13+ headings), isliye yahan scroll ho jata hai warna content bahut neeche chala
   jata hai. */
@media(max-width:1040px){
  .pt-layout{grid-template-columns:minmax(0,740px);gap:32px;justify-content:center}
  .pt-rail{position:static;order:-1}
  .pt-toc{max-height:200px;overflow-y:auto}
}

/* 3 barabar columns, cover ki tarah 1080 par centered — auto-fill se wide screens par
   4-5 tracks ban jate the aur 3 cards row ka aadha hissa khaali chhod dete the */
.pt-related{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;margin-top:24px}
@media(max-width:820px){.pt-related{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.pt-related{grid-template-columns:minmax(0,1fr)}}
.pt-card{display:flex;flex-direction:column;text-decoration:none;color:inherit;background:var(--surface);border:1px solid var(--line2);border-radius:16px;overflow:hidden;transition:border-color .2s ease,box-shadow .2s ease,transform .2s ease}
.pt-card:hover{border-color:var(--tint-bd);box-shadow:0 18px 40px -28px var(--sh1);transform:translateY(-2px)}
.pt-card img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .45s cubic-bezier(.2,.7,.2,1)}
.pt-card:hover img{transform:scale(1.03)}
.pt-card-title{font-family:${SUB};font-weight:700;font-size:16px;line-height:1.4;color:var(--tx);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;transition:color .2s ease}
.pt-card:hover .pt-card-title{color:var(--num)}
.pt-share a{width:38px;height:38px;border-radius:50%;background:var(--w05);border:1px solid var(--line2);color:var(--mut);display:inline-flex;align-items:center;justify-content:center;font-size:14px;text-decoration:none;transition:color .2s ease,border-color .2s ease,background .2s ease}
.pt-share a:hover{color:var(--num);border-color:var(--tint-bd);background:var(--tint)}
@media(prefers-reduced-motion:reduce){.pt-card,.pt-card img,.pt-share a{transition:none}.pt-card:hover{transform:none}.pt-card:hover img{transform:none}}
`;

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([getPost(slug), getAllPosts()]);
  if (!post) notFound();

  const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const shareUrl = `https://www.hello22.ai${postHref(post.slug)}`;
  const shareTitle = encodeURIComponent(post.title);
  const date = formatDate(post.date);
  // HTML ek hi baar sanitize hota hai; usi output se TOC ke headings nikalte hain taaki
  // rail ke anchors body ke ids se hamesha match karein.
  const cleanHtml = post.contentHtml ? sanitizeCmsHtml(post.contentHtml) : "";
  const headings = cleanHtml ? extractHeadings(cleanHtml) : [];

  return (
    <PageShell current="/blog" maxWidth={1200}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {/* CMS ka apna JSON-LD (Studio ka schemaMarkup field) — SEO team ne jo likha hai wahi
          as-is inject hota hai, jaise sanity-frontend project me. */}
      {post.seo.schemaMarkup && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: post.seo.schemaMarkup }} />
      )}

      {/* ===== HEADER — left-aligned (pehle sab center tha) ===== */}
      <header style={{ maxWidth: 820 }}>
        <a href="/blog" style={{ display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none", fontFamily: SUB, fontSize: 13, fontWeight: 700, letterSpacing: ".02em", color: "var(--mut)" }}>
          <i className="fa-solid fa-arrow-left" aria-hidden="true" style={{ fontSize: 10 }} /> All articles
        </a>

        {post.tags.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 20 }}>
            {post.tags.map((tag) => (
              <span key={tag} style={{ display: "inline-flex", alignItems: "center", padding: "5px 13px", borderRadius: 999, background: "var(--tint)", border: "1px solid var(--tint-bd)", color: "var(--num)", fontFamily: SUB, fontSize: 11.5, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase" }}>{tag}</span>
            ))}
          </div>
        )}

        <h1 style={{ fontFamily: DISP, fontWeight: 700, letterSpacing: "-.025em", fontSize: "clamp(28px,3.8vw,44px)", lineHeight: 1.18, color: "var(--tx)", margin: "20px 0 0", textWrap: "balance" }}>
          {post.title}
        </h1>

        {/* standfirst — ab header me, article ke andar nahi; title ke saath ek unit banta hai */}
        {post.excerpt && (
          <p style={{ fontFamily: SUB, fontSize: "clamp(16.5px,1.6vw,19px)", fontWeight: 500, lineHeight: 1.65, color: "var(--mut)", margin: "18px 0 0" }}>
            {post.excerpt}
          </p>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 22, paddingTop: 18, borderTop: "1px solid var(--line2)", fontSize: 13.5, color: "var(--dim)", fontVariantNumeric: "tabular-nums" }}>
          {date && <time dateTime={post.date}>{date}</time>}
          {date && <span aria-hidden="true">·</span>}
          <span>{post.readMins} min read</span>
        </div>
      </header>

      {/* ===== COVER — poori container width, image ka apna ratio (crop nahi) ===== */}
      {post.cover && (
        <div style={{ margin: "36px 0 0", borderRadius: 20, overflow: "hidden", border: "1px solid var(--line2)", aspectRatio: post.coverRatio ?? "16 / 9", background: "var(--w05)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.cover} alt={post.coverAlt || ""} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
      )}

      {/* ===== BODY — sticky rail + reading column ===== */}
      <div className="pt-layout">
        <aside className="pt-rail">
          {headings.length > 1 && (
            <nav aria-label="On this page">
              <span className="pt-eyebrow">On this page</span>
              <div className="pt-toc">
                {headings.map((h) => (
                  <a key={h.id} href={`#${h.id}`} className={h.level === 3 ? "lvl3" : undefined}>{h.text}</a>
                ))}
              </div>
            </nav>
          )}
        </aside>

        <article>
        <PostBody html={cleanHtml || undefined} value={post.body} />

        {/* share */}
        <div className="pt-share" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginTop: 56, paddingTop: 26, borderTop: "1px solid var(--line2)" }}>
          <span style={{ fontFamily: SUB, fontSize: 12.5, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--dim)" }}>Share this article</span>
          <span style={{ display: "flex", gap: 10 }}>
            {[
              { ic: "fa-brands fa-linkedin-in", label: "Share on LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}` },
              { ic: "fa-brands fa-x-twitter", label: "Share on X", href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${shareTitle}` },
              { ic: "fa-brands fa-facebook-f", label: "Share on Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}` },
            ].map((s) => (
              <a key={s.ic} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                <i className={s.ic} aria-hidden="true" />
              </a>
            ))}
          </span>
        </div>
        </article>
      </div>

      {/* ===== CTA — poori container width, listing wala hi brand band ===== */}
      <div style={{ marginTop: 72, background: "linear-gradient(135deg,#2771E5 0%,#064BB7 100%)", borderRadius: 20, padding: "clamp(28px,3.5vw,40px)" }}>
        <h2 style={{ fontFamily: DISP, fontWeight: 700, letterSpacing: "-.015em", fontSize: "clamp(19px,2.4vw,24px)", lineHeight: 1.3, color: "#fff", margin: 0 }}>
          See hello22 answer a real call
        </h2>
        <p style={{ fontSize: 15, lineHeight: 1.65, color: "rgba(255,255,255,.78)", margin: "10px 0 0" }}>
          Launch your own AI receptionist in 22 minutes, or hear a live demo call first.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 22 }}>
          <a href="https://app.hello22.ai/" target="_blank" rel="noopener noreferrer" className="btnp" style={{ display: "inline-flex", alignItems: "center", gap: 9, textDecoration: "none", background: "#fff", color: "#1e63d6", fontWeight: 700, fontSize: 14.5, padding: "13px 24px", borderRadius: 5 }}>
            Start free trial
          </a>
          <a href="/#see-in-action" className="btnp" style={{ display: "inline-flex", alignItems: "center", gap: 9, textDecoration: "none", background: "rgba(255,255,255,.1)", color: "#fff", fontWeight: 700, fontSize: 14.5, padding: "12px 22px", borderRadius: 5, border: "1px solid rgba(255,255,255,.32)" }}>
            <i className="fa-solid fa-play" aria-hidden="true" style={{ fontSize: 11 }} /> Hear a live call
          </a>
        </div>
      </div>

      {/* ===== KEEP READING ===== */}
      {related.length > 0 && (
        <section style={{ margin: "80px auto 0", paddingTop: 44, borderTop: "1px solid var(--line2)" }}>
          <h2 style={{ fontFamily: DISP, fontWeight: 700, letterSpacing: "-.02em", fontSize: "clamp(20px,2.4vw,26px)", color: "var(--tx)", margin: 0 }}>Keep reading</h2>
          <div className="pt-related">
            {related.map((p) => {
              const d = formatDate(p.date);
              return (
                <a key={p.slug} href={postHref(p.slug)} className="pt-card">
                  <span style={{ display: "block", aspectRatio: "16 / 9", overflow: "hidden", background: "var(--w05)" }}>
                    {p.cover && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={p.cover} alt={p.coverAlt || ""} loading="lazy" sizes="(max-width: 700px) 100vw, 33vw" />
                    )}
                  </span>
                  <span style={{ display: "flex", flexDirection: "column", flexGrow: 1, padding: "18px 20px 20px" }}>
                    <span style={{ fontSize: 12.5, color: "var(--dim)", fontVariantNumeric: "tabular-nums" }}>
                      {[d, `${p.readMins} min read`].filter(Boolean).join(" · ")}
                    </span>
                    <span className="pt-card-title" style={{ marginTop: 9 }}>{p.title}</span>
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      )}
    </PageShell>
  );
}
