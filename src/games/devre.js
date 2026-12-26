/* Işık Devresi — sonsuz bulmaca */
(function () {
  'use strict';
  const { G } = window, { $ } = G;
  const TH = [ // ad, [g1,g2,zemin], sönük kablo, yanan kablo, lamba
    ['Atölye', ['#2a9d8f', '#8be8d6', '#0c1a1c'], '#35525a', '#7df0c8', '#ffe38a'], ['Gece Şehri', ['#d1467f', '#ff9ec5', '#150d1c'], '#4a3557', '#ff7fb4', '#ffe9a8'], ['Sera', ['#5b9e3a', '#bfe89a', '#0f180c'], '#3b5232', '#a7ec6d', '#fff3a0'],
    ['Buz İstasyonu', ['#3a86c8', '#a8dcff', '#0b1622'], '#33506b', '#8fd6ff', '#ffffff'], ['Volkan', ['#cf4a22', '#ffb27a', '#1a0d0a'], '#5a3429', '#ff9350', '#ffe27a'], ['Derin Deniz', ['#1e78a0', '#6fe0e6', '#07151d'], '#264a58', '#53e3dd', '#f7ffb0'],
    ['Çöl Gecesi', ['#c08a35', '#f5d58c', '#19130a'], '#574729', '#ffd36b', '#ffffff'], ['Yıldız Gemisi', ['#7a6bd8', '#cfc6ff', '#0e0d1b'], '#3f3a62', '#b8abff', '#9dffe0'],
  ];
  const s = G.load({ lv: 1, max: 1, stars: 0, by: {}, coin: 5, day: '', streak: 0, bestStreak: 0, race: 0, moves: 0, solved: 0, skin: -1, skins: {}, cur: null });
  const body = G.shell(TH[0][1], '<ul><li>Parçaya dokun: saat yönünde çeyrek tur döner.</li><li>Akım, kaynaktan (yıldırım) başlayıp <b>bütün parçalara</b> ulaşmalı.</li><li>🔒 kilitli parça dönmez ve doğru yöndedir.</li><li>Kesik kenarlı tahtada kablolar karşı kenardan devam eder.</li><li>Aynı renk noktalı ikizler birlikte döner.</li><li>Karanlık bölümde yalnız akım alan parçalar ve komşuları görünür.</li><li>İpucu bir parçayı doğru yöne çevirip kilitler.</li></ul>');
  body.innerHTML = '<div id="cvh"></div><div class="g-tools" id="tools"></div>';
  const st = G.stage($('#cvh'), 480, 480);
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  const rot = (m, r) => { r &= 3; return ((m << r) | (m >> (4 - r))) & 15; };
  let L = null, dirty = true, winT = 0, race = null;

  /* ---------- Bölüm üretimi: önce çözümü kur, sonra karıştır ---------- */
  function make(seed, n, mode) {
    const r = G.rng(seed), port = G.portrait();
    let a = Math.min(9, 4 + Math.floor(Math.sqrt(n) * .55)), b = Math.min(12, a + (n > 6 ? 1 : 0) + (n % 15 === 0 ? 2 : 0)); if (n < 3) a = b = 3 + n - 1;
    const W = port ? a : b, H = port ? b : a, N = W * H;
    const wrap = n >= 20 && n % 5 === 0, dark = n >= 45 && n % 9 === 0, lockP = n >= 10 && n % 3 === 1 ? .1 : 0, twins = n >= 30 && n % 4 === 2 ? 2 + Math.floor(n / 40) : 0;
    const nb = (i, d) => { let x = i % W + DX[d], y = Math.floor(i / W) + DY[d]; if (wrap) { x = (x + W) % W; y = (y + H) % H; } else if (x < 0 || y < 0 || x >= W || y >= H) return -1; return y * W + x; };
    const sol = Array(N).fill(0), src = Math.floor(H / 2) * W + Math.floor(W / 2), seen = Array(N).fill(false), act = [src]; seen[src] = true;
    while (act.length) { // büyüyen ağaç: rastgele/son seçim karışımı
      const k = r() < .62 ? act.length - 1 : Math.floor(r() * act.length), i = act[k], o = [0, 1, 2, 3].filter((d) => { const j = nb(i, d); return j >= 0 && !seen[j] && (i !== src || true); });
      const deg = [0, 1, 2, 3].filter((d) => sol[i] & (1 << d)).length;
      if (!o.length || (deg >= 3 && act.length > 1)) { act.splice(k, 1); continue; }
      const d = o[Math.floor(r() * o.length)], j = nb(i, d); sol[i] |= 1 << d; sol[j] |= 1 << ((d + 2) & 3); seen[j] = true; act.push(j);
    }
    // Üçlü sınırı yüzünden dışarıda kalan varsa bağla
    for (let guard = 0; guard < N && seen.indexOf(false) >= 0; guard++) for (let i = 0; i < N; i++) if (!seen[i]) for (let d = 0; d < 4; d++) { const j = nb(i, d); if (j >= 0 && seen[j]) { sol[i] |= 1 << d; sol[j] |= 1 << ((d + 2) & 3); seen[i] = true; break; } }
    const cur = sol.slice(), lock = Array(N).fill(0), twin = Array(N).fill(0);
    for (let i = 0; i < N; i++) if (r() < lockP) lock[i] = 1;
    for (let t = 1; t <= twins; t++) { const f = []; for (let i = 0; i < N; i++) if (!lock[i] && !twin[i] && sol[i] !== 15) f.push(i); for (let q = 0; q < 2 && f.length; q++) twin[f.splice(Math.floor(r() * f.length), 1)[0]] = t; }
    let opt = 0; const groups = []; for (let t = 1; t <= twins; t++) groups.push(twin.map((v, i) => (v === t ? i : -1)).filter((i) => i >= 0)); for (let i = 0; i < N; i++) if (!lock[i] && !twin[i]) groups.push([i]);
    groups.forEach((g) => { const k = Math.floor(r() * 4); g.forEach((i) => (cur[i] = rot(sol[i], k))); for (let q = 0; q < 4; q++) if (g.every((i) => rot(cur[i], q) === sol[i])) { opt += q; break; } });
    const o = { n, seed, mode, W, H, wrap, dark, sol, cur, lock, twin, src, opt, mv: 0, nb, hint: 0, anim: {} };
    flow(o); if (o.on === N) { const i = cur.findIndex((m, q) => !lock[q] && m !== 15 && !twin[q]); if (i >= 0) { cur[i] = rot(cur[i], 1); o.opt += 3; flow(o); } }
    return o;
  }
  function flow(o) { const lit = Array(o.cur.length).fill(0), q = [o.src]; lit[o.src] = 1; while (q.length) { const i = q.pop(); for (let d = 0; d < 4; d++) if (o.cur[i] & (1 << d)) { const j = o.nb(i, d); if (j >= 0 && !lit[j] && o.cur[j] & (1 << ((d + 2) & 3))) { lit[j] = 1; q.push(j); } } } o.lit = lit; o.on = lit.reduce((a, b) => a + b, 0); }

  const today = () => new Date(Date.now() + 108e5).toISOString().slice(0, 10);
  const theme = () => TH[s.skin >= 0 ? s.skin : L.mode === 'day' ? 6 : Math.floor((L.n - 1) / 15) % TH.length];
  function start(o) { L = o; winT = 0; dirty = true; const P = 20; st.size(o.W * 60 + P * 2, o.H * 60 + P * 2); G.theme(theme()[1]); ui(); }
  function level(n) { race = null; const o = make(n * 7919 + 13, n, 'lv'); if (s.cur && s.cur.n === n && s.cur.W === o.W && s.cur.cur.length === o.cur.length) { o.cur = s.cur.cur; o.mv = s.cur.mv; o.lock = s.cur.lock; o.hint = s.cur.hint || 0; flow(o); } s.lv = n; start(o); }
  function daily() { race = null; const d = today(); if (s.day === d) return G.toast('Bugünün bulmacası çözüldü. Yarın yenisi gelir.'); const k = +d.replace(/-/g, ''); start(make(k, 60 + k % 7 * 5, 'day')); }
  function startRace() { race = { t: 60, k: 0 }; start(make(Math.random() * 1e9, 3, 'race')); }

  function turn(i) {
    if (!L || winT) return; if (L.lock[i]) { G.sfx('bad'); return; }
    const g = L.twin[i] ? L.twin.map((v, q) => (v === L.twin[i] ? q : -1)).filter((q) => q >= 0) : [i];
    g.forEach((q) => { L.cur[q] = rot(L.cur[q], 1); L.anim[q] = 1; }); L.mv++; s.moves++; G.sfx('tap'); after();
  }
  function after() { flow(L); dirty = true; if (L.mode === 'lv') s.cur = { n: L.n, W: L.W, cur: L.cur, mv: L.mv, lock: L.lock, hint: L.hint }; if (L.on === L.cur.length) win(); ui(); }
  function hint() {
    if (winT) return; if (s.coin < 1) return G.toast('İpucu kalmadı. Bölüm bitirerek kazanırsın.');
    const f = L.cur.map((m, i) => (m !== L.sol[i] && !L.lock[i] ? i : -1)).filter((i) => i >= 0); if (!f.length) return;
    const i = G.pick(f), g = L.twin[i] ? L.twin.map((v, q) => (v === L.twin[i] ? q : -1)).filter((q) => q >= 0) : [i]; s.coin--; L.hint++; g.forEach((q) => { L.cur[q] = L.sol[q]; L.lock[q] = 1; }); G.sfx('ok'); after();
  }
  const starOf = () => (L.mv <= L.opt * 1.25 + 2 ? 3 : L.mv <= L.opt * 1.8 + 5 ? 2 : 1);
  function win() {
    winT = 1; s.solved++; G.sfx('win'); G.xp(4 + Math.min(16, Math.floor(L.n / 4))); if (s.solved % 10 === 0) { s.coin += 3; G.toast(`Işık Şehri büyüdü: ${s.solved / 10}. mahalle aydınlandı, +3 ipucu`); }
    if (L.mode === 'race') { race.k++; race.t += 6 + L.W * L.H * .55; setTimeout(() => race && start(make(Math.random() * 1e9, Math.min(60, 3 + race.k * 2), 'race')), 350); return; }
    if (L.mode === 'day') { const y = new Date(Date.now() + 108e5 - 864e5).toISOString().slice(0, 10); s.streak = s.day === y ? s.streak + 1 : 1; s.bestStreak = Math.max(s.bestStreak, s.streak); s.day = today(); const c = 3 + Math.min(7, s.streak); s.coin += c; G.save(); return void setTimeout(() => G.modal('Günlük bulmaca tamam', `<p>${s.streak} günlük seri. +${c} ipucu kazandın.</p>`, [{ t: 'Bölümlere dön', p: 1, fn: () => level(s.lv) }]), 700); }
    const k = L.hint ? Math.min(2, starOf()) : starOf(), old = s.by[L.n] || 0, n = L.n; if (k > old) { s.stars += k - old; s.by[n] = k; } if (!old && (k === 3 || n % 5 === 0)) s.coin++;
    s.cur = null; s.max = Math.max(s.max, n + 1); s.lv = n + 1; G.save();
    const nt = n % 15 === 0 && n / 15 < TH.length ? `<p>Yeni tema açıldı: <b>${TH[n / 15][0]}</b></p>` : '', rule = { 9: 'kilitli parçalar', 19: 'kenardan kenara bağlanan tahta', 29: 'birlikte dönen ikizler', 53: 'karanlık bölüm' }[n];
    setTimeout(() => G.modal(`Bölüm ${n} tamam`, `<div class="g-big">${'★'.repeat(k)}${'☆'.repeat(3 - k)}</div><p>${L.mv} hamle, en iyisi ${L.opt}.</p>${nt}${rule ? `<p>Sırada yeni kural: <b>${rule}</b></p>` : ''}`, [{ t: 'Tekrar', fn: () => level(n) }, { t: 'Sonraki bölüm', p: 1, fn: () => level(n + 1) }]), 650);
  }

  /* ---------- Çizim (yalnız değişince) ---------- */
  function draw(dt) {
    if (race && L.mode === 'race' && !winT && !G.busy()) { race.t -= dt; const t = Math.ceil(race.t); if (t !== race.sh) { race.sh = t; ui(); } if (race.t <= 0) { const k = race.k; race = null; const best = k > s.race; s.race = Math.max(s.race, k); s.coin += Math.floor(k / 4); G.save(); G.modal('Süre doldu', `<div class="g-big">${k} devre</div><p>${best ? 'Yeni rekor!' : 'Rekorun ' + s.race}${k >= 4 ? ` · +${Math.floor(k / 4)} ipucu` : ''}</p>`, [{ t: 'Bölümler', fn: () => level(s.lv) }, { t: 'Yeniden', p: 1, fn: startRace }], { onClose: null }); } }
    let moving = false; for (const k in L.anim) { L.anim[k] -= dt * 9; if (L.anim[k] <= 0) delete L.anim[k]; moving = true; }
    if (!dirty && !moving) return; dirty = false;
    const c = st.begin(), T = theme(), P = 20, C = 60; c.fillStyle = T[1][2]; c.fillRect(0, 0, st.w, st.h); c.lineCap = 'round';
    for (let i = 0; i < L.cur.length; i++) {
      const x = P + i % L.W * C, y = P + Math.floor(i / L.W) * C, lit = L.lit[i], cx = x + 30, cy = y + 30;
      const vis = !L.dark || lit || [0, 1, 2, 3].some((d) => { const j = L.nb(i, d); return j >= 0 && L.lit[j]; });
      c.fillStyle = lit ? 'rgba(255,255,255,.075)' : 'rgba(255,255,255,.035)'; G.rr(c, x + 2, y + 2, C - 4, C - 4, 8); c.fill(); if (!vis) continue;
      c.save(); c.translate(cx, cy); if (L.anim[i]) c.rotate(-L.anim[i] * Math.PI / 2);
      const m = L.cur[i]; c.strokeStyle = lit ? T[3] : T[2]; c.lineWidth = 9; c.beginPath(); let deg = 0; for (let d = 0; d < 4; d++) if (m & (1 << d)) { deg++; c.moveTo(0, 0); c.lineTo(DX[d] * 28, DY[d] * 28); } c.stroke();
      if (i === L.src) { c.fillStyle = T[3]; G.rr(c, -16, -16, 32, 32, 7); c.fill(); c.fillStyle = T[1][2]; c.beginPath(); c.moveTo(3, -11); c.lineTo(-7, 2); c.lineTo(-1, 2); c.lineTo(-3, 11); c.lineTo(7, -2); c.lineTo(1, -2); c.closePath(); c.fill(); }
      else if (deg === 1) { if (lit) { c.globalAlpha = .22; c.fillStyle = T[4]; c.beginPath(); c.arc(0, 0, 23, 0, 7); c.fill(); c.globalAlpha = 1; } c.fillStyle = lit ? T[4] : T[2]; c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fill(); }
      c.restore();
      if (L.lock[i]) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x + 7, y + 11, 9, 7); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(x + 11.5, y + 11, 3, Math.PI, 0); c.stroke(); }
      if (L.twin[i]) { c.fillStyle = ['#ff5d73', '#ffd23f', '#4dabf7', '#69db7c', '#e599f7'][L.twin[i] % 5]; c.beginPath(); c.arc(x + 49, y + 11, 5, 0, 7); c.fill(); }
    }
    c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 2; if (L.wrap) c.setLineDash && c.setLineDash([12, 12]); G.rr(c, P - 4, P - 4, L.W * C + 8, L.H * C + 8, 12); c.stroke(); c.setLineDash && c.setLineDash([]);
  }
  function ui() {
    G.hud(L.mode === 'race' && race ? [['t', 'Süre', Math.ceil(race.t) + ' sn'], ['k', 'Çözülen', race.k], ['r', 'Rekor', s.race]] : [['l', L.mode === 'day' ? 'Günlük' : 'Bölüm', L.mode === 'day' ? today().slice(8) + '.' + today().slice(5, 7) : L.n], ['m', 'Hamle', `${L.mv} / ${L.opt}`], ['o', 'Yanan', `${L.on}/${L.cur.length}`], ['s', 'Yıldız', s.stars]]);
    $('#tools').innerHTML = `<button data-a="hint"><b>💡 ${s.coin}</b>İpucu</button><button data-a="re"><b>↻</b>Baştan</button><button data-a="lv"><b>▦</b>Bölümler</button><button data-a="day"><b>📅</b>Günlük${s.day === today() ? ' ✓' : ''}</button><button data-a="race"><b>⏱</b>Yarış</button><button data-a="city"><b>🏙️</b>Şehrim</button><button data-a="skin"><b>◐</b>Tema</button>`;
  }
  let page = 0;
  function levels() {
    page = Math.floor((s.max - 1) / 30); const m = G.modal('Bölümler', '<div id="lvp"></div>', [{ t: 'Kapat' }], { soft: 1 });
    const r = () => { let h = `<div class="g-list" style="align-items:center"><button class="btn sm" data-p="-1"${page ? '' : ' disabled'}>‹</button><span class="g-note">&nbsp;${TH[Math.floor(page * 2) % TH.length][0]} · ${page * 30 + 1}–${page * 30 + 30}&nbsp;</span><button class="btn sm" data-p="1"${(page + 1) * 30 < s.max ? '' : ' disabled'}>›</button></div><div class="g-tools" style="justify-content:flex-start">`; for (let i = page * 30 + 1; i <= page * 30 + 30; i++) h += `<button data-l="${i}"${i > s.max ? ' disabled' : ''} class="${i === s.lv ? 'on' : ''}"><b>${i}</b>${i > s.max ? '🔒' : '★'.repeat(s.by[i] || 0) || '–'}</button>`; m.box.innerHTML = h + '</div>'; };
    r(); m.box.addEventListener('click', (e) => { const p = e.target.closest('[data-p]'), l = e.target.closest('[data-l]'); if (p && !p.disabled) { page += +p.dataset.p; r(); } if (l && !l.disabled) { m.close(); level(+l.dataset.l); } });
  }
  // Işık Şehri: çözdüğün her devre bir binanın ışıklarını yakar
  function city() {
    const m = G.modal('Işık Şehri', `<canvas id="cty" width="800" height="380" style="width:100%;border-radius:12px;display:block"></canvas><p style="margin-top:10px"><b style="color:#fff">${s.solved}</b> bina aydınlandı. Her 10 bina yeni bir mahalle ve 3 ipucu demek.</p>`, [{ t: 'Kapat', p: 1 }], { soft: 1, cls: 'g-wide' }), c = $('#cty').getContext('2d'), r = G.rng(77), ds = Math.floor(s.solved / 60), k = s.solved % 60 + (ds ? 0 : 0), pal = TH[ds % TH.length];
    c.fillStyle = '#070a16'; c.fillRect(0, 0, 800, 380); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.2 + r() * .6})`; c.fillRect(r() * 800, r() * 200, 2, 2); } c.fillStyle = '#f3ecd0'; c.beginPath(); c.arc(690, 60, 24, 0, 7); c.fill();
    for (let row = 0; row < 3; row++) for (let i = 0; i < 20; i++) { const id = (2 - row) * 20 + i, on = id < k, w = 34, h = 50 + r() * 90 - (2 - row) * 8 + (2 - row) * 30, x = i * 40 + (row % 2) * 14 - 6, y = 235 + row * 68; c.fillStyle = on ? G.shade(pal[1][0], -.5 + row * .1) : ['#10141f', '#141926', '#181e2d'][row]; c.fillRect(x, y - h, w, h + 90); if (on) { c.fillStyle = pal[3]; c.fillRect(x - 2, y - h - 4, w + 4, 4); } for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 15); b++) { const q = r(); c.fillStyle = on ? (q < .75 ? pal[4] : pal[3]) : 'rgba(255,255,255,.05)'; if (!on || q < .85) c.fillRect(x + 5 + a * 9, y - h + 8 + b * 15, 6, 8); } }
  }
  function skins() {
    const m = G.modal('Tema', '<div class="g-grid">' + `<button class="g-item${s.skin < 0 ? ' on' : ''}" data-k="-1"><i>🔀</i><span><b>Bölüme göre</b><small>Her 15 bölümde değişir</small></span></button>` + TH.map((t, i) => { const ok = s.max > i * 15; return `<button class="g-item${s.skin === i ? ' on' : ''}" data-k="${i}"${ok ? '' : ' disabled'}><i style="width:26px;height:26px;margin-right:10px;border-radius:7px;background:${t[3]}"></i><span><b>${t[0]}</b><small>${ok ? 'Açık' : `${i * 15}. bölümü bitir`}</small></span></button>`; }).join('') + '</div>', [{ t: 'Kapat' }], { soft: 1 });
    m.box.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) { s.skin = +b.dataset.k; m.close(); G.theme(theme()[1]); dirty = true; } });
  }
  $('#tools').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'hint') hint(); if (a === 're') { if (L.mode === 'lv') { s.cur = null; level(L.n); } else if (L.mode === 'day') daily(); else startRace(); } if (a === 'lv') levels(); if (a === 'day') daily(); if (a === 'race') startRace(); if (a === 'skin') skins(); if (a === 'city') city(); });
  G.pointer(st, { down: (p) => { const x = Math.floor((p.x - 20) / 60), y = Math.floor((p.y - 20) / 60); if (x >= 0 && y >= 0 && x < L.W && y < L.H) turn(y * L.W + x); } });
  st.onfit = () => (dirty = true);
  G.gift = (l) => { const v = 2 + Math.floor(l / 6); s.coin += v; ui(); return `+${v} ipucu`; };
  level(s.lv); G.autosave(() => s); G.loop(() => {}, draw);
  G._t = { s, make, turn, get L() { return L; }, level, hint, daily, startRace };
})();
