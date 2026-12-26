/* Kadran Savunması — kule savunma */
(function () {
  'use strict';
  const { G } = window, { $, num: n } = G, T = 40, CW = 16, CH = 9;
  const MAPS = [ // ad, tema, zemin, yol, süs, yollar, can çarpanı, özellik
    ['Bahçe Saati', ['#5d9441', '#d3f09a', '#10180d'], '#2f4a2b', '#b39a6b', '#3f6537', [[[-1, 1], [12, 1], [12, 4], [3, 4], [3, 7], [16, 7]]], 1, 'Başlangıç haritası'],
    ['Kum Kadranı', ['#c98a2f', '#ffe0a0', '#1a130a'], '#7d6238', '#dcc08a', '#93753f', [[[-1, 4], [4, 4], [4, 1], [8, 1], [8, 7], [12, 7], [12, 3], [16, 3]]], 1.25, 'Hızlı düşmanlar çoğunlukta'],
    ['Donmuş İskele', ['#3d8cc4', '#bfe8ff', '#0a141d'], '#3d6078', '#cfe3ee', '#527a95', [[[2, -1], [2, 6], [6, 6], [6, 2], [10, 2], [10, 6], [14, 6], [14, -1]]], 1.5, 'Buz kuleleri %30 zayıf'],
    ['Lav Çarkı', ['#cc4b22', '#ffc18f', '#190c08'], '#40262a', '#8a4a35', '#57303a', [[[-1, 7], [5, 7], [5, 3], [1, 3], [1, 1], [14, 1], [14, 5], [9, 5], [9, 9]]], 1.9, 'Zırhlı düşmanlar çoğunlukta'],
    ['Neon Kavşak', ['#b5408f', '#8ff5ff', '#0f0a1a'], '#1f1a38', '#4a3a78', '#2c2550', [[[-1, 1], [6, 1], [6, 4], [16, 4]], [[-1, 7], [6, 7], [6, 4], [16, 4]]], 2.1, 'İki giriş'],
    ['Son Kadran', ['#6d5fd6', '#ffe58a', '#0c0b18'], '#24243d', '#6b6796', '#33335a', [[[-1, 2], [3, 2], [3, 6], [8, 6], [8, 2], [13, 2], [13, 9]], [[16, 7], [10, 7], [10, 4], [5, 4], [5, 0], [8, 0], [8, 2], [13, 2], [13, 9]]], 2.7, 'İki giriş, güçlü devler'],
  ];
  const TW = { // ad, renk, ücret, hasar, hız(sn), menzil(kare), açıklama, [uzmanlıklar]
    ok: ['Yelkovan', '#f2c14e', 50, 9, .55, 2.9, 'Hızlı, tek hedef', [['Keskin Uç', 'Menzil +%50, %25 ihtimalle 4 kat hasar'], ['Saniye İbresi', 'İki kat hızlı ateş eder']]],
    top: ['Çan', '#e07a5f', 90, 22, 1.5, 2.6, 'Alan hasarı', [['Dev Çan', 'Vurduklarını kısa süre sersemletir'], ['Yankı', 'Etki alanı ve hasar +%60']]],
    buz: ['Kum Donduran', '#8fd8ff', 70, 3, .9, 2.3, 'Çevresini yavaşlatır', [['Mutlak Sıfır', 'Arada bir tamamen dondurur'], ['Kırılgan Buz', 'Yavaşlayanlar %35 fazla hasar alır']]],
    laz: ['Mercek', '#ff6fae', 140, 26, 0, 2.8, 'Kesintisiz ışın, giderek ısınır', [['Odak', 'En yüksek ısı iki katına çıkar'], ['Prizma', 'Aynı anda üç hedef']]],
    zeh: ['Pas Püskürtücü', '#a3d65c', 100, 8, 1.1, 2.6, 'Zamanla eriten pas', [['Salgın', 'Pas yakındakilere bulaşır'], ['Aşındırma', 'Pas zırhı tamamen yok sayar, +%50']]],
    tes: ['Bobin', '#b79bff', 170, 20, 1.2, 2.7, 'Düşmandan düşmana sıçrar', [['Fırtına', 'Beş hedefe daha sıçrar'], ['Aşırı Yük', 'İki kat hasar, kalkanı deler']]],
    kum: ['Kumbara', '#ffe08a', 120, 0, 0, 1.6, 'Dalga sonunda altın verir', [['Faiz', 'Eldeki altının %6\'sını ekler'], ['Usta Atölyesi', 'Komşu kuleler +%30 hasar']]],
  };
  const TK = Object.keys(TW);
  const EN = { // ad, renk, can, hız, zırh, ödül, yarıçap
    kum: ['Kum Tanesi', '#d9b36c', 1, 1, 0, 5, 10], kos: ['Koşucu', '#ff9f5a', .6, 1.8, 0, 5, 8], sur: ['Toz Sürüsü', '#c9c4d6', .32, 1.35, 0, 2, 6], zir: ['Pas Kabuk', '#8c97a8', 1.7, .75, 5, 9, 12], sif: ['Onarıcı', '#7fe08a', 1.3, .9, 0, 11, 10],
    kal: ['Kalkanlı', '#6fb6ff', 1.2, .95, 0, 10, 11], bol: ['İkiz Çekirdek', '#e58aff', 1.4, .9, 0, 7, 12], hay: ['Hayalet Dakika', '#e8f1ff', .95, 1.3, 0, 9, 9], dev: ['Zaman Yiyen', '#ff5468', 15, .55, 6, 90, 18],
  };
  const DIFF = [['Normal', 1, 1], ['Zor', 1.7, 1.6], ['Kâbus', 3, 2.6]];
  const RES = { // kalıcı araştırma
    altin: ['Dolu Kasa', '💰', '+25 başlangıç altını', 10, 4], hasar: ['Keskin Çelik', '⚔️', 'Kule hasarı +%6', 20, 6], menzil: ['Uzun Kollar', '📏', 'Menzil +%3', 8, 9], hiz: ['Yağlı Dişli', '⚙️', 'Ateş hızı +%4', 12, 8], can: ['Sağlam Kadran', '❤️', '+2 can', 10, 4],
    ucuz: ['Usta Pazarlığı', '🏷️', 'Geliştirme %3 ucuz', 10, 7], odul: ['Hurdacı', '🪙', 'Düşman altını +%4', 12, 6], guc: ['Güç Kaynağı', '☄️', 'Yetenekler %7 hızlı dolar', 8, 8], krit: ['Zayıf Nokta', '🎯', '%2 kritik vuruş', 10, 10],
  };
  const s = G.load({ ust: {}, stars: {}, gear: 0, res: {}, kills: 0, best: {}, run: null, wins: 0, seen: 0, auto: false, speed: 1 });
  const rs = (k) => s.res[k] || 0, rcost = (k) => Math.floor(RES[k][4] * Math.pow(1.32, rs(k))), starN = () => Object.keys(s.stars).reduce((a, k) => a + s.stars[k], 0);
  // Kule ustalığı: kullandığın kule türü her dalgada tecrübe kazanır, kalıcı güçlenir
  const ulv = (t) => Math.floor(Math.sqrt((s.ust[t] || 0) / 12)), unx = (t) => 12 * Math.pow(ulv(t) + 1, 2);
  const body = G.shell(MAPS[0][1], '<ul><li>Boş kareye dokun, kule seç. Kuleye dokununca geliştirir, hedefini değiştirir ya da satarsın.</li><li>4. seviyede kule iki uzmanlıktan birini seçer.</li><li>Zırh her vuruştan düşer: çok hızlı ama zayıf vuruşlar zırhlılara az işler.</li><li>Her 10. dalgada <b>Zaman Yiyen</b> gelir.</li><li>Kalan canına göre yıldız, dalgalara göre çark kazanırsın. Çarkla kalıcı araştırma yap.</li><li>30. dalgadan sonra sonsuz moda geçebilirsin.</li><li>Kısayollar: 1–7 kule, boşluk dalga başlat, Q W E yetenek</li></ul>');
  body.innerHTML = '<div id="menu"></div><div id="play" hidden><div id="cvh"></div><div class="g-tools" id="tools"></div><div id="info"></div></div>';
  const st = G.stage($('#cvh'), 640, 360);
  let B = null, bg = null, flip = false; // flip: dikey ekranda harita çevrilir

  /* ---------- Savaş kurulumu ---------- */
  function start(m, d, run) {
    flip = G.portrait(); const M = MAPS[m]; G.theme(M[1]); const tr = (p) => (flip ? [p[1], p[0]] : p);
    B = { m, d, wave: 0, gold: 180 + rs('altin') * 25, life: 20 + rs('can') * 2, tw: [], en: [], sh: [], fx: [], q: [], qt: 0, on: false, sel: null, pick: null, end: false, ab: { met: 0, don: 0, alt: 0 }, frz: 0, sp: s.speed, aim: null, kills: 0, path: M[5].map((p) => p.map(tr).map((q) => [q[0] * T + T / 2, q[1] * T + T / 2])), W: flip ? CH : CW, H: flip ? CW : CH, block: {} };
    B.maxLife = B.life; B.path.forEach((p) => { for (let i = 1; i < p.length; i++) { let [x, y] = p[i - 1]; const [a, b] = p[i]; for (;;) { B.block[Math.floor(x / T) + ',' + Math.floor(y / T)] = 1; if (x === a && y === b) break; x += Math.sign(a - x) * T; y += Math.sign(b - y) * T; } } });
    B.len = B.path.map((p) => { let L = 0; const o = [0]; for (let i = 1; i < p.length; i++) { L += Math.abs(p[i][0] - p[i - 1][0]) + Math.abs(p[i][1] - p[i - 1][1]); o.push(L); } return o; });
    if (run) { B.wave = run.wave; B.gold = run.gold; B.life = run.life; B.kills = run.kills || 0; run.tw.forEach((t) => { const [x, y] = tr([t.x, t.y]); B.tw.push(mk(t.k, x, y, t)); }); }
    $('#menu').hidden = true; $('#play').hidden = false; ground(); st.size(B.W * T, B.H * T); tools(); info();
  }
  const mk = (k, x, y, o = {}) => ({ k, x, y, lv: o.lv || 1, br: o.br || 0, sp: o.sp || TW[k][2], tg: o.tg || 0, cd: 0, a: 0, heat: 0, hit: 0 });
  const packRun = () => (B && !B.end ? { m: B.m, d: B.d, wave: B.wave, gold: Math.floor(B.gold), life: B.life, kills: B.kills, tw: B.tw.map((t) => ({ k: t.k, x: flip ? t.y : t.x, y: flip ? t.x : t.y, lv: t.lv, br: t.br, sp: t.sp, tg: t.tg })) } : null);
  function ground() {
    const M = MAPS[B.m], r = G.rng(B.m * 99 + 7);
    bg = G.sprite(B.W * T, B.H * T, (c) => {
      c.fillStyle = M[2]; c.fillRect(0, 0, B.W * T, B.H * T);
      for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) { if ((x + y) % 2) { c.fillStyle = 'rgba(255,255,255,.025)'; c.fillRect(x * T, y * T, T, T); } if (!B.block[x + ',' + y] && r() < .35) { c.fillStyle = M[4]; const px = x * T + 6 + r() * 24, py = y * T + 6 + r() * 24, z = 3 + r() * 5; c.beginPath(); if (B.m % 3 === 0) c.arc(px, py, z, 0, 7); else if (B.m % 3 === 1) { c.moveTo(px - z, py + z); c.lineTo(px, py - z); c.lineTo(px + z, py + z); } else c.rect(px - z, py - z, z * 1.6, z * 1.6); c.fill(); } }
      const line = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; B.path.forEach((p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); }); };
      line(34, 'rgba(0,0,0,.35)'); line(28, M[3]); c.setLineDash && c.setLineDash([3, 14]); line(3, 'rgba(0,0,0,.22)');
    }, G.q > 0 ? 1.5 : 1);
  }

  /* ---------- Dalgalar ---------- */
  function wave(w) { // w: 1..
    const r = G.rng(w * 131 + B.m * 17), out = [], M = B.m, add = (k, c, gap) => { for (let i = 0; i < c; i++) out.push([k, gap]); };
    if (w % 10 === 0) { add('dev', 1 + Math.floor(w / 30), 2.5); add('kum', 6 + Math.floor(w / 3), .5); if (w > 15) add('sif', 2 + Math.floor(w / 15), .8); return out; }
    const pool = [['kum', 1]]; if (w > 2) pool.push(['kos', M === 1 ? 3 : 1]); if (w > 3) pool.push(['sur', 1]); if (w > 5) pool.push(['zir', M === 3 ? 3 : 1]); if (w > 8) pool.push(['kal', 1]); if (w > 11) pool.push(['sif', .7]); if (w > 13) pool.push(['bol', 1]); if (w > 17) pool.push(['hay', 1]);
    let bud = 7 + w * 1.15 + Math.max(0, w - 30) * .4; const cost = { kum: 1, kos: .9, sur: .38, zir: 1.8, sif: 1.8, kal: 1.5, bol: 1.5, hay: 1.3 };
    while (bud > .5) { const tot = pool.reduce((a, p) => a + p[1], 0); let q = r() * tot, k = 'kum'; for (const p of pool) { if ((q -= p[1]) <= 0) { k = p[0]; break; } } const c = Math.max(1, Math.min(k === 'sur' ? 18 : 9, Math.ceil(Math.min(bud, 3 + r() * 6) / cost[k]))); add(k, c, k === 'sur' ? .22 : k === 'kos' ? .4 : .62); bud -= c * cost[k]; }
    return out;
  }
  const hpOf = (w) => 24 * (1 + w * .22) * Math.pow(1.085, w) * MAPS[B.m][6] * DIFF[B.d][1] * (w > 30 ? Math.pow(1.05, w - 30) : 1);
  function send() { if (B.end || B.on) return; B.wave++; B.on = true; B.q = wave(B.wave); B.qt = 0; G.sfx('up'); tools(); if (B.wave % 10 === 0) G.toast('Zaman Yiyen geliyor!'); }
  let alt = 0;
  function spawn(k, pi, d, hpm) { const e = EN[k], h = hpOf(B.wave) * e[2] * (hpm || 1); if (pi == null) pi = alt++ % B.path.length; B.en.push({ k, pi, d: d || 0, hp: h, m: h, sh: k === 'kal' ? h * .6 : 0, sl: 0, st: 0, ps: 0, pd: 0, br: 0, x: -99, y: -99, r: e[6], cd: 1, sp: e[3] * (46 + Math.min(20, B.wave * .5)), ar: e[4] * (1 + B.wave * .13) * Math.sqrt(MAPS[B.m][6] * DIFF[B.d][1]), im: k === 'hay' }); }
  function pos(e) { const p = B.path[e.pi], L = B.len[e.pi]; let i = 1; while (i < L.length - 1 && L[i] < e.d) i++; const f = (e.d - L[i - 1]) / (L[i] - L[i - 1] || 1), a = p[i - 1], b = p[i]; e.x = a[0] + (b[0] - a[0]) * f; e.y = a[1] + (b[1] - a[1]) * f; }

  /* ---------- Kule değerleri ---------- */
  const st8 = (t) => { const b = TW[t.k], l = t.lv; let dmg = b[3] * Math.pow(1.62, l - 1) * (1 + rs('hasar') * .06) * (1 + ulv(t.k) * .04), cd = b[4] * Math.pow(.95, l - 1) / (1 + rs('hiz') * .04), rg = (b[5] + (l - 1) * .13) * (1 + rs('menzil') * .03);
    if (t.k === 'ok' && t.br === 1) rg *= 1.5; if (t.k === 'ok' && t.br === 2) cd /= 2; if (t.k === 'top' && t.br === 2) dmg *= 1.6; if (t.k === 'zeh' && t.br === 2) dmg *= 1.5; if (t.k === 'tes' && t.br === 2) dmg *= 2; if (t.aura) dmg *= 1.3; if (t.k === 'buz' && B.m === 2) dmg *= .7;
    return { dmg, cd, rg: rg * T }; };
  const MAXL = 8, ucost = (t) => Math.floor(TW[t.k][2] * [0, .7, 1.1, 2.2, 3, 4.6, 7, 11][t.lv] * (1 - rs('ucuz') * .03)), sell = (t) => Math.floor(t.sp * .7);
  const bank = (t) => Math.floor(22 * Math.pow(1.55, t.lv - 1));
  function auras() { B.tw.forEach((t) => { t.aura = B.tw.some((o) => o.k === 'kum' && o.br === 2 && o !== t && Math.abs(o.x - t.x) <= 1 && Math.abs(o.y - t.y) <= 1); t.s = st8(t); }); }
  function hit(e, d, pierce) {
    if (e.hp <= 0) return; if (rs('krit') && Math.random() < rs('krit') * .02) d *= 2.5; if (e.br > 0) d *= 1.35; if (!pierce) d = Math.max(d * .15, d - e.ar);
    if (e.sh > 0 && pierce !== 2) { e.sh -= d; if (e.sh >= 0) return; d = -e.sh; e.sh = 0; } e.hp -= d; e.f = .08; if (e.hp <= 0) die(e);
  }
  function die(e) { const g = EN[e.k][5] * (1 + rs('odul') * .04) * (e.half ? .4 : 1) * (1 + Math.min(1, B.wave * .012)); B.gold += g; B.kills++; s.kills++; if (e.k === 'bol' && !e.half) for (let i = 0; i < 2; i++) { spawn('bol', e.pi, Math.max(0, e.d - i * 14), .38); const c = B.en[B.en.length - 1]; c.half = 1; c.r = 8; c.sp *= 1.35; pos(c); } if (B.fx.length < 40) B.fx.push({ x: e.x, y: e.y, r: e.r * 1.6, a: 1, c: EN[e.k][1] }); G.sfx(e.k === 'dev' ? 'boom' : 'coin'); }
  function near(t, rg, cnt) { const X = t.x * T + 20, Y = t.y * T + 20, o = []; for (const e of B.en) if (e.hp > 0 && e.d > 4 && (e.x - X) * (e.x - X) + (e.y - Y) * (e.y - Y) <= rg * rg) o.push(e); if (cnt === 0) return o; const f = [(a, b) => b.d - a.d, (a, b) => b.hp - a.hp, (a, b) => (a.x - X) * (a.x - X) + (a.y - Y) * (a.y - Y) - (b.x - X) * (b.x - X) - (b.y - Y) * (b.y - Y)][t.tg]; return o.sort(f).slice(0, cnt); }

  function update(dt) { if (!B || B.end) return; for (let i = 0; i < B.sp; i++) step(dt); }
  function step(dt) {
    if (B.end) return;
    if (B.on) { B.qt -= dt; if (B.q.length && B.qt <= 0) { const q = B.q.shift(); spawn(q[0]); B.qt = q[1] / (1 + B.wave * .008); } }
    for (const k in B.ab) B.ab[k] = Math.max(0, B.ab[k] - dt * (1 + rs('guc') * .07)); B.frz = Math.max(0, B.frz - dt);
    for (const e of B.en) {
      if (e.hp <= 0) continue; e.f = Math.max(0, (e.f || 0) - dt); if (e.ps > 0) { e.ps -= dt; e.hp -= Math.max(e.pd * .2, e.pd - (e.pp ? 0 : e.ar * .5)) * dt; if (e.hp <= 0) { die(e); continue; } }
      e.sl = Math.max(0, e.sl - dt); e.st = Math.max(0, e.st - dt); e.br = Math.max(0, e.br - dt);
      if (e.st <= 0 && B.frz <= 0) e.d += e.sp * dt * (e.sl > 0 && !e.im ? (e.k === 'dev' ? .75 : .52) : 1);
      if (e.k === 'sif' && (e.cd -= dt) <= 0) { e.cd = 1.6; for (const o of B.en) if (o.hp > 0 && Math.abs(o.x - e.x) < 70 && Math.abs(o.y - e.y) < 70) o.hp = Math.min(o.m, o.hp + o.m * .07); B.fx.push({ x: e.x, y: e.y, r: 60, a: .6, c: '#7fe08a', ring: 1 }); }
      pos(e); const L = B.len[e.pi]; if (e.d >= L[L.length - 1]) { e.hp = 0; B.life -= e.k === 'dev' ? 8 : 1; G.sfx('bad'); if (B.life <= 0) { B.life = 0; return finish(false); } }
    }
    for (const t of B.tw) {
      const S = t.s; t.cd -= dt; if (t.k === 'kum') continue; const X = t.x * T + 20, Y = t.y * T + 20;
      if (t.k === 'laz') { const h = near(t, S.rg, t.br === 2 ? 3 : 1); if (h.length) { if (t.lock !== h[0]) { t.lock = h[0]; t.heat = t.br === 1 ? t.heat * .5 : 0; } t.heat = Math.min(t.br === 1 ? 4 : 2, t.heat + dt * .8); h.forEach((e) => hit(e, S.dmg * (1 + t.heat) * dt, e.ar * dt > S.dmg * dt ? 0 : 1)); t.a = Math.atan2(h[0].y - Y, h[0].x - X); t.beam = h; } else { t.beam = null; t.heat = 0; t.lock = null; } continue; }
      if (t.cd > 0) continue;
      if (t.k === 'buz') { const h = near(t, S.rg, 0); if (!h.length) continue; t.cd = S.cd; t.ice = ((t.ice || 0) + 1) % 5; h.forEach((e) => { hit(e, S.dmg, 1); e.sl = Math.max(e.sl, 1.3 + t.lv * .12); if (t.br === 2) e.br = 1.4; if (t.br === 1 && !t.ice && !e.im) e.st = e.k === 'dev' ? .3 : 1; }); B.fx.push({ x: X, y: Y, r: S.rg, a: .5, c: '#8fd8ff', ring: 1 }); continue; }
      const h = near(t, S.rg, 1)[0]; if (!h) continue; t.cd = S.cd; t.a = Math.atan2(h.y - Y, h.x - X);
      if (t.k === 'tes') { let cur = h, d = S.dmg; const seen = [h], pts = [[X, Y], [h.x, h.y]]; hit(h, d, t.br === 2 ? 2 : 1); for (let i = 0; i < 2 + Math.floor(t.lv / 3) + (t.br === 1 ? 5 : 0); i++) { let b = null, bd = 95 * 95; for (const e of B.en) if (e.hp > 0 && seen.indexOf(e) < 0) { const q = (e.x - cur.x) * (e.x - cur.x) + (e.y - cur.y) * (e.y - cur.y); if (q < bd) { bd = q; b = e; } } if (!b) break; d *= .85; seen.push(b); pts.push([b.x, b.y]); hit(b, d, t.br === 2 ? 2 : 1); cur = b; } B.fx.push({ z: pts, a: 1, c: '#d3c2ff' }); G.sfx('hit'); }
      else B.sh.push({ x: X, y: Y, e: h, tx: h.x, ty: h.y, k: t.k, t, d: S.dmg, v: t.k === 'ok' ? 520 : 300 });
    }
    for (const p of B.sh) { if (p.e && p.e.hp > 0) { p.tx = p.e.x; p.ty = p.e.y; } const dx = p.tx - p.x, dy = p.ty - p.y, l = Math.hypot(dx, dy), v = p.v * dt; if (l > v) { p.x += dx / l * v; p.y += dy / l * v; continue; } p.dead = 1; const t = p.t;
      if (p.k === 'ok') { if (p.e.hp > 0) hit(p.e, p.d * (t.br === 1 && Math.random() < .25 ? 4 : 1)); }
      else { const R = p.k === 'top' ? (t.br === 2 ? 68 : 46) : (t.br === 1 ? 58 : 26); B.fx.push({ x: p.tx, y: p.ty, r: R, a: .8, c: TW[p.k][1] }); for (const e of B.en) if (e.hp > 0 && (e.x - p.tx) * (e.x - p.tx) + (e.y - p.ty) * (e.y - p.ty) < R * R) { if (p.k === 'top') { hit(e, p.d); if (t.br === 1 && !e.im) e.st = Math.max(e.st, e.k === 'dev' ? .12 : .5); } else { e.ps = 4; e.pd = Math.max(e.pd * .6, p.d * 1.1); if (t.br === 2) e.pp = 1; hit(e, p.d * .5); } } if (p.k === 'top') G.sfx('hit'); }
    }
    B.sh = B.sh.filter((p) => !p.dead); B.en = B.en.filter((e) => e.hp > 0); B.fx.forEach((f) => (f.a -= dt * 3)); B.fx = B.fx.filter((f) => f.a > 0);
    if (B.on && !B.q.length && !B.en.length) endWave();
  }
  function endWave() {
    B.on = false; const w = B.wave; let g = 22 + w * 3; B.tw.forEach((t) => { if (t.k === 'kum') { g += bank(t); if (t.br === 1) g += Math.min(400, B.gold * .06); } }); B.gold += g; const q = Math.ceil((.5 + w * .12) * DIFF[B.d][2] * (1 + B.m * .15)); s.gear += q; G.xp(2 + Math.floor(w / 5) + B.d * 2); B.tw.forEach((t) => { const a = ulv(t.k); s.ust[t.k] = (s.ust[t.k] || 0) + 1 + Math.floor(w / 10); if (ulv(t.k) > a) G.toast(`${TW[t.k][0]} ustalığı ${ulv(t.k)}: hasar +%${ulv(t.k) * 4}`); }); auras(); B.gear = (B.gear || 0) + q; const bk = B.m + '_' + B.d; s.best[bk] = Math.max(s.best[bk] || 0, w);
    s.run = packRun(); G.save(); tools(); info();
    if (w === 30) return finish(true); if (s.auto) setTimeout(() => B && !B.on && !G.busy() && send(), 900 / B.sp);
  }
  function finish(win) {
    if (!win) { B.end = true; s.run = null; }
    let txt = `<p>Dalga ${B.wave}, ${B.kills} düşman, toplam +${n(B.gear || 0)} çark.</p>`;
    if (win) { const f = B.life / B.maxLife, k = f >= .9 ? 3 : f >= .5 ? 2 : 1, id = B.m + '_' + B.d, old = s.stars[id] || 0; if (k > old) { s.stars[id] = k; s.gear += (k - old) * 15 * (B.d + 1); txt += `<p>Yıldız ödülü: +${(k - old) * 15 * (B.d + 1)} çark</p>`; } s.wins++; txt = `<div class="g-big">${'★'.repeat(k)}${'☆'.repeat(3 - k)}</div>` + txt; G.sfx('win'); } else G.sfx('boom');
    G.save(); const m = B.m, d = B.d;
    G.modal(win ? 'Kadran kurtuldu!' : B.wave > 30 ? 'Sonsuz mod bitti' : 'Kadran düştü', txt, win ? [{ t: 'Haritalar', fn: () => { s.run = null; menu(); } }, { t: 'Sonsuz devam', p: 1, fn: () => tools() }] : [{ t: 'Haritalar', fn: menu }, { t: 'Yeniden dene', p: 1, fn: () => start(m, d) }]);
  }

  /* ---------- Yetenekler ---------- */
  const AB = { met: ['Meteor', '☄️', 45], don: ['Zamanı Durdur', '⏸', 60], alt: ['Altın Saat', '🪙', 90] };
  function ability(k) { if (!B || B.end || B.ab[k] > 0) return; if (k === 'met') { B.aim = B.aim ? null : 'met'; if (B.aim) G.toast('Meteorun düşeceği yere dokun'); return tools(); } B.ab[k] = AB[k][2]; if (k === 'don') B.frz = 4; if (k === 'alt') B.gold += 40 + B.wave * 6; G.sfx('ok'); tools(); }
  function meteor(x, y) { B.ab.met = AB.met[2]; B.aim = null; const d = hpOf(Math.max(1, B.wave)) * 2.2; B.fx.push({ x, y, r: 85, a: 1.6, c: '#ff8a3c' }); B.en.forEach((e) => { if (Math.hypot(e.x - x, e.y - y) < 85) hit(e, d, 1); }); G.sfx('boom'); tools(); }

  /* ---------- Çizim ---------- */
  function drawTower(c, t, X, Y) {
    const col = TW[t.k][1]; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(X, Y + 2, 17, 0, 7); c.fill(); c.fillStyle = '#20242f'; c.beginPath(); c.arc(X, Y, 16, 0, 7); c.fill(); c.strokeStyle = col; c.lineWidth = t.lv > 3 ? 4 : 2.5; c.stroke(); c.save(); c.translate(X, Y); c.fillStyle = col;
    if (t.k === 'ok') { c.rotate(t.a); c.beginPath(); c.moveTo(20, 0); c.lineTo(-6, -5); c.lineTo(-6, 5); c.fill(); if (t.br === 2) c.fillRect(-3, 6, 18, 3); } else if (t.k === 'top') { c.beginPath(); c.moveTo(-9, 8); c.quadraticCurveTo(-7, -10, 0, -10); c.quadraticCurveTo(7, -10, 9, 8); c.fill(); c.beginPath(); c.arc(0, 9, 3, 0, 7); c.fill(); } else if (t.k === 'buz') { c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.moveTo(-Math.cos(a) * 11, -Math.sin(a) * 11); c.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); } c.stroke(); } else if (t.k === 'laz') { c.rotate(t.a); c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(4, 0, 3.5, 0, 7); c.fill(); } else if (t.k === 'zeh') { c.beginPath(); c.moveTo(0, -11); c.quadraticCurveTo(12, 4, 0, 10); c.quadraticCurveTo(-12, 4, 0, -11); c.fill(); } else if (t.k === 'tes') { c.fillRect(-2, -4, 4, 13); c.beginPath(); c.arc(0, -5, 6, 0, 7); c.fill(); } else { c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.fillStyle = '#5b4310'; c.fillRect(-5, -2, 10, 3); }
    c.restore(); c.fillStyle = t.br ? '#ffe58a' : '#fff'; for (let i = 0; i < Math.min(8, t.lv); i++) c.fillRect(X - 15 + i * 4, Y + 15, 3, 3);
  }
  function draw() {
    if (!B) return; const c = st.begin(); c.drawImage(bg, 0, 0, B.W * T, B.H * T);
    B.path.forEach((p) => { const e = p[p.length - 1], x = G.clamp(e[0], 14, B.W * T - 14), y = G.clamp(e[1], 14, B.H * T - 14); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); c.strokeStyle = MAPS[B.m][1][0]; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#222'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 8); c.lineTo(x, y); c.lineTo(x + 5, y + 3); c.stroke(); });
    if (B.pick) { const [x, y] = B.pick; c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x * T + 1, y * T + 1, T - 2, T - 2); if (B.hov) { const g = st8({ k: B.hov, lv: 1, br: 0 }).rg; ring(c, x * T + 20, y * T + 20, g); } }
    if (B.sel) ring(c, B.sel.x * T + 20, B.sel.y * T + 20, B.sel.s.rg);
    B.tw.forEach((t) => drawTower(c, t, t.x * T + 20, t.y * T + 20));
    for (const e of B.en) {
      if (e.d < 1) continue; const E = EN[e.k]; c.globalAlpha = e.im ? .6 : 1; c.fillStyle = e.f > 0 ? '#fff' : E[1]; c.beginPath(); if (e.k === 'zir') { c.rect(e.x - e.r * .9, e.y - e.r * .9, e.r * 1.8, e.r * 1.8); } else if (e.k === 'kos') { c.moveTo(e.x, e.y - e.r); c.lineTo(e.x + e.r, e.y + e.r * .8); c.lineTo(e.x - e.r, e.y + e.r * .8); } else c.arc(e.x, e.y, e.r, 0, 7); c.fill(); c.globalAlpha = 1;
      if (e.sl > 0 || e.st > 0 || B.frz > 0) { c.strokeStyle = '#8fd8ff'; c.lineWidth = 2; c.stroke(); } else if (e.ps > 0) { c.strokeStyle = '#a3d65c'; c.lineWidth = 2; c.stroke(); } if (e.sh > 0) { c.strokeStyle = '#6fb6ff'; c.lineWidth = 3; c.beginPath(); c.arc(e.x, e.y, e.r + 4, 0, 7); c.stroke(); }
      c.fillStyle = '#1a1220'; const k = e.r * .3; c.fillRect(e.x - k - 1, e.y - 2, 3, 3); c.fillRect(e.x + k - 1, e.y - 2, 3, 3); if (e.k === 'sif') { c.fillStyle = '#fff'; c.fillRect(e.x - 1, e.y + 2, 3, 7); c.fillRect(e.x - 3, e.y + 4, 7, 3); }
      if (e.hp < e.m) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(e.x - e.r, e.y - e.r - 7, e.r * 2, 4); c.fillStyle = '#6fe07f'; c.fillRect(e.x - e.r, e.y - e.r - 7, e.r * 2 * Math.max(0, e.hp / e.m), 4); }
    }
    B.tw.forEach((t) => { if (t.beam && B.en.length) t.beam.forEach((e) => { if (e.hp <= 0) return; c.strokeStyle = TW.laz[1]; c.globalAlpha = .75; c.lineWidth = 2 + t.heat; c.beginPath(); c.moveTo(t.x * T + 20, t.y * T + 20); c.lineTo(e.x, e.y); c.stroke(); c.globalAlpha = 1; }); });
    B.sh.forEach((p) => { c.fillStyle = TW[p.k][1]; c.beginPath(); c.arc(p.x, p.y, p.k === 'ok' ? 3 : 6, 0, 7); c.fill(); });
    B.fx.forEach((f) => { c.globalAlpha = G.clamp(f.a, 0, 1) * .6; if (f.z) { c.strokeStyle = f.c; c.lineWidth = 3; c.beginPath(); f.z.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); } else { c.beginPath(); c.arc(f.x, f.y, Math.max(1, f.r * (1.1 - Math.min(1, f.a) * .4)), 0, 7); if (f.ring) { c.strokeStyle = f.c; c.lineWidth = 3; c.stroke(); } else { c.fillStyle = f.c; c.fill(); } } c.globalAlpha = 1; });
    if (B.frz > 0) { c.fillStyle = 'rgba(143,216,255,.14)'; c.fillRect(0, 0, B.W * T, B.H * T); }
    G.hud([['w', 'Dalga', B.wave + (B.wave > 30 ? ' ∞' : ' / 30')], ['g', 'Altın', n(B.gold)], ['l', 'Can', B.life], ['c', 'Çark', n(s.gear)]]); live();
  }
  const ring = (c, x, y, r) => { c.fillStyle = 'rgba(255,255,255,.09)'; c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); };

  /* ---------- Arayüz ---------- */
  function tools() { if (!B) return; $('#tools').innerHTML = `<button data-a="go" class="${B.on ? '' : 'on'}"${B.on ? ' disabled' : ''}><b>▶</b>${B.on ? 'Sürüyor' : 'Dalga ' + (B.wave + 1)}</button><button data-a="auto" class="${s.auto ? 'on' : ''}"><b>↻</b>Otomatik</button><button data-a="sp"><b>×${B.sp}</b>Hız</button>` + Object.keys(AB).map((k) => `<button data-b="${k}" class="${B.aim === k ? 'on' : ''}"><b>${AB[k][1]} <span data-cd="${k}"></span></b>${AB[k][0]}</button>`).join('') + '<button data-a="menu"><b>▦</b>Haritalar</button>'; }
  function live() { G.$$('[data-cd]').forEach((x) => { const v = Math.ceil(B.ab[x.dataset.cd]), t = v ? String(v) : ''; if (x._v !== t) { x._v = t; x.textContent = t; x.closest('button').disabled = !!v; } }); G.$$('[data-g]').forEach((b) => { const d = B.gold < +b.dataset.g; if (b.disabled !== d) b.disabled = d; }); }
  function info() {
    const el = $('#info'); if (!B) return;
    if (B.sel) { const t = B.sel, w = TW[t.k], S = t.s, mx = t.lv >= MAXL, c = ucost(t), ds = t.k === 'kum' ? `Dalga sonunda +${bank(t)} altın` : `Hasar ${n(S.dmg)}${S.cd ? ` · ${(1 / S.cd).toFixed(1).replace('.', ',')}/sn` : '/sn'} · menzil ${(S.rg / T).toFixed(1).replace('.', ',')}`;
      el.innerHTML = `<p class="g-note"><b style="color:#fff">${t.br ? w[7][t.br - 1][0] : w[0]} · seviye ${t.lv}</b> — ${ds}${t.aura ? ' · atölye bonusu' : ''}</p><div class="g-grid">` + (mx ? '' : t.lv === 3 ? w[7].map((b, i) => `<button class="g-item" data-u="${i + 1}" data-g="${c}"><i>${i ? '🅱️' : '🅰️'}</i><span><b>${b[0]}</b><small>${b[1]}</small></span><em>${c}</em></button>`).join('') : `<button class="g-item" data-u="0" data-g="${c}"><i>⬆️</i><span><b>Geliştir</b><small>Seviye ${t.lv + 1}${t.lv < 3 ? ' · 4. seviyede uzmanlık' : ''}</small></span><em>${c}</em></button>`) + (t.k === 'kum' || t.k === 'buz' ? '' : `<button class="g-item" data-a="tg"><i>🎯</i><span><b>Hedef: ${['En öndeki', 'En güçlü', 'En yakın'][t.tg]}</b><small>Dokununca değişir</small></span></button>`) + `<button class="g-item" data-a="sell"><i>💰</i><span><b>Sat</b><small>Harcamanın %70'i</small></span><em>+${sell(t)}</em></button></div>`; }
    else if (B.pick) el.innerHTML = '<div class="g-grid" style="margin-top:8px">' + TK.map((k, i) => `<button class="g-item" data-k="${k}" data-g="${TW[k][2]}"><i style="width:14px;height:34px;margin-right:12px;border-radius:5px;background:${TW[k][1]}"></i><span><b>${TW[k][0]}</b><small>${TW[k][6]}</small></span><em>${TW[k][2]}</em></button>`).join('') + '</div>';
    else { const w = wave(B.wave + 1), c = {}; w.forEach((q) => (c[q[0]] = (c[q[0]] || 0) + 1)); el.innerHTML = `<p class="g-note">Sıradaki dalga: ${Object.keys(c).map((k) => `<b style="color:${EN[k][1]}">${c[k]} ${EN[k][0]}</b>`).join(', ')}. Kule kurmak için boş bir kareye dokun.</p>`; }
    live();
  }
  function build(k) { const [x, y] = B.pick; if (B.gold < TW[k][2]) return; B.gold -= TW[k][2]; const t = mk(k, x, y); B.tw.push(t); auras(); B.pick = null; B.sel = t; G.sfx('ok'); info(); }
  function upg(b) { const t = B.sel, c = ucost(t); if (B.gold < c || t.lv >= MAXL) return; if (t.lv === 3) t.br = b || 1; B.gold -= c; t.sp += c; t.lv++; auras(); G.sfx('up'); info(); }
  body.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; b.blur();
    if (d.k) return build(d.k); if (d.u) return upg(+d.u); if (d.b) return ability(d.b);
    if (d.a === 'go') send(); if (d.a === 'auto') { s.auto = !s.auto; tools(); if (s.auto && !B.on) send(); } if (d.a === 'sp') { B.sp = s.speed = B.sp % 3 + 1; tools(); } if (d.a === 'tg') { B.sel.tg = (B.sel.tg + 1) % 3; info(); } if (d.a === 'sell') { B.gold += sell(B.sel); B.tw.splice(B.tw.indexOf(B.sel), 1); B.sel = null; auras(); info(); } if (d.a === 'menu') { if (B.on) s.run = s.run || null; else s.run = packRun(); G.save(); menu(); }
    if (d.m) pickDiff(+d.m); if (d.r) { const k = d.r, c = rcost(k); if (s.gear >= c && rs(k) < RES[k][3]) { s.gear -= c; s.res[k] = rs(k) + 1; G.sfx('up'); G.save(); menu('res'); } } if (d.v) menu(d.v); if (d.a === 'cont') start(s.run.m, s.run.d, s.run), auras(), info();
  });
  body.addEventListener('mouseover', (e) => { const b = e.target.closest('[data-k]'); if (B) B.hov = b ? b.dataset.k : null; });
  G.pointer(st, { down: (p) => { if (!B || B.end) return; if (B.aim) return meteor(p.x, p.y); const x = Math.floor(p.x / T), y = Math.floor(p.y / T), t = B.tw.find((q) => q.x === x && q.y === y); B.pick = null; if (t) B.sel = B.sel === t ? null : t; else { B.sel = null; if (!B.block[x + ',' + y] && x >= 0 && y >= 0 && x < B.W && y < B.H) B.pick = [x, y]; } info(); } });
  G.onkey = (k) => { if (!B) return; if (k === ' ') send(); if (B.pick && TK[+k - 1]) build(TK[+k - 1]); const a = { q: 'met', w: 'don', e: 'alt' }[k]; if (a) ability(a); if (k === 'u' && B.sel) upg(1); };
  const unlocked = (m) => m === 0 || [0, 1, 2].some((d) => s.stars[m - 1 + '_' + d]) || (s.best[m - 1 + '_0'] || 0) >= 20;
  function pickDiff(m) { G.modal(MAPS[m][0], `<p>${MAPS[m][7]}. Zorluk yükseldikçe çark ödülü artar.</p>`, [{ t: 'Vazgeç' }].concat(DIFF.map((d, i) => ({ t: d[0] + (s.stars[m + '_' + i] ? ' ' + '★'.repeat(s.stars[m + '_' + i]) : ''), p: i === 0, dis: i > 0 && !s.stars[m + '_' + (i - 1)], fn: () => { const go = () => { s.run = null; start(m, i); auras(); }; if (s.run) G.ask('Yarım kalan savaşın silinecek.', 'Yeni savaş', go); else go(); } })))); }
  function menu(v) {
    B = null; $('#play').hidden = true; const el = $('#menu'); el.hidden = false; v = v || 'map'; G.theme(MAPS[0][1]); G.hud([['s', 'Yıldız', `${starN()} / ${MAPS.length * 9}`], ['c', 'Çark', n(s.gear)], ['k', 'Düşman', n(s.kills)]]);
    let h = `<div class="g-tabs"><button data-v="map" class="${v === 'map' ? 'on' : ''}">Haritalar</button><button data-v="res" class="${v === 'res' ? 'on' : ''}">Araştırma</button><button data-v="ust" class="${v === 'ust' ? 'on' : ''}">Ustalık</button><button data-v="en" class="${v === 'en' ? 'on' : ''}">Düşmanlar</button></div>`;
    if (v === 'map') { if (s.run) h += `<button class="btn primary" data-a="cont" style="margin-bottom:10px">Devam et: ${MAPS[s.run.m][0]}, ${s.run.wave}. dalga (${DIFF[s.run.d][0]})</button>`; h += '<div class="g-grid">' + MAPS.map((m, i) => { const u = unlocked(i); return `<button class="g-item" data-m="${i}"${u ? '' : ' disabled'} style="min-height:92px;background:${m[2]}"><i style="width:44px;height:44px;margin-right:12px;border-radius:50%;border:5px solid ${m[1][1]};background:${m[3]}"></i><span><b>${m[0]}</b><small style="color:#fff">${u ? m[7] : 'Önceki haritayı bitir ya da 20. dalgaya ulaş'}</small></span><em>${[0, 1, 2].map((d) => (s.stars[i + '_' + d] ? '★'.repeat(s.stars[i + '_' + d]) : '·')).join('<br>')}</em></button>`; }).join('') + '</div>'; }
    if (v === 'res') h += '<div class="g-grid">' + Object.keys(RES).map((k) => { const r = RES[k], m = rs(k) >= r[3], c = rcost(k); return `<button class="g-item" data-r="${k}"${m || s.gear < c ? ' disabled' : ''}><i>${r[1]}</i><span><b>${r[0]} · ${rs(k)}/${r[3]}</b><small>${r[2]}</small></span><em>${m ? 'Tamam' : c + ' ⚙'}</em></button>`; }).join('') + '</div>';
    if (v === 'ust') h += '<p class="g-note">Savaşta kullandığın her kule, dalga bitince ustalık kazanır. Her ustalık seviyesi o kulenin hasarını kalıcı olarak %4 artırır.</p><div class="g-grid">' + Object.keys(TW).map((k) => `<div class="g-item"><i style="width:26px;height:26px;margin-right:12px;border-radius:8px;background:${TW[k][1]}"></i><span><b>${TW[k][0]} · ${ulv(k)}. seviye</b><small>${n(s.ust[k] || 0)} / ${n(unx(k))} tecrübe</small></span><em>+%${ulv(k) * 4}</em></div>`).join('') + '</div>';
    if (v === 'en') { const D = { kum: 'Sıradan', kos: 'Çok hızlı, zayıf', sur: 'Kalabalık gelir; alan hasarı kullan', zir: 'Zırhı düşük hasarı emer', sif: 'Yakındakileri onarır', kal: 'Önce kalkanı kırılmalı', bol: 'Ölünce ikiye bölünür', hay: 'Yavaşlatılamaz', dev: 'Her 10. dalgada, 8 can götürür' }; h += '<div class="g-grid">' + Object.keys(EN).map((k) => `<div class="g-item"><i style="width:26px;height:26px;margin-right:12px;border-radius:50%;background:${EN[k][1]}"></i><span><b>${EN[k][0]}</b><small>${D[k]}</small></span></div>`).join('') + '</div>'; }
    el.innerHTML = h;
  }
  G.gift = (l) => { const v = 12 + l * 3; s.gear += v; if (!B) menu(); return `+${v} çark`; };
  G.autosave(() => s); menu(); G.loop(update, draw); if (!s.seen) { s.seen = 1; $('#gHelp').click(); }
  G._t = { s, start, build, upg, send, step, auras, menu, get B() { return B; }, wave, hpOf, ucost };
})();
