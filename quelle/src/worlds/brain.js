import { T, glass, holder, loadModel, anchorOf, wire, AMBER } from '../stage.js';
import { REGIONS, LINKS, TOURS, GROUPS } from '../data/brain.js';
export default async function () {
  const meshes = await loadModel('gehirn.glb'), w = { group: new T.Group(), pick: [], nodes: [], tours: TOURS, view: [.14, .95], fit: [1.0, .96], maxZoom: 6 };
  for (const m of meshes) {
    const [id, side] = m.name.split('_'), R = REGIONS[id], deep = /^(whitematter|ventricles)$/.test(id), small = /fornix|callosum|optrad/.test(id);
    const h = holder(m, id, glass('#86b6e8', 1, deep ? .001 : .006, 2.6)); { const r = deep ? .08 : h.userData.size < .16 ? .13 : h.userData.size < .3 ? .2 : .33, md = h.userData.mesh.userData; md.rim = r; md.glass.uniforms.r.value = r } h.userData.side = side; h.visible = id !== 'whitematter'; w.group.add(h); w.pick.push(h.userData.mesh); if (deep || small) h.userData.mesh.userData.ghost = deep;
    w.nodes.push({ id, side, p: anchorOf(m), h, color: GROUPS[R[2]][1], hidden: id === 'whitematter' });
  }
  wire(w, LINKS);
  // Balken und Kommissur verbinden beide Seiten
  for (const id of ['callosum', 'ac', 'thalint']) { const a = w.nodes.findIndex(n => n.id === id && n.side === 'L'), b = w.nodes.findIndex(n => n.id === id && n.side === 'R'); w.links.push([a, b]) }
  const adj = {}; w.links.forEach(([a, b]) => { (adj[a] ||= []).push(b); (adj[b] ||= []).push(a) });
  w.info = id => { const R = REGIONS[id]; return R && { name: R[0], latin: R[1], group: GROUPS[R[2]][0], color: GROUPS[R[2]][1], func: R[4], clinic: R[5] } };
  w.list = Object.keys(REGIONS); w.groups = GROUPS; w.groupOf = id => REGIONS[id][2];
  w.intro = 'Tippe auf einen Punkt oder direkt auf das Gehirn. Die Linien zeigen, welche Bereiche miteinander verbunden sind.';
  w.energyLabel = 'Signalwelle';
  let ex = 0, exT = 0, wave = null, acc = 0;
  w.fire = id => { const s = w.nodes.map((n, i) => i).filter(i => id ? w.nodes[i].id === id : w.nodes[i].id === 'midbrain'); wave = { seen: new Set(s), front: s, t: 0 }; s.forEach(i => w.nodes[i].act = 1) };
  w.controls = ui => [ui.slider('Auseinanderziehen', 0, 100, 0, v => exT = v / 100), ui.toggle('Netz', false, v => ui.stage.net = v && (ui.stage.highlight(), true) || false, () => ui.stage.highlight()), ui.button('Signal senden', () => w.fire(ui.stage.sel))];
  w.onSelect = id => { for (const h of w.group.children) if (h.userData.mesh.userData.id === 'whitematter') h.visible = id === 'whitematter'; w.nodes.forEach(n => { if (n.id === 'whitematter') n.hidden = id !== 'whitematter' }) };
  w.update = (dt, t, S) => {
    ex += (exT - ex) * (1 - Math.exp(-7 * dt)); w.group.scale.setScalar(1 / (1 + ex * .8)); for (const h of w.group.children) { const c = h.userData.center; h.position.set(c.x * ex * 1.1 + (h.userData.side === 'L' ? 1 : -1) * Math.sign(w.lx ||= Math.sign(w.nodes.find(n => n.side === 'L' && n.id === 'smg').p.x)) * ex * .1, c.y * ex * .75, c.z * ex * .75) }
    if (S.energy > .2) { acc += dt * (1 + S.energy * 2); if (acc > 1.4) { acc = 0; w.fire(S.sel) } }
    if (wave) { wave.t += dt; if (wave.t > .13) { wave.t = 0; const nx = []; for (const i of wave.front) for (const j of adj[i] || []) if (!wave.seen.has(j)) { wave.seen.add(j); nx.push(j); w.nodes[j].act = 1 } wave.front = nx; if (!nx.length) wave = null } }
    for (const n of w.nodes) if (n.act > .02) { const m = n.h.userData.mesh.userData; m.glass.uniforms.g.value *= 1 + n.act * 2.2 }
  };
  return w;
}
