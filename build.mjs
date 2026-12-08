// Générateur statique sans dépendance : `node build.mjs` → dist/
import fs from 'node:fs';
import path from 'node:path';
import cfg from './site.config.mjs';

const C = {};
for (const l of cfg.langs) C[l] = (await import(`./content/${l}.mjs`)).default;
const OUT = 'dist';
const TOURS = ['tangier', 'marbella', 'malaga'];
const PAGES = ['home', ...TOURS, 'book', 'privacy'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugOf = (l, k) => (k === 'home' ? '' : TOURS.includes(k) ? C[l].tours[k].slug : C[l][k].slug);
const href = (l, k) => `/${l}/${slugOf(l, k) ? slugOf(l, k) + '/' : ''}`;
const abs = (p) => cfg.domain + p;
const wa = (text) => (cfg.whatsapp ? `https://wa.me/${cfg.whatsapp}${text ? '?text=' + encodeURIComponent(text) : ''}` : '');
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const legal = cfg.legalName || cfg.brand;

// Illustration originale (ruelle bleue stylisée) utilisée tant qu'aucune photo n'est fournie.
const art = (v = 0) => {
  const hues = [['#1d4fb8', '#3f7be0', '#8fb6f2'], ['#173f9a', '#2f68d1', '#7ea8ee'], ['#2259c7', '#4c86e6', '#a3c3f5'], ['#1a47a8', '#3a73da', '#89b0f0']][v % 4];
  const houses = [[0, 150, 120, 150], [100, 110, 110, 190], [195, 140, 95, 160], [275, 95, 125, 205], [385, 130, 100, 170], [470, 105, 130, 195]];
  return `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="s${v}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0fa"/><stop offset="1" stop-color="#f4f8ff"/></linearGradient></defs>
<rect width="600" height="300" fill="url(#s${v})"/><circle cx="${470 - v * 90}" cy="62" r="26" fill="#fff" opacity=".9"/>
<path d="M0 150 L90 70 L170 130 L260 50 L360 135 L450 80 L600 150 V300 H0Z" fill="#b9cff3"/>
<path d="M0 180 L120 120 L230 170 L330 110 L460 175 L600 125 V300 H0Z" fill="#9dbbee"/>
${houses.map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${hues[(i + v) % 3]}"/><rect x="${x}" y="${y}" width="${w}" height="7" fill="#fff" opacity=".55"/><path d="M${x + w / 2 - 13} 300 V${y + h - 62} a13 13 0 0 1 26 0 V300Z" fill="#0f2f7a"/><rect x="${x + 14}" y="${y + 26}" width="15" height="20" rx="7" fill="#eaf2ff" opacity=".85"/><rect x="${x + w - 30}" y="${y + 34}" width="15" height="20" rx="7" fill="#eaf2ff" opacity=".85"/>`).join('')}
<circle cx="52" cy="282" r="9" fill="#c8623a"/><circle cx="548" cy="284" r="8" fill="#c8623a"/><rect x="0" y="292" width="600" height="8" fill="#0f2f7a"/></svg>`;
};
const media = (key, i, alt) => (cfg.photos[key] ? `<img src="/img/${cfg.photos[key]}" alt="${esc(alt)}" loading="${key === 'hero' ? 'eager' : 'lazy'}" width="1200" height="600">` : art(i));

const price = (l, k) => {
  const t = C[l].t, p = cfg.prices[k];
  return p ? `<p class="price"><span>${t.priceFrom}</span> <strong>${p} €</strong> <span>${t.perGroup}</span></p>` : `<p class="price ask">${t.priceAsk}</p>`;
};

function layout(l, key, { title, desc, body, schema = [], noindex = false }) {
  const c = C[l], t = c.t, url = href(l, key);
  const alts = cfg.langs.map((x) => `<link rel="alternate" hreflang="${x}" href="${abs(href(x, key))}">`).join('\n') +
    `\n<link rel="alternate" hreflang="x-default" href="${abs(href(cfg.defaultLang, key))}">`;
  const crumbs = key === 'home' ? [] : [ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: t.home, item: abs(href(l, 'home')) },
    { '@type': 'ListItem', position: 2, name: TOURS.includes(key) ? c.tours[key].card : c[key].h1, item: abs(url) }] })];
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(url)}">\n${alts}`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(cfg.brand)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${abs(url)}">
<meta property="og:locale" content="${c.locale}">
<meta property="og:image" content="${abs('/og.png')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1d4fb8">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
${[...schema.map(ld), ...crumbs].join('\n')}
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top">
  <div class="wrap bar">
    <a class="logo" href="${href(l, 'home')}"><span class="mark" aria-hidden="true"></span>${esc(cfg.brand)}</a>
    <nav aria-label="${t.menu}">
      ${TOURS.map((k) => `<a href="${href(l, k)}"${k === key ? ' aria-current="page"' : ''}>${c.tours[k].card}</a>`).join('')}
      <a class="btn sm" href="${href(l, 'book')}">${t.book}</a>
    </nav>
    <div class="langs">${cfg.langs.map((x) => `<a href="${href(x, key)}" hreflang="${x}" lang="${x}"${x === l ? ' aria-current="true"' : ''} title="${C[x].langName}">${x.toUpperCase()}</a>`).join('')}</div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap cols">
    <div><p class="logo"><span class="mark" aria-hidden="true"></span>${esc(cfg.brand)}</p><p>${t.tagline}</p></div>
    <div><h2>${t.tours}</h2>${TOURS.map((k) => `<a href="${href(l, k)}">${c.tours[k].card}</a>`).join('')}</div>
    <div><h2>${t.book}</h2><a href="${href(l, 'book')}">${c.book.h1}</a><a href="mailto:${cfg.email}">${cfg.email}</a>${cfg.whatsapp ? `<a href="${wa()}" rel="noopener">${t.whatsapp}</a>` : ''}<a href="${href(l, 'privacy')}">${t.privacy}</a></div>
  </div>
  <p class="wrap legal">© ${new Date().getFullYear()} ${esc(legal)}. ${t.rights}</p>
</footer>
${cfg.whatsapp ? `<a class="wa" href="${wa()}" rel="noopener" aria-label="${t.whatsapp}">${t.whatsapp}</a>` : ''}
<script src="/app.js" defer></script>
</body>
</html>`;
}

const faqBlock = (t, faq) => `<section class="wrap narrow"><h2>${t.faq}</h2><div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>`;
const faqLd = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const cards = (l, list) => `<div class="cards">${list.map((k) => { const tr = C[l].tours[k]; return `<a class="card" href="${href(l, k)}"><div class="pic">${media(k, TOURS.indexOf(k) + 1, tr.h1)}</div><div class="in"><h3>${tr.card}</h3><p>${tr.cardText}</p>${price(l, k)}<span class="more">${C[l].t.seeTour} →</span></div></a>`; }).join('')}</div>`;

function form(l, preset) {
  const c = C[l], f = c.t.form;
  return `<form class="form" data-booking data-email="${cfg.email}" data-wa="${cfg.whatsapp}" data-lang="${l}" data-ok="${esc(f.ok)}" data-fail="${esc(f.fail)}" data-sending="${esc(f.sending)}" novalidate>
<p class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></p>
<label>${f.tour}<select name="tour" required>${TOURS.map((k) => `<option value="${esc(c.tours[k].card)}"${k === preset ? ' selected' : ''}>${c.tours[k].card} → Chefchaouen</option>`).join('')}</select></label>
<div class="two"><label>${f.date}<input type="date" name="date" required></label><label>${f.people}<input type="number" name="people" min="1" max="50" value="2" required></label></div>
<div class="two"><label>${f.name}<input name="name" autocomplete="name" required></label><label>${f.email}<input type="email" name="email" autocomplete="email" required></label></div>
<label>${f.phone}<input type="tel" name="phone" autocomplete="tel"></label>
<label>${f.pickup}<input name="pickup"></label>
<label>${f.message}<textarea name="message" rows="3"></textarea></label>
<button class="btn" type="submit">${f.send}</button>
<p class="hint">${f.note} ${f.consent} <a href="${href(l, 'privacy')}">${c.t.privacy}</a></p>
<div class="status" role="status" aria-live="polite"></div>
</form>`;
}

function home(l) {
  const c = C[l], h = c.home, t = c.t;
  const org = { '@context': 'https://schema.org', '@type': 'TravelAgency', name: cfg.brand, url: abs(href(l, 'home')), email: cfg.email, description: h.desc,
    areaServed: ['Chefchaouen', 'Tangier', 'Marbella', 'Málaga'], availableLanguage: ['es', 'en', 'fr'], ...(cfg.whatsapp ? { telephone: '+' + cfg.whatsapp } : {}) };
  const body = `<section class="hero"><div class="art">${media('hero', 0, h.h1)}</div><div class="wrap copy"><h1>${h.h1}</h1><p class="lead">${h.lead}</p><p class="acts"><a class="btn" href="${href(l, 'book')}">${t.askQuote}</a><a class="btn ghost" href="#tours">${t.tours}</a></p></div></section>
<section class="wrap" id="tours"><h2>${h.toursTitle}</h2>${cards(l, TOURS)}</section>
<section class="band"><div class="wrap"><h2>${h.whyTitle}</h2><div class="grid4">${h.why.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></div></section>
<section class="wrap"><h2>${h.howTitle}</h2><ol class="steps">${h.how.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></section>
${faqBlock(t, h.faq)}
<section class="wrap narrow cta"><h2>${c.book.h1}</h2><p>${c.book.lead}</p><a class="btn" href="${href(l, 'book')}">${t.askQuote}</a></section>`;
  return layout(l, 'home', { title: h.title, desc: h.desc, body, schema: [org, { '@context': 'https://schema.org', '@type': 'WebSite', name: cfg.brand, url: abs('/'), inLanguage: cfg.langs }, faqLd(h.faq)] });
}

function tour(l, k) {
  const c = C[l], t = c.t, tr = c.tours[k], p = cfg.prices[k];
  const trip = { '@context': 'https://schema.org', '@type': 'TouristTrip', name: tr.h1, description: tr.desc, url: abs(href(l, k)), inLanguage: l,
    touristType: 'Private tour', provider: { '@type': 'TravelAgency', name: cfg.brand, url: abs(href(l, 'home')) },
    itinerary: { '@type': 'ItemList', itemListElement: tr.itinerary.map(([n, d], i) => ({ '@type': 'ListItem', position: i + 1, name: n, description: d })) },
    ...(p ? { offers: { '@type': 'Offer', price: p, priceCurrency: 'EUR', url: abs(href(l, 'book')), availability: 'https://schema.org/InStock' } } : {}) };
  const body = `<section class="hero small"><div class="art">${media(k, TOURS.indexOf(k) + 1, tr.h1)}</div><div class="wrap copy"><p class="crumb"><a href="${href(l, 'home')}">${t.home}</a> / ${tr.card}</p><h1>${tr.h1}</h1><p class="lead">${tr.lead}</p></div></section>
<section class="wrap split">
<div>
<dl class="facts">${tr.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
<h2>${t.itinerary}</h2><ol class="route">${tr.itinerary.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol>
<div class="inc"><div><h2>${t.included}</h2><ul class="yes">${tr.included.map((x) => `<li>${x}</li>`).join('')}</ul></div><div><h2>${t.notIncluded}</h2><ul class="no">${tr.notIncluded.map((x) => `<li>${x}</li>`).join('')}</ul></div></div>
</div>
<aside class="box" id="book"><h2>${t.bookNow}</h2>${price(l, k)}${form(l, k)}</aside>
</section>
${faqBlock(t, tr.faq)}
<section class="wrap"><h2>${t.otherTours}</h2>${cards(l, TOURS.filter((x) => x !== k))}</section>`;
  return layout(l, k, { title: tr.title, desc: tr.desc, body, schema: [trip, faqLd(tr.faq)] });
}

function book(l) {
  const c = C[l], b = c.book;
  const body = `<section class="wrap narrow page"><h1>${b.h1}</h1><p class="lead">${b.lead}</p><div class="box">${form(l, 'tangier')}</div>
<p class="alt"><a href="mailto:${cfg.email}">${cfg.email}</a>${cfg.whatsapp ? ` · <a href="${wa()}" rel="noopener">${c.t.whatsapp}</a>` : ''}</p></section>`;
  return layout(l, 'book', { title: b.title, desc: b.desc, body });
}

function privacy(l) {
  const p = C[l].privacy, fill = (s) => esc(s).replaceAll('{legal}', esc(legal)).replaceAll('{email}', `<a href="mailto:${cfg.email}">${cfg.email}</a>`);
  const body = `<section class="wrap narrow page prose"><h1>${p.h1}</h1>${p.body.map(([a, b]) => `<h2>${a}</h2><p>${fill(b)}</p>`).join('')}</section>`;
  return layout(l, 'privacy', { title: p.title, desc: p.h1 + ' — ' + cfg.brand, body });
}

// ── écriture ────────────────────────────────────────────────
fs.rmSync(OUT, { recursive: true, force: true });
const write = (p, s) => { const f = path.join(OUT, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const render = { home, book, privacy };
for (const l of cfg.langs) for (const k of PAGES) write(href(l, k) + 'index.html', TOURS.includes(k) ? tour(l, k) : render[k](l));

const d = cfg.defaultLang;
write('404.html', layout(d, 'home', { title: C[d].t.notFound + ' | ' + cfg.brand, desc: C[d].t.notFoundText, noindex: true,
  body: `<section class="wrap narrow page cta"><h1>${C[d].t.notFound}</h1><p>${C[d].t.notFoundText}</p><p class="acts">${cfg.langs.map((x) => `<a class="btn ghost" href="${href(x, 'home')}">${C[x].langName}</a>`).join('')}</p></section>` }));

const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${cfg.langs.flatMap((l) => PAGES.map((k) =>
  `<url><loc>${abs(href(l, k))}</loc><lastmod>${today}</lastmod>${cfg.langs.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${abs(href(x, k))}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${abs(href(d, k))}"/></url>`)).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${abs('/sitemap.xml')}\n`);
write('_redirects', `/ /${d}/ 302\n`);
write('_headers', `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n/styles.css\n  Cache-Control: public, max-age=86400\n/app.js\n  Cache-Control: public, max-age=86400\n/img/*\n  Cache-Control: public, max-age=2592000\n`);
write('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#1d4fb8"/><path d="M10 26V15a6 6 0 0 1 12 0v11Z" fill="#fff"/><circle cx="16" cy="16" r="2" fill="#c8623a"/></svg>`);
for (const f of ['styles.css', 'app.js', 'og.png']) fs.copyFileSync(path.join('src', f), path.join(OUT, f));
if (fs.existsSync('src/img')) fs.cpSync('src/img', path.join(OUT, 'img'), { recursive: true });
console.log(`OK — ${cfg.langs.length * PAGES.length} pages → ${OUT}/`);
