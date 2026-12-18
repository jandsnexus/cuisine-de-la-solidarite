import { T, glass, holder, loadModel, anchorOf, damp } from '../stage.js';
import { bone, GROUPS, TOURS } from '../data/bones.js';
export default async function () {
  const meshes = await loadModel('skelett.glb'), w = { group: new T.Group(), pick: [], nodes: [], links: [], linkIds: [], tours: TOURS, view: [.05, .4], fit: [.5, 1.04], maxZoom: 14, showNodes: false, dim: .6 }, I = {}, gc = {};
  for (const m of meshes) { const b = bone(m.name); if (!b) continue; I[m.name] = b; const h = holder(m, m.name, glass('#b9d2ee', .62, .05, 1.7)); h.userData.gr = b.group; w.group.add(h); w.pick.push(h.userData.mesh); w.nodes.push({ id: m.name, p: anchorOf(m), h, color: GROUPS[b.group][1] });
    const side = /Left/.test(m.name) ? 'L' : /Right/.test(m.name) ? 'R' : 'M', k = h.userData.k = b.group + (/arm|hand|leg|foot|shoulder/.test(b.group) ? side : ''); (gc[k] ||= []).push(h.userData.center) }
  for (const k in gc) gc[k] = gc[k].reduce((a, v) => a.add(v), new T.Vector3()).divideScalar(gc[k].length);
  w.info = id => I[id] && { ...I[id], group: GROUPS[I[id].group][0], color: GROUPS[I[id].group][1] }; w.list = Object.keys(I).sort((a, b) => I[a].name.localeCompare(I[b].name, 'de', { numeric: true })); w.groups = GROUPS; w.groupOf = id => I[id].group; w.tourId = id => id.replace(/ /g, '_');
  w.intro = 'Jeder Knochen ist einzeln anwählbar. Zieh das Skelett auseinander und setz es wieder zusammen.'; w.energyLabel = 'Auseinanderziehen';
  w.focusZoom = id => Math.min(8, Math.max(1.3, .32 / (w.nodes.find(n => n.id === id)?.h.userData.size || .3)));
  let ex = 0, exT = 0, col = false; w.controls = ui => [w.sl = ui.slider('Auseinanderziehen', 0, 100, exT * 100, v => exT = v / 100), ui.toggle('Regionen färben', col, v => { col = v; for (const m of w.pick) m.userData.glass.uniforms.c.value.set(v ? GROUPS[I[m.userData.id].group][1] : '#b9d2ee') })];
  const v = new T.Vector3(); w.update = (dt, t, S) => { w.group.scale.setScalar(1 / (1 + ex * .62)); ex = damp(ex, Math.max(exT, S.energy > .05 ? S.energy : 0), 6, dt); for (const h of w.group.children) { const c = h.userData.center, G = gc[h.userData.k]; v.copy(c).sub(G).multiplyScalar(/hand|foot/.test(h.userData.gr) ? 1.1 : .75); h.position.set(G.x * .9 + v.x, G.y * .28 + v.y, G.z * .5 + v.z).multiplyScalar(ex) } };
  return w;
}
