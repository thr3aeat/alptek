/* Ayarlar paneli, yılbaşı modu ve tam ekran saat ambiyansı (sessiz) */
(function () {
  'use strict';
  const { $, $$, prefs, savePrefs, LITE, toast, ico } = window.AT;
  const root = document.documentElement, body = document.body;
  const amb = prefs.amb || (prefs.amb = {});

  /* ---------- Yılbaşı modu ---------- */
  const now = new Date(), season = (now.getMonth() === 11 && now.getDate() >= 20) || (now.getMonth() === 0 && now.getDate() <= 6);
  const isX = () => (prefs.xmas == null ? season : prefs.xmas);
  let snowCv, sleigh, lights;
  function snow() {
    const cv = (snowCv = document.createElement('canvas')); cv.className = 'snow-cv'; body.appendChild(cv);
    const c = cv.getContext('2d'), fit = () => { cv.width = innerWidth; cv.height = innerHeight; }; fit(); addEventListener('resize', fit);
    const F = Array.from({ length: innerWidth < 700 ? 40 : 80 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2.2 + .8, s: Math.random() * .05 + .03, w: Math.random() * 6 }));
    let last = 0;
    requestAnimationFrame(function f(t) {
      if (snowCv !== cv) { removeEventListener('resize', fit); return; } requestAnimationFrame(f);
      if (t - last < 28) return; const dt = Math.min(.1, (t - last) / 1000); last = t; c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = root.dataset.theme === 'light' ? 'rgba(120,150,200,.55)' : 'rgba(255,255,255,.8)'; c.beginPath();
      F.forEach((p) => { p.y += p.s * dt; p.w += dt; p.x += Math.sin(p.w) * .0004; if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); } const x = p.x * cv.width, y = p.y * cv.height; c.moveTo(x + p.r, y); c.arc(x, y, p.r, 0, 6.29); }); c.fill();
    });
  }
  function applyXmas() {
    const on = isX(), game = body.classList.contains('game-page'); body.classList.toggle('xmas', on);
    if (snowCv) { snowCv.remove(); snowCv = null; } if (sleigh) { sleigh.remove(); sleigh = null; } if (lights) { lights.remove(); lights = null; }
    if (!on) return;
    lights = document.createElement('div'); lights.className = 'xmas-lights'; lights.innerHTML = '<i></i>'.repeat(innerWidth < 700 ? 14 : 30); $('.topbar').appendChild(lights);
    if (LITE() || game) return; // oyunlarda ve hafif modda yalnız ışıklar
    snow(); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { sleigh = document.createElement('div'); sleigh.className = 'sleigh'; sleigh.innerHTML = '<span>🦌</span><span>🦌</span><span>🦌</span><span>🛷🎅</span>'; body.appendChild(sleigh); }
  }
  window.AT.isXmas = isX;
  window.AT.setXmas = (v) => { prefs.xmas = v; savePrefs(); applyXmas(); paint(); };

  /* ---------- Ayarlar paneli ---------- */
  const COL = [['sari', '#ffd54a'], ['cyan', '#5cc3e8'], ['emerald', '#7fd67a'], ['amber', '#ff9a4d'], ['rose', '#f58fbc'], ['violet', '#9d7bf5'], ['#ef4444', '#ef4444'], ['#3b82f6', '#3b82f6'], ['#84cc16', '#84cc16']];
  const AMB = [['rain', '🌧️ Yağmur'], ['fire', '🔥 Şömine'], ['snow', '❄️ Kar']];
  const sw = (k, t, d, v) => `<button class="set-row" data-sw="${k}" role="switch" aria-checked="${!!v}"><span><b>${t}</b><small>${d}</small></span><i></i></button>`;
  const seg = (k, t, o, v) => `<div class="set-seg"><span>${t}</span><div>${o.map((q) => `<button data-ak="${k}" data-av="${q[0]}" class="${String(v) === String(q[0]) ? 'on' : ''}">${q[1]}</button>`).join('')}</div></div>`;
  let panel = null;
  function html() {
    const a = prefs.accent || 'sari', cust = a[0] === '#' ? a : '#ffd54a';
    return `<div class="set-box" role="dialog" aria-modal="true" aria-label="Ayarlar"><div class="set-head"><h2>Ayarlar</h2><button class="icon-btn" data-close aria-label="Kapat">${ico('x')}</button></div>
    <h3>Renk</h3><div class="set-cols">${COL.map((c) => `<button data-col="${c[0]}" style="background:${c[1]}" class="${a === c[0] ? 'on' : ''}" aria-label="${c[0]}"></button>`).join('')}<label class="set-pick" title="Kendi rengin"><input type="color" data-pick="accent" value="${cust}">Özel</label></div>
    <div class="set-line"><span>Saat rakamlarının rengi</span><input type="color" data-pick="clock" value="${prefs.clock || '#ffffff'}" aria-label="Saat rengi">${prefs.clock ? '<button class="btn sm" data-clr>Sıfırla</button>' : ''}</div>
    <h3>Görünüm</h3>${sw('dark', 'Koyu tema', 'Kapalıyken açık tema', root.dataset.theme !== 'light')}${sw('xmas', 'Yılbaşı modu', 'Bütün sitede kar, ışıklar ve kızak', isX())}${sw('board', 'Akıllı tahta modu', 'Büyük düğmeler, büyük yazı, kararmayan ekran', root.classList.contains('board'))}${sw('promo', 'Alp Tek duyuruları', 'Gezerken çıkan tanıtım kutusu', prefs.promo !== false)}${sw('lite', 'Hafif mod', 'Eski cihazlar için efektleri kapatır', LITE())}
    <h3>Tam ekran saat ambiyansı</h3>${sw('rain', 'Yağmur', 'Camdan akan yağmur', amb.rain)}${sw('fire', 'Şömine', 'Saatin altında yanan ateş', amb.fire)}${sw('snow', 'Kar', 'Dışarıda yağan kar', amb.snow)}
    ${seg('view', 'Manzara', Object.keys(VIEWS).map((k) => [k, VIEWS[k]]), amb.view || 'sehir')}${seg('rainLv', 'Yağmur şiddeti', [[1, 'Az'], [2, 'Orta'], [3, 'Çok']], amb.rainLv || 2)}${seg('fireLv', 'Ateş gücü', [[1, 'Kısık'], [2, 'Orta'], [3, 'Harlı']], amb.fireLv || 2)}
    <p class="set-note">Hepsi sessizdir. Ayarların ve oyun ilerlemen bu cihaza kendiliğinden kaydedilir.</p><button class="btn sm" data-reset>Ayarları sıfırla</button></div>`;
  }
  function paint() {
    if (panel) { const b = $('.set-box', panel), y = b ? b.scrollTop : 0; panel.innerHTML = html(); $('.set-box', panel).scrollTop = y; }
    $$('[data-amb]').forEach((b) => b.setAttribute('aria-pressed', !!amb[b.dataset.amb]));
  }
  const close = () => { if (panel) { panel.remove(); panel = null; } };
  function open() { if (panel) return close(); body.classList.remove('nav-open'); panel = document.createElement('div'); panel.className = 'set-modal'; body.appendChild(panel); paint(); panel.addEventListener('click', click); panel.addEventListener('input', pick); panel.addEventListener('change', paint); $('[data-close]', panel).focus(); }
  function click(e) {
    if (e.target === panel || e.target.closest('[data-close]')) return close();
    const c = e.target.closest('[data-col]'), s = e.target.closest('[data-sw]');
    const g = e.target.closest('[data-ak]'); if (g) { amb[g.dataset.ak] = +g.dataset.av || g.dataset.av; amb.on = 1; savePrefs(); paint(); if (isFs()) ambient(); return; }
    if (c) window.AT.setAccent(c.dataset.col); else if (e.target.closest('[data-clr]')) { delete prefs.clock; window.__look(prefs); savePrefs(); }
    else if (e.target.closest('[data-reset]')) { ['theme', 'accent', 'clock', 'lite', 'autoLite', 'board', 'autoBoard', 'hw', 'promo', 'xmas', 'amb'].forEach((k) => delete prefs[k]); savePrefs(); location.reload(); return; }
    else if (s) { const k = s.dataset.sw; if (k === 'dark') $('#themeBtn').click(); else if (k === 'lite') { $('#liteBtn').click(); applyXmas(); } else if (k === 'board') { prefs.board = !root.classList.contains('board'); root.classList.toggle('board', prefs.board); savePrefs(); } else if (k === 'promo') { prefs.promo = prefs.promo === false; savePrefs(); } else if (k === 'xmas') return window.AT.setXmas(!isX()); else { amb[k] = !amb[k]; savePrefs(); } } else return;
    const key = s ? s.dataset.sw : null; paint(); if (key) $(`[data-sw="${key}"]`, panel).focus();
  }
  function pick(e) { const k = e.target.dataset.pick; if (k === 'accent') window.AT.setAccent(e.target.value); if (k === 'clock') { prefs.clock = e.target.value; window.__look(prefs); savePrefs(); } }
  $('#setBtn').addEventListener('click', open);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); const f = $('.fs'); if (f) window.AT.fullscreen(f); } });

  /* ---------- Tam ekran ambiyans ---------- */
  const hero = $('#heroClock'); let cv = null, idleT;
  const isFs = () => hero && (document.fullscreenElement === hero || hero.classList.contains('fs'));
  // Tam ekranda fare/dokunma durunca düğmeler gizlenir
  const wake = () => { body.classList.remove('idle'); clearTimeout(idleT); if (document.fullscreenElement || $('.fs')) idleT = setTimeout(() => body.classList.add('idle'), 3500); };
  ['mousemove', 'touchstart', 'keydown', 'click'].forEach((n) => document.addEventListener(n, wake, { passive: true }));

  function ambient() {
    const on = isFs() && (amb.rain || amb.fire || amb.snow || amb.on);
    if (hero) { hero.classList.toggle('amb', !!on); hero.classList.toggle('amb-fire', !!(on && amb.fire)); }
    if (cv) { cv.remove(); cv = null; } if (on) scene();
  }
  const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); f(c.getContext('2d'), c.width, c.height); return c; };
  const blob = (r, a) => mk(r * 2, r * 2, (c) => { const g = c.createRadialGradient(r, r, 0, r, r, r); a.forEach((q) => g.addColorStop(q[0], q[1])); c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2); });
  const VIEWS = { sehir: 'Şehir', orman: 'Orman', deniz: 'Deniz', aurora: 'Kuzey ışıkları' };
  function scene() {
    const me = (cv = document.createElement('canvas')); me.className = 'amb-cv'; hero.insertBefore(me, hero.firstChild);
    const c = me.getContext('2d', { alpha: false }) || me.getContext('2d'), lite = LITE(), R = Math.random, xm = isX();
    let W, H, bg, hearth, h, drops, beads, flakes, sparks = [], fl = 1, last = 0, low = lite ? 1 : 0, gap = 16, cnt = 0, fog, fx, fogT = 0, fT = 0, tm = 0;
    const GL = blob(128, [[0, 'rgba(255,140,50,.5)'], [.5, 'rgba(255,100,30,.16)'], [1, 'rgba(255,80,0,0)']]), CF = blob(16, [[0, 'rgba(255,240,180,.95)'], [.25, 'rgba(255,190,80,.6)'], [1, 'rgba(255,120,30,0)']]);
    // Damla: üstü koyu, altı parlak küçük bir mercek
    const DR = mk(24, 28, (x) => { const g = x.createLinearGradient(0, 2, 0, 27); g.addColorStop(0, 'rgba(20,30,50,.5)'); g.addColorStop(.55, 'rgba(150,180,220,.28)'); g.addColorStop(1, 'rgba(235,245,255,.75)'); x.fillStyle = g; x.beginPath(); x.moveTo(12, 1); x.quadraticCurveTo(23, 14, 20, 20); x.quadraticCurveTo(12, 31, 4, 20); x.quadraticCurveTo(1, 14, 12, 1); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(8, 9, 3, 4); });
    // Alev: küçük bir ısı ızgarası; her adımda yukarı yayılıp soğur, büyütülünce yumuşar
    const FW = 44, FH = 52, heat = new Float32Array(FW * FH), fcv = document.createElement('canvas'); fcv.width = FW; fcv.height = FH; const fc = fcv.getContext('2d'), fi = fc.createImageData(FW, FH), PAL = [];
    for (let i = 0; i < 256; i++) { const k = i / 255; PAL.push([Math.min(255, k * 620), Math.max(0, Math.min(245, (k - .22) * 330)), Math.max(0, (k - .68) * 560), Math.min(255, k * k * 900)]); }
    function flame() {
      const pw = [.72, .9, 1.06][(amb.fireLv || 2) - 1];
      for (let x = 0; x < FW; x++) { const e = 1 - Math.pow(Math.abs(x - FW / 2) / (FW * .43), 2.4); heat[(FH - 1) * FW + x] = e > 0 ? Math.min(1, e * (.7 + R() * .55) * pw * (.86 + .22 * Math.sin(x * .55 + tm * 5) * Math.sin(tm * 2.3 + x * .21))) : 0; }
      for (let y = 0; y < FH - 1; y++) for (let x = 0; x < FW; x++) { const s = x + Math.round((R() - .5) * 2.3 + Math.sin(tm * 1.7 + y * .16) * .55), k = s < 0 ? 0 : s >= FW ? FW - 1 : s, b = (y + 1) * FW, v = (heat[b + k] * 2 + heat[b + x] + heat[b + (k + 1 < FW ? k + 1 : k)]) / 4 - R() * .031; heat[y * FW + x] = v > 0 ? v : 0; }
      const d = fi.data; for (let i = 0; i < heat.length; i++) { const p = PAL[Math.min(255, (heat[i] * 255) | 0)]; d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = p[3]; } fc.putImageData(fi, 0, 0);
    }
    for (let i = 0; i < 50; i++) flame();
    function view(x) {
      const v = amb.view || 'sehir', u = H / 100, sky = { sehir: ['#070b18', '#131d33', '#1c2536'], orman: ['#0a1420', '#1c3040', '#22343a'], deniz: ['#0a1024', '#26365c', '#5a5570'], aurora: ['#050a1c', '#0b1c33', '#12303c'] }[v], g = x.createLinearGradient(0, 0, 0, H); sky.forEach((k, i) => g.addColorStop(i / 2, k)); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const ridge = (y, a, col, sd, f) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 60; i++) x.lineTo(W * i / 60, y - (Math.sin(i * f + sd) + Math.sin(i * f * 2.3 + sd * 2) * .5) * a); x.lineTo(W, H); x.fill(); };
      const stars = (m, y) => { for (let i = 0; i < m; i++) { x.fillStyle = `rgba(255,255,255,${.2 + R() * .6})`; const z = (.12 + R() * .22) * u; x.fillRect(R() * W, R() * y, z, z); } }, moon = (a, b, r) => { const m = x.createRadialGradient(a, b, r * .8, a, b, r * 5); m.addColorStop(0, 'rgba(220,230,255,.28)'); m.addColorStop(1, 'rgba(220,230,255,0)'); x.fillStyle = m; x.fillRect(a - r * 5, b - r * 5, r * 10, r * 10); x.fillStyle = '#e9edf8'; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
      const pines = (y, z, m, col) => { x.fillStyle = col; for (let i = 0; i < m; i++) { const a = (i + R() * .8) * W / m, k = z * (.7 + R() * .6), b = y + R() * 2 * u; x.beginPath(); for (let q = 0; q < 3; q++) { x.moveTo(a, b - k + q * k * .2); x.lineTo(a - k * (.13 + q * .05), b - k * .55 + q * k * .24); x.lineTo(a + k * (.13 + q * .05), b - k * .55 + q * k * .24); } x.rect(a - k * .02, b - k * .1, k * .04, k * .3); x.fill(); } x.fillRect(0, y + u, W, H); };
      if (v === 'sehir') {
        [[52, '#121a2c', .14], [62, '#0d1422', .3]].forEach((l) => { for (let a = -5 * u; a < W;) { const bw = (6 + R() * 9) * u, y = (l[0] - R() * 22) * u; x.fillStyle = l[1]; x.fillRect(a, y, bw, H - y); for (let j = y + 2 * u; j < H * .9; j += 2.6 * u) for (let i = a + u; i < a + bw - 1.4 * u; i += 2.3 * u) if (R() < l[2]) { x.fillStyle = R() < .8 ? 'rgba(255,205,130,.5)' : 'rgba(150,200,255,.45)'; x.fillRect(i, j, 1.1 * u, 1.2 * u); } a += bw + R() * 2 * u; } });
        const cs = ['255,190,110', '120,170,255', '255,130,110', '150,230,210']; for (let i = 0; i < 40; i++) { const r = (1.5 + R() * 4.5) * u, a = R() * W, b = H * (.66 + R() * .3), s = x.createRadialGradient(a, b, r * .6, a, b, r); s.addColorStop(0, `rgba(${cs[i % 4]},${.09 + R() * .14})`); s.addColorStop(1, `rgba(${cs[i % 4]},0)`); x.fillStyle = s; x.fillRect(a - r, b - r, r * 2, r * 2); }
      } else if (v === 'orman') { stars(50, H * .4); moon(W * .82, 17 * u, 4.5 * u); ridge(58 * u, 5 * u, '#182a35', 1, .21); pines(70 * u, 15 * u, 34, '#13232a'); pines(80 * u, 24 * u, 22, '#0c181d'); x.fillStyle = '#ffcf7a'; x.fillRect(W * .16, 73 * u, 2 * u, 2.2 * u); }
      else if (v === 'deniz') { stars(60, H * .4); const mx = W * .24; moon(mx, 22 * u, 6 * u); x.fillStyle = '#121d38'; x.fillRect(0, 58 * u, W, H); for (let i = 0; i < 60; i++) { const y = 59 + i * .7, z = (1 + i * .1) * u; x.fillStyle = `rgba(225,232,255,${.3 - i * .004})`; x.fillRect(mx + (R() - .5) * (6 + i * .35) * u - z, y * u, z * (1 + R() * 2), .3 * u); } x.fillStyle = '#0a1122'; x.beginPath(); x.moveTo(W, 48 * u); x.lineTo(W - 24 * u, 60 * u); x.lineTo(W, 62 * u); x.fill(); x.fillRect(W - 9 * u, 36 * u, 3 * u, 16 * u); x.fillStyle = '#ffe08a'; x.fillRect(W - 9 * u, 36 * u, 3 * u, 2 * u); }
      else { stars(130, H * .6); x.globalCompositeOperation = 'lighter'; [['60,230,160', 30, 1], ['70,170,240', 22, 3], ['160,90,230', 17, 5]].forEach((q) => { for (let i = 0; i < 110; i++) { const a = W * i / 110, y = (q[1] + Math.sin(i * .09 + q[2]) * 8 + Math.sin(i * .23 + q[2]) * 3) * u, l = (16 + Math.sin(i * .5 + q[2]) * 6) * u, s = x.createLinearGradient(0, y - l, 0, y + 5 * u), o = .1 + .07 * Math.sin(i * .17 + q[2] * 2); s.addColorStop(0, `rgba(${q[0]},0)`); s.addColorStop(.75, `rgba(${q[0]},${o})`); s.addColorStop(1, `rgba(${q[0]},0)`); x.fillStyle = s; x.fillRect(a, y - l, W / 110 + 1, l + 5 * u); } }); x.globalCompositeOperation = 'source-over'; ridge(66 * u, 7 * u, '#0c2130', 2, .3); pines(82 * u, 13 * u, 40, '#07141b'); }
    }
    function build() {
      const q = low > 1 ? Math.min(.4, 640 / innerWidth) : low ? Math.min(.5, 960 / innerWidth) : Math.min(1, 1600 / innerWidth); W = me.width = Math.round((hero.clientWidth || innerWidth) * q); H = me.height = Math.round((hero.clientHeight || innerHeight) * q); const u = H / 100, k = [.5, 1, 1.7][(amb.rainLv || 2) - 1];
      bg = mk(W, H, view); drops = Array.from({ length: Math.round((low ? 60 : 170) * k) }, (_, i) => ({ x: R() * W * 1.1, y: R() * H, z: i % 3 })); beads = Array.from({ length: Math.round((low ? 22 : 70) * k) }, () => ({ x: R() * W, y: R() * H, r: (.35 + R() * R() * 1.1) * u, v: 0, t: R() * 9 })); flakes = Array.from({ length: low ? 50 : 140 }, () => ({ x: R() * W, y: R() * H, r: (.15 + R() * .4) * u, w: R() * 6 }));
      fog = mk(W / 3, H / 3, (x, a, b) => { x.fillStyle = 'rgba(170,190,215,.12)'; x.fillRect(0, 0, a, b); }); fx = fog.getContext('2d');
      const w = Math.min(W * .9, 66 * u), hh = 26 * u; h = { x: (W - w) / 2, y: H - hh, w, u, base: H - 3.2 * u };
      hearth = mk(w + 8 * u, hh + 9 * u, (x, cw, chh) => {
        const ox = 4 * u, oy = 9 * u, bh = 2.7 * u, bw = 6.4 * u; x.fillStyle = '#241512'; x.fillRect(ox, oy, w, hh);
        for (let r = 0; r * bh < hh; r++) for (let i = -1; i * bw < w; i++) { const a = Math.max(0, i * bw + (r % 2 ? bw / 2 : 0)), e = Math.min(w, i * bw + (r % 2 ? bw / 2 : 0) + bw - .35 * u); if (e > a) { x.fillStyle = ['#6b3529', '#5d2d24', '#74402f', '#52271f', '#7a4634'][Math.floor(R() * 5)]; x.fillRect(ox + a, oy + r * bh, e - a, bh - .35 * u); x.fillStyle = 'rgba(255,220,190,.07)'; x.fillRect(ox + a, oy + r * bh, e - a, .35 * u); } }
        const arch = (z, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(ox + w * .16 - z, chh); x.lineTo(ox + w * .16 - z, oy + 9 * u - z * .4); x.quadraticCurveTo(cw / 2, oy + .6 * u - z * 1.3, ox + w * .84 + z, oy + 9 * u - z * .4); x.lineTo(ox + w * .84 + z, chh); x.fill(); }; arch(1.3 * u, '#3a221b'); arch(0, '#0b0605');
        const ig = x.createRadialGradient(cw / 2, chh, 0, cw / 2, chh, w * .36); ig.addColorStop(0, 'rgba(255,120,40,.42)'); ig.addColorStop(1, 'rgba(120,30,0,0)'); x.fillStyle = ig; x.fillRect(ox + w * .16, oy + 5 * u, w * .68, hh);
        x.fillStyle = '#1c1210'; x.fillRect(ox - 2 * u, chh - 1.6 * u, w + 4 * u, 1.6 * u); x.fillStyle = '#4a2e1c'; x.fillRect(ox - 2.6 * u, oy - 2.6 * u, w + 5.2 * u, 3 * u); x.fillStyle = '#6f4a2f'; x.fillRect(ox - 2.6 * u, oy - 2.6 * u, w + 5.2 * u, .8 * u); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(ox, oy + .4 * u, w, 1.1 * u);
        [.24, .3, .74].forEach((k, i) => { x.fillStyle = '#e8dcc4'; x.fillRect(ox + w * k - .7 * u, oy - (5 + i % 2 * 1.2) * u, 1.4 * u, (2.5 + i % 2 * 1.2) * u); }); x.textAlign = 'center'; x.font = `${5 * u}px serif`; if (xm) { [.06, .94].forEach((k) => x.fillText('🧦', ox + w * k, oy + 6 * u)); x.fillText('🎄', ox + w * .08, oy - 2.8 * u); x.fillText('🎁', ox + w * .92, oy - 2.8 * u); } else { x.fillText('🪴', ox + w * .08, oy - 2.8 * u); x.fillText('📚', ox + w * .92, oy - 2.8 * u); }
      }); sparks = [];
    }
    const log = (x, y, l, a) => { const u = h.u; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#2f1a10'; c.fillRect(-l / 2, -1.4 * u, l, 2.8 * u); c.fillStyle = '#4b2c1a'; c.fillRect(-l / 2, -1.4 * u, l, 1 * u); c.fillStyle = `rgba(255,120,35,${.3 + fl * .35})`; for (let i = 0; i < 5; i++) c.fillRect(-l / 2 + (i + .3) * l / 5.4, (-.8 + (i % 3) * .7) * u, l / 9, .35 * u); c.fillStyle = '#a77a4f'; c.beginPath(); c.arc(l / 2, 0, 1.4 * u, 0, 7); c.fill(); c.fillStyle = '#7d5433'; c.beginPath(); c.arc(l / 2, 0, .8 * u, 0, 7); c.fill(); c.restore(); };
    build(); let rt; const onR = () => { clearTimeout(rt); rt = setTimeout(() => cv === me && build(), 150); }; addEventListener('resize', onR);
    requestAnimationFrame(function f(t) {
      if (cv !== me) { removeEventListener('resize', onR); return; } requestAnimationFrame(f); if (document.hidden || t - last < (low ? 45 : 20)) return; if (last && t - last < 500) { gap += (t - last - gap) * .05; if (++cnt > 50 && gap > (low ? 75 : 40) && low < 2) { low++; cnt = 0; gap = 16; build(); } } const dt = Math.min(.06, (t - last) / 1000 || .02); last = t; tm += dt; const u = h.u;
      c.drawImage(bg, 0, 0);
      if (amb.snow) { c.fillStyle = 'rgba(255,255,255,.82)'; c.beginPath(); flakes.forEach((p) => { p.w += dt; p.y += (p.r * 14 + 3 * u) * dt; p.x += (Math.sin(p.w) * 2 + Math.sin(tm * .3) * 1.5) * u * dt; if (p.y > H) { p.y = -5; p.x = R() * W; } c.moveTo(p.x + p.r, p.y); c.arc(p.x, p.y, p.r, 0, 6.29); }); c.fill(); }
      if (amb.rain) {
        const wind = .1 + Math.sin(tm * .25) * .06; for (let z = 0; z < 3; z++) { c.strokeStyle = `rgba(175,205,245,${.1 + z * .09})`; c.lineWidth = Math.max(.7, (.08 + z * .07) * u); c.beginPath(); const l = (3 + z * 2.8) * u, v = (95 + z * 55) * u; drops.forEach((d) => { if (d.z !== z) return; d.y += v * dt; d.x -= v * wind * dt; if (d.y > H + l) { d.y = -l - R() * 12 * u; d.x = R() * W * 1.2; } c.moveTo(d.x, d.y); c.lineTo(d.x + l * wind, d.y - l); }); c.stroke(); }
        // Buğulu cam: süzülen damla iz açar, cam yavaşça yeniden buğulanır
        if ((fogT += dt) > .8) { fogT = 0; fx.globalCompositeOperation = 'destination-out'; fx.fillStyle = 'rgba(0,0,0,.045)'; fx.fillRect(0, 0, fog.width, fog.height); fx.globalCompositeOperation = 'source-over'; fx.fillStyle = 'rgba(170,190,215,.006)'; fx.fillRect(0, 0, fog.width, fog.height); } fx.globalCompositeOperation = 'destination-out'; fx.fillStyle = '#000';
        beads.forEach((b) => { b.t -= dt; if (b.t < 0) { b.v = b.v ? 0 : (3 + R() * 9 + b.r / u * 9) * u; b.t = b.v ? .4 + R() * 1.5 : 2 + R() * 8 / (b.r / u + .4); } if (b.v) { b.y += b.v * dt; b.x += (R() - .5) * u * .25; fx.fillRect((b.x - b.r * .7) / 3, (b.y - b.v * dt - b.r) / 3, b.r * 1.4 / 3 + .5, (b.v * dt + b.r) / 3 + 1); } if (b.y > H + 5) { b.y = R() * H * .5; b.x = R() * W; b.v = 0; b.r = (.35 + R() * R() * 1.1) * u; } });
        fx.globalCompositeOperation = 'source-over'; c.drawImage(fog, 0, 0, W, H); beads.forEach((b) => { const q = b.v ? 1.35 : 1; c.drawImage(DR, b.x - b.r, b.y - b.r * q, b.r * 2, b.r * 2.3 * q); });
      }
      if (amb.fire) {
        fl += (.7 + R() * .6 - fl) * Math.min(1, dt * 6); if ((fT += dt) > .033) { fT = 0; flame(); } c.drawImage(hearth, h.x - 4 * u, h.y - 9 * u);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, .55 + .28 * fl); c.drawImage(GL, W / 2 - 80 * u, H - 64 * u, 160 * u, 104 * u); [.24, .3, .74].forEach((k, i) => { const z = (2 + Math.sin(tm * 9 + i * 2) * .25) * u, y = h.y - (5.8 + i % 2 * 1.2) * u; c.globalAlpha = .9; c.drawImage(CF, h.x + h.w * k - z, y - z * 1.3, z * 2, z * 2.6); }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        log(W / 2 - 5 * u, h.base + u, 25 * u, .06); log(W / 2 + 6 * u, h.base + .6 * u, 24 * u, -.09); c.imageSmoothingEnabled = true; const fw = Math.min(34 * u, h.w * .56), fh = 23 * u; c.drawImage(fcv, W / 2 - fw / 2, h.base - fh + u, fw, fh); log(W / 2, h.base - .2 * u, 19 * u, .03); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55; c.drawImage(fcv, W / 2 - fw * .36, h.base - fh * .62 + .6 * u, fw * .72, fh * .62); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        if (R() < dt * 7) sparks.push({ x: W / 2 + (R() - .5) * 18 * u, y: h.base - 6 * u, a: 1, w: R() * 6 }); c.fillStyle = '#ffb35a'; sparks.forEach((p) => { p.a -= dt * .75; p.w += dt * 6; p.y -= 12 * u * dt; p.x += Math.sin(p.w) * 4 * u * dt; c.globalAlpha = Math.max(0, p.a); c.fillRect(p.x, p.y, .35 * u, .35 * u); }); sparks = sparks.filter((p) => p.a > 0); c.globalAlpha = 1;
      }
    });
  }
  window.AT.onFs = () => { wake(); hidePromo(); ambient(); };
  document.addEventListener('fullscreenchange', window.AT.onFs);
  $$('[data-amb]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.amb; amb[k] = !amb[k]; savePrefs(); paint(); if (amb[k] && !isFs()) window.AT.fullscreen(hero); else ambient(); }));
  /* ---------- Alp Tek tanıtımı: sitede gezerken çıkar, oyunda ve tam ekranda çıkmaz ---------- */
  const PROMO = [['🎮', 'OYUNLAR!', '/oyunlar/'], ['🎄', 'YILBAŞI MODU!', '#xmas'], ['🕒', 'SAATLER!', '/dunya-saatleri/'], ['🔥', 'AMBİYANSLI SAATLER!', '/canli-saat/?ambiyans=1']];
  let promo = null, promoT;
  const last = () => { try { return +sessionStorage.getItem('at:promo') || 0; } catch (e) { return 0; } };
  function hidePromo() { if (promo) { promo.remove(); promo = null; clearTimeout(promoT); } }
  function showPromo() {
    if (promo || panel || document.hidden || prefs.promo === false || document.fullscreenElement || $('.fs') || $('.modal:not([hidden])') || !$('#palette').hidden || body.classList.contains('game-page')) return false;
    try { sessionStorage.setItem('at:promo', Date.now()); } catch (e) {}
    promo = document.createElement('aside'); promo.className = 'promo'; promo.setAttribute('aria-label', 'Alp Tek tanıtımı');
    promo.innerHTML = `<button class="promo-x" aria-label="Reklamı kapat">${ico('x')}</button><small>Eymen Yazılım mı?</small><strong>ALPTEK karşınızda!</strong><div class="promo-l">${PROMO.map((p) => `<a href="${p[2]}">${p[1]}</a>`).join('')}</div><p>Her şey ALPTEK'te!</p><a class="btn primary" href="/oyunlar/">ALPTEK: Şimdi girin!</a>`;
    promo.addEventListener('click', (e) => { if (e.target.closest('.promo-x')) hidePromo(); else if (e.target.closest('[href="#xmas"]')) { e.preventDefault(); window.AT.setXmas(true); hidePromo(); toast('Yılbaşı modu açık 🎄'); } });
    body.appendChild(promo); promoT = setTimeout(hidePromo, 15000); return true;
  }
  setInterval(() => { if (Date.now() - last() > 18e4) showPromo(); }, 8000); // ilk 8 sn'de, sonra 3 dakikada bir
  window.AT.showPromo = showPromo;
  if (hero && /ambiyans=1/.test(location.search)) { if (!amb.rain && !amb.fire && !amb.snow) { amb.fire = amb.rain = true; savePrefs(); } toast('Tam ekran için saate dokun'); hero.addEventListener('click', (e) => { if (!isFs() && !e.target.closest('button')) window.AT.fullscreen(hero); }); }
  // Saat üzerindeki manzara düğmesi: sıradaki manzaraya geçer
  const vb = $('#ambView'); if (vb) vb.addEventListener('click', () => { const k = Object.keys(VIEWS), i = (k.indexOf(amb.view || 'sehir') + 1) % k.length; if (isFs() && cv) amb.view = k[i]; amb.on = 1; savePrefs(); toast('Manzara: ' + VIEWS[amb.view || 'sehir']); if (!isFs()) window.AT.fullscreen(hero); else ambient(); });
  applyXmas(); paint();
})();
