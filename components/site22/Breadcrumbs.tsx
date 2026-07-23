// Blog ka breadcrumb (2026-07-23) — dikhne wala trail + Google ke liye BreadcrumbList JSON-LD.
// Pehle post page par sirf "← All articles" link tha: na Home tak ka rasta tha, na search
// results me breadcrumb dikhti thi. Ye server component hai (koi client JS nahi).
import { DISP } from "./fonts";

const SITE = "https://www.hello22.ai";

export type Crumb = {
  name: string;
  /** Absolute path (e.g. "/blog"). Aakhri crumb (current page) par chhod do — wo link nahi banta. */
  href?: string;
};

const CSS = `
.bc{margin:0 0 4px}
.bc ol{list-style:none;display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:0;padding:0}
.bc li{display:inline-flex;align-items:center;gap:8px;min-width:0}
.bc a{color:var(--mut);text-decoration:none;transition:color .2s ease}
.bc a:hover{color:var(--num)}
.bc i.bc-sep{font-size:9px;color:var(--dim)}
/* current page ka naam lamba ho sakta hai — ek line me trim, tooltip me poora */
.bc .bc-cur{color:var(--tx);font-weight:700;max-width:min(46ch,100%);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:560px){.bc .bc-cur{max-width:22ch}}
`;

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      // aakhri crumb par `item` optional hai (schema.org) — usi ka href nahi hota
      ...(c.href ? { item: `${SITE}${c.href}` } : {}),
    })),
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav
        className="bc"
        aria-label="Breadcrumb"
        style={{ fontFamily: DISP, fontSize: 13, fontWeight: 600, letterSpacing: ".01em", color: "var(--mut)" }}
      >
        <ol>
          {items.map((c, i) => (
            <li key={`${c.name}-${i}`}>
              {i > 0 && <i className="fa-solid fa-chevron-right bc-sep" aria-hidden="true" />}
              {c.href ? (
                <a href={c.href}>{c.name}</a>
              ) : (
                <span className="bc-cur" aria-current="page" title={c.name}>
                  {c.name}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
