/* İlk boyamadan önce: tema + hafif mod + yavaş ağ tespiti (ES5) */
(function () {
  var R = document.documentElement, n = navigator, c = n.connection || {}, s = {}, w = window, L, S;
  try { s = JSON.parse(localStorage.getItem('at:prefs') || '{}') || {}; } catch (e) {}
  R.setAttribute('data-theme', s.theme || (w.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  // Kullanıcının seçtiği renkler: hazır tema ya da özel (#rrggbb)
  w.__look = function (p) {
    var a = p.accent || 'sari', st = R.style, hex = /^#[0-9a-f]{6}$/i, v = ['--a1', '--a2', '--a1rgb', '--on'], i;
    R.removeAttribute('data-accent'); for (i = 0; i < 4; i++) st.removeProperty(v[i]);
    if (hex.test(a)) { var n = parseInt(a.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255], m = []; for (i = 0; i < 3; i++) m.push(Math.round(c[i] + (255 - c[i]) * .4)); st.setProperty(v[0], a); st.setProperty(v[1], 'rgb(' + m.join(',') + ')'); st.setProperty(v[2], c.join(',')); st.setProperty(v[3], c[0] * .3 + c[1] * .59 + c[2] * .11 > 125 ? '#17231d' : '#ffffff'); }
    else if (a !== 'sari') R.setAttribute('data-accent', a);
    R.className = R.className.replace(/ ?clock-c/g, ''); if (p.clock && hex.test(p.clock)) { st.setProperty('--clock', p.clock); R.className += ' clock-c'; }
  };
  w.__look(s);
  var sup = w.CSS && CSS.supports, droid = /Android/i.test(n.userAgent);
  // Akıllı tahta: büyük, düşük yoğunluklu, dokunmatik ekran. IR çerçeveli tahtalar dokunmayı baştan bildirmeyebilir; app.js ilk dokunuşta yakalar
  var sc = w.screen || {}, big = Math.max(sc.width || 0, sc.height || 0) >= 1280 && Math.min(sc.width || 0, sc.height || 0) >= 700, dpr = w.devicePixelRatio || 1;
  w.__big = big && !/iPhone|iPad|Macintosh|Mobile/i.test(n.userAgent) && (dpr <= 1.25 || (droid && sc.width >= 1900));
  var B = s.board; if (B == null) B = !!(w.__big && (s.autoBoard || n.maxTouchPoints > 0 || 'ontouchstart' in w));
  var oldOs = /Windows NT 6|Android [4-8]\b/.test(n.userAgent);
  L = s.lite;
  if (L == null) L = !!(s.autoLite || oldOs || (B && ((n.hardwareConcurrency && n.hardwareConcurrency <= 4) || (n.deviceMemory && n.deviceMemory <= 4))) || (n.deviceMemory && n.deviceMemory <= (droid ? 4 : 2)) || (n.hardwareConcurrency && n.hardwareConcurrency <= 2) || !sup || !CSS.supports('color', 'color-mix(in srgb,red,blue)'));
  S = !!(c.saveData || /2g|3g/.test(c.effectiveType || ''));
  var k = (L ? ' lite' : '') + (S ? ' slow' : '') + (B ? ' board' : '');
  if (!sup || !CSS.supports('inset', '0')) k += ' nogap';
  R.className += k;
  if (!S) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.media = 'print'; l.onload = function () { l.media = 'all'; };
    l.href = 'https://fonts.googleapis.com/css2?family=Sofia+Sans:wght@400..800&family=Sofia+Sans+Extra+Condensed:wght@800&display=swap';
    document.head.appendChild(l);
  }
})();
