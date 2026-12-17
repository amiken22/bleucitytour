// Cloudflare Pages Function — bon de réservation Bleu City Tour : https://bleucitytour.com/voucher/BCT-XXXXX/?t=<jeton>&l=es
// Les dossiers vivent dans le back-office commun ; cette page en lit un seul, grâce au jeton contenu dans le lien du client.
// Variable facultative : MEP_VOUCHER_API (par défaut https://marruecosenprivado.com/api/voucher/).
const WA = '212700138624', WA_SHOWN = '+212 700 13 86 24', EMAIL = 'info@bleucitytour.com';
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const L = {
  es: { voucher: 'Bono de reserva', ref: 'Referencia', service: 'Servicio', date: 'Fecha', time: 'Hora', people: 'Personas', pickup: 'Punto de encuentro', tbd: 'A confirmar con la agencia',
    driver: 'Conductor', price: 'Precio', deposit: 'Anticipo recibido', balance: 'Resto a pagar el día del servicio', client: 'Cliente', phone: 'Teléfono', email: 'Correo',
    pending: 'Pendiente de confirmación', confirmed: 'Confirmada', cancelled: 'Cancelada', present: 'Presente este bono a su conductor el día del servicio.', contact: 'Contacto',
    print: 'Imprimir / Guardar PDF', scan: 'Escanee para verificar', excursion: 'Excursión', transfer: 'Traslado', locale: 'es-ES',
    nf: 'Bono no encontrado', nfText: 'El enlace no es válido o ha caducado. Escríbanos y se lo reenviamos.' },
  fr: { voucher: 'Bon de réservation', ref: 'Référence', service: 'Prestation', date: 'Date', time: 'Heure', people: 'Personnes', pickup: 'Point de rendez-vous', tbd: 'À confirmer avec l’agence',
    driver: 'Chauffeur', price: 'Prix', deposit: 'Acompte reçu', balance: 'Solde à régler le jour de la prestation', client: 'Client', phone: 'Téléphone', email: 'E-mail',
    pending: 'En attente de confirmation', confirmed: 'Confirmée', cancelled: 'Annulée', present: 'Présentez ce bon à votre chauffeur le jour de la prestation.', contact: 'Contact',
    print: 'Imprimer / Enregistrer en PDF', scan: 'Scannez pour vérifier', excursion: 'Excursion', transfer: 'Transfert', locale: 'fr-FR',
    nf: 'Bon introuvable', nfText: 'Le lien n’est pas valide ou a expiré. Écrivez-nous et nous vous le renvoyons.' },
  en: { voucher: 'Booking voucher', ref: 'Reference', service: 'Service', date: 'Date', time: 'Time', people: 'People', pickup: 'Pickup point', tbd: 'To be confirmed with the agency',
    driver: 'Driver', price: 'Price', deposit: 'Deposit received', balance: 'Balance due on the day', client: 'Client', phone: 'Phone', email: 'Email',
    pending: 'Pending confirmation', confirmed: 'Confirmed', cancelled: 'Cancelled', present: 'Show this voucher to your driver on the day of the service.', contact: 'Contact',
    print: 'Print / Save as PDF', scan: 'Scan to verify', excursion: 'Excursion', transfer: 'Transfer', locale: 'en-GB',
    nf: 'Voucher not found', nfText: 'This link is not valid or has expired. Message us and we will send it again.' },
};

const CSS = `*{box-sizing:border-box}body{margin:0;background:#eef3fb;color:#26344e;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:24px 14px 48px}
.card{max-width:640px;margin:0 auto;background:#fff;border:1px solid #d3def2;border-top:6px solid #2757d6;border-radius:18px;overflow:hidden}
.head{padding:26px 24px 20px;text-align:center;border-bottom:1px solid #d3def2}
.brand{display:inline-flex;align-items:center;gap:12px;font-size:26px;font-weight:800;letter-spacing:-.02em;color:#0b1d47}
.mark{width:22px;height:29px;border-radius:11px 11px 2px 2px;background:#2757d6;box-shadow:inset 0 -9px 0 #f5a61d}
.kicker{margin:14px 0 8px;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#5a6883}
.st{display:inline-block;border-radius:999px;padding:4px 14px;font-size:13px;font-weight:600;border:1px solid}
.st.confirmed{background:#ecfdf5;color:#065f46;border-color:#a7f3d0}.st.pending{background:#fffbeb;color:#92400e;border-color:#fde68a}.st.cancelled{background:#fef2f2;color:#b91c1c;border-color:#fecaca}
.ref{margin-top:16px;display:inline-block;background:#eef3fb;border-radius:10px;padding:8px 14px;font-size:12px;letter-spacing:.15em;text-transform:uppercase;color:#5a6883}
.ref b{font:700 19px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em;color:#0b1d47;margin-left:8px}
.body{padding:10px 24px 22px}.row{padding:12px 0;border-bottom:1px solid #e4ebf8}.row span{display:block;font-size:12px;letter-spacing:.15em;text-transform:uppercase;color:#5a6883}
.row div{font-size:17px;color:#0b1d47;overflow-wrap:anywhere}.row .strong{font-weight:700}.row .tbd{font-style:italic;color:#5a6883}.row a{color:inherit}
.qr{text-align:center;padding-top:22px}.qr img{width:160px;height:160px;border:1px solid #d3def2;border-radius:10px}.qr p{margin:6px 0 0;font-size:12px;color:#5a6883}
.foot{background:#f6f9fe;border-top:1px solid #d3def2;padding:18px 24px;font-size:14.5px}.foot p{margin:0 0 6px}.foot a{color:#173a9c;font-weight:600}
.print{display:block;margin:22px auto 0;background:#2757d6;color:#fff;border:0;border-radius:999px;padding:12px 24px;font:600 15px inherit;cursor:pointer}
.msg{max-width:520px;margin:12vh auto 0;text-align:center}.msg h1{color:#0b1d47}
@media print{body{background:#fff;padding:0}.print{display:none}.card{border-color:#999}}`;

const page = (lang, title, inner, status = 200) => new Response(
  `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)} · Bleu City Tour</title><link rel="icon" href="/favicon.svg"><style>${CSS}</style></head><body>${inner}</body></html>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' } });

const brandHtml = '<a href="/" class="brand" style="text-decoration:none"><span class="mark" aria-hidden="true"></span>Bleu City Tour</a>';

export async function onRequestGet({ request, env, params }) {
  const url = new URL(request.url);
  const lq = url.searchParams.get('l');
  let lang = L[lq] ? lq : 'es';
  const notFound = () => page(lang, L[lang].nf, `<div class="msg">${brandHtml}<h1>${L[lang].nf}</h1><p>${L[lang].nfText}</p><p><a href="https://wa.me/${WA}">WhatsApp ${WA_SHOWN}</a> · <a href="mailto:${EMAIL}">${EMAIL}</a></p></div>`, 404);

  const code = String([].concat(params.path || [])[0] || '').toUpperCase();
  const t = url.searchParams.get('t') || '';
  if (!/^BCT-[A-Z0-9]{5}$/.test(code) || !/^[a-f0-9]{16}$/.test(t)) return notFound();

  let r;
  try {
    const api = (env.MEP_VOUCHER_API || 'https://marruecosenprivado.com/api/voucher/').replace(/\/?$/, '/');
    const res = await fetch(`${api}${code}/?t=${t}&l=${lang}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return notFound();
    r = await res.json();
  } catch { return notFound(); }
  if (!r || r.code !== code) return notFound();
  if (!lq && L[r.lang]) lang = r.lang;
  const x = L[lang];

  let dateStr = r.date || '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    try { dateStr = new Date(dateStr + 'T12:00:00Z').toLocaleDateString(x.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); } catch { /* date brute */ }
  }
  const eur = (n) => (typeof n === 'number' ? `${n} €` : '');
  const row = (label, value, cls = '') => (value ? `<div class="row"><span>${label}</span><div${cls ? ` class="${cls}"` : ''}>${value}</div></div>` : '');
  const st = ['pending', 'confirmed', 'cancelled'].includes(r.status) ? r.status : 'pending';
  const qr = typeof r.qr === 'string' && r.qr.startsWith('data:image/png;base64,') ? r.qr : '';

  return page(lang, `${x.voucher} ${code}`, `<main class="card">
<div class="head">${brandHtml}<p class="kicker">${x.voucher}</p><span class="st ${st}">${x[st]}</span><br><span class="ref">${x.ref}<b>${code}</b></span></div>
<div class="body">
${row(x.service, `<b>${r.kind === 'transfer' ? x.transfer : x.excursion}</b> — ${esc(r.title)}`)}
${row(x.date, esc(dateStr))}${row(x.time, esc(r.time))}${row(x.people, r.pax ? esc(r.pax) : '')}
${r.pickup ? row(x.pickup, esc(r.pickup)) : row(x.pickup, x.tbd, 'tbd')}
${row(x.driver, esc(r.driver))}
${row(x.price, eur(r.price), 'strong')}${row(x.deposit, eur(r.deposit))}${row(x.balance, eur(r.balance), 'strong')}
${row(x.client, esc(r.name), 'strong')}${row(x.phone, r.phone ? `<a href="tel:${esc(r.phone)}">${esc(r.phone)}</a>` : '')}${row(x.email, esc(r.email))}
${qr ? `<div class="qr"><img src="${qr}" alt="QR" width="160" height="160"><p>${x.scan}</p></div>` : ''}
</div>
<div class="foot"><p>${x.present}</p><p>${x.contact} : <a href="https://wa.me/${WA}">WhatsApp ${WA_SHOWN}</a> · <a href="mailto:${EMAIL}">${EMAIL}</a></p></div>
</main><button class="print" type="button" onclick="window.print()">${x.print}</button>`);
}
