import { T, glass, holder, loadModel, anchorOf, wire, damp } from '../stage.js';
import { PARTS, LINKS, TOURS, VESSELS, VLINKS } from '../data/heart.js';
const COL = { muscle: ['#ff8f88', .72, .028, 2.1], valve: ['#ffd9c9', .75, .04, 1.6], artery: ['#ff7d7a', .62, .035, 1.8], vein: ['#6fa4ff', .62, .035, 1.8], coronary: ['#ff6a66', 1.5, .3, 1], cvein: ['#5f9dff', .9, .1, 1.4] };
const GN = { muscle: ['Herzmuskel', '#ff8f88'], valve: ['Klappen', '#ffd9c9'], artery: ['Arterien', '#ff7d7a'], vein: ['Venen', '#6fa4ff'], coronary: ['Kranzarterien', '#ff5a5f'], cvein: ['Herzvenen', '#5f9dff'] };
const g = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
export const ecg = (p, st) => .12 * g(p, .12, .022) - .1 * g(p, .205, .008) + g(p, .225, .009) - .22 * g(p, .248, .009) + .26 * g(p, .46, .04) + st * .42 * (1 / (1 + Math.exp(-(p - .25) * 140)) - 1 / (1 + Math.exp(-(p - .47) * 40)));
export default async function () {
  const meshes = await loadModel('herz.glb'), w = { group: new T.Group(), pick: [], nodes: [], tours: TOURS, view: [.05, -.25], fit: [.9, 1.02], maxZoom: 6, dim: .7 }, H = {};
  for (const m of meshes) { const P = PARTS[m.name], h = holder(m, m.name, glass(...COL[P[2]])); H[m.name] = h; w.group.add(h); w.pick.push(h.userData.mesh); w.nodes.push({ id: m.name, p: anchorOf(m), h, color: GN[P[2]][1] }) }
  // unterschiedliche Höhe ausgleichen: Herzmuskel und große Gefäße gemeinsam zentrieren
  w.group.position.y = -.17; wire(w, LINKS); w.nodes.forEach(n => n.base = n.p);
  w.info = id => { const P = PARTS[id]; return P && { name: P[0], latin: P[1], group: GN[P[2]][0], color: GN[P[2]][1], func: P[4], clinic: P[5] } };
  w.list = Object.keys(PARTS); w.groups = GN; w.groupOf = id => PARTS[id][2]; w.energyLabel = 'Belastung';
  w.intro = 'Ein schlagendes Herz mit Klappen und Kranzgefäßen. Ändere den Puls oder zeige, was bei einem Infarkt passiert.';
  const c = id => H[id].userData.center, ctr = new T.Vector3(); ['ra', 'rv', 'la', 'lv'].forEach(i => ctr.add(c(i))); ctr.divideScalar(4);
  const path = ids => new T.CatmullRomCurve3(ids.map(i => typeof i === 'string' ? c(i).clone() : i)); const A = H.aorta.userData.box, P = H.ptrunk.userData.box;
  const flows = [[path([new T.Vector3(c('svc').x, H.svc.userData.box.max.y, c('svc').z), 'svc', 'ra', 'tricuspid', 'rv', 'pulmonic', 'ptrunk', new T.Vector3(P.min.x, c('ptrunk').y, c('ptrunk').z)]), '#6fa4ff'], [path([new T.Vector3(H.pveins.userData.box.max.x, c('pveins').y, c('pveins').z), 'la', 'mitral', 'lv', 'aortic', new T.Vector3(c('aorta').x - .01, A.min.y + (A.max.y - A.min.y) * .55, c('aorta').z), new T.Vector3(c('aorta').x, A.max.y - .02, c('aorta').z)]), '#ff8a80']];
  const parts = []; flows.forEach(([cv, col], k) => { for (let i = 0; i < 46; i++) parts.push({ cv, col, u: i / 46, o: new T.Vector3().randomDirection().multiplyScalar(.012 + Math.random() * .018) }) });
  let bpm = 70, ph = 0, inf = false, infA = 0, flow = true, buf = new Float32Array(260), bi = 0, acc = 0, cv, ui, ex = 0, exT = 0, last = '';
  w.setInfarct = v => { inf = v; w.tog?.set(v) };
  w.controls = u => { ui = u; cv = u.canvas('ekg', 250, 54); w.hr = u.readout('Puls', '70/min'); w.co = u.readout('Pumpleistung', '4,9 l/min'); return [cv, w.hr, w.co, w.sl = u.slider('Puls', 40, 180, bpm, v => bpm = v), u.slider('Auseinanderziehen', 0, 100, exT * 100, v => exT = v / 100), w.tog = u.toggle('Infarkt', inf, v => { inf = v; if (v) u.select('lad') }), u.toggle('Blutfluss', flow, v => flow = v)] };
  const spot = H.lad.userData.box, sp = new T.Vector3(); spot.getCenter(sp); sp.y = spot.min.y + (spot.max.y - spot.min.y) * .28; const spw = new T.Vector3();
  w.update = (dt, t, S) => {
    const eff = Math.min(180, bpm + S.energy * 80); ph += dt * eff / 60; const p = ph % 1, vs = Math.min(.42, .3 + eff / 900), atr = g(p, .16, .045), ven = p > .22 && p < .22 + vs ? Math.sin((p - .22) / vs * Math.PI) : 0;
    infA = damp(infA, inf ? 1 : 0, 3, dt); ex = damp(ex, exT, 7, dt);
    const sc = (id, k, piv) => { const h = H[id], s = 1 - k, q = piv || h.userData.center; h.scale.setScalar(s); h.position.copy(q).multiplyScalar(1 - s).addScaledVector(h.userData.center.clone().sub(ctr), ex * 1.5) };
    const vk = ven * .075 * (1 - infA * .35), vc = c('septum'); for (const id in H) sc(id, /^(rv|lv|septum|papillary|lad|diag|rca|lca|cveins)$/.test(id) ? vk : /^(ra|la)$/.test(id) ? atr * .06 - ven * .02 : /^(mitral|tricuspid)$/.test(id) ? ven * .05 : /^(aorta|ptrunk)$/.test(id) ? -ven * .025 : 0, /^(rv|lv|septum|papillary|lad|diag|rca|lca|cveins)$/.test(id) ? vc : null);
    spw.copy(sp).applyMatrix4(H.lv.matrixWorld); for (const id of ['lv', 'septum', 'rv']) { const un = H[id].userData.mesh.userData.glass.uniforms; un.spot.value.set(spw.x, spw.y, spw.z, .2 * S.root.scale.x); un.spotA.value = infA }
    H.lad.userData.mesh.userData.glass.uniforms.c.value.set('#ff6a66').lerp(new T.Color('#4a5568'), infA * .85);
    if (cv) { acc += dt; while (acc > .0125) { acc -= .0125; buf[bi = (bi + 1) % buf.length] = ecg((ph - acc * eff / 60 + 9) % 1, infA) } const x = cv.ctx, W = 250; x.clearRect(0, 0, W, 54); x.strokeStyle = infA > .5 ? '#ff8f88' : '#7fe0d4'; x.lineWidth = 1.6; x.beginPath(); for (let i = 1; i < buf.length; i++) { const y = 38 - buf[(bi + i) % buf.length] * 30, X = i / buf.length * W; i === 1 ? x.moveTo(X, y) : x.lineTo(X, y) } x.stroke();
      const sv = (eff < 110 ? 70 + (eff - 70) * .25 : 80 - (eff - 110) * .28) * (1 - infA * .35), s = Math.round(eff) + '/min|' + (sv * eff / 1000).toFixed(1).replace('.', ',') + ' l/min'; if (s !== last) { last = s; const [a, b] = s.split('|'); w.hr.set(a); w.co.set(b) } }
    w.sp = (.1 + ven * .55) * eff / 70;
    for (const q of parts) q.u = (q.u + dt * w.sp * .42) % 1;
  };
  const v = new T.Vector3(); w.draw = S => { if (!flow || ex > .15) return; const a = S.sel ? .45 : .8; for (const q of parts) { q.cv.getPoint(q.u, v).add(q.o); S.glow(S.project(v), 8 * S.root.scale.x, q.col, a * Math.min(1, q.u * 8, (1 - q.u) * 8)) } };
  return w;
}
export async function vessels() {
  const meshes = await loadModel('kreislauf.glb'), w = { group: new T.Group(), pick: [], nodes: [], tours: [], view: [.04, .25], fit: [.5, 1.04], maxZoom: 9, dim: .5, solidNear: false };
  const info = VESSELS; const C = { muscle: ['#ff8f88', .9, .06, 1.6], artery: ['#ff6f6b', .75, .07, 1.5], vein: ['#5f96ff', .6, .05, 1.5] };
  for (const m of meshes) { const P = info[m.name], deco = !P; const mat = m.name === 'skin' ? glass('#7fa6cf', .2, .001, 3) : deco ? glass(m.name === 'rest_arterial' ? '#ff6f6b' : '#5f96ff', .4, .02, 1.6) : glass(...(m.name === 'pulm' ? ['#b48cff', .55, .05, 1.5] : C[P[2]])); const h = holder(m, m.name, mat); w.group.add(h); if (deco) continue; w.pick.push(h.userData.mesh); w.nodes.push({ id: m.name, p: anchorOf(m), h, color: GN[P[2]][1] }) }
  wire(w, VLINKS); w.info = id => { const P = info[id]; return P && { name: P[0], latin: P[1], group: GN[P[2]][0], color: GN[P[2]][1], func: P[4], clinic: P[5] } }; w.list = Object.keys(info); w.groups = { muscle: ['Herz', '#ff8f88'], artery: GN.artery, vein: GN.vein }; w.groupOf = id => info[id][2];
  w.intro = 'Alle großen Arterien und Venen im Körper. Rot führt vom Herzen weg, Blau zurück. Die Lungengefäße sind violett.'; w.energyLabel = 'Pulswelle';
  w.focusZoom = () => 1.6;
  w.tours = [{ title: 'Einmal durch den Körper', text: 'Der große Kreislauf in einer Runde', steps: [['heart', 'Die linke Kammer wirft pro Schlag etwa 70 Milliliter Blut aus.'], ['aortaB', 'Die Aorta verteilt es.'], ['carotid', 'Ein Teil geht über die Halsschlagadern nach oben.'], ['cerebral', 'Das Gehirn braucht rund 15 Prozent des Blutes, obwohl es nur 2 Prozent des Körpers wiegt.'], ['renal', 'Die Nieren filtern das Blut.'], ['visceral', 'Magen und Darm nehmen Nährstoffe auf.'], ['portal', 'Die Pfortader bringt diese zuerst zur Leber.'], ['ivc', 'Über die untere Hohlvene geht es zurück zum Herzen.'], ['pulm', 'In der Lunge tankt das Blut neuen Sauerstoff.']] }];
  let ph = 0; w.controls = () => []; w.update = (dt, t, S) => { ph = (ph + dt * (1.15 + S.energy)) % 1; const hb = w.nodes.find(n => n.id === 'heart').p; for (const h of w.group.children) { const id = h.userData.mesh.userData.id, P = info[id]; const un = h.userData.mesh.userData.glass.uniforms.g; if (!P) { un.value = S.sel ? .5 : 1; if (id !== 'rest_arterial') continue } else if (P[2] === 'vein') continue; const d = Math.abs(h.userData.center.y - hb.y); un.value *= 1 + .9 * g(ph, .15 + d * .8, .07) } };
  return w;
}
