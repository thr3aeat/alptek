/* Oyun merkezi */
(function () {
  const { G } = window, { store } = window.AT, n = G.num;
  G.root.style.background = 'none'; G.root.style.border = 0; G.root.style.boxShadow = 'none'; G.root.style.padding = 0;
  const get = (k) => store.get('game:' + k, null);
  const P = [
    ['atolye', 'zaman-atolyesi', 'Zaman Atölyesi', 'Saatleri kur, çağ atla, zamanı sıfırlayıp daha güçlü dön.', ['#e0a458', '#7a3e1d'], (s) => `Çağ ${s.era + 1} · ${n(s.kr)} Kronon`],
    ['maden', 'derin-maden', 'Derin Maden', 'Robotunu geliştir, beş gezegenin çekirdeğine kadar kaz.', ['#5ec8b0', '#3a2618'], (s) => `En derin ${n(s.best || 0)} m · ${(s.relics || []).length} eser`],
    ['kule', 'kadran-savunmasi', 'Kadran Savunması', 'Kuleleri uzmanlaştır, dalgaları durdur, araştırma aç.', ['#f2c14e', '#23422f'], (s) => `${Object.keys(s.stars || {}).reduce((a, k) => a + s.stars[k], 0)} yıldız · ${n(s.kills || 0)} düşman`],
    ['devre', 'isik-devresi', 'Işık Devresi', 'Kabloları çevir, bütün lambaları yak. Her gün yeni bulmaca.', ['#7df0c8', '#14283a'], (s) => `Bölüm ${s.lv} · ${n(s.stars || 0)} yıldız`],
    ['noel', 'noel-baba', 'Noel Baba Mesaide', 'Hediyeleri bacalara at, teyzelerin terliklerinden kaç.', ['#ff9c8a', '#18243f'], (s) => `Gece ${s.max} · ${n(s.total || 0)} hediye`, '🎅🛷🎁🏠🩴'],
    ['terlik', 'ucan-terlik', 'Uçan Terlik', 'Terliği fırlat, kaçan Rıfkı Amca\'yı yakala.', ['#ffe08a', '#5b3a66'], (s) => `Rekor ${n(s.best || 0)} m · Rıfkı ${s.rif || 0} kez yakalandı`, '👵🩴🐈🧺🏃'],
  ];
  G.root.innerHTML = '<div class="hub">' + P.map((p) => { const s = get(p[0]); let t = 'Yeni başla'; try { if (s) t = p[5](s) + ' · Devam et'; } catch (e) {} return `<a href="/oyunlar/${p[1]}/"><canvas width="320" height="120"></canvas><div style="--g2:${p[4][0]}"><b>${p[2]}</b><p>${p[3]}</p><small>${t}</small></div></a>`; }).join('') + '</div>';
  G.$$('canvas', G.root).forEach((cv, i) => {
    const c = cv.getContext('2d'), [a, b] = P[i][4], r = G.rng(i * 77 + 5); c.fillStyle = b; c.fillRect(0, 0, 320, 120); c.fillStyle = c.strokeStyle = a; c.lineCap = 'round';
    if (i === 0) for (let k = 0; k < 7; k++) { const x = 25 + k * 45, y = 30 + r() * 60, R = 14 + r() * 24; c.lineWidth = 3; c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x, y - R * .7); c.lineTo(x, y); c.lineTo(x + R * .5, y + R * .2); c.stroke(); }
    if (i === 1) { for (let y = 1; y < 6; y++) for (let x = 0; x < 16; x++) { const v = r(); c.fillStyle = v > .86 ? a : G.shade(b, v * .25); c.fillRect(x * 20 + 1, y * 20 + 1, 18, 18); } c.fillStyle = '#0c0a08'; c.fillRect(140, 0, 20, 82); c.fillStyle = '#ffce54'; c.fillRect(143, 62, 14, 16); }
    if (i === 2) { c.strokeStyle = G.shade(b, .25); c.lineWidth = 20; c.beginPath(); c.moveTo(0, 30); c.lineTo(110, 30); c.lineTo(110, 90); c.lineTo(220, 90); c.lineTo(220, 40); c.lineTo(320, 40); c.stroke(); [[60, 65], [150, 55], [260, 80], [180, 30]].forEach(([x, y]) => { c.fillStyle = a; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y - 10); c.stroke(); }); }
    if (P[i][6]) { c.font = '40px serif'; c.textAlign = 'center'; Array.from(P[i][6]).forEach((e, k) => c.fillText(e, 35 + k * 62, 75 + (k % 2) * 18 - 9)); }
    if (i === 3) { c.lineWidth = 5; for (let k = 0; k < 8; k++) { const x = k * 40 + 20, u = r() > .5; c.beginPath(); c.moveTo(x, 60); c.lineTo(x + 40, 60); c.moveTo(x, 60); c.lineTo(x, u ? 25 : 95); c.stroke(); c.beginPath(); c.arc(x, u ? 25 : 95, 9, 0, 7); c.fill(); } }
  });
})();
