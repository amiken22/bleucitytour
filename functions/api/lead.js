// Cloudflare Pages Function — copie une demande du formulaire dans le back-office des réservations
// (marque Bleu City Tour). Appelée par le site après l'envoi de l'email ; n'envoie aucun email elle-même.
// Variables (Cloudflare Pages → Settings → Environment variables), affichées dans l'admin, page Calendrier :
//   MEP_INGEST_URL    adresse de l'entrée du back-office
//   MEP_INGEST_TOKEN  jeton (secret)
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
const clean = (v, n = 500) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);

export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return json({ error: 'bad_request' }, 400); }
  if (d.website) return json({ ok: true }); // pot de miel
  const f = { tour: clean(d.tour, 80), city: clean(d.city, 80), date: clean(d.date, 20), people: clean(d.people, 4), name: clean(d.name, 120), email: clean(d.email, 160),
    phone: clean(d.phone, 40), pickup: clean(d.pickup, 200), message: clean(d.message, 2000), lang: clean(d.lang, 5) };
  if (!f.name || !/^\d{4}-\d{2}-\d{2}$/.test(f.date) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return json({ error: 'invalid' }, 422);
  if (!env.MEP_INGEST_URL || !env.MEP_INGEST_TOKEN) return json({ ok: true, stored: false });
  try {
    const r = await fetch(env.MEP_INGEST_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.MEP_INGEST_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ brand: 'bct', kind: 'excursion', title: `Chefchaouen · ${f.tour}${f.city ? ` (${f.city})` : ''}`, date: f.date, pax: f.people,
        name: f.name, email: f.email, phone: f.phone, pickup: f.pickup, message: f.message, lang: f.lang.slice(0, 2) }),
      signal: AbortSignal.timeout(6000),
    });
    return json({ ok: true, stored: r.ok });
  } catch { return json({ ok: true, stored: false }); }
}
