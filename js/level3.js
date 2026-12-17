'use strict';
// ===================== Road to Swaraj - LEVEL 3 (Khilafat & Non-Cooperation) : shared + Unity Run =====================
const L3A = {};
function heroFrame(frame) { // map Gandhi-style frame names to person poses
  if (!frame) return ['stand', 0];
  if (frame.startsWith('run')) return ['walk', (parseInt(frame.slice(3), 10) - 1) >> 1];
  return [{ jump: 'jump', call: 'call', kneel: 'cower', firm: 'stand', stand: 'stand' }[frame] || frame, 0];
}
function drawBodyKind(b, kind, p, x, y, flip, alpha) {
  if (kind === 'gandhi') { drawGandhi(b, x, y, p.frame, flip, false, alpha, true); return; }
  let [pose, fi] = heroFrame(p.frame); if (p.pose) pose = p.pose; if (p.poseFi != null) fi = p.poseFi;
  drawPerson(b, kind, 0, pose, fi, x, y, flip, alpha);
}
function newBody(o) { return Object.assign({ x: 0, y: GY, py: GY, vx: 0, vy: 0, on: true, ground: null, face: 1, coy: 0, buf: 0, hold: 0, t: 0, state: 'play', frame: 'stand', hurt: 0, blink: 0, safe: { x: 40, y: GY }, auto: null, alpha: 1, hh: 25, hw: 6 }, o); }
// simple world label drawn crisp in the UI layer (shop boards, signs ...)
function drawSigns(st, c, list) {
  for (const s of list) { const x = (s.x - st.camX) * 4; if (x < -400 || x > 1700) continue; if (s.show && !s.show(st)) continue;
    c.font = `800 ${s.size || 18}px ${E.FONT}`; c.fillStyle = s.col || '#2e2018'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.text, x, s.y * 4); }
}
function keyCap(st, c, x, y, label) { // small "C" prompt above something you can use
  const X = (x - st.camX) * 4, Y = y * 4 + Math.sin(E.time * 5) * 4; const t = E.touchMode ? '✋' : label || 'C';
  E.pixBox(c, X - 22, Y - 22, 44, 44, '#f6efdc', '#2e2018', 4); E.text(c, t, X, Y + 2, E.touchMode ? 24 : 26, '#2e2018', 'center', 800);
}

// ===================== Stage3: a Stage that can have other heroes and extra rules =====================
class Stage3 extends Stage {
  enter() { super.enter(); const d = this.def; this.p.kind = d.hero || 'gandhi'; this.p.hh = d.heroH || 25; this.voice = d.voice || 170; this.signs = d.signs || []; if (d.after) d.after(this); }
  drawHero(b, cx, p) { drawBodyKind(b, p.kind, p, p.x - cx, p.y, p.face < 0, p.alpha); if (this.def.drawOnHero) this.def.drawOnHero(this, b, cx, p); }
  gHead() { return { x: this.p.x, y: this.p.y - (this.p.hh || 25) - 9 }; }
  runSpeed() { return this.def.runSpeed ? this.def.runSpeed(this) : PHY.RUN; }
  jumpSpeed() { return this.def.jumpSpeed ? this.def.jumpSpeed(this) : PHY.JUMP; }
  ctrlHook(dt, ax, jh, jp) { return this.def.ctrl ? this.def.ctrl(this, dt, ax, jh, jp) : false; }
  firmPress() { if (this.def.firmPress) this.def.firmPress(this); else super.firmPress(); }
  callPress() { if (this.def.callPress) { if (this.def.callPress(this) !== false) return; } super.callPress(); }
  padSpec(near, np) { return this.def.pad ? this.def.pad(this, near, np) : super.padSpec(near, np); }
  ui(c) { if (!this.scene && this.signs.length) drawSigns(this, c, this.signs); super.ui(c); }
}
function makeStage(i) { const d = STAGES[i]; return d.cls ? new d.cls(d, i) : new Stage(d, i); }

// ===================== UNITY RUN =====================
const UW3 = 3720;
class Door { // a solid that blocks the way until it is opened
  constructor(o) { Object.assign(this, { style: 'gate', k: 0, open: false }, o); this.solid = { x: o.x, y: o.y, w: o.w, h: o.h, bar: true }; }
  openUp(st) { if (this.open) return; this.open = true; this.solid.off = true; E.sfx('thud', 0.35); E.snd.clang && this.style === 'iron' && E.snd.clang(); }
  update(st, dt) { if (this.open) this.k = Math.min(1, this.k + dt / 0.6); }
  draw(b, cx) { const s = this.solid, x = Math.round(s.x - cx); if (x > E.VW + 20 || x + s.w < -20) return; const k = this.k;
    if (this.style === 'iron') { const h = Math.round(s.h * (1 - k)); b.fillStyle = '#2a2a30'; for (let i = 0; i < s.w; i += 3) b.fillRect(x + i, s.y + s.h - h - (s.h - h) * 0, 1, h); b.fillRect(x - 1, s.y + s.h - h, s.w + 2, 2); b.fillRect(x - 1, s.y + s.h - Math.round(h / 2), s.w + 2, 1); for (let i = 0; i < s.w; i += 3) b.fillRect(x + i - 1 + 1, s.y + s.h - h - 2, 1, 2); return; }
    if (this.style === 'bamboo') { b.fillStyle = '#2e2018'; b.fillRect(x, s.y, s.w, s.h); for (let i = 0; i < s.w - 1; i += 3) { b.fillStyle = (i / 3) % 2 ? '#a8985a' : '#c4b46e'; b.fillRect(x + i + 1, s.y + 1, 2, Math.round((s.h - 2) * (1 - k * 0.9))); } return; }
    // wooden gate leaf: swings open (gets thinner)
    const w = Math.max(2, Math.round(s.w * (1 - k * 0.8))); b.fillStyle = '#2e2018'; b.fillRect(x, s.y, w, s.h); b.fillStyle = '#6b4426'; b.fillRect(x + 1, s.y + 1, w - 2, s.h - 2); b.fillStyle = '#8a5a30'; for (let i = 2; i < w - 1; i += 3) b.fillRect(x + i, s.y + 1, 1, s.h - 2);
    b.fillStyle = '#3a3a40'; b.fillRect(x + 1, s.y + 6, w - 2, 2); b.fillRect(x + 1, s.y + s.h - 8, w - 2, 2); }
}
class Crate {
  constructor(o) { this.s = Object.assign({ push: true }, o); this.kind = o.kind || 'crate'; }
  update() {}
  draw(b, cx) { const s = this.s, x = Math.round(s.x - cx), y = Math.round(s.y); if (x > E.VW + 10 || x + s.w < -10) return;
    if (this.kind === 'trolley') { b.fillStyle = '#2e2018'; b.fillRect(x, y + 4, s.w, s.h - 10); b.fillStyle = '#5c3f29'; b.fillRect(x + 1, y + 5, s.w - 2, s.h - 12); b.fillStyle = '#8a6a4a'; b.fillRect(x + 1, y + 5, s.w - 2, 2);
      b.fillStyle = '#a8865a'; b.fillRect(x + 3, y, 10, 5); b.fillStyle = '#7a5a8a'; b.fillRect(x + 15, y + 1, 11, 4); b.fillStyle = '#2e2018'; for (const wx of [x + 5, x + s.w - 6]) { b.fillRect(wx - 3, y + s.h - 6, 7, 6); b.fillStyle = '#6a6a70'; b.fillRect(wx - 2, y + s.h - 5, 5, 4); b.fillStyle = '#2e2018'; } return; }
    b.fillStyle = '#2e2018'; b.fillRect(x, y, s.w, s.h); b.fillStyle = '#a07a4a'; b.fillRect(x + 1, y + 1, s.w - 2, s.h - 2); b.fillStyle = '#7a5a34';
    for (let i = 4; i < s.h - 2; i += 6) b.fillRect(x + 1, y + i, s.w - 2, 1); b.fillRect(x + 1, y + 1, 2, s.h - 2); b.fillRect(x + s.w - 3, y + 1, 2, s.h - 2); b.fillStyle = '#c49a64'; b.fillRect(x + 3, y + 1, s.w - 6, 1); }
}
class Train { // shunting engine + goods wagons going back and forth (ride on the roofs)
  constructor(x0, x1) { this.x0 = x0; this.x1 = x1; this.x = x0; this.dir = 1; this.wait = 1; this.cars = []; for (let i = 0; i < 3; i++) this.cars.push({ x: 0, y: 112, w: 44, h: 38, train: true }); this.eng = { x: 0, y: 108, w: 34, h: 42, train: true }; this.place(); }
  place() { this.eng.x = this.x; this.cars.forEach((c, i) => { c.x = this.x + 36 + i * 46; }); }
  solids() { return [this.eng, ...this.cars]; }
  update(st, dt) {
    let v = 0; if (this.wait > 0) this.wait -= dt; else { v = this.dir * 34; this.x += v * dt; if (this.x >= this.x1) { this.x = this.x1; this.dir = -1; this.wait = 1.4; } if (this.x <= this.x0) { this.x = this.x0; this.dir = 1; this.wait = 1.4; } }
    const dx = this.x - this.eng.x; for (const s of this.solids()) s.vx = this.wait > 0 ? 0 : v; this.place();
    if (dx) for (const s of this.solids()) st.shoveBodies(s, dx);
    this.puff = (this.puff || 0) + dt; if (this.puff > 0.5 && this.wait <= 0) { this.puff = 0; st.parts.push({ x: this.eng.x + 8, y: 100, vx: -this.dir * 10, vy: -30, t: 0, life: 0.9, c: '#e6e2da', s: 3 }); }
  }
  draw(b, cx) { const e = this.eng, x = Math.round(e.x - cx); if (x > E.VW + 160 || x + 180 < -10) return;
    b.fillStyle = '#2e2018'; b.fillRect(x, e.y + 8, e.w, e.h - 14); b.fillStyle = '#2a2a30'; b.fillRect(x + 1, e.y + 9, e.w - 2, e.h - 16); b.fillStyle = '#3e3e46'; b.fillRect(x + 2, e.y + 10, e.w - 14, 8);
    b.fillStyle = '#2e2018'; b.fillRect(x + 22, e.y - 2, 12, 12); b.fillStyle = '#5a2a24'; b.fillRect(x + 23, e.y - 1, 10, 10); b.fillStyle = '#9ab3be'; b.fillRect(x + 25, e.y + 1, 6, 4); b.fillStyle = '#2a2a30'; b.fillRect(x + 6, e.y - 4, 5, 12); b.fillStyle = '#b8322e'; b.fillRect(x, e.y + e.h - 10, e.w, 2);
    for (const wx of [x + 7, x + 18, x + 28]) { b.fillStyle = '#1a1a1e'; b.fillRect(wx - 4, GY - 8, 9, 8); b.fillStyle = '#6a6a72'; b.fillRect(wx - 3, GY - 7, 7, 6); b.fillStyle = '#1a1a1e'; b.fillRect(wx - 1, GY - 5, 2, 2); }
    for (const c of this.cars) { const cxp = Math.round(c.x - cx); b.fillStyle = '#2e2018'; b.fillRect(cxp, c.y, c.w, c.h - 8); b.fillStyle = '#7a4a34'; b.fillRect(cxp + 1, c.y + 1, c.w - 2, c.h - 10); b.fillStyle = '#5e3a28'; for (let i = 4; i < c.w - 2; i += 5) b.fillRect(cxp + i, c.y + 2, 1, c.h - 12); b.fillStyle = '#9a6a4a'; b.fillRect(cxp + 1, c.y + 1, c.w - 2, 1);
      b.fillStyle = '#2a2a30'; b.fillRect(cxp - 2, c.y + c.h - 12, 2, 2); for (const wx of [cxp + 8, cxp + c.w - 9]) { b.fillStyle = '#1a1a1e'; b.fillRect(wx - 4, GY - 8, 9, 8); b.fillStyle = '#6a6a72'; b.fillRect(wx - 3, GY - 7, 7, 6); } }
  }
}
class RollCart { // hand carts rolling down the bazaar slope: jump over them
  constructor(x0, x1, period, phase) { this.x0 = x0; this.x1 = x1; this.period = period; this.t = -phase; this.x = null; }
  update(st, dt) {
    this.t += dt; if (this.x == null) { if (this.t > 0 && Math.abs(this.x0 - st.camX - 160) < 300) { this.x = this.x0; this.t = 0; } return; }
    this.x -= 62 * dt; this.rot = (this.rot || 0) + dt * 8; if (this.x < this.x1) { this.x = null; this.t = -this.period; return; }
    const p = st.p; if (p.state !== 'play' || p.hurt > 0 || p.blink > 0.3) return;
    if (Math.abs(p.x - this.x) < 12 && p.y > GY - 16 && p.y - p.hh < GY) { if (p.vy > 0 && p.py <= GY - 14) { p.vy = -220; p.y = GY - 16; E.sfx('thud', 0.25); } else { p.vx = -110; p.vy = -140; p.on = false; p.hurt = 0.4; p.blink = 1; st.addMeter(-2, p.x, p.y - 40); E.sfx('thud', 0.45); } }
  }
  draw(b, cx) { if (this.x == null) return; const x = Math.round(this.x - cx); if (x < -30 || x > E.VW + 30) return;
    b.fillStyle = '#2e2018'; b.fillRect(x - 11, GY - 14, 22, 8); b.fillStyle = '#8a5a30'; b.fillRect(x - 10, GY - 13, 20, 6); b.fillStyle = '#c4a873'; b.fillRect(x - 8, GY - 18, 8, 6); b.fillStyle = '#d8c08c'; b.fillRect(x + 1, GY - 17, 7, 5);
    for (const wx of [x - 6, x + 6]) { b.fillStyle = '#2e2018'; b.fillRect(wx - 4, GY - 8, 8, 8); b.fillStyle = '#6b4426'; b.fillRect(wx - 3, GY - 7, 6, 6); b.fillStyle = '#2e2018'; const a = this.rot; b.fillRect(Math.round(wx + Math.cos(a) * 2) - 1, Math.round(GY - 4 + Math.sin(a) * 2), 2, 1); } b.fillStyle = '#5c3f29'; b.fillRect(x + 10, GY - 12, 8, 1); }
}
class BullockCart { // stuck in the mud: only Shaukat Ali can push it free
  constructor(x) { this.x = x; this.s = { x: x, y: 82, w: 52, h: 68, push: true, cart: this, bar: true }; this.push = 0; this.free = false; this.k = 0; }
  update(st, dt) { if (this.pushing > 0) this.pushing -= dt; else this.push = Math.max(0, this.push - dt * 0.5);
    if (this.free) { this.k += dt; this.s.x = this.x + this.k * 50; if (this.k > 2.5) this.gone = true; } }
  draw(b, cx) { if (this.gone) return; const x = Math.round(this.s.x - cx); if (x > E.VW + 60 || x + 80 < -20) return; const a = this.free ? Math.max(0, 1 - (this.k - 1.5)) : 1; b.globalAlpha = a; const jig = this.pushing > 0 ? Math.round(Math.sin(E.time * 40)) : 0;
    // bullocks
    for (const bx of [x + 60, x + 72]) { b.fillStyle = '#2e2018'; b.fillRect(bx - 1, GY - 20, 16, 12); b.fillStyle = '#e8e2d4'; b.fillRect(bx, GY - 19, 14, 10); b.fillStyle = '#2e2018'; b.fillRect(bx + 13, GY - 24, 5, 7); b.fillStyle = '#d8d0c0'; b.fillRect(bx + 14, GY - 23, 3, 5); b.fillStyle = '#2e2018'; b.fillRect(bx + 1, GY - 9, 2, 9); b.fillRect(bx + 11, GY - 9, 2, 9); }
    // mud
    b.fillStyle = '#4a3a28'; b.fillRect(x - 6, GY - 3, 64, 4); b.fillStyle = '#5e4a34'; b.fillRect(x - 3, GY - 4, 58, 2);
    // cart + hay
    b.fillStyle = '#2e2018'; b.fillRect(x + jig, 120, 54, 14); b.fillStyle = '#7a5434'; b.fillRect(x + 1 + jig, 121, 52, 12); b.fillStyle = '#2e2018'; b.fillRect(x + 52 + jig, 126, 16, 2);
    for (let i = 0; i < 20; i++) { b.fillStyle = i % 3 ? '#c9a85a' : '#b4924a'; b.fillRect(x + 2 + jig + i * 2.5, 84 + Math.abs(10 - i) * 1.2, 3, 37 - Math.abs(10 - i) * 1.2); }
    b.fillStyle = '#2e2018'; b.fillRect(x + 14 + jig, 128, 18, 18); b.fillStyle = '#6b4426'; b.fillRect(x + 16 + jig, 130, 14, 14); b.fillStyle = '#2e2018'; b.fillRect(x + 22 + jig, 136, 2, 2); b.globalAlpha = 1; }
}
class Seesaw {
  // rests with the left end on the ground; landing hard on the raised right end flips it
  constructor(cx) { this.cx = cx; this.tilt = -1; this.want = -1; this.L = { x: cx - 22, y: 150, w: 20, h: 4, oneWay: true }; this.Rs = { x: cx + 2, y: 138, w: 20, h: 4, oneWay: true }; }
  update(st, dt) { this.tilt += (this.want - this.tilt) * Math.min(1, dt * 14); if (this.wantT > 0) { this.wantT -= dt; if (this.wantT <= 0) this.want = -1; }
    this.L.y = Math.round(144 - this.tilt * 6); this.Rs.y = Math.round(144 + this.tilt * 6); }
  draw(b, cx) { const x = Math.round(this.cx - cx); if (x < -40 || x > E.VW + 40) return; b.fillStyle = '#2e2018'; b.fillRect(x - 4, 141, 9, 9); b.fillStyle = '#6a6a70'; b.fillRect(x - 3, 142, 7, 8);
    for (let i = -23; i <= 23; i++) { const y = Math.round(144 + (i / 22) * this.tilt * 6); b.fillStyle = '#2e2018'; b.fillRect(x + i, y - 1, 1, 4); b.fillStyle = '#a07a4a'; b.fillRect(x + i, y, 1, 2); } }
}
class Lift { // cargo platform on a pulley
  constructor(x, y0, y1) { this.s = { x, y: y0, w: 26, h: 4, oneWay: true }; this.y0 = y0; this.y1 = y1; this.k = 0; this.up = false; }
  update(st, dt) { if (this.up && this.k < 1) { const ny = this.y0 + (this.y1 - this.y0) * Math.min(1, this.k + dt / 1.6); const d = ny - this.s.y; this.k = Math.min(1, this.k + dt / 1.6); this.s.y = ny; for (const bd of [st.p, st.q]) if (bd && bd.on && bd.ground === this.s) bd.y += d; } }
  draw(b, cx) { const s = this.s, x = Math.round(s.x - cx); if (x < -40 || x > E.VW + 40) return; b.fillStyle = '#2e2018'; b.fillRect(x - 1, Math.round(s.y) - 1, s.w + 2, 6); b.fillStyle = '#8a6a4a'; b.fillRect(x, Math.round(s.y), s.w, 4);
    b.fillStyle = '#c4b48a'; b.fillRect(x + 2, 54, 1, Math.round(s.y) - 54); b.fillRect(x + s.w - 3, 54, 1, Math.round(s.y) - 54); b.fillStyle = '#2e2018'; b.fillRect(x + s.w / 2 - 4, 50, 9, 6); b.fillStyle = '#6a6a70'; b.fillRect(x + s.w / 2 - 3, 51, 7, 4); }
}
class RopeLadder { constructor(x, y0, y1, style) { this.x = x; this.y0 = y0; this.y1 = y1; this.down = false; this.k = 0; this.style = style || 'ladder'; }
  update(st, dt) { if (this.down) this.k = Math.min(1, this.k + dt / 0.6); }
  draw(b, cx) { if (!this.down) { if (this.style === 'ladder') { const x = Math.round(this.x - cx); b.fillStyle = '#2e2018'; b.fillRect(x - 4, this.y0 - 6, 9, 6); b.fillStyle = '#c4a873'; b.fillRect(x - 3, this.y0 - 5, 7, 4); } return; }
    const x = Math.round(this.x - cx), len = Math.round((this.y1 - this.y0) * this.k); if (x < -20 || x > E.VW + 20) return;
    if (this.style === 'rope') { b.fillStyle = '#2e2018'; b.fillRect(x - 1, this.y0, 3, len); b.fillStyle = '#c4b48a'; b.fillRect(x, this.y0, 1, len); for (let y = this.y0 + 6; y < this.y0 + len; y += 8) { b.fillStyle = '#8a7a5a'; b.fillRect(x - 1, y, 3, 2); } return; }
    b.fillStyle = '#8a6a3a'; b.fillRect(x - 4, this.y0, 1, len); b.fillRect(x + 4, this.y0, 1, len); b.fillStyle = '#a8865a'; for (let y = this.y0 + 4; y < this.y0 + len; y += 6) b.fillRect(x - 4, y, 9, 1); }
}
class People { // a still crowd that blocks the way until called (they step aside)
  constructor(x, n) { this.x = x; this.n = n; this.solid = { x: x - 22, y: 0, w: 44, h: 150, bar: true }; this.part = 0; this.parted = false; ART.setSeed(x); this.list = []; const kinds = [['peasant', 0], ['woman', 1], ['muslimshop', 0], ['sikh', 1], ['peasant', 2], ['woman', 3], ['member', 0], ['muslimshop', 1], ['elder', 0], ['woman', 0], ['peasant', 3], ['student', 1]]; for (let i = 0; i < n; i++) { const [k, v] = kinds[i % kinds.length]; this.list.push({ k, v, dx: -20 + (i % 6) * 8 + (Math.floor(i / 6) % 2) * 4, dy: Math.floor(i / 6) * 2, side: i % 2 ? 1 : -1 }); } }
  update(st, dt) { if (this.parted) this.part = Math.min(1, this.part + dt / 1.4); }
  draw(b, cx) { for (const p of this.list.slice().sort((a, c) => a.dy - c.dy)) { const x = this.x + p.dx + p.side * this.part * 46 - cx; if (x < -30 || x > E.VW + 30) continue; drawPerson(b, p.k, p.v, this.part > 0 && this.part < 1 ? 'walk' : 'stand', Math.floor(E.time * 7), x, GY - 4 + p.dy, this.part > 0 && this.part < 1 ? p.side < 0 : p.side > 0); } }
}

class UnityStage extends Stage3 {
  enter() { super.enter(); }
  // ---- bodies
  swap() {
    const p = this.p, q = this.q; if (!q || p.state !== 'play' || this.throwing || p.climbing) return;
    q.state = 'play'; q.climbing = false; this.p = q; this.q = p; p.mode = this.onStay(p) ? 'stay' : 'follow'; p.swapT0 = E.time; p.vx = 0; p.frame = 'stand'; p.pose = null;
    this.swapT = 1.4; E.sfx('select', 0.35); this.prevJump = true;
    if (!this.swapHint) { this.swapHint = true; }
  }
  onStay(b) { return (this.staySpots || []).some(s => (!s.on || s.on()) && b.on && b.x > s.x0 && b.x < s.x1 && Math.abs(b.y - s.y()) < 4); }
  together() { const p = this.p, q = this.q; return Math.abs(p.x - q.x) < 30 && Math.abs(p.y - q.y) < 6 && p.on && q.on; }
  ladderAt(b) { return (this.ladders || []).find(l => l.active() && Math.abs(b.x - l.x) < 6 && b.y > l.y0 - 1 && b.y <= l.y1 + 1); }
  pushSolid(p, s, dx, dt) {
    if (s.cart) { if (p === this.p && p.who === 's' && !s.cart.free) { s.cart.pushing = 0.15; s.cart.push += dt; p.pushing = 0.15; if (s.cart.push > 1.1) { s.cart.free = true; s.off = true; E.sfx('thud', 0.5); this.solve(8, s.x + 20, 90); E.say(() => this.gHead(), 'Heave!', { auto: 0.8, voice: 140 }); } } else if (p === this.p && p.who === 'g') this.tooHeavy(); return false; }
    if (p !== this.p || p.who !== 's') { if (p === this.p && p.who === 'g') this.tooHeavy(); return false; }
    const dir = Math.sign(dx); if (!dir) return false; p.pushing = 0.15;
    return this.shift(s, dir * 32 * dt) !== 0;
  }
  shift(s, mv) { // move a pushable, pushing other crates in front of it; returns how far it moved
    const dir = Math.sign(mv); let nx = Math.max(s.minX != null ? s.minX : -1e9, Math.min(s.maxX != null ? s.maxX : 1e9, s.x + mv));
    for (const o of this.solids) { if (o === s || o.oneWay || o.off) continue; if (!(s.y < o.y + o.h && s.y + s.h > o.y)) continue;
      if (dir > 0 && o.x >= s.x + s.w - 0.5 && nx + s.w > o.x) { if (o.push && !o.cart) { const m = this.shift(o, nx + s.w - o.x); nx = Math.min(nx, o.x - s.w); } else nx = Math.min(nx, o.x - s.w); }
      if (dir < 0 && o.x + o.w <= s.x + 0.5 && nx < o.x + o.w) { if (o.push && !o.cart) { this.shift(o, nx - (o.x + o.w)); nx = Math.max(nx, o.x + o.w); } else nx = Math.max(nx, o.x + o.w); } }
    const d = nx - s.x; if (Math.abs(d) < 0.001) return 0; s.x = nx; this.shoveBodies(s, d, this.p); if (s.onMove) s.onMove(this); return d;
  }
  shoveBodies(s, d, except) { for (const b of [this.p, this.q]) { if (!b || b === except || (b.on && b.ground === s)) continue; const hw = b.hw || 6, hh = b.hh || 25;
    if (b.y > s.y + 0.5 && b.y - hh < s.y + s.h && b.x + hw > s.x && b.x - hw < s.x + s.w) { b.x = d > 0 ? s.x + s.w + hw + 0.1 : s.x - hw - 0.1;
      if (this.solids.some(o => o !== s && !o.oneWay && !o.off && b.y > o.y + 0.5 && b.y - hh < o.y + o.h && b.x + hw > o.x && b.x - hw < o.x + o.w)) { b.x = s.x + s.w / 2; b.y = s.y; b.vy = 0; } } } }
  tooHeavy() { if ((this.heavyT || 0) > E.time) return; this.heavyT = E.time + 3; E.say(() => this.gHead(), 'Too heavy for me! Shaukat Ali is strong.', { auto: 1.4, voice: 170 }); }
  solve(id, x, y) { if (this.solved.has(id)) return; this.solved.add(id); this.addMeter(4, x, y); E.sfx('good', 0.45); }
  usable() { const p = this.p; let best = null, bd = 1e9; for (const u of this.uses) { if (u.done && u.done()) continue; if (u.can && !u.can()) continue; const d = Math.abs(p.x - u.x); if (d < (u.r || 10) && Math.abs(p.y - u.y) < 8 && d < bd) { bd = d; best = u; } } return best; }
  update(dt, rdt) {
    super.update(dt, rdt); if (!this.q) return;
    if (this.swapT > 0) this.swapT -= dt;
    this.updFollower(dt);
    for (const b of [this.p, this.q]) { if (b.pushing > 0) b.pushing -= dt; b.pose = b.forcePose || (b.climbing ? 'climb' : b.lifting ? 'lift' : (b.pushing > 0 && Math.abs(b.vx) > 1 ? 'push' : null)); if (b.noDrag > 0) b.noDrag -= dt; if (b.climbing) b.poseFi = Math.floor(b.y / 5) % 2; else b.poseFi = b.pose === 'push' ? Math.floor(E.time * 4) % 2 : null; }
  }
  updFollower(dt) {
    const q = this.q, L = this.p; q.py = q.y; q.t += dt; if (q.held) return;
    if (q.auto && typeof q.auto === 'object') { const a = q.auto, dd = a.x - q.x, s = a.speed * dt; if (Math.abs(dd) <= s) { q.x = a.x; q.auto = null; q.vx = 0; } else { q.x += Math.sign(dd) * s; q.face = Math.sign(dd); q.runT = (q.runT || 0) + dt * 14; q.frame = ART.G.RUN[Math.floor(q.runT) % 8]; } this.move(0.0001, q); if (!q.auto) q.frame = q.forceFrame || 'stand'; return; }
    const RUN = PHY.RUN * 0.95;
    let want = 0;
    if (q.mode === 'stay') { if (!this.onStay(q) && q.on) q.mode = 'follow'; }
    else if (E.time - (q.swapT0 || -9) < 0.9 && this.onStay(q)) q.mode = 'stay';
    if (q.climbing) { const l = this.ladderAt(q); if (!l) q.climbing = false; else { q.x = l.x; q.vx = 0; q.vy = 0; q.y = Math.max(l.y0, q.y - 46 * dt); if (q.y <= l.y0 + 0.01) { q.y = l.y0; q.climbing = false; } this.move(0.0001, q); q.frame = 'stand'; return; } }
    if (q.mode !== 'stay' && (L.state === 'play' || L.state === 'lock')) {
      let tx = L.x - (L.face > 0 ? 18 : -18);
      const up = L.y < q.y - 26; const lad = up && (this.ladders || []).find(l => l.active() && q.y > l.y0 + 6 && L.y <= l.y0 + 6 && Math.abs(l.x - q.x) < 160);
      if (lad) { tx = lad.x; if (Math.abs(q.x - lad.x) < 2 && q.on) { q.climbing = true; q.x = lad.x; return; } }
      const dx = tx - q.x; if (Math.abs(dx) > (lad ? 1 : 10)) want = Math.sign(dx);
      if (lad && Math.abs(dx) < 4) { q.x += dx * Math.min(1, dt * 10); want = 0; }
    }
    if (want) { const acc = (q.on ? PHY.ACC : PHY.AIR) * dt; q.vx += Math.max(-acc, Math.min(acc, want * RUN - q.vx)); q.face = want; }
    else { const f = (q.on ? 1100 : 260) * dt; q.vx = Math.abs(q.vx) <= f ? 0 : q.vx - Math.sign(q.vx) * f; if (q.mode !== 'stay' && q.on) q.face = L.x >= q.x ? 1 : -1; }
    if (q.waitJ > 0) q.waitJ -= dt;
    if (q.on && want && q.blocked && !(q.waitJ > 0) && Math.sign(q.blocked.x + q.blocked.w / 2 - q.x) === want) { const B = q.blocked, h = q.y - B.y;
      const ceil = this.solids.some(o => o !== B && !o.off && !o.oneWay && o.x < B.x + B.w && o.x + o.w > B.x && o.y + o.h <= B.y + 0.5 && o.y + o.h > B.y - q.hh);
      if (h > 1 && h < 60 && !ceil) { if (q.lastB === B && Math.abs(q.x - q.lastBx) < 2) q.fails = (q.fails || 0) + 1; else q.fails = 0; q.lastB = B; q.lastBx = q.x;
        if (q.fails >= 3) { q.waitJ = 2.5; q.fails = 0; } else { q.vy = -PHY.JUMP; q.hold = PHY.HOLDT; q.on = false; } } }
    const g = (q.vy < 0 && q.hold > 0) ? PHY.G * PHY.HOLDG : PHY.G; q.hold -= dt; q.vy = Math.min(PHY.MAXF, q.vy + g * dt);
    this.move(dt, q);
    if (q.y > 196) { q.x = q.safe.x; q.y = q.safe.y; q.vy = 0; }
    if (q.on && q.ground && !q.ground.train && q.ground.h > 3) q.safe = { x: q.x, y: q.y };
    // catch up from the edge if he fell far behind and nothing closed is in between
    const off = Math.abs(q.x - (this.camX + 160)) > 210 + E.S.M; this.offT = off && q.mode !== 'stay' ? (this.offT || 0) + dt : 0;
    if (this.offT > 1.2 && L.on && L.state === 'play' && !this.barBetween(q.x, L.x)) { q.x = L.x - (L.face > 0 ? 16 : -16); q.y = L.y; q.vy = 0; q.vx = 0; q.alpha = 0; this.offT = 0; if (this.solids.some(o => !o.oneWay && !o.off && q.y > o.y + 0.5 && q.y - q.hh < o.y + o.h && q.x + 6 > o.x && q.x - 6 < o.x + o.w)) q.x = L.x; }
    q.alpha = Math.min(1, q.alpha + dt * 2.5);
    if (!q.on) q.frame = 'jump'; else if (Math.abs(q.vx) > 4) { q.runT = (q.runT || 0) + dt * (Math.abs(q.vx) / PHY.RUN) * 14; q.frame = ART.G.RUN[Math.floor(q.runT) % 8]; } else q.frame = q.forceFrame || 'stand';
  }
  barBetween(a, b) { const lo = Math.min(a, b), hi = Math.max(a, b); return this.solids.some(s => s.bar && !s.off && s.x + s.w > lo && s.x < hi) || (this.barExtra && this.barExtra(lo, hi)); }
  drawBehind(b, cx) { const q = this.q; if (q && !(q.blink > 0 && Math.floor(q.blink * 14) % 2)) this.drawHero(b, cx, q); }
  drawHero(b, cx, p) { const kind = p.who === 's' ? 'shaukat' : 'gandhi'; drawBodyKind(b, kind, p, p.x - cx, p.y, p.face < 0, p.alpha);
    if (p === this.p && this.q && (this.swapT > 0)) { const x = Math.round(p.x - cx), y = Math.round(p.y - p.hh - 14 + Math.sin(E.time * 8) * 1.5); b.fillStyle = '#2e2018'; b.fillRect(x - 3, y - 1, 7, 3); b.fillRect(x - 2, y + 2, 5, 1); b.fillRect(x - 1, y + 3, 3, 1); b.fillStyle = '#f2c14e'; b.fillRect(x - 2, y, 5, 1); b.fillRect(x - 1, y + 1, 3, 1); b.fillRect(x, y + 2, 1, 1); } }
  ctrlHook(dt, ax, jh, jp) {
    const p = this.p; if (p.noDrag > 0 && !p.on && !ax && p.throwVx) p.vx = p.throwVx;
    if (p.climbing) { const l = this.ladderAt(p); if (!l) { p.climbing = false; return false; } p.vx = 0; p.vy = 0; p.x = l.x; if (jh) p.y = Math.max(l.y0, p.y - 50 * dt); else if (E.held('firm')) p.y = Math.min(l.y1, p.y + 50 * dt);
      if (p.y <= l.y0 + 0.01) { p.y = l.y0; p.climbing = false; this.move(0.0001); } else if (p.y >= l.y1 - 0.5 && !jh) { p.climbing = false; } if (ax && p.y > l.y1 - 4) { p.climbing = false; } return true; }
    const l = this.ladderAt(p); if (l && jp && p.y > l.y0 + 4) { p.climbing = true; p.x = l.x; return true; }
    return false;
  }
  runSpeed() { return this.p.pushing > 0 ? 34 : this.p.who === 's' ? PHY.RUN * 0.93 : PHY.RUN; }
  gHead() { return { x: this.p.x, y: this.p.y - this.p.hh - 9 }; }
  head(b) { return () => ({ x: b.x, y: b.y - b.hh - 9 }); }
  // ---- C: call together / use things / throw Gandhi
  callPress() {
    const p = this.p, q = this.q; if (this.throwing) return;
    if (this.def.callPress && this.def.callPress(this) !== false) return;
    const g2 = this.groups.find(gr => gr.near(this));
    if (g2) { if (this.together()) { g2.st = 'pending'; p.frame = 'call'; q.frame = 'call'; this.callT = 0.7; const G = p.who === 'g' ? p : q, S = p.who === 's' ? p : q;
        E.say(this.head(G), 'Hindus and Muslims, together!', { auto: 1.1, voice: 170 }); E.run(function* () { yield 0.45; g2.call(this); }.call(this)); }
      else { p.frame = 'call'; this.callT = 0.7; E.say(() => this.gHead(), p.who === 'g' ? 'Let us call them together, Shaukat bhai!' : 'Bapu, let us call them together!', { auto: 1.3, voice: p.who === 'g' ? 170 : 140 }); this.showHint('Stand Gandhiji and Shaukat Ali side by side to call people together.', 3.5); }
      return; }
    const u = this.usable();
    if (u) { if (u.who && u.who !== p.who) { E.say(() => this.gHead(), u.no || (p.who === 's' ? 'This is a job for Bapu.' : 'Shaukat bhai can do this.'), { auto: 1.4, voice: p.who === 'g' ? 170 : 140 }); return; } u.act(this, p); return; }
    if (this.together()) { this.throwG(); return; }
    p.frame = 'call'; this.callT = 0.5; E.sfx('select', 0.2);
  }
  throwG() {
    const S = this.p.who === 's' ? this.p : this.q, G = this.p.who === 'g' ? this.p : this.q; this.throwing = true; const face = this.p.face;
    G.held = true; S.lifting = true; S.vx = 0; G.vx = 0; S.face = face; this.p.state = 'lock'; E.snd.whoosh();
    E.run(function* () {
      let t = 0; const gx = G.x, gy = G.y, sx = S.x, tx = G.x - face * 3; yield (() => { t += 1 / 60; const k = Math.min(1, t / 0.3); S.x = sx + (tx - sx) * k; G.x = gx; G.y = gy + (S.y - 31 - gy) * k; G.frame = 'jump'; return k >= 1; });
      yield 0.12; S.lifting = false; G.held = false; G.y = S.y - 32; G.vy = -340; G.vx = face * 70; G.throwVx = G.vx; G.on = false; G.face = face; G.hold = 0; G.noDrag = 0.8;
      if (this.p !== G) { this.q = this.p; this.p = G; } this.q.mode = 'follow'; G.state = 'play'; this.q.state = 'play'; this.throwing = false; this.prevJump = true; E.snd.jump(); this.swapT = 0.6; this.followWait = 1.2;
    }.call(this));
  }
  padSpec(near) { const p = this.p; if (p.state !== 'play') return null; const u = this.usable(); return { call: true, callLit: (near && p.state === 'play') || !!u || this.together(), swap: true }; }
  ui(c) { super.ui(c); if (this.scene || this.inCut || this.controls) return; const u = this.p.state === 'play' && this.usable(); if (u) keyCap(this, c, u.x, (u.capY || (this.p.y - this.p.hh - 22)) - 6);
    else if (this.p.state === 'play' && this.together() && !this.groups.some(g => g.near(this)) && this.tossHint) keyCap(this, c, this.p.x, this.p.y - this.p.hh - 26); }
}

// ---------------- the Unity Run definition ----------------
const UNITY = {
  id: 'unity', name: 'Unity Run', place: 'Gandhiji and Shaukat Ali on tour · 1920', W: UW3, endX: 3570, firm: false, startX: -14, cls: UnityStage,
  counter: { icon(c, x, y) { c.fillStyle = '#2e2018'; c.fillRect(x, y, 42, 38); c.fillStyle = '#c9a24a'; c.fillRect(x + 4, y + 4, 16, 30); c.fillStyle = '#5f7f4a'; c.fillRect(x + 22, y + 4, 16, 30); c.fillStyle = '#fff6d0'; c.fillRect(x + 18, y + 14, 6, 10); }, text: st => `Puzzles  ${st.solved.size} / 13` },
  resultLine: st => `Puzzles solved: ${st.solved.size} / 13`,
  controlRows: touch => touch ? [['◀  ▶', 'Move'], ['Tap right side', 'Jump (hold for higher)'], ['⇄', 'Switch: Gandhiji / Shaukat Ali'], ['Talk', 'Use, call together, throw Gandhiji']]
    : [['←  →', 'Move'], ['Space', 'Jump  (↑ climbs ladders)'], ['X', 'Switch: Gandhiji / Shaukat Ali'], ['C', 'Use things · call together'], ['C', 'Side by side: Shaukat Ali throws Gandhiji']],
  signs: [{ x: 125, y: 100.5, text: 'RAILWAY STATION', size: 22, col: '#f3ead2' }, { x: 2924, y: 82.5, text: 'GODOWN', size: 18 }],
  solids() { return [{ x: 0, y: GY, w: UW3, h: 40 },
    { x: 330, y: 76, w: 18, h: 30 }, // wall lintel over gate 1
    { x: 640, y: 80, w: 150, h: 70 }, // raised platform (puzzle 2)
    { x: 1196, y: 78, w: 140, h: 5 }, { x: 1196, y: 83, w: 8, h: 67 }, { x: 1252, y: 84, w: 6, h: 66 }, // footbridge + pillar + fence below
    ...[0, 1, 2, 3, 4].map(i => ({ x: 1336 + i * 12, y: 83 + i * 14, w: 14, h: 67 - i * 14 })), // stairs down
    { x: 1640, y: 72, w: 66, h: 78 }, // embankment (ride the train up)
    { x: 1942, y: 30, w: 18, h: 120 }, { x: 1976, y: 30, w: 18, h: 120 }, { x: 1960, y: 30, w: 16, h: 70 }, // city gateway (door in the middle)
    { x: 2330, y: 52, w: 92, h: 98 }, { x: 2292, y: 74, w: 38, h: 4, oneWay: true }, // balcony house + balcony
    { x: 2700, y: 44, w: 92, h: 64 }, // tall house over the roof gate
    { x: 2858, y: 70, w: 134, h: 80 }, // godown
    { x: 3196, y: 136, w: 18, h: 14 }, // wooden step with lock A
    { x: 3482, y: 72, w: 8, h: 40 }, // bamboo fence above its gate
    { x: 3560, y: 80, w: 130, h: 70 }, // the stage
  ]; },
  build() {
    const W = this.W; return { layers: layerSet([[ART.skyLayer(['#a9c3cf', '#b9ccd3', '#cad6d4', '#e0dccb', '#eedcc0'], [[40, 22, 26], [190, 16, 34]]), 0], [ART3.unityFar(700), 0.3]]), decor: ART3.unityArt(W) };
  },
  entities(st) {
    st.solved = new Set(); st.uses = []; st.ladders = []; st.staySpots = [];
    st.p.who = 'g'; st.p.hh = 25; st.p.kind = 'gandhi';
    const S = newBody({ x: -40, who: 's', hh: 32, kind: 'shaukat', mode: 'follow' }); st.q = S;
    const P2 = (kind, v, dx, flip) => ({ kind, v, dx, flip });
    // 1 station wall gate
    const gate1 = new Door({ x: 332, y: 106, w: 14, h: 44 });
    st.uses.push({ x: 356, y: GY, r: 12, who: 'g', done: () => gate1.open, act: (s) => { gate1.openUp(s); s.solve(1, 340, 90); s.p.frame = 'call'; s.callT = 0.5; }, no: 'I can open the gate from this side.' });
    // 2 trolley under the raised platform
    const trolley = new Crate({ x: 560, y: 124, w: 30, h: 26, kind: 'trolley', minX: 470, maxX: 610 }); trolley.s.onMove = s => { if (trolley.s.x >= 609) s.solve(2, 620, 110); };
    // 3 signal hut window + iron yard gate
    const yard = new Door({ x: 1000, y: 0, w: 8, h: 150, style: 'iron' }); st.yard = yard;
    st.uses.push({ x: 884, y: GY, r: 12, who: 'g', no: 'That window is far too small for me!', done: () => yard.open, act: (s, p) => {
      s.lock(); p.alpha = 1; E.run(function* () { let t = 0; yield (() => { t += 1 / 60; p.alpha = Math.max(0, 1 - t * 3); return t > 0.35; }); E.sfx('thud', 0.3); yield 0.6; E.snd.clang(); s.signal = 1; yield 0.3; yard.openUp(s); s.solve(3, 1004, 90); yield 0.3; t = 0; yield (() => { t += 1 / 60; p.alpha = Math.min(1, t * 3); return t > 0.35; }); p.state = 'play'; }.call(s)); } });
    // 4 crates into a staircase up to the footbridge
    const small = new Crate({ x: 1086, y: 128, w: 22, h: 22, minX: 1010, maxX: 1180 }), tall = new Crate({ x: 1132, y: 106, w: 24, h: 44, minX: 1010, maxX: 1172 });
    // 5 the shunting train
    const train = new Train(1400, 1466); st.train = train;
    // 6 the city gateway door + narrow lane
    const door6 = new Door({ x: 1960, y: 100, w: 16, h: 50 });
    st.uses.push({ x: 1934, y: GY, r: 10, who: 'g', no: 'That lane is too narrow for me!', done: () => door6.open, act: (s, p) => {
      s.lock(); E.run(function* () { let t = 0; yield (() => { t += 1 / 60; p.alpha = Math.max(0, 1 - t * 3); return t > 0.35; }); yield 0.9; p.x = 2002; p.face = -1; t = 0; yield (() => { t += 1 / 60; p.alpha = Math.min(1, t * 3); return t > 0.35; }); yield 0.2;
        E.say(() => s.gHead(), 'Now to unbolt this door...', { auto: 1.0, voice: 170 }); yield 0.7; E.sfx('pick', 0.5); door6.openUp(s); s.solve(6, 1968, 90); p.state = 'play'; }.call(s)); } });
    // 7 balcony + rope ladder
    const lad7 = new RopeLadder(2306, 74, 150); st.ladders.push({ x: 2306, y0: 74, y1: 150, active: () => lad7.down && lad7.k >= 1 });
    st.uses.push({ x: 2306, y: 74, r: 12, who: 'g', capY: 60, done: () => lad7.down, act: (s) => { lad7.down = true; E.sfx('pick', 0.5); s.solve(7, 2306, 60); E.say(() => s.gHead(), 'Climb up, Shaukat bhai!', { auto: 1.2, voice: 170 }); s.showHint('Climb the ladder: stand at it and press jump (↑).', 3); } });
    // 8 bullock cart
    const cart = new BullockCart(2470); st.cart = cart;
    // 9 seesaw -> roof -> winch lifts the gate under the tall house
    const saw = new Seesaw(2640); st.saw = saw;
    st.staySpots.push({ x0: 2617, x1: 2639, y: () => saw.L.y, on: () => !gate9.open });
    const gate9 = new Door({ x: 2704, y: 112, w: 8, h: 38 }); gate9.solid.bar = true;
    st.uses.push({ x: 2772, y: 44, r: 12, who: 'g', capY: 28, done: () => gate9.open, act: (s) => { E.sfx('pick', 0.4); E.snd.clang(); gate9.openUp(s); s.solve(9, 2740, 70); E.say(() => s.gHead(), 'The gate is open!', { auto: 1.1, voice: 170 }); } });
    // 10 godown pulley: Gandhi on the platform, Shaukat pulls; then Bapu ties the rope so Shaukat can climb
    const lift = new Lift(2830, 150, 70); st.lift = lift; st.staySpots.push({ x0: 2830, x1: 2856, y: () => lift.s.y, on: () => !lift.up });
    const rope = new RopeLadder(2836, 70, 150, 'rope'); st.ladders.push({ x: 2836, y0: 70, y1: 150, active: () => rope.down });
    st.uses.push({ x: 2810, y: GY, r: 10, who: 's', no: 'Only Shaukat bhai can pull that heavy rope.', done: () => lift.up, act: (s, p) => {
      const G = s.q.who === 'g' ? s.q : s.p; if (!(G.on && G.ground === lift.s)) { E.say(() => s.gHead(), 'Bapu must stand on the platform first.', { auto: 1.5, voice: 140 }); return; }
      lift.up = true; p.pose = 'pull'; E.sfx('pick', 0.4); s.showHint('Now switch to Gandhiji and tie the rope at the top.', 3.5); } });
    st.uses.push({ x: 2862, y: 70, r: 12, who: 'g', capY: 54, can: () => lift.k >= 1, done: () => rope.down, act: (s) => { rope.down = true; E.sfx('pick', 0.5); s.solve(10, 2850, 50); E.say(() => s.gHead(), 'I have tied the rope. Climb!', { auto: 1.2, voice: 170 }); } });
    // 11 two-lock gate
    const gate11 = new Door({ x: 3262, y: 0, w: 10, h: 150, style: 'iron' }); st.staySpots.push({ x0: 3196, x1: 3214, y: () => 136, on: () => !gate11.open });
    st.uses.push({ x: 3250, y: GY, r: 10, who: 's', capY: 96, no: 'That lock is too high for me. Shaukat bhai can reach it!', done: () => gate11.open, act: (s, p) => {
      const o = s.p === p ? s.q : s.p; if (!(o.on && o.x > 3196 && o.x < 3214 && Math.abs(o.y - 136) < 3)) { E.say(() => s.gHead(), 'The other lock is still shut. Bapu, stand on the wooden step!', { auto: 2.0, voice: 140 }); return; }
      p.pose = 'lift'; gate11.openUp(s); E.snd.clang(); s.solve(11, 3266, 80); } });
    // 12 crowd wall (call together)
    const crowd = new People(3392, 18); st.crowd = crowd;
    // 13 bamboo fence gate + crate to the stage
    const gate13 = new Door({ x: 3482, y: 112, w: 8, h: 38, style: 'bamboo' });
    st.uses.push({ x: 3495, y: GY, r: 10, who: 'g', done: () => gate13.open, act: (s) => { gate13.openUp(s); E.sfx('pick', 0.4); } });
    const crate13 = new Crate({ x: 3508, y: 122, w: 28, h: 28, minX: 3496, maxX: 3532 });
    const ents = [gate1, trolley, yard, small, tall, train, door6, lad7, cart, saw, gate9, lift, rope, gate11, crowd, gate13, crate13,
      new RollCart(2228, 2010, 2.6, 0), new RollCart(2228, 2010, 2.6, 1.3),
      new Guard(420, 520, 'police'), new Guard(1018, 1060, 'police'), new Guard(1760, 1900, 'police'), new Guard(3100, 3170, 'police'),
      new Group(196, [P2('porter', 0, -14, true), P2('porter', 1, 0, true), P2('porter', 2, 14, true)], { work: true, value: 10, line: 'We porters are with you!' }),
      new Group(1830, [P2('shopkeeper', 0, -14, true), P2('muslimshop', 0, 0, true), P2('shopkeeper', 3, 14, true), P2('muslimshop', 1, 26, true)], { work: true, value: 10, line: 'Hindu or Muslim, we are one!' }),
      new Group(3060, [P2('peasant', 1, -14, true), P2('woman', 2, 0, true), P2('muslimshop', 1, 14, true)], { work: true, value: 10, line: 'We will not cooperate!' })];
    // solids that belong to entities
    st.solids.push(gate1.solid, trolley.s, yard.solid, small.s, tall.s, ...train.solids(), door6.solid, cart.s, saw.L, saw.Rs, gate9.solid, lift.s, gate11.solid, crowd.solid, gate13.solid, crate13.s);
    for (const g2 of ents) if (g2 instanceof Group) g2.near = function (s) { return this.st === 'hide' && Math.abs(s.p.x - this.x) < 60 && Math.abs(s.p.y - GY) < 40; };
    st.barExtra = (lo, hi) => (lo < 700 && hi > 700 && !st.solved.has(2)) || (lo < 1240 && hi > 1240 && !st.solved.has(4)) || (lo < 1660 && hi > 1660 && !st.solved.has(5)) || (lo < 2376 && hi > 2376 && !lad7.down) || (lo < 2900 && hi > 2900 && !rope.down);
    return ents;
  },
  cleared(st) { const p = st.p, q = st.q; return p.on && q.on && p.y <= 80.5 && q.y <= 80.5 && p.x > 3560 && q.x > 3560; },
  tick(st, dt) {
    const p = st.p, q = st.q; if (!q) return;
    st.train.update(st, dt);
    // puzzle checks
    const S = p.who === 's' ? p : q, G = p.who === 'g' ? p : q;
    if (S.on && S.y <= 78.5 && S.x > 1200 && S.x < 1336) st.solve(4, 1260, 60);
    if (st.p.on && st.p.y <= 72.5 && st.p.x > 1640 && st.p.x < 1706) st.solve(5, 1670, 50);
    // seesaw: Shaukat lands on the right end while Gandhi stands on the left end
    const saw = st.saw; if (S.on && S.ground === saw.Rs && S.landV > 140 && !saw.cool) {
      saw.want = 1; saw.wantT = 0.5; E.sfx('thud', 0.5); saw.cool = 0.8;
      if (G.on && G.ground === saw.L) { G.vy = -470; G.vx = 72; G.throwVx = 72; G.noDrag = 1.0; G.on = false; G.mode = 'follow'; G.hold = 0; if (st.p !== G) { st.q = st.p; st.p = G; } st.q.mode = 'follow'; st.swapT = 0.6; E.snd.jump(); E.say(() => st.gHead(), 'Wheee!', { auto: 0.8, voice: 190 }); }
    }
    if (G.on && G.ground === saw.Rs && G.landV > 140 && !saw.cool) { saw.cool = 0.8; if (S.on && S.ground === saw.L) E.say(() => ({ x: G.x, y: G.y - 34 }), 'I am too light to lift you!', { auto: 1.3, voice: 170 }); }
    if (saw.cool) { saw.cool -= dt; if (saw.cool <= 0) saw.cool = 0; }
    for (const b of [p, q]) { if (!b.on) b.fallV = Math.max(b.fallV || 0, b.vy); else { b.landV = b.wasAir ? (b.fallV || 0) : 0; b.fallV = 0; } b.wasAir = !b.on; }
    if (st.lift.up && st.lift.k >= 1 && !st.liftSaid) { st.liftSaid = true; }
    // crowd wall parts when both call near it
    // hints the first time each puzzle comes up
    const hintAt = (x, key, text, dur) => { if (!st.hinted) st.hinted = {}; if (!st.hinted[key] && p.x > x) { st.hinted[key] = true; st.showHint(text, dur || 5); } };
    hintAt(250, 'throw', E.touchMode ? 'A high wall! Stand side by side and tap Talk: Shaukat Ali throws Gandhiji up.' : 'A high wall! Stand side by side and press C: Shaukat Ali throws Gandhiji up.');
    hintAt(470, 'push', E.touchMode ? 'Switch to Shaukat Ali (⇄) and push the luggage trolley under the platform.' : 'Switch to Shaukat Ali (X) and push the luggage trolley under the platform.');
    hintAt(820, 'window', 'The gate is locked. Only small Gandhiji fits through the signal hut window.');
    hintAt(1020, 'crates', 'Push the crates into steps up to the footbridge.');
    hintAt(1380, 'train', 'Ride the goods train to the high wall!', 4);
    hintAt(1910, 'lane', 'A narrow lane! Gandhiji can squeeze through it and unbolt the door.');
    hintAt(2240, 'balcony', 'Throw Gandhiji up to the balcony. He can drop a ladder.');
    hintAt(2440, 'cart', 'The cart is stuck in the mud. Shaukat Ali can push it free.');
    hintAt(2590, 'saw', 'Put Gandhiji on the left end of the plank, switch, and jump on the other end with Shaukat Ali!', 6);
    hintAt(2800, 'lift', 'Gandhiji stands on the platform. Shaukat Ali pulls the rope.');
    hintAt(3180, 'locks', 'Two locks! One person holds the wooden step, the other opens the high lock.');
    hintAt(3340, 'crowdwall', 'A huge crowd! Call them together and they will make way.');
    hintAt(3450, 'fence', 'Over the fence, then up onto the stage!');
    if (st.p.x > 210 && !st.tossHint) st.tossHint = true;
  },
  callPress(st) { // crowd wall
    const cr = st.crowd; if (!cr.parted && Math.abs(st.p.x - cr.x) < 64) {
      if (st.together()) { cr.parted = true; cr.solid.off = true; st.p.frame = 'call'; st.q.frame = 'call'; st.callT = 0.8; E.say(st.head(st.p.who === 'g' ? st.p : st.q), 'Brothers and sisters, make way!', { auto: 1.2, voice: 170 }); E.sfx('good', 0.5); st.addMeter(10, cr.x, 90); st.solve(12, cr.x, 70); st.called++; return; }
      E.say(() => st.gHead(), 'Let us call them together!', { auto: 1.2, voice: st.p.who === 'g' ? 170 : 140 }); return; }
    return false;
  },
  drawMid(st, b, cx) {
    // signal arm
    const x = Math.round(967 - cx); if (x > -20 && x < E.VW + 20) { b.fillStyle = '#2e2018'; const a = st.signal ? -0.7 : 0; for (let i = 0; i < 14; i++) { const xx = x + 2 + Math.round(Math.cos(a) * i), yy = 64 + Math.round(Math.sin(a) * i); b.fillStyle = i > 10 ? '#f3ead2' : '#b8322e'; b.fillRect(xx, yy, 1, 3); } }
    for (const e of st.ents) if (e instanceof RopeLadder) e.draw(b, cx);
  },
  drawFront(st, b, cx) {
    // balcony railing in front of people
    ART2.drawRailing(b, 2292, 34, cx);
  },
  uiWorld(st, c) { },
  *opening(st) {
    const sv = E.save; st.cutStart(); E.music('sad', { vol: 0.42 }); E.bars(true);
    st.q.x = -60;
    // (1) the Khalifa
    const room = st.setScene({ bg: L3S.throne(), cam: 50 }); const kh = st.sActor({ kind: 'khalifa', x: 210, pose: 'sit', y: GY - 18 }); kh.flip = false;
    const tk = [0, 1].map(i => st.sActor({ kind: 'turk', v: i, x: 168 + i * 86, flip: i === 1 }));
    const scr = { img: L3S.treaty(), x: 186, y: -40 }; room.front.push(scr);
    yield E.fadeTo(0, 1.2); E.banner('Istanbul, 1919');
    st.setCaption('The Ottoman emperor was the Khalifa,\nthe spiritual head of the Islamic world.'); yield 3.5;
    yield (() => { scr.y = Math.min(50, scr.y + 40 / 60); return scr.y >= 50; });
    st.setCaption('There were rumours that a harsh peace treaty\nwould be imposed on him after the First World War.'); kh.pose = 'sad'; yield 4.5;
    yield E.fadeTo(1, 1.1); st.setCaption('');
    // (2) Bombay, the Khilafat Committee
    st.setScene({ bg: L3S.committee() }); const ma = st.sActor({ kind: 'mali', x: 150 }), sa = st.sActor({ kind: 'shaukat', x: 176 });
    const wm = [['muslimshop', 0], ['muslimshop', 1], ['member', 3], ['muslimshop', 0]].map(([k, v], i) => st.sActor({ kind: k, v, x: 226 + i * 18, flip: true, pose: 'sad' }));
    yield E.fadeTo(0, 1.0); E.banner('Bombay, March 1919');
    yield E.say(() => wm[1].head(), 'If the Khalifa loses his powers, what becomes of us?');
    yield E.say(() => ma.head(), 'We must defend the temporal powers of the Khalifa.', { voice: 200 });
    yield E.say(() => ({ x: sa.x, y: sa.y - 40 }), 'From today, we are the Khilafat Committee!', { voice: 140 });
    for (const a of wm) a.pose = 'cheer'; st.setCaption('The Ali brothers, Muhammad Ali and Shaukat Ali,\nled the Khilafat Committee.'); yield 3.8; st.setCaption('');
    const g = st.sActor({ gandhi: true, x: 30 }); g.walkTo(112, 40); yield () => !g.moveTo; g.flip = false;
    yield E.say(() => g.head(), 'This is a chance to bring Hindus and Muslims together.', { voice: 170 });
    yield E.say(() => g.head(), 'If we stand together, the British cannot stop us.', { voice: 170 });
    sa.flip = true; ma.flip = true; yield E.say(() => ({ x: sa.x, y: sa.y - 40 }), 'Then we stand together, Gandhiji!', { voice: 140 });
    yield E.fadeTo(1, 1.0);
    // (3) Calcutta, September 1920
    st.setScene({ bg: L3S.hall() }); const gc = st.sActor({ gandhi: true, x: 210, y: GY - 18 });
    const del = [['member', 0], ['member', 1], ['member', 2], ['muslimshop', 1], ['member', 3], ['sikh', 0], ['member', 1], ['shaukat', 0]].map(([k, v], i) => st.sActor({ kind: k, v, x: 70 + i * 34 + (i > 3 ? 40 : 0), pose: k === 'shaukat' ? 'stand' : 'sit', y: GY + 6, flip: false }));
    yield E.fadeTo(0, 1.0); E.banner('Calcutta, September 1920');
    st.setCaption('Congress session'); yield 2;
    st.setCaption('');
    yield E.say(() => gc.head(), 'Non-cooperation will come in stages.', { voice: 170 });
    yield E.say(() => gc.head(), 'First, give back the titles the government gave you.', { voice: 170 });
    yield E.say(() => gc.head(), 'Then boycott the civil services, army, police, courts, councils, schools and foreign goods.', { voice: 170 });
    del[1].pose = 'stand'; yield E.say(() => del[1].head(), 'Boycott the council elections? They are in November!', { voice: 260 });
    del[4].pose = 'stand'; yield E.say(() => del[4].head(), 'And what if the movement turns violent?', { voice: 300 });
    st.setCaption('Many Congress leaders were worried about these proposals.'); yield 3.5;
    yield E.fadeTo(1, 1.0); st.setCaption('');
    // the tour
    st.setScene(null); E.music('level', { vol: 0.45 }); st.q.x = -40; st.q.face = 1;
    yield E.fadeTo(0, 1.2); E.banner('On tour together, 1920'); st.setCaption('Gandhiji and Shaukat Ali toured India together,\nmobilising support for the movement.');
    st.walkP(90, 55); yield 3.6; st.setCaption('');
    yield E.say(() => ({ x: st.q.x, y: st.q.y - 41 }), 'Shall we go, Gandhiji?', { voice: 140 });
    yield E.say(() => st.gHead(), 'Yes. Let us reach every town, together.', { voice: 170 });
    yield E.bars(false); st.cutDone();
    if (!sv.seen || !sv.seen.unityControls) { st.showControls(); yield () => !st.controls; sv.seen = sv.seen || {}; sv.seen.unityControls = true; E.writeSave(); }
    st.play(); st.showHint(E.touchMode ? 'Play as Gandhiji or Shaukat Ali. Tap ⇄ to switch.' : 'Play as Gandhiji or Shaukat Ali. Press X to switch.', 4.5);
  },
  *closing(st) {
    st.cutStart(); yield E.bars(true); st.solve(13, 3620, 60);
    for (const e of st.ents) if (e instanceof Guard) e.x1 = e.x2 = e.x - 400;
    const G = st.p.who === 'g' ? st.p : st.q, S = st.p.who === 's' ? st.p : st.q; st.p.state = 'lock';
    st.camLock = 3440; G.auto = { x: 3612, speed: 40 }; S.x = Math.max(S.x, 3570); G.face = -1;
    // big crowd below the stage
    const kinds = [['peasant', 0], ['muslimshop', 0], ['woman', 1], ['sikh', 0], ['muslimshop', 1], ['peasant', 2], ['woman', 3], ['elder', 0], ['student', 0], ['muslimshop', 0], ['peasant', 3], ['woman', 0], ['child', 0], ['member', 1], ['peasant', 1]];
    const crowd = []; kinds.forEach(([k, v], i) => { if (k === 'child') return; const a = st.actor({ kind: k, v, x: 3420 + (i % 8) * 16 + Math.floor(i / 8) * 7, y: GY - Math.floor(i / 8) * 2, flip: false }); crowd.push(a); });
    yield 1.6; S.x = Math.round(S.x); S.face = -1; G.face = -1; S.auto = null;
    S.mode = 'stay';
    yield E.say(() => ({ x: S.x, y: S.y - 41 }), 'The Khilafat and Swaraj are one fight!', { voice: 140 });
    yield E.say(() => ({ x: G.x, y: G.y - 34 }), 'Do not cooperate with a government that does not care for us.', { voice: 170 });
    G.frameHold = 'call'; G.forceFrame = 'call'; G.frame = 'call'; S.forcePose = 'call'; yield 2.2;
    st.addMeter(12); yield E.fadeTo(1, 1.2);
    // Nagpur, December 1920
    E.music('menu', { vol: 0.4 });
    st.setScene({ bg: L3S.hall() }); const gc = st.sActor({ gandhi: true, x: 210, y: GY - 18 });
    const del = [['member', 0], ['member', 1], ['member', 2], ['muslimshop', 1], ['member', 3], ['sikh', 0], ['member', 1], ['shaukat', 0]].map(([k, v], i) => st.sActor({ kind: k, v, x: 70 + i * 34 + (i > 3 ? 40 : 0), pose: k === 'shaukat' ? 'stand' : 'sit', y: GY + 6, flip: false }));
    yield E.fadeTo(0, 1.0); E.banner('Nagpur, December 1920');
    del[1].pose = 'stand'; yield E.say(() => del[1].head(), 'And the council elections?', { voice: 260 });
    yield E.say(() => gc.head(), 'We stay away from the councils. Non-violently.', { voice: 170 });
    for (let i = 0; i < del.length; i++) { if (del[i].kind !== 'shaukat') del[i].pose = 'stand'; yield 0.25; }
    st.setCaption('A compromise was worked out.\nThe Non-Cooperation Movement begins.'); yield 4.2;
    yield E.fadeTo(1, 1.0); st.setCaption(''); st.setScene(null); yield E.fadeTo(0, 0.5);
    yield E.bars(false); st.cutDone(); st.finish();
  },
};

// story-scene art, built on demand
const L3S = { _: {} };
L3S.throne = () => L3S._.throne || (L3S._.throne = ART3.throneRoom(420));
L3S.committee = () => L3S._.committee || (L3S._.committee = ART3.committeeRoom(380));
L3S.hall = () => L3S._.hall || (L3S._.hall = ART3.congressHall(420));
L3S.treaty = () => { if (L3S._.treaty) return L3S._.treaty; const c = document.createElement('canvas'); c.width = 48; c.height = 60; const b = c.getContext('2d');
  b.fillStyle = '#2e2018'; b.fillRect(22, 0, 2, 14); b.fillRect(2, 14, 44, 40); b.fillStyle = '#efe6cc'; b.fillRect(4, 16, 40, 36); b.fillStyle = '#bfb08a'; b.fillRect(0, 12, 48, 5); b.fillRect(0, 51, 48, 5); b.fillStyle = '#8a7a5e'; for (let y = 22; y < 48; y += 4) b.fillRect(8, y, 30 - (y % 8), 1); b.fillStyle = '#a8322e'; b.fillRect(32, 42, 7, 7);
  return (L3S._.treaty = c); };

STAGES.push(UNITY);
