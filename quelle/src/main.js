import { Stage, AMBER } from './stage.js';
import { Gestures, Tracker, BONES } from './hands.js';
import brain from './worlds/brain.js'; import heart, { vessels } from './worlds/heart.js'; import skeleton from './worlds/skeleton.js'; import nerves from './worlds/nerves.js'; import cell from './worlds/cell.js'; import dna from './worlds/dna.js';
const $ = s => document.querySelector(s), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e };
const store = { get: k => { try { return localStorage.getItem('neuroverse.' + k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem('neuroverse.' + k, v) } catch { } } };
const WORLDS = [['gehirn', 'Gehirn', [['', '', brain]]], ['herz', 'Herz-Kreislauf', [['', 'Herz', heart], ['kreislauf', 'Kreislauf', vessels]]], ['nerven', 'Nervensystem', [['', '', nerves]]], ['skelett', 'Skelett', [['', '', skeleton]]], ['zelle', 'Zelle', [['', '', cell]]], ['dna', 'DNA und Genetik', [['', '', dna]]]];
const stage = new Stage($('#stage'), $('#overlay')), made = {}; let cur = null, sub = 0, W = null, tour = null, seq = 0;

/* ---------- Bedienelemente ---------- */
const ui = {
  stage, select, refresh: () => panel(),
  slider(label, min, max, v, fn) { const l = el('label', 'ct', ''), i = el('input'); i.type = 'range'; i.min = min; i.max = max; i.value = v; l.append(label, i); const p = () => i.style.setProperty('--v', (i.value - min) / (max - min) * 100 + '%'); i.oninput = () => { p(); fn(+i.value) }; p(); l.set = x => { i.value = x; p() }; return l },
  toggle(label, v, fn, after) { const b = el('button', 'tg ct', label); b.type = 'button'; b.setAttribute('aria-pressed', !!v); b.set = x => b.setAttribute('aria-pressed', !!x); b.onclick = () => { const x = b.getAttribute('aria-pressed') !== 'true'; b.set(x); fn(x); after?.() }; return b },
  button(label, fn) { const b = el('button', 'tg ct', label); b.type = 'button'; b.onclick = fn; return b },
  canvas(id, w, h) { const d = el('div', 'ct'), c = el('canvas'), r = Math.min(2, devicePixelRatio || 1); c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'EKG-Kurve'); d.append(c); d.ctx = c.getContext('2d'); d.ctx.scale(r, r); return d },
  readout(label, v) { const d = el('div', 'ct ro', label), b = el('b', '', v); d.append(b); d.set = x => b.textContent = x; return d },
  box: c => el('div', c),
  note(t, title) { const n = $('#note'); n.hidden = !t; if (t) { n.textContent = ''; n.append(el('b', '', title), t) } layout() }
};

/* ---------- Welt wechseln ---------- */
async function go(id, s = 0, pick) {
  const w = WORLDS.find(x => x[0] === id) || WORLDS[0], my = ++seq; endTour(); cur = w; sub = s; ui.note(null); rail(); const key = w[0] + s, L = $('#load'), T = setTimeout(() => { L.firstElementChild.textContent = w[1] + ' lädt'; L.classList.add('on') }, 150);
  try { made[key] ||= w[2][s][2](); const world = await made[key]; if (my !== seq) return; W = world; stage.net = false; stage.show(W); $('#controls').replaceChildren(...W.controls(ui)); stage.sel = null; W.onSelect?.(null); panel(); layout(); if (pick && W.info(pick)) select(pick) }
  catch (e) { console.error(e); delete made[key]; if (my !== seq) return; L.classList.add('on'); L.firstElementChild.textContent = 'Das Modell konnte nicht geladen werden. Prüfe die Verbindung und wähle die Welt noch einmal.'; clearTimeout(T); return }
  clearTimeout(T); L.classList.remove('on'); hash();
}
const hash = () => history.replaceState(null, '', '#' + cur[0] + (cur[2][sub][0] ? '-' + cur[2][sub][0] : '') + (stage.sel ? '/' + encodeURIComponent(stage.sel) : ''));
function route() { const [a, p] = location.hash.slice(1).split('/'), [w, s] = a.split('-'), o = WORLDS.find(x => x[0] === w); go(w || 'gehirn', Math.max(0, o ? o[2].findIndex(x => x[0] === (s || '')) : 0), p && decodeURIComponent(p)) }
function rail() { $('#rail').replaceChildren(...WORLDS.map(w => { const b = el('button', '', w[1]); b.type = 'button'; if (w === cur) b.setAttribute('aria-current', 'page'); b.onclick = () => { if (w !== cur) go(w[0]) }; return b })); $('#rail [aria-current]')?.scrollIntoView?.({ inline: 'center', block: 'nearest' }) }

/* ---------- Auswahl und Lernmodule ---------- */
function endTour() { if (!tour) return; const t = tour.t; tour = null; if (t.infarct !== undefined) W.setInfarct?.(false); W.endTour?.(t) }
function select(id, keep) { if (id && !W.info(id)) id = null; if (!keep) endTour(); stage.select(id); W.onSelect?.(id); if (id) stage.focus(id); else if (W.focusZoom) { stage.t.p.set(0, 0, 0); stage.t.s = Math.min(stage.t.s, 1) } panel(); hash(); if (id && mobile() && $('#panel').classList.contains('min')) size('') }
function startTour(t) { endTour(); tour = { t, i: 0 }; step(0) }
function step(i) { tour.i = i; const t = tour.t, raw = t.steps[i][0]; W.onTour?.(t, i); if (t.infarct !== undefined) W.setInfarct?.(i >= 2); select(raw && W.tourId ? W.tourId(raw) : raw, true) }

/* ---------- Info-Panel ---------- */
const names = id => W.info(id)?.name || id;
let q = '';
function panel() {
  const P = $('#panel'), k = []; const grip = el('button', 'grip'); grip.type = 'button'; grip.setAttribute('aria-label', 'Panelgröße ändern'); grip.onclick = () => size(P.classList.contains('min') ? '' : P.classList.contains('max') ? 'min' : 'max'); k.push(grip); const id = stage.sel;
  if (tour) {
    const { t, i } = tour, n = t.steps.length, b = el('button', 'back', 'Modul beenden'); b.onclick = () => select(null); const s = el('div', 'step'); for (let j = 0; j < n; j++) s.append(el('i', j <= i ? 'on' : '')); const f = W.info(id); const nav = el('div', 'nav'), z = el('button', 'btn', 'Zurück'), v = el('button', 'btn pri', i === n - 1 ? 'Fertig' : 'Weiter'); z.disabled = !i; z.onclick = () => step(i - 1); v.onclick = () => i === n - 1 ? b.onclick() : step(i + 1); nav.append(z, v); const d = el('p', '', t.steps[i][1]); d.style.marginTop = '8px'; k.push(b, el('div', 'sub', t.title), s, el('h2', '', t.steps[i][2] || f?.name || ''), d, nav)
  } else if (id) {
    const f = W.info(id), b = el('button', 'back', 'Übersicht'); b.onclick = () => select(null); k.push(b, el('h2', '', f.name), el('div', 'sub', f.latin + (f.group ? ' · ' + f.group : '')), el('h3', '', 'Funktion'), el('p', '', f.func), el('h3', '', f.clinicTitle || 'Klinik'), el('p', '', f.clinic));
    if (f.choices) { k.push(el('h3', '', f.choices.label)); const a = el('div', 'abc'); a.style.setProperty('--c', f.color); for (const x of f.choices.list) { const y = el('button', '', x); y.setAttribute('aria-pressed', x === f.choices.now); y.onclick = () => f.choices.set(x); a.append(y) } k.push(a) }
    const nb = [...stage.neighbours(id)]; if (nb.length) { k.push(el('h3', '', 'Verbunden mit')); const c = el('div', 'chips'); for (const x of nb) { const y = el('button', 'chip'), o = el('i'); o.style.setProperty('--c', W.info(x).color); y.append(o, names(x)); y.onclick = () => select(x); c.append(y) } k.push(c) }
  } else {
    k.push(el('h2', '', cur[1])); if (cur[2].length > 1) { const s = el('div', 'seg'); cur[2].forEach((x, i) => { const b = el('button', '', x[1]); b.setAttribute('aria-pressed', i === sub); b.onclick = () => i !== sub && go(cur[0], i); s.append(b) }); k.push(s) } const p = el('p', '', W.intro); p.style.marginTop = '8px'; k.push(p);
    if (W.tours.length) { k.push(el('h3', '', 'Lernmodule')); const t = el('div', 'tours'); for (const x of W.tours) { const b = el('button'); b.append(el('b', '', x.title), el('span', '', x.text)); b.onclick = () => startTour(x); t.append(b) } k.push(t) }
    k.push(el('h3', '', 'Alle Bereiche')); const s = el('input', 'find'); s.type = 'search'; s.placeholder = 'Suchen'; s.setAttribute('aria-label', 'Bereich suchen'); s.value = q = ''; const l = el('div', 'lst'); const fill = () => { l.textContent = ''; const Q = q.trim().toLowerCase(); for (const g in W.groups) { const it = W.list.filter(i => { if (W.groupOf(i) !== g) return false; const f = W.info(i); return !Q || (f.name + ' ' + f.latin).toLowerCase().includes(Q) }); if (!it.length) continue; const h = el('h4'), o = el('i'); o.style.setProperty('--c', W.groups[g][1]); h.append(o, W.groups[g][0]); l.append(h, ...it.map(i => { const b = el('button', '', names(i)); b.onclick = () => select(i); b.onpointerenter = () => stage.setHover(i); b.onpointerleave = () => stage.setHover(null); return b })) } if (!l.children.length) l.append(el('p', '', 'Nichts gefunden.')) }; s.oninput = () => { q = s.value; fill() }; fill(); k.push(s, l)
  }
  P.replaceChildren(...k); P.scrollTop = 0;
}
const MQ = matchMedia('(max-width:820px) and (orientation:portrait),(max-width:560px),(max-width:1100px) and (orientation:portrait)'), mobile = () => MQ.matches;
const safeTop = () => Math.max(0, $('#rail').getBoundingClientRect().top - 48);
function size(c) { const P = $('#panel'); P.classList.remove('min', 'max'); if (c) P.classList.add(c); document.body.classList.toggle('pmin', c === 'min'); document.body.classList.toggle('pmax', c === 'max'); layout(c) }
function layout() { if (mobile()) { const min = $('#panel').classList.contains('min'); stage.setInset({ l: 6, r: 6, t: 104 + safeTop() + ($('#note').hidden ? 0 : 78), b: (min ? 92 : $('#panel').offsetHeight) + 62 }) } else { const L = $('#rail').getBoundingClientRect(), R = $('#panel').getBoundingClientRect(), low = innerHeight <= 500; stage.setInset({ l: L.right + 12, r: innerWidth - R.left + 12, t: low ? 10 : 36, b: $('#controls').offsetHeight + (innerHeight <= 500 ? 18 : 44) + ($('#note').hidden ? 0 : 84) }) } }
addEventListener('resize', layout); MQ.addEventListener('change', () => { size(''); layout() }); new ResizeObserver(() => layout()).observe($('#controls'));

/* ---------- Maus und Touch ---------- */
{ const c = stage.el, P = new Map(); let moved = 0, pd = 0, pm = null;
  const mid = () => { const a = [...P.values()]; return [(a[0].x + a[1].x) / 2, (a[0].y + a[1].y) / 2, Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y)] };
  c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 1) moved = 0; if (P.size === 2) { [pm, pd] = [mid(), mid()[2]]; moved = 99 } $('#stage').classList.add('grab'); document.activeElement?.blur?.() });
  c.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse' && W) { const id = stage.pickAt(e.clientX, e.clientY); stage.setHover(id); $('#stage').classList.toggle('hit', !!id) } return } const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); if (P.size === 2) { const m = mid(); stage.zoom(m[2] / pd); stage.move(m[0] - pm[0], m[1] - pm[1]); pd = m[2]; pm = m } else if (moved > 5) (e.buttons & 2 || e.shiftKey) ? stage.move(dx, dy) : stage.rotate(dx, dy) });
  const up = e => { if (!P.delete(e.pointerId)) return; $('#stage').classList.remove('grab'); if (e.type === 'pointerup' && moved <= 5 && e.button === 0 && W) select(stage.pickAt(e.clientX, e.clientY, e.pointerType === 'touch' ? 34 : 22)) }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', e => { e.preventDefault(); stage.zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0014))) }, { passive: false }); let gs = 1; for (const n of ['gesturestart', 'gesturechange', 'gestureend']) addEventListener(n, e => { e.preventDefault(); if (P.size) return; if (n === 'gesturechange') stage.zoom(e.scale / gs); gs = n === 'gesturechange' ? e.scale : 1 }, { passive: false }); c.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (e.target.matches?.('input') || document.querySelector('dialog[open]')) return; const r = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }[e.key]; if (r) stage.rotate(...r); else if (e.key === 'Escape') select(null); else if (e.key === '+') stage.zoom(1.15); else if (e.key === '-') stage.zoom(.87) });
}

/* ---------- Handsteuerung ---------- */
let eLast = -9, hands = [], hov = null, idle = 0; const hc = $('#hand'), hx = hc.getContext('2d'), cc = $('#camc').getContext('2d');
const uiAt = (x, y) => { const e = document.elementFromPoint(x, y); return e?.closest?.('button,input,#panel,dialog') || null }, setHH = e => { if (hov !== e) { hov?.classList.remove('hh'); hov = e; hov?.classList.add('hh') } };
const G = new Gestures({
  target: (x, y) => { const e = uiAt(x, y); return e ? { el: e } : { id: stage.hover || stage.pickAt(x, y, 48) } },
  hover: (x, y) => { const e = uiAt(x, y); setHH(e?.matches('button,input') ? e : null); if (W) stage.setHover(e ? null : stage.pickAt(x, y, 48)) },
  select: (x, y, t) => { stage.spark(x, y, AMBER, 8); if (t?.el) { if (t.el.matches('input[type=range]')) range(t.el, x); else if (t.el.matches('button')) t.el.click() } else if (W) select(t?.id || null) },
  drag: (dx, dy, x, y, p) => { const e = p.target?.el; if (e) { if (e.matches('input[type=range]')) range(e, x); else if (e.closest('#panel')) $('#panel').scrollTop -= dy * 1.6 } else stage.rotate(dx, dy) },
  move: (dx, dy, dz) => stage.move(dx * 1.1, dy * 1.1, dz), scale: f => stage.zoom(f),
  energy: (x, y) => { eLast = performance.now() / 1000; stage.spark(x, y, Math.random() < .5 ? AMBER : '#8fd0ff', 2) }
});
const range = (i, x) => { const r = i.getBoundingClientRect(); i.value = +i.min + Math.max(0, Math.min(1, (x - r.left) / r.width)) * (i.max - i.min); i.oninput() };
function onHands(h, t = performance.now() / 1000) { hands = h; G.update(h, t, innerWidth, innerHeight); drawCam() }
function skel(x, lm, f, a, w) { x.globalAlpha = a; x.strokeStyle = '#bfe0ff'; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); for (const [i, j] of BONES) { const p = f(lm[i]), r = f(lm[j]); x.moveTo(p[0], p[1]); x.lineTo(r[0], r[1]) } x.stroke(); x.fillStyle = '#e6f3ff'; for (const l of lm) { const p = f(l); x.beginPath(); x.arc(p[0], p[1], w * 1.15, 0, 7); x.fill() } x.globalAlpha = 1 }
function drawCam() { const w = 436, h = 300; cc.clearRect(0, 0, w, h); for (const k of hands) { const v = $('#video'), A = k.aspect, s = Math.max(w / A, h), iw = s * A, ih = s; skel(cc, k.lm, l => [w / 2 + (.5 - l.x) * iw, h / 2 + (l.y - .5) * ih], .95, 3) } if (tracker.run) { const s = G.state || 'Zeig mir deine Hand'; if ($('#camst').textContent !== s) $('#camst').textContent = s } }
function drawHand() {
  const r = Math.min(2, devicePixelRatio || 1); if (hc.width !== innerWidth * r || hc.height !== innerHeight * r) { hc.width = innerWidth * r; hc.height = innerHeight * r; hc.style.width = innerWidth + 'px'; hc.style.height = innerHeight + 'px' } hx.setTransform(r, 0, 0, r, 0, 0); hx.clearRect(0, 0, innerWidth, innerHeight);
  for (const s of Object.values(G.h)) { if (!s.lm || s.x === undefined) continue; const H = Math.min(innerHeight * .34, 300) / Math.max(.12, s.size), c = s.mode === 'fist' || s.mode === 'open' ? [(s.lm[0].x + s.lm[5].x + s.lm[17].x + s.lm[9].x) / 4, (s.lm[0].y + s.lm[5].y + s.lm[17].y + s.lm[9].y) / 4] : [(s.lm[4].x + s.lm[8].x * 1.4) / 2.4, (s.lm[4].y + s.lm[8].y * 1.4) / 2.4], A = hands[0]?.aspect || 4 / 3, k = H * .42; skel(hx, s.lm, l => [s.x - (l.x - c[0]) * A * k, s.y + (l.y - c[1]) * k], .34, 2.2);
    const on = s.mode !== 'point'; hx.strokeStyle = on ? AMBER : '#fff'; hx.lineWidth = on ? 3 : 2; hx.beginPath(); hx.arc(s.x, s.y, s.mode === 'pinch' ? 9 : s.mode === 'fist' ? 20 : s.mode === 'open' ? 26 + Math.sin(performance.now() / 90) * 3 : 14, 0, 7); hx.stroke(); if (s.mode === 'open') { hx.beginPath(); hx.arc(s.x, s.y, 36, -1.57, -1.57 + 6.283 * stage.energy); hx.stroke() } }
}
const tracker = new Tracker($('#video'), onHands, (t, on) => { $('#camst').textContent = t; if (on !== undefined) { $('#cam').classList.toggle('on', on); $('#cambtn').textContent = on ? 'Aus' : 'Kamera einschalten'; if (!on) setHH(null) } $('#cambtn').hidden = on === undefined });
$('#cambtn').onclick = () => { if (tracker.run) { store.set('kamera', '0'); tracker.stop('Handsteuerung aus') } else { store.set('kamera', '1'); tracker.start() } };
(async () => { let ok = store.get('kamera') === '1'; try { const p = await navigator.permissions.query({ name: 'camera' }); ok = p.state === 'granted' && store.get('kamera') !== '0' } catch { } if (ok) tracker.start() })();
// Gestenübersicht: Handposen werden aus Winkeln gezeichnet
export function pose(kind) { const L = Array.from({ length: 21 }, () => ({ x: 0, y: 0, z: 0 })), set = (i, x, y) => { L[i].x = x; L[i].y = y }; set(0, 50, 92); const m = [[37, 56], [47, 52], [57, 53], [66, 58]], F = [[-7, 40], [-2, 44], [4, 41], [11, 33]]; m.forEach(([x, y], f) => { const b = 5 + f * 4; set(b, x, y); const [dx, len] = F[f], c = kind === 'fist' || (kind === 'zeig' && f > 0); for (let j = 1; j < 4; j++) c ? set(b + j, x + [0, 1, 2][j - 1], y + [-9, 5, 14][j - 1]) : set(b + j, x + dx * j / 3, y - len * j / 3) }); set(1, 39, 82); set(2, 29, 72); kind === 'fist' ? (set(3, 34, 64), set(4, 46, 65)) : (set(3, 21, 62), set(4, 14, 53)); if (kind === 'pinch') { set(6, 27, 42); set(7, 20, 40); set(8, 17, 47); set(3, 19, 60); set(4, 16, 49) } return L }
$('#glist').replaceChildren(...[['pinch', 'Auswählen', 'Daumen und Zeigefinger kurz zusammen'], ['pinch', 'Drehen', 'Zusammenhalten und ziehen'], ['fist', 'Bewegen', 'Faust schließen und verschieben'], ['fist2', 'Vergrößern', 'Zwei Fäuste auseinanderziehen'], ['open', 'Energie', 'Hand offen halten, löst die Aktion der Welt aus'], ['zeig', 'Zeigen', 'Bereich ansteuern, er leuchtet auf']].map(([p, t, d]) => { const li = el('li'), two = p === 'fist2', g = (o, f) => `<g transform="translate(${o} ${two ? 22 : 0}) scale(${two ? (f ? -.52 : .52) : 1} ${two ? .52 : 1})">` + (() => { const L = pose(two ? 'fist' : p); return BONES.map(([a, b]) => `<line x1="${L[a].x}" y1="${L[a].y}" x2="${L[b].x}" y2="${L[b].y}"/>`).join('') })() + '</g>'; li.innerHTML = `<svg viewBox="0 0 100 100" fill="none" stroke="#bfe0ff" stroke-width="${two ? 5 : 3}" stroke-linecap="round" aria-hidden="true">${two ? g(-6) + g(106, 1) : p === 'fist' ? '<g transform="translate(-34 -66) scale(1.7)" stroke-width="2">' + g(0) + '</g>' : g(5)}</svg>`; const x = el('div'); x.append(el('b', '', t), d); li.append(x); return li }));
$('#bgest').onclick = () => $('#dgest').showModal(); $('#bsrc').onclick = () => $('#dsrc').showModal(); $('#breset').onclick = () => { stage.reset(); select(null); stage.reset() };
{ const b = el('button', '', 'Kamera'); b.id = 'bcam'; b.type = 'button'; b.onclick = () => $('#cambtn').onclick(); $('footer').prepend(b) }

/* ---------- Schleife ---------- */
let last = performance.now(); function tick(now) { const dt = Math.max(0, Math.min(.1, (now - last) / 1000)); last = now; if (!document.hidden) { const on = now / 1000 - eLast < .25; stage.energy += ((on ? 1 : 0) - stage.energy) * (1 - Math.exp(-(on ? 1.6 : 3) * dt)); if (stage.energy < .004) stage.energy = 0; stage.frame(dt); drawHand() } requestAnimationFrame(tick) }
// NYX ist abgeschaltet: alte NYX-Daten auf diesem Gerät entfernen. Andere Projekte teilen sich den Speicher, deshalb nur diese Schlüssel.
try { for (const k of ['nyx.v1', 'nyx.gh', 'nyx.ghtoken', 'nyx.gcid', 'nyx.gtok', 'nyx.gmail']) localStorage.removeItem(k) } catch { }
try { window.caches?.keys().then(ks => ks.filter(k => /^nyx-v\d+$/.test(k)).forEach(k => caches.delete(k))) } catch { }
if ('serviceWorker' in navigator) { navigator.serviceWorker.getRegistrations().then(rs => rs.filter(r => /\/nyx\/$/.test(r.scope) && !/\/nyx\/$/.test(new URL('./', location.href).href)).forEach(r => r.unregister())).catch(() => { }); if (location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => { })) }
addEventListener('hashchange', route); route(); requestAnimationFrame(tick);
if (new URLSearchParams(location.search).has('test')) window.nv = { stage, G, onHands, select, go, get W() { return W }, pose, tracker, startTour, step, WORLDS };
