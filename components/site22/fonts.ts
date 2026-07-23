// Site ke font stacks — ek hi jagah, taaki har page (aaj ka aur aane wala) same fonts le.
//
// Ye file jaan-boojh kar plain module hai — "use client" NAHI. Pehle DISP/SUB PageShell.tsx
// (a "use client" module) me the, aur server components (PostBody.tsx, blog/[slug]/page.tsx)
// unhe import karke template-literal CSS me daalte the. "use client" boundary ke paar ye
// constants string ki jagah client-reference ban jate hain, jisse shipped CSS me literally
//     .cms-body h2{font-family:function() { ...
// nikalta tha — poori declaration invalid, aur article ke sub-headings chup-chaap Manrope par
// gir jate the. Constants yahan rakhne se server aur client dono ko asli string milti hai.
//
// Naya page banate waqt: headings par DISP, sub-heads/labels/numbers par SUB. Body paragraphs
// apne aap Inter le lete hain (app/globals.css ka `p` rule).

/** Display/heading font — Manrope (fallback me Inter, phir system). globals.css me define. */
export const DISP = "var(--font-display)";

/** Sub-heads, card titles, numbers, UI labels — Space Grotesk. */
export const SUB = "var(--font-space), 'Space Grotesk', sans-serif";
