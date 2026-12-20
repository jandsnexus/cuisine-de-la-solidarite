(() => {
  const $ = (s, r = document) => r.querySelector(s), neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x) e.textContent = x; return e; };

  // Vortragsansicht: Adresse mit ?vortrag öffnen. Zeigt die Küche so, als wäre sie schon in Betrieb.
  if (/[?&]vortrag\b/.test(location.search)) {
    document.querySelectorAll('[data-v]').forEach(e => e.dataset.v ? e.textContent = e.dataset.v : e.remove());
    document.querySelectorAll('a[href*=".html"]').forEach(a => { const h = a.getAttribute('href'); if (!/^https?:/.test(h)) a.setAttribute('href', h.replace('.html', '.html?vortrag')); });
    document.body.append(neu('p', 'ansicht', 'Vortragsansicht'));
  }

  const menue = $('.menue'), nav = $('.nav');
  if (menue) menue.addEventListener('click', () => { const auf = nav.classList.toggle('auf'); menue.setAttribute('aria-expanded', auf); menue.textContent = auf ? 'Schließen' : 'Menü'; });

  // Zwei Wochen im Wechsel, gezählt ab Montag, 14. Dezember 2026 (Woche 1)
  const jetzt = new Date(), heute = (jetzt.getDay() + 6) % 7;
  const tag0 = Math.round((Date.UTC(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate()) - Date.UTC(2026, 11, 14)) / 864e5);
  const woche = ((Math.floor(tag0 / 7) % 2) + 2) % 2;
  const voll = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
  const gericht = i => i === 6 ? KARTE.sonntag : KARTE.wochen[woche][i];

  const tage = $('.tage');
  if (tage) {
    const zeig = (i, klick) => {
      const g = gericht(i);
      $('#tag').textContent = i === heute ? 'Heute, ' + voll[i] : voll[i];
      $('#gericht').textContent = g.name || 'Noch offen';
      $('#info').textContent = g.name ? g.info : 'Dieses Gericht steht noch nicht fest';
      tage.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
      if (klick) { const h = $('.herz'); h.classList.remove('tauch'); void h.getBoundingClientRect(); h.classList.add('tauch'); }
    };
    voll.forEach((t, i) => { const b = neu('button', i === heute ? 'heute' : '', t.slice(0, 2)); b.type = 'button'; b.setAttribute('aria-label', t + (i === heute ? ', heute' : '')); b.onclick = () => zeig(i, true); tage.append(b); });
    zeig(heute);
  }

  document.querySelectorAll('[data-woche]').forEach(ul => {
    const w = +ul.dataset.woche;
    KARTE.wochen[w].forEach((g, i) => {
      const li = neu('li', [!g.name && 'offen', w === woche && i === heute && 'heute'].filter(Boolean).join(' '));
      li.append(neu('span', 't', g.tag), neu('span', 'n', g.name || 'Noch offen')); if (g.info) li.append(neu('span', 'i', g.info)); ul.append(li);
    });
    if (w === woche) ul.previousElementSibling.append(neu('span', '', 'Diese Woche'));
  });

  const hilf = $('#schicht');
  if (hilf) hilf.addEventListener('submit', e => {
    e.preventDefault(); const f = hilf.elements, alter = +f.alter.value, n = f.name.value.trim(); let erst;
    const pruef = (feld, text) => { $('#f-' + feld.name).textContent = text; feld.setAttribute('aria-invalid', !!text); if (text && !erst) erst = feld; };
    pruef(f.name, n ? '' : 'Trag deinen Namen ein.');
    pruef(f.alter, !f.alter.value ? 'Trag dein Alter ein.' : alter < 16 ? 'Mithelfen geht ab 16 Jahren.' : alter > 120 ? 'Prüf dein Alter noch einmal.' : '');
    const aus = $('#antwort'); aus.textContent = '';
    if (erst) return erst.focus();
    aus.textContent = `Danke, ${n}. Anfragen sind noch nicht freigeschaltet, deshalb wurde für ${f.tag.value} nichts verschickt oder gespeichert.`;
  });
  const spende = $('#spende');
  if (spende) spende.addEventListener('submit', e => { e.preventDefault(); $('#antwort').textContent = `Spenden sind noch nicht freigeschaltet. Deine ${spende.elements.betrag.value} Euro wurden nicht abgebucht.`; });
})();
