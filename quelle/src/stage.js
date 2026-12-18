import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { MeshBVH, acceleratedRaycast } from 'three-mesh-bvh';
T.Mesh.prototype.raycast = acceleratedRaycast;

export const AMBER = '#ffb45e';
export const coarse = matchMedia('(pointer: coarse)').matches;
const V = () => new T.Vector3();
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export function glass(color, rim = .34, base = .006, pow = 2.6) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
    uniforms: { c: { value: new T.Color(color) }, r: { value: rim }, b: { value: base }, p: { value: pow }, g: { value: 1 }, spot: { value: new T.Vector4(0, 0, 0, 0) }, spotA: { value: 0 } },
    vertexShader: `uniform vec4 spot;varying vec3 n,v;varying float sd;void main(){vec4 w=vec4(position,1.);mat4 mm=modelViewMatrix;mat3 nm=normalMatrix;
      #ifdef USE_INSTANCING
      w=instanceMatrix*w;nm=normalMatrix*mat3(instanceMatrix);
      #endif
      vec4 q=mm*w;n=normalize(nm*normal);v=normalize(-q.xyz);vec4 sv=viewMatrix*vec4(spot.xyz,1.);sd=spot.w>0.?distance(q.xyz,sv.xyz)/spot.w:9.;gl_Position=projectionMatrix*q;}`,
    fragmentShader: `uniform vec3 c;uniform float r,b,p,g,spotA;varying vec3 n,v;varying float sd;void main(){vec3 N=normalize(n),E=normalize(v);float f=pow(1.-abs(dot(N,E)),p);float s=pow(max(dot(reflect(-normalize(vec3(.4,.8,.6)),N),E),0.),40.);
      float k=spotA*(1.-smoothstep(.55,1.,sd));vec3 col=mix(c,vec3(.2,.23,.3),k);gl_FragColor=vec4((col*(f*r+b+k*.1)+vec3(s*.25*r))*g,1.);}`
  });
}
export const solid = (color, e = .4) => new T.MeshPhysicalMaterial({ color, roughness: .34, clearcoat: .7, clearcoatRoughness: .25, emissive: color, emissiveIntensity: e });

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = {};
export const loadModel = f => cache[f] ||= loader.loadAsync('./modelle/' + f).then(g => { const m = []; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) m.push(o) }); return m }).catch(e => { delete cache[f]; throw e });

// Punkt auf der Oberfläche, der dem Schwerpunkt am nächsten liegt
export function anchorOf(mesh, side) {
  const p = mesh.geometry.attributes.position, c = V(), v = V(), st = Math.max(1, Math.floor(p.count / 1500)); let n = 0;
  for (let i = 0; i < p.count; i += st) { c.add(v.fromBufferAttribute(p, i)); n++ }
  c.divideScalar(n); let b = V(), d = 1e9;
  for (let i = 0; i < p.count; i += st) { v.fromBufferAttribute(p, i); const q = v.distanceToSquared(c); if (q < d) { d = q; b.copy(v) } }
  return b.applyMatrix4(mesh.matrix);
}
// Mesh in eigener Gruppe, damit die Quantisierungs-Matrix erhalten bleibt
export function holder(mesh, id, mat) {
  const m = mesh.clone(); m.material = mat; m.matrixAutoUpdate = true; m.userData = { id, glass: mat, rim: mat.uniforms?.r.value, base: mat.uniforms?.b.value };
  const h = new T.Group(); h.add(m); h.userData.mesh = m; m.updateMatrix(); h.userData.box = new T.Box3().setFromBufferAttribute(mesh.geometry.attributes.position).applyMatrix4(m.matrix); h.userData.size = h.userData.box.getSize(V()).length(); h.userData.center = h.userData.box.getCenter(V());
  return h;
}

// Deckender Hintergrund: additives Glas auf transparenter Fläche wird nicht überall gleich angezeigt
function backdrop() {
  const c = document.createElement('canvas'), w = c.width = 960, h = c.height = 600, x = c.getContext('2d'); x.fillStyle = '#05080d'; x.fillRect(0, 0, w, h); x.save(); x.translate(w * .46, h * .48); x.scale(1, h * .7 / (w * .6)); const g = x.createRadialGradient(0, 0, 0, 0, 0, w * .6); g.addColorStop(0, '#10202f'); g.addColorStop(.7, '#070c13'); g.addColorStop(1, '#05080d'); x.fillStyle = g; x.fillRect(-w, -h * 3, w * 3, h * 6); x.restore();
  const d = x.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { const r = Math.random() * 2.4 - 1.2; for (let k = 0; k < 3; k++) d.data[i + k] += r } x.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
export class Stage {
  constructor(el, overlay) {
    this.R = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' }); el.append(this.R.domElement); this.el = this.R.domElement;
    this.S = new T.Scene(); this.S.background = backdrop(); this.C = new T.PerspectiveCamera(28, 1, .01, 60); this.C.position.z = 2.9;
    const k = new T.DirectionalLight(0xffffff, 2.4); k.position.set(2, 3, 4); const k2 = new T.DirectionalLight(0x9fc4ff, 1.4); k2.position.set(-4, 1, -2); this.S.add(k, k2, new T.AmbientLight(0xffffff, .4));
    this.root = new T.Group(); this.S.add(this.root);
    this.o = overlay; this.x = overlay.getContext('2d');
    this.t = { p: V(), q: new T.Quaternion(), s: 1 }; this.spin = !matchMedia('(prefers-reduced-motion: reduce)').matches; this.lastInput = -9; this.time = 0; this.sel = null; this.hover = null; this.net = false; this.energy = 0; this.sparks = []; this.ray = new T.Raycaster(); this.ray.firstHitOnly = true;
    this.pr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.75); this.sprites = {}; this.slow = 0; this.inset = { l: 0, r: 0, t: 0, b: 0 };
    addEventListener('resize', () => this.resize()); this.resize(); this.apply();
  }
  resize() { this.dirty = true } // erst direkt vor dem nächsten Bild, sonst flackert es
  apply() {
    this.dirty = false; const w = innerWidth, h = innerHeight; this.W = w; this.H = h; this.R.setPixelRatio(this.pr); this.R.setSize(w, h); this.op = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2); this.o.width = w * this.op; this.o.height = h * this.op; this.o.style.width = w + 'px'; this.o.style.height = h + 'px';
    const i = this.inset, fw = Math.max(200, w - i.l - i.r), fh = Math.max(200, h - i.t - i.b); this.C.aspect = w / h;
    this.C.setViewOffset(w, h, (i.r - i.l) / 2, (i.b - i.t) / 2, w, h);
    // Objekt (Größe ~1) passt in den freien Bereich
    const tan = Math.tan(T.MathUtils.degToRad(14)), f = this.world?.fit || [1.05, 1.0]; this.C.position.z = Math.max(f[1] * h / fh, f[0] * h / fw) / (2 * tan); this.C.updateProjectionMatrix(); this.C.updateMatrixWorld();
  }
  setInset(i) { if (JSON.stringify(i) !== JSON.stringify(this.inset)) { this.inset = i; this.resize() } }
  show(w) {
    if (this.world) this.root.remove(this.world.group); this.world = w; this.sel = this.hover = null; this.root.add(w.group); this.reset(true); this.resize();
    for (const m of w.pick) if (!m.geometry.boundsTree) (this.bvhQ ||= []).push(m.geometry);
    this.highlight();
  }
  reset(now) { const e = this.world.view || [.1, .6]; this.t.p.set(0, 0, 0); this.t.s = 1; this.t.q.setFromEuler(new T.Euler(e[0], e[1], 0)); if (now) { this.root.position.copy(this.t.p); this.root.quaternion.copy(this.t.q); this.root.scale.setScalar(this.world.group.userData.s || 1) } this.lastInput = -9 }
  touch() { this.lastInput = this.time }
  rotate(dx, dy) { this.touch(); const k = .0075; this.t.q.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), dx * k)).premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), dy * k)) }
  unit() { return 2 * Math.tan(T.MathUtils.degToRad(14)) * this.C.position.z / this.H }
  move(dx, dy, dz = 0) { this.touch(); const u = this.unit(); this.t.p.x = T.MathUtils.clamp(this.t.p.x + dx * u, -1.6, 1.6); this.t.p.y = T.MathUtils.clamp(this.t.p.y - dy * u, -1.2, 1.2); this.t.p.z = T.MathUtils.clamp(this.t.p.z + dz, -1.5, 1.2) }
  zoom(f) { this.touch(); this.t.s = T.MathUtils.clamp(this.t.s * f, .35, this.world?.maxZoom || 7) }
  focus(id) { // Bereich sanft in die Mitte holen
    const n = this.world.nodes.filter(n => n.id === id); if (!n.length) return; const front = this.front(n); this.touch();
    const p = this.local(front).multiplyScalar(this.t.s).applyQuaternion(this.t.q); const big = this.t.s > 1.25 || this.world.focusZoom; if (this.world.focusZoom) this.t.s = Math.max(this.t.s, this.world.focusZoom(id)); if (big) { const q = this.local(front).multiplyScalar(this.t.s).applyQuaternion(this.t.q); this.t.p.set(-q.x, -q.y, 0) }
  }
  raw(n) { const v = n.p.clone(); if (n.h) v.applyMatrix4(n.h.matrix); return v }
  local(n) { return this.raw(n).applyMatrix4(this.world.group.matrix) }
  front(ns) { let b = ns[0], z = -9; for (const n of ns) { const v = this.local(n).applyQuaternion(this.t.q); if (v.z > z) { z = v.z; b = n } } return b }
  project(v) { const q = v.clone().applyMatrix4(this.world.group.matrixWorld); const z = q.z; q.project(this.C); return [(q.x * .5 + .5) * this.W, (-q.y * .5 + .5) * this.H, z] }
  neighbours(id) { const s = new Set(); for (const [a, b] of this.world.linkIds || []) { if (a === id) s.add(b); if (b === id) s.add(a) } return s }
  select(id) { this.sel = id; this.selT = this.time; this.highlight() }
  highlight() {
    const w = this.world; if (!w) return; const nb = this.sel ? this.neighbours(this.sel) : new Set();
    for (const m of w.pick) {
      const u = m.userData, main = u.id === this.sel, near = nb.has(u.id), hov = u.id === this.hover && !main; if (!u.glass.uniforms) { w.paint?.(m, main, near, hov); continue }
      if (main) { m.material = u.solidA ||= solid(AMBER, .5); m.renderOrder = -2 }
      else if (near && m.parent.userData.size < .3 && w.solidNear !== false) { m.material = u.solidB ||= solid(w.nearColor?.(u.id) || '#8fc7ff', .32); m.renderOrder = -2 }
      else { m.material = u.glass; m.renderOrder = 0 }
      u.to = main ? 1 : hov ? 2.6 : near ? 2 : this.sel ? (w.dim ?? .55) : 1; if (this.net && !main) u.to *= .3;
    }
  }
  pickAt(x, y, r = 24) {
    const w = this.world; if (!w) return null; let best = null, bd = r, bz = -9;
    if (w.showNodes !== false) for (const n of w.nodes) { if (!n.s || n.hidden) continue; const d = Math.hypot(n.s[0] - x, n.s[1] - y); const score = d - n.f * 6; if (d < r && score < bd) { bd = score; best = n.id } }
    if (best) return best;
    this.ray.setFromCamera(new T.Vector2(x / this.W * 2 - 1, 1 - y / this.H * 2), this.C); const h = this.ray.intersectObjects(w.pick.filter(m => m.visible && m.parent.visible && !m.userData.ghost), false)[0];
    if (h && w.hit) return w.hit(h); return h ? h.object.userData.id : null;
  }
  setHover(id) { if (id !== this.hover) { this.hover = id; this.highlight(); return true } }
  frame(dt) {
    this.time += dt; const w = this.world; if (!w) return; if (this.dirty) this.apply();
    if (this.bvhQ?.length) { const t0 = performance.now(); while (this.bvhQ.length && performance.now() - t0 < 6) { const g = this.bvhQ.pop(); if (!g.boundsTree) g.boundsTree = new MeshBVH(g) } }
    if (this.spin && this.time - this.lastInput > 9 && !this.sel && !w.still) this.t.q.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), dt * .12));
    const r = this.root; r.position.lerp(this.t.p, 1 - Math.exp(-11 * dt)); r.quaternion.slerp(this.t.q, 1 - Math.exp(-11 * dt)); r.scale.setScalar(damp(r.scale.x, this.t.s, 9, dt));
    for (const m of w.pick) { const u = m.userData; if (u.rim === undefined) continue; u.g = damp(u.g ?? 1, u.to ?? 1, 8, dt); u.glass.uniforms.g.value = u.g * (1 + this.energy * .5) }
    w.update?.(dt, this.time, this); r.updateMatrixWorld(true); this.R.render(this.S, this.C); this.overlay(dt);
    // Auflösung senken, wenn das Gerät nicht hinterherkommt
    if (dt > .032) this.slow++; else this.slow = Math.max(0, this.slow - .5); if (this.slow > 30) { this.slow = 0; document.documentElement.classList.add('lite'); if (this.pr > .8) { this.pr = Math.max(.8, this.pr * .78); this.resize() } }
  }
  sprite(col) { if (this.sprites[col]) return this.sprites[col]; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), k = new T.Color(col), f = a => `rgba(${k.clone().convertLinearToSRGB().toArray().map(v => Math.round(v * 255)).join()},${a})`, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, f(1)); g.addColorStop(.5, f(.38)); g.addColorStop(1, f(0)); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return this.sprites[col] = c }
  glow(p, r, col, a = 1) { if (!(r > 0) || a <= 0) return; const x = this.x; x.globalAlpha = Math.min(1, a); x.drawImage(this.sprite(col), p[0] - r, p[1] - r, r * 2, r * 2); x.globalAlpha = 1 }
  overlay(dt) {
    const x = this.x, w = this.world; x.setTransform(this.op, 0, 0, this.op, 0, 0); x.clearRect(0, 0, this.W, this.H);
    const nb = this.sel ? this.neighbours(this.sel) : null, sc = Math.min(1.8, Math.max(.8, this.root.scale.x));
    for (const n of w.nodes) { n.s = this.project(this.raw(n)); n.f = T.MathUtils.clamp((n.s[2] - this.root.position.z) / (.5 * this.root.scale.x) * .5 + .5, 0, 1) }
    if (w.showNodes !== false) {
      const N = w.nodes, net = this.net; x.lineWidth = 1;
      for (const l of w.links) { const a = N[l[0]], b = N[l[1]]; if (a.hidden || b.hidden) continue; const on = this.sel && (a.id === this.sel || b.id === this.sel); if (on) continue;
        const f = (a.f + b.f) / 2, act = Math.max(a.act || 0, b.act || 0) ; x.strokeStyle = `rgba(169,207,255,${(net ? .2 + f * .34 : .05 + f * .25) * (this.sel ? .45 : 1) + act * .5})`; x.beginPath(); x.moveTo(a.s[0], a.s[1]); x.lineTo(b.s[0], b.s[1]); x.stroke() }
      for (const n of N) { if (n.hidden) continue; n.act = Math.max(0, (n.act || 0) - dt * 1.1); const main = n.id === this.sel, near = nb?.has(n.id), hov = n.id === this.hover; if (main || near) continue;
        const r = (net ? 2 + (n.deg || 1) * .42 : 1.9 + (n.deg || 1) * .2) * sc * (.7 + n.f * .5) * (hov ? 1.8 : 1); if (n.act > .05) this.glow(n.s, r * 5, n.color, n.act * .8); x.globalAlpha = (this.sel ? .3 : net ? .95 : .85) * (.35 + n.f * .65) + (hov ? .5 : 0); x.fillStyle = this.sel && !hov ? '#dbeaff' : n.color; x.beginPath(); x.arc(n.s[0], n.s[1], r, 0, 7); x.fill(); x.globalAlpha = 1 }
      if (this.sel) { // Auswahl mit Nachbarn
        const pulse = []; for (const l of w.links) { let a = N[l[0]], b = N[l[1]]; if (b.id === this.sel) [a, b] = [b, a]; if (a.id !== this.sel || b.hidden) continue; const f = Math.max(.35, (a.f + b.f) / 2); x.strokeStyle = `rgba(255,255,255,${f * .75})`; x.lineWidth = 1.3; x.beginPath(); x.moveTo(a.s[0], a.s[1]); x.lineTo(b.s[0], b.s[1]); x.stroke(); pulse.push([a, b, f]) }
        pulse.forEach(([a, b, f], i) => { const u = (this.time * .45 + i * .37) % 1; this.glow([a.s[0] + (b.s[0] - a.s[0]) * u, a.s[1] + (b.s[1] - a.s[1]) * u], 7, AMBER, f * Math.sin(u * Math.PI)) });
        for (const n of N) if (!n.hidden && nb.has(n.id)) { x.fillStyle = '#fff'; x.globalAlpha = .45 + n.f * .55; x.beginPath(); x.arc(n.s[0], n.s[1], 4.2, 0, 7); x.fill(); x.strokeStyle = '#060c14'; x.lineWidth = 2; x.stroke(); x.globalAlpha = 1 }
      }
    }
    w.draw?.(this, dt); this.labels(nb);
    for (const s of this.sparks) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; this.glow([s.x, s.y], s.r, s.c, Math.max(0, 1 - s.t / s.l) * .8) } this.sparks = this.sparks.filter(s => s.t < s.l);
  }
  labels(nb) {
    const x = this.x, w = this.world, list = []; const best = id => { let b = null; for (const n of w.nodes) if (n.id === id && !n.hidden && (!b || n.s[2] > b.s[2])) b = n; return b };
    if (this.sel) { const m = best(this.sel); if (m) list.push([m, 2]); for (const id of nb) { const n = best(id); if (n) list.push([n, 1]) } }
    if (this.hover && this.hover !== this.sel) { const n = best(this.hover); if (n) list.unshift([n, 3]) }
    if (this.net && !this.sel) for (const n of [...w.nodes].filter(n => (n.deg || 0) >= 5 && n.f > .5).sort((a, b) => b.f - a.f)) if (!list.some(l => l[0].id === n.id)) list.push([n, 0]);
    const used = w.labelBlocks?.() || []; x.textBaseline = 'middle'; x.lineJoin = 'round';
    for (const [n, k] of list) {
      const t = w.info(n.id)?.name; if (!t) continue; x.font = `${k ? 600 : 500} ${k >= 2 ? 15 : 13.5}px "Instrument Sans Variable",sans-serif`; const tw = x.measureText(t).width, [px, py] = n.s, h = 20; if (k >= 2) { x.fillStyle = AMBER; x.beginPath(); x.arc(px, py, k === 2 ? 7.5 : 5, 0, 7); x.fill(); x.strokeStyle = '#060c14'; x.lineWidth = 2; x.stroke() }
      const opt = [[12, 0], [-12 - tw, 0], [12, -16], [12, 16], [-12 - tw, -16], [-12 - tw, 16], [-tw / 2, -20], [-tw / 2, 22], [12, -32], [12, 32], [-12 - tw, 32], [-12 - tw, -32]]; let put = null;
      for (const o of opt) { const b = [px + o[0] - 3, py + o[1] - h / 2, tw + 6, h]; if (b[0] < this.inset.l + 4 || b[0] + b[2] > this.W - this.inset.r - 4) continue; if (!used.some(u => b[0] < u[0] + u[2] && u[0] < b[0] + b[2] && b[1] < u[1] + u[3] && u[1] < b[1] + b[3])) { put = b; break } }
      if (!put) { if (k < 2) continue; put = [px + 9, py - h / 2, tw + 6, h] } used.push(put); x.strokeStyle = '#060c14e6'; x.lineWidth = 5; x.strokeText(t, put[0] + 3, put[1] + h / 2); x.fillStyle = k === 0 ? '#c4d8ee' : '#fff'; x.fillText(t, put[0] + 3, put[1] + h / 2);
    }
  }
  spark(x, y, c, n = 2) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 30 + Math.random() * 90; this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: 0, l: .5 + Math.random() * .6, r: 5 + Math.random() * 9, c }) } if (this.sparks.length > 160) this.sparks.splice(0, this.sparks.length - 160) }
}
// Verbindungen auf Knoten abbilden (je Seite)
export function wire(world, links) {
  world.linkIds = links; world.links = []; const by = {}; world.nodes.forEach((n, i) => (by[n.id] ||= []).push(i));
  for (const [a, b] of links) for (const i of by[a] || []) for (const j of by[b] || []) { const A = world.nodes[i], B = world.nodes[j]; if (A.side && B.side && A.side !== B.side) continue; world.links.push([i, j]); A.deg = (A.deg || 0) + 1; B.deg = (B.deg || 0) + 1 }
}
export { T, damp };
