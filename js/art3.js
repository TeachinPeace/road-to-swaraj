'use strict';
// ===================== Road to Swaraj - ART for Level 3 (Khilafat & Non-Cooperation) =====================
const ART3 = (() => {
const { pg, P, R, tone, hash, setSeed, rnd, GY, shadeOf, grid, gs, gg, gEll, gRect, gLine, outline, gridCanvas, tri, SKIN, SPEC, outlineCanvas } = ART;
const VH = 180, K = '#2e2018';
const WOOD = ['#3d2a1c', '#5c3f29', '#73523a', '#8b6a4a'];

// ---------------- new people ----------------
Object.assign(SPEC, {
  shaukat: () => ({ skin: '#c08a62', tall: 5, broad: true, top: { t: 'coat', c: '#4d4339', sleeves: true, buttons: '#2a221c' }, lower: { t: 'longcoat', c: '#4d4339' }, head: { t: 'fez', c: '#6a2424', moon: '#e8e0cc', hair: '#e6e4de' }, beard: '#ecebe6', longBeard: 3, moustache: '#ecebe6', feet: 'boots' }),
  mali: () => ({ skin: '#c08a62', top: { t: 'coat', c: '#2f2b28', sleeves: true, buttons: '#1a1614' }, lower: { t: 'longcoat', c: '#2f2b28' }, head: { t: 'fez', c: '#5a1f1f', hair: '#2a2420' }, beard: '#2a2420', longBeard: 1, moustache: '#2a2420', specs: '#1a1a1a', feet: 'boots' }),
  khalifa: () => ({ skin: '#e2b08e', top: { t: 'coat', c: '#5a5a48', sleeves: true, buttons: '#c9a24a' }, lower: { t: 'trousers', c: '#4a4a3c' }, head: { t: 'fez', c: '#2a2622', hair: '#8a8a84' }, moustache: '#9a9a94', sambrowne: '#c9a24a', feet: 'boots' }),
  turk: (v = 0) => ({ skin: '#d8a07a', top: { t: 'coat', c: ['#3e4a5a', '#4a3e36'][v % 2], sleeves: true }, lower: { t: 'trousers', c: '#2e2e33' }, head: { t: 'fez', c: '#8a2424', tassel: '#1a1a1a' }, moustache: '#3a2a20', feet: 'boots' }),
  nehru: () => ({ skin: '#d29a72', top: { t: 'kurta', c: '#f2eee2', sleeves: true }, lower: { t: 'trousers', c: '#ece8dc' }, head: { t: 'cap', c: '#f4f0e6' }, feet: 'chappal' }),
  baba: () => ({ skin: '#a86a44', top: { t: 'kurta', c: '#d9822e', sleeves: true }, lower: { t: 'dhoti', c: '#e08f3a' }, head: { t: 'turban', c: '#e39a3e' }, beard: '#d8d6d0', longBeard: 2, moustache: '#d8d6d0', feet: 'bare' }),
  raju: () => ({ skin: '#a86a44', top: { t: 'vest', c: '#a86a44' }, shawl: '#c4582c', lower: { t: 'dhoti', c: '#efe6d0' }, head: { t: 'longhair', c: '#1e1612', band: '#c4582c' }, beard: '#1e1612', longBeard: 2, moustache: '#1e1612', item: 'bow', feet: 'bare' }),
  hillman: (v = 0) => ({ skin: SKIN[(v + 3) % 4], top: { t: 'vest', c: SKIN[(v + 3) % 4] }, shawl: ['#b8322e', '#c9772f', '#8a2f2a'][v % 3], lower: { t: 'dhoti', c: '#ece4d0' }, head: { t: 'hair', c: '#1e1612' }, moustache: '#1e1612', feet: 'bare' }),
  hillwoman: (v = 0) => ({ skin: SKIN[(v + 1) % 4], top: { t: 'blouse', c: ['#b8322e', '#c9772f'][v % 2] }, lower: { t: 'sari', c: '#efe8d8' }, head: { t: 'hair', c: '#1e1612' }, feet: 'bare' }),
  teawoman: (v = 0) => ({ skin: SKIN[(v + 1) % 4], top: { t: 'blouse', c: ['#6a4a5a', '#4a5a6a', '#7a5a3a'][v % 3] }, lower: { t: 'sari', c: ['#9a5a4a', '#5a7a7a', '#8a7a4a', '#7a5a7a'][v % 4] }, head: { t: 'veil', c: ['#9a5a4a', '#5a7a7a', '#8a7a4a', '#7a5a7a'][v % 4] }, basket: v !== 9, feet: 'bare' }),
  teaman: (v = 0) => ({ skin: SKIN[(v + 2) % 4], top: { t: 'vest', c: ['#bdb59e', '#a89c84', '#c9c0aa'][v % 3] }, lower: { t: 'dhoti', c: '#d9d2c0' }, head: v % 2 ? { t: 'hair', c: '#1e1612' } : { t: 'turban', c: '#cfc6b0' }, moustache: '#1e1612', feet: 'bare' }),
  estateguard: () => ({ skin: SKIN[1], top: { t: 'kurta', c: '#8f8257', sleeves: true }, lower: { t: 'shorts', c: '#7f7450' }, head: { t: 'turban', c: '#7f7450' }, belt: '#4a3018', moustache: '#1d120c', item: 'lathi', feet: 'boots' }),
  manager: () => ({ skin: '#e2a98a', top: { t: 'coat', c: '#e8e2cc', sleeves: true }, lower: { t: 'trousers', c: '#d8cfb2' }, head: { t: 'topi', c: '#e8dcb8' }, moustache: '#8a5a30', feet: 'boots' }),
  agent: (v = 0) => ({ skin: SKIN[2], top: { t: 'coat', c: ['#e9e2cc', '#d9cba8'][v % 2], sleeves: true }, lower: { t: 'dhoti', c: '#efe8d6' }, head: { t: 'cap', c: '#2b2b33' }, moustache: '#1d120c', item: 'ledger', feet: 'chappal' }),
  lathiman: (v = 0) => ({ skin: SKIN[(v + 3) % 4], top: { t: 'kurta', c: '#d8cfb7', sleeves: true }, lower: { t: 'dhoti', c: '#d8cfb7' }, head: { t: 'turban', c: ['#8a2f2a', '#5a4a3a'][v % 2] }, moustache: '#1d120c', item: 'lathi', feet: 'bare' }),
  talukdar: () => ({ skin: '#c08a62', top: { t: 'coat', c: '#6a3a4a', sleeves: true, buttons: '#c9a24a' }, lower: { t: 'longcoat', c: '#6a3a4a' }, head: { t: 'turban', c: '#c9a24a' }, moustache: '#1d120c', feet: 'chappal' }),
  headmaster: () => ({ skin: SKIN[2], top: { t: 'coat', c: '#2e3036', sleeves: true, buttons: '#c9c0aa' }, lower: { t: 'trousers', c: '#3a3c42' }, head: { t: 'cap', c: '#1e1e24' }, moustache: '#1d120c', specs: '#1a1a1a', item: 'cane', feet: 'boots' }),
  teacher: () => ({ skin: SKIN[0], top: { t: 'kurta', c: '#e8e2d0', sleeves: true }, lower: { t: 'dhoti', c: '#efe9da' }, head: { t: 'cap', c: '#2b2b33' }, moustache: '#1d120c', specs: '#1a1a1a', feet: 'chappal' }),
  lawyer: (v = 0) => ({ skin: SKIN[(v + 1) % 4], top: { t: 'coat', c: '#1e1e22', sleeves: true, buttons: '#f4f0e6' }, lower: { t: 'trousers', c: '#2a2a30' }, head: [{ t: 'hair', c: '#1e1612' }, { t: 'turban', c: '#f1ede2' }, { t: 'cap', c: '#2b2b33' }][v % 3], moustache: '#1d120c', feet: 'boots' }),
  lawyerplain: (v = 0) => ({ skin: SKIN[(v + 1) % 4], top: { t: 'kurta', c: '#f2efe6', sleeves: true }, lower: { t: 'trousers', c: '#2a2a30' }, head: [{ t: 'hair', c: '#1e1612' }, { t: 'turban', c: '#f1ede2' }, { t: 'cap', c: '#2b2b33' }][v % 3], moustache: '#1d120c', feet: 'boots' }),
  judge: () => ({ skin: '#e2a98a', top: { t: 'coat', c: '#18181c', sleeves: true }, lower: { t: 'longcoat', c: '#18181c' }, head: { t: 'hair', c: '#ecebe4' }, feet: 'boots' }),
  volunteer: (v = 0) => ({ skin: SKIN[v % 4], top: { t: 'kurta', c: '#f1ede2', sleeves: true }, lower: { t: 'dhoti', c: '#f1ede2' }, head: { t: 'cap', c: '#f4f0e6' }, moustache: v % 2 ? '#1d120c' : null, feet: 'chappal' }),
  britcop: (v = 0) => ({ skin: '#e2a98a', top: { t: 'uniform', c: '#a88f5a', sleeves: true }, lower: { t: 'shorts', c: '#9a8250' }, puttees: true, head: { t: 'topi', c: '#dcd0a8' }, belt: '#5a3a1f', moustache: '#8a5a30', item: v === 1 ? 'rifle' : 'lathi', feet: 'boots' }),
  barber: () => ({ skin: SKIN[3], top: { t: 'vest', c: '#e6e0cf' }, lower: { t: 'dhoti', c: '#e9e2cf' }, head: { t: 'hair', c: '#241a14' }, moustache: '#1d120c', feet: 'bare' }),
  dhobi: () => ({ skin: SKIN[1], top: { t: 'vest', c: '#cfd6dc' }, lower: { t: 'dhoti', c: '#e9e2cf' }, head: { t: 'turban', c: '#f1ede2' }, moustache: '#1d120c', feet: 'bare' }),
  muslimshop: (v = 0) => ({ skin: SKIN[(v + 2) % 4], top: { t: 'kurta', c: ['#e9e2cf', '#cfd6dc'][v % 2], sleeves: true }, lower: { t: 'trousers', c: '#ece6d6' }, head: { t: 'cap', c: ['#f4f0e6', '#2b2b33'][v % 2] }, beard: '#1d120c', moustache: '#1d120c', feet: 'chappal' }),
  child: (v = 0) => ({ skin: SKIN[(v + 2) % 4], tall: -5, top: { t: 'kurta', c: ['#e9c46a', '#8fb3c9', '#e2dccb'][v % 3], sleeves: true }, lower: { t: 'shorts', c: '#6a5a46' }, head: { t: 'hair', c: '#1e1612' }, feet: 'bare' }),
  porter: (v = 0) => ({ skin: SKIN[(v + 1) % 4], top: { t: 'kurta', c: '#b8322e', sleeves: true }, lower: { t: 'dhoti', c: '#e2dccb' }, head: { t: 'turban', c: '#b8322e' }, moustache: '#1d120c', feet: 'bare' }),
});
const POSE_FIX = ['shaukat']; // (kept for future tweaks)

// a horse (for the tea-garden manager): 44x34, anchor bottom middle
function horseSprite(fi) {
  const g = grid(46, 34); const c = ['#8a5a36', '#6e4428', '#4e2e1a'];
  for (let y = 10; y < 22; y++) for (let x = 9; x < 35; x++) { const nx = (x - 22) / 13.5, ny = (y - 16) / 6.5; if (nx * nx + ny * ny <= 1) gs(g, x, y, ny > 0.4 ? c[1] : c[0]); }
  gLine(g, 33, 14, 39, 5, c[0], 4); gEll(g, 41, 6, 4.2, 2.6, c, null); gs(g, 43, 5, '#1a1a1a'); gs(g, 38, 2, c[2]); gs(g, 39, 1, c[2]);
  for (let y = 4; y < 14; y++) gs(g, 36 - Math.floor((y - 4) / 2), y, '#2a1a10');
  gLine(g, 9, 13, 4, 20, '#2a1a10', 2);
  const ph = (fi % 4) / 4 * Math.PI * 2; const leg = (bx, o) => { const s = Math.sin(ph + o) * 3; gLine(g, bx, 21, bx + s, 27, c[1], 2); gLine(g, bx + s, 27, bx + s * 0.6, 32, c[2], 2); };
  leg(13, 0); leg(16, Math.PI); leg(29, Math.PI); leg(32, 0);
  gs(g, 22, 9, '#3a2a20'); for (let x = 18; x < 27; x++) gs(g, x, 10, '#5a3a24');
  outline(g); return gridCanvas(g);
}
const HORSE = [];
function horse(fi) { const i = fi % 4; if (!HORSE[i]) HORSE[i] = horseSprite(i); return HORSE[i]; }

// ---------------- helpers ----------------
function skyFill(g, x0, x1, sky, h, alphaFrom) { h = h || 128; for (let x = x0; x < x1; x++) for (let y = 0; y < VH; y++) { if (g.d[(y * g.w + x) * 4 + 3]) continue; const v = Math.min(0.999, y / h) * (sky.length - 1), i = Math.floor(v), f = v - i; P(g, x, y, sky[Math.min(sky.length - 1, i + (f > 0.7 && ((x + y) & 1) ? 1 : 0))]); } }
function ground(g, x0, x1, top, dirt) { top = top || ['#8a6f4e', '#a5875f', '#b99c71']; dirt = dirt || ['#6e5039', '#86634a', '#9c7757', '#b08b66'];
  for (let x = x0; x < x1; x++) { for (let y = GY; y < GY + 4; y++) P(g, x, y, tone(top, 0.8 - (y - GY) * 0.25, x, y)); for (let y = GY + 4; y < VH; y++) P(g, x, y, tone(dirt, 0.78 - (y - GY) / 34 + (((x * 13 + y * 7) % 31) === 0 ? -0.3 : 0), x, y)); } }
function water(g, x0, x1, y0) { for (let x = x0; x < x1; x++) for (let y = y0; y < VH; y++) P(g, x, y, tone(['#4e6f7c', '#5d8191', '#6f93a1'], 0.75 - (y - y0) / 26 + Math.sin(x * 0.4 + y) * 0.08, x, y)); for (let x = x0; x < x1; x++) for (let y = y0 + 1; y < VH; y += 5) if (((x + y * 3) % 9) < 3) P(g, x, y, '#a7c3cc'); }
function brick(g, x0, y0, w, h, pal) { pal = pal || ['#7a3a2a', '#94503a', '#a8634a', '#b8765a']; for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const row = Math.floor((y - y0) / 3), mort = (y - y0) % 3 === 2 || ((x - x0 + (row & 1) * 3) % 7 === 0); P(g, x, y, mort ? '#c9b79a' : tone(pal, 0.55 + (hash(x >> 2, row) - 0.5) * 0.4 - (x > x0 + w - 3 ? 0.3 : 0), x, y)); } }
function plaster(g, x0, y0, w, h, pal) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) P(g, x, y, tone(pal, 0.6 + (hash(x >> 2, y >> 2) - 0.5) * 0.16 - (x > x0 + w - 4 ? 0.3 : 0), x, y)); }
function tileRoof(g, x0, w, top, h, pal) { pal = pal || ['#5a2e1f', '#7a3e28', '#94503a', '#a9634a']; for (let y = 0; y < h; y++) { const ins = Math.round((h - y) * 0.8); for (let x = x0 - 4 + ins; x < x0 + w + 4 - ins; x++) P(g, x, top + y, y % 3 === 0 ? pal[0] : tone(pal, 0.6 - (y / h) * 0.2 + ((x + (y >> 1)) % 4 === 0 ? -0.25 : 0), x, y)); } }
function archWin(g, x, y, w, h, frame, inside) { R(g, x - 1, y - 1, w + 2, h + 2, frame); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const top = j < w / 2 && Math.hypot(i - (w - 1) / 2, j - w / 2) > w / 2; if (!top) P(g, x + i, y + j, inside || '#2a2220'); } }
function post(g, x, y0, y1, c) { R(g, x, y0, 2, y1 - y0, c || WOOD[1]); R(g, x, y0, 1, y1 - y0, WOOD[3]); }
function crowdDots(g, x0, x1, y, n, seed) { setSeed(seed || 4); const cl = ['#e9e2cf', '#d8cfb7', '#5f7f9a', '#b45a3f', '#cfd6dc', '#8a2f2a', '#f1ede2', '#2b2b33']; for (let i = 0; i < n; i++) { const x = x0 + rnd() * (x1 - x0), yy = y + rnd() * 6, c = cl[Math.floor(rnd() * cl.length)]; R(g, x, yy - 6, 3, 6, c); R(g, x, yy - 9, 3, 3, SKIN[Math.floor(rnd() * 4)]); if (rnd() < 0.5) R(g, x - 0.5, yy - 10, 4, 2, cl[Math.floor(rnd() * cl.length)]); } }
function signBoard(g, x, y, w, h, bg) { R(g, x - 1, y - 1, w + 2, h + 2, K); R(g, x, y, w, h, bg || '#efe6cc'); }

// compose a story-scene background from a stage's art (sky layers + decor slice)
function sceneFromStage(art, x0, w) { const c = document.createElement('canvas'); c.width = w; c.height = VH; const b = c.getContext('2d'); b.imageSmoothingEnabled = false;
  for (const L of art.layers) { const off = ((Math.floor(x0 * L.f) % L.c.width) + L.c.width) % L.c.width; for (let x = -off; x < w; x += L.c.width) b.drawImage(L.c, x, L.y || 0); }
  b.drawImage(art.decor, -x0, 0); return c; }

// ===================== UNITY RUN: station -> bazaar -> meeting ground =====================
const SUNSET = ['#6f5f86', '#a5728a', '#d68a7a', '#eea872', '#f5c784', '#f7dca6'];
function stationBuilding(g, x0, w) {
  const top = 92; plaster(g, x0, top, w, GY - top, ['#c9b48a', '#d8c39a', '#e6d3ac', '#efe0bd']);
  tileRoof(g, x0 - 2, w + 4, top - 14, 14);
  for (let x = x0 + 8; x < x0 + w - 14; x += 22) archWin(g, x, top + 18, 12, 32, '#8a6a4a', '#3a2e26');
  R(g, x0 - 6, 116, w + 12, 4, '#6b4a2e'); for (let x = x0 - 4; x < x0 + w + 6; x += 24) post(g, x, 120, GY, '#5c3f29');
  signBoard(g, x0 + w / 2 - 30, top + 4, 60, 9, '#2f4a6a');
  R(g, x0, GY - 3, w, 3, '#8a7a62');
  // clock
  for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (x * x + y * y <= 25) P(g, x0 + w - 24 + x, top - 6 + y, x * x + y * y > 16 ? K : '#f6f2e6'); R(g, x0 + w - 24, top - 9, 1, 4, K); R(g, x0 + w - 24, top - 6, 3, 1, K);
}
function compoundWall(g, x, w, top) { brick(g, x, top, w, GY - top); R(g, x - 2, top - 3, w + 4, 3, '#c9b79a'); R(g, x - 1, top - 4, w + 2, 1, '#8a7a62'); }
function platformLedge(g, x0, w, top) {
  for (let y = top; y < GY; y++) for (let x = x0; x < x0 + w; x++) { const blk = ((y - top) % 10 === 9) || ((x - x0 + (Math.floor((y - top) / 10) & 1) * 10) % 20 === 0); P(g, x, y, blk ? '#8a8272' : tone(['#9c9482', '#aea694', '#c0b8a6'], 0.6 + (hash(x >> 3, y >> 3) - 0.5) * 0.3, x, y)); }
  R(g, x0, top, w, 3, '#e2d8c0'); R(g, x0, top + 3, w, 1, '#6a6252'); for (let x = x0; x < x0 + w; x += 8) R(g, x, top + 1, 4, 1, '#d8b04a');
  // bench + lamp on top
  R(g, x0 + 40, top - 9, 30, 2, WOOD[2]); R(g, x0 + 40, top - 5, 30, 1, WOOD[1]); post(g, x0 + 42, top - 9, top, WOOD[0]); post(g, x0 + 66, top - 9, top, WOOD[0]);
  R(g, x0 + 110, top - 40, 2, 40, '#3a3a40'); R(g, x0 + 107, top - 46, 8, 6, '#3a3a40'); R(g, x0 + 108, top - 45, 6, 4, '#f2dfa0');
}
function signalHut(g, x0) { brick(g, x0, 96, 54, GY - 96); tileRoof(g, x0 - 2, 58, 84, 12); R(g, x0 + 34, 120, 16, 30, WOOD[0]); R(g, x0 + 35, 121, 14, 29, WOOD[2]); R(g, x0 + 41, 134, 2, 2, '#c9a24a');
  R(g, x0 + 8, 132, 14, 12, K); R(g, x0 + 9, 133, 12, 10, '#1a1614'); for (let i = 0; i < 3; i++) R(g, x0 + 11 + i * 4, 133, 1, 10, '#3a3a40'); R(g, x0 + 9, 104, 18, 12, '#8a6a4a'); R(g, x0 + 10, 105, 16, 10, '#9ab3be'); R(g, x0 + 17, 105, 1, 10, '#8a6a4a'); }
function rails(g, x0, x1) { for (let x = x0; x < x1; x++) { if (x % 7 < 4) R(g, x, GY + 2, 1, 3, '#5a4632'); P(g, x, GY + 1, '#6a6a70'); P(g, x, GY, '#9a9aa2'); } }
function footbridge(g, x0, x1, deck) {
  for (const px of [x0, x0 + 64, x1 - 6]) { R(g, px, deck + 5, 6, GY - deck - 5, '#4a4a52'); R(g, px + 1, deck + 5, 2, GY - deck - 5, '#6a6a74'); }
  R(g, x0, deck, x1 - x0, 5, '#5a5a64'); R(g, x0, deck, x1 - x0, 1, '#8a8a96');
  for (let x = x0; x < x1; x++) { P(g, x, deck - 14, '#4a4a52'); if ((x - x0) % 6 === 0) R(g, x, deck - 13, 1, 13, '#4a4a52'); if ((x - x0) % 12 < 6) P(g, x, deck - 7 + Math.abs(((x - x0) % 12) - 3) - 1, '#5a5a64'); }
  R(g, x0, deck - 15, x1 - x0, 1, '#2a2a30');
}
function ironFence(g, x, y0) { for (let y = y0; y < GY; y++) { P(g, x, y, '#2a2a30'); P(g, x + 4, y, '#2a2a30'); } for (let y = y0; y < GY; y += 9) R(g, x - 1, y, 7, 1, '#3a3a42'); P(g, x, y0 - 1, '#2a2a30'); P(g, x + 4, y0 - 1, '#2a2a30'); }
function embankment(g, x0, w, top) { for (let y = top; y < GY + 30; y++) for (let x = x0; x < x0 + w; x++) { const r = Math.floor((y - top) / 7); const m = (y - top) % 7 === 6 || ((x - x0 + (r & 1) * 6) % 12 === 0); P(g, x, y, m ? '#6a6252' : tone(['#7a7262', '#8a8272', '#9a9282'], 0.55 + (hash(x >> 2, r) - 0.5) * 0.4, x, y)); } R(g, x0, top, w, 2, '#b8ae96'); for (let x = x0 + 4; x < x0 + w; x += 10) { R(g, x, top - 8, 1, 8, '#3a3a42'); } R(g, x0, top - 8, w, 1, '#3a3a42'); }
function templeMosque(g, x0) {
  // temple: shikhara tower
  const tx = x0 + 40; plaster(g, tx - 22, 92, 44, GY - 92, ['#c9b48a', '#d8c39a', '#e6d3ac', '#f0e0bf']);
  for (let y = 0; y < 52; y++) { const half = Math.round(18 * Math.pow(1 - y / 52, 0.7)) + 2; for (let x = -half; x <= half; x++) P(g, tx + x, 92 - y, (y % 6 === 0) ? '#b89a6a' : tone(['#c9a874', '#d8b884', '#e6c894'], 0.6 - x / (half * 3), x, y)); }
  R(g, tx - 1, 34, 3, 6, '#c9a24a'); R(g, tx - 3, 40, 7, 2, '#c9a24a'); R(g, tx + 2, 30, 1, 5, '#6b4426'); R(g, tx + 3, 30, 6, 3, '#e08a2c');
  archWin(g, tx - 7, 116, 14, 34, '#8a6a4a', '#3a2a20'); for (let i = -1; i <= 1; i++) { R(g, tx + i * 18 - 1, 98, 3, 52, '#b89a6a'); }
  // mosque: dome + two minarets
  const mx = x0 + 120; plaster(g, mx - 30, 98, 60, GY - 98, ['#d6d0c2', '#e2ddd0', '#ece8dc', '#f4f1e8']);
  for (let y = -18; y <= 0; y++) for (let x = -18; x <= 18; x++) if (x * x + y * y * 1.6 <= 324) P(g, mx + x, 98 + y, tone(['#c9c4b4', '#dcd7c9', '#ece8dc', '#f6f3ea'], 0.7 - x / 30 + y / 40, x, y));
  R(g, mx, 72, 1, 6, '#c9a24a'); P(g, mx + 1, 72, '#c9a24a');
  for (const ox of [-36, 34]) { R(g, mx + ox, 62, 5, GY - 62, '#e2ddd0'); R(g, mx + ox + 4, 62, 1, GY - 62, '#b8b2a2'); R(g, mx + ox - 1, 80, 7, 2, '#b8b2a2'); R(g, mx + ox - 1, 110, 7, 2, '#b8b2a2'); for (let y = 0; y < 6; y++) R(g, mx + ox + Math.floor(y / 2), 56 + y, 5 - Math.floor(y / 2) * 2, 1, '#d6d0c2'); }
  for (let i = 0; i < 3; i++) archWin(g, mx - 22 + i * 16, 114, 12, 36, '#b8b2a2', '#3a3a3a');
}
function darwaza(g, x0) { // old city gateway across the street (door is drawn by its entity)
  brick(g, x0, 40, 52, GY - 40, ['#8a6a4a', '#a0805a', '#b4946a', '#c4a47a']); R(g, x0 - 3, 36, 58, 5, '#c4a47a'); for (let i = 0; i < 52; i += 8) R(g, x0 + i, 30, 5, 6, '#b4946a');
  R(g, x0 + 18, 100, 18, 50, '#2a1f18'); for (let j = 0; j < 9; j++) for (let i = 0; i < 18; i++) if (Math.hypot(i - 8.5, j - 9) > 9) P(g, x0 + 18 + i, 100 + j, '#a0805a');
  R(g, x0 + 4, 60, 10, 14, '#2a2220'); R(g, x0 + 38, 60, 10, 14, '#2a2220');
}
function alley(g, x) { R(g, x - 5, 100, 10, 50, '#1e1814'); for (let y = 100; y < GY; y++) { P(g, x - 5, y, '#2e2620'); } R(g, x - 3, 140, 6, 10, '#3a3028'); }
function godown(g, x0, w, top) { plaster(g, x0, top, w, GY - top, ['#8a7a62', '#9a8a70', '#ab9b80', '#bcac90']); R(g, x0 - 2, top, w + 4, 3, '#5a4a3a');
  R(g, x0 + 30, 110, 40, 40, WOOD[0]); for (let i = 0; i < 40; i += 5) R(g, x0 + 31 + i, 111, 4, 39, WOOD[2]); R(g, x0 + 90, 90, 20, 16, K); R(g, x0 + 91, 91, 18, 14, '#2a2220'); signBoard(g, x0 + 20, top + 8, 60, 9, '#efe6cc'); }
function stagePlatform(g, x0, w, top) {
  for (let y = top; y < GY; y++) for (let x = x0; x < x0 + w; x++) P(g, x, y, (y - top) % 6 === 5 ? WOOD[0] : tone(WOOD, 0.55 + ((x * 7) % 13 === 0 ? -0.3 : 0), x, y));
  R(g, x0 - 2, top, w + 4, 3, '#c9b48a'); for (let x = x0; x < x0 + w; x += 10) { R(g, x, top + 3, 10, 8, (x / 10) % 2 ? '#e08a2c' : '#f4f0e4'); for (let k = 0; k < 4; k++) R(g, x + k, top + 11 + k, 10 - k * 2, 1, (x / 10) % 2 ? '#e08a2c' : '#f4f0e4'); }
  // shamiana canopy
  for (const px of [x0 + 2, x0 + w - 4]) post(g, px, top - 52, top, '#6b4426'); for (let y = 0; y < 8; y++) R(g, x0 - 4 + y, top - 60 + y, w + 8 - y * 2, 1, y % 2 ? '#c9772f' : '#e9d9b0');
  for (let x = x0; x < x0 + w; x += 8) R(g, x, top - 52, 4, 3, (x / 8) % 2 ? '#c9772f' : '#e9d9b0');
}
function bambooFence(g, x, top) { for (let i = 0; i < 3; i++) { const xx = x + i * 3; for (let y = top + (i % 2) * 3; y < GY; y++) P(g, xx, y, (y % 9 === 0) ? '#7a6a3a' : i % 2 ? '#a8985a' : '#c4b46e'); P(g, xx + 1, top + (i % 2) * 3, '#7a6a3a'); } R(g, x - 3, top + 10, 14, 2, '#8a7a4a'); R(g, x - 3, top + 40, 14, 2, '#8a7a4a'); R(g, x - 3, top + 70, 14, 2, '#8a7a4a'); }
function unityArt(W) {
  const g = pg(W, VH); setSeed(31);
  // ---- station
  stationBuilding(g, 10, 230);
  ART.tree(g, 280, GY, 110, ART.TREE_PAL);
  compoundWall(g, 318, 8, 96); compoundWall(g, 352, 8, 96);
  ART.tree(g, 470, GY, 120, ART.TREE_PAL);
  platformLedge(g, 640, 150, 80);
  signalHut(g, 868);
  R(g, 966, 60, 3, GY - 60, '#3a3a40'); // signal post (arm drawn live)
  ironFence(g, 1252, 84);
  footbridge(g, 1196, 1336, 78);
  for (let i = 0; i < 5; i++) { const sx = 1336 + i * 12; R(g, sx, 78 + i * 14 + 5, 14, 14, '#5a5a64'); R(g, sx, 78 + i * 14 + 5, 14, 1, '#8a8a96'); }
  rails(g, 1390, 1640);
  embankment(g, 1640, 66, 72);
  // ---- bazaar
  for (const b of [{ x: 1706, w: 30, top: 60, pal: 2 }, { x: 1904, w: 34, top: 52, pal: 4, door: 1914 }, { x: 1994, w: 60, top: 48, pal: 1, shop: 2006 }, { x: 2056, w: 70, top: 54, pal: 3, shop: 2070 }, { x: 2128, w: 64, top: 44, pal: 0, shop: 2140 }, { x: 2194, w: 90, top: 50, pal: 2, door: 2230 },
    { x: 2424, w: 50, top: 46, pal: 3 }, { x: 2540, w: 70, top: 52, pal: 0, shop: 2556 }, { x: 2612, w: 84, top: 58, pal: 4, door: 2650 }, { x: 2794, w: 60, top: 50, pal: 1 }]) ART2.building(g, b);
  templeMosque(g, 1740);
  darwaza(g, 1942); alley(g, 1934);
  // balcony house (wall face at 2330, roof 52) + balcony at 2290..2330
  ART2.building(g, { x: 2286, w: 46, top: 52, pal: 0, balcony: { x: 2292, w: 34 } });
  plaster(g, 2330, 52, 92, GY - 52, ['#a07a58', '#b48a64', '#c69c74', '#d4ac84']); R(g, 2328, 49, 96, 4, '#6a4a36'); for (let i = 2; i < 90; i += 8) R(g, 2330 + i, 45, 5, 4, '#6a4a36'); R(g, 2330, 52, 2, GY - 52, '#6a4a36');
  for (let x = 2342; x < 2410; x += 22) archWin(g, x, 70, 10, 18, '#6a4a36', '#2a2220'); for (let x = 2342; x < 2410; x += 22) archWin(g, x, 112, 10, 22, '#6a4a36', '#2a2220');
  // tall house with a gate under it (roof 44)
  plaster(g, 2700, 44, 92, GY - 44, ['#9a7058', '#ad8066', '#bf9276', '#cfa488']); R(g, 2698, 41, 96, 4, '#6a4a36'); for (let x = 2710; x < 2790; x += 19) archWin(g, x, 58, 9, 16, '#6a4a36', '#2a2220');
  R(g, 2700, 108, 92, 4, '#6a4a36'); R(g, 2712, 112, 70, 38, '#2a1f18');
  godown(g, 2858, 134, 70);
  R(g, 2826, 50, 40, 3, WOOD[0]); // pulley beam
  // ---- meeting ground at sunset
  setSeed(44); for (const [x, h] of [[3030, 120], [3170, 100], [3330, 130], [3460, 110], [3700, 120]]) ART.tree(g, x, GY, h, { trunk: '#5a4030', trunkL: '#6a4a36', trunkD: '#3a2a1e', leaf: ['#2a3328', '#36412f', '#424e37', '#55603f', '#6b7349'] });
  crowdDots(g, 3600, 3720, 146, 40, 3);
  bambooFence(g, 3482, 72);
  stagePlatform(g, 3560, 130, 80);
  // grounds
  ground(g, 0, 1390, ['#8a7a62', '#9c8c72', '#ae9e84'], ['#6a5a46', '#7a6a54', '#8a7a62', '#9a8a70']);
  ground(g, 1390, 1706, ['#6a6252', '#7a7262', '#8a8272'], ['#4a4236', '#5a5244', '#6a6252', '#7a7262']); rails(g, 1390, 1640);
  ground(g, 1706, 2995); ground(g, 2995, W, ['#7a7a4a', '#8a8a56', '#9a9a62'], ['#5e5038', '#6e5e44', '#7e6e52', '#8e7e60']);
  skyFill(g, 2990, W, SUNSET);
  return g.done();
}
function unityFar(W) { const g = pg(W, VH); // far city roofs, warm evening light
  setSeed(13); let x = 0; while (x < W) { const w = 20 + Math.floor(rnd() * 30), h = 30 + Math.floor(rnd() * 30); for (let y = GY - 14 - h; y < GY; y++) for (let i = 0; i < w; i++) P(g, x + i, y, tone(['#9a8e88', '#a89c92', '#b4a89c'], 0.5 + (i > w - 3 ? -0.3 : 0), i, y)); if (rnd() < 0.25) for (let y = -8; y <= 0; y++) for (let i = -6; i <= 6; i++) if (i * i + y * y * 1.4 <= 36) P(g, x + w / 2 + i, GY - 14 - h + y, '#b8aea4'); x += w + 2; }
  return g.done(); }

// ---------------- Level 3 opening scenes ----------------
function throneRoom(W) { const g = pg(W, VH);
  for (let y = 0; y < GY; y++) for (let x = 0; x < W; x++) P(g, x, y, tone(['#c9b48a', '#d8c39a', '#e6d3ac'], 0.5 + Math.sin(x * 0.2) * 0.1 + (y < 20 ? -0.3 : 0), x, y));
  for (let x = 20; x < W; x += 60) { R(g, x, 20, 10, GY - 20, '#e9dcc0'); R(g, x + 8, 20, 2, GY - 20, '#c9b48a'); R(g, x - 2, 20, 14, 4, '#c9a24a'); R(g, x - 2, GY - 8, 14, 8, '#c9a24a'); }
  for (let x = 40; x < W - 20; x += 60) { archWin(g, x + 4, 40, 22, 60, '#c9a24a', '#9ab3c6'); R(g, x + 14, 40, 2, 60, '#c9a24a'); }
  // chandelier
  const cx = W / 2; R(g, cx, 0, 1, 18, '#c9a24a'); for (let y = 0; y < 10; y++) R(g, cx - 14 + y, 18 + y, 28 - y * 2, 1, y % 3 ? '#f2dfa0' : '#c9a24a');
  // throne on steps + red carpet
  R(g, cx - 40, GY - 6, 80, 6, '#8a2424'); R(g, cx - 30, GY - 10, 60, 4, '#a83030'); R(g, cx - 12, GY - 40, 24, 30, '#c9a24a'); R(g, cx - 10, GY - 38, 20, 22, '#8a2424'); R(g, cx - 14, GY - 44, 28, 4, '#e0b850');
  for (let x = 0; x < W; x++) for (let y = GY; y < VH; y++) P(g, x, y, tone(['#6a2a24', '#8a3a2e', '#a04a3a'], 0.6 - (y - GY) / 40 + ((x + y) % 7 === 0 ? 0.2 : 0), x, y));
  return g.done(); }
function committeeRoom(W) { const g = pg(W, VH); // Bombay: a meeting room with green lamps and a long table
  plaster(g, 0, 0, W, GY, ['#9a8a6a', '#aa9a7a', '#bcac8a', '#ccbc9a']); R(g, 0, 0, W, 10, '#6a5a44'); for (let x = 30; x < W; x += 90) { archWin(g, x, 30, 30, 70, '#6a5a44', '#7aa0b8'); R(g, x + 14, 30, 2, 70, '#6a5a44'); R(g, x, 64, 30, 2, '#6a5a44'); }
  R(g, 0, GY - 14, W, 14, '#7a6a52'); for (let x = 0; x < W; x++) for (let y = GY; y < VH; y++) P(g, x, y, tone(WOOD, 0.6 - (y - GY) / 50 + ((x % 24) === 0 ? -0.3 : 0), x, y)); return g.done(); }
function congressHall(W) { const g = pg(W, VH); // a big pandal hall
  for (let y = 0; y < GY; y++) for (let x = 0; x < W; x++) P(g, x, y, tone(['#d9c9a0', '#e6d6ae', '#efe2bf'], 0.5 + ((x >> 3) % 2 ? 0.1 : -0.05) - (y < 40 ? 0.2 : 0), x, y));
  for (let x = 0; x < W; x += 40) { post(g, x, 0, GY, '#7a5a34'); } for (let i = 0; i < 6; i++) for (let x = 0; x < W; x++) P(g, x, 10 + i * 2 + Math.round(Math.sin(x / 40 * Math.PI) * 4), i % 2 ? '#c9772f' : '#efe2bf');
  R(g, 60, GY - 18, W - 120, 18, WOOD[1]); R(g, 60, GY - 18, W - 120, 2, WOOD[3]);
  for (let x = 0; x < W; x++) for (let y = GY; y < VH; y++) P(g, x, y, tone(['#a89070', '#b8a080', '#c8b090'], 0.6 - (y - GY) / 40, x, y)); crowdDots(g, 10, W - 10, 170, 60, 7); return g.done(); }

// ===================== TOWNS =====================
const T_SKY = ['#a9c6d6', '#b6cfdb', '#c6d8dd', '#d6e0dc', '#e4e6d8'];
function school(g, x0, w) { // two floors: ground classrooms + upper verandah; red brick with white arches
  const top = 40; brick(g, x0, top, w, GY - top);
  tileRoof(g, x0 - 4, w + 8, top - 14, 14);
  for (let y = 0; y < 2; y++) { const fy = y ? 104 : GY; R(g, x0 - 2, fy - 3, w + 4, 3, '#e9e2d2'); }
  R(g, x0 - 6, 98, w + 12, 6, '#e9e2d2'); // verandah roof / floor band
  // arches
  for (let x = x0 + 4; x < x0 + w - 10; x += 22) { archWin(g, x, 108, 16, 39, '#f1ece0', '#3a2a22'); archWin(g, x, 54, 16, 41, '#f1ece0', '#3a2a22'); }
  R(g, x0 + w / 2 - 34, top - 26, 68, 14, '#e9e2d2'); R(g, x0 + w / 2 - 32, top - 24, 64, 10, '#2f4a6a');
}
function court(g, x0, w) { const top = 46; plaster(g, x0, top, w, GY - top, ['#d8d2c4', '#e6e1d4', '#efebe0', '#f7f4ec']);
  tileRoof(g, x0 - 4, w + 8, top - 12, 12, ['#7a3a2a', '#94503a', '#a8634a', '#b8765a']);
  R(g, x0 - 2, 100, w + 4, 4, '#c9c4b4'); for (let x = x0 + 6; x < x0 + w - 6; x += 16) { R(g, x, top + 6, 6, GY - top - 14, '#f7f4ec'); R(g, x + 5, top + 6, 1, GY - top - 14, '#c9c4b4'); }
  R(g, x0 + w / 2 - 40, top - 22, 80, 12, '#efebe0'); R(g, x0 + w / 2 - 38, top - 20, 76, 8, '#5a2f2a');
  for (let i = 0; i < 4; i++) R(g, x0 + 20 - i * 4, GY - 4 - i * 4 + 4, w - 40 + i * 8, 4, i % 2 ? '#d8d2c4' : '#c9c4b4');
}
function clothShop(g, x, kind) { ART2.building(g, { x: x - 14, w: 66, top: 48 + (kind * 9) % 14, pal: (kind * 3) % 5, shop: x }); }
function bonfireGround(g, x0, x1) { for (let x = x0; x < x1; x++) for (let y = GY; y < VH; y++) P(g, x, y, tone(['#7a6a52', '#8a7a62', '#9a8a70'], 0.6 - (y - GY) / 40 + ((x * 3 + y) % 13 === 0 ? -0.2 : 0), x, y)); }
function townsArt(W) {
  const g = pg(W, VH); setSeed(51);
  ART2.building(g, { x: 0, w: 80, top: 50, pal: 3, door: 30 });
  ART.tree(g, 110, GY, 130, ART.TREE_PAL);
  school(g, 160, 300);
  R(g, 140, GY - 30, 4, 30, '#6a6a70'); R(g, 136, GY - 34, 12, 4, '#4a4a50'); // bell pole
  signBoard(g, 470, 118, 2, 2); post(g, 470, 110, GY); post(g, 520, 110, GY); R(g, 468, 110, 56, 8, '#2e2a24');
  ART.tree(g, 560, GY, 140, ART.TREE_PAL);
  court(g, 640, 280);
  ART.tree(g, 960, GY, 150, ART.TREE_PAL); R(g, 940, 132, 22, 2, WOOD[2]); post(g, 942, 134, GY); post(g, 958, 134, GY);
  ART2.building(g, { x: 1000, w: 70, top: 52, pal: 2, door: 1030 });
  const shops = [1110, 1200, 1300, 1430, 1520, 1610, 1740, 1830];
  shops.forEach((sx, i) => clothShop(g, sx, i));
  for (const b of [{ x: 1174, w: 22, top: 60, pal: 1 }, { x: 1264, w: 30, top: 54, pal: 3 }, { x: 1360, w: 66, top: 46, pal: 4, door: 1390 }, { x: 1494, w: 22, top: 58, pal: 2 }, { x: 1584, w: 22, top: 60, pal: 0 }, { x: 1674, w: 62, top: 50, pal: 1, door: 1700 }, { x: 1804, w: 22, top: 56, pal: 4 }, { x: 1894, w: 60, top: 52, pal: 3 }]) ART2.building(g, b);
  ART.tree(g, 2010, GY, 140, ART.TREE_PAL); ART.tree(g, 2260, GY, 120, ART.TREE_PAL);
  ground(g, 0, 1960, ['#8a7a62', '#9c8c72', '#ae9e84'], ['#6a5a46', '#7a6a54', '#8a7a62', '#9a8a70']); bonfireGround(g, 1960, W);
  return g.done();
}
function townsFar(W) { const g = pg(W, VH); setSeed(23); let x = 0; while (x < W) { const w = 24 + Math.floor(rnd() * 34), h = 24 + Math.floor(rnd() * 34); for (let y = GY - 8 - h; y < GY; y++) for (let i = 0; i < w; i++) P(g, x + i, y, tone(['#9aa4a8', '#a8b2b4', '#b6bec0'], 0.5 + (i > w - 3 ? -0.3 : 0), i, y)); x += w + 3; } return g.done(); }
function khadiShop(W) { const g = pg(W, VH); skyFill(g, 0, W, T_SKY); ART2.building(g, { x: 0, w: 120, top: 46, pal: 3, shop: 40 }); ART2.building(g, { x: 200, w: 120, top: 50, pal: 0, shop: 236 }); ART2.building(g, { x: 124, w: 72, top: 56, pal: 2, door: 150 }); ART2.building(g, { x: 324, w: 60, top: 52, pal: 4 }); ground(g, 0, W, ['#8a7a62', '#9c8c72', '#ae9e84']); return g.done(); }

// ===================== AWADH =====================
const AW = { wall: ['#8e6d4c', '#a8875f', '#c4a47c', '#d4b892'], tile: ['#5a2e1f', '#7a3e28', '#94503a', '#a9634a'] };
function mudHouse(g, x0, w, top, thatch) {
  for (let y = top; y < GY; y++) for (let x = x0; x < x0 + w; x++) P(g, x, y, tone(AW.wall, 0.62 + (hash(x >> 2, y >> 2) - 0.5) * 0.2 - (x > x0 + w - 5 ? 0.3 : 0) - (y > GY - 6 ? 0.15 : 0), x, y));
  R(g, x0 + Math.round(w * 0.4), GY - 26, 12, 26, WOOD[0]); R(g, x0 + Math.round(w * 0.4) + 1, GY - 25, 10, 25, WOOD[2]); R(g, x0 + Math.round(w * 0.4) + 6, GY - 25, 1, 25, WOOD[0]);
  if (w > 60) { R(g, x0 + w - 24, top + 14, 10, 9, WOOD[0]); for (let i = 0; i < 4; i++) R(g, x0 + w - 23 + i * 2, top + 15, 1, 7, WOOD[2]); }
  R(g, x0 - 2, top - 2, w + 4, 2, thatch ? '#8a6a3a' : AW.tile[0]);
}
function haveli(g, x0, w, top) { plaster(g, x0, top, w, GY - top, ['#b48f5a', '#c9a66c', '#d8b97f', '#e4c994']); R(g, x0 - 3, top - 3, w + 6, 4, '#7d6040'); for (let i = 0; i < w; i += 8) R(g, x0 + i, top - 7, 5, 4, '#7d6040');
  for (let x = x0 + 8; x < x0 + w - 12; x += 20) { archWin(g, x, top + 14, 12, 20, '#7d6040', '#2a2220'); archWin(g, x, GY - 34, 12, 34, '#7d6040', '#2a2220'); }
  R(g, x0 - 2, top + 44, w + 4, 3, '#7d6040'); }
function peepal(g, x) { ART.tree(g, x, GY, 160, { trunk: '#6a5440', trunkL: '#7d6650', trunkD: '#46382a', leaf: ['#2c3f2b', '#3b5236', '#4b6542', '#5e7a4f', '#75905e'] }); }
function awadhArt(W) { const g = pg(W, VH); setSeed(61);
  for (const [x, h] of [[60, 130], [700, 140], [1300, 120], [1950, 150], [2560, 130], [3230, 140]]) ART.tree(g, x, GY, h, ART.TREE_PAL);
  peepal(g, 180);
  ART.haystack(g, 330, 50, 34);
  // houses: 1 (x 380..470, top 92), 2 (900..990, 86), 3 (1420..1520, 88), 4 (2000..2100, 80), 5 haveli (2620..2800, 64)
  mudHouse(g, 376, 98, 84); mudHouse(g, 896, 98, 86); mudHouse(g, 1416, 108, 88, true); mudHouse(g, 1996, 108, 80); haveli(g, 2616, 188, 64);
  ART.hut(g, 560, GY, 60, 46, ART.HUT_PAL); ART.hut(g, 1140, GY, 64, 48, ART.HUT_PAL); ART.hut(g, 1700, GY, 70, 52, ART.HUT_PAL); ART.hut(g, 2300, GY, 60, 46, ART.HUT_PAL);
  ART.well(g, 1260); ART.charpai(g, 640, 26); ART.charpai(g, 2420, 26);
  ART.paintGround(g, [{ x: 0, w: W }], 'village', W);
  return g.done(); }

// ===================== GUDEM HILLS =====================
const JUNGLE = { trunk: '#4a3a2a', trunkL: '#5a4834', trunkD: '#2e2418', leaf: ['#1c2e1e', '#284028', '#355234', '#466642', '#5a7a50'] };
function rock(g, x, w, h) { for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const nx = (i - w / 2) / (w / 2), ny = (h - y) / h; if (nx * nx > 1.15 - ny * ny * 0.15 && y < h * 0.4) continue; P(g, x + i, GY - h + y, tone(['#5a5a54', '#6e6e66', '#828278', '#96968a'], 0.7 - nx * 0.25 - (h - y) / h * -0.2 + (hash(i >> 1, y >> 1) - 0.5) * 0.25, i, y)); } }
function policeStation(g, x0, w, top) { // tin-roof hill police station on a stone plinth
  for (let y = top; y < GY - 6; y++) for (let x = x0; x < x0 + w; x++) P(g, x, y, tone(['#c9b48a', '#d8c39a', '#e6d3ac', '#efe0bd'], 0.6 + (hash(x >> 2, y >> 2) - 0.5) * 0.15 - (x > x0 + w - 4 ? 0.3 : 0), x, y));
  R(g, x0, GY - 6, w, 6, '#7a7262'); R(g, x0, top + 26, w, 3, '#8a5a30');
  for (let x = x0 + 8; x < x0 + w - 12; x += 18) { R(g, x, top + 34, 10, 14, '#6b4426'); R(g, x + 1, top + 35, 8, 12, '#3a2e26'); }
  R(g, x0 + w / 2 - 7, GY - 30, 14, 24, '#6b4426'); R(g, x0 + w / 2 - 6, GY - 29, 12, 23, '#8a5a30');
  for (let y = 0; y < 10; y++) R(g, x0 - 6 + y, top - 10 + y, w + 12 - y * 2, 1, y % 2 ? '#8a8e92' : '#a8acb0');
  signBoard(g, x0 + w / 2 - 22, top + 6, 44, 8, '#efe6cc');
}
function gudemArt(W, gaps) { const g = pg(W, VH); setSeed(71);
  for (let i = 0; i < 26; i++) ART.tree(g, 40 + i * 140 + rnd() * 60, GY, 120 + rnd() * 60, JUNGLE);
  policeStation(g, 1060, 110, 82); policeStation(g, 2260, 120, 76); policeStation(g, 3420, 140, 70);
  const segs = []; let x = 0; for (const [a, b] of gaps) { segs.push({ x, w: a - x }); x = b; } segs.push({ x, w: W - x });
  ART.paintGround(g, segs, 'field', W);
  return g.done(); }
function jungleFar(W) { const g = pg(W, VH); const pal = { trunk: '#3a4a44', trunkL: '#445450', trunkD: '#2e3a36', leaf: ['#405a52', '#4a665c', '#557266', '#607e70'] }; setSeed(72); for (let i = 0; i < 10; i++) ART.tree(g, Math.round(i * W / 10 + rnd() * 20), 140, 70 + rnd() * 30, pal, W); for (let x = 0; x < W; x++) for (let y = 138; y < VH; y++) P(g, x, y, tone(['#3a5244', '#44604e', '#4e6c58'], 0.5 + Math.sin(x * 0.3 + y) * 0.2, x, y)); return g.done(); }

// ===================== ASSAM =====================
const TEA = ['#2f4a2a', '#3c5c32', '#4a6e3a', '#5c8446', '#6e9652'];
function teaRow(g, x0, w, top) { for (let x = x0; x < x0 + w; x++) { const bump = Math.round(Math.sin((x - x0) * 0.5) * 1.2 + Math.sin((x - x0) * 0.13) * 1.5); for (let y = top - bump; y < GY; y++) P(g, x, y, tone(TEA, 0.8 - (y - top) / (GY - top) * 0.6 + (hash(x >> 1, y >> 1) - 0.5) * 0.3, x, y)); } }
function shed(g, x0, w, top) { // withering shed: wooden posts, tin roof
  for (let y = 0; y < 8; y++) R(g, x0 - 6 + y, top - 8 + y, w + 12 - y * 2, 1, y % 2 ? '#8a8e92' : '#a8acb0');
  for (let x = x0; x <= x0 + w; x += 20) post(g, x, top, GY, WOOD[1]); for (let y = top + 16; y < GY - 6; y += 16) R(g, x0, y, w, 2, '#6a8a4a'); }
function watchTower(g, x, top) { for (const dx of [-12, 10]) post(g, x + dx, top, GY, WOOD[1]); for (let y = top + 10; y < GY; y += 16) { gLineP(g, x - 12, y, x + 11, y + 14, WOOD[0]); } R(g, x - 15, top - 2, 30, 3, WOOD[0]); for (let y = 0; y < 6; y++) R(g, x - 16 + y, top - 30 + y, 32 - y * 2, 1, '#8a6a3a'); post(g, x - 14, top - 24, top - 2, WOOD[1]); post(g, x + 12, top - 24, top - 2, WOOD[1]); R(g, x - 15, top - 10, 30, 1, WOOD[0]); }
function gLineP(g, x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) P(g, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); }
function estateGate(g, x, top) { for (const dx of [0, 70]) { R(g, x + dx, top, 6, GY - top, '#6a6a70'); R(g, x + dx + 1, top, 2, GY - top, '#8a8a92'); } R(g, x - 4, top - 4, 84, 12, '#3a4a6a'); R(g, x - 4, top - 4, 84, 1, '#5a6a8a'); }
function assamArt(W) { const g = pg(W, VH); setSeed(81);
  const SHADE = { trunk: '#6a5440', trunkL: '#7a6450', trunkD: '#4a3a2a', leaf: ['#3a5a3a', '#466a44', '#52784e', '#5e8658', '#6e9662'] };
  for (let i = 0; i < 14; i++) ART.tree(g, 80 + i * 230 + rnd() * 80, GY - 18, 150 + rnd() * 40, SHADE);
  return g.done(); }
function teaHills(W) { const g = pg(W, VH); for (let x = 0; x < W; x++) { const h = 96 + 10 * Math.sin(x / W * Math.PI * 4) + 5 * Math.sin(x / W * Math.PI * 12); for (let y = Math.round(h); y < VH; y++) P(g, x, y, ((y - h) % 6 < 2) ? '#6e8e58' : tone(['#56763f', '#628248', '#6e8e52'], 0.5 + (y - h) / 80, x, y)); } return g.done(); }
function stationStrike(W) { const g = pg(W, VH); skyFill(g, 0, W, ['#b8c4c4', '#c4ccc8', '#d0d4cc', '#dcdcd0'], 130); stationBuilding(g, 20, 200); ground(g, 0, W, ['#8a7a62', '#9c8c72', '#ae9e84']); rails(g, 0, W); return g.done(); }
function riverGhat(W) { const g = pg(W, VH); skyFill(g, 0, W, ['#b8c4c4', '#c4ccc8', '#d0d4cc', '#dcdcd0'], 130); for (let x = 0; x < W; x++) { const h = 110 + 6 * Math.sin(x / 60); for (let y = Math.round(h); y < 128; y++) P(g, x, y, tone(['#7a8a7a', '#8a9a88', '#9aaa96'], 0.5, x, y)); } water(g, 0, W, 128); for (let x = 0; x < 150; x++) for (let y = GY; y < VH; y++) P(g, x, y, tone(['#8a7a62', '#9a8a70', '#aa9a80'], 0.6 - (y - GY) / 30, x, y)); for (let y = GY - 20; y < GY; y++) for (let x = 0; x < 150 - (GY - y); x++) P(g, x, y, tone(['#8a7a62', '#9a8a70', '#aa9a80'], 0.7, x, y)); return g.done(); }

// ===================== CHAURI CHAURA =====================
function thanaScene(W) { const g = pg(W, VH); skyFill(g, 0, W, ['#a8b4b8', '#b4bebe', '#c4cac4', '#d4d6cc'], 130);
  for (const b of [{ x: 0, w: 70, top: 56, pal: 0, shop: 16 }, { x: 72, w: 60, top: 62, pal: 3, door: 96 }]) ART2.building(g, b);
  plaster(g, 180, 80, 150, GY - 80, ['#c9b48a', '#d8c39a', '#e6d3ac', '#efe0bd']); tileRoof(g, 176, 158, 66, 14); for (let x = 192; x < 320; x += 22) { R(g, x, 96, 10, 16, '#6b4426'); R(g, x + 1, 97, 8, 14, '#3a2e26'); } R(g, 246, GY - 30, 16, 30, '#6b4426'); signBoard(g, 220, 84, 70, 8, '#efe6cc');
  R(g, 150, 100, 4, 50, '#e9e2d2'); R(g, 350, 100, 4, 50, '#e9e2d2');
  ART.tree(g, 400, GY, 120, ART.TREE_PAL); ground(g, 0, W, ['#8a7a62', '#9c8c72', '#ae9e84']); return g.done(); }

return { horse, sceneFromStage, unityArt, unityFar, SUNSET, throneRoom, committeeRoom, congressHall, townsArt, townsFar, T_SKY, khadiShop, awadhArt, gudemArt, jungleFar, assamArt, teaHills, teaRow, shed, watchTower, estateGate, rock, stationStrike, riverGhat, thanaScene, skyFill, ground, water, brick, plaster, signBoard, post, crowdDots, WOOD };
})();
