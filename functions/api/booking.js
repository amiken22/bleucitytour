// Cloudflare Pages Function — reçoit le formulaire et l'envoie par email via Resend.
// Variables à définir dans Cloudflare Pages → Settings → Environment variables :
//   RESEND_API_KEY  clé API Resend (secret)
//   BOOKING_TO      adresse qui reçoit les demandes (ex. info@bleucitytour.com)
//   BOOKING_FROM    expéditeur vérifié chez Resend (ex. "Bleu City Tour <web@bleucitytour.com>")
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
const clean = (v, n = 500) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);

export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return json({ error: 'bad_request' }, 400); }
  if (d.website) return json({ ok: true }); // pot de miel : un robot a rempli le champ caché
  const f = { tour: clean(d.tour, 80), city: clean(d.city, 80), date: clean(d.date, 20), people: clean(d.people, 4), name: clean(d.name, 120), email: clean(d.email, 160),
    phone: clean(d.phone, 40), pickup: clean(d.pickup, 200), message: clean(d.message, 2000), lang: clean(d.lang, 5), page: clean(d.page, 200) };
  if (!f.name || !f.date || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return json({ error: 'invalid' }, 422);
  if (!env.RESEND_API_KEY || !env.BOOKING_TO || !env.BOOKING_FROM) return json({ error: 'not_configured' }, 503);

  const text = [`Excursion : ${f.tour} → Chefchaouen`, `Ville de départ : ${f.city || '—'}`, `Date : ${f.date}`, `Personnes : ${f.people}`, `Nom : ${f.name}`, `Email : ${f.email}`,
    `Téléphone : ${f.phone || '—'}`, `Prise en charge : ${f.pickup || '—'}`, `Langue du client : ${f.lang}`, `Page : ${f.page}`, '', f.message].join('\n');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.BOOKING_FROM, to: [env.BOOKING_TO], reply_to: f.email, subject: `[Demande] ${f.tour}${f.city ? ` (${f.city})` : ''} · ${f.date} · ${f.people} pers. · ${f.name}`, text }),
  });
  return r.ok ? json({ ok: true }) : json({ error: 'send_failed' }, 502);
}
