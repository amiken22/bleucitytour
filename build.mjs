// Générateur statique sans dépendance : `node build.mjs` → dist/
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const ver = (f) => crypto.createHash('sha1').update(fs.readFileSync(path.join('src', f))).digest('hex').slice(0, 8);

// Google Analytics 4 (propriété « Bleu City Tour »). Clics WhatsApp, téléphone et e-mail remontés comme événements.
const GA_ID = 'G-9DR70JWYD2';
const GA_TAG = `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;var h=a.getAttribute('href')||'';var m=/wa\\.me|api\\.whatsapp\\.com/.test(h)?'whatsapp':h.indexOf('tel:')===0?'telephone':h.indexOf('mailto:')===0?'email':'';if(m)gtag('event',m==='whatsapp'?'whatsapp_click':'contact_click',{method:m,page_path:location.pathname})},true);</script>`;
import cfg from './site.config.mjs';

const C = {};
for (const l of cfg.langs) C[l] = (await import(`./content/${l}.mjs`)).default;
const OUT = 'dist';
const TOURS = ['tangier', 'costadelsol'];
// Anciennes fiches Marbella et Malaga, fusionnées dans la fiche Costa del Sol : redirigées en 301.
const OLD = { es: ['excursion-chefchaouen-desde-marbella', 'excursion-chefchaouen-desde-malaga'], en: ['chefchaouen-tour-from-marbella', 'chefchaouen-tour-from-malaga'], fr: ['excursion-chefchaouen-depuis-marbella', 'excursion-chefchaouen-depuis-malaga'] };
const CITIES = cfg.cities, CITY0 = CITIES.find((x) => x.id === cfg.defaultCity) || CITIES[0];
const cityName = (l, x) => (x.names && x.names[l]) || x.name;
const PAGES = ['home', ...TOURS, 'inclusive', 'howto', 'book', 'terms', 'privacy'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugOf = (l, k) => (k === 'home' ? '' : TOURS.includes(k) ? C[l].tours[k].slug : C[l][k].slug);
const href = (l, k) => `/${l}/${slugOf(l, k) ? slugOf(l, k) + '/' : ''}`;
const abs = (p) => cfg.domain + p;
const wa = (text) => (cfg.whatsapp ? `https://wa.me/${cfg.whatsapp}${text ? '?text=' + encodeURIComponent(text) : ''}` : '');
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const legal = (l) => (cfg.legalName ? `${cfg.brand}, ${C[l].t.tradeName} ${cfg.legalName}` : cfg.brand);

// Photos : Unsplash / Pexels redimensionnées à la volée, ou fichier local (/img/…).
const sized = (src, w, h) => src.includes('unsplash.com') ? `${src}?auto=format&fit=crop&q=60&w=${w}${h ? '&h=' + h : ''}`
  : src.includes('pexels.com') ? `${src}?auto=compress&cs=tinysrgb&fit=crop&w=${w}${h ? '&h=' + h : ''}` : src;
// Images de partage (Open Graph, Schema.org).
const social = (src, w, h) => sized(src, w, h);
const HERO_SIZES = '(max-width:700px) 85vw, 100vw';
const WIDTHS = [320, 480, 640, 900, 1400, 2000];
const srcset = (src) => (src.startsWith('/') ? '' : ` srcset="${WIDTHS.map((w) => `${sized(src, w)} ${w}w`).join(', ')}"`);
const pic = (p, alt, sizes, eager) => `<img src="${sized(p.src, 1400)}"${srcset(p.src)} sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const P = cfg.photos;
// Polices chargées sans bloquer l'affichage ; feuille de style du site intégrée dans chaque page (une requête de moins).
const FONTS = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&amp;family=Instrument+Sans:wght@400;500;600&amp;display=swap';
const CSS = fs.readFileSync(path.join('src', 'styles.css'), 'utf8').replace(/\n+/g, '').trim();
const fmt = (m) => `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`;
const ROUTES = { tangier: [['tangier', 'car', 135]], costadelsol: [['city', 'car', CITY0.min], ['tarifa', 'ferry', 60], ['port', 'car', 135]] };

const price = (l, k) => {
  const t = C[l].t, p = cfg.prices[k];
  return p ? `<p class="price"><span>${t.priceFrom}</span> <strong>${p.amount} €</strong> <span>${p.unit === 'person' ? t.perPerson : t.perGroup}</span></p>` : `<p class="price ask">${t.priceAsk}</p>`;
};

function layout(l, key, { title, desc, body, schema = [], noindex = false, hero = null, bar = '' }) {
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
<meta property="og:image" content="${social(P.hero.src, 1200, 630)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1d4fb8">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-96.png" type="image/png" sizes="96x96">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${hero && !hero.src.startsWith('/') ? `<link rel="preconnect" href="${new URL(hero.src).origin}">` : ''}
${hero ? `<link rel="preload" as="image" fetchpriority="high" href="${sized(hero.src, 1400)}" imagesrcset="${WIDTHS.map((w) => `${sized(hero.src, w)} ${w}w`).join(', ')}" imagesizes="${HERO_SIZES}">` : ''}
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="${FONTS}" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="${FONTS}"></noscript>
<script>document.documentElement.className='js'</script>
<style>${CSS}</style>
${[...schema.map(ld), ...crumbs].join('\n')}
${noindex ? '' : GA_TAG}
</head>
<body class="${hero ? 'has-hero' : ''}${bar ? ' has-bar' : ''}">
<a class="skip" href="#main">${t.skip}</a>
<header class="top">
  <div class="wrap bar">
    <a class="logo" href="${href(l, 'home')}"><span class="mark" aria-hidden="true"></span>${esc(cfg.brand)}</a>
    <nav aria-label="${t.menu}">
      ${TOURS.map((k) => `<a href="${href(l, k)}"${k === key ? ' aria-current="page"' : ''}>${c.tours[k].card}</a>`).join('')}
      <a href="${href(l, 'inclusive')}"${key === 'inclusive' ? ' aria-current="page"' : ''}>${c.inclusive.nav}</a>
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
    <div><h2>${t.book}</h2><a href="${href(l, 'book')}">${c.book.h1}</a><a href="mailto:${cfg.email}">${cfg.email}</a>${cfg.whatsapp ? `<a href="${wa()}" rel="noopener">${t.whatsapp}</a>` : ''}</div>
    <div><h2>${t.info}</h2><a href="${href(l, 'inclusive')}">${c.inclusive.nav}</a><a href="${href(l, 'howto')}">${c.howto.nav}</a><a href="${href(l, 'terms')}">${t.terms}</a><a href="${href(l, 'privacy')}">${t.privacy}</a></div>
  </div>
  <p class="wrap legal">© ${new Date().getFullYear()} ${esc(legal(l))}. ${t.rights} ${t.credits} : ${[...new Set([...Object.values(P), ...cfg.gallery].map((x) => x.by))].join(', ')}.</p>
</footer>
${cfg.whatsapp ? `<a class="wa" href="${wa()}" rel="noopener" aria-label="${t.whatsapp}">${t.whatsapp}</a>` : ''}
${bar}
<dialog class="lb" aria-label="${t.galleryTitle}"><button class="x" data-close aria-label="${t.close}">×</button><button class="nav p" data-prev aria-label="${t.prev}">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="nav n" data-next aria-label="${t.next}">›</button></dialog>
<script src="/app.js?v=${ver('app.js')}" defer></script>
</body>
</html>`;
}

const faqBlock = (t, faq) => `<section class="wrap narrow sec"><h2>${t.faq}</h2><div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>`;
const faqLd = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
// Prix par personne selon le groupe, calculé depuis le prix par véhicule (1 à 4 : voiture ; 5 à 8 : van).
const perPerson = (l, k) => {
  const p = cfg.prices[k], t = C[l].t;
  if (!p || p.unit !== 'vehicle') return '';
  const rows = [2, 4, 6, 8].map((n) => ({ n, total: n <= 4 ? p.amount : p.van, v: n <= 4 ? t.car : t.van })).filter((r) => r.total);
  return `<div class="pp"><h3>${t.ppTitle}</h3><p class="hint">${t.ppNote}</p><ul>${rows.map((r) => `<li><span><b>${r.n} ${t.people}</b> · ${r.v} · ${r.total} € ${t.inTotal}</span><strong>${Math.round(r.total / r.n)} € <small>${t.perPerson}</small></strong></li>`).join('')}</ul></div>`;
};
// Bandeau « pour demain » : la demande est souvent locale et de dernière minute.
const tomorrow = (l) => { const t = C[l].t; return cfg.whatsapp ? `<div class="wrap"><p class="tmr"><span><b>${t.tmrLead}</b> ${t.tmrText}</span><a class="btn wa-btn" href="${wa(t.tmrMsg)}" rel="noopener">${t.tmrBtn}</a></p></div>` : ''; };
const cards = (l, list) => `<div class="cards">${list.map((k) => { const tr = C[l].tours[k]; return `<a class="card" href="${href(l, k)}"><div class="arch">${pic(P[k], tr.h1, '(max-width:700px) 90vw, 340px')}</div><h3>${tr.card}</h3><p>${tr.cardText}</p>${price(l, k)}<span class="more">${C[l].t.seeTour}</span></a>`; }).join('')}</div>`;

function planner(l) {
  const t = C[l].t, p = t.plan;
  const panel = (k, i) => { const legs = ROUTES[k], total = legs.reduce((a, x) => a + x[2], 0);
    const pickCity = k === 'costadelsol' ? `<label class="pick">${p.city}<select data-city data-rest="${total - legs[0][2]}" data-mode="${esc(p.car)}">${CITIES.map((x) => `<option value="${x.min}"${x === CITY0 ? ' selected' : ''}>${esc(cityName(l, x))}</option>`).join('')}</select></label>` : '';
    return `<div class="panel" id="plan-${k}" role="tabpanel" aria-labelledby="tab-${k}"${i ? ' hidden' : ''}>${pickCity}<ol class="legs">${legs.map(([from, mode, m]) => `<li class="leg ${mode}"${from === 'city' ? ' data-city-leg' : ''} style="--f:${m}"><b>${from === 'city' ? esc(cityName(l, CITY0)) : p.stops[from]}</b><span>${fmt(m)} ${p[mode]}</span></li>`).join('')}<li class="leg end"><b>${p.stops.chaouen}</b></li><i class="run" aria-hidden="true"></i></ol>
<p class="sum"><span>${p.total} <strong data-total>≈ ${fmt(total)}</strong></span><a class="btn" href="${href(l, k)}">${t.seeTour}</a></p></div>`; };
  return `<div class="plan" data-plan><div class="plan-head"><h2>${p.title}</h2><div class="tabs" role="tablist" aria-label="${p.title}">${TOURS.map((k, i) => `<button role="tab" id="tab-${k}" aria-controls="plan-${k}" aria-selected="${i ? 'false' : 'true'}"${i ? ' tabindex="-1"' : ''}>${C[l].tours[k].card}</button>`).join('')}</div></div>${TOURS.map(panel).join('')}<p class="hint">${p.note}</p></div>`;
}
const gallery = (l) => `<section class="wrap sec"><h2>${C[l].t.galleryTitle}</h2><p class="lead">${C[l].t.galleryLead}</p><div class="gal" data-gallery>${cfg.gallery.map((g) => `<a href="${sized(g.src, 1800)}" data-cap="${esc(g.alt[l])} — ${esc(g.by)}">${pic(g, g.alt[l], '(max-width:700px) 50vw, 280px')}</a>`).join('')}</div></section>`;

function form(l, preset) {
  const c = C[l], f = c.t.form;
  return `<form class="form" data-booking data-endpoint="${cfg.formEndpoint || ''}" data-key="${cfg.formKey || ''}" data-email="${cfg.email}" data-wa="${cfg.whatsapp}" data-lang="${l}" data-ok="${esc(f.ok)}" data-fail="${esc(f.fail)}" data-sending="${esc(f.sending)}" novalidate>
<p class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></p>
<label>${f.tour}<select name="tour" required>${TOURS.map((k) => `<option value="${esc(c.tours[k].card)}" data-k="${k}"${k === preset ? ' selected' : ''}>${c.tours[k].card} → Chefchaouen</option>`).join('')}</select></label>
<label data-city-field>${f.city}<select name="city"><option value="">${f.cityPick}</option>${CITIES.map((x) => `<option>${esc(cityName(l, x))}</option>`).join('')}<option>${f.cityOther}</option></select></label>
<div class="two"><label>${f.date}<input type="date" name="date" required></label><label>${f.people}<span class="step"><button type="button" data-step="-1" aria-label="${c.t.less}">−</button><input type="number" name="people" min="1" max="50" value="2" required><button type="button" data-step="1" aria-label="${c.t.more}">+</button></span></label></div>
<div class="two"><label>${f.name}<input name="name" autocomplete="name" required></label><label>${f.email}<input type="email" name="email" autocomplete="email" required></label></div>
<label>${f.phone}<input type="tel" name="phone" autocomplete="tel"></label>
<label>${f.pickup}<input name="pickup"></label>
<label>${f.message}<textarea name="message" rows="3"></textarea></label>
<button class="btn" type="submit">${f.send}</button>
<p class="hint">${f.note} ${f.consent} <a href="${href(l, 'privacy')}">${c.t.privacy}</a> · <a href="${href(l, 'terms')}">${c.t.terms}</a></p>
<div class="status" role="status" aria-live="polite"></div>
</form>`;
}

function home(l) {
  const c = C[l], h = c.home, t = c.t;
  const org = { '@context': 'https://schema.org', '@type': 'TravelAgency', '@id': abs('/#agency'), name: cfg.brand, ...(cfg.legalName ? { legalName: cfg.legalName } : {}), url: abs(href(l, 'home')), email: cfg.email, description: h.desc,
    logo: abs('/icon-192.png'), image: social(P.hero.src, 1200, 630), inLanguage: l,
    priceRange: '€€', address: { '@type': 'PostalAddress', addressLocality: 'Tangier', addressCountry: 'MA' },
    areaServed: [{ '@type': 'City', name: 'Chefchaouen' }, { '@type': 'City', name: 'Tangier' }, { '@type': 'City', name: 'Tarifa' }, { '@type': 'City', name: 'Marbella' }, { '@type': 'City', name: 'Málaga' }, { '@type': 'AdministrativeArea', name: 'Costa del Sol' }],
    knowsLanguage: ['es', 'en', 'fr'],
    ...(cfg.whatsapp ? { telephone: '+' + cfg.whatsapp, contactPoint: { '@type': 'ContactPoint', contactType: 'reservations', telephone: '+' + cfg.whatsapp, email: cfg.email, availableLanguage: ['Spanish', 'English', 'French'] } } : {}),
    makesOffer: TOURS.map((k) => ({ '@type': 'Offer', url: abs(href(l, k)), itemOffered: { '@type': 'TouristTrip', name: c.tours[k].h1 },
      ...(cfg.prices[k] ? { price: cfg.prices[k].amount, priceCurrency: 'EUR' } : {}) })) };
  const body = `<section class="hero"><div class="art">${pic(P.hero, h.h1, HERO_SIZES, true)}</div><div class="wrap copy"><h1>${h.h1}</h1><p class="lead">${h.lead}</p><p class="acts"><a class="btn sun" href="${href(l, 'book')}">${t.askQuote}</a></p></div></section>
<div class="wrap lift">${planner(l)}</div>
<section class="wrap sec" id="tours"><h2>${h.toursTitle}</h2>${cards(l, TOURS)}</section>
${gallery(l)}
<section class="night"><div class="wrap"><h2>${h.whyTitle}</h2><div class="grid4">${h.why.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></div></section>
<section class="wrap sec"><h2>${h.howTitle}</h2><ol class="steps">${h.how.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></section>
${faqBlock(t, h.faq)}
<section class="closer"><div class="art">${pic(P.cta, c.book.h1, '100vw')}</div><div class="wrap copy"><h2>${c.book.h1}</h2><p>${c.book.lead}</p><a class="btn sun" href="${href(l, 'book')}">${t.askQuote}</a></div></section>`;
  return layout(l, 'home', { title: h.title, desc: h.desc, body, hero: P.hero, schema: [org, { '@context': 'https://schema.org', '@type': 'WebSite', name: cfg.brand, url: abs('/'), inLanguage: cfg.langs }, faqLd(h.faq)] });
}

function tour(l, k) {
  const c = C[l], t = c.t, tr = c.tours[k], p = cfg.prices[k];
  const trip = { '@context': 'https://schema.org', '@type': 'TouristTrip', name: tr.h1, image: social(P[k].src, 1200, 800), description: tr.desc, url: abs(href(l, k)), inLanguage: l,
    provider: { '@type': 'TravelAgency', '@id': abs('/#agency'), name: cfg.brand, url: abs(href(l, 'home')), image: social(P.hero.src, 1200, 630), email: cfg.email, priceRange: '€€',
      address: { '@type': 'PostalAddress', addressLocality: 'Tangier', addressCountry: 'MA' }, ...(cfg.whatsapp ? { telephone: '+' + cfg.whatsapp } : {}) },
    touristType: 'Private tour',
    itinerary: { '@type': 'ItemList', itemListElement: tr.itinerary.map(([n, d], i) => ({ '@type': 'ListItem', position: i + 1, name: n, description: d })) },
    ...(p ? { offers: { '@type': 'Offer', price: p.amount, priceCurrency: 'EUR', url: abs(href(l, 'book')), availability: 'https://schema.org/InStock' } } : {}) };
  const body = `<section class="hero small"><div class="art">${pic(P[k], tr.h1, HERO_SIZES, true)}</div><div class="wrap copy"><p class="crumb"><a href="${href(l, 'home')}">${t.home}</a> / ${tr.card}</p><h1>${tr.h1}</h1><p class="lead">${tr.lead}</p></div></section>
<div class="wrap lift"><dl class="facts">${tr.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>
${k === 'tangier' ? tomorrow(l) : ''}
<section class="wrap split">
<div>
<h2>${t.itinerary}</h2><ol class="route">${tr.itinerary.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol>
<div class="inc"><div><h2>${t.included}</h2><ul class="yes">${tr.included.map((x) => `<li>${x}</li>`).join('')}</ul></div><div><h2>${t.notIncluded}</h2><ul class="no">${tr.notIncluded.map((x) => `<li>${x}</li>`).join('')}</ul></div></div>
<p class="seeinc"><a href="${href(l, 'inclusive')}">${t.seeInclusive}</a></p>
</div>
<aside class="box" id="book"><h2>${t.bookNow}</h2>${price(l, k)}${perPerson(l, k)}${form(l, k)}</aside>
</section>
${gallery(l)}
${faqBlock(t, tr.faq)}
<section class="wrap sec"><h2>${t.otherTours}</h2>${cards(l, TOURS.filter((x) => x !== k))}</section>`;
  const bar = `<a class="mbar" href="#book">${t.bookNow}</a>`;
  return layout(l, k, { title: tr.title, desc: tr.desc, body, hero: P[k], bar, schema: [trip, faqLd(tr.faq)] });
}

function book(l) {
  const c = C[l], b = c.book;
  const body = `<section class="wrap narrow page"><h1>${b.h1}</h1><p class="lead">${b.lead}</p><div class="box">${form(l, 'tangier')}</div>
<p class="alt"><a href="mailto:${cfg.email}">${cfg.email}</a>${cfg.whatsapp ? ` · <a href="${wa()}" rel="noopener">${c.t.whatsapp}</a>` : ''}</p></section>`;
  return layout(l, 'book', { title: b.title, desc: b.desc, body });
}

const fill = (l, s) => esc(s).replaceAll('{legal}', esc(legal(l))).replaceAll('{email}', `<a href="mailto:${cfg.email}">${cfg.email}</a>`)
  .replaceAll('{cds}', cfg.prices.costadelsol ? cfg.prices.costadelsol.amount : '')
  .replaceAll('{inclusive}', `<a href="${href(l, 'inclusive')}">${esc(C[l].inclusive.nav)}</a>`).replaceAll('{privacy}', `<a href="${href(l, 'privacy')}">${esc(C[l].privacy.h1.toLowerCase())}</a>`);

// Page « tout compris » : ce que couvre chaque formule (listes reprises des fiches), puis une FAQ par service.
function inclusive(l) {
  const c = C[l], t = c.t, b = c.inclusive;
  const plan = (x) => { const tr = c.tours[x.tour]; return `<section class="inc-plan"><h2>${esc(x.h)}</h2><p>${fill(l, x.p)}</p>
<div class="inc"><div><h3>${t.included}</h3><ul class="yes">${tr.included.map((y) => `<li>${y}</li>`).join('')}</ul></div><div><h3>${t.notIncluded}</h3><ul class="no">${tr.notIncluded.map((y) => `<li>${y}</li>`).join('')}</ul></div></div>
<p><a class="btn" href="${href(l, x.tour)}">${t.seeTour}</a></p></section>`; };
  const service = (x) => `<section class="svc"><h3>${esc(x.h)}</h3><p>${esc(x.p)}</p><div class="faq">${x.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>`;
  const body = `<section class="wrap narrow page"><h1>${esc(b.h1)}</h1><p class="lead">${esc(b.lead)}</p>
${b.plans.map(plan).join('\n')}
<h2>${esc(b.servicesTitle)}</h2><p>${esc(b.servicesLead)}</p>
${b.services.map(service).join('\n')}
<p class="hint">${esc(b.termsNote)} <a href="${href(l, 'terms')}">${esc(t.terms.toLowerCase())}</a>.</p>
<p class="acts"><a class="btn sun" href="${href(l, 'book')}">${t.askQuote}</a></p></section>`;
  return layout(l, 'inclusive', { title: b.title, desc: b.desc, body, schema: [faqLd(b.services.flatMap((x) => x.faq))] });
}

// Comparatif « comment aller de Tanger à Chefchaouen » : bus, grand taxi, excursion privée.
function howto(l) {
  const c = C[l], t = c.t, b = c.howto, f = (s) => esc(s).replaceAll('{tangier}', cfg.prices.tangier.amount);
  const body = `<section class="wrap narrow page"><h1>${esc(b.h1)}</h1><p class="lead">${esc(b.lead)}</p>
<div class="opts">${b.options.map(([name, ...v]) => `<section class="opt"><h2>${esc(name)}</h2><dl>${v.map((x, i) => `<div><dt>${esc(b.cols[i])}</dt><dd>${f(x)}</dd></div>`).join('')}</dl></section>`).join('')}</div>
<h2>${esc(b.dayTitle)}</h2><p>${esc(b.dayText)}</p>
<h2>${esc(b.pickTitle)}</h2><ul class="yes pick">${b.pick.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
${perPerson(l, 'tangier')}
<p class="acts"><a class="btn sun" href="${href(l, 'tangier')}">${esc(b.cta)}</a>${cfg.whatsapp ? `<a class="btn wa-btn" href="${wa(t.tmrMsg)}" rel="noopener">${t.tmrBtn}</a>` : ''}</p></section>
${faqBlock(t, b.faq)}`;
  return layout(l, 'howto', { title: b.title, desc: b.desc, body, schema: [faqLd(b.faq)] });
}

function terms(l) {
  const p = C[l].terms;
  const body = `<section class="wrap narrow page prose"><h1>${esc(p.h1)}</h1><p class="hint">${esc(p.updated)}</p>${p.body.map(([a, b]) => `<h2>${esc(a)}</h2><p>${fill(l, b)}</p>`).join('')}</section>`;
  return layout(l, 'terms', { title: p.title, desc: p.desc, body });
}

function privacy(l) {
  const p = C[l].privacy, fill = (s) => esc(s).replaceAll('{legal}', esc(legal(l))).replaceAll('{email}', `<a href="mailto:${cfg.email}">${cfg.email}</a>`);
  const body = `<section class="wrap narrow page prose"><h1>${p.h1}</h1>${p.body.map(([a, b]) => `<h2>${a}</h2><p>${fill(b)}</p>`).join('')}</section>`;
  return layout(l, 'privacy', { title: p.title, desc: p.h1 + ' — ' + cfg.brand, body });
}

// ── écriture ────────────────────────────────────────────────
fs.rmSync(OUT, { recursive: true, force: true });
const write = (p, s) => { const f = path.join(OUT, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const render = { home, book, privacy, inclusive, terms, howto };
for (const l of cfg.langs) for (const k of PAGES) write(href(l, k) + 'index.html', TOURS.includes(k) ? tour(l, k) : render[k](l));

const d = cfg.defaultLang;
// Base de connaissances de l'assistant du site : le texte des pages publiées (français), rien d'autre.
// L'assistant ne connaît donc que ce qui est écrit sur le site, et suit ses mises à jour.
const kbText = (html) => (html.match(/<main[\s\S]*<\/main>/)?.[0] || '').replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&euro;/g, '€').replace(/&#39;|&rsquo;/g, '’').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
write('assistant-kb.txt', ['home', ...TOURS, 'inclusive', 'howto', 'terms'].map((k) => `## Page ${abs(href('fr', k))}\n${kbText(TOURS.includes(k) ? tour('fr', k) : render[k]('fr'))}`).join('\n\n')
  + `\n\n## Liens de réservation\n${cfg.langs.map((l) => `${l}: ${abs(href(l, 'book'))}`).join('\n')}\nWhatsApp: +${cfg.whatsapp} · Email: ${cfg.email}\n`);

write('404.html', layout(d, 'home', { title: C[d].t.notFound + ' | ' + cfg.brand, desc: C[d].t.notFoundText, noindex: true,
  body: `<section class="wrap narrow page center"><h1>${C[d].t.notFound}</h1><p>${C[d].t.notFoundText}</p><p class="acts">${cfg.langs.map((x) => `<a class="btn" href="${href(x, 'home')}">${C[x].langName}</a>`).join('')}</p></section>` }));

const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${cfg.langs.flatMap((l) => PAGES.map((k) =>
  `<url><loc>${abs(href(l, k))}</loc><lastmod>${today}</lastmod>${cfg.langs.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${abs(href(x, k))}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${abs(href(d, k))}"/></url>`)).join('\n')}\n</urlset>\n`);
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'Googlebot'];
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /voucher/\n\n# Moteurs de recherche et assistants IA explicitement autorisés\n${AI_BOTS.map((b) => `User-agent: ${b}\nAllow: /\nDisallow: /api/\nDisallow: /voucher/\n`).join('\n')}\nSitemap: ${abs('/sitemap.xml')}\n`);
const E = C.en, priceLine = (k) => (cfg.prices[k] ? `from €${cfg.prices[k].amount} ${cfg.prices[k].unit === 'person' ? 'per person' : 'per vehicle'}` : 'price on request');
write('llms.txt', `# ${cfg.brand}\n\n> ${E.t.tagline} Bookings by form, email (${cfg.email})${cfg.whatsapp ? ` or WhatsApp (+${cfg.whatsapp})` : ''}. Replies in English, Spanish and French.\n\n## Tours\n\n${TOURS.map((k) => `- [${E.tours[k].h1}](${abs(href('en', k))}): ${E.tours[k].desc} Price: ${priceLine(k)}.`).join('\n')}\n\n## Key facts\n\n${[...E.home.faq, ...TOURS.flatMap((k) => E.tours[k].faq.slice(0, 2))].map(([q, a]) => `- ${q} ${a}`).join('\n')}\n\n## Other languages\n\n${cfg.langs.filter((x) => x !== 'en').map((x) => `- [${C[x].langName}](${abs(href(x, 'home'))})`).join('\n')}\n\n## Booking\n\n- [${E.book.h1}](${abs(href('en', 'book'))}): ${E.book.desc}\n`);
if (cfg.indexNowKey) write(`${cfg.indexNowKey}.txt`, cfg.indexNowKey);
write('_redirects', `/ /${d}/ 302\n` + cfg.langs.flatMap((l) => (OLD[l] || []).flatMap((s) => [`/${l}/${s} ${href(l, 'costadelsol')} 301`, `/${l}/${s}/ ${href(l, 'costadelsol')} 301`])).join('\n') + '\n');
write('_headers', `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n/styles.css\n  Cache-Control: public, max-age=86400\n/app.js\n  Cache-Control: public, max-age=31536000, immutable\n/img/*\n  Cache-Control: public, max-age=2592000\n`);
// Icônes du site (même motif que le logo de l'en-tête) : fichiers de src/root copiés à la racine.
if (fs.existsSync('src/root')) fs.cpSync('src/root', OUT, { recursive: true });
for (const f of ['styles.css', 'app.js']) fs.copyFileSync(path.join('src', f), path.join(OUT, f));
if (fs.existsSync('src/img')) fs.cpSync('src/img', path.join(OUT, 'img'), { recursive: true });
console.log(`OK — ${cfg.langs.length * PAGES.length} pages → ${OUT}/`);
