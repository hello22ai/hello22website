"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

// Fonts (Manrope/Space Grotesk) are declared in app/layout.tsx so next/font preloads them —
// declared here (client component) they emit no preload and LCP suffers.
// DISP/SUB ki values ./fonts.ts me hain (single source of truth) — pehle yahan aur PageShell
// me alag-alag copy thin, jo drift ho sakti thin.
import { DISP, SUB } from "./fonts";
// Nav ka Country dropdown — same list PageShell bhi use karta hai
import { COUNTRIES } from "./countries";
// Flat combined logo (senior ne 3D animated icon reject kiya — revert 2026-07-06 raat).
const LOGO = "/hello22-logo.png"; // white wordmark — dark theme
const LOGO_LIGHT = "/images/hello22-logo-color.svg"; // black + brand-blue wordmark — light theme
const APP_URL = "https://app.hello22.ai/";
const SUPPORT_EMAIL = "connect@hello22.ai";
// Web3Forms key — demo-form submissions email to connect@hello22.ai. Client-safe by design.
const WEB3FORMS_ACCESS_KEY = "42827426-7f8f-4a99-98a9-7aabe3ed8000";
// Brand gradient (user request 2026-07-21) — premium blue blend #2D77ED → #0044AF.
// Ek hi blue gradient sabhi buttons, CTA sections, highlights aur key elements par chalta hai.
const GRAD = "linear-gradient(69deg,#5699f2 0%,#0a4cdd 60%,#064BB7 100%)";
// Gradient text — headline ke highlighted words ke liye (reference: "captured leads.")
const GRAD_TEXT: CSSProperties = { background: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent", color: "transparent" };


// Light/Dark palettes — every colour on the page resolves through these vars.
const THEMES: Record<"dark" | "light", Record<string, string>> = {
  dark: {
    colorScheme: "dark",
    "--bg": "#07070d", "--surface": "#12121d", "--s2": "#16161f", "--s3": "#101019",
    "--footer": "#090910",
    // Surface treatments: dark theme soft gradients rakhta hai, light theme flat clean surfaces.
    "--card-grad": "linear-gradient(150deg,#16161f,#101019)",
    "--hero-card": "linear-gradient(165deg,#0d1526,#070c17)",
    "--band-bg": "linear-gradient(135deg,rgba(39,113,229,.08),rgba(39,113,229,.08))",
    "--plan-pop": "linear-gradient(160deg,rgba(39,113,229,.12),rgba(39,113,229,.08)),#12121d",
    "--core-bg": "radial-gradient(circle at 50% 32%,#16161f,#101019)",
    "--sec-alt": "linear-gradient(160deg,#10101a,#0d0d16)",
    "--sec-tint": "linear-gradient(160deg,#0c1322,#100e1d)",
    "--sec-rose": "linear-gradient(160deg,#170f1e,#0e0d18)",
    "--nav-bg": "rgba(7,7,13,.72)", "--nav-bg2": "rgba(7,7,13,.94)", "--form-bg": "rgba(8,8,14,.55)",
    "--tx": "#f4f4f7", "--tx2": "#e4e4ec", "--tx3": "#c9c9d4",
    "--mut": "#9594a6", "--mut2": "#8b8a9c", "--mut3": "#7a7a8c", "--dim": "#6f6f80", "--dim2": "#5d5d70",
    "--blue-ink": "#4d8ef5", "--blue-ink2": "#5b93f5",
    "--lime": "#2771E5", "--violet": "#2771E5", "--cyan": "#2771E5",
    "--w04": "rgba(255,255,255,.04)", "--w05": "rgba(255,255,255,.05)", "--w06": "rgba(255,255,255,.06)",
    "--w07": "rgba(255,255,255,.07)", "--w08": "rgba(255,255,255,.08)", "--w09": "rgba(255,255,255,.09)",
    "--w10": "rgba(255,255,255,.1)", "--w12": "rgba(255,255,255,.12)", "--w13": "rgba(255,255,255,.13)",
    "--w14": "rgba(255,255,255,.14)", "--w18": "rgba(255,255,255,.18)",
    "--logo-ring": "rgba(255,255,255,.6)", "--sh1": "rgba(0,0,0,.85)", "--sh2": "rgba(0,0,0,.7)",
    "--logo-filter": "none",
  },
  light: {
    colorScheme: "light",
    "--bg": "#ffffff", "--surface": "#ffffff", "--s2": "#ffffff", "--s3": "#ffffff",
    "--footer": "#ffffff",
    // Light theme: koi gradient wash nahi — flat white cards, halke solid tints.
    "--card-grad": "#ffffff",
    "--hero-card": "#ffffff",
    "--band-bg": "#ffffff",
    "--plan-pop": "#ffffff",
    "--core-bg": "#ffffff",
    // Backgrounds (user request 2026-07-21): sirf do styles — pure white aur brand-blue gradient band.
    // Sections alternate hote hain (white ↔ blue band) taaki har section apne neighbour se alag dikhe.
    // Blue band brand gradient (#2D77ED→#0044AF) ka halka version hai taaki dark text readable rahe.
    "--sec-alt": "linear-gradient(180deg,#E4EEFB 0%,#F4F8FF 100%)",
    "--sec-tint": "linear-gradient(180deg,#E4EEFB 0%,#F4F8FF 100%)",
    "--sec-rose": "linear-gradient(180deg,#E4EEFB 0%,#F4F8FF 100%)",
    "--nav-bg": "rgba(255,255,255,.82)", "--nav-bg2": "rgba(255,255,255,.97)", "--form-bg": "rgba(255,255,255,.72)",
    "--tx": "#10131c", "--tx2": "#1d2433", "--tx3": "#3e4658",
    "--mut": "#4a5266", "--mut2": "#555d72", "--mut3": "#60687e", "--dim": "#6c7488", "--dim2": "#838b9e",
    "--blue-ink": "#1e63d6", "--blue-ink2": "#2771E5",
    "--lime": "#2771E5", "--violet": "#2771E5", "--cyan": "#2771E5",
    "--w04": "rgba(13,18,32,.03)", "--w05": "rgba(13,18,32,.04)", "--w06": "rgba(13,18,32,.05)",
    "--w07": "rgba(13,18,32,.06)", "--w08": "rgba(13,18,32,.07)", "--w09": "rgba(13,18,32,.08)",
    "--w10": "rgba(13,18,32,.09)", "--w12": "rgba(13,18,32,.1)", "--w13": "rgba(13,18,32,.11)",
    "--w14": "rgba(13,18,32,.13)", "--w18": "rgba(13,18,32,.17)",
    "--logo-ring": "rgba(13,18,32,.1)", "--sh1": "rgba(28,42,84,.18)", "--sh2": "rgba(28,42,84,.15)",
    "--logo-filter": "none",
  },
};

// Nav redesign (user screenshot 2026-07-14): Features/Pricing direct links, baaki
// Solutions/Resources/Company hover-dropdown groups mein — flat 7-link row se compact.
// `h` = direct link, `d` = dropdown children.
// Landing page + Blog (2026-07-22) — /about, /calculator, /contact, /privacy, /terms hata diye
// gaye, to nav ke baaki saare links on-page sections hain. Blog Sanity-backed alag page hai.
// Child par flag/soon optional hain (Country dropdown), aur `h` bhi optional — jis country ka
// page abhi nahi bana wo menu me dikhta hai par link nahi banta.
type NavChild = { n: string; h?: string; flag?: string; soon?: boolean };
// hideMobile: mobile menu me ye item nahi aata (desktop nav me rehta hai)
const NAV_LINKS: { n: string; h?: string; d?: NavChild[]; hideMobile?: boolean }[] = [
  { n: "Features", h: "#product" },
  {
    n: "Solutions",
    d: [
      { n: "How it works", h: "#how-it-works" },
      { n: "Platform", h: "#product" },
      { n: "AI voices", h: "#voices" },
      { n: "Industries", h: "#industries" },
    ],
  },
  { n: "Pricing", h: "#pricing" },
  {
    n: "Resources",
    d: [
      { n: "Blog", h: "/blog" },
      { n: "See it in action", h: "#see-in-action" },
      { n: "Reviews", h: "#testimonials" },
      { n: "FAQ", h: "#faq" },
    ],
  },
  // Country landing pages (user request 2026-07-23) — list countries.ts me hai
  { n: "Country", d: COUNTRIES },
  // Mobile menu me chhupa hua (user request 2026-07-23): ye #book-demo par hi jata hai, aur
  // menu ke bilkul neeche "Book Demo" button pehle se maujood hai — dohra link tha.
  { n: "Contact", h: "#book-demo", hideMobile: true },
];

// Kitni voices pehle dikhani hain — baaki "See all voices" se khulti hain.
const VOICE_PREVIEW = 6;
// FAQ bhi waise hi — pehle 6, baaki expander se.
const FAQ_PREVIEW = 6;

const TRUST = [
  { name: "Twilio", src: "/images/logos/color/twilio.svg" },
  { name: "Stripe", src: "/images/logos/color/stripe.svg" },
  { name: "AWS", src: "/images/logos/color/aws.svg" },
  { name: "Google Calendar", src: "/images/logos/color/google-calendar.svg" },
  { name: "ElevenLabs", src: "/images/logos/white/elevenlabs.svg" },
  { name: "OpenAI", src: "/images/logos/white/openai.svg" },
  { name: "Anthropic", src: "/images/logos/white/anthropic.svg" },
  { name: "WhatsApp", src: "/images/logos/color/whatsapp.svg" },
];

type V = { id: string; letter: string; flag: string; loc: string; desc: string; sample: string; audio: string; vid?: string };
const VOICES: V[] = [
  { id: "Sarah", letter: "S", flag: "🇺🇸", loc: "en-US", desc: "Signature · Mature, Reassuring, Confident", vid: "EXAVITQu4vr4xnSDxMaL", audio: "/audio/voices/sarah.mp3", sample: "Hello, thank you for calling. You're in good hands — let's sort this out together." },
  { id: "Aria", letter: "A", flag: "🇺🇸", loc: "en-US", desc: "Expressive", vid: "9BWtsMINqrJLrRacOk9x", audio: "/audio/voices/aria.mp3", sample: "Hi there! I'd love to help you get that booked in right away." },
  { id: "Roger", letter: "R", flag: "🇺🇸", loc: "en-US", desc: "Laid-Back, Casual, Resonant", vid: "CwhRBWXzGAHq8TQ4Fs17", audio: "/audio/voices/roger.mp3", sample: "Hey, no rush at all. I can take care of that for you right now." },
  { id: "Laura", letter: "L", flag: "🇺🇸", loc: "en-US", desc: "Enthusiast, Quirky Attitude", vid: "FGY2WhTYpPnrIDTdsKH5", audio: "/audio/voices/laura.mp3", sample: "Oh, great timing! I can absolutely get that set up for you." },
  { id: "Charlie", letter: "C", flag: "🇦🇺", loc: "en-AU", desc: "Deep, Confident, Energetic", vid: "IKne3meq5aSn9XLyUdCD", audio: "/audio/voices/charlie.mp3", sample: "G'day! You've reached the front desk — happy to help however I can." },
  { id: "George", letter: "G", flag: "🇬🇧", loc: "en-GB", desc: "Warm, Mature, Storyteller", vid: "JBFqnCBsd6RMkjVDRZzb", audio: "/audio/voices/george.mp3", sample: "Good afternoon. Let me walk you through everything, step by step." },
  { id: "Callum", letter: "C", flag: "🌐", loc: "en", desc: "Husky Trickster", vid: "N2lVS1w4EtoT3dr4eOWO", audio: "/audio/voices/callum.mp3", sample: "Well now, you've called the right place. Let's get this handled." },
  { id: "River", letter: "R", flag: "🇺🇸", loc: "en-US", desc: "Relaxed, Neutral, Informative", vid: "SAz9YHcvj6GT2YYXdXww", audio: "/audio/voices/river.mp3", sample: "Hi, thanks for reaching out. I can look that up for you in just a moment." },
  { id: "Liam", letter: "L", flag: "🇺🇸", loc: "en-US", desc: "Energetic, Social Creator", vid: "TX3LPaxmHKxFdv7VOQHJ", audio: "/audio/voices/liam.mp3", sample: "Hey! Awesome to hear from you — let's get you taken care of fast." },
  { id: "Charlotte", letter: "C", flag: "🇸🇪", loc: "en-SE", desc: "Seductive, Warm", vid: "XB0fDUnXU5powFXDhCwa", audio: "/audio/voices/charlotte.mp3", sample: "Hello, lovely to hear from you. Let me take care of that right away." },
  { id: "Alice", letter: "A", flag: "🇬🇧", loc: "en-GB", desc: "Clear, Professional", vid: "Xb7hH8MSUJpSbSDYk0k2", audio: "/audio/voices/alice.mp3", sample: "Hello, thank you for calling. How may I assist you this afternoon?" },
  { id: "Matilda", letter: "M", flag: "🇺🇸", loc: "en-US", desc: "Knowledgable, Professional", vid: "XrExE9yKIg1WjnnlVkGX", audio: "/audio/voices/matilda.mp3", sample: "Hi! I can answer that for you — and book you in while we're at it." },
  { id: "Will", letter: "W", flag: "🇺🇸", loc: "en-US", desc: "Relaxed Optimist", vid: "bIHbv24MWmeRgasZH58o", audio: "/audio/voices/will.mp3", sample: "Hey, good to hear from you. We'll get this sorted, no worries." },
  { id: "Jessica", letter: "J", flag: "🇺🇸", loc: "en-US", desc: "Playful, Bright, Warm", vid: "cgSgspJ2msm6clMCkdW9", audio: "/audio/voices/jessica.mp3", sample: "Hi! So glad you called — let's get you all set up." },
  { id: "Eric", letter: "E", flag: "🇺🇸", loc: "en-US", desc: "Smooth, Trustworthy", vid: "cjVigY5qzO86Huf0OWal", audio: "/audio/voices/eric.mp3", sample: "Thanks for calling. I'll make sure this is handled properly for you." },
  { id: "Harry", letter: "H", flag: "🇺🇸", loc: "en-US", desc: "Fierce Warrior", vid: "SOYHLrjzK2X1ezoPC6cr", audio: "/audio/voices/harry.mp3", sample: "You've reached the front desk. Tell me what you need — I'm on it." },
  { id: "Chris", letter: "C", flag: "🇺🇸", loc: "en-US", desc: "Casual, Natural", vid: "iP95p4xoKVk53GoZ742B", audio: "/audio/voices/chris.mp3", sample: "Hey, what's up! I can get that booked for you real quick." },
  { id: "Brian", letter: "B", flag: "🇺🇸", loc: "en-US", desc: "Deep, Resonant", vid: "nPczCjzI2devNBz1zQrb", audio: "/audio/voices/brian.mp3", sample: "Hello there. I'd be glad to help you with that today." },
  { id: "Daniel", letter: "D", flag: "🇬🇧", loc: "en-GB", desc: "Authoritative, News", vid: "onwK4e9ZLuTAKqWW03F9", audio: "/audio/voices/daniel.mp3", sample: "Good day. I can confirm your appointment and answer any questions." },
  { id: "Lily", letter: "L", flag: "🇬🇧", loc: "en-GB", desc: "Warm, Soft", vid: "pFZP5JQG7iQjIQuC4Bku", audio: "/audio/voices/lily.mp3", sample: "Hello, thanks so much for calling. Let me help you with that." },
  { id: "Bill", letter: "B", flag: "🇺🇸", loc: "en-US", desc: "Trustworthy, Mature", vid: "pqHfZKP75CvOlQylNhV4", audio: "/audio/voices/bill.mp3", sample: "Hi, thanks for calling. Rest assured, I'll take good care of this." },
];

type UC = { name: string; icon: string; kpi: string; title: string; body: string; stats: { v: string; l: string }[]; tags: string[] };
const USECASES: UC[] = [
  { name: "HVAC Business", icon: "fa-fan", kpi: "4m 12s avg call duration", title: "Never Miss Another Emergency Service Call.", body: "Answer every incoming call, schedule installations, book repair appointments, qualify emergency requests, and dispatch technicians instantly — 24/7, even after business hours.", stats: [{ v: "4m 12s", l: "Avg call" }, { v: "91%", l: "Appointments booked" }, { v: "4.9/5", l: "Customer satisfaction" }], tags: ["Emergency Dispatch", "Maintenance Booking", "Service Scheduling", "Quote Requests"] },
  { name: "Cleaning Business", icon: "fa-broom", kpi: "2m 56s avg call duration", title: "Book More Cleaning Jobs Without Hiring More Staff.", body: "Capture every enquiry, schedule residential and commercial cleaning, provide instant quotes, answer common questions, and send confirmations automatically.", stats: [{ v: "2m 56s", l: "Avg call" }, { v: "89%", l: "Leads captured" }, { v: "4.8/5", l: "Customer rating" }], tags: ["Instant Quotes", "Recurring Cleaning", "Booking Confirmation", "Lead Qualification"] },
  { name: "Electrical Services", icon: "fa-bolt", kpi: "3m 28s avg call duration", title: "Every Urgent Electrical Call Answered Instantly.", body: "Handle emergency service requests, schedule inspections, qualify electrical issues, route priority jobs, and keep customers informed without missing a single call.", stats: [{ v: "3m 28s", l: "Avg call" }, { v: "93%", l: "Calls answered" }, { v: "4.9/5", l: "Customer satisfaction" }], tags: ["Emergency Callouts", "Inspection Booking", "Service Dispatch", "Customer Updates"] },
  { name: "Plumbing Business", icon: "fa-faucet-drip", kpi: "3m 47s avg call duration", title: "Turn Plumbing Emergencies into Booked Jobs Automatically.", body: "Answer urgent plumbing enquiries, schedule repairs, prioritize emergency leaks, collect customer details, and dispatch technicians immediately.", stats: [{ v: "3m 47s", l: "Avg call" }, { v: "95%", l: "Jobs scheduled" }, { v: "4.9/5", l: "Customer rating" }], tags: ["Emergency Plumbing", "Leak Detection", "Appointment Booking", "Technician Dispatch"] },
  { name: "Painting Services", icon: "fa-paint-roller", kpi: "3m 05s avg call duration", title: "Convert More Quote Requests into Paying Customers.", body: "Qualify painting enquiries, collect project details, schedule site inspections, send estimates, and book consultations automatically with every incoming call.", stats: [{ v: "3m 05s", l: "Avg call" }, { v: "88%", l: "Quotes booked" }, { v: "4.8/5", l: "Client satisfaction" }], tags: ["Quote Requests", "Site Visits", "Residential Painting", "Commercial Projects"] },
  { name: "Flooring Services", icon: "fa-ruler-combined", kpi: "3m 34s avg call duration", title: "Capture Every Flooring Enquiry Before Your Competitors Do.", body: "Book flooring consultations, collect room measurements, answer product questions, schedule on-site estimates, and follow up automatically with potential customers.", stats: [{ v: "3m 34s", l: "Avg call" }, { v: "90%", l: "Consultations booked" }, { v: "4.9/5", l: "Customer satisfaction" }], tags: ["Floor Estimates", "Installation Booking", "Product Enquiries", "Site Measurement"] },
  { name: "Carpenter", icon: "fa-hammer", kpi: "3m 18s avg call duration", title: "Book More Carpentry Projects Without Missing a Call.", body: "Capture every enquiry, schedule on-site consultations, answer service questions, collect project details, and qualify leads before they reach your team.", stats: [{ v: "3m 18s", l: "Avg call" }, { v: "90%", l: "Leads captured" }, { v: "4.8/5", l: "Customer satisfaction" }], tags: ["Custom Furniture", "Site Visits", "Quote Requests", "Lead Qualification"] },
  { name: "Handyman", icon: "fa-screwdriver-wrench", kpi: "2m 49s avg call duration", title: "Handle Every Repair Request, Even After Hours.", body: "Answer customer enquiries, book repair appointments, prioritize urgent jobs, collect job details, and route requests to the right technician automatically.", stats: [{ v: "2m 49s", l: "Avg call" }, { v: "92%", l: "Jobs booked" }, { v: "4.8/5", l: "Customer rating" }], tags: ["Repair Booking", "Job Scheduling", "Emergency Repairs", "Customer Support"] },
  { name: "Fencing Contractors", icon: "fa-road-barrier", kpi: "3m 22s avg call duration", title: "Convert Fencing Enquiries into Booked Site Inspections.", body: "Schedule consultations, capture property details, answer common questions, qualify fencing projects, and book on-site measurements without missing a lead.", stats: [{ v: "3m 22s", l: "Avg call" }, { v: "89%", l: "Inspections booked" }, { v: "4.9/5", l: "Customer satisfaction" }], tags: ["Site Inspections", "Quote Requests", "Property Measurements", "Project Scheduling"] },
  { name: "Pool Cleaners", icon: "fa-water-ladder", kpi: "2m 41s avg call duration", title: "Keep Your Schedule Full with Automated Booking.", body: "Book recurring pool cleaning services, answer maintenance enquiries, schedule emergency visits, and send appointment confirmations automatically.", stats: [{ v: "2m 41s", l: "Avg call" }, { v: "94%", l: "Bookings confirmed" }, { v: "4.8/5", l: "Customer rating" }], tags: ["Recurring Services", "Maintenance Booking", "Emergency Cleaning", "Appointment Confirmation"] },
];

// Industries UI meta (user mockup 2026-07-10) — list icon colors + detail photo + chat overlay lines.
// Index USECASES ke order se match karta hai. Photos AI-generated (public/images/ind-*.jpg).
const IND_META: { c: string; cb: string; photo: string; chat: [string, string] }[] = [
  { c: "var(--lime)", cb: "rgba(39,113,229,.12)", photo: "/images/ind-hvac.jpg", chat: ["Hi, my AC isn't cooling properly.", "I'm sorry to hear that. I can have a technician available today. Would you like me to check availability?"] },
  { c: "#2771E5", cb: "rgba(39,113,229,.12)", photo: "/images/ind-cleaning.jpg", chat: ["Can I book a weekly house clean?", "Absolutely — we have Thursday mornings open. Shall I set up a recurring visit?"] },
  { c: "var(--violet)", cb: "rgba(39,113,229,.14)", photo: "/images/ind-electrical.jpg", chat: ["Half my power points stopped working.", "That needs a licensed electrician. I can book one for this afternoon — does 2 PM work?"] },
  { c: "var(--lime)", cb: "rgba(39,113,229,.12)", photo: "/images/ind-plumbing.jpg", chat: ["My hot water system is leaking.", "Let's get that sorted quickly. A plumber can be there tomorrow at 9 AM — shall I book it?"] },
  { c: "#2771E5", cb: "rgba(39,113,229,.12)", photo: "/images/ind-painting.jpg", chat: ["I'd like a quote to paint my living room.", "Happy to help — I can book a free site visit this week. Does Wednesday suit you?"] },
  { c: "#2771E5", cb: "rgba(39,113,229,.14)", photo: "/images/ind-flooring.jpg", chat: ["Do you install hybrid flooring?", "We do! I can arrange a free measure and quote — what day works for you?"] },
  { c: "#2771E5", cb: "rgba(39,113,229,.14)", photo: "/images/ind-carpenter.jpg", chat: ["Can you build custom wardrobes?", "Yes — I'll book a consultation so we can discuss your design. How's Friday?"] },
  { c: "#2771E5", cb: "rgba(39,113,229,.12)", photo: "/images/ind-handyman.jpg", chat: ["My fence gate won't close properly.", "Easy fix — I can have someone out tomorrow morning. Shall I book it in?"] },
  { c: "var(--violet)", cb: "rgba(39,113,229,.14)", photo: "/images/ind-fencing.jpg", chat: ["I need a new colorbond fence quoted.", "No problem — I'll schedule a site inspection. Is Saturday morning OK?"] },
  { c: "var(--lime)", cb: "rgba(39,113,229,.12)", photo: "/images/ind-pool.jpg", chat: ["Can you service my pool before summer?", "Of course — I can book your pre-season service for next week. Which day suits?"] },
];
// Detail card ke tag chips ke icons — position se cycle
const TAG_ICS = ["fa-solid fa-bell", "fa-regular fa-calendar-check", "fa-regular fa-clock", "fa-regular fa-file-lines"];

type Line = { role: "caller" | "agent"; name: string; text: string };
// In lines ka text public/audio/demo/line-<n>.mp3 recordings se word-by-word match hona
// zaroori hai (scripts/generate-voices.mjs ka DEMO block) — text badlo to audio regenerate karo.
// Bubble timestamps — real audio line start-times se computed (line durations 4.5/7.6/1.7/6/4/5.5s + 320ms gaps).
// Audio files badlein to ye bhi recompute karo. Total: ~31s (DEMO_TOTAL).
const TIMES = ["00:00", "00:05", "00:13", "00:15", "00:21", "00:25"];
const DEMO_TOTAL = "00:31";
// See-It-In-Action player ki progress bar ke liye — DEMO_TOTAL ke seconds se sync rakho.
const DEMO_SECS = 31;
// See-It-In-Action ka asli demo video (user 2026-07-20) — youtube.com/watch?v=hPsif8ZXkps&t=8s.
const DEMO_VIDEO_ID = "hPsif8ZXkps";
const DEMO_VIDEO_START = 8; // ?t=8s — intro skip
const TRANSCRIPT: Line[] = [
  { role: "caller", name: "Olivia Brown", text: "Hi, my kitchen tap has been leaking all morning. Could someone come take a look this Friday?" },
  { role: "agent", name: "Sarah · hello22", text: "Of course — we can get a plumber out to you this Friday. What time works best? We have openings at 9 AM or 1 PM." },
  { role: "caller", name: "Olivia Brown", text: "9 AM sounds perfect." },
  { role: "agent", name: "Sarah · hello22", text: "Great — I've booked a technician for 9 AM this Friday for the leaking tap. Can I get a name for the booking?" },
  { role: "caller", name: "Olivia Brown", text: "Sure — it's Olivia Brown. That's B-R-O-W-N." },
  { role: "agent", name: "Sarah · hello22", text: "All booked, Olivia! Friday at 9 AM under Olivia Brown. You'll get a confirmation text shortly." },
];

// Product screenshots — apni software ki images yahan add/remove karein.
// File ko public/images/screenshots/ mein daalein, fir niche ek entry bana dein.
// Image replace karo to ?v= number badhao — warna browser purani cached image dikhata rehta hai.
// Card visuals ab MiniShot HTML/CSS previews hain (user mockup 2026-07-10) — src ki jagah kind.
// Purane real screenshots public/images/screenshots/ mein hi hain agar kabhi wapas chahiye hon.
type Shot = { kind: "dash" | "logs" | "brain" | "billing"; title: string; desc: string; ic: string; c: string; bg: string; pts: string[] };
const SHOTS: Shot[] = [
  { kind: "dash", title: "Call Dashboard", desc: "Monitor calls, performance, and insights in real time.", ic: "fa-solid fa-chart-column", c: "var(--lime)", bg: "rgba(39,113,229,.14)", pts: ["Answered calls & minutes at a glance", "Intent & sentiment tracking", "Daily performance trends"] },
  { kind: "logs", title: "Call Logs", desc: "Review conversations and outcomes instantly.", ic: "fa-solid fa-file-lines", c: "var(--violet)", bg: "rgba(39,113,229,.16)", pts: ["Full transcripts & recordings", "Outcome tags on every call", "Search & filter by caller"] },
  { kind: "brain", title: "AI Agent Builder", desc: "Create and customize your AI agent in minutes.", ic: "fa-solid fa-wand-magic-sparkles", c: "var(--cyan)", bg: "rgba(39,113,229,.15)", pts: ["Set greeting, services & hours", "Pick your agent's voice & style", "Changes go live instantly"] },
  { kind: "billing", title: "Plans & Billing", desc: "Track minutes, switch plans, and control auto-renew.", ic: "fa-solid fa-credit-card", c: "#2771E5", bg: "rgba(39,113,229,.14)", pts: ["Live minute usage meter", "Upgrade or switch anytime", "Full control over auto-renew"] },
];

// Platform features — horizontal cards with thumbnails (user mockup 2026-07-10).
// Images AI-generated (public/images/feat-*.jpg). Do columns: left 4, right 3 — mockup ka order.
type Plat = { ic: string; tb: string; tbd: string; tc: string; t: string; d: string; img: string; bic: string; bc: string };
const PLAT_COLS: Plat[][] = [
  [
    { ic: "fa-solid fa-comments", tb: "rgba(39,113,229,.14)", tbd: "rgba(39,113,229,.3)", tc: "var(--lime)", t: "Conversational, Not Scripted", d: "Responds to what the caller actually says and keeps track of the conversation as it goes — holding context across the whole call.", img: "/images/feat-conversational.jpg", bic: "fa-solid fa-ellipsis", bc: "var(--lime)" },
    { ic: "fa-solid fa-language", tb: "rgba(39,113,229,.14)", tbd: "rgba(39,113,229,.3)", tc: "var(--cyan)", t: "English Today — More Coming", d: "Answers in natural English now, with more languages on the roadmap.", img: "/images/feat-english.jpg", bic: "fa-solid fa-globe", bc: "#2771E5" },
    { ic: "fa-solid fa-shield-halved", tb: "rgba(39,113,229,.16)", tbd: "rgba(39,113,229,.32)", tc: "var(--violet)", t: "Your Data, Protected", d: "Encrypted in transit, secrets encrypted at rest, and never sold.", img: "/images/feat-security.jpg", bic: "fa-solid fa-shield-halved", bc: "var(--violet)" },
    { ic: "fa-solid fa-arrows-rotate", tb: "rgba(39,113,229,.14)", tbd: "rgba(39,113,229,.32)", tc: "#2771E5", t: "CRM & Calendar", d: "Connect Google Calendar and push leads to your CRM or any webhook.", img: "/images/feat-calendar.jpg", bic: "fa-regular fa-calendar", bc: "#2771E5" },
  ],
  [
    { ic: "fa-solid fa-microphone-lines", tb: "rgba(39,113,229,.16)", tbd: "rgba(39,113,229,.32)", tc: "var(--violet)", t: "Studio Voices", d: "Choose from a library of studio-grade English voices to match your brand.", img: "/images/feat-voices.jpg", bic: "fa-solid fa-wave-square", bc: "var(--violet)" },
    { ic: "fa-solid fa-wand-magic-sparkles", tb: "rgba(39,113,229,.12)", tbd: "rgba(39,113,229,.28)", tc: "var(--lime)", t: "Post-Call Automations", d: "After every call, details are captured and pushed to your inbox, CRM, and notifications automatically.", img: "/images/feat-automations.jpg", bic: "fa-solid fa-bolt", bc: "var(--lime)" },
    { ic: "fa-solid fa-chart-line", tb: "rgba(39,113,229,.14)", tbd: "rgba(39,113,229,.3)", tc: "var(--cyan)", t: "Call Analytics & Transcripts", d: "Every call transcribed, summarised, and tagged with intent and sentiment — the summary delivered by email, SMS, and WhatsApp after the call.", img: "/images/feat-analytics.jpg", bic: "fa-solid fa-chart-column", bc: "#2771E5" },
    // 4th card (2026-07-13): right column 3 cards par gap chhod raha tha — 4/4 balance.
    { ic: "fa-solid fa-headset", tb: "rgba(39,113,229,.14)", tbd: "rgba(39,113,229,.32)", tc: "#2771E5", t: "Smart Human Handoff", d: "Set your rules — urgent or complex calls transfer straight to your team, with the conversation context passed along.", img: "/images/demo-agent.jpg", bic: "fa-solid fa-user-check", bc: "#2771E5" },
  ],
];

// FAQ — edit/add questions here. `a` supports **bold** markup (rendered below).
type Faq = { q: string; a: string };
const FAQS: Faq[] = [
  { q: "What is hello22.ai?", a: "hello22.ai is a 24/7 AI voice receptionist that answers your business phone calls, captures caller details, books appointments or jobs, and sends you a call summary via email, SMS, and WhatsApp (depending on your plan) — so you never miss a lead." },
  { q: "How does the AI receptionist work?", a: "When a customer calls your assigned number, your AI receptionist answers in a natural voice, asks questions based on your business, captures the caller's details, and sends you a complete call summary as soon as the call ends." },
  { q: "Can I customise what the AI says?", a: "Yes. Go to the **AI Brain** section in your dashboard to customise your receptionist's name, greeting, business information, services, business hours, and call-handling rules. Changes take effect instantly." },
  { q: "What happens after a call ends?", a: "As soon as a call finishes, you'll receive a summary that includes the caller's name, call duration, and a transcript or summary of the conversation. Notifications are delivered via email, SMS, and WhatsApp, depending on your plan." },
  { q: "Will I receive SMS and WhatsApp notifications after every call?", a: "Yes, on eligible paid plans. To receive SMS and WhatsApp notifications, make sure your mobile number is added in **Account Settings**." },
  { q: "How does the CRM integration work?", a: "After each call, the caller's details are automatically sent to your connected CRM as a new lead. You can connect supported CRMs or configure a custom webhook from the **Connect CRM** section of your dashboard." },
  { q: "What voices are available?", a: "Choose from a range of natural-sounding AI voices with multiple accents. Free trials include a limited selection of voices, while paid plans unlock the full voice library." },
  { q: "What happens if I run out of minutes?", a: "If you use all of your included minutes, your subscription will automatically renew, and the payment method on file will be charged for the next billing cycle so your AI receptionist continues answering calls without interruption.\n\nYou can monitor your remaining minutes anytime from the **Plans & Billing** page in your dashboard.\n\n**Free Trial:** Your trial ends when you reach **30 minutes of usage** or **14 days**, whichever comes first. At that point, your selected plan will begin automatically unless you cancel before the trial ends." },
  { q: "Can I change or upgrade my plan?", a: "Yes. You can change your plan at any time from the **Plans & Billing** page in your dashboard. If you're on a free trial, your newly selected plan will start when the trial ends. If you're already on a paid subscription, you can switch to a different plan at any time." },
  { q: "Is my data secure?", a: "Yes. Your data is encrypted both in transit and at rest. We never share your call recordings, transcripts, or customer information with third parties." },
  { q: "Can I listen to call recordings?", a: "Yes. When call recording is enabled, recordings are available in the **Call Inbox** section of your dashboard." },
  { q: "How do I update my mobile number or email address?", a: "Go to **Account Settings** in your dashboard to update your mobile number, email address, or password at any time." },
];

// FAQ items ke icon tiles (user mockup 2026-07-10) — index FAQS ke order se match karta hai
const FAQ_ICS: { ic: string; c: string; bg: string }[] = [
  { ic: "fa-regular fa-comment-dots", c: "var(--lime)", bg: "rgba(39,113,229,.12)" },
  { ic: "fa-solid fa-wand-magic-sparkles", c: "var(--violet)", bg: "rgba(39,113,229,.14)" },
  { ic: "fa-solid fa-sliders", c: "#2771E5", bg: "rgba(39,113,229,.12)" },
  { ic: "fa-solid fa-phone-volume", c: "#2771E5", bg: "rgba(39,113,229,.12)" },
  { ic: "fa-regular fa-message", c: "var(--violet)", bg: "rgba(39,113,229,.14)" },
  { ic: "fa-solid fa-link", c: "#2771E5", bg: "rgba(39,113,229,.14)" },
  { ic: "fa-solid fa-microphone-lines", c: "var(--lime)", bg: "rgba(39,113,229,.12)" },
  { ic: "fa-regular fa-clock", c: "#2771E5", bg: "rgba(39,113,229,.14)" },
  { ic: "fa-solid fa-arrows-rotate", c: "var(--lime)", bg: "rgba(39,113,229,.12)" },
  { ic: "fa-solid fa-shield-halved", c: "var(--violet)", bg: "rgba(39,113,229,.14)" },
  { ic: "fa-solid fa-headphones", c: "#2771E5", bg: "rgba(39,113,229,.12)" },
  { ic: "fa-solid fa-user-pen", c: "#2771E5", bg: "rgba(39,113,229,.14)" },
];

type Cap = { icon: string; label: string; blue?: boolean; ic?: string }; // ic = icon color (reference UI: WhatsApp green etc.)
type Feat = { t: string; on: boolean };
type Plan = { name: string; price: string; icon: string; violet?: boolean; caps: Cap[]; feats: Feat[]; popular?: boolean };
// Pricing (client-final UI, 2026-07-06 raat): icon tile + chips + check/strikethrough list + tinted
// trial footer band — content: AUD 49/69/89, 200 min, 14-day trial (30 min).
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
    name: "Premium", price: "89", icon: "fa-solid fa-crown", violet: true,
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

// ROI calculator ab apne page par hai — /calculator (components/site22/CalcCard.tsx).
// Pricing section ke andar uska CTA link hai (user request 2026-07-13 v3).

// Human vs AI comparison table — orbit section ki jagah (client reference).
type CmpRow = { f: string; ic: string; h: string; a: string; chip: string };
const COMPARE: CmpRow[] = [
  { f: "Availability", ic: "fa-regular fa-clock", h: "9am–5pm, weekdays", a: "24/7, 365 days a year", chip: "Always on" },
  { f: "Sick Days & Leave", ic: "fa-solid fa-umbrella-beach", h: "Of course! They're human.", a: "Never. Always on duty.", chip: "No days off" },
  { f: "Cost", ic: "fa-solid fa-sack-dollar", h: "Salary, super, leave", a: "One simple flat rate", chip: "Predictable" },
  { f: "Setup Time", ic: "fa-solid fa-bolt", h: "Weeks of hiring & training", a: "Live in minutes", chip: "Quick & easy" },
  { f: "3 Calls at Once?", ic: "fa-solid fa-phone-volume", h: "\u201CPlease hold.\u201D", a: "Easily.", chip: "Unlimited" },
  { f: "Integration", ic: "fa-solid fa-plug", h: "Manual note-taking", a: "Connects to your tools", chip: "Seamless" },
];

// Google reviews CTA — apna Google Business review link yahan daal dein.
const GOOGLE_REVIEWS_URL = "https://www.google.com/search?q=hello22.ai+reviews";
// img optional — photo na ho to card initials avatar dikhata hai. Pehle 3 preview me, baaki "Show all" se.
type Testi = { quote: string; name: string; role: string; img?: string; stars: number };
const TESTIMONIALS: Testi[] = [
  { quote: "We were missing 15 to 20 calls a week — mostly evenings and lunch hours. Since hello22 took over, every call is answered and our bookings are up almost 40%.", name: "Dr. Melissa Tran", role: "Brightside Dental Clinic", img: "/images/portrait-melissa.jpg", stars: 4.5 },
  { quote: "I'm in showings half the day. Now every enquiry is answered instantly, and the caller's details are texted to me before I'm even out of the building.", name: "James Carter", role: "Carter Realty Group", img: "/images/portrait-james.jpg", stars: 5 },
  { quote: "The AI handles appointment calls so smoothly that most clients don't realise they weren't talking to our staff. Our front desk finally has room to breathe.", name: "Priya Sharma", role: "Sharma Immigration Services", img: "/images/portrait-priya.jpg", stars: 5 },
  { quote: "hello22 answers our after-hours emergency calls now. Last month it booked two big jobs that would have gone straight to voicemail.", name: "Mark Reynolds", role: "Reynolds Plumbing Co.", img: "/images/reviews/m1.jpg", stars: 5 },
  { quote: "Our team is on the tools all day. The AI takes every call, sorts urgent from routine, and the summary lands on WhatsApp before we're off the ladder.", name: "Sophie Nguyen", role: "SparkRight Electrical", img: "/images/reviews/f1.jpg", stars: 4.5 },
  { quote: "Quotes used to slip through whenever we missed a call. Now every enquiry is captured, and half our bookings happen while we're still on another job.", name: "David Okafor", role: "FreshNest Cleaning", img: "/images/reviews/m2.jpg", stars: 5 },
];

// "Front Desk" tabbed section (user reference 2026-07-14) — tabs + 4 feature blocks + app screenshot.
// Copy apni hai, structure reference jaisa; images public/images/screenshots se.
const OFFICE_TABS: { tab: string; img: string; imgP: string; feats: { ic: string; t: string; d: string }[] }[] = [
  {
    // Reference wale 4 features (user feedback 2026-07-14: "purana wala sahi nahi lag raha")
    tab: "Answers calls", img: "/images/screenshots/call-logs.png", imgP: "/images/screenshots/dashboard.png", feats: [
      { ic: "fa-solid fa-comment-dots", t: "Lead Capturing Pro", d: "Captures every caller's name, contact details and service needs — no opportunity is ever missed." },
      { ic: "fa-solid fa-file-lines", t: "Real-Time Call Summaries", d: "A detailed summary lands in your inbox or CRM the moment the call ends — you always know what's happening." },
      { ic: "fa-solid fa-phone-volume", t: "Efficient Call Handling", d: "Bookings, FAQs, messages — hello22 handles it all on every call, without breaking a sweat." },
      { ic: "fa-solid fa-paper-plane", t: "Smart Call Transfers", d: "Callers are routed to the right person, team or department — no confusion, no delays." },
    ],
  },
  {
    tab: "Responds to emails", img: "/images/screenshots/dashboard.png", imgP: "/images/screenshots/call-logs.png", feats: [
      { ic: "fa-solid fa-paper-plane", t: "Fast and Friendly Responses", d: "hello22 drafts replies in seconds, matched to your brand's own tone and style." },
      { ic: "fa-solid fa-pen-nib", t: "Writes Like Magic", d: "Tell hello22 what you want to say and it turns it into a polished, ready-to-send email." },
      { ic: "fa-solid fa-brain", t: "Knowledge-Based Replies", d: "Every reply draws on your business knowledge base, so answers stay accurate and informed." },
      { ic: "fa-regular fa-folder-open", t: "Attachment Library", d: "Save your common documents, forms and brochures — hello22 attaches them whenever a reply needs them." },
    ],
  },
  {
    tab: "Responds to texts", img: "/images/screenshots/call-logs.png", imgP: "/images/screenshots/ai-brain.png", feats: [
      { ic: "fa-solid fa-comment-sms", t: "Instant SMS Replies", d: "Missed-call texts and enquiries get answered within seconds." },
      { ic: "fa-solid fa-comments", t: "Two-Way Conversations", d: "hello22 chats naturally over SMS and WhatsApp to sort out the details." },
      { ic: "fa-regular fa-calendar-check", t: "Booking by Text", d: "Customers can confirm or reschedule appointments right from the chat." },
      { ic: "fa-regular fa-clock", t: "Always On", d: "Texts get answered around the clock — even after hours." },
    ],
  },
  {
    tab: "Chatbot", img: "/images/screenshots/ai-brain.png", imgP: "/images/screenshots/dashboard.png", feats: [
      { ic: "fa-solid fa-message", t: "Website Chat Widget", d: "Answers visitor questions live on your website, 24/7." },
      { ic: "fa-solid fa-brain", t: "Trained on Your Business", d: "Uses the same AI Brain as your phone assistant — one source of truth." },
      { ic: "fa-solid fa-user-plus", t: "Captures Enquiries", d: "Visitor details and questions are saved as leads automatically." },
      { ic: "fa-solid fa-arrow-right-arrow-left", t: "Hands Off to You", d: "Complex chats can be passed to your team with full context." },
    ],
  },
  {
    tab: "Jobs", img: "/images/screenshots/dashboard.png", imgP: "/images/screenshots/ai-brain.png", feats: [
      { ic: "fa-solid fa-briefcase", t: "Calls Become Jobs", d: "Enquiries turn into scheduled jobs with every detail captured." },
      { ic: "fa-solid fa-file-invoice-dollar", t: "Quotes & Estimates", d: "Collects the info you need to quote before you even call back." },
      { ic: "fa-solid fa-list-check", t: "Job Status Updates", d: "Customers can check on their booking without tying up your team." },
      { ic: "fa-solid fa-bell", t: "Team Notifications", d: "The right person is notified the moment a new job comes in." },
    ],
  },
  {
    tab: "Customer CRM", img: "/images/screenshots/call-logs.png", imgP: "/images/screenshots/dashboard.png", feats: [
      { ic: "fa-solid fa-address-book", t: "Every Customer Logged", d: "Callers, leads and their history live together in one place." },
      { ic: "fa-solid fa-arrows-rotate", t: "Automatic Sync", d: "Details flow into your connected CRM after every conversation." },
      { ic: "fa-solid fa-clock-rotate-left", t: "Full Interaction History", d: "Calls, texts and emails tracked against each customer record." },
      { ic: "fa-solid fa-phone-flip", t: "Smart Follow-Ups", d: "Know exactly who to call back — and when." },
    ],
  },
];

// Hero live-call video (user request 2026-07-16 v2: "audio lga or lipsync karo"; commercial version
// try hui thi par user ne wapas ye mangi — "maza nahi aaya, pehle wala hi kardo") — ek composed video
// (hero-live-call.mp4) jisme dono sides lipsync ke saath TRANSCRIPT ki recorded audio bolte hain.
// Bubbles video ke timeupdate se sync hote hain. Segment starts = compose-call.js (GAP .35s) + audio
// durations (4.49/7.65/1.70/6.09/4.02/5.56s). Video regenerate karo to ye recompute karo.
const HERO_SEGS = [0, 4.84, 12.84, 14.89, 21.33, 25.7];
const HERO_TOTAL = 31.61;

// Human VS AI live-call animation (user reference 2026-07-14) — bubbles baari-baari se
// speaker ki side par aate hain; loop hota rehta hai.
const VS_SCRIPT: { role: "caller" | "ai"; text: string }[] = [
  { role: "caller", text: "Hi, I'd like to book an appointment this week." },
  { role: "ai", text: "Of course! We have Thursday 10 AM or Friday 2 PM — which suits you better?" },
  { role: "caller", text: "Friday 2 PM works for me." },
  { role: "ai", text: "Perfect — you're booked for Friday, 2 PM. A confirmation text is on its way!" },
];

// Carousel reviews (user feedback 2026-07-14: "review add ni kiye") — reference ke 3 + upar wale 6 real reviews.
const TESTI2: Testi[] = [
  { quote: "Hello has completely transformed how we handle calls. We never miss a lead now!", name: "Cameron Williamson", role: "Real Estate Agent", img: "/images/demo-caller.jpg", stars: 5 },
  { quote: "The AI voice assistant is amazing. Our appointments increased by 30%!", name: "Esther Howard", role: "Clinic Manager", img: "/images/customer-on-call.jpg", stars: 5 },
  { quote: "Easy to use, powerful, and the support team is fantastic!", name: "Brooklyn Simmons", role: "E-commerce Store Owner", img: "/images/demo-agent.jpg", stars: 5 },
  ...TESTIMONIALS,
  // 3 aur reviews (user request 2026-07-14: "or review add kro") — 12 total = desktop par 4 pages
  { quote: "Setup took minutes and the voice sounds incredibly natural. Our patients love how easy booking has become.", name: "Amelia Clarke", role: "Lakeside Physio", img: "/images/reviews/f2.jpg", stars: 5 },
  { quote: "We run a small law office and every enquiry matters. hello22 captures each caller's details perfectly before we ring back.", name: "Daniel Mercer", role: "Mercer Legal", img: "/images/reviews/m3.jpg", stars: 5 },
  { quote: "Our online store gets calls at all hours. hello22 answers every single one and the summaries keep the whole team in sync.", name: "Nina Patel", role: "HomeStyle Living", img: "/images/reviews/f3.jpg", stars: 4.5 },
];

// Do naye Murf-style sections (user screenshots 2026-07-20) — copy hello22 ke liye adapt ki gayi
// hai (multilingual/200-voices jaise overclaims nahi). Icon tiles brand gradient (GRAD) use karte hain.
type RFeat = { ic: string; t: string; d: string };
const RECEPTION_FEATS: RFeat[] = [
  { ic: "fa-solid fa-plug", t: "Integrates With Existing Systems", d: "Connect hello22's AI receptionist with your CRM, calendar, existing phone system, and workflow automations. Your AI receptionist fits into your existing workflow instead of forcing a new one." },
  { ic: "fa-solid fa-microphone-lines", t: "Natural Voice & Real Conversations", d: "Choose from a library of studio-grade AI voices to match your brand. Your receptionist speaks natural English, understands real-world accents, and sounds like a human front desk." },
  { ic: "fa-solid fa-bolt", t: "Built to Scale", d: "Whether you receive 10 or 10,000 calls during peak hours, hello22 supports high volumes with low latency, fallback flows, and elastic capacity — scale call volumes without scaling cost." },
  { ic: "fa-solid fa-sliders", t: "Edge Cases Handling", d: "The challenge isn't the first question — it's handling changes mid-conversation. hello22 retains context across turns, handles corrections naturally, and can transfer calls to your team with full conversation context." },
  { ic: "fa-solid fa-headset", t: "Purpose-Built Receptionist", d: "Get an AI-native answering service tuned to your needs, not a VOIP platform that retrofitted AI onto an IVR. We build AI-first agents that match human call quality in real-world performance." },
  { ic: "fa-solid fa-layer-group", t: "End-to-End Setup", d: "We design call flows, customise scripts, configure routing, connect your systems, test real call scenarios, and prepare your AI receptionist before launch." },
];
const FRONTDESK_FEATS: RFeat[] = [
  { ic: "fa-regular fa-calendar-check", t: "Appointment Booking", d: "Let callers schedule, reschedule, or cancel appointments over the phone. hello22 checks availability, captures details, confirms the booking, and sends confirmation via SMS, email or WhatsApp." },
  { ic: "fa-solid fa-route", t: "Call Routing", d: "Route callers to the right person, team, or department whenever human intervention is required. Replace phone trees and IVR menus with natural conversations that get customers to the right place faster." },
  { ic: "fa-solid fa-user-check", t: "Lead Qualification", d: "Your AI receptionist asks the right intake questions, captures caller details, identifies buying intent, and sends qualified leads to your CRM or sales team with a clean call summary." },
  { ic: "fa-regular fa-comment-dots", t: "FAQ Handling", d: "Answer frequently asked questions about pricing, hours, locations, services, policies, and availability instantly. Address customer concerns round the clock." },
  { ic: "fa-solid fa-phone-volume", t: "24/7 Call Answering Service", d: "Small service businesses lose 30–40% of potential clients to missed calls. hello22 handles multiple calls simultaneously, addresses customer enquiries, and captures leads 24/7." },
  { ic: "fa-solid fa-chart-column", t: "Custom Analytics", d: "From overall call quality metrics to detailed query-level analytics — hello22 logs every call, generates call summaries, and shares call recordings for review and compliance checks." },
];

const CSS = `
@keyframes h22marq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes h22pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.3;transform:scale(.55)}}
@keyframes h22eq{0%,100%{transform:scaleY(.28)}50%{transform:scaleY(1)}}
@keyframes h22float{0%,100%{transform:translate(0,0)}50%{transform:translate(0,-22px)}}
@keyframes h22floatSm{0%,100%{transform:translate(0,0)}50%{transform:translate(0,-9px)}}
@keyframes h22ring{0%{transform:scale(.7);opacity:.55}100%{transform:scale(2.1);opacity:0}}
@keyframes h22greet{0%{opacity:0;transform:translateY(22px) rotateX(-55deg);filter:blur(6px)}100%{opacity:1;transform:none;filter:blur(0)}}
@keyframes h22drift{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(34px,-28px) scale(1.07)}66%{transform:translate(-26px,20px) scale(.95)}}
@keyframes h22glowpulse{0%,100%{opacity:.65;transform:translateX(-50%) scale(1)}50%{opacity:1;transform:translateX(-50%) scale(1.14)}}
@keyframes h22popIn{from{opacity:0;transform:scale(.86) translateY(16px)}to{opacity:1;transform:none}}
@keyframes h22fadeIn{from{opacity:0}to{opacity:1}}
.h22.rv [data-rv]{opacity:0;transform:translateY(34px) scale(.985);transition:opacity .7s cubic-bezier(.2,.7,.2,1),transform .75s cubic-bezier(.2,.7,.2,1)}
.h22.rv [data-rv="left"]{transform:translateX(-44px) scale(.99)}
.h22.rv [data-rv="right"]{transform:translateX(44px) scale(.99)}
.h22.rv [data-rv].in{opacity:1;transform:none}
@keyframes h22rise{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
@keyframes h22orbit{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes h22orbitR{from{transform:rotate(0)}to{transform:rotate(-360deg)}}
@keyframes h22bubbleIn{from{opacity:0;transform:translateY(12px) scale(.92)}to{opacity:1;transform:none}}
.h22 .hin{animation:h22rise .7s cubic-bezier(.2,.7,.2,1) both}
.h22 a.nl{color:var(--tx3);text-decoration:none}.h22 a.nl:hover{color:var(--tx)}
.h22 .lift{transition:transform .3s cubic-bezier(.2,.7,.2,1),box-shadow .3s ease,border-color .3s;box-shadow:0 1px 2px rgba(6,75,183,.04),0 10px 30px -20px rgba(6,75,183,.16)}
.h22 .btnp{transition:transform .18s ease,box-shadow .25s ease}
.h22 .btnp:active{transform:translateY(1px) scale(.98)}
@media(max-width:1080px){.h22 .price-note{display:none!important}}
@media(hover:hover){
 .h22 .lift:hover{transform:translateY(-7px);box-shadow:0 28px 60px -28px rgba(6,75,183,.30),0 0 0 1px rgba(39,113,229,.16)}
 .h22 .btnp:hover{transform:translateY(-2px)}
}
@media(hover:none){
 .h22 .lift:active{transform:scale(.985)}
}
.h22 ::selection{background:rgba(39,113,229,.4);color:#fff}
.h22 a:focus-visible,.h22 button:focus-visible{outline:2px solid var(--lime);outline-offset:3px;border-radius:10px}
.h22 .snap-x::-webkit-scrollbar{display:none}
.h22 .nav-burger{display:none}
/* Nav dropdowns + announcement bar (user screenshot 2026-07-14) — pure CSS hover/focus-within */
.h22 .nav-dd-btn{background:none;border:none;cursor:pointer;font:inherit;color:var(--tx3);display:inline-flex;align-items:center;gap:7px;padding:0}
.h22 .nav-dd-btn i{font-size:10px;transition:transform .25s ease}
.h22 .nav-dd:hover .nav-dd-btn,.h22 .nav-dd:focus-within .nav-dd-btn{color:var(--tx)}
.h22 .nav-dd:hover .nav-dd-btn i,.h22 .nav-dd:focus-within .nav-dd-btn i{transform:rotate(180deg)}
.h22 .nav-dd::after{content:"";position:absolute;top:100%;left:-16px;right:-16px;height:18px}
.h22 .nav-dd-menu{position:absolute;top:calc(100% + 16px);left:50%;transform:translateX(-50%) translateY(8px);min-width:212px;background:var(--nav-bg2);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid var(--w10);border-radius:16px;padding:8px;box-shadow:0 28px 56px -24px var(--sh1);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .22s ease,transform .22s ease,visibility .22s;z-index:60}
.h22 .nav-dd:hover .nav-dd-menu,.h22 .nav-dd:focus-within .nav-dd-menu{opacity:1;visibility:visible;pointer-events:auto;transform:translateX(-50%) translateY(0)}
.h22 .nav-dd-menu a{display:block;padding:10px 14px;border-radius:10px;color:var(--tx2);text-decoration:none;font-size:17px;font-weight:600;white-space:nowrap}
.h22 .nav-dd-menu a:hover{background:var(--w06);color:var(--blue-ink)}
/* Country rows — flag + naam, aur jinka page abhi nahi bana un par "Soon" chip (non-clickable) */
.h22 .ctry-menu{min-width:252px}
.h22 .ctry{display:flex;align-items:center;gap:11px;padding:10px 14px;border-radius:10px;font-size:16px;font-weight:600;white-space:nowrap}
.h22 .nav-dd-menu a.ctry{display:flex}
.h22 .ctry img{width:21px;height:15px;object-fit:cover;border-radius:3px;flex-shrink:0;box-shadow:0 0 0 1px var(--w10)}
.h22 span.ctry{color:var(--dim);cursor:default}
.h22 .ctry-soon{margin-left:auto;font-family:${SUB};font-size:9.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--dim);border:1px solid var(--w10);border-radius:999px;padding:3px 7px}
/* mobile menu ke dropdown children — pehle ye inline styles the, ab NavChildRow shared hai */
.h22 .nav-mob-grp a,.h22 .nav-mob-grp span{display:flex;align-items:center;gap:11px;color:var(--tx2);text-decoration:none;font-size:16px;font-weight:600;padding:11px 4px}
.h22 .nav-mob-grp span.ctry{color:var(--dim)}
.h22 .nav-mob-grp img{width:21px;height:15px;object-fit:cover;border-radius:3px;flex-shrink:0;box-shadow:0 0 0 1px var(--w10)}
@media(max-width:1180px){.h22 .topbar-side{display:none!important}}
@media(max-width:1080px){.h22 .nav-demo{display:none!important}}
@media(max-width:680px){.h22 .topbar-mid{display:none!important}}
/* Challenges + AI Employee section (user screenshot 2026-07-14, ditto) */
@media(max-width:1200px){
 .h22 .chal-grid{grid-template-columns:minmax(0,1fr)!important;gap:64px!important}
 .h22 .chal-cards{max-width:640px}
}
@media(max-width:920px){.h22 .meet-grid{grid-template-columns:minmax(0,1fr)!important}}
@media(max-width:560px){.h22 .meet-checks{grid-template-columns:minmax(0,1fr)!important}}
@media(max-width:680px){
 .h22 .chal-cards{grid-template-columns:minmax(0,1fr)!important}
 .h22 .meet-bot{transform:scale(.92);transform-origin:top center}
}
/* Why-choose cards + See-it-in-action player (hero ke neeche, user screenshot 2026-07-16) */
@media(max-width:1080px){
 .h22 .why-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .h22 .action-grid{grid-template-columns:minmax(0,1fr)!important;gap:38px!important}
}
@media(max-width:560px){
 .h22 .why-grid{grid-template-columns:minmax(0,1fr)!important}
 .h22 .action-checks{grid-template-columns:minmax(0,1fr)!important}
}
/* Murf-style 6-card grids (user screenshots 2026-07-20) */
@media(max-width:1080px){.h22 .mfeat-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media(max-width:680px){.h22 .mfeat-grid{grid-template-columns:minmax(0,1fr)!important}}
/* Industries photo-card grid (user mockup 2026-07-16) */
@media(max-width:1240px){.h22 .ind2-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
@media(max-width:760px){.h22 .ind2-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media(max-width:480px){.h22 .ind2-grid{grid-template-columns:minmax(0,1fr)!important}}
/* Affordable comparison strip (pricing ke upar, user mockup 2026-07-16 v2) */
@media(max-width:1200px){
 .h22 .afford-grid{grid-template-columns:minmax(0,1fr)!important;gap:34px!important}
 .h22 .afford-aus{max-width:400px;margin:0 auto}
}
@media(max-width:680px){
 .h22 .afford-wrap{flex-direction:column;align-items:stretch!important;gap:18px!important}
 .h22 .afford-pop{margin:0!important;padding-bottom:0!important}
}
/* How It Works / Powerful Features / One Dashboard (user screenshot 2026-07-14, ditto) */
@media(max-width:920px){
 .h22 .hiw4-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:28px!important}
}
@media(max-width:560px){.h22 .hiw4-grid{grid-template-columns:minmax(0,1fr)!important}}
@media(max-width:1240px){.h22 .pf-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
@media(max-width:680px){.h22 .pf-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media(max-width:1200px){.h22 .dash2-grid{grid-template-columns:minmax(0,1fr)!important;gap:36px!important}}
@media(max-width:920px){.h22 .res4-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}.h22 .testi3-grid{grid-template-columns:minmax(0,1fr)!important}}
/* Testimonials reference UI (2026-07-14) — chhoti screen par left Google-rating column upar stack */
@media(max-width:1080px){.h22 .testi5-grid{grid-template-columns:minmax(0,1fr)!important;gap:36px!important}}
/* Human VS AI live-call section (2026-07-14) — mobile par stack, bubbles andar simat jaate hain */
@media(max-width:920px){
 .h22 .vs-grid{grid-template-columns:minmax(0,1fr)!important;gap:44px!important}
 .h22 .vs-side{justify-self:center!important}
 .h22 .vs-side>div[style*="aspect"]{max-width:320px;margin:0 auto}
}
@media(max-width:560px){
 .h22 .vs-side [style*="max-width: 260px"],.h22 .vs-side [style*="max-width: 280px"]{max-width:210px!important}
}
/* Front Desk tabbed section (2026-07-14) */
.h22 .office-tabs button+button{border-left:1px solid var(--w08)}
@media(max-width:1080px){.h22 .office-grid{grid-template-columns:minmax(0,1fr)!important;gap:34px!important}}
@media(max-width:680px){.h22 .office-phone{display:none!important}}
@media(max-width:560px){
 .h22 .office-feats{grid-template-columns:minmax(0,1fr)!important}
 .h22 .office-tabs{border-radius:16px}
 .h22 .office-tabs button+button{border-left:none}
}
@media(max-width:480px){.h22 .res4-grid{grid-template-columns:minmax(0,1fr)!important}}
/* Pricing + FAQ / CTA band / dark footer (user screenshot 2026-07-14, ditto) */
.h22 .plan2-card{cursor:pointer;transition:transform .3s cubic-bezier(.2,.7,.2,1),box-shadow .3s ease,border-color .3s ease,background .3s ease}
@media(hover:hover){
 .h22 .plan2-card:hover{transform:translateY(-6px);border-color:rgba(39,113,229,.6);box-shadow:0 28px 56px -30px rgba(39,113,229,.5)}
}
@media(hover:none){.h22 .plan2-card:active{transform:scale(.985)}}
.h22 .faq2-item{border-bottom:1px solid var(--w07)}
.h22 .faq2-item:last-child{border-bottom:none}
.h22 .faq2-item summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 2px}
.h22 .faq2-item summary::-webkit-details-marker{display:none}
.h22 .faq2-item summary i{font-size:10px;color:var(--mut2);transition:transform .25s ease;flex-shrink:0}
.h22 .faq2-item[open] summary i{transform:rotate(180deg)}
@media(max-width:1240px){.h22 .price2-grid{grid-template-columns:minmax(0,1fr)!important}}
@media(max-width:920px){
 .h22 .price2-cards{grid-template-columns:minmax(0,1fr)!important;max-width:440px;margin:0 auto}
 .h22 .cta2-text{padding-left:0!important;text-align:center}
}
@media(max-width:1080px){.h22 .foot2-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media(max-width:560px){.h22 .foot2-grid{grid-template-columns:minmax(0,1fr)!important}}
@media(max-width:680px){
 .h22 .dash2-side{display:none!important}
 .h22 .dash2-stats{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .h22 .dash2-body{grid-template-columns:minmax(0,1fr)!important}
}
/* Hero dashboard mockup (user screenshot 2026-07-14) — tang jagah par sidebar/columns collapse */
@media(max-width:1200px) and (min-width:921px){.h22 .dash-side{display:none!important}}
@media(max-width:640px){
 .h22 .dash-side{display:none!important}
 .h22 .dash-stats{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .h22 .dash-body{grid-template-columns:minmax(0,1fr)!important}
}
.h22 img{max-width:100%}
/* Section panels (2026-07-20, murf.ai reference): full-bleed strips ki jagah inset rounded
   gradient panels — beech mein page-bg ki spacing dikhti hai, har panel ka wash alag. */
.h22 section.sec-alt::before,.h22 section.sec-tint::before,.h22 section.sec-rose::before{content:"";position:absolute;top:0;bottom:0;left:50%;transform:translateX(-50%);width:100vw;background-image:radial-gradient(rgba(39,113,229,.05) 1.1px,transparent 1.2px),radial-gradient(72% 60% at 50% 2%,rgba(39,113,229,.10),transparent 74%),var(--sec-alt);background-size:26px 26px,100% 100%,100% 100%;background-position:0 0,center,center;border:none;border-radius:0;z-index:-1;pointer-events:none}
.h22 section.sec-tint::before{background:var(--sec-tint)}
.h22 section.sec-rose::before{background:var(--sec-rose)}
@media(max-width:680px){.h22 section.sec-alt::before,.h22 section.sec-tint::before,.h22 section.sec-rose::before{width:100vw;border-radius:0;top:0;bottom:0}}
/* ===== Premium two-blue texture & depth (user request 2026-07-21) ===== */
/* Hero: soft radial glow behind content + abstract wave in the top corner */
.h22 #top::before{content:"";position:absolute;top:-60px;left:50%;transform:translateX(-50%);width:1120px;max-width:118vw;height:600px;z-index:-1;pointer-events:none;background:radial-gradient(ellipse 60% 50% at 50% 32%,rgba(39,113,229,.12),rgba(39,113,229,.04) 52%,transparent 72%)}
.h22 #top::after{content:"";position:absolute;right:0;top:0;width:360px;height:300px;max-width:42vw;z-index:-1;pointer-events:none;opacity:.55;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cg fill='none' stroke='%232771E5' stroke-opacity='.14' stroke-width='1.4'%3E%3Cpath d='M-20 40 C40 10 90 70 210 30'/%3E%3Cpath d='M-20 70 C40 40 90 100 210 60'/%3E%3Cpath d='M-20 100 C40 70 90 130 210 90'/%3E%3Cpath d='M-20 130 C40 100 90 160 210 120'/%3E%3C/g%3E%3C/svg%3E") no-repeat right top/contain}
/* Footer: clean uniform black — glow hataya (user request); sirf ek bahut subtle wave texture. */
.h22 footer::after{content:"";position:absolute;left:0;right:0;bottom:0;height:260px;z-index:0;pointer-events:none;opacity:.35;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 240' preserveAspectRatio='none'%3E%3Cg fill='none' stroke='%23ffffff' stroke-opacity='.05' stroke-width='1.5'%3E%3Cpath d='M0 70 C300 30 600 110 1200 50'/%3E%3Cpath d='M0 120 C300 80 600 160 1200 100'/%3E%3Cpath d='M0 170 C300 130 600 210 1200 150'/%3E%3C/g%3E%3C/svg%3E") no-repeat center bottom/cover}
.h22 footer>*{position:relative;z-index:1}
/* Floating CTA banner (user spec 2026-07-21) — desktop 3-col; tablet/mobile stack. */
.h22 .cta-float>.cta2-text,.h22 .cta-float>.cta-btns{position:relative;z-index:1}
@media(max-width:960px){
 .h22 .cta-float{flex-direction:column;text-align:center;gap:26px!important;padding:44px 40px!important}
 .h22 .cta-float .cta-wave-graphic{display:none}
 .h22 .cta-float .cta-btns{justify-content:center;width:100%}
}
@media(max-width:520px){
 .h22 .cta-float{padding:36px 24px!important}
 .h22 .cta-float .cta-btns{flex-direction:column}
 .h22 .cta-float .cta-btns a{width:100%}
}
/* Body paragraphs (user request 2026-07-20): 16px Inter sitewide — zyada-specific mobile
   overrides apni jagah kaam karte rehte hain. */
.h22 p{font-family:var(--font-inter),'Inter','Inter Tight',Arial,sans-serif;font-size:16px!important}
.h22 .cmp-ai{background:rgba(39,113,229,.07);border-left:1px solid rgba(39,113,229,.16)}
@media(hover:hover){.h22 .cmp-row:not(.cmp-head):hover{background:var(--w04)}}
.h22 .plat-stats>div+div{border-left:1px solid var(--w08);padding-left:18px}
.h22{-webkit-text-size-adjust:100%;text-size-adjust:100%;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
.h22 h1,.h22 h2,.h22 h3{text-wrap:balance}
.h22 .footer-grid a{padding:3px 0}
.h22 footer{padding-bottom:env(safe-area-inset-bottom)}
/* Mobile menu = fixed panel jo header ke neeche se viewport ke bottom tak jata hai.
   Pehle ye normal flow me tha with max-height:calc(100dvh - 114px) — header ki asli height
   scrolled state par badalti hai, isliye Country group neeche kat jata tha aur .94/.97 opacity
   ke peeche page ka content jhalakta tha (user screenshots 2026-07-23).
   --navtop inline style se aata hai: announcement bar collapse hone par header chhota hota hai. */
.h22 .nav-mobile{position:fixed;left:0;right:0;top:var(--navtop,118px);bottom:0;z-index:60;background:var(--bg);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:8px 18px calc(26px + env(safe-area-inset-bottom))!important}
/* flex column me children default flex-shrink:1 lekar apni height gira dete hain — content
   squash ho jata tha aur touch scroll kahin ja hi nahi raha tha. Natural height zaroori hai. */
.h22 .nav-mobile>*{flex-shrink:0}
/* (bottom fade overlay hata diya — aakhri CTA buttons ko dhundhla kar raha tha) */
.h22 .ind-list::-webkit-scrollbar{display:none}
.h22 .wave>span{min-width:0}
.h22 .demo-head button{white-space:nowrap}
.h22 .bubble{max-width:min(78%,640px)!important}
.h22 .hero-feat{border-right:1px solid var(--w09)}
.h22 .hero-feat:last-child{border-right:none;padding-right:0}
.h22 .testi-grid{display:grid;grid-template-columns:minmax(270px,330px) minmax(0,1fr);gap:18px;margin-top:42px}
@media(max-width:1240px){.h22 .testi-grid{grid-template-columns:minmax(0,1fr)}}
@media(min-width:1441px){
 .h22 section,.h22 .nav-bar{padding-left:48px!important;padding-right:48px!important}
 .h22 .footer-grid,.h22 .footer-bottom{padding-left:48px!important;padding-right:48px!important}
 .h22 .voices-grid{grid-template-columns:repeat(6,minmax(0,1fr))!important}
 .h22 .hero-grid{grid-template-columns:1.15fr minmax(0,680px)!important;gap:80px!important}
 .h22 .demo-grid{grid-template-columns:minmax(0,1fr) 400px!important}
 .h22 #industries .uc-grid{grid-template-columns:360px minmax(0,1120px)!important}
 .h22 .cta-grid{grid-template-columns:1.1fr minmax(0,680px)!important;gap:80px!important}
 .h22 .feat-grid,.h22 .uc-grid,.h22 .shots-grid,.h22 .price-grid,.h22 .testi-grid{gap:22px!important}
}
@media(min-width:921px){.h22 .nav-mobile{display:none!important}}
@media(max-width:1280px){
 .h22 .nav-logo{height:40px!important}
}
@media(max-width:1080px){
 .h22 .voices-grid,.h22 .shots-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .h22 .nav-logo{height:32px!important}
 .h22 .nav-links{gap:18px!important;font-size:14px!important}
}
@media(max-width:920px){
 .h22 .nav-links{display:none!important}
 .h22 .nav-burger{display:inline-flex!important}
 .h22 .demo-header-grid{grid-template-columns:minmax(0,1fr)!important}
 .h22 .demo-illus,.h22 .prod-illus{display:none!important}
 .h22 .plat-cols{grid-template-columns:minmax(0,1fr)!important}
 .h22 .hiw-arrow{display:none!important}
 .h22 .uc-detail{grid-template-columns:minmax(0,1fr)!important}
 .h22 .uc-photo{min-height:240px!important}
 .h22 .cmp-squig{display:none!important}
 .h22 .nav-logo{height:44px!important}
 .h22 .hero-grid,.h22 .demo-grid,.h22 .uc-grid,.h22 .price-grid,.h22 .cta-grid,.h22 .cmp-grid,.h22 .why-grid{grid-template-columns:minmax(0,1fr)!important}
 .h22 .cmp-grid{gap:28px!important}
 .h22 .feat-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .h22 .feat-grid>div{grid-column:auto!important}
 .h22 .tcol{grid-column:span 2!important}
 .h22 .footer-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .h22 .price-grid{max-width:520px}
 .h22 .plan-caps{min-height:0!important}
 .h22 .ind-list{flex-direction:row!important;overflow-x:auto;padding-bottom:10px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
 .h22 .ind-btn{flex:0 0 auto;width:auto!important;white-space:nowrap;padding:11px 16px!important;background:var(--surface)!important;border:1px solid var(--w10)!important}
 .h22 .ind-btn[data-active="true"]{background:rgba(39,113,229,.16)!important;border-color:rgba(39,113,229,.5)!important;color:var(--tx)!important}
 .h22 .ind-num,.h22 .ind-arrow{display:none!important}
 .h22 section{padding-top:44px!important;padding-bottom:88px!important}
 .h22 #top{padding-top:52px!important;padding-bottom:44px!important}
 .h22 #demo{padding-top:56px!important}
 .h22 section.full-bleed{padding:48px 0 32px!important}
 .h22 .faq-cols{grid-template-columns:minmax(0,1fr)!important}
 .h22 .plat-stats{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .h22 .plat-stats>div+div{border-left:none;padding-left:0}
}
@media(max-width:680px){
 .h22 .voices-grid,.h22 .feat-grid,.h22 .tcol{grid-template-columns:minmax(0,1fr)!important}
 .h22 section{padding-left:18px!important;padding-right:18px!important;padding-top:36px!important;padding-bottom:68px!important}
 .h22 #top{padding-top:42px!important;padding-bottom:36px!important}
 .h22 #demo{padding-top:48px!important}
 .h22 section.full-bleed{padding:38px 0 22px!important}
 .h22.rv [data-rv]{transform:translateY(16px) scale(1)}
 .h22.rv [data-rv="left"],.h22.rv [data-rv="right"]{transform:translateY(16px) scale(1)}
 .h22 section>p[data-rv],.h22 section>div[data-rv]>p{font-size:15.5px!important;line-height:1.6!important;margin-top:12px!important}
 .h22 section h2{line-height:1.12!important}
 .h22 .hero-sub{font-size:15.5px!important;margin-top:16px!important}
 .h22 .hero-checks{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:14px!important;margin-top:24px!important}
 .h22 .hero-feat{border-right:none!important;padding-right:0!important}
 .h22 .wave{gap:2px!important;padding:0!important}
 .h22 .float-card{animation:h22floatSm 8s ease-in-out infinite!important}
 .h22 .voices-grid,.h22 .feat-grid,.h22 .uc-grid,.h22 .price-grid,.h22 .demo-grid,.h22 .faq-list{margin-top:24px!important}
 .h22 .snap-x{display:grid!important;grid-template-columns:none!important;grid-auto-flow:column;grid-auto-columns:84%;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-left:18px;gap:12px!important;margin:24px -18px 0!important;padding:4px 18px 14px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
 .h22 .snap-x>*{scroll-snap-align:start}
 .h22 .stat4{gap:10px!important;margin-top:24px!important;grid-template-columns:minmax(0,1fr)!important}
 .h22 .stat4>div{display:grid!important;grid-template-columns:44px minmax(0,1fr);column-gap:14px;row-gap:2px;text-align:left;padding:14px 16px!important;align-items:center}
 .h22 .stat4>div>div:first-child{margin:0!important;width:44px!important;height:44px!important}
 .h22 .stat4>div>div:nth-child(2){margin:0!important;font-size:16px!important}
 .h22 .stat4>div>p{grid-column:2;margin:0!important;font-size:13px!important}
 .h22 .stat4>div>.why-pill{grid-column:2;justify-self:start;margin-top:6px!important}
 .h22 .why-deco{display:none!important}
 .h22 .plat-card{padding:20px 18px!important}
 .h22 .plat-thumb{width:100%!important;height:160px!important}
 .h22 footer{padding-left:18px!important;padding-right:18px!important}
 .h22 .footer-grid{padding:32px 18px 28px!important}
 .h22 .footer-bottom{padding:16px 18px!important}
 .h22 .band-pad{padding:32px 18px!important}
 .h22 .cta-pad{padding:34px 18px!important}
 .h22 .form-card{padding:20px 16px!important}
 .h22 .uc-card{padding:26px 20px!important;min-height:0!important}
 .h22 input,.h22 select,.h22 textarea{font-size:16px!important}
 .h22 .bubble{max-width:90%!important}
 .h22 .demo-head{padding:14px 16px!important}
 .h22 .faq-q{padding:16px!important}
 .h22 .faq-a{padding:0 16px 18px!important}
 .h22 .cmp-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}
 .h22 .cmp-fh{display:none!important}
 .h22 .cmp-row>div{padding:11px 12px!important}
 .h22 .cmp-row>div.cmp-f{grid-column:1 / -1;padding:12px 14px 2px!important}
 .h22 .testi-grid{grid-template-columns:minmax(0,1fr);gap:14px;margin-top:26px}
}
@media(max-width:560px){
 .h22 .footer-grid{grid-template-columns:minmax(0,1fr)!important;gap:28px!important}
 .h22 .plat-stats{grid-template-columns:minmax(0,1fr)!important}
}
@media(max-width:480px){
 .h22 .nav-bar{padding:0 16px!important;height:64px!important}
 .h22 .nav-cta{padding:9px 13px!important;font-size:13px!important}
 .h22 .nav-logo{height:32px!important}
 .h22 .theme-toggle{width:36px!important;height:36px!important;font-size:13px!important}
 .h22 .hero-h1{font-size:clamp(30px,9vw,40px)!important}
 .h22 .hero-ctas a{width:100%;display:inline-flex;align-items:center;justify-content:center;text-align:center;box-sizing:border-box}
 .h22 .form-row{grid-template-columns:minmax(0,1fr)!important}
}
@media(max-width:390px){
 .h22 .nav-logo{height:28px!important}
 .h22 .nav-cta{padding:8px 11px!important}
}
@media(max-height:520px) and (orientation:landscape){
 .h22 #top{padding-top:34px!important;padding-bottom:24px!important}
 .h22 .hero-h1{font-size:clamp(28px,5vw,38px)!important}
}
@media(prefers-reduced-motion:reduce){
 .h22 *,.h22 *::before,.h22 *::after{animation:none!important;transition:none!important}
 .h22 [data-rv]{opacity:1!important;transform:none!important}
 html{scroll-behavior:auto}
}
`;

// CTA buttons: simple plain text (client 2026-07-06) — koi Conthrax/first-word emphasis nahi.
// Dropdown ki ek row. Country items par flag aata hai; jinka page abhi nahi bana (`soon`)
// wo <span> hai — link nahi, taaki click par 404 na mile.
function NavChildRow({ c, onNav }: { c: NavChild; onNav?: () => void }) {
  const inner = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {c.flag && <img src={c.flag} alt="" width={21} height={15} loading="lazy" />}
      {c.n}
      {c.soon && <span className="ctry-soon">Soon</span>}
    </>
  );
  if (!c.h) return <span className={c.flag ? "ctry" : undefined}>{inner}</span>;
  return <a className={c.flag ? "ctry" : undefined} href={c.h} onClick={onNav}>{inner}</a>;
}

function BtnTxt({ t }: { t: string }) {
  return <span>{t}</span>;
}

// Stat number count-up (user request 2026-07-14: "animated text") — viewport mein aate hi 0 se target tak.
function CountUp({ end, suffix, duration = 1400 }: { end: number; suffix: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [val, setVal] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setVal(end); return; }
    const io = new IntersectionObserver(
      (ents) => {
        ents.forEach((e) => {
          if (e.isIntersecting && !started.current) {
            started.current = true;
            const t0 = performance.now();
            const tick = (t: number) => {
              const p = Math.min(1, (t - t0) / duration);
              const eased = 1 - Math.pow(1 - p, 3);
              setVal(Math.round(end * eased));
              if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
            io.disconnect();
          }
        });
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [end, duration]);
  return <span ref={ref}>{val}{suffix}</span>;
}

// Review card avatar — photo ho to photo, warna initials circle (Mark/Sophie/David ke paas img nahi)
function TestiAvatar({ t, size }: { t: Testi; size: number }) {
  if (t.img) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={t.img} alt="" loading="lazy" style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />;
  }
  return (
    <span style={{ width: size, height: size, borderRadius: "50%", background: "rgba(39,113,229,.14)", color: "var(--blue-ink)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: Math.round(size * 0.36), flexShrink: 0 }}>
      {t.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
    </span>
  );
}

// Heading emphasis: blue highlight for key words, heavier weight for leading words.
// HL ab gradient text hai (user request 2026-07-20) — color fallback ke liye rehta hai.
const HL: React.CSSProperties = { backgroundImage: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent", color: "var(--blue-ink)", fontWeight: 700 };
const BD: React.CSSProperties = { fontWeight: 800 };

// Renders FAQ answers: "\n\n" => paragraphs, **text** => bold.
function renderAnswer(text: string) {
  return text.split("\n\n").map((para, pi) => (
    <p key={pi} style={{ margin: pi === 0 ? 0 : "12px 0 0", fontSize: 15, lineHeight: 1.65, color: "var(--mut)" }}>
      {para.split(/(\*\*[^*]+\*\*)/g).map((seg, si) =>
        seg.startsWith("**") && seg.endsWith("**")
          ? <strong key={si} style={{ color: "var(--tx2)", fontWeight: 700 }}>{seg.slice(2, -2)}</strong>
          : <span key={si}>{seg}</span>
      )}
    </p>
  ));
}

// Product cards ke mini-UI previews (user mockup 2026-07-10) — real screenshots ki jagah
// HTML/CSS mockups: crisp rehte hain, theme ke saath adapt karte hain. Data mockup wala hi.
function MiniShot({ kind }: { kind: "dash" | "logs" | "brain" | "billing" }) {
  const wrap: React.CSSProperties = { position: "absolute", inset: 0, background: "var(--surface)", display: "flex", flexDirection: "column", overflow: "hidden", padding: 10, gap: 7 };
  const tile: React.CSSProperties = { background: "var(--w04)", border: "1px solid var(--w08)", borderRadius: 8, padding: "7px 9px", minWidth: 0 };
  const lab: React.CSSProperties = { fontSize: 8.5, color: "var(--mut2)", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" };
  const num: React.CSSProperties = { fontFamily: SUB, fontSize: 13, fontWeight: 700, color: "var(--tx)", marginTop: 2 };
  const head = (ic: string, t: string, right?: React.ReactNode) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexShrink: 0 }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 700, color: "var(--tx)" }}>
        <span style={{ width: 18, height: 18, borderRadius: 5, background: "rgba(39,113,229,.12)", color: "var(--blue-ink)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 8 }}><i className={ic} aria-hidden="true" /></span>{t}
      </span>
      {right}
    </div>
  );

  if (kind === "dash") return (
    <div style={wrap} aria-hidden="true">
      {head("fa-solid fa-chart-column", "Overview")}
      <div style={{ display: "flex", gap: 6 }}>
        <div style={{ ...tile, flex: 1 }}><div style={lab}>Total Calls</div><div style={num}>3,246</div><svg viewBox="0 0 60 16" style={{ width: "100%", height: 13, marginTop: 3 }}><path d="M1 13 C 10 12, 14 8, 22 9 C 30 10, 34 5, 42 6 C 50 7, 54 2, 59 3" fill="none" stroke="var(--lime)" strokeWidth="1.7" /></svg></div>
        <div style={{ ...tile, flex: 1 }}><div style={lab}>Answered</div><div style={num}>2,834</div><div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}><svg viewBox="0 0 20 20" style={{ width: 15, height: 15 }}><circle cx="10" cy="10" r="7" fill="none" stroke="var(--w10)" strokeWidth="3" /><circle cx="10" cy="10" r="7" fill="none" stroke="#2771E5" strokeWidth="3" strokeDasharray="38.3 44" strokeLinecap="round" transform="rotate(-90 10 10)" /></svg><span style={{ fontSize: 8.5, fontWeight: 700, color: "#2771E5" }}>87%</span></div></div>
        <div style={{ ...tile, flex: 1 }}><div style={lab}>Avg. Duration</div><div style={num}>02:48</div><svg viewBox="0 0 60 16" style={{ width: "100%", height: 13, marginTop: 3 }}><path d="M1 12 C 12 13, 18 6, 28 8 C 38 10, 44 4, 59 5" fill="none" stroke="var(--violet)" strokeWidth="1.7" /></svg></div>
      </div>
      <div style={{ ...tile, flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={lab}>Performance</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 5, flex: 1, paddingTop: 4 }}>
          {[38, 55, 44, 70, 58, 82, 66, 90, 74, 60, 78, 52].map((h, i) => <span key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 2, background: "rgba(39,113,229,.5)" }} />)}
        </div>
      </div>
    </div>
  );

  if (kind === "logs") {
    const rows: [string, string, string, string, string][] = [
      ["+1 (555) 123-4567", "9:41 AM", "02:31", "Job Booked", "#2771E5"],
      ["+1 (555) 987-6543", "9:32 AM", "01:45", "Info Provided", "var(--blue-ink)"],
      ["+1 (555) 456-7890", "9:21 AM", "03:12", "Appointment", "var(--violet)"],
      ["+1 (555) 234-5678", "9:15 AM", "00:58", "No Answer", "#2771E5"],
    ];
    return (
      <div style={wrap} aria-hidden="true">
        {head("fa-regular fa-file-lines", "Call Logs", <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 8.5, color: "var(--mut3)", background: "var(--w04)", border: "1px solid var(--w08)", borderRadius: 999, padding: "4px 9px" }}><i className="fa-solid fa-magnifying-glass" style={{ fontSize: 7 }} aria-hidden="true" />Search logs…</span>)}
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr .8fr .7fr 1fr", gap: 6, fontSize: 8, fontWeight: 700, color: "var(--mut3)", padding: "2px 4px 0" }}>
          <span>Caller</span><span>Time</span><span>Duration</span><span>Outcome</span>
        </div>
        {rows.map((r) => (
          <div key={r[0]} style={{ display: "grid", gridTemplateColumns: "1.4fr .8fr .7fr 1fr", gap: 6, alignItems: "center", fontSize: 8.5, color: "var(--tx3)", background: "var(--w04)", border: "1px solid var(--w07)", borderRadius: 7, padding: "5px 7px", fontVariantNumeric: "tabular-nums" }}>
            <span style={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r[0]}</span><span>{r[1]}</span><span>{r[2]}</span>
            <span style={{ justifySelf: "start", fontSize: 7.5, fontWeight: 700, color: r[4], background: "color-mix(in srgb, "+"currentColor 12%, transparent)".replace("currentColor", r[4]), borderRadius: 999, padding: "2px 7px", whiteSpace: "nowrap" }}>{r[3]}</span>
          </div>
        ))}
      </div>
    );
  }

  if (kind === "brain") return (
    <div style={{ ...wrap, flexDirection: "row", gap: 8 }} aria-hidden="true">
      <div style={{ width: "34%", flexShrink: 0, display: "flex", flexDirection: "column", gap: 3 }}>
        {["Agent Info", "Greeting", "Services", "Availability", "Voice & Style", "Review"].map((t, i) => (
          <span key={t} style={{ fontSize: 8.5, fontWeight: i === 1 ? 700 : 600, color: i === 1 ? "var(--blue-ink)" : "var(--mut2)", background: i === 1 ? "rgba(39,113,229,.12)" : "transparent", borderRadius: 6, padding: "4px 7px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t}</span>
        ))}
      </div>
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 5 }}>
        <div style={lab}>Greeting</div>
        <div style={{ ...tile, fontSize: 8.5, color: "var(--tx3)", fontWeight: 600 }}>Hi! How can I help you today?</div>
        <div style={{ ...lab, marginTop: 2 }}>Services</div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          {["Plumbing", "Repairs", "Installations"].map((t) => <span key={t} style={{ fontSize: 7.5, fontWeight: 700, color: "var(--tx3)", background: "var(--w05)", border: "1px solid var(--w10)", borderRadius: 999, padding: "2px 7px", whiteSpace: "nowrap" }}>{t} ×</span>)}
        </div>
        <div style={{ ...lab, marginTop: 2 }}>Availability</div>
        <div style={{ ...tile, fontSize: 8.5, color: "var(--tx3)", fontWeight: 600, display: "flex", justifyContent: "space-between", gap: 6 }}><span>Mon – Fri</span><span>8:00 AM – 6:00 PM</span></div>
      </div>
    </div>
  );

  // billing
  return (
    <div style={wrap} aria-hidden="true">
      {head("fa-solid fa-credit-card", "Plans & Billing")}
      <div style={lab}>Current Plan</div>
      <div style={{ ...tile, display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
          <span style={{ fontSize: 8, fontWeight: 700, color: "var(--blue-ink)", background: "rgba(39,113,229,.12)", borderRadius: 999, padding: "2px 8px" }}>Pro Plan</span>
          <span style={{ fontFamily: SUB, fontSize: 11, fontWeight: 700, color: "var(--tx)" }}>$79<span style={{ fontSize: 7.5, color: "var(--mut2)", fontWeight: 600 }}> /month</span></span>
        </div>
        <div style={{ height: 5, borderRadius: 3, background: "var(--w08)", overflow: "hidden" }}><span style={{ display: "block", width: "48%", height: "100%", borderRadius: 3, background: GRAD }} /></div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 6, fontSize: 7.5, color: "var(--mut2)", fontWeight: 600 }}><span>2,430 / 5,000 mins used</span><span>Renews in 12 days</span></div>
      </div>
      <div style={lab}>Add-ons</div>
      {[["fa-regular fa-clock", "Extra Minutes", "+1,000 mins", "$15"], ["fa-solid fa-headset", "Priority Support", "", "$19"]].map((r) => (
        <div key={r[1]} style={{ ...tile, display: "flex", alignItems: "center", gap: 6, padding: "5px 8px" }}>
          <i className={r[0]} style={{ fontSize: 8, color: "var(--blue-ink)" }} aria-hidden="true" />
          <span style={{ fontSize: 8.5, fontWeight: 700, color: "var(--tx3)", flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r[1]}{r[2] && <span style={{ color: "var(--mut3)", fontWeight: 600 }}> {r[2]}</span>}</span>
          <span style={{ fontSize: 8.5, fontWeight: 700, color: "var(--tx)" }}>{r[3]}</span>
        </div>
      ))}
    </div>
  );
}

// How-it-works step cards ke mini-UI windows (user mockup 2026-07-10) — screenshots ki jagah
// HTML/CSS mockups, hello22-app jaisi chhoti windows. Data mockup wala hi.
function StepShot({ step }: { step: 1 | 2 | 3 }) {
  const frame: React.CSSProperties = { position: "relative", borderRadius: 12, overflow: "hidden", border: "1px solid var(--w08)", background: "var(--surface)", height: 226, display: "flex", flexDirection: "column" };
  const bar: React.CSSProperties = { display: "flex", alignItems: "center", gap: 6, padding: "7px 10px", borderBottom: "1px solid var(--w07)", flexShrink: 0 };
  const logo = (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 8.5, fontWeight: 800, color: "var(--tx2)" }}>
      <span style={{ width: 12, height: 12, borderRadius: "50%", background: "rgba(39,113,229,.15)", border: "1px solid rgba(39,113,229,.35)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--blue-ink)", fontSize: 6 }}><i className="fa-solid fa-phone" aria-hidden="true" /></span>
      hello22<span style={GRAD_TEXT}>.ai</span>
    </span>
  );
  const side: React.CSSProperties = { width: 78, flexShrink: 0, borderRight: "1px solid var(--w07)", padding: "8px 7px", display: "flex", flexDirection: "column", gap: 3 };
  const sideItem = (t: string, active: boolean, c: string) => (
    <span key={t} style={{ fontSize: 7.5, fontWeight: active ? 800 : 600, color: active ? c : "var(--mut3)", background: active ? "color-mix(in srgb, " + c + " 12%, transparent)" : "transparent", borderRadius: 5, padding: "4px 6px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t}</span>
  );
  const chk = (t: string) => (
    <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 8, fontWeight: 600, color: "var(--tx3)" }}>
      <span style={{ width: 10, height: 10, borderRadius: "50%", background: "rgba(39,113,229,.15)", color: "#1a9a5c", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 5.5 }}><i className="fa-solid fa-check" aria-hidden="true" /></span>{t}
    </span>
  );
  const fld = (l: string, v: React.ReactNode) => (
    <div key={l}>
      <div style={{ fontSize: 6.5, fontWeight: 700, color: "var(--mut2)", marginBottom: 2 }}>{l}</div>
      <div style={{ fontSize: 8, fontWeight: 600, color: "var(--tx3)", background: "var(--w04)", border: "1px solid var(--w08)", borderRadius: 5, padding: "4px 7px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v}</div>
    </div>
  );
  const miniCard: React.CSSProperties = { background: "var(--w04)", border: "1px solid var(--w08)", borderRadius: 8, padding: "7px 8px" };

  if (step === 1) return (
    <div style={frame} aria-hidden="true">
      <div style={bar}>{logo}</div>
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <div style={side}>
          <span style={{ fontSize: 6.5, fontWeight: 800, letterSpacing: ".08em", color: "var(--mut3)", padding: "0 6px 2px" }}>SETUP</span>
          {sideItem("Agent details", true, "var(--blue-ink)")}{sideItem("Business info", false, "")}{sideItem("Review", false, "")}
        </div>
        <div style={{ flex: 1, minWidth: 0, padding: 9, display: "flex", gap: 8 }}>
          <div style={{ flex: 1.15, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ fontSize: 9.5, fontWeight: 800, color: "var(--tx)" }}>Your AI receptionist is almost ready!</div>
            {chk("Business found")}{chk("Agent configured")}{chk("Knowledge added")}
            <span style={{ marginTop: "auto", alignSelf: "flex-start", fontSize: 8, fontWeight: 700, color: "#fff", background: GRAD, borderRadius: 6, padding: "5px 12px" }}>Review &amp; confirm</span>
          </div>
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 7 }}>
            <div style={miniCard}>
              <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 8, fontWeight: 800, color: "var(--tx2)" }}><span style={{ width: 12, height: 12, borderRadius: 4, background: "rgba(39,113,229,.14)", color: "var(--blue-ink)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 6 }}><i className="fa-solid fa-briefcase" aria-hidden="true" /></span>Business</div>
              <div style={{ fontSize: 8.5, fontWeight: 700, color: "var(--tx3)", marginTop: 3 }}>Apex Plumbing</div>
              <div style={{ fontSize: 7, color: "var(--mut3)", marginTop: 2 }}>Industry<br />Plumbing</div>
            </div>
            <div style={miniCard}>
              <div style={{ fontSize: 8, fontWeight: 800, color: "var(--tx2)" }}>Your agent</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/avatar-sarah.jpg" alt="" width={18} height={18} loading="lazy" style={{ width: 18, height: 18, borderRadius: "50%", objectFit: "cover" }} />
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 8.5, fontWeight: 700, color: "var(--tx3)" }}>Sarah</span>
                  <span style={{ display: "block", fontSize: 6.5, color: "var(--mut3)" }}>Natural, Friendly, Professional</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (step === 2) return (
    <div style={frame} aria-hidden="true">
      <div style={bar}>{logo}</div>
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <div style={side}>
          <span style={{ fontSize: 6.5, fontWeight: 800, letterSpacing: ".08em", color: "var(--mut3)", padding: "0 6px 2px" }}>ACCOUNT</span>
          {sideItem("Account", true, "var(--violet)")}{sideItem("Details", false, "")}{sideItem("Preferences", false, "")}{sideItem("Notifications", false, "")}
        </div>
        <div style={{ flex: 1, minWidth: 0, padding: 9, display: "flex", gap: 8 }}>
          <div style={{ flex: 1.2, minWidth: 0, display: "flex", flexDirection: "column", gap: 5 }}>
            <div style={{ fontSize: 9.5, fontWeight: 800, color: "var(--tx)" }}>Create your account</div>
            {fld("Full name", "John Carter")}
            {fld("Email", "john@apexplumbing.com")}
            {fld("Mobile number", <><span aria-hidden="true">🇦🇺</span> +61 412 345 678</>)}
            <span style={{ marginTop: "auto", alignSelf: "flex-start", fontSize: 8, fontWeight: 700, color: "#fff", background: "var(--violet)", borderRadius: 6, padding: "5px 12px" }}>Create account</span>
          </div>
          <div style={{ flex: .9, minWidth: 0 }}>
            <div style={{ ...miniCard, height: "100%", display: "flex", flexDirection: "column", gap: 5 }}>
              <div style={{ fontSize: 8, fontWeight: 800, color: "var(--blue-ink)" }}>You&apos;re in good hands</div>
              <div style={{ fontSize: 7.5, lineHeight: 1.5, color: "var(--mut2)" }}>We&apos;ll only use your info to power your AI receptionist.</div>
              <span style={{ marginTop: "auto", alignSelf: "center", width: 22, height: 22, borderRadius: "50%", background: "rgba(39,113,229,.16)", border: "1px solid rgba(39,113,229,.35)", color: "var(--violet)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 9 }}><i className="fa-solid fa-shield-halved" aria-hidden="true" /></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // step 3
  const numbers = [
    { n: "+61 2 5550 1234", sel: true },
    { n: "+61 2 5550 5678", sel: false },
    { n: "+61 3 5550 9876", sel: false },
    { n: "+61 7 5550 4321", sel: false },
    { n: "+61 8 5550 2468", sel: false },
  ];
  return (
    <div style={frame} aria-hidden="true">
      <div style={bar}>{logo}</div>
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <div style={side}>
          <span style={{ fontSize: 6.5, fontWeight: 800, letterSpacing: ".08em", color: "var(--mut3)", padding: "0 6px 2px" }}>GO LIVE</span>
          {sideItem("Go live", true, "#1a9a5c")}{sideItem("Phone number", false, "")}{sideItem("Call forwarding", false, "")}{sideItem("All set", false, "")}
        </div>
        <div style={{ flex: 1, minWidth: 0, padding: 9, display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontSize: 9.5, fontWeight: 800, color: "var(--tx)" }}>Pick your dedicated AI number</div>
          {numbers.map((x) => (
            <div key={x.n} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 8, fontWeight: 600, color: "var(--tx3)", background: x.sel ? "rgba(39,113,229,.08)" : "transparent", border: x.sel ? "1px solid rgba(39,113,229,.4)" : "1px solid var(--w07)", borderRadius: 6, padding: "3.5px 7px", fontVariantNumeric: "tabular-nums" }}>
              {x.sel
                ? <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#2771E5", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 5, flexShrink: 0 }}><i className="fa-solid fa-check" aria-hidden="true" /></span>
                : <span style={{ width: 9, height: 9, borderRadius: "50%", border: "1px solid var(--w14)", flexShrink: 0 }} />}
              <span style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{x.n}</span>
              {x.sel && <span style={{ fontSize: 6, fontWeight: 800, color: "#1a9a5c", background: "rgba(39,113,229,.14)", border: "1px solid rgba(39,113,229,.3)", borderRadius: 999, padding: "1px 6px", flexShrink: 0 }}>Recommended</span>}
            </div>
          ))}
          <span style={{ marginTop: "auto", alignSelf: "stretch", textAlign: "center", fontSize: 8, fontWeight: 700, color: "#fff", background: "#2771E5", borderRadius: 6, padding: "5px 12px" }}>Claim number &amp; go live</span>
        </div>
      </div>
    </div>
  );
}

// Scroll parallax: translates the element on Y as it moves through the viewport.
// Saare parallax elements EK hi scroll listener + EK rAF par chalte hain, aur ek frame mein pehle
// saari reads (getBoundingClientRect) phir saari writes hoti hain (perf fix 2026-07-22) — pehle har
// element apna alag rAF chalata tha, jisse read/write interleave ho kar har frame 5 forced reflow
// hote the aur hero par scroll atak jaata tha.
type ParallaxItem = { el: HTMLElement; speed: number; last: string };
const parallaxItems = new Set<ParallaxItem>();
let parallaxRaf = 0;

function runParallax() {
  parallaxRaf = 0;
  const vh = window.innerHeight || 1;
  const stacked = window.innerWidth <= 920; // phone/tablet — parallax off (overlap se bachne ke liye)
  // READ phase
  const next: Array<[ParallaxItem, string]> = [];
  parallaxItems.forEach((it) => {
    if (stacked) { next.push([it, "none"]); return; }
    const rect = it.el.getBoundingClientRect();
    if (rect.bottom < -200 || rect.top > vh + 200) return; // viewport se door — chhod do
    const prog = (rect.top + rect.height / 2 - vh / 2) / vh; // ~ -1 (below) .. +1 (above)
    next.push([it, `translate3d(0, ${(prog * it.speed).toFixed(1)}px, 0)`]);
  });
  // WRITE phase — value badli ho to hi style likho
  for (const [it, value] of next) {
    if (it.last === value) continue;
    it.last = value;
    it.el.style.transform = value;
  }
}

function scheduleParallax() {
  if (!parallaxRaf) parallaxRaf = requestAnimationFrame(runParallax);
}

function useParallax<T extends HTMLElement>(speed: number) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const item: ParallaxItem = { el, speed, last: "" };
    const first = parallaxItems.size === 0;
    parallaxItems.add(item);
    if (first) {
      window.addEventListener("scroll", scheduleParallax, { passive: true });
      window.addEventListener("resize", scheduleParallax);
    }
    scheduleParallax();
    return () => {
      parallaxItems.delete(item);
      if (parallaxItems.size === 0) {
        window.removeEventListener("scroll", scheduleParallax);
        window.removeEventListener("resize", scheduleParallax);
        if (parallaxRaf) { cancelAnimationFrame(parallaxRaf); parallaxRaf = 0; }
      }
    };
  }, [speed]);
  return ref;
}

function useReveal(rootRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll("[data-rv]"));
    const io = new IntersectionObserver(
      (ents) => {
        // elements entering together get a soft stagger instead of popping in at once
        let order = 0;
        ents.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          el.style.transitionDelay = `${Math.min(order * 60, 240)}ms`;
          el.classList.add("in");
          io.unobserve(el);
          // clear the delay after the reveal so hover transitions stay instant
          window.setTimeout(() => { el.style.transitionDelay = ""; }, 1100);
          order++;
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -8% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [rootRef]);
}


export default function Hello22Site() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  // Light/Dark theme — default light (client), saved toggle choice wins.
  const [theme, setTheme] = useState<"dark" | "light">("light");
  useEffect(() => {
    const saved = window.localStorage.getItem("h22-theme");
    if (saved === "light" || saved === "dark") setTheme(saved);
  }, []);
  useEffect(() => {
    document.documentElement.style.colorScheme = theme;
    document.documentElement.style.background = THEMES[theme]["--bg"];
    document.body.style.background = THEMES[theme]["--bg"];
  }, [theme]);
  const isLight = theme === "light";
  const [voice, setVoice] = useState(0);
  const [useCase, setUseCase] = useState(0);
  const [ucExpanded, setUcExpanded] = useState(false);
  // See-It-In-Action: asli YouTube demo (user 2026-07-20). Facade — click par hi iframe mount hota
  // hai, warna har page load par YouTube ka bhaari player script LCP kharab karta hai.
  const [videoOn, setVideoOn] = useState(false);
  const videoBoxRef = useRef<HTMLDivElement | null>(null);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoStarted, setDemoStarted] = useState(false);
  const [demoStep, setDemoStep] = useState(0);
  const [ringing, setRinging] = useState(false);     // Play ke foran baad ringback bajti hai
  const [showBooking, setShowBooking] = useState(false); // call khatam hone par booking popup
  const ringRef = useRef<HTMLAudioElement | null>(null);
  const [callSecs, setCallSecs] = useState(0);
  const demoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const [playingVoice, setPlayingVoice] = useState<number | null>(null);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [faqOpen, setFaqOpen] = useState<number | null>(null); // by default sab band
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAllVoices, setShowAllVoices] = useState(false);
  const [testiPage, setTestiPage] = useState(0);
  const [showAllFaqs, setShowAllFaqs] = useState(false);
  // voices preview = poori rows: mobile 6 (1-col), desktop 8 (4-col), ultra-wide 12 (6-col)
  const [wideScreen, setWideScreen] = useState(false);
  const [smallScreen, setSmallScreen] = useState(false);
  const [midScreen, setMidScreen] = useState(false);
  useEffect(() => {
    const mqW = window.matchMedia("(min-width: 1441px)");
    const mqS = window.matchMedia("(max-width: 680px)");
    const mqM = window.matchMedia("(max-width: 1240px)");
    const f = () => { setWideScreen(mqW.matches); setSmallScreen(mqS.matches); setMidScreen(mqM.matches); };
    f();
    mqW.addEventListener("change", f);
    mqS.addEventListener("change", f);
    mqM.addEventListener("change", f);
    return () => { mqW.removeEventListener("change", f); mqS.removeEventListener("change", f); mqM.removeEventListener("change", f); };
  }, []);
  const voicePreview = wideScreen ? 12 : smallScreen ? VOICE_PREVIEW : 8;
  // Testimonial slider: ek page = jitne cards view me aate hain (desktop 3, tablet 2, phone 1)
  const testiPerView = smallScreen ? 1 : midScreen ? 2 : 3;
  const testiPages = Math.ceil(TESTI2.length / testiPerView);
  useEffect(() => { setTestiPage((p) => Math.min(p, testiPages - 1)); }, [testiPages]);
  // Auto-slide har 5s (user feedback 2026-07-14: "scroll per pta nahi chalra") — dot click se bhi page badalta hai
  useEffect(() => {
    const id = setInterval(() => setTestiPage((p) => (p + 1) % testiPages), 5000);
    return () => clearInterval(id);
  }, [testiPages]);
  const ucListRef = useParallax<HTMLDivElement>(34);
  const ucCardRef = useParallax<HTMLDivElement>(-34);
  // Scroll parallax — alag-alag speeds se depth ka feel; hook mobile (≤920) aur reduced-motion pe off hai.
  const heroCardRef = useParallax<HTMLDivElement>(-30);
  const shotsRef = useParallax<HTMLDivElement>(-18);
  const ctaFormRef = useParallax<HTMLDivElement>(-24);
  const [demoStatus, setDemoStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  // Pricing: selected plan highlight (user feedback 2026-07-14: "select ya hover per plan highlight ni hora") — default Growth
  // "Front Desk" tabbed section ka active tab
  const [officeTab, setOfficeTab] = useState(0);
  // Saari tab images pehle se load (user fix 2026-07-14: tab click par image aadhi-painted dikhti thi)
  useEffect(() => {
    OFFICE_TABS.forEach((t) => { const im = new window.Image(); im.src = t.img; const ip = new window.Image(); ip.src = t.imgP; });
  }, []);
  // Hero call-video — bubbles video ki currentTime se drive hote hain (audio/lips ke saath sync)
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  // Sirf bubble-STEP state mein hai, raw currentTime nahi (perf fix 2026-07-22): timeupdate ~4/sec
  // firta hai aur har setState poore homepage ka re-render karta tha — hero par scroll atak jaata tha.
  const [heroStep, setHeroStep] = useState(0);
  const [heroMuted, setHeroMuted] = useState(true);
  const heroShown = TRANSCRIPT.slice(0, heroStep);
  // Booking popup (user request 2026-07-16: "after booking ek popup aana chahiye") — call ke aakhir mein
  // dikhta hai aur loop ke start mein ~2.5s tika rehta hai; pehli baar page-load par nahi dikhta.
  const [heroDone, setHeroDone] = useState(false);
  const heroPrevT = useRef(0);
  const heroLooped = useRef(false);
  const onHeroTime = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const t = e.currentTarget.currentTime;
    if (t < heroPrevT.current - 5) heroLooped.current = true; // video loop ho gayi
    heroPrevT.current = t;
    // value badle to hi setState — warna React bail out kar deta hai, koi render nahi
    const step = HERO_SEGS.filter((s) => t >= s + 0.15).length;
    setHeroStep((p) => (p === step ? p : step));
    const done = t >= HERO_TOTAL - 0.5 || (heroLooped.current && t < 2.5);
    setHeroDone((p) => (p === done ? p : done));
  };
  // React SSR `muted` attribute HTML mein emit nahi karta (react#10389) — bina muted ke browser
  // autoplay block kar deta hai aur video poster par atki rehti hai. Hydration ke baad khud play karao.
  useEffect(() => {
    const v = heroVideoRef.current;
    if (v) { v.muted = true; v.play().catch(() => { /* poster hi dikhega */ }); }
  }, []);
  // Scroll par awaaz band (user request 2026-07-16) — hero video viewport se nikal jaye (35% se kam
  // visible) to auto-mute; wapas aane par user dobara click karke sun sakta hai.
  useEffect(() => {
    const v = heroVideoRef.current;
    if (!v || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.35) {
          if (!v.muted) { v.muted = true; setHeroMuted(true); }
          // off-screen video ko pause bhi karo (perf 2026-07-22) — warna decode + timeupdate
          // baaki poore page ke scroll par bhi main thread khaata rehta hai
          if (!v.paused) v.pause();
        } else if (v.paused) {
          v.play().catch(() => { /* autoplay block */ });
        }
      },
      { threshold: [0.35] }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  // Unmute par video restart — taake story audio ke saath shuru se chale (autoplay hamesha muted hota hai)
  const toggleHeroSound = () => {
    const v = heroVideoRef.current;
    if (!v) return;
    if (heroMuted) { v.muted = false; v.volume = 1; v.currentTime = 0; v.play().catch(() => { /* autoplay block */ }); setHeroMuted(false); }
    else { v.muted = true; setHeroMuted(true); }
  };

  // Human VS AI live-call animation — har 2.4s agla line; end par 2 pause-steps, phir loop
  const [vsStep, setVsStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setVsStep((s) => (s + 1) % (VS_SCRIPT.length + 2)), 2400);
    return () => clearInterval(id);
  }, []);
  const vsShown = VS_SCRIPT.slice(0, Math.min(vsStep + 1, VS_SCRIPT.length));
  const vsCallerLine = [...vsShown].reverse().find((l) => l.role === "caller")?.text;
  const vsAiLine = [...vsShown].reverse().find((l) => l.role === "ai")?.text;
  const vsLastRole = vsShown[vsShown.length - 1]?.role;
  const vsDone = vsStep >= VS_SCRIPT.length;

  async function submitDemo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setDemoStatus("sending");
    try {
      const data = new FormData(form);
      data.append("access_key", WEB3FORMS_ACCESS_KEY);
      data.append("subject", "New demo request — hello22.ai");
      data.append("from_name", "hello22.ai website");
      const res = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data });
      const json = await res.json();
      if (json.success) { setDemoStatus("ok"); form.reset(); window.setTimeout(() => { window.location.href = APP_URL; }, 1800); }
      else setDemoStatus("err");
    } catch {
      setDemoStatus("err");
    }
  }
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const demoAudioRef = useRef<HTMLAudioElement | null>(null);

  // reveal-hide sirf JS ke baad — warna slow mobile pe LCP tab tak blank rehta hai
  const [rvOn, setRvOn] = useState(false);
  useEffect(() => { setRvOn(true); }, []);
  useReveal(rootRef);

  // Yahan body scroll-lock JAAN-BOOJH KAR nahi hai. Do tareeke aazmaye aur dono ne nuksaan kiya:
  //   - `body{overflow:hidden}` — iOS par fixed overlay ke andar ka scroll bhi maar deta hai
  //   - `body{position:fixed;top:-Ypx}` — band karte waqt Lenis apni purani position se
  //     window.scrollTo ko overwrite kar deta hai, page top par chala jata hai
  // Zarurat bhi nahi: panel par `data-lenis-prevent` + `overscroll-behavior:contain` se menu
  // ke andar ka scroll page tak pahunchta hi nahi.

  // Scrollspy — jis section mein reader hai, navbar mein wahi link highlight (boss feedback 2026-07-10:
  // scroll karte waqt pata nahi chalta kaunsa section chal raha hai).
  const [activeSec, setActiveSec] = useState("");
  useEffect(() => {
    // sirf hash wale links (sections) — dropdown children bhi; alag pages (/about etc.) par spy nahi chalta
    // Country dropdown ke "Soon" items par h undefined hai — isliye pehle unhe chhanta hai
    const ids = NAV_LINKS.flatMap((l) => (l.h ? [l.h] : (l.d ?? []).map((c) => c.h)))
      .filter((h): h is string => !!h && h.startsWith("#"))
      .map((h) => h.slice(1));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (ents) => { ents.forEach((e) => { if (e.isIntersecting) setActiveSec(e.target.id); }); },
      // viewport ke beech wali patti cross karne par section "active" — upar/niche wale nahi
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Scroll progress bar (top) — rAF se direct width write, koi re-render nahi.
  const progRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = progRef.current;
    if (!el) return;
    let raf = 0;
    const upd = () => {
      raf = 0;
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      el.style.width = `${max > 0 ? (h.scrollTop / max) * 100 : 0}%`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(upd); };
    upd();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  // Nav scroll pe condense hota hai (height + shadow).
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    // rAF-throttled + hysteresis (fix 2026-07-22): announcement bar collapse hone se page 44px
    // upar khisakta hai; 10px ke single threshold par ye baar-baar toggle ho kar hero mein scroll
    // "atka" hua feel deta tha. Ab collapse 64px par, wapas 24px se neeche hi.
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

  useEffect(() => () => { if (audioRef.current) audioRef.current.pause(); if (demoAudioRef.current) demoAudioRef.current.pause(); if (ringRef.current) ringRef.current.pause(); if (tickRef.current) clearInterval(tickRef.current); }, []);

  // Scroll kar ke agle section par jao to demo video band ho jaye (user 2026-07-20) — warna
  // audio background mein chalti rehti hai. iframe ko unmount karte hain (postMessage/JS API se
  // zyada pakka hai — agar wo fail ho jaye to awaaz chalti rehti). Wapas aane par poster milta hai.
  // 45% se kam dikhne par band — thoda sa scroll karne se video na ruke.
  useEffect(() => {
    const box = videoBoxRef.current;
    if (!videoOn || !box || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.intersectionRatio < 0.45) setVideoOn(false); },
      { threshold: [0, 0.45, 1] },
    );
    io.observe(box);
    // tab switch / minimise par bhi band
    const onHide = () => { if (document.hidden) setVideoOn(false); };
    document.addEventListener("visibilitychange", onHide);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", onHide); };
  }, [videoOn]);

  // close lightbox on Escape
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setLightbox(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  function stopVoice() {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }
  function fallbackSpeak(i: number) {
    if (!("speechSynthesis" in window)) { setPlayingVoice(null); return; }
    window.speechSynthesis.cancel();
    const v = VOICES[i];
    const list = voicesRef.current;
    const m = list.find((x) => x.lang === v.loc) || list.find((x) => x.lang.startsWith(v.loc.slice(0, 2))) || list.find((x) => x.lang.startsWith("en"));
    const u = new SpeechSynthesisUtterance(v.sample);
    if (m) { u.voice = m; u.lang = m.lang; }
    u.onend = () => setPlayingVoice((p) => (p === i ? null : p));
    u.onerror = () => setPlayingVoice((p) => (p === i ? null : p));
    window.speechSynthesis.speak(u);
  }
  function toggleVoice(i: number) {
    setVoice(i);
    if (playingVoice === i) { stopVoice(); setPlayingVoice(null); return; }
    stopVoice();
    setPlayingVoice(i);
    // Prefer a real recorded voice file; fall back to the browser engine if it's missing.
    const audio = new Audio(VOICES[i].audio);
    audioRef.current = audio;
    let handled = false;
    const fb = () => { if (handled) return; handled = true; audioRef.current = null; fallbackSpeak(i); };
    audio.onended = () => setPlayingVoice((p) => (p === i ? null : p));
    audio.onerror = fb;
    audio.play().catch(fb);
  }

  // speech voices
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const load = () => (voicesRef.current = window.speechSynthesis.getVoices() || []);
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => { window.speechSynthesis.removeEventListener("voiceschanged", load); window.speechSynthesis.cancel(); };
  }, []);

  // hero counters

  // call-timer: real seconds, jaise asli call chal rahi ho
  function stopTick() {
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
  }
  function stopDemo() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (demoAudioRef.current) { demoAudioRef.current.pause(); demoAudioRef.current = null; }
    if (ringRef.current) { ringRef.current.pause(); ringRef.current = null; }
    if (demoTimer.current) clearTimeout(demoTimer.current);
    stopTick();
    setRinging(false);
    setDemoPlaying(false);
  }
  function advanceDemo(i: number) {
    demoTimer.current = setTimeout(() => speakFrom(i + 1), 320);
  }
  function ttsLine(i: number) {
    const line = TRANSCRIPT[i];
    if (!("speechSynthesis" in window)) { advanceDemo(i); return; }
    const pool = voicesRef.current.filter((v) => /^en/i.test(v.lang));
    const list = pool.length ? pool : voicesRef.current;
    const femaleRe = /samantha|jenny|aria|zira|karen|tessa|fiona|moira|serena|victoria|ava|female/i;
    const females = list.filter((v) => femaleRe.test(v.name));
    const caller = females[0] || list[0];
    const agent = females.find((v) => v !== caller) || list.find((v) => v !== caller) || caller;
    const same = caller === agent;
    const u = new SpeechSynthesisUtterance(line.text);
    const isAgent = line.role === "agent";
    const vv = isAgent ? agent : caller;
    if (vv) { u.voice = vv; u.lang = vv.lang; }
    if (same) { u.rate = isAgent ? 0.96 : 1.08; u.pitch = isAgent ? 0.85 : 1.3; }
    else { u.rate = isAgent ? 1.0 : 1.05; u.pitch = isAgent ? 1.0 : 1.12; }
    u.onend = () => advanceDemo(i);
    u.onerror = () => advanceDemo(i);
    window.speechSynthesis.speak(u);
  }
  function speakFrom(i: number) {
    if (i >= TRANSCRIPT.length) {
      setDemoPlaying(false); stopTick();
      // call khatam — booking-confirmed popup + notification chime
      setShowBooking(true);
      new Audio("/audio/notify.wav").play().catch(() => { /* autoplay block — popup phir bhi dikhta hai */ });
      return;
    }
    setDemoStep(i + 1);
    // Prefer a real recorded line; fall back to the browser engine if missing.
    // ?v= cache-buster: demo audio regenerate karo to number badhao, warna browser purani file sunata rehta hai.
    const audio = new Audio(`/audio/demo/line-${i}.mp3?v=5`);
    demoAudioRef.current = audio;
    let handled = false;
    const fb = () => { if (handled) return; handled = true; demoAudioRef.current = null; ttsLine(i); };
    audio.onended = () => { if (handled) return; handled = true; demoAudioRef.current = null; advanceDemo(i); };
    audio.onerror = fb;
    audio.play().catch(fb);
  }
  function connectCall() {
    setRinging(false);
    setCallSecs(0);
    stopTick();
    tickRef.current = setInterval(() => setCallSecs((s) => s + 1), 1000);
    speakFrom(0);
  }
  function playDemo() {
    if (demoPlaying) { stopDemo(); return; }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setShowBooking(false);
    setDemoPlaying(true);
    setDemoStarted(true);
    setDemoStep(0);
    setCallSecs(0);
    stopTick();
    // proper call feel: pehle ringback bajti hai, phir call connect ho kar conversation shuru
    setRinging(true);
    const ring = new Audio("/audio/ringback.wav");
    ringRef.current = ring;
    let done = false;
    const go = () => { if (done) return; done = true; ringRef.current = null; connectCall(); };
    ring.onended = go;
    ring.onerror = go;
    ring.play().catch(go);
  }

  // mm:ss format (user mockup 2026-07-10) — pehle hh:mm:ss tha
  const demoTime = `${String(Math.floor(callSecs / 60)).padStart(2, "0")}:${String(callSecs % 60).padStart(2, "0")}`;
  const uc = USECASES[useCase];

  // Eyebrow ab labeled chip hai (boss feedback 2026-07-10) — plain text sections mein ghul jata tha;
  // chip har section ko clear naam deta hai. Style #product ke existing chip se match karta hai.
  const eyebrow: React.CSSProperties = { display: "inline-flex", alignItems: "center", padding: "8px 16px", borderRadius: 999, border: "1px solid rgba(39,113,229,.35)", background: "rgba(39,113,229,.07)", fontFamily: DISP, fontSize: 11.5, letterSpacing: ".16em", textTransform: "uppercase", color: "var(--lime)", fontWeight: 700 };
  const h2: React.CSSProperties = { fontFamily: DISP, fontWeight: 600, letterSpacing: "-.02em", fontSize: "clamp(25px,4.6vw,44px)", lineHeight: 1.14, margin: "14px 0 0" };
  const card: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--w09)", borderRadius: 22 };
  const featIcon = (bg: string, bd: string, col: string): React.CSSProperties => ({ width: 44, height: 44, borderRadius: 12, background: bg, border: `1px solid ${bd}`, display: "flex", alignItems: "center", justifyContent: "center", color: col, fontSize: 18 });
  const pill: React.CSSProperties = { fontSize: 13, padding: "8px 13px", borderRadius: 999, background: "var(--w05)", border: "1px solid var(--w10)" };
  const inp: React.CSSProperties = { width: "100%", background: "var(--w04)", border: "1px solid var(--w12)", borderRadius: 10, padding: "12px 14px", color: "var(--tx)", fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box" };
  // Sabhi buttons gradient (user request 2026-07-20) — ghost bhi ab brand-gradient pill hai.
  const ghost: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 9, textDecoration: "none", background: GRAD, border: "none", color: "#fff", fontWeight: 700, fontSize: 14, padding: "12px 21px", borderRadius: 5, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap", boxShadow: "0 14px 30px -14px rgba(39,113,229,.6)" };
  const opt: React.CSSProperties = { background: "var(--surface)", color: "var(--tx)" };

  return (
    <div
      ref={rootRef}
      className={`h22${rvOn ? " rv" : ""}`}
      style={{ ...(THEMES[theme] as React.CSSProperties), background: "radial-gradient(78% 55% at 50% -6%, rgba(39,113,229,.055), transparent 60%), radial-gradient(52% 44% at 100% 10%, rgba(6,75,183,.05), transparent 55%), radial-gradient(48% 40% at 0% 42%, rgba(39,113,229,.035), transparent 55%), var(--bg)", color: "var(--tx)", fontFamily: "var(--font-manrope), Manrope, sans-serif", WebkitFontSmoothing: "antialiased", overflowX: "clip", position: "relative" }}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {/* ambient glows — sirf dark mein; light theme clean flat white rehta hai */}
      {!isLight && (
        <>
          <div style={{ position: "absolute", top: -180, left: -120, width: 620, height: 620, borderRadius: "50%", background: "radial-gradient(circle,rgba(39,113,229,.22),transparent 65%)", filter: "blur(20px)", pointerEvents: "none", zIndex: 0, animation: "h22drift 16s ease-in-out infinite" }} />
          <div style={{ position: "absolute", top: 120, right: -160, width: 560, height: 560, borderRadius: "50%", background: "radial-gradient(circle,rgba(39,113,229,.16),transparent 65%)", filter: "blur(20px)", pointerEvents: "none", zIndex: 0, animation: "h22drift 21s ease-in-out infinite", animationDelay: "-6s" }} />
          <div style={{ position: "absolute", top: 540, left: "30%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle,rgba(39,113,229,.12),transparent 65%)", filter: "blur(30px)", pointerEvents: "none", zIndex: 0, animation: "h22drift 26s ease-in-out infinite", animationDelay: "-12s" }} />
        </>
      )}

      {/* NAV */}
      {/* scroll progress bar */}
      <div ref={progRef} style={{ position: "fixed", top: 0, left: 0, height: 3, width: "0%", background: GRAD, zIndex: 60, pointerEvents: "none", borderRadius: "0 2px 2px 0" }} />
      <header style={{ position: "sticky", top: 0, zIndex: 50, backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", background: scrolled ? "var(--nav-bg2)" : "var(--nav-bg)", borderBottom: "1px solid var(--w07)", boxShadow: scrolled ? "0 14px 34px -22px var(--sh2)" : "none", transition: "box-shadow .3s ease, background .3s ease" }}>
        {/* Announcement bar (user screenshot 2026-07-14) — scroll par collapse, condensed nav compact rahe */}
        <div className="nav-topbar" style={{ background: "linear-gradient(90deg,#1e63d6,#2771E5)", color: "#fff", maxHeight: scrolled ? 0 : 44, overflow: "hidden", transition: "max-height .3s ease" }}>
          <div style={{ maxWidth: 1493, margin: "0 auto", padding: "0 28px", height: 40, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, fontSize: 13, fontWeight: 600, letterSpacing: ".01em", whiteSpace: "nowrap" }}>
            <a href={APP_URL} target="_blank" rel="noopener noreferrer" style={{ color: "#fff", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8 }}>
              <i className="fa-solid fa-bolt" aria-hidden="true" style={{ color: "#fff", fontSize: 12 }} />Start your 14-day free trial today
            </a>
            <span className="topbar-mid" style={{ display: "inline-flex", alignItems: "center", gap: 8, opacity: .95 }}>
              <i className="fa-solid fa-phone-volume" aria-hidden="true" style={{ fontSize: 12 }} />24/7 AI Support
            </span>
            <span className="topbar-side" style={{ display: "inline-flex", alignItems: "center", gap: 8, opacity: .95 }}>
              <i className="fa-solid fa-star" aria-hidden="true" style={{ fontSize: 11 }} />Trusted by 5,000+ businesses worldwide
            </span>
          </div>
        </div>
        <div className="nav-bar" style={{ maxWidth: 1536, margin: "0 auto", padding: scrolled ? "9px 28px" : "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, transition: "padding .3s ease" }}>
          <a href="#top" style={{ display: "flex", alignItems: "center", flex: "1 1 0" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={isLight ? LOGO_LIGHT : LOGO} alt="hello22.ai" className="nav-logo" style={{ height: 50, width: "auto", display: "block", filter: "var(--logo-filter)" }} /></a>
          <nav className="nav-links" style={{ display: "flex", alignItems: "center", gap: 30, fontSize: 17, fontWeight: 500 }}>
            {NAV_LINKS.map((l) => {
              if (l.d) {
                // dropdown parent — koi child section active ho to parent highlight
                const childActive = l.d.some((c) => c.h?.startsWith("#") && activeSec === c.h.slice(1));
                const isCountry = l.d.some((c) => c.flag);
                return (
                  <div key={l.n} className="nav-dd" style={{ position: "relative" }}>
                    <button type="button" className="nav-dd-btn" aria-haspopup="true" style={childActive ? { color: "var(--blue-ink)", fontWeight: 700 } : undefined}>
                      {l.n}<i className="fa-solid fa-chevron-down" aria-hidden="true" />
                    </button>
                    <div className={`nav-dd-menu${isCountry ? " ctry-menu" : ""}`}>
                      {l.d.map((c) => <NavChildRow key={c.n} c={c} />)}
                    </div>
                  </div>
                );
              }
              const active = l.h!.startsWith("#") && activeSec === l.h!.slice(1);
              return (
                <a key={l.n} className="nl" href={l.h} aria-current={active ? "true" : undefined} style={{ position: "relative", display: "inline-flex", alignItems: "center", ...(active ? { color: "var(--blue-ink)", fontWeight: 700 } : {}) }}>
                  {l.n}
                  {/* active dot — absolute so it never shifts the label vertically */}
                  <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: -7, height: 3, borderRadius: 3, background: active ? "var(--lime)" : "transparent", transition: "background .25s ease" }} />
                </a>
              );
            })}
          </nav>
          <div style={{ display: "flex", alignItems: "center", gap: 14, flex: "1 1 0", justifyContent: "flex-end" }}>
            {/* "Log in" link hataya (user request 2026-07-22) — nav mein sirf CTA buttons */}
            <a className="nav-demo" href="#book-demo" style={{ textDecoration: "none", color: "#fff", border: "none", background: GRAD, fontWeight: 700, fontSize: 17, padding: "10px 19px", borderRadius: 5, boxShadow: "0 10px 24px -12px rgba(39,113,229,.6)" }}>Book Demo</a>
            <a href={APP_URL} target="_blank" rel="noopener noreferrer" className="btnp nav-cta" style={{ textDecoration: "none", background: GRAD, color: "#fff", fontWeight: 700, fontSize: 17, padding: "11px 20px", borderRadius: 5, boxShadow: "0 10px 26px -12px rgba(39,113,229,.7)" }}>Get Started</a>
            <button className="nav-burger" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)} style={{ width: 42, height: 42, borderRadius: 5, background: "var(--w06)", border: "1px solid var(--w12)", color: "var(--tx)", fontSize: 17, cursor: "pointer", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <i className={`fa-solid ${menuOpen ? "fa-xmark" : "fa-bars"}`} />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE MENU — jaan-boojh kar <header> ke BAHAR (user screenshot 2026-07-23).
          Header par backdrop-filter:blur(16px) hai, aur backdrop-filter apne descendants ke
          `position:fixed` ke liye containing block bana deta hai — andar rehne par panel
          viewport ki jagah header ke box me simat jata tha (sirf ek patti dikhti thi).
          Yahan bahar hone se fixed ka reference viewport hai. */}
      {menuOpen && (
        // --navtop = header ki asli height; scrolled par announcement bar collapse ho jata hai
        // data-lenis-prevent ZAROORI hai: Lenis (components/SmoothScroll.tsx) wheel/touch
        // events poori site par hijack karke unhe page scroll me badal deta hai. Iske bina
        // panel ke andar ungli ghumane par kuch nahi hota — panel scrollable hone ke bawajood
        // scrollTop 0 hi rehta hai (user report 2026-07-23).
        <nav className="nav-mobile" data-lenis-prevent style={{ borderTop: "1px solid var(--w07)", display: "flex", flexDirection: "column", ["--navtop" as string]: scrolled ? "66px" : "118px" } as React.CSSProperties}>
          {NAV_LINKS.filter((l) => !l.hideMobile).map((l) =>
            l.d ? (
              <div key={l.n} className="nav-mob-grp" style={{ borderBottom: "1px solid var(--w06)", padding: "12px 0 6px" }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".14em", color: "var(--dim)", padding: "0 4px 6px" }}>{l.n}</div>
                {l.d.map((c) => (
                  <NavChildRow key={c.n} c={c} onNav={() => setMenuOpen(false)} />
                ))}
              </div>
            ) : (
              <a key={l.n} href={l.h} onClick={() => setMenuOpen(false)} style={{ color: "var(--tx2)", textDecoration: "none", fontSize: 16, fontWeight: 600, padding: "13px 4px", borderBottom: "1px solid var(--w06)" }}>{l.n}</a>
            )
          )}
          {/* Book Demo / Get Started buttons yahan se hata diye (user request 2026-07-23) —
              "Get Started" mobile header me pehle se dikhta hai, isliye menu me dohra tha. */}
        </nav>
      )}

      {/* HERO */}
      {/* hero ko upar-neeche zyada saans (user feedback 2026-07-20) — mobile overrides
          (@media 1080/680/landscape) apne chhote padding par hi rehte hain */}
      <section id="top" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "48px 28px 80px" }}>
        {/* Hero glow hataya (user request 2026-07-21) — highlighted headline text ke peeche koi
            radial wash / light streak nahi; normal typography, clean white background. */}
        {/* Hero left-right layout (user request 2026-07-20: "jaise pehle tha") — text left, live-call video right */}
        <div className="hero-grid" style={{ position: "relative", zIndex: 1, display: "grid", gridTemplateColumns: "1.02fr .98fr", gap: 54, alignItems: "center" }}>
        <div>
          <div className="hin" style={{ display: "inline-flex", alignItems: "center", gap: 9, padding: "9px 18px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--w10)", boxShadow: "0 12px 28px -18px var(--sh2)", fontSize: 13, fontWeight: 700, color: "var(--blue-ink)" }}>
            <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: "#2771E5", animation: "h22pulse 1.6s ease-in-out infinite" }} />
            AI receptionist · live in minutes
          </div>
          <h1 className="hero-h1 hin" style={{ fontWeight: 800, letterSpacing: "-.025em", lineHeight: 1.12, fontSize: "clamp(34px,4.2vw,56px)", margin: "26px 0 0", color: "var(--tx)", animationDelay: ".06s" }}>
            AI Receptionist That Answers<br /><span style={GRAD_TEXT}>Every Call, 24x7.</span>
          </h1>
          <p className="hero-sub hin" style={{ fontSize: 18, lineHeight: 1.7, color: "var(--mut)", maxWidth: 560, margin: "24px 0 0", animationDelay: ".12s" }}>
            Capture every lead with a human-like AI receptionist.{" "}
            <a href="#book-demo" style={{ color: "var(--blue-ink)", fontWeight: 700, textDecoration: "none" }}>Book a demo</a> or <a href="#see-in-action" style={{ color: "var(--blue-ink)", fontWeight: 700, textDecoration: "none" }}>watch it in action</a> to hear your custom agent instantly.
          </p>
          <div className="hero-ctas hin" style={{ display: "flex", gap: 16, marginTop: 34, flexWrap: "wrap", animationDelay: ".18s" }}>
              <a href={APP_URL} target="_blank" rel="noopener noreferrer" className="btnp" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", background: GRAD, color: "#fff", fontWeight: 700, fontSize: 15.5, padding: "15px 32px", borderRadius: 5, boxShadow: "0 16px 36px -14px rgba(39,113,229,.65)" }}>Start Free Trial</a>
              {/* Watch Demo ab naye See-It-In-Action player par le jaata hai (2026-07-16) */}
              <a href="#see-in-action" className="btnp" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 10, background: GRAD, color: "#fff", fontWeight: 700, fontSize: 15.5, padding: "14px 29px", borderRadius: 5, border: "none", boxShadow: "0 14px 30px -14px rgba(39,113,229,.6)" }}>
                <i className="fa-regular fa-circle-play" style={{ fontSize: 17 }} aria-hidden="true" />Watch Demo
              </a>
            </div>
            <div className="hero-checks hin" style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 36, flexWrap: "wrap", animationDelay: ".24s" }}>
              <div style={{ display: "flex", flexShrink: 0 }}>
                {["/images/portrait-melissa.jpg", "/images/portrait-james.jpg", "/images/portrait-priya.jpg", "/images/demo-caller.jpg"].map((src, i) => (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img key={src} src={src} alt="" loading="lazy" style={{ width: 42, height: 42, borderRadius: "50%", objectFit: "cover", border: "2.5px solid var(--surface)", marginLeft: i ? -12 : 0 }} />
                ))}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ display: "inline-flex", gap: 2, color: "#2771E5", fontSize: 14 }} aria-hidden="true">
                    <i className="fa-solid fa-star" /><i className="fa-solid fa-star" /><i className="fa-solid fa-star" /><i className="fa-solid fa-star" /><i className="fa-solid fa-star-half-stroke" />
                  </span>
                  <span style={{ fontSize: 14.5, fontWeight: 700 }}>4.9/5</span>
                </div>
                <div style={{ fontSize: 13.5, color: "var(--mut)", marginTop: 3 }}>Trusted by 5,000+ businesses</div>
              </div>
            </div>
        </div>
        {/* live call card — right column (user request 2026-07-20: left-right layout wapas) */}
        <div ref={heroCardRef} style={{ willChange: "transform", position: "relative", zIndex: 1, minWidth: 0 }}>
          <div className="hin" style={{ animationDelay: ".15s", position: "relative" }}>
            {/* Live-call VIDEO card (user request 2026-07-16: "real user or AI ki call animation, real feel") —
                dashboard mockup ki jagah AI-generated video (Kling, start image Nano Banana) + overlay bubbles.
                Video regenerate karna ho to prompt: "woman in bright kitchen on phone call, talking naturally". */}
            <div className="float-card" style={{ position: "relative", overflow: "hidden", background: "#0a1120", border: "1px solid var(--w09)", borderRadius: 20, boxShadow: "0 34px 80px -36px var(--sh1), 0 14px 34px -22px var(--sh2)", animation: "h22float 6.5s ease-in-out infinite" }}>
              {/* composed split-screen video (user feedback 2026-07-16 v2: audio + lipsync) — dono sides
                  TRANSCRIPT ki recorded audio lipsync ke saath bolte hain; bubbles timeupdate se sync */}
              {/* video par kahin bhi click = sound toggle (user 2026-07-16: "audio sunai nahi de rahi" — sirf button discoverable nahi tha) */}
              <video ref={heroVideoRef} autoPlay muted={heroMuted} loop playsInline poster="/images/hero-live-poster.jpg" onClick={toggleHeroSound} onTimeUpdate={onHeroTime} aria-label="Live call demo: customer talking with the hello22 AI receptionist — click to toggle sound" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block", cursor: "pointer" }}>
                <source src="/videos/hero-live-call.mp4" type="video/mp4" />
              </video>
              {/* seam divider + connection badge — dono sides ke beech */}
              <span aria-hidden="true" style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 2, marginLeft: -1, background: "rgba(255,255,255,.55)", zIndex: 2 }} />
              <span aria-hidden="true" style={{ position: "absolute", left: "50%", top: "40%", transform: "translate(-50%,-50%)", width: 48, height: 48, borderRadius: "50%", background: "#fff", color: "#1e63d6", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 17, boxShadow: "0 14px 30px -10px rgba(5,25,60,.6)", zIndex: 3 }}>
                <span style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "rgba(39,113,229,.45)", animation: "h22ring 1.8s ease-out infinite" }} />
                <i className="fa-solid fa-phone-volume" style={{ position: "relative" }} />
              </span>
              {/* muted hint — badge ke neeche */}
              {heroMuted && (
                <span style={{ position: "absolute", left: "50%", top: "calc(40% + 32px)", transform: "translateX(-50%)", zIndex: 3, background: "rgba(4,8,18,.66)", color: "#fff", fontSize: 10.5, fontWeight: 700, borderRadius: 999, padding: "5px 12px", whiteSpace: "nowrap", pointerEvents: "none", backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)" }}>Tap to unmute</span>
              )}
              {/* sound toggle — autoplay hamesha muted; user click par awaaz + story restart */}
              <button type="button" onClick={toggleHeroSound} className="btnp" style={{ position: "absolute", right: 14, top: 14, zIndex: 4, display: "inline-flex", alignItems: "center", gap: 8, background: heroMuted ? "linear-gradient(135deg,#4d8ef5,#2771E5)" : "rgba(255,255,255,.94)", color: heroMuted ? "#fff" : "#1e63d6", border: "none", borderRadius: 999, padding: "9px 15px", fontWeight: 800, fontSize: 11.5, cursor: "pointer", boxShadow: "0 12px 26px -10px rgba(39,113,229,.6)", fontFamily: "inherit" }}>
                <i className={heroMuted ? "fa-solid fa-volume-high" : "fa-solid fa-volume-xmark"} aria-hidden="true" />
                {heroMuted ? "Hear the call" : "Mute"}
              </button>
              {/* chips/bubbles readable rahen — halka top/bottom wash */}
              <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(5,10,22,.22), transparent 30%, transparent 58%, rgba(5,10,22,.5))", pointerEvents: "none" }} />
              {/* live badge */}
              <div style={{ position: "absolute", top: 14, left: 14, display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,.94)", borderRadius: 999, padding: "7px 14px", boxShadow: "0 12px 26px -12px rgba(5,25,60,.55)", zIndex: 2 }}>
                <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: "#2771E5", animation: "h22pulse 1.6s ease-in-out infinite" }} />
                <span style={{ fontSize: 11.5, fontWeight: 800, color: "#1d2433" }}>Live Call</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: "#60687e" }}>Answered by hello22 AI</span>
              </div>
              {/* call khatam — booking-confirmed POPUP (user request 2026-07-16), chip ki jagah */}
              {heroDone && (
                <div style={{ position: "absolute", inset: 0, zIndex: 5, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(5,10,22,.45)", backdropFilter: "blur(3px)", WebkitBackdropFilter: "blur(3px)", animation: "h22fadeIn .3s ease both" }}>
                  <div style={{ background: "#fff", borderRadius: 18, padding: "22px 26px", width: "min(78%,320px)", textAlign: "center", boxShadow: "0 30px 60px -20px rgba(5,25,60,.7)", animation: "h22popIn .45s cubic-bezier(.2,.7,.2,1) both" }}>
                    <span style={{ display: "inline-flex", width: 54, height: 54, borderRadius: "50%", background: "linear-gradient(150deg,#34d399,#2771E5)", color: "#fff", alignItems: "center", justifyContent: "center", fontSize: 22, boxShadow: "0 14px 28px -12px rgba(34,181,115,.7)" }} aria-hidden="true"><i className="fa-solid fa-check" /></span>
                    <div style={{ fontSize: 17, fontWeight: 800, color: "#1d2433", marginTop: 12 }}>Appointment Confirmed!</div>
                    <p style={{ fontSize: 12.5, color: "#60687e", margin: "8px 0 0", lineHeight: 1.6 }}>Friday · 9:00 AM<br />Olivia Brown — Leaking kitchen tap</p>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 7, marginTop: 13, background: "rgba(39,113,229,.14)", color: "#1a9a5c", fontSize: 11, fontWeight: 800, borderRadius: 999, padding: "6px 14px" }}><i className="fa-regular fa-calendar-check" aria-hidden="true" />Booked via hello22 AI</span>
                  </div>
                </div>
              )}
              {/* conversation bubbles — latest 2, VS card jaisi cycle */}
              <div style={{ position: "absolute", left: 14, right: 14, bottom: 14, display: "flex", flexDirection: "column", gap: 8, zIndex: 2, pointerEvents: "none" }}>
                {heroShown.slice(-2).map((l, i, arr) => (
                  <div key={l.text} style={{ alignSelf: l.role === "caller" ? "flex-start" : "flex-end", maxWidth: "70%", background: "rgba(255,255,255,.95)", borderRadius: l.role === "caller" ? "14px 14px 14px 4px" : "14px 14px 4px 14px", padding: "9px 13px", boxShadow: "0 12px 26px -12px rgba(10,40,90,.55)", animation: "h22bubbleIn .4s ease both", opacity: i === arr.length - 1 ? 1 : 0.72 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                      {l.role === "agent" && (
                        <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "flex-end", gap: 2, height: 8 }}>{[3, 6, 8, 5, 3].map((h, j) => <span key={j} style={{ width: 2.5, height: h, borderRadius: 2, background: "#2771E5" }} />)}</span>
                      )}
                      <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: ".04em", textTransform: "uppercase", color: l.role === "agent" ? "#1e63d6" : "#60687e" }}>{l.role === "agent" ? "Sarah · hello22 AI" : "Olivia · Caller"}</span>
                    </span>
                    <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#1d2433", lineHeight: 1.45 }}>{l.text}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* floating voice button (reference mockup) — card ke right edge par */}
            {/* top 32%→46% (user fix 2026-07-14) — button stat tiles ke upar overlap kar raha tha */}
            <div aria-hidden="true" style={{ position: "absolute", top: "46%", right: -24, width: 62, height: 62, borderRadius: "50%", background: "linear-gradient(135deg,#4d8ef5,#2771E5)", display: "flex", alignItems: "center", justifyContent: "center", gap: 2.5, boxShadow: "0 18px 40px -12px rgba(39,113,229,.75), 0 0 0 6px rgba(39,113,229,.14)", animation: "h22floatSm 7s ease-in-out -2s infinite", zIndex: 2 }}>
              {[9, 16, 24, 15, 8].map((h, i) => <span key={i} style={{ width: 3, height: h, borderRadius: 3, background: "#fff", transformOrigin: "center", animation: `h22eq ${0.8 + i * 0.1}s ease-in-out ${(i * 0.12).toFixed(2)}s infinite` }} />)}
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* WHY BUSINESSES CHOOSE (user screenshot 2026-07-16) — hero ke neeche 4 benefit cards */}
      <section id="why-us" className="sec-alt" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <h2 data-rv style={{ textAlign: "center", fontWeight: 800, fontSize: "clamp(24px,2.4vw,32px)", letterSpacing: "-.02em", margin: 0 }}>
          Why Businesses Choose <span style={GRAD_TEXT}>hello22.ai</span>
        </h2>
        <div className="why-grid" data-rv style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 16, marginTop: 42 }}>
          {[
            { ic: "fa-solid fa-bolt", bg: "linear-gradient(150deg,#4d8ef5,#2771E5)", sh: "rgba(39,113,229,.55)", t1: "Setup In", t2: "Less Than 3 Min", blue: true, d: "Get started in under 3 minutes. It's that easy!" },
            { ic: "fa-solid fa-table-columns", bg: "linear-gradient(150deg,#a78bfa,#7a5cf0)", sh: "rgba(122,92,240,.5)", t1: "Manage Your", t2: "Own Panel", d: "Full control of your AI, calls, appointments & leads." },
            { ic: "fa-solid fa-dollar-sign", bg: "linear-gradient(150deg,#34d399,#2771E5)", sh: "rgba(34,181,115,.5)", t1: "No Hidden", t2: "Fees", d: "Transparent pricing. No lock-in contracts." },
            { ic: "fa-solid fa-handshake", bg: "linear-gradient(150deg,#4d8ef5,#2771E5)", sh: "rgba(39,113,229,.5)", t1: "We Help You", t2: "Setup", d: "Our team will set everything up for you. 100% free." },
          ].map((x) => (
            <div key={x.t2} className="lift" style={{ background: "var(--surface)", border: "1px solid var(--w08)", borderRadius: 16, padding: "30px 22px 26px", textAlign: "center", boxShadow: "0 18px 38px -28px var(--sh2)" }}>
              <span style={{ display: "inline-flex", width: 54, height: 54, borderRadius: "50%", background: x.bg, color: "#fff", alignItems: "center", justifyContent: "center", fontSize: 20, boxShadow: `0 14px 28px -12px ${x.sh}` }} aria-hidden="true"><i className={x.ic} /></span>
              <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.35, marginTop: 16 }}>
                {x.t1}<br /><span style={{ color: x.blue ? "var(--blue-ink)" : "var(--tx)" }}>{x.t2}</span>
              </div>
              <p style={{ fontSize: 13, lineHeight: 1.6, color: "var(--mut)", margin: "10px 0 0" }}>{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SEE IT IN ACTION (user screenshot 2026-07-16, ditto v2 — "font website wale use kr": chip ab hero-badge jaisa,
          display font nahi; panel white; player mein full-width waveform + native-style control bar).
          Play par asli recorded demo call chalti hai (TRANSCRIPT + /audio/demo) — playDemo() pehle se maujood tha, ab wire ho gaya. */}
      <section id="see-in-action" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <div className="action-grid" style={{ padding: "clamp(26px,3.6vw,48px)", display: "grid", gridTemplateColumns: ".95fr 1.05fr", gap: 48, alignItems: "center" }}>
          <div>
            <span data-rv style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "7px 15px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--w10)", boxShadow: "0 12px 28px -18px var(--sh2)", fontSize: 10.5, fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase", color: "var(--blue-ink)" }}>
              <i className="fa-solid fa-wand-magic-sparkles" style={{ fontSize: 10 }} aria-hidden="true" />See It In Action
            </span>
            <h2 data-rv style={{ fontWeight: 800, fontSize: "clamp(25px,2.6vw,34px)", lineHeight: 1.22, letterSpacing: "-.02em", margin: "18px 0 0" }}>
              See Your AI Employee<br /><span style={GRAD_TEXT}>In Action</span>
            </h2>
            <p data-rv style={{ fontSize: 15, lineHeight: 1.65, color: "var(--mut)", maxWidth: 380, margin: "16px 0 0" }}>
              Watch how <span style={{ color: "var(--blue-ink)", fontWeight: 700 }}>hello22.ai answers</span> calls, books appointments and captures leads – 24/7.
            </p>
            <div className="action-checks" data-rv style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "15px 22px", marginTop: 30, maxWidth: 480 }}>
              {["Answers Calls Instantly", "Captures Lead Details", "Books Appointments", "Works 24/7", "Transfers Calls", "No Technical Skills Required"].map((t) => (
                <span key={t} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ width: 21, height: 21, borderRadius: "50%", background: GRAD, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 9, flexShrink: 0, boxShadow: "0 6px 12px -6px rgba(39,113,229,.6)" }} aria-hidden="true"><i className="fa-solid fa-check" /></span>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--tx)" }}>{t}</span>
                </span>
              ))}
            </div>
          </div>
          {/* YouTube demo — card hamesha dark rehta hai, dono themes mein. Poster branded rakha hai
              (logo + title + gradient play), click par asli video mount hota hai. */}
          <div ref={videoBoxRef} data-rv="right" style={{ position: "relative", borderRadius: 18, overflow: "hidden", background: "linear-gradient(115deg,#0a1224 28%,#0e1f45 60%,#1b3f9e)", boxShadow: "0 34px 80px -36px var(--sh1)", aspectRatio: "16 / 9" }}>
            {videoOn ? (
              <iframe
                src={`https://www.youtube.com/embed/${DEMO_VIDEO_ID}?autoplay=1&start=${DEMO_VIDEO_START}&rel=0`}
                title="hello22.ai — AI Voice Assistant Demo"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
              />
            ) : (
              <button type="button" onClick={() => setVideoOn(true)} aria-label="Play the hello22.ai AI Voice Assistant demo video" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", padding: 0, border: "none", background: "none", cursor: "pointer", textAlign: "left", display: "block" }}>
                {/* video ka apna cover thumbnail (user 2026-07-20) — /public se serve hota hai taki
                    YouTube par extra connection na lage aur immutable cache header mile */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/demo-video-cover.jpg" alt="hello22.ai AI Voice Assistant demo — step-by-step tutorial" width={1280} height={720} loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                {/* halka wash — play button ka contrast thumbnail par bhi bana rahe */}
                <span aria-hidden="true" style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, rgba(4,10,24,.42), rgba(4,10,24,.12) 60%)" }} />
                {/* center play */}
                <span className="btnp" style={{ position: "absolute", left: "calc(50% - 35px)", top: "calc(50% - 35px)", width: 70, height: 70, borderRadius: "50%", background: "linear-gradient(135deg,#60a5fa,#2f7bf0)", color: "#fff", fontSize: 21, display: "inline-flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 40px -12px rgba(39,113,229,.8), 0 0 0 10px rgba(59,130,246,.22)", zIndex: 3 }} aria-hidden="true">
                  <i className="fa-solid fa-play" style={{ marginLeft: 4 }} />
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* CHALLENGES + AI EMPLOYEE (user screenshot 2026-07-14, ditto) — left: 4 problem cards, right: checklist + CSS robot */}
      {/* sec-alt band (user feedback 2026-07-14: "isme section define karna hai") — hero se visually alag defined section */}
      <section id="challenges" className="sec-alt" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <div className="chal-grid" style={{ display: "grid", gridTemplateColumns: "1.02fr .98fr", gap: 48, alignItems: "stretch" }}>
          {/* left: challenges */}
          <div>
            <span data-rv style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "7px 15px", borderRadius: 999, background: "rgba(239,77,77,.09)", border: "1px solid rgba(239,77,77,.22)", fontSize: 11, fontWeight: 800, letterSpacing: ".1em", textTransform: "uppercase", color: "#2771E5" }}>
              <i className="fa-solid fa-triangle-exclamation" style={{ fontSize: 10 }} aria-hidden="true" />The Problem
            </span>
            <h2 data-rv style={{ fontWeight: 800, fontSize: "clamp(24px,2.4vw,32px)", lineHeight: 1.25, letterSpacing: "-.02em", margin: "14px 0 0" }}>
              Are You Facing These <span style={GRAD_TEXT}>Challenges?</span>
            </h2>
            <div className="chal-cards" data-rv style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 16, marginTop: 32 }}>
              {[
                { ic: "fa-solid fa-phone-slash", t: "Missed Calls", d: "Every call you can't pick up is revenue walking out the door.", pts: ["Every missed call is a lost customer", "After-hours calls go unanswered"] },
                { ic: "fa-regular fa-clock", t: "Slow Response", d: "Callers expect an answer in seconds — not a call back tomorrow.", pts: ["Leads cool down within minutes", "Callers hang up and move on"] },
                { ic: "fa-solid fa-users", t: "Lost Leads", d: "Unanswered enquiries quietly end up with your competitors.", pts: ["Enquiries slip without follow-up", "Competitors answer first"] },
                { ic: "fa-solid fa-dollar-sign", t: "High Costs", d: "Reception staff for calls and support gets expensive fast.", pts: ["Salaries, training and turnover", "Costs grow as call volume grows"] },
              ].map((x) => (
                // 2x2 grid, brand-gradient icon tiles + top accent bar; equal height via flex column.
                <div key={x.t} className="lift" style={{ position: "relative", overflow: "hidden", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", background: "var(--surface)", border: "1px solid var(--w08)", borderRadius: 16, padding: "28px 22px 24px", boxShadow: "0 18px 38px -28px var(--sh2)" }}>
                  <span aria-hidden="true" style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: GRAD }} />
                  <span style={{ display: "inline-flex", width: 50, height: 50, borderRadius: 14, background: GRAD, color: "#fff", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0, boxShadow: "0 12px 26px -12px rgba(39,113,229,.6)" }} aria-hidden="true"><i className={x.ic} /></span>
                  <div style={{ fontSize: 16.5, fontWeight: 800, marginTop: 16, lineHeight: 1.3 }}>{x.t}</div>
                  <p style={{ fontSize: 13.5, lineHeight: 1.65, color: "var(--mut)", margin: "8px 0 0" }}>{x.d}</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 9, marginTop: "auto", paddingTop: 15, borderTop: "1px solid var(--w07)" }}>
                    {x.pts.map((p) => (
                      <span key={p} style={{ display: "flex", alignItems: "flex-start", gap: 9 }}>
                        <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: "50%", background: "#2771E5", flexShrink: 0, marginTop: 6 }} />
                        <span style={{ fontSize: 13, lineHeight: 1.55, fontWeight: 600, color: "var(--tx3)" }}>{p}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* right: meet your AI employee — VS card remove (user request 2026-07-16: hero mein already
              live-call video hai); text ab poori column mein, checklist 2 columns, vertically centered */}
          <div style={{ alignSelf: "center" }}>
            <span data-rv style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "7px 15px", borderRadius: 999, background: "rgba(39,113,229,.09)", border: "1px solid rgba(39,113,229,.24)", fontSize: 11, fontWeight: 800, letterSpacing: ".1em", textTransform: "uppercase", color: "#1a9a5c" }}>
              <i className="fa-solid fa-wand-magic-sparkles" style={{ fontSize: 10 }} aria-hidden="true" />The Solution
            </span>
            <h2 data-rv style={{ fontWeight: 800, fontSize: "clamp(24px,2.4vw,32px)", lineHeight: 1.25, letterSpacing: "-.02em", margin: "14px 0 0" }}>
              Meet Your <span style={GRAD_TEXT}>AI Employee</span>
            </h2>
            <p data-rv style={{ lineHeight: 1.7, color: "var(--mut)", maxWidth: 480, margin: "18px 0 0" }}>hello22 handles your calls and customer interactions like a pro — 24/7, without breaks, sick days or hold music.</p>
            <ul className="meet-checks" data-rv style={{ listStyle: "none", padding: 0, margin: "28px 0 0", display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 12, maxWidth: 660 }}>
              {[
                "Answers every call instantly",
                "Books appointments automatically",
                "Qualifies and captures leads",
                "Handles FAQs and customer support",
                "Works 24/7, 365 days a year",
                "Never takes a day off",
                "Sends instant summaries after every call",
                "Transfers urgent calls to your team",
              ].map((t) => (
                <li key={t} style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--surface)", border: "1px solid var(--w08)", borderRadius: 12, padding: "13px 15px", boxShadow: "0 10px 24px -20px var(--sh2)" }}>
                  <span style={{ width: 24, height: 24, borderRadius: "50%", background: GRAD, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 10, flexShrink: 0, boxShadow: "0 8px 16px -7px rgba(39,113,229,.65)" }} aria-hidden="true"><i className="fa-solid fa-check" /></span>
                  <span style={{ fontSize: 14.5, fontWeight: 700, color: "var(--tx2)", lineHeight: 1.4 }}>{t}</span>
                </li>
              ))}
            </ul>
            <div data-rv style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 30, flexWrap: "wrap" }}>
              <a href="#see-in-action" className="btnp" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none", background: GRAD, color: "#fff", fontWeight: 700, fontSize: 15, padding: "14px 28px", borderRadius: 5, boxShadow: "0 14px 30px -14px rgba(39,113,229,.65)" }}>
                <i className="fa-regular fa-circle-play" style={{ fontSize: 15 }} aria-hidden="true" />Hear It In Action
              </a>
              <a href="#book-demo" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 700, color: "var(--blue-ink)", textDecoration: "none" }}>Book a demo <i className="fa-solid fa-arrow-right" style={{ fontSize: 12 }} aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS (user screenshot 2026-07-14, ditto) — centered heading + 4 numbered steps, arrows ke saath */}
      <section id="how-it-works" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <h2 data-rv style={{ textAlign: "center", fontWeight: 800, fontSize: "clamp(24px,2.4vw,32px)", letterSpacing: "-.02em", margin: 0 }}>How It Works</h2>
        <div className="hiw4-grid" data-rv style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr auto 1fr auto 1fr", gap: 20, alignItems: "center", marginTop: 46 }}>
          {[
            { n: "1", ic: "fa-solid fa-link", t: "Connect Your Business", d: "Connect your phone number and tools in a few clicks." },
            { n: "2", ic: "fa-solid fa-robot", t: "Train The AI", d: "Train Hello with your business info, FAQs and preferences." },
            { n: "3", ic: "fa-solid fa-rocket", t: "Go Live", d: "Your AI assistant starts answering calls instantly." },
            { n: "4", ic: "fa-solid fa-chart-column", t: "Monitor & Optimize", d: "Track performance and improve results from the dashboard." },
          ].flatMap((s, i, arr) => {
            const step = (
              // icon vertically centered (user feedback 2026-07-14: "icon center mein karo, top per hai")
              <div key={s.t} className="lift" style={{ display: "flex", gap: 16, alignItems: "center", background: "var(--surface)", border: "1px solid var(--w08)", borderRadius: 16, padding: "22px 20px", boxShadow: "0 18px 38px -28px var(--sh2)", height: "100%", boxSizing: "border-box" }}>
                <span style={{ width: 62, height: 62, borderRadius: 16, flexShrink: 0, background: GRAD, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 21, boxShadow: "0 16px 32px -14px rgba(39,113,229,.65)" }} aria-hidden="true"><i className={s.ic} /></span>
                <div style={{ minWidth: 0 }}>
                  <span style={{ display: "inline-flex", width: 24, height: 24, borderRadius: "50%", background: GRAD, color: "#fff", alignItems: "center", justifyContent: "center", fontSize: 11.5, fontWeight: 800, boxShadow: "0 6px 14px -6px rgba(39,113,229,.6)" }}>{s.n}</span>
                  <div style={{ fontSize: 15.5, fontWeight: 800, lineHeight: 1.3, marginTop: 8, maxWidth: 160 }}>{s.t}</div>
                  <p style={{ fontSize: 13, color: "var(--mut)", lineHeight: 1.6, margin: "8px 0 0", maxWidth: 180 }}>{s.d}</p>
                </div>
              </div>
            );
            return i < arr.length - 1
              ? [step, <i key={`arr-${i}`} className="fa-solid fa-arrow-right-long hiw-arrow" style={{ color: "var(--dim2)", fontSize: 16, alignSelf: "center" }} aria-hidden="true" />]
              : [step];
          })}
        </div>
      </section>

      {/* ONE DASHBOARD (user screenshot 2026-07-14, ditto) — left text + checklist, right bada dashboard mockup */}
      <section id="product" className="sec-alt" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <div className="dash2-grid" style={{ display: "grid", gridTemplateColumns: ".82fr 1.18fr", gap: 46, alignItems: "center" }}>
          <div>
            <h2 data-rv style={{ fontWeight: 800, fontSize: "clamp(24px,2.4vw,32px)", lineHeight: 1.25, letterSpacing: "-.02em", margin: 0 }}>
              Everything You Need<br />In <span style={GRAD_TEXT}>One Dashboard</span>
            </h2>
            <p data-rv style={{ fontSize: 15.5, lineHeight: 1.65, color: "var(--mut)", maxWidth: 400, margin: "18px 0 0" }}>Manage calls, leads, appointments and analytics – all from a single, easy to use dashboard.</p>
            <ul data-rv style={{ listStyle: "none", padding: 0, margin: "24px 0 0", display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                "Real-time call monitoring",
                "Lead and appointment tracking",
                "Advanced analytics",
                "Team and performance insights",
              ].map((t) => (
                <li key={t} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <i className="fa-solid fa-check" style={{ color: "var(--blue-ink)", fontSize: 14, flexShrink: 0 }} aria-hidden="true" />
                  <span style={{ fontSize: 15, fontWeight: 600, color: "var(--tx2)" }}>{t}</span>
                </li>
              ))}
            </ul>
          </div>
          {/* bada dashboard mockup — hero wale se alag widgets: bar chart + donut + activity feed */}
          <div data-rv="right" style={{ position: "relative", display: "flex", overflow: "hidden", background: "var(--hero-card)", border: "1px solid var(--w09)", borderRadius: 20, boxShadow: "0 34px 80px -36px var(--sh1), 0 14px 34px -22px var(--sh2)" }}>
            <div className="dash2-side" style={{ width: 148, flexShrink: 0, borderRight: "1px solid var(--w08)", padding: "18px 12px", display: "flex", flexDirection: "column", gap: 22, background: "var(--w04)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={isLight ? LOGO_LIGHT : LOGO} alt="hello22.ai" style={{ height: 20, width: "auto", alignSelf: "flex-start", filter: "var(--logo-filter)" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {[
                  { ic: "fa-solid fa-table-columns", n: "Overview", a: true },
                  { ic: "fa-solid fa-phone", n: "Calls", a: false },
                  { ic: "fa-solid fa-user-plus", n: "Leads", a: false },
                  { ic: "fa-regular fa-calendar-check", n: "Appointments", a: false },
                  { ic: "fa-solid fa-chart-line", n: "Analytics", a: false },
                  { ic: "fa-solid fa-gear", n: "Settings", a: false },
                ].map((m) => (
                  <span key={m.n} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 11.5, fontWeight: m.a ? 700 : 600, color: m.a ? "var(--blue-ink)" : "var(--mut2)", background: m.a ? "rgba(39,113,229,.12)" : "transparent", border: m.a ? "1px solid rgba(39,113,229,.28)" : "1px solid transparent", borderRadius: 9, padding: "7px 9px", whiteSpace: "nowrap" }}>
                    <i className={m.ic} style={{ fontSize: 11, width: 14, textAlign: "center", flexShrink: 0 }} aria-hidden="true" />{m.n}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 0, padding: "14px 16px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 11, color: "var(--mut2)", fontWeight: 600 }}>
                  Welcome, Sarah
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/avatar-sarah.jpg" alt="" loading="lazy" style={{ width: 24, height: 24, borderRadius: "50%", objectFit: "cover", border: "1.5px solid var(--w12)" }} />
                  <i className="fa-solid fa-chevron-down" style={{ fontSize: 8 }} aria-hidden="true" />
                </span>
              </div>
              <div className="dash2-stats" style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 8, marginTop: 10 }}>
                {[
                  // User final stats (2026-07-14) — hero dashboard se sync: missed 0, conversion 99.99%
                  { l: "Total Calls", v: "1,248", d: "+18.6%" },
                  { l: "Answered Calls", v: "1,248", d: "100%" },
                  { l: "Missed Calls", v: "0", d: "0%" },
                  { l: "Conversion Rate", v: "99.99%", d: "+8.7%" },
                ].map((s) => (
                  <div key={s.l} style={{ background: "var(--w04)", border: "1px solid var(--w08)", borderRadius: 12, padding: "10px 11px", minWidth: 0 }}>
                    <div style={{ fontSize: 10, color: "var(--mut2)", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.l}</div>
                    <div style={{ fontFamily: SUB, fontSize: 17, fontWeight: 700, marginTop: 3, letterSpacing: "-.01em" }}>{s.v}</div>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 9.5, fontWeight: 700, color: "#2771E5", marginTop: 4 }}><i className="fa-solid fa-arrow-trend-up" style={{ fontSize: 8 }} aria-hidden="true" />{s.d}</div>
                  </div>
                ))}
              </div>
              <div className="dash2-body" style={{ display: "grid", gridTemplateColumns: "1fr .95fr 1fr", gap: 8, marginTop: 8 }}>
                {/* Calls Overview — bar chart Mon–Sun */}
                <div style={{ background: "var(--w04)", border: "1px solid var(--w08)", borderRadius: 12, padding: "11px 12px", minWidth: 0 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700 }}>Calls Overview</div>
                  <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", fontSize: 8, color: "var(--mut3)", fontWeight: 600, padding: "0 0 14px", flexShrink: 0, textAlign: "right" }}>
                      {["600", "450", "300", "150", "0"].map((v) => <span key={v}>{v}</span>)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <svg viewBox="0 0 220 110" aria-hidden="true" style={{ width: "100%", height: "auto", display: "block" }}>
                        <defs>
                          <linearGradient id="h22barGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#4d8ef5" />
                            <stop offset="100%" stopColor="#2771E5" stopOpacity=".55" />
                          </linearGradient>
                        </defs>
                        {[2, 29, 56, 83, 108].map((y) => <line key={y} x1="0" y1={y} x2="220" y2={y} stroke="var(--w08)" strokeWidth="1" />)}
                        {[36, 58, 92, 76, 104, 64, 30].map((h, i) => (
                          <rect key={i} x={8 + i * 30} y={108 - h} width={16} height={h} rx="5" fill="url(#h22barGrad)" />
                        ))}
                      </svg>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 8, color: "var(--mut3)", fontWeight: 600, marginTop: 4, padding: "0 4px" }}>
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}
                      </div>
                    </div>
                  </div>
                </div>
                {/* Top Sources — donut + legend */}
                <div style={{ background: "var(--w04)", border: "1px solid var(--w08)", borderRadius: 12, padding: "11px 12px", minWidth: 0 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700 }}>Top Sources</div>
                  {/* donut chhota + legend flexible (overlap fix 2026-07-14) — tang width par legend neeche wrap hoti hai */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-start", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
                    <svg viewBox="0 0 42 42" aria-hidden="true" style={{ width: 68, height: 68, flexShrink: 0 }}>
                      {[
                        { v: 45, o: 25, c: "#2771E5" },
                        { v: 20, o: -20, c: "#4d8ef5" },
                        { v: 15, o: -40, c: "#064BB7" },
                        { v: 20, o: -55, c: "#86b3f7" },
                      ].map((seg, i) => (
                        <circle key={i} cx="21" cy="21" r="15.9155" fill="none" stroke={seg.c} strokeWidth="6" strokeDasharray={`${seg.v} ${100 - seg.v}`} strokeDashoffset={seg.o} />
                      ))}
                    </svg>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0, flex: "0 1 auto" }}>
                      {[
                        { n: "Google", p: "45%", c: "#2771E5" },
                        { n: "Website", p: "20%", c: "#4d8ef5" },
                        { n: "Facebook", p: "15%", c: "#064BB7" },
                        { n: "Other", p: "20%", c: "#86b3f7" },
                      ].map((l) => (
                        <span key={l.n} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 9.5, fontWeight: 600, color: "var(--mut)", whiteSpace: "nowrap", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>
                          <span style={{ width: 7, height: 7, borderRadius: "50%", background: l.c, flexShrink: 0 }} />{l.n} {l.p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                {/* Recent Activity */}
                <div style={{ background: "var(--w04)", border: "1px solid var(--w08)", borderRadius: 12, padding: "11px 12px", minWidth: 0 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700 }}>Recent Activity</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 9, marginTop: 10 }}>
                    {[
                      { ic: "fa-solid fa-user-plus", c: "#2771E5", bg: "rgba(34,181,115,.14)", t: "New lead captured", n: "Jane Cooper", w: "2m ago" },
                      { ic: "fa-regular fa-calendar-check", c: "var(--blue-ink)", bg: "rgba(39,113,229,.12)", t: "Appointment booked", n: "Robert Fox", w: "10m ago" },
                      { ic: "fa-solid fa-phone", c: "#2771E5", bg: "rgba(34,181,115,.14)", t: "Call completed", n: "Brooklyn Simmons", w: "1h ago" },
                      { ic: "fa-solid fa-user-plus", c: "#2771E5", bg: "rgba(34,181,115,.14)", t: "New lead captured", n: "Cameron Williamson", w: "2h ago" },
                    ].map((a, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, minWidth: 0 }}>
                        <span style={{ width: 22, height: 22, borderRadius: 7, flexShrink: 0, background: a.bg, color: a.c, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 9 }} aria-hidden="true"><i className={a.ic} /></span>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 10, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.t}</div>
                          <div style={{ fontSize: 9, color: "var(--mut3)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.n}</div>
                        </div>
                        <span style={{ fontSize: 8.5, color: "var(--mut3)", flexShrink: 0 }}>{a.w}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI RECEPTIONIST — Murf-style 6-card feature grid (user screenshots 2026-07-20) */}
      <section id="receptionist" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <div data-rv style={{ textAlign: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 9, padding: "8px 17px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--w10)", boxShadow: "0 12px 28px -18px var(--sh2)", fontSize: 11.5, fontWeight: 800, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--blue-ink)" }}>
            <i className="fa-solid fa-headset" style={{ fontSize: 11 }} aria-hidden="true" />AI Receptionist
          </span>
        </div>
        <h2 data-rv style={{ textAlign: "center", fontWeight: 800, fontSize: "clamp(28px,3.4vw,44px)", letterSpacing: "-.02em", margin: "16px 0 0" }}>
          AI Receptionist That <span style={GRAD_TEXT}>Never Misses A Call</span>
        </h2>
        <p data-rv style={{ textAlign: "center", lineHeight: 1.65, color: "var(--mut)", maxWidth: 620, margin: "16px auto 0" }}>
          Purpose-built for busy front desks — hello22 plugs into your tools, sounds human, and keeps up no matter how many calls come in.
        </p>
        <div className="mfeat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 16, marginTop: 44 }}>
          {RECEPTION_FEATS.map((f) => (
            <div key={f.t} data-rv className="lift" style={{ background: "var(--surface)", border: "1px solid var(--w08)", borderRadius: 16, padding: "28px 26px", boxShadow: "0 18px 38px -28px var(--sh2)", display: "flex", flexDirection: "column" }}>
              <span style={{ display: "inline-flex", width: 54, height: 54, borderRadius: 15, background: GRAD, color: "#fff", alignItems: "center", justifyContent: "center", fontSize: 20, boxShadow: "0 12px 26px -12px rgba(39,113,229,.6)" }} aria-hidden="true"><i className={f.ic} /></span>
              <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: "-.01em", marginTop: 17 }}>{f.t}</div>
              <p style={{ lineHeight: 1.65, color: "var(--mut)", margin: "9px 0 0" }}>{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BUILT FOR EVERY INDUSTRY (user mockup 2026-07-16, ditto) — pehle #product ke andar chhota icon-grid tha,
          ab apna section: chip + photo cards (10 industries, AI-generated photos) + View All button */}
      <section id="industries" className="sec-alt" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <div data-rv style={{ textAlign: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 9, padding: "8px 17px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--w10)", boxShadow: "0 12px 28px -18px var(--sh2)", fontSize: 11.5, fontWeight: 800, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--blue-ink)" }}>
            <i className="fa-solid fa-users" style={{ fontSize: 11 }} aria-hidden="true" />Industries We Serve
          </span>
        </div>
        <h2 data-rv style={{ textAlign: "center", fontWeight: 800, fontSize: "clamp(28px,3.4vw,44px)", letterSpacing: "-.02em", margin: "16px 0 0" }}>
          Built For <span style={GRAD_TEXT}>Every Industry</span>
        </h2>
        <p data-rv style={{ textAlign: "center", fontSize: 16, lineHeight: 1.65, color: "var(--mut)", maxWidth: 520, margin: "16px auto 0" }}>
          Our AI voice assistant adapts to your industry needs and helps you save time, capture leads and grow your business.
        </p>
        <div className="ind2-grid" data-rv style={{ display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: 16, marginTop: 44 }}>
          {[
            { img: "/images/industries/real-estate.jpg", ic: "fa-solid fa-house", t: "Real Estate", d: "Qualify property leads, schedule inspections and follow up with buyers automatically." },
            { img: "/images/industries/healthcare.jpg", ic: "fa-solid fa-briefcase-medical", t: "Healthcare", d: "Book appointments, answer patient enquiries and reduce front-desk workload." },
            { img: "/images/industries/law-firms.jpg", ic: "fa-solid fa-scale-balanced", t: "Law Firms", d: "Handle client intake, consultation bookings and case enquiries 24/7." },
            { img: "/images/industries/ecommerce.jpg", ic: "fa-solid fa-cart-shopping", t: "E-commerce", d: "Answer product questions, recover abandoned carts and increase sales." },
            { img: "/images/industries/education.jpg", ic: "fa-solid fa-graduation-cap", t: "Education", d: "Manage admissions, answer student enquiries and schedule appointments." },
            { img: "/images/industries/home-services.jpg", ic: "fa-solid fa-wrench", t: "Home Services", d: "Capture leads, schedule jobs and manage customer calls automatically." },
            { img: "/images/industries/accounting.jpg", ic: "fa-solid fa-calculator", t: "Accounting", d: "Handle client enquiries, book consultations and collect important information." },
            { img: "/images/industries/insurance.jpg", ic: "fa-solid fa-shield-halved", t: "Insurance", d: "Qualify prospects, answer policy questions and book appointments." },
            { img: "/images/industries/automotive.jpg", ic: "fa-solid fa-car", t: "Automotive", d: "Schedule service bookings, answer calls and generate more leads." },
            { img: "/images/industries/travel.jpg", ic: "fa-solid fa-plane", t: "Travel & Tourism", d: "Answer travel enquiries, capture bookings and support customers around the clock." },
          ].map((x) => (
            <div key={x.t} className="lift" style={{ background: "var(--surface)", borderRadius: 16, border: "1px solid var(--w08)", boxShadow: "0 18px 38px -28px var(--sh2)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <div style={{ position: "relative", marginBottom: 30 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.img} alt={x.t} loading="lazy" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block" }} />
                <span style={{ position: "absolute", left: "50%", bottom: -26, transform: "translateX(-50%)", width: 52, height: 52, borderRadius: "50%", background: "var(--surface)", color: "var(--blue-ink)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 18, border: "1px solid rgba(39,113,229,.25)", boxShadow: "0 10px 22px -10px rgba(39,113,229,.45)" }} aria-hidden="true"><i className={x.ic} /></span>
              </div>
              <div style={{ padding: "0 16px 16px", textAlign: "center", display: "flex", flexDirection: "column", flex: 1 }}>
                <div style={{ fontSize: 16, fontWeight: 800 }}>{x.t}</div>
                <p style={{ fontSize: 12.5, lineHeight: 1.6, color: "var(--mut)", margin: "8px 0 0" }}>{x.d}</p>
                <div style={{ marginTop: "auto", paddingTop: 14, borderTop: "1px solid var(--w07)" }}>
                  <a href="#book-demo" style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 700, color: "var(--blue-ink)", textDecoration: "none" }}>Read More <i className="fa-solid fa-arrow-right" style={{ fontSize: 11 }} aria-hidden="true" /></a>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div data-rv style={{ textAlign: "center", marginTop: 38 }}>
          <a href="#book-demo" className="btnp" style={{ display: "inline-flex", alignItems: "center", gap: 11, background: GRAD, color: "#fff", fontWeight: 700, fontSize: 15.5, padding: "15px 30px", borderRadius: 5, textDecoration: "none", boxShadow: "0 16px 36px -14px rgba(39,113,229,.65)" }}>
            <i className="fa-solid fa-table-cells-large" style={{ fontSize: 15 }} aria-hidden="true" />View All Industries
          </a>
        </div>
      </section>

      {/* VOICES — wapas restore (user request 2026-07-14: "voice wala section wapas liyao") */}
      <section id="voices" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <div data-rv style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 20, flexWrap: "wrap" }}>
          <div>
            {/* fonts naye design ke (user feedback 2026-07-14) — Conthrax display font nahi */}
            <div style={{ ...eyebrow, fontFamily: "inherit" }}>Natural AI voices</div>
            <h2 style={{ ...h2, maxWidth: 660, fontFamily: "inherit", fontWeight: 800, letterSpacing: "-.02em", fontSize: "clamp(24px,2.4vw,32px)", lineHeight: 1.25 }}><b style={BD}>Pick a Voice.</b><br />Click to <span style={HL}>Hear It Speak</span>.</h2>
          </div>
          <button
            onClick={() => {
              if (showAllVoices && playingVoice !== null && playingVoice >= voicePreview) { stopVoice(); setPlayingVoice(null); }
              setShowAllVoices((s) => !s);
            }}
            style={ghost}
          >
            {showAllVoices ? <><BtnTxt t="Show fewer voices" /> <i className="fa-solid fa-arrow-up" style={{ fontSize: 12 }} /></> : <><BtnTxt t="Explore all voices" /> <i className="fa-solid fa-arrow-right" style={{ fontSize: 12 }} /></>}
          </button>
        </div>
        <div className="voices-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 12, marginTop: 36 }}>
          {(showAllVoices ? VOICES : VOICES.slice(0, voicePreview)).map((v, i) => {
            const playing = i === playingVoice;
            const hl = i === voice || playing;
            const pals = [["rgba(39,113,229,.18)", "var(--blue-ink2)"], ["rgba(39,113,229,.16)", "var(--cyan)"], ["rgba(39,113,229,.18)", "var(--violet)"]][i % 3];
            return (
              <div key={v.id} data-rv={i < 8 ? "" : undefined} onClick={() => toggleVoice(i)} role="button" aria-pressed={playing} style={{ display: "flex", alignItems: "center", gap: 11, padding: "11px 13px", borderRadius: 14, cursor: "pointer", transition: "all .25s ease", background: hl ? "rgba(39,113,229,.12)" : "var(--surface)", border: hl ? "1px solid rgba(39,113,229,.5)" : "1px solid var(--w08)", boxShadow: hl ? "0 14px 32px -20px rgba(39,113,229,.5)" : "none" }}>
                <span style={{ position: "relative", width: 40, height: 40, borderRadius: "50%", flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", background: pals[0], color: pals[1], fontSize: 12 }}>
                  {playing && <span style={{ position: "absolute", inset: 0, borderRadius: "50%", background: GRAD, opacity: .35, animation: "h22ring 1.6s ease-out infinite" }} />}
                  <i className={`fa-solid ${playing ? "fa-stop" : "fa-play"}`} style={{ position: "relative", marginLeft: playing ? 0 : 2 }} />
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontWeight: 700, fontSize: 14.5 }}>{v.id}</span>
                  <span style={{ display: "block", fontSize: 12.5, color: "var(--mut2)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: 2 }}>{v.desc}</span>
                </span>
                {playing ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 2.5, height: 20, flexShrink: 0 }}>{Array.from({ length: 4 }).map((_, j) => <span key={j} style={{ width: 3, borderRadius: 3, background: "var(--blue-ink2)", height: 7 + (j % 3) * 5, transformOrigin: "center", animation: `h22eq ${0.5 + (j % 3) * 0.15}s ease-in-out ${(j * 0.08).toFixed(2)}s infinite` }} />)}</span>
                ) : (
                  <i className="fa-solid fa-chevron-right" style={{ fontSize: 10, color: "var(--dim2)", flexShrink: 0 }} />
                )}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 18 }}>
          <p style={{ fontSize: 13, color: "var(--dim)", margin: 0 }}>Preview voices may sound lighter than the production voice engine.</p>
        </div>
      </section>

      {/* FRONT DESK TABS (user reference 2026-07-14) — centered heading + tab pills + feature grid + screenshot */}
      {/* sec-alt = white bg (user feedback 2026-07-14: reference jaisa bilkul same) */}
      <section id="front-desk" className="sec-alt" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <h2 data-rv style={{ textAlign: "center", fontWeight: 800, fontSize: "clamp(24px,2.4vw,32px)", letterSpacing: "-.02em", lineHeight: 1.25, margin: 0 ,textTransform:"capitalize"}}>Hello22 Can Run Your Entire Office</h2>
        <p data-rv style={{ textAlign: "center", fontSize: 15.5, lineHeight: 1.65, color: "var(--mut)", maxWidth: 600, margin: "16px auto 0" }}>hello22 takes care of your day-to-day reception tasks — making life easier for you and your team.</p>
        {/* tab pills */}
        <div data-rv className="office-tabs" style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 4, margin: "34px auto 0", background: "var(--surface)", border: "1px solid var(--w08)", borderRadius: 14, padding: 6, width: "fit-content", maxWidth: "100%", boxShadow: "0 14px 30px -24px var(--sh2)" }}>
          {OFFICE_TABS.map((t, i) => (
            <button key={t.tab} type="button" onClick={() => setOfficeTab(i)} aria-pressed={i === officeTab} style={{ border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: 700, padding: "11px 18px", borderRadius: 5, background: i === officeTab ? GRAD : "transparent", color: i === officeTab ? "#fff" : "var(--tx2)", transition: "all .25s ease", whiteSpace: "nowrap", boxShadow: i === officeTab ? "0 10px 22px -10px rgba(39,113,229,.7)" : "none" }}>{t.tab}</button>
          ))}
        </div>
        {/* active tab content — left 2x2 feature blocks, right screenshot */}
        <div className="office-grid" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,600px)", gap: 44, alignItems: "center", marginTop: 46 }}>
          <div className="office-feats" style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "30px 28px" }}>
            {OFFICE_TABS[officeTab].feats.map((f) => (
              // reference jaisa: gradient tile + white icon, bade titles
              <div key={`${officeTab}-${f.t}`} className="lift" style={{ animation: "h22rise .45s ease both", background: "var(--surface)", border: "1px solid var(--w08)", borderRadius: 16, padding: "24px 22px", boxShadow: "0 18px 38px -28px var(--sh2)", height: "100%", boxSizing: "border-box" }}>
                <span style={{ display: "inline-flex", width: 56, height: 56, borderRadius: 16, background: GRAD, color: "#fff", alignItems: "center", justifyContent: "center", fontSize: 21, boxShadow: "0 12px 26px -12px rgba(39,113,229,.6)" }} aria-hidden="true"><i className={f.ic} /></span>
                <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: "-.01em", marginTop: 16 }}>{f.t}</div>
                <p style={{ fontSize: 14, lineHeight: 1.65, color: "var(--mut)", margin: "9px 0 0" }}>{f.d}</p>
              </div>
            ))}
          </div>
          {/* screenshot collage (reference jaisa): gradient-frame desktop shot + aage overlapping phone panel */}
          <div style={{ position: "relative", margin: "0 0 36px 24px" }}>
            <div key={OFFICE_TABS[officeTab].img + officeTab} style={{ borderRadius: 18, padding: 6, background: "linear-gradient(140deg,#cfe0ff,#4d8ef5)", boxShadow: "0 34px 74px -30px rgba(30,80,190,.45)", animation: "h22rise .5s ease both" }}>
              {/* fixed-frame + eager load — tab switch par poori image turant dikhe, aadhi-painted nahi */}
              <div style={{ borderRadius: 13, overflow: "hidden", aspectRatio: "1.94", background: "#fff" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={OFFICE_TABS[officeTab].img} alt={`hello22 app — ${OFFICE_TABS[officeTab].tab}`} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "left top", display: "block" }} />
              </div>
            </div>
            {/* phone image bhi tab ke saath badalti hai (user fix 2026-07-14: "phone wali image nahi refresh hoti") */}
            <div key={`p-${officeTab}`} className="office-phone" aria-hidden="true" style={{ position: "absolute", left: -24, bottom: -32, width: "34%", borderRadius: 16, padding: 5, background: "linear-gradient(140deg,#eaf2ff,#7aa8f7)", boxShadow: "0 26px 54px -22px rgba(30,80,190,.5)", animation: "h22rise .5s ease both" }}>
              <div style={{ borderRadius: 12, overflow: "hidden", aspectRatio: "0.62", background: "#fff" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={OFFICE_TABS[officeTab].imgP} alt="" style={{ height: "100%", width: "auto", maxWidth: "none", display: "block" }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FRONT DESK CALLS — Murf-style capability grid + gradient CTA (user screenshots 2026-07-20) */}
      <section id="frontdesk-calls" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <div data-rv style={{ textAlign: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 9, padding: "8px 17px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--w10)", boxShadow: "0 12px 28px -18px var(--sh2)", fontSize: 11.5, fontWeight: 800, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--blue-ink)" }}>
            <i className="fa-solid fa-phone-volume" style={{ fontSize: 11 }} aria-hidden="true" />Front Desk
          </span>
        </div>
        <h2 data-rv style={{ textAlign: "center", fontWeight: 800, fontSize: "clamp(28px,3.4vw,44px)", letterSpacing: "-.02em", lineHeight: 1.18, margin: "16px 0 0" }}>
          Handle All Front Desk Calls,<br />With <span style={GRAD_TEXT}>hello22&apos;s AI Receptionist</span>
        </h2>
        <p data-rv style={{ textAlign: "center", lineHeight: 1.65, color: "var(--mut)", maxWidth: 620, margin: "16px auto 0" }}>
          Booking, routing, qualifying, answering — everything your front desk does on the phone, handled automatically on every call.
        </p>
        <div className="mfeat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 16, marginTop: 44 }}>
          {FRONTDESK_FEATS.map((f) => (
            <div key={f.t} data-rv className="lift" style={{ background: "var(--surface)", border: "1px solid var(--w08)", borderRadius: 16, padding: "28px 26px", boxShadow: "0 18px 38px -28px var(--sh2)", display: "flex", flexDirection: "column" }}>
              <span style={{ display: "inline-flex", width: 54, height: 54, borderRadius: 15, background: GRAD, color: "#fff", alignItems: "center", justifyContent: "center", fontSize: 20, boxShadow: "0 12px 26px -12px rgba(39,113,229,.6)" }} aria-hidden="true"><i className={f.ic} /></span>
              <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: "-.01em", marginTop: 17 }}>{f.t}</div>
              <p style={{ lineHeight: 1.65, color: "var(--mut)", margin: "9px 0 0" }}>{f.d}</p>
            </div>
          ))}
        </div>
        <div data-rv style={{ textAlign: "center", marginTop: 40 }}>
          <a href="#book-demo" className="btnp" style={{ display: "inline-flex", alignItems: "center", gap: 11, background: GRAD, color: "#fff", fontWeight: 700, fontSize: 16, padding: "15px 34px", borderRadius: 5, textDecoration: "none", boxShadow: "0 18px 40px -16px rgba(39,113,229,.7)" }}>Contact Sales <i className="fa-solid fa-arrow-right" style={{ fontSize: 13 }} aria-hidden="true" /></a>
        </div>
      </section>

      {/* REAL RESULTS FROM REAL BUSINESSES (user screenshot 2026-07-14, ditto) — 4 stat cards */}
      <section style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "64px 28px 76px" }}>
        <h2 data-rv style={{ textAlign: "center", fontWeight: 800, fontSize: "clamp(24px,2.4vw,32px)", letterSpacing: "-.02em", margin: 0 }}>Real Results From Real Businesses</h2>
        <div className="res4-grid" data-rv style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 16, marginTop: 40 }}>
          {[
            // numbers count-up hote hain (user request 2026-07-14: "animated text")
            { n: 40, sx: "%", t: "Increase In Leads", d: "On average increase in qualified leads." },
            { n: 80, sx: "%", t: "Faster Response", d: "Calls answered instantly, every time." },
            { n: 24, sx: "/7", t: "Always Available", d: "Never miss a call or opportunity." },
            { n: 50, sx: "%", t: "Cost Reduction", d: "Reduce operational and staffing costs." },
          ].map((s) => (
            <div key={s.t} className="lift" style={{ background: "var(--surface)", border: "1px solid var(--w08)", borderRadius: 14, padding: "30px 20px 26px", textAlign: "center", boxShadow: "0 18px 38px -28px var(--sh2)" }}>
              <div style={{ fontSize: "clamp(30px,3vw,40px)", fontWeight: 800, letterSpacing: "-.02em", color: "var(--blue-ink)", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}><CountUp end={s.n} suffix={s.sx} /></div>
              <div style={{ fontSize: 15, fontWeight: 800, marginTop: 12 }}>{s.t}</div>
              <p style={{ fontSize: 13, color: "var(--mut)", lineHeight: 1.6, margin: "8px 0 0" }}>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WHAT OUR CUSTOMERS SAY — reference UI (user screenshot 2026-07-14): centered header + left
          Google-rating column + right review cards (stars top, quote, divider, avatar + quote mark) */}
      <section id="testimonials" className="sec-alt" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <div data-rv style={{ textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", padding: "8px 17px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--w10)", boxShadow: "0 12px 28px -18px var(--sh2)", fontSize: 11.5, fontWeight: 800, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--blue-ink)" }}>Testimonials</div>
          <h2 style={{ fontWeight: 800, fontSize: "clamp(24px,2.4vw,32px)", letterSpacing: "-.02em", margin: "12px 0 0" }}>What Our Customers Say</h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.65, color: "var(--mut)", maxWidth: 640, margin: "14px auto 0" }}>We&apos;re proud of the calls we answer and the businesses we help grow. Here&apos;s what a few of our customers had to say about their AI receptionist.</p>
        </div>
        <div className="testi5-grid" style={{ display: "grid", gridTemplateColumns: "280px minmax(0,1fr)", gap: 30, alignItems: "center", marginTop: 46 }}>
          {/* left: heading + Google rating + reviews CTA */}
          <div data-rv>
            <h3 style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.3, letterSpacing: "-.02em", margin: 0 }}>What Our <span style={GRAD_TEXT}>Customers Say</span></h3>
            <div style={{ display: "flex", alignItems: "center", gap: 13, marginTop: 24 }}>
              <svg viewBox="0 0 48 48" aria-hidden="true" style={{ width: 42, height: 42, flexShrink: 0 }}>
                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.2-.1-2.3-.4-3.5z"/>
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
                <path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4 5.5l6.3 5.3C41.4 35.4 44 30.1 44 24c0-1.2-.1-2.3-.4-3.5z"/>
              </svg>
              <div>
                <div style={{ fontSize: 15.5, fontWeight: 800 }}>Google Rating</div>
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 4 }}>
                  <span aria-hidden="true" style={{ display: "inline-flex", gap: 2, color: "#f6a723", fontSize: 13 }}>
                    {[0, 1, 2, 3, 4].map((i) => <i key={i} className="fa-solid fa-star" />)}
                  </span>
                  <span style={{ fontSize: 14.5, fontWeight: 800 }}>4.9<span style={{ color: "var(--mut)", fontWeight: 600 }}>/5</span></span>
                </div>
              </div>
            </div>
            <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="btnp" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none", background: GRAD, color: "#fff", fontWeight: 700, fontSize: 14.5, padding: "14px 26px", borderRadius: 5, marginTop: 26, boxShadow: "0 14px 30px -14px rgba(39,113,229,.7)" }}>Read Google Reviews<i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: 11 }} aria-hidden="true" /></a>
          </div>
          {/* right: sliding carousel — 9 reviews, auto-slide 5s + clickable dots */}
          <div data-rv="right" style={{ minWidth: 0 }}>
            <div style={{ overflow: "hidden", margin: "0 -9px" }}>
              <div style={{ display: "flex", transition: "transform .55s cubic-bezier(.4,.1,.2,1)", transform: `translateX(-${testiPage * 100}%)` }}>
                {TESTI2.map((t) => {
                  const full = Math.floor(t.stars);
                  return (
                    <div key={t.name} style={{ flex: `0 0 ${100 / testiPerView}%`, minWidth: 0, padding: "0 9px", boxSizing: "border-box" }}>
                      <div style={{ height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", background: "var(--surface)", border: "1px solid var(--w08)", borderRadius: 16, padding: "24px 24px 20px", boxShadow: "0 18px 38px -28px var(--sh2)" }}>
                        <span aria-hidden="true" style={{ display: "inline-flex", gap: 3, color: "#f6a723", fontSize: 15 }}>
                          {Array.from({ length: full }).map((_, i) => <i key={i} className="fa-solid fa-star" />)}
                          {t.stars % 1 !== 0 && <i className="fa-solid fa-star-half-stroke" />}
                        </span>
                        <p style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--tx2)", margin: "14px 0 0", flex: 1 }}>{t.quote}</p>
                        <div style={{ display: "flex", alignItems: "center", gap: 12, borderTop: "1px solid var(--w07)", marginTop: 18, paddingTop: 16 }}>
                          <TestiAvatar t={t} size={42} />
                          <span style={{ flex: 1, minWidth: 0 }}>
                            <span style={{ display: "block", fontSize: 14, fontWeight: 800 }}>{t.name}</span>
                            <span style={{ display: "block", fontSize: 12.5, color: "var(--mut)", marginTop: 2 }}>{t.role}</span>
                          </span>
                          <i className="fa-solid fa-quote-right" aria-hidden="true" style={{ fontSize: 30, color: "var(--w14)", flexShrink: 0 }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* prev/next arrows + pagination dots (user request 2026-07-14: "arrow button do slide k liye") */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, marginTop: 24 }}>
              <button type="button" className="btnp" onClick={() => setTestiPage((p) => (p - 1 + testiPages) % testiPages)} aria-label="Previous reviews" style={{ width: 40, height: 40, borderRadius: "50%", background: GRAD, border: "none", color: "#fff", fontSize: 13, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <i className="fa-solid fa-chevron-left" aria-hidden="true" />
              </button>
              <div style={{ display: "flex", gap: 8 }}>
                {Array.from({ length: testiPages }).map((_, i) => (
                  <button key={i} type="button" onClick={() => setTestiPage(i)} aria-label={`Reviews page ${i + 1}`} aria-current={i === testiPage ? "true" : undefined} style={{ width: i === testiPage ? 22 : 8, height: 8, borderRadius: 999, background: i === testiPage ? "var(--lime)" : "var(--w14)", border: "none", cursor: "pointer", padding: 0, transition: "all .3s ease" }} />
                ))}
              </div>
              <button type="button" className="btnp" onClick={() => setTestiPage((p) => (p + 1) % testiPages)} aria-label="Next reviews" style={{ width: 40, height: 40, borderRadius: "50%", background: GRAD, border: "none", color: "#fff", fontSize: 13, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 10px 22px -10px rgba(39,113,229,.7)" }}>
                <i className="fa-solid fa-chevron-right" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* AUSTRALIA'S MOST AFFORDABLE (user mockup 2026-07-16 v2, ditto) — pricing ke upar:
          eyebrow "Why hello22.ai?" + 3 cards (Other Providers table · pop-out hello22 · Proudly Australian
          with SVG Australia flag-map) + bottom shield strip. Flag inline SVG hai — koi asset nahi chahiye. */}
      <section id="affordable" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <div data-rv style={{ textAlign: "center", color: "var(--blue-ink)", fontWeight: 700, fontSize: 16.5, fontStyle: "italic" }}>
          <i className="fa-solid fa-arrow-right-long" style={{ marginRight: 10, fontSize: 14, transform: "rotate(-10deg)" }} aria-hidden="true" />Why hello22.ai?
        </div>
        <h2 data-rv style={{ textAlign: "center", fontWeight: 800, fontSize: "clamp(25px,2.8vw,36px)", letterSpacing: "-.02em", margin: "12px 0 0" }}>
          Australia&apos;s Most Affordable AI Employee
        </h2>
        <div className="afford-grid" data-rv style={{ display: "grid", gridTemplateColumns: "minmax(0,2fr) minmax(0,.95fr)", gap: 26, marginTop: 48, alignItems: "center" }}>
          {/* Other Providers table + hello22 pop-out card */}
          <div className="afford-wrap" style={{ display: "flex", alignItems: "flex-start", gap: 22 }}>
            <div style={{ flex: 1.12, background: "var(--surface)", border: "1px solid var(--w09)", borderRadius: 16, overflow: "hidden", boxShadow: "0 18px 38px -28px var(--sh2)" }}>
              <div style={{ height: 56, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15.5, fontWeight: 700, color: "var(--tx)", borderBottom: "1px solid var(--w07)" }}>Other Providers</div>
              {[
                { ic: "fa-solid fa-tag", c: "#7a5cf0", bg: "rgba(122,92,240,.12)", f: "Setup Fee", o: "$299 - $500" },
                { ic: "fa-solid fa-headset", c: "#6366f1", bg: "rgba(99,102,241,.12)", f: "Support", o: "Extra Cost" },
                { ic: "fa-solid fa-chart-pie", c: "var(--lime)", bg: "rgba(39,113,229,.12)", f: "Dashboard", o: "Limited Access" },
                { ic: "fa-regular fa-file-lines", c: "#2771E5", bg: "rgba(39,113,229,.12)", f: "Contract", o: "12 Months Lock-in" },
                { ic: "fa-solid fa-dollar-sign", c: "#2771E5", bg: "rgba(39,113,229,.14)", f: "Price", o: "Expensive" },
              ].map((r, i) => (
                <div key={r.f} style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", height: 58, borderTop: i ? "1px solid var(--w07)" : "none" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 12, paddingLeft: 18, minWidth: 0 }}>
                    <span style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0, background: r.bg, color: r.c, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 13.5 }} aria-hidden="true"><i className={r.ic} /></span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "var(--tx)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.f}</span>
                  </span>
                  <span style={{ display: "flex", alignItems: "center", paddingLeft: 20, fontSize: 13.5, fontWeight: 600, color: "var(--mut)", borderLeft: "1px solid var(--w07)" }}>{r.o}</span>
                </div>
              ))}
            </div>
            {/* hello22 card — upar-neeche pop; header 56+16, rows 58 left table se align */}
            <div className="afford-pop" style={{ flex: 1, position: "relative", zIndex: 1, background: "var(--surface)", border: "1.5px solid rgba(39,113,229,.5)", borderRadius: 18, margin: "-16px 0", paddingBottom: 16, boxShadow: "0 24px 48px -26px rgba(39,113,229,.45)", overflow: "hidden" }}>
              <div style={{ height: 72, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(39,113,229,.06)", borderBottom: "1px solid var(--w07)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={isLight ? LOGO_LIGHT : LOGO} alt="hello22.ai" style={{ height: 24, width: "auto", filter: "var(--logo-filter)" }} />
              </div>
              {[
                { t: "FREE", blue: true },
                { t: "Included" },
                { t: "Full Access" },
                { t: "No Lock-in" },
                { t: "Australia's Cheapest", blue: true, u: true },
              ].map((r, i) => (
                <div key={r.t} style={{ display: "grid", gridTemplateColumns: "56px 1fr", height: 58, borderTop: i ? "1px solid var(--w07)" : "none" }}>
                  <span style={{ display: "flex", alignItems: "center", justifyContent: "center", borderRight: "1px solid var(--w07)" }}>
                    <span style={{ width: 24, height: 24, borderRadius: "50%", background: "#2771E5", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 10 }} aria-hidden="true"><i className="fa-solid fa-check" /></span>
                  </span>
                  <span style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", paddingLeft: 18 }}>
                    <span style={{ fontSize: 14.5, fontWeight: r.blue ? 800 : 600, color: r.blue ? "var(--blue-ink)" : "var(--tx)" }}>{r.t}</span>
                    {r.u && (
                      <svg aria-hidden="true" width="128" height="5" viewBox="0 0 128 5" style={{ display: "block", marginTop: 2 }}><path d="M2 3.5 Q64 .5 126 3" stroke="var(--blue-ink)" strokeWidth="2.2" fill="none" strokeLinecap="round" /></svg>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
          {/* Proudly Australian card — cream bg + SVG Australia map flag (user: "flag bhi dekhao") */}
          <div className="afford-aus" style={{ background: "#faf6ee", border: "1px solid #efe5d1", borderRadius: 20, padding: "26px 28px 28px", boxShadow: "0 18px 38px -28px var(--sh2)" }}>
            {/* Accurate silhouette — Natural Earth 110m data (public domain) se generate kiya,
                pehli hand-drawn shape achhi nahi lag rahi thi (user feedback 2026-07-16) */}
            <svg viewBox="0 0 200 185" aria-label="Australian flag map" role="img" style={{ display: "block", width: "min(230px,80%)", height: "auto", margin: "0 auto", filter: "drop-shadow(0 10px 18px rgba(30,58,109,.28))" }}>
              <defs>
                <clipPath id="h22ausClip">
                  <path d="M159.4,168.8L164.2,170.8L166.9,170L170.8,168.9L173.7,169.3L174.1,176L172.4,177.9L171.9,182.4L170.1,180.9L166.7,184.8L165.7,184.5L162.6,184.3L159.5,179.5L158.9,175.8L156,170.9L156.1,168.3L159.4,168.8ZM150.2,17.3L152,21.7L155.2,19.6L156.9,22L159.3,24.2L158.8,26.7L159.8,31.5L160.6,34.3L161.8,35L163.2,39.8L162.7,42.7L164.3,46.5L169.7,49.4L173.2,52.1L176.5,54.5L175.9,55.9L178.7,59.4L180.7,65.4L182.6,64.2L184.7,66.6L185.9,65.8L186.7,71.7L190.3,75.1L192.6,77.3L196.4,81.8L197.8,86.3L198,89.5L197.6,93L200,97.8L199.7,102.7L198.9,105.3L197.5,110.3L197.6,113.5L196.6,117.5L194.4,122.6L190.8,125.4L188.9,129.7L187.3,132.5L185.8,137.3L183.9,140.1L182.6,144.3L182,148.2L182.2,150L179.4,151.9L173.8,152.1L169.2,154.4L167,156.6L164,159L159.8,156.5L156.8,155.5L157.6,152.6L154.8,153.7L150.5,157.7L146.2,156.2L143.4,155.3L140.5,154.9L135.7,153.3L132.5,149.8L131.6,145.6L130.4,142.8L128,140.5L123.2,139.8L124.8,137.1L123.6,132.9L121.2,136.8L116.8,137.8L119.4,134.7L120.1,131.5L122.1,128.8L121.7,124.6L117.6,129.4L114.5,131.3L112.6,135.8L108.7,133.4L108.9,130.5L105.8,126.4L103.1,124.3L104.1,123L97.7,119.6L94.2,119.5L89.4,116.7L80.5,117.3L74.1,119.3L68.4,121.1L63.7,120.8L58.4,123.6L54.1,124.9L53.1,127.9L51.3,130.2L47.1,130.3L44,130.8L39.6,129.8L36,130.4L32.6,130.6L29.6,133.6L28.2,133.4L25.7,135L23.3,136.7L19.7,136.5L16.3,136.5L11.1,132.9L8.4,131.9L8.5,128.7L11,127.9L11.8,126.6L11.6,124.6L12.2,120.7L11.7,117.4L9.1,111.7L8.2,108.5L8.5,105.3L6.5,101.7L6.4,100L4.1,97.8L3.5,93.4L0.7,89L0,86.6L2.2,89L0.5,83.8L3,85.4L4.4,87.6L4.4,84.7L1.9,80.3L1.4,78.6L0.3,76.9L0.8,73.6L1.8,72.3L2.5,69.5L2,66.2L4,62.1L4.4,66.4L6.5,62.6L10.5,60.7L13,58.3L16.8,56.2L19,55.8L20.4,56.5L24.3,54.4L27.3,53.8L28.1,52.5L29.4,52L32.1,52.2L37.4,50.5L40.1,48L41.3,45L44.3,42.2L44.5,40L44.6,36.9L48.1,32.2L50.2,37L52.3,35.9L50.5,33.2L52.1,30.5L54.3,31.7L54.9,27.5L57.6,24.7L58.8,22.5L61.3,21.5L61.4,20L63.6,20.6L63.7,19.2L65.8,18.4L68.2,17.7L71.9,20.2L74.7,23.5L77.8,23.6L80.9,24.1L79.9,21L82.3,16.5L84.5,15.1L83.7,13.7L85.9,10.5L88.9,8.5L91.5,9.2L95.6,8.1L95.5,5.2L91.9,3.4L94.5,2.6L97.8,4L100.5,6.3L104.7,7.7L106.1,7.1L109.2,8.9L112.1,7.3L113.9,7.7L115.1,6.7L117.4,9.4L116.1,12.4L114.2,14.7L112.5,14.9L113,17.1L111.6,19.9L109.8,22.7L110.2,24.3L114.1,27.4L118,29.2L120.5,31.1L124.1,34.4L125.5,34.4L128.1,35.8L128.9,37.6L133.6,39.5L136.9,37.6L137.9,34.5L138.9,32.1L139.5,29L141,24.5L140.3,21.8L140.7,20.2L140.1,17L140.7,12.8L141.7,11.6L140.9,9.7L142.1,6.8L143.1,3.7L143.2,2.1L145,0L146.4,2.7L146.8,6.3L148,6.9L148.2,9.3L150.1,12.1L150.4,15.3L150.2,17.3Z" />
                </clipPath>
                <path id="h22ausStar" d="M0,-10 L2.94,-3.09 L9.51,-3.09 L4.05,1.18 L5.88,8.09 L0,4 L-5.88,8.09 L-4.05,1.18 L-9.51,-3.09 L-2.94,-3.09 Z" />
              </defs>
              <g clipPath="url(#h22ausClip)">
                <rect width="200" height="185" fill="#1e3a6d" />
                {/* Union Jack — canton top-left (NW coast par clip hota hai, mockup jaisa) */}
                <path d="M0,0 L90,80 M90,0 L0,80" stroke="#fff" strokeWidth="13" />
                <path d="M0,0 L90,80 M90,0 L0,80" stroke="#c8102e" strokeWidth="5" />
                <path d="M45,0 L45,80 M0,40 L90,40" stroke="#fff" strokeWidth="16" />
                <path d="M45,0 L45,80 M0,40 L90,40" stroke="#c8102e" strokeWidth="8" />
                {/* Commonwealth star + Southern Cross */}
                <use href="#h22ausStar" transform="translate(52,115) scale(1.35)" fill="#fff" />
                <use href="#h22ausStar" transform="translate(150,60) scale(.8)" fill="#fff" />
                <use href="#h22ausStar" transform="translate(168,86) scale(.7)" fill="#fff" />
                <use href="#h22ausStar" transform="translate(150,122) scale(.85)" fill="#fff" />
                <use href="#h22ausStar" transform="translate(134,90) scale(.55)" fill="#fff" />
                <use href="#h22ausStar" transform="translate(158,100) scale(.45)" fill="#fff" />
              </g>
            </svg>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 20 }}>
              <i className="fa-regular fa-heart" style={{ color: "#2771E5", fontSize: 18 }} aria-hidden="true" />
              <span style={{ fontSize: 17.5, fontWeight: 800, color: "#1d2433" }}>Proudly Australian</span>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.7, color: "#4a5266", margin: "10px 0 0" }}>
              Local support. Local servers.<br />
              Built for{" "}
              <span style={{ display: "inline-block" }}>
                Australian businesses.
                <svg aria-hidden="true" width="100%" height="5" viewBox="0 0 140 5" preserveAspectRatio="none" style={{ display: "block", marginTop: 1 }}><path d="M2 3.5 Q70 .5 138 3" stroke="#1e63d6" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
              </span>
            </p>
          </div>
        </div>
        {/* bottom strip — shield + one-liner */}
        <div data-rv style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 40, flexWrap: "wrap", textAlign: "center" }}>
          <span style={{ width: 32, height: 32, borderRadius: 10, flexShrink: 0, background: "rgba(39,113,229,.12)", color: "var(--blue-ink)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 14 }} aria-hidden="true"><i className="fa-solid fa-shield-halved" /></span>
          <span style={{ fontSize: 15, fontWeight: 600, color: "var(--tx3)" }}>
            No hidden costs. No lock-in contracts. Just <span style={{ color: "var(--blue-ink)", fontWeight: 800 }}>affordable AI</span> that works for your business.
          </span>
        </div>
      </section>

      {/* PRICING + FAQ (user screenshot 2026-07-14, ditto) — left 3 plan cards, right FAQ accordion card */}
      <section id="pricing" className="sec-alt" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        {/* Heading left-aligned (user feedback 2026-07-14) */}
        <h2 data-rv style={{ fontWeight: 800, fontSize: "clamp(24px,2.4vw,32px)", letterSpacing: "-.02em", margin: 0, textAlign: "center" }}>Simple, Transparent Pricing</h2>
        <p data-rv style={{ fontSize: 15.5, lineHeight: 1.65, color: "var(--mut)", maxWidth: 560, margin: "14px auto 0", textAlign: "center" }}>Choose the plan that fits your business. No contracts, no hidden fees.</p>
        {/* Plans grid — FAQ ab neeche alag section me (user request 2026-07-21). Centered 3-col. */}
        <div data-rv className="price-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, marginTop: 48, alignItems: "stretch", maxWidth: 1440, marginLeft: "auto", marginRight: "auto" }}>
          {PLANS.map((p) => (
            <div key={p.name} className={p.popular ? "" : "lift"} style={{ position: "relative", display: "flex", flexDirection: "column", background: "var(--surface)", border: p.popular ? "1.5px solid rgba(39,113,229,.55)" : "1.5px solid var(--w14)", borderRadius: 22, boxShadow: p.popular ? "0 30px 70px -34px rgba(39,113,229,.45)" : "0 10px 30px -24px var(--sh2)" }}>
              {p.popular && (
                <div style={{ position: "absolute", top: -15, left: "50%", transform: "translateX(-50%)", background: GRAD, color: "#fff", fontSize: 11.5, fontWeight: 800, padding: "7px 18px", borderRadius: 999, textTransform: "uppercase", letterSpacing: ".07em", whiteSpace: "nowrap", boxShadow: "0 10px 22px -10px rgba(39,113,229,.65)" }}>Most popular</div>
              )}
              <div style={{ padding: "38px 24px 0", display: "flex", flexDirection: "column", flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
                  <span style={{ width: 46, height: 46, borderRadius: "50%", flexShrink: 0, background: "rgba(39,113,229,.12)", border: "1px solid rgba(39,113,229,.28)", color: "var(--blue-ink)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}><i className={p.icon} aria-hidden="true" /></span>
                  <span style={{ minWidth: 0, fontWeight: 800, fontSize: 19 }}>{p.name}</span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 7, margin: "18px 0 14px" }}><span style={{ fontWeight: 700, fontSize: 17, color: "var(--tx3)" }}>AUD</span><span style={{ fontWeight: 800, fontSize: 42, color: "var(--tx)", letterSpacing: "-.02em", lineHeight: 1 }}>{p.price}</span><span style={{ fontSize: 15, fontWeight: 600, color: "var(--mut)" }}>/ month</span></div>
                <div className="plan-caps" style={{ display: "flex", flexWrap: "wrap", alignContent: "flex-start", gap: 8, marginBottom: 18, minHeight: 82 }}>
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

      {/* FAQ — rich layout restore (user request: exact like screenshot 2026-07-21) */}
      <section id="faq" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <h2 data-rv style={{ fontWeight: 800, fontSize: "clamp(24px,2.4vw,32px)", letterSpacing: "-.02em", margin: 0, textAlign: "center" }}>Frequently Asked Questions</h2>
        <p data-rv style={{ fontSize: 15.5, lineHeight: 1.65, color: "var(--mut)", maxWidth: 640, margin: "14px auto 0", textAlign: "center" }}>Get to know about hello22 AI with the help of the following FAQs. Can&apos;t find your answer? <a href="#book-demo" style={{ color: "var(--blue-ink)", textDecoration: "none", fontWeight: 700 }}>Get in touch →</a></p>
        <div data-rv className="faq-list faq-cols" style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 14, marginTop: 42, alignItems: "start" }}>
          {[0, 1].map((ci) => {
            const visible = showAllFaqs ? FAQS : FAQS.slice(0, FAQ_PREVIEW);
            const half = Math.ceil(visible.length / 2);
            const col = ci === 0 ? visible.slice(0, half) : visible.slice(half);
            const base = ci === 0 ? 0 : half;
            return (
              <div key={ci} style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
                {col.map((f, j) => {
                  const i = base + j;
                  const open = faqOpen === i;
                  return (
                    <div key={i} style={{ ...card, overflow: "hidden", borderColor: open ? "rgba(39,113,229,.35)" : "var(--w09)", transition: "border-color .25s ease" }}>
                      <button className="faq-q" onClick={() => setFaqOpen(open ? null : i)} aria-expanded={open} style={{ display: "flex", alignItems: "center", gap: 15, width: "100%", textAlign: "left", cursor: "pointer", background: "transparent", border: "none", color: "var(--tx)", fontFamily: "inherit", padding: "18px 24px" }}>
                        <span aria-hidden="true" style={{ flexShrink: 0, width: 42, height: 42, borderRadius: "50%", background: FAQ_ICS[i % FAQ_ICS.length].bg, color: FAQ_ICS[i % FAQ_ICS.length].c, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}><i className={FAQ_ICS[i % FAQ_ICS.length].ic} /></span>
                        <span style={{ flex: 1, fontSize: 16.5, fontWeight: 700 }}>{f.q}</span>
                        <i className="fa-solid fa-chevron-down" style={{ flexShrink: 0, fontSize: 13, color: "var(--mut2)", transition: "transform .25s ease", transform: open ? "rotate(180deg)" : "none" }} aria-hidden="true" />
                      </button>
                      <div style={{ display: "grid", gridTemplateRows: open ? "1fr" : "0fr", transition: "grid-template-rows .3s ease" }}>
                        <div style={{ overflow: "hidden" }}>
                          <div className="faq-a" style={{ padding: "0 24px 22px" }}>{renderAnswer(f.a)}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
          <button
            onClick={() => {
              if (showAllFaqs && faqOpen !== null && faqOpen >= FAQ_PREVIEW) setFaqOpen(null);
              setShowAllFaqs((s) => !s);
            }}
            className="btnp"
            style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "var(--surface)", color: "var(--blue-ink)", border: "1.5px solid rgba(39,113,229,.4)", cursor: "pointer", fontFamily: "inherit", fontWeight: 700, fontSize: 15, padding: "13px 26px", borderRadius: 999, boxShadow: "0 8px 20px -14px rgba(39,113,229,.5)" }}
          >
            {showAllFaqs
              ? <><BtnTxt t="Show fewer questions" /> <i className="fa-solid fa-chevron-up" style={{ fontSize: 11 }} /></>
              : <><BtnTxt t={"Show all " + FAQS.length + " questions"} /> <i className="fa-solid fa-chevron-down" style={{ fontSize: 11 }} /></>}
          </button>
        </div>
      </section>

      {/* BOOK DEMO FORM — wapas restore (user request 2026-07-14), fonts naye design ke (Conthrax nahi) */}
      <section id="book-demo" className="sec-alt" style={{ position: "relative", zIndex: 1, maxWidth: 1536, margin: "0 auto", padding: "80px 28px 80px", scrollMarginTop: 90 }}>
        <div data-rv className="cta-pad" style={{ position: "relative", overflow: "hidden", background: "transparent", border: "none", borderRadius: 0, boxShadow: "none", padding: "48px 40px" }}>
          {!isLight && <div style={{ position: "absolute", top: -120, left: "20%", width: 520, height: 340, background: "radial-gradient(circle,rgba(39,113,229,.18),transparent 70%)", filter: "blur(20px)", pointerEvents: "none", animation: "h22glowpulse 5.5s ease-in-out infinite" }} />}
          <div className="cta-grid" style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "center" }}>
            {/* LEFT — say hello */}
            <div>
              <div style={{ ...eyebrow, fontFamily: "inherit" }}><span aria-hidden="true" style={{ marginRight: 8, fontSize: 13 }}>👏</span>Get started</div>
              <h2 style={{ fontWeight: 800, letterSpacing: "-.02em", fontSize: "clamp(38px,5vw,64px)", lineHeight: 1.05, margin: "18px 0 0" }}>say hello<span style={{ color: "var(--lime)" }}>.</span></h2>
              <div style={{ fontSize: "clamp(19px,2vw,24px)", fontWeight: 700, color: "var(--tx2)", margin: "12px 0 0" }}>to your new{" "}
                <span style={{ position: "relative", whiteSpace: "nowrap", display: "inline-block" }}>
                  <span style={HL}>voice agent</span>
                  <svg viewBox="0 0 120 12" aria-hidden="true" style={{ position: "absolute", left: 0, bottom: -8, width: "100%", height: 10, overflow: "visible" }}><path d="M3 9 C 30 3, 90 3, 117 7" fill="none" stroke="var(--lime)" strokeWidth="3" strokeLinecap="round" opacity=".8" /></svg>
                </span>.
              </div>
              <p style={{ fontSize: 17, color: "var(--mut)", maxWidth: 440, margin: "22px 0 0", lineHeight: 1.65 }}>Deploy your <strong style={{ fontWeight: 800, color: "var(--tx2)" }}>first voice agent</strong> in minutes.<br />14-day free trial with 30 call minutes —<br />a card is required to activate.</p>
              {/* illustration: photo + greeting bubble + squiggles */}
              <div className="prod-illus" aria-hidden="true" style={{ position: "relative", minHeight: 320, marginTop: 18, maxWidth: 520 }}>
                <div style={{ position: "absolute", left: 132, top: 8, width: 336, height: 320, background: "radial-gradient(circle at 55% 45%, rgba(39,113,229,.14), rgba(39,113,229,.05) 62%, transparent 80%)", borderRadius: "50%" }} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/cta-wave.jpg" alt="" loading="lazy" style={{ position: "absolute", left: 150, top: 4, width: 300, height: 300, borderRadius: "50%", objectFit: "cover", objectPosition: "50% 14%", border: "5px solid var(--surface)", boxShadow: "0 20px 44px -20px var(--sh1)", animation: "h22floatSm 8s ease-in-out infinite" }} />
                <div style={{ position: "absolute", left: 0, top: 64, maxWidth: 190, background: "var(--surface)", border: "1px solid var(--w09)", borderRadius: "18px 18px 6px 18px", padding: "13px 16px", boxShadow: "0 16px 36px -20px var(--sh1)", animation: "h22floatSm 7.5s ease-in-out -3s infinite" }}>
                  <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "flex-end", gap: 2, height: 11, marginBottom: 6 }}>{[5, 8, 11, 7, 4].map((h, i) => <span key={i} style={{ width: 2.5, height: h, borderRadius: 2, background: "var(--blue-ink)" }} />)}</span>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--tx)", lineHeight: 1.4 }}>Hi there! <span aria-hidden="true">👋</span><br />I&apos;m hello22.</div>
                  <div style={{ fontSize: 11.5, color: "var(--mut)", marginTop: 4, lineHeight: 1.45 }}>How can I help<br />your business today?</div>
                </div>
                <svg viewBox="0 0 26 24" style={{ position: "absolute", left: 6, top: 12, width: 24, height: 22 }}><path d="M4 20 L 10 10 M 12 22 L 16 12" fill="none" stroke="rgba(39,113,229,.5)" strokeWidth="2" strokeLinecap="round" /></svg>
                <svg viewBox="0 0 80 90" style={{ position: "absolute", right: 30, bottom: 4, width: 62, height: 70 }}>
                  <path d="M 20 84 C 8 62, 20 52, 32 58 C 42 63, 36 74, 26 70 C 16 65, 24 40, 52 14" fill="none" stroke="rgba(39,113,229,.55)" strokeWidth="2" strokeLinecap="round" />
                  <path d="M 54 10 l -9 2 l 6 7 z" fill="rgba(39,113,229,.6)" />
                </svg>
              </div>
              <div style={{ display: "flex", gap: 20, marginTop: 26, flexWrap: "wrap", fontSize: 13.5, color: "var(--mut)" }}>
                {[
                  { ic: "fa-regular fa-calendar-check", t: "14-day free trial" },
                  { ic: "fa-solid fa-rotate-left", t: "Cancel anytime" },
                  { ic: "fa-solid fa-lock", t: "Encrypted & never sold" },
                ].map((x) => (
                  <span key={x.t} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 24, height: 24, borderRadius: "50%", flexShrink: 0, background: "rgba(39,113,229,.12)", border: "1px solid rgba(39,113,229,.25)", color: "var(--blue-ink)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 10.5 }}><i className={x.ic} aria-hidden="true" /></span>
                    {x.t}
                  </span>
                ))}
              </div>
            </div>
            {/* RIGHT — demo form */}
            <div ref={ctaFormRef} style={{ willChange: "transform" }}>
            <div className="form-card" style={{ background: "var(--surface)", border: "1px solid var(--w10)", borderRadius: 24, padding: 26 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                <span aria-hidden="true" style={{ width: 48, height: 48, borderRadius: 14, flexShrink: 0, background: "rgba(39,113,229,.12)", color: "var(--blue-ink)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 19 }}><i className="fa-regular fa-calendar-check" /></span>
                <span>
                  <h3 style={{ fontWeight: 800, fontSize: 24, margin: 0 }}>Book a <span style={HL}>Free Demo</span></h3>
                  <p style={{ fontSize: 14, color: "var(--mut)", margin: "5px 0 0" }}>See hello22 in action and get your questions answered.</p>
                </span>
              </div>
              {demoStatus === "ok" ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, textAlign: "center", padding: "40px 10px" }}>
                  <span style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(39,113,229,.16)", color: "var(--lime)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}><i className="fa-solid fa-check" /></span>
                  <div style={{ fontWeight: 800, fontSize: 20 }}>Thanks — request received!</div>
                  <p style={{ fontSize: 14.5, color: "var(--mut)", margin: 0, maxWidth: 320 }}>Our team will get back to you within 30 minutes. Taking you to the hello22 app…</p>
                </div>
              ) : (
                <form onSubmit={submitDemo} style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 12 }}>
                  <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" style={{ display: "none" }} />
                  <div className="form-row" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <input name="name" required placeholder="Full Name" style={inp} />
                    <input name="business" required placeholder="Business Name" style={inp} />
                  </div>
                  <div className="form-row" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <input name="email" type="email" required placeholder="Business Email" style={inp} />
                    <input name="phone" type="tel" required placeholder="Phone Number" style={inp} />
                  </div>
                  <div className="form-row" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <select name="industry" required defaultValue="" style={inp}>
                      <option value="" disabled style={opt}>Industry</option>
                      {["HVAC", "Cleaning", "Electrical", "Plumbing", "Painting", "Flooring", "Other"].map((x) => <option key={x} value={x} style={opt}>{x}</option>)}
                    </select>
                    <select name="monthly_calls" defaultValue="" style={inp}>
                      <option value="" disabled style={opt}>Monthly Calls (Approx)</option>
                      {["Under 100", "100–500", "500–1,000", "1,000–5,000", "5,000+"].map((x) => <option key={x} value={x} style={opt}>{x}</option>)}
                    </select>
                  </div>
                  <textarea name="message" rows={3} placeholder="How can we help your business? (optional)" style={{ ...inp, resize: "vertical" }} />
                  <button type="submit" disabled={demoStatus === "sending"} className="btnp" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 10, border: "none", cursor: demoStatus === "sending" ? "wait" : "pointer", fontFamily: "inherit", fontWeight: 700, fontSize: 15.5, color: "#fff", padding: "14px 18px", borderRadius: 5, background: GRAD, opacity: demoStatus === "sending" ? 0.7 : 1, boxShadow: "0 16px 38px -16px rgba(39,113,229,.7)" }}>
                    {demoStatus === "sending" ? "Sending…" : <><BtnTxt t="Book My Demo" /> <i className="fa-solid fa-calendar-check" /></>}
                  </button>
                  {demoStatus === "err"
                    ? <p style={{ fontSize: 13, color: "#ff8585", textAlign: "center", margin: 0 }}>Something went wrong. Please try again or email connect@hello22.ai.</p>
                    : <p style={{ fontSize: 13, color: "var(--lime)", textAlign: "center", margin: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}><i className="fa-regular fa-clock" /> We&apos;ll respond within 30 minutes</p>}
                </form>
              )}
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING CTA (user spec 2026-07-21) — footer ke top par overlap karta floating banner.
          Bridge: width ~88%, centered; negative marginBottom footer ko upar kheench ke banner ke
          bottom-half par overlap karta hai — banner white section me float karta lagta hai. */}
      <div style={{ position: "relative", zIndex: 5, background: "#0a0c14", padding: "0 28px" }}>
        <div id="cta" className="cta-float" style={{ position: "relative", overflow: "hidden", background: "linear-gradient(120deg,#2771E5 0%,#064BB7 100%)", borderRadius: 24, padding: "52px 56px", display: "flex", alignItems: "center", gap: 36, flexWrap: "wrap", maxWidth: 1360, marginLeft: "auto", marginRight: "auto", transform: "translateY(-56px)", marginBottom: -56, boxShadow: "0 44px 90px -26px rgba(4,28,86,.5), 0 16px 40px -18px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.22)", scrollMarginTop: 90 }}>
          {/* right-side decorative wave texture (mirrors the left) */}
          <svg aria-hidden="true" viewBox="0 0 240 200" preserveAspectRatio="none" style={{ position: "absolute", right: -6, top: 0, width: 260, height: "100%", opacity: .16, pointerEvents: "none", zIndex: 0 }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path key={i} d={`M250 ${16 + i * 34} C 180 ${-8 + i * 34}, 120 ${60 + i * 34}, -20 ${6 + i * 34}`} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
            ))}
          </svg>
          {/* left: decorative wave lines */}
          <svg aria-hidden="true" className="cta-wave-graphic" viewBox="0 0 120 90" style={{ width: 116, height: 84, flexShrink: 0, opacity: .5, position: "relative", zIndex: 1 }}>
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M0 ${14 + i * 20} C 30 ${4 + i * 20}, 60 ${24 + i * 20}, 120 ${10 + i * 20}`} fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="2.5" strokeLinecap="round" />
            ))}
          </svg>
          {/* center: heading + description */}
          <div className="cta2-text" style={{ flex: 1, minWidth: 260 }}>
            <div style={{ fontSize: "clamp(22px,2.4vw,31px)", fontWeight: 800, color: "#fff", letterSpacing: "-.01em", lineHeight: 1.15 }}>Ready To Automate Your Business?</div>
            <div style={{ fontSize: 15, color: "rgba(255,255,255,.9)", marginTop: 11, lineHeight: 1.55 }}>Join thousands of businesses using Hello22 to grow faster and work smarter.</div>
          </div>
          {/* right: two CTA buttons */}
          <div className="cta-btns" style={{ display: "flex", gap: 14, flexWrap: "wrap", flexShrink: 0 }}>
            <a href={APP_URL} target="_blank" rel="noopener noreferrer" className="btnp" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "#fff", color: "#1249c9", fontWeight: 700, fontSize: 15, padding: "14px 28px", borderRadius: 10 }}>Start Free Trial</a>
            <a href="#book-demo" className="btnp" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 9, background: "transparent", border: "1.5px solid rgba(255,255,255,.8)", color: "#fff", fontWeight: 700, fontSize: 15, padding: "13px 26px", borderRadius: 10 }}>
              <i className="fa-regular fa-circle-play" style={{ fontSize: 15 }} aria-hidden="true" />Book Demo
            </a>
          </div>
        </div>
      </div>

      {/* FOOTER (user request 2026-07-21) — black bg; upar floating CTA banner overlap karta hai.
          padding-top itna rakha hai ki overlapping banner ke neeche footer columns ke liye clean gap rahe. */}
      <footer style={{ position: "relative", zIndex: 1, overflow: "hidden", background: "#0a0c14", padding: "52px 28px 0" }}>
        <div style={{ maxWidth: 1536, margin: "0 auto" }}>
          <div className="foot2-grid" style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr 1fr 1fr", gap: 36, alignItems: "start" }}>
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={LOGO} alt="hello22.ai" style={{ height: 30, width: "auto", display: "block" }} />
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
              // Footer bhi ab poora on-page (2026-07-22) — inner pages hat gaye, koi dead link na rahe.
              { t: "Product", l: [{ n: "Features", h: "#product" }, { n: "How it works", h: "#how-it-works" }, { n: "AI voices", h: "#voices" }, { n: "Pricing", h: "#pricing" }] },
              { t: "Solutions", l: [{ n: "Real Estate", h: "#industries" }, { n: "Healthcare", h: "#industries" }, { n: "E-commerce", h: "#industries" }, { n: "Law Firms", h: "#industries" }] },
              { t: "Resources", l: [{ n: "Blog", h: "/blog" }, { n: "See it in action", h: "#see-in-action" }, { n: "Reviews", h: "#testimonials" }, { n: "FAQ", h: "#faq" }] },
              { t: "Company", l: [{ n: "Why hello22", h: "#why-us" }, { n: "Get started", h: APP_URL }, { n: "Contact", h: "#book-demo" }, { n: "Support", h: `mailto:${SUPPORT_EMAIL}` }] },
            ] as { t: string; l: { n: string; h: string }[] }[]).map((col) => (
              <div key={col.t}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: "#fff", marginBottom: 16 }}>{col.t}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
                  {col.l.map((l) => (
                    <a key={l.n} href={l.h} style={{ fontSize: 13, color: "rgba(255,255,255,.55)", textDecoration: "none" }}>{l.n}</a>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,.08)", marginTop: 40, padding: "18px 0 calc(20px + env(safe-area-inset-bottom))", textAlign: "center", fontSize: 12.5, color: "rgba(255,255,255,.45)" }}>© 2026 hello22.ai. All rights reserved.</div>
        </div>
      </footer>

      {/* LIGHTBOX */}
      {lightbox && (
        <div onClick={() => setLightbox(null)} style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(5,5,10,.88)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 28, cursor: "zoom-out" }}>
          <button onClick={() => setLightbox(null)} aria-label="Close" style={{ position: "absolute", top: 22, right: 26, width: 42, height: 42, borderRadius: "50%", background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.18)", color: "#fff", fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><i className="fa-solid fa-xmark" /></button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lightbox} alt="Product screenshot" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "94vw", maxHeight: "90vh", width: "auto", height: "auto", borderRadius: 12, border: "1px solid rgba(255,255,255,.14)", boxShadow: "0 40px 100px -30px rgba(0,0,0,.9)", cursor: "default" }} />
        </div>
      )}
    </div>
  );
}
