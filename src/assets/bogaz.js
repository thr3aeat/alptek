/* Ana sayfa sahnesi: gerçek İstanbul saatine göre yaşayan piksel Boğaz. Küçük tuvalde çizilir, eski tahtada da akar. */
(function () {
  const cv = document.getElementById('hvCv'), box = document.getElementById('hv'); if (!cv || !cv.getContext) return;
  const { Sync, LITE } = window.AT, c = cv.getContext('2d'), bg = document.createElement('canvas'), fg = document.createElement('canvas'), B1 = bg.getContext('2d'), B2 = fg.getContext('2d'); let b = B1;
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W = 0, H = 0, P = 3, hz = 0, Q = 0, key = '', off = 0, back = 0, lapse = 0, seen = true, last = 0, tm = 0, k = 1, sky = null, lit = {}, homes = [], hits = [], fw = [], puffs = [], drops = [];
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, css = (a) => `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})`;
  const mix = (a, d, f) => a.map((v, i) => v + (d[i] - v) * f), hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const NIGHT = [16, 26, 62];
  /* Güneşin yüksekliği: 41° K, 29° D */
  function sun(ms) {
    const d = new Date(ms + 108e5), n = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5, h = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
    const R = Math.PI / 180, B = 2 * Math.PI * (n - 81) / 364, eot = (9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B)) / 60, dec = 23.44 * Math.sin(2 * Math.PI * (n - 81) / 365) * R, la = 41.01 * R, noon = 13.07 - eot;
    const half = Math.acos((Math.sin(-.833 * R) - Math.sin(la) * Math.sin(dec)) / (Math.cos(la) * Math.cos(dec))) / R / 15;
    return { h, mo: d.getUTCMonth(), day: d.getUTCDate(), rise: noon - half, set: noon + half, alt: Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos((h - noon) * 15 * R)) / R };
  }
  const KEYS = [[-14, '#0a1233', '#121d4a', '#22356c'], [-6, '#16225a', '#43407f', '#b8627f'], [0, '#26458c', '#9c5f8d', '#f79a5b'], [9, '#2766ac', '#5b9cc9', '#f6d79b'], [28, '#1a5fa8', '#3a8acb', '#a4d6ea']];
  function skyAt(alt) { let i = 0; while (i < 3 && alt > KEYS[i + 1][0]) i++; const a = KEYS[i], z = KEYS[i + 1], f = Math.max(0, Math.min(1, (alt - a[0]) / (z[0] - a[0]))); return [1, 2, 3].map((q) => mix(hex(a[q]), hex(z[q]), f)); }
  const T = (h) => css(mix(hex(h), NIGHT, (1 - k) * .66)), r = (g, x, y, w, h, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  function house(x, base, w, h, col, roof, id) {
    r(b, x, base - h, w, h, T(col)); r(b, x + w - 2, base - h, 2, h, 'rgba(0,0,0,.16)');
    if (roof) { const rc = snow ? T('#eef4f8') : T('#b4513a'); for (let i = 0; i < 4; i++) r(b, x - 1 + i * 2, base - h - 1 - i, w + 2 - i * 4, 1, i && snow ? rc : T('#a3462f')); if (snow) r(b, x, base - h - 2, w, 1, rc); }
    const on = lit[id]; for (let yy = base - h + 3; yy < base - 4; yy += 6) for (let xx = x + 2; xx < x + w - 3; xx += 5) { const v = hash(id * 31 + xx * 7 + yy * 3), l = on != null ? on : k < .55 && v < (S.h > 1 && S.h < 6 ? .12 : .62); r(b, xx, yy, 2, 3, l ? (v < .3 ? '#ffe9a6' : '#ffc957') : T('#4d6b80')); }
    homes.push([x, base - h - 4, w, h + 4, id]);
  }
  let S = null, snow = false, xm = false;
  function paint() {
    b = B1; homes = []; k = Math.max(0, Math.min(1, (S.alt + 7) / 15)); sky = skyAt(S.alt); snow = S.mo === 11 || S.mo < 2; xm = document.documentElement.classList.contains('xmas') || document.body.classList.contains('xmas');
    // Gökyüzü: düz bantlar, aralarında tek sıra dama geçişi
    const N = 13, bh = hz / N; let prev = null;
    for (let i = 0; i < N; i++) { const f = i / (N - 1), col = css(f < .55 ? mix(sky[0], sky[1], f / .55) : mix(sky[1], sky[2], (f - .55) / .45)), y = Math.round(i * bh); r(b, 0, y, W, Math.ceil(bh) + 1, col); if (prev) for (let x = 0; x < W; x += 2) r(b, x, y, 1, 1, prev); prev = col; }
    if (k < .5) for (let i = 0; i < W / 4; i++) { const x = hash(i) * W, y = hash(i + 500) * hz * .8; r(b, x, y, 1, 1, `rgba(255,255,255,${(.25 + hash(i + 900) * .75) * (1 - k * 2)})`); }
    // Karşı yaka
    const far = css(mix(sky[2], NIGHT, .3 + (1 - k) * .3)), far2 = css(mix(sky[2], NIGHT, .46 + (1 - k) * .3));
    for (let x = 0; x < W; x++) { const y = 9 + Math.sin(x * .021) * 6 + Math.sin(x * .053 + 2) * 3; r(b, x, hz - y, 1, y, far); }
    for (let x = 0; x < W; x += 5) { const y = 3 + Math.floor(hash(x) * 6); r(b, x, hz - y, 5, y, far2); if (k < .5 && hash(x + 3) < .6) r(b, x + 2, hz - 2, 1, 1, '#ffcf6b'); }
    // Köprü
    const L = W * .3, Rr = W * .8, d = hz - 13, t1 = W * .4, t2 = W * .66, br = css(mix(mix(sky[2], [60, 72, 96], .75), NIGHT, (1 - k) * .3));
    r(b, L, d, Rr - L, 2, br); [t1, t2].forEach((x) => { r(b, x - 2, d - 26, 1, 38, br); r(b, x + 2, d - 26, 1, 38, br); r(b, x - 2, d - 26, 5, 1, br); r(b, x - 2, d - 13, 5, 1, br); });
    for (let x = L; x < Rr; x++) { let y; if (x < t1) y = 25 * Math.pow((x - L) / (t1 - L), 1.6); else if (x > t2) y = 25 * Math.pow((Rr - x) / (Rr - t2), 1.6); else { const q = (x - t1) / (t2 - t1) * 2 - 1; y = 3 + 22 * q * q; } r(b, x, d - y, 1, 1, br); if (Math.round(x) % 6 === 0) r(b, x, d - y, 1, y, br); if (k < .5 && Math.round(x) % 6 === 0) r(b, x, d - y, 1, 1, Math.round(x) % 12 ? '#ff6d8a' : '#8fd0ff'); }
    // Deniz
    const sea = mix(mix(hex('#1f6f8f'), sky[1], .3), NIGHT, (1 - k) * .62); for (let y = hz; y < Q; y++) { const f = (y - hz) / (Q - hz); r(b, 0, y, W, 1, css(mix(mix(sea, sky[2], .34 * (1 - f)), [8, 20, 40], f * .22))); }
    // Kız Kulesi'nden esinlenen fener
    const kx = W * .245, ky = hz + 9; r(b, kx - 13, ky, 27, 3, T('#7d7a70')); r(b, kx - 9, ky - 5, 19, 5, T('#e9e2cf')); r(b, kx - 3, ky - 17, 8, 13, T('#f3ecda')); r(b, kx - 4, ky - 18, 10, 1, T('#8a8371')); r(b, kx - 1, ky - 23, 4, 5, T('#f3ecda')); r(b, kx - 2, ky - 25, 6, 2, T('#59636b')); r(b, kx, ky - 30, 1, 5, T('#59636b')); [[-7, -3], [-3, -3], [5, -3], [0, -13], [0, -8]].forEach((q) => r(b, kx + q[0], ky + q[1], 2, 2, k < .5 ? '#ffd36b' : T('#4d6b80')));
    // Yamaç mahallesi ve ön plan: ayrı katman, vapur ve bulutlar arkasından geçer
    b = B2; b.clearRect(0, 0, W, H);
    const cols = ['#e6c08a', '#d98f6a', '#c9d3c0', '#e8dcc3', '#b9c7d6', '#e0a3a0', '#d6b45e'], x0 = W * .7;
    for (let row = 0; row < 3; row++) for (let x = x0 + 26 - row * 18, i = 0; x < W + 8; i++) { const w = 13 + Math.floor(hash(row * 50 + i) * 9), up = Math.max(0, (x - x0) / (W - x0)), base = hz + 3 + row * 5 - up * (22 - row * 10); house(Math.round(x), Math.round(base + 14), w, Math.round(24 + hash(row * 9 + i * 3) * 9), cols[Math.floor(hash(row * 70 + i * 5) * 7)], 1, row * 100 + i); x += w + 1; if (row === 0 && i === 2) { const gx = Math.round(x) + 3, gy = Math.round(base); r(b, gx, gy - 38, 13, 52, T('#d8c7a4')); r(b, gx + 10, gy - 38, 3, 52, T('#b9a680')); r(b, gx - 1, gy - 39, 15, 2, T('#8f7d5d')); r(b, gx - 1, gy - 30, 15, 1, T('#8f7d5d')); for (let q = 0; q < 8; q++) r(b, gx + q * .85, gy - 41 - q * 2, 13 - q * 1.7, 2, T('#5f6d7c')); for (let q = 0; q < 4; q++) r(b, gx + 2 + q * 3, gy - 36, 1, 4, k < .5 ? '#ffd36b' : T('#5b5140')); x += 17; } }
    // Rıhtım
    r(b, 0, Q, W, H - Q, T('#8f9691')); r(b, 0, Q, W, 2, snow ? T('#f2f7fa') : T('#c3c8bf')); r(b, 0, Q + 2, W, 1, T('#5f6763')); for (let x = 0; x < W; x += 14) { r(b, x, Q + 3, 1, 5, T('#7b827d')); r(b, x + 7, Q + 8, 1, H, T('#7b827d')); } r(b, 0, Q + 8, W, 1, T('#7b827d'));
    // Okul
    const sx = Math.round(W * .8), sw = Math.min(84, Math.round(W * .19)), sy = Q + 1, sh = 32; school = [sx, sw, sy, sh];
    r(b, sx, sy - sh, sw, sh, T('#e2b34f')); r(b, sx, sy - 5, sw, 5, T('#a8662f')); r(b, sx - 2, sy - sh - 2, sw + 4, 3, snow ? T('#f2f7fa') : T('#8c3f2c')); const mx = sx + (sw >> 1); r(b, mx - 11, sy - sh - 12, 22, 12, T('#eec566')); for (let i = 0; i < 6; i++) r(b, mx - 12 + i * 2, sy - sh - 13 - i, 24 - i * 4, 1, snow && i > 3 ? T('#f2f7fa') : T('#8c3f2c'));
    const les = S.h > 7.5 && S.h < 17; for (let x = sx + 5; x < sx + sw - 6; x += 9) for (let q = 0; q < 2; q++) { if (q && Math.abs(x + 3 - mx) < 8) continue; r(b, x, sy - sh + 5 + q * 12, 6, 7, k < .5 && (les || hash(x) < .15) ? '#ffd76e' : T('#5c8ba3')); r(b, x + 3, sy - sh + 5 + q * 12, 1, 7, T('#f6ead0')); }
    r(b, mx - 5, sy - 13, 10, 13, T('#6d3b22')); r(b, mx, sy - 13, 1, 13, T('#e2b34f'));
    // Direk ve bayrak
    const fx = sx - 9; if (sw > 50) { r(b, fx - 20, sy - 50, 1, 50, T('#d9dee0')); r(b, fx - 19, sy - 50, 18, 12, T('#e30a17')); [[2, 0, 4], [1, 1, 2], [0, 2, 2], [0, 3, 2], [0, 4, 2], [1, 5, 2], [2, 6, 4]].forEach((q) => r(b, fx - 16 + q[0], sy - 48 + q[1], q[2], 1, T('#ffffff'))); r(b, fx - 9, sy - 46, 1, 3, T('#ffffff')); r(b, fx - 10, sy - 45, 3, 1, T('#ffffff')); }
    // Fenerler, bank, çam
    for (let x = 34; x < sx - 20; x += 74) { r(b, x, Q - 21, 1, 24, T('#2e3a3c')); r(b, x - 2, Q - 23, 5, 3, k < .55 ? '#ffe08a' : T('#cfd8d2')); if (k < .55) { b.fillStyle = 'rgba(255,214,110,.13)'; b.beginPath(); b.moveTo(x, Q - 21); b.lineTo(x - 15, Q + 6); b.lineTo(x + 16, Q + 6); b.fill(); } }
    const bx = Math.round(W * .5); r(b, bx, Q - 4, 20, 2, T('#9a5b30')); r(b, bx, Q - 9, 20, 2, T('#9a5b30')); r(b, bx + 2, Q - 9, 1, 11, T('#2e3a3c')); r(b, bx + 17, Q - 9, 1, 11, T('#2e3a3c'));
    const tx = Math.round(W * .635); r(b, tx - 1, Q - 4, 3, 6, T('#6b4326')); for (let i = 0; i < 20; i++) { const w = 1 + (i % 7) * 1.1 + i * .55; r(b, tx - w / 2 + .5, Q - 25 + i, w + 1, 1, snow && i % 7 === 0 ? T('#eef4f8') : T(i % 3 ? '#23613f' : '#2f7a50')); }
  }
  let school = [0, 0, 0, 0];
  const cat = { x: 0, j: 0 }, boat = { x: .06, v: 1, horn: 0 }, kids = [0, 1, 2, 3].map((i) => ({ x: .1 + i * .2, d: i % 2 ? 1 : -1, j: 0, c: ['#e2483d', '#2f7fd1', '#f2b21c', '#7a4fb5'][i], v: 5 + i * 1.6 })), clouds = [0, 1, 2, 3].map((i) => ({ x: hash(i + 40), y: .1 + hash(i + 60) * .32, w: 26 + hash(i) * 26, v: .7 + hash(i + 9) * .8, rain: 0 }));
  function kid(o, x) {
    const y = Q + 4 - Math.abs(Math.sin(o.j * Math.PI)) * 9, s = Math.floor(tm * 5 + x) % 2; r(c, x + 1, y - 13, 5, 5, T('#f0c49a')); r(c, x + 1, y - 14, 5, 2, T(o.c === '#f2b21c' ? '#3a2718' : '#5b3a22')); r(c, o.d > 0 ? x + 4 : x + 2, y - 11, 1, 2, '#1d1d1d'); r(c, x, y - 8, 7, 6, T(o.c)); r(c, o.d > 0 ? x - 2 : x + 7, y - 8, 2, 5, T('#2e3a3c')); r(c, x + 1 + s, y - 2, 2, 3, T('#26324a')); r(c, x + 5 - s, y - 2, 2, 3, T('#26324a')); if (o.j) r(c, x + 7, y - 12, 1, 4, T('#f0c49a'));
  }
  function frame(dt) {
    tm += dt; if (lapse > 0) { lapse -= dt; off += dt * 2.4 * 36e5 * 1; if (lapse <= 0) { off = 0; key = ''; } } else if (off && !drag && (back -= dt) < 0) { off *= .8; if (Math.abs(off) < 6e4) off = 0; }
    S = sun(Sync.now() + off); const nk = [W, H, Math.floor(S.h * 60), document.documentElement.className, document.body.classList.contains('xmas'), JSON.stringify(lit)].join(); if (nk !== key) { key = nk; paint(); }
    c.drawImage(bg, 0, 0); hits = [];
    // Güneş ve ay
    const dayF = (S.h - S.rise) / (S.set - S.rise), nl = 24 - S.set + S.rise, nf = ((S.h - S.set + 24) % 24) / nl, isD = dayF > -.02 && dayF < 1.02, f = isD ? dayF : nf, ox = W * (.1 + f * .8), oy = hz - 4 - Math.sin(Math.max(0, Math.min(1, f)) * Math.PI) * hz * .74;
    if (oy < hz) { c.save(); c.beginPath(); c.rect(0, 0, W, hz - 6); c.clip(); const R = isD ? 9 : 7, col = isD ? (S.alt < 10 ? '#ffd07a' : '#fff0ae') : '#f4efda'; if (isD) disc(ox, oy, R + 5, 'rgba(255,235,170,.22)'); disc(ox, oy, R, col); if (!isD) { r(c, ox - 3, oy - 2, 2, 2, '#d9d2b6'); r(c, ox + 2, oy + 2, 2, 1, '#d9d2b6'); r(c, ox + 1, oy - 4, 1, 1, '#d9d2b6'); } c.restore(); hits.push([ox - 13, oy - 13, 26, 26, 'sun']); }
    if (oy < hz) for (let i = 0; i < 9; i++) { const w = 3 + hash(i) * 11 + Math.sin(tm * 2 + i) * 2; r(c, ox - w / 2 + Math.sin(tm + i * 2) * 2, hz + 2 + i * 3, w, 1, isD ? 'rgba(255,238,180,.5)' : 'rgba(230,236,255,.35)'); }
    clouds.forEach((q, i) => { q.x += q.v * dt / W; if (q.x > 1.15) q.x = -.2; const x = q.x * W, y = q.y * hz, a = css(mix(mix(sky[1], [255, 255, 255], .5), NIGHT, (1 - k) * .7)), z = css(mix(mix(sky[1], [255, 255, 255], .3), NIGHT, (1 - k) * .7)); if (q.rain > 0) { q.rain -= dt; if (Math.random() < .9) drops.push([x + Math.random() * q.w, y + 8]); } r(c, x, y + 4, q.w, 5, a); r(c, x + 5, y, q.w * .45, 5, a); r(c, x + q.w * .45, y + 2, q.w * .35, 4, a); r(c, x + 2, y + 8, q.w - 4, 1, z); hits.push([x, y - 2, q.w, 13, 'cloud', i]); });
    drops = drops.filter((q) => { q[1] += 90 * dt; r(c, q[0], q[1], 1, 3, '#a9d4f5'); return q[1] < Q; });
    // Deniz pırıltısı
    for (let i = 0; i < W / 9; i++) { const y = hz + 3 + hash(i) * (Q - hz - 5), x = (hash(i + 77) * W + tm * (2 + hash(i) * 3)) % W; if (Math.sin(tm * 1.4 + i * 3) > .1) r(c, x, y, 2 + hash(i + 5) * 4, 1, k < .5 ? 'rgba(190,210,255,.2)' : 'rgba(255,255,255,.28)'); }
    // Vapur
    boat.horn = Math.max(0, boat.horn - dt); boat.x += (boat.horn ? 17 : 7) * dt / W; if (boat.x > 1.02) boat.x = -56 / W; const x = Math.round(boat.x * W), y = Math.round(hz + (Q - hz) * .42 + Math.sin(tm * 1.3)), wn = k < .5 ? '#ffd76e' : T('#4d7f9c');
    r(c, x + 1, y + 10, 50, 3, T('#1f3444')); r(c, x + 3, y + 13, 45, 2, T('#b5382c')); r(c, x + 3, y + 4, 45, 6, T('#fbf8ee')); r(c, x + 10, y - 2, 29, 6, T('#fbf8ee')); r(c, x + 9, y - 3, 31, 1, T('#c98f3c')); r(c, x + 35, y - 7, 7, 4, T('#fbf8ee')); for (let i = 0; i < 9; i++) r(c, x + 6 + i * 4.6, y + 6, 2, 2, wn); for (let i = 0; i < 6; i++) r(c, x + 12 + i * 4.3, y, 2, 2, wn); r(c, x + 37, y - 6, 4, 2, wn); r(c, x + 21, y - 11, 6, 8, T('#f2b21c')); r(c, x + 21, y - 11, 6, 2, T('#23282b')); r(c, x - 5, y + 14, 8, 1, 'rgba(255,255,255,.6)'); r(c, x - 13, y + 15, 9, 1, 'rgba(255,255,255,.35)'); hits.push([x - 2, y - 14, 56, 32, 'boat']);
    if (Math.random() < (boat.horn ? .8 : .14)) puffs.push([x + 23, y - 13, 0]); puffs = puffs.filter((q) => { q[2] += dt; q[0] -= 5 * dt; q[1] -= 6 * dt; const s = 2 + q[2] * 2; r(c, q[0], q[1], s, s, `rgba(${k < .5 ? '150,160,190' : '240,244,246'},${.6 - q[2] * .22})`); return q[2] < 2.6; });
    // Martılar
    if (k > .3) for (let i = 0; i < 4; i++) { const gx = (tm * (9 + i * 2) + i * 97) % (W + 40) - 20, gy = hz * (.62 + i * .06) + Math.sin(tm + i * 2) * 5, u = Math.sin(tm * 6 + i) > 0 ? 1 : -1; r(c, gx, gy, 2, 1, '#fff'); r(c, gx - 3, gy - u, 3, 1, '#fff'); r(c, gx + 2, gy - u, 3, 1, '#fff'); }
    c.drawImage(fg, 0, 0);
    // Çam ışıkları
    if (xm) { const tx = Math.round(W * .635); for (let i = 0; i < 9; i++) r(c, tx - 4 + (i * 5 % 9), Q - 21 + i * 2, 1, 1, ['#ff5a4d', '#ffe15a', '#6fd0ff'][(i + Math.floor(tm * 2)) % 3]); r(c, tx - 1, Q - 28, 3, 3, '#ffe15a'); }
    // Okul saati: gerçek saati gösterir
    const mx = school[0] + (school[1] >> 1), my = school[2] - school[3] - 6; disc(mx, my, 5, T('#3a2a1c')); disc(mx, my, 4, k < .5 ? '#fff3c4' : T('#fffdf2')); c.strokeStyle = '#1d1d1d'; c.lineWidth = 1; hand(mx, my, S.h / 12, 2.4); hand(mx, my, S.h % 1, 3.6);
    // Çocuklar ve kedi
    const n = S.h > 23 || S.h < 6 ? 1 : 4; kids.slice(0, n).forEach((o, i) => { o.j = Math.max(0, o.j - dt * 1.6); o.x += o.d * o.v * dt / W; if (o.x > 1.03) o.d = -1; if (o.x < -.03) o.d = 1; kid(o, Math.round(o.x * W)); hits.push([o.x * W - 4, Q - 14, 16, 22, 'kid', i]); });
    const bx = Math.round(W * .5) + 6, cy = Q - 4 - Math.sin(cat.j * Math.PI) * 12; cat.j = Math.max(0, cat.j - dt * 1.7); const co = T('#e8923a'); r(c, bx, cy - 5, 8, 5, co); r(c, bx + 6, cy - 9, 6, 5, co); r(c, bx + 6, cy - 10, 1, 1, co); r(c, bx + 11, cy - 10, 1, 1, co); r(c, bx + 10, cy - 7, 1, 1, Math.floor(tm) % 4 ? '#1d1d1d' : co); r(c, bx - 2, cy - 6 - (Math.floor(tm * 2) % 2) * 2, 2, 4, co); if (cat.j) { r(c, bx + 8, cy - 16, 1, 1, '#ff5a6e'); r(c, bx + 10, cy - 16, 1, 1, '#ff5a6e'); r(c, bx + 8, cy - 15, 3, 1, '#ff5a6e'); r(c, bx + 9, cy - 14, 1, 1, '#ff5a6e'); } hits.push([bx - 5, Q - 18, 22, 22, 'cat']);
    // Yılbaşı gecesi havai fişek
    if ((S.mo === 11 && S.day === 31 && S.h > 23.8) || (S.mo === 0 && S.day === 1 && S.h < 1)) { if (Math.random() < dt * 1.6) { const x = W * (.3 + Math.random() * .6), y = hz * (.15 + Math.random() * .4), q = ['#ff6b5e', '#ffe15a', '#7fe0a0', '#8fd0ff', '#ff9fd0'][Math.floor(Math.random() * 5)]; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28, v = 14 + Math.random() * 14; fw.push([x, y, Math.cos(a) * v, Math.sin(a) * v, 0, q]); } } }
    fw = fw.filter((q) => { q[4] += dt; q[0] += q[2] * dt; q[1] += q[3] * dt; q[3] += 9 * dt; r(c, q[0], q[1], 1, 1, q[5]); return q[4] < 1.5; });
  }
  function disc(x, y, R, f) { c.fillStyle = f; for (let i = -R; i <= R; i++) { const w = Math.round(Math.sqrt(R * R + R * .6 - i * i)); if (w > 0) c.fillRect(Math.round(x) - w, Math.round(y) + i, w * 2 + 1, 1); } }
  function hand(x, y, f, l) { const a = f * 6.283; for (let i = 0; i <= l; i += .5) r(c, x + Math.sin(a) * i, y - Math.cos(a) * i, 1, 1, '#1d1d1d'); }
  function size() { const w = box.clientWidth, h = box.clientHeight; P = w > 1500 ? 4 : w > 700 ? 3 : 2; W = Math.ceil(w / P); H = Math.ceil(h / P); cv.width = bg.width = fg.width = W; cv.height = bg.height = fg.height = H; Q = H - 17; hz = Math.round(H * .66); key = ''; frame(0); }
  // Dokunma: sahnede her şey tepki verir; gökyüzünü yana sürükleyince gün ilerler
  let drag = null, moved = 0;
  cv.addEventListener('pointerdown', (e) => { const q = cv.getBoundingClientRect(); drag = { x: e.clientX, off, px: (e.clientX - q.left) / q.width * W, py: (e.clientY - q.top) / q.height * H }; moved = 0; });
  addEventListener('pointermove', (e) => { if (!drag) return; const d = e.clientX - drag.x; if (Math.abs(d) > 10) moved = 1; if (moved) { lapse = 0; off = drag.off + d / box.clientWidth * 864e5; back = 1.6; if (still) frame(0); } });
  const up = (e) => { if (!drag) return; const p = drag; drag = null; if (moved || e.type === 'pointercancel') return; const h = hits.reverse().find((q) => p.px > q[0] - 3 && p.px < q[0] + q[2] + 3 && p.py > q[1] - 3 && p.py < q[1] + q[3] + 3);
    if (h) { if (h[4] === 'sun') lapse = 10; if (h[4] === 'boat') boat.horn = 4; if (h[4] === 'cat') cat.j = 1; if (h[4] === 'kid') kids[h[5]].j = 1; if (h[4] === 'cloud') clouds[h[5]].rain = 5; return; }
    for (let i = homes.length - 1; i >= 0; i--) { const q = homes[i]; if (p.px > q[0] && p.px < q[0] + q[2] && p.py > q[1] && p.py < q[1] + q[3]) { lit[q[4]] = !(lit[q[4]] == null ? k < .55 : lit[q[4]]); if (still) frame(0); return; } } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const fsB = document.getElementById('hvFs'), onSize = () => { size(); if (fsB) fsB.textContent = document.fullscreenElement === box || box.classList.contains('fs') ? 'Tam ekrandan çık' : 'Tam ekran saat'; };
  addEventListener('resize', onSize); document.addEventListener('fullscreenchange', () => { onSize(); setTimeout(onSize, 250); }); size();
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(box);
  if (still) setInterval(() => frame(0), 3e4);
  else requestAnimationFrame(function go(t) { requestAnimationFrame(go); const gap = LITE() ? 160 : 55; if (!seen || document.hidden || t - last < gap) return; const dt = Math.min(.25, (t - last) / 1000); last = t; frame(dt); });
  // Gün doğumu/batımı bilgisi ve sınama için
  const hm = (h) => { const m = Math.round(h * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }, info = document.getElementById('hvSun'), n = sun(Sync.now());
  if (info) info.textContent = n.h < n.rise || n.h > n.set + 1 ? `Gün doğumu ${hm(n.rise)}` : `Gün batımı ${hm(n.set)}`;
  window.__bogaz = { frame, st: () => ({ off, lapse, boat, cat, kids, clouds, fw: fw.length, hits, W, H }), at(h) { off = (h - sun(Sync.now()).h) * 36e5; back = 1e9; key = ''; frame(.1); } };
})();
