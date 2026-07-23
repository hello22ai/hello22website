/* Meta Pixel — 2981668052172302
   Meta ka official snippet, jaisa ka waisa.

   Ye file alag isliye hai (inline nahi): Next.js root layout ki har cheez ki ek escaped
   copy page ke bottom wale RSC payload me bhejta hai. Inline rakhne par poora snippet
   footer me dobara dikhta tha — chalta nahi tha, par team ko duplicate pixel lagta tha.
   External file hone se payload me sirf is file ka URL jata hai, code nahi.
   (user request 2026-07-23 — "footer me nahi hona chahiye show") */
!function (f, b, e, v, n, t, s) {
  if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
  if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
  n.queue = []; t = b.createElement(e); t.async = !0;
  t.src = v; s = b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t, s)
}(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '2981668052172302');
fbq('track', 'PageView');
