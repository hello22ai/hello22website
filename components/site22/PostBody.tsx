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
import { DISP } from "./fonts";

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

// Inline style declarations jo har tag se hata dete hain. Editor/Word/Excel ke paste me kaafi
// kuch aata hai jo site ke design se ladta hai:
//  - color            → dark theme me black-on-black text
//  - font-family/size → Word ka Calibri 11pt, site ki typography tod deta hai
//  - margin / line-height / mso-* (Word ke "list paragraph" styles) → bullets aur paragraphs ke
//    beech bahut bade gaps (user feedback 2026-07-23)
const DROP_STYLE =
  /^(color|font-family|font-size|line-height|margin(-top|-right|-bottom|-left)?|text-indent|tab-stops|page-break-[a-z]+|mso-[a-z-]+|user-select|position|-webkit-(user-drag|tap-highlight-color|user-select))\s*:/i;
// background-color sirf table ke andar bachta hai — Excel ki cell fills content ka hissa hoti
// hain (unke saath text ko CSS me forcibly dark kar dete hain, warna dark theme me gayab).
const KEEP_BG_ON = new Set(["table", "thead", "tbody", "tr", "td", "th", "col", "colgroup"]);
const STYLE_ATTR = /\sstyle\s*=\s*("([^"]*)"|'([^']*)')/i;

function cleanStyleAttr(tag: string, css: string): string {
  const keepBg = KEEP_BG_ON.has(tag);
  return css
    .split(";")
    .map((d) => d.trim())
    .filter((d) => {
      if (!d || DROP_STYLE.test(d)) return false;
      return keepBg || !/^background(-color|-image)?\s*:/i.test(d);
    })
    .join("; ");
}

// Har table ko ek scrollable wrapper me daalta hai. Table ki apni width (Excel ki columns,
// ya editor me drag kar ke set ki gayi) waisi ki waisi rehti hai; container se chaudi ho to
// wrapper scroll ho jata hai — pehle table par khud `display:block` tha, jisse column widths
// bikhar jati thin. Nesting depth-counter se handle hoti hai (Word nested tables bhejta hai).
function wrapTables(html: string): string {
  const re = /<\/?table\b[^>]*>/gi;
  let out = "";
  let last = 0;
  let depth = 0;
  let start = -1;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    if (m[0][1] !== "/") {
      if (depth === 0) start = m.index;
      depth++;
    } else if (depth > 0) {
      depth--;
      if (depth === 0) {
        const end = m.index + m[0].length;
        out += `${html.slice(last, start)}<div class="cms-table">${html.slice(start, end)}</div>`;
        last = end;
      }
    }
  }
  return out + html.slice(last);
}

/* --------------------------- structure normalize --------------------------- */
// Editor se aane wala HTML structurally kaafi bikhra hua hai (2026-07-23 me naapa):
//   - har bullet apne alag <div><ul><li> me hai — ek 8-point list asal me 8 alag lists thi
//   - section headings <p><span><strong>Heading</strong></span></p> hain, asli <h*> nahi,
//     isliye wo "On this page" rail me aate hi nahi the
// Ye functions us HTML ko asli semantic shakal dete hain. Fayda sirf dikhne ka nahi —
// screen readers, Google, aur TOC teeno isi structure par chalte hain.

// Layout-less <div> sirf editor ka shor hain (.cms-body div par koi styling nahi). SunEditor
// inhe `style="-webkit-user-drag:none; user-select:text; position:relative"` jaisi runtime
// styles ke saath bhejta hai — wo content ka hissa nahi hain, isliye style wale div bhi
// unwrap hote hain. `class`/`id` wale chhodte hain: se-component (image wrapper) aur
// cms-table (scroll wrapper) unhi par tike hain.
// Ek hi pass me nesting handle ho jati hai (stack se matching pairs nikaalte hain).
function unwrapPlainDivs(html: string): string {
  const re = /<div(\s[^>]*)?>|<\/div\s*>/gi;
  const stack: { plain: boolean; start: number; end: number }[] = [];
  const cuts: [number, number][] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    if (m[0][1] === "/") {
      const top = stack.pop();
      if (top?.plain) {
        cuts.push([top.start, top.end], [m.index, m.index + m[0].length]);
      }
    } else {
      stack.push({ plain: !/\b(class|id)\s*=/i.test(m[1] ?? ""), start: m.index, end: m.index + m[0].length });
    }
  }
  if (!cuts.length) return html;
  cuts.sort((a, b) => a[0] - b[0]);
  let out = "";
  let last = 0;
  for (const [s, e] of cuts) {
    out += html.slice(last, s);
    last = e;
  }
  return out + html.slice(last);
}

// Aas-paas ki do lists ko ek bana deta hai. Div hatne ke baad `</ul><ul>` bilkul saath aa
// jate hain; inhe jodna hi asli list banata hai (bullets ke beech ke bade gaps bhi isi se
// theek hote hain).
function mergeAdjacentLists(html: string): string {
  let prev: string;
  let out = html;
  do {
    prev = out;
    out = out.replace(/<\/(ul|ol)>\s*<\1(?:\s[^>]*)?>/gi, "");
  } while (out !== prev);
  return out;
}

const stripTags = (s: string) =>
  s.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim();

const escHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Poora bold paragraph = heading. Editor me log h3 chunne ke bajaye text bold kar dete hain.
// Guards (false positive mehnga hai — asli paragraph heading ban jayega):
//   - strong ke bahar koi text nahi hona chahiye
//   - 90 characters se chhota (headings chhoti hoti hain)
//   - . ? ! , ; : par khatam na ho — wo vakya hai, heading nahi (FAQ ke sawaal isi se bachte
//     hain, wo "?" par khatam hote hain aur alag handle hote hain)
//   - <li>/<td>/<blockquote> ke andar na ho
function promoteBoldParagraphs(html: string): string {
  return html.replace(/<p\b([^>]*)>([\s\S]*?)<\/p>/gi, (full, attrs: string, inner: string, offset: number, whole: string) => {
    if (!/<strong\b/i.test(inner)) return full;
    const text = stripTags(inner);
    if (!text || text.length > 90) return full;
    if (/[.?!,;:]$/.test(text)) return full;
    // strong hata kar dekho — bahar bhi text bacha to ye heading nahi
    if (stripTags(inner.replace(/<strong\b[^>]*>[\s\S]*?<\/strong>/gi, "")) !== "") return full;
    const before = whole.slice(Math.max(0, offset - 80), offset);
    if (/<(li|td|th|blockquote)\b[^>]*>\s*$/i.test(before)) return full;
    return `<h3${attrs}>${inner}</h3>`;
  });
}

function normalizeCmsStructure(html: string): string {
  return promoteBoldParagraphs(mergeAdjacentLists(unwrapPlainDivs(html)));
}

/* ------------------------- content components ------------------------------ */
// Neeche wale teen transforms sanitize ke AAKHIR me chalte hain (ids lag chukne ke baad),
// taaki callout ke andar wali heading ka anchor aur TOC link kaam karte rahen.

const SUMMARY_RE = /^(quick summary|key takeaways?|takeaways?|summary|tl;?dr|in short|at a glance)$/i;

// "Quick Summary" heading + uske turant baad wali list = takeaways callout.
// Heading andar hi rehti hai — usi par TOC ka anchor lagta hai.
function buildTakeaways(html: string): string {
  return html.replace(
    /<h([23])\b([^>]*)>((?:(?!<\/h\1>)[\s\S])*?)<\/h\1>\s*(<ul\b(?:(?!<\/ul>)[\s\S])*?<\/ul>)/i,
    (full, lvl: string, attrs: string, inner: string, list: string) =>
      SUMMARY_RE.test(stripTags(inner))
        ? `<aside class="cms-takeaways"><h${lvl}${attrs}>${inner}</h${lvl}>${list}</aside>`
        : full,
  );
}

const FAQ_HEAD_RE = /^(frequently asked questions|faqs?|common questions)$/i;
// Ek paragraph "sawaal" tab hai jab uska poora text bold ho (editor me FAQ aise hi likhi gayi
// hai: <p><strong>2. How many calls…?</strong></p>).
const isBoldOnly = (inner: string) =>
  /<strong\b/i.test(inner) && stripTags(inner.replace(/<strong\b[^>]*>[\s\S]*?<\/strong>/gi, "")) === "";

// FAQ heading ke baad ke Q/A paragraphs ko accordion me badalta hai.
// Accordion native <details>/<summary> hai — keyboard, screen reader aur bina-JS sab par
// chalta hai, aur ye server component hai to koi client JS bhi nahi.
function buildFaqAccordion(html: string): string {
  const heads = [...html.matchAll(/<h([23])\b[^>]*>((?:(?!<\/h\1>)[\s\S])*?)<\/h\1>/gi)];
  const head = heads.find((h) => FAQ_HEAD_RE.test(stripTags(h[2])));
  if (!head) return html;

  const bodyStart = (head.index ?? 0) + head[0].length;
  const rest = html.slice(bodyStart);
  const pRe = /^\s*<p\b[^>]*>([\s\S]*?)<\/p>/i;

  const items: { q: string; a: string[] }[] = [];
  let cursor = 0;
  for (;;) {
    const m = rest.slice(cursor).match(pRe);
    if (!m) break;
    const inner = m[1];
    if (stripTags(inner)) {
      if (isBoldOnly(inner)) items.push({ q: stripTags(inner).replace(/^\d+[.)]\s*/, ""), a: [] });
      else if (items.length) items[items.length - 1].a.push(inner);
      else break; // heading ke turant baad plain paragraph — ye FAQ list nahi hai
    }
    cursor += m[0].length;
  }

  const usable = items.filter((it) => it.a.length > 0);
  if (usable.length < 2) return html; // pattern match nahi hua — HTML waise hi chhod do

  const accordion = faqAccordionHtml(usable.map((it) => ({ q: it.q, a: it.a })));

  return html.slice(0, bodyStart) + accordion + rest.slice(cursor);
}

/* --------------------------- FAQ (Studio ka alag field) --------------------------- */

export type FaqItem = { question: string; answer: string };

// Article ki FAQ heading ka anchor — TOC ("On this page") isi par jump karta hai.
export const FAQ_SECTION_ID = "faqs";
export const FAQ_SECTION_TITLE = "Frequently asked questions";

// Ek hi jagah se accordion ka markup — body-HTML wali FAQ aur Studio ke alag `faqs` field,
// dono isi se guzarte hain, isliye website par dono bilkul ek jaise dikhte hain.
// `a` (answer) ke hisse pehle se HTML hote hain (body wale case me inline <strong>/<a> bachte hain).
function faqAccordionHtml(items: { q: string; a: string[] }[]): string {
  return (
    `<div class="cms-faq">` +
    items
      .map(
        (it) =>
          `<details class="cms-faq-i"><summary>${escHtml(it.q)}<i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>` +
          `<div class="cms-faq-a">${it.a.map((a) => `<p>${a}</p>`).join("")}</div></details>`,
      )
      .join("") +
    `</div>`
  );
}

// Studio ke `faqs` field se poora FAQ section (heading + accordion).
// Answer plain text hai, isliye escape hota hai; khaali line = naya paragraph.
export function faqSectionHtml(faqs: FaqItem[]): string {
  const items = faqs
    .map((f) => ({ q: (f?.question ?? "").trim(), a: (f?.answer ?? "").trim() }))
    .filter((f) => f.q && f.a)
    .map((f) => ({
      q: f.q,
      a: f.a.split(/\n\s*\n/).map((p) => escHtml(p.trim()).replace(/\n/g, "<br />")),
    }));
  if (items.length === 0) return "";
  return `<h2 id="${FAQ_SECTION_ID}">${FAQ_SECTION_TITLE}</h2>` + faqAccordionHtml(items);
}

// Beech article me ek CTA. Article ke aakhir wala band zyadatar logon tak pahunchta hi nahi
// (ye posts 6000px+ lambi hain), isliye beech ke ek section-break par bhi ek deta hai.
// Jagah: 45-65% ke beech wali h2 — heading par todne se kisi paragraph ke beech nahi aata.
function insertInlineCta(html: string): string {
  // Kuch posts ke saare sections h3 hain (editor me h2 istemal hi nahi hua), isliye h2 kam
  // padne par h3 par bhi todte hain — warna un lambi posts par beech wala CTA aata hi nahi tha.
  let breaks = [...html.matchAll(/<h2\b[^>]*>/gi)];
  if (breaks.length < 4) breaks = [...html.matchAll(/<h[23]\b[^>]*>/gi)];
  if (breaks.length < 4) return html; // chhoti post — ek hi CTA kaafi hai
  const target = breaks
    .slice(1, -1)
    .reduce<{ i: number; d: number } | null>((best, m) => {
      const d = Math.abs((m.index ?? 0) / html.length - 0.55);
      return !best || d < best.d ? { i: m.index ?? 0, d } : best;
    }, null);
  if (!target) return html;
  const cta =
    `<aside class="cms-cta">` +
    `<p class="cms-cta-t">Want to hear what your callers would hear?</p>` +
    `<p class="cms-cta-s">hello22 answers every call in 22 minutes of setup — no voicemail, no missed bookings.</p>` +
    `<a class="cms-cta-b" href="https://app.hello22.ai/" target="_blank" rel="noopener noreferrer">Start free trial<i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>` +
    `</aside>`;
  return html.slice(0, target.i) + cta + html.slice(target.i);
}

// Sanitized HTML se FAQ pairs — page.tsx inse FAQPage JSON-LD banata hai (Google rich result).
export function extractFaqs(sanitizedHtml: string): { question: string; answer: string }[] {
  const out: { question: string; answer: string }[] = [];
  for (const m of sanitizedHtml.matchAll(
    /<details class="cms-faq-i"><summary>([\s\S]*?)<\/summary><div class="cms-faq-a">([\s\S]*?)<\/div><\/details>/gi,
  )) {
    const question = stripTags(m[1]);
    const answer = stripTags(m[2]);
    if (question && answer) out.push({ question, answer });
  }
  return out;
}

export function sanitizeCmsHtml(html: string): string {
  const used = new Set<string>();
  // Chain ka order maayne rakhta hai:
  //   normalize  -> asli h2/h3 aur asli lists ban jate hain
  //   ids        -> promote hui headings ko bhi anchor milta hai (TOC unhe tabhi dikhata hai)
  //   sanitize   -> scripts/styles/links
  //   components -> takeaways / FAQ / inline CTA (ids lag chukne ke baad, taaki anchor na toote)
  return buildComponents(
    wrapTables(
      normalizeCmsStructure(html)
      .replace(/<script\b[\s\S]*?<\/script>/gi, "")
      .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, "")
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      // h2/h3 par anchor id — "On this page" rail inhi par jump karta hai (id pehle se ho to chhodo)
      .replace(/<(h2|h3)\b((?![^>]*\bid=)[^>]*)>([\s\S]*?)<\/\1>/gi,
        (_m, tag: string, attrs: string, inner: string) => `<${tag}${attrs} id="${slugify(inner, used)}">${inner}</${tag}>`)
      // style attribute tag ke hisaab se clean hota hai (cells ka background bachta hai)
      .replace(/<([a-z][a-z0-9]*)\b([^>]*)>/gi, (m, tag: string, attrs: string) => {
        const style = attrs.match(STYLE_ATTR);
        if (!style) return m;
        const kept = cleanStyleAttr(tag.toLowerCase(), style[2] ?? style[3] ?? "");
        let rest = attrs.replace(STYLE_ATTR, "");
        const selfClosing = /\/\s*$/.test(rest);
        if (selfClosing) rest = rest.replace(/\/\s*$/, "");
        return `<${tag}${rest}${kept ? ` style="${kept}"` : ""}${selfClosing ? " /" : ""}>`;
      })
      .replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy" ')
        .replace(/<a\b([^>]*\bhref="https?:\/\/(?!(www\.)?hello22\.ai)[^"]*"[^>]*)>/gi,
          (m, attrs: string) => (/\btarget=/i.test(attrs) ? m : `<a ${attrs} target="_blank" rel="noopener noreferrer">`)),
    ),
  );
}

function buildComponents(html: string): string {
  return insertInlineCta(buildFaqAccordion(buildTakeaways(html)));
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
/* Reading typography (2026-07-23, naapa hua):
   Pehle body 16px thi aur column 740px — bhari hui lines 87-95 characters ki nikalti thin,
   jabki comfortable measure 60-75 hai. Lambi lines par aankh ko har line ke baad wapas
   shuruaat dhoondhni padti hai. Ab 17.5px + 660px column = ~72 characters.
   font-size par !important zaroori hai: PageShell ka ".ps22 p{font-size:16px!important}"
   sitewide rule hai, aur uske bina article ki body wahin par lock ho jati hai.
   NOTE: is block me backtick mat likhna — poora HTML_CSS ek template literal hai. */
.cms-body{font-size:19px;line-height:1.72;color:var(--tx3)}
.cms-body p{font-size:19px!important;line-height:1.72;margin:24px 0 0}
.cms-body > :first-child{margin-top:0}
/* Article ke sub-headings site ke heading font (Manrope) me — post titles ke saath match
   karte hain (user feedback 2026-07-23). Space Grotesk ab sirf chhote labels/eyebrows/
   numbers par hai, headings par nahi. */
/* h1 body me nahi hona chahiye (page ka h1 post title hai) — par purane posts me hai, isliye
   ise h2 jaisa hi style karte hain. h5/h6 par pehle koi style nahi thi, to editor me chunne par
   heading "lagti hi nahi" thi (user feedback 2026-07-23). */
/* Type scale (2026-07-23): h2 pehle 25px thi jabki body 16px — sirf 1.56x ka farq, isliye
   headings dabi hui lagti thin aur page scan karna mushkil tha. Ab h2 30px (1.7x) — sections
   door se dikhte hain. Upar ka margin bhi bada, taaki har section saans le. */
.cms-body h1,.cms-body h2{font-family:${DISP};font-weight:700;letter-spacing:-.015em;font-size:clamp(24px,3.2vw,32px);color:var(--tx);margin:54px 0 0;line-height:1.24}
.cms-body h3{font-family:${DISP};font-weight:700;letter-spacing:-.01em;font-size:clamp(20px,2.5vw,24px);color:var(--tx);margin:40px 0 0;line-height:1.3}
.cms-body h4{font-family:${DISP};font-weight:700;font-size:19.5px;color:var(--tx);margin:28px 0 0;line-height:1.4}
.cms-body h5,.cms-body h6{font-family:${DISP};font-weight:700;font-size:15.5px;letter-spacing:.01em;color:var(--tx);margin:22px 0 0;line-height:1.45}
.cms-body strong{color:var(--tx);font-weight:700}
.cms-body a{color:var(--num);font-weight:600;text-decoration:underline;text-underline-offset:3px}
/* Bullets: pehle ul par flex + gap:10px tha, jo har item ke beech line-height ke UPAR extra
   10px jodta tha — points bahut door door lagte the (user feedback 2026-07-23). Ab normal list
   flow + chhota margin. */
.cms-body ul,.cms-body ol{margin:20px 0 0;padding-left:26px;color:var(--tx2);font-size:17.5px;line-height:1.68}
.cms-body ul{list-style:disc}
.cms-body ol{list-style:decimal}
.cms-body li{margin:5px 0 0}
/* bullets me text "li > p" ke andar aata hai — upar wala ".cms-body p" !important use 17.5px
   par le jata, isliye yahan list ka apna size wapas set karna padta hai */
.cms-body li>p{margin:0;font-size:17.5px!important;line-height:1.68}
.cms-body li>ul,.cms-body li>ol{margin:4px 0 0}
.cms-body li::marker{color:var(--num)}
.cms-body blockquote{margin:28px 0 0;padding:22px 26px;background:var(--tint);border:1px solid var(--tint-bd);border-left:4px solid #2c76ed;border-radius:16px;font-family:${DISP};font-size:17.5px;font-weight:600;line-height:1.6;color:var(--tx)}
.cms-body img{max-width:100%;height:auto;display:block;border-radius:18px;border:1px solid var(--line2);margin:34px 0 0}
.cms-body figure{margin:34px 0 0}
.cms-body figure img{margin:0}
.cms-body figcaption{font-size:13px;color:var(--dim);text-align:center;margin-top:10px}
/* Tables: scroll wrapper table ke BAHAR hai (sanitizer .cms-table div lagata hai). Pehle table
   par khud display:block tha — usse Excel/editor ki column widths bikhar jati thin. Ab table
   asli table hi rehti hai, sirf wrapper scroll hota hai. */
.cms-table{margin:28px 0 0;overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:10px}
/* width inline aati hai — SunEditor ki tables par 100%, Excel/drag-resize ki par px */
.cms-body table{border-collapse:collapse;margin:0;font-size:15px}
.cms-body th,.cms-body td{border:1px solid var(--line2);padding:9px 13px;text-align:left;vertical-align:top}
.cms-body th{background:var(--w05);color:var(--tx);font-weight:700}
/* Excel se aayi cell fills (light yellow/green) light backgrounds hoti hain — dark theme me
   inke upar ka light text gayab ho jata, isliye aisi cells ka text hamesha dark. */
.cms-body td[style*="background"],.cms-body th[style*="background"],
.cms-body tr[style*="background"] td,.cms-body tr[style*="background"] th{color:#10131c}
.cms-body hr{border:none;border-top:1px solid var(--line2);margin:38px 0 0}

/* ---- Key takeaways callout (sanitizer "Quick Summary" heading + list ko isme lapetta hai) ----
   Pehle ye plain heading + bullets thi, jo baaki content me kho jati thi. Ab article ke shuru
   me ek nazar me pata chal jata hai ki andar kya hai. */
.cms-takeaways{margin:32px 0 0;padding:24px 26px;border:1px solid var(--tint-bd);border-radius:16px;background:var(--tint)}
.cms-takeaways h2,.cms-takeaways h3{margin:0!important;font-size:16px!important;letter-spacing:.13em!important;text-transform:uppercase;color:var(--num)!important;line-height:1.3!important}
.cms-takeaways ul{margin:14px 0 0;color:var(--tx2)}
.cms-takeaways li{margin:9px 0 0}
.cms-takeaways li:first-child{margin-top:0}

/* ---- FAQ accordion — native details/summary, isliye bina JS aur keyboard par bhi chalta hai ---- */
.cms-faq{margin:22px 0 0;border:1px solid var(--line2);border-radius:16px;overflow:hidden}
.cms-faq-i+.cms-faq-i{border-top:1px solid var(--line2)}
.cms-faq-i>summary{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;
  padding:17px 20px;cursor:pointer;list-style:none;
  font-family:${DISP};font-weight:700;font-size:17px;line-height:1.45;color:var(--tx);
  transition:background .2s ease,color .2s ease}
.cms-faq-i>summary::-webkit-details-marker{display:none}
.cms-faq-i>summary:hover{background:var(--w04);color:var(--num)}
.cms-faq-i>summary:focus-visible{outline:2px solid var(--num);outline-offset:-2px}
.cms-faq-i>summary i{flex-shrink:0;margin-top:5px;font-size:12px;color:var(--num);transition:transform .2s ease}
.cms-faq-i[open]>summary{color:var(--num)}
.cms-faq-i[open]>summary i{transform:rotate(180deg)}
.cms-faq-a{padding:0 20px 18px}
.cms-body .cms-faq-a p{margin:0!important;font-size:17px!important;line-height:1.7;color:var(--tx3)}
.cms-body .cms-faq-a p+p{margin-top:12px!important}

/* ---- Beech article wala CTA ---- */
.cms-cta{margin:48px 0 8px;padding:26px 28px;border-radius:18px;background:var(--grad);color:#fff}
/* .cms-body se prefix zaroori hai: PageShell ka ".ps22 p" (0,1,1) sitewide font-family/size
   set karta hai aur akela ".cms-cta-t" (0,1,0) usse haar jata tha. */
.cms-body .cms-cta-t{margin:0!important;font-family:${DISP};font-weight:700;font-size:20px!important;line-height:1.35;color:#fff}
.cms-body .cms-cta-s{margin:9px 0 0!important;font-size:16px!important;line-height:1.6;color:rgba(255,255,255,.82)}
.cms-cta-b{display:inline-flex;align-items:center;gap:9px;margin-top:18px;padding:12px 22px;border-radius:6px;
  background:#fff;color:#1e63d6!important;font-family:${DISP};font-weight:700;font-size:15px;
  text-decoration:none!important;transition:transform .18s ease}
.cms-cta-b i{font-size:11px;transition:transform .2s ease}
.cms-cta-b:hover i{transform:translateX(3px)}
@media(prefers-reduced-motion:reduce){
  .cms-faq-i>summary,.cms-faq-i>summary i,.cms-cta-b,.cms-cta-b i{transition:none}
}
`;

/* ----------------------------- Portable Text -------------------------------- */

const para: React.CSSProperties = { fontSize: 16.5, lineHeight: 1.8, color: "var(--mut)", margin: "20px 0 0" };

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p style={para}>{children}</p>,
    h1: ({ children }) => (
      <h2 style={{ fontFamily: DISP, fontWeight: 700, letterSpacing: "-.01em", fontSize: "clamp(20px,2.6vw,25px)", color: "var(--tx)", margin: "40px 0 0" }}>{children}</h2>
    ),
    h2: ({ children }) => (
      <h2 style={{ fontFamily: DISP, fontWeight: 700, letterSpacing: "-.01em", fontSize: "clamp(20px,2.6vw,25px)", color: "var(--tx)", margin: "40px 0 0" }}>{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 style={{ fontFamily: DISP, fontWeight: 700, letterSpacing: "-.01em", fontSize: "clamp(17px,2.1vw,20px)", color: "var(--tx)", margin: "32px 0 0" }}>{children}</h3>
    ),
    h4: ({ children }) => (
      <h4 style={{ fontFamily: DISP, fontWeight: 700, fontSize: 17, color: "var(--tx)", margin: "26px 0 0" }}>{children}</h4>
    ),
    blockquote: ({ children }) => (
      <figure style={{ margin: "28px 0 0", padding: "22px 26px", background: "var(--tint)", border: "1px solid var(--tint-bd)", borderLeft: "4px solid #2c76ed", borderRadius: 16 }}>
        <blockquote style={{ margin: 0, fontFamily: DISP, fontSize: 17.5, fontWeight: 600, lineHeight: 1.6, color: "var(--tx)" }}>{children}</blockquote>
      </figure>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul style={{ listStyle: "none", padding: 0, margin: "18px 0 0", display: "flex", flexDirection: "column", gap: 7 }}>{children}</ul>
    ),
    number: ({ children }) => (
      <ol style={{ padding: "0 0 0 22px", margin: "18px 0 0", display: "flex", flexDirection: "column", gap: 7, fontSize: 15.5, lineHeight: 1.65, color: "var(--tx2)" }}>{children}</ol>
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

// `html` PEHLE SE sanitizeCmsHtml() se guzra hona chahiye (post page wahi output TOC ke liye
// bhi use karta hai). Yahan dobara sanitize nahi karte — wrapTables idempotent nahi hai, do
// baar chalane par har table do wrapper divs me chali jati.
// `faqs` Studio ke alag FAQ tab se aati hain — article ke aakhir me accordion ban kar
// judti hain (body ke andar likhi FAQ pehle ki tarah apni jagah par hi rehti hai).
export default function PostBody({
  html,
  value,
  faqs,
}: {
  html?: string;
  value?: unknown;
  faqs?: FaqItem[];
}) {
  const faqHtml = faqs && faqs.length > 0 ? faqSectionHtml(faqs) : "";
  const hasHtml = Boolean(html && html.trim());
  const hasBlocks = Array.isArray(value);
  if (!hasHtml && !hasBlocks && !faqHtml) return null;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: HTML_CSS }} />
      {hasHtml ? (
        <div className="cms-body" dangerouslySetInnerHTML={{ __html: html + faqHtml }} />
      ) : (
        <>
          {hasBlocks && <PortableText value={value as unknown[]} components={components} />}
          {faqHtml && <div className="cms-body" dangerouslySetInnerHTML={{ __html: faqHtml }} />}
        </>
      )}
    </>
  );
}
