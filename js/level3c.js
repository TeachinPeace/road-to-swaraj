'use strict';
// ===================== LEVEL 3 · AWADH, GUDEM HILLS, ASSAM, CHAURI CHAURA =====================
// ---------- shared bits ----------
function ladderCtrl(st, dt, ax, jh, jp) { // climb ladders / ropes: jump (↑) to climb, ↓ to go down
  const p = st.p, lads = st.ladders || []; const at = lads.find(l => l.active() && Math.abs(p.x - l.x) < 6 && p.y > l.y0 - 1 && p.y <= l.y1 + 1);
  if (p.climbing) { if (!at) { p.climbing = false; return false; } p.vx = 0; p.vy = 0; p.x = at.x; p.frame = 'stand'; p.pose = 'climb'; p.poseFi = Math.floor(p.y / 5) % 2;
    if (jh) p.y = Math.max(at.y0, p.y - 50 * dt); else if (E.held('firm')) p.y = Math.min(at.y1, p.y + 50 * dt);
    if (p.y <= at.y0 + 0.01) { p.y = at.y0; if (at.topX) p.x = at.topX; p.climbing = false; p.pose = null; st.move(0.0001); } else if (ax && p.y > at.y1 - 4) { p.climbing = false; p.pose = null; } return true; }
  if (at && jp && p.y > at.y0 + 4) { p.climbing = true; p.x = at.x; return true; }
  return false;
}
class Ladder3 { // a wooden ladder leaning on a wall; a landlord's man may pull it away
  constructor(x, y0, y1) { this.x = x; this.y0 = y0; this.y1 = y1; this.up = true; this.k = 0; }
  update(st, dt) { if (!this.up) this.k = Math.min(1, this.k + dt / 0.5); }
  draw(b, cx) { const x = Math.round(this.x - cx); if (x < -30 || x > E.VW + 30 || this.k >= 1) return; const lean = this.k * 30;
    b.save(); b.translate(x, this.y1); b.rotate(this.k * 1.2); b.fillStyle = '#5c3f29'; const h = this.y1 - this.y0 + 4; b.fillRect(-5, -h, 2, h); b.fillRect(4, -h, 2, h); for (let y = 6; y < h; y += 7) b.fillRect(-4, -y, 9, 1); b.restore(); }
}
class Pole { // a flag pole on a roof: raise the Sabha flag (Awadh) or pull down the British flag (Gudem)
  constructor(x, y, kind) { this.x = x; this.y = y; this.kind = kind; this.k = kind === 'union' ? 1 : 0; this.done = false; }
  update(st, dt) { if (this.anim) { this.k += (this.kind === 'union' ? -dt : dt) / 1.1; if (this.k <= 0 || this.k >= 1) { this.k = Math.max(0, Math.min(1, this.k)); this.anim = false; } } }
  draw(b, cx) { const x = Math.round(this.x - cx); if (x < -30 || x > E.VW + 30) return; b.fillStyle = '#2e2018'; b.fillRect(x - 1, this.y - 40, 3, 40); b.fillStyle = '#8a6a4a'; b.fillRect(x, this.y - 40, 1, 40);
    if (this.kind === 'union' && this.k <= 0 && this.done) { b.fillStyle = '#2e2018'; b.fillRect(x - 8, this.y - 4, 10, 4); return; }
    const fy = Math.round(this.y - 38 + (1 - this.k) * 30), wav = Math.round(Math.sin(E.time * 6) * 1);
    if (this.kind === 'union') { b.fillStyle = '#2e2018'; b.fillRect(x + 1, fy - 1, 16, 11); b.fillStyle = '#2a3a7a'; b.fillRect(x + 2, fy, 14, 9); b.fillStyle = '#f4f0e6'; for (let i = 0; i < 14; i++) { b.fillRect(x + 2 + i, fy + Math.round(i * 9 / 14), 1, 1); b.fillRect(x + 2 + i, fy + 8 - Math.round(i * 9 / 14), 1, 1); } b.fillRect(x + 2, fy + 3, 14, 3); b.fillRect(x + 7, fy, 4, 9); b.fillStyle = '#b8322e'; b.fillRect(x + 2, fy + 4, 14, 1); b.fillRect(x + 8, fy, 2, 9); }
    else { b.fillStyle = '#2e2018'; b.fillRect(x + 1, fy - 1, 15 + wav, 11); b.fillStyle = '#3f7a3a'; b.fillRect(x + 2, fy, 13 + wav, 9); b.fillStyle = '#e8c14e'; b.fillRect(x + 6, fy + 2, 2, 5); b.fillRect(x + 8, fy + 3, 2, 1); b.fillRect(x + 8, fy + 5, 2, 1); b.fillRect(x + 4, fy + 3, 2, 1); b.fillRect(x + 4, fy + 5, 2, 1); } }
}
function hintAt(st, x, key, text, dur) { st.hinted = st.hinted || {}; if (!st.hinted[key] && st.p.x > x) { st.hinted[key] = true; st.showHint(text, dur || 5); } }
function heroBubble(st, text, o) { return E.say(() => st.gHead(), text, Object.assign({ voice: st.voice }, o || {})); }

// ===================== AWADH (play as Baba Ramchandra) =====================
const AWW = 3000;
class DryRope { // clothes-drying rope: land near the middle for a big bounce
  constructor(x0, x1, y) { this.x0 = x0; this.x1 = x1; this.y = y; this.s = { x: x0 + 3, y, w: x1 - x0 - 6, h: 3, oneWay: true, rope: this }; this.sag = 0; }
  update(st, dt) { this.sag *= Math.pow(0.02, dt); }
  draw(b, cx) { const x0 = Math.round(this.x0 - cx), x1 = Math.round(this.x1 - cx); if (x1 < -10 || x0 > E.VW + 10) return;
    for (const x of [x0, x1]) { b.fillStyle = '#2e2018'; b.fillRect(x - 1, this.y - 6, 3, GY - this.y + 6); b.fillStyle = '#8a6a4a'; b.fillRect(x, this.y - 6, 1, GY - this.y + 6); }
    const m = (x0 + x1) / 2, L = (x1 - x0) / 2; for (let x = x0; x <= x1; x++) { const k = 1 - Math.pow((x - m) / L, 2); const y = Math.round(this.y - 4 + k * (2 + this.sag)); b.fillStyle = '#e8e0cc'; b.fillRect(x, y, 1, 1); if ((x - x0) % 9 === 3 && x < x1 - 4) { b.fillStyle = ['#c4584c', '#5a8aa8', '#e9c46a', '#efe8d8'][((x - x0) / 9 | 0) % 4]; b.fillRect(x, y + 1, 5, 7); } }
    b.fillStyle = '#d8b04a'; b.fillRect(Math.round(m) - 1, this.y + 9, 3, 2); }
}
class Tile { // crumbling mud-tile ledge: cracks and falls soon after you step on it
  constructor(x, y, w) { this.s = { x, y, w, h: 4, oneWay: true }; this.x = x; this.y = y; this.st = 'ok'; this.t = 0; }
  update(st, dt) { this.t += dt; const p = st.p, on = p.on && p.ground === this.s;
    if (this.st === 'ok' && on) { this.st = 'crack'; this.t = 0; E.sfx('select', 0.15); }
    if (this.st === 'crack' && this.t > 0.5) { this.st = 'fall'; this.t = 0; this.s.off = true; E.sfx('thud', 0.25); }
    if (this.st === 'fall' && this.t > 3.2) { this.st = 'ok'; this.s.off = false; this.t = 0; } }
  draw(b, cx) { const x = Math.round(this.x - cx); if (x < -30 || x > E.VW + 30) return; let y = this.y, a = 1; const sh = this.st === 'crack' ? Math.round(Math.sin(this.t * 50)) : 0;
    if (this.st === 'fall') { y = this.y + this.t * this.t * 300; a = Math.max(0, 1 - this.t * 1.5); if (a <= 0) return; }
    b.globalAlpha = a; b.fillStyle = '#2e2018'; b.fillRect(x + sh, Math.round(y), this.s.w, 5); for (let i = 0; i < this.s.w - 1; i += 4) { b.fillStyle = (i / 4) % 2 ? '#94503a' : '#a9634a'; b.fillRect(x + 1 + i + sh, Math.round(y) + 1, 3, 3); }
    if (this.st === 'crack') { b.fillStyle = '#2e2018'; b.fillRect(x + 5 + sh, Math.round(y) + 1, 1, 3); b.fillRect(x + this.s.w - 7 + sh, Math.round(y) + 1, 1, 3); } b.globalAlpha = 1; }
}
class LadderMan { // runs to pull the ladder away when Baba Ramchandra comes near
  constructor(ladder, x, trig) { this.l = ladder; this.x = x; this.y = GY; this.trig = trig; this.st = 'wait'; this.t = 0; this.dir = -1; }
  update(st, dt) { this.t += dt; const p = st.p;
    if (this.st === 'wait' && p.x > this.trig) { this.st = 'run'; E.say(() => ({ x: this.x, y: GY - 34 }), 'Pull the ladder away!', { auto: 1.2, voice: 260 }); }
    if (this.st === 'run') { this.x += this.dir * 40 * dt; if (this.x <= this.l.x + 6) { this.x = this.l.x + 6;
      if (p.climbing && Math.abs(p.x - this.l.x) < 7) { this.st = 'stuck'; } else { this.st = 'pulled'; this.l.up = false; E.sfx('thud', 0.4); } } }
    if (this.st === 'stuck' && !(p.climbing && Math.abs(p.x - this.l.x) < 7)) { if (p.y < this.l.y0 + 2) this.st = 'late'; else { this.st = 'pulled'; this.l.up = false; } }
    const pp = st.p; if (pp.state === 'play' && pp.hurt <= 0 && pp.blink <= 0.3 && Math.abs(pp.x - this.x) < 10 && pp.y > GY - 30 && pp.y - 24 < GY) { if (pp.vy > 0 && pp.py <= GY - 22) { pp.vy = -235; pp.y = GY - 29; } else { pp.vx = (Math.sign(pp.x - this.x) || 1) * 150; pp.vy = -150; pp.on = false; pp.hurt = 0.45; pp.blink = 1; st.addMeter(-3); E.sfx('thud', 0.45); } } }
  draw(b, cx) { drawPerson(b, 'lathiman', 1, this.st === 'run' ? 'walk' : this.st === 'pulled' ? 'pull' : 'stand', Math.floor(this.t * 8), this.x - cx, GY, this.dir < 0); }
}
const AWADH = {
  id: 'awadh', name: 'Awadh', place: 'Awadh · 1920-21', W: AWW, endX: 2880, startX: -14, cls: Stage3, firm: false, hero: 'baba', heroH: 27, voice: 150,
  callLine: 'Come, brothers and sisters! Join the Kisan Sabha!',
  counter: { icon(c, x, y) { c.fillStyle = '#2e2018'; c.fillRect(x, y, 42, 38); c.fillStyle = '#8a6a4a'; c.fillRect(x + 6, y + 4, 3, 30); c.fillStyle = '#3f7a3a'; c.fillRect(x + 9, y + 5, 26, 16); c.fillStyle = '#e8c14e'; c.fillRect(x + 18, y + 9, 6, 8); }, text: st => `Sabha branches  ${st.branches} / 300` },
  resultLine: st => `Flags raised: ${st.flags} / 5   ·   Kisan Sabha branches: ${st.branches}`,
  controlRows: touch => touch ? [['◀  ▶', 'Move'], ['Tap right side', 'Jump (hold for higher)'], ['Talk', 'Raise the flag · call people']] : [['←  →', 'Move'], ['Space', 'Jump  (↑ climbs ladders)'], ['C', 'Raise the flag · call people']],
  solids() { return [{ x: 0, y: GY, w: AWW, h: 40 },
    { x: 376, y: 84, w: 98, h: 66 }, { x: 306, y: 118, w: 46, h: 32 }, { x: 352, y: 128, w: 22, h: 22 }, // house 1 + haystack + cart
    { x: 896, y: 86, w: 98, h: 64 }, // house 2
    { x: 1416, y: 88, w: 108, h: 62 }, // house 3
    { x: 1996, y: 80, w: 108, h: 70 }, { x: 2108, y: 124, w: 22, h: 4, oneWay: true }, { x: 2124, y: 104, w: 22, h: 4, oneWay: true }, // house 4 + tree branches
    { x: 2616, y: 64, w: 188, h: 86 }]; },
  build() { const W = this.W; return { layers: layerSet([[ART.skyLayer(['#a9c6d6', '#b6cfdb', '#c6d8dd', '#d9e0d6', '#e6e2cf'], [[60, 20, 28], [230, 14, 36]]), 0], [ART.hillsLayer(640), 0.12], [ART.farFields(640), 0.35]]), decor: ART3.awadhArt(W) }; },
  entities(st) {
    st.flags = 0; st.branches = 0; st.ladders = [];
    st.poles = [[424, 84], [944, 86], [1470, 88], [2050, 80], [2770, 64]].map(([x, y]) => new Pole(x, y, 'sabha'));
    const ropes = [new DryRope(830, 880, 128), new DryRope(2530, 2584, 128)];
    const tiles = [new Tile(1346, 126, 20), new Tile(1372, 108, 18), new Tile(1396, 92, 16), new Tile(2592, 88, 18)];
    const lad4 = new Ladder3(1990, 80, 150), lad5 = new Ladder3(2610, 64, 150);
    st.ladders.push({ x: 1990, y0: 80, y1: 150, topX: 2003, active: () => lad4.up }, { x: 2610, y0: 64, y1: 150, topX: 2623, active: () => lad5.up });
    const lm4 = new LadderMan(lad4, 2190, 1830), lm5 = new LadderMan(lad5, 2700, 2440);
    for (const r of ropes) st.solids.push(r.s); for (const t of tiles) st.solids.push(t.s); st.ropes = ropes;
    const roofMen = [new Guard(2650, 2740, 'lathiman'), new Guard(2690, 2790, 'lathiman')]; roofMen.forEach(g => { g.y = 64; g.t = 1.3; });
    const P2 = (kind, v, dx, flip) => ({ kind, v, dx, flip });
    return [...st.poles, ...ropes, ...tiles, lad4, lad5, lm4, lm5, ...roofMen,
      new Guard(490, 570, 'lathiman'), new Guard(1040, 1120, 'lathiman'), new Guard(1600, 1640, 'lathiman'), new Guard(1730, 1810, 'lathiman'), new Guard(2240, 2320, 'lathiman'), new Guard(2440, 2500, 'lathiman'),
      new Group(660, [P2('peasant', 0, -14), P2('woman', 1, 0), P2('peasant', 2, 14)], { cover: BUSHC, value: 6, line: 'We will join the Sabha!' }),
      new Group(1700 - 30, [P2('barber', 0, -10, true), P2('dhobi', 0, 8, true)], { work: true, value: 6, line: 'No barber or washerman for the landlords!' }),
      new Group(2360, [P2('peasant', 3, -14), P2('woman', 0, 0), P2('elder', 0, 14)], { cover: BUSHC, value: 6, line: 'No more begar!' })];
  },
  ctrl: (st, dt, ax, jh, jp) => ladderCtrl(st, dt, ax, jh, jp),
  cleared: () => true,
  callPress(st) { const p = st.p; const pole = st.poles.find(q => !q.done && Math.abs(p.x - q.x) < 12 && Math.abs(p.y - q.y) < 4);
    if (!pole) return false; pole.done = true; pole.anim = true; p.frame = 'call'; st.callT = 0.8; st.flags++; st.branches += 60; st.addMeter(14, pole.x, pole.y - 40); E.sfx('good', 0.6);
    heroBubble(st, ['Lower the rent!', 'No more begar!', 'The Sabha is here!', 'Peasants, unite!', 'Raise the flag in every village!'][st.flags - 1], { auto: 1.3 }); st.pop('+60 Sabha branches', pole.x, pole.y - 52); },
  tick(st, dt) { const p = st.p;
    for (const r of st.ropes) if (p.on && p.ground === r.s && p.state === 'play') { const mid = (r.x0 + r.x1) / 2, good = Math.abs(p.x - mid) < 8; p.vy = good ? -370 : -230; p.on = false; p.hold = 0; r.sag = 6; E.snd.jump(); if (good) st.parts.push(...burst(p.x, r.y, '#efe8d8', 5)); }
    for (const q of st.poles) if (!q.done && Math.abs(p.x - q.x) < 12 && Math.abs(p.y - q.y) < 4) st.nearPole = q;
    hintAt(st, 220, 'hay', 'Climb the cart and the haystack to reach the roof. Raise the Sabha flag with ' + (E.touchMode ? 'Talk.' : 'C.'), 5);
    hintAt(st, 760, 'rope', 'Bounce on the drying rope! Land near the middle for a big bounce.', 4.5);
    hintAt(st, 1290, 'tiles', 'Careful! These old mud tiles crumble. Keep moving.', 4);
    hintAt(st, 1830, 'ladder', 'Quick! Climb the ladder before he pulls it away. Or use the tree.', 4.5);
    hintAt(st, 2430, 'haveli', 'The talukdar\'s haveli! Use the rope, the tiles or the ladder.', 4);
  },
  pad(st, near) { const p = st.p; if (p.state !== 'play') return null; const q = st.poles.find(q2 => !q2.done && Math.abs(p.x - q2.x) < 12 && Math.abs(p.y - q2.y) < 4); return { call: true, callLit: near || !!q }; },
  *opening(st) {
    st.cutStart(); E.music('sad', { vol: 0.42 }); E.bars(true);
    // (1) morning: rent and begar
    const sc = st.setScene({ bg: L3S.awSlice(st, 'village', 420, false) });
    const ag = st.sActor({ kind: 'agent', x: 250, flip: true }), cl = st.sActor({ kind: 'clerk', x: 270, flip: true }), lm = [0, 1].map(v => st.sActor({ kind: 'lathiman', v, x: 290 + v * 16, flip: true }));
    const fam = [['peasant', 1], ['woman', 2], ['peasant', 0], ['elder', 0], ['woman', 0]].map(([k, v], i) => st.sActor({ kind: k, v, x: 170 - i * 18 }));
    yield E.fadeTo(0, 1.0); E.banner('Awadh, 1920');
    yield E.say(() => ag.head(), 'Rent is higher this year. And tomorrow you all work on the landlord\'s fields, for no pay.', { voice: 280 });
    yield E.say(() => fam[0].head(), 'We paid last year, sahib!', { voice: 320 });
    lm[0].walkTo(196, 40); yield () => !lm[0].moveTo; lm[0].pose = 'give'; fam[0].walkTo(110, 50); fam[1].walkTo(94, 50); fam[0].pose = 'cower'; yield 1.2;
    st.setCaption('Talukdars demanded high rents and begar (work without pay).\nFamilies who could not pay were evicted.'); for (const f of fam) f.pose = 'sad'; yield 4.2; st.setCaption('');
    yield E.fadeTo(1, 1.0);
    // (2) evening under the peepal tree
    st.setScene({ bg: L3S.awSlice(st, 'peepal', 20, true) }); const baba = st.sActor({ kind: 'baba', x: 190, flip: true });
    const pe = [['peasant', 0], ['woman', 1], ['peasant', 2], ['elder', 0], ['woman', 3], ['peasant', 3], ['barber', 0], ['dhobi', 0]].map(([k, v], i) => st.sActor({ kind: k, v, x: 70 + i * 14, pose: 'sit', y: GY + (i % 2) * 2 }));
    yield E.fadeTo(0, 1.0); st.setCaption('Baba Ramchandra, a sanyasi who had been an indentured labourer in Fiji,\nwent from village to village, uniting the peasants.'); yield 4.6; st.setCaption('');
    yield E.say(() => baba.head(), 'Lower the rent! No more begar!', { voice: 150 });
    yield E.say(() => baba.head(), 'And no barber or washerman will serve these landlords!', { voice: 150 });
    for (const a of pe) { a.pose = 'stand'; yield 0.15; } yield 0.6;
    const ne = st.sActor({ kind: 'nehru', x: 330, flip: true }); ne.walkTo(232, 32); yield () => !ne.moveTo; ne.pose = 'sit'; ne.y = GY;
    st.setCaption('Jawaharlal Nehru came to the villages of Awadh\nand listened to the peasants.'); yield 3.8; st.setCaption('');
    yield E.fadeTo(1, 1.0);
    // (3) October 1920: the Oudh Kisan Sabha
    st.scene.front.push({ img: L3S.sabhaBanner(), x: 154, y: 66 }); st.scene.ui = (c, s2) => drawSigns(s2, c, [{ x: 202, y: 75, text: 'OUDH KISAN SABHA', size: 22, col: '#2e2018' }]); for (const a of pe) a.pose = 'cheer';
    yield E.fadeTo(0, 0.8); E.banner('October 1920');
    st.setCaption('The Oudh Kisan Sabha was set up.\nWithin a month, over 300 branches were set up in the villages.'); yield 4.4; st.setCaption('');
    yield E.say(() => baba.head(), 'Let us raise the Sabha\'s flag in every village!', { voice: 150 });
    yield E.fadeTo(1, 0.9); st.setScene(null); E.music('level', { vol: 0.45 }); yield E.fadeTo(0, 0.8);
    st.walkP(60, 50); yield 1.4; yield E.bars(false); st.cutDone(); st.play();
  },
  *closing(st) {
    st.cutStart(); yield E.bars(true); st.lock(); st.walkP(2900, 50); yield 1.5;
    st.addMeter(12); yield E.fadeTo(1, 1.0);
    E.music('sad', { vol: 0.4 });
    st.setScene({ bg: L3S.awSlice(st, 'haveli', 2520, false) });
    const pol = st.scene.front; pol.push({ img: L3S.brokenGate(), x: 140, y: 112 });
    const men = [['peasant', 0], ['peasant', 2], ['peasant', 3], ['elder', 0], ['peasant', 1]].map(([k, v], i) => st.sActor({ kind: k, v, x: 60 + i * 20, pose: i % 2 ? 'carry' : 'fist' }));
    yield E.fadeTo(0, 1.0); E.banner('1921');
    st.setCaption('In 1921 the movement spread. Houses of talukdars and merchants were attacked,\nbazaars were looted and grain hoards were taken over.'); men.forEach((m, i) => m.walkTo(m.x + (i % 2 ? -50 : 40), 34)); yield 5.0; st.setCaption('');
    const ld = st.sActor({ kind: 'member', v: 2, x: 230, flip: true });
    yield E.say(() => ld.head(), 'Gandhiji says no taxes! And the land will be shared among the poor!', { voice: 260 });
    st.setCaption('Local leaders told peasants that Gandhiji had said this.'); yield 3.0; st.setCaption('');
    yield E.fadeTo(1, 1.0);
    if (!ASHRAM) ASHRAM = ART.ashramScene(); st.setScene({ bg: ASHRAM }); const g = st.sActor({ gandhi: true, x: 240 });
    yield E.fadeTo(0, 1.0);
    yield E.say(() => g.head(), 'I never said this.', { voice: 170 });
    yield E.say(() => g.head(), 'Satyagraha means no violence.', { voice: 170 });
    yield E.fadeTo(1, 1.0); st.setScene(null); yield E.fadeTo(0, 0.4);
    yield E.bars(false); st.cutDone(); st.finish();
  },
};
L3S.awSlice = (st, key, x0, evening) => { const k = 'aw_' + key; if (L3S._[k]) return L3S._[k]; const c = ART3.sceneFromStage(STAGE_ART.awadh || st.art, x0, 440);
  if (evening) { const b = c.getContext('2d'); b.fillStyle = 'rgba(255,130,60,0.2)'; b.fillRect(0, 0, c.width, c.height); b.fillStyle = 'rgba(40,20,60,0.18)'; b.fillRect(0, 0, c.width, c.height); } return (L3S._[k] = c); };
L3S.sabhaBanner = () => { if (L3S._.sban) return L3S._.sban; const c = document.createElement('canvas'); c.width = 96; c.height = 20; const b = c.getContext('2d'); b.fillStyle = '#2e2018'; b.fillRect(0, 0, 96, 18); b.fillStyle = '#efe2bf'; b.fillRect(1, 1, 94, 16); b.fillStyle = '#3f7a3a'; b.fillRect(1, 1, 94, 3); b.fillRect(1, 14, 94, 3); b.fillStyle = '#5a3a24'; b.fillRect(0, 17, 2, 3); b.fillRect(94, 17, 2, 3); return (L3S._.sban = c); };
L3S.brokenGate = () => { if (L3S._.bgate) return L3S._.bgate; const c = document.createElement('canvas'); c.width = 40; c.height = 40; const b = c.getContext('2d'); b.fillStyle = '#2e2018'; b.save(); b.translate(4, 38); b.rotate(-0.35); b.fillRect(0, -30, 16, 30); b.fillStyle = '#6b4426'; b.fillRect(1, -29, 14, 28); b.restore(); b.fillStyle = '#2e2018'; b.fillRect(22, 28, 16, 10); b.fillStyle = '#6b4426'; b.fillRect(23, 29, 14, 8); return (L3S._.bgate = c); };

// ===================== GUDEM HILLS (play as Alluri Sitarama Raju) =====================
const GDW = 3800;
const GD_GAPS = [[560, 700], [1262, 1380], [1900, 2080], [2800, 2980]];
class Vine { // grab it in the air, swing with ◀ ▶, jump to let go
  constructor(ax, ay, len) { this.ax = ax; this.ay = ay; this.len = len; this.ang = 0; this.w = 0; this.t = Math.random() * 6; }
  update(st, dt) { this.t += dt; if (st.p.vine !== this) { this.w += -9 * Math.sin(this.ang) * dt; this.w *= Math.pow(0.4, dt); this.ang += this.w * dt; } }
  tip(L) { L = L || this.len; return { x: this.ax + Math.sin(this.ang) * L, y: this.ay + Math.cos(this.ang) * L }; }
  draw(b, cx) { const x0 = this.ax - cx; if (x0 < -100 || x0 > E.VW + 100) return; for (let i = 0; i <= this.len; i += 1) { const x = Math.round(x0 + Math.sin(this.ang) * i + Math.sin(i * 0.3 + this.t) * 0.4), y = Math.round(this.ay + Math.cos(this.ang) * i); b.fillStyle = i % 9 < 2 ? '#3e5a2a' : '#5a4a2a'; b.fillRect(x, y, 2, 1); if (i % 11 === 5) { b.fillStyle = '#4a7a3a'; b.fillRect(x + 2, y, 3, 2); } }
    b.fillStyle = '#2a4028'; b.fillRect(Math.round(x0) - 12, this.ay - 4, 26, 5); }
}
class Log { // floating log in a river, drifting back and forth
  constructor(x0, x1, w, ph) { this.x0 = x0; this.x1 = x1; this.s = { x: x0, y: 146, w: w || 30, h: 4, oneWay: true }; this.t = ph || 0; }
  update(st, dt) { this.t += dt; const span = this.x1 - this.x0 - this.s.w, nx = this.x0 + span * (0.5 - 0.5 * Math.cos(this.t * 0.55)); this.s.vx = (nx - this.s.x) / Math.max(dt, 1e-4); this.s.x = nx; }
  draw(b, cx) { const x = Math.round(this.s.x - cx); if (x < -40 || x > E.VW + 40) return; b.fillStyle = '#2e2018'; b.fillRect(x, this.s.y - 1, this.s.w, 7); b.fillStyle = '#6b4a2e'; b.fillRect(x + 1, this.s.y, this.s.w - 2, 5); b.fillStyle = '#8a6a44'; b.fillRect(x + 1, this.s.y, this.s.w - 2, 1); b.fillStyle = '#c4a46a'; b.fillRect(x + this.s.w - 3, this.s.y + 1, 2, 3); }
}
class Arrow { constructor(x, y, dir) { this.x = x; this.y = y; this.dir = dir; this.t = 0; this.dead = false; }
  update(st, dt) { if (this.dead) return; this.t += dt; this.x += this.dir * 230 * dt; if (this.t > 1.2) this.dead = true;
    for (const s of st.solids) if (!s.oneWay && !s.off && this.x > s.x && this.x < s.x + s.w && this.y > s.y && this.y < s.y + s.h) { this.dead = true; return; }
    for (const e of st.ents) if (e instanceof HillCop && e.alive() && Math.abs(e.x - this.x) < 7 && this.y > e.y - 30 && this.y < e.y) { e.hit(st, this.dir); this.dead = true; return; } }
  draw(b, cx) { if (this.dead) return; const x = Math.round(this.x - cx); b.fillStyle = '#6b4426'; b.fillRect(x - 6, Math.round(this.y), 10, 1); b.fillStyle = '#d8d8d4'; b.fillRect(this.dir > 0 ? x + 4 : x - 8, Math.round(this.y) - 1, 2, 3); b.fillStyle = '#c4582c'; b.fillRect(this.dir > 0 ? x - 7 : x + 4, Math.round(this.y) - 1, 2, 3); }
}
class Bullet { constructor(x, y, dir) { this.x = x; this.y = y; this.dir = dir; this.t = 0; this.dead = false; }
  update(st, dt) { if (this.dead) return; this.t += dt; this.x += this.dir * 150 * dt; if (this.t > 2.4) this.dead = true;
    for (const s of st.solids) if (!s.oneWay && !s.off && this.x > s.x && this.x < s.x + s.w && this.y > s.y && this.y < s.y + s.h) { this.dead = true; st.parts.push(...burst(this.x, this.y, '#cfc8b8', 3)); return; }
    const p = st.p; if (p.state === 'play' && p.hurt <= 0 && p.blink <= 0.3 && Math.abs(p.x - this.x) < 6 && this.y > p.y - p.hh && this.y < p.y) { this.dead = true; p.vx = this.dir * 140; p.vy = -140; p.on = false; p.hurt = 0.45; p.blink = 1.1; p.vine = null; st.addMeter(-3, p.x, p.y - 40); E.sfx('thud', 0.5); } }
  draw(b, cx) { if (this.dead) return; b.fillStyle = '#2e2018'; b.fillRect(Math.round(this.x - cx) - 1, Math.round(this.y), 3, 1); }
}
class HillCop { // British police in the hills: lathi men walk; riflemen aim (warning flash) and fire straight
  constructor(x, o) { o = o || {}; this.x = x; this.x1 = x - (o.range || 30); this.x2 = x + (o.range || 30); this.y = o.y || GY; this.rifle = !!o.rifle; this.dir = -1; this.t = Math.random(); this.st = o.hidden ? 'hidden' : 'walk'; this.alpha = 1; this.cool = 1 + Math.random(); this.door = o.door; }
  alive() { return ['walk', 'aim', 'stand', 'out'].includes(this.st); }
  hit(st, dir) { this.st = 'down'; this.t = 0; this.slideDir = dir; E.sfx('bonk', 0.5); st.addMeter(2, this.x, this.y - 40); st.copsDown = (st.copsDown || 0) + 1; }
  update(st, dt) { this.t += dt; const p = st.p;
    if (this.st === 'hidden') { if (p.x > this.door - 150) { this.st = 'out'; this.t = 0; this.x = this.door; this.alpha = 0; } return; }
    if (this.st === 'out') { this.alpha = Math.min(1, this.t * 2.5); this.x += (this.rifle ? -14 : -22) * dt; if (this.t > 1.0) { this.st = this.rifle ? 'stand' : 'walk'; this.x1 = this.x - 30; this.x2 = this.x + 30; } return; }
    if (this.st === 'down') { this.alpha = Math.max(0, 1 - Math.max(0, this.t - 0.9) * 1.4); if (this.alpha <= 0) this.st = 'gone'; return; }
    if (this.st === 'gone') return;
    const dx = p.x - this.x, close = Math.abs(dx) < 140 && Math.abs(p.y - this.y) < 70;
    if (this.rifle) {
      if (close) this.dir = Math.sign(dx) || this.dir;
      if (this.st === 'walk' || this.st === 'stand') { this.st = 'stand'; this.cool -= dt; if (close && this.cool <= 0 && p.state === 'play') { this.st = 'aim'; this.t = 0; } }
      else if (this.st === 'aim' && this.t > 0.6) { st.ents.push(new Bullet(this.x + this.dir * 12, this.y - 19, this.dir)); E.snd.gunshot(0, 0.3); this.st = 'stand'; this.cool = 1.9 + Math.random() * 0.9; st.parts.push(...burst(this.x + this.dir * 14, this.y - 19, '#e6e2da', 3)); }
    } else {
      this.x += this.dir * 22 * dt; if (this.x > this.x2) { this.x = this.x2; this.dir = -1; } if (this.x < this.x1) { this.x = this.x1; this.dir = 1; }
      if (p.state === 'play' && p.hurt <= 0 && p.blink <= 0.3 && Math.abs(p.x - this.x) < 10 && p.y > this.y - 30 && p.y - 24 < this.y) {
        if (p.vy > 0 && p.py <= this.y - 22) { p.vy = -235; p.y = this.y - 29; E.sfx('thud', 0.3); }
        else { p.vx = (Math.sign(p.x - this.x) || -this.dir) * 150; p.vy = -150; p.on = false; p.hurt = 0.45; p.blink = 1; st.addMeter(-3); E.sfx('thud', 0.45); } } }
  }
  draw(b, cx) { if (this.st === 'hidden' || this.st === 'gone') return; const x = this.x - cx; if (x < -40 || x > E.VW + 40) return;
    if (this.st === 'down') { const k = Math.min(1, this.t / 0.35); drawPerson(b, 'britcop', this.rifle ? 1 : 0, 'dazed', 0, x + this.slideDir * k * 10, this.y, this.slideDir > 0, this.alpha); return; }
    const pose = this.st === 'aim' ? 'aim' : this.st === 'walk' || this.st === 'out' ? 'walk' : 'stand';
    drawPerson(b, 'britcop', this.rifle ? 1 : 0, pose, Math.floor(this.t * 6), x, this.y, this.dir < 0, this.alpha);
    if (this.st === 'aim') { const fl = Math.floor(this.t * 10) % 2; b.fillStyle = '#f2c14e'; b.fillRect(Math.round(x) - 1, this.y - 46, 3, 7); b.fillRect(Math.round(x) - 1, this.y - 37, 3, 2); if (fl) { b.fillStyle = '#fff6d0'; b.fillRect(Math.round(x + this.dir * 14), this.y - 20, 2, 2); } } }
}
const GUDEM = {
  id: 'gudem', name: 'Gudem Hills', place: 'Gudem Hills, Andhra Pradesh · early 1920s', W: GDW, endX: 3690, startX: -14, cls: Stage3, firm: true, hero: 'raju', heroH: 27, voice: 160,
  callLine: 'Come down, my people! Join us!',
  counter: { icon(c, x, y) { c.fillStyle = '#2e2018'; c.fillRect(x, y, 42, 38); c.fillStyle = '#2a3a7a'; c.fillRect(x + 4, y + 6, 34, 22); c.fillStyle = '#f4f0e6'; c.fillRect(x + 4, y + 14, 34, 6); c.fillRect(x + 18, y + 6, 6, 22); c.fillStyle = '#b8322e'; c.fillRect(x + 4, y + 16, 34, 2); c.fillRect(x + 20, y + 6, 2, 22); }, text: st => `Police stations  ${st.stations} / 3` },
  resultLine: st => `Police stations: ${st.stations} / 3   ·   Police stopped: ${st.copsDown || 0}`,
  controlRows: touch => touch ? [['◀  ▶', 'Move'], ['Tap right side', 'Jump · let go of a vine'], ['Bow', 'Shoot an arrow'], ['Talk', 'Pull down the flag · call people']]
    : [['←  →', 'Move'], ['Space', 'Jump · let go of a vine'], ['S', 'Shoot an arrow'], ['C', 'Pull down the flag · call people']],
  signs: [[479, 72], [1603, 64], [2703, 66]].map(([x, top]) => ({ x, y: top + 15.5, text: 'FOREST CLOSED', size: 15, col: '#2e2018' })).concat([[1115, 82], [2320, 76], [3490, 70]].map(([x, y]) => ({ x, y: y + 10, text: 'POLICE STATION', size: 14 }))),
  solids() { const s = []; let x = 0; for (const [a, b] of GD_GAPS) { s.push({ x, y: GY, w: a - x, h: 40 }); x = b; } s.push({ x, y: GY, w: GDW - x, h: 40 });
    s.push({ x: 446, y: 126, w: 28, h: 24, cover: true }, { x: 474, y: 72, w: 10, h: 78 }, // rock + fence 1
      { x: 800, y: 130, w: 20, h: 20, cover: true }, { x: 1033, y: 124, w: 26, h: 26 }, { x: 1060, y: 82, w: 110, h: 68 }, // rock, station 1
      { x: 1530, y: 128, w: 22, h: 22, cover: true }, { x: 1556, y: 100, w: 24, h: 4, oneWay: true }, { x: 1598, y: 64, w: 10, h: 86 }, // fence 2 with rock + branch
      { x: 1760, y: 132, w: 18, h: 18, cover: true }, { x: 2236, y: 128, w: 22, h: 22 }, { x: 2260, y: 76, w: 120, h: 74 }, // station 2
      { x: 2490, y: 130, w: 20, h: 20, cover: true }, { x: 2650, y: 126, w: 30, h: 24 }, { x: 2672, y: 104, w: 20, h: 46 }, { x: 2698, y: 66, w: 10, h: 84 }, // fence 3 + log pile
      { x: 3120, y: 128, w: 22, h: 22, cover: true }, { x: 3330, y: 126, w: 24, h: 24 }, { x: 3364, y: 102, w: 22, h: 4, oneWay: true }, { x: 3420, y: 70, w: 140, h: 80 });
    return s; },
  build() { const W = this.W; const decor = ART3.gudemArt(W, GD_GAPS); const g = decor.getContext('2d');
    // rocks, fences, log pile, branches drawn onto the decor
    const pg = ART.pg(W, 180); for (const [x, w, h] of [[446, 28, 24], [800, 20, 20], [1033, 26, 26], [1530, 22, 22], [1760, 18, 18], [2236, 22, 22], [2490, 20, 20], [3120, 22, 22], [3330, 24, 24]]) ART3.rock(pg, x, w, h);
    const rk = pg.done(); g.drawImage(rk, 0, 0);
    for (const [x, top] of [[474, 72], [1598, 64], [2698, 66]]) { for (let i = 0; i < 10; i += 3) { g.fillStyle = '#2e2018'; g.fillRect(x + i, top, 3, 150 - top); g.fillStyle = i % 2 ? '#7a5a34' : '#8a6a44'; g.fillRect(x + i + 1, top + 1, 1, 149 - top); } g.fillStyle = '#5a4026'; g.fillRect(x - 3, top + 14, 16, 2); g.fillRect(x - 3, top + 44, 16, 2);
      g.fillStyle = '#2e2018'; g.fillRect(x - 22, top + 10, 54, 11); g.fillStyle = '#efe6cc'; g.fillRect(x - 21, top + 11, 52, 9); }
    for (const [x, y, w] of [[1556, 100, 24], [3364, 102, 22]]) { g.fillStyle = '#3a2a1a'; g.fillRect(x, y, w, 3); g.fillRect(x + w - 2, y, 3, 150 - y); g.fillStyle = '#5a4026'; g.fillRect(x, y, w, 1); }
    g.fillStyle = '#2e2018'; g.fillRect(2650, 126, 42, 24); for (let j = 0; j < 4; j++) { g.fillStyle = '#6b4a2e'; g.fillRect(2651, 127 + j * 6, 28, 5); } for (let j = 0; j < 7; j++) { g.fillStyle = '#7a5a3a'; g.fillRect(2673, 105 + j * 6, 18, 5); }
    return { layers: layerSet([[ART.skyLayer(['#9fb8b0', '#adc2b8', '#bccdc0', '#cbd6c8', '#d8dccd'], [[80, 26, 30], [240, 18, 40]]), 0], [ART.hillsLayer(640, ['#7f9890', '#73897f', '#687e74'], ['#5e766a', '#55695e', '#4b5f54']), 0.12], [ART3.jungleFar(640), 0.35]]), decor };
  },
  entities(st) {
    st.stations = 0; st.lastShot = 0;
    st.vines = [new Vine(1306, 28, 82), new Vine(2214, 18, 72), new Vine(2890, 22, 80), new Vine(3396, 14, 64)];
    st.poles = [[1115, 82], [2320, 76], [3490, 70]].map(([x, y]) => new Pole(x, y, 'union'));
    const logs = [new Log(560, 700, 32, 0), new Log(1900, 2080, 30, 0), new Log(1900, 2080, 30, 2.8), new Log(2800, 2980, 34, 1.2)];
    for (const l of logs) st.solids.push(l.s); st.logs = logs;
    const P2 = (kind, v, dx, flip) => ({ kind, v, dx, flip });
    const cops = [new HillCop(360, { range: 34 }), new HillCop(860, { rifle: true }), new HillCop(1115, { hidden: true, door: 1115 }), new HillCop(1115, { hidden: true, door: 1135, rifle: true }),
      new HillCop(1690, { rifle: true }), new HillCop(1800, { range: 40 }), new HillCop(2320, { hidden: true, door: 2300 }), new HillCop(2320, { hidden: true, door: 2330, rifle: true }), new HillCop(2440, { range: 30 }),
      new HillCop(3180, { rifle: true }), new HillCop(3200, { range: 40 }), new HillCop(3490, { hidden: true, door: 3470 }), new HillCop(3490, { hidden: true, door: 3500, rifle: true }), new HillCop(3600, { range: 40 })];
    return [...st.poles, ...logs, ...st.vines, ...cops,
      new Group(230, [P2('hillman', 0, -12), P2('hillwoman', 0, 2), P2('hillman', 1, 16)], { cover: BUSHC, value: 8, line: 'We will fight the forest laws!' }),
      new Group(1480, [P2('hillwoman', 1, -12), P2('hillman', 2, 4)], { cover: BUSHC, value: 8, line: 'Raju has come! We are with you!' }),
      new Group(2580, [P2('hillman', 1, -12), P2('hillwoman', 0, 2), P2('hillman', 0, 16)], { cover: BUSHC, value: 8, line: 'No more begar on their roads!' })];
  },
  cleared: () => true,
  // vines + bow
  ctrl(st, dt, ax, jh, jp) { const p = st.p;
    if (p.vine) { const v = p.vine; v.w += (-9.5 * Math.sin(v.ang) + ax * 3.2) * dt; v.w *= Math.pow(0.85, dt); v.ang = Math.max(-1.25, Math.min(1.25, v.ang + v.w * dt));
      const L = p.vineL, t = v.tip(L); p.x = t.x; p.y = t.y + 23; p.vx = 0; p.vy = 0; p.on = false; p.frame = 'jump'; p.pose = 'climb'; p.poseFi = 0; if (ax) p.face = ax;
      if (jp) { const vx = Math.cos(v.ang) * v.w * L, vy = -Math.sin(v.ang) * v.w * L; p.vine = null; p.pose = null; p.vx = Math.max(-150, Math.min(150, vx)); p.vy = Math.min(-150, vy - 150); p.throwVx = p.vx; p.noDrag = 0.6; p.vineCool = 0.35; p.hold = 0; E.snd.jump(); }
      return true; }
    if (p.vineCool > 0) p.vineCool -= dt; if (p.noDrag > 0) { p.noDrag -= dt; if (!ax && !p.on && p.throwVx) p.vx = p.throwVx; }
    if (!p.on && !(p.vineCool > 0)) for (const v of st.vines) { const hx = p.x, hy = p.y - 23; const dx = hx - v.ax, dy = hy - v.ay; const L = Math.hypot(dx, dy); if (L < 24 || L > v.len + 2) continue; const ang = Math.atan2(dx, dy);
      if (Math.abs(ang - v.ang) * L < 10) { p.vine = v; p.vineL = L; v.w = (p.vx * Math.cos(v.ang) - p.vy * Math.sin(v.ang)) / L * 0.8; E.sfx('pick', 0.3); if (!st.vineHint) { st.vineHint = true; st.showHint(E.touchMode ? 'Swing with ◀ ▶ and tap to let go!' : 'Swing with ← → and press Space to let go!', 4); } return true; } }
    if (p.shootT > 0) { p.shootT -= dt; p.pose = p.shootT > 0 ? 'shoot' : null; }
    return false; },
  firmPress(st) { const p = st.p; if (p.state !== 'play' || p.vine || (st.lastShot && E.time - st.lastShot < 0.5)) return; st.lastShot = E.time; p.shootT = 0.3; p.pose = 'shoot'; st.ents.push(new Arrow(p.x + p.face * 10, p.y - 17, p.face)); E.snd.whoosh(); },
  callPress(st) { const p = st.p; const pole = st.poles.find(q => !q.done && Math.abs(p.x - q.x) < 12 && Math.abs(p.y - q.y) < 4);
    if (!pole) return false; pole.done = true; pole.anim = true; p.frame = 'call'; st.callT = 0.8; st.stations++; st.addMeter(15, pole.x, pole.y - 44); E.sfx('good', 0.6);
    heroBubble(st, ['Down comes their flag!', 'This forest is ours!', 'The British cannot hold these hills!'][st.stations - 1], { auto: 1.4 }); },
  pad(st, near) { const p = st.p; if (p.state !== 'play') return null; const q = st.poles.find(q2 => !q2.done && Math.abs(p.x - q2.x) < 12 && Math.abs(p.y - q2.y) < 4); return { firm: true, firmIcon: 'bow', firmLit: true, call: true, callLit: near || !!q }; },
  tick(st, dt) { const p = st.p; st.ents = st.ents.filter(e => !((e instanceof Arrow || e instanceof Bullet) && e.dead)); if (p.safe && p.on && p.ground && p.ground.h > 10) { /* base keeps safe spots */ }
    hintAt(st, 120, 'bow', E.touchMode ? 'Raju fights with a bow. Tap the bow button to shoot at the British police.' : 'Raju fights with a bow. Press S to shoot at the British police.', 5);
    hintAt(st, 660, 'rifle', 'Riflemen fire straight! When you see "!", jump or hide behind a rock.', 4.5);
    hintAt(st, 950, 'station', 'Climb onto the police station and pull down the British flag.', 4);
    hintAt(st, 1220, 'vine', 'Jump and grab the vine to swing across!', 3.5); },
  drawOnHero(st, b, cx, p) { },
  *opening(st) {
    st.cutStart(); E.music('sad', { vol: 0.42 }); E.bars(true);
    st.setScene({ bg: L3S.gdSlice(st, 'village', 120) });
    const fg = st.sActor({ kind: 'britcop', x: 280, flip: true }); const hp = [['hillman', 0], ['hillwoman', 0], ['hillman', 1], ['hillwoman', 1]].map(([k, v], i) => st.sActor({ kind: k, v, x: 120 + i * 18 }));
    st.scene.front.push({ img: L3S.closedFence(), x: 250, y: 118 });
    yield E.fadeTo(0, 1.0); E.banner('Gudem Hills, Andhra Pradesh · early 1920s');
    yield E.say(() => fg.head(), 'This forest is closed. No grazing, no firewood, no fruit!', { voice: 260 });
    st.setCaption('The British closed large forest areas to the hill people.\nThey were also forced to build roads for no pay (begar).'); for (const h of hp) h.pose = 'sad'; yield 4.6; st.setCaption('');
    const r = st.sActor({ kind: 'raju', x: -10 }); r.walkTo(90, 40); yield () => !r.moveTo;
    yield E.say(() => r.head(), 'Gandhiji\'s movement has begun. I am inspired by it.', { voice: 160 });
    yield E.say(() => r.head(), 'But I believe only force can set us free.', { voice: 160 });
    st.setCaption('Alluri Sitarama Raju led a guerrilla war against the British.'); yield 3.6; st.setCaption('');
    yield E.fadeTo(1, 0.9); st.setScene(null); E.music('level', { vol: 0.45 }); yield E.fadeTo(0, 0.8);
    st.walkP(60, 50); yield 1.2; yield E.bars(false); st.cutDone(); st.play();
  },
  *closing(st) {
    st.cutStart(); yield E.bars(true); st.lock(); st.walkP(3730, 45); yield 1.5;
    st.addMeter(7); yield E.fadeTo(1, 1.0);
    E.music('sad', { vol: 0.42 });
    st.setScene({ bg: L3S.gdSlice(st, 'forest', 2900), sepia: 1 }); const r = st.sActor({ kind: 'raju', x: 150 });
    const cops = [0, 1, 0, 1].map((v, i) => st.sActor({ kind: 'britcop', v, x: i < 2 ? 60 + i * 20 : 260 + i * 14, flip: i >= 2 }));
    yield E.fadeTo(0, 1.4); E.banner('1924');
    cops[0].walkTo(124, 26); cops[3].walkTo(178, 26); yield 2.2; r.pose = 'sad';
    st.setCaption('Raju was captured and executed in 1924.'); yield 3.6;
    st.setCaption('Over time he became a folk hero.'); yield 3.2; st.setCaption('');
    yield E.fadeTo(1, 1.2); st.setScene(null); yield E.fadeTo(0, 0.4);
    yield E.bars(false); st.cutDone(); st.finish();
  },
};
L3S.gdSlice = (st, key, x0) => L3S._['gd_' + key] || (L3S._['gd_' + key] = ART3.sceneFromStage(STAGE_ART.gudem || st.art, x0, 440));
L3S.closedFence = () => { if (L3S._.cfence) return L3S._.cfence; const c = document.createElement('canvas'); c.width = 60; c.height = 34; const b = c.getContext('2d'); for (let i = 0; i < 60; i += 6) { b.fillStyle = '#2e2018'; b.fillRect(i, 4, 3, 30); b.fillStyle = '#8a6a44'; b.fillRect(i + 1, 5, 1, 29); } b.fillStyle = '#5a4026'; b.fillRect(0, 10, 60, 2); b.fillRect(0, 22, 60, 2); return (L3S._.cfence = c); };

// ===================== ASSAM (play as a tea-garden worker leaving the plantation) =====================
const ASW = 3400;
const AS = {
  rows: [[110, 430], [520, 920], [1260, 1800], [1900, 2470], [2690, 2935]],
  fences: [[480, 30], [960, 40], [1236, 52], [1860, 64], [2660, 76]],
  gate: 3000,
};
class GardenGuard { // walks a row (or stands on a watch tower) looking one way: a faint view cone
  constructor(o) { Object.assign(this, { dir: -1, t: 0, st: 'walk', turn: 0, speed: 18, look: 80 }, o); this.x = o.x != null ? o.x : (o.x1 + o.x2) / 2; this.y = o.tower ? o.tower : GY; this.x0 = this.x; this.dir0 = this.dir; this.ph = Math.random() * 2; }
  reset() { this.x = this.x0; this.dir = this.dir0; this.t = 0; this.turn = 0; this.st = 'walk'; this.sus = 0; }
  update(st, dt) { this.t += dt;
    if (this.tower) { if (this.turn > 0) { this.turn -= dt; if (this.turn <= 0) this.dir = -this.dir; } else if ((this.t + this.ph) % 3.6 > 3.0 && !this.turnedAt) { this.turn = 0.7; this.turnedAt = true; } if ((this.t + this.ph) % 3.6 < 0.5) this.turnedAt = false; }
    else if (this.rider) { this.x += this.dir * 62 * dt; if (this.x > this.x2) { this.x = this.x2; this.dir = -1; } if (this.x < this.x1) { this.x = this.x1; this.dir = 1; } }
    else { if (this.pause > 0) this.pause -= dt; else { this.x += this.dir * this.speed * dt; if (this.x > this.x2) { this.x = this.x2; this.dir = -1; this.pause = 0.8; } if (this.x < this.x1) { this.x = this.x1; this.dir = 1; this.pause = 0.8; } } }
    const p = st.p; if (p.state !== 'play' || st.hidden) return;
    // touching him = caught (landing on top just bounces)
    const top = this.rider ? GY - 44 : this.y - 30;
    if (!this.tower && Math.abs(p.x - this.x) < (this.rider ? 18 : 9) && p.y > top && p.y - 24 < GY) { if (p.vy > 0 && p.py <= top + 4 && !this.rider) { p.vy = -235; p.y = top - 1; E.sfx('thud', 0.3); } else ASSAM.caught(st, this); return; }
    const rel = (p.x - this.x) * this.dir; let see = false;
    if (this.turn <= 0) { if (this.tower) see = rel > 8 && rel < 120 && p.y > this.y + 20; else see = rel > 6 && rel < (this.rider ? 74 : this.look) && Math.abs(p.y - this.y) < 40; }
    this.sus = see ? (this.sus || 0) + dt : Math.max(0, (this.sus || 0) - dt * 1.5);
    if (this.sus > 0.45) { this.sus = 0; ASSAM.caught(st, this); }
  }
  draw(b, cx) { const x = this.x - cx; if (x < -140 || x > E.VW + 140) return;
    // view cone (faint)
    b.fillStyle = this.turn > 0 ? 'rgba(255,240,170,0.10)' : 'rgba(255,236,150,0.18)';
    const L = this.tower ? 120 : this.rider ? 74 : this.look; for (let i = 6; i < L; i++) { const xx = Math.round(x + this.dir * i); if (this.tower) { const yy = this.y - 18 + (i / L) * (GY - this.y + 14); b.fillRect(xx, Math.round(yy), 1, Math.round(4 + i * 0.12)); } else { const h = 4 + i * 0.22; b.fillRect(xx, Math.round(this.y - 22 - h / 2), 1, Math.round(h)); } }
    if (this.rider) { const fi = Math.floor(this.t * 9); const hs = ART3.horse(fi); b.save(); b.translate(Math.round(x), 0); if (this.dir < 0) b.scale(-1, 1); b.drawImage(hs, -23, GY - 34); b.restore(); drawPerson(b, 'manager', 0, 'sit', 0, x - this.dir * 1, GY - 20, this.dir < 0); return; }
    drawPerson(b, 'estateguard', 0, this.tower || this.pause > 0 ? 'stand' : 'walk', Math.floor(this.t * 5), x, this.y, this.dir < 0);
    if (this.sus > 0.05) { b.fillStyle = '#2e2018'; b.fillRect(Math.round(x) - 2, this.y - 50, 5, 9); b.fillStyle = '#f2c14e'; b.fillRect(Math.round(x) - 1, this.y - 49, 3, 1); b.fillRect(Math.round(x) + 1, this.y - 48, 1, 2); b.fillRect(Math.round(x), this.y - 46, 1, 2); b.fillRect(Math.round(x), this.y - 43, 1, 1); }
    if (this.turn > 0) { b.fillStyle = '#f2c14e'; b.fillRect(Math.round(x) - 4, this.y - 44, 2, 2); b.fillRect(Math.round(x), this.y - 44, 2, 2); b.fillRect(Math.round(x) + 4, this.y - 44, 2, 2); } }
}
const ASSAM = {
  id: 'assam', name: 'Assam', place: 'A tea garden in Assam · 1921', W: ASW, endX: 3060, startX: -14, cls: Stage3, firm: true, hero: 'teawoman', heroH: 27, voice: 330,
  callLine: 'Come with me! We are going home!',
  levelEnd: { title: 'Level 3 complete!', sub: 'Khilafat & Non-Cooperation' }, comingSoon: 'Level 4 · Towards Civil Disobedience is coming soon.',
  counter: { icon(c, x, y) { c.fillStyle = '#2e2018'; c.fillRect(x, y, 42, 38); c.fillStyle = '#5c8446'; c.fillRect(x + 4, y + 16, 34, 18); c.fillStyle = '#8a6a4a'; c.fillRect(x + 8, y + 6, 2, 28); c.fillRect(x + 32, y + 6, 2, 28); c.fillRect(x + 6, y + 10, 30, 2); }, text: st => `Fences crossed  ${st.cp} / 5` },
  resultLine: st => `Fences crossed: ${st.cp} / 5   ·   Workers who left with you: ${st.called * 3}`,
  controlRows: touch => touch ? [['◀  ▶', 'Move'], ['Tap right side', 'Jump (hold for higher)'], ['Hide (hold)', 'Hide in the tea bushes'], ['Talk', 'Call other workers']]
    : [['←  →', 'Move'], ['Space', 'Jump  (hold for higher)'], ['↓ or S (hold)', 'Hide in the tea bushes'], ['C', 'Call other workers']],
  signs: [{ x: 3036, y: 41, text: 'NO LEAVING WITHOUT PERMISSION', size: 18, col: '#f3ead2' }],
  solids() { const s = [{ x: 0, y: GY, w: ASW, h: 40 }];
    for (const [x, h] of AS.fences) s.push({ x, y: GY - h, w: 6, h });
    s.push({ x: 990, y: 128, w: 22, h: 22 }, { x: 1014, y: 104, w: 132, h: 4, oneWay: true }, // crates + shed 1 roof
      { x: 1210, y: 124, w: 22, h: 26 }, // crates before fence 3
      { x: 1818, y: 124, w: 24, h: 26 }, { x: 1836, y: 104, w: 16, h: 46 }, // crate stack before fence 4
      { x: 2480, y: 100, w: 124, h: 4, oneWay: true }, { x: 2452, y: 126, w: 22, h: 24 }, // shed 2
      { x: 2606, y: 124, w: 24, h: 26 }, { x: 2630, y: 98, w: 20, h: 52 }, // crates before fence 5
      { x: 2950, y: 122, w: 26, h: 28 }, { x: 2976, y: 96, w: 24, h: 54 }, // crates up to the gate
      { x: AS.gate + 2, y: 40, w: 66, h: 6, oneWay: true }, { x: AS.gate, y: 40, w: 6, h: 110 }, { x: AS.gate + 70, y: 40, w: 6, h: 110 }, { x: AS.gate + 6, y: 46, w: 64, h: 104 }); // the big gate
    return s; },
  build() { const W = this.W; const decor = ART3.assamArt(W); const pg = ART.pg(W, 180);
    for (const [a, b] of AS.rows) ART3.teaRow(pg, a, b - a, GY - 24);
    ART3.shed(pg, 1014, 132, 112); ART3.shed(pg, 2480, 124, 108);
    ART3.watchTower(pg, 840, 96); ART3.watchTower(pg, 2100, 92); ART3.watchTower(pg, 2860, 96);
    ART3.ground(pg, 0, W, ['#6a6a3a', '#7a7a46', '#8a8a52'], ['#5a4632', '#6a5440', '#7a644e', '#8a745c']);
    const top = pg.done(), g = decor.getContext('2d'); g.drawImage(top, 0, 0);
    // fences, crates, gate
    for (const [x, h] of AS.fences) { g.fillStyle = '#2e2018'; g.fillRect(x, GY - h, 6, h); g.fillStyle = '#7a5a34'; g.fillRect(x + 1, GY - h + 1, 4, h - 1); for (let y = GY - h + 4; y < GY; y += 10) { g.fillStyle = '#5a4026'; g.fillRect(x - 10, y, 26, 2); } g.fillStyle = '#6a6a70'; for (let i = -12; i < 18; i += 3) g.fillRect(x + i, GY - h + 2, 1, 1); }
    for (const [x, y, w, h] of [[990, 128, 22, 22], [1210, 124, 22, 26], [1818, 124, 24, 26], [1836, 104, 16, 20], [2452, 126, 22, 24], [2606, 124, 24, 26], [2630, 98, 20, 26], [2630, 124, 20, 26], [2950, 122, 26, 28], [2976, 96, 24, 27], [2976, 123, 24, 27], [1836, 124, 16, 26]]) { g.fillStyle = '#2e2018'; g.fillRect(x, y, w, h); g.fillStyle = '#b08a5a'; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = '#8a6a40'; g.fillRect(x + 1, y + Math.floor(h / 2), w - 2, 1); g.fillStyle = '#3a2e26'; g.fillRect(x + 4, y + 4, Math.min(10, w - 8), 2); }
    const t2 = ART.pg(W, 180); ART.tree(t2, 2930, GY, 112, ART.TREE_PAL); g.drawImage(t2.done(), 0, 0);
    g.fillStyle = '#2e2018'; g.fillRect(AS.gate - 1, 36, 78, 114); g.fillStyle = '#5a5a62'; g.fillRect(AS.gate, 37, 76, 113); for (let x = AS.gate + 8; x < AS.gate + 70; x += 6) { g.fillStyle = '#3a3a42'; g.fillRect(x, 46, 2, 104); } g.fillStyle = '#3a4a6a'; g.fillRect(AS.gate - 4, 34, 84, 12); g.fillStyle = '#6a6a72'; g.fillRect(AS.gate - 4, 34, 84, 1);
    return { layers: layerSet([[ART.skyLayer(['#b7cbd2', '#c3d3d4', '#cfdbd2', '#dde2d0', '#e8e6d2'], [[70, 22, 30], [250, 16, 38]]), 0], [ART3.teaHills(640), 0.18]]), decor };
  },
  entities(st) {
    st.cp = 0; st.check = { x: 40 }; st.hidden = false;
    st.guards = [new GardenGuard({ x1: 330, x2: 430 }), new GardenGuard({ x1: 640, x2: 780, speed: 20 }), new GardenGuard({ x: 840, tower: 96, dir: -1 }), new GardenGuard({ x1: 1060, x2: 1120, speed: 16 }),
      new GardenGuard({ x1: 1365, x2: 1780, rider: true, dir: -1 }), new GardenGuard({ x: 2100, tower: 92, dir: 1 }), new GardenGuard({ x1: 2250, x2: 2400, speed: 20 }), new GardenGuard({ x1: 2790, x2: 2880, speed: 18 }), new GardenGuard({ x: 2860, tower: 96, dir: -1 })];
    const P2 = (kind, v, dx, flip) => ({ kind, v, dx, flip });
    const grp = (x, line) => new Group(x, [P2('teawoman', 1, -12, true), P2('teaman', 0, 2, true), P2('teawoman', 3, 16, true)], { cover: BUSHC, value: 13, line, leaveDir: -1 });
    return [...st.guards, grp(240, 'Gandhi Raj is coming! We will get land in our villages!'), grp(700, 'We are coming too!'), grp(1520, 'Take us home!'), grp(2310, 'No more work in this garden!')];
  },
  cleared: () => true,
  caught(st, g) { const p = st.p; if (st.catching) return; st.catching = true; p.state = 'lock'; p.vx = 0; E.snd.whistle(); st.addMeter(-4, p.x, p.y - 40);
    E.say(() => ({ x: g.x, y: (g.rider ? GY - 20 : g.y) - 34 }), g.rider ? 'Back to work, all of you!' : 'Hey! Back to the garden!', { auto: 1.2, voice: 260 });
    E.run(function* () { yield 0.9; yield E.fadeTo(1, 0.45); p.x = st.check.x; p.y = GY; p.vy = 0; p.vx = 0; p.on = true; p.face = 1; for (const gg of st.guards) gg.reset(); st.camX = Math.max(E.S.M, p.x - 120); yield E.fadeTo(0, 0.45); p.state = 'play'; st.catching = false; p.blink = 1; }());
    if (!st.caughtHint) { st.caughtHint = true; st.showHint(E.touchMode ? 'Seen! Hold Hide in the tea bushes when a guard looks your way.' : 'Seen! Hold ↓ (or S) in the tea bushes when a guard looks your way.', 5); } },
  inBush(st) { const p = st.p; return p.on && p.y >= GY - 1 && AS.rows.some(([a, b]) => p.x > a + 4 && p.x < b - 4); },
  firmPress() { },
  ctrl(st, dt, ax, jh, jp) { const p = st.p; const want = E.held('firm');
    st.hidden = want && ASSAM.inBush(st); p.pose = want && p.on ? 'cower' : null;
    if (want && p.on) { p.vx = 0; p.frame = 'stand'; return true; } return false; },
  pad(st, near) { const p = st.p; if (p.state !== 'play') return null; return { firm: true, firmIcon: 'hide', firmHold: true, firmLit: ASSAM.inBush(st), call: true, callLit: near }; },
  drawOnHero(st, b, cx, p) { if (st.hidden) { const x = Math.round(p.x - cx); for (let i = -10; i <= 10; i++) { const hgt = 14 + Math.round(Math.sin(i * 0.9) * 2); b.fillStyle = ['#3c5c32', '#4a6e3a', '#5c8446'][(i + 12) % 3]; b.fillRect(x + i, GY - hgt, 1, hgt); } } },
  tick(st, dt) { const p = st.p;
    for (let i = 0; i < AS.fences.length; i++) { const [x] = AS.fences[i]; if (st.cp === i && p.x > x + 14 && p.on) { st.cp = i + 1; st.check = { x: x + 26 }; st.addMeter(7, x + 20, 100); E.sfx('good', 0.4); } }
    hintAt(st, 60, 'hide', E.touchMode ? 'Hold the Hide button inside the tea bushes so the guards cannot see you.' : 'Hold ↓ (or S) inside the tea bushes so the guards cannot see you.', 5.5);
    hintAt(st, 760, 'tower', 'A guard on the watch tower! Wait until he turns the other way.', 4);
    hintAt(st, 1240, 'rider', 'The manager on horseback! Hide in the bushes as he rides past.', 4.5);
    hintAt(st, 2880, 'gate', 'The big gate! Climb the crates to get over it.', 4);
  },
  *opening(st) {
    st.cutStart(); E.music('sad', { vol: 0.4 }); E.bars(true);
    st.setScene({ bg: L3S.asSlice(st, 'garden', 1200) });
    const mg = st.sActor({ kind: 'manager', x: 260, flip: true }); const ws = [0, 1, 2, 3, 4].map(i => st.sActor({ kind: i % 2 ? 'teaman' : 'teawoman', v: i, x: 80 + i * 26, pose: 'pluck' }));
    yield E.fadeTo(0, 1.0); E.banner('Assam, 1921');
    st.setCaption('Under the Inland Emigration Act of 1859, tea garden workers\nwere not allowed to leave without permission.'); yield 4.6; st.setCaption('');
    yield E.say(() => mg.head(), 'Faster! Nobody leaves this garden.', { voice: 240 });
    yield E.say(() => ws[1].head(), 'Have you heard? Gandhi Raj is coming!', { voice: 330 });
    yield E.say(() => ws[2].head(), 'Everyone will get land in their own village!', { voice: 380 });
    st.setCaption('Thousands of workers decided to defy the authorities and go home.'); yield 3.6; st.setCaption('');
    yield E.fadeTo(1, 0.9); st.setScene(null); E.music('level', { vol: 0.45 }); yield E.fadeTo(0, 0.8);
    st.walkP(50, 45); yield 1.2; yield E.bars(false); st.cutDone(); st.play();
  },
  *closing(st) {
    st.cutStart(); yield E.bars(true); st.lock(); st.walkP(3120, 45); yield 1.6; st.addMeter(13); yield E.fadeTo(1, 1.0);
    E.music('sad', { vol: 0.42 });
    // the railway station: strike, no trains
    st.setScene({ bg: L3S.strikeStation() }); const tr = { img: L3S.strikeTrain(), x: 236, y: 104 }; st.scene.props.push(tr);
    const ws = [0, 1, 2, 3, 4, 5].map(i => st.sActor({ kind: i % 2 ? 'teaman' : 'teawoman', v: i, x: -20 - i * 16 }));
    yield E.fadeTo(0, 1.0); ws.forEach((a, i) => a.walkTo(150 - i * 16, 40)); yield 3.2; for (const a of ws) a.pose = 'sad';
    st.setCaption('They never reached home. There was a railway strike...'); yield 3.4; st.setCaption('');
    yield E.fadeTo(1, 0.9);
    st.setScene({ bg: L3S.ghat(), cam: 20 }); const sm = { img: L3S.steamer(), x: 196, y: 98 }; st.scene.props.push(sm);
    const ws2 = [0, 1, 2, 3, 4].map(i => st.sActor({ kind: i % 2 ? 'teaman' : 'teawoman', v: i, x: 40 + i * 16 }));
    yield E.fadeTo(0, 1.0); st.setCaption('...and a steamer strike. They were stranded.'); yield 3.2; st.setCaption('');
    st.scene.sepia = 1;
    const cops = [0, 1, 0].map((v, i) => st.sActor({ kind: 'police', v, x: 300 + i * 18, flip: true })); cops.forEach((a, i) => a.walkTo(128 + i * 14, 40)); for (const a of ws2) a.pose = 'cower';
    yield 2.0; st.setCaption('They were caught by the police and brutally beaten up.'); yield 3.8; st.setCaption('');
    yield E.fadeTo(1, 1.2);
    yield* CHAURI(st);
    yield E.fadeTo(1, 1.0); st.setScene(null); yield E.fadeTo(0, 0.4); yield E.bars(false); st.cutDone(); st.finish();
  },
};
// ---------- Chauri Chaura (closing scene of Level 3) ----------
function* CHAURI(st) {
  E.music('sad', { vol: 0.42 });
  st.setScene({ bg: L3S.thana(), sepia: 0, ui: (c, s2) => { drawSigns(s2, c, [{ x: 255, y: 88, text: 'POLICE STATION', size: 16 }]); if (!st.chauriFire) return; const k = Math.min(1, (st.fireT || 0) / 2); // flames in colour, on top of the sepia
      for (let i = 0; i < 160 * k; i++) { const a = (i * 0.137 + E.time * 0.9) % 1, x0 = 184 + (i * 37) % 144; const x = (x0 + Math.sin(i + E.time * 3) * 3 - s2.camX) * 4, y = (100 - a * 62 - ((i * 13) % 3) * 4) * 4;
        c.globalAlpha = (1 - a * 0.8) * 0.9; c.fillStyle = a < 0.3 ? '#fff0a0' : a < 0.6 ? '#f2a03a' : '#d4482c'; c.fillRect(Math.round(x), Math.round(y), 14, 20); } c.globalAlpha = 1; },
    over(b, cx) { if (!st.chauriFire) return; const k = Math.min(1, (st.fireT = (st.fireT || 0) + 1 / 60) / 2);
    b.fillStyle = 'rgba(255,150,60,' + (0.18 * k) + ')'; b.fillRect(170 - cx, 40, 170, 112);
    b.globalAlpha = 1; for (let i = 0; i < 18; i++) { const a = (i * 0.055 + E.time * 0.22) % 1; b.globalAlpha = 0.55 * (1 - a) * k; b.fillStyle = '#5a524a'; b.fillRect(Math.round(196 + (i * 23) % 120 - cx + a * 24), Math.round(44 - a * 50), 10, 8); } b.globalAlpha = 1; } });
  const crowd = [['peasant', 0], ['volunteer', 1], ['peasant', 2], ['volunteer', 0], ['peasant', 3], ['elder', 0], ['volunteer', 2], ['peasant', 1]].map(([k, v], i) => st.sActor({ kind: k, v, x: 20 + (i % 4) * 18 + Math.floor(i / 4) * 8, y: GY - Math.floor(i / 4) * 2 }));
  const pc = [0, 1, 0].map((v, i) => st.sActor({ kind: 'police', v, x: 236 + i * 16, flip: true }));
  yield E.fadeTo(0, 1.0); E.banner('Chauri Chaura, February 1922');
  st.setCaption('In the bazaar at Chauri Chaura, a peaceful demonstration\nturned into a violent clash with the police.'); for (const a of crowd) a.pose = 'fist'; yield 4.4; st.setCaption('');
  st.scene.sepia = 1; E.snd.volley(5, 0.4, 0.35); yield 1.0;
  crowd.forEach((a, i) => a.walkTo(a.x + 70, 46)); for (const p of pc) p.walkTo(p.x + 70, 30); yield 1.8; for (const p of pc) p.alpha = 0;
  st.chauriFire = true; st.setCaption('The crowd set the police station on fire.\nPolicemen inside were killed.'); yield 4.6; st.setCaption('');
  yield E.fadeTo(1, 1.2); st.chauriFire = false;
  if (!ASHRAM) ASHRAM = ART.ashramScene(); st.setScene({ bg: ASHRAM }); const g = st.sActor({ gandhi: true, x: 240 });
  yield E.fadeTo(0, 1.0);
  yield E.say(() => g.head(), 'Satyagraha must never turn violent.', { voice: 170 });
  yield E.say(() => g.head(), 'Our satyagrahis must be properly trained first. I am calling off the movement.', { voice: 170 });
  st.setCaption('In February 1922, Gandhiji withdrew the Non-Cooperation Movement.'); yield 4.0; st.setCaption('');
}
L3S.asSlice = (st, key, x0) => L3S._['as_' + key] || (L3S._['as_' + key] = ART3.sceneFromStage(STAGE_ART.assam || st.art, x0, 440));
L3S.strikeStation = () => L3S._.sst || (L3S._.sst = ART3.stationStrike(440));
L3S.ghat = () => L3S._.ghat || (L3S._.ghat = ART3.riverGhat(440));
L3S.thana = () => L3S._.thana || (L3S._.thana = ART3.thanaScene(440));
L3S.strikeTrain = () => { if (L3S._.stt) return L3S._.stt; const c = document.createElement('canvas'); c.width = 150; c.height = 46; const b = c.getContext('2d');
  b.fillStyle = '#2e2018'; b.fillRect(0, 8, 40, 30); b.fillStyle = '#2a2a30'; b.fillRect(1, 9, 38, 28); b.fillStyle = '#2e2018'; b.fillRect(28, 0, 12, 14); b.fillStyle = '#5a2a24'; b.fillRect(29, 1, 10, 12); b.fillRect(6, 2, 5, 8);
  for (let i = 0; i < 2; i++) { b.fillStyle = '#2e2018'; b.fillRect(44 + i * 52, 6, 50, 32); b.fillStyle = '#7a4a34'; b.fillRect(45 + i * 52, 7, 48, 30); b.fillStyle = '#9ab3be'; for (let w = 0; w < 4; w++) b.fillRect(49 + i * 52 + w * 11, 12, 7, 7); }
  for (let x = 6; x < 150; x += 14) { b.fillStyle = '#1a1a1e'; b.fillRect(x, 38, 8, 8); }
  b.fillStyle = '#2e2018'; b.fillRect(56, 22, 70, 13); b.fillStyle = '#efe6cc'; b.fillRect(57, 23, 68, 11); b.fillStyle = '#b8322e'; b.font = 'bold 10px sans-serif'; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillText('STRIKE', 91, 29); return (L3S._.stt = c); };
L3S.steamer = () => { if (L3S._.stm) return L3S._.stm; const c = document.createElement('canvas'); c.width = 130; c.height = 50; const b = c.getContext('2d');
  b.fillStyle = '#2e2018'; b.fillRect(0, 30, 130, 14); b.fillStyle = '#e9e2d2'; b.fillRect(1, 31, 128, 12); b.fillStyle = '#2e2018'; b.fillRect(20, 14, 90, 17); b.fillStyle = '#d8d0bc'; b.fillRect(21, 15, 88, 15); for (let x = 26; x < 104; x += 12) { b.fillStyle = '#5a6a7a'; b.fillRect(x, 19, 6, 6); } b.fillStyle = '#2e2018'; b.fillRect(60, 0, 10, 15); b.fillStyle = '#b8322e'; b.fillRect(61, 1, 8, 4);
  b.fillStyle = '#2e2018'; b.fillRect(30, 2, 26, 11); b.fillStyle = '#efe6cc'; b.fillRect(31, 3, 24, 9); b.fillStyle = '#b8322e'; b.font = 'bold 7px sans-serif'; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillText('STRIKE', 43, 8); return (L3S._.stm = c); };

STAGES.push(AWADH, GUDEM, ASSAM);
