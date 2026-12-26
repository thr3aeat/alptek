/* Zaman Atölyesi — üretim oyunu */
(function () {
  'use strict';
  const { G } = window, { $, num: n } = G;
  const ERA = [
    ['Kum Çağı', ['#d08b3c', '#f3c67a', '#1c140c']], ['Sarkaç Çağı', ['#a8683a', '#e8b98a', '#1b1210']], ['Buhar Çağı', ['#b4532a', '#f0a060', '#1a100d']], ['Elektrik Çağı', ['#2f7fd0', '#8fd0ff', '#0c1522']],
    ['Kuvars Çağı', ['#1f9d86', '#7ff0d4', '#0a1917']], ['Yörünge Çağı', ['#6a5be0', '#b9b0ff', '#100f22']], ['Tekillik Çağı', ['#c23a86', '#ffa0d2', '#1c0c18']],
  ];
  const ERA_COST = [0, 5e4, 3e7, 2e10, 1.5e13, 1.2e16, 1e19];
  const P = [ // ad, simge, ücret, saniyelik an, çağ
    ['Kum Saati', '⏳', 10, .2, 0], ['Güneş Saati', '🌞', 120, 2, 0], ['Su Saati', '💧', 1600, 17, 0], ['Kule Çanı', '🔔', 22e3, 135, 1], ['Sarkaçlı Saat', '🕰️', 3e5, 1050, 1], ['Buhar Kronografı', '♨️', 45e5, 8600, 2],
    ['Dişli Fabrikası', '🏭', 7e7, 72e3, 2], ['Elektrikli Pano', '💡', 11e8, 62e4, 3], ['Kuvars Laboratuvarı', '🔬', 18e9, 55e5, 4], ['Uydu Ağı', '🛰️', 3e11, 5e7, 5], ['Atom Kulesi', '⚛️', 52e11, 46e7, 5], ['Zaman Geçidi', '🌀', 95e12, 43e8, 6],
  ];
  const MILE = [10, 25, 50, 100, 150, 200, 300, 400, 500, 650, 800, 1000];
  const UP = { // tur içi yükseltmeler
    el: ['Usta Eli', '✋', 'Her dokunuş saniyelik üretimin %1\'ini ekler', 60, 6, 60], yay: ['Çelik Yay', '➰', 'Tam gergin yay bonusu +%50', 400, 11, 12], uzun: ['Uzun Yay', '🧵', 'Yay %25 daha yavaş boşalır', 900, 9, 10],
    disli: ['Hassas Dişli', '⚙️', 'Bütün üretim ×1,5', 2500, 24, 99], catlak: ['Çatlak Pusulası', '🧭', 'Zaman çatlakları %15 daha sık', 6000, 16, 8],
  };
  const TREE = { // kalıcı, Kronon ile
    cirak: ['Çırak', '🧑‍🔧', 'En ucuz saati kendiliğinden satın alır', [4]], miras: ['Miras', '🎁', 'Yeni tura daha çok anla başla', [2, 5, 12, 30, 80, 200]], bekci: ['Gece Bekçisi', '🌙', 'Siz yokken üretim: +4 saat, +%10 verim', [3, 8, 20, 50, 120]],
    pazar: ['Pazarlık', '🤝', 'Saatler %4 ucuz', [3, 6, 12, 24, 48, 96, 190, 380]], ebedi: ['Ebedî Yay', '♾️', 'Yay hiçbir zaman %15 daha aşağı düşmez', [5, 15, 45, 130]], miknatis: ['Çatlak Mıknatısı', '🧲', 'Çatlaklar kendiliğinden toplanır', [40]],
    carkci: ['Usta Çarkçı', '🔩', 'Siparişler +1 çark verir', [8, 25, 75, 225]], hafiza: ['Çağ Hafızası', '📜', 'Tura bir çağ ileriden başla', [25, 90, 320, 1100]], koz: ['Zaman Kozası', '🥚', 'Kronon bonusu +%1', [60, 180, 540, 1600, 5000]],
  };
  const SHOP = { atla: ['Zaman Atlama', '⏩', '1 saatlik üretimi hemen al', () => 8], coskun: ['Coşkun Mesai', '🔥', '10 dakika ×3 üretim', () => 5], damga: ['Usta Damgası', '🏅', 'Kalıcı olarak bütün üretim ×1,15', () => 10 + s.stamp * 6] };

  const YOL = [['Kum Bekçisi', '🧕'], ['Kule Çancısı', '🔔'], ['Buharlı Mucit', '👨‍🔧'], ['Elektrik Kız', '👩‍🔬'], ['Kayıp Şövalye', '🤺'], ['Uzay Kedisi', '🐱‍🚀'], ['Robot Dede', '🤖'], ['Dinozor Saatçi', '🦖'], ['Yarının Çocuğu', '🧒'], ['Zaman Tilkisi', '🦊']], ylv = (i) => Math.floor(Math.sqrt(s.yol[i] || 0)), yT = () => YOL.reduce((a, _, i) => a + ylv(i), 0);
  const fresh = () => ({ t: 0, run: 0, own: P.map(() => 0), up: {}, era: 0, wind: 0 });
  let s = G.load({ ...fresh(), yol: {}, all: 0, kr: 0, krs: 0, tree: {}, gear: 0, gearAll: 0, stamp: 0, clicks: 0, rifts: 0, resets: 0, done: 0, ach: {}, orders: [], boost: [], last: Date.now(), bulk: 1, play: 0 });
  const tr = (k) => s.tree[k] || 0, up = (k) => s.up[k] || 0;
  const body = G.shell(ERA[s.era][1], `<ul><li>Saate dokun: an kazanır, yayı kurarsın. Yay gerginken <b>bütün atölye</b> hızlanır.</li><li>Her saatte 10, 25, 50, 100… adede ulaşınca o saat iki kat üretir.</li><li>Çağ atlamak üretimi üçe katlar ve yeni saatler açar.</li><li>Siparişler çark verir; çarklar tur sıfırlansa da kalır.</li><li>Üretim 1 Mr anı geçince zamanı sıfırlayıp Kronon alabilirsin. Kronon kalıcı bonustur.</li></ul>`);
  body.innerHTML = `<div class="at-grid"><div class="at-left" id="left"><div class="g-big" id="tot"></div><div class="g-note" id="rate" style="margin:0 0 8px"></div>
    <button class="at-clock" id="clk" aria-label="Saati kur"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="92" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="12"/><circle id="ring" cx="100" cy="100" r="92" fill="none" stroke="var(--g1)" stroke-width="12" stroke-dasharray="578" stroke-dashoffset="578" transform="rotate(-90 100 100)"/><circle cx="100" cy="100" r="78" fill="var(--g2)" opacity=".16"/><g id="tk" stroke="var(--g2)" stroke-width="3"></g><g stroke="#fff" stroke-linecap="round"><line id="ah" x1="100" y1="100" x2="100" y2="58" stroke-width="7"/><line id="am" x1="100" y1="100" x2="100" y2="38" stroke-width="5"/></g><line id="as" x1="100" y1="112" x2="100" y2="32" stroke="var(--g2)" stroke-width="2"/><circle cx="100" cy="100" r="6" fill="var(--g2)"/></svg></button>
    <div class="g-note" id="wind"></div><div class="at-boost" id="bst"></div><button class="btn primary at-era" id="era"></button></div><div class="at-panel"><div class="g-tabs" id="tabs"></div><div id="panel"></div></div></div>`;
  let tk = ''; for (let i = 0; i < 12; i++) tk += `<line x1="100" y1="26" x2="100" y2="34" transform="rotate(${i * 30} 100 100)"/>`; $('#tk').innerHTML = tk;

  /* ---------- Hesap ---------- */
  const krBonus = () => .04 + .01 * tr('koz');
  const achN = () => Object.keys(s.ach).length;
  const windMul = () => 1 + s.wind * (1 + .5 * up('yay'));
  const boostMul = () => s.boost.reduce((a, b) => a * b.m, 1);
  const global = () => Math.pow(3, s.era) * Math.pow(1.5, up('disli')) * (1 + s.kr * krBonus()) * (1 + achN() * .03) * (1 + yT() * .06) * Math.pow(1.15, s.stamp);
  const miles = (i) => MILE.filter((m) => s.own[i] >= m).length;
  const one = (i) => P[i][3] * Math.pow(2, miles(i));
  let cache = 0;
  const recalc = () => { let r = 0; for (let i = 0; i < P.length; i++) if (s.own[i]) r += one(i) * s.own[i]; cache = r * global(); };
  const rate = () => cache * windMul() * boostMul();
  const click = () => Math.max(1, global() * .5) + cache * (.02 + .01 * up('el'));
  const cost = (i, k) => { const b = P[i][2] * Math.pow(1 - .04, tr('pazar')) * Math.pow(1.14, s.own[i]); return b * (Math.pow(1.14, k) - 1) / .14; };
  const most = (i) => Math.max(0, Math.floor(Math.log(s.t * .14 / cost(i, 1) + 1) / Math.log(1.14) + 1e-9));
  const qty = (i) => (s.bulk === 'max' ? Math.max(1, most(i)) : s.bulk);
  const upCost = (k) => UP[k][3] * Math.pow(UP[k][4], up(k));
  const krGain = () => (s.run < 1e9 ? 0 : Math.floor(8 * Math.pow(s.run / 1e9, .3)));
  const add = (x) => { s.t += x; s.run += x; s.all += x; };

  /* ---------- Siparişler ---------- */
  function newOrder() {
    const r = Math.random(), openN = P.filter((p) => p[4] <= s.era).length, i = Math.floor(Math.random() * openN);
    if (r < .4) { const g = s.own[i] + 5 + Math.floor(Math.random() * 3) * 5; return { k: 'own', i, g, t: `${P[i][0]} sayısını ${g} yap`, w: 2 }; }
    if (r < .6) { const g = 60 + Math.floor(Math.random() * 5) * 20; return { k: 'clk', b: s.clicks, g, t: `Saati ${g} kez kur`, w: 1 }; }
    if (r < .85) { const g = Math.max(200, cache * (240 + Math.random() * 600)); return { k: 'make', b: s.all, g, t: `${n(g)} an üret`, w: 2 }; }
    return { k: 'rift', b: s.rifts, g: 2, t: '2 zaman çatlağı yakala', w: 3 };
  }
  const prog = (o) => (o.k === 'own' ? s.own[o.i] : o.k === 'clk' ? s.clicks - o.b : o.k === 'make' ? s.all - o.b : s.rifts - o.b);
  while (s.orders.length < 3) s.orders.push(newOrder());

  /* ---------- Başarımlar ---------- */
  const ACH = [];
  P.forEach((p, i) => [1, 50, 150, 300].forEach((q) => ACH.push([`o${i}_${q}`, `${p[0]} × ${q}`, () => s.own[i] >= q])));
  for (let e = 4; e <= 40; e += 3) ACH.push(['t' + e, `Toplam ${n(Math.pow(10, e))} an`, () => s.all >= Math.pow(10, e)]);
  [100, 1000, 5000, 20000].forEach((q) => ACH.push(['c' + q, `${n(q)} dokunuş`, () => s.clicks >= q]));
  [1, 20, 100, 400].forEach((q) => ACH.push(['r' + q, `${q} çatlak`, () => s.rifts >= q]));
  [1, 5, 20, 60].forEach((q) => ACH.push(['z' + q, `${q} kez sıfırlama`, () => s.resets >= q]));
  [5, 25, 100, 400].forEach((q) => ACH.push(['s' + q, `${q} sipariş`, () => s.done >= q]));
  ERA.forEach((e, i) => i && ACH.push(['e' + i, e[0], () => s.era >= i]));

  /* ---------- Arayüz ---------- */
  const TABS = [['saat', 'Saatler'], ['up', 'Yükseltme'], ['ord', 'Siparişler'], ['kr', 'Kronon'], ['yol', 'Yolcular'], ['ach', 'Başarımlar']];
  let tab = 'saat';
  const item = (a, i, b, c, e, x = '') => `<button class="g-item" data-act="${a}"${x}><i>${i}</i><span><b>${b}</b><small>${c}</small></span><em>${e}</em></button>`;
  function render() {
    $('#tabs').innerHTML = TABS.map(([k, t]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${t}${k === 'ord' && s.orders.some((o) => prog(o) >= o.g) ? ' •' : ''}${k === 'kr' && krGain() > Math.max(5, s.kr * .3) ? ' •' : ''}</button>`).join('');
    const el = $('#panel'); let h = '';
    if (tab === 'saat') {
      h = `<div class="g-seg">${[1, 10, 100, 'max'].map((b) => `<button data-act="bulk:${b}" class="${s.bulk === b ? 'on' : ''}">${b === 'max' ? 'En çok' : '×' + b}</button>`).join('')}</div><div class="g-grid">` + P.map((p, i) => {
        if (p[4] > s.era) return p[4] === s.era + 1 ? `<div class="g-item" style="opacity:.45"><i>🔒</i><span><b>${p[0]}</b><small>${ERA[p[4]][0]} ile açılır</small></span></div>` : '';
        const nx = MILE.find((m) => m > s.own[i]); return item('buy:' + i, p[1], `${p[0]} · ${s.own[i]}`, `Tanesi ${n(one(i) * global())}/sn${nx ? ` · ${nx} olunca ×2` : ''}`, '', ` data-c="${i}"`);
      }).join('') + '</div>';
    } else if (tab === 'up') {
      h = '<div class="g-grid">' + Object.keys(UP).map((k) => { const u = UP[k], m = up(k) >= u[5]; return item('up:' + k, u[1], `${u[0]} · ${up(k)}`, u[2], m ? 'Tamam' : n(upCost(k)), m ? ' disabled' : ` data-u="${k}"`); }).join('') + `</div><p class="g-note">Çark dükkânı: ${s.gear} çark. Siparişlerden kazanılır, sıfırlamada kaybolmaz.</p><div class="g-grid">` + Object.keys(SHOP).map((k) => { const c = SHOP[k][3](); return item('shop:' + k, SHOP[k][1], SHOP[k][0] + (k === 'damga' ? ' · ' + s.stamp : ''), SHOP[k][2], c + ' 🔩', s.gear < c ? ' disabled' : ''); }).join('') + '</div>';
    } else if (tab === 'ord') {
      h = `<p class="g-note">${s.gear} çark · ${s.done} sipariş tamamlandı</p><div class="g-grid">` + s.orders.map((o, i) => { const p = Math.min(o.g, prog(o)), ok = p >= o.g; return `<button class="g-item${ok ? ' on' : ''}" data-act="ord:${i}"><i>📦</i><span><b>${o.t}</b><small data-o="${i}">${n(p)} / ${n(o.g)}</small></span><em>${ok ? 'Teslim et<br>' : ''}+${o.w + tr('carkci')} 🔩</em></button>`; }).join('') + '</div><p class="g-note">Tamamlanmamış siparişe dokununca 1 çark karşılığında değiştirilir.</p>';
    } else if (tab === 'kr') {
      const g = krGain(), free = s.kr - s.krs;
      h = `<p class="g-note">Toplam <b>${n(s.kr)}</b> Kronon, üretime +%${n(s.kr * krBonus() * 100)}. Harcanabilir: <b>${n(free)}</b> (harcamak bonusu düşürmez).</p><button class="btn primary" data-act="reset"${g ? '' : ' disabled'}>${g ? `Zamanı sıfırla: +${n(g)} Kronon` : `Bu turda ${n(1e9)} an gerekli (${n(s.run)})`}</button><div class="g-grid" style="margin-top:12px">` + Object.keys(TREE).map((k) => { const t = TREE[k], l = tr(k), c = t[3][l]; return item('tree:' + k, t[1], `${t[0]} · ${l}/${t[3].length}`, t[2], c == null ? 'Tamam' : n(c), c == null || c > free ? ' disabled' : ''); }).join('') + '</div>';
    } else if (tab === 'yol') { h = `<p class="g-note">Zaman çatlaklarından yolcu kartı çıkar. Aynı kart biriktikçe yolcu seviye atlar. Toplam ${yT()} seviye: üretim +%${yT() * 6}</p><div class="g-grid">` + YOL.map((q, i) => { const c = s.yol[i] || 0, v = ylv(i); return `<div class="g-item${v ? ' on' : ''}"${v ? '' : ' style="opacity:.55"'}><i>${v ? q[1] : '❔'}</i><span><b>${v ? q[0] : 'Bilinmeyen yolcu'} · ${v}</b><small>${c} / ${(v + 1) * (v + 1)} kart</small></span><em>+%${v * 6}</em></div>`; }).join('') + '</div>';
    } else h = `<p class="g-note">${achN()} / ${ACH.length} başarım · her biri +%3 üretim</p><div class="g-grid">` + ACH.map((a) => `<div class="g-item${s.ach[a[0]] ? ' on' : ''}" style="min-height:44px${s.ach[a[0]] ? '' : ';opacity:.5'}"><i>${s.ach[a[0]] ? '🏆' : '▫️'}</i><span><b>${a[1]}</b></span></div>`).join('') + '</div>';
    el.innerHTML = h; live();
  }
  const set = (e, v) => { if (e && e._v !== v) { e._v = v; e.textContent = v; } };
  function live() {
    set($('#tot'), n(s.t) + ' an'); set($('#rate'), `${n(rate())}/sn · dokunuş ${n(click())}`);
    $('#ring').setAttribute('stroke-dashoffset', 578 * (1 - s.wind)); set($('#wind'), `Yay %${Math.round(s.wind * 100)} gergin · üretim ×${windMul().toFixed(2).replace('.', ',')}`);
    set($('#bst'), s.boost.map((b) => `×${b.m} ${G.mmss(b.s)}`).join('  '));
    const e = $('#era'), nx = ERA_COST[s.era + 1]; e.hidden = nx == null; if (nx != null) { set(e, `${ERA[s.era + 1][0]}: ${n(nx)} an`); e.disabled = s.t < nx; }
    G.$$('[data-c]').forEach((b) => { const i = +b.dataset.c, k = qty(i), c = cost(i, k); b.disabled = s.t < c; set(b.lastChild, (k > 1 ? `×${k} ` : '') + n(c)); });
    G.$$('[data-u]').forEach((b) => { b.disabled = s.t < upCost(b.dataset.u); });
    G.$$('[data-o]').forEach((b) => { const o = s.orders[b.dataset.o]; if (!o) return; const p = prog(o); set(b, `${n(Math.min(o.g, p))} / ${n(o.g)}`); if (p >= o.g && !b.closest('.on')) render(); });
    const d = new Date(Date.now() + 108e5), S = d.getUTCSeconds(), M = d.getUTCMinutes(); const rot = (q, a) => $(q).setAttribute('transform', `rotate(${a} 100 100)`); rot('#as', S * 6); rot('#am', M * 6 + S / 10); rot('#ah', d.getUTCHours() % 12 * 30 + M / 2);
    G.hud([['k', 'Kronon', n(s.kr)], ['g', 'Çark', n(s.gear)], ['e', 'Çağ', ERA[s.era][0]]]);
  }
  function buy(i, k) { const c = cost(i, k); if (k < 1 || s.t < c || P[i][4] > s.era) return false; const m = miles(i); s.t -= c; s.own[i] += k; recalc(); if (miles(i) > m) { G.toast(`${P[i][0]}: üretim ikiye katlandı`); G.sfx('up'); } return true; }
  function act(v) {
    const [a, x] = v.split(':');
    if (a === 'bulk') s.bulk = x === 'max' ? 'max' : +x;
    if (a === 'buy') { if (buy(+x, qty(+x))) G.sfx('tap'); }
    if (a === 'up') { const c = upCost(x); if (s.t >= c && up(x) < UP[x][5]) { s.t -= c; s.up[x] = up(x) + 1; G.sfx('ok'); } }
    if (a === 'shop') { const c = SHOP[x][3](); if (s.gear >= c) { s.gear -= c; G.sfx('ok'); if (x === 'atla') add(cache * 3600); if (x === 'coskun') boost(3, 600); if (x === 'damga') s.stamp++; } }
    if (a === 'ord') { const o = s.orders[x]; if (prog(o) >= o.g) { const w = o.w + tr('carkci'); s.gear += w; s.gearAll += w; s.done++; G.xp(5); s.orders[x] = newOrder(); G.sfx('coin'); } else if (s.gear >= 1) { s.gear--; s.orders[x] = newOrder(); } else G.toast('Değiştirmek için 1 çark gerekli'); }
    if (a === 'tree') { const c = TREE[x][3][tr(x)]; if (c != null && s.kr - s.krs >= c) { s.krs += c; s.tree[x] = tr(x) + 1; G.sfx('up'); } }
    if (a === 'reset') return G.ask(`Saatler, yükseltmeler ve çağ sıfırlanır; <b>${n(krGain())} Kronon</b> alırsın. Çark, başarım ve kalıcı geliştirmeler kalır.`, 'Sıfırla', reset);
    recalc(); render();
  }
  const boost = (m, sec) => { const b = s.boost.find((q) => q.m === m); if (b) b.s += sec; else s.boost.push({ m, s: sec }); };
  function reset() { const g = krGain(); s.kr += g; s.resets++; G.xp(30); Object.assign(s, fresh()); s.era = Math.min(ERA.length - 1, tr('hafiza')); s.t = tr('miras') ? 100 * Math.pow(30, tr('miras')) : 0; s.boost = []; s.orders = [newOrder(), newOrder(), newOrder()]; recalc(); G.theme(ERA[s.era][1]); G.sfx('win'); G.toast(`+${n(g)} Kronon`); render(); G.save(); }

  body.addEventListener('click', (e) => { const t = e.target.closest('[data-t]'); if (t) { tab = t.dataset.t; render(); return; } const b = e.target.closest('[data-act]'); if (b && !b.disabled) act(b.dataset.act); });
  $('#clk').addEventListener('click', () => { add(click() * boostMul()); s.clicks++; s.wind = Math.min(1, s.wind + .045); G.sfx('tap'); live(); });
  $('#era').addEventListener('click', () => { const c = ERA_COST[s.era + 1]; if (s.t < c) return; s.t -= c; s.era++; G.xp(20); recalc(); G.theme(ERA[s.era][1]); G.sfx('win'); G.toast(`${ERA[s.era][0]} başladı: üretim ×3`); render(); });

  /* ---------- Zaman çatlağı ---------- */
  let riftIn = 45, riftEl = null, riftT = 0;
  function card() { const i = Math.floor(Math.random() * YOL.length), v = ylv(i); s.yol[i] = (s.yol[i] || 0) + 1; recalc(); if (ylv(i) > v) G.toast(`Yolcu: ${YOL[i][0]} ${ylv(i)}. seviye!`); return YOL[i][0]; }
  function takeRift() {
    if (!riftEl) return; riftEl.remove(); riftEl = null; s.rifts++; card(); G.xp(3); G.sfx('coin'); const r = Math.random();
    if (r < .35) { boost(6, 20); G.toast('Hızlı akış: 20 sn ×6'); } else if (r < .7) { const x = Math.max(50, cache * 600); add(x); G.toast(`Kayıp anlar: +${n(x)}`); } else if (r < .88) { s.wind = 1; boost(2, 60); G.toast('Yay tam kuruldu, 60 sn ×2'); } else { s.gear += 2; G.toast('+2 çark'); }
  }
  function showRift() { riftEl = document.createElement('button'); riftEl.className = 'at-rift'; riftEl.textContent = '🌀'; riftEl.setAttribute('aria-label', 'Zaman çatlağı'); riftEl.style.left = 5 + Math.random() * 70 + '%'; riftEl.style.top = 15 + Math.random() * 55 + '%'; riftEl.onclick = takeRift; $('#left').appendChild(riftEl); riftT = 13; }

  /* ---------- Zaman ---------- */
  recalc();
  const away = Math.max(0, (Date.now() - s.last) / 1000);
  function offline(sec) { const cap = (8 + 4 * tr('bekci')) * 3600, eff = .5 + .1 * tr('bekci'), t = Math.min(sec, cap), x = cache * t * eff; if (x > 0) { add(x); G.modal('Atölye çalışmaya devam etti', `<p>${G.time(sec)} yoktun. ${sec > cap ? `Bekçi en çok ${G.time(cap)} çalışır. ` : ''}Verim %${Math.round(eff * 100)}.</p><div class="g-big">+${n(x)} an</div>`, [{ t: 'Topla', p: 1 }]); } }
  if (away > 60) offline(away);
  let last = Date.now(), slow = 0;
  setInterval(() => {
    const now = Date.now(); let dt = (now - last) / 1000; last = now; s.last = now; if (dt <= 0) return;
    if (dt > 120) { offline(dt); live(); return; } // bilgisayar uykudan döndü
    s.play += dt; add(rate() * dt);
    s.wind = Math.max(Math.min(.6, .15 * tr('ebedi')), s.wind - dt / (22 * Math.pow(1.25, up('uzun'))));
    if (s.boost.length) { s.boost.forEach((b) => (b.s -= dt)); s.boost = s.boost.filter((b) => b.s > 0); }
    if (riftEl) { riftT -= dt; if (tr('miknatis') && riftT < 11) takeRift(); else if (riftT <= 0) { riftEl.remove(); riftEl = null; } } else if ((riftIn -= dt) <= 0) { showRift(); riftIn = (70 + Math.random() * 70) * Math.pow(.85, up('catlak')); }
    slow += dt;
    if (slow > 2) {
      slow = 0;
      if (tr('cirak')) { let bi = -1, bc = Infinity; P.forEach((p, i) => { if (p[4] <= s.era) { const c = cost(i, 1); if (c < bc) { bc = c; bi = i; } } }); if (bi >= 0 && buy(bi, 1) && tab === 'saat') render(); }
      let got = ''; ACH.forEach((a) => { if (!s.ach[a[0]] && a[2]()) { s.ach[a[0]] = 1; got = a[1]; } }); if (got) { recalc(); G.toast('🏆 ' + got); if (tab === 'ach') render(); }
    }
    if (!document.hidden) live();
  }, 200);
  G.gift = (l) => { const c = [card(), card()], x = Math.max(200, cache * 900 * (1 + l * .03)); add(x); render(); return `+${n(x)} an ve 2 yolcu kartı: ${c.join(', ')}`; };
  G.autosave(() => s); render();
  G._t = { s, act, add, recalc, render };
})();
