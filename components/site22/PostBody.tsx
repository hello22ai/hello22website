// Sanity article body → styled article (2026-07-22).
//
// Aapke CMS me content do shakal me aata hai:
//   1. `contentHtml` — HTML string, har post par maujood (primary)
//   2. `body`        — Portable Text, sirf kuch posts par (fallback)
// Dono ka output ek jaisa dikhta hai, aur seed articles ke typed blocks se bhi match karta hai.
//
// Server component — koi client JS nahi.
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { imageUrl, type SanityImage } from "@/lib/sanity";
import { SUB } from "./PageShell";

/* ------------------------------- HTML content ------------------------------- */

// CMS HTML ko site ke theme ke liye safe/neutral banata hai:
//  - <script>/<iframe>/on*= — hata diye (defence in depth; content trusted CMS se hai)
//  - inline color / background-color — hata diye. Editor ne text par hardcoded rgb(0,0,0) aur
//    grey highlight lagaye hain; dark theme me wo black-on-black ho jaate hain.
//  - <img> par lazy loading, external links par rel=noopener
// Heading text → stable anchor id (TOC links ke liye)
function slugify(text: string, used: Set<string>): string {
  const base = text.toLowerCase().replace(/<[^>]*>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "section";
  let id = base;
  let n = 2;
  while (used.has(id)) id = `${base}-${n++}`;
  used.add(id);
  return id;
}

export function sanitizeCmsHtml(html: string): string {
  const used = new Set<string>();
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    // h2/h3 par anchor id — "On this page" rail inhi par jump karta hai (id pehle se ho to chhodo)
    .replace(/<(h2|h3)\b((?![^>]*\bid=)[^>]*)>([\s\S]*?)<\/\1>/gi,
      (_m, tag: string, attrs: string, inner: string) => `<${tag}${attrs} id="${slugify(inner, used)}">${inner}</${tag}>`)
    .replace(/style\s*=\s*"([^"]*)"/gi, (_m, css: string) => {
      const kept = css
        .split(";")
        .map((d) => d.trim())
        .filter((d) => d && !/^(color|background(-color)?)\s*:/i.test(d))
        .join("; ");
      return kept ? `style="${kept}"` : "";
    })
    .replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy" ')
    .replace(/<a\b([^>]*\bhref="https?:\/\/(?!(www\.)?hello22\.ai)[^"]*"[^>]*)>/gi,
      (m, attrs: string) => (/\btarget=/i.test(attrs) ? m : `<a ${attrs} target="_blank" rel="noopener noreferrer">`));
}

export type Heading = { id: string; text: string; level: 2 | 3 };

// Sanitized HTML se "On this page" rail ke liye headings nikalta hai.
export function extractHeadings(sanitizedHtml: string): Heading[] {
  const out: Heading[] = [];
  for (const m of sanitizedHtml.matchAll(/<(h2|h3)\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = m[3].replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&#\d+;/g, "").trim();
    if (text) out.push({ id: m[2], text, level: m[1].toLowerCase() === "h3" ? 3 : 2 });
  }
  return out;
}

// CMS HTML ki typography — seed articles ke blocks se match karti hai.
const HTML_CSS = `
/* sticky rail se jump karne par heading nav ke neeche na chhupe */
.cms-body h2,.cms-body h3{scroll-margin-top:110px}
.cms-body{font-size:16.5px;line-height:1.8;color:var(--mut)}
.cms-body > :first-child{margin-top:0}
.cms-body p{margin:20px 0 0}
.cms-body h2{font-family:${SUB};font-weight:700;letter-spacing:-.01em;font-size:clamp(20px,2.6vw,25px);color:var(--tx);margin:40px 0 0;line-height:1.3}
.cms-body h3{font-family:${SUB};font-weight:700;letter-spacing:-.01em;font-size:clamp(17px,2.1vw,20px);color:var(--tx);margin:32px 0 0;line-height:1.35}
.cms-body h4{font-family:${SUB};font-weight:700;font-size:17px;color:var(--tx);margin:26px 0 0}
.cms-body strong{color:var(--tx);font-weight:700}
.cms-body a{color:var(--num);font-weight:600;text-decoration:underline;text-underline-offset:3px}
.cms-body ul,.cms-body ol{margin:18px 0 0;padding-left:24px;display:flex;flex-direction:column;gap:10px;color:var(--tx2);font-size:15.5px;line-height:1.65}
.cms-body ul{list-style:disc}
.cms-body ol{list-style:decimal}
.cms-body li p{margin:0}
.cms-body li::marker{color:var(--num)}
.cms-body blockquote{margin:28px 0 0;padding:22px 26px;background:var(--tint);border:1px solid var(--tint-bd);border-left:4px solid #2c76ed;border-radius:16px;font-family:${SUB};font-size:17.5px;font-weight:600;line-height:1.6;color:var(--tx)}
.cms-body img{max-width:100%;height:auto;display:block;border-radius:18px;border:1px solid var(--line2);margin:34px 0 0}
.cms-body figure{margin:34px 0 0}
.cms-body figure img{margin:0}
.cms-body figcaption{font-size:13px;color:var(--dim);text-align:center;margin-top:10px}
.cms-body table{width:100%;border-collapse:collapse;margin:28px 0 0;font-size:15px;display:block;overflow-x:auto}
.cms-body th,.cms-body td{border:1px solid var(--line2);padding:10px 14px;text-align:left}
.cms-body th{background:var(--w05);color:var(--tx);font-weight:700}
.cms-body hr{border:none;border-top:1px solid var(--line2);margin:38px 0 0}
`;

/* ----------------------------- Portable Text -------------------------------- */

const para: React.CSSProperties = { fontSize: 16.5, lineHeight: 1.8, color: "var(--mut)", margin: "20px 0 0" };

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p style={para}>{children}</p>,
    h1: ({ children }) => (
      <h2 style={{ fontFamily: SUB, fontWeight: 700, letterSpacing: "-.01em", fontSize: "clamp(20px,2.6vw,25px)", color: "var(--tx)", margin: "40px 0 0" }}>{children}</h2>
    ),
    h2: ({ children }) => (
      <h2 style={{ fontFamily: SUB, fontWeight: 700, letterSpacing: "-.01em", fontSize: "clamp(20px,2.6vw,25px)", color: "var(--tx)", margin: "40px 0 0" }}>{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 style={{ fontFamily: SUB, fontWeight: 700, letterSpacing: "-.01em", fontSize: "clamp(17px,2.1vw,20px)", color: "var(--tx)", margin: "32px 0 0" }}>{children}</h3>
    ),
    h4: ({ children }) => (
      <h4 style={{ fontFamily: SUB, fontWeight: 700, fontSize: 17, color: "var(--tx)", margin: "26px 0 0" }}>{children}</h4>
    ),
    blockquote: ({ children }) => (
      <figure style={{ margin: "28px 0 0", padding: "22px 26px", background: "var(--tint)", border: "1px solid var(--tint-bd)", borderLeft: "4px solid #2c76ed", borderRadius: 16 }}>
        <blockquote style={{ margin: 0, fontFamily: SUB, fontSize: 17.5, fontWeight: 600, lineHeight: 1.6, color: "var(--tx)" }}>{children}</blockquote>
      </figure>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul style={{ listStyle: "none", padding: 0, margin: "22px 0 0", display: "flex", flexDirection: "column", gap: 12 }}>{children}</ul>
    ),
    number: ({ children }) => (
      <ol style={{ padding: "0 0 0 22px", margin: "22px 0 0", display: "flex", flexDirection: "column", gap: 12, fontSize: 15.5, lineHeight: 1.65, color: "var(--tx2)" }}>{children}</ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => (
      <li style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: 15.5, lineHeight: 1.65, color: "var(--tx2)" }}>
        <span style={{ width: 22, height: 22, borderRadius: "50%", flexShrink: 0, marginTop: 2, background: "var(--tint)", border: "1px solid var(--tint-bd)", color: "var(--num)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 10 }} aria-hidden="true">
          <i className="fa-solid fa-check" />
        </span>
        {children}
      </li>
    ),
    number: ({ children }) => <li>{children}</li>,
  },
  marks: {
    strong: ({ children }) => <strong style={{ color: "var(--tx)", fontWeight: 700 }}>{children}</strong>,
    em: ({ children }) => <em>{children}</em>,
    code: ({ children }) => (
      <code style={{ fontFamily: "ui-monospace,SFMono-Regular,Menlo,monospace", fontSize: "0.92em", background: "var(--w05)", border: "1px solid var(--line2)", borderRadius: 5, padding: "1px 6px" }}>{children}</code>
    ),
    link: ({ children, value }) => {
      const href: string = value?.href ?? "#";
      const external = /^https?:\/\//i.test(href) && !href.includes("hello22.ai");
      return (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} style={{ color: "var(--num)", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 3 }}>
          {children}
        </a>
      );
    },
  },
  types: {
    image: ({ value }) => {
      const src = imageUrl(value as SanityImage, 1400);
      if (!src) return null;
      const alt: string = (value as { alt?: string })?.alt ?? "";
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" style={{ width: "100%", height: "auto", display: "block", borderRadius: 18, border: "1px solid var(--line2)", margin: "34px 0 0" }} />
      );
    },
  },
};

/* --------------------------------- render ----------------------------------- */

export default function PostBody({ html, value }: { html?: string; value?: unknown }) {
  if (html && html.trim()) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: HTML_CSS }} />
        <div className="cms-body" dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(html) }} />
      </>
    );
  }
  if (Array.isArray(value)) return <PortableText value={value} components={components} />;
  return null;
}
