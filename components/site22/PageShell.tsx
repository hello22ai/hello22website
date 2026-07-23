"use client";

// About/Contact jaise standalone pages ka shared themed shell — homepage jaisa light/dark
// (h22-theme localStorage) + toggle. 2026-07-10: minimal "Back to home" header ki jagah
// FULL navbar (homepage jaisa) — ye marketing pages hain, visitor ko yahin se Pricing/Demo/
// Try free ka rasta milna chahiye. Legal pages (LegalPage.tsx) minimal hi hain.
// Content CSS vars use karta hai (--tx/--mut/--surface/--line/--num) jo theme ke saath badalte hain.
import { useEffect, useState } from "react";
// Nav ka Country dropdown — same list homepage ka nav (Hello22Site.tsx) bhi use karta hai
import { COUNTRIES } from "./countries";

// DISP/SUB font stacks ab ./fonts.ts me hain (plain module). Yahan se export/re-export mat
// karna — ye "use client" file hai, aur us boundary ke paar constants server components ko
// string ki jagah client-reference ban kar milte hain (CSS me "function() {" nikalta tha).

const APP_URL = "https://app.hello22.ai/";
const SUPPORT_EMAIL = "connect@hello22.ai";

// Homepage ke NAV_LINKS ka exact mirror — section links yahan /# form mein (pehle home, phir
// scroll). 2026-07-22: /about, /calculator, /contact hata diye gaye (ab sirf landing page + blog),
// isliye ye list bhi wahi structure follow karti hai jo Hello22Site.tsx mein hai.
// Child par flag/soon optional hain (Country dropdown), aur `h` bhi optional — jis country ka
// page abhi nahi bana wo menu me dikhta hai par link nahi banta. Hello22Site.tsx ka mirror.
type NavChild = { n: string; h?: string; flag?: string; soon?: boolean };
// hideMobile: mobile menu me ye item nahi aata (desktop nav me rehta hai)
const NAV_LINKS: { n: string; h?: string; d?: NavChild[]; hideMobile?: boolean }[] = [
  { n: "Features", h: "/#product" },
  {
    n: "Solutions",
    d: [
      { n: "How it works", h: "/#how-it-works" },
      { n: "Platform", h: "/#product" },
      { n: "AI voices", h: "/#voices" },
      { n: "Industries", h: "/#industries" },
    ],
  },
  { n: "Pricing", h: "/#pricing" },
  {
    n: "Resources",
    d: [
      { n: "Blog", h: "/blog" },
      { n: "See it in action", h: "/#see-in-action" },
      { n: "Reviews", h: "/#testimonials" },
      { n: "FAQ", h: "/#faq" },
    ],
  },
  // Country landing pages (user request 2026-07-23) — list countries.ts me hai
  { n: "Country", d: COUNTRIES },
  // Mobile menu me chhupa hua (user request 2026-07-23): ye /#book-demo par hi jata hai, aur
  // menu ke bilkul neeche "Book Demo" button pehle se maujood hai — dohra link tha.
  { n: "Contact", h: "/#book-demo", hideMobile: true },
];

// Dropdown ki ek row. Country items par flag aata hai; jinka page abhi nahi bana (`soon`)
// wo <span> hai — link nahi, taaki click par 404 na mile.
function NavChildRow({ c, current, onNav }: { c: NavChild; current?: string; onNav?: () => void }) {
  const inner = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {c.flag && <img src={c.flag} alt="" width={21} height={15} loading="lazy" />}
      {c.n}
      {c.soon && <span className="ctry-soon">Soon</span>}
    </>
  );
  if (!c.h) return <span className={c.flag ? "ctry" : undefined}>{inner}</span>;
  return (
    <a className={c.flag ? "ctry" : undefined} href={c.h} onClick={onNav} aria-current={current === c.h ? "page" : undefined}>
      {inner}
    </a>
  );
}

const PAL = {
  dark: {
    "--bg": "#07070d", "--tx": "#f4f4f7", "--tx2": "#e4e4ec", "--tx3": "#c9c9d4", "--mut": "#9594a6", "--dim": "#6f6f80",
    "--surface": "#12121d", "--line": "rgba(255,255,255,.07)", "--line2": "rgba(255,255,255,.09)",
    "--nav": "rgba(7,7,13,.72)", "--foot": "#090910", "--num": "#4d8ef5",
    "--toggle-bg": "rgba(255,255,255,.06)", "--toggle-bd": "rgba(255,255,255,.12)",
    "--tint": "rgba(39,113,229,.12)", "--tint-bd": "rgba(39,113,229,.3)",
    "--sh1": "rgba(0,0,0,.75)", "--sh2": "rgba(0,0,0,.6)",
    // Homepage footer port (2026-07-13) — Hello22Site THEMES se same values; --w04 CalcCard ke liye
    "--w04": "rgba(255,255,255,.04)", "--w05": "rgba(255,255,255,.05)", "--w07": "rgba(255,255,255,.07)", "--w09": "rgba(255,255,255,.09)", "--w10": "rgba(255,255,255,.1)",
    "--lime": "#2771E5", "--blue-ink": "#4d8ef5",
    // Brand gradient (user request 2026-07-20) — Hello22Site GRAD se same value.
    "--grad": "linear-gradient(135deg,#2771E5 0%,#064BB7 100%)",
  },
  light: {
    "--bg": "#ffffff", "--tx": "#10131c", "--tx2": "#1d2433", "--tx3": "#3e4658", "--mut": "#4a5266", "--dim": "#6c7488",
    "--surface": "#ffffff", "--line": "rgba(13,18,32,.08)", "--line2": "rgba(13,18,32,.09)",
    "--nav": "rgba(255,255,255,.82)", "--foot": "#eceef5", "--num": "#1e63d6",
    "--toggle-bg": "rgba(13,18,32,.05)", "--toggle-bd": "rgba(13,18,32,.1)",
    "--tint": "rgba(39,113,229,.1)", "--tint-bd": "rgba(39,113,229,.28)",
    // Homepage jaisi soft shadows — heavy hardcoded shadows in vars se replace (2026-07-10)
    "--sh1": "rgba(28,42,84,.16)", "--sh2": "rgba(28,42,84,.12)",
    "--w04": "rgba(13,18,32,.03)", "--w05": "rgba(13,18,32,.04)", "--w07": "rgba(13,18,32,.06)", "--w09": "rgba(13,18,32,.08)", "--w10": "rgba(13,18,32,.09)",
    "--lime": "#2771E5", "--blue-ink": "#1e63d6",
    "--grad": "linear-gradient(135deg,#2771E5 0%,#064BB7 100%)",
  },
} as const;

const CSS = `
.ps-burger{display:none}
/* Nav dropdowns + announcement bar (user screenshot 2026-07-14) — homepage nav ka mirror */
.ps-dd{position:relative}
.ps-dd-btn{background:none;border:none;cursor:pointer;font:inherit;color:var(--tx2);display:inline-flex;align-items:center;gap:7px;padding:0}
.ps-dd-btn i{font-size:10px;transition:transform .25s ease}
.ps-dd:hover .ps-dd-btn,.ps-dd:focus-within .ps-dd-btn{color:var(--tx)}
.ps-dd:hover .ps-dd-btn i,.ps-dd:focus-within .ps-dd-btn i{transform:rotate(180deg)}
.ps-dd::after{content:"";position:absolute;top:100%;left:-16px;right:-16px;height:18px}
.ps-dd-menu{position:absolute;top:calc(100% + 16px);left:50%;transform:translateX(-50%) translateY(8px);min-width:212px;background:var(--surface);border:1px solid var(--line2);border-radius:16px;padding:8px;box-shadow:0 28px 56px -24px var(--sh1);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .22s ease,transform .22s ease,visibility .22s;z-index:60}
.ps-dd:hover .ps-dd-menu,.ps-dd:focus-within .ps-dd-menu{opacity:1;visibility:visible;pointer-events:auto;transform:translateX(-50%) translateY(0)}
.ps-dd-menu a{display:block;padding:10px 14px;border-radius:10px;color:var(--tx2);text-decoration:none;font-size:17px;font-weight:600;white-space:nowrap}
.ps-dd-menu a:hover{background:var(--w05);color:var(--num)}
/* Country rows — flag + naam, aur jinka page abhi nahi bana un par "Soon" chip (non-clickable) */
.ps-dd-menu.ctry-menu{min-width:252px}
.ps22 .ctry{display:flex;align-items:center;gap:11px;padding:10px 14px;border-radius:10px;font-size:16px;font-weight:600;white-space:nowrap}
.ps-dd-menu a.ctry{display:flex}
.ps22 .ctry img{width:21px;height:15px;object-fit:cover;border-radius:3px;flex-shrink:0;box-shadow:0 0 0 1px var(--w10)}
.ps22 span.ctry{color:var(--dim);cursor:default}
.ps22 .ctry-soon{margin-left:auto;font-size:9.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--dim);border:1px solid var(--w10);border-radius:999px;padding:3px 7px}
/* mobile menu ke dropdown children — pehle inline styles the, ab NavChildRow shared hai */
.ps-mob-grp a,.ps-mob-grp span{display:flex;align-items:center;gap:11px;color:var(--tx2);text-decoration:none;font-size:16px;font-weight:600;padding:11px 4px}
.ps-mob-grp span.ctry{color:var(--dim)}
.ps-mob-grp img{width:21px;height:15px;object-fit:cover;border-radius:3px;flex-shrink:0;box-shadow:0 0 0 1px var(--w10)}
/* Mobile menu = fixed panel, header ke neeche se viewport bottom tak (Hello22Site jaisa hi).
   Flow me rehne par header ki badalti height ki wajah se aakhri group kat jata tha.
   --navtop inline style se aata hai. */
.ps-mob-nav{position:fixed;left:0;right:0;top:var(--navtop,118px);bottom:0;z-index:60;background:var(--bg);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:8px 20px calc(26px + env(safe-area-inset-bottom))!important}
/* flex column me children default flex-shrink:1 lekar apni height gira dete hain — content
   squash ho jata tha aur touch scroll kahin ja hi nahi raha tha. Natural height zaroori hai. */
.ps-mob-nav>*{flex-shrink:0}
/* (bottom fade overlay hata diya — aakhri CTA buttons ko dhundhla kar raha tha) */
/* buttons ka press feedback — homepage ke .btnp jaisa */
.ps22 .btnp{transition:transform .18s ease,box-shadow .18s ease,filter .18s ease}
@media(hover:hover){.ps22 .btnp:hover{transform:translateY(-1px);filter:brightness(1.05)}}
.ps22 .btnp:active{transform:translateY(0)}
.ps22 a:focus-visible,.ps22 button:focus-visible{outline:2px solid var(--num);outline-offset:3px;border-radius:6px}
/* logo sizing — homepage ke .nav-logo breakpoints se same */
@media(max-width:1280px){.ps-logo{height:40px!important}}
@media(max-width:1180px){.ps-topbar-side{display:none!important}}
@media(max-width:1080px){.ps-demo{display:none!important}.ps-logo{height:32px!important}.ps-links{gap:18px!important;font-size:15px!important}}
@media(max-width:680px){.ps-topbar-mid{display:none!important}}
@media(max-width:920px){
 .ps-links{display:none!important}
 .ps-burger{display:inline-flex!important}
}
@media(max-width:480px){
 .ps-bar{padding-left:16px!important;padding-right:16px!important}
 .ps-cta{padding:9px 13px!important;font-size:13px!important}
 .ps-logo{height:32px!important}
}
@media(prefers-reduced-motion:reduce){.ps22 .btnp,.ps22 .btnp:hover{transition:none;transform:none}}
/* Body paragraphs sitewide (user request 2026-07-20): 16px Inter — homepage (.h22 p) jaisa hi. */
.ps22 p{font-family:var(--font-inter),'Inter','Inter Tight',Arial,sans-serif;font-size:16px!important}
/* Footer — homepage ke dark footer ka exact port (2026-07-22) */
@keyframes h22pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.3;transform:scale(.55)}}
.ps-foot a.ps-fl:hover{color:#fff}
/* homepage footer ka subtle wave texture — bilkul same SVG/opacity */
.ps-foot::after{content:"";position:absolute;left:0;right:0;bottom:0;height:260px;z-index:0;pointer-events:none;opacity:.35;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 240' preserveAspectRatio='none'%3E%3Cg fill='none' stroke='%23ffffff' stroke-opacity='.05' stroke-width='1.5'%3E%3Cpath d='M0 70 C300 30 600 110 1200 50'/%3E%3Cpath d='M0 120 C300 80 600 160 1200 100'/%3E%3Cpath d='M0 170 C300 130 600 210 1200 150'/%3E%3C/g%3E%3C/svg%3E") no-repeat center bottom/cover}
.ps-foot>*{position:relative;z-index:1}
@media(max-width:1080px){
 .ps-footer-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:28px!important}
}
@media(max-width:680px){
 .ps-footer-grid{grid-template-columns:minmax(0,1fr)!important;gap:28px!important}
}
`;

export default function PageShell({ children, current, maxWidth = 1100 }: { children: React.ReactNode; current?: string; maxWidth?: number }) {
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const saved = window.localStorage.getItem("h22-theme");
    if (saved === "light" || saved === "dark") setTheme(saved);
  }, []);
  useEffect(() => {
    document.documentElement.style.colorScheme = theme;
    document.documentElement.style.background = PAL[theme]["--bg"];
    document.body.style.background = PAL[theme]["--bg"];
  }, [theme]);
  const isLight = theme === "light";

  // Body scroll-lock jaan-boojh kar nahi — `overflow:hidden` iOS par panel ka apna scroll
  // maar deta hai, aur `position:fixed` wala tareeka Lenis ke saath page ko top par pahuncha
  // deta hai. Panel par `data-lenis-prevent` + `overscroll-behavior:contain` kaafi hai.
  // (Hello22Site.tsx me bhi wahi faisla.)

  // Nav scroll par condense hota hai — homepage jaisa hi rAF-throttled + hysteresis
  // (64px par collapse, 24px se neeche wapas), taaki 44px ka layout jump baar-baar na ho.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let raf = 0;
    const upd = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled((p) => (p ? y > 24 : y > 64));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    upd();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="ps22" style={{ ...(PAL[theme] as unknown as React.CSSProperties), background: "var(--bg)", color: "var(--tx)", minHeight: "100vh", fontFamily: "var(--font-manrope), Manrope, sans-serif", WebkitFontSmoothing: "antialiased", position: "relative", overflowX: "clip" }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {!isLight && <div style={{ position: "absolute", top: -180, left: "50%", transform: "translateX(-50%)", width: 700, height: 460, borderRadius: "50%", background: "radial-gradient(circle,rgba(39,113,229,.16),transparent 70%)", filter: "blur(30px)", pointerEvents: "none", zIndex: 0 }} />}

      {/* HEADER — homepage nav ka exact mirror */}
      <header style={{ position: "sticky", top: 0, zIndex: 50, backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", background: "var(--nav)", borderBottom: "1px solid var(--line)", boxShadow: scrolled ? "0 14px 34px -22px var(--sh2)" : "none", transition: "box-shadow .3s ease" }}>
        {/* Announcement bar — scroll par collapse, homepage jaisa */}
        <div style={{ background: "linear-gradient(90deg,#1e63d6,#2771E5)", color: "#fff", maxHeight: scrolled ? 0 : 44, overflow: "hidden", transition: "max-height .3s ease" }}>
          <div style={{ maxWidth: 1493, margin: "0 auto", padding: "0 28px", height: 40, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, fontSize: 13, fontWeight: 600, letterSpacing: ".01em", whiteSpace: "nowrap" }}>
            <a href={APP_URL} target="_blank" rel="noopener noreferrer" style={{ color: "#fff", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8 }}>
              <i className="fa-solid fa-bolt" aria-hidden="true" style={{ color: "#fff", fontSize: 12 }} />Start your 7-day free trial today
            </a>
            <span className="ps-topbar-mid" style={{ display: "inline-flex", alignItems: "center", gap: 8, opacity: .95 }}>
              <i className="fa-solid fa-phone-volume" aria-hidden="true" style={{ fontSize: 12 }} />24/7 AI Support
            </span>
            <span className="ps-topbar-side" style={{ display: "inline-flex", alignItems: "center", gap: 8, opacity: .95 }}>
              <i className="fa-solid fa-star" aria-hidden="true" style={{ fontSize: 11 }} />Trusted by 5,000+ businesses worldwide
            </span>
          </div>
        </div>
        {/* Homepage nav ka exact mirror (2026-07-22): logo aur CTA dono columns `flex:1 1 0` hain,
            isliye nav bilkul beech mein baithta hai. Pehle dono columns `flexShrink:0` the aur
            unki chaudai alag thi — nav center se hat jata tha. */}
        <div className="ps-bar" style={{ maxWidth: 1536, margin: "0 auto", padding: scrolled ? "9px 28px" : "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, transition: "padding .3s ease" }}>
          <a href="/" aria-label="hello22.ai" style={{ display: "flex", alignItems: "center", flex: "1 1 0", textDecoration: "none" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={isLight ? "/images/hello22-logo-color.svg" : "/hello22-logo.png"} alt="hello22.ai" className="ps-logo" style={{ height: 50, width: "auto", display: "block" }} />
          </a>
          <nav className="ps-links" style={{ display: "flex", alignItems: "center", gap: 30, fontSize: 17, fontWeight: 500 }}>
            {NAV_LINKS.map((l) => {
              if (l.d) {
                // dropdown parent — current page kisi child ki ho to parent highlight
                // `c.h &&` zaroori hai — "Soon" countries par h undefined hai, aur `current`
                // bhi undefined ho to undefined===undefined match kar ke Country parent
                // har page par highlighted dikhne lagta tha.
                const childActive = l.d.some((c) => !!c.h && c.h === current);
                const isCountry = l.d.some((c) => c.flag);
                return (
                  <div key={l.n} className="ps-dd">
                    <button type="button" className="ps-dd-btn" aria-haspopup="true" style={childActive ? { color: "var(--num)", fontWeight: 700 } : undefined}>
                      {l.n}<i className="fa-solid fa-chevron-down" aria-hidden="true" />
                    </button>
                    <div className={`ps-dd-menu${isCountry ? " ctry-menu" : ""}`}>
                      {l.d.map((c) => <NavChildRow key={c.n} c={c} current={current} />)}
                    </div>
                  </div>
                );
              }
              const active = current === l.h;
              return (
                // underline absolute hai (homepage jaisa) — block span link ko 6px neeche kar deta
                // tha, jisse plain links dropdown buttons se align nahi hote the
                <a key={l.n} href={l.h} aria-current={active ? "page" : undefined} style={{ position: "relative", display: "inline-flex", alignItems: "center", textDecoration: "none", color: active ? "var(--num)" : "var(--tx2)", fontWeight: active ? 700 : 500 }}>
                  {l.n}
                  <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: -7, height: 3, borderRadius: 3, background: active ? "var(--num)" : "transparent", transition: "background .25s ease" }} />
                </a>
              );
            })}
          </nav>
          {/* radius 5 + wahi padding/shadow jo homepage ke buttons par hai — inner pages par
              pill (999) shape thi, jisse do pages ke nav alag lagte the */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, flex: "1 1 0", justifyContent: "flex-end" }}>
            <a className="ps-demo btnp" href="/#book-demo" style={{ textDecoration: "none", color: "#fff", border: "none", background: "var(--grad)", fontWeight: 700, fontSize: 17, padding: "10px 19px", borderRadius: 5, boxShadow: "0 10px 24px -12px rgba(39,113,229,.6)" }}>Book Demo</a>
            <a className="ps-cta btnp" href={APP_URL} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", background: "var(--grad)", color: "#fff", fontWeight: 700, fontSize: 17, padding: "11px 20px", borderRadius: 5, boxShadow: "0 10px 26px -12px rgba(39,113,229,.7)" }}>Get Started</a>
            <button className="ps-burger" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)} style={{ width: 42, height: 42, borderRadius: 5, background: "var(--toggle-bg)", border: "1px solid var(--toggle-bd)", color: "var(--tx)", fontSize: 17, cursor: "pointer", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <i className={`fa-solid ${menuOpen ? "fa-xmark" : "fa-bars"}`} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE MENU — jaan-boojh kar <header> ke BAHAR. Header par backdrop-filter:blur(16px)
          hai, jo apne descendants ke `position:fixed` ke liye containing block bana deta hai —
          andar rehne par panel viewport ki jagah header ke box me simat jata tha. */}
      {menuOpen && (
        // --navtop = header ki asli height; scrolled par announcement bar collapse ho jata hai
        // data-lenis-prevent ZAROORI hai — Lenis (components/SmoothScroll.tsx) warna wheel/touch
        // hijack karke page scroll karta hai aur panel ke andar scroll hota hi nahi
        <nav className="ps-mob-nav" data-lenis-prevent style={{ borderTop: "1px solid var(--line)", display: "flex", flexDirection: "column", ["--navtop" as string]: scrolled ? "66px" : "118px" } as React.CSSProperties}>
            {NAV_LINKS.filter((l) => !l.hideMobile).map((l) =>
              l.d ? (
                <div key={l.n} className="ps-mob-grp" style={{ borderBottom: "1px solid var(--line)", padding: "12px 0 6px" }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".14em", color: "var(--dim)", padding: "0 4px 6px" }}>{l.n}</div>
                  {l.d.map((c) => (
                    <NavChildRow key={c.n} c={c} current={current} onNav={() => setMenuOpen(false)} />
                  ))}
                </div>
              ) : (
                <a key={l.n} href={l.h} onClick={() => setMenuOpen(false)} style={{ color: current === l.h ? "var(--num)" : "var(--tx2)", textDecoration: "none", fontSize: 16, fontWeight: current === l.h ? 700 : 600, padding: "13px 4px", borderBottom: "1px solid var(--line)" }}>{l.n}</a>
              )
            )}
            {/* Book Demo / Get Started buttons yahan se hata diye (user request 2026-07-23) —
                "Get Started" mobile header me pehle se dikhta hai, isliye menu me dohra tha. */}
        </nav>
      )}

      <main style={{ position: "relative", zIndex: 1, maxWidth, margin: "0 auto", padding: "72px 28px 100px" }}>{children}</main>

      {/* FOOTER — homepage jaisa floating rounded card (user request 2026-07-13); section
          links /# form mein kyunki ye pages home se alag route par hain. */}
      {/* FOOTER — homepage ka exact footer (2026-07-22 uniformity): dark full-bleed band, 5
          columns, wahi links/spacing/colors. Pehle yahan light rounded card tha jo homepage ke
          dark footer se bilkul alag dikhta tha. */}
      <footer className="ps-foot" style={{ position: "relative", zIndex: 1, overflow: "hidden", background: "#0a0c14", padding: "52px 28px 0" }}>
        <div style={{ maxWidth: 1536, margin: "0 auto" }}>
          <div className="ps-footer-grid" style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr 1fr 1fr", gap: 36, alignItems: "start" }}>
            <div>
              {/* dark footer par hamesha white wordmark — theme se independent, homepage jaisa */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/hello22-logo.png" alt="hello22.ai" style={{ height: 30, width: "auto", display: "block" }} />
              <p style={{ fontSize: 13.5, color: "rgba(255,255,255,.55)", lineHeight: 1.65, margin: "16px 0 0", maxWidth: 240 }}>AI Voice Assistant for businesses. Never miss a call again.</p>
              <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
                {[
                  { ic: "fa-facebook-f", h: "https://www.facebook.com/hello22ai" },
                  { ic: "fa-x-twitter", h: "#" },
                  { ic: "fa-linkedin-in", h: "https://www.linkedin.com/company/hello22-ai" },
                  { ic: "fa-youtube", h: "https://www.youtube.com/@hello22ai" },
                ].map((s) => (
                  <a key={s.ic} href={s.h} target="_blank" rel="noopener noreferrer" aria-label={s.ic.replace("fa-", "")} style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,.8)", fontSize: 13, textDecoration: "none" }}>
                    <i className={`fa-brands ${s.ic}`} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
            {([
              // Homepage footer ke same columns — links yahan "/#" form me (pehle home, phir scroll).
              { t: "Product", l: [{ n: "Features", h: "/#product" }, { n: "How it works", h: "/#how-it-works" }, { n: "AI voices", h: "/#voices" }, { n: "Pricing", h: "/#pricing" }] },
              { t: "Solutions", l: [{ n: "Real Estate", h: "/#industries" }, { n: "Healthcare", h: "/#industries" }, { n: "E-commerce", h: "/#industries" }, { n: "Law Firms", h: "/#industries" }] },
              { t: "Resources", l: [{ n: "Blog", h: "/blog" }, { n: "See it in action", h: "/#see-in-action" }, { n: "Reviews", h: "/#testimonials" }, { n: "FAQ", h: "/#faq" }] },
              { t: "Company", l: [{ n: "Why hello22", h: "/#why-us" }, { n: "Get started", h: APP_URL }, { n: "Contact", h: "/#book-demo" }, { n: "Support", h: `mailto:${SUPPORT_EMAIL}` }] },
            ] as { t: string; l: { n: string; h: string }[] }[]).map((col) => (
              <div key={col.t}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: "#fff", marginBottom: 16 }}>{col.t}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
                  {col.l.map((l) => (
                    <a key={l.n} className="ps-fl" href={l.h} style={{ fontSize: 13, color: "rgba(255,255,255,.55)", textDecoration: "none" }}>{l.n}</a>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,.08)", marginTop: 40, padding: "18px 0 calc(20px + env(safe-area-inset-bottom))", textAlign: "center", fontSize: 12.5, color: "rgba(255,255,255,.45)" }}>© 2026 hello22.ai. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
