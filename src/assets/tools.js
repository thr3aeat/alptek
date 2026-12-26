/* Alp Tek — araç mantıkları */
(function () {
  'use strict';
  const { $, $$, store, pad, fmt, Sync, beep, alarmLoop, askNotify, notify, toast, copy, share, download, ics, split, renderCd, humanLeft, partsIn, tzOffsetMin, zonedToUtc, nf, ico } = window.AT;
  const page = document.body.dataset.page;
  const DAY = 864e5;
  const GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const every = (ms, fn) => { fn(); return setInterval(fn, ms); };
  // İstanbul sabit UTC+3: duvar saatini UTC getter'larıyla okumak için kaydırılmış tarih
  const ist = (ms = Sync.now()) => new Date(ms + 3 * 36e5);
  const longDate = (d) => `${d.getDate()} ${AY[d.getMonth()]} ${d.getFullYear()} ${GUN[d.getDay()]}`;
  const istDateText = (ms) => { const d = ist(ms); return `${d.getUTCDate()} ${AY[d.getUTCMonth()]} ${d.getUTCFullYear()} ${GUN[d.getUTCDay()]}`; };
  const hm = (d) => pad(d.getHours()) + ':' + pad(d.getMinutes());
  const localDate = (v, t = '00:00') => (v ? new Date(`${v}T${t || '00:00'}`) : null);
  const ymdStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function ymd(a, b) {
    const tod = (x) => x.getHours() * 36e5 + x.getMinutes() * 6e4 + x.getSeconds() * 1e3 + x.getMilliseconds();
    if (tod(b) < tod(a)) { b = new Date(b); b.setDate(b.getDate() - 1); } // tam gün dolmadıysa sayma
    let y = b.getFullYear() - a.getFullYear(), m = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate();
    if (d < 0) { m--; d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); }
    if (m < 0) { y--; m += 12; }
    return { y, m, d };
  }
  const ymdText = ({ y, m, d }) => [y && `${y} yıl`, m && `${m} ay`, (d || (!y && !m)) && `${d} gün`].filter(Boolean).join(' ');
  function businessDays(a, b) { // [a, b) arası pazartesi-cuma
    let n = 0; const d = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    const end = new Date(b.getFullYear(), b.getMonth(), b.getDate());
    while (d < end) { const w = d.getDay(); if (w > 0 && w < 6) n++; d.setDate(d.getDate() + 1); }
    return n;
  }
  const calDays = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);

  /* ---------- Saat dilimleri ---------- */
  const CITY = { 'Europe/Istanbul': 'İstanbul', 'Europe/London': 'Londra', 'Europe/Berlin': 'Berlin', 'Europe/Paris': 'Paris', 'Europe/Amsterdam': 'Amsterdam', 'Europe/Rome': 'Roma', 'Europe/Madrid': 'Madrid', 'Europe/Vienna': 'Viyana', 'Europe/Zurich': 'Zürih', 'Europe/Brussels': 'Brüksel', 'Europe/Stockholm': 'Stockholm', 'Europe/Athens': 'Atina', 'Europe/Kyiv': 'Kiev', 'Europe/Moscow': 'Moskova', 'Europe/Nicosia': 'Lefkoşa', 'Asia/Baku': 'Bakü', 'Asia/Tbilisi': 'Tiflis', 'Asia/Tehran': 'Tahran', 'Asia/Dubai': 'Dubai', 'Asia/Riyadh': 'Riyad', 'Asia/Qatar': 'Doha', 'Asia/Almaty': 'Almatı', 'Asia/Tashkent': 'Taşkent', 'Asia/Kolkata': 'Yeni Delhi', 'Asia/Bangkok': 'Bangkok', 'Asia/Jakarta': 'Cakarta', 'Asia/Singapore': 'Singapur', 'Asia/Hong_Kong': 'Hong Kong', 'Asia/Shanghai': 'Pekin', 'Asia/Seoul': 'Seul', 'Asia/Tokyo': 'Tokyo', 'Australia/Sydney': 'Sidney', 'Pacific/Auckland': 'Auckland', 'Africa/Cairo': 'Kahire', 'Africa/Johannesburg': 'Johannesburg', 'America/New_York': 'New York', 'America/Chicago': 'Chicago', 'America/Denver': 'Denver', 'America/Los_Angeles': 'Los Angeles', 'America/Toronto': 'Toronto', 'America/Mexico_City': 'Meksiko', 'America/Sao_Paulo': 'São Paulo', 'America/Argentina/Buenos_Aires': 'Buenos Aires', 'UTC': 'UTC' };
  let ZONES = Object.keys(CITY);
  try { ZONES = [...new Set([...ZONES, ...Intl.supportedValuesOf('timeZone')])]; } catch (e) {}
  const norm = (s) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/[_\s]+/g, ' ').trim();
  const cityName = (tz) => CITY[tz] || tz.split('/').pop().replace(/_/g, ' ');
  function resolveTz(v) {
    const q = norm(v || ''); if (!q) return null;
    for (const z of ZONES) if (norm(z) === q || norm(cityName(z)) === q) return z;
    return ZONES.find((z) => norm(z).includes(q) || norm(cityName(z)).startsWith(q)) || null;
  }
  const fillTzList = (id) => { const dl = $('#' + id); if (dl) dl.innerHTML = ZONES.map((z) => `<option value="${CITY[z] ? CITY[z] : z}">${z}</option>`).join(''); };
  const offText = (min) => { if (!min) return 'Aynı saat'; const s = min > 0 ? '+' : '−', a = Math.abs(min); return `${s}${Math.floor(a / 60)}${a % 60 ? ':' + pad(a % 60) : ''} sa`; };
  const utcText = (min) => `UTC${min >= 0 ? '+' : '−'}${pad(Math.floor(Math.abs(min) / 60))}:${pad(Math.abs(min) % 60)}`;

  /* ---------- Ana sayfa: canlı saat ---------- */
  function home() {
    const o = store.get('clockOpts', { analog: true, ms: false, h12: false });
    const card = $('#heroClock'), timeEl = $('#time'), dateEl = $('#date');
    const ticks = $('#ticks');
    let t = '';
    for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, major = i % 5 === 0, r1 = major ? 80 : 86; t += `<line class="a-tick${major ? ' major' : ''}" x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + 91 * Math.sin(a)}" y2="${100 - 91 * Math.cos(a)}"/>`; }
    ticks.innerHTML = t;
    const hh = $('#hh'), mh = $('#mh'), sh = $('#sh');
    const applyOpts = () => { card.classList.toggle('hide-analog', !o.analog); card.classList.toggle('with-ms', !!o.ms); $$('[data-opt]').forEach((b) => b.setAttribute('aria-pressed', !!o[b.dataset.opt])); store.set('clockOpts', o); };
    $$('[data-opt]').forEach((b) => b.addEventListener('click', () => { o[b.dataset.opt] = !o[b.dataset.opt]; applyOpts(); last = ''; }));
    applyOpts();
    $('#resync').addEventListener('click', () => { Sync.sync(); toast('Yeniden senkronize ediliyor…'); });
    timeEl.addEventListener('dblclick', () => AT && document.querySelector('[data-fullscreen="#heroClock"]').click());
    let last = '', lastSec = -1;
    function frame() {
      const n = Sync.now(), d = ist(n), lite = window.AT.LITE();
      const H = d.getUTCHours(), M = d.getUTCMinutes(), S = d.getUTCSeconds(), ms = d.getUTCMilliseconds();
      let h = H, suf = '';
      if (o.h12) { suf = H < 12 ? ' ÖÖ' : ' ÖS'; h = H % 12 || 12; }
      const txt = `${pad(h)}:${pad(M)}:${pad(S)}`;
      const full = txt + (o.ms ? '.' + pad(Math.floor(ms / 10)) : '') + suf;
      if (full !== last) { timeEl.innerHTML = txt + (o.ms ? `<small>.${pad(Math.floor(ms / 10))}</small>` : '') + (suf ? `<small>${suf}</small>` : ''); last = full; }
      if (S !== lastSec) { lastSec = S; dateEl.textContent = istDateText(n); document.title = `${pad(H)}:${pad(M)}:${pad(S)} · Canlı Saat | Alp Tek`; }
      if (o.analog) {
        const sec = lite ? S : S + ms / 1000;
        sh.setAttribute('transform', `rotate(${sec * 6} 100 100)`);
        mh.setAttribute('transform', `rotate(${(M + sec / 60) * 6} 100 100)`);
        hh.setAttribute('transform', `rotate(${((H % 12) + M / 60) * 30} 100 100)`);
      }
      // Hafif modda (ya da akıcı ibre gerekmiyorsa) yalnız saniye başında çiz: işlemci neredeyse hiç yorulmaz
      if (o.ms && lite) setTimeout(frame, 90);
      else if (o.ms || (o.analog && !lite && !document.hidden)) requestAnimationFrame(frame);
      else setTimeout(frame, 1005 - ms);
    }
    frame();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    $('#stTz').textContent = `${cityName(tz)} (${utcText(-new Date().getTimezoneOffset())})`;
    Sync.on((s) => {
      const diff = $('#diff'), st = $('#status'), acc = $('#acc');
      if (s.syncing) { st.className = 'chip'; st.textContent = 'Sunucuya bağlanılıyor…'; return; }
      if (s.ok) {
        const off = s.offset, a = Math.abs(off), tol = Math.max(150, s.accuracy);
        diff.className = 'chip ' + (a < tol ? 'ok' : a < 2000 ? 'warn' : 'bad');
        diff.textContent = a < tol ? 'Saatiniz tam senkronize!' : `Cihaz saatiniz ${(a / 1000).toFixed(a < 10000 ? 2 : 0)} sn ${off > 0 ? 'geride' : 'ileride'}`;
        st.className = 'chip ok'; st.textContent = `Atomik sunucu ile senkronize`;
        acc.textContent = `Senkronizasyon kesinliği: ±${Math.max(1, Math.round(s.accuracy))} ms`;
        $('#stSrc').textContent = s.source; $('#stRtt').textContent = Math.round(s.rtt) + ' ms';
        $('#stOff').textContent = `${off >= 0 ? '+' : '−'}${(a / 1000).toFixed(3)} sn`;
      } else if (s.failed) {
        st.className = 'chip bad'; st.textContent = '⚠️ Sunucuya ulaşılamadı — cihaz saati gösteriliyor';
        diff.className = 'chip'; diff.textContent = 'Fark ölçülemedi'; acc.textContent = 'Senkronizasyon yok';
      }
    });
  }

  /* ---------- Sabit geri sayım sayaçları ---------- */
  function counters() {
    $$('[data-counter]').forEach((el) => {
      let target = Date.parse(el.dataset.target), from = Date.parse(el.dataset.from);
      const auto = el.dataset.auto === 'newyear';
      const cdEl = $('.countdown', el), done = $('.done-msg', el), bar = $('[data-progress]', el), pt = $('[data-progress-text]', el), tt = $('[data-total-text]', el);
      const setYear = () => {
        const y = ist().getUTCFullYear();
        target = Date.parse(`${y + 1}-01-01T00:00:00+03:00`); from = Date.parse(`${y}-01-01T00:00:00+03:00`);
        $('[data-target-text]', el).textContent = `1 Ocak ${y + 1} ${GUN[new Date(Date.UTC(y + 1, 0, 1)).getUTCDay()]}, 00:00`;
        $('.counter-title', el).textContent = `${y + 1} yılına kalan süre`;
      };
      if (auto) setYear();
      every(250, () => {
        const now = Sync.now();
        if (auto && now >= target) setYear();
        const left = target - now;
        const isDone = left <= 0 || (auto && now - from < DAY);
        done.hidden = !isDone;
        renderCd(cdEl, isDone && !auto ? 0 : left);
        const p = Math.min(1, Math.max(0, (now - from) / (target - from)));
        bar.style.width = (p * 100).toFixed(3) + '%';
        pt.textContent = `%${(p * 100).toFixed(2).replace('.', ',')} tamamlandı`;
        tt.textContent = left > 0 ? `${nf.format(Math.ceil(left / DAY))} gün kaldı` : 'Tamamlandı';
      });
      $('[data-ics]', el)?.addEventListener('click', () => ics(el.dataset.name, target));
      $('[data-share-counter]', el)?.addEventListener('click', () => share(document.title));
    });
    $$('[data-mini]').forEach((el) => { const t = Date.parse(el.dataset.mini), em = $('[data-left]', el); every(1000, () => { const l = t - Sync.now(); em.textContent = l > 0 ? humanLeft(l) : 'Tamamlandı ✓'; }); });
  }

  /* ---------- Kendi sayacını oluştur ---------- */
  function gerisayim() {
    const form = $('#cdForm'), view = $('#cdView'), cdEl = $('.countdown', view), done = $('.done-msg', view);
    let cur = null, timer;
    const d0 = new Date(Date.now() + 7 * DAY); $('#cdDate').value = ymdStr(d0);
    const linkFor = (c) => `${location.origin}${location.pathname}?n=${encodeURIComponent(c.n)}&t=${c.t}`;
    function show(c) {
      cur = c; form.hidden = true; view.hidden = false;
      $('#cdTitle').textContent = c.n; const d = new Date(c.t);
      $('#cdWhen').textContent = `${longDate(d)}, ${hm(d)}`;
      history.replaceState(null, '', linkFor(c));
      clearInterval(timer);
      timer = every(250, () => { const l = c.t - Sync.now(); done.hidden = l > 0; renderCd(cdEl, l); document.title = (l > 0 ? humanLeft(l) + ' · ' : '') + c.n + ' | Alp Tek'; });
    }
    $('#cdStart').addEventListener('click', () => {
      const d = localDate($('#cdDate').value, $('#cdTime').value); if (!d || isNaN(d)) return toast('Lütfen bir tarih seçin');
      show({ n: $('#cdName').value.trim() || 'Geri sayım', t: d.getTime() });
    });
    $('#cdNew').addEventListener('click', () => { clearInterval(timer); view.hidden = true; form.hidden = false; history.replaceState(null, '', location.pathname); document.title = 'Geri Sayım Sayacı Oluştur | Alp Tek'; });
    $('#cdShare').addEventListener('click', () => share(cur.n, linkFor(cur)));
    $('#cdIcs').addEventListener('click', () => ics(cur.n, cur.t));
    $('#cdSave').addEventListener('click', () => { const l = store.get('countdowns', []); if (!l.some((x) => x.t === cur.t && x.n === cur.n)) { l.push(cur); store.set('countdowns', l); } toast('Sayaç kaydedildi'); renderSaved(); });
    const box = $('#cdSaved');
    function renderSaved() {
      const l = store.get('countdowns', []).sort((a, b) => a.t - b.t);
      box.innerHTML = l.length ? l.map((c, i) => `<div class="saved" data-i="${i}"><div class="s-main" data-open><b>${esc(c.n)}</b><span>${longDate(new Date(c.t))}, ${hm(new Date(c.t))}</span></div><span class="s-left" data-l="${c.t}">—</span><button class="icon-btn" data-del aria-label="Sil">${ico('trash')}</button></div>`).join('') : '<p class="muted">Henüz kayıtlı sayaç yok.</p>';
      $$('.saved', box).forEach((row) => {
        const c = l[row.dataset.i];
        $('[data-open]', row).addEventListener('click', () => { show(c); scrollTo({ top: 0, behavior: 'smooth' }); });
        $('[data-del]', row).addEventListener('click', () => { store.set('countdowns', l.filter((x) => x !== c)); renderSaved(); });
      });
    }
    every(1000, () => $$('[data-l]', box).forEach((e) => { const l = +e.dataset.l - Sync.now(); e.textContent = l > 0 ? humanLeft(l) : 'Geçti'; }));
    renderSaved();
    const q = new URLSearchParams(location.search);
    if (q.get('t') && isFinite(+q.get('t'))) show({ n: (q.get('n') || 'Geri sayım').slice(0, 60), t: +q.get('t') });
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Resmî tatiller ---------- */
  function tatiller() {
    const H = [
      ['Yılbaşı', '2027-01-01', 1], ['Ramazan Bayramı Arefesi', '2027-03-08', .5], ['Ramazan Bayramı', '2027-03-09', 3],
      ['Ulusal Egemenlik ve Çocuk Bayramı', '2027-04-23', 1], ['Emek ve Dayanışma Günü', '2027-05-01', 1],
      ['Kurban Bayramı Arefesi', '2027-05-15', .5], ['Kurban Bayramı', '2027-05-16', 4],
      ['Atatürk\'ü Anma, Gençlik ve Spor Bayramı', '2027-05-19', 1, 'Kurban Bayramı\'nın 4. günü'],
      ['Demokrasi ve Millî Birlik Günü', '2027-07-15', 1], ['Zafer Bayramı', '2027-08-30', 1],
      ['Cumhuriyet Bayramı Arefesi', '2027-10-28', .5], ['Cumhuriyet Bayramı', '2027-10-29', 1], ['Yılbaşı (2028)', '2028-01-01', 1],
    ].map(([n, d, len, note]) => ({ n, d, len, note, t: Date.parse(`${d}T${len === .5 ? '13:00' : '00:00'}:00+03:00`), end: Date.parse(`${d}T00:00:00+03:00`) + Math.ceil(len) * DAY }));
    const tb = $('#holTable tbody');
    tb.innerHTML = H.map((h, i) => { const d = new Date(h.d + 'T12:00:00'); return `<tr data-i="${i}"><td><b>${h.n}</b>${h.note ? `<br><span class="muted small">${h.note}</span>` : ''}</td><td>${d.getDate()} ${AY[d.getMonth()]} ${d.getFullYear()}</td><td>${GUN[d.getDay()]}</td><td><span class="tag">${h.len === .5 ? 'Yarım gün' : h.len + ' gün'}</span></td><td class="mono" data-left>—</td></tr>`; }).join('');
    const rows = $$('tr', tb), nh = $('#nhCd');
    every(500, () => {
      const now = Sync.now(); let next = -1;
      H.forEach((h, i) => {
        const r = rows[i], l = h.t - now, past = now >= h.end, live = now >= h.t && !past;
        r.classList.toggle('past', past);
        $('[data-left]', r).textContent = past ? 'Geçti' : live ? 'Şu an tatil 🎉' : humanLeft(l);
        if (next < 0 && !past) next = i;
      });
      rows.forEach((r, i) => r.classList.toggle('next', i === next));
      if (next >= 0) { const h = H[next]; $('#nhName').textContent = h.n; const d = new Date(h.d + 'T12:00:00'); $('#nhDate').textContent = `${d.getDate()} ${AY[d.getMonth()]} ${d.getFullYear()} ${GUN[d.getDay()]}${h.len === .5 ? ', 13:00' : ''}`; renderCd(nh, h.t - now); }
    });
  }

  /* ---------- Dünya saatleri ---------- */
  function dunya() {
    fillTzList('tzList');
    const DEF = ['Europe/London', 'Europe/Berlin', 'Europe/Moscow', 'Asia/Dubai', 'Asia/Baku', 'Asia/Shanghai', 'Asia/Tokyo', 'Australia/Sydney', 'America/New_York', 'America/Los_Angeles'];
    let list = store.get('world', DEF);
    const grid = $('#worldGrid');
    const tf = {}, df = {};
    function render() {
      store.set('world', list);
      const all = ['Europe/Istanbul', ...list.filter((z) => z !== 'Europe/Istanbul')];
      grid.innerHTML = all.map((z) => `<div class="wc" data-z="${z}"><div class="wc-top"><div><div class="wc-city">${cityName(z)}</div><div class="wc-tz">${z.replace(/_/g, ' ')}</div></div>${z === 'Europe/Istanbul' ? '<span class="tag">Siz</span>' : `<button class="wc-del" data-del aria-label="Kaldır">${ico('x')}</button>`}</div><div class="wc-time" data-t>--:--:--</div><div class="wc-meta"><span data-d></span><span data-o></span></div></div>`).join('');
      $$('[data-del]', grid).forEach((b) => b.addEventListener('click', () => { list = list.filter((z) => z !== b.closest('.wc').dataset.z); render(); }));
      tick();
    }
    function tick() {
      const n = new Date(Sync.now()), ist = tzOffsetMin('Europe/Istanbul');
      $$('.wc', grid).forEach((c) => {
        const z = c.dataset.z;
        tf[z] = tf[z] || fmt({ hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }, z);
        df[z] = df[z] || fmt({ day: 'numeric', month: 'short', weekday: 'short' }, z);
        const t = tf[z].format(n), h = +t.slice(0, 2);
        $('[data-t]', c).textContent = t; $('[data-d]', c).textContent = (h >= 6 && h < 19 ? '☀️ ' : '🌙 ') + df[z].format(n);
        $('[data-o]', c).textContent = z === 'Europe/Istanbul' ? utcText(ist) : offText(tzOffsetMin(z) - ist);
        c.classList.toggle('night', h < 6 || h >= 19); c.classList.toggle('day', h >= 6 && h < 19);
      });
    }
    const add = () => { const z = resolveTz($('#tzSearch').value); if (!z) return toast('Saat dilimi bulunamadı'); if (!list.includes(z)) list.push(z); $('#tzSearch').value = ''; render(); toast(cityName(z) + ' eklendi'); };
    $('#tzAdd').addEventListener('click', add);
    $('#tzSearch').addEventListener('keydown', (e) => e.key === 'Enter' && add());
    $('#tzReset').addEventListener('click', () => { list = DEF.slice(); render(); });
    render(); setInterval(tick, 1000);
  }

  /* ---------- Saat dilimi çevirici ---------- */
  function cevirici() {
    fillTzList('tzList2');
    let targets = store.get('conv', ['Europe/London', 'America/New_York', 'Asia/Dubai', 'Asia/Tokyo']);
    const when = $('#cvWhen'), from = $('#cvFrom'), box = $('#cvList');
    const setNow = () => { const p = partsIn(Sync.now(), resolveTz(from.value) || 'Europe/Istanbul'); when.value = `${p.y}-${pad(p.mo)}-${pad(p.d)}T${pad(p.h)}:${pad(p.mi)}`; render(); };
    function render() {
      store.set('conv', targets);
      const fz = resolveTz(from.value); if (!fz || !when.value) { box.innerHTML = '<p class="muted">Geçerli bir kaynak saat dilimi ve tarih girin.</p>'; return; }
      const [d, t] = when.value.split('T'); const [y, mo, da] = d.split('-').map(Number); const [h, mi] = t.split(':').map(Number);
      const utc = zonedToUtc(y, mo, da, h, mi, fz); const src = partsIn(utc, fz);
      box.innerHTML = [fz, ...targets.filter((z) => z !== fz)].map((z, i) => {
        const p = partsIn(utc, z); const dd = Math.round((Date.UTC(p.y, p.mo - 1, p.d) - Date.UTC(src.y, src.mo - 1, src.d)) / DAY);
        const cls = p.h >= 9 && p.h < 18 ? 'g' : (p.h >= 7 && p.h < 22) ? 'y' : 'r';
        return `<div class="conv-row"><div><strong>${cityName(z)}</strong> ${i === 0 ? '<span class="tag">Kaynak</span>' : ''}<div class="muted small">${utcText(tzOffsetMin(z, utc))} · ${p.d} ${AY[p.mo - 1]} ${p.wd}${dd ? ` <b style="font-size:.8rem;color:var(--warn)">(${dd > 0 ? '+' : ''}${dd} gün)</b>` : ''}</div></div><span class="dot ${cls}" title="${cls === 'g' ? 'Mesai saati' : cls === 'y' ? 'Mesai dışı' : 'Gece'}"></span><b>${pad(p.h)}:${pad(p.mi)}</b>${i === 0 ? '<span></span>' : `<button class="icon-btn" data-z="${z}" aria-label="Kaldır">${ico('x')}</button>`}</div>`;
      }).join('');
      $$('[data-z]', box).forEach((b) => b.addEventListener('click', () => { targets = targets.filter((z) => z !== b.dataset.z); render(); }));
    }
    const add = () => { const z = resolveTz($('#cvAddIn').value); if (!z) return toast('Saat dilimi bulunamadı'); if (!targets.includes(z)) targets.push(z); $('#cvAddIn').value = ''; render(); };
    $('#cvAdd').addEventListener('click', add); $('#cvAddIn').addEventListener('keydown', (e) => e.key === 'Enter' && add());
    when.addEventListener('input', render); from.addEventListener('change', render); $('#cvNow').addEventListener('click', setNow);
    setNow();
  }

  /* ---------- Kaçıncı hafta ---------- */
  function isoWeek(y, m, d) {
    const dt = new Date(Date.UTC(y, m - 1, d)); const day = dt.getUTCDay() || 7; dt.setUTCDate(dt.getUTCDate() + 4 - day);
    const ys = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1)); return { w: Math.ceil(((dt - ys) / DAY + 1) / 7), y: dt.getUTCFullYear() };
  }
  function hafta() {
    const bar = (id, p) => { $('#' + id).style.width = (p * 100).toFixed(2) + '%'; $('#' + id + 'T').textContent = '%' + (p * 100).toFixed(1).replace('.', ','); };
    every(1000, () => {
      const d = ist(), y = d.getUTCFullYear(), m = d.getUTCMonth(), dd = d.getUTCDate();
      const wk = isoWeek(y, m + 1, dd); $('#wkNo').textContent = wk.w + '. hafta';
      const dow = d.getUTCDay() || 7; const mon = new Date(Date.UTC(y, m, dd - dow + 1)), sun = new Date(Date.UTC(y, m, dd - dow + 7));
      $('#wkRange').textContent = `${mon.getUTCDate()} ${AY[mon.getUTCMonth()]} – ${sun.getUTCDate()} ${AY[sun.getUTCMonth()]} ${sun.getUTCFullYear()}${wk.y !== y ? ` (${wk.y} ISO yılı)` : ''}`;
      const ys = Date.UTC(y, 0, 1), ye = Date.UTC(y + 1, 0, 1), t = d.getTime();
      const doy = Math.floor((t - ys) / DAY) + 1, total = (ye - ys) / DAY;
      $('#wkDoy').textContent = `${doy}. gün / ${total}`; $('#wkLeft').textContent = `${total - doy} gün`;
      $('#wkTotal').textContent = isoWeek(y, 12, 28).w + ' hafta'; $('#wkQ').textContent = `${Math.floor(m / 3) + 1}. çeyrek`;
      const ms = Date.UTC(y, m, 1), me = Date.UTC(y, m + 1, 1), ds = Date.UTC(y, m, dd);
      bar('pYear', (t - ys) / (ye - ys)); bar('pMonth', (t - ms) / (me - ms)); bar('pWeek', (t - mon.getTime()) / (7 * DAY)); bar('pDay', (t - ds) / DAY);
    });
    const pick = $('#wkPick'); const d = ist(); pick.value = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
    const upd = () => { if (!pick.value) return; const [y, m, dd] = pick.value.split('-').map(Number); const w = isoWeek(y, m, dd); $('#wkPickOut').textContent = `${w.y} yılının ${w.w}. haftası · ${GUN[new Date(y, m - 1, dd).getDay()]}`; };
    pick.addEventListener('input', upd); upd();
  }

  /* ---------- Kaç gün kaldı / oldu ---------- */
  function dayCalc(kind) {
    const P = kind === 'kalan' ? 'kl' : 'ol', future = kind === 'kalan';
    const di = $(`#${P}Date`), ti = $(`#${P}Time`), out = $(`#${P}Out`); let timer;
    const saved = store.get(P, null);
    if (saved) { di.value = saved.d; ti.value = saved.t; } else { const d = new Date(Date.now() + (future ? 30 : -365) * DAY); di.value = ymdStr(d); }
    function go(quiet) {
      const target = localDate(di.value, ti.value); if (!target || isNaN(target)) return quiet || toast('Lütfen bir tarih seçin');
      if (future && target.getTime() <= Sync.now() && !quiet) toast('Bu tarih geçmişte kaldı — "Kaç Gün Oldu?" aracını deneyin');
      if (!future && target.getTime() > Sync.now() && !quiet) toast('Bu tarih gelecekte — "Kaç Gün Kaldı?" aracını deneyin');
      store.set(P, { d: di.value, t: ti.value }); out.hidden = false; clearInterval(timer);
      timer = every(250, () => {
        const now = new Date(Sync.now()); const ms = future ? target - now : now - target; const pos = Math.max(0, ms);
        $(`#${P}Days`).textContent = nf.format(Math.floor(pos / DAY)) + ' gün';
        const [a, b] = future ? [now, target] : [target, now];
        $(`#${P}Human`).textContent = pos > 0 ? ymdText(ymd(a, b)) + (future ? ' kaldı' : ' geçti') : (future ? 'Tarih geldi' : '—');
        renderCd($(`#${P}Cd`), pos);
        $(`#${P}W`).textContent = nf.format(+(pos / (7 * DAY)).toFixed(1));
        $(`#${P}M`).textContent = nf.format(+(pos / (30.4375 * DAY)).toFixed(1));
        $(`#${P}H`).textContent = nf.format(Math.floor(pos / 36e5));
        if (future) $('#klB').textContent = pos > 0 ? nf.format(businessDays(new Date(now.getTime() + DAY), new Date(target.getTime() + DAY))) + ' gün' : '0';
        else { let an = new Date(now.getFullYear(), target.getMonth(), target.getDate()); if (an <= now) an = new Date(now.getFullYear() + 1, target.getMonth(), target.getDate()); $('#olA').textContent = `${calDays(now, an)} gün sonra (${an.getFullYear() - target.getFullYear()}. yıl)`; }
      });
    }
    $(`#${P}Go`).addEventListener('click', () => go(false));
    if (saved) go(true);
  }

  /* ---------- Tarih farkı ---------- */
  function fark() {
    const A = $('#dfA'), B = $('#dfB'), inc = $('#dfInc'), t = new Date();
    A.value = `${t.getFullYear()}-01-01`; B.value = ymdStr(t);
    function calc() {
      const a = localDate(A.value), b = localDate(B.value); if (!a || !b) return;
      const [x, y] = a <= b ? [a, b] : [b, a]; const y2 = new Date(y); if (inc.checked) y2.setDate(y2.getDate() + 1);
      const days = calDays(x, y2);
      $('#dfD').textContent = nf.format(days) + ' gün'; $('#dfYmd').textContent = ymdText(ymd(x, y2));
      $('#dfW').textContent = `${Math.floor(days / 7)} hafta ${days % 7} gün`; $('#dfB2').textContent = nf.format(businessDays(x, y2)) + ' gün';
    }
    [A, B, inc].forEach((e) => e.addEventListener('input', calc)); calc();
    const base = $('#adBase'), n = $('#adN'), op = $('#adOp'); base.value = ymdStr(t);
    function add() { const d = localDate(base.value); if (!d) return; d.setDate(d.getDate() + (+n.value || 0) * +op.value); $('#adOut').textContent = `${longDate(d)} · ${isoWeek(d.getFullYear(), d.getMonth() + 1, d.getDate()).w}. hafta`; }
    [base, n, op].forEach((e) => e.addEventListener('input', add)); add();
  }

  /* ---------- Uyku ---------- */
  function uyku() {
    $$('.tab').forEach((t) => t.addEventListener('click', () => { $$('.tab').forEach((x) => x.classList.toggle('active', x === t)); $$('.tab-pane').forEach((p) => (p.hidden = p.dataset.pane !== t.dataset.tab)); }));
    const fallIn = $('#slFall');
    function show(head, items) {
      $('#slOut').hidden = false; $('#slHead').textContent = head; $('#slFallT').textContent = +fallIn.value || 0;
      $('#slList').innerHTML = items.map(({ d, c }) => `<div class="sleep${c >= 5 && c <= 6 ? ' best' : ''}"><b>${hm(d)}</b><span>${c} döngü · ${Math.floor(c * 1.5)} sa${c % 2 ? ' 30 dk' : ''} uyku</span></div>`).join('');
      $('#slOut').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    $('#slGo1').addEventListener('click', () => {
      const [h, m] = ($('#slWake').value || '07:00').split(':').map(Number); const w = new Date(); w.setHours(h, m, 0, 0);
      const fall = (+fallIn.value || 0) * 6e4;
      show(`${$('#slWake').value} kalkmak için şu saatlerden birinde uyumaya çalış:`, [6, 5, 4, 3].map((c) => ({ c, d: new Date(w - c * 90 * 6e4 - fall) })));
    });
    $('#slGo2').addEventListener('click', () => {
      const now = new Date(Sync.now()), fall = (+fallIn.value || 14) * 6e4;
      show('Şimdi yatarsan şu saatlerden birinde uyanmalısın:', [1, 2, 3, 4, 5, 6].map((c) => ({ c, d: new Date(+now + fall + c * 90 * 6e4) })));
    });
  }

  /* ---------- Yaş ---------- */
  function yas() {
    const Z = [['♑ Oğlak', 1, 1], ['♒ Kova', 1, 20], ['♓ Balık', 2, 19], ['♈ Koç', 3, 21], ['♉ Boğa', 4, 20], ['♊ İkizler', 5, 21], ['♋ Yengeç', 6, 22], ['♌ Aslan', 7, 23], ['♍ Başak', 8, 23], ['♎ Terazi', 9, 23], ['♏ Akrep', 10, 23], ['♐ Yay', 11, 22], ['♑ Oğlak', 12, 22]];
    const CH = ['🐀 Fare', '🐂 Öküz', '🐅 Kaplan', '🐇 Tavşan', '🐉 Ejderha', '🐍 Yılan', '🐎 At', '🐐 Keçi', '🐒 Maymun', '🐓 Horoz', '🐕 Köpek', '🐖 Domuz'];
    const saved = store.get('yas', null); if (saved) { $('#ysDate').value = saved.d; $('#ysTime').value = saved.t || ''; }
    let timer;
    function go(quiet) {
      const b = localDate($('#ysDate').value, $('#ysTime').value || '00:00'); if (!b || isNaN(b)) return quiet || toast('Doğum tarihinizi seçin');
      if (b > new Date()) return toast('Doğum tarihi gelecekte olamaz');
      store.set('yas', { d: $('#ysDate').value, t: $('#ysTime').value }); $('#ysOut').hidden = false;
      const mo = b.getMonth() + 1, da = b.getDate();
      $('#ysZod').textContent = Z.filter(([, m, d]) => mo > m || (mo === m && da >= d)).pop()[0];
      $('#ysChi').textContent = CH[((b.getFullYear() - 4) % 12 + 12) % 12];
      $('#ysDow').textContent = GUN[b.getDay()];
      clearInterval(timer);
      timer = every(1000, () => {
        const now = new Date(Sync.now()), r = ymd(b, now);
        $('#ysAge').textContent = r.y + ' yaş'; $('#ysYmd').textContent = ymdText(r);
        let nb = new Date(now.getFullYear(), b.getMonth(), b.getDate()); if (calDays(now, nb) < 0) nb = new Date(now.getFullYear() + 1, b.getMonth(), b.getDate());
        const left = calDays(now, nb);
        $('#ysNext').textContent = left === 0 ? 'Bugün! 🎂 İyi ki doğdun' : `${left} gün sonra · ${GUN[nb.getDay()]}`;
        const ms = now - b;
        $('#ysDays').textContent = nf.format(Math.floor(ms / DAY)); $('#ysHours').textContent = nf.format(Math.floor(ms / 36e5));
        $('#ysBeats').textContent = '≈ ' + nf.format(Math.round(ms / 6e4 * 80)); $('#ysSec').textContent = nf.format(Math.floor(ms / 1000));
      });
    }
    $('#ysGo').addEventListener('click', () => go(false)); if (saved) go(true);
  }

  /* ---------- Unix ---------- */
  function unix() {
    every(100, () => { const n = Sync.now(); $('#uxNow').textContent = Math.floor(n / 1000); $('#uxNowMs').textContent = Math.floor(n) + ' ms'; });
    $('#uxCopy').addEventListener('click', () => copy(String(Math.floor(Sync.now() / 1000))));
    const full = (d) => `${longDate(d)} ${hm(d)}:${pad(d.getSeconds())}`;
    const rel = (ms) => { const l = ms - Sync.now(); return (l > 0 ? humanLeft(l) + ' sonra' : humanLeft(-l) + ' önce'); };
    const inp = $('#uxIn');
    inp.addEventListener('input', () => {
      const v = inp.value.trim(); if (!/^-?\d+$/.test(v)) { $('#uxOut').textContent = v ? 'Geçerli bir sayı girin' : '—'; return; }
      const ms = v.replace('-', '').length >= 12 ? +v : +v * 1000; const d = new Date(ms);
      $('#uxOut').textContent = `Birim     : ${v.replace('-', '').length >= 12 ? 'milisaniye' : 'saniye'}\nYerel     : ${full(d)}\nİstanbul  : ${fmt({ dateStyle: 'full', timeStyle: 'medium' }).format(d)}\nUTC / ISO : ${d.toISOString()}\nGöreli    : ${rel(ms)}`;
    });
    inp.value = Math.floor(Date.now() / 1000); inp.dispatchEvent(new Event('input'));
    const di = $('#uxDate'); const n = new Date(); di.value = `${ymdStr(n)}T${hm(n)}:${pad(n.getSeconds())}`;
    const conv = () => { const d = new Date(di.value); if (isNaN(d)) return; $('#uxOut2').textContent = `Saniye     : ${Math.floor(d / 1000)}\nMilisaniye : ${+d}\nISO 8601   : ${d.toISOString()}`; };
    di.addEventListener('input', conv); conv();
  }

  /* ---------- Alarm ---------- */
  function alarm() {
    let alarms = store.get('alarms', []);
    const list = $('#alList'), ring = $('#alRing');
    let ringing = null, lastMin = '';
    $('#alTest').addEventListener('click', () => beep($('#alSound').value));
    $('#alAdd').addEventListener('click', () => {
      const t = $('#alTime').value; if (!t) return toast('Saat seçin');
      alarms.push({ id: Date.now(), t, l: $('#alLabel').value.trim(), s: $('#alSound').value, on: true }); save(); askNotify();
      toast(`Alarm ${t} için kuruldu · ${humanLeft(nextMs(t) - Sync.now())} sonra`); $('#alLabel').value = '';
    });
    function nextMs(t) { const [h, m] = t.split(':').map(Number); const now = new Date(Sync.now()); const d = new Date(now); d.setHours(h, m, 0, 0); if (d <= now) d.setDate(d.getDate() + 1); return +d; }
    function save() { alarms.sort((a, b) => a.t.localeCompare(b.t)); store.set('alarms', alarms); render(); }
    function render() {
      list.innerHTML = alarms.length ? alarms.map((a) => `<div class="saved" data-id="${a.id}"><button class="switch${a.on ? ' on' : ''}" data-tog aria-label="Aç/kapat"></button><div class="s-main"><b class="mono" style="font-size:1.4rem">${a.t}${a.snooze ? ' 💤' : ''}</b><span>${esc(a.l || 'Alarm')} · ${$('#alSound').querySelector(`[value=${a.s}]`).textContent}</span></div><span class="s-left" data-left>${a.on ? '' : 'Kapalı'}</span><button class="icon-btn" data-del aria-label="Sil">${ico('trash')}</button></div>`).join('') : '<p class="muted">Henüz alarm yok.</p>';
      $$('.saved', list).forEach((r) => {
        const a = alarms.find((x) => x.id == r.dataset.id);
        $('[data-tog]', r).addEventListener('click', () => { a.on = !a.on; delete a.snooze; save(); });
        $('[data-del]', r).addEventListener('click', () => { alarms = alarms.filter((x) => x !== a); save(); });
      });
    }
    function fire(a) {
      ringing = a; ring.hidden = false; $('#alRingT').textContent = a.t; $('#alRingL').textContent = a.l || 'Alarm çalıyor!';
      alarmLoop.start(a.s); notify('⏰ Alarm · ' + a.t, a.l || 'Alarm zamanı geldi'); document.title = '⏰ ALARM ' + a.t;
    }
    const stop = () => { alarmLoop.stop(); ring.hidden = true; document.title = 'Online Alarm Saati | Alp Tek'; };
    $('#alStop').addEventListener('click', () => { if (ringing) delete ringing.snooze; save(); stop(); });
    $('#alSnooze').addEventListener('click', () => { ringing.snooze = Sync.now() + 5 * 6e4; save(); stop(); toast('5 dakika ertelendi'); });
    every(500, () => {
      const now = new Date(Sync.now()); const cur = hm(now);
      $('#alNow').textContent = cur + ':' + pad(now.getSeconds());
      if (cur !== lastMin) { lastMin = cur; if (!ringing || ring.hidden) { const a = alarms.find((x) => x.on && x.t === cur && !x.snooze); if (a) fire(a); } }
      alarms.forEach((a) => { if (a.on && a.snooze && Sync.now() >= a.snooze && ring.hidden) { delete a.snooze; save(); fire(a); } });
      $$('[data-left]', list).forEach((e) => { const a = alarms.find((x) => x.id == e.closest('.saved').dataset.id); if (a && a.on) e.textContent = humanLeft((a.snooze || nextMs(a.t)) - Sync.now()); });
    });
    render();
  }

  /* ---------- Kronometre ---------- */
  function krono() {
    let st = store.get('sw', { run: false, start: 0, acc: 0, laps: [] });
    const T = $('#swT'), LN = $('#swLapNow'), tb = $('#swTable tbody');
    const elapsed = () => st.acc + (st.run ? Date.now() - st.start : 0);
    const f = (ms, hours = true) => { const cs = Math.floor(ms / 10) % 100, s = Math.floor(ms / 1000); const H = Math.floor(s / 3600), M = Math.floor(s % 3600 / 60), S = s % 60; return { main: (hours ? pad(H) + ':' : (H ? pad(H) + ':' : '')) + pad(M) + ':' + pad(S), cs: pad(cs) }; };
    const save = () => store.set('sw', st);
    function ui() {
      $('#swStart').textContent = st.run ? 'Durdur' : elapsed() ? 'Devam' : 'Başlat';
      $('#swLap').disabled = !st.run; $('#swReset').disabled = !elapsed(); $('#swCsv').disabled = !st.laps.length;
      const laps = st.laps.map((t, i) => t - (st.laps[i - 1] || 0)); const mx = Math.max(...laps), mn = Math.min(...laps);
      tb.innerHTML = st.laps.map((t, i) => ({ i, t, l: laps[i] })).reverse().map(({ i, t, l }) => `<tr><td>${i + 1}</td><td class="mono ${laps.length > 1 && l === mn ? 'best' : laps.length > 1 && l === mx ? 'worst' : ''}">${f(l, false).main}.${f(l).cs}</td><td class="mono">${f(t).main}.${f(t).cs}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">Tur kaydetmek için "Tur" düğmesine ya da L tuşuna basın.</td></tr>';
    }
    const toggle = () => { if (st.run) { st.acc = elapsed(); st.run = false; } else { st.start = Date.now(); st.run = true; } save(); ui(); };
    const lap = () => { if (!st.run) return; st.laps.push(elapsed()); save(); ui(); };
    const reset = () => { if (st.run) return; st = { run: false, start: 0, acc: 0, laps: [] }; save(); ui(); };
    $('#swStart').addEventListener('click', toggle); $('#swLap').addEventListener('click', lap); $('#swReset').addEventListener('click', reset);
    $('#swCsv').addEventListener('click', () => download('kronometre-turlari.csv', '﻿Tur;Tur süresi (sn);Toplam (sn)\n' + st.laps.map((t, i) => `${i + 1};${((t - (st.laps[i - 1] || 0)) / 1000).toFixed(2).replace('.', ',')};${(t / 1000).toFixed(2).replace('.', ',')}`).join('\n'), 'text/csv'));
    document.addEventListener('keydown', (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey) return;
      if (e.code === 'Space') { e.preventDefault(); toggle(); } else if (e.key.toLowerCase() === 'l') lap(); else if (e.key.toLowerCase() === 'r') reset();
    });
    (function loop() { const e = elapsed(), x = f(e); T.innerHTML = `${x.main}<small>.${x.cs}</small>`; const l = e - (st.laps[st.laps.length - 1] || 0), y = f(l, false); LN.textContent = `Tur ${st.laps.length + 1}: ${y.main}.${y.cs}`; requestAnimationFrame(loop); })();
    ui();
  }

  /* ---------- Halka yardımcısı ---------- */
  const C = 2 * Math.PI * 54;
  const ringSet = (el, p) => { el.style.strokeDasharray = C; el.style.strokeDashoffset = C * (1 - Math.max(0, Math.min(1, p))); };
  const hms = (s) => { s = Math.max(0, Math.ceil(s)); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`; };

  /* ---------- Zamanlayıcı ---------- */
  function zamanlayici() {
    const H = $('#tmH'), M = $('#tmM'), S = $('#tmS'), T = $('#tmT'), R = $('#tmRing');
    let total = 0, remain = 0, endAt = 0, run = false, endTimer;
    const fromInputs = () => (+H.value || 0) * 3600 + (+M.value || 0) * 60 + (+S.value || 0);
    const toInputs = (s) => { H.value = Math.floor(s / 3600); M.value = Math.floor(s % 3600 / 60); S.value = s % 60; };
    const ui = () => { $('#tmStart').textContent = run ? 'Çalışıyor' : remain > 0 && remain < total ? 'Devam' : 'Başlat'; $('#tmStart').disabled = run; $('#tmPause').disabled = !run; [H, M, S].forEach((i) => (i.disabled = run)); };
    function draw() {
      const r = run ? (endAt - Date.now()) / 1000 : remain || fromInputs();
      T.textContent = hms(r); ringSet(R, total ? r / total : 1);
      if (run) document.title = `${hms(r)} · Zamanlayıcı | Alp Tek`;
      if (run && r <= 0) finish();
    }
    function finish() {
      run = false; remain = 0; ui(); T.textContent = '00:00:00'; document.title = '⏰ Süre doldu! | Alp Tek'; $('#tmEnd').textContent = 'Süre doldu!';
      alarmLoop.start('digital'); notify('⏰ Süre doldu!', 'Zamanlayıcı tamamlandı.'); toast('⏰ Süre doldu! Durdurmak için herhangi bir yere tıklayın');
      clearTimeout(endTimer); endTimer = setTimeout(() => alarmLoop.stop(), 15000);
      document.addEventListener('click', () => alarmLoop.stop(), { once: true, capture: true });
    }
    $('#tmStart').addEventListener('click', () => {
      if (!remain) { total = remain = fromInputs(); }
      if (!remain) return toast('Bir süre girin');
      askNotify(); endAt = Date.now() + remain * 1000; run = true; $('#tmEnd').textContent = 'Bitiş: ' + hm(new Date(Sync.now() + remain * 1000)); ui();
    });
    $('#tmPause').addEventListener('click', () => { remain = (endAt - Date.now()) / 1000; run = false; $('#tmEnd').textContent = 'Duraklatıldı'; ui(); });
    $('#tmReset').addEventListener('click', () => { run = false; remain = 0; total = 0; alarmLoop.stop(); $('#tmEnd').innerHTML = '&nbsp;'; document.title = 'Online Zamanlayıcı (Timer) | Alp Tek'; ui(); });
    $$('.presets button').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.add) { const a = +b.dataset.add; if (run) { endAt += a * 1000; total += a; $('#tmEnd').textContent = 'Bitiş: ' + hm(new Date(Sync.now() + (endAt - Date.now()))); } else { remain = 0; toInputs(fromInputs() + a); } }
      else if (!run) { remain = 0; toInputs(+b.dataset.set); }
    }));
    [H, M, S].forEach((i) => i.addEventListener('input', () => { remain = 0; total = 0; }));
    setInterval(draw, 100); draw(); ui();
  }

  /* ---------- Pomodoro ---------- */
  function pomodoro() {
    const cfg = store.get('pomo', { w: 25, s: 5, l: 15, n: 4, auto: true });
    const today = new Date().toDateString(); let cnt = store.get('pomoCount', { d: today, n: 0 }); if (cnt.d !== today) cnt = { d: today, n: 0 };
    const map = { w: '#pmW', s: '#pmS', l: '#pmL', n: '#pmN' };
    Object.entries(map).forEach(([k, id]) => { $(id).value = cfg[k]; $(id).addEventListener('change', () => { cfg[k] = Math.max(1, +$(id).value || cfg[k]); store.set('pomo', cfg); if (!run) setMode(mode); }); });
    $('#pmAuto').checked = cfg.auto; $('#pmAuto').addEventListener('change', () => { cfg.auto = $('#pmAuto').checked; store.set('pomo', cfg); });
    $('#pmTask').value = store.get('pomoTask', ''); $('#pmTask').addEventListener('input', () => store.set('pomoTask', $('#pmTask').value));
    let mode = 'work', total, remain, endAt, run = false;
    const dur = (m) => (m === 'work' ? cfg.w : m === 'short' ? cfg.s : cfg.l) * 60;
    const label = { work: 'Odak', short: 'Kısa mola', long: 'Uzun mola' };
    function setMode(m) { mode = m; run = false; total = remain = dur(m); $$('#pmModes .tab').forEach((t) => t.classList.toggle('active', t.dataset.mode === m)); $('#pmCard').classList.toggle('break', m !== 'work'); ui(); draw(); }
    const ui = () => { $('#pmStart').textContent = run ? 'Duraklat' : remain < total ? 'Devam' : 'Başlat'; $('#pmInfo').textContent = `${label[mode]} · Bugün ${cnt.n} pomodoro`; };
    function draw() {
      const r = run ? (endAt - Date.now()) / 1000 : remain; const s = Math.max(0, Math.ceil(r));
      $('#pmT').textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; ringSet($('#pmRing'), r / total);
      if (run) document.title = `${pad(Math.floor(s / 60))}:${pad(s % 60)} ${label[mode]} | Alp Tek`;
      if (run && r <= 0) complete();
    }
    function complete() {
      run = false; beep('bell', .5);
      if (mode === 'work') { cnt.n++; store.set('pomoCount', cnt); }
      const next = mode === 'work' ? (cnt.n % cfg.n === 0 ? 'long' : 'short') : 'work';
      notify(mode === 'work' ? '🍅 Pomodoro tamamlandı!' : '⏰ Mola bitti', mode === 'work' ? `${label[next]} zamanı.` : 'Odaklanma zamanı.');
      setMode(next); if (cfg.auto) toggle(); else document.title = `${label[next]} hazır | Alp Tek`;
    }
    function toggle() { if (run) { remain = (endAt - Date.now()) / 1000; run = false; } else { askNotify(); endAt = Date.now() + remain * 1000; run = true; } ui(); }
    $('#pmStart').addEventListener('click', toggle);
    $('#pmSkip').addEventListener('click', () => { remain = 0; endAt = Date.now(); run = true; complete(); });
    $('#pmReset').addEventListener('click', () => setMode(mode));
    $$('#pmModes .tab').forEach((t) => t.addEventListener('click', () => setMode(t.dataset.mode)));
    document.addEventListener('keydown', (e) => { if (e.code === 'Space' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); toggle(); } });
    setMode('work'); setInterval(draw, 200);
  }

  /* ---------- Namaz vakitleri ---------- */
  function namaz() {
    const IL = 'Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkari,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kilis,Kırıkkale,Kırklareli,Kırşehir,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Şanlıurfa,Siirt,Sinop,Şırnak,Sivas,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak'.split(',');
    const API = { Kocaeli: 'Izmit', Hatay: 'Antakya', Sakarya: 'Adapazari' };
    const ascii = (s) => s.replace(/[çÇ]/g, 'c').replace(/[ğĞ]/g, 'g').replace(/ı/g, 'i').replace(/İ/g, 'I').replace(/[öÖ]/g, 'o').replace(/[şŞ]/g, 's').replace(/[üÜ]/g, 'u');
    const sel = $('#nmCity'); sel.innerHTML = IL.map((c) => `<option>${c}</option>`).join(''); sel.value = store.get('nmCity', 'İstanbul');
    const V = [['Fajr', 'İmsak'], ['Sunrise', 'Güneş'], ['Dhuhr', 'Öğle'], ['Asr', 'İkindi'], ['Maghrib', 'Akşam'], ['Isha', 'Yatsı']];
    let days = [], timer;
    const dstr = (ms) => { const d = ist(ms); return `${pad(d.getUTCDate())}-${pad(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`; };
    async function get(city, ds) {
      const key = 'nm:' + city + ':' + ds; const c = store.get(key, null); if (c) return c;
      const r = await fetch(`https://api.aladhan.com/v1/timingsByCity/${ds}?city=${encodeURIComponent(ascii(API[city] || city))}&country=Turkey&method=13`);
      const j = await r.json(); if (j.code !== 200) throw new Error('api');
      const t = {}; V.forEach(([k]) => (t[k] = j.data.timings[k].slice(0, 5)));
      Object.keys(localStorage).filter((k) => k.startsWith('at:nm:') && !k.includes(ds)).forEach((k) => localStorage.removeItem(k));
      store.set(key, t); return t;
    }
    const toMs = (ds, hhmm) => { const [d, m, y] = ds.split('-'); return Date.parse(`${y}-${m}-${d}T${hhmm}:00+03:00`); };
    async function load() {
      const city = sel.value; store.set('nmCity', city); $('#nmSrc').textContent = 'Yükleniyor…';
      try {
        const d1 = dstr(Sync.now()), d2 = dstr(Sync.now() + DAY);
        const [a, b] = await Promise.all([get(city, d1), get(city, d2)]);
        days = [{ ds: d1, t: a }, { ds: d2, t: b }];
        $('#nmSrc').textContent = 'Diyanet hesaplama yöntemi';
        $('#nmGrid').innerHTML = V.map(([k, n]) => `<div class="prayer" data-k="${k}"><span>${n}</span><b>${a[k]}</b></div>`).join('');
        $('#nmDate').textContent = `${city} · ${istDateText(Sync.now())}`;
        clearInterval(timer); timer = every(1000, tick);
      } catch (e) { $('#nmSrc').textContent = '⚠️ Vakitler alınamadı. İnternet bağlantınızı kontrol edin.'; }
    }
    function tick() {
      const now = Sync.now(); if (dstr(now) !== days[0].ds) return load();
      const list = days.flatMap((d) => V.map(([k, n]) => ({ k, n, t: toMs(d.ds, d.t[k]), today: d === days[0] })));
      const next = list.find((x) => x.t > now);
      $$('.prayer').forEach((p) => { const it = list.find((x) => x.today && x.k === p.dataset.k); p.classList.toggle('past', it.t <= now); p.classList.toggle('next', next && next.today && next.k === p.dataset.k); });
      if (next) { $('#nmNextName').textContent = `${next.n.toUpperCase()} VAKTİNE KALAN${next.today ? '' : ' (YARIN)'}`; $('#nmLeft').textContent = hms((next.t - now) / 1000); document.title = `${next.n} ${hms((next.t - now) / 1000)} · ${sel.value} Namaz Vakitleri | Alp Tek`; }
    }
    sel.addEventListener('change', load); load();
  }

  /* ---------- Yılbaşı: gizli Noel sürprizi 🎄 ---------- */
  function yilbasiEgg() {
    const card = $('.counter-card');
    function jingle() { // Jingle Bells (1857, kamu malı)
      const N = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
      const song = 'E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2'.split(' ');
      try {
        const a = window.AT.audio(); let t = a.currentTime + .05; const beat = .28;
        for (const n of song) {
          const f = N[n[0]], d = parseFloat(n.slice(1)) * beat;
          [[f, .22], [f * 2, .06]].forEach(([fr, v]) => {
            const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = fr;
            g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d * .95 + .15);
            o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .2);
          });
          t += d;
        }
      } catch (e) {}
    }
    const toggle = () => { const v = !window.AT.isXmas(); window.AT.setXmas(v); if (v) { jingle(); toast('🎅 Ho ho ho! Mutlu Noeller ve iyi yıllar!'); } else toast('Yılbaşı modu kapandı ❄️'); };
    // Tetikleyiciler: klavyeden "noel" / "xmas" yaz, sayfa ikonuna hızlıca 5 kez tıkla ya da sayaç altındaki ❄'ye bas
    let buf = '';
    document.addEventListener('keydown', (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || e.key.length !== 1) return;
      buf = (buf + e.key.toLocaleLowerCase('tr')).slice(-6);
      if (buf.endsWith('noel') || buf.endsWith('xmas')) { buf = ''; toggle(); }
    });
    let clicks = [];
    $('.page-ico')?.addEventListener('click', () => { const t = Date.now(); clicks = clicks.filter((x) => t - x < 2000).concat(t); if (clicks.length >= 5) { clicks = []; toggle(); } });
    const flake = document.createElement('button'); flake.className = 'egg-flake'; flake.title = '?'; flake.setAttribute('aria-label', 'Sürpriz'); flake.textContent = '❄'; flake.addEventListener('click', toggle); card.appendChild(flake);
  }

  /* ---------- Ana sayfa ---------- */
  function portal() {
    const T = $('#time'), D = $('#date');
    const tick = () => { const n = Sync.now(), d = ist(n); T.textContent = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`; D.textContent = istDateText(n); setTimeout(tick, 1005 - d.getUTCMilliseconds()); }; tick();
    // En yakın gün büyük yazılır, kalanlar sırayla listelenir
    const box = $('#gnL'), rows = $$('[data-days]'), days = () => {
      const L = rows.map((a) => { let t = Date.parse(a.dataset.days); if (/yilbasi/.test(a.getAttribute('href'))) t = Date.UTC(ist().getUTCFullYear() + 1, 0, 1) - 108e5; return { a, t, k: Math.ceil((t - Sync.now()) / DAY), n: a.querySelector('span').textContent }; }).filter((q) => q.k > -1).sort((a, b) => a.t - b.t);
      rows.forEach((a) => { a.hidden = true; }); L.forEach((q, i) => { const d = ist(q.t); q.a.hidden = i === 0; q.a.querySelector('b').textContent = q.k > 0 ? q.k : 'Bugün'; q.a.querySelector('small').textContent = `${d.getUTCDate()} ${AY[d.getUTCMonth()]} ${GUN[d.getUTCDay()]}`; box.appendChild(q.a); });
      if (L[0]) { const g = $('#gn1'), d = ist(L[0].t); g.href = L[0].a.getAttribute('href'); g.querySelector('b').textContent = L[0].k > 0 ? L[0].k : 'Bugün'; g.querySelector('span').textContent = `gün sonra ${L[0].n}, ${d.getUTCDate()} ${AY[d.getUTCMonth()]}`; }
    }; days(); setInterval(days, 6e4);
    // Ders saatleri girildiyse teneffüse kalan süre ana sayfada da görünür
    const zl = store.get('zil', null), zb = $('#hmZil'); if (zl && zb) { const zt = () => { const d = ist(), w = d.getUTCDay(), m = d.getUTCHours() * 60 + d.getUTCMinutes(); let t = zl.bas.split(':')[0] * 60 + +zl.bas.split(':')[1], r = null; if (w && w < 6 && m >= t) for (let i = 1; i <= zl.say && !r; i++) { t += zl.ders; if (m < t) r = [t - m, i === zl.say ? 'dakika sonra çıkış' : 'dakika sonra teneffüs']; else if (i < zl.say) { t += i === +zl.ogle ? zl.osure : zl.ara; if (m < t) r = [t - m, 'dakika sonra ders']; } } if (r) zb.innerHTML = `<em>${r[0]}</em><b>Ders Zili</b><span>${r[1]}</span>`; }; zt(); setInterval(zt, 15e3); }
    // En son oynanan oyun varsa "devam et" olarak göster
    const G = { fabrika: ['blok-fabrikasi', 'Blok Fabrikası'], evcil: ['evcil-takimi', 'Evcil Takımı'], blok: ['blok-diyari', 'Blok Diyarı'], parkur: ['parkur-kulesi', 'Parkur Kulesi'], maden: ['derin-maden', 'Derin Maden'], atolye: ['zaman-atolyesi', 'Zaman Atölyesi'], kule: ['kadran-savunmasi', 'Kadran Savunması'], devre: ['isik-devresi', 'Işık Devresi'], noel: ['noel-baba', 'Noel Baba Mesaide'], terlik: ['ucan-terlik', 'Uçan Terlik'] }, l = G[store.get('lastGame', '')], p = $('#hmPlay');
    if (l) { p.href = `/oyunlar/${l[0]}/`; p.textContent = `${l[1]}: devam et`; }
  }

  const map = { yilbasi: yilbasiEgg, home: portal, saat: home, dunya, cevirici, hafta, gerisayim, tatiller, kalan: () => dayCalc('kalan'), oldu: () => dayCalc('oldu'), fark, uyku, yas, unix, alarm, krono, zamanlayici, pomodoro, namaz };
  try { if (map[page]) map[page](); counters(); window.__toolsReady = true; } catch (e) { console.error(e); }
})();
