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
  const COL = [['violet', '#8b5cf6'], ['cyan', '#06b6d4'], ['emerald', '#10b981'], ['amber', '#f59e0b'], ['rose', '#ec4899'], ['#ef4444', '#ef4444'], ['#3b82f6', '#3b82f6'], ['#84cc16', '#84cc16']];
  const AMB = [['rain', '🌧️ Yağmur'], ['fire', '🔥 Şömine'], ['snow', '❄️ Kar']];
  const sw = (k, t, d, v) => `<button class="set-row" data-sw="${k}" role="switch" aria-checked="${!!v}"><span><b>${t}</b><small>${d}</small></span><i></i></button>`;
  let panel = null;
  function html() {
    const a = prefs.accent || 'violet', cust = a[0] === '#' ? a : '#8b5cf6';
    return `<div class="set-box" role="dialog" aria-modal="true" aria-label="Ayarlar"><div class="set-head"><h2>Ayarlar</h2><button class="icon-btn" data-close aria-label="Kapat">${ico('x')}</button></div>
    <h3>Renk</h3><div class="set-cols">${COL.map((c) => `<button data-col="${c[0]}" style="background:${c[1]}" class="${a === c[0] ? 'on' : ''}" aria-label="${c[0]}"></button>`).join('')}<label class="set-pick" title="Kendi rengin"><input type="color" data-pick="accent" value="${cust}">Özel</label></div>
    <div class="set-line"><span>Saat rakamlarının rengi</span><input type="color" data-pick="clock" value="${prefs.clock || '#ffffff'}" aria-label="Saat rengi">${prefs.clock ? '<button class="btn sm" data-clr>Sıfırla</button>' : ''}</div>
    <h3>Görünüm</h3>${sw('dark', 'Koyu tema', 'Kapalıyken açık tema', root.dataset.theme !== 'light')}${sw('xmas', 'Yılbaşı modu', 'Bütün sitede kar, ışıklar ve kızak', isX())}${sw('board', 'Akıllı tahta modu', 'Büyük düğmeler, büyük yazı, kararmayan ekran', root.classList.contains('board'))}${sw('lite', 'Hafif mod', 'Eski cihazlar için efektleri kapatır', LITE())}
    <h3>Tam ekran saat ambiyansı</h3>${sw('rain', 'Yağmur', 'Camdan akan yağmur', amb.rain)}${sw('fire', 'Şömine', 'Saatin altında yanan ateş', amb.fire)}${sw('snow', 'Kar', 'Dışarıda yağan kar', amb.snow)}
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
    if (c) window.AT.setAccent(c.dataset.col); else if (e.target.closest('[data-clr]')) { delete prefs.clock; window.__look(prefs); savePrefs(); }
    else if (e.target.closest('[data-reset]')) { ['theme', 'accent', 'clock', 'lite', 'autoLite', 'board', 'autoBoard', 'hw', 'xmas', 'amb'].forEach((k) => delete prefs[k]); savePrefs(); location.reload(); return; }
    else if (s) { const k = s.dataset.sw; if (k === 'dark') $('#themeBtn').click(); else if (k === 'lite') { $('#liteBtn').click(); applyXmas(); } else if (k === 'board') { prefs.board = !root.classList.contains('board'); root.classList.toggle('board', prefs.board); savePrefs(); } else if (k === 'xmas') return window.AT.setXmas(!isX()); else { amb[k] = !amb[k]; savePrefs(); } } else return;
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
    const on = isFs() && (amb.rain || amb.fire || amb.snow);
    if (hero) { hero.classList.toggle('amb', !!on); hero.classList.toggle('amb-fire', !!(on && amb.fire)); }
    if (cv) { cv.remove(); cv = null; } if (on) scene();
  }
  const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); f(c.getContext('2d'), c.width, c.height); return c; };
  const blob = (r, a) => mk(r * 2, r * 2, (c) => { const g = c.createRadialGradient(r, r, 0, r, r, r); a.forEach((q) => g.addColorStop(q[0], q[1])); c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2); });
  function scene() {
    const me = (cv = document.createElement('canvas')); me.className = 'amb-cv'; hero.insertBefore(me, hero.firstChild);
    const c = me.getContext('2d', { alpha: false }) || me.getContext('2d'), lite = LITE(), R = Math.random, xm = isX();
    let W, H, bg, hearth, h, drops, beads, flakes, parts = [], sparks = [], fl = 1, last = 0, low = lite ? 1 : 0, gap = 16, cnt = 0;
    const FL = [blob(32, [[0, 'rgba(255,235,150,.55)'], [.4, 'rgba(255,160,40,.3)'], [1, 'rgba(255,90,0,0)']]), blob(32, [[0, 'rgba(255,140,40,.5)'], [.5, 'rgba(230,70,10,.22)'], [1, 'rgba(180,30,0,0)']])], GL = blob(128, [[0, 'rgba(255,140,50,.55)'], [.5, 'rgba(255,100,30,.18)'], [1, 'rgba(255,80,0,0)']]);
    function build() {
      const q = low > 1 ? Math.min(.4, 640 / innerWidth) : low ? Math.min(.5, 960 / innerWidth) : Math.min(1, 1600 / innerWidth); W = me.width = Math.round((hero.clientWidth || innerWidth) * q); H = me.height = Math.round((hero.clientHeight || innerHeight) * q); const u = H / 100;
      bg = mk(W, H, (x) => { // gece penceresi: uzak, bulanık şehir ışıkları
        const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#070b18'); g.addColorStop(.6, '#101a2e'); g.addColorStop(1, '#17202f'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        const cs = ['255,190,110', '120,170,255', '255,130,110', '150,230,210']; for (let i = 0; i < 46; i++) { const r = (1 + R() * 4.5) * u, px = R() * W, py = H * (.5 + R() * .42), k = cs[i % 4], s = x.createRadialGradient(px, py, r * .5, px, py, r); s.addColorStop(0, `rgba(${k},${.07 + R() * .12})`); s.addColorStop(1, `rgba(${k},0)`); x.fillStyle = s; x.fillRect(px - r, py - r, r * 2, r * 2); }
      });
      drops = Array.from({ length: low ? 70 : 190 }, (_, i) => ({ x: R() * W * 1.1, y: R() * H, z: i % 3 }));
      beads = Array.from({ length: low ? 14 : 44 }, () => ({ x: R() * W, y: R() * H, r: (.25 + R() * .55) * u, v: 0, t: R() * 9 }));
      flakes = Array.from({ length: low ? 50 : 130 }, () => ({ x: R() * W, y: R() * H, r: (.15 + R() * .35) * u, w: R() * 6 }));
      const w = Math.min(W * .9, 62 * u), hh = 25 * u; h = { x: (W - w) / 2, y: H - hh, w, h: hh, u, ix: W / 2 - w * .33, iw: w * .66, base: H - 3.4 * u };
      hearth = mk(w + 8 * u, hh + 9 * u, (x, cw, ch) => {
        const ox = 4 * u, oy = 9 * u; x.fillStyle = '#2a1a17'; x.fillRect(ox, oy, w, hh); const bh = 2.7 * u, bw = 6.4 * u;
        for (let r = 0; r * bh < hh; r++) for (let i = -1; i * bw < w; i++) { const bx = Math.max(0, i * bw + (r % 2 ? bw / 2 : 0)), be = Math.min(w, i * bw + (r % 2 ? bw / 2 : 0) + bw - .35 * u); if (be > bx) { x.fillStyle = ['#6b3529', '#5d2d24', '#74402f', '#52271f'][Math.floor(R() * 4)]; x.fillRect(ox + bx, oy + r * bh, be - bx, bh - .35 * u); } }
        x.fillStyle = '#0b0605'; x.beginPath(); x.moveTo(ox + w * .17, ch); x.lineTo(ox + w * .17, oy + 9 * u); x.quadraticCurveTo(cw / 2, oy + 1.5 * u, ox + w * .83, oy + 9 * u); x.lineTo(ox + w * .83, ch); x.fill();
        x.fillStyle = '#4a2e1c'; x.fillRect(ox - 2.6 * u, oy - 2.6 * u, w + 5.2 * u, 3 * u); x.fillStyle = '#6a452b'; x.fillRect(ox - 2.6 * u, oy - 2.6 * u, w + 5.2 * u, .7 * u);
        x.textAlign = 'center'; if (xm) { x.font = `${5 * u}px serif`; [.07, .93].forEach((k) => x.fillText('🧦', ox + w * k, oy + 5.4 * u)); x.fillText('🎄', ox + w * .08, oy - 2.8 * u); x.fillText('🎁', ox + w * .92, oy - 2.8 * u); } else { x.font = `${4.4 * u}px serif`; x.fillText('🪴', ox + w * .08, oy - 2.8 * u); x.fillText('📚', ox + w * .92, oy - 2.8 * u); }
      });
      parts = []; sparks = [];
    }
    const log = (x, y, l, a) => { const u = h.u; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#3b2114'; c.fillRect(-l / 2, -1.3 * u, l, 2.6 * u); c.fillStyle = `rgba(255,110,30,${.25 + fl * .2})`; c.fillRect(-l / 2 + u, -1.3 * u, l - 2 * u, .5 * u); c.fillStyle = '#a77a4f'; c.beginPath(); c.arc(l / 2, 0, 1.3 * u, 0, 7); c.fill(); c.restore(); };
    build(); let rt; const onR = () => { clearTimeout(rt); rt = setTimeout(() => cv === me && build(), 150); }; addEventListener('resize', onR);
    requestAnimationFrame(function f(t) {
      if (cv !== me) { removeEventListener('resize', onR); return; } requestAnimationFrame(f); if (document.hidden || t - last < (low ? 45 : 20)) return; if (last && t - last < 500) { gap += (t - last - gap) * .05; if (++cnt > 50 && gap > (low ? 75 : 40) && low < 2) { low++; cnt = 0; gap = 16; build(); } } const dt = Math.min(.06, (t - last) / 1000 || .02); last = t; const u = h.u;
      c.drawImage(bg, 0, 0);
      if (amb.snow) { c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); flakes.forEach((p) => { p.w += dt; p.y += (p.r * 14 + 3 * u) * dt; p.x += Math.sin(p.w) * u * 2 * dt; if (p.y > H) { p.y = -5; p.x = R() * W; } c.moveTo(p.x + p.r, p.y); c.arc(p.x, p.y, p.r, 0, 6.29); }); c.fill(); }
      if (amb.rain) {
        for (let z = 0; z < 3; z++) { c.strokeStyle = `rgba(175,205,245,${.13 + z * .1})`; c.lineWidth = Math.max(.7, (.09 + z * .07) * u); c.beginPath(); const L = (3 + z * 2.4) * u, v = (95 + z * 50) * u; drops.forEach((d) => { if (d.z !== z) return; d.y += v * dt; d.x -= v * .1 * dt; if (d.y > H + L) { d.y = -L - R() * 12 * u; d.x = R() * W * 1.1; } c.moveTo(d.x, d.y); c.lineTo(d.x + L * .1, d.y - L); }); c.stroke(); }
        beads.forEach((b) => { b.t -= dt; if (b.t < 0) { b.v = b.v ? 0 : (4 + R() * 12) * u; b.t = b.v ? .5 + R() * 1.6 : 2 + R() * 7; } b.y += b.v * dt; if (b.y > H + 5) { b.y = R() * H * .4; b.x = R() * W; b.v = 0; } if (b.v) { c.fillStyle = 'rgba(190,215,250,.12)'; c.fillRect(b.x - b.r * .4, b.y - 7 * u, b.r * .8, 7 * u); } c.fillStyle = 'rgba(200,222,255,.26)'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.29); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(b.x - b.r * .4, b.y - b.r * .5, b.r * .4, b.r * .4); });
      }
      if (amb.fire) {
        fl += (.75 + R() * .5 - fl) * Math.min(1, dt * 7); c.drawImage(hearth, h.x - 4 * u, h.y - 9 * u);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, .75 * fl); c.drawImage(GL, W / 2 - 75 * u, H - 62 * u, 150 * u, 100 * u); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        log(W / 2 - 4 * u, h.base + u, 22 * u, .06); log(W / 2 + 5 * u, h.base + .6 * u, 21 * u, -.09); log(W / 2, h.base - 1.6 * u, 17 * u, .03);
        const n = low ? 26 : 75; for (let i = 0; i < 4 && parts.length < n; i++) { const o = (R() + R() - 1) * 14 * u; parts.push({ x: W / 2 + o, y: h.base - u, o, a: 1, s: (2.3 + R() * 2.6) * u * (low ? 1.5 : 1) * (1 - Math.abs(o) / (22 * u)), v: (12 + R() * 9) * u * (1 - Math.abs(o) / (26 * u)), d: .9 + R() * .7, w: R() * 6 }); }
        c.globalCompositeOperation = 'lighter'; parts.forEach((p) => { p.a -= dt * p.d; p.w += dt * 5; p.y -= p.v * dt; p.x += (Math.sin(p.w) * 2.4 * u - (p.x - W / 2) * .55) * dt; if (p.a <= 0) return; const s = p.s * (.35 + p.a * .75); c.globalAlpha = p.a * (low ? .9 : .62); c.drawImage(FL[p.a > .5 ? 0 : 1], p.x - s, p.y - s * 1.5, s * 2, s * 2.7); }); parts = parts.filter((p) => p.a > 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        if (R() < dt * 5) sparks.push({ x: W / 2 + (R() - .5) * 16 * u, y: h.base - 6 * u, a: 1, w: R() * 6 }); c.fillStyle = '#ffb35a'; sparks.forEach((p) => { p.a -= dt * .8; p.w += dt * 6; p.y -= 11 * u * dt; p.x += Math.sin(p.w) * 4 * u * dt; c.globalAlpha = Math.max(0, p.a); c.fillRect(p.x, p.y, .35 * u, .35 * u); }); sparks = sparks.filter((p) => p.a > 0); c.globalAlpha = 1;
      }
    });
  }
  window.AT.onFs = () => { wake(); ambient(); };
  document.addEventListener('fullscreenchange', window.AT.onFs);
  $$('[data-amb]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.amb; amb[k] = !amb[k]; savePrefs(); paint(); if (amb[k] && !isFs()) window.AT.fullscreen(hero); else ambient(); }));
  applyXmas(); paint();
})();
