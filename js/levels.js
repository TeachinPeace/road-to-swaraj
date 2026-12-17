'use strict';
// ===================== Road to Swaraj - LEVEL 1 (Champaran, Kheda, Ahmedabad) =====================
const GY = ART.GY;
const PHY = { RUN: 75, ACC: 900, AIR: 560, G: 780, JUMP: 250, HOLDG: 0.45, HOLDT: 0.22, MAXF: 330 };
const STAGE_ART = {};
function makeStage(i) { return new Stage(STAGES[i], i); }

function coverBush() { const g = ART.pg(52, 30); ART.bush(g, 14, 29, 11); ART.bush(g, 34, 29, 12); ART.bush(g, 24, 29, 9); return g.done(); }
function coverHay() { const g = ART.pg(46, 34); ART.setSeed(9); for (let y = 0; y < 30; y++) for (let i = 0; i < 46; i++) { const nx = (i - 23) / 23, ny = (30 - y) / 30; if (nx * nx > 1 - ny * ny * 0.85) continue; ART.P(g, i, 4 + y, ART.tone(['#8a7240', '#a68b4e', '#c2a663', '#d6bd7a'], 0.7 - nx * 0.3 - (1 - y / 30) * 0.2 + (ART.hash(i, y >> 1) - 0.5) * 0.3, i, y)); } return g.done(); }

// ---------------- entities ----------------
class Guard {
  constructor(x1, x2, kind) { this.x1 = x1; this.x2 = x2; this.x = (x1 + x2) / 2; this.y = GY; this.dir = -1; this.t = 0; this.kind = kind || 'guard'; }
  update(st, dt) {
    this.t += dt; this.x += this.dir * 20 * dt; if (this.x > this.x2) { this.x = this.x2; this.dir = -1; } if (this.x < this.x1) { this.x = this.x1; this.dir = 1; }
    const p = st.p; if (p.state !== 'play' || p.hurt > 0 || p.blink > 0.3) return;
    if (Math.abs(p.x - this.x) < 11 && p.y > this.y - 30 && p.y - 24 < this.y) {
      if (p.vy > 0 && p.py <= this.y - 22) { p.vy = -235; p.y = this.y - 29; E.sfx('thud', 0.3); }
      else { const d = Math.sign(p.x - this.x) || -this.dir; p.vx = d * 150; p.vy = -150; p.on = false; p.hurt = 0.45; p.blink = 1; st.addMeter(-3); E.sfx('thud', 0.45);
        if (!this.said) { this.said = 1; E.say(() => ({ x: this.x, y: this.y - 34 }), ['Go back!', 'Get out of here!', 'Not this way!'][Math.floor(Math.random() * 3)], { auto: 1.2, voice: 250 }); } }
    }
  }
  draw(b, cx) { drawPerson(b, this.kind, 0, 'walk', Math.floor(this.t * 6), this.x - cx, this.y, this.dir < 0); }
}
class Group {
  constructor(x, people, o) { this.x = x; this.people = people; this.leaveDir = -1; Object.assign(this, { cover: null, work: false, line: 'We are with you, Bapu!', value: 14, y: GY }, o || {}); this.st = 'hide'; this.t = 0; }
  near(st) { return this.st === 'hide' && Math.abs(st.p.x - this.x) < 58 && Math.abs(st.p.y - GY) < 40; }
  call(st) { if (this.st !== 'pending') return; this.st = 'cheer'; this.t = 0; E.sfx('good', 0.5); st.addMeter(this.value, this.x, GY - 40); st.called++;
    const lead = this.people[0]; E.say(() => ({ x: this.x + lead.dx, y: this.y - 36 }), this.line, { auto: 1.5, voice: lead.kind.includes('woman') ? 400 : 330 }); }
  update(st, dt) { this.t += dt; if (this.st === 'cheer' && this.t > 1.2) { this.st = 'leave'; this.t = 0; } if (this.st === 'leave' && this.t > (this.door != null ? 3.4 : 1.7)) this.st = 'gone'; }
  draw(b, cx) {
    if (this.st === 'gone') return;
    this.people.forEach((pp, i) => {
      let x = this.x + pp.dx, pose = 'cower', fi = 0, flip = !!pp.flip, a = 1;
      if (this.work) { pose = 'stand'; flip = pp.flip; }
      if (this.st === 'cheer') { pose = 'cheer'; fi = Math.floor(this.t * 4 + i); flip = false; }
      let yy = this.y + (this.work && this.st === 'hide' ? Math.round(Math.sin(E.time * 4 + i) * 0.5) : 0);
      if (this.st === 'leave' && this.door != null) { // go inside, come down the stairs and out of the door
        const t = this.t - i * 0.25; pose = 'walk'; fi = Math.floor(this.t * 7 + i);
        if (t < 0.8) { flip = false; x += Math.max(0, t) * 8; a = 1 - Math.max(0, t) / 0.8; }
        else if (t < 1.4) a = 0;
        else { yy = GY; x = this.door - Math.max(0, t - 1.4) * 40 + i * 4; flip = true; a = Math.min(1, (t - 1.4) * 3) * Math.max(0, 1 - Math.max(0, t - 2.6) / 0.6); }
      } else if (this.st === 'leave') { pose = 'walk'; fi = Math.floor(this.t * 7 + i); x += this.leaveDir * this.t * 42; flip = this.leaveDir < 0; a = Math.max(0, 1 - Math.max(0, this.t - 0.5) / 1.1); }
      drawPerson(b, pp.kind, pp.v, pose, fi, x - cx, yy, flip, a);
    });
  }
  front(b, cx) { if (this.cover && this.st !== 'leave' && this.st !== 'gone') b.drawImage(this.cover, Math.round(this.x - this.cover.width / 2 - cx), GY - this.cover.height + 1); if (this.rail) ART2.drawRailing(b, this.rail.x, this.rail.w, cx); }
}
class Police {
  // Stand firm needs skill: random wait -> lathi goes up -> a brief moment at the top ("!" + glint) -> straight down.
  // Press S only in that moment. Every policeman can also simply be jumped over.
  constructor(x, range, o) { this.x = x; this.x1 = x - (range || 20); this.x2 = x + (range || 20); this.y = GY; this.st = 'patrol'; this.t = Math.random(); this.dir = -1; this.alpha = 1; this.stars = false; this.kind = 'police'; this.slideDir = 1; this.fast = !!(o && o.fast); }
  cfg(st) {
    const c = st.def.firm || {}; const easy = this.easy;
    return { wait: easy ? [0.35, 0.35] : (c.wait || [0.3, 1.3]), up: easy ? 0.7 : (this.fast ? (c.upFast || 0.26) : (c.up || 0.45)), win: easy ? 0.65 : (this.fast ? (c.winFast || 0.3) : (c.win || 0.33)), fake: easy ? 0 : (c.fake || 0) };
  }
  alert(st) { const c = this.cfg(st); this.st = 'alert'; this.t = 0; this.waitT = c.wait[0] + Math.random() * (c.wait[1] - c.wait[0]); }
  update(st, dt) {
    const p = st.p; this.t += dt; const dxp = p.x - this.x; const grounded = p.on && Math.abs(p.y - this.y) < 3; const inReach = p.state === 'play' && grounded && Math.abs(dxp) < 46;
    if (this.st === 'patrol') {
      this.x += this.dir * 14 * dt; if (this.x < this.x1) { this.x = this.x1; this.dir = 1; } if (this.x > this.x2) { this.x = this.x2; this.dir = -1; }
      if (inReach && Math.abs(dxp) > 9) {
        this.dir = Math.sign(dxp);
        if (this.easy == null) { const sv = E.save; this.easy = st.def.id === 'champaran' && this.id === 0 && !(sv.seen && sv.seen.easyCop); }
        this.alert(st); st.firstFirmHint();
      }
    } else if (this.st === 'alert') {
      if (p.state === 'play' && Math.abs(dxp) > 9) this.dir = Math.sign(dxp);
      if (this.t > this.waitT) { const c = this.cfg(st); this.t = 0; this.upT = c.up; if (c.fake && !this.justFaked && Math.random() < c.fake) { this.st = 'fake'; this.justFaked = true; } else { this.st = 'raise'; this.justFaked = false; } }
    } else if (this.st === 'fake' && this.t > 0.75) { this.alert(st); }
    else if (this.st === 'raise' && this.t > this.cfg(st).up) { this.st = 'window'; this.t = 0; E.sfx('select', 0.35); }
    else if (this.st === 'window' && this.t > this.cfg(st).win) { this.st = 'swing'; this.t = 0; E.snd.whoosh(); if (inReach && Math.sign(dxp) === this.dir) st.lathiHit(this); }
    else if (this.st === 'swing' && this.t > 0.55) { this.st = 'patrol'; this.t = 0; }
    else if (this.st === 'dazed') this.slide = Math.min(1, (this.slide || 0) + dt / 0.45);
    else if (this.st === 'leave') { this.dir = 1; this.x += 42 * dt; if (this.t > 1.6) this.fading = true; }
    if (this.fading) { this.alpha = Math.max(0, this.alpha - dt / 0.8); if (this.alpha <= 0) this.st = 'gone'; }
    // bumping into him (like the guards); landing on his head just bounces
    if (['patrol', 'alert', 'fake', 'raise', 'window', 'swing'].includes(this.st) && p.state === 'play' && p.hurt <= 0 && p.blink <= 0.3 && Math.abs(p.x - this.x) < 10 && p.y > this.y - 30 && p.y - 24 < this.y) {
      if (p.vy > 0 && p.py <= this.y - 22) { p.vy = -235; p.y = this.y - 29; E.sfx('thud', 0.3); }
      else { const d = Math.sign(p.x - this.x) || -this.dir; p.vx = d * 150; p.vy = -150; p.on = false; p.hurt = 0.45; p.blink = 1; st.addMeter(-3); E.sfx('thud', 0.45); }
    }
  }
  walkOff() { if (['patrol', 'alert', 'fake', 'raise', 'window', 'swing'].includes(this.st)) { this.st = 'leave'; this.t = 0; this.dir = 1; } }
  pose() {
    const s = this.st, t = this.t;
    if (s === 'patrol' || s === 'leave') return 'walk';
    if (s === 'raise') return t > this.upT * 0.45 ? 'raise' : 'half';
    if (s === 'fake') return t > 0.12 && t < 0.55 ? 'half' : 'stand';
    if (s === 'window' || s === 'stunned') return 'raise';
    if (s === 'swing') return 'give';
    if (s === 'dazed' || s === 'gone') return 'dazed';
    return 'stand';
  }
  get dx() { return this.st === 'dazed' ? (1 - Math.pow(1 - (this.slide || 0), 2)) * 26 * this.slideDir : 0; }
  draw(b, cx) {
    if (this.st === 'gone') return;
    const pose = this.pose(); const x = this.x + this.dx - cx; const flip = this.st === 'dazed' ? this.slideDir > 0 : this.dir < 0;
    if (this.lathiGone && pose === 'dazed') drawPerson(b, 'police', 1, 'dazed', 0, x, this.y, flip, this.alpha);
    else drawPerson(b, this.kind, 0, pose, pose === 'walk' ? Math.floor(this.t * 5) : 0, x, this.y, flip, this.alpha);
    if (this.st === 'window') { // glint + "!" flash only in the exact moment to press S
      b.fillStyle = '#fff6d0'; const gx = Math.round(x - this.dir * 10), gy = this.y - 47; b.fillRect(gx - 2, gy, 5, 1); b.fillRect(gx, gy - 2, 1, 5);
      b.fillStyle = '#f2c14e'; b.fillRect(Math.round(x) - 1, this.y - 58, 3, 7); b.fillRect(Math.round(x) - 1, this.y - 49, 3, 2);
    }
    if (this.stars && this.alpha > 0) { b.globalAlpha = this.alpha; for (let i = 0; i < 3; i++) { const a = E.time * 5 + i * 2.1; b.drawImage(STAR, Math.round(x - 2 + Math.cos(a) * 8), Math.round(this.y - 32 + 7 + Math.sin(a) * 3)); } b.globalAlpha = 1; }
  }
}
let STAR = null, SACK = null, LATHI = null, BUSHC = null, HAYC = null;
class Sack {
  constructor(x, y) { this.x = x; this.y = y; this.st = 'here'; this.t = Math.random() * 3; }
  update(st, dt) { this.t += dt; const p = st.p; if (this.st === 'here' && p.state === 'play' && Math.abs(p.x - this.x) < 11 && p.y > this.y - 12 && p.y - 26 < this.y) { this.st = 'got'; st.sacks++; E.sfx('pick', 0.6); st.addMeter(8, this.x, this.y - 14); st.pop('+1 sack', this.x, this.y - 20); }
    }
  draw(b, cx) { if (this.st !== 'here') return; b.drawImage(SACK, Math.round(this.x - 7 - cx), Math.round(this.y - 13 + (Math.floor(this.t * 2) % 2 ? 0 : -1))); }
}
class Collector {
  constructor(x, sack, trig, v) { this.x = x; this.x0 = x; this.y = GY; this.sack = sack; this.trig = trig; this.st = 'wait'; this.t = 0; this.v = v || 0; }
  update(st, dt) {
    this.t += dt; const p = st.p, s = this.sack;
    if (this.st === 'wait' && p.state === 'play' && (this.x < st.camX + 326 || p.x > this.trig)) { this.st = 'walk'; E.say(() => ({ x: this.x, y: GY - 34 }), ['That grain is for the revenue!', 'Pay the full revenue!', 'Take it to the office!'][this.v % 3], { auto: 1.4, voice: 240 }); }
    if (this.st === 'walk') { if (s.st !== 'here') { this.st = 'leave'; this.t = 0; } else { this.x -= 18 * dt; if (this.x <= s.x + 3) { s.st = 'taken'; this.st = 'carry'; st.lost = (st.lost || 0) + 1; E.sfx('thud', 0.3); st.pop('Sack taken!', this.x, GY - 40); } } }
    if (this.st === 'carry' || this.st === 'leave') { this.x += 26 * dt; if (this.x > this.x0 + 160 || this.alphaOut) { this.alphaOut = (this.alphaOut || 1) - dt; if (this.alphaOut <= 0) { this.st = 'gone'; } } }
  }
  draw(b, cx) {
    if (this.st === 'gone') return; const a = this.alphaOut != null ? Math.max(0, this.alphaOut) : 1;
    const walking = this.st !== 'wait'; const pose = this.st === 'carry' ? 'carry' : walking ? 'walk' : 'stand';
    drawPerson(b, 'collector', this.v, pose, Math.floor(this.t * 6), this.x - cx, this.y, this.st === 'walk' || this.st === 'wait', a);
  }
}
class LadderCollector {
  // leans a ladder on the house wall, climbs up, then walks along the roof towards that roof sack
  constructor(house, sack, v) { this.h = house; this.sack = sack; this.v = v || 0; this.lx = house.x + house.w + 9; this.x = this.lx + 34; this.x0 = this.x; this.y = GY; this.st = 'wait'; this.t = 0; this.ladder = false; this.dir = -1; }
  update(st, dt) {
    this.t += dt; const p = st.p, s = this.sack, top = this.h.top, roofR = this.h.x + this.h.w;
    const lost = s.st !== 'here';
    if (this.st === 'wait' && p.state === 'play' && this.x < st.camX + 460) { this.st = 'walk'; this.t = 0; this.sayLater = 1; }
    else if (this.st === 'walk') { this.x -= 30 * dt; if (this.x <= this.lx + 2) { this.x = this.lx + 2; this.st = 'place'; this.t = 0; } }
    else if (this.st === 'place') { if (this.t > 0.35 && !this.ladder) { this.ladder = true; E.sfx('thud', 0.2); } if (this.t > 0.6) { this.st = 'climb'; this.t = 0; } }
    else if (this.st === 'climb') { this.x = this.lx - 2; this.y = Math.max(top, this.y - 58 * dt); if (this.y <= top) { this.y = top; this.st = lost ? 'down' : 'roof'; this.x = roofR - 4; this.t = 0; } }
    else if (this.st === 'roof') { this.dir = -1; if (lost) { this.st = 'back'; this.t = 0; } else { this.x -= 26 * dt; if (this.x <= s.x + 3) { s.st = 'taken'; st.lost = (st.lost || 0) + 1; E.sfx('thud', 0.3); st.pop('Sack taken!', this.x, top - 40); this.st = 'back'; this.carry = true; this.t = 0; } } }
    else if (this.st === 'back') { this.dir = 1; this.x += 22 * dt; if (this.x >= roofR - 4) { this.st = 'down'; this.t = 0; } }
    else if (this.st === 'down') { this.x = this.lx - 2; this.y = Math.min(GY, this.y + 52 * dt); if (this.y >= GY) { this.st = 'leave'; this.t = 0; } }
    else if (this.st === 'leave') { this.dir = 1; this.x += 26 * dt; if (this.t > 2.2) { this.alphaOut = (this.alphaOut || 1) - dt; if (this.alphaOut <= 0) this.st = 'gone'; } }
    if (this.sayLater && this.lx < st.camX + 300) { this.sayLater = 0; E.say(() => ({ x: this.x, y: this.y - 34 }), ['That grain on the roof is for the revenue!', 'I will get the sack on the roof!'][this.v % 2], { auto: 1.4, voice: 240 }); }
  }
  drawLadder(b, cx) {
    if (!this.ladder) return; const top = this.h.top - 4, x0 = Math.round(this.lx - cx);
    if (x0 < -20 || x0 > E.VW + 20) return;
    for (let y = top; y <= GY; y++) { const k = (y - top) / (GY - top); const xx = Math.round(x0 - 3 + k * 5); b.fillStyle = '#5e3b1c'; b.fillRect(xx, y, 1, 1); b.fillRect(xx + 7, y, 1, 1); b.fillStyle = '#8a5a30'; if ((y - top) % 6 === 3) b.fillRect(xx + 1, y, 6, 1); }
  }
  draw(b, cx) {
    if (this.st === 'gone') return; const a = this.alphaOut != null ? Math.max(0, this.alphaOut) : 1;
    let pose = 'stand', fi = 0;
    if (this.st === 'climb' || this.st === 'down') { pose = 'climb'; fi = Math.floor(this.y / 5); }
    else if (this.st === 'place') pose = 'pull';
    else if (this.st !== 'wait') { pose = this.carry ? 'carry' : 'walk'; fi = Math.floor(this.t * 6); }
    const flip = (this.st === 'climb' || this.st === 'down' || this.st === 'place') ? true : this.dir < 0;
    if (this.carry && pose === 'climb') pose = 'carry';
    drawPerson(b, 'collector', this.v, pose, fi, this.x - cx, Math.round(this.y), flip || this.st === 'wait', a);
  }
}
class Steam {
  constructor(x, period, phase) { this.x = x; this.period = period || 2.6; this.phase = phase || 0; this.wasOn = false; }
  on() { return ((E.time + this.phase) % this.period) < 1.0; }
  update(st, dt) {
    const on = this.on(); if (on && !this.wasOn && Math.abs(this.x - st.camX - 160) < 200) E.snd.hiss(); this.wasOn = on;
    const p = st.p; if (on && p.state === 'play' && Math.abs(p.x - this.x) < 9 && p.y > GY - 64) { p.vy = Math.min(p.vy, -200); p.vx = (p.x < this.x ? -1 : 1) * 95; p.on = false; p.hurt = Math.max(p.hurt, 0.22); }
  }
  draw(b, cx) {
    const ph = (E.time + this.phase) % this.period; if (ph > 1.25) return; const k = ph / 1.0;
    for (let i = 0; i < 16; i++) { const tt = ((i * 0.13 + ph * 1.6) % 1); const y = GY - 4 - tt * 62 * Math.min(1, k * 2.5); const w = 6 + tt * 10; const a = (ph > 1 ? (1.25 - ph) * 4 : 1) * (0.75 - tt * 0.5);
      b.fillStyle = `rgba(236,236,230,${Math.max(0, a)})`; b.fillRect(Math.round(this.x - cx - w / 2 + Math.sin(i * 1.7 + E.time * 3) * 2), Math.round(y), Math.round(w), 4); }
  }
}

// ---------------- the stage ----------------
class Stage {
  constructor(def, idx) { this.def = def; this.idx = idx; this.wide = true; }
  enter() {
    const d = this.def;
    if (!STAR) { STAR = ART.starSprite(); SACK = ART.sackSprite(); LATHI = ART.lathiSprite(); BUSHC = coverBush(); HAYC = coverHay(); }
    if (!STAGE_ART[d.id]) STAGE_ART[d.id] = d.build();
    this.art = STAGE_ART[d.id]; this.W = d.W; this.solids = d.solids();
    this.camX = E.S.M; this.camY = 0; this.actors = []; this.parts = []; this.pops = []; this.meter = 0; this.meterShow = 0; this.called = 0; this.sacks = 0;
    this.hint = null; this.placeT = 0; this.scene = null; this.caption = ''; this.capA = 0; this.worldCam = null; this.result = null; this.controls = false; this.glow = null; this.flyLathi = null; this.prevJump = false; this.runT = 0;
    this.p = { x: d.startX || -14, y: GY, py: GY, vx: 0, vy: 0, on: true, ground: null, face: 1, coy: 0, buf: 0, hold: 0, t: 0, state: 'lock', frame: 'stand', hurt: 0, blink: 0, safe: { x: 40, y: GY }, auto: null, alpha: 1 };
    this.ents = d.entities(this);
    this.groups = this.ents.filter(e => e instanceof Group);
    E.paused = false; E.fx.fade = 1; E.music('level', { vol: 0.45 }); E.setPad(null);
    this.seen = !!(E.save.seen && E.save.seen[d.id]);
    this.unlockBefore = SHOP.ITEMS.filter(it => SHOP.unlocked(it)).map(it => it.id);
    E.run(d.opening(this));
  }
  exit() { E.timeScale = 1; E.paused = false; E.holdMusic(false); }
  // ---- helpers for scripts
  actor(o) { const a = new Actor(o); this.actors.push(a); return a; }
  gHead() { return { x: this.p.x, y: this.p.y - 34 }; }
  walkP(x, speed) { this.p.auto = { x, speed: speed || 60 }; return () => !this.p.auto; }
  play() { this.p.state = 'play'; this.p.frame = 'stand'; this.placeT = 4.5; }
  lock() { const p = this.p; p.state = 'lock'; p.vx = 0; p.auto = null; }
  addMeter(v, x, y) { this.meter = Math.max(0, Math.min(100, this.meter + v)); if (x != null) this.pop((v > 0 ? '+' : '') + v + ' crowd', x, y); }
  pop(text, x, y) { this.pops.push({ text, x, y: Math.max(y, 46), t: 0 }); }
  showHint(text, dur) { this.hint = { text, t: dur || 4 }; }
  cutStart() { this.inCut = true; }
  policeWalkOff() { for (const e of this.ents) if (e instanceof Police) e.walkOff(); }
  cutDone() { this.inCut = false; E.ff = false; }
  skipCut() { E.ff = true; }
  showControls() { this.controls = true; this.controlsT = 0; }
  // ---- story scenes on their own backdrop (council hall, jail, Jallianwala ...)
  setScene(o) { if (o && !this.scene) this.worldCam = this.camX; this.scene = o ? Object.assign({ actors: [], props: [], front: [], smoke: [], sepia: 0, sep: 0, t: 0 }, o) : null; if (o) { const M = E.S.M; this.camX = o.cam != null ? o.cam : Math.max(M, (o.bg.width - 320) / 2); } else if (this.worldCam != null) { this.camX = this.worldCam; } this.caption = ''; return this.scene; }
  sActor(o) { const a = new Actor(o); this.scene.actors.push(a); return a; }
  scenePan(x1, dur) { const sc = this.scene; sc.pan = { x0: this.camX, x1, t: 0, dur }; return () => !sc.pan; }
  setCaption(t) { this.caption = t || ''; }
  // ---- stand firm (every policeman can also be jumped over)
  firstFirmHint() {
    const sv = E.save; sv.seen = sv.seen || {}; if (sv.seen.firmHint) return; sv.seen.firmHint = true; E.writeSave();
    this.showHint(E.touchMode ? 'Tap the shield button the moment the lathi is at the top (watch for "!") - or jump over him!' : 'Press S the moment the lathi is at the top (watch for "!") - or jump over him!', 5.5);
  }
  nearPolice() { const p = this.p; return this.ents.filter(e => e instanceof Police && ['alert', 'fake', 'raise', 'window'].includes(e.st) && Math.abs(e.x - p.x) < 50).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; }
  firmPress() {
    const p = this.p; if (p.state !== 'play' || !p.on) return; const pol = this.nearPolice(); if (!pol) return;
    if (pol.st === 'window') this.firmSuccess(pol); else { pol.st = 'swing'; pol.t = 0; E.snd.whoosh(); this.kneel(pol, 'early'); }
  }
  lathiHit(pol) { this.kneel(pol, 'late'); }
  kneel(pol, early) {
    const p = this.p; p.state = 'kneel'; p.frame = 'kneel'; p.vx = 0; this.addMeter(-4, p.x, p.y - 40); E.sfx('thud', 0.35);
    if (early === 'early') this.showHint(pol.st === 'swing' && pol.justFaked ? 'Too early! He only pretended. Wait for the "!"' : 'Too early! Wait for the "!" at the top.', 2.5);
    else this.showHint(E.touchMode ? 'Too late! Tap the shield the moment you see "!" - or jump over him.' : 'Too late! Press S the moment you see "!" - or jump over him.', 2.5);
    E.run(function* () { yield 0.7; p.frame = 'stand'; p.state = 'play'; p.vx = pol.dir * 110; p.hurt = 0.25; p.blink = 1; }.call(this));
  }
  firmSuccess(pol) {
    const p = this.p; p.state = 'firming'; p.frame = 'firm'; p.vx = 0; p.face = -pol.dir; this.hint = null; pol.st = 'stunned'; pol.t = 0; pol.slideDir = pol.dir; this.pol = pol;
    E.snd.glow(); this.glow = { t: 0 };
    E.run(function* () {
      yield 0.3; E.timeScale = 0.3; yield 0.16; E.timeScale = 1;
      pol.st = 'dazed'; pol.slide = 0; pol.lathiGone = true; E.sfx('lathi', 0.55);
      const fx = pol.x + pol.slideDir * 26; this.flyLathi = { x0: pol.x - pol.dir * 4, y0: pol.y - 30, x1: fx, y1: pol.y - 30, t: 0, dur: 1.05 };
      yield 0.5; p.frame = 'stand'; p.state = 'play'; this.glow = null;
      yield 0.55; this.flyLathi = null; E.sfx('bonk', 0.7); pol.stars = true; this.parts.push(...burst(fx, pol.y - 30, '#f2c14e', 6));
      const sv = E.save; sv.firm = sv.firm || {}; sv.firm[this.def.id + '-' + pol.id] = true; if (pol.easy) { sv.seen = sv.seen || {}; sv.seen.easyCop = true; } E.writeSave();
      this.addMeter(this.def.firmValue || 10, fx, pol.y - 44); E.sfx('good', 0.5); this.pol = null;
      yield 1.0; pol.fading = true;
    }.call(this));
  }
  // ---- falling into a gap / river
  fall() {
    const p = this.p; p.state = 'fall'; p.vx = 0; p.vy = 0; E.holdMusic(true); E.snd.splash();
    this.parts.push(...burst(p.x, GY + 8, '#cfe3ea', 14, -1));
    const from = { x: p.x, y: Math.min(p.y, 200) }, to = { x: p.safe.x, y: p.safe.y };
    E.run(function* () {
      yield 0.35; E.snd.gong(); this.floatGlow = { t: 0 }; p.frame = 'jump';
      let t = 0; const D = 1.9;
      yield (() => { t += 1 / 60; const k = Math.min(1, t / D); const e = k * k * (3 - 2 * k); p.x = from.x + (to.x - from.x) * e; p.y = from.y + (to.y - from.y) * e - Math.sin(k * Math.PI) * 46; p.alpha = 1; return k >= 1; });
      p.x = to.x; p.y = to.y; p.vy = 0; p.on = true; this.floatGlow = null; this.parts.push(...burst(p.x, p.y, '#d9c4a0', 6)); E.sfx('land', 0.25);
      this.addMeter(-4, p.x, p.y - 40); yield 0.25; E.holdMusic(false); p.frame = 'stand'; p.state = 'play';
    }.call(this));
  }
  // ---- update
  update(dt, rdt) {
    const p = this.p, d = this.def;
    if (E.pressed.pause && !this.result && p.state !== 'lock') { this.pause(); return; }
    if (this.controls) { this.controlsT += rdt; if (this.controlsT > 0.5 && (E.pressed.any || E.pressed.tap)) this.controls = false; }
    p.t += dt; p.py = p.y; p.blink = Math.max(0, p.blink - dt);
    if (p.auto) { const a = p.auto, dd = a.x - p.x, s = a.speed * dt; if (Math.abs(dd) <= s) { p.x = a.x; p.auto = null; p.vx = 0; } else { p.x += Math.sign(dd) * s; p.vx = Math.sign(dd) * a.speed; p.face = Math.sign(dd); } }
    if (p.state === 'play') this.control(dt);
    else if (!p.auto && p.state !== 'fall' && p.state !== 'firming') p.vx = 0;
    if (p.state === 'play' && p.y > 196) this.fall();
    // animation
    if (p.state === 'play' || p.state === 'lock') {
      if (!p.on && p.state === 'play') p.frame = 'jump';
      else if (Math.abs(p.vx) > 4) { this.runT += dt * (Math.abs(p.vx) / PHY.RUN) * 14; p.frame = ART.G.RUN[Math.floor(this.runT) % 8]; }
      else if (p.frame !== 'call' || this.callT <= 0) p.frame = p.frameHold || 'stand';
    }
    if (this.callT > 0) { this.callT -= dt; if (this.callT <= 0 && p.frame === 'call') p.frame = 'stand'; }
    if (p.state === 'lock' && !this.scene && !p.held && !p.climbing) { const keep = p.vx; p.vx = 0; p.vy = Math.min(PHY.MAXF, p.vy + PHY.G * dt); this.move(dt); if (p.auto) p.vx = keep; } // never float in the air during scripted moments
    if (p.state === 'wrapped') { p.vx = 0; if (!p.on) { p.vy = Math.min(PHY.MAXF, p.vy + PHY.G * dt); this.move(dt); } }
    for (const e of this.ents) e.update(this, dt);
    for (const a of this.actors) a.update(dt);
    this.capA = this.caption ? Math.min(1, this.capA + dt * 1.5) : Math.max(0, this.capA - dt * 3);
    if (this.scene) { const sc = this.scene; sc.t += dt; for (const a of sc.actors) a.update(dt); if (sc.update) sc.update(dt, sc);
      sc.sep += Math.sign(sc.sepia - sc.sep) * Math.min(Math.abs(sc.sepia - sc.sep), dt * 0.6);
      if (sc.pan) { const q = sc.pan; q.t += dt; const k = Math.min(1, q.t / q.dur), e = k * k * (3 - 2 * k); this.camX = q.x0 + (q.x1 - q.x0) * e; if (k >= 1) sc.pan = null; }
      const M = E.S.M; this.camX = Math.max(M, Math.min(sc.bg.width - 320 - M, this.camX)); }
    // camera
    else {
    // camX = left edge of the middle 320 px; on long phones E.S.M extra px show on each side
    const M = E.S.M, clampC = v => Math.max(M, Math.min(this.W - 320 - M, v));
    const tx = clampC(p.x - 112 + (p.face > 0 ? 0 : -40));
    if (this.camLock == null) this.camX += (tx - this.camX) * Math.min(1, dt * 5); else this.camX += (clampC(this.camLock) - this.camX) * Math.min(1, dt * 3);
    }
    // particles
    for (const q of this.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; } this.parts = this.parts.filter(q => q.t < q.life);
    for (const q of this.pops) q.t += dt; this.pops = this.pops.filter(q => q.t < 1.4);
    if (this.hint && this.hint.t < 900) this.hint.t -= dt; if (this.hint && this.hint.t <= 0) this.hint = null;
    if (this.placeT > 0) this.placeT -= dt;
    if (this.glow) this.glow.t += dt; if (this.floatGlow) this.floatGlow.t += dt; if (this.flyLathi) this.flyLathi.t += dt;
    this.meterShow += (this.meter - this.meterShow) * Math.min(1, dt * 4);
    // pad
    const near = this.groups.some(g => g.near(this));
    const np = this.nearPolice(); E.setPad(this.padSpec(near, np));
    // stage hooks
    if (d.tick) d.tick(this, dt);
    if (p.state === 'play' && !this.ending && p.x > d.endX && d.cleared(this)) { this.ending = true; this.lock(); E.run(d.closing(this)); }
  }
  control(dt) {
    const p = this.p; const L = E.held('left'), R = E.held('right'), jh = E.held('jump'); const jp = jh && !this.prevJump; this.prevJump = jh;
    const RUN = this.runSpeed ? this.runSpeed() : PHY.RUN, JV = this.jumpSpeed ? this.jumpSpeed() : PHY.JUMP;
    let ax = (R ? 1 : 0) - (L ? 1 : 0); if (p.hurt > 0) { p.hurt -= dt; ax = 0; }
    if (this.ctrlHook && this.ctrlHook(dt, ax, jh, jp)) return;
    if (ax) { const acc = (p.on ? PHY.ACC : PHY.AIR) * dt; p.vx += Math.max(-acc, Math.min(acc, ax * RUN - p.vx)); p.face = ax; }
    else if (p.hurt <= 0 && !(p.noDrag > 0 && !p.on)) { const f = (p.on ? 1100 : 260) * dt; p.vx = Math.abs(p.vx) <= f ? 0 : p.vx - Math.sign(p.vx) * f; }
    p.coy = p.on ? 0.1 : p.coy - dt; p.buf = jp ? 0.13 : p.buf - dt;
    if (p.buf > 0 && p.coy > 0) { p.vy = -JV; p.on = false; p.coy = 0; p.buf = 0; p.hold = PHY.HOLDT; E.snd.jump(); }
    if (!jh) p.hold = 0;
    const g = (p.vy < 0 && p.hold > 0) ? PHY.G * PHY.HOLDG : PHY.G; p.hold -= dt;
    p.vy = Math.min(PHY.MAXF, p.vy + g * dt);
    const wasOn = p.on, fallV = p.vy;
    this.move(dt);
    if (p.on && !wasOn && fallV > 150) { this.parts.push(...burst(p.x, p.y, '#cdb48c', 5, 0.4)); E.sfx('land', 0.18); }
    if (p.on && p.ground && !p.ground.belt && !p.ground.vx && !p.ground.rope && p.x > p.ground.x + 14 && p.x < p.ground.x + p.ground.w - 14) p.safe = { x: p.x, y: p.y };
    // call
    if (E.hit('call')) this.callPress();
    if (E.hit('firm')) this.firmPress();
    if (E.hit('swap') && this.swap) this.swap();
  }
  move(dt, body) {
    const p = body || this.p, hw = p.hw || 6, hh = p.hh || 25; const belt = p.on && p.ground && p.ground.belt ? p.ground.belt : 0;
    const carry = p.on && p.ground && p.ground.vx ? p.ground.vx : 0;
    let nx = p.x + (p.vx + belt + carry) * dt; p.blocked = null;
    for (const s of this.solids) { if (s.oneWay || s.off || (s.only && !s.only(p))) continue; if (p.y > s.y + 0.5 && p.y - hh < s.y + s.h && nx + hw > s.x && nx - hw < s.x + s.w) {
      if (s.push && this.pushSolid && this.pushSolid(p, s, nx - p.x, dt)) { if (!(p.y > s.y + 0.5 && p.y - hh < s.y + s.h && nx + hw > s.x && nx - hw < s.x + s.w)) continue; }
      if (nx > p.x) nx = s.x - hw - 0.01; else if (nx < p.x) nx = s.x + s.w + hw + 0.01; p.vx = 0; p.blocked = s; } }
    p.x = Math.max(6, Math.min(this.W - 6, nx));
    const prevY = p.y; let ny = p.y + p.vy * dt; p.on = false; p.ground = null;
    for (const s of this.solids) {
      if (s.off || (s.only && !s.only(p)) || (s.oneWay && p.drop)) continue;
      if (p.x + hw <= s.x || p.x - hw >= s.x + s.w) continue;
      if (p.vy >= 0 && prevY <= s.y + 0.5 && ny >= s.y) { ny = s.y; p.vy = 0; p.on = true; p.ground = s; }
      else if (!s.oneWay && p.vy < 0 && prevY - hh >= s.y + s.h - 0.5 && ny - hh < s.y + s.h) { ny = s.y + s.h + hh; p.vy = 0; }
    }
    p.y = ny;
  }
  drawHero(b, cx, p) { drawGandhi(b, p.x - cx, p.y, p.frame, p.face < 0, false, p.alpha, true); }
  padSpec(near, np) { const p = this.p; return p.state === 'play' || p.state === 'kneel' || p.state === 'firming' || p.state === 'wrapped' ? { firm: !!this.def.firm, call: true, callLit: near && p.state === 'play', firmLit: !!(np && np.st === 'window') } : null; }
  callPress() { const p = this.p; const g2 = this.groups.find(gr => gr.near(this)); p.frame = 'call'; this.callT = 0.7;
    if (g2) { g2.st = 'pending'; E.say(() => this.gHead(), this.def.callLine || 'Come, friends! Do not be afraid.', { auto: 1.1, voice: this.voice || 170 }); E.run(function* () { yield 0.45; g2.call(this); }.call(this)); }
    else E.sfx('select', 0.2); }
  pause() { E.paused = true; E.holdMusic(true); }
  resume() { E.paused = false; E.holdMusic(false); }
  pausedUpdate() { if (E.pressed.pause) this.resume(); }
  // ---- drawing
  draw(b) {
    if (this.scene) { this.drawScene(b); return; }
    const cx = Math.round(this.camX - E.S.M), A = this.art; // cx = world x at the left screen edge
    for (const L of A.layers) { const off = ((Math.floor(cx * L.f) % L.c.width) + L.c.width) % L.c.width; for (let x = -off; x < E.VW; x += L.c.width) b.drawImage(L.c, x, L.y || 0); }
    b.drawImage(A.decor, -cx, 0);
    for (const s of this.solids) if (s.belt) drawBelt(b, s, cx);
    if (this.def.drawMid) this.def.drawMid(this, b, cx);
    for (const e of this.ents) e.draw(b, cx);
    for (const a of this.actors) a.draw(b, cx);
    // glow behind Gandhi
    const p = this.p;
    if (this.glow) drawGlow(b, p.x - cx, p.y - 16, this.glow.t, [255, 232, 160]);
    if (this.floatGlow) drawGlow(b, p.x - cx, p.y - 16, this.floatGlow.t * 0.6 + 0.4, [255, 214, 170], true);
    if (this.drawBehind) this.drawBehind(b, cx);
    if (!(p.blink > 0 && Math.floor(p.blink * 14) % 2)) this.drawHero(b, cx, p);
    for (const e of this.ents) if (e.front) e.front(b, cx);
    if (this.flyLathi) { const f = this.flyLathi; const k = Math.min(1, f.t / f.dur); const x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * 58; b.save(); b.translate(Math.round(x - cx), Math.round(y)); b.rotate(k * 14); b.drawImage(LATHI, -11, -1); b.restore(); }
    for (const q of this.parts) { b.globalAlpha = Math.max(0, 1 - q.t / q.life); b.fillStyle = q.c; b.fillRect(Math.round(q.x - cx), Math.round(q.y), q.s, q.s); } b.globalAlpha = 1;
    if (this.def.drawFront) this.def.drawFront(this, b, cx);
  }
  drawScene(b) {
    const sc = this.scene, cx = Math.round(this.camX - E.S.M);
    b.drawImage(sc.bg, -cx, 0);
    if (sc.under) sc.under(b, cx, sc);
    for (const p of sc.props) if (!p.hide) b.drawImage(p.img, Math.round(p.x - cx), Math.round(p.y));
    const list = sc.actors.slice().sort((a, c) => (a.z || a.y) - (c.z || c.y));
    for (const a of list) a.draw(b, cx);
    for (const p of sc.front) if (!p.hide) b.drawImage(p.img, Math.round(p.x - cx), Math.round(p.y));
    if (sc.over) sc.over(b, cx, sc);
    if (sc.sep > 0.01) sepia(b, sc.sep);
  }
  ui(c) {
    const d = this.def;
    if (d.uiWorld && !this.scene) d.uiWorld(this, c);
    if (this.scene && this.scene.ui) this.scene.ui(c, this);
    if (!this.controls && !this.inCut && !this.scene && E.fx.bars < 0.02) {
      // crowd meter
      c.save(); c.translate(E.S.UX0, 0);
      E.pixBox(c, 18, 16, 360, 86, 'rgba(36,28,22,0.78)', 'rgba(0,0,0,0)', 6);
      drawCrowdIcon(c, 54, 60);
      c.fillStyle = '#1b1512'; c.fillRect(96, 58, 262, 28); c.fillStyle = '#e08a2c'; c.fillRect(100, 62, 254 * this.meterShow / 100, 20); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(100, 62, 254 * this.meterShow / 100, 6);
      E.text(c, 'Crowd', 102, 40, 22, '#f3e6c8', 'left', 700);
      if (d.counter) { E.pixBox(c, 18, 110, 340, 56, 'rgba(36,28,22,0.78)', 'rgba(0,0,0,0)', 6); d.counter.icon(c, 30, 116); E.text(c, d.counter.text(this), 84, 139, 26, '#f3e6c8', 'left', 700); }
      if (d.sackTotal) { E.pixBox(c, 18, 110, 340, 56, 'rgba(36,28,22,0.78)', 'rgba(0,0,0,0)', 6); c.imageSmoothingEnabled = false; c.drawImage(SACK, 32, 116, 42, 39); c.imageSmoothingEnabled = true; E.text(c, `Sacks saved  ${this.sacks} / ${d.sackTotal}`, 84, 139, 26, '#f3e6c8', 'left', 700); }
      c.restore();
      if (this.placeT > 0) { c.globalAlpha = Math.min(1, this.placeT); c.font = `700 30px ${E.FONT}`; const w = c.measureText(d.place).width + 60; E.pixBox(c, 640 - w / 2, 18, w, 56, 'rgba(36,28,22,0.78)', 'rgba(0,0,0,0)', 6); E.text(c, d.place, 640, 48, 30, '#f3e6c8', 'center', 700); c.globalAlpha = 1; }
    }
    // floating pops
    for (const q of this.pops) { c.globalAlpha = Math.max(0, 1 - q.t / 1.4); const x = (q.x - this.camX) * 4, y = q.y * 4 - q.t * 60; c.font = `800 28px ${E.FONT}`; c.lineWidth = 6; c.strokeStyle = '#2e2018'; c.textAlign = 'center'; c.strokeText(q.text, x, y); c.fillStyle = q.text.startsWith('-') ? '#ffb0a0' : '#ffe9a8'; c.fillText(q.text, x, y); } c.globalAlpha = 1;
    // hint
    if (this.hint && !this.controls) { c.font = `600 30px ${E.FONT}`; const w = Math.min(1180, c.measureText(this.hint.text).width + 60); const y = E.touchMode ? 92 : 600; c.globalAlpha = Math.min(1, this.hint.t > 900 ? 1 : this.hint.t);
      E.pixBox(c, 640 - w / 2, y + (E.touchMode ? 70 : 0), w, 60, '#f6efdc', '#2e2018', 5); E.text(c, this.hint.text, 640, y + (E.touchMode ? 70 : 0) + 32, 30, '#2e2018', 'center', 600); c.globalAlpha = 1; }
    if (this.controls) drawControls(c, d);
  }
  ui2(c) {
    // mute + full screen are always on top (also over the black movie bars); pause only while playing
    if (this.capA > 0 && this.caption) { c.globalAlpha = this.capA; c.font = `600 30px ${E.FONT}`; const lines = this.caption.split('\n'); const w = Math.min(1220, Math.max(...lines.map(l => c.measureText(l).width)) + 60), h = 22 + lines.length * 38, y = 172;
      E.pixBox(c, 640 - w / 2, y, w, h, 'rgba(24,18,14,0.88)', 'rgba(0,0,0,0)', 6); lines.forEach((l, i) => E.text(c, l, 640, y + 30 + i * 38, 30, '#f3e6c8', 'center', 600)); c.globalAlpha = 1; }
    const canPause = !this.controls && !this.inCut && E.fx.bars < 0.02 && !this.result;
    E.cornerButtons(c, canPause ? { pause: () => { if (!E.paused) this.pause(); } } : null);
    if (this.inCut && this.seen && !E.ff && !this.result) E.button(c, 'skip', E.S.UX1 - 190, 96, 170, 60, 'Skip ▶▶', () => this.skipCut(), { fill: '#3a3f44', size: 26 });
  }
  fsLost() { if (!this.result && !E.paused && !this.inCut && this.p && this.p.state !== 'lock') this.pause(); }
  overlay(c) {
    if (this.result) drawResult(c, this);
    if (E.paused) {
      c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(-500, -500, 2400, 1800);
      const fs = E.fsAvailable(), top = fs ? 100 : 150;
      E.pixBox(c, 640 - 220, top, 440, fs ? 520 : 420, '#f6efdc', '#2e2018', 6); E.text(c, 'Paused', 640, top + 60, 50, '#2e2018', 'center', 800);
      E.button(c, 'res', 640 - 160, top + 110, 320, 80, 'Resume', () => this.resume(), { size: 34 });
      E.button(c, 'rst', 640 - 160, top + 210, 320, 80, 'Restart', () => { E.paused = false; E.go(makeStage(this.idx)); }, { fill: '#6b5a4a', size: 34 });
      if (fs) E.button(c, 'pfs', 640 - 160, top + 310, 320, 80, E.isFs() ? 'Exit full screen' : 'Full screen', () => E.toggleFs(), { fill: '#4f6a7a', size: 32 });
      E.button(c, 'home', 640 - 160, top + (fs ? 410 : 310), 320, 80, 'Home', () => { E.paused = false; E.go(Title); }, { fill: '#3a3f44', size: 34 });
    }
  }
  get pad() { return true; }
  finish() {
    const s = E.save; s.done = Math.max(s.done, this.idx + 1); s.seen = s.seen || {}; s.seen[this.def.id] = true; if (this.def.id === 'champaran') s.seen.easyCop = true;
    s.best = s.best || {}; const m = Math.round(this.meter); const better = m > (s.best[this.def.id] || 0); if (better) s.best[this.def.id] = m; E.writeSave();
    const fresh = SHOP.ITEMS.filter(it => SHOP.unlocked(it) && !this.unlockBefore.includes(it.id)).map(it => it.name);
    this.result = { t: 0, fresh, better }; E.sfx('good', 0.6); E.setPad(null);
  }
}
function burst(x, y, c, n, up) { const a = []; for (let i = 0; i < n; i++) a.push({ x, y, vx: (Math.random() - 0.5) * 80, vy: -40 - Math.random() * 80 * (up === -1 ? 2 : 1), t: 0, life: 0.5 + Math.random() * 0.4, c, s: Math.random() < 0.4 ? 2 : 1 }); return a; }
function drawGlow(b, x, y, t, rgb, soft) {
  const [r, g, bl] = rgb; const pulse = 0.85 + 0.15 * Math.sin(t * 12);
  for (let i = 4; i >= 1; i--) { const rad = (8 + i * 6) * Math.min(1, t * 3) * pulse; b.fillStyle = `rgba(${r},${g},${bl},${(soft ? 0.09 : 0.13) * (5 - i) * 0.5})`; b.beginPath(); b.arc(Math.round(x), Math.round(y), rad, 0, Math.PI * 2); b.fill(); }
  if (!soft) { b.fillStyle = `rgba(255,248,220,0.8)`; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t * 1.5, rr = 14 + ((t * 30 + i * 7) % 18); b.fillRect(Math.round(x + Math.cos(a) * rr), Math.round(y + Math.sin(a) * rr * 0.9), 1, 1); } }
  else { b.fillStyle = 'rgba(255,240,210,0.7)'; for (let i = 0; i < 6; i++) { const a = i + t * 2; b.fillRect(Math.round(x + Math.cos(a) * 12), Math.round(y + Math.sin(a * 1.3) * 12), 1, 1); } }
}
function drawBelt(b, s, cx) {
  const x = Math.round(s.x - cx), y = s.y, w = s.w;
  if (x > E.VW + 10 || x + w < -10) return;
  b.fillStyle = '#2a2624'; for (const hx of [x + 10, x + w - 12]) b.fillRect(hx, 0, 2, y);
  b.fillStyle = '#1b1918'; b.fillRect(x, y, w, 6); b.fillStyle = '#3d3936'; b.fillRect(x + 2, y + 1, w - 4, 4);
  const off = ((E.time * s.belt) % 8 + 8) % 8; b.fillStyle = '#7a726a'; for (let i = -8; i < w; i += 8) { const xx = x + 2 + i + off; if (xx >= x + 3 && xx < x + w - 4) b.fillRect(Math.round(xx), y + 1, 2, 1); }
  for (const rx of [x + 3, x + w - 3]) { b.fillStyle = '#1b1918'; b.fillRect(rx - 4, y - 1, 8, 8); b.fillStyle = '#6e6862'; b.fillRect(rx - 3, y, 6, 6); b.fillStyle = '#2a2624'; b.fillRect(rx - 1, y + 2, 2, 2); }
}
function drawCrowdIcon(c, x, y) { const cols = ['#e9e2cf', '#d59a4f', '#b45a3f']; [[-18, 4], [18, 4], [0, -2]].forEach(([dx, dy], i) => { c.fillStyle = '#2e2018'; c.beginPath(); c.arc(x + dx, y + dy - 8, 11, 0, 7); c.fill(); c.fillRect(x + dx - 13, y + dy + 2, 26, 16); c.fillStyle = cols[i]; c.beginPath(); c.arc(x + dx, y + dy - 8, 8, 0, 7); c.fill(); c.fillRect(x + dx - 10, y + dy + 5, 20, 12); }); }
function drawControls(c, d) {
  c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(-500, -500, 2400, 1800);
  E.pixBox(c, 640 - 360, 110, 720, 480, '#f6efdc', '#2e2018', 6);
  E.text(c, 'How to play', 640, 165, 46, '#2e2018', 'center', 800);
  const rows = d.controlRows ? d.controlRows(E.touchMode) : E.touchMode ? [['◀  ▶', 'Move'], ['Tap right side', 'Jump (hold for higher)'], ['Shield', 'Stand firm'], ['Talk', 'Call people']]
    : [['←  →', 'Move'], ['Space', 'Jump  (hold for a higher jump)'], ['S', 'Stand firm'], ['C', 'Call people']];
  c.font = `700 30px ${E.FONT}`; const kw = Math.max(...rows.map(r => c.measureText(r[0]).width)) + 40; const kx = 400;
  const sp = rows.length > 4 ? 290 / rows.length : 74; rows.forEach(([k, v], i) => { const y = 232 + i * sp; E.pixBox(c, kx - kw / 2, y - 26, kw, 52, '#3a3f44', '#2e2018', 5); E.text(c, k, kx, y + 2, 28, '#fff', 'center', 700); E.text(c, v, kx + kw / 2 + 26, y + 2, 30, '#2e2018', 'left', 600); });
  E.text(c, E.touchMode ? 'Tap to start' : 'Press any key to start', 640, 555, 30, '#c9772f', 'center', 700);
}
function drawResult(c, st) {
  const d = st.def, lv = d.levelEnd, next = STAGES[st.idx + 1];
  c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(-500, -500, 2400, 1800);
  E.pixBox(c, 640 - 330, 110, 660, 490, '#f6efdc', '#2e2018', 6);
  E.text(c, lv ? lv.title : d.name + ' complete!', 640, 172, 50, '#2e2018', 'center', 800);
  E.text(c, lv ? lv.sub : d.place, 640, 224, 26, '#6b5a4a', 'center', 600);
  E.text(c, 'Crowd', 640, 278, 26, '#2e2018', 'center', 700);
  c.fillStyle = '#2e2018'; c.fillRect(400, 298, 480, 40); c.fillStyle = '#e08a2c'; c.fillRect(406, 304, 468 * st.meter / 100, 28);
  E.text(c, Math.round(st.meter) + '%', 640, 318, 26, '#fff', 'center', 800);
  E.text(c, `Supporters: ${SHOP.supporters()}` + (st.result.better ? '  (new best!)' : ''), 640, 360, 26, '#6b5a4a', 'center', 700);
  let y = 398; if (d.resultLine) { E.text(c, d.resultLine(st), 640, y, 26, '#2e2018', 'center', 700); y += 36; }
  if (!next) E.text(c, d.comingSoon || 'Level 3 · Khilafat & Non-Cooperation is coming soon.', 640, y, 24, '#2e2018', 'center', 600);
  const by = 490;
  if (st.result.fresh.length) { E.pixBox(c, 640 - 320, 612, 640, 60, '#fff4c8', '#2e2018', 5); E.text(c, 'New in the shop: ' + st.result.fresh.join(', '), 640, 644, 26, '#2e2018', 'center', 700); }
  if (next) { E.button(c, 'next', 640 + 100, by, 210, 90, 'Next ▶', () => E.go(makeStage(st.idx + 1)), { size: 38 }); }
  E.button(c, 'again', next ? 640 - 110 : 640 - 100, by, 200, 90, 'Play again', () => E.go(makeStage(st.idx)), { fill: '#6b5a4a', size: 30 });
  E.button(c, 'home', next ? 640 - 310 : 640 + 120, by, 190, 90, 'Home', () => E.go(Title), { fill: next ? '#3a3f44' : '#c9772f', size: 32 });
  if (next && E.pressed.ok && !E.pressed.tap && st.result.t > 0.6) E.go(makeStage(st.idx + 1));
  st.result.t += 1 / 60;
}
// sepia for serious story scenes (k = 0..1)
function sepia(b, k) {
  const W = E.VW, im = b.getImageData(0, 0, W, 180), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], bl = d[i + 2]; const l = r * 0.3 + g * 0.59 + bl * 0.11;
    d[i] = r + ((l * 1.07 + 18) - r) * k; d[i + 1] = g + ((l * 0.9 + 6) - g) * k; d[i + 2] = bl + ((l * 0.68 - 8) - bl) * k; }
  b.putImageData(im, 0, 0);
}

// ---------------- stage builders ----------------
function layerSet(list) { return list.map(([c, f, y]) => ({ c, f, y: y || 0 })); }
const P_ = (kind, v, dx, flip) => ({ kind, v, dx, flip });

const STAGES = [
// ================= CHAMPARAN =================
{
  id: 'champaran', name: 'Champaran', place: 'Champaran, Bihar · 1917', W: 2300, endX: 2140, firm: { wait: [0.3, 1.3], up: 0.45, win: 0.33 }, firmValue: 12, startX: -14,
  segs: [[0, 520], [560, 500], [1104, 496], [1640, 660]],
  solids() { return [...this.segs.map(([x, w]) => ({ x, y: GY, w, h: 40 })), { x: 822, y: 128, w: 44, h: 22 }, { x: 1302, y: 122, w: 36, h: 28 }]; },
  build() {
    const W = this.W, g = ART.pg(W, 180);
    ART.setSeed(3);
    for (const [x, h] of [[40, 150], [300, 120], [700, 140], [1000, 128], [1250, 150], [1560, 118], [1880, 146], [2270, 136]]) ART.tree(g, x, GY, h, ART.TREE_PAL);
    ART.bungalow(g, 2040, GY, 190, 66, null);
    ART.hut(g, 110, GY, 84, 58, ART.HUT_PAL); ART.hut(g, 1700, GY, 70, 54, ART.HUT_PAL); ART.hut(g, 1140, GY, 64, 50, ART.HUT_PAL);
    for (const [a, z] of [[230, 300], [600, 660], [1210, 1240], [1380, 1440], [1790, 1850]]) for (let x = a; x <= z; x += 20) ART.bush(g, x, GY, 9 + (x % 2));
    ART.cart(g, 822); ART.haystack(g, 1298, 44, 30);
    ART.paintGround(g, this.segs.map(([x, w]) => ({ x, w })), 'field', W);
    return { layers: layerSet([[ART.skyLayer(ART.DAY_SKY, [[40, 28, 30], [150, 18, 40], [250, 34, 26]]), 0], [ART.hillsLayer(640), 0.12], [ART.farFields(640, true), 0.35]]), decor: g.done() };
  },
  entities(st) {
    return [new Guard(640, 790), new Guard(1150, 1280), new Guard(1690, 1880),
      new Group(380, [P_('peasant', 1, -9), P_('peasant', 3, 9)], { cover: BUSHC, line: 'We are tired of growing indigo!' }),
      new Group(905, [P_('peasant', 0, -9), P_('woman', 2, 9)], { cover: BUSHC, line: 'We will stand with you, Bapu!' }),
      new Group(1490, [P_('peasant', 2, -9), P_('woman', 1, 9)], { cover: BUSHC, line: 'No more forced indigo!' }),
      new Group(1960, [P_('peasant', 3, -14), P_('woman', 0, 0), P_('peasant', 1, 14)], { cover: BUSHC, line: 'We are not afraid any more!' }),
      ...[new Police(990, 14), new Police(1420, 14), new Police(2030, 10)].map((q, i) => (q.id = i, q))];
  },
  cleared(st) { return st.pol == null; },
  *opening(st) {
    const a1 = st.actor({ kind: 'peasant', v: 0, x: 128, flip: true }), a2 = st.actor({ kind: 'peasant', v: 2, x: 150, flip: true }), a3 = st.actor({ kind: 'woman', v: 1, x: 170, flip: true });
    st.cutStart(); {
      E.bars(true); yield E.fadeTo(0, 1.4); E.banner('Champaran, April 1917');
      yield st.walkP(82, 55); yield 0.5;
      yield E.say(() => a1.head(), 'Bapu! The planters force us to grow indigo on our land.');
      yield E.say(() => a2.head(), 'And they pay us almost nothing for it!');
      yield E.say(() => st.gHead(), 'Then we will resist, without fear and without violence.', { voice: 170 });
      yield E.say(() => st.gHead(), 'Come, let us find the others.', { voice: 170 });
      yield E.bars(false);
    }
    st.cutDone();
    if (!E.save.seen || !E.save.seen.controls) { st.showControls(); yield () => !st.controls; E.save.seen = E.save.seen || {}; E.save.seen.controls = true; E.writeSave(); }
    st.play(); st.showHint(E.touchMode ? 'Move with ◀ ▶. Tap the right side of the screen to jump - hold for higher!' : 'Run with ← →, jump over the planters’ guards!', E.touchMode ? 5 : 4);
    for (const a of [a1, a2, a3]) a.pose = 'cheer';
    yield () => st.p.x > 300; st.showHint(E.touchMode ? 'People are hiding behind the bushes. Tap the talk button to call them!' : 'People are hiding behind the bushes. Press C to call them!', 5);
  },
  *closing(st) {
    st.cutStart(); st.policeWalkOff(); yield E.bars(true); st.camLock = Math.max(0, Math.min(st.W - 320, st.p.x - 200));
    const crowd = []; const kinds = [['peasant', 1], ['woman', 2], ['peasant', 3], ['peasant', 0], ['woman', 0], ['peasant', 2]];
    kinds.forEach(([k, v], i) => { const a = st.actor({ kind: k, v, x: st.camX - 20 - i * 16 }); a.walkTo(st.p.x - 28 - i * 15, 48); crowd.push(a); });
    yield 2.6; crowd.forEach(a => { a.flip = false; a.pose = 'cheer'; });
    st.p.face = -1;
    yield E.say(() => crowd[0].head(), 'Bapu, we are not afraid of the planters any more!');
    yield E.say(() => st.gHead(), 'Truth and non-violence are our strength. This is satyagraha.', { voice: 170 });
    yield E.say(() => st.gHead(), 'Now the farmers of Kheda need us.', { voice: 170 });
    st.addMeter(8); yield E.bars(false); st.cutDone(); st.finish();
  },
},
// ================= KHEDA =================
{
  id: 'kheda', name: 'Kheda', place: 'Kheda, Gujarat · 1917', W: 2500, endX: 2290, firm: false, startX: -14, sackTotal: 10,
  segs: [[0, 1184], [1226, 1274]],
  houses: [ { x: 260, w: 110, top: 84, ver: { x: 220, w: 40, y: 112 } }, { x: 560, w: 130, top: 78, ver: { x: 520, w: 40, y: 112 } }, { x: 900, w: 100, top: 90 },
    { x: 1320, w: 140, top: 80, ver: { x: 1280, w: 40, y: 112 } }, { x: 1700, w: 120, top: 86, ver: { x: 1660, w: 40, y: 114 } }, { x: 2050, w: 110, top: 82, ver: { x: 2010, w: 40, y: 112 } } ],
  solids() {
    const s = this.segs.map(([x, w]) => ({ x, y: GY, w, h: 40 }));
    for (const h of this.houses) { s.push({ x: h.x - 4, y: h.top, w: h.w + 8, h: GY - h.top }); if (h.ver) s.push({ x: h.ver.x - 2, y: h.ver.y, w: h.x - h.ver.x - 2, h: 6, oneWay: true }); }
    s.push({ x: 852, y: 128, w: 44, h: 22 });
    return s;
  },
  build() {
    const W = this.W, g = ART.pg(W, 180); ART.setSeed(8);
    for (const [x, h] of [[120, 140], [470, 126], [760, 150], [1100, 120], [1560, 146], [1940, 130], [2400, 150]]) ART.tree(g, x, GY, h, ART.TREE_PAL);
    for (const h of this.houses) ART.khedaHouse(g, h.x, h.w, h.top, h.ver);
    ART.charpai(g, 420, 26); ART.well(g, 1050); ART.cart(g, 852); ART.charpai(g, 1500, 26); ART.haystack(g, 1890, 40, 26);
    ART.paintGround(g, this.segs.map(([x, w]) => ({ x, w })), 'village', W);
    const far = ART.farFields(640, false);
    return { layers: layerSet([[ART.skyLayer(['#a9c3cf', '#b9ccd3', '#cad6d4', '#dbe0d2', '#e8e4cf'], [[60, 22, 28], [200, 30, 36]]), 0], [ART.hillsLayer(640, ['#b2bcb9', '#a6b1ae', '#9ba7a3'], ['#a3ad97', '#97a38c', '#8c9882']), 0.12], [far, 0.35]]), decor: g.done() };
  },
  entities(st) {
    const H = this.houses; const sacks = [[315, H[0].top], [470, GY], [625, H[1].top], [790, GY], [950, H[2].top], [1110, GY], [1300, 112], [1590, GY], [1760, H[4].top], [2105, H[5].top]].map(([x, y]) => new Sack(x, y));
    st.sackList = sacks;
    return [...sacks, new Collector(540, sacks[1], 380, 0), new Collector(862, sacks[3], 700, 1), new Collector(1668, sacks[7], 1460, 2),
      new LadderCollector(H[1], sacks[2], 0), new LadderCollector(H[4], sacks[8], 1)];
  },
  cleared(st) { return true; },
  tickOld(st) { if (st.p.state === 'play' && st.p.x > this.endX - 20 && st.sacks < this.sackTotal && !st.warned) { st.warned = 4; E.say(() => st.farmers[0].head(), `Bapu, ${this.sackTotal - st.sacks} sacks are still out there!`, { auto: 2 }); } if (st.warned) { st.warned -= 1 / 60; if (st.warned <= 0 && st.p.x < this.endX - 60) st.warned = 0; } },
  *opening(st) {
    st.farmers = [st.actor({ kind: 'peasant', v: 2, x: 2330, flip: true }), st.actor({ kind: 'woman', v: 3, x: 2352, flip: true }), st.actor({ kind: 'peasant', v: 1, x: 2374, flip: true })];
    const a1 = st.actor({ kind: 'peasant', v: 3, x: 120, flip: true }), a2 = st.actor({ kind: 'woman', v: 0, x: 142, flip: true });
    st.cutStart(); {
      E.bars(true); yield E.fadeTo(0, 1.4); E.banner('Kheda, 1917');
      yield st.walkP(78, 55); yield 0.4;
      yield E.say(() => a1.head(), 'Bapu, our crops have failed, and plague has spread.');
      yield E.say(() => a2.head(), 'We cannot pay the revenue this year!');
      yield E.say(() => a1.head(), 'But the officials still want it all.');
      yield E.say(() => st.gHead(), 'Then let us keep your grain safe from the tax collectors.', { voice: 170 });
      yield E.bars(false);
    }
    st.cutDone();
    st.play(); st.showHint(E.touchMode ? 'Collect the 10 grain sacks before the tax collectors do! Hold your tap on the right side to jump onto the roofs.' : 'Collect the 10 grain sacks before the tax collectors do! Hold jump to climb the roofs.', 5.5);
  },
  *closing(st) {
    st.cutStart(); yield E.bars(true); st.camLock = Math.max(0, Math.min(st.W - 320, 2200));
    st.p.face = 1; yield st.walkP(2306, 50); st.p.frame = 'call'; st.callT = 1.6;
    st.pileShow = 0; for (let i = 0; i < st.sacks; i++) { st.pileShow = i + 1; E.sfx('pick', 0.25); yield 0.12; } st.p.frame = 'stand';
    const miss = this.sackTotal - st.sacks;
    if (miss === 0) {
      yield E.say(() => st.gHead(), 'Here is all your grain. It belongs to you.', { voice: 170 });
      for (const f of st.farmers) f.pose = 'cheer';
      yield E.say(() => st.farmers[0].head(), "Every sack is safe! We won't pay this year's revenue!");
    } else {
      yield E.say(() => st.gHead(), st.sacks ? 'Here is the grain we could save.' : 'I could not save your grain this time.', { voice: 170 });
      for (const f of st.farmers) f.pose = 'sad';
      yield E.say(() => st.farmers[1].head(), miss === 1 ? 'One sack is gone with the collectors...' : `${miss} sacks are gone with the collectors...`, { voice: 400 });
      for (const f of st.farmers) f.pose = 'cheer';
      yield E.say(() => st.farmers[0].head(), "But we still won't pay this year's revenue!");
    }
    yield E.say(() => st.farmers[1].head(), 'Relax the revenue collection. Our crops have failed!', { voice: 400 });
    st.addMeter(20); yield E.bars(false); st.cutDone(); st.finish();
  },
  drawMid(st, b, cx) { for (const e of st.ents) if (e instanceof LadderCollector) e.drawLadder(b, cx); if (st.pileShow) for (let i = 0; i < st.pileShow; i++) { const row = i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3; const col = i < 4 ? i : i < 7 ? i - 4 : i < 9 ? i - 7 : 0; b.drawImage(SACK, Math.round(2400 + col * 11 + row * 5.5 - cx), GY - 12 - row * 9); } },
},
// ================= AHMEDABAD =================
{
  id: 'ahmedabad', name: 'Ahmedabad', place: 'Ahmedabad · 1918', levelEnd: { title: 'Level 1 complete!', sub: 'First Satyagrahas: Champaran, Kheda and Ahmedabad' }, W: 2500, endX: 2300, firm: { wait: [0.3, 1.4], up: 0.42, win: 0.33, upFast: 0.26, winFast: 0.3, fake: 0.45 }, firmValue: 9, startX: -14, callLine: 'Come, friends! Let us go to the gate.',
  segs: [[0, 400], [444, 436], [980, 520], [1560, 940]],
  machines: [[250, 40, 24], [760, 40, 24], [1100, 44, 26], [1350, 40, 24], [1720, 44, 26], [2000, 40, 24]],
  solids() {
    const s = this.segs.map(([x, w]) => ({ x, y: GY, w, h: 40 }));
    for (const [x, w, h] of this.machines) s.push({ x, y: GY - h, w, h });
    s.push({ x: 800, y: 110, w: 200, h: 6, oneWay: true, belt: 32 }, { x: 1170, y: 100, w: 150, h: 6, oneWay: true, belt: -24 }, { x: 1488, y: 112, w: 200, h: 6, oneWay: true, belt: 30 });
    return s;
  },
  build() {
    const W = this.W, g = ART.pg(W, 180);
    // iron columns
    for (let x = 140; x < W; x += 230) { ART.R(g, x, 0, 6, GY, '#2d2a29'); ART.R(g, x + 1, 0, 2, GY, '#4a4644'); ART.R(g, x - 3, GY - 8, 12, 8, '#2d2a29'); ART.R(g, x - 3, 0, 12, 6, '#2d2a29'); }
    for (const [x, w, h] of this.machines) ART.machineBlock(g, x, w, h);
    for (const x of [560, 1420, 1900]) ART.steamPipe(g, x);
    ART.millGate(g, 2330);
    ART.paintGround(g, this.segs.map(([x, w]) => ({ x, w })), 'mill', W);
    return { layers: layerSet([[ART.millBack(768), 0.5]]), decor: g.done() };
  },
  entities(st) {
    return [new Steam(560, 2.6, 0), new Steam(1420, 2.4, 0.9), new Steam(1900, 2.2, 1.6),
      new Group(325, [P_('millwoman', 0, -9, true), P_('millwoman', 1, 9, true)], { work: true, line: 'Our wages are too low!', leaveDir: 1 }),
      new Group(650, [P_('worker', 0, -9, true), P_('worker', 1, 9, true)], { work: true, line: 'To the gate!', leaveDir: 1 }),
      new Group(1245, [P_('millwoman', 2, -9, true), P_('worker', 2, 9, true)], { work: true, line: 'We will strike together!', leaveDir: 1 }),
      new Group(1830, [P_('worker', 1, -14, true), P_('millwoman', 0, 0, true), P_('worker', 0, 14, true)], { work: true, line: 'We want fair wages!', leaveDir: 1 }),
      ...[new Police(700, 20), new Police(1300, 16, { fast: true }), new Police(1960, 12), new Police(2140, 16, { fast: true })].map((q, i) => (q.id = i, q))];
  },
  cleared(st) { return st.pol == null; },
  *opening(st) {
    const a1 = st.actor({ kind: 'worker', v: 2, x: 120, flip: true }), a2 = st.actor({ kind: 'millwoman', v: 2, x: 142, flip: true });
    st.cutStart(); {
      E.bars(true); yield E.fadeTo(0, 1.4); E.banner('Ahmedabad, 1918');
      yield st.walkP(78, 55); yield 0.4;
      yield E.say(() => a1.head(), 'Bapu, we work long hours in these cotton mills.');
      yield E.say(() => a2.head(), 'And our wages are too low to live on.', { voice: 400 });
      yield E.say(() => st.gHead(), 'Then let us call every worker to the mill gate.', { voice: 170 });
      yield E.bars(false);
    }
    st.cutDone();
    st.play(); st.showHint(E.touchMode ? 'Call the workers at the machines (talk button). Ride the belts over the pits!' : 'Call the workers at the machines (C). Ride the belts over the pits!', 5.5);
  },
  *closing(st) {
    st.cutStart(); st.policeWalkOff(); yield E.bars(true); st.camLock = Math.max(0, Math.min(st.W - 320, st.p.x - 180)); st.gateOpen = 0;
    const crowd = []; const kinds = [['worker', 0], ['millwoman', 1], ['worker', 2], ['millwoman', 0], ['worker', 1], ['millwoman', 2]];
    kinds.forEach(([k, v], i) => { const a = st.actor({ kind: k, v, x: st.camX - 20 - i * 16 }); a.walkTo(st.p.x - 26 - i * 15, 48); crowd.push(a); });
    yield 2.6; crowd.forEach(a => { a.flip = false; a.pose = 'cheer'; }); st.p.face = -1;
    yield E.say(() => crowd[1].head(), 'Bapu, we will not go back until our wages are raised!', { voice: 400 });
    yield E.say(() => crowd[0].head(), 'We want fair wages!');
    yield E.say(() => st.gHead(), 'Then we strike together, and we stay peaceful.', { voice: 170 });
    st.addMeter(8); yield E.bars(false); st.cutDone(); st.finish();
  },
},
];
