// Nav ka "Country" dropdown — ek hi list, dono nav yahi import karte hain (Hello22Site.tsx
// aur PageShell.tsx). Do jagah copy rakhne par homepage aur inner pages ka menu alag ho jata.
//
// `h` sirf un countries par hai jinka landing page live hai. Baaki par `soon: true` hai —
// wo menu me dikhte hain par click nahi hote. Jaan-boojh kar: bina page ke link 404 deta,
// aur sabko homepage par bhejna Google ke liye duplicate/misleading hota.
//
// Naya country page banane par: yahan `soon` hata kar `h: "/ai-receptionist-<country>"` daal
// dein — nav dono jagah apne aap update ho jayega.
//
// Flags public/images/flags/ me hain (au, nz, us, ca, gb).

export type NavCountry = { n: string; h?: string; flag: string; soon?: boolean };

export const COUNTRIES: NavCountry[] = [
  { n: "Australia", h: "/ai-receptionist-australia", flag: "/images/flags/au.svg" },
  { n: "New Zealand", flag: "/images/flags/nz.svg", soon: true },
  { n: "United States", flag: "/images/flags/us.svg", soon: true },
  { n: "Canada", flag: "/images/flags/ca.svg", soon: true },
  { n: "United Kingdom", flag: "/images/flags/gb.svg", soon: true },
];
