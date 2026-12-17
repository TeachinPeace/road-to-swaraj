'use strict';
// ===================== Road to Swaraj - ART for Level 2 (Rowlatt Satyagraha) =====================
const ART2 = (() => {
const { pg, P, R, tone, hash, setSeed, rnd, GY, shadeOf, grid, gs, gg, gEll, gRect, gLine, outline, gridCanvas, tri, SKIN, SPEC, outlineCanvas } = ART;
const VH = 180;

// ---------- palettes ----------
const WALLS = [
  { wall: ['#b48f5a', '#c9a66c', '#d8b97f', '#e4c994'], trim: ['#7d6040', '#e9dcc0'], shut: '#4f6f5a' },   // ochre
  { wall: ['#b07a68', '#c98f7a', '#d9a28c', '#e6b8a2'], trim: ['#7a4e40', '#f0e2d2'], shut: '#3f5f7a' },   // pink wash
  { wall: ['#7f97a6', '#8fa7b5', '#a3bac6', '#b7cbd4'], trim: ['#56687a', '#e8eef0'], shut: '#7a4a2e' },   // blue wash
  { wall: ['#c6bfae', '#d9d2c0', '#e5dfcf', '#efeadc'], trim: ['#8a826f', '#f6f2e6'], shut: '#5a6f3a' },   // white wash
  { wall: ['#9a7058', '#ad8066', '#bf9276', '#cfa488'], trim: ['#6a4a36', '#e4d4c0'], shut: '#2f5a5a' },   // old brick-red plaster
];
const WOOD = ['#3d2a1c', '#5c3f29', '#73523a', '#8b6a4a'];
const AWN = [['#a8322e', '#efe4cc'], ['#3e6a4a', '#efe4cc'], ['#2f5a8a', '#efe4cc'], ['#c9772f', '#f3e8d0'], ['#6a3a6a', '#efe4cc']];
const BAL_Y = 92;      // feet line of people standing on a balcony
const AWN_Y = 115;     // walkable top of a shop awning
const SHOP_W = 38;     // shop opening width (opening from y 120 to the ground)

// ---------- one town building: shop below, windows / balcony above ----------
function building(g, b) {
  const pal = WALLS[(b.pal || 0) % WALLS.length], x0 = b.x, w = b.w, top = b.top;
  for (let y = top; y < GY; y++) for (let x = x0; x < x0 + w; x++) {
    let v = 0.6 + (hash(x >> 2, y >> 2) - 0.5) * 0.16 - (x > x0 + w - 5 ? 0.3 : 0) - (x < x0 + 2 ? 0.12 : 0);
    if (hash((x >> 3) + b.x, y >> 4) > 0.87 && y > top + 18) v -= 0.1; if (y > GY - 14) v -= 0.06;
    P(g, x, y, tone(pal.wall, v, x, y));
  }
  // cornice + parapet
  R(g, x0 - 2, top - 1, w + 4, 3, pal.trim[0]); R(g, x0 - 2, top + 2, w + 4, 1, pal.trim[1]);
  for (let i = 1; i < w - 2; i += 7) { R(g, x0 + i, top - 5, 4, 4, pal.trim[0]); R(g, x0 + i + 1, top - 4, 2, 2, pal.trim[1]); }
  if (b.dome) { const cx = x0 + Math.round(w / 2); for (let y = -9; y <= 0; y++) for (let x = -9; x <= 9; x++) if (x * x + y * y * 1.2 <= 81) P(g, cx + x, top - 5 + y, tone(['#c9c2b0', '#ddd6c4', '#efe9da'], 0.7 - x / 14 - y / 30, x, y)); R(g, cx, top - 19, 1, 6, '#c9a24a'); }
  // floor band
  R(g, x0, 105, w, 2, pal.trim[0]); R(g, x0, 107, w, 1, pal.trim[1]);
  const bal = b.balcony;
  // upper windows (arched, with shutters)
  const rows = [top + 12]; if (top + 12 + 40 < 100) rows.push(top + 12 + 34);
  for (const wy of rows) for (let wx = x0 + 7; wx + 10 < x0 + w - 3; wx += 19) {
    if (bal && wx + 12 > bal.x - 6 && wx < bal.x + bal.w + 6) continue; if (wy + 16 > 102) continue;
    R(g, wx - 1, wy - 1, 11, 17, pal.trim[0]); R(g, wx, wy + 1, 9, 14, '#2a2220');
    R(g, wx + 1, wy, 7, 1, '#2a2220'); R(g, wx + 2, wy - 1, 5, 1, pal.trim[0]);
    R(g, wx, wy + 3, 2, 12, pal.shut); R(g, wx + 7, wy + 3, 2, 12, pal.shut); R(g, wx, wy + 15, 9, 1, pal.trim[1]);
    if (hash(wx, wy) > 0.6) R(g, wx + 3, wy + 4, 3, 10, '#5a4a3a');
  }
  // balcony (jharokha): back recess, door, little roof, floor and brackets. The railing is drawn in front at run time.
  if (bal) {
    const bx = bal.x, bw = bal.w;
    R(g, bx - 1, BAL_Y - 30, bw + 2, 30, shadeOf(pal.wall[0], 0.85)); R(g, bx + Math.round(bw / 2) - 6, BAL_Y - 25, 12, 25, '#2a2220'); R(g, bx + Math.round(bw / 2) - 7, BAL_Y - 26, 14, 1, pal.trim[0]);
    for (let y = 0; y < 4; y++) R(g, bx - 4 + y, BAL_Y - 34 + y, bw + 8 - y * 2, 1, y === 0 ? WOOD[0] : WOOD[2 - (y & 1)]);
    for (const px of [bx - 2, bx + bw]) R(g, px, BAL_Y - 31, 2, 31, WOOD[1]);
    R(g, bx - 3, BAL_Y, bw + 6, 3, WOOD[1]); R(g, bx - 3, BAL_Y + 3, bw + 6, 1, WOOD[0]);
    for (let i = 0; i < bw; i += 8) for (let k = 0; k < 4; k++) R(g, bx + i + k, BAL_Y + 4 + k, 3 - Math.min(2, k), 1, WOOD[0]);
    if (b.railDecor) railingPix(g, bx, bw);
  }
  // ground floor
  R(g, x0 - 1, GY - 3, w + 2, 3, pal.trim[0]);
  if (b.shop != null) {
    const sx = b.shop;
    R(g, sx - 2, 118, SHOP_W + 4, GY - 118, pal.trim[0]); R(g, sx, 120, SHOP_W, GY - 120, '#2a1f18');
    const sc = ['#c9a24a', '#3e5a7a', '#8a2f2a', '#e9dcc0', '#2f5a3a'][(b.pal + sx) % 5];
    R(g, sx + 1, 108, SHOP_W - 2, 6, WOOD[0]); R(g, sx + 2, 109, SHOP_W - 4, 4, sc);
    const ink = sc === '#e9dcc0' ? '#5a2f2a' : '#f3ead2'; for (let i = 0; i < SHOP_W - 10; i += 5) { R(g, sx + 5 + i, 110 + (i % 2), 3, 1, ink); P(g, sx + 6 + i, 111, ink); }
    awning(g, sx - 4, SHOP_W + 8, AWN[(sx >> 3) % AWN.length]);
  }
  if (b.door != null) { const dx = b.door; R(g, dx - 2, GY - 30, 16, 30, WOOD[0]); for (let y = 0; y < 28; y++) for (let x = 0; x < 12; x++) P(g, dx + x, GY - 28 + y, x === 6 ? WOOD[0] : (y % 9 === 4 ? WOOD[0] : tone(WOOD, 0.55 + (x < 3 ? 0.2 : 0), x, y))); P(g, dx + 4, GY - 14, '#c9a24a'); P(g, dx + 8, GY - 14, '#c9a24a'); R(g, dx - 3, GY - 32, 18, 2, pal.trim[0]); }
}
function awning(g, x, w, cols) {
  for (let y = 0; y < 7; y++) for (let i = 0; i < w; i++) { let c = ((i >> 2) & 1) ? cols[1] : cols[0]; if (y === 0) c = shadeOf(cols[0], 0.7); else if (y < 3 && !((i >> 2) & 1)) c = shadeOf(cols[0], 1.1); P(g, x + i, AWN_Y + y, c); }
  for (let i = 0; i < w; i += 4) { R(g, x + i + 1, AWN_Y + 7, 2, 1, ((i >> 2) & 1) ? cols[1] : cols[0]); }
  R(g, x - 1, AWN_Y, 1, 8, '#2e2018'); R(g, x + w, AWN_Y, 1, 8, '#2e2018');
  for (const px of [x + 1, x + w - 2]) R(g, px, AWN_Y + 7, 1, 5, WOOD[0]);
}
function railingPix(g, bx, bw) { R(g, bx - 3, BAL_Y - 9, bw + 6, 2, WOOD[1]); R(g, bx - 3, BAL_Y - 9, bw + 6, 1, WOOD[3]); for (let i = -2; i < bw + 3; i += 3) R(g, bx + i, BAL_Y - 7, 1, 7, WOOD[2]); R(g, bx - 3, BAL_Y - 3, bw + 6, 1, WOOD[1]); }
// railing drawn on top of a person standing on the balcony
function drawRailing(b, bx, bw, cx) { const x = Math.round(bx - cx); b.fillStyle = WOOD[1]; b.fillRect(x - 3, BAL_Y - 9, bw + 6, 2); b.fillStyle = WOOD[3]; b.fillRect(x - 3, BAL_Y - 9, bw + 6, 1); b.fillStyle = WOOD[2]; for (let i = -2; i < bw + 3; i += 3) b.fillRect(x + i, BAL_Y - 7, 1, 7); b.fillStyle = WOOD[1]; b.fillRect(x - 3, BAL_Y - 3, bw + 6, 1); b.fillStyle = '#2e2018'; b.fillRect(x - 4, BAL_Y - 10, bw + 8, 1); }

// ---------- street ground ----------
function streetGround(g, x0, x1) {
  for (let x = x0; x < x1; x++) {
    for (let y = GY; y < GY + 3; y++) P(g, x, y, y === GY ? '#a59b88' : ((x % 11) === 0 ? '#6e6658' : '#8d8576'));
    for (let y = GY + 3; y < VH; y++) { let v = 0.75 - (y - GY) / 40 + (hash(x >> 1, y >> 1) - 0.5) * 0.18; if (Math.abs(y - 166 - Math.sin(x / 70) * 2) < 1) v -= 0.2; if (Math.abs(y - 173 + Math.sin(x / 50) * 1.5) < 1) v -= 0.15; P(g, x, y, tone(['#6e5b46', '#806a52', '#957d62', '#a88f72'], v, x, y)); }
    if (hash(x, 7) > 0.93) { const py = GY + 6 + Math.floor(hash(x, 9) * 20); P(g, x, py, '#5e4c3a'); P(g, x + 1, py, '#c2ae90'); }
  }
}
// ---------- far town silhouette (parallax) ----------
function cityFar(W) {
  const g = pg(W, VH); setSeed(31);
  const c = ['#a99f8e', '#b4aa98', '#bfb5a2'];
  let x = 0; while (x < W) { const bw = 16 + Math.floor(rnd() * 30), bh = 22 + Math.floor(rnd() * 34); for (let i = 0; i < bw && x + i < W; i++) for (let y = 132 - bh; y < VH; y++) P(g, x + i, y, tone(c, 0.5 + (i === bw - 1 ? -0.3 : 0) + (y < 134 - bh ? 0.3 : 0), i, y));
    for (let i = 3; i < bw - 3; i += 5) for (let y = 138 - bh; y < 128; y += 8) P(g, x + i, y, '#9a9080'); x += bw; }
  // minaret
  const mx = 150; for (let y = 36; y < 132; y++) R(g, mx - 3 + (y < 60 ? 1 : 0), y, y < 60 ? 5 : 7, 1, y % 14 === 0 ? '#9a9080' : '#c4baa6');
  for (const ry of [58, 86]) R(g, mx - 6, ry, 13, 3, '#a99f8e');
  for (let y = -6; y <= 0; y++) for (let x2 = -4; x2 <= 4; x2++) if (x2 * x2 + y * y * 0.7 <= 16 + y * 1.5) P(g, mx + x2 - 1, 36 + y, '#c9bfa9'); R(g, mx - 1, 26, 1, 5, '#b4aa98');
  // dome
  const dx = 420; for (let y = -20; y <= 0; y++) for (let x2 = -22; x2 <= 22; x2++) if (x2 * x2 + y * y * 1.3 <= 484) P(g, dx + x2, 96 + y, tone(['#b4aa98', '#c4baa6', '#d0c6b2'], 0.6 - x2 / 50, x2, y)); R(g, dx - 24, 96, 48, 36, '#b4aa98'); R(g, dx, 70, 1, 6, '#c9a24a');
  // temple shikhara
  const tx = 560; for (let y = 0; y < 60; y++) { const hw = Math.round(14 * Math.pow(y / 60, 0.7)); for (let x2 = -hw; x2 <= hw; x2++) P(g, tx + x2, 72 + y, ((y >> 2) & 1) && Math.abs(x2) < hw ? '#b9ae99' : '#c8bda7'); } R(g, tx - 2, 66, 5, 6, '#c9a24a'); R(g, tx, 60, 1, 6, '#8a3a2a'); R(g, tx + 1, 60, 4, 3, '#c8642e');
  return g.done();
}
const STREET_SKY = ['#a9c6da', '#bcd2df', '#d0dcdf', '#e3e2d6', '#efe2c8'];

// ---------- special places along the street ----------
function levelCrossing(g, x) {
  for (let i = 0; i < 70; i++) for (let y = GY; y < GY + 8; y++) P(g, x + i, y, tone(['#6a6660', '#7c7870', '#8f8a80'], 0.6 + (hash(i, y) - 0.5) * 0.4, i, y));
  for (let i = 0; i < 70; i += 6) R(g, x + i, GY + 2, 4, 2, '#5a3d24');
  for (const rx of [x + 20, x + 46]) { R(g, rx, GY - 2, 4, 3, '#55585c'); R(g, rx, GY - 2, 4, 1, '#b7bcc0'); }
  // gatekeeper's hut
  const hx = x + 52; for (let y = GY - 30; y < GY; y++) R(g, hx, y, 22, 1, tone(['#8a5a3a', '#a06a46', '#b47c54'], 0.6 - (y < GY - 26 ? 0.3 : 0), 0, y)); R(g, hx + 8, GY - 20, 7, 20, '#2a1f18');
  for (let y = 0; y < 6; y++) R(g, hx - 3 + y, GY - 36 + y, 28 - y * 2, 1, y === 0 ? '#4a2e1f' : '#7a3e28'); R(g, hx + 3, GY - 26, 4, 4, '#2a2220');
  // lifted barrier boom (striped) + signal post
  R(g, x + 6, GY - 22, 4, 22, '#3a3a40'); for (let i = 0; i < 44; i++) { const yy = GY - 22 - i; R(g, x + 7, yy, 2, 1, ((i >> 2) & 1) ? '#f3ead2' : '#b8322e'); }
  R(g, x + 36, GY - 64, 2, 64, '#4a4a50'); R(g, x + 38, GY - 62, 12, 3, '#b8322e'); R(g, x + 38, GY - 61, 12, 1, '#f3ead2'); R(g, x + 34, GY - 66, 6, 3, '#2a2a30'); P(g, x + 36, GY - 65, '#e86a3a');
}
function collegeGate(g, x) {
  // the college building, set back behind the gate
  const bx = x - 30, bw = 140, top = 70;
  for (let y = top; y < GY - 8; y++) for (let i = 0; i < bw; i++) { const row = y >> 2, off = (row & 1) * 3; P(g, bx + i, y, (y % 4 === 3 || (i + off) % 7 === 6) ? '#7a4a38' : tone(['#9a5a42', '#ad6a4e', '#bd7a5a'], 0.55 + (hash(i >> 2, y >> 2) - 0.5) * 0.3, i, y)); }
  R(g, bx - 2, top - 3, bw + 4, 3, '#e4d4c0'); for (let i = 4; i < bw - 6; i += 14) { R(g, bx + i, top + 14, 9, 30, '#e4d4c0'); R(g, bx + i + 1, top + 16, 7, 28, '#2a2220'); R(g, bx + i + 2, top + 12, 5, 2, '#e4d4c0'); }
  R(g, bx + bw / 2 - 12, top - 16, 24, 14, '#e4d4c0'); for (let y = -5; y <= 5; y++) for (let k = -5; k <= 5; k++) if (k * k + y * y <= 25) P(g, bx + bw / 2 + k, top - 9 + y, k * k + y * y > 16 ? '#2e2018' : '#f6f2e6'); R(g, bx + bw / 2, top - 13, 1, 4, '#2e2018'); R(g, bx + bw / 2, top - 9, 3, 1, '#2e2018');
  // gate pillars + arch + open iron gates
  for (const px of [x, x + 78]) { for (let y = GY - 50; y < GY; y++) for (let i = 0; i < 10; i++) P(g, px + i, y, (y % 4 === 3) ? '#7a4a38' : tone(['#8a4e38', '#a05e44', '#b06c50'], 0.6 - (i > 7 ? 0.3 : 0), i, y)); R(g, px - 2, GY - 54, 14, 4, '#e4d4c0'); R(g, px + 2, GY - 58, 6, 4, '#e4d4c0'); }
  for (let i = 0; i < 68; i++) { const yy = GY - 60 - Math.round(8 * Math.sin(i / 68 * Math.PI)); P(g, x + 10 + i, yy, '#2a2a30'); P(g, x + 10 + i, yy + 1, '#2a2a30'); }
  R(g, x + 22, GY - 70, 44, 8, '#2e2018'); R(g, x + 23, GY - 69, 42, 6, '#e9dcc0'); for (let i = 0; i < 34; i += 4) R(g, x + 27 + i, GY - 67, 2, 2, '#5a2f2a');
  for (const [gx, d] of [[x + 10, 1], [x + 78, -1]]) for (let i = 0; i < 12; i++) { const xx = gx + d * i; if (i % 3 === 0) R(g, xx, GY - 34, 1, 34, '#2a2a30'); P(g, xx, GY - 34, '#2a2a30'); P(g, xx, GY - 18, '#2a2a30'); }
}
function signPost(g, x) { R(g, x, GY - 34, 3, 34, WOOD[1]); R(g, x + 1, GY - 34, 1, 34, WOOD[3]); R(g, x - 10, GY - 40, 34, 11, WOOD[0]); R(g, x - 9, GY - 39, 32, 9, '#efe6cc'); }
function barrier(g, x) {
  for (const tx of [x, x + 40]) for (let i = 0; i < 14; i++) { P(g, tx + i, GY - 1 - i * 1.6, WOOD[1]); P(g, tx + i + 1, GY - 1 - i * 1.6, WOOD[0]); P(g, tx + 13 - i, GY - 1 - i * 1.6, WOOD[1]); P(g, tx + 14 - i, GY - 1 - i * 1.6, WOOD[0]); }
  for (let i = -4; i < 60; i++) { const c = ((i + 40) >> 2) & 1 ? '#f3ead2' : '#b8322e'; R(g, x + i, GY - 22, 1, 4, c); } R(g, x - 5, GY - 23, 66, 1, '#2e2018'); R(g, x - 5, GY - 18, 66, 1, '#2e2018');
}
function fieldStrip(g, x0, x1) { for (let x = x0; x < x1; x++) for (let y = 128; y < GY; y++) P(g, x, y, tone(['#7d9161', '#86996a', '#90a373'], 0.5 + Math.sin(x * 0.3 + y) * 0.2, x, y)); setSeed(77); for (let x = x0 + 20; x < x1 - 10; x += 46 + Math.floor(rnd() * 20)) ART.tree(g, x, GY, 70 + rnd() * 30, ART.TREE_PAL); }

// ---------- shop insides / shutter / scroll sprites ----------
function goods(kind) {
  const g = pg(SHOP_W, 30); R(g, 0, 0, SHOP_W, 30, '#2a1f18'); R(g, 0, 18, SHOP_W, 2, WOOD[2]); R(g, 0, 28, SHOP_W, 2, WOOD[1]); R(g, 0, 8, SHOP_W, 1, WOOD[1]);
  const cl = ['#b8322e', '#2f5a8a', '#c9a24a', '#3e6a4a', '#6a3a6a', '#e9dcc0', '#c9772f'];
  if (kind === 0) for (let i = 0; i < 8; i++) { R(g, 2 + i * 4, 10, 3, 8, cl[i % 7]); R(g, 2 + i * 4, 10, 3, 1, '#f3ead2'); R(g, 3 + i * 4, 20, 3, 8, cl[(i + 3) % 7]); R(g, 2 + i * 4, 1, 3, 7, cl[(i + 5) % 7]); }  // cloth bolts
  else if (kind === 1) for (let i = 0; i < 6; i++) for (const yy of [11, 21]) { const cx = 4 + i * 6; for (let y = 0; y < 6; y++) for (let x = -2; x <= 2; x++) if (x * x * 2 + (y - 3) * (y - 3) <= 10) P(g, cx + x, yy + y, x > 0 ? '#a87a2e' : '#e0b04a'); P(g, cx, yy, '#f6d77a'); }   // brass pots
  else if (kind === 2) for (let i = 0; i < 5; i++) { R(g, 2 + i * 7, 12, 6, 6, '#e9dcc0'); for (let k = 0; k < 3; k++) P(g, 3 + i * 7 + k * 2, 13 + (k & 1), ['#e0a03a', '#f2c14e', '#c8642e', '#ffffff'][(i + k) % 4]); R(g, 2 + i * 7, 22, 6, 6, '#e9dcc0'); R(g, 3 + i * 7, 23, 4, 2, '#c8642e'); }   // sweets
  else if (kind === 3) for (let i = 0; i < 5; i++) { for (let y = 0; y < 9; y++) for (let x = 0; x < 6; x++) if ((x - 3) * (x - 3) + (y - 5) * (y - 5) * 0.6 < 11) P(g, 2 + i * 7 + x, 19 + y, x > 3 ? '#9e8455' : '#d8c08c'); R(g, 3 + i * 7, 18, 4, 1, ['#e0b04a', '#8a5a30', '#f0e6c8', '#b45a3f', '#6f8a4c'][i]); }   // grain sacks
  else for (let i = 0; i < 9; i++) { R(g, 2 + i * 4, 11 + (i % 3), 3, 7 - (i % 3), cl[i % 7]); R(g, 2 + i * 4, 21 + (i % 2), 3, 7 - (i % 2), cl[(i + 2) % 7]); }  // books / pots
  return g.done();
}
function shutterSprite() { const g = pg(SHOP_W, 30); for (let y = 0; y < 30; y++) for (let x = 0; x < SHOP_W; x++) P(g, x, y, y % 3 === 0 ? '#5f646a' : (y % 3 === 1 ? '#a3a8ab' : '#868b90')); R(g, 0, 26, SHOP_W, 4, '#55595e'); R(g, SHOP_W / 2 - 2, 27, 4, 2, '#c9a24a'); return g.done(); }
function scrollSprite(rib) { const p = pg(9, 5); R(p, 0, 1, 9, 3, '#efe6cc'); R(p, 0, 1, 9, 1, '#fbf6e6'); R(p, 0, 3, 9, 1, '#cfc3a0'); R(p, 0, 1, 1, 3, '#bfb08a'); R(p, 8, 1, 1, 3, '#bfb08a'); R(p, rib, 0, 1, 5, '#a8322e'); return outlineCanvas(p.done()); }

// ---------- extra figures ----------
// a person lying on the ground (rotated sprite). flip = head to the left
const lieCache = {};
function lying(kind, v, flip) {
  const key = kind + v + (flip ? 'f' : ''); if (lieCache[key]) return lieCache[key];
  const src = ART.person(kind, v, 'stand', 0); const c = document.createElement('canvas'); c.width = 48; c.height = 40; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  x.translate(48, 0); x.rotate(Math.PI / 2); x.drawImage(src, 0, 0);
  const d = x.getImageData(0, 0, 48, 40).data; let y1 = 0; for (let y = 0; y < 40; y++) for (let i = 0; i < 48; i++) if (d[(y * 48 + i) * 4 + 3]) y1 = y;
  let out = c; if (flip) { out = document.createElement('canvas'); out.width = 48; out.height = 40; const o = out.getContext('2d'); o.translate(48, 0); o.scale(-1, 1); o.drawImage(c, 0, 0); }
  lieCache[key] = { c: out, base: y1 }; return lieCache[key];
}
function drawLying(b, kind, v, x, y, flip, alpha) { const L = lying(kind, v, flip); if (alpha != null) b.globalAlpha = alpha; b.drawImage(L.c, Math.round(x - 24), Math.round(y - L.base)); b.globalAlpha = 1; }
// a person crawling on hands and knees (side view, facing right)
const crawlCache = {};
function crawler(kind, v, fi) {
  const key = kind + v + (fi & 1); if (crawlCache[key]) return crawlCache[key];
  const sp = SPEC[kind](v || 0), skin = sp.skin || SKIN[0], top = (sp.top && sp.top.c) || '#d8cfb7', low = (sp.lower && sp.lower.c) || '#e9e2cf';
  const L = () => grid(40, 48), layers = [], k = fi & 1, F = 41;
  const fl = L(); gLine(fl, 23 - k, F - 9, 25 - k * 2, F, shadeOf(skin, 0.8), 2); gLine(fl, 12, F - 6, 12 + k, F - 1, shadeOf(low, 0.8), 2); gLine(fl, 12 + k, F - 1, 4, F - 1, shadeOf(low, 0.8), 2); layers.push(fl);
  const body = L(); gRect(body, 10, F - 14, 15, 7, tri(top)); gRect(body, 8, F - 10, 7, 6, tri(low)); layers.push(body);
  const h = L(); gEll(h, 29, F - 9, 4.4, 4.2, tri(skin)); const hw = sp.head || { t: 'hair', c: '#241a14' };
  if (hw.t === 'turban' || hw.t === 'cap') gEll(h, 28, F - 12, 4.8, 2.6, tri(hw.c), (x, y) => y <= F - 11); else for (let x = 25; x <= 33; x++) for (let y = F - 14; y <= F - 11; y++) if (gg(h, x, y)) gs(h, x, y, hw.c);
  gs(h, 31, F - 9, '#1c1c1c'); if (sp.beard) for (let x = 28; x <= 33; x++) for (let y = F - 7; y <= F - 5; y++) if (gg(h, x, y)) gs(h, x, y, sp.beard); layers.push(h);
  const na = L(); gLine(na, 23 + k, F - 10, 25 + k * 2, F, skin, 2); gLine(na, 14, F - 6, 14 - k, F - 1, low, 2); gLine(na, 14 - k, F - 1, 6, F, low, 2); layers.push(na);
  const out = grid(40, 48); for (const l of layers) { outline(l); for (let i = 0; i < l.a.length; i++) if (l.a[i]) out.a[i] = l.a[i]; }
  crawlCache[key] = gridCanvas(out); return crawlCache[key];
}
// small child (anchor: x 12, feet row 27)
const kidCache = {};
function child(v, pose, fi) {
  const key = v + pose + (fi & 1); if (kidCache[key]) return kidCache[key];
  const skin = SKIN[(v + 1) % 4], top = ['#e9e2cf', '#d59a4f', '#5f7f9a', '#b45a3f'][v % 4], low = v % 2 ? '#e9e2cf' : '#7a5a8a', L = () => grid(24, 30), layers = [];
  const run = pose === 'run', k = fi & 1;
  const legs = L(); const lx = [[10, 13], [12, 11]][run ? k : 0]; gLine(legs, 11, 20, run ? 8 + k * 6 : 10, 27, shadeOf(skin, 0.8), 1); gLine(legs, 12, 20, run ? 15 - k * 6 : 13, 27, skin, 1); layers.push(legs);
  const body = L(); gRect(body, 8, 13, 7, v % 2 ? 9 : 8, tri(top)); if (!(v % 2)) gRect(body, 8, 20, 7, 3, tri(low)); layers.push(body);
  const h = L(); gEll(h, 12, 8.5, 4, 4, tri(skin)); for (let x = 8; x <= 16; x++) for (let y = 3; y <= 7; y++) if (gg(h, x, y) && (y < 6 || x < 10)) gs(h, x, y, v === 2 ? '#3a2a20' : '#1f1712'); gs(h, 14, 8, '#1c1c1c'); layers.push(h);
  const arm = L(); gLine(arm, 13, 14, run ? 16 : 14, run ? 17 + k : 20, skin, 1); layers.push(arm);
  const out = grid(24, 30); for (const l of layers) { outline(l); for (let i = 0; i < l.a.length; i++) if (l.a[i]) out.a[i] = l.a[i]; }
  kidCache[key] = gridCanvas(out); return kidCache[key];
}
function drawChild(b, v, pose, fi, x, y, flip, alpha) {
  if (pose === 'lie') { const kc = child(v, 'stand', 0); b.save(); if (alpha != null) b.globalAlpha = alpha; b.translate(Math.round(x), Math.round(y)); if (flip) b.scale(-1, 1); b.rotate(Math.PI / 2); b.drawImage(kc, -27, -16); b.restore(); return; }
  const kc = child(v, pose, fi); if (alpha != null) b.globalAlpha = alpha; if (!flip) b.drawImage(kc, Math.round(x - 12), Math.round(y - 27)); else { b.save(); b.translate(Math.round(x) + 13, Math.round(y - 27)); b.scale(-1, 1); b.drawImage(kc, 0, 0); b.restore(); } b.globalAlpha = 1;
}

// ---------- story-scene backdrops ----------
function councilHall(W) {
  const g = pg(W, VH);
  for (let y = 0; y < GY; y++) for (let x = 0; x < W; x++) P(g, x, y, tone(['#b9ab8c', '#cbbd9c', '#d9ccad', '#e4d9bd'], 0.62 - y / 500 + (hash(x >> 3, y >> 3) - 0.5) * 0.06, x, y));
  R(g, 0, 0, W, 12, '#8a7a5e'); R(g, 0, 12, W, 3, '#6e5e46'); R(g, 0, 15, W, 2, '#e9dcc0');
  for (let i = 0; i < Math.ceil(W / 70); i++) { const wx = 26 + i * 70;
    for (let y = 30; y < 104; y++) for (let x = 0; x < 30; x++) { const ax = x - 15; if (y < 45 && Math.hypot(ax, 45 - y) > 15) continue; P(g, wx + x, y, (x % 10 === 0 || y % 16 === 0) ? '#6e5e46' : tone(['#9fb2b8', '#b7c7c9', '#cfdad6'], 0.8 - (y - 30) / 120, x, y)); }
    R(g, wx - 3, 104, 36, 3, '#8a7a5e'); R(g, wx + 44, 20, 8, GY - 20, '#d2c4a4'); R(g, wx + 44, 20, 2, GY - 20, '#e9dcc0'); R(g, wx + 50, 20, 2, GY - 20, '#a8997a'); R(g, wx + 42, 18, 12, 3, '#8a7a5e'); }
  // ceiling punkah (cloth fan)
  R(g, 60, 17, 1, 14, '#5a4a3a'); R(g, W - 60, 17, 1, 14, '#5a4a3a'); R(g, 50, 31, W - 100, 5, '#efe6cc'); R(g, 50, 36, W - 100, 1, '#c9b98f');
  // wood panelling + floor + carpet
  for (let y = 112; y < GY; y++) for (let x = 0; x < W; x++) P(g, x, y, (x % 24 === 0) ? '#4a3220' : tone(WOOD, 0.6 - (y - 112) / 80, x, y));
  for (let y = GY; y < VH; y++) for (let x = 0; x < W; x++) P(g, x, y, tone(['#5a2a22', '#6e3428', '#823e30'], 0.6 + (((x >> 2) + (y >> 2)) & 1 ? 0.15 : -0.1) - (y - GY) / 60, x, y));
  // the president's high chair in the middle
  const cx = Math.round(W / 2); R(g, cx - 8, 86, 16, 30, '#4a2e1f'); R(g, cx - 6, 88, 12, 26, '#8a2f2a'); R(g, cx - 9, 82, 18, 5, '#c9a24a');
  return g.done();
}
function councilTable(w) { const g = pg(w, 26); R(g, 0, 0, w, 4, '#2f4a32'); R(g, 0, 0, w, 1, '#4a6a4a'); R(g, 0, 4, w, 2, '#3d2a1c'); for (let i = 0; i < w; i += 1) for (let y = 6; y < 26; y++) P(g, i, y, (i % 30 === 0) ? '#2e2018' : tone(WOOD, 0.55 - (y - 6) / 50 + (i % 30 < 2 ? 0.2 : 0), i, y)); for (let i = 20; i < w - 10; i += 46) { R(g, i, -3, 8, 3, '#efe6cc'); R(g, i + 10, -2, 4, 2, '#2a2a30'); } return g.done(); }
function bigScroll() { const g = pg(40, 16); R(g, 2, 3, 36, 10, '#efe6cc'); R(g, 2, 3, 36, 2, '#fbf6e6'); R(g, 2, 11, 36, 2, '#cfc3a0'); R(g, 0, 2, 3, 12, '#bfb08a'); R(g, 37, 2, 3, 12, '#bfb08a'); for (let i = 6; i < 34; i += 3) R(g, i, 7 + (i % 2), 2, 1, '#8a7a5e'); return outlineCanvas(g.done()); }
function stampSprite() { const g = pg(10, 14); R(g, 3, 0, 4, 7, '#5c3f29'); R(g, 2, 0, 6, 2, '#73523a'); R(g, 0, 7, 10, 5, '#3d2a1c'); R(g, 0, 12, 10, 2, '#8a2f2a'); return outlineCanvas(g.done()); }
function stampMark() { const g = pg(14, 9); for (let y = 0; y < 9; y++) for (let x = 0; x < 14; x++) if ((x === 0 || x === 13 || y === 0 || y === 8 || (y === 4 && x > 2 && x < 11)) && hash(x, y) > 0.12) P(g, x, y, '#a8322e'); return g.done(); }
function jailScene(W) {
  const g = pg(W, VH);
  for (let y = 0; y < GY; y++) for (let x = 0; x < W; x++) { const row = Math.floor(y / 10), off = (row & 1) * 9; const m = y % 10 === 9 || (x + off) % 18 === 17; P(g, x, y, m ? '#4a4844' : tone(['#5e5b55', '#6e6a62', '#7d7870'], 0.55 + (hash((x + off) / 18 | 0, row) - 0.5) * 0.5 - y / 600, x, y)); }
  // high barred window with light
  R(g, 74, 30, 24, 18, '#2a2a2c'); R(g, 76, 32, 20, 14, '#c9d3cf'); for (let i = 0; i < 4; i++) R(g, 79 + i * 5, 32, 1, 14, '#2a2a2c');
  for (let y = 48; y < GY; y++) { const w0 = 10 + (y - 48) * 0.35; for (let x = -w0 / 2; x < w0 / 2; x++) if ((x + y) % 3) { const xx = Math.round(86 + (y - 48) * 0.5 + x); const i = (y * W + xx) * 4; if (xx > 0 && xx < W) { g.d[i] = Math.min(255, g.d[i] + 18); g.d[i + 1] = Math.min(255, g.d[i + 1] + 18); g.d[i + 2] = Math.min(255, g.d[i + 2] + 14); } } }
  // the cell: dark opening on the right
  R(g, 196, 70, 70, GY - 70, '#1c1a18'); R(g, 192, 66, 78, 5, '#3a3834'); R(g, 192, 66, 4, GY - 66, '#3a3834'); R(g, 266, 66, 4, GY - 66, '#3a3834');
  R(g, 230, 128, 26, 6, '#5c3f29'); R(g, 232, 134, 2, 16, '#3d2a1c'); R(g, 252, 134, 2, 16, '#3d2a1c');
  for (let y = GY; y < VH; y++) for (let x = 0; x < W; x++) P(g, x, y, tone(['#4a4640', '#5a564e', '#6a655c'], 0.7 - (y - GY) / 40 + (hash(x >> 2, y >> 2) - 0.5) * 0.2, x, y));
  return g.done();
}
function drawBars(b, x, cx, top) { x = Math.round(x - cx); b.fillStyle = '#2a2a2e'; b.fillRect(x, top, 70, 3); b.fillRect(x, top + 40, 70, 2); for (let i = 0; i <= 70; i += 7) { b.fillStyle = '#1a1a1c'; b.fillRect(x + i, top, 2, GY - top); b.fillStyle = '#6a6a72'; b.fillRect(x + i, top, 1, GY - top); } }
function skyInto(g, W, sky, clouds) {
  for (let y = 0; y < VH; y++) for (let x = 0; x < W; x++) { const v = y / 125 * (sky.length - 1), i = Math.min(sky.length - 1, Math.floor(v)), f = v - i; P(g, x, y, sky[Math.min(sky.length - 1, i + (f > 0.8 && ((x + y) & 1) ? 1 : 0))]); }
  for (const [cx, cy, w] of clouds) for (let y = -7; y <= 4; y++) for (let x = -w; x <= w; x++) { const d = Math.hypot(x / w, (y + 1) / 6) + Math.sin(x * 0.35) * 0.12; if (d < 1) P(g, cx + x, cy + y, y > 1 ? '#d7e1e4' : '#f1f3ee'); }
}
function townStreet(W, list, seed) { // a plain row of town buildings for story scenes
  const g = pg(W, VH); skyInto(g, W, STREET_SKY, [[60, 22, 26], [240, 14, 34], [W - 60, 26, 22]]);
  for (const b of list) building(g, b); streetGround(g, 0, W); return g.done();
}
function colonialBlock(g, x0, w, top) { // bank / post office: white two-storey block with columns
  for (let y = top; y < GY; y++) for (let x = x0; x < x0 + w; x++) P(g, x, y, tone(['#c9c2b0', '#ddd6c4', '#ebe5d6'], 0.7 - (x > x0 + w - 5 ? 0.35 : 0) + (hash(x >> 2, y >> 2) - 0.5) * 0.1, x, y));
  R(g, x0 - 3, top - 6, w + 6, 6, '#b9b2a0'); for (let y = 0; y < 10; y++) R(g, x0 + w / 2 - 20 + y * 2, top - 16 + y, 40 - y * 4, 1, '#c9c2b0');
  for (let i = 6; i < w - 6; i += 16) { R(g, x0 + i, top + 4, 6, GY - top - 4, '#f2eee2'); R(g, x0 + i + 4, top + 4, 2, GY - top - 4, '#c4bdab'); R(g, x0 + i + 8, top + 10, 6, 18, '#2a2a2c'); R(g, x0 + i + 8, GY - 30, 7, 30, '#2a2220'); }
  R(g, x0 - 3, GY - 4, w + 6, 4, '#a8a190');
}
function baghScene(W) {
  const g = pg(W, VH);
  const sky = ['#9fbad0', '#b4c8d6', '#c8d6dc', '#dadfd8', '#e8e6d4']; for (let y = 0; y < VH; y++) for (let x = 0; x < W; x++) { const v = y / 100 * 4, i = Math.min(4, Math.floor(v)), f = v - i; P(g, x, y, sky[Math.min(4, i + (f > 0.8 && ((x + y) & 1) ? 1 : 0))]); }
  // houses behind the wall
  setSeed(61); let x = 0; while (x < W) { const bw = 26 + Math.floor(rnd() * 30), top = 34 + Math.floor(rnd() * 36), pal = WALLS[Math.floor(rnd() * 5)];
    for (let y = top; y < 100; y++) for (let i = 0; i < bw && x + i < W; i++) P(g, x + i, y, tone(pal.wall, 0.45 - (i > bw - 4 ? 0.3 : 0) + (hash((x + i) >> 2, y >> 2) - 0.5) * 0.15, i, y));
    R(g, x, top - 2, bw, 2, pal.trim[0]); for (let i = 5; i < bw - 6; i += 11) { R(g, x + i, top + 8, 6, 10, '#2a2220'); if (top + 30 < 92) R(g, x + i, top + 28, 6, 10, '#2a2220'); } x += bw; }
  // high brick wall right round the ground (back wall), with the narrow lane opening on the left
  for (let y = 88; y < GY; y++) for (let i = 0; i < W; i++) { if (i >= 14 && i < 40) continue; const row = y >> 2, off = (row & 1) * 3; P(g, i, y, (y % 4 === 3 || (i + off) % 7 === 6) ? '#6a4232' : tone(['#8a5440', '#9c624c', '#ad7058'], 0.55 + (hash(i >> 1, y >> 2) - 0.5) * 0.35 - (y < 91 ? 0.3 : 0), i, y)); }
  for (let y = 60; y < GY; y++) for (let i = 14; i < 40; i++) { const k = (i - 14) / 26; P(g, i, y, y < 88 ? tone(['#5a4a3e', '#6a584a'], 0.3 + k * 0.4, i, y) : tone(['#3a302a', '#4a3e34', '#5a4c40'], 0.3 + (y - 88) / 120 + (k > 0.5 ? 0.1 : 0), i, y)); }
  R(g, 12, 58, 2, GY - 58, '#5a3a2c'); R(g, 40, 58, 2, GY - 58, '#5a3a2c');
  // bullet-marked wall later? no: keep the wall plain. Trees and the well
  setSeed(9); const tp = ART.TREE_PAL; ART.tree(g, 210, GY - 4, 120, tp); ART.tree(g, 470, GY - 4, 108, tp);
  // the ground: dusty, uneven
  for (let y = GY - 4; y < VH; y++) for (let i = 0; i < W; i++) P(g, i, y, tone(['#8a7356', '#9c8464', '#ad9472', '#bca380'], 0.75 - (y - GY) / 50 + (hash(i >> 1, y >> 1) - 0.5) * 0.25, i, y));
  // raised bank near the lane (where the soldiers lined up)
  for (let i = 40; i < 128; i++) { const h = Math.round(5 * Math.sin(Math.min(1, (i - 40) / 20) * Math.PI / 2) * (i > 110 ? (128 - i) / 18 : 1)); for (let y = GY - 4 - h; y < GY - 4; y++) P(g, i, y, tone(['#8a7356', '#9c8464', '#ad9472'], 0.6, i, y)); }
  // the well
  const wx = 410; for (let y = 0; y < 14; y++) for (let i = 0; i < 30; i++) P(g, wx + i, GY - 12 + y, tone(['#7a6a58', '#948370', '#aa9884'], 0.7 - (i > 25 ? 0.3 : 0) + ((y % 4 === 0) ? -0.2 : 0), i, y));
  R(g, wx - 1, GY - 13, 32, 2, '#6a5a48');
  // speaker's platform
  R(g, 300, GY - 10, 30, 10, '#8a6a4a'); R(g, 300, GY - 10, 30, 2, '#a8865e');
  return g.done();
}
function laneScene(W) {
  const list = []; setSeed(44); let x = -6; let i = 0; while (x < W) { const w = 46 + Math.floor(rnd() * 30); list.push({ x, w, top: 24 + Math.floor(rnd() * 20), pal: i % 5, door: i % 2 ? x + 14 : null }); x += w + 1; i++; }
  return townStreet(W, list);
}
function amritsarScene(W) {
  const g = pg(W, VH); skyInto(g, W, STREET_SKY, [[80, 20, 30], [300, 14, 40], [430, 26, 20]]);
  building(g, { x: 0, w: 70, top: 46, pal: 0, door: 20 }); building(g, { x: 72, w: 64, top: 56, pal: 1, shop: 86 }); colonialBlock(g, 150, 110, 52); building(g, { x: 276, w: 66, top: 44, pal: 3, door: 300 }); colonialBlock(g, 356, 96, 58); building(g, { x: 460, w: 60, top: 50, pal: 2 });
  streetGround(g, 0, W); return g.done();
}

function govtScene(W) { // red-brick government building: arcade below, windows above, central porch with pediment, corner domes, flag
  const g = pg(W, VH); skyInto(g, W, ['#9fb6c8', '#b2c4d1', '#c6d2d6', '#d8ddd6', '#e6e2d2'], [[50, 18, 26], [360, 26, 30]]);
  const x0 = 30, x1 = W - 30, top = 52, floor = 104;
  const brick = (x, y) => { const row = y >> 2, off = (row & 1) * 3; return (y % 4 === 3 || (x + off) % 7 === 6) ? '#7a3e2e' : tone(['#9a4e38', '#ad5c44', '#bd6a50'], 0.55 + (hash(x >> 2, y >> 2) - 0.5) * 0.3 - (y < top + 3 ? 0.3 : 0), x, y); };
  for (let y = top; y < GY; y++) for (let x = x0; x < x1; x++) P(g, x, y, brick(x, y));
  const stone = '#e8dcc0', stoneD = '#c9b994';
  R(g, x0 - 3, top - 4, x1 - x0 + 6, 4, stone); R(g, x0 - 3, top, x1 - x0 + 6, 1, stoneD);           // cornice
  for (let x = x0; x < x1 - 2; x += 5) { R(g, x, top - 9, 2, 5, stone); } R(g, x0 - 2, top - 10, x1 - x0 + 4, 2, stone); // balustrade
  R(g, x0, floor - 3, x1 - x0, 3, stone); R(g, x0, floor, x1 - x0, 1, stoneD);                         // band between floors
  // upper windows: tall, arched, green shutters, stone surrounds
  for (let x = x0 + 10; x < x1 - 14; x += 27) { if (x > 160 && x < 250) continue;
    R(g, x - 2, top + 10, 16, 36, stone); R(g, x, top + 14, 12, 30, '#2e2620'); for (let k = 0; k < 6; k++) R(g, x + k, top + 13 - Math.round(Math.sqrt(36 - (k - 6) * (k - 6)) * 0.5), 12 - 2 * k, 1, '#2e2620');
    R(g, x, top + 18, 3, 26, '#4f6f5a'); R(g, x + 9, top + 18, 3, 26, '#4f6f5a'); R(g, x - 3, top + 45, 18, 2, stoneD); }
  // ground-floor arcade: proper round arches on stone piers
  for (let x = x0 + 6; x < x1 - 20; x += 27) { if (x > 160 && x < 250) continue;
    for (let y = floor + 4; y < GY - 2; y++) for (let k = 0; k < 18; k++) { const dx = k - 8.5, yy = y - (floor + 13); if (yy < 0 && dx * dx + yy * yy > 81) continue; P(g, x + k, y, yy < -6 && dx * dx + yy * yy > 64 ? stone : (y > GY - 14 ? '#3e352c' : '#4a4036')); }
    R(g, x + 4, GY - 20, 10, 18, '#2a221c'); }
  // central porch: columns + pediment with a clock
  const px = 166, pw = 88;
  for (let y = top - 4; y < GY; y++) for (let x = px; x < px + pw; x++) P(g, x, y, tone(['#d9cba8', '#e8dcc0', '#f2e9d4'], 0.65 - (x > px + pw - 4 ? 0.35 : 0) + (hash(x >> 2, y >> 2) - 0.5) * 0.1, x, y));
  for (let i = 0; i < 4; i++) { const cx = px + 8 + i * 22; R(g, cx, top + 12, 6, GY - top - 14, '#f6f0e2'); R(g, cx + 4, top + 12, 2, GY - top - 14, '#cfc3a6'); R(g, cx - 1, top + 10, 8, 3, stoneD); R(g, cx - 1, GY - 4, 8, 3, stoneD); }
  for (let i = 0; i < 3; i++) R(g, px + 15 + i * 22, top + 16, 12, GY - top - 18, '#3e352c');
  for (let y = 0; y < 18; y++) R(g, px - 2 + y * 2.6, top - 22 + y, pw + 4 - y * 5.2, 1, y === 17 ? stoneD : stone); 
  for (let y = 0; y < 18; y++) { const hw = Math.round(y * 2.6); R(g, px + pw / 2 - hw - 3, top - 22 + y, 2, 1, stoneD); R(g, px + pw / 2 + hw + 1, top - 22 + y, 2, 1, stoneD); }
  for (let y = -5; y <= 5; y++) for (let k = -5; k <= 5; k++) if (k * k + y * y <= 25) P(g, px + pw / 2 + k, top - 9 + y, k * k + y * y > 16 ? '#2e2018' : '#f6f2e6'); R(g, px + pw / 2, top - 13, 1, 4, '#2e2018'); R(g, px + pw / 2, top - 9, 3, 1, '#2e2018');
  // flag on top of the porch (British flag, small)
  R(g, px + pw / 2, top - 46, 1, 24, '#4a4a50'); R(g, px + pw / 2 + 1, top - 46, 13, 8, '#22346e');
  for (let k = 0; k < 13; k++) { P(g, px + pw / 2 + 1 + k, top - 46 + Math.round(k * 7 / 12), '#f2efe6'); P(g, px + pw / 2 + 1 + k, top - 39 - Math.round(k * 7 / 12), '#f2efe6'); }
  R(g, px + pw / 2 + 1, top - 43, 13, 2, '#f2efe6'); R(g, px + pw / 2 + 6, top - 46, 3, 8, '#f2efe6'); R(g, px + pw / 2 + 1, top - 43, 13, 1, '#b8322e'); R(g, px + pw / 2 + 7, top - 46, 1, 8, '#b8322e');
  // corner domes (chhatris)
  for (const cx of [x0 + 8, x1 - 8]) { R(g, cx - 7, top - 18, 2, 10, stone); R(g, cx + 5, top - 18, 2, 10, stone); R(g, cx - 8, top - 19, 16, 2, stoneD);
    for (let y = -8; y <= 0; y++) for (let k = -8; k <= 8; k++) if (k * k + y * y * 1.4 <= 64) P(g, cx + k, top - 19 + y, tone(['#d9cba8', '#e8dcc0', '#f6f0e2'], 0.7 - k / 14, k, y)); R(g, cx, top - 32, 1, 4, '#c9a24a'); }
  // steps + iron railing in front, road
  for (let i = 0; i < 3; i++) R(g, px - 6 - i * 3, GY - 3 + i, pw + 12 + i * 6, 1, i % 2 ? stoneD : stone);
  for (let y = GY; y < VH; y++) for (let x = 0; x < W; x++) P(g, x, y, tone(['#7a6650', '#8e7a60', '#a08c70', '#b29d7e'], 0.75 - (y - GY) / 40 + (hash(x >> 1, y >> 1) - 0.5) * 0.18, x, y));
  for (let x = 0; x < W; x++) { P(g, x, GY, '#a59b88'); if (x < px - 14 || x > px + pw + 14) { if (x % 4 === 0) R(g, x, GY - 12, 1, 12, '#2a2a30'); P(g, x, GY - 12, '#2a2a30'); P(g, x, GY - 6, '#2a2a30'); } }
  return g.done();
}

// ---------- tiny far-away people for big crowds ----------
function drawMini(b, m, cx) {
  const x = Math.round(m.x - cx), y = Math.round(m.y); if (x < -6 || x > E.VW + 6) return;
  if (m.st === 'down') { b.fillStyle = '#2e2018'; b.fillRect(x - 4, y - 3, 9, 3); b.fillStyle = m.c1; b.fillRect(x - 3, y - 2, 5, 1); b.fillStyle = m.sk; b.fillRect(x + 2, y - 2, 2, 1); return; }
  const lift = m.st === 'run' && Math.floor(m.t * 10) % 2 ? 1 : 0;
  b.fillStyle = '#2e2018'; b.fillRect(x - 2, y - 11, 5, 11); b.fillRect(x - 1, y - 13, 3, 3);
  b.fillStyle = m.c2; b.fillRect(x - 1, y - 13, 3, 2); b.fillStyle = m.sk; b.fillRect(x - 1, y - 11, 3, 2); b.fillStyle = m.c1; b.fillRect(x - 1, y - 9, 3, 6);
  b.fillStyle = m.sk; b.fillRect(x - 1, y - 3, 1, 3 - lift); b.fillRect(x + 1, y - 3 + lift, 1, 3 - lift);
}

// ---------- smoke & muzzle flash ----------
function drawSmoke(b, list, cx, dark) { for (const s of list) { const a = Math.max(0, Math.min(1, s.a)); if (a <= 0) continue; b.fillStyle = dark ? `rgba(58,54,52,${a})` : `rgba(226,222,212,${a})`; b.beginPath(); b.arc(Math.round(s.x - cx), Math.round(s.y), Math.max(1, s.r), 0, Math.PI * 2); b.fill(); } }
function updSmoke(list, dt, rise) { for (const s of list) { s.t += dt; s.x += (s.vx || 0) * dt; s.y -= (rise || 6) * dt; s.r += dt * (s.grow || 3); s.a -= dt * (s.fade || 0.25); } for (let i = list.length - 1; i >= 0; i--) if (list[i].a <= 0) list.splice(i, 1); }

// ---------- tiny pixel letters (for the Delhi sign) ----------
const FONT5 = { D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], L: ['100', '100', '100', '100', '111'], H: ['101', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'], '>': ['100', '010', '001', '010', '100'] };
function pixText(g, s, x, y, col) { let cx = x; for (const ch of s) { const f = FONT5[ch]; if (f) f.forEach((r, j) => [...r].forEach((v, i) => { if (v === '1') P(g, cx + i, y + j, col); })); cx += 4; } }

return { WALLS, BAL_Y, AWN_Y, SHOP_W, building, awning, drawRailing, streetGround, cityFar, STREET_SKY, levelCrossing, collegeGate, signPost, barrier, fieldStrip, goods, shutterSprite, scrollSprite,
  lying, drawLying, crawler, child, drawChild, councilHall, councilTable, bigScroll, stampSprite, stampMark, jailScene, drawBars, townStreet, colonialBlock, baghScene, laneScene, amritsarScene, govtScene, drawMini, drawSmoke, updSmoke, pixText };
})();
