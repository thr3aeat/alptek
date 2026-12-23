/* İlk boyamadan önce: tema + hafif mod + yavaş ağ tespiti (ES5) */
(function () {
  var R = document.documentElement, n = navigator, c = n.connection || {}, s = {}, w = window, L, S;
  try { s = JSON.parse(localStorage.getItem('at:prefs') || '{}') || {}; } catch (e) {}
  R.setAttribute('data-theme', s.theme || (w.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  if (s.accent && s.accent !== 'violet') R.setAttribute('data-accent', s.accent);
  var sup = w.CSS && CSS.supports, droid = /Android/i.test(n.userAgent);
  L = s.lite;
  if (L == null) L = !!(s.autoLite || (n.deviceMemory && n.deviceMemory <= (droid ? 4 : 2)) || (n.hardwareConcurrency && n.hardwareConcurrency <= 2) || !sup || !CSS.supports('color', 'color-mix(in srgb,red,blue)'));
  S = !!(c.saveData || /2g|3g/.test(c.effectiveType || ''));
  var k = (L ? ' lite' : '') + (S ? ' slow' : '');
  if (!sup || !CSS.supports('inset', '0')) k += ' nogap';
  R.className += k;
  if (!L && !S) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.media = 'print'; l.onload = function () { l.media = 'all'; };
    l.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap';
    document.head.appendChild(l);
  }
})();
