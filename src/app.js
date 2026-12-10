// En-tête : transparent sur la photo, plein après défilement
(function () {
  var top = document.querySelector('.top');
  if (!top || !document.body.classList.contains('has-hero')) return;
  var set = function () { top.classList.toggle('solid', window.scrollY > 40); };
  set(); window.addEventListener('scroll', set, { passive: true });
})();

// Calculateur de trajet : onglets + animation du parcours
document.querySelectorAll('[data-plan]').forEach(function (plan) {
  var tabs = [].slice.call(plan.querySelectorAll('[role=tab]'));
  var show = function (tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab, panel = document.getElementById(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; panel.hidden = !on;
      panel.classList.remove('go'); if (on) { void panel.offsetWidth; panel.classList.add('go'); }
    });
    if (focus) tab.focus();
  };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true); }
    });
  });
  show(tabs[0]);
});

// Galerie : agrandissement, flèches clavier, Échap
(function () {
  var lb = document.querySelector('dialog.lb');
  if (!lb || !lb.showModal) return;
  var img = lb.querySelector('img'), cap = lb.querySelector('figcaption'), items = [], at = 0;
  var open = function (i) { at = (i + items.length) % items.length; var a = items[at]; img.src = a.href; img.alt = a.querySelector('img').alt; cap.textContent = a.dataset.cap; if (!lb.open) lb.showModal(); };
  document.querySelectorAll('[data-gallery]').forEach(function (g) {
    var list = [].slice.call(g.querySelectorAll('a'));
    list.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); items = list; open(i); }); });
  });
  lb.querySelector('[data-close]').addEventListener('click', function () { lb.close(); });
  lb.querySelector('[data-prev]').addEventListener('click', function () { open(at - 1); });
  lb.querySelector('[data-next]').addEventListener('click', function () { open(at + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
  lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') open(at + 1); if (e.key === 'ArrowLeft') open(at - 1); });
})();

// Photo indisponible : on garde le fond bleu plutôt qu'une icône cassée
document.querySelectorAll('.art img, .arch img, .gal img').forEach(function (i) {
  var hide = function () { i.style.visibility = 'hidden'; };
  if (i.complete && !i.naturalWidth) hide(); else i.addEventListener('error', hide);
});

// Formulaire de réservation : envoi à /api/booking, avec repli WhatsApp / email si l'envoi échoue.
document.querySelectorAll('form[data-booking]').forEach(function (form) {
  var date = form.querySelector('input[type=date]');
  if (date) date.min = new Date().toISOString().slice(0, 10);
  form.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () { var n = form.elements.people; n.value = Math.min(50, Math.max(1, (parseInt(n.value, 10) || 1) + Number(b.dataset.step))); });
  });
  var status = form.querySelector('.status');
  var btn = form.querySelector('button[type=submit]');
  var label = btn.textContent;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var data = Object.fromEntries(new FormData(form).entries());
    data.lang = form.dataset.lang;
    data.page = location.pathname;
    btn.disabled = true; btn.textContent = form.dataset.sending;
    status.className = 'status'; status.textContent = '';

    var ext = form.dataset.endpoint;
    if (ext && data.website) { status.className = 'status ok'; status.textContent = form.dataset.ok; form.reset(); btn.disabled = false; btn.textContent = label; return; }
    var payload = ext ? {
      access_key: form.dataset.key,
      subject: '[Demande] ' + data.tour + ' → Chefchaouen, ' + data.date + ', ' + data.people + ' pers., ' + data.name,
      from_name: 'Site bleucitytour.com', replyto: data.email, botcheck: '',
      Excursion: data.tour + ' → Chefchaouen', Date: data.date, Personnes: data.people, name: data.name, email: data.email,
      Telephone: data.phone || '-', 'Prise en charge': data.pickup || '-', message: data.message || '-', Langue: data.lang, Page: data.page
    } : data;
    // Délai maximum : si le service ne répond pas, on bascule sur WhatsApp / email plutôt que de laisser le client attendre
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    fetch(ext || '/api/booking', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { if (ext && String(j.success) !== 'true') throw new Error('not accepted'); })
      .then(function () { status.className = 'status ok'; status.textContent = form.dataset.ok; form.reset(); })
      .catch(function () {
        var lines = [data.tour + ' → Chefchaouen', data.date + ', ' + data.people + ' pax', data.name + ', ' + data.email + (data.phone ? ', ' + data.phone : ''), data.pickup, data.message].filter(Boolean).join('\n');
        status.className = 'status fail'; status.textContent = form.dataset.fail + ' ';
        var add = function (href, text) { var a = document.createElement('a'); a.href = href; a.textContent = text; a.rel = 'noopener'; status.appendChild(a); };
        if (form.dataset.wa) add('https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(lines), 'WhatsApp');
        add('mailto:' + form.dataset.email + '?subject=' + encodeURIComponent(data.tour + ' → Chefchaouen, ' + data.date) + '&body=' + encodeURIComponent(lines), form.dataset.email);
      })
      .finally(function () { clearTimeout(timer); btn.disabled = false; btn.textContent = label; });
  });
});
