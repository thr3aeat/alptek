/* Derin Maden — kazı ve keşif */
(function () {
  'use strict';
  const { G } = window, { $, num: n } = G, W = 24, T = 40, BX = 11;
  const PL = [ // ad, tema, gökyüzü, katman renkleri, derinlik
    ['Dünya', ['#c07a35', '#ffd08a', '#15100c'], '#6fa8c9', ['#7a5a3c', '#6b5446', '#57504f', '#4a4256', '#5c3630'], 220, ['Toprak', 'Kil', 'Taş', 'Mor Şist', 'Kor Kaya']],
    ['Kızıl Mars', ['#c4502f', '#ffb08c', '#190d0a'], '#d99a72', ['#a3543a', '#8c4433', '#73392f', '#5e3540', '#7c2f22'], 260, ['Pas Kumu', 'Kızıl Kil', 'Bazalt', 'Donmuş Göl', 'Magma Damarı']],
    ['Buz Titanı', ['#3b88bd', '#a9e3ff', '#0a141d'], '#9fc4da', ['#7fa6bd', '#668fab', '#507795', '#41627f', '#34507a'], 300, ['Kar', 'Sıkı Buz', 'Mavi Buz', 'Metan Buzu', 'Siyah Buz']],
    ['Mantar Ayı', ['#8a5bc0', '#e3b7ff', '#130c1a'], '#5d4a86', ['#6d4f7f', '#5a4a78', '#3f5a63', '#345e50', '#6b3a62'], 340, ['Spor Örtüsü', 'Miselyum', 'Parlak Yosun', 'Zehir Çukuru', 'Kök Kalbi']],
    ['Kristal Boşluk', ['#c2407f', '#ffc0de', '#0b0a14'], '#1b1836', ['#38325a', '#46305f', '#59305c', '#2e3a66', '#6a2f49'], 400, ['Yıldız Tozu', 'Cam Kaya', 'Ametist', 'Boşluk Taşı', 'Tekillik']],
  ];
  const ORE = [['Kömür', '#2b2b30', 6], ['Bakır', '#d9824a', 14], ['Demir', '#c9c4bc', 32], ['Gümüş', '#eef2f7', 75], ['Altın', '#ffcf40', 170], ['Safir', '#4f8dff', 390], ['Zümrüt', '#3fd98a', 880], ['Yakut', '#ff4d6a', 2000], ['Elmas', '#b8f4ff', 4600], ['Kadimtaş', '#e08bff', 11000]];
  const RELIC = ['Taş Pusula', 'Kırık Taç', 'Bronz Maske', 'Yazıtlı Levha', 'Cam Küre', 'Fosil Pençe', 'Uyuyan Çekirdek', 'Eski Anahtar'];
  const UPG = { drill: ['Matkap', '🔩', 'Daha hızlı kazar, daha sert katmanı deler'], bat: ['Batarya', '🔋', 'Daha uzun süre aşağıda kalır'], cargo: ['Kargo', '📦', 'Daha çok cevher taşır'], hull: ['Zırh', '🛡️', 'Can ve hasar direnci'], eng: ['Motor', '⚡', 'Tünelde daha hızlı gider'], light: ['Fener', '🔦', 'Daha geniş alanı görür'], radar: ['Radar', '📡', 'Karanlıktaki cevheri gösterir'] };
  const UBASE = { drill: 60, bat: 50, cargo: 45, hull: 55, eng: 80, light: 70, radar: 150 };
  const ITEM = { dyn: ['Dinamit', '🧨', 'Çevresini patlatır', 40], cell: ['Yedek Pil', '🔋', '%50 şarj', 60], kit: ['Tamir Kiti', '🔧', '%60 can', 50], tp: ['Işınlayıcı', '✨', 'Üsse döndürür', 150], lift: ['Asansör', '🛗', 'Bu derinliğe durak kurar', 400] };
  const s = G.load({ g: 1, p: 0, pmax: 0, cash: 0, up: { drill: 0, bat: 0, cargo: 0, hull: 0, eng: 0, light: 0, radar: 0 }, it: { dyn: 3, cell: 1, kit: 1, tp: 1, lift: 0 }, dug: {}, lifts: {}, relics: [], cores: 0, best: 0, x: BX, y: -1, fuel: 0, hp: 0, bag: [], jobs: [], earn: 0, seen: 0, lost: 0, dr: 0, dl: Date.now(), skin: 0, own: [0], day: '', dq: null, blocks: 0, kills: 0 });
  const mult = () => Math.pow(6, s.p) * Math.pow(40, s.g - 1), depth = () => PL[s.p][4] + (s.g - 1) * 40;
  const maxFuel = () => 70 + s.up.bat * 38, maxHp = () => 60 + s.up.hull * 30, maxBag = () => 10 + s.up.cargo * 5, light = () => 2.6 + s.up.light * .45, radar = () => (s.up.radar ? 3 + s.up.radar * .8 : 0);
  // Dron filosu: indiğin derinliğe göre sen yokken de kazanır (en çok 10 saat birikir)
  const SK = [['Fabrika Sarısı', '#ffb703', 0], ['Kar Beyazı', '#e8eef5', 5e3], ['Yosun', '#5faa4e', 5e4], ['Kiraz', '#d8334a', 5e5], ['Gece', '#4a5bd4', 5e6], ['Lila', '#b07ae8', 1e8], ['Turkuaz Alev', '#19c9c0', 1e10]];
  const dcost = () => Math.floor(400 * Math.pow(2.6, s.dr)), drate = () => s.dr * (.35 + Math.min(1, s.best / 200) * 1.4) * mult() * relB(), dsum = () => Math.floor(drate() * Math.min(36e3, Math.max(0, Date.now() - s.dl) / 1000));
  const DQ = [['blocks', 'Bugün {} blok kaz', 250], ['kills', 'Bugün {} mağara canlısı yen', 8], ['earn', 'Bugün {} ₡ kazan', 0]], today = () => new Date(Date.now() + 108e5).toISOString().slice(0, 10);
  function daily() { if (s.day !== today()) { s.day = today(); const i = Math.floor(G.hash(+s.day.replace(/-/g, ''), 5, 1) * 3); s.dq = { i, g: DQ[i][2] || Math.floor(900 * mult() * (1 + s.best / 60)), b: s[DQ[i][0]] || 0, ok: 0 }; } return s.dq; }
  const dqP = () => { const q = daily(); return Math.min(q.g, Math.floor((s[DQ[q.i][0]] || 0) - q.b)); };
  const relB = () => 1 + s.relics.length * .05, ucost = (k) => Math.floor(UBASE[k] * Math.pow(2.25, s.up[k])), icost = (k) => Math.floor(ITEM[k][3] * Math.pow(3.2, s.p) * Math.pow(8, s.g - 1));
  const oreVal = (k) => ORE[k][2] * mult() * relB();
  if (!s.fuel) { s.fuel = maxFuel(); s.hp = maxHp(); }
  const body = G.shell(PL[s.p][1], '<ul><li>Gitmek istediğin yöne <b>basılı tut</b> ya da yön tuşlarını / WASD kullan. Robot tünelde her yöne tırmanır.</li><li>Batarya bitmeden üsse dön. Üste yük satılır, şarj ve tamir yapılır.</li><li>Turuncu <b>lav</b> yakar, yeşil <b>gaz cebi</b> kazılınca patlar. Çatlak kaya çok serttir: matkabı geliştir ya da dinamit kullan.</li><li>Canlıları üzerlerine kazarak yenersin.</li><li>Asansör durağı kurarsan üsten doğrudan o derinliğe inersin.</li><li>Her gezegende 8 eser ve dipte bir çekirdek var. Çekirdek yeni gezegen açar.</li><li>Eşya kısayolları: 1–5</li></ul>');
  body.innerHTML = '<div id="cvh"></div><div class="g-tools" id="tools"></div>';
  const port = G.portrait(), st = G.stage($('#cvh'), port ? 360 : 640, port ? 460 : 400);
  const key = () => s.g + '_' + s.p, dug = () => s.dug[key()] || (s.dug[key()] = []), lifts = () => s.lifts[key()] || (s.lifts[key()] = []);
  let D = dug(), seed = 0;
  const isDug = (x, y) => !!((D[y] || 0) & (1 << x));
  const dig = (x, y) => { while (D.length <= y) D.push(0); D[y] |= 1 << x; };
  let relAt = {};
  function prep() { D = dug(); seed = s.g * 31 + s.p * 7 + 3; relAt = {}; for (let i = 0; i < 8; i++) { const y = Math.floor(depth() * (i + .6) / 8.4) + Math.floor(G.hash(seed, i, 77) * 6); relAt[y * W + 1 + Math.floor(G.hash(seed, i, 78) * (W - 2))] = i; } mobs = []; }
  // Hücre: 0 boş, 1 toprak, 2 kaya, 3+k cevher, 20 lav, 21 gaz, 22 sandık, 23 çatlak kaya, 24 eser, 25 çekirdek, 99 duvar
  function cell(x, y) {
    if (x < 0 || x >= W) return 99; if (y < 0) return 0; const dp = depth(); if (y > dp) return 99; if (isDug(x, y)) return 0;
    if (y === dp) return Math.abs(x - 12) < 2 ? 25 : 99;
    if (relAt[y * W + x] != null) return s.relics.indexOf(key() + '_' + relAt[y * W + x]) < 0 ? 24 : 1;
    if (y < 2) return 1;
    const f = y / dp, a = G.hash(seed, x, y), cave = G.hash(seed, Math.floor(x / 3), Math.floor(y / 2) + 999);
    if (y > 8 && cave < .055 + f * .03) return 0;
    if (y > 25 && a < .012 + f * .045) return 20; if (y > 15 && a < .03 + f * .065) return 21;
    const b = G.hash(seed, x + 100, y); if (b < .006) return 22; if (y > 30 && b < .02 + f * .06) return 23;
    if (b < .19 + f * .04) { const c = G.hash(seed, x, y, 5), t = f * 7.6 + (c - .62) * 3.4; return 3 + G.clamp(Math.floor(t), 0, 9); }
    return G.hash(seed, x, y, 9) < .1 + f * .2 ? 2 : 1;
  }
  const layer = (y) => G.clamp(Math.floor(y / depth() * 5), 0, 4);
  const hard = (c, y) => { const base = (.28 + y / depth() * 1.5) * Math.pow(1.75, s.p) * Math.pow(3, s.g - 1); return c === 2 ? base * 2.2 : c === 23 ? base * 9 : c >= 3 && c < 20 ? base * 1.3 : c === 25 ? base * 12 : base; };
  const power = () => 1 * Math.pow(1.33, s.up.drill);

  /* ---------- Durum ---------- */
  const R = { x: s.x, y: s.y, tx: s.x, ty: s.y, mv: 0, dir: 1, hit: 0, dig: null, shake: 0 };
  let mobs = [], fx = [], base = false, held = null, spawn = 0, dead = false; prep();
  const say = (t, c = '#fff', x = R.x, y = R.y) => { if (fx.length < 30) fx.push({ t, c, x, y, a: 1 }); };
  function newJob() { const f = Math.min(1, (s.best % 1000) / depth() + .12), k = G.clamp(Math.floor(f * 7.6 + Math.random() * 2 - 1), 0, 9), q = 4 + Math.floor(Math.random() * 7); return { k, q, h: 0, w: Math.floor(ORE[k][2] * mult() * q * 2.2) }; }
  while (s.jobs.length < 3) s.jobs.push(newJob());
  function hurt(d, why) { if (dead) return; d *= Math.pow(.93, s.up.hull); s.hp -= d; R.shake = .25; G.sfx('bad'); say('-' + Math.ceil(d), '#ff6b6b'); if (s.hp <= 0) lose(why); }
  function lose(why) { if (dead) return; dead = true; const k = Math.ceil(s.bag.length / 2); s.lost++; for (let i = 0; i < k; i++) s.bag.splice(Math.floor(Math.random() * s.bag.length), 1); held = null; G.sfx('boom'); G.modal('Robot çekildi', `<p>${why} Kurtarma ekibi robotu üsse taşıdı${k ? `; ${k} cevher yolda kayboldu` : ''}.</p>`, [{ t: 'Üsse dön', p: 1, fn: () => { dead = false; home(); } }]); }
  function home() { R.x = R.tx = BX; R.y = R.ty = -1; R.mv = 0; R.dig = null; mobs = []; arrive(true); }
  function arrive(show) {
    base = true; let sum = 0; const c = {}; s.bag.forEach((k) => { sum += oreVal(k); c[k] = (c[k] || 0) + 1; s.jobs.forEach((j) => { if (j.k === k && j.h < j.q) j.h++; }); }); s.bag = [];
    s.jobs = s.jobs.map((j) => { if (j.h >= j.q) { s.cash += j.w; s.earn += j.w; G.xp(6); G.toast(`Sözleşme tamam: +${n(j.w)} ₡`); return newJob(); } return j; });
    s.cash += sum; s.earn += sum; s.fuel = maxFuel(); s.hp = maxHp(); if (sum) { G.sfx('coin'); say('+' + n(sum) + ' ₡', '#ffd23f'); } G.save(); tools(); if (show && sum) shop('up');
  }
  function gain(c, x, y) {
    s.blocks++; if (s.blocks % 15 === 0) G.xp(1);
    if (c >= 3 && c < 20) { const k = c - 3; if (s.bag.length >= maxBag()) { say('Kargo dolu', '#ffb84d'); return; } s.bag.push(k); say(ORE[k][0], ORE[k][1] === '#2b2b30' ? '#ddd' : ORE[k][1], x, y); G.sfx('coin'); if (s.bag.length === maxBag()) G.toast('Kargo doldu, üsse dönme zamanı'); }
    if (c === 21) { boom(x, y, 1.6, 0); hurt(10 + y / depth() * 26 * (1 + s.p * .5), 'Gaz cebi patladı.'); }
    if (c === 22) { const r = Math.random(), ks = Object.keys(ITEM); if (r < .5) { const v = ORE[Math.floor(y / depth() * 7)][2] * mult() * 7; s.cash += v; s.earn += v; say('+' + n(v) + ' ₡', '#ffd23f', x, y); } else { const k = ks[Math.floor(Math.random() * 4)]; s.it[k]++; say('+1 ' + ITEM[k][0], '#8ff', x, y); } G.sfx('up'); tools(); }
    if (c === 24) { const i = relAt[y * W + x]; s.relics.push(key() + '_' + i); G.sfx('win'); G.modal('Eser bulundu', `<div class="g-big">🏺 ${RELIC[i]}</div><p>Müzeye eklendi. Tüm cevherler kalıcı olarak +%5 değerli. Toplam ${s.relics.length} eser.</p>`, [{ t: 'Devam', p: 1 }]); }
    if (c === 25) core();
  }
  function core() {
    const first = s.p === s.pmax, bonus = 4e4 * mult() * (first ? 1 : .15); s.cash += bonus; s.cores++; G.xp(40); G.sfx('win'); const last = s.p === PL.length - 1;
    if (first && !last) s.pmax++;
    G.modal('Çekirdeğe ulaştın!', `<div class="g-big">+${n(bonus)} ₡</div><p>${last ? 'Beş gezegenin tamamı bitti. Yeni galakside her şey daha sert ama çok daha değerli; robotun, eşyaların ve eserlerin seninle gelir.' : first ? `<b>${PL[s.p + 1][0]}</b> açıldı. Cevherler 6 kat değerli, kayalar daha sert.` : 'Bu çekirdeği yeniden çıkardın.'}</p>`, last ? [{ t: 'Burada kal' }, { t: 'Yeni galaksi', p: 1, fn: () => { s.g++; s.p = 0; s.pmax = 0; s.dug = {}; s.lifts = {}; s.jobs = []; prep(); while (s.jobs.length < 3) s.jobs.push(newJob()); sprites(); home(); } }] : [{ t: 'Üsse dön', p: 1, fn: home }]);
  }
  function boom(cx, cy, r, dmg) { fx.push({ b: r, x: cx, y: cy, a: 1 }); G.sfx('boom'); for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) { if (Math.hypot(x - cx, y - cy) > r) continue; const c = cell(x, y); if (c && c !== 99 && c !== 25 && c !== 24 && y >= 0) { dig(x, y); if (dmg && c >= 3 && c < 20 && s.bag.length < maxBag()) s.bag.push(c - 3); if (dmg && c === 22) gain(22, x, y); } } if (dmg) mobs.forEach((m) => { if (Math.hypot(m.x - cx, m.y - cy) <= r + .5) m.hp -= dmg; }); }
  function use(k) {
    if (dead || G.busy()) return; if (!s.it[k]) return G.toast(`${ITEM[k][0]} yok. Üsten alabilirsin.`);
    if (R.y < 0 && k !== 'cell' && k !== 'kit') return G.toast('Bunu yer altında kullan');
    if (k === 'dyn') boom(R.tx, R.ty, 2.3, 60 * mult()); if (k === 'cell') s.fuel = Math.min(maxFuel(), s.fuel + maxFuel() * .5); if (k === 'kit') s.hp = Math.min(maxHp(), s.hp + maxHp() * .6);
    if (k === 'lift') { if (lifts().some((y) => Math.abs(y - R.ty) < 15)) return G.toast('Yakında zaten bir durak var'); lifts().push(R.ty); lifts().sort((a, b) => a - b); G.toast(`${R.ty} m durağı kuruldu`); }
    s.it[k]--; if (k === 'tp') home(); G.sfx('ok'); tools();
  }

  /* ---------- Güncelleme ---------- */
  function want() { const d = G.dir(); if (d.x || d.y) return d.x && d.y ? (R.lastH ? { x: d.x, y: 0 } : { x: 0, y: d.y }) : d; if (held) { const dx = held.x - (R.x * T - cam.x + T / 2), dy = held.y - (R.y * T - cam.y + T / 2); if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return null; return Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) }; } return null; }
  function update(dt) {
    if (dead) return; const under = R.y >= 0;
    if (R.mv) { const v = (4.2 + s.up.eng * .45) * dt, dx = R.tx - R.x, dy = R.ty - R.y, l = Math.abs(dx) + Math.abs(dy); if (l <= v) { R.x = R.tx; R.y = R.ty; R.mv = 0; land(); } else { R.x += Math.sign(dx) * Math.min(v, Math.abs(dx)); R.y += Math.sign(dy) * Math.min(v, Math.abs(dy)); } }
    if (!R.mv) {
      const w = want();
      if (w) {
        if (w.x) R.dir = w.x; const nx = R.tx + w.x, ny = R.ty + w.y, c = cell(nx, ny), mob = mobs.find((m) => Math.abs(m.x - nx) < .7 && Math.abs(m.y - ny) < .7); R.face = w;
        if (ny < -1 || c === 99) R.dig = null;
        else if (mob) { mob.hp -= power() * 14 * dt; s.fuel -= dt * 1.2; if (Math.random() < dt * 12) G.sfx('hit'); R.dig = { x: nx, y: ny, p: 0, t: 1 }; }
        else if (c === 0) { R.tx = nx; R.ty = ny; R.mv = 1; R.dig = null; if (ny >= 0) s.fuel -= .22; }
        else if (c === 20) { R.tx = nx; R.ty = ny; R.mv = 1; dig(nx, ny); hurt(14 + ny / depth() * 34 * (1 + s.p * .5), 'Lav gövdeyi eritti.'); }
        else { if (!R.dig || R.dig.x !== nx || R.dig.y !== ny) R.dig = { x: nx, y: ny, p: 0, t: hard(c, ny) }; R.dig.p += power() * dt; s.fuel -= dt * 1.1; if (R.dig.p >= R.dig.t) { dig(nx, ny); R.dig = null; R.tx = nx; R.ty = ny; R.mv = 1; if (G.q > 0) fx.push({ d: PL[s.p][3][layer(ny)], x: nx, y: ny, a: 1 }); gain(c, nx, ny); } }
      } else R.dig = null;
    }
    if (under) { s.fuel -= dt * .22; if (s.fuel <= 0) { s.fuel = 0; lose('Batarya bitti.'); } }
    if (R.ty > s.best) s.best = R.ty; s.x = R.tx; s.y = R.ty;
    // Canlılar yalnız mağara boşluklarında doğar
    if ((spawn -= dt) < 0) { spawn = 2.2; if (R.ty > 18 && mobs.length < 5) { const x = Math.floor(Math.random() * W), y = R.ty + Math.floor(Math.random() * 13) - 6; if (y > 8 && cell(x, y) === 0 && Math.hypot(x - R.x, y - R.y) > 4) { const h = (16 + y / depth() * 70) * Math.pow(2.1, s.p) * Math.pow(5, s.g - 1); mobs.push({ x, y, tx: x, ty: y, hp: h, m: h, cd: 0, w: 0 }); } } }
    for (let i = mobs.length - 1; i >= 0; i--) {
      const m = mobs[i]; if (m.hp <= 0) { const v = m.m * 1.5 * Math.pow(2.5, s.p); s.cash += v; s.earn += v; say('+' + n(v) + ' ₡', '#ffd23f', m.x, m.y); G.sfx('ok'); mobs.splice(i, 1); s.kills++; continue; } if (Math.abs(m.y - R.y) > 14) { mobs.splice(i, 1); continue; }
      const dx = m.tx - m.x, dy = m.ty - m.y, v = 2.1 * dt; if (Math.abs(dx) + Math.abs(dy) > .02) { m.x += G.clamp(dx, -v, v); m.y += G.clamp(dy, -v, v); } else if ((m.w -= dt) < 0) { m.w = .25; const d = Math.hypot(R.x - m.x, R.y - m.y), o = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter((q) => m.ty + q[1] >= 0 && cell(m.tx + q[0], m.ty + q[1]) === 0); if (o.length) { if (d < 8 && Math.random() < .8) o.sort((a, b) => Math.hypot(m.tx + a[0] - R.x, m.ty + a[1] - R.y) - Math.hypot(m.tx + b[0] - R.x, m.ty + b[1] - R.y)); else o.sort(() => Math.random() - .5); if (d > 1.05) { m.tx += o[0][0]; m.ty += o[0][1]; } } }
      if ((m.cd -= dt) < 0 && Math.hypot(R.x - m.x, R.y - m.y) < 1.15) { m.cd = 1.1; hurt(7 + R.y / depth() * 20 * (1 + s.p * .5), 'Mağara canlısı robotu devirdi.'); }
    }
    fx.forEach((f) => (f.a -= dt * (f.b ? 3 : f.d ? 3 : 1))); fx = fx.filter((f) => f.a > 0); R.shake = Math.max(0, R.shake - dt);
  }
  function land() { R.lastH = R.face && R.face.x !== 0; if (R.y < 0) { if (Math.abs(R.x - BX) <= 1 && !base) arrive(true); else base = Math.abs(R.x - BX) <= 1; } else base = false; const y = Math.floor(R.y), l = layer(Math.max(0, y)); if (R.y > 0 && l !== R.lay) { if (R.lay != null && l > R.lay) G.toast(`${PL[s.p][5][l]} katmanı`); R.lay = l; } }

  /* ---------- Çizim ---------- */
  const cam = { x: 0, y: 0 }; let SP = {};
  function sprites() {
    SP = {}; const p = PL[s.p]; G.theme(p[1]);
    p[3].forEach((col, l) => { for (let v = 0; v < 3; v++) { const r = G.rng(l * 9 + v + s.p * 50); SP[`1_${l}_${v}`] = G.sprite(T, T, (c) => { c.fillStyle = col; c.fillRect(0, 0, T, T); for (let i = 0; i < 9; i++) { c.fillStyle = G.shade(col, r() > .5 ? .1 : -.14); const z = 3 + r() * 7; c.fillRect(r() * 34, r() * 34, z, z * .7); } c.fillStyle = G.shade(col, -.2); c.fillRect(0, T - 1, T, 1); c.fillRect(T - 1, 0, 1, T); }, 1); } SP['b' + l] = G.shade(col, -.72); });
    const on = (f) => G.sprite(T, T, f, 1.5), poly = (c, a) => { c.beginPath(); a.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); };
    ORE.forEach((o, k) => { SP['o' + k] = on((c) => { const r = G.rng(k + 40); for (let i = 0; i < 4; i++) { const x = 9 + (i % 2) * 19 + r() * 5, y = 9 + (i >> 1) * 18 + r() * 5, z = 5 + r() * 3; c.fillStyle = 'rgba(0,0,0,.35)'; poly(c, [[x - z - 1, y + 1], [x, y - z], [x + z + 2, y + 1], [x, y + z + 2]]); c.fillStyle = o[1]; if (k < 5) { c.beginPath(); c.arc(x, y, z * .8, 0, 7); c.fill(); } else poly(c, [[x - z, y], [x, y - z], [x + z, y], [x, y + z]]); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x - 2, y - 3, 2, 2); } }); });
    SP.rock = on((c) => { c.fillStyle = 'rgba(0,0,0,.28)'; G.rr(c, 4, 5, 32, 30, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,.13)'; G.rr(c, 6, 6, 26, 12, 6); c.fill(); });
    SP.crack = on((c) => { c.fillStyle = '#232228'; G.rr(c, 1, 1, 38, 38, 5); c.fill(); c.strokeStyle = '#77727f'; c.lineWidth = 2; c.beginPath(); c.moveTo(6, 8); c.lineTo(18, 18); c.lineTo(14, 30); c.moveTo(18, 18); c.lineTo(34, 14); c.moveTo(18, 18); c.lineTo(28, 34); c.stroke(); });
    SP.lava = on((c) => { c.fillStyle = '#d63c10'; c.fillRect(0, 0, T, T); c.fillStyle = '#ff8a1f'; [[10, 12, 7], [28, 22, 9], [14, 31, 5]].forEach((q) => { c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.fill(); }); c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(28, 22, 4, 0, 7); c.fill(); });
    SP.gas = on((c) => { c.fillStyle = 'rgba(126,230,110,.5)'; [[13, 15, 8], [26, 20, 9], [17, 28, 7]].forEach((q) => { c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.fill(); }); });
    SP.chest = on((c) => { c.fillStyle = '#8a5524'; G.rr(c, 6, 11, 28, 20, 4); c.fill(); c.fillStyle = '#ffd23f'; c.fillRect(6, 19, 28, 3); c.fillRect(17, 16, 6, 9); });
    SP.relic = on((c) => { c.fillStyle = 'rgba(255,240,170,.35)'; c.beginPath(); c.arc(20, 20, 17, 0, 7); c.fill(); c.fillStyle = '#e8c56a'; c.beginPath(); c.moveTo(14, 8); c.lineTo(26, 8); c.lineTo(24, 13); c.quadraticCurveTo(33, 22, 25, 32); c.lineTo(15, 32); c.quadraticCurveTo(7, 22, 16, 13); c.fill(); });
    SP.core = on((c) => { c.fillStyle = '#fff3c4'; c.fillRect(0, 0, T, T); c.fillStyle = p[1][0]; c.beginPath(); c.arc(20, 20, 15, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(16, 16, 6, 0, 7); c.fill(); });
    SP.bot = on((c) => { c.fillStyle = '#20222b'; G.rr(c, 4, 26, 28, 10, 5); c.fill(); c.fillStyle = '#7d8597'; [10, 18, 26].forEach((x) => { c.beginPath(); c.arc(x, 31, 3, 0, 7); c.fill(); }); c.fillStyle = SK[s.skin][1]; G.rr(c, 6, 8, 24, 20, 6); c.fill(); c.fillStyle = '#14304a'; G.rr(c, 15, 12, 13, 9, 3); c.fill(); c.fillStyle = '#8fe3ff'; c.fillRect(23, 14, 3, 3); });
    SP.mob = on((c) => { c.fillStyle = '#1b1020'; c.beginPath(); c.arc(20, 22, 13, 0, 7); c.fill(); c.strokeStyle = '#1b1020'; c.lineWidth = 3; c.beginPath(); [8, 15, 25, 32].forEach((x) => { c.moveTo(x, 28); c.lineTo(x - 2, 38); }); c.stroke(); c.fillStyle = '#ff4d5e'; c.beginPath(); c.arc(15, 20, 3, 0, 7); c.arc(25, 20, 3, 0, 7); c.fill(); });
  }
  sprites();
  function draw() {
    const c = st.begin(), p = PL[s.p], h = st.h, w = st.w, dp = depth();
    cam.x = G.clamp(R.x * T + T / 2 - w / 2, 0, Math.max(0, W * T - w)); cam.y = R.y * T + T / 2 - h * .46; if (R.shake && G.q > 0) cam.y += Math.sin(R.shake * 60) * 4;
    c.fillStyle = '#050507'; c.fillRect(0, 0, w, h);
    const y0 = Math.floor(cam.y / T), y1 = Math.floor((cam.y + h) / T), x0 = Math.floor(cam.x / T), x1 = Math.min(W - 1, Math.floor((cam.x + w) / T)), Lr = light(), Rr = radar();
    if (y0 < 0) {
      c.fillStyle = p[2]; c.fillRect(0, 0, w, -cam.y); c.fillStyle = 'rgba(0,0,0,.16)'; for (let i = 0; i < 6; i++) { const x = i * 190 - cam.x * .5; c.beginPath(); c.moveTo(x, -cam.y); c.lineTo(x + 90, -cam.y - 90 - (i % 3) * 30); c.lineTo(x + 190, -cam.y); c.fill(); }
      const bx = (BX - 1) * T - cam.x, by = -cam.y; c.fillStyle = '#2b303d'; c.fillRect(bx, by - 74, 120, 74); c.fillStyle = p[1][0]; c.fillRect(bx - 6, by - 82, 132, 10); c.fillStyle = '#0e1017'; c.fillRect(bx + 36, by - 44, 48, 44); c.fillStyle = '#ffe08a'; c.fillRect(bx + 10, by - 58, 18, 14); c.fillRect(bx + 92, by - 58, 18, 14); c.fillStyle = '#fff'; c.font = '700 12px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('ÜS', bx + 60, by - 54);
    }
    for (let y = Math.max(0, y0); y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x - R.x, y - R.y), t = cell(x, y), X = Math.floor(x * T - cam.x), Y = Math.floor(y * T - cam.y), sur = y < 2;
      if (d > Lr + 1.6 && !sur) { if (Rr && d < Rr + Lr && (t >= 3 && t < 20 || t === 24 || t === 22)) { c.fillStyle = t === 24 ? '#ffe680' : t === 22 ? '#b87333' : ORE[t - 3][1]; c.fillRect(X + 16, Y + 16, 8, 8); } continue; }
      const l = layer(y);
      if (t === 0) { c.fillStyle = SP['b' + l]; c.fillRect(X, Y, T, T); } else if (t === 99) { c.fillStyle = '#0b0b0f'; c.fillRect(X, Y, T, T); }
      else { c.drawImage(SP[`1_${l}_${(x * 7 + y * 13) % 3}`], X, Y, T, T); const o = t === 2 ? SP.rock : t < 20 && t > 2 ? SP['o' + (t - 3)] : t === 20 ? SP.lava : t === 21 ? SP.gas : t === 22 ? SP.chest : t === 23 ? SP.crack : t === 24 ? SP.relic : t === 25 ? SP.core : null; if (o) c.drawImage(o, X, Y, T, T); }
      if (d > Lr - 1 && !sur) { c.fillStyle = `rgba(5,5,7,${G.clamp((d - Lr + 1) / 2.6, 0, 1).toFixed(2)})`; c.fillRect(X, Y, T, T); }
    }
    lifts().forEach((y) => { if (y >= y0 && y <= y1) { c.fillStyle = '#8fe3ff'; c.fillRect(-cam.x, y * T - cam.y + 36, W * T, 2); c.font = '600 11px system-ui,sans-serif'; c.textAlign = 'left'; c.fillText(`Durak ${y} m`, 8 - Math.min(0, cam.x), y * T - cam.y + 32); } });
    const X = R.x * T - cam.x, Y = R.y * T - cam.y;
    if (R.dig) { const f = R.face || { x: 0, y: 1 }, q = G.clamp(R.dig.p / R.dig.t, 0, 1); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(X + f.x * T + 5, Y + f.y * T + 33, 30 * q, 4); }
    mobs.forEach((m) => { if (Math.hypot(m.x - R.x, m.y - R.y) > Lr + 1.5) return; c.drawImage(SP.mob, m.x * T - cam.x, m.y * T - cam.y, T, T); if (m.hp < m.m) { c.fillStyle = '#ff4d5e'; c.fillRect(m.x * T - cam.x + 6, m.y * T - cam.y + 2, 28 * Math.max(0, m.hp / m.m), 3); } });
    const f = R.face || { x: 1, y: 0 }, j = R.dig ? Math.sin(performance.now() / 25) * 1.5 : 0; c.save(); c.translate(X + 20 + j, Y + 20); if (R.dir < 0) c.scale(-1, 1); c.fillStyle = '#cfd6e4'; c.beginPath(); if (f.y > 0) { c.moveTo(-9, 14); c.lineTo(9, 14); c.lineTo(0, 24); } else if (f.y < 0) { c.moveTo(-9, -12); c.lineTo(9, -12); c.lineTo(0, -23); } else { c.moveTo(8, -8); c.lineTo(8, 10); c.lineTo(21, 1); } c.fill(); c.drawImage(SP.bot, -20, -20, T, T); c.restore();
    c.textAlign = 'center'; c.font = '700 13px system-ui,sans-serif';
    fx.forEach((q) => { const x = q.x * T - cam.x + 20, y = q.y * T - cam.y; if (q.b) { c.globalAlpha = q.a * .7; c.fillStyle = '#ffb347'; c.beginPath(); c.arc(x, y + 20, q.b * T * (1.2 - q.a * .5), 0, 7); c.fill(); } else if (q.d) { c.globalAlpha = q.a; c.fillStyle = q.d; const o = (1 - q.a) * 24; c.fillRect(x - o, y + 12 - o * .4, 6, 6); c.fillRect(x + o, y + 16, 5, 5); c.fillRect(x, y + 24 + o * .5, 6, 5); } else { c.globalAlpha = Math.min(1, q.a * 2); c.fillStyle = '#000'; c.fillText(q.t, x + 1, y - 5 - (1 - q.a) * 26); c.fillStyle = q.c; c.fillText(q.t, x, y - 6 - (1 - q.a) * 26); } c.globalAlpha = 1; });
    // göstergeler
    const bar = (y, v, m, col, t) => { c.fillStyle = 'rgba(0,0,0,.55)'; G.rr(c, 8, y, 132, 16, 5); c.fill(); c.fillStyle = col; if (v > 0) c.fillRect(10, y + 2, 128 * G.clamp(v / m, 0, 1), 12); c.fillStyle = '#fff'; c.font = '700 10px system-ui,sans-serif'; c.textAlign = 'left'; c.fillText(t, 14, y + 12); };
    bar(8, s.fuel, maxFuel(), s.fuel < maxFuel() * .25 ? '#d6452b' : '#3f8f5b', `Batarya ${Math.ceil(s.fuel)}`); bar(28, s.hp, maxHp(), '#b8405a', `Can ${Math.ceil(s.hp)}`);
    if (R.y >= 0 && s.fuel < maxFuel() * .25 && performance.now() % 900 < 500) { c.fillStyle = '#ffb3a0'; c.textAlign = 'center'; c.font = '700 15px system-ui,sans-serif'; c.fillText('Batarya azalıyor', w / 2, 26); }
    G.hud([['d', PL[s.p][0] + (s.g > 1 ? ' G' + s.g : ''), `${Math.max(0, R.ty)} / ${dp} m`], ['c', 'Para', n(s.cash) + ' ₡'], ['b', 'Kargo', `${s.bag.length}/${maxBag()}`]]);
  }

  /* ---------- Üs ---------- */
  function shop(tab) {
    if (R.y >= 0) return G.toast('Dükkân yalnız üste açık'); const m = G.modal('Üs', '', [{ t: 'Kazıya dön', p: 1 }], { cls: 'g-wide', onClose: tools }); let t = tab || 'up';
    const it = (a, i, b, c, e, dis, on) => `<button class="g-item${on ? ' on' : ''}" data-a="${a}"${dis ? ' disabled' : ''}><i>${i}</i><span><b>${b}</b><small>${c}</small></span><em>${e}</em></button>`;
    const r = () => {
      let h = `<div class="g-tabs">${[['up', 'Geliştir'], ['it', 'Eşya'], ['job', 'Sözleşme'], ['lift', 'Asansör'], ['dr', 'Dron'], ['gun', 'Günlük'], ['sk', 'Boya'], ['mus', 'Müze'], ['pl', 'Gezegen']].map(([k, x]) => `<button data-t="${k}" class="${k === t ? 'on' : ''}">${x}</button>`).join('')}</div><p class="g-note">Kasa: <b>${n(s.cash)} ₡</b></p><div class="g-grid">`;
      if (t === 'up') h += Object.keys(UPG).map((k) => it('u:' + k, UPG[k][1], `${UPG[k][0]} · ${s.up[k]}`, UPG[k][2], n(ucost(k)), s.cash < ucost(k))).join('');
      if (t === 'it') h += Object.keys(ITEM).map((k) => it('i:' + k, ITEM[k][1], `${ITEM[k][0]} · ${s.it[k]}`, ITEM[k][2], n(icost(k)), s.cash < icost(k))).join('');
      if (t === 'job') h += s.jobs.map((j, i) => it('j:' + i, '📋', `${j.q} ${ORE[j.k][0]} getir`, `${j.h}/${j.q} · dokununca değişir`, n(j.w))).join('');
      if (t === 'lift') h += (lifts().length ? lifts().map((y) => it('l:' + y, '🛗', `${y} m durağı`, 'Buraya in', '↓')).join('') : '<p class="g-note">Henüz durak yok. Eşya bölümünden asansör alıp yer altında kur.</p>');
      if (t === 'dr') h += it('d:buy', '🛸', `Kazı Dronu · ${s.dr}`, `Hepsi birlikte dakikada ${n(drate() * 60)} ₡. Daha derine indikçe artar.`, n(dcost()), s.cash < dcost()) + it('d:get', '📥', 'Birikeni topla', 'Oyun kapalıyken de çalışır, en çok 10 saat birikir', n(dsum()), dsum() < 1);
      if (t === 'gun') { const q = daily(); h += it('g:0', '📅', DQ[q.i][1].replace('{}', n(q.g)), `${n(dqP())} / ${n(q.g)} · ödül: 1 asansör, 3 dinamit, 2 ışınlayıcı`, q.ok ? 'Alındı' : dqP() >= q.g ? 'Al' : '', q.ok || dqP() < q.g); }
      if (t === 'sk') h += SK.map((k, i) => { const o = s.own.indexOf(i) >= 0; return `<button class="g-item${s.skin === i ? ' on' : ''}" data-a="s:${i}"${!o && s.cash < k[2] ? ' disabled' : ''}><i style="width:28px;height:28px;margin-right:10px;border-radius:7px;background:${k[1]}"></i><span><b>${k[0]}</b><small>Robot boyası</small></span><em>${o ? (s.skin === i ? 'Takılı' : 'Sür') : n(k[2])}</em></button>`; }).join('');
      if (t === 'mus') { h += `</div><p class="g-note">${s.relics.length} eser, cevher değeri +%${s.relics.length * 5}. Çıkarılan çekirdek: ${s.cores}. Toplam kazanç: ${n(s.earn)} ₡</p><div class="g-grid">`; for (let i = 0; i < 8; i++) { const ok = s.relics.indexOf(key() + '_' + i) >= 0; h += `<div class="g-item"${ok ? '' : ' style="opacity:.5"'}><i>${ok ? '🏺' : '❔'}</i><span><b>${ok ? RELIC[i] : 'Bulunmadı'}</b><small>${PL[s.p][0]} · yaklaşık ${Math.floor(depth() * (i + .6) / 8.4)} m</small></span></div>`; } }
      if (t === 'pl') h += PL.map((p, i) => it('p:' + i, i > s.pmax ? '🔒' : '🪐', p[0], i > s.pmax ? 'Önceki çekirdeği çıkar' : `Dip ${p[4] + (s.g - 1) * 40} m · değer ×${n(Math.pow(6, i))}`, i === s.p ? 'Buradasın' : '', i > s.pmax, i === s.p)).join('');
      m.box.innerHTML = h + '</div>';
    };
    r(); m.box.addEventListener('click', (e) => {
      const q = e.target.closest('[data-t]'); if (q) { t = q.dataset.t; return r(); } const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [a, k] = b.dataset.a.split(':');
      if (a === 'u' && s.cash >= ucost(k)) { s.cash -= ucost(k); s.up[k]++; s.fuel = maxFuel(); s.hp = maxHp(); G.sfx('up'); } if (a === 'i' && s.cash >= icost(k)) { s.cash -= icost(k); s.it[k]++; G.sfx('ok'); } if (a === 'j') s.jobs[k] = newJob();
      if (a === 'd' && k === 'get') { const v = dsum(); s.cash += v; s.earn += v; s.dl = Date.now(); G.sfx('coin'); } if (a === 'd' && k === 'buy' && s.cash >= dcost()) { const v = dsum(); s.cash += v - dcost(); s.dl = Date.now(); s.dr++; G.sfx('up'); }
      if (a === 'g' && !s.dq.ok && dqP() >= s.dq.g) { s.dq.ok = 1; s.it.lift++; s.it.dyn += 3; s.it.tp += 2; G.sfx('win'); } if (a === 's') { if (s.own.indexOf(+k) < 0) { s.cash -= SK[k][2]; s.own.push(+k); } s.skin = +k; sprites(); G.sfx('ok'); }
      if (a === 'l') { R.x = R.tx = lx(+k); R.y = R.ty = +k; dig(R.tx, R.ty); base = false; m.close(); return; } if (a === 'p' && +k !== s.p) { s.p = +k; prep(); s.jobs = [newJob(), newJob(), newJob()]; sprites(); home(); m.close(); return; } r(); G.save();
    });
  }
  const lx = (y) => { for (let x = 0; x < W; x++) if (isDug(x, y)) return x; return BX; };
  function tools() { $('#tools').innerHTML = `<button data-s="1"><b>🏠</b>Üs</button>` + Object.keys(ITEM).map((k, i) => `<button data-i="${k}" title="${ITEM[k][2]} (${i + 1})"${s.it[k] ? '' : ' style="opacity:.5"'}><b>${ITEM[k][1]} ${s.it[k]}</b>${ITEM[k][0]}</button>`).join(''); }
  $('#tools').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; b.blur(); if (b.dataset.s) shop('up'); else use(b.dataset.i); });
  G.onkey = (k) => { const ks = Object.keys(ITEM); if (ks[+k - 1]) use(ks[+k - 1]); if ((k === 'e' || k === 'enter') && R.y < 0) shop('up'); };
  G.pointer(st, { down: (p) => (held = p), move: (p) => { if (held) held = p; }, up: () => (held = null) });
  G.gift = (l) => { const k = ['dyn', 'cell', 'kit', 'tp', 'lift'], q = k[Math.floor(Math.random() * 5)], c = q === 'dyn' ? 4 : 2, v = Math.floor(300 * mult() * (1 + s.best / 40) * (1 + l * .05)); s.it[q] += c; s.cash += v; s.earn += v; tools(); return `+${n(v)} ₡ ve ${c} ${ITEM[q][0]}`; };
  daily(); if (dsum() > 50) setTimeout(() => G.toast(`Dronların ${n(dsum())} ₡ biriktirdi. Üs > Dron'dan topla.`), 1500);
  tools(); if (R.y >= 0 && cell(R.x, R.y) !== 0) dig(R.x, R.y); base = R.y < 0; G.autosave(() => s); G.loop(update, draw);
  if (!s.seen) { s.seen = 1; $('#gHelp').click(); }
  G._t = { s, R, cell, update, use, shop, home, gain, get mobs() { return mobs; }, depth };
})();
