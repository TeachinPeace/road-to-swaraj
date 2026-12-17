'use strict';
// ===================== Road to Swaraj - LEVEL 2 (Rowlatt Satyagraha) =====================
ART.SPEC.armedpolice = () => Object.assign(ART.SPEC.police(1), { item: 'rifle' });
const L2 = { built: false };
function buildL2Art() {
  if (L2.built) return L2; L2.built = true;
  L2.goods = [0, 1, 2, 3, 4].map(k => ART2.goods(k)); L2.shutter = ART2.shutterSprite();
  L2.scroll = [2, 4, 6, 4].map(r => ART2.scrollSprite(r));
  L2.council = ART2.councilHall(420); L2.table = ART2.councilTable(300); L2.bigScroll = ART2.bigScroll(); L2.stamp = ART2.stampSprite(); L2.mark = ART2.stampMark();
  L2.jail = ART2.jailScene(360); L2.amritsar = ART2.amritsarScene(520); L2.bagh = ART2.baghScene(540); L2.lane = ART2.laneScene(420); L2.office = ART2.govtScene(420);
  return L2;
}
const SHOPS2 = [250, 420, 640, 820, 1060, 1260, 1800, 1980, 2380, 2540];
const OFFICERS2 = [ // x, on a balcony?, two throws in a row?
  { x: 560, low: true }, { x: 950, bal: true }, { x: 1200 }, { x: 1430, bal: true }, { x: 1740 },
  { x: 2070, bal: true, dbl: true }, { x: 2330, dbl: true }, { x: 2470, bal: true, dbl: true }, { x: 2780, dbl: true }];
const WOMEN_BAL = { x: 2625, w: 34, door: 2665 };

// ---------------- entities ----------------
class ShopFront {
  constructor(sx, kind) { this.x = sx; this.kind = kind; this.st = 'open'; this.k = 0; this.awn = { x: sx - 4, y: ART2.AWN_Y, w: ART2.SHOP_W + 8, h: 4, oneWay: true }; }
  update(st, dt) {
    if (this.st === 'closing') { this.k = Math.min(1, this.k + dt / 0.45); if (this.k >= 1) { this.st = 'closed'; E.sfx('thud', 0.3); } }
    const p = st.p; if (this.st === 'open' && p.state === 'play' && p.on && p.ground === this.awn) this.close(st);
  }
  close(st) { this.st = 'closing'; st.shutters++; E.sfx('pick', 0.4); E.snd.whoosh(); st.addMeter(4); st.pop('Shop closed!  +4 crowd', this.x + 19, 100); }
  draw(b, cx) {
    const x = Math.round(this.x - cx); if (x > E.VW + 4 || x + 40 < -4) return;
    b.drawImage(L2.goods[this.kind], x, 120);
    if (this.st !== 'open') { const h = Math.max(1, Math.round(30 * (this.st === 'closed' ? 1 : this.k))); b.drawImage(L2.shutter, 0, 30 - h, ART2.SHOP_W, h, x, 120, ART2.SHOP_W, h); }
  }
}
class Thrower {
  // officers with a stack of Rowlatt scrolls: wind up (arm goes back), then throw. They throw whenever they are on screen.
  constructor(o, id) { this.x = o.x; this.bal = !!o.bal; this.dbl = !!o.dbl; this.lowOnly = !!o.low; this.y = this.bal ? ART2.BAL_Y : GY; this.id = id; this.st = 'idle'; this.t = 0; this.wait = 0.6 + Math.random() * 0.6; this.dir = -1; this.left = 0; }
  onScreen(st) { const L = st.camX - E.S.M, Rr = st.camX + 320 + E.S.M; return this.x > L + 4 && this.x < Rr - 4; }
  update(st, dt) {
    const p = st.p; this.t += dt; if (p.state === 'play' || p.state === 'wrapped') this.dir = Math.sign(p.x - this.x) || this.dir;
    const active = p.state === 'play' && !st.ending && this.onScreen(st);
    if (this.st === 'idle') { if (active) { this.wait -= dt; if (this.wait <= 0) { this.st = 'wind'; this.t = 0; this.left = this.dbl ? 2 : 1; } } }
    else if (this.st === 'wind' || this.st === 'wind2') {
      if (!active) { this.st = 'idle'; this.wait = 0.5; return; }
      if (this.t > (this.st === 'wind' ? 0.6 : 0.34)) { if (st.scrollClash(this) && this.t < 1.2) return; st.throwScroll(this); this.st = 'throw'; this.t = 0; this.left--; }
    } else if (this.st === 'throw' && this.t > 0.3) { if (this.left > 0 && active) { this.st = 'wind2'; this.t = 0; } else { this.st = 'idle'; this.wait = 1.2 + Math.random() * 1.2; } }
    else if (this.st === 'leave') { this.x += 30 * dt; this.alpha = Math.max(0, (this.alpha == null ? 1 : this.alpha) - dt * 0.7); }
    // ground officers can be bumped into (like the guards) - jump over them or bounce on their caps
    if (!this.bal && this.st !== 'leave' && p.state === 'play' && p.hurt <= 0 && p.blink <= 0.3 && Math.abs(p.x - this.x) < 10 && p.y > this.y - 30 && p.y - 24 < this.y) {
      if (p.vy > 0 && p.py <= this.y - 22) { p.vy = -235; p.y = this.y - 29; E.sfx('thud', 0.3); }
      else { const d = Math.sign(p.x - this.x) || -this.dir; p.vx = d * 150; p.vy = -150; p.on = false; p.hurt = 0.45; p.blink = 1; st.addMeter(-3); E.sfx('thud', 0.45); }
    }
  }
  draw(b, cx) {
    const pose = this.st === 'wind' || this.st === 'wind2' ? 'raise' : this.st === 'throw' ? 'give' : this.st === 'leave' ? 'walk' : 'stand';
    const v = this.st === 'throw' ? 1 : 0; const x = this.x - cx; if (x < -30 || x > E.VW + 30) return;
    if (!this.bal && this.st !== 'leave') { b.fillStyle = '#2e2018'; b.fillRect(Math.round(x + this.dir * -9) - 4, GY - 6, 9, 6); b.fillStyle = '#efe6cc'; for (let i = 0; i < 3; i++) b.fillRect(Math.round(x + this.dir * -9) - 3, GY - 5 + i * 2, 7, 1); } // stack of scrolls
    drawPerson(b, 'scrollcop', v, pose, Math.floor(this.t * 6), x, this.y, this.dir < 0, this.alpha);
  }
  front(b, cx) { if (this.bal) ART2.drawRailing(b, this.x - 12, 24, cx); }
}
class Statue { // people who just stand there (soldiers at the barrier)
  constructor(kind, v, x, flip, pose) { Object.assign(this, { kind, v, x, flip, pose: pose || 'stand', alpha: 1 }); }
  update() {} draw(b, cx) { drawPerson(b, this.kind, this.v, this.pose, 0, this.x - cx, GY, this.flip, this.alpha); }
}

// ---------------- extra Stage helpers for scrolls ----------------
Stage.prototype.scrollClash = function (th) {
  const p = this.p, dx = Math.abs(p.x - th.x), etaNew = dx / (th.bal ? 120 : 100);
  return (this.scrolls || []).some(s => { const toward = Math.sign(p.x - s.x) === Math.sign(s.vx); if (!toward) return false; const eta = Math.abs(p.x - s.x) / Math.max(30, Math.abs(s.vx)); return Math.abs(eta - etaNew) < 0.66; });
};
Stage.prototype.throwScroll = function (th) {
  const p = this.p, hx = th.x + th.dir * 6, hy = th.y - 30; this.scrolls = this.scrolls || [];
  let type = th.bal ? 'high' : th.lowOnly ? 'low' : (Math.random() < 0.5 ? 'low' : 'high');
  if (th.st === 'wind2' && !th.bal) type = th.lastType === 'low' ? 'high' : 'low'; th.lastType = type;
  const G2 = 330;
  if (type === 'low') this.scrolls.push({ type, x: hx, y: GY - 3, vx: th.dir * 110, vy: 0, t: 0, d: 0 });
  else if (!th.bal) { const dx = p.x - hx; let vx = dx / 1.1; const sp = Math.max(55, Math.min(120, Math.abs(vx))); this.scrolls.push({ type, x: hx, y: hy, vx: th.dir * sp, vy: -165, t: 0, d: 0, g: G2 }); }
  else { const vy0 = -40, ty = GY - 14; const T = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * G2 * (ty - hy))) / G2; const dx = p.x - hx; const sp = Math.max(40, Math.min(150, Math.abs(dx / T))); this.scrolls.push({ type, x: hx, y: hy, vx: th.dir * sp, vy: vy0, t: 0, d: 0, g: G2 }); }
  E.snd.whoosh();
  if (!th.said) { th.said = 1; E.say(() => ({ x: th.x, y: th.y - 34 }), ['Open your shops at once!', 'By order of the Rowlatt Act!', 'Go back to work!', 'This hartal is not allowed!'][th.id % 4], { auto: 1.3, voice: 250 }); }
  if (!this.scrollHint) { this.scrollHint = true; this.showHint(E.touchMode ? 'Jump over the Rowlatt scrolls! Low ones roll, high ones fly in an arc.' : 'Jump over the Rowlatt scrolls! Low ones roll, high ones fly in an arc.', 4.5); }
};
Stage.prototype.updScrolls = function (dt) {
  const p = this.p; this.scrolls = (this.scrolls || []);
  for (const s of this.scrolls) {
    s.t += dt; s.x += s.vx * dt; s.d += Math.abs(s.vx) * dt;
    if (s.type === 'high') { s.vy += s.g * dt; s.y += s.vy * dt; if (s.y >= GY - 3) { s.dead = true; this.parts.push(...burst(s.x, GY - 2, '#efe6cc', 4)); } }
    else if (s.d > 520) s.dead = true;
    if (!s.dead && p.state === 'play' && p.blink <= 0.3 && Math.abs(s.x - p.x) < 5.6 && s.y > p.y - 25 && s.y < p.y) { s.dead = true; this.wrapGandhi(Math.sign(s.vx) || 1); }
  }
  this.scrolls = this.scrolls.filter(s => !s.dead);
};
Stage.prototype.wrapGandhi = function (dir) {
  const p = this.p; p.state = 'wrapped'; p.frame = 'stand'; p.wrapT = 0; this.hitScroll = true; this.addMeter(-3, p.x, p.y - 40); E.sfx('thud', 0.4); E.sfx('pick', 0.3);
  E.run(function* () { yield 0.9; if (p.state !== 'wrapped') return; p.state = 'play'; p.vx = dir * 120; p.vy = -90; p.on = false; p.hurt = 0.3; p.blink = 1; this.parts.push(...burst(p.x, p.y - 14, '#efe6cc', 8)); }.call(this));
};
function drawScrolls(st, b, cx) {
  for (const s of st.scrolls || []) { const x = Math.round(s.x - cx), y = Math.round(s.y);
    if (s.type === 'low') b.drawImage(L2.scroll[Math.floor(s.t * 14) % 4], x - 5, y - 3);
    else { b.save(); b.translate(x, y); b.rotate(s.t * 9 * Math.sign(s.vx)); b.drawImage(L2.scroll[0], -5, -3); b.restore(); } }
  const p = st.p; if (p.state === 'wrapped') { const k = Math.min(1, (E.time * 10) % 2), jig = Math.round(Math.sin(E.time * 30)); const x = Math.round(p.x - cx) + jig, y = Math.round(p.y);
    for (const [dy, w] of [[-25, 14], [-17, 16], [-9, 14]]) { b.fillStyle = '#2e2018'; b.fillRect(x - w / 2 - 1, y + dy - 1, w + 2, 5); b.fillStyle = '#efe6cc'; b.fillRect(x - w / 2, y + dy, w, 3); b.fillStyle = '#fbf6e6'; b.fillRect(x - w / 2, y + dy, w, 1); b.fillStyle = '#a8322e'; b.fillRect(x - 1, y + dy, 1, 3); }
    b.fillStyle = '#efe6cc'; b.fillRect(x + 7, y - 22 + Math.round(k * 2), 4, 2); }
}

// ---------------- the stage ----------------
function layoutL2() {
  const blds = [], used = [];
  const take = (x, w, o) => { blds.push(Object.assign({ x, w }, o)); used.push([x, x + w]); };
  SHOPS2.forEach((sx, i) => take(sx - 14, 66, { top: 44 + (i * 13) % 20, pal: (i * 2) % 5, shop: sx }));
  OFFICERS2.filter(o => o.bal).forEach((o, i) => take(o.x - 32, 70, { top: 38 + (i * 7) % 8, pal: (i * 3 + 1) % 5, balcony: { x: o.x - 12, w: 24 } }));
  take(WOMEN_BAL.x - 24, 90, { top: 36, pal: 1, balcony: { x: WOMEN_BAL.x, w: WOMEN_BAL.w }, door: WOMEN_BAL.door });
  used.push([1496, 1640], [2118, 2286]); // level crossing, college
  // fill the gaps with plain buildings
  used.sort((a, b) => a[0] - b[0]); ART.setSeed(17); let x = -20, n = 0;
  const gaps = []; for (const [a, b] of used) { if (a - x > 8) gaps.push([x, a]); x = Math.max(x, b); } gaps.push([x, 2900]);
  for (const [a, b] of gaps) { let s = a + 2; while (b - s > 12) { let w = 50 + Math.floor(ART.rnd() * 40); if (b - s - w < 40) w = b - s - 2; blds.push({ x: s, w, top: 36 + Math.floor(ART.rnd() * 28), pal: n % 5, door: w > 40 && n % 2 ? s + Math.floor(w / 2) - 6 : null, dome: n % 7 === 3 }); s += w + 2; n++; } }
  return blds;
}
const ROWLATT = {
  id: 'rowlatt', name: 'Hartal', place: 'Rowlatt Satyagraha · 6 April 1919', W: 3200, endX: 2965, firm: false, startX: -14, callLine: 'Join the hartal today!',
  levelEnd: { title: 'Level 2 complete!', sub: 'Rowlatt Satyagraha · 1919' },
  counter: { icon(c, x, y) { c.fillStyle = '#2e2018'; c.fillRect(x, y, 42, 38); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#868b90' : '#a3a8ab'; c.fillRect(x + 4, y + 4 + i * 5, 34, 5); } }, text: st => `Shops closed  ${st.shutters} / ${SHOPS2.length}` },
  resultLine: st => `Shops closed: ${st.shutters} / ${SHOPS2.length}`,
  solids() { const s = [{ x: 0, y: GY, w: this.W, h: 40 }, { x: 3014, y: 0, w: 8, h: GY }]; return s; },
  build() {
    buildL2Art(); const W = this.W, g = ART.pg(W, 180);
    ART2.fieldStrip(g, 2880, W);
    for (const b of layoutL2()) ART2.building(g, b);
    ART2.levelCrossing(g, 1520); ART2.collegeGate(g, 2160);
    ART2.streetGround(g, 0, W);
    ART2.signPost(g, 2950); ART2.pixText(g, 'DELHI >', 2943, 105, '#2e2018'); ART2.barrier(g, 3030);
    return { layers: layerSet([[ART.skyLayer(ART2.STREET_SKY, [[40, 22, 26], [170, 14, 36], [280, 28, 22]]), 0], [ART2.cityFar(640), 0.35]]), decor: g.done() };
  },
  entities(st) {
    st.shutters = 0; st.scrolls = []; st.hitScroll = false; st.scrollHint = !!(E.save.seen && E.save.seen.rowlattHint);
    const shops = SHOPS2.map((sx, i) => new ShopFront(sx, i % 5)); st.shopList = shops; for (const s of shops) st.solids.push(s.awn);
    const thr = OFFICERS2.map((o, i) => new Thrower(o, i));
    const P2 = (kind, v, dx) => ({ kind, v, dx, flip: true });
    return [...shops,
      new Group(900, [P2('shopkeeper', 0, -14), P2('shopkeeper', 2, 0), P2('shopkeeper', 1, 14)], { work: true, value: 12, line: 'We will keep our shops shut today!' }),
      new Group(1578, [P2('railman', 0, -14), P2('railman', 1, 0), P2('railman', 2, 14)], { work: true, value: 12, line: 'No trains will run today!' }),
      new Group(2205, [P2('student', 0, -14), P2('student', 1, 0), P2('student', 2, 14)], { work: true, value: 12, line: 'No college today! We join the hartal!' }),
      new Group(WOMEN_BAL.x + 17, [P2('woman', 0, -8), P2('woman', 3, 8)], { work: true, value: 12, y: ART2.BAL_Y, door: WOMEN_BAL.door, rail: { x: WOMEN_BAL.x, w: WOMEN_BAL.w }, line: 'We are coming down to join you!' }),
      ...thr,
      new Statue('officer', 0, 3024, true), ...[3074, 3092, 3110, 3128, 3146, 3164].map((x, i) => new Statue('rifleman', 0, x, true))];
  },
  cleared() { return true; },
  tick(st, dt) { st.updScrolls(dt); },
  drawFront(st, b, cx) { drawScrolls(st, b, cx); },
  *opening(st) {
    st.cutStart(); E.music('sad', { vol: 0.45 }); E.bars(true);
    // ---- 1. the council hall, Delhi
    const sc = st.setScene({ bg: L2.council });
    const mem = [0, 1, 2, 3, 0].map((v, i) => st.sActor({ kind: 'member', v, x: 66 + i * 22, pose: 'sit', y: GY }));
    const off = [0, 1, 2].map((v, i) => st.sActor({ kind: 'official', v, x: 236 + i * 26, pose: 'stand', flip: true }));
    const pres = st.sActor({ kind: 'official', v: 1, x: 210, pose: 'stand', flip: true });
    sc.front.push({ img: L2.table, x: 50, y: 138 }); const scroll = { img: L2.bigScroll, x: 192, y: 124 }; sc.front.push(scroll);
    const stamp = { img: L2.stamp, x: 207, y: 72, hide: true }; sc.front.push(stamp); const mark = { img: L2.mark, x: 205, y: 128, hide: true }; sc.front.push(mark);
    sc.ui = (c, s) => { const x = (205 + 7 - s.camX) * 4; if (s.capA > 0 || true) { c.font = `800 20px ${E.FONT}`; c.fillStyle = '#5a2f2a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ROWLATT ACT', x, 130 * 4 + 4); } };
    yield E.fadeTo(0, 1.2); E.banner('Delhi, March 1919'); st.setCaption('The Imperial Legislative Council'); yield 2.2;
    yield E.say(() => pres.head(), 'This Act gives the government new powers against "sedition".', { voice: 230 });
    st.setCaption('');
    for (const m of mem) { m.pose = 'stand'; yield 0.12; } for (const m of mem) m.pose = 'point';
    yield E.say(() => mem[2].head(), 'All of us oppose this!');
    yield E.say(() => mem[0].head(), 'You cannot pass a law like this!', { voice: 300 });
    yield E.say(() => pres.head(), 'The Act is passed.', { voice: 230 });
    stamp.hide = false; yield (() => { stamp.y = Math.min(114, stamp.y + 260 / 60); return stamp.y >= 114; }); E.sfx('thud', 0.7); E.fx.flash = 0.6; mark.hide = false; yield 0.35; stamp.hide = true;
    for (const m of mem) m.pose = 'sad';
    st.setCaption('The Rowlatt Act was rushed through,\neven though every Indian member opposed it.'); yield 4.2;
    yield E.fadeTo(1, 1.2); st.setCaption('');
    // ---- 2. arrest without trial
    const sc2 = st.setScene({ bg: L2.jail }); sc2.bars = 268; sc2.over = (b, cx) => ART2.drawBars(b, sc2.bars, cx, 70);
    const cop = st.sActor({ kind: 'police', v: 0, x: 20 }), man = st.sActor({ kind: 'peasant', v: 2, x: 40, pose: 'sad' });
    yield E.fadeTo(0, 1.0); man.walkTo(232, 30); cop.walkTo(208, 30); yield () => !man.moveTo; man.flip = true; man.pose = 'sad'; cop.walkTo(170, 30); yield 0.6;
    yield (() => { sc2.bars = Math.max(196, sc2.bars - 2.4); return sc2.bars <= 196; }); E.snd.clang(); E.sfx('thud', 0.5); cop.flip = false;
    st.setCaption('Arrest without trial.\nJail for up to two years.'); yield 4;
    yield E.fadeTo(1, 1.2); st.setCaption('');
    // ---- 3. Gandhi at Sabarmati Ashram
    if (!ASHRAM) ASHRAM = ART.ashramScene(); st.setScene({ bg: ASHRAM });
    const g = st.sActor({ gandhi: true, x: 236 }); const f = [['peasant', 1], ['woman', 2], ['member', 0], ['peasant', 3]].map(([k, v], i) => st.sActor({ kind: k, v, x: 272 + i * 16, flip: true }));
    yield E.fadeTo(0, 1.0);
    yield E.say(() => g.head(), 'We will answer this Act with satyagraha.', { voice: 170 });
    yield E.say(() => g.head(), 'On 6 April, all of India will stop work. A hartal!', { voice: 170 });
    for (const a of f) a.pose = 'cheer'; yield 1.0;
    yield E.fadeTo(1, 1.0);
    // ---- the street, 6 April 1919
    st.setScene(null); E.music('level', { vol: 0.45 });
    yield E.fadeTo(0, 1.2); E.banner('6 April 1919'); yield st.walkP(70, 55); yield 0.3;
    yield E.say(() => st.gHead(), 'Today, no shop opens and nobody goes to work.', { voice: 170 });
    yield E.bars(false);
    st.cutDone(); st.play();
    st.showHint(E.touchMode ? 'Hartal! Jump onto the shop awnings to bring the shutters down.' : 'Hartal! Jump onto the shop awnings to bring the shutters down.', 5);
  },
  *closing(st) {
    st.cutStart(); st.scrolls = []; for (const e of st.ents) if (e instanceof Thrower && !e.bal && e.onScreen(st)) { e.st = 'leave'; }
    yield E.bars(true); st.camLock = 2870;
    const kinds = [['shopkeeper', 0], ['railman', 1], ['student', 0], ['woman', 2], ['shopkeeper', 3], ['student', 1], ['railman', 0], ['woman', 0], ['peasant', 1], ['shopkeeper', 1], ['student', 2], ['woman', 3]];
    const n = Math.min(kinds.length, 4 + st.called * 2), crowd = [];
    for (let i = 0; i < n; i++) { const [k, v] = kinds[i]; const a = st.actor({ kind: k, v, x: st.camX - 30 - i * 14 }); a.walkTo(st.p.x - 26 - i * 12, 50); crowd.push(a); }
    yield 2.4; crowd.forEach(a => { a.flip = false; a.pose = 'stand'; });
    const officer = st.ents.find(e => e instanceof Statue && e.kind === 'officer'); const oh = () => ({ x: officer.x, y: GY - 34 });
    officer.pose = 'give';
    yield E.say(oh, 'Order: Mr Gandhi may not enter Delhi.', { voice: 230 });
    yield E.say(oh, 'You will be sent back.', { voice: 230 });
    officer.pose = 'stand'; st.p.face = -1;
    yield E.say(() => st.gHead(), 'They can stop me. They cannot stop the people.', { voice: 170 });
    for (const a of crowd) a.pose = 'fist';
    yield 0.6; st.camLock = null; st.camLock = st.p.x - 240; yield st.walkP(st.p.x - 260, 38);
    st.addMeter(12);
    const sv = E.save; sv.seen = sv.seen || {}; sv.seen.rowlattHint = true;
    if (st.shutters >= SHOPS2.length && !st.hitScroll) { sv.skill = sv.skill || {}; sv.skill.headband = true; } E.writeSave();
    yield E.fadeTo(1, 1.2);
    yield* this.story(st);
    st.cutDone(); st.finish();
  },
  // ---------------- what happened next (no play) ----------------
  *story(st) {
    E.music('sad', { vol: 0.5 });
    // (1) Amritsar, 10 April
    let sc = st.setScene({ bg: L2.amritsar, cam: 0 });
    const proc = []; [['sikh', 0], ['peasant', 1], ['elder', 0], ['sikh', 1], ['peasant', 3], ['member', 3], ['sikh', 3], ['elder', 1], ['peasant', 0]].forEach(([k, v], i) => proc.push(st.sActor({ kind: k, v, x: 120 - i * 15 })));
    const pol = [0, 1, 2, 3].map(i => st.sActor({ kind: 'armedpolice', v: 0, x: 318 + i * 13, flip: true }));
    sc.flashes = []; sc.over = (b, cx) => { ART2.drawSmoke(b, sc.smoke, cx, true); for (const f of sc.flashes) { b.fillStyle = '#fff4c0'; b.fillRect(Math.round(f.x - cx), f.y - 1, 3, 3); b.fillStyle = '#ffd060'; b.fillRect(Math.round(f.x - cx) - 1, f.y, 5, 1); } };
    sc.update = (dt) => { ART2.updSmoke(sc.smoke, dt, 10); for (const f of sc.flashes) f.t -= dt; sc.flashes = sc.flashes.filter(f => f.t > 0); if (sc.burning) for (const bx of [205, 404]) if (Math.random() < dt * 6) sc.smoke.push({ x: bx + (Math.random() - 0.5) * 40, y: 48, r: 4, a: 0.7, t: 0, grow: 5, fade: 0.12, vx: 4 }); };
    yield E.fadeTo(0, 1.2); E.banner('Amritsar, 10 April 1919');
    proc.forEach((a, i) => a.walkTo(236 - i * 14, 20)); st.scenePan(70, 6); st.setCaption('A peaceful procession moved through the city.'); yield 5.5;
    for (const q of pol) q.pose = 'aim'; yield 0.8;
    for (const q of pol) sc.flashes.push({ x: q.x - 13, y: GY - 14, t: 0.09 }); E.snd.volley(4, 0.15, 0.5);
    st.setCaption('The police fired on the procession.');
    proc.forEach((a, i) => { if (i === 1 || i === 4) { a.moveTo = null; a.walking = false; a.lie = true; a.draw = function (b, cx) { ART2.drawLying(b, this.kind, this.v, this.x - cx, this.y, true); }; } else { a.walkTo(a.x - 220, 60); } });
    yield 3.0; for (const q of pol) q.pose = 'stand';
    sc.burning = true; st.scenePan(260, 4); st.setCaption('Angry crowds attacked banks, post offices\nand railway stations.'); yield 4.5;
    const dyer = st.sActor({ kind: 'officer', v: 0, x: 560 }); const sold = [0, 1, 2].map(i => st.sActor({ kind: 'rifleman', v: 0, x: 580 + i * 14 }));
    dyer.walkTo(430, 26); sold.forEach((s2, i) => s2.walkTo(446 + i * 14, 26));
    st.setCaption('Martial law was imposed.\nGeneral Dyer took command.'); yield 5;
    yield E.fadeTo(1, 1.2); st.setCaption('');
    // (2) Jallianwala Bagh, 13 April
    yield* this.bagh(st);
    // (3) the crawling order
    sc = st.setScene({ bg: L2.lane, sepia: 1 }); sc.sep = 1;
    const cr = [['peasant', 2], ['sikh', 0], ['elder', 1]].map(([k, v], i) => ({ k, v, x: 70 + i * 46 }));
    sc.under = (b, cx) => { for (const c of cr) { c.x += (1 / 60) * 5; b.drawImage(ART2.crawler(c.k, c.v, Math.floor(E.time * 3)), Math.round(c.x - cx - 18), GY - 41); } };
    st.sActor({ kind: 'rifleman', v: 0, x: 34 }); st.sActor({ kind: 'rifleman', v: 0, x: 380, flip: true });
    const sahib = st.sActor({ kind: 'official', v: 0, x: 420, flip: true }); const sal = st.sActor({ kind: 'member', v: 3, x: 300, flip: false });
    yield E.fadeTo(0, 1.2); sahib.walkTo(240, 14);
    E.banner('The Crawling Orders of General Dyer'); st.setCaption('Indians were forced to crawl on this street,\nrub their noses on the ground and salute every British "sahib".');
    yield 3.5; sal.flip = false; sal.pose = 'salute'; yield 4.5;
    yield E.fadeTo(1, 1.2); st.setCaption('');
    // (4) anger spreads
    sc = st.setScene({ bg: L2.office }); sc.update = (dt) => { ART2.updSmoke(sc.smoke, dt, 12); if (Math.random() < dt * 9) sc.smoke.push({ x: [96, 150, 270, 324][Math.floor(Math.random() * 4)] + (Math.random() - 0.5) * 8, y: 66 + Math.random() * 6, r: 3, a: 0.65, t: 0, grow: 6, fade: 0.14, vx: 3 }); };
    sc.over = (b, cx) => ART2.drawSmoke(b, sc.smoke, cx, true);
    const angry = [['peasant', 0], ['sikh', 1], ['shopkeeper', 1], ['railman', 2], ['student', 1], ['peasant', 2], ['worker', 0]].map(([k, v], i) => st.sActor({ kind: k, v, x: 40 + i * 17, pose: 'fist' }));
    const lat = [0, 1, 2].map(i => st.sActor({ kind: 'police', v: 0, x: 300 + i * 18, flip: true, pose: i === 1 ? 'raise' : 'stand' }));
    yield E.fadeTo(0, 1.2);
    st.setCaption('Anger spread across north India: strikes, clashes with the police\nand attacks on government buildings.'); yield 6;
    yield E.fadeTo(1, 1.2); st.setCaption('');
    // (5) Gandhi calls off the movement
    st.setScene({ bg: ASHRAM }); const g = st.sActor({ gandhi: true, x: 250 });
    yield E.fadeTo(0, 1.4); yield 0.6;
    yield E.say(() => g.head(), 'Violence is spreading.', { voice: 160, quiet: true });
    yield E.say(() => g.head(), 'I must call off the movement.', { voice: 160, quiet: true });
    yield 0.5; yield E.bars(false);
  },
  *bagh(st) {
    const sc = st.setScene({ bg: L2.bagh, cam: 210, sepia: 1 }); sc.sep = 0.2;
    // the crowd: full-size people in several rows + small far-away people at the back
    ART.setSeed(5); const R = ART.rnd, ppl = [], minis = [];
    const kinds = [['peasant', 0], ['sikh', 0], ['woman', 1], ['elder', 0], ['child', 0], ['peasant', 2], ['sikh', 2], ['woman', 3], ['child', 2], ['elder', 1], ['peasant', 3], ['sikh', 3], ['member', 1], ['child', 1], ['woman', 0], ['peasant', 1]];
    for (let i = 0; i < 46; i++) { const [k, v] = kinds[i % kinds.length]; const row = i % 5; ppl.push({ k, v: (v + Math.floor(i / 16)) % 4, x: 150 + R() * 360, y: 145 + row * 3, st: R() < 0.55 ? 'sit' : 'stand', t: R() * 3, flip: R() < 0.5, tx: 0 }); }
    for (let i = 0; i < 110; i++) minis.push({ x: 130 + R() * 400, y: 141 + R() * 4, st: 'stand', t: R() * 2, c1: ['#e9e2cf', '#d8cfb7', '#5f7f9a', '#b45a3f', '#cfd6dc'][i % 5], c2: ['#ece4cf', '#d07a2c', '#2f4a7a', '#241a14', '#e8dcb9'][(i * 3) % 5], sk: ART.SKIN[i % 4], vx: 0 });
    const speaker = st.sActor({ kind: 'member', v: 0, x: 315, y: GY - 10, flip: true, pose: 'point' }); speaker.z = 150;
    const drawP = (b, p, cx) => { const x = p.x - cx; if (x < -30 || x > E.VW + 30) return;
      if (p.k === 'child') { ART2.drawChild(b, p.v, p.st === 'down' ? 'lie' : p.st === 'run' ? 'run' : 'stand', Math.floor(p.t * 8), x, p.y, p.flip, p.a); return; }
      if (p.st === 'down') { ART2.drawLying(b, p.k, p.v, x, p.y, p.flip, p.a); return; }
      const pose = p.st === 'run' ? 'walk' : p.st === 'climb' ? 'climb' : p.st === 'cower' ? 'cower' : p.st === 'sit' ? 'sit' : 'stand';
      drawPerson(b, p.k, p.v, pose, Math.floor(p.t * (p.st === 'run' ? 11 : 5)), x, p.y, p.flip, p.a); };
    sc.flashes = [];
    sc.under = (b, cx) => { for (const m of minis) if (m.st !== 'gone') ART2.drawMini(b, m, cx); for (const p of ppl.slice().sort((a, c) => a.y - c.y)) if (p.st !== 'gone') drawP(b, p, cx); };
    sc.over = (b, cx) => { ART2.drawSmoke(b, sc.smoke, cx, false); for (const f of sc.flashes) { b.fillStyle = '#fff4c0'; b.fillRect(Math.round(f.x - cx), f.y - 1, 3, 3); b.fillStyle = '#ffd060'; b.fillRect(Math.round(f.x - cx) - 1, f.y, 5, 1); } };
    sc.update = (dt) => {
      ART2.updSmoke(sc.smoke, dt, 4); for (const f of sc.flashes) f.t -= dt; sc.flashes = sc.flashes.filter(f => f.t > 0);
      for (const p of ppl) { p.t += dt;
        if (p.st === 'run') { const d = p.tx - p.x; if (Math.abs(d) < 2) { p.st = p.goal === 'wall' ? 'climb' : p.goal === 'well' ? 'well' : 'cower'; p.t = 0; } else { p.x += Math.sign(d) * 46 * dt; p.flip = d < 0; } }
        else if (p.st === 'climb') { p.y = Math.max(104, p.y - 14 * dt); if (p.y <= 104) { p.a = Math.max(0, (p.a == null ? 1 : p.a) - dt * 2); if (p.a <= 0) p.st = 'gone'; } }
        else if (p.st === 'well') { p.a = Math.max(0, (p.a == null ? 1 : p.a) - dt * 1.5); if (p.a <= 0) p.st = 'gone'; } }
      for (const m of minis) { m.t += dt; if (m.st === 'run') { m.x += m.vx * dt; if (m.x > 532) { m.x = 532; m.st = 'stand'; } } }
    };
    yield E.fadeTo(0, 1.4); E.banner('Jallianwala Bagh, 13 April 1919');
    st.setCaption('It was Baisakhi. Many villagers had come to the fair.\nThey did not know that martial law had been declared.'); yield st.scenePan(250, 6);
    st.setCaption(''); yield E.say(() => speaker.head(), 'Brothers and sisters, we have gathered here in peace.', { quiet: true });
    // soldiers come in through the only lane
    E.music(null); yield st.scenePan(E.S.M, 3);
    const sold = [], dyer = st.sActor({ kind: 'officer', v: 0, x: 27, y: GY - 6, alpha: 0 });
    for (let i = 0; i < 9; i++) { const s = st.sActor({ kind: 'rifleman', v: 0, x: 27, y: GY - 5 + (i % 2) * 2, alpha: 0 }); sold.push(s); }
    for (let i = 0; i < sold.length; i++) { const s = sold[i]; s.alpha = 1; s.walkTo(54 + i * 8, 26); yield 0.45; }
    dyer.alpha = 1; dyer.walkTo(44, 22); st.setCaption('General Dyer\'s soldiers blocked the only way out.'); yield 3.2;
    for (const s of sold) { s.flip = false; s.pose = 'aim'; } yield 0.8; st.setCaption('');
    yield E.say(() => dyer.head(), 'Fire!', { quiet: true });
    // the firing
    let first = true;
    for (let v = 0; v < 7; v++) {
      for (const s of sold) { sc.flashes.push({ x: s.x + 14, y: s.y - 13, t: 0.08 }); sc.smoke.push({ x: s.x + 15, y: s.y - 14, r: 2, a: 0.7, t: 0, grow: 4, fade: 0.12, vx: 6 }); }
      E.snd.volley(9, 0.25, 0.6);
      if (first) { first = false; for (const p of ppl) { p.st = 'run'; const r = ART.rnd(); p.goal = r < 0.25 ? 'wall' : r < 0.4 ? 'well' : 'away'; p.tx = p.goal === 'well' ? 418 + ART.rnd() * 20 : p.goal === 'wall' ? p.x + (ART.rnd() - 0.5) * 60 : 470 + ART.rnd() * 60; if (p.goal === 'wall') p.y = 146; } for (const m of minis) { m.st = 'run'; m.vx = 30 + ART.rnd() * 30; } speaker.pose = 'cower'; }
      const alive = ppl.filter(p => p.st === 'run' || p.st === 'cower' || p.st === 'climb'); for (const p of alive) if (ART.rnd() < 0.2) { p.st = 'down'; p.y = Math.max(p.y, 146); p.a = 1; }
      for (const m of minis) if (m.st !== 'down' && ART.rnd() < 0.15) m.st = 'down';
      if (v === 1) st.scenePan(200, 6);
      if (v === 2) speaker.draw = function (b, cx) { ART2.drawLying(b, 'member', 0, this.x - cx, GY - 10, true); };
      yield 1.25 + ART.rnd() * 0.5;
    }
    yield 1.2; for (const s of sold) s.pose = 'stand'; yield 1.0;
    for (const s of sold) { s.walkTo(20, 26); } dyer.walkTo(20, 22); yield 1.6; for (const s of [...sold, dyer]) s.alpha = 0;
    E.music('sad', { vol: 0.5 }); st.scenePan(260, 5); yield 1.2;
    st.setCaption('Hundreds of people were killed that day.'); yield 5.5;
    yield E.fadeTo(1, 1.6); st.setCaption('');
  },
};
STAGES.push(ROWLATT);
