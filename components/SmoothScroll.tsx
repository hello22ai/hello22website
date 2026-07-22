"use client";

// Lenis smooth scroll (user request 2026-07-14) — poori site pe layout.tsx se mount hota hai.
// Reduced-motion users ke liye skip; in-page anchor links (#pricing waghera) bhi Lenis se
// smooth scroll hote hain, offset -90 sticky nav ke liye (sections ka scrollMarginTop 90 hai).
import { useEffect } from "react";
import Lenis from "lenis";

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    let raf = requestAnimationFrame(function loop(time) {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    });

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a[href*='#']") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank") return;
      const href = a.getAttribute("href") || "";
      // "#x" hamesha; "/#x" sirf homepage par (warna normal navigation hone do)
      const hash = href.startsWith("#") ? href : href.startsWith("/#") && window.location.pathname === "/" ? href.slice(1) : "";
      if (hash.length < 2) return;
      const el = document.querySelector(hash);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: -90 });
      history.pushState(null, "", hash);
    };
    document.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, []);

  return null;
}
