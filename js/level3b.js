'use strict';
// ===================== LEVEL 3 · TOWNS (January 1921): school, court, bazaar, bonfire =====================
const TW = 2500;
const SCH = { x0: 160, w: 300, upY: 98 };
class Headmaster { // walks the verandahs; students are too scared to leave while he is close
  constructor() { this.x = 420; this.fl = 0; this.dir = -1; this.t = 0; this.pause = 0; this.sw = 0; }
  get y() { return this.fl ? SCH.upY : GY; }
  update(st, dt) { this.t += dt;
    if (this.sw > 0) { this.sw -= dt; if (this.sw <= 0.6 && !this.swapped) { this.swapped = true; this.fl = 1 - this.fl; } return; }
    if (this.pause > 0) { this.pause -= dt; return; }
    this.x += this.dir * 19 * dt;
    if (this.x < 186) { this.x = 186; this.dir = 1; if (Math.random() < 0.65) { this.sw = 1.2; this.swapped = false; } else this.pause = 0.6 + Math.random(); }
    if (this.x > 438) { this.x = 438; this.dir = -1; this.pause = 0.4 + Math.random() * 1.4; }
    if (Math.random() < dt * 0.18) this.pause = 0.8 + Math.random() * 1.2; }
  near(room) { return this.sw <= 0 && this.fl === room.fl && Math.abs(this.x - room.x) < 48; }
  draw(b, cx) { const a = this.sw > 0 ? Math.abs(this.sw - 0.6) / 0.6 : 1; drawPerson(b, 'headmaster', 0, this.pause > 0 || this.sw > 0 ? 'stand' : 'walk', Math.floor(this.t * 5), this.x - cx, this.y, this.dir < 0, a); }
}
class Room { // a classroom (students) or a courtroom (lawyers) seen through the windows
  constructor(o) { Object.assign(this, { st: 'in', t: 0, scare: 0 }, o); this.fy = this.fl ? (this.court ? 100 : SCH.upY) : GY; }
  update(st, dt) { this.t += dt; if (this.scare > 0) this.scare -= dt; if (this.st === 'out' && this.t > 4.5) this.st = 'gone'; }
  draw(b, cx) {
    const x0 = this.x - cx; if (x0 < -60 || x0 > E.VW + 60) return; const n = this.people.length;
    if (this.st === 'in') {
      // inside: people behind the window sill
      this.people.forEach((pp, i) => { const xx = x0 - (n - 1) * 7 + i * 14; drawPerson(b, pp.k, pp.v, this.court ? (i === 0 ? 'point' : 'stand') : 'sit', 0, xx, this.fy - 2 + (this.court ? 0 : 6), this.court ? i % 2 === 1 : false); });
      if (this.teacher) drawPerson(b, 'teacher', 0, 'point', 0, x0 + 26, this.fy - 2, true);
      b.fillStyle = '#2e2018'; b.fillRect(Math.round(x0 - 30), this.fy - 9, 60, 9); b.fillStyle = this.court ? '#d8d2c4' : '#e9e2d2'; b.fillRect(Math.round(x0 - 29), this.fy - 8, 58, 7);
      if (this.scare > 0) { b.fillStyle = '#f2c14e'; for (let i = 0; i < n; i++) { const xx = Math.round(x0 - (n - 1) * 7 + i * 14); b.fillRect(xx - 1, this.fy - 40, 2, 5); b.fillRect(xx - 1, this.fy - 34, 2, 2); } }
      return; }
    if (this.st === 'out') { // walk away towards the gate and fade
      const t = this.t; this.people.forEach((pp, i) => { const tt = t - i * 0.25; if (tt < 0) return; const a = Math.min(1, tt * 3) * Math.max(0, 1 - Math.max(0, tt - 2.6) / 0.9);
        const k = this.court && !this.keepCoat ? 'lawyerplain' : pp.k; drawPerson(b, k, pp.v, 'walk', Math.floor(tt * 7), x0 + this.go * tt * 34 + i * 3, GY, this.go < 0, a); });
      if (this.teacher) { const tt = t - 1; if (tt > 0) drawPerson(b, 'teacher', 0, 'walk', Math.floor(tt * 7), x0 + 26 + this.go * tt * 34, GY, this.go < 0, Math.min(1, tt * 3) * Math.max(0, 1 - Math.max(0, tt - 2.6) / 0.9)); } }
  }
}
class ClothShop {
  constructor(x, i) { this.x = x + 19; this.i = i; this.st = 'stock'; this.t = 0; }
  update(st, dt) { this.t += dt; }
  draw(b, cx) { const x = this.x - cx; if (x < -40 || x > E.VW + 40) return;
    if (this.st === 'stock') for (let k = 0; k < 3; k++) { b.fillStyle = '#2e2018'; b.fillRect(Math.round(x - 14 + k * 9), 132 - k % 2 * 3, 9, 7); b.fillStyle = ['#7a6aa8', '#c4584c', '#5a8aa8'][k]; b.fillRect(Math.round(x - 13 + k * 9), 133 - k % 2 * 3, 7, 5); }
    drawPerson(b, this.i % 2 ? 'muslimshop' : 'shopkeeper', this.i % 3, this.st === 'giving' && this.t < 0.6 ? 'give' : 'stand', 0, x + 12, GY, true);
    if (this.board) { b.fillStyle = '#2e2018'; b.fillRect(Math.round(x - 16), 104, 32, 9); b.fillStyle = '#efe6cc'; b.fillRect(Math.round(x - 15), 105, 30, 7); b.fillStyle = '#4a7a3a'; b.fillRect(Math.round(x - 12), 107, 24, 3); } }
}
class Handcart {
  constructor(x, i) { this.x = x; this.i = i; this.load = 0; this.t = 0; }
  update(st, dt) { this.t += dt; }
  draw(b, cx) { const x = Math.round(this.x - cx); if (x < -60 || x > E.VW + 60) return;
    drawPerson(b, 'volunteer', this.i, this.cheer > 0 ? 'cheer' : 'stand', Math.floor(this.t * 4), x + 18, GY, true); if (this.cheer > 0) this.cheer -= 1 / 60;
    b.fillStyle = '#2e2018'; b.fillRect(x - 14, GY - 16, 28, 9); b.fillStyle = '#8a5a30'; b.fillRect(x - 13, GY - 15, 26, 7); b.fillStyle = '#5c3f29'; b.fillRect(x + 14, GY - 13, 8, 2);
    for (let k = 0; k < Math.min(6, this.load); k++) { b.fillStyle = '#2e2018'; b.fillRect(x - 12 + (k % 3) * 8, GY - 21 - Math.floor(k / 3) * 5, 8, 6); b.fillStyle = ['#7a6aa8', '#c4584c', '#5a8aa8'][k % 3]; b.fillRect(x - 11 + (k % 3) * 8, GY - 20 - Math.floor(k / 3) * 5, 6, 4); }
    for (const wx of [x - 7, x + 7]) { b.fillStyle = '#2e2018'; b.fillRect(wx - 4, GY - 8, 8, 8); b.fillStyle = '#6b4426'; b.fillRect(wx - 3, GY - 7, 6, 6); } }
}
class Bundle { // a dropped cloth bundle lying on the street
  constructor(x, y) { this.x = x; this.y = y; this.vy = -60; this.t = 0; this.gone = false; }
  update(st, dt) { this.t += dt; if (this.y < GY) { this.vy += 500 * dt; this.y = Math.min(GY, this.y + this.vy * dt); }
    const p = st.p; if (!this.gone && this.t > 0.6 && p.state === 'play' && p.on && Math.abs(p.x - this.x) < 9 && st.carry < 3) { this.gone = true; st.carry++; E.sfx('pick', 0.45); } }
  draw(b, cx) { if (this.gone) return; const x = Math.round(this.x - cx); b.fillStyle = '#2e2018'; b.fillRect(x - 5, Math.round(this.y) - 7, 10, 7); b.fillStyle = '#7a6aa8'; b.fillRect(x - 4, Math.round(this.y) - 6, 8, 5); b.fillStyle = '#c9b48a'; b.fillRect(x - 1, Math.round(this.y) - 6, 2, 5); }
}
function drawBundles(b, x, y, n) { for (let k = 0; k < n; k++) { const yy = y - 6 - k * 5; b.fillStyle = '#2e2018'; b.fillRect(x - 6, yy - 1, 12, 7); b.fillStyle = ['#7a6aa8', '#c4584c', '#5a8aa8'][k % 3]; b.fillRect(x - 5, yy, 10, 5); b.fillStyle = '#c9b48a'; b.fillRect(x - 1, yy, 2, 5); } }

const TOWNS = {
  id: 'towns', name: 'Towns', place: 'A town · January 1921', W: TW, endX: 2090, startX: -14, cls: Stage3,
  firm: { wait: [0.3, 1.4], up: 0.42, win: 0.33, upFast: 0.26, winFast: 0.3, fake: 0.45 }, firmValue: 4,
  counter: { icon(c, x, y) { c.fillStyle = '#2e2018'; c.fillRect(x, y, 42, 38); c.fillStyle = '#e9e2d2'; c.fillRect(x + 4, y + 4, 34, 30); c.fillStyle = '#a8634a'; c.fillRect(x + 8, y + 10, 26, 3); c.fillRect(x + 8, y + 18, 26, 3); c.fillRect(x + 8, y + 26, 18, 3); },
    text: st => st.p.x < 600 ? `Students out  ${st.students} / 20` : st.p.x < 1060 ? `Lawyers out  ${st.lawyers} / 6` : `Bundles  ${st.delivered} / 8` },
  resultLine: st => `Students ${st.students}/20 · Lawyers ${st.lawyers}/6 · Cloth ${st.delivered}/8`,
  signs: [{ x: 310, y: 21, text: 'GOVERNMENT HIGH SCHOOL', size: 24, col: '#f3ead2' }, { x: 780, y: 30, text: 'DISTRICT COURT', size: 26, col: '#f3ead2' }, { x: 496, y: 114, text: 'SCHOOL', size: 17, col: '#f3ead2' },
    ...[1110, 1200, 1300, 1430, 1520, 1610, 1740, 1830].map((x, i) => ({ x: x + 19, y: 109.5, text: i % 2 ? 'FOREIGN CLOTH' : 'MANCHESTER CLOTH', size: 12, col: '#f3ead2', show: st => st.shops[i].st === 'stock' && !st.shops[i].board }))],
  solids() { return [{ x: 0, y: GY, w: TW, h: 40 }, { x: 154, y: 98, w: 312, h: 4, oneWay: true }, { x: 130, y: 134, w: 14, h: 4, oneWay: true }, { x: 144, y: 118, w: 12, h: 4, oneWay: true },
    { x: 696, y: 100, w: 168, h: 4, oneWay: true },
    { x: 1252, y: 132, w: 18, h: 18 }, { x: 1478, y: 130, w: 22, h: 20 }, { x: 1572, y: 128, w: 26, h: 22 }, { x: 1792, y: 132, w: 20, h: 18 }]; },
  build() { return { layers: layerSet([[ART.skyLayer(ART3.T_SKY, [[60, 20, 28], [220, 14, 36]]), 0], [ART3.townsFar(640), 0.3]]), decor: ART3.townsArt(TW) }; },
  entities(st) {
    st.students = 0; st.lawyers = 0; st.delivered = 0; st.carry = 0; st.hm = new Headmaster();
    const kid = (v, col) => ({ k: col ? 'member' : 'student', v });
    st.rooms = [
      new Room({ x: 205, fl: 0, people: [0, 1, 2, 3].map(v => kid(v)), go: 1 }), new Room({ x: 285, fl: 0, teacher: true, people: [1, 2, 3, 0].map(v => kid(v)), go: 1 }), new Room({ x: 365, fl: 0, people: [2, 3, 0, 1].map(v => kid(v)), go: 1 }),
      new Room({ x: 230, fl: 1, people: [3, 1, 2, 0].map(v => kid(v, true)), go: 1, college: true }), new Room({ x: 320, fl: 1, people: [0, 2, 1, 3].map(v => kid(v)), go: 1 }),
      new Room({ x: 700 + 30, fl: 0, court: true, people: [{ k: 'lawyer', v: 0 }, { k: 'lawyer', v: 1 }], go: 1 }), new Room({ x: 840, fl: 0, court: true, people: [{ k: 'lawyer', v: 2 }, { k: 'lawyer', v: 0 }], go: -1 }),
      new Room({ x: 780, fl: 1, court: true, people: [{ k: 'lawyer', v: 1 }, { k: 'lawyer', v: 2 }], go: 1, judge: true })];
    st.shops = [1110, 1200, 1300, 1430, 1520, 1610, 1740, 1830].map((x, i) => new ClothShop(x, i));
    st.carts = [1404, 1704, 1944].map((x, i) => new Handcart(x, i));
    st.coats = [];
    const pol = [new Police(612, 14), new Police(760, 10, { fast: true }), new Police(808, 10), new Police(1360, 16), new Police(1660, 14, { fast: true })].map((q, i) => (q.id = i, q));
    return [st.hm, ...st.rooms, ...st.shops, ...st.carts, ...pol];
  },
  cleared: () => true,
  runSpeed: st => PHY.RUN - st.carry * 9,
  jumpSpeed: st => PHY.JUMP - st.carry * 14,
  drawOnHero(st, b, cx, p) { if (st.carry && p.state !== 'firming') drawBundles(b, Math.round(p.x - cx), Math.round(p.y - 27), st.carry); },
  dropAll(st) { const p = st.p; for (let k = 0; k < st.carry; k++) st.ents.push(new Bundle(p.x + (k - 1) * 10 - p.face * 6, p.y - 30 - k * 5)); st.carry = 0; },
  firmPress(st) { if (st.carry && st.nearPolice()) { TOWNS.dropAll(st); st.showHint('You put the cloth down to stand firm. Walk over it to pick it up again.', 3); } Stage.prototype.firmPress.call(st); },
  callPress(st) {
    const p = st.p;
    const room = st.rooms.find(r => r.st === 'in' && Math.abs(p.x - r.x) < 28 && Math.abs(p.y - r.fy) < 6);
    if (room) { p.frame = 'call'; st.callT = 0.7;
      if (!room.court && st.hm.near(room)) { room.scare = 1.6; E.say(() => ({ x: room.x, y: room.fy - 30 }), 'The headmaster is watching! We cannot come.', { auto: 1.6, voice: 380 }); E.sfx('select', 0.3); return; }
      E.say(() => st.gHead(), room.court ? 'Lawyers, leave these British courts!' : 'Come out of the government school!', { auto: 1.1, voice: 170 });
      E.run(function* () { yield 0.5; room.st = 'out'; room.t = 0; room.x = room.x; E.sfx('good', 0.5);
        if (room.court) { st.lawyers += 2; st.addMeter(5, room.x, room.fy - 40); E.say(() => ({ x: room.x, y: GY - 34 }), 'We give up our practice!', { auto: 1.4, voice: 300 }); st.coats.push(room.x); }
        else { st.students += 4; st.addMeter(5, room.x, room.fy - 40); E.say(() => ({ x: room.x, y: room.fy - 30 }), room.teacher ? 'I resign too. Come, children.' : room.college ? 'No more British college for us!' : 'We are with you, Bapu!', { auto: 1.4, voice: room.teacher ? 260 : 380 }); }
        if (room.fl) room.fy = GY; }());
      return; }
    const shop = st.shops.find(s => s.st === 'stock' && Math.abs(p.x - s.x) < 22 && p.on && Math.abs(p.y - GY) < 3);
    if (shop) { p.frame = 'call'; st.callT = 0.7;
      if (st.carry >= 3) { st.showHint('You can carry 3 bundles. Take them to a handcart first.', 3); return; }
      E.say(() => st.gHead(), 'Give up foreign cloth!', { auto: 0.9, voice: 170 });
      E.run(function* () { yield 0.5; shop.st = 'giving'; shop.t = 0; st.carry++; E.sfx('pick', 0.5);
        E.say(() => ({ x: shop.x + 12, y: GY - 34 }), shop.i === 4 ? 'No more foreign cloth in my shop!' : ['Take it, Bapu.', 'Here, burn it!', 'Swadeshi from today!'][shop.i % 3], { auto: 1.3, voice: 300 });
        if (shop.i === 4) { yield 1.0; shop.board = true; } if (!st.carryHint) { st.carryHint = true; st.showHint('Carry the cloth to the volunteers\' handcart. It is heavy: you are slower and jump lower.', 4.5); } }());
      return; }
    return false;
  },
  tick(st, dt) {
    const p = st.p;
    if (st.carry && ((p.hurt > 0 && !st.wasHurt) || (p.state === 'kneel' && st.prevState !== 'kneel'))) { TOWNS.dropAll(st); }
    st.wasHurt = p.hurt > 0; st.prevState = p.state;
    for (const c of st.carts) if (st.carry && p.on && Math.abs(p.x - c.x) < 16) { const n = st.carry; st.delivered += n; c.load += n; st.carry = 0; c.cheer = 1.2; st.addMeter(4 * n, c.x, GY - 44); E.sfx('good', 0.5); E.say(() => ({ x: c.x + 18, y: GY - 34 }), 'Into the cart, for the bonfire!', { auto: 1.2, voice: 300 }); }
    st.ents = st.ents.filter(e => !(e instanceof Bundle && e.gone));
    const hintAt = (x, key, text, dur) => { st.hinted = st.hinted || {}; if (!st.hinted[key] && p.x > x) { st.hinted[key] = true; st.showHint(text, dur || 5); } };
    hintAt(150, 'school', E.touchMode ? 'Stand at a classroom and tap Talk. Upstairs too! But wait until the headmaster walks away.' : 'Stand at a classroom and press C. Upstairs too! But wait until the headmaster walks away.', 6);
    hintAt(640, 'court', 'Call the lawyers out of the courtrooms. Upstairs too!', 4);
    hintAt(1080, 'bazaar', 'Call at the foreign-cloth shops. The shopkeepers will hand over the cloth.', 4.5);
  },
  drawMid(st, b, cx) {
    // stone steps up to the school verandah
    for (const [x, y, w] of [[130, 134, 14], [144, 118, 12]]) { const xx = Math.round(x - cx); b.fillStyle = '#2e2018'; b.fillRect(xx, y, w, GY - y); b.fillStyle = '#b8ae96'; b.fillRect(xx + 1, y + 1, w - 2, GY - y - 1); b.fillStyle = '#d8d0ba'; b.fillRect(xx + 1, y + 1, w - 2, 2); }
    // judge on the high bench (upstairs room)
    const jx = Math.round(812 - cx); if (jx > -40 && jx < E.VW + 40) { drawPerson(b, 'judge', 0, 'stand', 0, jx, 100, true); b.fillStyle = '#2e2018'; b.fillRect(jx - 14, 84, 28, 16); b.fillStyle = '#6b4426'; b.fillRect(jx - 13, 85, 26, 15); b.fillStyle = '#8a5a30'; b.fillRect(jx - 13, 85, 26, 2); }
    // court balcony (upstairs courtroom)
    const bx = Math.round(696 - cx); if (bx > -180 && bx < E.VW + 10) { b.fillStyle = '#2e2018'; b.fillRect(bx, 100, 168, 5); b.fillStyle = '#c9c4b4'; b.fillRect(bx, 100, 168, 3); b.fillStyle = '#efebe0'; b.fillRect(bx, 100, 168, 1);
      b.fillStyle = '#8a8272'; for (let i = 0; i < 168; i += 6) b.fillRect(bx + i, 92, 1, 8); b.fillRect(bx, 91, 168, 2); }
    // stalls and parked carts in the bazaar
    for (const [x, y, w, k] of [[1252, 132, 18, 0], [1478, 130, 22, 1], [1572, 128, 26, 2], [1792, 132, 20, 0]]) { const xx = Math.round(x - cx); if (xx < -30 || xx > E.VW + 30) continue;
      b.fillStyle = '#2e2018'; b.fillRect(xx, y, w, GY - y); b.fillStyle = k === 2 ? '#8a5a30' : '#a07a4a'; b.fillRect(xx + 1, y + 1, w - 2, GY - y - 2);
      for (let i = 0; i < w - 4; i += 4) { b.fillStyle = ['#d8a03a', '#b8322e', '#5f7f4a'][(i / 4 + k) % 3]; b.fillRect(xx + 2 + i, y - 2, 3, 3); } }
    // coats laid on the court steps
    st.coats.forEach((x, i) => { const xx = Math.round(760 + i * 14 - cx); b.fillStyle = '#18181c'; b.fillRect(xx, GY - 4 - (i % 2) * 4, 12, 3); b.fillRect(xx + 1, GY - 5 - (i % 2) * 4, 4, 1); });
  },
  *opening(st) {
    st.cutStart(); E.bars(true); st.p.x = -20;
    yield E.fadeTo(0, 1.0); E.banner('January 1921');
    st.walkP(70, 55); yield 1.6;
    yield E.say(() => st.gHead(), 'The Non-Cooperation Movement has begun!', { voice: 170 });
    yield E.say(() => st.gHead(), 'Students will leave government schools. Lawyers will leave the courts. Foreign cloth will burn!', { voice: 170 });
    yield E.bars(false); st.cutDone(); st.play();
  },
  *closing(st) {
    st.cutStart(); st.policeWalkOff(); yield E.bars(true); st.lock(); const p = st.p;
    st.camLock = 2080; st.walkP(2140, 50);
    const n = st.delivered;
    const carts = st.carts.map((c, i) => st.actor({ kind: 'volunteer', v: i, x: 1960 - i * 26, flip: false }));
    const crowd = [['peasant', 0], ['woman', 1], ['student', 2], ['muslimshop', 0], ['woman', 3], ['peasant', 2], ['sikh', 0], ['student', 1], ['elder', 0], ['woman', 0]].map(([k, v], i) => st.actor({ kind: k, v, x: 2268 + (i % 5) * 15 + Math.floor(i / 5) * 7, y: GY - Math.floor(i / 5) * 2, flip: true }));
    carts.forEach((a, i) => a.walkTo(2180 + i * 14, 50)); yield 2.6; p.face = 1;
    st.heap = Math.max(1, n); yield 0.6;
    if (n === 0) { yield E.say(() => st.gHead(), 'Not much cloth reached us today... but the people have begun.', { voice: 170 }); }
    p.frameHold = 'call'; p.frame = 'call'; yield 0.6; carts[0].walkTo(2196, 30); yield 0.6; carts[0].pose = 'give';
    st.fire = 0.01; E.sfx('good', 0.5); for (const a of crowd) a.pose = 'cheer';
    yield 2.0; p.frameHold = null; st.addMeter(8);
    st.setCaption('The import of foreign cloth halved between 1921 and 1922.'); yield 3.6;
    st.setCaption('Indian textile mills and handlooms made more cloth.'); yield 3.2; st.setCaption('');
    yield E.fadeTo(1, 1.0); st.fire = 0; st.heap = 0;
    // ---- some months later
    E.music('sad', { vol: 0.38 });
    st.setScene({ bg: L3S.khadi() }); const dad = st.sActor({ kind: 'peasant', v: 1, x: 20 }), mom = st.sActor({ kind: 'woman', v: 2, x: 4 }), kidA = st.sActor({ kind: 'child', v: 0, x: -10 });
    st.sActor({ kind: 'shopkeeper', v: 2, x: 74, flip: true }); st.sActor({ kind: 'shopkeeper', v: 0, x: 270, flip: true });
    yield E.fadeTo(0, 0.9); E.banner('Some months later');
    dad.walkTo(56, 34); mom.walkTo(40, 34); kidA.walkTo(28, 34); yield () => !dad.moveTo;
    st.scene.ui = (c, s2) => drawSigns(s2, c, [{ x: 58, y: 107.5, text: 'KHADI', size: 16, col: '#f3ead2' }, { x: 255, y: 111.5, text: 'MILL CLOTH', size: 13, col: '#f3ead2' }]); yield 0.8;
    yield E.say(() => dad.head(), 'Khadi costs too much. We cannot buy it.', { voice: 300 }); dad.pose = 'sad';
    dad.pose = 'stand'; dad.walkTo(248, 34); mom.walkTo(232, 34); kidA.walkTo(220, 34); yield 2.6;
    st.setCaption('Khadi was often more expensive than mill cloth.\nPoor people could not afford it.'); yield 3.6; st.setCaption('');
    yield E.fadeTo(1, 0.9);
    st.setScene({ bg: L3S.townSlice(st, 'school', 250, 360) }); const hm = st.sActor({ kind: 'headmaster', x: 236, flip: true });
    const back = [['student', 0], ['student', 1], ['teacher', 0], ['student', 2], ['student', 3], ['student', 1]].map(([k, v], i) => st.sActor({ kind: k, v, x: 20 - i * 16 }));
    yield E.fadeTo(0, 0.9); back.forEach((a, i) => a.walkTo(214 + i * 6, 32)); yield 3.0; hm.pose = 'cheer';
    st.setCaption('Students and teachers began trickling back\nto government schools.'); yield 3.4; st.setCaption('');
    yield E.fadeTo(1, 0.9);
    st.setScene({ bg: L3S.townSlice(st, 'court', 600, 440), cam: 40 }); const coats = st.scene.front; const coatSpr = L3S.coat(); [0, 1, 2].forEach(i => coats.push({ img: coatSpr, x: 158 + i * 16, y: GY - 6 }));
    const lw = [0, 1, 2].map(v => st.sActor({ kind: 'lawyerplain', v, x: 50 - v * 18 }));
    yield E.fadeTo(0, 0.9); lw.forEach((a, i) => a.walkTo(160 + i * 16, 32)); yield 3.4;
    lw.forEach(a => { a.kind = 'lawyer'; }); coats.length = 0; E.sfx('pick', 0.3); yield 0.6; lw.forEach((a, i) => a.walkTo(190 + i * 4, 26)); yield 0.6;
    st.setCaption('Lawyers joined back work in government courts.'); yield 2.6; yield (() => { for (const a of lw) a.alpha = Math.max(0, a.alpha - 1 / 40); return lw[0].alpha <= 0; }); st.setCaption('');
    yield E.fadeTo(1, 0.9);
    st.setScene({ bg: L3S.townSlice(st, 'street', 1360, 360) }); const g = st.sActor({ gandhi: true, x: 40 });
    yield E.fadeTo(0, 1.0); g.walkTo(170, 26); yield () => !g.moveTo;
    st.setCaption('Alternative Indian institutions were slow to come up.'); yield 3.4; st.setCaption('');
    yield E.say(() => g.head(), '...', { voice: 150 }); yield 1.2;
    yield E.fadeTo(1, 1.0); st.setScene(null); yield E.fadeTo(0, 0.4);
    const sv = E.save; if (st.students >= 20) { sv.skill = sv.skill || {}; sv.skill.schoolbag = true; }
    yield E.bars(false); st.cutDone(); st.finish();
  },
  drawFront(st, b, cx) {
    if (!st.heap) return; const n = st.delivered, x = Math.round(2214 - cx), w = 18 + n * 4, h = 6 + n * 2;
    for (let j = 0; j < h; j++) { const ww = Math.round(w * (1 - j / h * 0.7)); for (let i = 0; i < ww; i++) { b.fillStyle = ['#7a6aa8', '#c4584c', '#5a8aa8', '#c9b48a'][((i >> 2) + (j >> 1)) % 4]; b.fillRect(x - Math.round(ww / 2) + i, GY - 1 - j, 1, 1); } }
    if (st.fire > 0) { st.fire = Math.min(1, st.fire + 1 / 90); const fh = (14 + n * 7) * st.fire;
      for (const [k, col] of [[1, '#c4482c'], [0.72, '#f2a03a'], [0.42, '#fff0a0']]) { const hh = fh * k, ww = w * 0.42 * k; for (let j = 0; j < hh; j++) { const half = ww * Math.pow(1 - j / hh, 0.8) * (0.85 + 0.15 * Math.sin(E.time * 14 + j * 0.5)); const sway = Math.sin(E.time * 6 + j * 0.15) * j * 0.06; b.fillStyle = col; b.fillRect(Math.round(x - half + sway), Math.round(GY - h * 0.6 - j), Math.max(1, Math.round(half * 2)), 1); } }
      for (let i = 0; i < 26 + n * 3; i++) { const a = (i * 2.3 + E.time * 9) % 1, xx = x + Math.round(Math.sin(i * 7.1) * w * 0.4 * (1 - a)), yy = GY - h * 0.5 - a * fh;
      b.fillStyle = a < 0.3 ? '#fff0a0' : a < 0.6 ? '#f2a03a' : '#c4482c'; b.globalAlpha = 1 - a * 0.6; b.fillRect(xx, Math.round(yy), 2 + (a < 0.4 ? 1 : 0), 3); } b.globalAlpha = 1;
      if (Math.random() < 0.3) st.parts.push({ x: 2214 + (Math.random() - 0.5) * w * 0.5, y: GY - h - fh * 0.6, vx: (Math.random() - 0.5) * 8, vy: -30, t: 0, life: 1.4, c: '#8a8278', s: 2 }); }
  },
};
L3S.khadi = () => L3S._.khadi || (L3S._.khadi = ART3.khadiShop(340));
L3S.townSlice = (st, key, x0, w) => L3S._['t_' + key] || (L3S._['t_' + key] = ART3.sceneFromStage(STAGE_ART.towns || st.art, x0, Math.max(w, 440)));
L3S.coat = () => { if (L3S._.coat) return L3S._.coat; const c = document.createElement('canvas'); c.width = 12; c.height = 6; const b = c.getContext('2d'); b.fillStyle = '#18181c'; b.fillRect(0, 2, 12, 3); b.fillRect(1, 0, 4, 2); b.fillStyle = '#f4f0e6'; b.fillRect(2, 1, 1, 1); return (L3S._.coat = c); };
STAGES.push(TOWNS);
