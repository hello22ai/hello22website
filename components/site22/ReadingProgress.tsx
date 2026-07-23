"use client";

// Article ke upar patli progress line + "back to top" button.
//
// Ye post pages kaafi lambe hain (~9500px), aur padhte waqt koi andaza nahi hota tha ki kitna
// bacha hai (user feedback 2026-07-23). Line article ke apne top/height se calculate hoti hai —
// poore document se nahi — warna footer aur "Keep reading" cards bhi progress me gin jate hain
// aur article khatam hone par bar 70% par hi dikhti hai.
//
// Scroll handler rAF-throttled (PageShell/PostToc jaisa hi pattern).
import { useEffect, useRef, useState } from "react";

const CSS = `
.rp-bar{position:fixed;top:0;left:0;height:3px;background:var(--grad);z-index:60;transition:width .1s linear;pointer-events:none}
.rp-top{position:fixed;right:24px;bottom:24px;z-index:55;width:46px;height:46px;border-radius:50%;
  display:inline-flex;align-items:center;justify-content:center;cursor:pointer;
  background:var(--surface);border:1px solid var(--line2);color:var(--tx2);font-size:15px;
  box-shadow:0 14px 30px -18px var(--sh1);
  opacity:0;visibility:hidden;transform:translateY(8px);
  transition:opacity .2s ease,transform .2s ease,visibility .2s,color .2s ease,border-color .2s ease}
.rp-top.show{opacity:1;visibility:visible;transform:translateY(0)}
.rp-top:hover{color:var(--num);border-color:var(--tint-bd)}
.rp-top:focus-visible{outline:2px solid var(--num);outline-offset:3px}
@media(max-width:560px){.rp-top{right:16px;bottom:16px}}
@media(prefers-reduced-motion:reduce){.rp-bar,.rp-top{transition:none}}
`;

export default function ReadingProgress({ target = "article" }: { target?: string }) {
  const [pct, setPct] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const elRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    elRef.current = document.querySelector<HTMLElement>(target);
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = elRef.current;
      if (!el) return;
      const start = el.offsetTop;
      // jitna hissa viewport se guzar chuka hai / jitna guzar sakta hai
      const total = Math.max(1, el.offsetHeight - window.innerHeight * 0.5);
      const done = window.scrollY + window.innerHeight * 0.5 - start;
      setPct(Math.min(100, Math.max(0, (done / total) * 100)));
      setShowTop(window.scrollY > 900);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [target]);

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="rp-bar" style={{ width: `${pct}%` }} aria-hidden="true" />
      <button
        type="button"
        className={`rp-top${showTop ? " show" : ""}`}
        onClick={toTop}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
      >
        <i className="fa-solid fa-arrow-up" aria-hidden="true" />
      </button>
    </>
  );
}
