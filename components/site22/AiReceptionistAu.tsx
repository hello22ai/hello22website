// /ai-receptionist-australia — keyword-targeted landing page (user request 2026-07-23).
//
// UI homepage (Hello22Site.tsx) ka hi structure follow karta hai (user feedback 2026-07-23:
// "jo structure homepage par hai waisi hi heading/para chalao, aur pricing same karo"):
//   - har section ka header = centered pill eyebrow → centered h2 (800 weight, gradient
//     accent word) → centered lede (max 520px)
//   - pricing section homepage ke pricing ka port hai: round icon + naam, "AUD 49 / month",
//     caps chips, CTA, divider, check/xmark feature list, tinted trial footer band
//
// Ye jaan-boojh kar server component hai ("use client" NAHI): saara content static hai aur
// FAQ accordion native <details>/<summary> se banta hai, isliye page zero extra JS bhejta hai.
// PageShell (client) ise children slot me leta hai — nav/footer/theme wahin se aate hain.
//
// Target keywords (client-provided) — har ek ka apna service card hai, isliye keyword page par
// heading ke roop me aata hai, na ki stuffing ke roop me:
//   AI Receptionist · AI Answering Service · AI Voice Agent · Virtual Receptionist ·
//   AI Customer Support · AI Call Answering · AI Voice Assistant · AI Appointment Setter ·
//   AI Lead Qualification Agent · AI Helpdesk Agent · AI Inbound Call Agent ·
//   24/7 AI Answering Service
import type { CSSProperties } from "react";
import { formatDate, postHref, type BlogPost } from "@/lib/blog";
import { DISP, SUB } from "./fonts";
import ServiceGrid, { type Service } from "./ServiceGrid";

const APP_URL = "https://app.hello22.ai/";

// Homepage ka GRAD (Hello22Site.tsx) — PageShell ka --grad alag angle/stops ka hai, isliye
// pricing ko bilkul homepage jaisa dikhane ke liye wahi value yahan bhi.
const GRAD = "linear-gradient(69deg,#5699f2 0%,#0a4cdd 60%,#064BB7 100%)";
const GRAD_TEXT: CSSProperties = { background: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent", color: "transparent" };

/* ------------------------------- content ---------------------------------- */

// Service type ServiceGrid.tsx me hai (wahi client component ise props me leta hai).
// 12 client keywords = 12 services. Order deliberate: pehle sabse zyada volume wale terms —
// pehle 6 hi dikhte hain, baaki "Show all 12 services" button se khulte hain.
const SERVICES: Service[] = [
  { kw: "AI Receptionist", ic: "fa-solid fa-headset", body: "Answers every call in your business's own voice, greets the caller, and either books them in or routes them to the right person." },
  { kw: "AI Answering Service", ic: "fa-solid fa-phone-volume", body: "Picks up on the first ring — no hold music, no queue, no voicemail. Every enquiry is captured, transcribed and summarised for you." },
  { kw: "AI Voice Agent", ic: "fa-solid fa-robot", body: "Holds a real conversation. It handles interruptions, follow-up questions and Australian accents without the robotic script feel." },
  { kw: "Virtual Receptionist", ic: "fa-solid fa-user-tie", body: "Everything a front desk does, without the salary, super, annual leave or six weeks of training. Live on your number in 22 minutes." },
  { kw: "AI Customer Support", ic: "fa-solid fa-life-ring", body: "Resolves the routine questions instantly — opening hours, pricing, location, order status, policies — so your team only gets the hard ones." },
  { kw: "AI Call Answering", ic: "fa-solid fa-phone-flip", body: "Every inbound call answered and logged, with the recording, transcript and summary sent to WhatsApp or email before you hang up." },
  { kw: "AI Voice Assistant", ic: "fa-solid fa-microphone-lines", body: "Natural premium voices you choose to match your brand. Multilingual on the Premium plan for multicultural customer bases." },
  { kw: "AI Appointment Setter", ic: "fa-regular fa-calendar-check", body: "Reads your live calendar, offers real available slots, books the appointment and sends the confirmation — all inside the call." },
  { kw: "AI Lead Qualification Agent", ic: "fa-solid fa-filter", body: "Asks your qualifying questions, captures budget, timeline and job details, then pushes hot leads straight to your team or CRM." },
  { kw: "AI Helpdesk Agent", ic: "fa-solid fa-headphones-simple", body: "First-line triage for support calls. Solves what it can, escalates what it can't — and hands over the full context, not a blank ticket." },
  { kw: "AI Inbound Call Agent", ic: "fa-solid fa-tower-broadcast", body: "Built for inbound volume. Takes multiple calls at the same moment, so nobody hears “please hold” during your busiest hour." },
  { kw: "24/7 AI Answering Service", ic: "fa-regular fa-clock", body: "After hours, weekends and public holidays included. A 3am emergency call gets a real answer instead of a beep." },
];

// Industries — card UI aur images dono homepage ke #industries section se (user feedback
// 2026-07-23: "card aur image ka UI homepage jaisa karo"). Wahi /images/industries/* photos,
// wahi icons. Descriptions Australia ke hisaab se likhi hain taaki ye section homepage ka
// literal duplicate content na ban jaye.
//
// Homepage par 10 cards 5-column grid me hain (container 1536). Yahan container 1200 hai —
// 5 columns par card ~216px ka ho jata (homepage par ~275px). Isliye 8 cards / 4 columns:
// card ki chaudai homepage jaisi rehti hai aur 4+4 ki do saaf rows banti hain.
type Industry = { t: string; img: string; ic: string; d: string };
const INDUSTRIES: Industry[] = [
  { t: "Real Estate", img: "/images/industries/real-estate.jpg", ic: "fa-solid fa-house", d: "Qualify buyer enquiries mid-inspection, book appraisals and follow up before the lead goes cold." },
  { t: "Healthcare", img: "/images/industries/healthcare.jpg", ic: "fa-solid fa-briefcase-medical", d: "Book and reschedule patients, answer clinic questions and take the pressure off your front desk." },
  { t: "Home Services", img: "/images/industries/home-services.jpg", ic: "fa-solid fa-wrench", d: "Take emergency callouts from the van, quote jobs and fill the run sheet without stopping work." },
  { t: "Law Firms", img: "/images/industries/law-firms.jpg", ic: "fa-solid fa-scale-balanced", d: "Screen new matters, capture intake details and book consultations 24/7 in your firm's voice." },
  { t: "Automotive", img: "/images/industries/automotive.jpg", ic: "fa-solid fa-car", d: "Book services and rego inspections, answer parts questions and keep the workshop diary full." },
  { t: "Accounting", img: "/images/industries/accounting.jpg", ic: "fa-solid fa-calculator", d: "Handle BAS and tax-time call volume, book consultations and collect client details up front." },
  { t: "E-commerce", img: "/images/industries/ecommerce.jpg", ic: "fa-solid fa-cart-shopping", d: "Answer order, shipping and returns questions instantly — across every Australian time zone." },
  { t: "Insurance", img: "/images/industries/insurance.jpg", ic: "fa-solid fa-shield-halved", d: "Qualify prospects, answer policy questions and book adviser appointments without hold music." },
];

// PLANS homepage (Hello22Site.tsx) ke PLANS ka exact copy hai — pricing UI bhi wahin se port
// hui hai. Homepage par content badle to yahan bhi sync karna hai.
type Cap = { icon: string; label: string; blue?: boolean; ic?: string };
type Feat = { t: string; on: boolean };
// Regional coverage — industries ke neeche (user request 2026-07-23).
//
// Images abhi PLACEHOLDER hain: /public/images/regions/*.svg me generated skyline illustrations
// hain (asli Australian city photos repo me nahi thin). Asli photos aane par unhi 4 naamon se
// .jpg daal dein aur yahan extension .svg -> .jpg kar dein — aur kuch nahi badalna.
// `img` ek background-image layer hai jiske PEECHE brand gradient hai, isliye file miss hone
// par bhi toota hua image icon nahi dikhta.
type Region = { name: string; code: string; img: string; body: string };
const REGIONS: Region[] = [
  {
    name: "Sydney & New South Wales", code: "NSW", img: "/images/regions/nsw.svg",
    body: "From the CBD out to Newcastle, Wollongong and the Central Coast — every enquiry answered while your team is on site, with job details texted through before the next call comes in.",
  },
  {
    name: "Melbourne & Victoria", code: "VIC", img: "/images/regions/vic.svg",
    body: "Melbourne, Geelong and regional Victoria. Handles the winter heating rush and multi-stage project bookings without your office phone ever running engaged.",
  },
  {
    name: "Brisbane & Queensland", code: "QLD", img: "/images/regions/qld.svg",
    body: "Brisbane to Cairns and across the Northern Territory. Captures storm-season emergency callouts around the clock and dispatches them straight to the nearest available tech.",
  },
  {
    name: "Perth, Adelaide & the rest", code: "WA · SA", img: "/images/regions/wa-sa.svg",
    body: "Perth, Adelaide and regional Australia — including every time zone in between. AWST, ACST or AEST, the agent answers in local time and books to your local calendar.",
  },
];

type Plan = { name: string; price: string; icon: string; caps: Cap[]; feats: Feat[]; popular?: boolean };
const PLANS: Plan[] = [
  {
    name: "Starter", price: "49", icon: "fa-solid fa-paper-plane",
    caps: [{ icon: "fa-solid fa-phone-volume", label: "200 min / month", blue: true }, { icon: "fa-brands fa-whatsapp", label: "WhatsApp", ic: "#2771E5" }, { icon: "fa-regular fa-envelope", label: "Email" }],
    feats: [
      { t: "200 call minutes each month", on: true },
      { t: "WhatsApp — summary, transcript & recording", on: true },
      { t: "Email — summary, transcript & recording", on: true },
      { t: "English voice agent", on: true },
      { t: "Free Nexleon CRM setup", on: true },
      { t: "Premium AI voices", on: false },
      { t: "Call summary via SMS", on: false },
    ],
  },
  {
    name: "Standard", price: "69", icon: "fa-solid fa-users", popular: true,
    caps: [{ icon: "fa-solid fa-phone-volume", label: "200 min / month", blue: true }, { icon: "fa-brands fa-whatsapp", label: "WhatsApp", ic: "#2771E5" }, { icon: "fa-regular fa-envelope", label: "Email" }, { icon: "fa-solid fa-microphone", label: "Premium voices", ic: "var(--violet)" }],
    feats: [
      { t: "200 call minutes each month", on: true },
      { t: "WhatsApp — summary, transcript & recording", on: true },
      { t: "Email — summary, transcript & recording", on: true },
      { t: "English voice agent", on: true },
      { t: "Free Nexleon CRM setup", on: true },
      { t: "Premium AI voices", on: true },
      { t: "Call summary via SMS", on: false },
    ],
  },
  {
    name: "Premium", price: "89", icon: "fa-solid fa-crown",
    caps: [{ icon: "fa-solid fa-phone-volume", label: "200 min / month", blue: true }, { icon: "fa-brands fa-whatsapp", label: "WhatsApp", ic: "#2771E5" }, { icon: "fa-regular fa-envelope", label: "Email" }, { icon: "fa-solid fa-comment", label: "SMS" }, { icon: "fa-solid fa-microphone", label: "Premium voices", ic: "var(--violet)" }],
    feats: [
      { t: "200 call minutes each month", on: true },
      { t: "WhatsApp — summary, transcript & recording", on: true },
      { t: "Email — summary, transcript & recording", on: true },
      { t: "Multilingual voice agent", on: true },
      { t: "Free Nexleon CRM setup & Custom CRM integration", on: true },
      { t: "Premium AI voices", on: true },
      { t: "Call summary via SMS", on: true },
    ],
  },
];

// FAQ — long-tail queries. Yahi list page.tsx ke FAQPage JSON-LD me bhi jati hai, isliye
// export ki hui hai (do jagah likhne se dono out of sync ho jate the).
export const FAQS: { q: string; a: string }[] = [
  { q: "What is an AI receptionist?", a: "An AI receptionist is a voice agent that answers your business phone line the way a human receptionist would — it greets the caller, answers questions about your business, books appointments into your calendar, qualifies leads, and sends you a summary of the call. hello22 answers on your existing number, so nothing changes for your customers." },
  { q: "How is an AI answering service different from a traditional call centre?", a: "A call centre charges per call or per seat, works set hours, and needs training every time your offer changes. An AI answering service answers instantly at any hour, takes unlimited simultaneous calls, and costs one flat monthly rate. hello22 starts at AUD $49/month with no per-call fees." },
  { q: "Does the AI voice agent understand Australian accents?", a: "Yes. The voice agent is tuned for Australian callers, including regional accents, local suburb and street names, and Australian date and time formats. You can also pick the voice your callers hear so it matches your brand." },
  { q: "Can the AI appointment setter book into my calendar?", a: "Yes. It reads your live availability, offers real open slots during the call, books the appointment, and sends the confirmation — so the caller is booked before they hang up. No callback, no double-booking." },
  { q: "Is it really available 24/7?", a: "Yes — after hours, weekends and public holidays included. Most missed calls in Australian small businesses happen at lunch, after 5pm and on weekends, which is exactly when a 24/7 AI answering service pays for itself." },
  { q: "How much does an AI receptionist cost in Australia?", a: "hello22 plans are AUD $49, $69 and $89 per month, each including 200 call minutes. For comparison, a part-time human receptionist in Australia typically costs several thousand dollars a month once salary, super and leave are included." },
  { q: "How long does setup take?", a: "About 22 minutes. You connect your number, pick a voice, tell the agent about your business, and it goes live. There is a free trial and no credit card is required to start." },
  { q: "Can it qualify leads instead of just taking messages?", a: "Yes. The AI lead qualification agent asks your qualifying questions — job type, budget, timeline, location — scores the enquiry, and pushes qualified leads straight to your team or CRM while filtering out the time-wasters." },
];

/* --------------------------------- styles --------------------------------- */

const CSS = `
/* Homepage ke kuch overlay vars (--w06/--w08/--w12/--w14) aur --violet PageShell ke PAL me
   nahi hain. Pricing markup homepage se hu-ba-hu port hua hai, isliye unhe yahan PageShell ki
   nearest value par alias kar diya — theme ke saath sahi badalte rehte hain. */
.ar{--w06:var(--w05);--w08:var(--w07);--w12:var(--w10);--w14:var(--w10);--violet:#2771E5}

/* ---- section header — homepage ka exact pattern: pill → centered h2 → centered lede ---- */
.ar-sec{margin-top:clamp(72px,9vw,104px);scroll-margin-top:120px}
/* Tinted full-bleed band — homepage ke .sec-alt ka port. Ek section chhod kar lagti hai
   (services / coverage / pricing) taaki page me wahi light-dark rhythm bane jo homepage par
   hai, warna sab kuch ek hi flat safed background par tairta lagta hai.
   ::before 100vw ka hai — homepage bhi yahi karta hai; PageShell root par overflow-x:clip
   hone ki wajah se horizontal scrollbar nahi aata. Base color --w04 theme ke saath badalta
   hai, isliye dark mode me bhi sahi (--sec-alt PageShell ke PAL me define nahi hai). */
.ar-alt{position:relative;margin-top:clamp(44px,5vw,64px);padding:clamp(56px,6vw,76px) 0 clamp(60px,6.5vw,80px)}
.ar-alt::before{content:"";position:absolute;inset:0;left:50%;transform:translateX(-50%);width:100vw;z-index:-1;pointer-events:none;background-color:var(--w04);background-image:radial-gradient(rgba(39,113,229,.05) 1.1px,transparent 1.2px),radial-gradient(72% 60% at 50% 2%,rgba(39,113,229,.10),transparent 74%);background-size:26px 26px,100% 100%;background-position:0 0,center}
.ar-pilld{text-align:center}
.ar-pill{display:inline-flex;align-items:center;gap:9px;padding:8px 17px;border-radius:999px;background:var(--surface);border:1px solid var(--w10);box-shadow:0 12px 28px -18px var(--sh2);font-size:11.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--blue-ink)}
.ar-h2{text-align:center;font-family:${DISP};font-weight:800;font-size:clamp(28px,3.4vw,44px);letter-spacing:-.02em;line-height:1.16;margin:16px 0 0;text-wrap:balance}
/* !important zaroori hai — PageShell ka ".ps22 p" rule 16px !important lagata hai.
   Is template literal ke andar backtick mat likhna, wo string hi todh deta hai. */
.ar-lede{text-align:center;font-size:16px!important;line-height:1.65;color:var(--mut);max-width:520px;margin:16px auto 0}
/* pricing/FAQ ka lede homepage par 15.5px / 560px hai — inline style !important se harti hai,
   isliye modifier class */
.ar-lede-sm{font-size:15.5px!important;max-width:560px;margin-top:14px}

/* ---- hero ---- */
.ar-hero{display:grid;grid-template-columns:1.15fr .85fr;gap:clamp(32px,5vw,72px);align-items:center}
@media(max-width:940px){.ar-hero{grid-template-columns:minmax(0,1fr);gap:40px}}
.ar-h1{font-family:${DISP};font-weight:800;letter-spacing:-.025em;line-height:1.12;font-size:clamp(34px,4.2vw,56px);color:var(--tx);margin:22px 0 0;text-wrap:balance}
.ar-hero-lede{font-size:17px!important;line-height:1.7;color:var(--mut);margin:18px 0 0;max-width:56ch}
.ar-ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
/* 48px min height — touch target guideline (44pt+) */
.ar-btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;padding:0 24px;border-radius:5px;font-family:${DISP};font-weight:700;font-size:16px;text-decoration:none;transition:transform .18s ease,filter .18s ease,box-shadow .18s ease}
.ar-btn-1{background:${GRAD};color:#fff;box-shadow:0 12px 28px -14px rgba(39,113,229,.7)}
.ar-btn-2{background:var(--surface);color:var(--tx);border:1px solid var(--line2)}
@media(hover:hover){.ar-btn:hover{transform:translateY(-2px);filter:brightness(1.05)}}
.ar-btn:active{transform:translateY(0)}
.ar-trust{display:flex;flex-wrap:wrap;gap:10px 26px;margin-top:28px;padding-top:24px;border-top:1px solid var(--line2)}
.ar-trust-i{display:inline-flex;align-items:center;gap:9px;font-size:14px;color:var(--mut)}
.ar-trust-i i{color:var(--num);font-size:13px}
.ar-stats{background:var(--surface);border:1px solid var(--line2);border-radius:22px;padding:clamp(22px,3vw,32px);box-shadow:0 26px 60px -40px var(--sh1)}
.ar-stat+.ar-stat{margin-top:20px;padding-top:20px;border-top:1px solid var(--line2)}
.ar-stat-v{font-family:${SUB};font-weight:800;font-size:clamp(28px,3.6vw,38px);line-height:1;color:var(--blue-ink);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.ar-stat-l{font-size:14px!important;line-height:1.55;color:var(--mut);margin:9px 0 0}

/* ---- services ---- */
.ar-svc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin-top:44px}
@media(max-width:980px){.ar-svc{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){.ar-svc{grid-template-columns:minmax(0,1fr)}}
.ar-card{background:var(--surface);border:1px solid var(--line2);border-radius:18px;padding:26px 24px 28px;transition:border-color .2s ease,box-shadow .2s ease,transform .2s ease}
@media(hover:hover){.ar-card:hover{border-color:var(--tint-bd);box-shadow:0 20px 44px -30px var(--sh1);transform:translateY(-2px)}}
.ar-ico{width:46px;height:46px;border-radius:50%;background:rgba(39,113,229,.12);border:1px solid rgba(39,113,229,.28);color:var(--blue-ink);display:flex;align-items:center;justify-content:center;font-size:17px}
.ar-card h3{font-family:${DISP};font-weight:800;font-size:18.5px;line-height:1.32;letter-spacing:-.015em;color:var(--tx);margin:18px 0 0}
.ar-card p{font-size:15px!important;line-height:1.68;color:var(--mut);margin:10px 0 0}

/* ---- industries — homepage ke #industries card grid ka port (.ind2-grid) ----
   Homepage 5 columns (container 1536) par hai; yahan container 1200 hai, isliye 4 columns —
   card ki chaudai homepage jaisi (~275px) rehti hai. Breakpoints homepage se hi liye hain. */
.ar-ind2{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:44px}
@media(max-width:1240px){.ar-ind2{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:760px){.ar-ind2{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:480px){.ar-ind2{grid-template-columns:minmax(0,1fr)}}
.ar-ind-card{background:var(--surface);border-radius:16px;border:1px solid var(--w08);box-shadow:0 18px 38px -28px var(--sh2);overflow:hidden;display:flex;flex-direction:column}
.ar-ind-media{position:relative;margin-bottom:30px}
.ar-ind-media img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}
/* image ke neeche aadha bahar nikla circular icon badge — homepage jaisa */
.ar-ind-badge{position:absolute;left:50%;bottom:-26px;transform:translateX(-50%);width:52px;height:52px;border-radius:50%;background:var(--surface);color:var(--blue-ink);display:inline-flex;align-items:center;justify-content:center;font-size:18px;border:1px solid rgba(39,113,229,.25);box-shadow:0 10px 22px -10px rgba(39,113,229,.45)}
.ar-ind-body{padding:0 16px 16px;text-align:center;display:flex;flex-direction:column;flex:1}
.ar-ind-t{font-family:${DISP};font-size:16px;font-weight:800;color:var(--tx)}
.ar-ind-card p{font-size:12.5px!important;line-height:1.6;color:var(--mut);margin:8px 0 0}
.ar-ind-foot{margin-top:auto;padding-top:14px;border-top:1px solid var(--w07)}
.ar-ind-foot a{display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:700;color:var(--blue-ink);text-decoration:none}
.ar-ind-foot a i{font-size:11px;transition:transform .2s ease}
@media(hover:hover){.ar-ind-foot a:hover i{transform:translateX(3px)}}

/* ---- regional coverage cards ---- */
.ar-cov-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(28px,3.4vw,44px) clamp(28px,3vw,40px);margin-top:44px}
@media(max-width:760px){.ar-cov-grid{grid-template-columns:minmax(0,1fr)}}
/* card chrome jaan-boojh kar nahi — upar industries ke bordered cards hain, yahan plain
   image + text rakhne se do sections ek jaise nahi lagte */
.ar-cov-media{position:relative;display:block;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background-color:#0d1b3a;background-image:linear-gradient(135deg,#2771E5 0%,#064BB7 100%);box-shadow:0 18px 40px -28px var(--sh1)}
.ar-cov-photo{position:absolute;inset:0;background-size:cover;background-position:center}
.ar-cov-code{position:absolute;left:14px;top:14px;display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;background:rgba(10,16,34,.5);border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#fff;font-family:${SUB};font-size:11px;font-weight:800;letter-spacing:.1em}
.ar-cov-t{font-family:${DISP};font-weight:800;font-size:19px;line-height:1.35;letter-spacing:-.015em;color:var(--tx);margin:18px 0 0}
.ar-cov-grid p{font-size:14.5px!important;line-height:1.68;color:var(--mut);margin:9px 0 0}

/* ---- related posts ---- */
.ar-posts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;margin-top:44px}
@media(max-width:1000px){.ar-posts{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){.ar-posts{grid-template-columns:minmax(0,1fr)}}
.ar-post{display:flex;flex-direction:column;text-decoration:none;color:inherit;background:var(--surface);border:1px solid var(--line2);border-radius:18px;overflow:hidden;transition:border-color .2s ease,box-shadow .2s ease,transform .2s ease}
@media(hover:hover){.ar-post:hover{border-color:var(--tint-bd);box-shadow:0 18px 40px -28px var(--sh1);transform:translateY(-2px)}}
.ar-post-img{aspect-ratio:16/9;background:var(--w05);overflow:hidden}
.ar-post-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .45s cubic-bezier(.2,.7,.2,1)}
@media(hover:hover){.ar-post:hover .ar-post-img img{transform:scale(1.03)}}
.ar-post-t{font-family:${DISP};font-weight:800;font-size:17px;line-height:1.4;color:var(--tx);margin:10px 0 0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;transition:color .2s ease}
@media(hover:hover){.ar-post:hover .ar-post-t{color:var(--num)}}
.ar-post-m{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--dim);font-variant-numeric:tabular-nums}

/* ---- pricing — homepage ke #pricing section ka port ---- */
.ar-price-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:48px;align-items:stretch}
@media(max-width:1080px){.ar-price-grid{gap:22px}}
@media(max-width:940px){
  .ar-price-grid{grid-template-columns:minmax(0,1fr);max-width:520px;margin-left:auto;margin-right:auto}
  .ar-plan-caps{min-height:0!important}
}
/* homepage ke .lift ka same behaviour — wo class .h22 ke andar scoped hai, yahan nahi milti */
.ar-lift{transition:transform .3s cubic-bezier(.2,.7,.2,1),box-shadow .3s ease,border-color .3s;box-shadow:0 1px 2px rgba(6,75,183,.04),0 10px 30px -20px rgba(6,75,183,.16)}
@media(hover:hover){.ar-lift:hover{transform:translateY(-7px);box-shadow:0 28px 60px -28px rgba(6,75,183,.30),0 0 0 1px rgba(39,113,229,.16)}}
.ar-lift:active{transform:scale(.985)}

/* ---- faq (native <details> — koi JS nahi) ---- */
.ar-faq{margin-top:44px;max-width:900px;margin-left:auto;margin-right:auto;border-top:1px solid var(--line2)}
.ar-faq details{border-bottom:1px solid var(--line2)}
.ar-faq summary{list-style:none;cursor:pointer;display:flex;align-items:flex-start;justify-content:space-between;gap:20px;padding:22px 4px;font-family:${DISP};font-weight:800;font-size:17px;line-height:1.45;color:var(--tx);transition:color .2s ease}
.ar-faq summary::-webkit-details-marker{display:none}
@media(hover:hover){.ar-faq summary:hover{color:var(--num)}}
.ar-faq summary:focus-visible{outline:2px solid var(--num);outline-offset:2px;border-radius:6px}
.ar-faq summary i{flex-shrink:0;margin-top:4px;font-size:13px;color:var(--blue-ink);transition:transform .22s ease}
.ar-faq details[open] summary i{transform:rotate(45deg)}
.ar-faq details p{font-size:15.5px!important;line-height:1.75;color:var(--mut);margin:0;padding:0 44px 24px 4px}

/* ---- closing cta — homepage ke floating CTA (.cta-float) ka port: wahi 120deg gradient,
   radius 24, decorative wave SVGs, layered shadow + inset top highlight, aur wahi buttons.
   Homepage wala footer par overlap karta hai (translateY -56px); yahan CTA PageShell ke
   <main> ke andar hai, isliye overlap nahi — baaki treatment same hai. ---- */
.ar-cta{position:relative;overflow:hidden;background:linear-gradient(120deg,#2771E5 0%,#064BB7 100%);border-radius:24px;padding:52px 56px;margin-top:clamp(72px,9vw,104px);display:flex;align-items:center;gap:36px;flex-wrap:wrap;box-shadow:0 44px 90px -26px rgba(4,28,86,.5),0 16px 40px -18px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.22)}
.ar-cta-text,.ar-cta-btns{position:relative;z-index:1}
.ar-cta-text{flex:1;min-width:260px}
.ar-cta h2{font-family:${DISP};font-weight:800;letter-spacing:-.01em;font-size:clamp(22px,2.4vw,31px);line-height:1.15;color:#fff;margin:0;max-width:22ch}
.ar-cta p{font-size:15px!important;line-height:1.55;color:rgba(255,255,255,.9);margin:11px 0 0;max-width:48ch}
/* feature bullets ki jagah social proof (user feedback 2026-07-23) — closing CTA par
   "no credit card" jaisi baatein pehle hi upar aa chuki hain; yahan rating zyada kaam karti hai */
.ar-cta-proof{display:flex;align-items:center;flex-wrap:wrap;gap:10px 14px;margin-top:22px}
.ar-cta-stars{display:inline-flex;gap:3px;color:#ffc93c;font-size:14px}
.ar-cta-rate{font-family:${SUB};font-weight:800;font-size:15px;color:#fff;font-variant-numeric:tabular-nums}
.ar-cta-proof-t{font-size:13.5px;font-weight:600;color:rgba(255,255,255,.82)}
.ar-cta-proof-sep{width:1px;height:16px;background:rgba(255,255,255,.32)}
@media(max-width:520px){.ar-cta-proof-sep{display:none}}
.ar-cta-btns{display:flex;gap:14px;flex-wrap:wrap;flex-shrink:0}
.ar-cta-btns a{text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;padding:0 28px;border-radius:10px;font-family:${DISP};font-weight:700;font-size:15px;transition:transform .18s ease,filter .18s ease}
.ar-cta-b1{background:#fff;color:#1249c9}
.ar-cta-b2{background:transparent;border:1.5px solid rgba(255,255,255,.8);color:#fff}
@media(hover:hover){.ar-cta-btns a:hover{transform:translateY(-2px);filter:brightness(1.04)}}
.ar-cta-btns a:active{transform:translateY(0)}
@media(max-width:900px){
  .ar-cta{flex-direction:column;text-align:center;gap:26px;padding:44px 40px}
  .ar-cta-wave{display:none}
  .ar-cta h2,.ar-cta p{max-width:none}
  .ar-cta-proof,.ar-cta-btns{justify-content:center}
  .ar-cta-btns{width:100%}
}
@media(max-width:520px){
  .ar-cta{padding:36px 24px}
  .ar-cta-btns{flex-direction:column}
  .ar-cta-btns a{width:100%}
}

@media(prefers-reduced-motion:reduce){
  .ar-btn,.ar-card,.ar-post,.ar-post-img img,.ar-faq summary i,.ar-lift,.ar-ind-foot a i{transition:none}
  .ar-btn:hover,.ar-card:hover,.ar-post:hover,.ar-lift:hover,.ar-lift:active{transform:none}
  .ar-post:hover .ar-post-img img,.ar-ind-foot a:hover i{transform:none}
}
`;

/* ------------------------------- sub-components ----------------------------- */

// Homepage ke har section ka header isi shakl ka hai — pill eyebrow, centered h2 jisme aakhri
// shabd gradient me, phir centered lede. Ek jagah rakha taaki sab sections identical rahein.
function SecHead({ pill, pillIc, title, accent, lede, id }: { pill: string; pillIc: string; title: string; accent: string; lede: string; id: string }) {
  return (
    <>
      <div className="ar-pilld">
        <span className="ar-pill">
          <i className={pillIc} aria-hidden="true" style={{ fontSize: 11 }} />
          {pill}
        </span>
      </div>
      <h2 className="ar-h2" id={id}>
        {title} <span style={GRAD_TEXT}>{accent}</span>
      </h2>
      <p className="ar-lede">{lede}</p>
    </>
  );
}

/* -------------------------------- component -------------------------------- */

export default function AiReceptionistAu({ posts }: { posts: BlogPost[] }) {
  return (
    <div className="ar">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {/* ===================== HERO ===================== */}
      <section className="ar-hero">
        <div>
          <div>
            <span className="ar-pill">
              <i className="fa-solid fa-location-dot" aria-hidden="true" style={{ fontSize: 11 }} />
              AI Receptionist · Australia
            </span>
          </div>
          <h1 className="ar-h1">
            The AI receptionist that answers <span style={GRAD_TEXT}>every call you miss</span>
          </h1>
          <p className="ar-hero-lede">
            hello22 is a 24/7 AI answering service for Australian businesses. One AI voice agent
            picks up every call, books the appointment, qualifies the lead and sends you the
            summary — for less than a day of a receptionist&apos;s wage.
          </p>
          <div className="ar-ctas">
            <a className="ar-btn ar-btn-1" href={APP_URL} target="_blank" rel="noopener noreferrer">
              Start free trial
            </a>
            <a className="ar-btn ar-btn-2" href="/#see-in-action">
              <i className="fa-solid fa-play" aria-hidden="true" style={{ fontSize: 11 }} />
              Hear a live call
            </a>
          </div>
          <div className="ar-trust">
            {[
              { ic: "fa-solid fa-bolt", t: "Live in 22 minutes" },
              { ic: "fa-solid fa-credit-card", t: "No credit card needed" },
              { ic: "fa-solid fa-location-dot", t: "Built for Australian callers" },
            ].map((t) => (
              <span key={t.t} className="ar-trust-i">
                <i className={t.ic} aria-hidden="true" />
                {t.t}
              </span>
            ))}
          </div>
        </div>

        <aside className="ar-stats" aria-label="Why businesses switch">
          {[
            { v: "62%", l: "of calls to small businesses go unanswered outside 9–5 — every one of them is a customer who rings your competitor next." },
            { v: "24/7", l: "coverage including weekends and public holidays, with no roster, no overtime and no sick days." },
            { v: "$49", l: "per month to start, in AUD. A part-time receptionist costs that before morning tea." },
          ].map((s) => (
            <div className="ar-stat" key={s.v}>
              <div className="ar-stat-v">{s.v}</div>
              <p className="ar-stat-l">{s.l}</p>
            </div>
          ))}
        </aside>
      </section>

      {/* ===================== SERVICES ===================== */}
      <section className="ar-sec ar-alt" id="services" aria-labelledby="ar-svc-h">
        <SecHead
          id="ar-svc-h"
          pill="What It Does"
          pillIc="fa-solid fa-headset"
          title="One AI Voice Agent."
          accent="Twelve Jobs."
          lede="Call it a virtual receptionist, an AI answering service or an inbound call agent — it's the same hello22 agent on your number, doing all of this from the first call."
        />
        {/* Pehle 6 cards, baaki "Show all 12 services" se — toggle ke liye chhota client
            component (ServiceGrid.tsx); baaki page server-rendered hi rehta hai. */}
        <ServiceGrid services={SERVICES} />
      </section>

      {/* ===================== INDUSTRIES ===================== */}
      <section className="ar-sec" id="industries" aria-labelledby="ar-ind-h">
        <SecHead
          id="ar-ind-h"
          pill="Industries We Serve"
          pillIc="fa-solid fa-users"
          title="Trained For"
          accent="Your Industry"
          lede="The agent learns your services, your pricing, your booking rules and the questions your callers really ask — so it sounds like someone who works there."
        />
        <div className="ar-ind2">
          {INDUSTRIES.map((x) => (
            <div className="ar-ind-card ar-lift" key={x.t}>
              <div className="ar-ind-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.img} alt={x.t} loading="lazy" decoding="async" />
                <span className="ar-ind-badge" aria-hidden="true"><i className={x.ic} /></span>
              </div>
              <div className="ar-ind-body">
                <h3 className="ar-ind-t">{x.t}</h3>
                <p>{x.d}</p>
                <div className="ar-ind-foot">
                  <a href="/#book-demo">Read More <i className="fa-solid fa-arrow-right" aria-hidden="true" /></a>
                </div>
              </div>
            </div>
          ))}
        </div>
        {/* homepage ke "View All Industries" button ka mirror */}
        <div style={{ textAlign: "center", marginTop: 38 }}>
          <a href="/#industries" className="btnp" style={{ display: "inline-flex", alignItems: "center", gap: 11, background: GRAD, color: "#fff", fontWeight: 700, fontSize: 15.5, padding: "15px 30px", borderRadius: 5, textDecoration: "none", boxShadow: "0 16px 36px -14px rgba(39,113,229,.65)" }}>
            <i className="fa-solid fa-table-cells-large" style={{ fontSize: 15 }} aria-hidden="true" />View All Industries
          </a>
        </div>
      </section>

      {/* ===================== REGIONAL COVERAGE (industries ke neeche) ================= */}
      <section className="ar-sec ar-alt" id="coverage" aria-labelledby="ar-cov-h">
        <SecHead
          id="ar-cov-h"
          pill="Nationwide"
          pillIc="fa-solid fa-map-location-dot"
          title="Australian Businesses, Covered"
          accent="Coast to Coast"
          lede="Built for Australian callers — local accents, local suburb names, and your state's time zone. Wherever your customers ring from, the agent answers like it's just down the road."
        />
        <div className="ar-cov-grid">
          {REGIONS.map((r) => (
            <article key={r.code}>
              <span className="ar-cov-media">
                {/* photo ek layer hai; file na ho to peeche ka brand gradient dikhta hai */}
                <span className="ar-cov-photo" style={{ backgroundImage: `url(${r.img})` }} />
                <span className="ar-cov-code">{r.code}</span>
              </span>
              <h3 className="ar-cov-t">{r.name}</h3>
              <p>{r.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ===================== RELATED POSTS (Australia only) ===================== */}
      {posts.length > 0 && (
        <section className="ar-sec" id="guides" aria-labelledby="ar-post-h">
          <SecHead
            id="ar-post-h"
            pill="From The Blog"
            pillIc="fa-regular fa-newspaper"
            title="AI Receptionist Guides For"
            accent="Australian Business"
            lede="Written for the Australian market — pricing in AUD, local examples, and the questions business owners here actually ask before they switch."
          />
          <div className="ar-posts">
            {posts.map((p) => {
              const date = formatDate(p.date);
              return (
                <a className="ar-post" href={postHref(p.slug)} key={p.slug}>
                  <span className="ar-post-img">
                    {p.cover ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={p.cover} alt={p.coverAlt || ""} loading="lazy" decoding="async" sizes="(max-width:640px) 100vw, (max-width:1000px) 50vw, 33vw" />
                    ) : (
                      <span style={{ display: "block", width: "100%", height: "100%", background: "var(--tint)" }} />
                    )}
                  </span>
                  <span style={{ display: "flex", flexDirection: "column", flexGrow: 1, padding: "18px 20px 22px" }}>
                    <span className="ar-post-m">
                      {date && <time dateTime={p.date}>{date}</time>}
                      {date && <span aria-hidden="true">·</span>}
                      <span>{p.readMins} min read</span>
                    </span>
                    <span className="ar-post-t">{p.title}</span>
                    <span style={{ marginTop: "auto", paddingTop: 16, display: "inline-flex", alignItems: "center", gap: 7, fontFamily: SUB, fontSize: 13.5, fontWeight: 700, color: "var(--blue-ink)" }}>
                      Read article <i className="fa-solid fa-arrow-right" aria-hidden="true" style={{ fontSize: 11 }} />
                    </span>
                  </span>
                </a>
              );
            })}
          </div>
          <p style={{ textAlign: "center", marginTop: 30 }}>
            <a href="/blog" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: SUB, fontWeight: 700, fontSize: 14.5, color: "var(--blue-ink)", textDecoration: "none" }}>
              View all articles <i className="fa-solid fa-arrow-right" aria-hidden="true" style={{ fontSize: 11 }} />
            </a>
          </p>
        </section>
      )}

      {/* ===================== PRICING — homepage ke #pricing ka port ===================== */}
      <section className="ar-sec ar-alt" id="pricing" aria-labelledby="ar-price-h">
        <h2 className="ar-h2" id="ar-price-h" style={{ fontSize: "clamp(24px,2.4vw,32px)" }}>Simple, Transparent Pricing</h2>
        <p className="ar-lede ar-lede-sm">
          Choose the plan that fits your business. No contracts, no hidden fees.
        </p>
        <div className="ar-price-grid">
          {PLANS.map((p) => (
            <div key={p.name} className={p.popular ? "" : "ar-lift"} style={{ position: "relative", display: "flex", flexDirection: "column", background: "var(--surface)", border: p.popular ? "1.5px solid rgba(39,113,229,.55)" : "1.5px solid var(--w14)", borderRadius: 22, boxShadow: p.popular ? "0 30px 70px -34px rgba(39,113,229,.45)" : "0 10px 30px -24px var(--sh2)" }}>
              {p.popular && (
                <div style={{ position: "absolute", top: -15, left: "50%", transform: "translateX(-50%)", background: GRAD, color: "#fff", fontSize: 11.5, fontWeight: 800, padding: "7px 18px", borderRadius: 999, textTransform: "uppercase", letterSpacing: ".07em", whiteSpace: "nowrap", boxShadow: "0 10px 22px -10px rgba(39,113,229,.65)" }}>Most popular</div>
              )}
              <div style={{ padding: "38px 24px 0", display: "flex", flexDirection: "column", flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
                  <span style={{ width: 46, height: 46, borderRadius: "50%", flexShrink: 0, background: "rgba(39,113,229,.12)", border: "1px solid rgba(39,113,229,.28)", color: "var(--blue-ink)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}><i className={p.icon} aria-hidden="true" /></span>
                  <span style={{ minWidth: 0, fontWeight: 800, fontSize: 19 }}>{p.name}</span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 7, margin: "18px 0 14px" }}>
                  <span style={{ fontWeight: 700, fontSize: 17, color: "var(--tx3)" }}>AUD</span>
                  <span style={{ fontWeight: 800, fontSize: 42, color: "var(--tx)", letterSpacing: "-.02em", lineHeight: 1 }}>{p.price}</span>
                  <span style={{ fontSize: 15, fontWeight: 600, color: "var(--mut)" }}>/ month</span>
                </div>
                <div className="ar-plan-caps" style={{ display: "flex", flexWrap: "wrap", alignContent: "flex-start", gap: 8, marginBottom: 18, minHeight: 82 }}>
                  {p.caps.map((c) => (
                    <span key={c.label} style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 12.5, fontWeight: 700, padding: "7px 12px", borderRadius: 999, background: c.blue ? "rgba(39,113,229,.12)" : "var(--w05)", border: c.blue ? "1px solid rgba(39,113,229,.28)" : "1px solid var(--w10)", color: c.blue ? "var(--blue-ink)" : "var(--tx3)" }}><i className={c.icon} aria-hidden="true" style={c.ic ? { color: c.ic } : undefined} />{c.label}</span>
                  ))}
                </div>
                <a href={APP_URL} target="_blank" rel="noopener noreferrer" className="btnp" style={p.popular
                  ? { position: "relative", display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", background: GRAD, color: "#fff", fontWeight: 700, fontSize: 15, padding: "13px 42px 13px 16px", borderRadius: 14, boxShadow: "0 14px 30px -14px rgba(39,113,229,.7)" }
                  : { position: "relative", display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", background: "transparent", color: "var(--blue-ink)", fontWeight: 700, fontSize: 15, padding: "13px 42px 13px 16px", borderRadius: 14, border: "1.5px solid rgba(39,113,229,.5)" }}>
                  Start 14-day free trial<i className="fa-solid fa-arrow-right" aria-hidden="true" style={{ position: "absolute", right: 18, fontSize: 13 }} />
                </a>
                <div style={{ height: 1, background: "var(--w08)", margin: "18px 0 16px" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: 11, flex: 1, paddingBottom: 20 }}>
                  {p.feats.map((f) => (
                    <div key={f.t} style={{ display: "flex", gap: 10, fontSize: 13.5, fontWeight: 600, alignItems: "flex-start", color: f.on ? "var(--tx)" : "var(--dim)" }}>
                      <span style={{ width: 20, height: 20, flexShrink: 0, marginTop: 1, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 9, background: f.on ? GRAD : "var(--w06)", border: f.on ? "none" : "1px solid var(--w12)", color: f.on ? "#fff" : "var(--dim)" }}><i className={`fa-solid ${f.on ? "fa-check" : "fa-xmark"}`} aria-hidden="true" /></span>
                      <span style={{ lineHeight: 1.45 }}>{f.t}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ background: "rgba(39,113,229,.07)", borderTop: "1px solid rgba(39,113,229,.16)", borderRadius: "0 0 20px 20px", padding: "13px 16px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 13, fontWeight: 700, color: "var(--blue-ink)" }}>
                <i className="fa-solid fa-shield-halved" style={{ fontSize: 12 }} aria-hidden="true" />14-day free trial · Cancel anytime
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== FAQ ===================== */}
      <section className="ar-sec" id="faq" aria-labelledby="ar-faq-h">
        <h2 className="ar-h2" id="ar-faq-h" style={{ fontSize: "clamp(24px,2.4vw,32px)" }}>Frequently Asked Questions</h2>
        <p className="ar-lede ar-lede-sm">
          Everything Australian business owners ask before switching to an AI receptionist.
        </p>
        <div className="ar-faq">
          {FAQS.map((f) => (
            <details key={f.q}>
              <summary>
                {f.q}
                <i className="fa-solid fa-plus" aria-hidden="true" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ===================== CLOSING CTA — homepage ke floating CTA ka port ============ */}
      <section className="ar-cta" aria-labelledby="ar-cta-h">
        {/* dayin taraf ka decorative wave texture */}
        <svg aria-hidden="true" viewBox="0 0 240 200" preserveAspectRatio="none" style={{ position: "absolute", right: -6, top: 0, width: 260, height: "100%", opacity: 0.16, pointerEvents: "none", zIndex: 0 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M250 ${16 + i * 34} C 180 ${-8 + i * 34}, 120 ${60 + i * 34}, -20 ${6 + i * 34}`} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          ))}
        </svg>
        {/* bayin taraf ka wave graphic — mobile par chhupa (jagah nahi bachti) */}
        <svg aria-hidden="true" className="ar-cta-wave" viewBox="0 0 120 90" style={{ width: 116, height: 84, flexShrink: 0, opacity: 0.5, position: "relative", zIndex: 1 }}>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M0 ${14 + i * 20} C 30 ${4 + i * 20}, 60 ${24 + i * 20}, 120 ${10 + i * 20}`} fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="2.5" strokeLinecap="round" />
          ))}
        </svg>

        <div className="ar-cta-text">
          <h2 id="ar-cta-h">Your next missed call is someone else&apos;s customer</h2>
          <p>Put a 24/7 AI receptionist on your number and stop losing enquiries to voicemail.</p>
          <div className="ar-cta-proof">
            <span className="ar-cta-stars" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => <i key={i} className="fa-solid fa-star" />)}
            </span>
            <span className="ar-cta-rate">4.9/5</span>
            <span className="ar-cta-proof-sep" aria-hidden="true" />
            <span className="ar-cta-proof-t">Trusted by 5,000+ businesses</span>
          </div>
        </div>

        <div className="ar-cta-btns">
          <a className="ar-cta-b1 btnp" href={APP_URL} target="_blank" rel="noopener noreferrer">Start Free Trial</a>
          <a className="ar-cta-b2 btnp" href="/#book-demo">
            <i className="fa-regular fa-circle-play" style={{ fontSize: 15 }} aria-hidden="true" />Book Demo
          </a>
        </div>
      </section>
    </div>
  );
}
