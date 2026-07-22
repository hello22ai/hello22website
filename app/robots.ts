import type { MetadataRoute } from "next";

// Static export (NEXT_EXPORT=1) ke liye zaroori — normal build par koi asar nahi.
export const dynamic = "force-static";

// /robots.txt — Next isse build par static route ki tarah serve karta hai.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private/system routes (app.hello22.ai jaise paths yahan exist nahi karte,
      // par crawlers ke liye explicitly block rakhe hain)
      disallow: [
        "/admin/",
        "/dashboard/",
        "/login/",
        "/register/",
        "/account/",
        "/api/",
        "/private/",
        "/checkout/",
        "/search/",
      ],
    },
    sitemap: "https://www.hello22.ai/sitemap.xml",
  };
}
