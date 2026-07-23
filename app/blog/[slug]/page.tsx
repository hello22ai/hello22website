import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageShell from "@/components/site22/PageShell";
import { DISP, SUB } from "@/components/site22/fonts";
import { formatDate, getAllPosts, getAllSlugs, getPost, postHref, updatedLabel } from "@/lib/blog";
import PostBody, {
  FAQ_SECTION_ID,
  FAQ_SECTION_TITLE,
  extractFaqs,
  extractHeadings,
  sanitizeCmsHtml,
} from "@/components/site22/PostBody";
import PostToc from "@/components/site22/PostToc";
import ReadingProgress from "@/components/site22/ReadingProgress";
import Breadcrumbs from "@/components/site22/Breadcrumbs";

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
      // "last updated" — Sanity ke _updatedAt se; Google/social ise fresh content ke signal
      // ki tarah padhte hain
      modifiedTime: post.updated || undefined,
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
/* Reading column 740 -> 640 (2026-07-23). Range API se naapa gaya: 740px @16px par pehli line
   83-95 characters ki thi, comfortable range 60-75 hai. 640px + 19px body = ~70 characters. */
.pt-layout{display:grid;grid-template-columns:236px minmax(0,640px);gap:72px;justify-content:center;margin-top:52px}
.pt-rail{position:sticky;top:104px;align-self:start}
/* TOC ki styling PostToc.tsx me hai (scroll-spy states usi ke saath rehni chahiye) */
/* tablet/mobile: rail article ke upar chala jata hai, sticky nahi rehta. */
@media(max-width:1040px){
  .pt-layout{grid-template-columns:minmax(0,640px);gap:32px;justify-content:center}
  .pt-rail{position:static;order:-1}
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
/* listing ke .bx-title jaisa hi — post titles site ke heading font (Manrope) me */
.pt-card-title{font-family:${DISP};font-weight:700;font-size:16px;line-height:1.4;color:var(--tx);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;transition:color .2s ease}
.pt-card:hover .pt-card-title{color:var(--num)}
.pt-share a,.pt-rail-extra a[aria-label]{width:38px;height:38px;border-radius:50%;background:var(--w05);border:1px solid var(--line2);color:var(--mut);display:inline-flex;align-items:center;justify-content:center;font-size:14px;text-decoration:none;transition:color .2s ease,border-color .2s ease,background .2s ease}
.pt-share a:hover,.pt-rail-extra a[aria-label]:hover{color:var(--num);border-color:var(--tint-bd);background:var(--tint)}

/* ---- sticky rail ka niche wala hissa: share + CTA (desktop only) ---- */
.pt-rail-extra{margin-top:26px;padding-top:22px;border-top:1px solid var(--line2)}
.pt-rail-label{display:block;margin-bottom:11px;font-family:${SUB};font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}
.pt-rail-cta{display:block;margin-top:24px;padding:16px 17px;border-radius:14px;background:var(--tint);border:1px solid var(--tint-bd);text-decoration:none;transition:border-color .2s ease,background .2s ease}
.pt-rail-cta:hover{border-color:var(--num)}
.pt-rail-cta-t{display:block;font-family:${DISP};font-weight:700;font-size:14.5px;line-height:1.35;color:var(--tx)}
.pt-rail-cta-s{display:inline-flex;align-items:center;gap:7px;margin-top:9px;font-family:${SUB};font-size:12.5px;font-weight:700;color:var(--num)}
.pt-rail-cta:hover .pt-rail-cta-s i{transform:translateX(3px)}
.pt-rail-cta-s i{font-size:10px;transition:transform .2s ease}
/* mobile par rail article ke upar hota hai — wahan CTA content se pehle aa jata, isliye chhupa */
@media(max-width:1040px){.pt-rail-extra{display:none}}

/* ---- prev / next article ---- */
.pt-pn{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;margin-top:64px}
/* pehli/aakhri post par sirf ek taraf link hota hai — tab card poori width le,
   warna aadha grid khaali dikhta tha (user report 2026-07-23) */
.pt-pn.one{grid-template-columns:minmax(0,1fr)}
@media(max-width:620px){.pt-pn{grid-template-columns:minmax(0,1fr)}}
.pt-pn a{display:flex;flex-direction:column;gap:7px;padding:18px 20px;border:1px solid var(--line2);border-radius:14px;background:var(--surface);text-decoration:none;transition:border-color .2s ease,transform .2s ease,box-shadow .2s ease}
.pt-pn a:hover{border-color:var(--tint-bd);transform:translateY(-2px);box-shadow:0 18px 40px -28px var(--sh1)}
.pt-pn a.next{text-align:right;align-items:flex-end}
.pt-pn-l{font-family:${SUB};font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}
.pt-pn-t{font-family:${DISP};font-weight:700;font-size:15.5px;line-height:1.4;color:var(--tx);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pt-pn a:hover .pt-pn-t{color:var(--num)}
@media(prefers-reduced-motion:reduce){.pt-pn a:hover{transform:none}.pt-rail-cta-s i{transition:none}}
@media(prefers-reduced-motion:reduce){.pt-card,.pt-card img,.pt-share a{transition:none}.pt-card:hover{transform:none}.pt-card:hover img{transform:none}}
`;

// Share targets — rail (sticky, desktop) aur article ke aakhir, dono ek hi list se
const SHARE_LINKS = (url: string, encodedTitle: string) => [
  { ic: "fa-brands fa-linkedin-in", label: "Share on LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
  { ic: "fa-brands fa-x-twitter", label: "Share on X", href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodedTitle}` },
  { ic: "fa-brands fa-facebook-f", label: "Share on Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
];

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([getPost(slug), getAllPosts()]);
  if (!post) notFound();

  const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);
  // allPosts newest-first hai (LIST_QUERY: order by date desc) — isliye index+1 purani post
  // ("Previous") aur index-1 nayi post ("Next") hai. Pehli/aakhri post par ek taraf khaali.
  const idx = allPosts.findIndex((p) => p.slug === post.slug);
  const prevPost = idx >= 0 ? allPosts[idx + 1] : undefined;
  const nextPost = idx > 0 ? allPosts[idx - 1] : undefined;
  const shareUrl = `https://www.hello22.ai${postHref(post.slug)}`;
  const shareTitle = encodeURIComponent(post.title);
  const date = formatDate(post.date);
  // publish ke baad kisi aur din edit hui ho tabhi — warna "Published X · Updated X" shor
  const updated = updatedLabel(post.date, post.updated);
  // HTML ek hi baar sanitize hota hai; usi output se TOC ke headings nikalte hain taaki
  // rail ke anchors body ke ids se hamesha match karein.
  const cleanHtml = post.contentHtml ? sanitizeCmsHtml(post.contentHtml) : "";
  const headings = cleanHtml ? extractHeadings(cleanHtml) : [];
  // Studio ke alag "FAQ" tab wali FAQ article ke aakhir me judti hai — uski heading TOC me
  // bhi honi chahiye, warna rail article ke aakhri hisse ko dikhata hi nahi.
  if (post.faqs.length > 0) headings.push({ id: FAQ_SECTION_ID, text: FAQ_SECTION_TITLE, level: 2 });
  // Article ki FAQ accordion se hi FAQPage schema — Google isse rich result dikha sakta hai.
  // Ye CMS ke apne schemaMarkup field se alag hai; wo post-specific hota hai.
  // FAQ tab bhari ho to wahi source of truth hai; warna purana rasta — body-HTML se detect.
  const faqs = post.faqs.length > 0 ? post.faqs : cleanHtml ? extractFaqs(cleanHtml) : [];

  return (
    <PageShell current="/blog" maxWidth={1200}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {/* padhne ka progress + back-to-top — article element par hi measure hota hai */}
      <ReadingProgress target="article" />

      {/* CMS ka apna JSON-LD (Studio ka schemaMarkup field) — SEO team ne jo likha hai wahi
          as-is inject hota hai, jaise sanity-frontend project me. */}
      {post.seo.schemaMarkup && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: post.seo.schemaMarkup }} />
      )}

      {/* FAQPage — article ki apni FAQ accordion se banta hai, isliye schema aur page par
          dikhne wala content hamesha ek jaisa rehta hai (Google ki shart). */}
      {faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            }),
          }}
        />
      )}

      {/* ===== HEADER — left-aligned (pehle sab center tha) ===== */}
      <header style={{ maxWidth: 820 }}>
        {/* Home › Blog › <post> — visible trail + BreadcrumbList JSON-LD (Breadcrumbs.tsx) */}
        <Breadcrumbs
          items={[
            { name: "Home", href: "/" },
            { name: "Blog", href: "/blog" },
            { name: post.title },
          ]}
        />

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

        {/* standfirst — ab header me, article ke andar nahi; title ke saath ek unit banta hai.
            Body ab 19px hai, isliye standfirst usse bada rakha hai warna hierarchy flat lagti hai. */}
        {post.excerpt && (
          <p style={{ fontFamily: SUB, fontSize: "clamp(18px,1.8vw,21px)", fontWeight: 500, lineHeight: 1.6, color: "var(--mut)", margin: "18px 0 0" }}>
            {post.excerpt}
          </p>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 22, paddingTop: 18, borderTop: "1px solid var(--line2)", fontSize: 13.5, color: "var(--dim)", fontVariantNumeric: "tabular-nums" }}>
          {date && <time dateTime={post.date}>{date}</time>}
          {date && <span aria-hidden="true">·</span>}
          <span>{post.readMins} min read</span>
          {updated && (
            <>
              <span aria-hidden="true">·</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--num)", fontWeight: 600 }}>
                <i className="fa-solid fa-rotate" aria-hidden="true" style={{ fontSize: 11 }} />
                Updated <time dateTime={post.updated}>{updated}</time>
              </span>
            </>
          )}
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
          {/* scroll-spy TOC — active section highlight + progress line (PostToc client component) */}
          <PostToc headings={headings} />

          {/* Rail ke neeche ~5000px khaali column tha (TOC 344px, article 6600px). Share sirf
              article ke bilkul aakhir me tha, jahan tak zyadatar log pahunchte hi nahi. Ye block
              sticky rail ke saath poori reading ke dauraan saath chalta hai.
              Mobile par rail article ke UPAR aa jata hai (order:-1), isliye wahan chhupa hai —
              warna content se pehle CTA aa jata. */}
          <div className="pt-rail-extra">
            <span className="pt-rail-label">Share</span>
            <span style={{ display: "flex", gap: 8 }}>
              {SHARE_LINKS(shareUrl, shareTitle).map((s) => (
                <a key={s.ic} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                  <i className={s.ic} aria-hidden="true" />
                </a>
              ))}
            </span>
            <a className="pt-rail-cta btnp" href="https://app.hello22.ai/" target="_blank" rel="noopener noreferrer">
              <span className="pt-rail-cta-t">Never miss a call again</span>
              <span className="pt-rail-cta-s">
                Try hello22 free <i className="fa-solid fa-arrow-right" aria-hidden="true" />
              </span>
            </a>
          </div>
        </aside>

        <article>
        <PostBody html={cleanHtml || undefined} value={post.body} faqs={post.faqs} />

        {/* share */}
        <div className="pt-share" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginTop: 56, paddingTop: 26, borderTop: "1px solid var(--line2)" }}>
          <span style={{ fontFamily: SUB, fontSize: 12.5, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--dim)" }}>Share this article</span>
          <span style={{ display: "flex", gap: 10 }}>
            {SHARE_LINKS(shareUrl, shareTitle).map((s) => (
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

      {/* ===== PREV / NEXT — "Keep reading" random 3 cards hain; ye sequence deta hai ===== */}
      {(prevPost || nextPost) && (
        <nav className={`pt-pn${prevPost && nextPost ? "" : " one"}`} aria-label="Previous and next article">
          {prevPost && (
            <a href={postHref(prevPost.slug)} className="prev">
              <span className="pt-pn-l"><i className="fa-solid fa-arrow-left" aria-hidden="true" style={{ fontSize: 9, marginRight: 6 }} />Previous</span>
              <span className="pt-pn-t">{prevPost.title}</span>
            </a>
          )}
          {nextPost && (
            <a href={postHref(nextPost.slug)} className="next">
              <span className="pt-pn-l">Next<i className="fa-solid fa-arrow-right" aria-hidden="true" style={{ fontSize: 9, marginLeft: 6 }} /></span>
              <span className="pt-pn-t">{nextPost.title}</span>
            </a>
          )}
        </nav>
      )}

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
