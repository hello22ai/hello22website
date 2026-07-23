/* Meta Pixel — 2981668052172302
   Ye snippet pehle layout.tsx me inline tha. Next.js har inline script ki ek escaped
   copy page ke bottom wale RSC flight payload me bhejta hai (hydration ke liye) — wo
   copy execute nahi hoti, par view-source me code do baar dikhta tha aur team ko lagta
   tha ki pixel duplicate hai. External file rakhne se payload me sirf is file ka URL
   jata hai, poora snippet nahi. (user request 2026-07-23) */
!function (f, b, e, v, n, t, s) {
  if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
  if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
  n.queue = []; t = b.createElement(e); t.async = !0;
  t.src = v; s = b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t, s)
}(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '2981668052172302');
fbq('track', 'PageView');
