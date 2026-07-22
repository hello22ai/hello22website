import type { NextConfig } from "next";

// Netlify hata diya gaya (user request 2026-07-22) — NEXT_EXPORT static-export mode sirf
// Netlify preview links ke liye tha, aur wo blog ke saath kaam bhi nahi karta: /blog aur
// /blog/[slug] ISR (revalidate 60) par chalte hain, jo `output: "export"` support nahi karta.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Long-lived caching for static assets (PSI: "use efficient cache lifetimes").
  async headers() {
    const immutable = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    return [
      { source: "/fonts/:path*", headers: immutable },
      { source: "/images/:path*", headers: immutable },
      { source: "/audio/:path*", headers: immutable },
      { source: "/fa/:path*", headers: immutable },
      { source: "/hello22-logo.png", headers: immutable },
    ];
  },
};

export default nextConfig;
