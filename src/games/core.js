/* Alp Tek oyun çekirdeği: kayıt, sahne, döngü, girdi, pencere, ses */
(function () {
  'use strict';
  const { $, $$, store, toast, LITE, audio, ico } = window.AT;
  const root = $('#game'), id = root.dataset.game;
  const G = (window.G = { root, $, $$, toast, ico, id, q: LITE() ? 0 : 1 });
  const SUF = ['', ' B', ' Mn', ' Mr', ' Tn', ' Kt', ' Kn', ' Sk', ' Sp', ' Ot', ' No', ' Ds'];
  G.num = (n) => {
    if (!isFinite(n)) return '∞';
    if (n < 0) return '-' + G.num(-n);
    if (n < 1000) return String(n < 10 && n % 1 ? Math.round(n * 10) / 10 : Math.floor(n)).replace('.', ',');
    let e = Math.floor(Math.log(n) / Math.LN10 / 3 + 1e-9);
    if (e >= SUF.length) { const p = Math.floor(Math.log(n) / Math.LN10); return (n / Math.pow(10, p)).toFixed(2).replace('.', ',') + 'e' + p; }
    let v = n / Math.pow(1000, e);
    return (v < 10 ? Math.floor(v * 100) / 100 : v < 100 ? Math.floor(v * 10) / 10 : Math.floor(v)).toString().replace('.', ',') + SUF[e];
  };
  G.time = (s) => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} sa ${m} dk` : m ? `${m} dk ${s % 60} sn` : `${s} sn`; };
  G.mmss = (s) => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); };
  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.hash = (a, b, c, d) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647 ^ 0x5bd1e995) ^ Math.imul(d | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 16), 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
  G.rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  G.pick = (a, r) => a[Math.floor((r || Math.random)() * a.length)];

  /* ---------- Kayıt ---------- */
  const merge = (d, s) => { const o = Array.isArray(d) ? d.slice() : { ...d }; for (const k in s) o[k] = s[k] && d && typeof d[k] === 'object' && d[k] && !Array.isArray(d[k]) && typeof s[k] === 'object' ? merge(d[k], s[k]) : s[k]; return o; };
  G.load = (def) => { const s = store.get('game:' + id, null); return s && typeof s === 'object' ? merge(def, s) : def; };
  store.set('lastGame', id);
  let locked = false, getter = null;
  G.save = () => { if (dirtyP) { dirtyP = 0; keep(); } if (!locked && getter) store.set('game:' + id, getter()); };
  G.autosave = (fn, sec = 10) => { getter = fn; setInterval(G.save, sec * 1000); addEventListener('pagehide', G.save); document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(); }); };

  /* ---------- Oyuncu seviyesi: bütün oyunlarda ortak; her seviye bir hediye kutusu verir ---------- */
  const PR = Object.assign({ xp: 0, lv: 1, box: 1, day: '' }, store.get('profile', {})), need = () => Math.floor(40 * Math.pow(PR.lv, 1.35));
  const day = new Date(Date.now() + 108e5).toISOString().slice(0, 10), keep = () => store.set('profile', PR); let dirtyP = 0;
  if (PR.day !== day) { PR.day = day; PR.box++; keep(); }
  const chip = () => { const e = $('#gLvl'); if (e) { e.innerHTML = `<b>Sv ${PR.lv}</b>${PR.box ? ` 🎁${PR.box}` : ''}`; e.classList.toggle('on', !!PR.box); } };
  G.profile = PR; G.xp = (v) => { PR.xp += v; let up = 0; while (PR.xp >= need()) { PR.xp -= need(); PR.lv++; PR.box++; up = 1; } dirtyP = 1; if (up) { keep(); chip(); toast(`Oyuncu seviyen ${PR.lv} oldu! Hediye kutusu kazandın 🎁`); G.sfx('win'); } };
  const lvlBox = () => { const p = Math.floor(PR.xp / need() * 100); G.modal(`Oyuncu seviyesi ${PR.lv}`, `<div class="g-xp"><i style="width:${p}%"></i></div><p>Sonraki seviye: ${Math.floor(PR.xp)} / ${need()} puan. Puanı bütün oyunlardan kazanırsın; kutuyu istediğin oyunda açabilirsin.</p><p>${PR.box ? `<b>${PR.box}</b> hediye kutun var.` : 'Kutun kalmadı. Seviye atlayınca ve her gün yeni kutu gelir.'}</p>`, [{ t: 'Kapat' }, { t: 'Kutu aç 🎁', p: 1, dis: !PR.box || !G.gift, fn: () => { PR.box--; keep(); const r = G.gift(PR.lv); G.sfx('up'); G.save(); chip(); G.modal('Hediye kutusu', `<div class="g-big">🎁</div><p style="font-size:1.15rem;color:#fff">${r}</p>`, [{ t: 'Süper', p: 1 }]); } }]); };

  /* ---------- Ses: kısa arayüz bipleri, kapatılabilir ---------- */
  const conf = store.get('game:conf', { sound: true });
  const S = { tap: [520, .035], ok: [880, .08], coin: [1180, .05], bad: [150, .16, 'sawtooth'], boom: [80, .22, 'sawtooth'], hit: [240, .04, 'square'], up: [660, .1, 0, 990], win: [523, .16, 0, 784, 1046] };
  let lastS = 0;
  G.sfx = (k) => {
    if (!conf.sound || performance.now() - lastS < 45) return; lastS = performance.now();
    try {
      const a = audio(), s = S[k] || S.tap;
      [s[0]].concat(s.slice(3)).forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * .09; o.type = s[2] || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0001, t + s[1]); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + s[1] + .02); });
    } catch (e) {}
  };

  /* ---------- İskelet ---------- */
  G.shell = (theme, help) => {
    root.innerHTML = `<div class="g-bar"><div class="g-hud" id="gHud"></div><div class="g-btns"><button class="g-lvl" id="gLvl" aria-label="Oyuncu seviyesi ve hediyeler"></button><button class="icon-btn" id="gHelp" aria-label="Nasıl oynanır" title="Nasıl oynanır">?</button><button class="icon-btn" id="gFull" aria-label="Tam ekran" title="Tam ekran">${ico('max')}</button><button class="icon-btn" id="gSet" aria-label="Oyun ayarları" title="Ayarlar">${ico('sliders')}</button></div></div><div class="g-body" id="gBody"></div>`;
    G.theme(theme);
    $('#gHelp').onclick = () => G.modal('Nasıl oynanır?', help, [{ t: 'Anladım', p: 1 }]);
    $('#gSet').onclick = settings; $('#gLvl').onclick = lvlBox; chip();
    $('#gFull').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else { const f = root.requestFullscreen || root.webkitRequestFullscreen; if (f) { const r = f.call(root); if (r && r.catch) r.catch(() => {}); } else toast('Bu tarayıcıda tam ekran yok'); } };
    G.body = $('#gBody');
    return G.body;
  };
  G.theme = (t) => { root.style.setProperty('--g1', t[0]); root.style.setProperty('--g2', t[1]); root.style.setProperty('--gb', t[2]); };
  const hv = {};
  G.hud = (items) => { // [[anahtar, etiket, değer]]
    const h = $('#gHud'), key = items.map((x) => x[0]).join();
    if (h.dataset.k !== key) { h.dataset.k = key; h.innerHTML = items.map((x) => `<span class="g-stat"><small>${x[1]}</small><b data-h="${x[0]}"></b></span>`).join(''); for (const k in hv) delete hv[k]; }
    items.forEach((x) => { if (hv[x[0]] !== x[2]) { hv[x[0]] = x[2]; h.querySelector(`[data-h="${x[0]}"]`).textContent = x[2]; } });
  };
  function settings() {
    const m = G.modal('Ayarlar', `<div class="g-list"><button class="btn" data-a="snd">Ses: ${conf.sound ? 'açık' : 'kapalı'}</button><button class="btn" data-a="exp">Kayıt kodunu göster</button><button class="btn" data-a="imp">Kayıt kodu yükle</button><button class="btn" data-a="del">Oyunu sıfırla</button></div><textarea class="g-code" id="gCode" rows="3" hidden aria-label="Kayıt kodu"></textarea>`, [{ t: 'Kapat', p: 1 }]);
    const code = $('#gCode');
    m.el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'snd') { conf.sound = !conf.sound; store.set('game:conf', conf); b.textContent = 'Ses: ' + (conf.sound ? 'açık' : 'kapalı'); }
      if (a === 'exp') { G.save(); code.hidden = false; code.value = id + ':' + btoa(encodeURIComponent(JSON.stringify(store.get('game:' + id, {})))); code.focus(); code.select(); window.AT.copy(code.value); }
      if (a === 'imp') {
        if (code.hidden || !code.value.trim()) { code.hidden = false; code.value = ''; code.placeholder = 'Kodu buraya yapıştırıp düğmeye yeniden basın'; code.focus(); return; }
        try { const [k, v] = code.value.trim().split(':'); if (k !== id) throw 0; const o = JSON.parse(decodeURIComponent(atob(v))); if (!o || typeof o !== 'object') throw 0; locked = true; store.set('game:' + id, o); location.reload(); } catch (x) { toast('Kod bu oyuna ait değil ya da bozuk'); }
      }
      if (a === 'del') G.ask('Tüm ilerleme silinsin mi? Bu geri alınamaz.', 'Sil', () => { locked = true; try { localStorage.removeItem('at:game:' + id); } catch (x) {} location.reload(); });
    });
  }

  /* ---------- Pencereler ---------- */
  let open = 0;
  G.busy = () => open > 0;
  G.modal = (title, html, btns = [], opt = {}) => {
    const el = document.createElement('div'); el.className = 'g-modal' + (opt.cls ? ' ' + opt.cls : '');
    el.innerHTML = `<div class="g-box" role="dialog" aria-modal="true"><h3>${title}</h3><div class="g-cont">${html}</div><div class="g-foot">${btns.map((b, i) => `<button class="btn${b.p ? ' primary' : ''}" data-b="${i}"${b.dis ? ' disabled' : ''}>${b.t}</button>`).join('')}</div></div>`;
    root.appendChild(el); open++;
    const m = { el, box: $('.g-cont', el), closed: false, close() { if (m.closed) return; m.closed = true; open--; el.remove(); if (opt.onClose) opt.onClose(); } };
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-b]'); if (b) { const x = btns[b.dataset.b]; if (!x.keep) m.close(); if (x.fn) x.fn(m); } else if (e.target === el && opt.soft) m.close(); });
    return m;
  };
  G.ask = (text, yes, fn) => G.modal('Emin misiniz?', `<p>${text}</p>`, [{ t: 'Vazgeç' }, { t: yes, p: 1, fn }]);

  /* ---------- Sahne ---------- */
  G.stage = (host, w, h) => {
    const cv = document.createElement('canvas'); cv.className = 'g-cv'; host.appendChild(cv);
    const s = { cv, w, h, k: 1, ctx: cv.getContext('2d', { alpha: false }) || cv.getContext('2d') };
    s.fit = () => {
      const full = !!document.fullscreenElement, cw = host.clientWidth || w, maxH = Math.max(260, innerHeight - (full ? 90 : innerWidth < 700 ? 190 : 210));
      const cssW = Math.min(cw, maxH * s.w / s.h), d = G.q ? Math.min(window.devicePixelRatio || 1, 2) : G.q < 0 ? .6 : 1;
      cv.style.width = Math.round(cssW) + 'px'; cv.style.height = Math.round(cssW * s.h / s.w) + 'px';
      s.k = cssW / s.w * d; cv.width = Math.max(1, Math.round(s.w * s.k)); cv.height = Math.max(1, Math.round(s.h * s.k));
      if (s.onfit) s.onfit();
    };
    s.size = (a, b) => { s.w = a; s.h = b; s.fit(); };
    s.begin = () => { s.ctx.setTransform(s.k, 0, 0, s.k, 0, 0); return s.ctx; };
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(s.fit, 120); });
    s.fit(); G.st = s; return s;
  };
  // Hazır çizim: karmaşık şekli bir kez çiz, sonra kopyala
  G.sprite = (w, h, fn, k = 2) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = c.getContext('2d'); x.scale(k, k); fn(x, w, h); c.w = w; c.h = h; return c; };
  G.rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  G.shade = (hex, f) => { const n = parseInt(hex.slice(1), 16), m = (v) => G.clamp(Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f), 0, 255); return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`; };

  /* ---------- Döngü: yavaş cihazda önce çözünürlük, sonra kare sayısı düşer ---------- */
  G.loop = (update, draw) => {
    let last = 0, avg = 16, since = 0;
    requestAnimationFrame(function f(t) {
      requestAnimationFrame(f);
      if (document.hidden || !last) { last = t; return; }
      const dt = t - last; if (G.q <= 0 && dt < 30) return;
      last = t;
      if (dt < 400) { avg += (dt - avg) * .04; since += dt; }
      if (since > 2500) { since = 0; if (avg > 42 && G.q > -1) { G.q--; avg = 30; if (G.st) G.st.fit(); } }
      if (!G.busy()) for (let d = Math.min(.2, dt / 1000); d > 0; d -= .034) update(Math.min(d, .034));
      draw(dt / 1000);
    });
  };

  /* ---------- Girdi ---------- */
  const K = (G.keys = {});
  addEventListener('keydown', (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase(); if (!e.repeat && G.onkey && !G.busy()) G.onkey(k); K[k] = true;
    if (G.st && !G.busy() && (/^arrow/.test(k) || (k === ' ' && !/^(BUTTON|A)$/.test(document.activeElement.tagName)))) e.preventDefault();
  });
  addEventListener('keyup', (e) => { K[e.key.toLowerCase()] = false; });
  addEventListener('blur', () => { for (const k in K) K[k] = false; });
  G.dir = () => ({ x: (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0), y: (K.s || K.arrowdown ? 1 : 0) - (K.w || K.arrowup ? 1 : 0) });
  G.pointer = (s, h) => {
    const P = (e) => { const r = s.cv.getBoundingClientRect(), t = e.changedTouches ? e.changedTouches[0] : e; return { x: (t.clientX - r.left) / r.width * s.w, y: (t.clientY - r.top) / r.height * s.h, e, id: e.pointerId != null ? e.pointerId : t.identifier }; };
    const on = (n, f, o) => (n[1] ? window : s.cv).addEventListener(n[0], f, o);
    const dn = (e) => { if (e.button) return; if (e.cancelable) e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); if (h.down) h.down(P(e)); }, mv = (e) => h.move && h.move(P(e)), up = (e) => h.up && h.up(P(e));
    if (window.PointerEvent) { on(['pointerdown'], dn); on(['pointermove', 1], mv); on(['pointerup', 1], up); on(['pointercancel', 1], up); }
    else { on(['touchstart'], dn, { passive: false }); on(['touchmove', 1], mv); on(['touchend', 1], up); on(['mousedown'], dn); on(['mousemove', 1], mv); on(['mouseup', 1], up); }
    s.cv.addEventListener('contextmenu', (e) => e.preventDefault());
  };
  G.stick = (s) => { // sürükleyerek yön
    const v = { x: 0, y: 0, on: false, ox: 0, oy: 0, px: 0, py: 0 };
    G.pointer(s, { down: (p) => { v.on = true; v.ox = v.px = p.x; v.oy = v.py = p.y; v.x = v.y = 0; }, move: (p) => { if (!v.on) return; v.px = p.x; v.py = p.y; const dx = p.x - v.ox, dy = p.y - v.oy, l = Math.hypot(dx, dy); if (l > 6) { const m = Math.min(1, l / 34); v.x = dx / l * m; v.y = dy / l * m; if (l > 44) { v.ox = p.x - dx / l * 44; v.oy = p.y - dy / l * 44; } } else v.x = v.y = 0; }, up: () => { v.on = false; v.x = v.y = 0; } });
    return v;
  };
  G.portrait = () => innerWidth < 700 && innerHeight > innerWidth;
})();
