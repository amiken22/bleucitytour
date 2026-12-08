// Formulaire de réservation : envoi à /api/booking, avec repli WhatsApp / email si l'envoi échoue.
document.querySelectorAll('form[data-booking]').forEach(function (form) {
  var date = form.querySelector('input[type=date]');
  if (date) date.min = new Date().toISOString().slice(0, 10);
  var status = form.querySelector('.status');
  var btn = form.querySelector('button');
  var label = btn.textContent;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var data = Object.fromEntries(new FormData(form).entries());
    data.lang = form.dataset.lang;
    data.page = location.pathname;
    btn.disabled = true; btn.textContent = form.dataset.sending;
    status.className = 'status'; status.textContent = '';

    fetch('/api/booking', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function () { status.className = 'status ok'; status.textContent = form.dataset.ok; form.reset(); })
      .catch(function () {
        var lines = [data.tour + ' → Chefchaouen', data.date + ' · ' + data.people + ' pax', data.name + ' · ' + data.email + (data.phone ? ' · ' + data.phone : ''), data.pickup, data.message].filter(Boolean).join('\n');
        status.className = 'status fail'; status.textContent = form.dataset.fail + ' ';
        var add = function (href, text) { var a = document.createElement('a'); a.href = href; a.textContent = text; a.rel = 'noopener'; status.appendChild(a); };
        if (form.dataset.wa) add('https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(lines), 'WhatsApp');
        add('mailto:' + form.dataset.email + '?subject=' + encodeURIComponent(data.tour + ' → Chefchaouen · ' + data.date) + '&body=' + encodeURIComponent(lines), form.dataset.email);
      })
      .finally(function () { btn.disabled = false; btn.textContent = label; });
  });
});
