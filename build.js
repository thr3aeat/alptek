// Alp Tek — statik site üreticisi. Kullanım: node build.js  → ./dist
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
let esbuild;
try { esbuild = require('esbuild'); } catch (e) { // yayın ortamında bağımlılık kurulu değilse kur; kurulamazsa derleme hata verip durur
  require('child_process').execSync('npm install --no-audit --no-fund', { cwd: __dirname, stdio: 'inherit' });
  esbuild = require('esbuild');
}
const { pages, groups, site } = require('./src/pages');
const icons = require('./src/icons');

const SITE_URL = (process.env.SITE_URL || site.url).replace(/\/$/, '');
const DIST = path.join(__dirname, 'dist');
const SRC = path.join(__dirname, 'src');
const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const walk = (d) => fs.readdirSync(d).sort().reduce((a, f) => { const p = path.join(d, f); return a.concat(fs.statSync(p).isDirectory() ? walk(p) : p); }, []);
// Sürüm = içerik özeti: dosya değişmediyse ziyaretçinin önbelleği geçerli kalır
const VERSION = walk(SRC).concat(__filename).reduce((h, f) => h.update(fs.readFileSync(f)), crypto.createHash('sha1')).digest('hex').slice(0, 10);
const js = (code, target = 'es2015') => esbuild.transformSync(code, { loader: 'js', format: 'iife', target, minify: true, charset: 'utf8' }).code.trim();
const inlineSafe = (s) => s.replace(/<\/(script|style)/gi, '<\\/$1');
const CSS = esbuild.transformSync(read('assets/style.css') + read('assets/game.css') + read('assets/theme.css'), { loader: 'css', target: ['chrome49', 'safari10'], minify: true, charset: 'utf8' }).code.trim();
const HEAD_JS = inlineSafe(js(read('head.js'), 'es5')), BOOT_JS = inlineSafe(js(read('boot.js'), 'es5'));
const GOOGLE_VERIFY = process.env.GOOGLE_SITE_VERIFICATION || site.googleVerify || '';

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const href = (p) => (p.slug ? `/${p.slug}/` : '/');
const ico = (n, c = '') => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true">${icons[n] || icons.clock}</svg>`;

function nav(active) {
  return groups.map((g) => {
    const items = pages.filter((p) => p.group === g.id).map((p) =>
      `<a class="nav-item${p.id === active ? ' active' : ''}" href="${href(p)}" data-id="${p.id}">${ico(p.icon)}<span>${p.nav}</span>${p.badge ? `<em class="badge">${p.badge}</em>` : ''}</a>`).join('');
    return `<div class="nav-group g-${g.id}">${g.label ? `<div class="nav-label">${g.label}</div>` : ''}${items}</div>`;
  }).join('');
}

const adSlot = (kind) => site.adsenseClient
  ? `<div class="ad ad-${kind}"><ins class="adsbygoogle" style="display:block" data-ad-client="${site.adsenseClient}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>`
  : '';

const navData = JSON.stringify(pages.filter((x) => !x.hidden).map((x) => ({ id: x.id, t: x.nav, h: href(x), i: x.icon, g: x.group, k: x.keywords || '' })));

function layout(p) {
  const url = SITE_URL + href(p);
  const title = p.id === 'home' ? `${site.name} · Canlı Saat, Oyunlar ve Zaman Araçları` : `${p.title} | ${site.name}`;
  const faq = p.faq ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })}</script>` : '';
  const faqHtml = p.faq ? `<h2>Sıkça Sorulan Sorular</h2><div class="faq">${p.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>` : '';
  return `<!DOCTYPE html>
<html lang="tr" data-theme="dark">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${p.desc}">
<link rel="canonical" href="${url}">
${GOOGLE_VERIFY ? `<meta name="google-site-verification" content="${GOOGLE_VERIFY}">` : ""}
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#13271f">
<meta property="og:type" content="website"><meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${p.desc}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}/assets/og.svg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/icon-192.png">
<link rel="manifest" href="/manifest.webmanifest">
<script>${HEAD_JS}</script>
<style>${CSS}</style>
${site.adsenseClient ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsenseClient}" crossorigin="anonymous"></script>` : ''}
${faq}
</head>
<body data-page="${p.id}" data-g="${p.group || ''}"${p.game ? ' class="game-page"' : ''}>
<aside class="sidebar" id="sidebar">
  <a class="brand" href="/"><span class="logo">${ico('logo')}</span><span><b>Alp Tek</b><small>Alp Yazılım</small></span></a>
  <button class="search-btn" data-open-palette>${ico('search')}<span>Araç ara…</span><kbd>Ctrl K</kbd></button>
  <div class="nav-fav" id="navFav"></div>
  <nav class="nav">${nav(p.id)}</nav>
  <div class="side-foot"><span class="dot-live"></span><span id="sideClock" class="mono">--:--:--</span><span class="muted">İstanbul</span></div>
</aside>
<div class="scrim" id="scrim"></div>
<div class="shell">
  <header class="topbar">
    <button class="icon-btn only-mobile" id="menuBtn" aria-label="Menü">${ico('menu')}</button>
    <div class="crumb">${p.id === 'home' ? '' : `<a href="/">Ana Sayfa</a>${ico('chev')}`}<span>${p.nav}</span></div>
    <div class="top-actions">
      <button class="icon-btn" data-open-palette aria-label="Ara">${ico('search')}</button>
      <button class="icon-btn fav-toggle" id="favBtn" aria-label="Favorilere ekle" title="Favorilere ekle">${ico('star')}</button>
      <button class="icon-btn" id="shareBtn" aria-label="Paylaş" title="Paylaş">${ico('share')}</button>
      <button class="icon-btn" id="liteBtn" aria-label="Hafif mod" title="Hafif mod: eski ve yavaş cihazlarda efektleri kapatır">${ico('bolt')}</button>
      <div class="accent-pick" id="accentPick" title="Vurgu rengi"><button data-accent="sari" aria-label="Sarı"></button><button data-accent="cyan"></button><button data-accent="emerald"></button><button data-accent="amber"></button><button data-accent="rose"></button></div>
      <button class="icon-btn" id="setBtn" aria-label="Ayarlar" title="Ayarlar">${ico('sliders')}</button>
      <button class="icon-btn" id="themeBtn" aria-label="Tema değiştir" title="Tema">${ico('sun', 'i-sun')}${ico('moon', 'i-moon')}</button>
    </div>
  </header>
  <main class="main">
    ${adSlot('top')}
    ${p.id === 'home' ? '' : `<div class="page-head"><span class="page-ico">${ico(p.icon)}</span><div><h1>${p.title}</h1><p>${p.lead || p.desc}</p></div></div>`}
    <div class="tool" id="tool">${p.tool}</div>
    <script>${BOOT_JS}</script>
    ${adSlot('mid')}
    ${p.article ? `<article class="article card">${p.article}${faqHtml}</article>` : ''}
    ${p.related !== false ? related(p) : ''}
  </main>
  <footer class="footer">
    <div><b>Alp Tek</b> · Alp Yazılım © <span id="year">2026</span></div>
    <div class="foot-links"><a href="/hakkinda/">Hakkında</a><a href="/gizlilik/">Gizlilik</a><a href="/sitemap.xml">Site Haritası</a></div>
  </footer>
</div>
<div class="palette" id="palette" hidden><div class="palette-box"><div class="palette-in">${ico('search')}<input id="paletteInput" placeholder="Araç ara… (ör. alarm, yks, hafta)" autocomplete="off"><kbd>Esc</kbd></div><div class="palette-list" id="paletteList"></div></div></div>
<div class="toast" id="toast"></div>
<script defer src="/assets/app.js?v=${VERSION}"></script>
${p.game ? `<script defer src="/assets/games/core.js?v=${VERSION}"></script>
<script defer src="/assets/games/${p.game}.js?v=${VERSION}"></script>` : `<script defer src="/assets/tools.js?v=${VERSION}"></script>${p.id === 'home' ? `<script defer src="/assets/games/hub.js?v=${VERSION}"></script>
<script defer src="/assets/bogaz.js?v=${VERSION}"></script>` : ''}${p.sinif ? `<script defer src="/assets/sinif.js?v=${VERSION}"></script>` : ''}`}
</body>
</html>`;
}

function related(p) {
  const pool = pages.filter((x) => !x.hidden && x.id !== p.id && (p.id === 'home' ? true : x.group === p.group || x.id === 'home'));
  const list = p.id === 'home' ? [] : pool.slice(0, 6);
  if (!list.length) return '';
  return `<section class="related"><h2>Diğer araçlar</h2><div class="tool-grid">${list.map(card).join('')}</div></section>`;
}
const card = (x) => `<a class="tool-card" href="${href(x)}"><span class="tc-ico">${ico(x.icon)}</span><span class="tc-t">${x.nav}</span><span class="tc-d">${x.short || ''}</span></a>`;

// Ana sayfadaki araç ızgarası
const homeDays = pages.filter((p) => /data-target="/.test(p.tool || '') && p.group === 'sayac').map((p) => { const m = p.tool.match(/data-target="([^"]+)"/); return `<a href="${href(p)}" data-days="${m[1]}"><b>–</b><span>${p.nav.replace(' Sayacı', '')}</span><small></small></a>`; }).join('');
const homeSinif = pages.filter((p) => p.group === 'sinif').map((p) => `<a href="${href(p)}"${p.id === 'zil' ? ' id="hmZil"' : ''}>${ico(p.icon)}<b>${p.nav}</b><span>${p.short}</span></a>`).join('');
const homeGrid = groups.filter((g) => g.id !== 'ana').map((g) => `<div data-g="${g.id}"><h3>${g.label}</h3>${pages.filter((p) => p.group === g.id && !p.hidden).map((x) => `<a href="${href(x)}">${x.nav}</a>`).join('')}</div>`).join('');

for (const p of pages) {
  if (p.tool) p.tool = p.tool.replace('{{HOME_GRID}}', homeGrid).replace('{{HOME_DAYS}}', homeDays).replace('{{HOME_SINIF}}', homeSinif);
  const dir = p.slug ? path.join(DIST, p.slug) : DIST;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), layout(p));
}

// 404
fs.writeFileSync(path.join(DIST, '404.html'), layout({ id: '404', slug: '404', nav: 'Sayfa bulunamadı', title: 'Sayfa bulunamadı', icon: 'hourglass', desc: 'Aradığınız sayfa bulunamadı.', lead: 'Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir. Zaman herkesi yanıltır.', tool: `<div class="card center"><p class="big-num">404</p><a class="btn primary" href="/">Ana sayfaya dön</a></div>`, related: false }));

// Statik dosyalar
const copy = (src, dst) => { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); };
for (const f of fs.readdirSync(path.join(SRC, 'assets'))) if (!/\.(js|css)$/.test(f)) copy(path.join(SRC, 'assets', f), path.join(DIST, 'assets', f));
const out = (f, s) => { fs.mkdirSync(path.dirname(path.join(DIST, 'assets', f)), { recursive: true }); fs.writeFileSync(path.join(DIST, 'assets', f), s); };
out('app.js', js(`window.__PAGES=${navData};window.__ICONS=${JSON.stringify(icons)};\n${read('assets/poly.js')}\n${read('assets/app.js')}\n${read('assets/extras.js')}`));
for (const f of ['tools.js', 'bogaz.js', 'sinif.js']) out(f, js(read('assets/' + f)));
for (const f of fs.readdirSync(path.join(SRC, 'games'))) if (/\.js$/.test(f) && f !== 'pages.js') out('games/' + f, js(read('games/' + f)));
for (const f of fs.readdirSync(path.join(__dirname, 'src/root'))) copy(path.join(__dirname, 'src/root', f), path.join(DIST, f));
// service worker sürümü
const swp = path.join(DIST, 'sw.js');
fs.writeFileSync(swp, fs.readFileSync(swp, 'utf8').replace(/__VERSION__/g, VERSION));

// sitemap + robots
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${SITE_URL}${href(p)}</loc><lastmod>${today}</lastmod><priority>${p.id === 'home' ? '1.0' : '0.8'}</priority></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
if (site.adsenseClient) fs.writeFileSync(path.join(DIST, 'ads.txt'), `google.com, ${site.adsenseClient.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);

console.log(`✓ ${pages.length} sayfa üretildi → dist/ (SITE_URL=${SITE_URL})`);
