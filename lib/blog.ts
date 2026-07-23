// Blog ka single data layer — content 100% Sanity se aata hai, koi hardcoded post nahi
// (seed/fallback articles 2026-07-22 ko hata diye gaye — CMS live hai to fake content rakhna
// sirf confusion aur galat content publish hone ka risk tha).
//
// Schema live backend (project lesy43y1, dataset production) se match karta hai — wahi jispar
// sanity-frontend project chalta hai. Post document ke fields:
//
//   title, slug.current, description, contentHtml, body?, featureImage,
//   publishedAt?, _createdAt, tags?, seoTitle, seoDescription, canonicalUrl,
//   ogTitle, ogDescription, schemaMarkup
//
// Do baatein live data se (7 posts):
//  - asli article content `contentHtml` (HTML string) me hai; `body` (Portable Text) sirf
//    kuch posts par — isliye contentHtml primary hai, body fallback.
//  - `publishedAt` zyadatar posts par khaali hai — date/order ke liye `_createdAt` par girte hain.
import { getSanityClient, imageUrl, isSanityConfigured, type SanityImage } from "./sanity";

/* ----------------------------------- types ---------------------------------- */

export type PortableTextValue = unknown[];

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;               // ISO — publishedAt ya _createdAt
  // Aakhri baar post kab edit hui (Sanity ka _updatedAt). Post page par "Updated …" tabhi
  // dikhta hai jab ye publish date se alag din ka ho — warna har post par bekaar ka
  // "Updated" line aata (Sanity har chhote patch par _updatedAt badal deta hai).
  updated: string;            // ISO — khaali ho sakta hai
  readMins: number;
  cover: string;
  coverAlt: string;
  // Asli image ka aspect ratio (e.g. "1536 / 1024") — Sanity asset metadata se. Isse cover ko
  // fixed 16:9 me crop nahi karna padta; aapke covers me headline text baked hai jo crop ho jata
  // tha. Ratio pehle se pata hone se layout shift (CLS) bhi nahi hota.
  coverRatio?: string;
  tags: string[];
  contentHtml?: string;
  body?: PortableTextValue;
  // Studio ke alag "FAQ" tab se — body ke andar likhi FAQ se alag. Bhara ho to article ke
  // aakhir me wahi accordion banta hai jo pehle body-HTML se banta tha (PostBody.tsx),
  // aur FAQPage JSON-LD bhi inhi se. Khaali ho to purana body-se-detect wala rasta chalta hai.
  faqs: { question: string; answer: string }[];
  seo: {
    title?: string;
    description?: string;
    canonicalUrl?: string;
    ogTitle?: string;
    ogDescription?: string;
    schemaMarkup?: string;    // raw JSON-LD string — CMS se
  };
};

/* --------------------------------- helpers ---------------------------------- */

type TagStyle = { c: string; bg: string; bd: string };

const TAG_STYLE: TagStyle = { c: "var(--num)", bg: "var(--tint)", bd: "var(--tint-bd)" };

// Sab tags ek hi brand accent me — mixed random colors amateur lagte hain.
export function categoryStyle(_name?: string): TagStyle {
  return TAG_STYLE;
}

// Post ka URL. CMS ke ek post ka slug abhi spaces ke saath hai ("How AI Receptionists Are
// Transforming..."), encode kiye bina sitemap XML invalid ho jata hai.
export function postHref(slug: string): string {
  return `/blog/${encodeURIComponent(slug)}`;
}

// Sanity datetime — "2026-07-22T01:23:53Z" → "Jul 22, 2026". Khaali ho to khaali string.
export function formatDate(iso: string): string {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return "";
  return `${months[m - 1]} ${d}, ${y}`;
}

// "Updated …" line dikhani chahiye ya nahi. Sanity ka _updatedAt har chhote patch par badal
// jata hai, isliye sirf tab dikhate hain jab edit publish ke baad kisi ALAG din hui ho —
// warna har naye post par bhi "Published Jul 23 · Updated Jul 23" jaisa shor aata.
export function updatedLabel(date: string, updated: string): string {
  if (!updated) return "";
  const day = (iso: string) => iso.slice(0, 10);
  if (!date || day(updated) <= day(date)) return "";
  return formatDate(updated);
}

/* ---------------------------------- queries --------------------------------- */

// Field names live schema se exactly match karte hain — Studio me rename karo to yahan bhi badlo.
const POST_FIELDS = /* groq */ `
  "slug": slug.current,
  title,
  description,
  contentHtml,
  body,
  featureImage,
  "featureImageUrl": featureImage.asset->url,
  "featureImageAlt": featureImage.alt,
  "coverW": featureImage.asset->metadata.dimensions.width,
  "coverH": featureImage.asset->metadata.dimensions.height,
  "date": coalesce(publishedAt, _createdAt),
  "updated": _updatedAt,
  faqs[]{question, answer},
  tags,
  seoTitle,
  seoDescription,
  canonicalUrl,
  ogTitle,
  ogDescription,
  schemaMarkup
`;

const LIST_QUERY = /* groq */ `*[_type == "post" && defined(slug.current)] | order(coalesce(publishedAt, _createdAt) desc) { ${POST_FIELDS} }`;
const ONE_QUERY = /* groq */ `*[_type == "post" && slug.current == $slug][0] { ${POST_FIELDS} }`;
const SLUGS_QUERY = /* groq */ `*[_type == "post" && defined(slug.current)].slug.current`;

type RawPost = {
  slug?: string;
  title?: string;
  description?: string;
  contentHtml?: string;
  body?: PortableTextValue;
  featureImage?: SanityImage;
  featureImageUrl?: string;
  featureImageAlt?: string;
  coverW?: number;
  coverH?: number;
  date?: string;
  updated?: string;
  faqs?: { question?: string; answer?: string }[] | null;
  tags?: string[] | null;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  schemaMarkup?: string;
};

/* --------------------------------- mapping ---------------------------------- */

const stripTags = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&[a-z]+;/gi, " ");
const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

function portableTextWords(body: PortableTextValue | undefined): number {
  if (!Array.isArray(body)) return 0;
  let words = 0;
  for (const block of body as Array<{ _type?: string; children?: Array<{ text?: string }> }>) {
    if (block?._type !== "block" || !Array.isArray(block.children)) continue;
    for (const child of block.children) words += countWords(child?.text ?? "");
  }
  return words;
}

function readMinsFor(raw: RawPost): number {
  const words = raw.contentHtml ? countWords(stripTags(raw.contentHtml)) : portableTextWords(raw.body);
  return Math.max(1, Math.round(words / 200));
}

// Excerpt: description sabse acchi, warna seoDescription, warna content ki pehli lines.
function excerptFor(raw: RawPost): string {
  const desc = (raw.description ?? "").trim();
  // ek post ki description junk hai ("1132135ssf") — bahut chhoti ho to skip
  if (desc.length >= 40) return desc;
  const seo = (raw.seoDescription ?? "").trim();
  if (seo.length >= 40) return seo;
  if (raw.contentHtml) return `${stripTags(raw.contentHtml).replace(/\s+/g, " ").trim().slice(0, 190)}…`;
  return "";
}

function mapPost(raw: RawPost): BlogPost | null {
  if (!raw?.slug || !raw?.title) return null;
  return {
    slug: raw.slug,
    title: raw.title.trim(),
    excerpt: excerptFor(raw),
    date: raw.date ?? "",
    updated: raw.updated ?? "",
    readMins: readMinsFor(raw),
    cover: imageUrl(raw.featureImage, 1600) || raw.featureImageUrl || "",
    coverAlt: raw.featureImageAlt ?? "",
    coverRatio: raw.coverW && raw.coverH ? `${raw.coverW} / ${raw.coverH}` : undefined,
    tags: Array.isArray(raw.tags) ? raw.tags.filter(Boolean) : [],
    contentHtml: raw.contentHtml,
    body: raw.body,
    faqs: (raw.faqs ?? [])
      .map((f) => ({ question: (f?.question ?? "").trim(), answer: (f?.answer ?? "").trim() }))
      .filter((f) => f.question && f.answer),
    seo: {
      title: raw.seoTitle?.trim(),
      description: raw.seoDescription?.trim(),
      canonicalUrl: raw.canonicalUrl?.trim(),
      ogTitle: raw.ogTitle?.trim(),
      ogDescription: raw.ogDescription?.trim(),
      schemaMarkup: raw.schemaMarkup?.trim(),
    },
  };
}

/* ------------------------------- public API --------------------------------- */
//
// Fetch fail ho to khaali list — koi fake content nahi. ISR agli revalidate par retry kar leta
// hai, aur pehle se generated page stale-but-correct serve hota rehta hai.

export async function getAllPosts(): Promise<BlogPost[]> {
  const client = getSanityClient();
  if (!client) {
    console.error("[blog] NEXT_PUBLIC_SANITY_PROJECT_ID set nahi hai — blog khaali rahega.");
    return [];
  }
  try {
    const raw = await client.fetch<RawPost[]>(LIST_QUERY);
    return (raw ?? []).map(mapPost).filter((p): p is BlogPost => p !== null);
  } catch (err) {
    console.error("[blog] Sanity list fetch fail:", err);
    return [];
  }
}

export async function getPost(slug: string): Promise<BlogPost | null> {
  const client = getSanityClient();
  if (!client) return null;
  try {
    const raw = await client.fetch<RawPost | null>(ONE_QUERY, { slug: decodeURIComponent(slug) });
    return raw ? mapPost(raw) : null;
  } catch (err) {
    console.error(`[blog] Sanity post fetch fail (${slug}):`, err);
    return null;
  }
}

// generateStaticParams / sitemap ke liye — sirf slugs, poora document nahi.
export async function getAllSlugs(): Promise<string[]> {
  const client = getSanityClient();
  if (!client) return [];
  try {
    return (await client.fetch<string[]>(SLUGS_QUERY)) ?? [];
  } catch (err) {
    console.error("[blog] Sanity slugs fetch fail:", err);
    return [];
  }
}

export { isSanityConfigured };
