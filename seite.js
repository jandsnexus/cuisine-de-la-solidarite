(() => {
  const $ = (s, r = document) => r.querySelector(s), neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x) e.textContent = x; return e; };

  // Vortragsansicht: Adresse mit ?vortrag öffnen. Zeigt die Küche so, als wäre sie schon in Betrieb.
  if (/[?&]vortrag\b/.test(location.search)) {
    document.querySelectorAll('[data-v]').forEach(e => e.dataset.v ? e.textContent = e.dataset.v : e.remove());
    document.querySelectorAll('a[href*=".html"]').forEach(a => { const h = a.getAttribute('href'); if (!/^https?:/.test(h)) a.setAttribute('href', h.replace(/\.html(\?)?/, (m, f) => '.html?vortrag' + (f ? '&' : ''))); });
    document.body.append(neu('p', 'ansicht', 'Vortragsansicht'));
  }

  const menue = $('.menue'), nav = $('.nav');
  const klappe = auf => { nav.classList.toggle('auf', auf); document.documentElement.classList.toggle('fest', auf); menue.setAttribute('aria-expanded', auf); menue.setAttribute('aria-label', auf ? 'Menü schließen' : 'Menü'); if (auf) $('.kopf').scrollIntoView({ block: 'start' }); };
  menue.addEventListener('click', () => klappe(!nav.classList.contains('auf')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) klappe(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('auf')) { klappe(false); menue.focus(); } });
  matchMedia('(min-width:961px)').addEventListener('change', () => klappe(false));

  // Schieber unter den Auswahlknöpfen
  document.querySelectorAll('.schalter:not(.tage)').forEach(s => { const i = [...s.querySelectorAll('input')], los = () => s.style.setProperty('--i', i.findIndex(x => x.checked)); s.addEventListener('change', los); los(); });

  // Zwei Wochen im Wechsel, gezählt ab Montag, 14. Dezember 2026 (Woche 1)
  const jetzt = new Date(), heute = (jetzt.getDay() + 6) % 7;
  const tag0 = Math.round((Date.UTC(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate()) - Date.UTC(2026, 11, 14)) / 864e5);
  const woche = ((Math.floor(tag0 / 7) % 2) + 2) % 2;
  const voll = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
  const gericht = i => i === 6 ? KARTE.sonntag : KARTE.wochen[woche][i];

  const tage = $('.tage');
  if (tage) {
    let warte;
    const zeig = (i, klick) => {
      const g = gericht(i), woerter = document.querySelectorAll('.wort');
      const text = () => {
        $('#tag').textContent = i === heute ? 'Heute, ' + voll[i] : voll[i];
        $('#gericht').textContent = g.name || 'Noch offen';
        $('#info').textContent = g.name ? g.info : 'Dieses Gericht steht noch nicht fest';
        woerter.forEach(w => w.classList.remove('wechsel'));
      };
      tage.style.setProperty('--i', i);
      tage.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
      clearTimeout(warte);
      if (!klick) return text();
      woerter.forEach(w => w.classList.add('wechsel')); warte = setTimeout(text, 180);
      const h = $('.herz'); h.classList.remove('tauch'); void h.getBoundingClientRect(); h.classList.add('tauch');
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
  // Spendenformular: nur die Auswahl, es wird nichts abgefragt, verschickt oder abgebucht
  const spende = $('#spende');
  if (spende) {
    const f = spende.elements, eigen = f.eigen, knopf = $('button[type=submit]', spende);
    const zahl = () => { const w = eigen.value.trim().replace(/\s|€/g, ''); return /^\d{1,5}([.,]\d{1,2})?$/.test(w) ? +w.replace(',', '.') : NaN; };
    const euro = n => n.toLocaleString('de-DE', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
    const summe = () => eigen.value.trim() ? zahl() : +f.betrag.value;
    const neuZeichnen = () => { const n = summe(); knopf.textContent = (n >= 1 ? euro(n) + (f.takt.value === 'monat' ? ' im Monat' : '') + ' ' : '').concat(n >= 1 ? 'spenden' : 'Spenden'); $('.eigen').classList.toggle('an', !!eigen.value.trim()); };
    const fehler = x => { $('#f-eigen').textContent = x; eigen.setAttribute('aria-invalid', !!x); };
    const setze = n => { const r = [...f.betrag].find(x => +x.value === n); if (r) { r.checked = true; eigen.value = ''; } };
    setze(+new URLSearchParams(location.search).get('betrag'));
    eigen.addEventListener('input', () => { if (eigen.value.trim()) [...f.betrag].forEach(r => r.checked = false); else setze(25); fehler(''); neuZeichnen(); });
    spende.addEventListener('change', e => { if (e.target.name === 'betrag') { eigen.value = ''; fehler(''); } neuZeichnen(); });
    spende.addEventListener('submit', e => {
      e.preventDefault(); const n = summe();
      if (!(n >= 1)) { fehler('Gib einen Betrag ab 1 Euro ein, zum Beispiel 15.'); return eigen.focus(); }
      $('#danketext').textContent = `Du hast ${euro(n)} ${f.takt.value === 'monat' ? 'im Monat' : 'einmalig'} mit ${{ Karte: 'Karte', PayPal: 'PayPal', Handy: 'dem Handy', Lastschrift: 'Lastschrift' }[f.art.value]} gewählt. Online-Spenden sind noch nicht freigeschaltet, deshalb wurde nichts abgebucht.`;
      spende.hidden = true; $('#danke').hidden = false; $('#danke').focus({ preventScroll: true }); $('#spenden').scrollIntoView({ block: 'nearest' });
    });
    $('#zurueck').addEventListener('click', () => { $('#danke').hidden = true; spende.hidden = false; knopf.focus(); });
    neuZeichnen();
  }

  // Bewegung erst, wenn alles an seinem Platz steht
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('bereit')));
})();
