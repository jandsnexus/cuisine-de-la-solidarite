// Gestenlogik: reine Funktionen, damit sie ohne Kamera testbar sind
const d = (a, b, k = 1) => Math.hypot((a.x - b.x) * k, a.y - b.y, ((a.z || 0) - (b.z || 0)) * k * .6);
export class Euro { // glättet ruhige Hände, bleibt bei schnellen Bewegungen direkt
  constructor(mc = 1.4, beta = .012) { this.mc = mc; this.b = beta } f(v, t) { if (this.x === undefined || t - this.t > .4) { this.x = v; this.dx = 0; this.t = t; return v } const dt = Math.max(1e-3, t - this.t), a = c => 1 / (1 + 1 / (2 * Math.PI * c * dt)); this.t = t; const dx = (v - this.x) / dt; this.dx += a(1) * (dx - this.dx); this.x += a(this.mc + this.b * Math.abs(this.dx)) * (v - this.x); return this.x }
}
export function classify(L, aspect = 4 / 3, was) {
  const w = L[0], size = d(w, L[9], aspect) || 1e-3, r = (t, j) => d(L[t], w, aspect) / d(L[j], w, aspect);
  const curled = [[8, 5], [12, 9], [16, 13], [20, 17]].filter(([t, m]) => r(t, m) < 1.22).length, pin = d(L[4], L[8], aspect) / size;
  if (curled >= 4 || (curled === 3 && was === 'fist')) return 'fist';
  if (r(8, 5) > 1.1 && pin < (was === 'pinch' ? .46 : .3)) return 'pinch';
  const ext = [[8, 6], [12, 10], [16, 14], [20, 18]].every(([t, p]) => r(t, p) > 1.1), spread = d(L[4], L[5], aspect) / size;
  return ext && spread > .5 && pin > .7 ? 'open' : 'point';
}
export class Gestures {
  constructor(cb) { this.cb = cb; this.h = {}; this.two = null }
  // hands: [{id:'Left'|'Right', lm:[21], aspect}], t in Sekunden, Bildschirmgröße
  update(hands, t, W, H) {
    const seen = new Set(), dup = hands.length === 2 && hands[0].id === hands[1].id;
    hands.forEach((h, i) => { const id = dup ? (h.lm[0].x > hands[1 - i].lm[0].x ? 'Left' : 'Right') : h.id; seen.add(id);
      const s = this.h[id] ||= { mode: 'point', cand: null, n: 0, fx: new Euro(), fy: new Euro(), fs: new Euro(.8, .4), px: new Euro(), py: new Euro() }; s.t = t; s.lm = h.lm;
      const raw = classify(h.lm, h.aspect, s.mode); if (raw !== s.mode) { s.n = raw === s.cand ? s.n + 1 : 1; s.cand = raw; if (s.n >= 3) this.change(s, raw, t) } else { s.cand = null; s.n = 0 }
      const L = h.lm, g = 1.4, map = (v, S) => Math.max(0, Math.min(S, ((v - .5) * g + .5) * S)); const fist = s.mode === 'fist', palm = fist || s.mode === 'open';
      const cx = palm ? (L[0].x + L[5].x + L[17].x + L[9].x) / 4 : (L[4].x + L[8].x * 1.4) / 2.4, cy = palm ? (L[0].y + L[5].y + L[17].y + L[9].y) / 4 : (L[4].y + L[8].y * 1.4) / 2.4;
      if (s.palm !== palm) { s.fx = new Euro(); s.fy = new Euro(); s.palm = palm; s.ox = undefined }
      s.x = s.fx.f(map(1 - cx, W), t); s.y = s.fy.f(map(cy, H), t); s.size = s.fs.f(d(L[0], L[9], h.aspect), t) });
    for (const id in this.h) if (!seen.has(id) && t - this.h[id].t > .28) { this.change(this.h[id], 'point', t, true); delete this.h[id] }
    const act = Object.values(this.h), fists = act.filter(s => s.mode === 'fist');
    if (fists.length === 2) { const D = Math.hypot(fists[0].x - fists[1].x, fists[0].y - fists[1].y); if (this.two) { const f = D / this.two; if (D > 40 && f > .5 && f < 2) this.cb.scale?.(f) } this.two = Math.max(40, D); fists.forEach(s => s.ox = undefined); this.state = 'Vergrößern' }
    else { this.two = null; this.state = act.length ? 'Zeigen' : '';
      for (const s of act) {
        if (s.mode === 'fist') { if (s.ox !== undefined) this.cb.move?.(s.x - s.ox, s.y - s.oy, Math.max(-.06, Math.min(.06, Math.log(s.size / s.os) * .9))); [s.ox, s.oy, s.os] = [s.x, s.y, s.size]; this.state = 'Greifen' }
        else if (s.mode === 'pinch') { const p = s.pin; p.max = Math.max(p.max, Math.hypot(s.x - p.x, s.y - p.y)); if (p.drag || p.max > 26) { if (!p.drag) { p.drag = true; s.ox = undefined } if (s.ox !== undefined) this.cb.drag?.(s.x - s.ox, s.y - s.oy, s.x, s.y, p); [s.ox, s.oy] = [s.x, s.y] } this.state = p.drag ? 'Drehen' : 'Auswählen' }
        else if (s.mode === 'open') { if (t - s.since > .5) { this.cb.energy?.(s.x, s.y, t); this.state = 'Energie' } }
        else this.cb.hover?.(s.x, s.y);
      } }
    return act;
  }
  change(s, m, t, lost) {
    if (s.mode === 'pinch' && s.pin) { if (!s.pin.drag && !lost && t - s.pin.t < .9) this.cb.select?.(s.pin.x, s.pin.y, s.pin.target); this.cb.drop?.(s.pin) }
    s.mode = m; s.since = t; s.n = 0; s.cand = null; s.ox = undefined; if (m === 'pinch') s.pin = { x: s.x, y: s.y, t, max: 0, target: this.cb.target?.(s.x, s.y) };
  }
}
export const BONES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
// Kamera + Erkennung. Alles läuft lokal im Browser.
export class Tracker {
  constructor(video, onHands, onStatus) { this.v = video; this.on = onHands; this.st = onStatus }
  async start() {
    if (this.run || this.busy) return; this.busy = true;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('nocam'); this.st('Kamera startet');
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }, audio: false }); this.v.srcObject = this.stream; await this.v.play(); this.st('Handerkennung lädt');
      if (!this.lm) { const M = await import(new URL('./hand/vision_bundle.mjs', document.baseURI).href), fs = await M.FilesetResolver.forVisionTasks(new URL('./hand/wasm', document.baseURI).href); const o = g => ({ baseOptions: { modelAssetPath: new URL('./hand/hand_landmarker.task', document.baseURI).href, delegate: g }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: .55, minTrackingConfidence: .5 });
        this.lm = await M.HandLandmarker.createFromOptions(fs, o('GPU')).catch(() => M.HandLandmarker.createFromOptions(fs, o('CPU'))) }
      this.stream.getVideoTracks()[0].addEventListener('ended', () => this.stop('Kamera getrennt')); this.run = true; this.busy = false; this.bad = 0; this.vis ||= (document.addEventListener('visibilitychange', () => { if (!document.hidden && this.run && this.v.paused) this.v.play().catch(() => this.stop('Kamera getrennt')) }), true); this.st('bereit', true); this.loop(); return true;
    } catch (e) { this.busy = false; this.stop(e.name === 'NotAllowedError' ? 'Kamera nicht erlaubt' : e.name === 'NotFoundError' || e.message === 'nocam' ? 'Keine Kamera gefunden' : e.name === 'NotReadableError' ? 'Kamera wird schon benutzt' : 'Handerkennung lädt nicht'); console.warn(e) }
  }
  stop(msg = 'Kamera aus') { this.run = false; this.stream?.getTracks().forEach(t => t.stop()); this.v.srcObject = null; this.on([]); this.st(msg, false) }
  loop() {
    if (!this.run) return; const v = this.v; if (!document.hidden && v.readyState >= 2 && v.currentTime !== this.last) { this.last = v.currentTime; const t0 = performance.now(); try { const r = this.lm.detectForVideo(v, t0); this.on(r.landmarks.map((lm, i) => ({ id: r.handedness[i][0].categoryName, lm, aspect: v.videoWidth / v.videoHeight }))); this.bad = 0 } catch (e) { console.warn(e); if (++this.bad > 8) return this.stop('Handerkennung unterbrochen') } this.cost = (this.cost ?? 15) * .8 + (performance.now() - t0) * .2 }
    // höchstens gut ein Drittel der Zeit für die Erkennung, damit das Bild flüssig bleibt
    setTimeout(() => requestAnimationFrame(() => this.loop()), Math.min(90, Math.max(10, (this.cost ?? 15) * 1.6)));
  }
}
