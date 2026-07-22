// Sanity connection (2026-07-22, user request: "blog Sanity se").
//
// Config poori tarah env vars se aati hai — koi projectId hardcode nahi hai. Env set na ho to
// `isSanityConfigured` false rehta hai aur blog khaali render hota hai (koi fake/seed content
// nahi — wo 2026-07-22 ko hata diya gaya).
//
//   .env.local:
//     NEXT_PUBLIC_SANITY_PROJECT_ID=xxxxxxxx
//     NEXT_PUBLIC_SANITY_DATASET=production
//     SANITY_API_READ_TOKEN=sk...        # sirf private dataset ke liye; public par zaroorat nahi
//
// Connection verify karne ke liye: npm run sanity:check
import { createClient, type SanityClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";

export const SANITY_PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const SANITY_DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
// API version pin ki hui hai — sanity-frontend project ke saath same rakhi hai (2026-07-03).
export const SANITY_API_VERSION = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-07-03";

export const isSanityConfigured = SANITY_PROJECT_ID.trim().length > 0;

let client: SanityClient | null = null;

export function getSanityClient(): SanityClient | null {
  if (!isSanityConfigured) return null;
  if (!client) {
    client = createClient({
      projectId: SANITY_PROJECT_ID,
      dataset: SANITY_DATASET,
      apiVersion: SANITY_API_VERSION,
      useCdn: true,               // published content ke liye CDN — sasta aur tez
      perspective: "published",   // drafts kabhi live site par na aayen
      token: process.env.SANITY_API_READ_TOKEN || undefined,
    });
  }
  return client;
}

/* ---------------------------------- images --------------------------------- */

// Sanity image reference ko URL me badalta hai. String (already-a-URL) waise hi wapas.
export type SanityImage = { asset?: { _ref?: string; url?: string } } | string | null | undefined;

const builder = isSanityConfigured
  ? imageUrlBuilder({ projectId: SANITY_PROJECT_ID, dataset: SANITY_DATASET })
  : null;

export function imageUrl(source: SanityImage, width = 1600): string {
  if (!source) return "";
  if (typeof source === "string") return source;
  if (source.asset?.url && !builder) return source.asset.url;
  if (!builder) return "";
  try {
    return builder.image(source as never).width(width).auto("format").fit("max").url();
  } catch {
    return source.asset?.url ?? "";
  }
}
