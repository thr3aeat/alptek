/* Alp Tek — ortak çekirdek */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k, d) { try { const v = localStorage.getItem('at:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('at:' + k, JSON.stringify(v)); } catch (e) {} },
  };
  const pad = (n, l = 2) => String(Math.floor(Math.abs(n))).padStart(l, '0');
  const TZ = 'Europe/Istanbul';
  const fmtCache = {};
  const fmt = (opts, tz = TZ) => { const k = tz + JSON.stringify(opts); return fmtCache[k] || (fmtCache[k] = new Intl.DateTimeFormat('tr-TR', { timeZone: tz, ...opts })); };
  const ico = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${(window.__ICONS || {})[n] || ''}</svg>`;
  const nf = new Intl.NumberFormat('tr-TR');

  /* ---------- Zaman senkronizasyonu ---------- */
  const Sync = {
    offset: store.get('offset', 0), rtt: null, ok: false, source: '', accuracy: null, listeners: [],
    now() { return Date.now() + this.offset; },
    on(fn) { this.listeners.push(fn); if (this.ok || this.failed) fn(this); },
    emit() { this.listeners.forEach((f) => { try { f(this); } catch (e) { console.error(e); } }); },
  };
  const LITE = () => document.documentElement.classList.contains('lite');
  const conn = navigator.connection || {};
  const slowNet = () => !!conn.saveData || /2g|3g/.test(conn.effectiveType || '');
  const sources = [
    { name: 'timeapi.io', url: 'https://timeapi.io/api/time/current/zone?timeZone=UTC', parse: (j) => Date.parse(String(j.dateTime).slice(0, 23) + 'Z') },
  ];
  async function sampleOnce(src) {
    const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 2500);
    const t0 = performance.now(), w0 = Date.now();
    const r = await fetch(src.url + (src.url.includes('?') ? '&' : '?') + '_=' + Math.random(), { cache: 'no-store', signal: ctrl.signal });
    clearTimeout(to);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json(); const rtt = performance.now() - t0;
    const server = src.parse(j); if (!isFinite(server)) throw new Error('parse');
    return { offset: server - (w0 + rtt / 2), rtt };
  }
  // Kendi sunucumuzun (CDN) Date başlığı: saniye çözünürlüklü; saniye geçişini yakalayarak ms hassasiyetine iniyoruz
  async function headDate() {
    const t0 = performance.now(), w0 = Date.now();
    const r = await fetch('/robots.txt?_=' + Math.random(), { method: 'HEAD', cache: 'no-store' });
    const rtt = performance.now() - t0; const d = Date.parse(r.headers.get('date'));
    if (!isFinite(d)) throw new Error('no date');
    return { d, mid: w0 + rtt / 2, rtt };
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function sampleHeader() {
    let prev = await headDate();
    const coarse = { offset: prev.d + 500 - prev.mid, rtt: prev.rtt, accuracy: 500 + prev.rtt / 2 };
    if (prev.rtt > 350 || slowNet()) return coarse; // yavaş bağlantıyı onlarca istekle yorma
    const end = performance.now() + 2500;
    for (let i = 0; i < 45 && performance.now() < end; i++) {
      await sleep(20);
      const cur = await headDate();
      if (cur.d > prev.d) {
        const gap = cur.mid - prev.mid; if (gap > 400) return coarse;
        const edge = (prev.mid + cur.mid) / 2;
        return { offset: cur.d - edge, rtt: Math.min(prev.rtt, cur.rtt), accuracy: gap / 2 + Math.min(prev.rtt, cur.rtt) / 4 };
      }
      prev = cur;
    }
    return coarse;
  }
  let syncing = false;
  Sync.sync = async function () {
    if (syncing) return; syncing = true; Sync.syncing = true; Sync.emit();
    let best = null, src = '';
    if (!slowNet()) for (const s of sources) {
      const samples = [];
      for (let i = 0; i < 3 && !(samples[0] && samples[0].rtt > 600); i++) { try { samples.push(await sampleOnce(s)); } catch (e) { if (!samples.length) break; } }
      if (samples.length) { samples.sort((a, b) => a.rtt - b.rtt); best = { ...samples[0], accuracy: samples[0].rtt / 2 }; src = s.name; break; }
    }
    if (!best || best.accuracy > 60) { try { const h = await sampleHeader(); if (!best || h.accuracy < best.accuracy) { best = h; src = 'Alp Tek sunucusu (NTP)'; } } catch (e) {} }
    syncing = false; Sync.syncing = false;
    if (best) {
      Sync.offset = best.offset; Sync.rtt = best.rtt; Sync.accuracy = best.accuracy; Sync.source = src; Sync.ok = true; Sync.failed = false;
      Sync.lastSync = Date.now(); store.set('offset', Math.round(best.offset));
    } else { Sync.failed = true; Sync.ok = false; }
    Sync.emit();
  };
  // Senkron, sayfa tamamen yüklendikten sonra başlar: yavaş ağda sayfayla yarışmaz
  const first = () => setTimeout(() => Sync.sync(), 200);
  if (document.readyState === 'complete') first(); else addEventListener('load', first);
  setInterval(() => Sync.sync(), 10 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Sync.lastSync && Date.now() - Sync.lastSync > 60000) Sync.sync(); });

  /* ---------- Ses ve bildirim ---------- */
  let actx;
  function audio() { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; }
  const patterns = {
    classic: [[880, 0, .12], [880, .18, .12], [880, .36, .12], [880, .54, .12]],
    digital: [[1320, 0, .06], [1320, .1, .06], [1320, .2, .06], [1760, .36, .1]],
    soft: [[523, 0, .5, 'sine'], [659, .25, .5, 'sine'], [784, .5, .7, 'sine']],
    bell: [[1046, 0, 1.4, 'sine'], [1568, 0, 1.0, 'sine'], [2093, 0, .6, 'sine']],
  };
  function beep(kind = 'classic', vol = .35) {
    try {
      const a = audio(), t = a.currentTime;
      (patterns[kind] || patterns.classic).forEach(([f, s, d, type]) => {
        const o = a.createOscillator(), g = a.createGain();
        o.type = type || 'square'; o.frequency.value = f;
        g.gain.setValueAtTime(0, t + s); g.gain.linearRampToValueAtTime(vol * (type ? 1 : .35), t + s + .01); g.gain.exponentialRampToValueAtTime(.0001, t + s + d);
        o.connect(g).connect(a.destination); o.start(t + s); o.stop(t + s + d + .05);
      });
    } catch (e) {}
  }
  let loopTimer = null;
  const alarmLoop = { start(kind) { this.stop(); beep(kind); loopTimer = setInterval(() => beep(kind), 1600); if (navigator.vibrate) navigator.vibrate([400, 200, 400]); }, stop() { clearInterval(loopTimer); loopTimer = null; } };
  async function askNotify() { if ('Notification' in window && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch (e) {} } }
  function notify(title, body) {
    try { if ('Notification' in window && Notification.permission === 'granted') { const n = new Notification(title, { body, icon: '/assets/icon.svg', tag: 'alptek' }); n.onclick = () => { window.focus(); n.close(); }; } } catch (e) {}
  }

  /* ---------- Yardımcılar ---------- */
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200); }
  async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Panoya kopyalandı'); } catch (e) { prompt('Kopyalayın:', text); } }
  async function share(title, url = location.href) {
    if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    copy(url);
  }
  function download(name, content, type = 'text/plain') {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function ics(title, startMs, durMin = 60) {
    const f = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Alp Tek//TR', 'BEGIN:VEVENT', 'UID:' + startMs + '@alptek', 'DTSTAMP:' + f(Date.now()), 'DTSTART:' + f(startMs), 'DTEND:' + f(startMs + durMin * 60000), 'SUMMARY:' + title, 'DESCRIPTION:Alp Tek geri sayım - ' + location.href, 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    download(title.replace(/[^\wğüşıöçĞÜŞİÖÇ -]/g, '') + '.ics', body, 'text/calendar');
  }
  // Kalan süreyi parçalara ayır
  function split(ms) { const s = Math.max(0, Math.floor(ms / 1000)); return { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60, total: s }; }
  function renderCd(el, ms) {
    const p = split(ms);
    for (const u of ['d', 'h', 'm', 's']) {
      const b = el.querySelector(`[data-u="${u}"]`); if (!b) continue;
      const v = u === 'd' ? (p.d > 99 ? String(p.d) : pad(p.d)) : pad(p[u]);
      if (b.textContent !== v) { b.textContent = v; if (!LITE()) { b.classList.remove('tick'); void b.offsetWidth; b.classList.add('tick'); } }
    }
    return p;
  }
  function humanLeft(ms) {
    const p = split(Math.abs(ms));
    if (p.d > 0) return `${nf.format(p.d)} gün ${p.h} sa`;
    if (p.h > 0) return `${p.h} sa ${p.m} dk`;
    return `${p.m} dk ${pad(p.s)} sn`;
  }
  // İstanbul saatine göre bileşenler
  function partsIn(ms, tz = TZ) {
    const o = {}; fmt({ year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', weekday: 'short' }, tz).formatToParts(new Date(ms)).forEach((p) => (o[p.type] = p.value));
    return { y: +o.year, mo: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second, wd: o.weekday };
  }
  function tzOffsetMin(tz, ms = Sync.now()) { const p = partsIn(ms, tz); return Math.round((Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) - Math.floor(ms / 1000) * 1000) / 60000); }
  // Belirli bir saat dilimindeki duvar saatini UTC ms'ye çevir
  function zonedToUtc(y, mo, d, h, mi, tz) { const guess = Date.UTC(y, mo - 1, d, h, mi); const off = tzOffsetMin(tz, guess); let r = guess - off * 60000; const off2 = tzOffsetMin(tz, r); if (off2 !== off) r = guess - off2 * 60000; return r; }
  function fullscreen(el) {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    const fake = () => { el.classList.toggle('fs'); document.body.classList.toggle('has-fs', el.classList.contains('fs')); if (window.AT.onFs) window.AT.onFs(); let ev; try { ev = new Event('resize'); } catch (e) { ev = document.createEvent('Event'); ev.initEvent('resize', false, false); } window.dispatchEvent(ev); }; // iPhone: gerçek tam ekran yok
    const rq = el.requestFullscreen; if (el.classList.contains('fs') || !rq) return fake();
    const open = () => { if (!document.fullscreenElement && !el.classList.contains('fs')) fake(); }; // tarayıcı izin vermezse ya da sessiz kalırsa sayfa içi tam ekran
    try { const r = rq.call(el); if (r && r.catch) r.catch(open); } catch (e) { return open(); }
    setTimeout(open, 900);
  }
  let wake = null;
  document.addEventListener('fullscreenchange', async () => {
    if (document.fullscreenElement) { $$('.fs').forEach((e) => e.classList.remove('fs')); document.body.classList.remove('has-fs'); }
    try { if (document.fullscreenElement && navigator.wakeLock) wake = await navigator.wakeLock.request('screen'); else if (wake) { wake.release(); wake = null; } } catch (e) {}
  });

  /* ---------- Arayüz: menü, tema, favoriler, palet ---------- */
  const prefs = store.get('prefs', {});
  const savePrefs = () => store.set('prefs', prefs);
  const root = document.documentElement;
  $('#menuBtn')?.addEventListener('click', () => document.body.classList.add('nav-open'));
  $('#scrim')?.addEventListener('click', () => document.body.classList.remove('nav-open'));
  $('#themeBtn').addEventListener('click', () => { prefs.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = prefs.theme; savePrefs(); });
  const liteBtn = $('#liteBtn');
  const markLite = () => liteBtn && liteBtn.classList.toggle('on', LITE());
  liteBtn && liteBtn.addEventListener('click', () => { prefs.lite = !LITE(); root.classList.toggle('lite', prefs.lite); savePrefs(); markLite(); toast(prefs.lite ? 'Hafif mod açık: efektler kapatıldı' : 'Hafif mod kapalı'); });
  markLite();
  /* Akıllı tahta */
  const isBoard = () => root.classList.contains('board');
  if (!isBoard() && prefs.board == null && window.__big) { // fareyle değil parmakla kullanılan büyük ekran
    const seen = (e) => { if (e.type === 'pointerdown' && e.pointerType !== 'touch') return; ['pointerdown', 'touchstart'].forEach((k) => removeEventListener(k, seen)); prefs.autoBoard = true; savePrefs(); root.classList.add('board'); keepOn(); };
    ['pointerdown', 'touchstart'].forEach((k) => addEventListener(k, seen, { passive: true }));
  }
  // Tahtada uzun basınca sağ tık menüsü açılmasın, ekran kararmasın
  document.addEventListener('contextmenu', (e) => { if (isBoard() && !e.target.closest('input,textarea,a')) e.preventDefault(); });
  let screenLock = null;
  async function keepOn() { try { if (isBoard() && navigator.wakeLock && !document.hidden && (!screenLock || screenLock.released)) screenLock = await navigator.wakeLock.request('screen'); } catch (e) {} }
  addEventListener('load', keepOn); document.addEventListener('visibilitychange', keepOn);
  // Donanım ölçümü (bir kez): yavaş işlemci ya da ekran kartsız çizim varsa hafif mod
  if (prefs.lite == null && !LITE() && !prefs.hw) addEventListener('load', () => setTimeout(() => {
    let best = 1e9; for (let k = 0; k < 3; k++) { const t = performance.now(); let x = 1; for (let i = 0; i < 3e6; i++) x = (x * 31 + i) | 0; best = Math.min(best, performance.now() - t + (x === .5 ? 1 : 0)); }
    let soft = false;
    try { const gl = document.createElement('canvas').getContext('webgl'), d = gl && gl.getExtension('WEBGL_debug_renderer_info'); soft = !gl || (!!d && /swiftshader|llvmpipe|softpipe|basic render|software/i.test(gl.getParameter(d.UNMASKED_RENDERER_WEBGL))); const lose = gl && gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch (e) { soft = true; }
    prefs.hw = { cpu: Math.round(best), soft }; if (best > 14 || soft) { prefs.autoLite = true; root.classList.add('lite'); markLite(); } savePrefs();
  }, 1200));
  // Cihaz kare hızını tutturamıyorsa hafif moda kendiliğinden geç
  if (prefs.lite == null && !LITE()) addEventListener('load', () => setTimeout(() => {
    let n = 0, slow = 0, last = 0;
    requestAnimationFrame(function f(t) {
      if (last && t - last < 400) { n++; if (t - last > 34) slow++; } last = t;
      if (n < 60) requestAnimationFrame(f); else if (slow > 30 && !document.hidden) { prefs.autoLite = true; savePrefs(); root.classList.add('lite'); markLite(); }
    });
  }, 1500));
  const setAccent = (v) => { prefs.accent = v; window.__look(prefs); savePrefs(); markAccent(); };
  const markAccent = () => $$('#accentPick button').forEach((b) => b.classList.toggle('on', b.dataset.accent === (prefs.accent || 'sari')));
  $$('#accentPick button').forEach((b) => b.addEventListener('click', () => { setAccent(b.dataset.accent); }));
  markAccent();
  window.addEventListener('scroll', () => $('.topbar').classList.toggle('scrolled', scrollY > 4), { passive: true });
  $('#year').textContent = new Date().getFullYear();

  const PAGES = window.__PAGES || [];
  const pageId = document.body.dataset.page;
  const favs = store.get('favs', []);
  function renderFavs() {
    const box = $('#navFav'); const list = favs.map((id) => PAGES.find((p) => p.id === id)).filter(Boolean);
    box.innerHTML = list.length ? `<div class="nav-label">Favoriler</div>` + list.map((p) => `<a class="nav-item${p.id === pageId ? ' active' : ''}" href="${p.h}">${ico(p.i)}<span>${p.t}</span></a>`).join('') : '';
    $('#favBtn').classList.toggle('on', favs.includes(pageId));
  }
  const favBtn = $('#favBtn');
  if (!PAGES.some((p) => p.id === pageId)) favBtn.hidden = true;
  favBtn.addEventListener('click', () => {
    const i = favs.indexOf(pageId); if (i >= 0) { favs.splice(i, 1); toast('Favorilerden çıkarıldı'); } else { favs.push(pageId); toast('Favorilere eklendi ★'); }
    store.set('favs', favs); renderFavs();
  });
  renderFavs();
  $('#shareBtn').addEventListener('click', () => share(document.title));

  // Komut paleti
  const pal = $('#palette'), pin = $('#paletteInput'), plist = $('#paletteList');
  let sel = 0, results = [];
  const norm = (s) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
  function paletteRender() {
    const q = norm(pin.value.trim());
    results = PAGES.filter((p) => !q || norm(p.t + ' ' + p.k).includes(q));
    sel = Math.min(sel, Math.max(0, results.length - 1));
    plist.innerHTML = results.length ? results.map((p, i) => `<a class="pl-item${i === sel ? ' sel' : ''}" href="${p.h}">${ico(p.i)}<span>${p.t}</span>${favs.includes(p.id) ? '<em>★</em>' : ''}</a>`).join('') : '<p class="muted" style="padding:14px">Sonuç bulunamadı.</p>';
  }
  function openPalette() { pal.hidden = false; pin.value = ''; sel = 0; paletteRender(); setTimeout(() => pin.focus(), 10); document.body.classList.remove('nav-open'); }
  const closePalette = () => (pal.hidden = true);
  $$('[data-open-palette]').forEach((b) => b.addEventListener('click', openPalette));
  pal.addEventListener('click', (e) => { if (e.target === pal) closePalette(); });
  pin.addEventListener('input', () => { sel = 0; paletteRender(); });
  pin.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, results.length - 1); paletteRender(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); paletteRender(); e.preventDefault(); }
    else if (e.key === 'Enter' && results[sel]) location.href = results[sel].h;
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPalette() : closePalette(); }
    else if (e.key === 'Escape') { closePalette(); document.body.classList.remove('nav-open'); }
    else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openPalette(); }
  });

  // Tam ekran düğmeleri
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fullscreen]'); if (!b) return;
    const sel = b.dataset.fullscreen; fullscreen(sel ? $(sel) : b.closest('.card'));
  });

  // Kenar çubuğu saati
  const sideClock = $('#sideClock');
  const hms = fmt({ hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  setInterval(() => { sideClock.textContent = hms.format(new Date(Sync.now())); }, 500);

  // PWA
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));

  window.AT = { LITE, prefs, savePrefs, setAccent, fullscreen, $, $$, store, pad, fmt, TZ, Sync, beep, alarmLoop, askNotify, notify, toast, copy, share, download, ics, split, renderCd, humanLeft, partsIn, tzOffsetMin, zonedToUtc, nf, ico, audio };
})();
