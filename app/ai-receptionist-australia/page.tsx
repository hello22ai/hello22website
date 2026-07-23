import type { Metadata } from "next";
import PageShell from "@/components/site22/PageShell";
import Breadcrumbs from "@/components/site22/Breadcrumbs";
import AiReceptionistAu, { FAQS } from "@/components/site22/AiReceptionistAu";
import { getAllPosts, postHref, type BlogPost } from "@/lib/blog";

// Keyword landing page (user request 2026-07-23). Client ke 12 target keywords ka apna
// services section hai; industries, Australia-only related posts aur pricing bhi yahin.
const URL = "https://www.hello22.ai/ai-receptionist-australia";

export const metadata: Metadata = {
  title: "AI Receptionist Australia | 24/7 AI Answering Service — hello22",
  description:
    "hello22 is an AI receptionist and 24/7 AI answering service for Australian businesses. One AI voice agent answers every call, books appointments, and qualifies leads from AUD $49/month.",
  keywords: [
    "AI Receptionist", "AI Answering Service", "AI Voice Agent", "Virtual Receptionist",
    "AI Customer Support", "AI Call Answering", "AI Voice Assistant", "AI Appointment Setter",
    "AI Lead Qualification Agent", "AI Helpdesk Agent", "AI Inbound Call Agent",
    "24/7 AI Answering Service",
  ],
  alternates: { canonical: "/ai-receptionist-australia" },
  openGraph: {
    title: "AI Receptionist Australia | 24/7 AI Answering Service",
    description:
      "One AI voice agent answers every call, books the appointment and qualifies the lead — 24/7, from AUD $49/month.",
    type: "website",
    url: "/ai-receptionist-australia",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Receptionist Australia | 24/7 AI Answering Service",
    description: "One AI voice agent answers every call, books the appointment and qualifies the lead — 24/7, from AUD $49/month.",
  },
};

// Blog posts Sanity se aate hain — /blog jaisa hi 60s ISR, taaki naya AU article yahan bhi
// bina deploy ke aa jaye.
export const revalidate = 60;

// Sirf Australia-target posts (user request). CMS par abhi kisi post par tags nahi hain,
// isliye title/slug/excerpt me "Australia/Australian" dhoondhte hain — aur tags bhi check
// karte hain taaki baad me Studio me "Australia" tag lagne par apne aap kaam kare.
const AU = /austral/i;
function isAustralian(p: BlogPost): boolean {
  return AU.test(p.title) || AU.test(p.slug) || AU.test(p.excerpt) || p.tags.some((t) => AU.test(t));
}

export default async function AiReceptionistAustraliaPage() {
  const all = await getAllPosts();
  const posts = all.filter(isAustralian).slice(0, 6);

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "AI Receptionist",
    serviceType: "24/7 AI Answering Service",
    url: URL,
    areaServed: { "@type": "Country", name: "Australia" },
    provider: { "@type": "Organization", name: "hello22.ai", url: "https://www.hello22.ai/" },
    description:
      "AI receptionist and 24/7 AI answering service for Australian businesses. An AI voice agent answers every inbound call, books appointments, qualifies leads and resolves customer questions.",
    offers: [
      { "@type": "Offer", name: "Starter", price: "49", priceCurrency: "AUD", availability: "https://schema.org/InStock", url: `${URL}#pricing` },
      { "@type": "Offer", name: "Standard", price: "69", priceCurrency: "AUD", availability: "https://schema.org/InStock", url: `${URL}#pricing` },
      { "@type": "Offer", name: "Premium", price: "89", priceCurrency: "AUD", availability: "https://schema.org/InStock", url: `${URL}#pricing` },
    ],
  };

  // FAQ text component se hi aata hai — do jagah likhne par dono out of sync ho jate the.
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  // BreadcrumbList JSON-LD yahan MAT likhna — <Breadcrumbs> khud emit karta hai; do copies
  // se Google ko conflicting breadcrumb trails milti hain.

  return (
    <PageShell current="/ai-receptionist-australia" maxWidth={1200}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <div style={{ marginBottom: 22 }}>
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "AI Receptionist Australia" }]} />
      </div>
      <AiReceptionistAu posts={posts} />
    </PageShell>
  );
}
