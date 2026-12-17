'use strict';
// ===================== Road to Swaraj - SCREENS (splash, start, levels, prologue) =====================
const SPR = { G: null };
function drawSpr(b, img, x, y, ax, fy, flip, alpha) {
  if (!img) return; if (alpha != null && alpha < 1) { if (alpha <= 0) return; b.globalAlpha = alpha; }
  if (!flip) b.drawImage(img, Math.round(x - ax), Math.round(y - fy));
  else { b.save(); b.translate(Math.round(x) + ax + 1, Math.round(y - fy)); b.scale(-1, 1); b.drawImage(img, 0, 0); b.restore(); }
  b.globalAlpha = 1;
}
// Gandhi helper
function gimg(name, shades) { return ART.G[name + (shades ? '_sh' : '')]; }
function drawGandhi(b, x, y, frame, flip, shades, alpha, dress) { drawSpr(b, dress ? ART.gandhiDressed(frame, E.save.wear, shades) : gimg(frame, shades), x, y, 14, 33, flip, alpha); }
function drawPerson(b, kind, v, pose, fi, x, y, flip, alpha) { drawSpr(b, ART.person(kind, v, pose, fi), x, y, 18, 41, flip, alpha); }

// a simple actor used in cut scenes / prologue
class Actor {
  constructor(o) { Object.assign(this, { x: 0, y: ART.GY, kind: 'peasant', v: 0, pose: 'stand', flip: false, alpha: 1, t: 0, walking: false, gandhi: false, shades: false, bob: 0 }, o); }
  update(dt) { this.t += dt; if (this.moveTo) { const m = this.moveTo; const d = m.x - this.x; const s = m.speed * dt; if (Math.abs(d) <= s) { this.x = m.x; this.moveTo = null; this.walking = false; } else { this.x += Math.sign(d) * s; this.walking = true; this.flip = d < 0 ? !this.faceRev : !!this.faceRev; } } }
  walkTo(x, speed) { this.moveTo = { x, speed: speed || 40 }; return () => !this.moveTo; }
  draw(b, camX) {
    const x = this.x - camX, y = this.y;
    if (this.gandhi) { const f = this.walking ? ART.G.RUN[Math.floor(this.t * 12) % 8] : (this.frame || 'stand'); drawGandhi(b, x, y, f, this.flip, this.shades, this.alpha); }
    else { const pose = this.walking ? (this.pose === 'carry' ? 'carry' : 'walk') : this.pose; const fi = this.walking ? Math.floor(this.t * 7) : (pose === 'cheer' ? Math.floor(this.t * 4) : 0); drawPerson(b, this.kind, this.v, pose, fi, x, y + (this.bob ? Math.round(Math.sin(this.t * 3) * 0.6) : 0), this.flip, this.alpha); }
  }
  head() { return { x: this.x, y: this.y - 34 }; }
}

// ---------------- shop = Gandhi's wardrobe (looks only; items unlock, nothing is spent) ----------------
const SHOP = (() => {
  const TABS = [{ id: 'feet', name: 'Feet' }, { id: 'face', name: 'Face' }, { id: 'body', name: 'Full body' }, { id: 'back', name: 'Back' }];
  const ITEMS = [
    { id: 'shoes', name: 'Leather shoes', tab: 'feet', cost: 60 },
    { id: 'clogs', name: 'Foam clogs', tab: 'feet', cost: 600 },
    { id: 'hightops', name: 'Basketball high-tops', tab: 'feet', cost: 1300 },
    { id: 'shades', name: 'Sunglasses', tab: 'face', cost: 120 },
    { id: 'cap', name: 'Gandhi cap', tab: 'face', cost: 180 },
    { id: 'headband', name: 'Headband', tab: 'face', skill: 'headband', need: ['Level 2: close all 10 shutters', 'without being hit by a scroll'] },
    { id: 'helmet', name: 'Scooter helmet', tab: 'face', cost: 1000 },
    { id: 'suit', name: 'Barrister suit', tab: 'body', cost: 250 },
    { id: 'kathiawadi', name: 'Kathiawadi turban & angarkha', tab: 'body', cost: 450 },
    { id: 'hero', name: 'Superhero suit', tab: 'body', skill: 'finale', need: ['Finish the whole game', '(Finale included)'] },
    { id: 'charkha', name: 'Charkha', tab: 'back', firm: 7 },
    { id: 'umbrella', name: 'Umbrella', tab: 'back', cost: 330 },
    { id: 'bag', name: 'School bag', tab: 'back', skill: 'schoolbag', need: ['Level 3: get every student', 'out of the government school'] },
  ];
  const POLICE = ['champaran-0', 'champaran-1', 'champaran-2', 'ahmedabad-0', 'ahmedabad-1', 'ahmedabad-2', 'ahmedabad-3'];
  const supporters = () => Object.values(E.save.best || {}).reduce((a, b) => a + b, 0);
  const firmCount = () => POLICE.filter(k => E.save.firm && E.save.firm[k]).length;
  const unlocked = it => it.firm ? firmCount() >= it.firm : it.skill ? !!(E.save.skill && E.save.skill[it.skill]) : supporters() >= it.cost;
  const wearing = it => (E.save.wear || {})[it.tab] === it.id;
  function toggle(it) { const w = E.save.wear = E.save.wear || {}; if (wearing(it)) delete w[it.tab]; else w[it.tab] = it.id; E.writeSave(); }
  // older saves stored {head, face, body, feet, back}; move them to the 4 tabs
  (function migrate() {
    const w = E.save.wear; if (!w || !('head' in w || w.feet === 'khadau')) return; const n = {};
    if (w.face === 'shades') n.face = 'shades'; if (w.head === 'cap') n.face = 'cap';
    if (w.head === 'suit' || w.body === 'suit') n.body = 'suit'; if (w.head === 'kathiawadi' || w.body === 'kathiawadi') n.body = 'kathiawadi';
    if (w.back === 'charkha') n.back = 'charkha'; E.save.wear = n; E.writeSave();
  })();
  return { TABS, ITEMS, POLICE, supporters, firmCount, unlocked, wearing, toggle };
})();
const Shop = {
  enter() { if (!ASHRAM) ASHRAM = ART.ashramScene(); E.music('menu'); E.fadeTo(0, 3); E.setPad(null); this.t = 0; this.tryOn = null; this.tab = this.tab || 'feet'; },
  update(dt) { this.t += dt; if (E.pressed.pause) E.go(Title); },
  previewWear() { const w = Object.assign({}, E.save.wear || {}); const it = this.tryOn; if (it && !SHOP.wearing(it)) w[it.tab] = it.id; return w; },
  draw(b) {
    b.drawImage(ASHRAM, -(ASHRAM.width - 320) / 2, 0); b.fillStyle = 'rgba(20,16,14,0.6)'; b.fillRect(-60, 0, 440, 180);
    b.fillStyle = 'rgba(246,239,220,0.12)'; b.fillRect(22, 38, 116, 132);
    const img = ART.gandhiDressed(Math.floor(this.t / 2.5) % 2 ? ART.G.RUN[Math.floor(this.t * 12) % 8] : 'stand', this.previewWear());
    b.drawImage(img, 32, 40, 96, 120);
  },
  ui(c) {
    E.text(c, 'Shop', 640, 56, 58, '#fff4dc', 'center', 800);
    E.button(c, 'back', E.S.UX0 + 24, 18, 140, 64, '◀ Back', () => E.go(Title), { fill: '#3a3f44', size: 28 });
    E.cornerButtons(c);
    E.pixBox(c, 120, 660, 320, 48, 'rgba(36,28,22,0.85)', 'rgba(0,0,0,0)', 5);
    E.text(c, `★ ${SHOP.supporters()} supporters`, 280, 685, 28, '#f2c14e', 'center', 800);
    if (this.tryOn && !SHOP.unlocked(this.tryOn)) E.text(c, 'Preview', 280, 132, 28, '#f2c14e', 'center', 700);
    // tabs
    SHOP.TABS.forEach((tb, i) => { const on = this.tab === tb.id; E.button(c, 'tab' + i, 560 + i * 172, 100, 160, 64, tb.name, () => { this.tab = tb.id; }, { fill: on ? '#c9772f' : '#3a3f44', size: 28 }); });
    const w = E.save.wear || {}; const hideFace = this.tab === 'face' && ['suit', 'kathiawadi', 'hero'].includes(w.body);
    if (hideFace) E.text(c, 'Hidden while the full-body outfit is worn', 900, 186, 22, '#f2c14e', 'center', 700);
    SHOP.ITEMS.filter(it => it.tab === this.tab).forEach((it, i) => {
      const x = 560 + (i % 2) * 344, y = 204 + Math.floor(i / 2) * 224, cw = 328, ch = 208;
      const open = SHOP.unlocked(it), on = SHOP.wearing(it), sel = this.tryOn === it;
      E.pixBox(c, x, y, cw, ch, open ? (on ? '#fff0c4' : '#f6efdc') : '#9a9086', sel ? '#c9772f' : '#2e2018', 6);
      c.font = `800 27px ${E.FONT}`; const lines = []; let line = ''; for (const wd of it.name.split(' ')) { const tt = line ? line + ' ' + wd : wd; if (c.measureText(tt).width > cw - 30 && line) { lines.push(line); line = wd; } else line = tt; } lines.push(line);
      lines.forEach((l, j) => E.text(c, l, x + cw / 2, y + 42 + j * 31 - (lines.length - 1) * 12, 27, '#2e2018', 'center', 800));
      if (open) E.button(c, 'w' + i, x + 50, y + 118, cw - 100, 60, on ? 'Wearing ✓' : 'Wear', () => { SHOP.toggle(it); this.tryOn = null; }, { fill: on ? '#5f7f4a' : '#c9772f', size: 28 });
      else {
        const lab = it.firm ? ['Stand firm against all 7', `Level 1 police (${SHOP.firmCount()}/7)`] : it.need ? it.need : [`🔒 ${it.cost} supporters`];
        lab.forEach((l, j) => E.text(c, l, x + cw / 2, y + 104 + j * 24 - (lab.length - 1) * 10, lab.length > 1 ? 21 : 26, '#2e2018', 'center', 700));
        E.button(c, 't' + i, x + 74, y + 148, cw - 148, 44, sel ? 'Take off' : 'Try on', () => { this.tryOn = sel ? null : it; }, { fill: '#6b5a4a', size: 22 });
      }
    });
  },
};

// ---------------- splash ----------------
const Splash = {
  enter() { this.t = 0; },
  update(dt) { this.t += dt; if (this.t > 2.2 || (this.t > 0.4 && (E.pressed.any || E.pressed.tap))) E.go(Title); },
  ui(c) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#ffffff'; c.fillRect(0, 0, E.S.W, E.S.H);
    const S = E.S; c.setTransform(S.u, 0, 0, S.u, S.uox, S.oy);
    const a = Math.min(1, this.t / 0.4) * Math.min(1, Math.max(0, (2.2 - this.t) / 0.4)); c.globalAlpha = a;
    const cx = 640, cy = 320, r = 110;
    c.fillStyle = '#1e3a5f'; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
    const k = r / 62; c.fillStyle = '#f2b441'; c.beginPath(); c.moveTo(cx - 34 * k, cy + 14 * k); c.arc(cx, cy + 14 * k, 34 * k, Math.PI, 0); c.closePath(); c.fill();
    c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = 5 * k; c.beginPath(); c.moveTo(cx - 44 * k, cy + 18 * k); c.lineTo(cx + 44 * k, cy + 18 * k); c.stroke();
    c.globalAlpha = a * 0.7; c.beginPath(); c.moveTo(cx - 26 * k, cy + 30 * k); c.lineTo(cx + 26 * k, cy + 30 * k); c.stroke(); c.globalAlpha = a;
    E.text(c, 'Teach in Peace', cx, cy + r + 56, 46, '#1e3a5f', 'center', 700);
    c.globalAlpha = 1;
  },
};

// ---------------- start screen ----------------
let ASHRAM = null;
const Title = {
  enter() { if (!ASHRAM) ASHRAM = ART.ashramScene(); this.t = 0; E.music('menu'); E.fadeTo(0, 3); E.setPad(null); this.gx = this.walkIn ? -20 : 246; this.walkIn = false; this.birds = [[-20, 40, 0], [-60, 52, 1.3], [-90, 34, 2.1]]; },
  update(dt) { this.t += dt; if (this.gx < 246) this.gx = Math.min(246, this.gx + dt * 42); for (const b of this.birds) { b[0] += dt * 9; if (b[0] > 380) b[0] = -70; } if (E.pressed.ok && !E.pressed.tap) this.play(); },
  play() { const s = E.save; if (!s.prologue) E.go(Prologue); else if (s.done < STAGES.length) E.go(makeStage(s.done)); else E.go(Levels); },
  draw(b) {
    b.drawImage(ASHRAM, -(ASHRAM.width - 320) / 2, 0);
    // birds
    b.fillStyle = '#3a3040'; for (const [x, y, p] of this.birds) { const w = Math.sin(this.t * 6 + p) > 0 ? 1 : 0; b.fillRect(Math.round(x), Math.round(y), 1, 1); b.fillRect(Math.round(x) - 1, Math.round(y) - w, 1, 1); b.fillRect(Math.round(x) + 1, Math.round(y) - w, 1, 1); b.fillRect(Math.round(x) - 2, Math.round(y) - w, 1, 1); b.fillRect(Math.round(x) + 2, Math.round(y) - w, 1, 1); }
    // river sparkle
    for (let i = 0; i < 8; i++) { const x = 220 + ((i * 37 + Math.floor(this.t * 2) * 13) % 34), y = 120 + (i * 5) % 10; if ((i + Math.floor(this.t * 3)) % 3 === 0) { b.fillStyle = '#fff3cf'; b.fillRect(x, y, 2, 1); } }
    // Gandhi standing, gentle breathing
    drawGandhi(b, this.gx, 150, this.gx < 246 ? ART.G.RUN[Math.floor(this.t * 12) % 8] : 'stand', false, false, 1, true);
  },
  ui(c) {
    // title
    c.save(); c.font = `800 118px ${E.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = '#2e2018'; c.strokeText('Road to Swaraj', 640, 110); c.fillStyle = '#fff4dc'; c.fillText('Road to Swaraj', 640, 110);
    c.restore();
    E.pixBox(c, 640 - 250, 176, 500, 52, 'rgba(46,32,24,0.72)', 'rgba(46,32,24,0.0)', 6);
    E.text(c, 'Class 10  ·  Nationalism in India', 640, 204, 32, '#fff4dc', 'center', 600);
    const first = !E.save.prologue && E.save.done === 0;
    E.button(c, 'play', 640 - 170, 560, 340, 92, first ? 'Play' : 'Continue', () => this.play(), { size: 48 });
    E.button(c, 'levels', 640 + 190, 576, 160, 62, 'Levels', () => E.go(Levels), { fill: '#3a3f44', size: 30 });
    if (E.save.prologue) E.button(c, 'shop', E.S.UX0 + 24, 18, 200, 64, `Shop  ★ ${SHOP.supporters()}`, () => E.go(Shop), { fill: '#3a3f44', size: 28 });
    if (E.save.prologue) E.button(c, 'prologue', 640 - 190 - 160, 576, 160, 62, 'Prologue', () => E.go(Prologue), { fill: '#3a3f44', size: 30 });
    E.cornerButtons(c);
    E.pixBox(c, 640 - 120, 674, 240, 38, 'rgba(46,32,24,0.65)', 'rgba(0,0,0,0)', 4);
    E.text(c, 'Teach in Peace', 640, 694, 24, '#fff4dc', 'center', 600);
  },
};

// ---------------- levels ----------------
const STAGE_NAMES = ['Champaran', 'Kheda', 'Ahmedabad'];
const Levels = {
  enter() { if (!ASHRAM) ASHRAM = ART.ashramScene(); E.music('menu'); E.fadeTo(0, 3); E.setPad(null); },
  update() { if (E.pressed.pause) E.go(Title); },
  draw(b) { b.drawImage(ASHRAM, -(ASHRAM.width - 320) / 2, 0); b.fillStyle = 'rgba(20,16,14,0.62)'; b.fillRect(-60, 0, 440, 180); },
  ui(c) {
    const s = E.save;
    E.text(c, 'Levels', 640, 70, 60, '#fff4dc', 'center', 800);
    E.button(c, 'back', E.S.UX0 + 24, 18, 140, 64, '◀ Back', () => E.go(Title), { fill: '#3a3f44', size: 28 });
    E.cornerButtons(c);
    // prologue
    E.button(c, 'pro', 640 - 210, 118, 420, 60, s.prologue ? 'Prologue: India during WWI' : 'Prologue: India during WWI', () => E.go(Prologue), { fill: '#6b5a4a', size: 26 });
    const cards = [
      { n: 1, name: 'First Satyagrahas', ok: true },
      { n: 2, name: 'Rowlatt Satyagraha', ok: s.prologue && s.done >= 3 },
      { n: 3, name: 'Khilafat & Non-Cooperation', ok: s.prologue && s.done >= 4 },
    ];
    cards.forEach((cd, i) => {
      const x = 70 + i * 390, y = 208, w = 360, h = 430;
      E.pixBox(c, x, y, w, h, cd.ok ? '#f6efdc' : '#8c8378', '#2e2018', 6);
      E.text(c, 'Level ' + cd.n, x + w / 2, y + 48, 40, '#2e2018', 'center', 800);
      E.text(c, cd.name, x + w / 2, y + 96, 27, '#5a4636', 'center', 700);
      if (cd.n === 1) {
        STAGE_NAMES.forEach((nm, j) => {
          const open = s.prologue && s.done >= j; const done = s.done > j;
          E.button(c, 'st' + j, x + 40, y + 150 + j * 90, w - 80, 74, (done ? '✓ ' : '') + nm, () => E.go(makeStage(j)), { disabled: !open, fill: done ? '#5f7f4a' : '#c9772f', size: 30 });
        });
        if (!s.prologue) E.text(c, 'Play the prologue first', x + w / 2, y + 128, 22, '#a0502e', 'center', 700);
      } else if (cd.n === 2 && cd.ok) {
        const done = s.done > 3; E.button(c, 'st3', x + 40, y + 150, w - 80, 74, (done ? '✓ ' : '') + 'Hartal, 1919', () => E.go(makeStage(3)), { fill: done ? '#5f7f4a' : '#c9772f', size: 30 });
        E.text(c, 'Shops, scrolls and', x + w / 2, y + 278, 22, '#5a4636', 'center', 600); E.text(c, 'Jallianwala Bagh', x + w / 2, y + 306, 22, '#5a4636', 'center', 600);
      } else if (cd.n === 3 && cd.ok) {
        ['Unity Run', 'Towns', 'Awadh', 'Gudem Hills', 'Assam'].forEach((nm, j) => { const idx = 4 + j, open = s.done >= idx, done = s.done > idx;
          E.button(c, 'st' + idx, x + 40, y + 120 + j * 60, w - 80, 52, (done ? '✓ ' : '') + nm, () => E.go(makeStage(idx)), { disabled: !open, fill: done ? '#5f7f4a' : '#c9772f', size: 26 }); });
      } else {
        E.text(c, cd.ok ? 'Coming soon' : '🔒 Locked', x + w / 2, y + 250, 34, cd.ok ? '#5a4636' : '#3a332c', 'center', 700);
        if (!cd.ok) E.text(c, 'Finish Level ' + (cd.n - 1) + ' to unlock', x + w / 2, y + 300, 22, '#3a332c', 'center', 600);
      }
    });
  },
};

// ---------------- WWI prologue ----------------
let PRO = null;
function buildPrologueArt() {
  if (PRO) return PRO;
  PRO = { village: ART.villageWide(480, 'grey'), office: ART.officeScene(400), hospital: ART.hospitalScene(420), harbour: ART.harbourScene(480), ship: ART.steamer(), table: ART.tableSprite(), rupee: ART.rupeeBundle(),
    beds: [0, 1, 2, 3, 4].map(i => ART.hospitalBed(null, i)), rifles: ART.rifleStack(), rifle: ART.rifleSprite() };
  return PRO;
}
const Prologue = {
  enter() {
    buildPrologueArt(); this.dateTop = ''; this.dateA = 0; this.camX = 0; this.actors = []; this.props = []; this.bg = null; this.caption = ''; this.capA = 0; this.title = 1; this.showPlay = false; this.ship = null; this.flying = null; this.drops = [];
    E.setPad(null); E.fx.fade = 1; E.music('sad');
    this.canSkip = !!E.save.prologue; E.run(this.script());
  },
  exit() { E.timeScale = 1; },
  *script() {
    const A = o => { const a = new Actor(o); this.actors.push(a); return a; };
    const pan = (x0, x1, dur) => { this.pan = { x0, x1, t: 0, dur }; this.camX = x0; };
    // ---- shot 1: forced recruitment
    this.bg = PRO.village; pan(0, 150, 9);
    this.props.push({ img: PRO.rifles, x: 268, y: 126 });
    const off = A({ kind: 'officer', x: 258, pose: 'stand', flip: true });
    A({ kind: 'sepoy', x: 300, pose: 'stand', flip: true });
    const rq = [0, 1, 2, 3, 4, 5].map(i => A({ kind: 'peasant', v: (i * 3 + 1) % 4, x: 232 - i * 26, pose: 'sad' }));
    this.recruitLoop = { off, rq };
    yield E.fadeTo(0, 1.2); this.caption = 'Men from the villages were forced to join the army.';
    for (let i = 0; i < 3; i++) {
      off.pose = 'give'; this.flying = { rifle: true, x: 250, y: 120, tx: 238, ty: 124, t: 0 }; E.sfx('pick', 0.25); yield 0.7; this.flying = null; off.pose = 'stand';
      const m = rq.shift(); m.kind = 'recruit'; m.pose = 'stand'; yield 0.4; m.walkTo(m.x + 140, 20); m.y = ART.GY + 2;
      for (const r of rq) r.walkTo(r.x + 26, 20); yield 1.5;
    }
    yield 0.8; yield E.fadeTo(1, 1.2); this.actors = []; this.props = []; this.caption = '';
    // ---- shot 2: taxes / war money
    this.bg = PRO.office; pan(0, 80, 8.5);
    this.props.push({ img: PRO.table, x: 200, y: 134 });
    A({ kind: 'clerk', x: 218, pose: 'stand', flip: true }); A({ kind: 'officer', x: 252, pose: 'stand', flip: true });
    const q = [A({ kind: 'peasant', v: 0, x: 176, pose: 'give' }), A({ kind: 'woman', v: 2, x: 148, pose: 'sad' }), A({ kind: 'peasant', v: 2, x: 120, pose: 'sad' }), A({ kind: 'peasant', v: 3, x: 92, pose: 'sad' }), A({ kind: 'woman', v: 1, x: 64, pose: 'sad' }), A({ kind: 'peasant', v: 1, x: 36, pose: 'sad' })];
    this.stack = 0; yield E.fadeTo(0, 1.2); this.caption = 'Taxes were raised to pay for the war.';
    for (let i = 0; i < 4; i++) { this.flying = { x: 190, y: 124, tx: 206 + this.stack * 3, ty: 131 - this.stack * 2, t: 0 }; yield 0.7; this.stack++; this.flying = null; E.sfx('pick', 0.3);
      const f = q.shift(); f.pose = 'sad'; f.walkTo(f.x - 220, 24); f.flip = true; for (const r of q) r.walkTo(r.x + 28, 22); yield 1.3; if (q[0] && i < 3) q[0].pose = 'give'; } // the 4th man pays too; the rest wait sadly
    yield 0.5; yield E.fadeTo(1, 1.2); this.actors = []; this.props = []; this.caption = ''; this.stack = 0;
    // ---- shot 3: influenza
    this.bg = PRO.hospital; pan(0, 100, 8);
    [30, 110, 190, 270, 350].forEach((x, i) => this.props.push({ img: PRO.beds[i], x, y: 132 }));
    const nurse = A({ kind: 'nurse', x: 80, pose: 'stand' }); nurse.walkTo(330, 16);
    yield E.fadeTo(0, 1.2); this.caption = 'Then the influenza epidemic spread across the country.';
    yield 7; yield E.fadeTo(1, 1.4); this.actors = []; this.props = []; this.caption = '';
    // ---- shot 4: the ship arrives
    this.title = 0; this.dateTop = 'January 1915'; this.bg = PRO.harbour; this.pan = null; this.camX = 140;
    this.ship = { x: -240, y: 76 };
    E.music('epic', { loop: false, vol: 0.7 });
    yield E.fadeTo(0, 1.4);
    const sh = this.ship; yield (() => { sh.x += Math.max(6, (104 - sh.x) * 0.9) * (1 / 60); return sh.x >= 103.5; });
    sh.x = 104; yield 0.6;
    const g = A({ gandhi: true, x: sh.x + 176, y: sh.y + 68 }); g.flip = false; yield 0.6;
    yield g.walkTo(sh.x + 200, 30); g.y = ART.GY; g.x = sh.x + 214; yield g.walkTo(372, 34); g.frame = 'stand'; yield 0.5;
    // sunglasses fly in
    this.flying = { shades: true, x: 470, y: 10, tx: g.x + 3, ty: g.y - 22, t: 0, spin: true }; E.snd.whoosh();
    yield 0.75; this.flying = null; g.shades = true; E.fx.flash = 1; E.snd.chime();
    yield 0.35; yield E.say(() => g.head(), "It's Swaraj Time!", { voice: 170 });
    yield g.walkTo(520, 46); yield 0.3;
    E.save.prologue = true; E.writeSave();
    yield E.fadeTo(1, 1.2); this.next();
  },
  update(dt) {
    if (this.pan) { const p = this.pan; p.t += dt; const k = Math.min(1, p.t / p.dur); const e = k * k * (3 - 2 * k); this.camX = p.x0 + (p.x1 - p.x0) * e; }
    if (this.bg) { const M = E.S.M; this.camX = Math.max(M, Math.min(this.bg.width - 320 - M, this.camX)); }
    for (const a of this.actors) a.update(dt);
    if (this.flying) this.flying.t += dt;
    this.capA = this.caption ? Math.min(1, this.capA + dt * 1.5) : Math.max(0, this.capA - dt * 3);
    this.dateA = this.dateTop && E.fx.fade < 0.6 ? Math.min(1, this.dateA + dt * 1.2) : this.dateA;
    if (this.showPlay && (E.pressed.ok && !E.pressed.tap)) this.next();
  },
  next() { E.save.prologue = true; E.writeSave(); Title.walkIn = true; E.go(Title); },
  draw(b) {
    if (!this.bg) return; const cx = Math.round(this.camX);
    b.drawImage(this.bg, -cx, 0);
    if (this.ship) { const s = this.ship; b.drawImage(PRO.ship, Math.round(s.x - cx), s.y); // smoke
      for (let i = 0; i < 10; i++) { const tt = (E.time * 0.6 + i * 0.1) % 1; for (const fx of [85, 129]) { const x = s.x + fx - cx - tt * 40 + Math.sin(i) * 3, y = s.y - tt * 40; b.fillStyle = `rgba(70,70,74,${0.55 * (1 - tt)})`; b.fillRect(Math.round(x), Math.round(y), 5 + Math.round(tt * 8), 4 + Math.round(tt * 5)); } } }
    for (const p of this.props) b.drawImage(p.img, Math.round(p.x - cx), p.y);
    if (this.stack) for (let i = 0; i < this.stack; i++) b.drawImage(PRO.rupee, Math.round(206 + i * 3 - cx), 128 - i * 2);
    const sorted = this.actors.slice().sort((a, c) => a.y - c.y);
    for (const a of sorted) a.draw(b, cx);
    if (this.flying) { const f = this.flying; const k = Math.min(1, f.t / 0.7); const x = f.x + (f.tx - f.x) * k, y = f.y + (f.ty - f.y) * k - Math.sin(k * Math.PI) * 20;
      if (f.rifle) b.drawImage(PRO.rifle, Math.round(x - cx), Math.round(y)); else if (f.shades) { b.save(); b.translate(Math.round(x - cx), Math.round(y)); b.rotate((1 - k) * 8); b.drawImage(ART.G.shades, -6, -2); b.restore(); }
      else b.drawImage(PRO.rupee, Math.round(x - cx), Math.round(y)); }
  },
  get camY() { return 0; },
  ui(c) {
    if (this.title) { c.globalAlpha = this.title; E.pixBox(c, 640 - 260, 22, 520, 70, 'rgba(36,28,22,0.82)', 'rgba(0,0,0,0)', 6); E.text(c, 'India during WWI', 640, 60, 44, '#f3e6c8', 'center', 700); c.globalAlpha = 1; }
    if (this.dateTop && this.dateA > 0) { c.globalAlpha = this.dateA; E.pixBox(c, 640 - 220, 22, 440, 70, 'rgba(36,28,22,0.82)', 'rgba(0,0,0,0)', 6); E.text(c, this.dateTop, 640, 60, 44, '#f3e6c8', 'center', 700); c.globalAlpha = 1; }
    if (this.capA > 0 && this.caption) { c.globalAlpha = this.capA; c.font = `600 32px ${E.FONT}`; const w = c.measureText(this.caption).width + 60; E.pixBox(c, 640 - w / 2, 616, w, 64, 'rgba(36,28,22,0.82)', 'rgba(0,0,0,0)', 6); E.text(c, this.caption, 640, 650, 32, '#f3e6c8', 'center', 600); c.globalAlpha = 1; }
    E.cornerButtons(c);
    if (this.canSkip && !this.showPlay) E.button(c, 'skip', E.S.UX1 - 190, 96, 170, 60, 'Skip ▶▶', () => this.next(), { fill: '#3a3f44', size: 26 });
    if (this.showPlay) {
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, 1280, 720);
      E.text(c, 'Level 1 · First Satyagrahas', 640, 250, 48, '#fff4dc', 'center', 800);
      E.button(c, 'go', 640 - 150, 320, 300, 110, '', () => this.next(), { icon: (cc, x, y) => E.iconPlay(cc, x + 6, y, 70, '#fff8ea') });
    }
  },
};
