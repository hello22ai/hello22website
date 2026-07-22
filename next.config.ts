import type { NextConfig } from "next";

// NEXT_EXPORT=1 => static export build (Netlify preview link ke liye, 2026-07-14).
// Normal builds par koi asar nahi — headers() waise hi chalta hai (export mode headers support nahi karta).
const isExport = !!process.env.NEXT_EXPORT;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(isExport
    ? { output: "export" as const }
    : {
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
      }),
};

export default nextConfig;
