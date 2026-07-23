"use client";

// Article ka "On this page" rail — scroll-spy ke saath.
//
// Pehle ye sirf anchor links ki flat list thi: padhte waqt pata hi nahi chalta tha ki aap
// kis section me ho (user feedback 2026-07-23). Ab:
//   - jo section screen par hai wo highlight hota hai (rang + weight + left bar — sirf rang
//     par depend nahi karte, taaki colour-blind users ko bhi dikhe)
//   - rail ke saath ek progress line bharti hai, yaani article me kitna padh liya
//   - mobile par rail scrollable hai, to active item apne aap view me aa jata hai
//
// Scroll handler rAF-throttled hai (PageShell ke nav jaisa hi pattern) — har scroll event par
// layout read karna mobile par jank karta hai.
import { useEffect, useRef, useState } from "react";
import type { Heading } from "./PostBody";

// Sticky nav ke neeche heading chhup na jaye — .cms-body h2/h3 ke scroll-margin-top (110px)
// se thoda zyada, taaki heading nav ke neeche aate hi active ho jaye.
const SPY_OFFSET = 140;

const CSS = `
.pt-eyebrow{font-family:var(--font-space),'Space Grotesk',sans-serif;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}
.pt-toc-wrap{position:relative;margin-top:14px}
/* track + fill: dono ek hi jagah, fill padhi hui height dikhata hai */
.pt-toc-track{position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--line2);border-radius:2px}
.pt-toc-fill{position:absolute;left:0;top:0;width:2px;background:var(--num);border-radius:2px;transition:height .18s ease-out}
.pt-toc{display:flex;flex-direction:column;gap:2px;padding-left:2px}
.pt-toc a{display:block;padding:7px 0 7px 14px;font-size:13.5px;line-height:1.45;color:var(--mut);text-decoration:none;border-radius:0 6px 6px 0;transition:color .2s ease,background .2s ease}
.pt-toc a:hover{color:var(--num)}
.pt-toc a.lvl3{padding-left:26px;font-size:13px}
/* active: rang + weight + tint — teen alag signals, sirf colour par nahi */
.pt-toc a.active{color:var(--num);font-weight:700;background:var(--tint)}
.pt-toc a:focus-visible{outline:2px solid var(--num);outline-offset:2px}
/* toggle sirf mobile par — desktop par TOC hamesha khuli rehti hai */
.pt-toc-toggle{display:none}
@media(max-width:1040px){
  /* Mobile par rail article ke UPAR aata hai, to khuli TOC (196px + label) content ko neeche
     dhakel deti thi. Ab default collapsed hai — pehle content, TOC tap par.
     Collapse class server par hi lag jati hai (koi JS media-query nahi), isliye hydration
     mismatch ya khulne-band hone ka flicker nahi hota. */
  .pt-toc-toggle{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;
    padding:13px 15px;border:1px solid var(--line2);border-radius:12px;background:var(--surface);
    color:var(--tx2);font:inherit;font-size:14px;font-weight:700;cursor:pointer;text-align:left}
  .pt-toc-toggle i{font-size:11px;color:var(--num);transition:transform .2s ease}
  .pt-toc-open .pt-toc-toggle i{transform:rotate(180deg)}
  .pt-toc-eyebrow{display:none}
  .pt-toc-collapsed .pt-toc-wrap{display:none}
  .pt-toc-wrap{max-height:min(46vh,320px);overflow-y:auto}
}
@media(prefers-reduced-motion:reduce){.pt-toc-toggle i{transition:none}}
@media(prefers-reduced-motion:reduce){
  .pt-toc a,.pt-toc-fill{transition:none}
}
`;

export default function PostToc({ headings }: { headings: Heading[] }) {
  // "" = koi section active nahi (abhi pehli heading tak nahi pahunche)
  const [activeId, setActiveId] = useState<string>("");
  // mobile ka collapse state — desktop par CSS ise ignore karta hai (TOC hamesha khuli)
  const [open, setOpen] = useState(false);
  const [fill, setFill] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY + SPY_OFFSET;

      // aakhri heading jo threshold ke upar ja chuki hai wahi current section hai.
      // -1 = abhi pehli heading tak pahunche hi nahi (intro/standfirst padha ja raha hai) —
      // us waqt kuch bhi active nahi hona chahiye, warna progress line jhooth bolti hai.
      let idx = -1;
      for (let i = 0; i < els.length; i++) {
        if (els[i].getBoundingClientRect().top + window.scrollY <= y) idx = i;
        else break;
      }

      // page ke bilkul neeche: aakhri section active rahe, warna lamba last section
      // scroll karte waqt highlight peeche reh jata hai
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (atBottom) idx = els.length - 1;

      setActiveId(idx < 0 ? "" : els[idx].id);

      // progress line: active item ke bottom tak bhari hui
      const list = listRef.current;
      if (list) {
        const link = idx < 0 ? undefined : (list.children[idx] as HTMLElement | undefined);
        setFill(link ? link.offsetTop + link.offsetHeight : 0);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [headings]);

  // mobile par rail scrollable hai — active item apne aap view me lao. Sirf container ka
  // scrollTop chhedte hain; scrollIntoView poore page ko bhi scroll kar deta hai.
  useEffect(() => {
    const wrap = wrapRef.current;
    const list = listRef.current;
    if (!wrap || !list) return;
    if (wrap.scrollHeight <= wrap.clientHeight) return;
    const link = list.querySelector<HTMLElement>("a.active");
    if (!link) return;
    const top = link.offsetTop;
    const bottom = top + link.offsetHeight;
    if (top < wrap.scrollTop) wrap.scrollTop = top - 8;
    else if (bottom > wrap.scrollTop + wrap.clientHeight)
      wrap.scrollTop = bottom - wrap.clientHeight + 8;
  }, [activeId]);

  if (headings.length < 2) return null;

  return (
    <nav aria-label="On this page" className={open ? "pt-toc-open" : "pt-toc-collapsed"}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <span className="pt-eyebrow pt-toc-eyebrow">On this page</span>
      {/* mobile-only toggle (desktop par CSS se hidden) */}
      <button type="button" className="pt-toc-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        On this page
        <i className="fa-solid fa-chevron-down" aria-hidden="true" />
      </button>
      <div className="pt-toc-wrap" ref={wrapRef}>
        <span className="pt-toc-track" aria-hidden="true" />
        <span className="pt-toc-fill" aria-hidden="true" style={{ height: fill }} />
        <div className="pt-toc" ref={listRef}>
          {headings.map((h) => (
            <a
              key={h.id}
              href={`#${h.id}`}
              className={`${h.level === 3 ? "lvl3" : ""}${h.id === activeId ? " active" : ""}`}
              aria-current={h.id === activeId ? "location" : undefined}
              // mobile par link tap karne ke baad TOC band — warna wo content ke upar khuli rehti hai
              onClick={() => setOpen(false)}
            >
              {h.text}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
