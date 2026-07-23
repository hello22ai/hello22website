"use client";

// /blog listing — editorial redesign (user feedback 2026-07-22: "UI unprofessional lag raha hai").
//
// Pehle ka layout pastel colour-blocks + title ke pehle 5 words ka "short label" dikhata tha, jo
// reference site ke liye banaya gaya tha jiske paas images nahi thin. Aapke CMS ke har post par
// achhi quality ka featureImage hai, isliye ab wahi card ka hero hai — jaise har professional
// publication me hota hai: cover → title → excerpt → meta.
//
// Structure: page header → featured (latest) post ka bada split card → baaki posts ka grid.
// Posts props se aate hain (server component Sanity se fetch karta hai).
import { useMemo, useState } from "react";
import { formatDate, postHref, type BlogPost } from "@/lib/blog";
import { DISP, SUB } from "./fonts";

const CSS = `
.bx-card{display:flex;flex-direction:column;text-decoration:none;color:inherit;background:var(--surface);border:1px solid var(--line2);border-radius:16px;overflow:hidden;transition:border-color .2s ease,box-shadow .2s ease,transform .2s ease}
.bx-card:hover{border-color:var(--tint-bd);box-shadow:0 18px 40px -28px var(--sh1);transform:translateY(-2px)}
.bx-media{position:relative;display:block;overflow:hidden;background:var(--w05)}
.bx-media img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .45s cubic-bezier(.2,.7,.2,1)}
.bx-card:hover .bx-media img{transform:scale(1.03)}
/* Post titles headings hain, isliye site ka heading font (Manrope) — Space Grotesk me ye
   baaki page ke headings se alag lagte the (user feedback 2026-07-23). */
.bx-title{font-family:${DISP};font-weight:700;letter-spacing:-.01em;color:var(--tx);transition:color .2s ease}
.bx-card:hover .bx-title{color:var(--num)}
.bx-clamp{display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}
.bx-meta{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--dim);font-variant-numeric:tabular-nums}
.bx-more{display:inline-flex;align-items:center;gap:7px;font-family:${SUB};font-size:13.5px;font-weight:700;color:var(--num)}
.bx-more i{transition:transform .2s ease}
.bx-card:hover .bx-more i{transform:translateX(3px)}
.bx-ctrl{height:42px;border-radius:10px;border:1px solid var(--line2);background:var(--surface);color:var(--tx2);font-family:inherit;font-size:14px;padding:0 16px}
.bx-ctrl:focus-visible{outline:2px solid var(--num);outline-offset:2px}
/* featured card — image column thodi chhoti (.9fr) taaki text ke saath balance rahe;
   pehle image content ki poori height tak stretch hoti thi aur bahut bhaari lagti thi */
.bx-featured{display:grid;grid-template-columns:.9fr 1.1fr;align-items:stretch}
.bx-featured .bx-media{height:100%;min-height:340px}
/* 3 fixed columns — auto-fill se wide screens par 4 tracks bante the (328px ke cramped cards)
   aur 6 posts ki row 4+2 ragged ho jati thi. 3-up par 3+3 balanced rehta hai. */
.bx-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
@media(max-width:1000px){.bx-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:860px){
  .bx-featured{grid-template-columns:minmax(0,1fr)}
  /* stack hone par cover apne asli ratio par — crop se covers ka baked-in headline kat jata tha */
  .bx-featured .bx-media{min-height:0;aspect-ratio:var(--cover-ratio,16/9)}
}
@media(max-width:620px){.bx-grid{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){
  .bx-card,.bx-media img,.bx-more i{transition:none}
  .bx-card:hover{transform:none}
  .bx-card:hover .bx-media img{transform:none}
}
`;

function Meta({ post }: { post: BlogPost }) {
  const date = formatDate(post.date);
  return (
    <span className="bx-meta">
      {date && <time dateTime={post.date}>{date}</time>}
      {date && <span aria-hidden="true">·</span>}
      <span>{post.readMins} min read</span>
    </span>
  );
}

// Cover — aspect-ratio pehle se set hai taaki image load par layout shift na ho (CLS).
// `--cover-ratio` image ka asli ratio hai; featured card mobile par isi par gir jata hai.
function Cover({ post, ratio, sizes }: { post: BlogPost; ratio?: string; sizes: string }) {
  const style = { ...(ratio ? { aspectRatio: ratio } : null), "--cover-ratio": post.coverRatio ?? "16/9" } as React.CSSProperties;
  return (
    <span className="bx-media" style={style}>
      {post.cover ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={post.cover} alt={post.coverAlt || ""} loading="lazy" sizes={sizes} />
      ) : (
        <span style={{ display: "block", width: "100%", height: "100%", background: "var(--tint)" }} />
      )}
    </span>
  );
}

// Latest post — bada split card, page ka visual anchor.
function FeaturedCard({ post }: { post: BlogPost }) {
  return (
    <a href={postHref(post.slug)} className="bx-card bx-featured">
      <Cover post={post} sizes="(max-width: 860px) 100vw, 55vw" />
      <span style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "clamp(24px,3vw,44px)" }}>
        <span style={{ display: "inline-flex", alignItems: "center", alignSelf: "flex-start", gap: 7, padding: "5px 12px", borderRadius: 999, background: "var(--tint)", border: "1px solid var(--tint-bd)", color: "var(--num)", fontFamily: SUB, fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase" }}>
          Latest
        </span>
        <span className="bx-title bx-clamp" style={{ fontSize: "clamp(21px,2.4vw,29px)", lineHeight: 1.28, marginTop: 16, WebkitLineClamp: 3 }}>{post.title}</span>
        {post.excerpt && (
          <span className="bx-clamp" style={{ fontSize: 15.5, lineHeight: 1.7, color: "var(--mut)", marginTop: 14, WebkitLineClamp: 3 }}>{post.excerpt}</span>
        )}
        <span style={{ marginTop: 20 }}><Meta post={post} /></span>
        <span className="bx-more" style={{ marginTop: 22 }}>
          Read article <i className="fa-solid fa-arrow-right" aria-hidden="true" style={{ fontSize: 11 }} />
        </span>
      </span>
    </a>
  );
}

function GridCard({ post }: { post: BlogPost }) {
  return (
    <a href={postHref(post.slug)} className="bx-card">
      <Cover post={post} ratio="16 / 9" sizes="(max-width: 700px) 100vw, (max-width: 1200px) 50vw, 33vw" />
      <span style={{ display: "flex", flexDirection: "column", flexGrow: 1, padding: "20px 22px 22px" }}>
        <Meta post={post} />
        <span className="bx-title bx-clamp" style={{ fontSize: 17.5, lineHeight: 1.4, marginTop: 10, WebkitLineClamp: 3 }}>{post.title}</span>
        {post.excerpt && (
          <span className="bx-clamp" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--mut)", marginTop: 10, WebkitLineClamp: 2 }}>{post.excerpt}</span>
        )}
        <span className="bx-more" style={{ marginTop: "auto", paddingTop: 18 }}>
          Read more <i className="fa-solid fa-arrow-right" aria-hidden="true" style={{ fontSize: 11 }} />
        </span>
      </span>
    </a>
  );
}

export default function BlogIndex({ posts }: { posts: BlogPost[] }) {
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("All");
  const [sort, setSort] = useState<"new" | "old">("new");

  // Tags CMS se aate hain. Abhi kisi post par tags nahi hain, to filter render hi nahi hota —
  // khaali dropdown dikhana amateur lagta hai.
  const tags = useMemo(() => Array.from(new Set(posts.flatMap((p) => p.tags))).sort(), [posts]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = posts.filter((p) =>
      (tag === "All" || p.tags.includes(tag)) &&
      (!needle || `${p.title} ${p.excerpt} ${p.tags.join(" ")}`.toLowerCase().includes(needle)));
    return sort === "new" ? list : [...list].reverse();
  }, [posts, q, tag, sort]);

  const searching = q.trim().length > 0 || tag !== "All";
  const [featured, ...rest] = filtered;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {/* ===== MASTHEAD — centered (2026-07-22). Left-aligned 720px block container ke dayan
           aadhe hisse ko khaali chhod raha tha; centered masthead page ko proper blog ka
           opening deta hai aur controls bar uske neeche full width par baithta hai. ===== */}
      <header style={{ maxWidth: 680, margin: "0 auto", textAlign: "center" }}>
        <p style={{ fontFamily: SUB, fontSize: 12, fontWeight: 700, letterSpacing: ".18em", textTransform: "uppercase", color: "var(--num)", margin: 0 }}>
          hello22 Blog
        </p>
        <h1 style={{ fontFamily: DISP, fontWeight: 700, letterSpacing: "-.025em", fontSize: "clamp(30px,4vw,44px)", lineHeight: 1.16, color: "var(--tx)", margin: "14px 0 0", textWrap: "balance" }}>
          Ideas &amp; guides for businesses that never miss a call
        </h1>
        <p style={{ fontSize: 16.5, lineHeight: 1.7, color: "var(--mut)", margin: "16px 0 0" }}>
          Practical advice on answering every call, winning more customers, and putting AI voice
          technology to work — written by the team building it.
        </p>
      </header>

      {/* ===== CONTROLS ===== */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap", marginTop: 48, paddingBottom: 20, borderBottom: "1px solid var(--line2)" }}>
        <p style={{ fontFamily: SUB, fontSize: 13.5, fontWeight: 600, color: "var(--dim)", margin: 0, fontVariantNumeric: "tabular-nums" }}>
          {filtered.length} {filtered.length === 1 ? "article" : "articles"}
          {searching && posts.length !== filtered.length ? ` of ${posts.length}` : ""}
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" style={{ position: "absolute", left: 14, fontSize: 13, color: "var(--dim)", pointerEvents: "none" }} />
            <input className="bx-ctrl" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles" aria-label="Search articles" style={{ paddingLeft: 38, width: 210 }} />
          </span>
          {tags.length > 0 && (
            <span style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
              <select className="bx-ctrl" value={tag} onChange={(e) => setTag(e.target.value)} aria-label="Filter by topic" style={{ cursor: "pointer", appearance: "none", WebkitAppearance: "none", MozAppearance: "none", paddingRight: 38 }}>
                {["All", ...tags].map((t) => <option key={t} value={t}>{t === "All" ? "All topics" : t}</option>)}
              </select>
              <i className="fa-solid fa-chevron-down" aria-hidden="true" style={{ position: "absolute", right: 15, fontSize: 10, color: "var(--dim)", pointerEvents: "none" }} />
            </span>
          )}
          <span style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
            <select className="bx-ctrl" value={sort} onChange={(e) => setSort(e.target.value as "new" | "old")} aria-label="Sort articles" style={{ cursor: "pointer", appearance: "none", WebkitAppearance: "none", MozAppearance: "none", paddingRight: 38 }}>
              <option value="new">Newest first</option>
              <option value="old">Oldest first</option>
            </select>
            <i className="fa-solid fa-chevron-down" aria-hidden="true" style={{ position: "absolute", right: 15, fontSize: 10, color: "var(--dim)", pointerEvents: "none" }} />
          </span>
        </div>
      </div>

      {/* ===== POSTS ===== */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 20px", border: "1px dashed var(--line2)", borderRadius: 16, marginTop: 32 }}>
          <p style={{ fontFamily: SUB, fontWeight: 700, fontSize: 16.5, color: "var(--tx2)", margin: 0 }}>
            {posts.length === 0 ? "No articles published yet" : "No articles found"}
          </p>
          <p style={{ fontSize: 14.5, color: "var(--mut)", margin: "8px 0 0" }}>
            {posts.length === 0 ? "Check back soon — new guides are on the way." : "Try a different search or topic."}
          </p>
        </div>
      ) : (
        <>
          {/* featured sirf default view me — search/filter ke baad plain grid zyada predictable hai */}
          {!searching && featured ? (
            <>
              <div style={{ marginTop: 32 }}><FeaturedCard post={featured} /></div>
              {rest.length > 0 && (
                <>
                  {/* section label — featured aur baaki articles ke beech saaf break */}
                  <h2 style={{ fontFamily: DISP, fontWeight: 700, letterSpacing: "-.02em", fontSize: "clamp(19px,2.2vw,23px)", color: "var(--tx)", margin: "56px 0 0" }}>
                    All articles
                  </h2>
                  <div className="bx-grid" style={{ marginTop: 22 }}>
                    {rest.map((p) => <GridCard key={p.slug} post={p} />)}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="bx-grid" style={{ marginTop: 32 }}>
              {filtered.map((p) => <GridCard key={p.slug} post={p} />)}
            </div>
          )}
        </>
      )}

      {/* ===== CTA — homepage jaisa brand gradient band ===== */}
      <div style={{ position: "relative", overflow: "hidden", background: "linear-gradient(135deg,#2771E5 0%,#064BB7 100%)", borderRadius: 24, padding: "clamp(32px,4.5vw,52px)", marginTop: 80, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 28, flexWrap: "wrap" }}>
        <div style={{ maxWidth: 540 }}>
          <h2 style={{ fontFamily: DISP, fontWeight: 700, letterSpacing: "-.02em", fontSize: "clamp(21px,2.8vw,29px)", lineHeight: 1.25, color: "#fff", margin: 0 }}>
            Ready to turn missed calls into booked jobs?
          </h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.65, color: "rgba(255,255,255,.78)", margin: "12px 0 0" }}>
            Set up your AI receptionist in 22 minutes. 7-day free trial, no credit card needed.
          </p>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <a href="https://app.hello22.ai/" target="_blank" rel="noopener noreferrer" className="btnp" style={{ display: "inline-flex", alignItems: "center", gap: 9, textDecoration: "none", background: "#fff", color: "#1e63d6", fontWeight: 700, fontSize: 15, padding: "14px 26px", borderRadius: 5 }}>
            Start free trial
          </a>
          <a href="/#see-in-action" className="btnp" style={{ display: "inline-flex", alignItems: "center", gap: 9, textDecoration: "none", background: "rgba(255,255,255,.1)", color: "#fff", fontWeight: 700, fontSize: 15, padding: "13px 24px", borderRadius: 5, border: "1px solid rgba(255,255,255,.32)" }}>
            <i className="fa-solid fa-play" aria-hidden="true" style={{ fontSize: 11 }} /> Hear a live call
          </a>
        </div>
      </div>
    </>
  );
}
