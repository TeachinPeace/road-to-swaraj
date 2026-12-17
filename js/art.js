'use strict';
// ===================== Road to Swaraj - ART (all pixel art drawn in code) =====================
const ART = (() => {
const K = '#2e2018';
const VW = 320, VH = 180, GY = 150;

// ---------- fast pixel canvas ----------
const HEX = {};
function hx(c) { let v = HEX[c]; if (!v) { v = [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; HEX[c] = v; } return v; }
function pg(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); const img = ctx.createImageData(w, h);
  return { c, ctx, img, d: img.data, w, h, done() { ctx.putImageData(img, 0, 0); return c; } };
}
function P(g, x, y, col) {
  x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= g.w || y >= g.h) return;
  const i = (y * g.w + x) * 4, k = hx(col); g.d[i] = k[0]; g.d[i + 1] = k[1]; g.d[i + 2] = k[2]; g.d[i + 3] = 255;
}
function R(g, x, y, w, h, col) { x = Math.floor(x); y = Math.floor(y); w = Math.round(w); h = Math.round(h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(g, x + i, y + j, col); }
function A(g, x, y) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= g.w || y >= g.h) return 0; return g.d[(y * g.w + x) * 4 + 3]; }
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const setSeed = s => { seed = s; };
function tone(arr, v, x, y) {
  v = Math.max(0, Math.min(0.999, v)) * (arr.length - 1); const i = Math.floor(v), f = v - i;
  const up = f < 0.38 ? false : f > 0.62 ? true : ((x + y) & 1) === 0;
  return arr[Math.min(arr.length - 1, i + (up ? 1 : 0))];
}
function hash(x, y) { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); }

// ===================== SPRITE GRIDS (for people) =====================
function grid(w, h) { return { w, h, a: new Array(w * h).fill(null) }; }
function gs(g, x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < g.w && y < g.h) g.a[y * g.w + x] = c; }
function gg(g, x, y) { return (x >= 0 && y >= 0 && x < g.w && y < g.h) ? g.a[y * g.w + x] : null; }
function gEll(g, cx, cy, rx, ry, cols, clip) {
  for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry; if (nx * nx + ny * ny > 1) continue;
    if (clip && !clip(x, y)) continue;
    const v = nx * 0.55 + ny * 0.6; gs(g, x, y, v > 0.42 ? cols[2] : v < -0.55 ? cols[0] : cols[1]);
  }
}
function gRect(g, x, y, w, h, cols) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) gs(g, x + i, y + j, i >= w - 2 ? cols[2] : (i === 0 && j < h - 1) ? cols[0] : cols[1]);
}
function gLine(g, x0, y0, x1, y1, c, wd) {
  wd = wd || 1; const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    for (let a = 0; a < wd; a++) for (let b = 0; b < wd; b++) gs(g, Math.round(x - (wd - 1) / 2 + a), Math.round(y - (wd - 1) / 2 + b), c); }
}
function outline(g, col) {
  const o = g.a.slice();
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if (g.a[y * g.w + x]) continue;
    if (gg(g, x + 1, y) || gg(g, x - 1, y) || gg(g, x, y + 1) || gg(g, x, y - 1)) o[y * g.w + x] = col || K;
  }
  g.a = o; return g;
}
function comp(d, s) { for (let i = 0; i < s.a.length; i++) if (s.a[i]) d.a[i] = s.a[i]; }
function gridCanvas(g) {
  const p = pg(g.w, g.h);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const c = g.a[y * g.w + x]; if (c) P(p, x, y, c); }
  return p.done();
}
function shadeOf(c, f) { const k = hx(c); const t = v => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0'); return '#' + t(k[0]) + t(k[1]) + t(k[2]); }
function tri(c) { return [shadeOf(c, 1.12), c, shadeOf(c, 0.8)]; }

// ---------- people ----------
// sprite canvas 40x48, anchor: centre x=18, foot row=41  (body coordinates below are +4,+8 offset)
const PW = 40, PH = 48, OX = 4, OY = 8;
const SKIN = ['#b8754c', '#a86a44', '#c08055', '#9a5f3d'];
function poseData(name, i) {
  const p = { dy: 0, near: [17, 25], far: [9, 25], legPhase: null, sit: false, cower: false, item: null, lift: 0 };
  if (name === 'walk' || name === 'carry') {
    const phi = (i % 4) / 4 * Math.PI * 2; p.legPhase = phi; p.dy = (i % 2);
    p.near = [16 + 2.4 * Math.cos(phi + Math.PI), 25]; p.far = [9 + 2.4 * Math.cos(phi), 25];
    if (name === 'carry') { p.near = [17, 7]; p.far = [9, 7]; }
  } else if (name === 'cower') { p.dy = 4; p.cower = true; p.near = [17, 10]; p.far = [10, 10]; }
  else if (name === 'cheer') { p.dy = (i % 2) ? -1 : 0; p.near = [19, 5]; p.far = [7, 6 - (i % 2)]; }
  else if (name === 'raise') { p.near = [16, 6]; p.far = [10, 24]; }
  else if (name === 'dazed') { p.sit = true; p.dy = 7; p.near = [18, 27]; p.far = [8, 28]; }
  else if (name === 'give') { p.near = [22, 21]; p.far = [12, 22]; }
  else if (name === 'point') { p.near = [24, 18]; p.far = [9, 25]; }
  else if (name === 'sad') { p.dy = 1; p.near = [15, 25]; p.far = [10, 25]; p.sad = true; }
  else if (name === 'pull') { p.near = [24, 22]; p.far = [22, 23]; }
  else if (name === 'half') { p.near = [20, 13]; p.far = [10, 24]; }
  else if (name === 'climb') { const k = i % 2; p.climb = k ? 'far' : 'near'; p.near = [21, 6 + k * 5]; p.far = [20, 11 - k * 5]; }
  else if (name === 'aim') { p.dy = 4; p.cower = true; p.near = [23, 16]; p.far = [21, 17]; }
  else if (name === 'salute') { p.near = [20, 10]; p.far = [10, 25]; }
  else if (name === 'sit') { p.sit = true; p.dy = 7; p.near = [18, 26]; p.far = [9, 26]; }
  else if (name === 'fist') { p.near = [18, 4 + (i % 2)]; p.far = [10, 24]; }
  else if (name === 'jump') { p.tuck = true; p.near = [21, 13]; p.far = [6, 15]; }
  else if (name === 'lift') { p.near = [16, 3]; p.far = [11, 3]; }
  else if (name === 'shoot') { p.near = [23, 18]; p.far = [17, 18]; p.shoot = true; }
  else if (name === 'call') { p.near = [17, 4]; p.far = [9, 25]; }
  else if (name === 'push') { p.near = [24, 20]; p.far = [23, 21]; p.dy = 1; }
  else if (name === 'pluck') { p.near = [22, 22 + (i % 2)]; p.far = [20, 24 - (i % 2)]; p.dy = 1; }
  return p;
}
function drawPerson(sp, pose, fi) {
  const q = poseData(pose, fi || 0);
  const L = () => grid(PW, PH);
  const T = sp.tall || 0, Yr = y => (T ? (y <= 26 ? y - T : y < 33 ? y - T * (33 - y) / 7 : y) : y);
  const X = x => x + OX, Y = y => Yr(y) + OY + q.dy;
  const skin = sp.skin || SKIN[0], skinD = shadeOf(skin, 0.76);
  const layers = [];
  // far arm
  const armCol = (sp.top && (sp.top.sleeves)) ? sp.top.c : skin;
  const fa = L(); gLine(fa, X(9), Y(19), X(q.far[0]), Y(q.far[1]) - (q.dy > 3 ? 0 : 0), shadeOf(armCol, 0.8), 2); gs(fa, X(q.far[0]), Y(q.far[1]) + 1, skinD); layers.push(fa);
  // legs
  const legCore = sp.lower && sp.lower.t === 'trousers' ? sp.lower.c : skin;
  const legW = sp.lower && sp.lower.t === 'trousers' ? 2 : 1;
  const feet = sp.feet || 'bare';
  const legs = [];
  for (const which of ['far', 'near']) {
    const g = L(); const hipx = which === 'far' ? 11 : 14, hipy = 26;
    let fx, fy, kx, ky;
    if (q.sit) { fx = which === 'far' ? 21 : 23; fy = 33 - q.dy; kx = which === 'far' ? 17 : 19; ky = 29 - q.dy; }
    else if (q.cower) { fx = which === 'far' ? 9 : 17; fy = 33 - q.dy; kx = which === 'far' ? 13 : 19; ky = 27 - q.dy; }
    else if (q.tuck) { fx = which === 'far' ? 9 : 18; fy = 31; kx = which === 'far' ? 13 : 19; ky = 27.5; }
    else if (q.climb) { const up = q.climb === which; fx = hipx + (up ? 5 : 2); fy = up ? 29 : 33; kx = hipx + (up ? 6 : 1.5); ky = up ? 25.5 : 29.5; }
    else if (q.legPhase != null) {
      const ph = which === 'near' ? q.legPhase : q.legPhase + Math.PI;
      fx = hipx + 3.6 * Math.cos(ph); const lift = 2.4 * Math.max(0, -Math.sin(ph)); fy = 33 - lift - q.dy;
      kx = (hipx + fx) / 2 + (lift > 0.5 ? 1.2 : 0.3); ky = (hipy + fy) / 2;
    } else { fx = which === 'far' ? 11 : 15; fy = 33 - q.dy; kx = fx; ky = 29.5 - q.dy; if (which === 'near') kx = 14.5; }
    const lc = which === 'far' ? shadeOf(legCore, 0.78) : legCore;
    gLine(g, X(hipx), Y(hipy), X(kx), Y(ky), lc, legW); gLine(g, X(kx), Y(ky), X(fx), Y(fy), lc, legW);
    if (sp.puttees) gLine(g, X(kx), Y(ky) + 1, X(fx), Y(fy) - 1, which === 'far' ? '#3c3224' : '#4e4230', 2);
    // feet
    const fxx = X(fx), fyy = Y(fy);
    if (feet === 'boots') { for (let a = -1; a <= 2; a++) { gs(g, fxx + a, fyy, '#2a2420'); gs(g, fxx + a, fyy - 1, '#2a2420'); } gs(g, fxx, fyy - 2, '#2a2420'); }
    else if (feet === 'chappal') { gs(g, fxx, fyy, '#6b4426'); gs(g, fxx + 1, fyy, '#6b4426'); gs(g, fxx + 1, fyy - 1, lc); }
    else { gs(g, fxx + 1, fyy, lc); }
    legs.push(g);
  }
  layers.push(legs[0], legs[1]);
  // lower garment
  if (sp.lower) {
    const g = L(); const c = sp.lower.c, cs = tri(c);
    const by = q.sit ? 25 : 25;
    if (sp.lower.t === 'dhoti') { gRect(g, X(8), Y(by), 11, q.sit ? 4 : 5, cs); if (!q.sit && !q.cower) { gs(g, X(13), Y(by + 3), cs[2]); gs(g, X(13), Y(by + 4), cs[2]); } }
    else if (sp.lower.t === 'shorts') { gRect(g, X(8), Y(by), 11, 4, cs); }
    else if (sp.lower.t === 'trousers') { gRect(g, X(8), Y(by), 11, 3, cs); }
    else if (sp.lower.t === 'sari') {
      const h = q.sit ? 5 : q.cower ? 5 : 8;
      for (let j = 0; j < h; j++) { const w0 = 8 - Math.floor(j / 3), w1 = 18 + Math.floor(j / 3) + (q.legPhase != null && (fi % 2) ? 1 : 0); for (let x = w0; x <= w1; x++) gs(g, X(x), Y(by + j), x >= w1 - 1 ? cs[2] : ((x - w0) % 4 === 2 && j > 2 ? cs[2] : cs[1])); }
    } else if (sp.lower.t === 'coat') { gRect(g, X(8), Y(by), 11, 5, cs); }
    else if (sp.lower.t === 'longcoat') { const n = q.sit ? 5 : q.cower ? 6 : 7 + Math.round(T / 2); for (let j = 0; j < n; j++) { const w0 = sp.broad ? 7 : 8, w1 = (sp.broad ? 19 : 18) + (j > 3 ? 1 : 0); for (let x = w0 - (j > 3 ? 1 : 0); x <= w1; x++) gs(g, X(x), Y(by) + j, x >= w1 - 1 ? cs[2] : cs[1]); } }
    layers.push(g);
  }
  // torso
  const t = L(); const top = sp.top || { t: 'vest', c: '#d8cfb7' }; const tc = tri(top.c);
  const tl = (top.t === 'kurta' ? 12 : top.t === 'coat' ? 13 : 9) + T;
  gRect(t, X(sp.broad ? 7 : 8), Y(17), sp.broad ? 13 : 11, q.sit ? Math.min(tl, 9) : tl, tc);
  if (top.buttons) for (let j = 19; j < 17 + tl - 1; j += 2) gs(t, X(14), Y(17) + j - 17, top.buttons);
  if (sp.shawl) { gLine(t, X(9), Y(17), X(17), Y(25), sp.shawl, 2); gs(t, X(9), Y(18), sp.shawl); }
  if (top.t === 'vest') { gs(t, X(12), Y(17), skin); gs(t, X(13), Y(17), skin); gs(t, X(13), Y(18), skin); }
  if (top.t === 'uniform') { for (let j = 19; j < 25; j += 2) gs(t, X(14), Y(j), '#c9a24a'); }
  if (sp.belt) { for (let x = 8; x < 19; x++) gs(t, X(x), Y(24), sp.belt); }
  if (sp.sambrowne) { gLine(t, X(16), Y(17), X(9), Y(24), sp.sambrowne, 1); }
  if (sp.lower && sp.lower.t === 'sari') { gLine(t, X(16), Y(17), X(9), Y(25), sp.lower.c, 2); }
  t.a.forEach((c, i) => { if (c) { const x = i % PW - OX, y = Math.floor(i / PW) - OY - q.dy; if ((x === 8 || x === 18) && y === 17) t.a[i] = null; } });
  layers.push(t);
  // head
  const h = L(); const hcx = X(13.2), hcy = Y(11.6) + (q.sad ? 1 : 0);
  gEll(h, hcx, hcy, 6.1, 5.6, tri(skin));
  gEll(h, hcx - 5.6, hcy + 1.2, 1.3, 1.7, tri(skinD)); // ear
  gs(h, hcx + 6.2, hcy + 1.4, skin); // nose
  const hw = sp.head || { t: 'hair', c: '#241a14' }; const hc = tri(hw.c);
  if (hw.t === 'hair' || hw.t === 'veil') {
    const vcol = hw.t === 'veil' ? tri(hw.c) : hc;
    for (let y = hcy - 7; y <= hcy + (hw.t === 'veil' ? 7 : 3); y++) for (let x = hcx - 8; x <= hcx + 7; x++) {
      const nx = (x + 0.5 - hcx) / 6.4, ny = (y + 0.5 - hcy) / 6.0, inside = nx * nx + ny * ny <= 1;
      const top = y < hcy - 2.2 + (x > hcx + 2 ? 1 : 0);
      const back = x < hcx - 2.5 && y < hcy + (hw.t === 'veil' ? 7 : 2.5);
      if ((inside && (top || back)) || (hw.t === 'veil' && back && x >= hcx - 7.5 && y > hcy)) gs(h, x, y, (x > hcx + 1 && y > hcy - 4) ? vcol[2] : vcol[1]);
    }
  } else if (hw.t === 'turban') {
    gEll(h, hcx - 0.3, hcy - 3.6, 6.9, 3.9, hc, (x, y) => y <= hcy - 2);
    for (let x = Math.round(hcx - 6); x <= hcx + 6; x++) gs(h, x, Math.round(hcy - 3 + ((x & 2) ? 0 : -1) * 0), (x % 3 === 0) ? hc[2] : hc[1]);
    gs(h, hcx - 7, hcy - 4, hc[1]); gs(h, hcx - 8, hcy - 3, hc[1]);
  } else if (hw.t === 'topi') {
    gEll(h, hcx, hcy - 4.2, 6.6, 4.6, hc, (x, y) => y <= hcy - 2.5);
    for (let x = Math.round(hcx - 8); x <= hcx + 8; x++) gs(h, x, Math.round(hcy - 2), hc[2]);
    gs(h, hcx, hcy - 2.6, '#6e5a32');
  } else if (hw.t === 'cap') {
    gEll(h, hcx, hcy - 4.8, 6.4, 3.0, hc, (x, y) => y <= hcy - 2.6);
    for (let x = Math.round(hcx - 6); x <= hcx + 6; x++) gs(h, x, Math.round(hcy - 3), sp.capBand || hc[2]);
  } else if (hw.t === 'fez') {
    for (let y = Math.round(hcy - 9); y <= hcy - 3; y++) { const k = (hcy - 3 - y) / 6; for (let x = Math.round(hcx - 5.2 + k * 1.2); x <= Math.round(hcx + 5.2 - k * 1.2); x++) gs(h, x, y, x > hcx + 3 - k ? hc[2] : y < hcy - 8 ? hc[0] : hc[1]); }
    if (hw.tassel) { gs(h, hcx - 3, hcy - 9, hw.tassel); gs(h, hcx - 4, hcy - 8, hw.tassel); gs(h, hcx - 5, hcy - 7, hw.tassel); gs(h, hcx - 5, hcy - 6, hw.tassel); }
    if (hw.moon) { gs(h, hcx + 1, hcy - 7, hw.moon); gs(h, hcx + 1, hcy - 6, hw.moon); gs(h, hcx + 2, hcy - 5, hw.moon); }
    for (let y = hcy - 3; y <= hcy + 2; y++) for (let x = hcx - 6; x <= hcx - 3; x++) { const nx = (x + 0.5 - hcx) / 6.4, ny = (y + 0.5 - hcy) / 6.0; if (nx * nx + ny * ny <= 1) gs(h, x, y, hw.hair || '#d8d8d4'); }
  } else if (hw.t === 'longhair') {
    for (let y = hcy - 7; y <= hcy + 9; y++) for (let x = hcx - 8; x <= hcx + 7; x++) {
      const nx = (x + 0.5 - hcx) / 6.4, ny = (y + 0.5 - hcy) / 6.0, inside = nx * nx + ny * ny <= 1;
      const top = y < hcy - 2.2 + (x > hcx + 2 ? 1 : 0); const back = x < hcx - 1.5 && x >= hcx - 8 && y < hcy + 9 - Math.max(0, hcx - 5 - x);
      if ((inside && top) || back) gs(h, x, y, (y > hcy + 3) ? hc[2] : hc[1]);
    }
    if (hw.band) for (let x = Math.round(hcx - 6); x <= hcx + 5; x++) gs(h, x, Math.round(hcy - 3), hw.band);
  } else if (hw.t === 'nurse') {
    gEll(h, hcx - 1, hcy - 3.8, 6.4, 3.2, hc, (x, y) => y <= hcy - 2.4);
  }
  // eye, brow, moustache
  const ex = Math.round(hcx + 3.2), ey = Math.round(hcy - 0.6);
  if (q.dazed) { gs(h, ex, ey, '#1c1c1c'); gs(h, ex - 1, ey - 1, '#1c1c1c'); gs(h, ex + 1, ey + 1, '#1c1c1c'); }
  else { gs(h, ex, ey, '#1c1c1c'); gs(h, ex, ey + 1, '#1c1c1c'); }
  if (sp.sad || q.sad) { gs(h, ex - 1, ey - 2, shadeOf(skin, 0.6)); gs(h, ex, ey - 2, shadeOf(skin, 0.6)); }
  if (sp.moustache) { gs(h, ex, ey + 3, sp.moustache); gs(h, ex + 1, ey + 3, sp.moustache); gs(h, ex + 2, ey + 3, sp.moustache); gs(h, ex - 1, ey + 3, sp.moustache); }
  if (sp.beard) for (let x = ex - 4; x <= ex + 2; x++) for (let y = ey + 3; y <= ey + 5 + (sp.longBeard || 0); y++) { if (gg(h, x, y) || (sp.longBeard && y > ey + 5 && x > ex - 4 && x < ex + 2 - (y - ey - 5))) gs(h, x, y, sp.beard); }
  if (sp.specs) { gs(h, ex, ey, sp.specs); gs(h, ex + 1, ey, sp.specs); gs(h, ex - 1, ey, sp.specs); gs(h, ex, ey - 1, sp.specs); gs(h, ex, ey + 1, sp.specs); gs(h, ex, ey, '#cfe0e6'); }
  layers.push(h);
  // item behind near arm
  if (sp.item === 'lathi') {
    const g = L(); const hx0 = X(q.near[0]), hy0 = Y(q.near[1]);
    if (pose === 'raise') gLine(g, hx0, hy0, hx0 - 12, hy0 - 6, '#8a5a30', 1);
    else if (pose === 'half') gLine(g, hx0, hy0, hx0 - 7, hy0 - 10, '#8a5a30', 1);
    else gLine(g, hx0 + 1, hy0 - 12, hx0 + 1, hy0 + 9, '#8a5a30', 1);
    layers.push(g);
  }
  if (sp.item === 'rifle') { const g = L(); const hx0 = X(q.near[0]), hy0 = Y(q.near[1]);
    if (pose === 'aim') { gLine(g, hx0 - 1, hy0, hx0 + 11, hy0, '#3a3a40', 1); gLine(g, hx0 - 7, hy0 + 1, hx0 - 1, hy0, '#6b4426', 2); }
    else { gLine(g, hx0 + 1, hy0 - 15, hx0 + 1, hy0 + 2, '#3a3a40', 1); gLine(g, hx0 + 1, hy0 + 2, hx0 + 2, hy0 + 7, '#6b4426', 2); } layers.push(g); }
  if (sp.item === 'bow') { const g = L(); // bamboo bow: on the back, or drawn when shooting
    if (q.shoot) { const bx = X(q.far[0]) + 1, by = Y(q.far[1]); for (let k = -9; k <= 9; k++) gs(g, bx + Math.round(2.2 - k * k / 30), by + k, '#9a7a3a'); gLine(g, bx - 3, by - 8, bx - 6, by, '#e8e0cc', 1); gLine(g, bx - 6, by, bx - 3, by + 8, '#e8e0cc', 1); gLine(g, bx - 6, by, bx + 7, by, '#6b4426', 1); }
    else { for (let k = -10; k <= 10; k++) gs(g, X(8) + Math.round(-k * 0.45) - 1 + Math.round(k * k / 40), Y(21) + k, '#9a7a3a'); }
    layers.push(g); }
  if (sp.item === 'cane') { const g = L(); const hx0 = X(q.near[0]), hy0 = Y(q.near[1]); gLine(g, hx0 - 6, hy0 - 3, hx0 + 4, hy0 + 2, '#6b4426', 1); layers.push(g); }
  if (sp.basket) { const g = L(); for (let y = 0; y < 9; y++) for (let x = 0; x < 7 - Math.floor(y / 4); x++) gs(g, X(3 + Math.floor(y / 4)) + x, Y(14) + y, ((x + y) & 1) ? '#a8865a' : '#8a6a40'); layers.unshift(g); }
  if (sp.item === 'flagstaff') { const g = L(); const hx0 = X(q.near[0]), hy0 = Y(q.near[1]); gLine(g, hx0, hy0 - 16, hx0, hy0 + 6, '#6b4426', 1); for (let y = 0; y < 5; y++) for (let x = 1; x < 9; x++) gs(g, hx0 + x, hy0 - 16 + y, y < 2 ? '#e08a2c' : y < 3 ? '#f4f0e4' : '#4a7a3a'); layers.push(g); }
  // near arm
  const na = L(); gLine(na, X(16), Y(19), X(q.near[0]), Y(q.near[1]), armCol, 2);
  if (armCol !== skin) { gs(na, X(q.near[0]), Y(q.near[1]), skin); gs(na, X(q.near[0]) + 1, Y(q.near[1]), skin); }
  layers.push(na);
  // items in front
  if (pose === 'carry' || sp.carry === 'sack') {
    if (pose === 'carry') { const g = L(); drawSackG(g, X(8), Y(-3)); layers.push(g); }
  }
  if (sp.item === 'ledger' && pose !== 'carry' && pose !== 'climb') { const g = L(); gRect(g, X(q.near[0]) - 1, Y(q.near[1]) - 3, 5, 6, ['#8b2f2a', '#7a2925', '#5e1f1c']); layers.push(g); }
  if (sp.item === 'scroll' && pose !== 'carry' && pose !== 'climb') { const g = L(); const hx0 = X(q.near[0]), hy0 = Y(q.near[1]); gRect(g, hx0 - 2, hy0 - 2, 6, 3, ['#fbf6e6', '#efe6cc', '#cfc3a0']); gs(g, hx0 + 1, hy0 - 2, '#a8322e'); gs(g, hx0 + 1, hy0, '#a8322e'); layers.push(g); }
  if (sp.item === 'books' && pose !== 'cheer') { const g = L(); const hx0 = X(q.near[0]), hy0 = Y(q.near[1]); gRect(g, hx0 - 1, hy0 - 4, 4, 3, ['#7a3e2e', '#6a3426', '#4e2418']); gRect(g, hx0 - 1, hy0 - 1, 4, 2, ['#3e5a7a', '#344e6a', '#26394e']); layers.push(g); }
  if (sp.item === 'bundle') { const g = L(); gRect(g, X(q.near[0]), Y(q.near[1]) - 2, 4, 3, ['#9fb07a', '#8a9b68', '#6f7d53']); gs(g, X(q.near[0]) + 1, Y(q.near[1]) - 2, '#5a3a1f'); layers.push(g); }
  const out = grid(PW, PH);
  for (const l of layers) { outline(l); comp(out, l); }
  return out;
}
function drawSackG(g, x, y) {
  const c = ['#d8c08c', '#c4a873', '#9e8455'];
  for (let j = 0; j < 9; j++) for (let i = 0; i < 11; i++) {
    const nx = (i - 5) / 5.6, ny = (j - 5) / 5; if (nx * nx * 0.8 + ny * ny * (j < 3 ? 1.6 : 1) > 1) continue;
    gs(g, x + i, y + j, nx + ny * 0.5 > 0.45 ? c[2] : nx + ny < -0.6 ? c[0] : c[1]);
  }
  gs(g, x + 5, y - 1, '#7a5a2e'); gs(g, x + 4, y - 1, '#7a5a2e'); gs(g, x + 5, y, '#7a5a2e');
}
function sackSprite() { const g = grid(14, 13); drawSackG(g, 1, 2); outline(g); return gridCanvas(g); }

const SPEC = {
  peasant: (v = 0) => ({ skin: SKIN[v % 4], top: { t: 'vest', c: ['#d8cfb7', '#cfc4a6', '#ddd6c4'][v % 3] }, lower: { t: 'dhoti', c: '#e9e2cf' }, head: { t: 'turban', c: ['#ece4cf', '#d59a4f', '#b45a3f', '#e8dcb9'][v % 4] }, moustache: '#2a1a12', feet: 'bare' }),
  woman: (v = 0) => ({ skin: SKIN[(v + 2) % 4], top: { t: 'blouse', c: ['#7d4a5c', '#4f6b7a', '#8a6a3a'][v % 3] }, lower: { t: 'sari', c: ['#b45a3f', '#5f7f9a', '#9a7d4a', '#7a5a8a'][v % 4] }, head: { t: 'veil', c: ['#b45a3f', '#5f7f9a', '#9a7d4a', '#7a5a8a'][v % 4] }, feet: 'bare' }),
  guard: () => ({ skin: SKIN[3], top: { t: 'kurta', c: '#e2d9c3', sleeves: true }, lower: { t: 'dhoti', c: '#e2d9c3' }, head: { t: 'turban', c: '#a8402f' }, moustache: '#1d120c', item: 'lathi', feet: 'bare' }),
  police: (v) => ({ skin: SKIN[1], top: { t: 'uniform', c: '#b59a62', sleeves: true }, lower: { t: 'shorts', c: '#a88e58' }, puttees: true, head: { t: 'cap', c: '#2f3b57' }, capBand: '#c9a24a', belt: '#4a3018', moustache: '#1d120c', item: v === 1 ? null : 'lathi', feet: 'boots' }),
  officer: () => ({ skin: '#e2a98a', top: { t: 'uniform', c: '#a88f5a', sleeves: true }, lower: { t: 'trousers', c: '#9a8250' }, head: { t: 'topi', c: '#dcd0a8' }, sambrowne: '#5a3a1f', belt: '#5a3a1f', moustache: '#8a5a30', feet: 'boots' }),
  sepoy: () => ({ skin: SKIN[1], top: { t: 'uniform', c: '#8f8a5a', sleeves: true }, lower: { t: 'shorts', c: '#857f52' }, puttees: true, head: { t: 'turban', c: '#8f8a5a' }, belt: '#4a3018', moustache: '#1d120c', feet: 'boots' }),
  collector: (v = 0) => ({ skin: SKIN[2], top: { t: 'coat', c: '#efe8d6', sleeves: true }, lower: { t: 'coat', c: '#efe8d6' }, head: { t: 'cap', c: v ? '#5a2f2a' : '#2b2b33' }, moustache: '#1d120c', item: 'ledger', feet: 'chappal' }),
  recruit: (v = 0) => Object.assign(SPEC.peasant(v), { item: 'rifle' }),
  clerk: () => ({ skin: SKIN[2], top: { t: 'coat', c: '#e9e3d2', sleeves: true }, lower: { t: 'coat', c: '#e9e3d2' }, head: { t: 'cap', c: '#2b2b33' }, moustache: '#1d120c', feet: 'chappal' }),
  worker: (v = 0) => ({ skin: SKIN[(v + 1) % 4], top: { t: 'vest', c: ['#8a97a3', '#9a8d7a', '#7f8c7a'][v % 3] }, lower: { t: 'dhoti', c: '#d9d2c0' }, head: v % 2 ? { t: 'hair', c: '#221811' } : { t: 'turban', c: '#c9c0aa' }, moustache: '#1d120c', feet: 'bare' }),
  millwoman: (v = 0) => ({ skin: SKIN[(v + 3) % 4], top: { t: 'blouse', c: '#5a5f6e' }, lower: { t: 'sari', c: ['#6e5a7a', '#5f7a8a', '#8a5a4a'][v % 3] }, head: { t: 'veil', c: ['#6e5a7a', '#5f7a8a', '#8a5a4a'][v % 3] }, feet: 'bare' }),
  official: (v = 0) => ({ skin: '#e2a98a', top: { t: 'coat', c: ['#34343c', '#3e3a36', '#2e3440'][v % 3], sleeves: true }, lower: { t: 'trousers', c: ['#2c2c33', '#35312e', '#282e38'][v % 3] }, head: { t: 'hair', c: ['#8a6a4a', '#c9b48a', '#5a4030'][v % 3] }, moustache: ['#8a5a30', '#b09a70', '#4a3020'][v % 3], feet: 'boots' }),
  member: (v = 0) => ({ skin: SKIN[(v + 1) % 4], top: { t: 'coat', c: ['#e8e0cc', '#3a3530', '#d9cdb0', '#5a4a3a'][v % 4], sleeves: true }, lower: { t: 'trousers', c: '#ece6d6' }, head: [{ t: 'turban', c: '#e9e2cf' }, { t: 'cap', c: '#2b2b33' }, { t: 'turban', c: '#c9772f' }, { t: 'hair', c: '#241a14' }][v % 4], moustache: '#1d120c', beard: v === 2 ? '#3a3a3a' : null, feet: 'chappal' }),
  railman: (v = 0) => ({ skin: SKIN[(v + 1) % 4], top: { t: 'kurta', c: ['#3f5f8a', '#4a6a92', '#36557d'][v % 3], sleeves: true }, lower: { t: 'trousers', c: ['#3a587f', '#435f85', '#324f74'][v % 3] }, head: v % 2 ? { t: 'cap', c: '#2b3440' } : { t: 'turban', c: '#e2dccb' }, moustache: '#1d120c', feet: 'chappal' }),
  student: (v = 0) => ({ skin: SKIN[(v + 2) % 4], top: { t: 'kurta', c: ['#eeeadf', '#e6e1d2', '#f1ecdf'][v % 3], sleeves: true }, lower: { t: 'trousers', c: '#e4dfd2' }, head: v % 2 ? { t: 'hair', c: '#1f1712' } : { t: 'cap', c: '#2b2b33' }, item: 'books', feet: 'chappal' }),
  shopkeeper: (v = 0) => ({ skin: SKIN[v % 4], top: { t: 'kurta', c: ['#e9e2cf', '#d8c89a', '#cfd6dc', '#e6d2b8'][v % 4], sleeves: true }, lower: { t: 'dhoti', c: '#efe9da' }, head: [{ t: 'cap', c: '#2b2b33' }, { t: 'turban', c: '#c9772f' }, { t: 'cap', c: '#5a2f2a' }, { t: 'turban', c: '#e9e2cf' }][v % 4], moustache: '#1d120c', feet: 'chappal' }),
  scrollcop: (v = 0) => ({ skin: SKIN[1], top: { t: 'uniform', c: '#b59a62', sleeves: true }, lower: { t: 'shorts', c: '#a88e58' }, puttees: true, head: { t: 'cap', c: '#2f3b57' }, capBand: '#c9a24a', belt: '#4a3018', moustache: '#1d120c', item: v === 1 ? null : 'scroll', feet: 'boots' }),
  rifleman: () => Object.assign(SPEC.sepoy(), { item: 'rifle' }),
  elder: (v = 0) => ({ skin: SKIN[(v + 3) % 4], top: { t: 'kurta', c: ['#ece6d6', '#dcd3bd'][v % 2], sleeves: true }, lower: { t: 'dhoti', c: '#efe9da' }, head: { t: 'turban', c: ['#f1ede2', '#d9cfa8'][v % 2] }, moustache: '#e0ddd5', beard: '#e0ddd5', feet: 'bare' }),
  sikh: (v = 0) => ({ skin: SKIN[(v + 2) % 4], top: { t: 'kurta', c: ['#e6e0cf', '#cfd6dc', '#d8c89a', '#e9e2cf'][v % 4], sleeves: true }, lower: { t: 'trousers', c: '#ece6d6' }, head: { t: 'turban', c: ['#d07a2c', '#2f4a7a', '#e9e2cf', '#8a2f2a'][v % 4] }, moustache: '#1d120c', beard: '#1d120c', feet: 'bare' }),
  nurse: () => ({ skin: '#e2a98a', top: { t: 'coat', c: '#f4f1ea', sleeves: true }, lower: { t: 'coat', c: '#f4f1ea' }, head: { t: 'nurse', c: '#f4f1ea' }, feet: 'chappal' }),
};
const POSES = { stand: 1, walk: 4, cower: 1, cheer: 2, raise: 1, dazed: 1, give: 1, point: 1, sad: 1, pull: 1, carry: 4, climb: 2, aim: 1, salute: 1, sit: 1, fist: 2, jump: 1, lift: 1, shoot: 1, call: 1, push: 2, pluck: 2 };
const peopleCache = {};
function person(kind, v, pose, fi) {
  const key = kind + v + pose + (fi || 0);
  let c = peopleCache[key]; if (c) return c;
  const sp = SPEC[kind](v || 0);
  const gr = drawPerson(sp, pose, (fi || 0) % (POSES[pose] || 1));
  if (pose === 'dazed') { // crossed-out eyes swap
  }
  c = gridCanvas(gr); peopleCache[key] = c; return c;
}

// ---------- Gandhi ----------
const G = {};
function parseFrame(rows) { const g = grid(32, 40); rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') g.a[y * 32 + x] = ch; })); return g; }
function charGridCanvas(g, pal) { const p = pg(g.w, g.h); for (let i = 0; i < g.a.length; i++) { const ch = g.a[i]; if (ch) P(p, i % g.w, Math.floor(i / g.w), pal[ch] || ch); } return p.done(); }
function buildGandhi() {
  const pal = GANDHI.pal, F = {};
  for (const [n, rows] of Object.entries(GANDHI.frames)) F[n] = parseFrame(rows);
  // call: arm up (jump top) + stand legs
  const call = grid(32, 40); for (let i = 0; i < call.a.length; i++) { const y = Math.floor(i / 32); call.a[i] = y <= 26 ? F.jump.a[i] : F.stand.a[i]; }
  F.call = call;
  // firm: stick planted, hands folded at chest
  const firm = grid(32, 40); firm.a = F.stand.a.slice();
  for (let y = 18; y <= 23; y++) for (let x = 20; x <= 23; x++) { const c = firm.a[y * 32 + x]; if (c && c !== 'T' && c !== 't') firm.a[y * 32 + x] = null; }
  for (let y = 18; y <= 23; y++) { if (firm.a[y * 32 + 19] && firm.a[y * 32 + 20] == null) firm.a[y * 32 + 20] = 'K'; }
  const hands = { 14: '.KK.', 15: 'KSSK', 16: 'KSSK', 17: 'KSsK', 18: 'KSsK', 19: '.KK.' };
  for (const [yy, row] of Object.entries(hands)) [...row].forEach((ch, i) => { if (ch !== '.') firm.a[(+yy) * 32 + 19 + i] = ch; });
  F.firm = firm;
  // kneel: upper body lowered, shins folded under
  const kn = grid(32, 40);
  for (let y = 0; y <= 28; y++) for (let x = 0; x < 32; x++) { const c = F.stand.a[y * 32 + x]; if (c && y + 5 < 40) kn.a[(y + 5) * 32 + x] = c; }
  for (let x = 0; x < 32; x++) for (let y = 34; y < 40; y++) kn.a[y * 32 + x] = null;
  ['....KKKKKKKKKK', '...KCSSSSSSSSK', '...KKKKKKKKKKK'].forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') kn.a[(31 + j) * 32 + 5 + i] = ch; }));
  F.kneel = kn;
  G._F = F; G._pal = pal;
  for (const [n, g] of Object.entries(F)) {
    G[n] = charGridCanvas(g, pal);
    // sunglasses version
    const sg = grid(32, 40); sg.a = g.a.map((ch, i) => { const y = Math.floor(i / 32); return (y >= 10 && y <= 13 && (ch === 'L' || ch === 'E' || ch === 'G')) ? '#0b0b0d' : ch; });
    const gl = [[13, 11], [18, 11]]; for (const [x, y] of gl) { if (sg.a[y * 32 + x] === '#0b0b0d') sg.a[y * 32 + x] = '#8fb3c8'; }
    G[n + '_sh'] = charGridCanvas(sg, pal);
  }
  G.RUN = ['run1', 'run2', 'run3', 'run4', 'run5', 'run6', 'run7', 'run8'];
  // flying sunglasses sprite
  const s = pg(12, 4); const rows = ['KKKKK.KKKKK.', 'KGGGKKKGGGK.', 'KGLGK.KGLGK.', '.KKK...KKK..'];
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') P(s, x, y, { K: '#0b0b0d', G: '#0b0b0d', L: '#8fb3c8' }[ch]); }));
  G.shades = s.done();
}

// ---------- shop outfits drawn onto Gandhi's frames ----------
const OV = {
  cap: { at: [8, 4], pal: { W: '#f4eedf', w: '#d2c6aa', K: '#2e2018' }, rows: ['...KKKKKKKK...', '..KWWWWWWWWK..', '.KWWWWWWWWWwK.', 'KwwwwwwwwwwwwK', 'KKKKKKKKKKKKKK'] },
  turban: { at: [6, 2], pal: { P: '#f1e9d4', p: '#c9b98f', K: '#2e2018' }, rows: ['.....KKKKKKKK....', '...KKPPPPPPPPKK..', '..KPPpPPPPpPPPPK.', '.KPPPPpPPPPpPPPPK', '.KPpPPPPpPPPPpPPK', 'KPPPPPpPPPPpPPPPK', 'KPpppppppppppppK.', 'KPK.KKKKKKKKKKK..', 'KPK..............', '.K...............'] },
  hat: { at: [7, 0], pal: { H: '#2a2a30', h: '#141417', L: '#4c4c58', b: '#55555f', K: '#0a0a0c' }, rows: ['...KKKKKKKKKK...', '...KHLHHHHHhK...', '...KHLHHHHHhK...', '...KHLHHHHHhK...', '...KHLHHHHHhK...', '...KbbbbbbbbK...', '..KKHHHHHHHhKK..', 'KKKKKKKKKKKKKKKK', '.KhhhhhhhhhhhhK.', '..KKKKKKKKKKKK..'] },
};
const dressCache = {};
const HEADWEAR_BODY = { suit: 1, kathiawadi: 1, hero: 1 }; // full-body outfits with their own headwear hide the Face item
function gandhiDressed(name, wear, shades) {
  wear = wear || {}; const face = HEADWEAR_BODY[wear.body] ? null : wear.face;
  const key = name + '|' + (face || '') + '|' + (wear.body || '') + '|' + (wear.feet || '') + '|' + (wear.back || '') + (shades ? 's' : '');
  if (dressCache[key]) return dressCache[key];
  const F = G._F[name]; if (!F) return G[name];
  const g = grid(32, 40); g.a = F.a.slice();
  let top = 6; outer: for (let y = 0; y < 40; y++) for (let x = 12; x <= 17; x++) if (g.a[y * 32 + x]) { top = y; break outer; }
  const dy = top - 6;
  const at = (x, y) => (y >= 0 && y < 40 && x >= 0 && x < 32) ? g.a[y * 32 + x] : null;
  const set = (x, y, c) => { if (y >= 0 && y < 40 && x >= 0 && x < 32) g.a[y * 32 + x] = c; };
  const recolor = (y0, y1, map, x0, x1) => { for (let y = y0 + dy; y <= y1 + dy; y++) for (let x = (x0 || 0); x <= (x1 == null ? 31 : x1); x++) { const c = at(x, y); if (c && map[c]) set(x, y, map[c]); } };
  // draw a shape on its own grid, outline it, then put it BEHIND Gandhi (only where he has no pixels)
  const behind = fn => { const s = grid(32, 40); fn((x, y, c) => gs(s, x, y + dy, c)); outline(s, '#2e2018'); for (let i = 0; i < s.a.length; i++) if (s.a[i] && !g.a[i]) g.a[i] = s.a[i]; };
  // ---------- back ----------
  if (wear.back === 'charkha') { const cx = 5, cy = 22 + dy; for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const d = Math.hypot(x, y); if (at(cx + x, cy + y)) continue; if (d <= 5.6 && d > 4.4) set(cx + x, cy + y, '#8a5a30'); else if (d <= 6.4 && d > 4.4) set(cx + x, cy + y, '#2e2018'); else if (d < 4.4 && (x === 0 || y === 0 || Math.abs(x) === Math.abs(y))) set(cx + x, cy + y, '#6b4426'); }
    set(cx, cy, '#2e2018'); for (let y = cy + 5; y <= cy + 8; y++) if (!at(cx + 3, y)) set(cx + 3, y, '#5e3b1c'); }
  else if (wear.back === 'umbrella') behind(put => { // closed black umbrella slung across the back
    for (let i = 0; i <= 20; i++) { const x = 3 + i * 0.45, y = 31 - i; put(x, y, '#26262c'); put(x + 1, y, i > 3 && i < 17 ? '#44444e' : '#26262c'); if (i > 5 && i < 15) put(x - 1, y, '#1a1a1f'); }
    put(12, 10, '#b8b8c0'); put(12, 9, '#b8b8c0'); for (const [x, y] of [[3, 32], [2, 33], [2, 34], [3, 35], [4, 35], [5, 34]]) put(x, y, '#7a4a28'); });
  else if (wear.back === 'bag') { behind(put => { // canvas school satchel on the back
      for (let y = 19; y <= 27; y++) for (let x = 2; x <= 8; x++) put(x, y, y <= 21 ? '#7d6a3e' : (x === 2 ? '#7d6a3e' : '#a08b55')); put(5, 22, '#d4af4a'); put(5, 23, '#d4af4a'); });
    for (let i = 0; i <= 6; i++) { const x = 16 - i, y = 18 + i + dy; if (at(x, y) && at(x, y) !== 'K') set(x, y, '#5a3d24'); } }
  // ---------- full body ----------
  if (wear.body === 'suit') { // black barrister suit, white shirt collar
    const J = '#26262b', j = '#151518', T = '#303036', t = '#1d1d21';
    recolor(18, 23, { H: J, h: j, S: J, s: j }, 0, 23);
    recolor(24, 29, { W: T, w: t, H: T, h: t, S: T, s: t, C: '#0c0c0e' });
    recolor(28, 34, { S: T, s: t, C: '#0c0c0e' });
    const WS = '#fbfaf6', ws = '#cfcabd';
    for (const [x, y, c] of [[15, 18, WS], [16, 18, WS], [17, 18, WS], [18, 18, WS], [19, 18, ws], [16, 19, WS], [17, 19, WS], [18, 19, WS], [17, 20, WS], [18, 20, ws], [17, 21, ws],
      [13, 17, WS], [14, 17, WS], [15, 17, WS], [17, 17, WS], [18, 17, WS], [19, 17, ws]]) if (at(x, y + dy)) set(x, y + dy, c);
    set(16, 17 + dy, '#0c0c0e'); set(16, 18 + dy, '#0c0c0e');
    for (let x = 0; x < 32; x++) for (let y = 31 + dy; y <= 33 + dy; y++) if (at(x, y) === '#0c0c0e' && at(x - 1, y) === '#2e2018' && at(x + 1, y) === '#0c0c0e') { set(x + 1, y, '#3a3a42'); break; }
  } else if (wear.body === 'kathiawadi') {
    recolor(18, 23, { H: '#efe3c4', h: '#cdbb92', S: '#efe3c4', s: '#cdbb92' }, 0, 23);
    recolor(24, 27, { W: '#efe3c4', w: '#cdbb92' });
    for (let x = 8; x <= 19; x++) if (at(x, 27 + dy) === '#efe3c4') set(x, 27 + dy, '#b0894a');
  } else if (wear.body === 'hero') { // our own superhero: blue suit, short red cape, half-mask, charkha-wheel emblem
    const B = '#2f5fa8', b = '#22477f', R2 = '#c0362f', r2 = '#86231f', Y = '#efc23e';
    behind(put => { for (let y = 17; y <= 29; y++) { const w = 2 + Math.floor((y - 17) * 0.42); for (let x = 9 - w; x <= 8; x++) put(x, y, x === 9 - w || y === 29 ? r2 : R2); } });
    recolor(18, 31, { H: B, h: b, W: B, w: b, S: B, s: b });
    for (let x = 0; x < 32; x++) if (at(x, 24 + dy) === B || at(x, 24 + dy) === b) set(x, 24 + dy, Y);
    recolor(30, 34, { C: R2, S: R2, s: r2 });
    for (const [x, y] of [[12, 19], [13, 19], [14, 19], [12, 20], [14, 20], [12, 21], [13, 21], [14, 21]]) if (at(x, y + dy)) set(x, y + dy, Y);
    if (at(13, 20 + dy)) set(13, 20 + dy, R2);
    recolor(6, 12, { S: '#1f2c4e', s: '#16203a' }, 9, 31); // half-mask over the eyes and the top of the head
  }
  // ---------- feet ----------
  if (wear.feet === 'shoes') { recolor(28, 35, { C: '#3a2214' }); recolor(31, 35, { S: '#3a2214', s: '#2a180e' }); for (let y = 31 + dy; y <= 34 + dy; y++) for (let x = 0; x < 31; x++) if (at(x, y) === '#3a2214' && at(x + 1, y) === '#3a2214' && at(x, y - 1) === '#2e2018') { set(x + 1, y, '#6e4428'); break; } }
  else if (wear.feet === 'clogs') { recolor(28, 35, { C: '#5fbf4a' }); recolor(31, 35, { S: '#5fbf4a', s: '#45963a' }); for (let y = 30 + dy; y <= 34 + dy; y++) for (let x = 0; x < 32; x += 2) if (at(x, y) === '#5fbf4a' && at(x + 1, y) === '#5fbf4a' && at(x - 1, y) === '#5fbf4a') set(x, y, '#3a7a2e'); }
  else if (wear.feet === 'hightops') { recolor(28, 35, { S: '#f1f0ea', s: '#c9c8c0', C: '#f1f0ea' }, 0, 22); for (let y = 30 + dy; y <= 34 + dy; y++) for (let x = 0; x < 23; x++) if (at(x, y) === '#f1f0ea' && at(x, y + 1) && at(x, y + 1) !== '#f1f0ea' && at(x, y + 1) !== '#c9c8c0') set(x, y, '#c8322e'); }
  // ---------- face ----------
  if (face === 'shades' || shades) { recolor(9, 14, { L: '#0b0b0d', E: '#0b0b0d', G: '#0b0b0d' }); for (const x of [13, 18]) if (at(x, 11 + dy) === '#0b0b0d') set(x, 11 + dy, '#8fb3c8'); }
  if (face === 'headband') { recolor(8, 8, { S: '#c8322e', s: '#9e2420' }); recolor(9, 9, { S: '#9e2420', s: '#7e1c19' }); for (const [x, y, c] of [[8, 8, '#c8322e'], [7, 9, '#c8322e'], [6, 10, '#9e2420'], [6, 9, '#2e2018'], [5, 10, '#2e2018'], [7, 8, '#2e2018']]) if (!at(x, y + dy)) set(x, y + dy, c); }
  if (face === 'helmet') { // open-face scooter helmet with a red stripe, little peak and chin strap
    for (let y = 2; y <= 10; y++) for (let x = 6; x <= 23; x++) { const nx = (x + 0.5 - 15) / 8.6, ny = (y + 0.5 - 10.5) / 8; const d = nx * nx + ny * ny; if (d > 1) continue;
      const edge = d > 0.78 || y === 10; set(x, y + dy, edge ? '#2e2018' : (x === 14 || x === 15) ? '#c8322e' : (nx < -0.35 && ny < -0.2 ? '#ffffff' : (nx > 0.4 ? '#cfcac0' : '#efebe2'))); }
    for (const [x, y] of [[21, 10], [22, 10], [23, 10], [22, 9]]) set(x, y + dy, '#3a3a42');
    for (const [x, y] of [[9, 11], [9, 12], [10, 13], [11, 14]]) if (at(x, y + dy)) set(x, y + dy, '#4a3018'); }
  const ov = face === 'cap' ? OV.cap : wear.body === 'kathiawadi' ? OV.turban : wear.body === 'suit' ? OV.hat : null;
  if (ov) ov.rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') set(ov.at[0] + i, ov.at[1] + j + dy, ov.pal[ch]); }));
  const c = charGridCanvas(g, G._pal); dressCache[key] = c; return c;
}

// ===================== SCENE PIECES =====================
function tree(g, cx, base, H, pal, wrapW) {
  const trunkH = Math.round(H * 0.42), tw = Math.max(3, Math.round(H / 18));
  const draws = wrapW ? [cx - wrapW, cx, cx + wrapW] : [cx];
  for (const ox of draws) {
    for (let y = 0; y < trunkH; y++) { const w = tw + (y > trunkH - 4 ? (y - trunkH + 4) : 0);
      for (let x = -w; x <= w; x++) P(g, ox + x, base - trunkH + y, x < -w + 1 ? pal.trunkD : x > w - 2 ? pal.trunkD : (x < 0 ? pal.trunkL : pal.trunk)); }
    for (const s of [-1, 1]) for (let i = 0; i < H * 0.18; i++) { const bx = ox + s * Math.round(i * 0.9), by = base - trunkH + 4 - i; P(g, bx, by, pal.trunkD); P(g, bx, by + 1, pal.trunk); }
  }
  const blobs = []; const cy = base - trunkH - H * 0.2, R0 = H * 0.32;
  blobs.push([0, 0, R0]);
  for (let i = 0; i < 7; i++) { const a = rnd() * Math.PI * 2, d = R0 * (0.45 + rnd() * 0.45); blobs.push([Math.cos(a) * d * 1.3, Math.sin(a) * d * 0.75 + R0 * 0.1, R0 * (0.45 + rnd() * 0.3)]); }
  const ext = Math.ceil(R0 * 2.4);
  const inside = (x, y) => { let best = -1e9, bb = null; for (const b of blobs) { const dd = b[2] - Math.hypot(x - b[0], y - b[1]); if (dd > best) { best = dd; bb = b; } } return best >= 0 ? bb : null; };
  for (let y = -ext; y <= ext; y++) for (let x = -ext; x <= ext; x++) {
    const b = inside(x, y); if (!b) continue;
    const edge = !inside(x + 1, y) || !inside(x, y + 1) || !inside(x - 1, y) || !inside(x, y - 1);
    const nx = (x - b[0]) / b[2], ny = (y - b[1]) / b[2];
    let v = 0.55 - nx * 0.35 - ny * 0.5 - (y / ext) * 0.25;
    const cl = Math.sin(Math.floor((x + 40) / 5) * 12.9898 + Math.floor((y + 40 + (Math.floor((x + 40) / 5) & 1) * 2) / 4) * 78.233) * 43758.5; v += ((cl - Math.floor(cl)) - 0.5) * 0.28;
    const col = edge && (ny > -0.2 || nx > 0.3) ? pal.leaf[0] : tone(pal.leaf, v, x, y);
    for (const ox of draws) P(g, Math.round(ox + x), Math.round(cy + y), col);
  }
}
function hut(g, x0, base, w, wallH, pal) {
  const roofH = Math.round(wallH * 0.75), ov = 6, top = base - wallH;
  for (let y = 0; y < wallH; y++) for (let x = 0; x < w; x++) {
    let v = 0.66 + ((x * 7 + y * 13) % 29 === 0 ? -0.3 : 0) - (x > w - 8 ? 0.35 : 0) - (y < 4 ? 0.25 : 0);
    if (y > wallH - 5) v -= 0.3; P(g, x0 + x, top + y, tone(pal.wall, v, x, y));
  }
  R(g, x0, top, 1, wallH, pal.wall[0]); R(g, x0 + w - 1, top, 1, wallH, pal.wall[0]);
  const dw = 12, dh = Math.round(wallH * 0.62), dx = x0 + Math.round(w * 0.38), dy = base - dh;
  R(g, dx - 2, dy - 2, dw + 4, dh + 2, pal.wood[0]);
  for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) P(g, dx + x, dy + y, x === Math.floor(dw / 2) ? pal.wood[0] : (y % 7 === 3 ? pal.wood[0] : tone(pal.wood, 0.5 + (x < 3 ? 0.25 : 0), x, y)));
  P(g, dx + dw / 2 - 2, dy + dh / 2, '#c9a24a'); P(g, dx + dw / 2 + 1, dy + dh / 2, '#c9a24a');
  const wx = x0 + Math.round(w * 0.72), wy = top + 10;
  if (wx + 9 < x0 + w - 3) { R(g, wx - 1, wy - 1, 10, 9, pal.wood[0]); for (let i = 0; i < 4; i++) R(g, wx + i * 2 + 1, wy, 1, 7, pal.wood[1]); }
  for (let y = 0; y < roofH; y++) {
    const inset = Math.round((roofH - y) * 0.55); const xa = x0 - ov + inset, xb = x0 + w + ov - inset;
    for (let x = xa; x < xb; x++) { const ry = y, rx = x - xa;
      let v = 0.55 + (ry % 4 === 0 ? -0.35 : 0) + (((rx + (Math.floor(ry / 4) % 2) * 2) % 5 === 0) ? -0.2 : 0.05) - (y / roofH) * 0.1;
      if (x > xb - 3 || x < xa + 1) v -= 0.3; P(g, x, top - roofH + y, tone(pal.roof, v, x, y)); }
  }
  R(g, x0 - ov, top, w + ov * 2, 1, pal.roof[0]); R(g, x0, top + 1, w, 2, pal.wall[0]);
  R(g, x0 - ov + Math.round(roofH * 0.55), top - roofH, w + ov * 2 - 2 * Math.round(roofH * 0.55), 1, pal.roof[0]);
}
function bungalow(g, x0, base, w, h, cols) {
  cols = cols || { wall: '#d9d1bd', wallD: '#c3b9a2', line: '#b6ab92', arch: '#8f8670', archL: '#a39a83', plinth: '#b4a98f', roof1: '#7d4c36', roof2: '#93593f', chim: '#a89f88' };
  const top = base - h, roofH = Math.min(22, 10 + Math.round(h / 6));
  R(g, x0, top, w, h, cols.wall); R(g, x0 + w - 5, top, 5, h, cols.wallD); R(g, x0, top, w, 2, cols.line);
  const ah = Math.min(h - 10, 26), ay = base - 3 - ah; // verandah arches at the bottom
  const n = Math.floor((w - 8) / 12);
  for (let i = 0; i < n; i++) { const ax = x0 + 6 + i * 12; R(g, ax, ay, 8, ah, cols.arch); R(g, ax + 1, ay - 1, 6, 1, cols.arch); R(g, ax + 1, ay + 1, 6, ah - 1, cols.archL); }
  if (h > 40) { // upper floor: band + shuttered windows
    R(g, x0, ay - 5, w, 3, cols.line);
    for (let i = 0; i < Math.floor((w - 10) / 22); i++) { const wx = x0 + 10 + i * 22, wy = top + 7; R(g, wx - 1, wy - 1, 10, Math.min(16, ay - wy - 7), cols.arch); R(g, wx, wy, 8, Math.min(14, ay - wy - 9), '#5f6f5c'); R(g, wx + 4, wy, 1, Math.min(14, ay - wy - 9), cols.arch); }
  }
  R(g, x0 - 2, base - 3, w + 4, 3, cols.plinth);
  for (let y = 0; y < roofH; y++) { const ins = Math.round((roofH - y) * 0.9); R(g, x0 - 4 + ins, top - roofH + y, w + 8 - ins * 2, 1, y % 3 === 0 ? cols.roof1 : cols.roof2); }
  R(g, x0 + w * 0.7, top - roofH - 8, 4, 10, cols.chim);
}
function bush(g, cx, base, s, wrapW) {
  const pal = ['#2f4631', '#3e5a3d', '#4f6e49', '#668455'];
  for (let y = -s; y <= 0; y++) for (let x = -s - 2; x <= s + 2; x++) {
    const d = Math.hypot(x / (s + 2), (y + s * 0.5) / (s * 0.6 + 0.5)); if (d > 1) continue;
    let col = d > 0.85 && y > -s * 0.4 ? pal[0] : tone(pal, 0.7 - (y + s) / (s * 2) * 0.1 - x / (s * 4) - d * 0.3, x, y);
    if (((x * 7 + y * 13) & 15) === 0 && y < -1) col = '#a77a96';
    for (const ox of (wrapW ? [-wrapW, 0, wrapW] : [0])) P(g, cx + ox + x, base + y, col);
  }
}
function skyLayer(sky, clouds, h) {
  h = h || 125; const g = pg(VW, VH);
  for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) { const v = y / h * (sky.length - 1), i = Math.min(sky.length - 1, Math.floor(v)), f = v - i; P(g, x, y, sky[Math.min(sky.length - 1, i + (f > 0.8 && ((x + y) & 1) ? 1 : 0))]); }
  for (const [cx, cy, w] of (clouds || [])) for (let y = -7; y <= 4; y++) for (let x = -w; x <= w; x++) {
    const d = Math.hypot(x / w, (y + 1) / 6) + Math.sin(x * 0.35) * 0.12; if (d < 1) P(g, cx + x, cy + y, y > 1 ? (clouds.shade || '#d7e1e4') : (clouds.lite || '#f1f3ee'));
  }
  return g.done();
}
const DAY_SKY = ['#9fbfd2', '#afcad8', '#c2d5dc', '#d5dfdc', '#e3e4d6'];
function hillsLayer(W, c1, c2) {
  c1 = c1 || ['#a9b9c2', '#9cadb6', '#91a3ab']; c2 = c2 || ['#90a59b', '#83998d', '#788f82'];
  const g = pg(W, VH);
  const h1 = x => 92 + 10 * Math.sin(x / W * Math.PI * 4) + 6 * Math.sin(x / W * Math.PI * 10 + 1) + 3 * Math.sin(x / W * Math.PI * 22);
  const h2 = x => 112 + 6 * Math.sin(x / W * Math.PI * 6 + 2) + 4 * Math.sin(x / W * Math.PI * 14);
  for (let x = 0; x < W; x++) {
    for (let y = Math.round(h1(x)); y < VH; y++) P(g, x, y, tone(c1, (y - h1(x)) / 30, x, y));
    for (let y = Math.round(h2(x)); y < VH; y++) P(g, x, y, tone(c2, (y - h2(x)) / 25, x, y));
  }
  return g.done();
}
function farFields(W, withBungalow) {
  const g = pg(W, VH);
  const pal = { trunk: '#6f6b5a', trunkL: '#7c7864', trunkD: '#5c594b', leaf: ['#5d7362', '#687f69', '#758b71', '#83977b'] };
  for (let x = 0; x < W; x++) for (let y = 128; y < VH; y++) P(g, x, y, tone(['#7d9161', '#86996a', '#90a373'], 0.5 + Math.sin(x * 0.3 + y) * 0.2, x, y));
  for (let x = 0; x < W; x += 3) for (let y = 130; y < VH; y += 4) P(g, x + ((y >> 2) & 1), y, '#6c8058');
  setSeed(11);
  for (let i = 0; i < 9; i++) tree(g, Math.round(i * W / 9 + rnd() * 20), 132, 44 + rnd() * 22, pal, W);
  if (withBungalow) bungalow(g, Math.round(W * 0.58), 133, 70, 24);
  return g.done();
}
const TREE_PAL = { trunk: '#6a4d35', trunkL: '#7d5c3f', trunkD: '#46321f', leaf: ['#2c3f2b', '#3b5236', '#4b6542', '#5e7a4f', '#75905e'] };
const HUT_PAL = { wall: ['#7d6247', '#a8875f', '#c4a47c', '#d4b892'], roof: ['#5e3423', '#7f4630', '#9a5a3c', '#b4704b'], wood: ['#3d2a1c', '#5c3f29', '#73523a'] };

// ground strip with gaps; style: field / village / mill
function paintGround(g, segs, style, W) {
  const inSeg = x => segs.some(s => x >= s.x && x < s.x + s.w);
  for (let x = 0; x < W; x++) {
    const on = inSeg(x);
    if (!on) { // water / pit
      for (let y = GY + 6; y < VH; y++) {
        if (style === 'mill') P(g, x, y, y < GY + 9 ? '#2a2422' : '#171312');
        else P(g, x, y, tone(['#4e6f7c', '#5d8191', '#6f93a1'], 0.75 - (y - GY - 6) / 26 + Math.sin(x * 0.4 + y) * 0.08, x, y));
      }
      if (style !== 'mill') for (let y = GY + 7; y < VH; y += 5) if (((x + y * 3) % 9) < 3) P(g, x, y, '#a7c3cc');
      continue;
    }
    const edgeL = !inSeg(x - 1), edgeR = !inSeg(x + 1);
    if (style === 'mill') {
      for (let y = GY; y < VH; y++) { let v = 0.62 - (y - GY) / 60 + (((x >> 4) + (y >> 3)) & 1 ? 0.05 : -0.05); if (y === GY) v = 0.9; if ((x & 15) === 0 && y > GY) v -= 0.3; P(g, x, y, tone(['#3e3836', '#55504b', '#6d6760', '#8a837a'], v, x, y)); }
    } else {
      const top = style === 'village' ? ['#8a6f4e', '#a5875f', '#b99c71'] : ['#55703f', '#6f8a4c', '#86a05a'];
      const dirt = style === 'village' ? ['#6e5039', '#86634a', '#9c7757', '#b08b66'] : ['#6e5039', '#86634a', '#9c7757', '#b08b66'];
      const tuft = style === 'village' ? 0 : (((x * 37) % 11 === 0) ? 2 : ((x * 17) % 7 === 0 ? 1 : 0));
      for (let y = GY - tuft; y < GY + 4; y++) P(g, x, y, y < GY ? top[1] : tone(top, 0.8 - (y - GY) * 0.25, x, y));
      for (let y = GY + 4; y < VH; y++) { const v = 0.78 - (y - GY) / 34 + (((x * 13 + y * 7) % 31) === 0 ? -0.3 : 0); P(g, x, y, tone(dirt, v, x, y)); }
      if ((x * 29) % 23 === 0) { P(g, x, GY + 10 + (x % 7), '#5e4431'); P(g, x + 1, GY + 10 + (x % 7), '#c3a07b'); }
    }
    if (edgeL || edgeR) for (let y = GY; y < VH; y++) P(g, x, y, style === 'mill' ? '#2a2422' : '#4a3626');
  }
}

// ---------- Kheda village house (tiled roof, verandah with posts) ----------
const KH = { wall: ['#8e6d4c', '#b08d64', '#c7a57a', '#d6bb92'], tile: ['#5a2e1f', '#7a3e28', '#94503a', '#a9634a'], wood: ['#3d2a1c', '#5c3f29', '#73523a', '#8b6a4a'], plinth: ['#7a6a58', '#948370', '#aa9884'] };
function khedaHouse(g, x0, w, roofTop, ver) {
  // body (solid block in gameplay: x0..x0+w, from roofTop to ground)
  const eave = roofTop + 14; // walls start below roof
  for (let y = eave; y < GY; y++) for (let x = x0; x < x0 + w; x++) {
    let v = 0.62 + (hash(x >> 2, y >> 2) - 0.5) * 0.25 - (x > x0 + w - 6 ? 0.3 : 0) - (y < eave + 4 ? 0.3 : 0);
    if (((y - eave) % 6 === 0) && ((x + ((y / 6) | 0) * 5) % 11 < 9)) v -= 0.12; // brick courses
    P(g, x, y, tone(KH.wall, v, x, y));
  }
  // door + windows
  const dx = x0 + Math.round(w * 0.42), dh = Math.min(40, GY - eave - 6);
  R(g, dx - 2, GY - dh - 2, 18, dh + 2, KH.wood[0]);
  for (let y = 0; y < dh; y++) for (let x = 0; x < 14; x++) P(g, dx + x, GY - dh + y, x === 7 ? KH.wood[0] : (y % 8 === 4 ? KH.wood[0] : tone(KH.wood, 0.55 + (x < 3 ? 0.25 : 0), x, y)));
  for (let i = 0; i < 4; i++) P(g, dx + 3 + (i % 2) * 8, GY - dh + 10 + (i >> 1) * 16, '#c9a24a');
  for (const wx of [x0 + 10, x0 + w - 24]) { if (wx + 12 > dx - 3 && wx < dx + 17) continue; const wy = eave + 12; R(g, wx - 1, wy - 1, 14, 14, KH.wood[0]); R(g, wx, wy, 12, 12, '#2a1d14'); for (let i = 0; i < 4; i++) R(g, wx + 1 + i * 3, wy, 1, 12, KH.wood[2]); }
  // plinth
  for (let x = x0 - 2; x < x0 + w + 2; x++) for (let y = GY - 4; y < GY; y++) P(g, x, y, tone(KH.plinth, 0.7 - (y - GY + 4) * 0.15, x, y));
  // main roof (tiles) - top edge is the walkable platform
  const rh = 15, ov = 8;
  for (let y = 0; y < rh; y++) { const ins = Math.round((rh - y) * 0.45); const xa = x0 - ov + ins, xb = x0 + w + ov - ins;
    for (let x = xa; x < xb; x++) { let v = 0.6 + (((x - xa) % 4) === 0 ? -0.35 : ((x - xa) % 4 === 1 ? 0.15 : 0)) - (y % 5 === 0 ? 0.15 : 0); if (y === 0) v = 0.15; if (x < xa + 1 || x > xb - 2) v -= 0.3; P(g, x, roofTop + y, tone(KH.tile, v, x, y)); } }
  R(g, x0 - ov, roofTop + rh, w + ov * 2, 1, KH.tile[0]); R(g, x0, roofTop + rh + 1, w, 2, KH.wall[0]);
  // verandah lean-to on the left
  if (ver) {
    const vx = ver.x, vw = ver.w, vy = ver.y;
    for (const px of [vx + 2, vx + Math.round(vw / 2), vx + vw - 4].filter(p => p < x0 - 2)) { R(g, px, vy + 4, 3, GY - vy - 4, KH.wood[1]); R(g, px, vy + 4, 1, GY - vy - 4, KH.wood[3]); R(g, px - 1, GY - 3, 5, 3, KH.plinth[0]); }
    for (let y = 0; y < 6; y++) for (let x = vx - 2; x < x0; x++) { let v = 0.55 + ((x % 4) === 0 ? -0.3 : 0) - (y === 5 ? 0.35 : 0); if (y === 0) v = 0.2; P(g, x, vy + y, tone(KH.tile, v, x, y)); }
    R(g, vx - 2, vy + 6, x0 - vx + 2, 1, KH.wood[0]);
  }
}
function charpai(g, x, w) {
  const y = GY - 10; R(g, x, y, w, 2, '#6b4a2e'); for (let i = 2; i < w - 2; i += 3) R(g, x + i, y + 2, 1, 1, '#c9b48a');
  for (let i = 1; i < w; i += 2) P(g, x + i, y + 1, '#d9c59a');
  for (const lx of [x + 1, x + w - 3]) R(g, lx, y + 2, 2, 8, '#5a3d24');
}
function haystack(g, x, w, h) {
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const nx = (i - w / 2) / (w / 2), ny = (h - y) / h; if (nx * nx + (1 - ny) * 0 > 1 - (ny * ny) * 0.9 + 0.0) continue;
    const v = 0.7 - nx * 0.3 - (1 - y / h) * 0.2 + (hash(i, y >> 1) - 0.5) * 0.3; P(g, x + i, GY - h + y, tone(['#8a7240', '#a68b4e', '#c2a663', '#d6bd7a'], v, i, y)); }
}
function cart(g, x) {
  R(g, x, GY - 20, 46, 4, '#6b4a2e'); R(g, x, GY - 22, 46, 2, '#8b6a4a');
  for (let i = 0; i < 46; i += 6) R(g, x + i, GY - 28, 2, 8, '#5a3d24');
  R(g, x - 16, GY - 18, 18, 2, '#5a3d24');
  // wheel
  const cx = x + 30, cy = GY - 10;
  for (let a = 0; a < 64; a++) { const t = a / 64 * Math.PI * 2; P(g, cx + Math.cos(t) * 9, cy + Math.sin(t) * 9, '#3d2a1c'); P(g, cx + Math.cos(t) * 8, cy + Math.sin(t) * 8, '#5a3d24'); }
  for (let s = 0; s < 6; s++) { const t = s / 6 * Math.PI; for (let r = -8; r <= 8; r++) P(g, cx + Math.cos(t) * r, cy + Math.sin(t) * r, '#5a3d24'); }
}
function well(g, x) {
  for (let y = 0; y < 16; y++) for (let i = 0; i < 26; i++) P(g, x + i, GY - 16 + y, tone(['#7a6a58', '#948370', '#aa9884'], 0.7 - (i > 20 ? 0.3 : 0) + ((y % 4 === 0) ? -0.2 : 0), i, y));
  R(g, x + 2, GY - 34, 2, 18, '#5a3d24'); R(g, x + 22, GY - 34, 2, 18, '#5a3d24'); R(g, x, GY - 35, 26, 2, '#6b4a2e');
}

// ---------- start screen: Sabarmati Ashram at dawn ----------
function ashramScene() {
  const W = 440, o = (W - VW) / 2; // wider than the screen so long phones see more of the dawn
  const g = pg(W, VH);
  const sky = ['#3f4a6b', '#5f5f80', '#8a6f86', '#b98582', '#dd9c7c', '#efbb86', '#f6d6a2'];
  for (let y = 0; y < VH; y++) for (let x = 0; x < W; x++) { const v = Math.min(0.999, y / 128) * (sky.length - 1), i = Math.floor(v), f = v - i; P(g, x, y, sky[Math.min(sky.length - 1, i + (f > 0.7 && ((x + y) & 1) ? 1 : 0))]); }
  // sun
  for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) { const d = Math.hypot(x, y); if (d < 11) P(g, 236 + o + x, 112 + y, d < 9 ? '#fff0c8' : '#ffe1a6'); }
  // far trees silhouette across river
  for (let x = 0; x < W; x++) { const h = 104 + Math.round(4 * Math.sin(x * 0.07) + 3 * Math.sin(x * 0.19 + 1)); for (let y = h; y < 118; y++) P(g, x, y, y < h + 2 ? '#7a6670' : '#6b5a66'); }
  // river
  for (let y = 118; y < 132; y++) for (let x = 0; x < W; x++) { let c = tone(['#a77f86', '#c99b8e', '#e2b496'], 0.4 + (y - 118) / 30 + Math.sin(x * 0.3 + y * 1.7) * 0.15, x, y); if (Math.abs(x - 236 - o) < 12 - (y - 118) * 0.3 && ((x + y) % 3 === 0)) c = '#ffe1a6'; P(g, x, y, c); }
  // bank / ground
  for (let y = 132; y < VH; y++) for (let x = 0; x < W; x++) P(g, x, y, tone(['#6d5a4a', '#846b52', '#9c8060', '#b0936e'], 0.85 - (y - 132) / 50 + (hash(x >> 1, y >> 1) - 0.5) * 0.2, x, y));
  // neem trees (dawn palette)
  const tp = { trunk: '#5a463e', trunkL: '#6a5348', trunkD: '#3c2e2a', leaf: ['#2f3a36', '#3d4a40', '#4c5a48', '#5d6b52', '#6f7a5a'] };
  setSeed(5); tree(g, 30 + o, 150, 140, tp); tree(g, 296 + o, 150, 120, tp); tree(g, o - 52, 150, 110, tp); tree(g, W - o + 58, 150, 128, tp);
  // ashram house (Hriday Kunj style): long, tiled roof, white walls, brown posts, red plinth
  const x0 = 70 + o, w = 150, base = 146, wallTop = 112;
  for (let y = wallTop; y < base; y++) for (let x = x0; x < x0 + w; x++) P(g, x, y, tone(['#c8b5a8', '#dccabb', '#ead9c6'], 0.75 - (x > x0 + w - 6 ? 0.4 : 0) + (hash(x, y) - 0.5) * 0.1, x, y));
  // verandah shade band and posts
  R(g, x0, wallTop, w, 4, '#9e8a80');
  for (let i = 0; i < 9; i++) { const px = x0 + 4 + i * 18; R(g, px, wallTop + 2, 3, base - wallTop - 2, '#7a3f2a'); R(g, px, wallTop + 2, 1, base - wallTop - 2, '#9a5a3e'); }
  for (const [wx, ww] of [[x0 + 12, 10], [x0 + 48, 12], [x0 + 92, 10], [x0 + 124, 10]]) { R(g, wx, wallTop + 12, ww, 14, '#6a3a2a'); R(g, wx + 1, wallTop + 13, ww - 2, 12, '#3a2620'); }
  R(g, x0 + 70, wallTop + 10, 12, base - wallTop - 10, '#5a3426'); R(g, x0 + 71, wallTop + 11, 10, base - wallTop - 11, '#2e211c');
  for (let y = base; y < base + 5; y++) R(g, x0 - 4, y, w + 8, 1, y === base ? '#8f4a36' : '#a65c43');
  // roof
  const rh = 18, ov = 10;
  for (let y = 0; y < rh; y++) { const ins = Math.round((rh - y) * 0.9); const xa = x0 - ov + ins, xb = x0 + w + ov - ins;
    for (let x = xa; x < xb; x++) { let v = 0.55 + (((x - xa) % 4) === 0 ? -0.3 : 0) - (y % 5 === 0 ? 0.12 : 0) - (x > xb - 4 ? 0.3 : 0); if (y === 0) v = 0.15; P(g, x, wallTop - rh + y, tone(['#4e2c24', '#6d3c2c', '#84503a', '#996348'], v, x, y)); } }
  R(g, x0 - ov, wallTop, w + ov * 2, 1, '#3e241c');
  return g.done();
}

// ---------- prologue scenes ----------
function villageWide(W, mood) {
  const g = pg(W, VH);
  const sky = mood === 'grey' ? ['#8e979b', '#9ea6a8', '#adb3b1', '#bcbfb8', '#c8c8bc'] : DAY_SKY;
  for (let y = 0; y < VH; y++) for (let x = 0; x < W; x++) { const v = y / 125 * 4, i = Math.min(4, Math.floor(v)), f = v - i; P(g, x, y, sky[Math.min(4, i + (f > 0.8 && ((x + y) & 1) ? 1 : 0))]); }
  for (let x = 0; x < W; x++) { const h1 = 96 + 8 * Math.sin(x / 60) + 4 * Math.sin(x / 23); for (let y = Math.round(h1); y < VH; y++) P(g, x, y, tone(['#98a39f', '#8c9893', '#83908a'], (y - h1) / 30, x, y)); }
  for (let x = 0; x < W; x++) for (let y = 128; y < VH; y++) P(g, x, y, tone(['#7d8a63', '#86926b', '#909b73'], 0.5 + Math.sin(x * 0.3 + y) * 0.2, x, y));
  setSeed(21);
  const fp = { trunk: '#6f6b5a', trunkL: '#7c7864', trunkD: '#5c594b', leaf: ['#5d6f62', '#687a69', '#758671', '#83927b'] };
  for (let i = 0; i < Math.ceil(W / 60); i++) tree(g, i * 60 + rnd() * 20, 132, 40 + rnd() * 20, fp);
  setSeed(4); tree(g, 26, GY, 140, TREE_PAL); tree(g, W - 40, GY, 130, TREE_PAL);
  hut(g, 70, GY, 80, 56, HUT_PAL); hut(g, W - 170, GY, 72, 52, HUT_PAL);
  paintGround(g, [{ x: 0, w: W }], 'field', W);
  return g.done();
}
function officeScene(W) {
  const g = pg(W, VH);
  for (let y = 0; y < VH; y++) for (let x = 0; x < W; x++) { const v = y / 125 * 4, i = Math.min(4, Math.floor(v)); P(g, x, y, ['#a7b4b8', '#b4bfc1', '#c2c9c6', '#cfd3cc', '#dadbd0'][i]); }
  // colonial collector's office: big facade with arches
  const x0 = 20, w = W - 40, top = 54;
  for (let y = top; y < GY; y++) for (let x = x0; x < x0 + w; x++) P(g, x, y, tone(['#b9a98a', '#cbbb9b', '#d9cbae'], 0.7 + (hash(x >> 2, y >> 2) - 0.5) * 0.15 - (y < top + 4 ? 0.3 : 0), x, y));
  R(g, x0 - 4, top - 6, w + 8, 6, '#9a8a6e'); R(g, x0 - 4, top - 8, w + 8, 2, '#7d6e56');
  for (let i = 0; i < Math.floor(w / 34); i++) { const ax = x0 + 10 + i * 34; R(g, ax, top + 20, 20, GY - top - 20, '#7a6c56');
    for (let y = 0; y < 10; y++) { const half = Math.round(Math.sqrt(Math.max(0, 100 - (10 - y) * (10 - y)))); R(g, ax + 10 - half, top + 10 + y, half * 2, 1, '#7a6c56'); }
    R(g, ax + 2, top + 22, 16, GY - top - 22, '#5a4e3e'); }
  for (let i = 0; i < Math.floor(w / 34); i++) { const ax = x0 + 14 + i * 34; R(g, ax, top + 2, 12, 9, '#6e604c'); R(g, ax + 1, top + 3, 10, 7, '#4e4436'); }
  // verandah floor
  for (let y = GY - 6; y < GY; y++) R(g, x0 - 6, y, w + 12, 1, y === GY - 6 ? '#a89878' : '#8e7f63');
  // ground
  for (let y = GY; y < VH; y++) for (let x = 0; x < W; x++) P(g, x, y, tone(['#8a735a', '#a08668', '#b59a78'], 0.8 - (y - GY) / 34, x, y));
  return g.done();
}
function hospitalScene(W) {
  const g = pg(W, VH);
  // walls
  for (let y = 0; y < VH; y++) for (let x = 0; x < W; x++) P(g, x, y, y < 120 ? tone(['#b9b8a8', '#c9c8b8', '#d6d4c4'], 0.7 - y / 400 + (hash(x >> 3, y >> 3) - 0.5) * 0.06, x, y) : tone(['#8e8574', '#a39a86', '#b3aa95'], 0.7 - (y - 120) / 120, x, y));
  R(g, 0, 118, W, 3, '#8a8170');
  // tall windows with dim light
  for (let i = 0; i < Math.floor(W / 80); i++) { const wx = 30 + i * 80; R(g, wx - 2, 24, 30, 62, '#6e6a5c'); for (let y = 0; y < 58; y++) for (let x = 0; x < 26; x++) P(g, wx + x, 26 + y, tone(['#9fb0b4', '#b5c3c4', '#c9d3cf'], 0.8 - y / 90, x, y));
    R(g, wx + 12, 26, 2, 58, '#6e6a5c'); R(g, wx, 52, 26, 2, '#6e6a5c'); }
  return g.done();
}
function hospitalBed(sp, variant) {
  // 54x26 bed with a sick person lying, head on the left
  const g = pg(56, 28);
  // frame
  R(g, 2, 14, 52, 3, '#5f6b6e'); R(g, 2, 17, 2, 10, '#4a5457'); R(g, 50, 17, 2, 10, '#4a5457'); R(g, 0, 4, 3, 23, '#4a5457'); R(g, 0, 4, 8, 2, '#4a5457');
  // mattress & blanket
  R(g, 3, 10, 49, 5, '#e9e6dc'); for (let x = 16; x < 52; x++) for (let y = 7; y < 13; y++) { const top = 9 - Math.round(2 * Math.sin((x - 16) / 36 * Math.PI)); if (y >= top) P(g, x, y, y === top ? '#6d7f8a' : ((x + y) % 7 === 0 ? '#566a75' : '#61747f')); }
  // pillow
  R(g, 4, 7, 12, 4, '#f4f2ea'); R(g, 4, 10, 12, 1, '#d6d2c6');
  // head
  const sk = SKIN[variant % 4];
  for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= 17) P(g, 10 + x, 5 + y, (x + y > 3) ? shadeOf(sk, 0.8) : sk);
  for (let x = 6; x <= 14; x++) { P(g, x, 0, '#241a14'); P(g, x, 1, (x < 9) ? '#241a14' : sk); }
  P(g, 12, 5, '#1c1c1c'); P(g, 13, 5, '#1c1c1c'); P(g, 11, 4, shadeOf(sk, 0.6));
  // outline pass
  const c = g.done(); return outlineCanvas(c);
}
function outlineCanvas(c) {
  const ctx = c.getContext('2d'); const im = ctx.getImageData(0, 0, c.width, c.height), d = im.data, w = c.width, h = c.height;
  const a = (x, y) => (x >= 0 && y >= 0 && x < w && y < h) ? d[(y * w + x) * 4 + 3] : 0;
  const out = new Uint8ClampedArray(d);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (a(x, y)) continue; if (a(x + 1, y) || a(x - 1, y) || a(x, y + 1) || a(x, y - 1)) { const i = (y * w + x) * 4; out[i] = 0x2e; out[i + 1] = 0x20; out[i + 2] = 0x18; out[i + 3] = 255; } }
  const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; c2.getContext('2d').putImageData(new ImageData(out, w, h), 0, 0); return c2;
}
function harbourScene(W) {
  const g = pg(W, VH);
  const sky = ['#8fb2c9', '#a4c1d3', '#bccfd9', '#d2dcdc', '#e2e2d6'];
  for (let y = 0; y < VH; y++) for (let x = 0; x < W; x++) { const v = y / 110 * 4, i = Math.min(4, Math.floor(v)), f = v - i; P(g, x, y, sky[Math.min(4, i + (f > 0.8 && ((x + y) & 1) ? 1 : 0))]); }
  for (const [cx, cy, w] of [[60, 24, 34], [200, 16, 44], [330, 30, 30]]) for (let y = -7; y <= 4; y++) for (let x = -w; x <= w; x++) { const d = Math.hypot(x / w, (y + 1) / 6) + Math.sin(x * 0.35) * 0.12; if (d < 1) P(g, cx + x, cy + y, y > 1 ? '#d7e1e4' : '#f1f3ee'); }
  // far city skyline (Bombay) - low and faint
  for (let x = 0; x < W; x++) { const b = Math.floor(x / 14); const hh = 8 + Math.floor(hash(b, 3) * 14) + (b % 7 === 3 ? 12 : 0); for (let y = 104 - hh; y < 108; y++) P(g, x, y, (x % 14 === 0) ? '#9aa9ad' : '#a9b6b8'); }
  // sea
  for (let y = 108; y < VH; y++) for (let x = 0; x < W; x++) { let c = tone(['#4f7487', '#5f8598', '#7097a8', '#86a9b6'], 0.85 - (y - 108) / 70 + Math.sin(x * 0.25 + y * 1.3) * 0.1, x, y); if (((x * 3 + y * 7) % 23) === 0 && y < 140) c = '#b9d0d8'; P(g, x, y, c); }
  // dock (right side): wooden pier at GY
  const dx = W - 170;
  for (let y = GY - 4; y < GY + 4; y++) for (let x = dx; x < W; x++) P(g, x, y, tone(['#5e4630', '#7a5b3e', '#94714e'], 0.8 - (y - GY + 4) * 0.1 + ((x % 9 === 0) ? -0.3 : 0), x, y));
  for (let x = dx + 4; x < W; x += 16) R(g, x, GY + 4, 4, VH - GY - 4, '#4a3626');
  return g.done();
}
function steamer() {
  // big river/sea steamer ~ 210 x 96, waterline at bottom
  const g = pg(212, 100);
  const hullY = 70;
  for (let y = hullY; y < 96; y++) { const ins = Math.max(0, Math.round((y - hullY - 10) * 0.9)); for (let x = 6 + ins; x < 206 - ins * 0.5; x++) P(g, x, y, y < hullY + 3 ? '#e8e4d8' : y < hullY + 14 ? tone(['#2c2c30', '#3a3a40', '#48484e'], 0.6 - (x > 190 ? 0.4 : 0), x, y) : '#7a2f28'); }
  R(g, 6, hullY + 14, 200, 1, '#e8e4d8');
  // decks
  R(g, 20, hullY - 22, 170, 22, '#efebe0'); R(g, 20, hullY - 22, 170, 2, '#c9c3b2');
  for (let x = 24; x < 186; x += 9) { R(g, x, hullY - 18, 5, 6, '#3d4a52'); }
  R(g, 14, hullY - 4, 182, 2, '#b7b1a1');
  for (let x = 16; x < 194; x += 4) R(g, x, hullY - 10, 1, 6, '#b7b1a1');
  R(g, 40, hullY - 34, 120, 12, '#f4f1e8'); R(g, 40, hullY - 34, 120, 2, '#c9c3b2'); for (let x = 46; x < 156; x += 10) R(g, x, hullY - 30, 6, 5, '#3d4a52');
  R(g, 30, hullY - 38, 140, 4, '#9a3a30');
  // funnels
  for (const fx of [78, 122]) { R(g, fx, 2, 14, hullY - 40, '#e7d9b5'); R(g, fx + 10, 2, 4, hullY - 40, '#c9b88f'); R(g, fx, 2, 14, 10, '#1e1e22'); }
  R(g, 170, 6, 2, hullY - 40, '#5a4a3a'); R(g, 34, 12, 2, hullY - 50, '#5a4a3a');
  return outlineCanvas(g.done());
}

// ---------- Ahmedabad mill ----------
function millBack(W) {
  const g = pg(W, VH);
  // brick wall
  for (let y = 0; y < VH; y++) for (let x = 0; x < W; x++) {
    const row = y >> 2, off = (row & 1) * 4; const mortar = (y % 4 === 3) || (((x + off) % 9) === 8);
    P(g, x, y, mortar ? '#5a3f33' : tone(['#6e4232', '#7d4c3a', '#8c5843'], 0.5 + (hash((x + off) / 9 | 0, row) - 0.5) * 0.5 - y / 600, x, y));
  }
  // tall arched windows with chimneys outside
  for (let i = 0; i < Math.ceil(W / 96); i++) {
    const wx = 30 + i * 96, wy = 18, ww = 40, wh = 70;
    for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) {
      const ax = x - ww / 2, top = y < 20 ? (ax * ax / 100 + y * y / 400 > 1 && y < 20 - Math.sqrt(Math.max(0, 400 - ax * ax * 1.0)) ? false : true) : true;
      if (y < 20 && Math.hypot(ax, (20 - y)) > 20) continue;
      let c = tone(['#a6a28e', '#bab5a0', '#ccc6b0'], 0.7 - y / 120, x, y);
      if (hash(i, 9) > 0.4 && x > 22 && x < 28 && y > 26) c = '#7c776a'; // chimney outside
      if (x % 10 === 0 || y % 14 === 0) c = '#3a2e28';
      P(g, wx + x, wy + y, c);
    }
  }
  // line shaft + pulleys + belts down to machines
  R(g, 0, 98, W, 3, '#2c2a2a'); R(g, 0, 98, W, 1, '#5a5654');
  for (let x = 20; x < W; x += 48) { for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; P(g, x + Math.cos(t) * 5, 99 + Math.sin(t) * 5, '#3a3636'); } R(g, x - 4, 101, 1, 32, '#3b2a20'); R(g, x + 4, 101, 1, 32, '#3b2a20'); }
  // spinning frames (machines) row
  for (let x = 0; x < W; x++) for (let y = 128; y < GY; y++) {
    const m = x % 48; let c;
    if (m < 40) { c = tone(['#3d3a38', '#47423f', '#524c48'], 0.7 - (y - 128) / 40 - (m > 36 ? 0.3 : 0), x, y); if (y === 132 && m % 3 === 0) c = '#8f887c'; if (y === 131 && m % 3 === 0) c = '#7a7468'; if (y > 144 && m % 12 < 2) c = '#2c302e'; }
    else c = null;
    if (c) P(g, x, y, c);
  }
  return g.done();
}
function machineBlock(g, x, w, h) { // foreground solid machine (spinning frame) - stands out from the wall
  R(g, x - 1, GY - h - 1, w + 2, h + 1, '#1b1715');
  for (let y = GY - h; y < GY; y++) for (let i = 0; i < w; i++) { let v = 0.72 - (i > w - 4 ? 0.35 : 0) - (y - GY + h) / 70; if (y < GY - h + 2) v = 0.98; if ((i % 10 === 4) && y > GY - h + 4) v -= 0.25; P(g, x + i, y, tone(['#3c5a52', '#4d7268', '#5f877b', '#8fb3a4'], v, i, y)); }
  for (let i = 3; i < w - 3; i += 4) { R(g, x + i, GY - h - 4, 2, 3, '#efe9d8'); P(g, x + i, GY - h - 5, '#d8cfb6'); }
  R(g, x + 2, GY - h + 6, w - 4, 2, '#c9a24a');
  R(g, x + 3, GY - 6, 3, 6, '#1b1715'); R(g, x + w - 6, GY - 6, 3, 6, '#1b1715');
}
function millGate(g, x) {
  // big gate in the far right wall
  R(g, x, 40, 90, GY - 40, '#4a3226');
  for (let y = 50; y < GY; y++) for (let i = 6; i < 84; i++) P(g, x + i, y, (i === 45 || (i % 13 === 0)) ? '#3a271d' : tone(['#5a3e2c', '#6e4c36', '#7f5a40'], 0.6 + (i < 45 ? 0.1 : -0.1), i, y));
  R(g, x - 4, 36, 98, 6, '#3a2a22');
}
function steamPipe(g, x) { R(g, x - 3, GY - 6, 7, 6, '#4a4644'); R(g, x - 4, GY - 7, 9, 2, '#6a6664'); }

// ---------- small sprites ----------
function starSprite() { const p = pg(5, 5); ['..Y..', '.YWY.', 'YWWWY', '.YWY.', '..Y..'].forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') P(p, x, y, ch === 'Y' ? '#f2c14e' : '#fff6d0'); })); return p.done(); }
function rupeeBundle() { const g = grid(10, 7); gRect(g, 1, 1, 8, 5, ['#a9b98a', '#93a576', '#77885c']); gs(g, 4, 1, '#7a2f28'); gs(g, 4, 2, '#7a2f28'); gs(g, 4, 3, '#7a2f28'); gs(g, 4, 4, '#7a2f28'); gs(g, 4, 5, '#7a2f28'); outline(g); return gridCanvas(g); }
function lathiSprite() { const p = pg(22, 3); R(p, 0, 1, 22, 1, '#8a5a30'); R(p, 0, 0, 22, 1, '#2e2018'); R(p, 0, 2, 22, 1, '#2e2018'); return p.done(); }
function rifleSprite() { const p = pg(18, 4); R(p, 0, 1, 12, 1, '#3a3a40'); R(p, 11, 1, 6, 2, '#6b4426'); R(p, 16, 2, 1, 1, '#4a2e18'); return outlineCanvas(p.done()); }
function rifleStack() { const p = pg(20, 26); for (let i = 0; i < 5; i++) { const x = 3 + i * 3; R(p, x, 2 + i % 2, 1, 16, '#3a3a40'); R(p, x - 1, 17 + i % 2, 2, 7, '#6b4426'); } R(p, 0, 22, 20, 3, '#5a3d24'); return outlineCanvas(p.done()); }
function tableSprite() { const p = pg(44, 16); R(p, 0, 0, 44, 3, '#6b4a2e'); R(p, 0, 3, 44, 1, '#3d2a1c'); R(p, 2, 4, 2, 12, '#4a3220'); R(p, 40, 4, 2, 12, '#4a3220'); R(p, 6, -1, 8, 1, '#efe8d6'); return p.done(); }

return { VW, VH, GY, K, pg, P, R, tone, rnd, setSeed, hash, shadeOf, tree, hut, bungalow, bush, skyLayer, hillsLayer, farFields, paintGround, khedaHouse, charpai, haystack, cart, well,
  ashramScene, villageWide, officeScene, hospitalScene, hospitalBed, harbourScene, steamer, millBack, machineBlock, millGate, steamPipe,
  person, gandhiDressed, SPEC, drawPersonGrid: drawPerson, grid, gs, gg, gEll, gRect, gLine, outline, gridCanvas, tri, SKIN, sackSprite, starSprite, rupeeBundle, lathiSprite, tableSprite, rifleSprite, rifleStack, buildGandhi, G, DAY_SKY, TREE_PAL, HUT_PAL, outlineCanvas };
})();
