/* Kritik ES5 başlangıç: ana betikler inmeden (veya eski tarayıcıda hiç çalışmadan) saat ve sayaçlar çalışır */
(function () {
  var D = document, off = 0, timer;
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  try { off = +JSON.parse(localStorage.getItem('at:offset') || '0') || 0; } catch (e) {}
  function z(n) { return (n < 10 ? '0' : '') + n; }
  function id(x) { return D.getElementById(x); }
  function hand(x, a) { var e = id(x); if (e) e.setAttribute('transform', 'rotate(' + a + ' 100 100)'); }
  function tick() {
    if (window.__toolsReady) { clearInterval(timer); return; }
    var n = new Date().getTime() + off, d = new Date(n + 108e5), h = d.getUTCHours(), m = d.getUTCMinutes(), s = d.getUTCSeconds();
    var t = z(h) + ':' + z(m) + ':' + z(s), e = id('time');
    if (e && e.className.indexOf('big-time') >= 0) {
      e.innerHTML = t; hand('hh', (h % 12 + m / 60) * 30); hand('mh', (m + s / 60) * 6); hand('sh', s * 6);
      if (id('date')) id('date').innerHTML = d.getUTCDate() + ' ' + AY[d.getUTCMonth()] + ' ' + d.getUTCFullYear() + ' ' + GUN[d.getUTCDay()];
    }
    if (id('sideClock')) id('sideClock').innerHTML = t;
    var c = D.querySelectorAll('[data-counter]');
    for (var i = 0; i < c.length; i++) {
      var g = Date.parse(c[i].getAttribute('data-target'));
      if (c[i].getAttribute('data-auto') === 'newyear') g = Date.UTC(d.getUTCFullYear() + 1, 0, 1) - 108e5;
      var r = Math.max(0, Math.floor((g - n) / 1000)), v = { d: Math.floor(r / 86400), h: Math.floor(r % 86400 / 3600), m: Math.floor(r % 3600 / 60), s: r % 60 };
      for (var k in v) { var u = c[i].querySelector('[data-u="' + k + '"]'); if (u) u.innerHTML = z(v[k]); }
    }
  }
  tick(); timer = setInterval(tick, 500);
  function menu(add) { return function () { if (window.AT) return; D.body.className = D.body.className.replace(/ ?nav-open/g, '') + (add ? ' nav-open' : ''); }; }
  if (id('menuBtn')) id('menuBtn').onclick = menu(true);
  if (id('scrim')) id('scrim').onclick = menu(false);
})();
