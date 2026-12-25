/* Oyun merkezi */
(function () {
  const { store } = window.AT, mount = document.getElementById('homeGames') || document.getElementById('game'); if (!mount) return;
  const n = (v) => (v < 1e4 ? String(Math.floor(v)) : v < 1e6 ? Math.floor(v / 1e3) + ' B' : v < 1e9 ? Math.floor(v / 1e6) + ' Mn' : v < 1e12 ? Math.floor(v / 1e9) + ' Mr' : Number(v).toExponential(1).replace('.', ','));
  const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const shade = (h, f) => { const q = parseInt(h.slice(1), 16), m = (v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); return `rgb(${m(q >> 16)},${m((q >> 8) & 255)},${m(q & 255)})`; };
  if (mount.id === 'game') { mount.classList.remove('card', 'game'); }
  const get = (k) => store.get('game:' + k, null);
  const P = [
    ['blok', 'blok-diyari', 'Blok Diyarı', 'Kaz, üret, inşa et. Gece gölgelere karşı evini koru.', ['#74c063', '#7ec4ea'], (s) => { const w = (s.w || []).filter(Boolean); return `${w.length} diyar · ${w.reduce((a, q) => Math.max(a, q.day + 1), 1)}. gün`; }],
    ['parkur', 'parkur-kulesi', 'Parkur Kulesi', 'Zıpla, düşme, yükselen lavdan kaç. Sonsuz bölüm.', ['#ffd1e6', '#c2467f'], (s) => `Bölüm ${s.max} · kule rekoru ${s.high} m`],
    ['maden', 'derin-maden', 'Derin Maden', 'Robotunu geliştir, beş gezegenin çekirdeğine kadar kaz.', ['#5ec8b0', '#3a2618'], (s) => `En derin ${n(s.best || 0)} m · ${(s.relics || []).length} eser`],
    ['atolye', 'zaman-atolyesi', 'Zaman Atölyesi', 'Saatleri kur, çağ atla, zamanı sıfırlayıp daha güçlü dön.', ['#e0a458', '#7a3e1d'], (s) => `Çağ ${s.era + 1} · ${n(s.kr)} Kronon`],
    ['kule', 'kadran-savunmasi', 'Kadran Savunması', 'Kuleleri uzmanlaştır, dalgaları durdur, araştırma aç.', ['#f2c14e', '#23422f'], (s) => `${Object.keys(s.stars || {}).reduce((a, k) => a + s.stars[k], 0)} yıldız · ${n(s.kills || 0)} düşman`],
    ['devre', 'isik-devresi', 'Işık Devresi', 'Kabloları çevir, bütün lambaları yak. Her gün yeni bulmaca.', ['#7df0c8', '#14283a'], (s) => `Bölüm ${s.lv} · ${n(s.stars || 0)} yıldız`],
    ['noel', 'noel-baba', 'Noel Baba Mesaide', 'Hediyeleri bacalara at, teyzelerin terliklerinden kaç.', ['#ff9c8a', '#18243f'], (s) => `Gece ${s.max} · ${n(s.total || 0)} hediye`, '🎅🛷🎁🏠🩴'],
    ['terlik', 'ucan-terlik', 'Uçan Terlik', 'Terliği fırlat, kaçan Rıfkı Amca\'yı yakala.', ['#ffe08a', '#5b3a66'], (s) => `Rekor ${n(s.best || 0)} m · Rıfkı ${s.rif || 0} kez yakalandı`, '👵🩴🐈🧺🏃'],
  ];
  mount.innerHTML = '<div class="hub">' + P.map((p) => { const s = get(p[0]); let t = 'Yeni başla'; try { if (s) t = p[5](s) + ' · Devam et'; } catch (e) {} return `<a href="/oyunlar/${p[1]}/"><canvas width="320" height="120"></canvas><div style="--g2:${p[4][0]}"><b>${p[2]}</b><p>${p[3]}</p><small>${t}</small></div></a>`; }).join('') + '</div>';
  Array.from(mount.querySelectorAll('canvas')).forEach((cv, i) => {
    const c = cv.getContext('2d'), [a, b] = P[i][4], r = rng(i * 77 + 5); c.fillStyle = b; c.fillRect(0, 0, 320, 120); c.fillStyle = c.strokeStyle = a; c.lineCap = 'round';
    if (i === 3) for (let k = 0; k < 7; k++) { const x = 25 + k * 45, y = 30 + r() * 60, R = 14 + r() * 24; c.lineWidth = 3; c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x, y - R * .7); c.lineTo(x, y); c.lineTo(x + R * .5, y + R * .2); c.stroke(); }
    if (i === 2) { for (let y = 1; y < 6; y++) for (let x = 0; x < 16; x++) { const v = r(); c.fillStyle = v > .86 ? a : shade(b, v * .25); c.fillRect(x * 20 + 1, y * 20 + 1, 18, 18); } c.fillStyle = '#0c0a08'; c.fillRect(140, 0, 20, 82); c.fillStyle = '#ffce54'; c.fillRect(143, 62, 14, 16); }
    if (i === 4) { c.strokeStyle = shade(b, .25); c.lineWidth = 20; c.beginPath(); c.moveTo(0, 30); c.lineTo(110, 30); c.lineTo(110, 90); c.lineTo(220, 90); c.lineTo(220, 40); c.lineTo(320, 40); c.stroke(); [[60, 65], [150, 55], [260, 80], [180, 30]].forEach(([x, y]) => { c.fillStyle = a; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y - 10); c.stroke(); }); }
    if (i === 0) { for (let x = 0; x < 16; x++) { const g = 3 + Math.round(Math.sin(x * .7) * .9); for (let y = g; y < 6; y++) { c.fillStyle = y === g ? '#5aa84c' : shade('#8a6242', (r() - .5) * .25); c.fillRect(x * 20, y * 20, 20, 20); } } c.fillStyle = '#7a5230'; c.fillRect(224, 24, 12, 40); c.fillStyle = '#4f9a45'; c.fillRect(204, 4, 52, 28); c.fillStyle = '#fff0a8'; c.fillRect(20, 14, 24, 24); c.fillStyle = '#b98a52'; c.fillRect(90, 24, 60, 40); c.fillStyle = '#a8523f'; c.fillRect(82, 14, 76, 12); c.fillStyle = '#ffe9a0'; c.fillRect(102, 34, 14, 14); }
    if (i === 1) { [[0, 95, 60], [85, 78, 46], [155, 60, 40], [220, 80, 40], [275, 50, 60]].forEach((q) => { c.fillStyle = '#e0568f'; c.fillRect(q[0], q[1], q[2], 40); c.fillStyle = '#fff'; c.fillRect(q[0], q[1], q[2], 6); }); c.fillStyle = '#ffd23f'; [[108, 55], [175, 35], [240, 55]].forEach((q) => { c.beginPath(); c.arc(q[0], q[1], 7, 0, 7); c.fill(); }); c.fillStyle = '#2f9e8f'; c.fillRect(130, 34, 14, 16); c.fillStyle = '#f0c49a'; c.beginPath(); c.arc(137, 27, 8, 0, 7); c.fill(); c.fillStyle = '#f08a2c'; c.fillRect(129, 18, 16, 6); }
    if (P[i][6]) { c.font = '40px serif'; c.textAlign = 'center'; Array.from(P[i][6]).forEach((e, k) => c.fillText(e, 35 + k * 62, 75 + (k % 2) * 18 - 9)); }
    if (i === 5) { c.lineWidth = 5; for (let k = 0; k < 8; k++) { const x = k * 40 + 20, u = r() > .5; c.beginPath(); c.moveTo(x, 60); c.lineTo(x + 40, 60); c.moveTo(x, 60); c.lineTo(x, u ? 25 : 95); c.stroke(); c.beginPath(); c.arc(x, u ? 25 : 95, 9, 0, 7); c.fill(); } }
  });
})();
