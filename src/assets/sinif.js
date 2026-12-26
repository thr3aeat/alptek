/* Alp Tek — sınıf araçları: ders zili, kura çarkı, takım kurucu, skor tablosu, çizim tahtası */
(function () {
  const { $, $$, store, pad, Sync, beep, toast, copy, audio } = window.AT, page = document.body.dataset.page;
  const esc = (s) => String(s).replace(/[&<>"]/g, (q) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
  const rnd = (n) => { const m = Math.floor(4294967296 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= m); return a[0] % n; };
  const mixUp = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const COL = ['#ffd54a', '#ff7a59', '#59b8e8', '#7ccb6a', '#f59ac0', '#b79bf0', '#f2a33a', '#5fd0b8'];
  // Öğrenci listesi: kura ve takım sayfaları aynı listeyi kullanır
  function names(cb) {
    const t = $('#names'), read = () => t.value.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean).slice(0, 60);
    t.value = store.get('sinif', []).join('\n'); const up = () => { store.set('sinif', read()); $('#nameN').textContent = read().length + ' kişi'; cb(read()); };
    t.addEventListener('input', up); $('#numBtn').addEventListener('click', () => { const v = prompt('Kaç kişi? Listeye 1\'den bu sayıya kadar numara yazılır.', '30'), n = Math.min(60, Math.max(0, parseInt(v, 10) || 0)); if (n) { t.value = Array.from({ length: n }, (_, i) => i + 1).join('\n'); up(); } }); up(); return read;
  }

  function zil() {
    const D = { bas: '08:30', ders: 40, ara: 10, say: 8, ogle: 4, osure: 45, ses: true }, s = Object.assign({}, D, store.get('zil', {}));
    const f = $('#zilForm'); ['bas', 'ders', 'ara', 'say', 'ogle', 'osure'].forEach((k) => { f.elements[k].value = s[k]; }); f.elements.ses.checked = s.ses;
    let plan = [], last = null;
    const build = () => { const [h, m] = s.bas.split(':').map(Number); let t = h * 3600 + m * 60; plan = []; for (let i = 1; i <= s.say; i++) { plan.push({ n: i + '. ders', a: t, b: t += s.ders * 60, d: 1 }); if (i < s.say) { const o = i === +s.ogle; plan.push({ n: o ? 'Öğle arası' : 'Teneffüs', a: t, b: t += (o ? s.osure : s.ara) * 60 }); } } const all = plan[plan.length - 1].b - plan[0].a; $('#zilBar').innerHTML = plan.map((p) => `<i class="${p.d ? 'd' : ''}" style="flex:${(p.b - p.a) / all}" title="${p.n}">${p.d ? parseInt(p.n, 10) : ''}</i>`).join(''); $('#zilList').innerHTML = plan.map((p) => `<li class="${p.d ? 'd' : ''}"><b>${p.n}</b><span>${hm(p.a)} – ${hm(p.b)}</span></li>`).join(''); };
    const hm = (t) => pad(t / 3600 % 24) + ':' + pad(t % 3600 / 60);
    f.addEventListener('input', () => { ['ders', 'ara', 'say', 'ogle', 'osure'].forEach((k) => { const e = f.elements[k], v = +e.value; if (e.value !== '' && v >= +e.min && v <= +e.max) s[k] = v; }); if (f.elements.bas.value) s.bas = f.elements.bas.value; s.ses = f.elements.ses.checked; if (s.ses) audio(); store.set('zil', s); last = null; build(); tick(); });
    function tick() {
      const d = new Date(Sync.now() + 108e5), wd = d.getUTCDay(), t = d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds(), off = wd === 0 || wd === 6, i = off ? -1 : plan.findIndex((p) => t >= p.a && t < p.b), p = plan[i], end = plan[plan.length - 1].b;
      let w = '', v = '', sub = '', to = 0;
      if (off) { w = 'Hafta sonu'; v = 'Ders yok'; sub = `Pazartesi ilk zil ${s.bas}`; }
      else if (t < plan[0].a) { w = 'İlk derse'; to = plan[0].a - t; }
      else if (t >= end) { w = 'Bugünlük bitti'; v = 'Okul dağıldı'; sub = `Son zil ${hm(end)}`; }
      else { to = p.b - t; w = p.d ? (i === plan.length - 1 ? 'Çıkışa' : plan[i + 1].n === 'Öğle arası' ? 'Öğle arasına' : 'Teneffüse') : 'Derse'; sub = p.d ? `Şu an ${p.n}` : `Şu an ${p.n.toLocaleLowerCase('tr')}, sırada ${plan[i + 1].n}`; }
      if (to) v = to >= 3600 ? `${Math.floor(to / 3600)}:${pad(to % 3600 / 60)}:${pad(to % 60)}` : `${pad(to / 60)}:${pad(to % 60)}`;
      $('#zilW').textContent = w; $('#zilV').textContent = v; $('#zilS').textContent = sub; $('#zil').classList.toggle('ara', !!p && !p.d); $('#zil').classList.toggle('uzun', !to);
      const now = off ? 1 : Math.max(0, Math.min(1, (t - plan[0].a) / (end - plan[0].a))); $('#zilNow').style.left = now * 100 + '%'; $('#zilNow').hidden = off; $$('#zilList li').forEach((e, k) => e.classList.toggle('on', k === i));
      if (last !== null && last !== i && s.ses && !off) { beep('bell', .6); setTimeout(() => beep('bell', .6), 900); setTimeout(() => beep('bell', .6), 1800); } last = i;
    }
    build(); tick(); setInterval(tick, 500); window.__zil = { plan: () => plan };
  }

  function kura() {
    const cv = $('#cark'), c = cv.getContext('2d'), R = 400; let list = [], out = [], rot = 0, spin = false, hold = '';
    const left = () => list.filter((n, i) => out.indexOf(i + '|' + n) < 0), keyOf = (n) => { for (let i = 0; i < list.length; i++) if (list[i] === n && out.indexOf(i + '|' + n) < 0) return i + '|' + n; };
    const shown = () => list.filter((n, i) => { const q = i + '|' + n; return q === hold || out.indexOf(q) < 0; }), draw = () => { const L = shown(), n = L.length; c.clearRect(0, 0, 800, 800); c.save(); c.translate(R, R); if (!n) { c.fillStyle = 'rgba(128,140,134,.25)'; c.beginPath(); c.arc(0, 0, 390, 0, 7); c.fill(); } for (let i = 0; i < n; i++) { const a = rot + i / n * 6.28319, z = rot + (i + 1) / n * 6.28319; c.fillStyle = COL[n % 8 === 1 && i === n - 1 && n > 1 ? 3 : i % 8]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 390, a, z); c.fill(); c.save(); c.rotate((a + z) / 2); c.fillStyle = '#17231d'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.font = `800 ${Math.max(15, Math.min(46, 900 / n))}px 'Sofia Sans',Arial,sans-serif`; let t = L[i]; if (t.length > 14) t = t.slice(0, 13) + '…'; c.fillText(t, 372, 0); c.restore(); } c.fillStyle = '#17231d'; c.beginPath(); c.arc(0, 0, 46, 0, 7); c.fill(); c.restore(); };
    const info = () => { const p = out.map((q) => q.slice(q.indexOf('|') + 1)); $('#cikan').innerHTML = p.length ? p.map((q) => `<li>${esc(q)}</li>`).join('') : '<li class="bos">Henüz kimse seçilmedi</li>'; $('#cevir').disabled = spin || left().length < 1; };
    names((l) => { list = l; out = out.filter((q) => l[+q.split('|')[0]] === q.slice(q.indexOf('|') + 1)); draw(); info(); if (!l.length) $('#secilen').textContent = 'Önce listeyi doldur'; else if (!spin) $('#secilen').textContent = 'Çarkı çevir'; });
    const go = () => {
      if (!spin) hold = ''; const L = left(); if (spin || !L.length) return; spin = true; info(); const w = rnd(L.length), n = L.length, tau = 6.28319, target = -Math.PI / 2 - (w + .15 + rnd(700) / 1000) / n * tau, from = rot % tau, to = target - Math.ceil((target - from) / tau) * tau + tau * (window.AT.LITE() ? 4 : 6), t0 = performance.now(), T = 4200; let tk = 0; $('#secilen').textContent = '…';
      requestAnimationFrame(function f(t) { const q = Math.min(1, Math.max(0, (t - t0) / T)), e = 1 - Math.pow(1 - q, 3.4); rot = from + (to - from) * e; draw(); const s = Math.floor(rot / tau * n); if (s !== tk) { tk = s; tik(); } if (q < 1) return requestAnimationFrame(f); spin = false; const k = L[w]; $('#secilen').textContent = k; beep('soft', .4); if ($('#tekrar').checked) { const id = keyOf(k); hold = id; out.push(id); } info(); });
    };
    const tik = () => { try { const a = audio(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = 900; g.gain.setValueAtTime(.06, a.currentTime); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + .03); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + .04); } catch (e) {} };
    $('#cevir').addEventListener('click', go); cv.addEventListener('click', go); $('#bastan').addEventListener('click', () => { if (spin) return; out = []; hold = ''; draw(); info(); $('#secilen').textContent = 'Çarkı çevir'; }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw); window.__kura = { go, left };
  }

  function takim() {
    let list = [], k = store.get('takimN', 2), T = []; const AD = ['Sarı', 'Turuncu', 'Mavi', 'Yeşil', 'Pembe', 'Mor', 'Kehribar', 'Turkuaz'];
    const show = () => { $('#tkN').textContent = k + ' takım'; $('#tkOut').innerHTML = T.map((t, i) => `<div style="background:${COL[i]}"><h3>${AD[i]} <small>${t.length}</small></h3><ol>${t.map((n) => `<li>${esc(n)}</li>`).join('')}</ol></div>`).join(''); $('#tkCopy').disabled = $('#tkSkor').disabled = !T.length; };
    names((l) => { list = l; });
    const make = () => { if (list.length < k) return toast(`En az ${k} isim yaz`); T = Array.from({ length: k }, () => []); mixUp(list).forEach((n, i) => T[i % k].push(n)); show(); beep('soft', .25); };
    $('#tkEksi').addEventListener('click', () => { k = Math.max(2, k - 1); store.set('takimN', k); T = []; show(); }); $('#tkArti').addEventListener('click', () => { k = Math.min(8, k + 1); store.set('takimN', k); T = []; show(); });
    $('#tkYap').addEventListener('click', make); $('#tkCopy').addEventListener('click', () => copy(T.map((t, i) => `${AD[i]}: ${t.join(', ')}`).join('\n')));
    $('#tkSkor').addEventListener('click', () => { store.set('skor', T.slice(0, 6).map((t, i) => ({ n: AD[i], p: 0, c: i }))); location.href = '/skor-tablosu/'; }); show(); window.__takim = { get: () => T };
  }

  function skor() {
    let S = store.get('skor', null), undo = []; if (!S || !S.length) S = [{ n: 'Sarı', p: 0, c: 0 }, { n: 'Mavi', p: 0, c: 2 }];
    const keep = () => store.set('skor', S), snap = () => { undo.push(JSON.stringify(S)); if (undo.length > 60) undo.shift(); };
    const show = () => { const mx = Math.max.apply(null, S.map((t) => t.p)); $('#skor').className = 'sk sk-' + S.length; $('#skor').innerHTML = S.map((t, i) => `<div style="background:${COL[t.c]}" class="${mx > 0 && t.p === mx ? 'on' : ''}"><input value="${esc(t.n)}" data-n="${i}" maxlength="16" aria-label="Takım adı"><button class="sk-p" data-i="${i}" data-v="1" aria-label="${esc(t.n)} bir puan ekle">${t.p}</button><p><button data-i="${i}" data-v="-1">−1</button><button data-i="${i}" data-v="5">+5</button><button data-i="${i}" data-v="10">+10</button></p></div>`).join(''); $('#skGeri').disabled = !undo.length; $('#skCik').disabled = S.length < 3; $('#skEkle').disabled = S.length > 5; };
    $('#skor').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; snap(); S[+b.dataset.i].p += +b.dataset.v; keep(); show(); beep('soft', .12); });
    $('#skor').addEventListener('input', (e) => { const n = e.target.dataset.n; if (n != null) { S[+n].n = e.target.value; keep(); } });
    $('#skEkle').addEventListener('click', () => { snap(); const f = [0, 2, 3, 4, 1, 5, 6, 7].find((c) => !S.some((t) => t.c === c)); S.push({ n: ['Sarı', 'Turuncu', 'Mavi', 'Yeşil', 'Pembe', 'Mor', 'Kehribar', 'Turkuaz'][f], p: 0, c: f }); keep(); show(); });
    $('#skCik').addEventListener('click', () => { snap(); S.pop(); keep(); show(); }); $('#skSifir').addEventListener('click', () => { snap(); S.forEach((t) => { t.p = 0; }); keep(); show(); toast('Puanlar sıfırlandı, geri alabilirsin'); }); $('#skGeri').addEventListener('click', () => { if (undo.length) { S = JSON.parse(undo.pop()); keep(); show(); } }); show();
  }

  function tahta() {
    const box = $('#thBox'), cv = $('#thCv'), c = cv.getContext('2d'), base = document.createElement('canvas'), g = base.getContext('2d');
    const saved = store.get('tahta', null); let L = (saved && saved.L) || [], redo = [], bgk = (saved && saved.bg) || 'yesil', col = '#fffdf0', w = 6, er = false, W = 0, H = 0, live = {};
    const BG = { yesil: ['#1f4a3a', 'rgba(255,255,255,.1)'], beyaz: ['#fbfcfa', 'rgba(30,80,140,.18)'] }, PAT = store.get('tahtaP', 'bos'); let pat = PAT;
    const seg = (x, s, a, d) => { x.strokeStyle = s.e ? BG[bgk][0] : s.c; x.lineWidth = s.w * W / 1000; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(a[0] * W, a[1] * W); x.lineTo(d[0] * W + .01, d[1] * W); x.stroke(); };
    // Desen ayrı katmanda: silgi çizgileri silmesin diye çizimler saydam katmanda tutulur
    const grid = () => { const s = W / 26; c.fillStyle = BG[bgk][0]; c.fillRect(0, 0, W, H); c.strokeStyle = c.fillStyle = BG[bgk][1]; c.lineWidth = 1; c.beginPath(); if (pat === 'kare') for (let x = s; x < W; x += s) { c.moveTo(x, 0); c.lineTo(x, H); } if (pat === 'kare' || pat === 'cizgi') for (let y = s; y < H; y += pat === 'kare' ? s : s * 1.6) { c.moveTo(0, y); c.lineTo(W, y); } if (pat === 'nota') for (let y = s * 1.5; y < H - s * 2; y += s * 4.4) for (let i = 0; i < 5; i++) { c.moveTo(0, y + i * s * .5); c.lineTo(W, y + i * s * .5); } c.stroke(); if (pat === 'eksen') { c.lineWidth = 3; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke(); c.fillStyle = BG[bgk][1]; for (let x = W / 2 % s; x < W; x += s) c.fillRect(x - 1, H / 2 - 6, 2, 12); for (let y = H / 2 % s; y < H; y += s) c.fillRect(W / 2 - 6, y - 1, 12, 2); } };
    const stroke = (x, s, i) => { x.globalCompositeOperation = s.e ? 'destination-out' : 'source-over'; seg(x, s, s.p[Math.max(0, i - 1)], s.p[i]); x.globalCompositeOperation = 'source-over'; };
    const comp = () => { grid(); c.drawImage(base, 0, 0); }, all = () => { g.clearRect(0, 0, W, H); L.forEach((s) => s.p.forEach((_, i) => stroke(g, s, i))); comp(); };
    const size = () => { const r = box.getBoundingClientRect(), q = Math.min(window.devicePixelRatio || 1, window.AT.LITE() ? 1 : 2); if (!r.width) return; W = cv.width = base.width = Math.round(r.width * q); H = cv.height = base.height = Math.round(r.height * q); all(); };
    let t, need = false; const keep = () => { clearTimeout(t); t = setTimeout(() => { try { const j = JSON.stringify({ L, bg: bgk }); if (j.length < 15e5) localStorage.setItem('at:tahta', j); } catch (e) {} }, 500); };
    const pt = (e) => { const r = cv.getBoundingClientRect(); return [+((e.clientX - r.left) / r.width).toFixed(4), +((e.clientY - r.top) / r.width).toFixed(4)]; };
    const flush = () => { need = false; comp(); }, ask = () => { if (!need) { need = true; requestAnimationFrame(flush); } };
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} const s = { c: col, w: er ? w * 5 : w, p: [pt(e)] }; if (er) s.e = 1; live[e.pointerId] = s; L.push(s); redo = []; stroke(g, s, 0); ask(); btns(); });
    cv.addEventListener('pointermove', (e) => { const s = live[e.pointerId]; if (!s) return; (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach((q) => { const p = pt(q), l = s.p[s.p.length - 1]; if (Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) < .0015) return; s.p.push(p); stroke(g, s, s.p.length - 1); }); ask(); });
    const end = (e) => { if (live[e.pointerId]) { delete live[e.pointerId]; keep(); } }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    const btns = () => { $('#thGeri').disabled = !L.length; $('#thIleri').disabled = !redo.length; $$('#thCol button').forEach((b) => b.classList.toggle('on', !er && b.dataset.c === col)); $$('[data-w]').forEach((b) => b.classList.toggle('on', +b.dataset.w === w)); $('#thSil').classList.toggle('on', er); $('#thPat').value = pat; };
    $('#thCol').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) { col = b.dataset.c; er = false; btns(); } }); $$('[data-w]').forEach((b) => b.addEventListener('click', () => { w = +b.dataset.w; btns(); })); $('#thSil').addEventListener('click', () => { er = !er; btns(); });
    $('#thGeri').addEventListener('click', () => { if (L.length) { redo.push(L.pop()); all(); keep(); btns(); } }); $('#thIleri').addEventListener('click', () => { if (redo.length) { L.push(redo.pop()); all(); keep(); btns(); } });
    let wiped = null; $('#thTemiz').addEventListener('click', () => { if (!L.length) { if (wiped) { L = wiped; wiped = null; all(); keep(); btns(); } return; } wiped = L; L = []; redo = []; all(); keep(); btns(); toast('Tahta silindi. Geri getirmek için bir daha bas'); });
    $('#thBg').addEventListener('click', () => { bgk = bgk === 'yesil' ? 'beyaz' : 'yesil'; const sw = { '#fffdf0': '#1d2a24', '#1d2a24': '#fffdf0' }; L.forEach((s) => { if (sw[s.c]) s.c = sw[s.c]; }); if (sw[col]) col = sw[col]; const f = $('#thCol button'); f.dataset.c = bgk === 'yesil' ? '#fffdf0' : '#1d2a24'; f.style.background = f.dataset.c; all(); keep(); btns(); });
    $('#thPat').addEventListener('change', (e) => { pat = e.target.value; store.set('tahtaP', pat); comp(); }); $('#thKayit').addEventListener('click', () => { const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'alptek-tahta.png'; a.click(); });
    if (bgk === 'beyaz') { const f = $('#thCol button'); f.dataset.c = col = '#1d2a24'; f.style.background = col; }
    addEventListener('resize', size); document.addEventListener('fullscreenchange', () => setTimeout(size, 80)); const of = window.AT.onFs; window.AT.onFs = () => { if (of) of(); size(); }; size(); btns(); window.__tahta = { L: () => L };
  }
  ({ zil, kura, takim, skor, tahta })[page]();
})();
