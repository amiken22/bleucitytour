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
  // Costa del Sol : la ville choisie met à jour le premier tronçon et la durée totale
  var hm = function (m) { return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + ('0' + (m % 60)).slice(-2) : ''); };
  plan.querySelectorAll('select[data-city]').forEach(function (sel) {
    var panel = sel.closest('.panel'), leg = panel.querySelector('[data-city-leg]'), total = panel.querySelector('[data-total]');
    sel.addEventListener('change', function () {
      var m = Number(sel.value);
      leg.style.setProperty('--f', m);
      leg.querySelector('b').textContent = sel.options[sel.selectedIndex].text;
      leg.querySelector('span').textContent = hm(m) + ' ' + sel.dataset.mode;
      total.textContent = '≈ ' + hm(m + Number(sel.dataset.rest));
      panel.classList.remove('go'); void panel.offsetWidth; panel.classList.add('go');
    });
  });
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
  // Ville de départ : demandée (et obligatoire) uniquement pour la Costa del Sol
  var tourSel = form.elements.tour, cityField = form.querySelector('[data-city-field]');
  var syncCity = function () {
    if (!cityField) return;
    var on = tourSel.options[tourSel.selectedIndex].dataset.k === 'costadelsol', sel = cityField.querySelector('select');
    cityField.hidden = !on; sel.required = on; sel.disabled = !on;
  };
  syncCity(); tourSel.addEventListener('change', syncCity);
  form.addEventListener('reset', function () { setTimeout(syncCity, 0); });
  var status = form.querySelector('.status');
  var btn = form.querySelector('button[type=submit]');
  var label = btn.textContent;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var data = Object.fromEntries(new FormData(form).entries());
    data.city = data.city || '';
    var from = data.tour + (data.city ? ' (' + data.city + ')' : '');
    data.lang = form.dataset.lang;
    data.page = location.pathname;
    btn.disabled = true; btn.textContent = form.dataset.sending;
    status.className = 'status'; status.textContent = '';

    var ext = form.dataset.endpoint;
    if (ext && data.website) { try { if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { lead_channel: 'formulaire', form_locale: data.lang || '', currency: 'EUR', value: 1 }); } catch (e) {}
        status.className = 'status ok'; status.textContent = form.dataset.ok; form.reset(); btn.disabled = false; btn.textContent = label; return; }
    var payload = ext ? {
      access_key: form.dataset.key,
      subject: '[Demande] ' + from + ' → Chefchaouen, ' + data.date + ', ' + data.people + ' pers., ' + data.name,
      from_name: 'Site bleucitytour.com', replyto: data.email, botcheck: '',
      Excursion: data.tour + ' → Chefchaouen', 'Ville de départ': data.city || '-', Date: data.date, Personnes: data.people, name: data.name, email: data.email,
      Telephone: data.phone || '-', 'Prise en charge': data.pickup || '-', message: data.message || '-', Langue: data.lang, Page: data.page
    } : data;
    // Délai maximum : si le service ne répond pas, on bascule sur WhatsApp / email plutôt que de laisser le client attendre
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    fetch(ext || '/api/booking', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { if (ext && String(j.success) !== 'true') throw new Error('not accepted'); })
      .then(function () {
        // Copie de la demande dans le back-office des réservations ; sans effet sur ce que voit le client
        try { fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), keepalive: true }).catch(function () {}); } catch (e) {}
        try { if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { lead_channel: 'formulaire', form_locale: data.lang || '', currency: 'EUR', value: 1 }); } catch (e) {}
        status.className = 'status ok'; status.textContent = form.dataset.ok; form.reset();
      })
      .catch(function () {
        var lines = [from + ' → Chefchaouen', data.date + ', ' + data.people + ' pax', data.name + ', ' + data.email + (data.phone ? ', ' + data.phone : ''), data.pickup, data.message].filter(Boolean).join('\n');
        status.className = 'status fail'; status.textContent = form.dataset.fail + ' ';
        var add = function (href, text) { var a = document.createElement('a'); a.href = href; a.textContent = text; a.rel = 'noopener'; status.appendChild(a); };
        if (form.dataset.wa) add('https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(lines), 'WhatsApp');
        add('mailto:' + form.dataset.email + '?subject=' + encodeURIComponent(from + ' → Chefchaouen, ' + data.date) + '&body=' + encodeURIComponent(lines), form.dataset.email);
      })
      .finally(function () { clearTimeout(timer); btn.disabled = false; btn.textContent = label; });
  });
});

// ---------- Assistant du site ----------
// Bulle en bas à gauche. Les réponses viennent du back-office commun, qui ne connaît que le texte publié sur ce site
// (assistant-kb.txt). Masquée tant que le service n'est pas activé.
(function () {
  var API = 'https://marruecosenprivado.com/api/assistant/';
  var WA = 'https://wa.me/212700138624';
  var lang = (document.documentElement.lang || 'es').slice(0, 2);
  var T = {
    es: { open: '¿Le ayudamos?', title: 'Asistente · Bleu City Tour', hint: 'Asistente automático. El equipo confirma precios y disponibilidad.', ph: 'Escriba su pregunta…', send: 'Enviar',
      hello: 'Hola 👋 Puedo informarle sobre la excursión a Chefchaouen, lo que incluye y los precios. ¿Qué necesita?', err: 'No he podido responder. Escríbanos por WhatsApp: ', team: 'El equipo', wait: 'Un miembro del equipo le responde…' },
    fr: { open: 'Besoin d’aide ?', title: 'Assistant · Bleu City Tour', hint: 'Assistant automatique. L’équipe confirme prix et disponibilités.', ph: 'Écrivez votre question…', send: 'Envoyer',
      hello: 'Bonjour 👋 Je peux vous renseigner sur l’excursion à Chefchaouen, ce qui est inclus et les tarifs. Que cherchez-vous ?', err: 'Je n’ai pas pu répondre. Écrivez-nous sur WhatsApp : ', team: 'L’équipe', wait: 'Un membre de l’équipe vous répond…' },
    en: { open: 'Need help?', title: 'Assistant · Bleu City Tour', hint: 'Automated assistant. The team confirms prices and availability.', ph: 'Type your question…', send: 'Send',
      hello: 'Hello 👋 I can tell you about the Chefchaouen trip, what is included and the prices. What are you looking for?', err: 'I could not answer. Message us on WhatsApp: ', team: 'The team', wait: 'A team member is replying…' }
  };
  var t = T[lang] || T.es, KEY = 'bct-assistant', msgs = [], sid = '', busy = false, human = false, watchUntil = 0;
  try { var s = JSON.parse(sessionStorage.getItem(KEY) || '{}'); if (Array.isArray(s.msgs)) msgs = s.msgs.slice(-20); sid = s.sid || ''; } catch (e) {}
  if (!sid) sid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify({ sid: sid, msgs: msgs })); } catch (e) {} }
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }

  fetch(API).then(function (r) { return r.json(); }).then(function (d) { if (d && d.enabled) build(); }).catch(function () {});

  function build() {
    var root = el('div', 'as'), panel = el('div', 'as-panel'), head = el('div', 'as-head'), list = el('div', 'as-list');
    var form = el('form', 'as-form'), input = el('input'), sendBtn = el('button', null, t.send), toggle = el('button', 'as-toggle');
    panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', t.title);
    var close = el('button', null, '×'); close.type = 'button'; close.setAttribute('aria-label', '×');
    head.appendChild(el('strong', null, t.title)); head.appendChild(close);
    input.placeholder = t.ph; input.maxLength = 800; input.setAttribute('aria-label', t.ph); sendBtn.type = 'submit'; toggle.type = 'button';
    form.appendChild(input); form.appendChild(sendBtn);
    panel.appendChild(head); panel.appendChild(list); panel.appendChild(el('p', 'as-hint', t.hint)); panel.appendChild(form);
    root.appendChild(panel); root.appendChild(toggle); document.body.appendChild(root);

    // Texte seul, avec les liens http(s) rendus cliquables : jamais de HTML venu de la réponse
    function bubble(m) {
      var b = el('div', 'as-b' + (m.role === 'user' ? ' me' : '') + (m.team ? ' team' : ''));
      if (m.team) b.appendChild(el('strong', null, t.team));
      String(m.content).split(/(https?:\/\/[^\s)]+)/g).forEach(function (p) {
        if (/^https?:\/\//.test(p)) { var a = el('a', null, p); a.href = p; a.rel = 'noopener'; if (p.indexOf('bleucitytour.com') < 0) a.target = '_blank'; b.appendChild(a); }
        else if (p) b.appendChild(document.createTextNode(p));
      });
      return b;
    }
    function render() {
      list.textContent = ''; list.appendChild(bubble({ role: 'assistant', content: t.hello }));
      msgs.forEach(function (m) { list.appendChild(bubble(m)); });
      if (busy) list.appendChild(el('div', 'as-b wait', '…'));
      else if (human && msgs.length && msgs[msgs.length - 1].role === 'user') list.appendChild(el('div', 'as-note', t.wait));
      list.scrollTop = list.scrollHeight;
    }
    // Réponses de l'équipe (écrites depuis Telegram) : relevées toutes les 4 s, bulle ouverte sur une conversation
    // ou visiteur annoncé à l'équipe (20 minutes, même bulle fermée). Un message de l'équipe ouvre la bulle.
    function poll() {
      if (document.hidden || !((!panel.hidden && msgs.length) || Date.now() < watchUntil)) return;
      fetch(API + '?sid=' + sid, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
        var was = human; human = !!d.human;
        if (d.messages && d.messages.length) { d.messages.forEach(function (c) { msgs.push({ role: 'assistant', content: String(c), team: true }); }); save(); if (panel.hidden) setOpen(true); else render(); }
        else if (was !== human) render();
      }).catch(function () {});
    }
    function setOpen(o) {
      panel.hidden = !o; toggle.textContent = o ? '×' : '💬 ' + t.open; toggle.setAttribute('aria-expanded', o);
      if (o) { render(); input.focus(); }
    }
    toggle.addEventListener('click', function () { setOpen(panel.hidden); });
    close.addEventListener('click', function () { setOpen(false); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = input.value.trim(); if (!q || busy) return;
      msgs.push({ role: 'user', content: q.slice(0, 800) }); input.value = ''; busy = true; save(); render();
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ brand: 'bct', lang: lang, sid: sid, page: location.pathname, messages: msgs.map(function (m) { return { role: m.role, content: m.content }; }) }) })
        .then(function (r) { return r.json().then(function (d) { if (r.ok && d.human) { human = true; return null; } return r.ok && d.reply ? d.reply : t.err + WA; }); })
        .catch(function () { return t.err + WA; })
        .then(function (reply) { if (reply) msgs.push({ role: 'assistant', content: reply }); busy = false; save(); render(); });
    });
    setOpen(false);
    setInterval(poll, 4000);
    // Annonce du visiteur à l'équipe (alerte Telegram), 4 s après l'arrivée et seulement si la page est regardée
    setTimeout(function () {
      if (document.hidden || navigator.webdriver) return;
      var ref = '';
      try { if (document.referrer) { var h = new URL(document.referrer).hostname; if (h !== location.hostname) ref = h; } } catch (e) {}
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hello: true, brand: 'bct', lang: lang, sid: sid, page: location.pathname, ref: ref, mobile: window.innerWidth < 768 }) })
        .then(function (r) { return r.json(); }).then(function (d) { if (d && d.ok) watchUntil = Date.now() + 20 * 60 * 1000; }).catch(function () {});
    }, 4000);
  }
})();
