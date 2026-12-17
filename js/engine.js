'use strict';
// ===================== Road to Swaraj - ENGINE =====================
const E = (() => {
const BW = 320, VH = 180, UW = 1280, UH = 720, MAXW = 400; let VW = BW; // long phones see more of the world (up to 400 px wide), never stretched
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const buf = document.createElement('canvas'); buf.width = VW; buf.height = VH;
const bctx = buf.getContext('2d', { willReadFrequently: true }); bctx.imageSmoothingEnabled = false;
const S = { W: 0, H: 0, dpr: 1, z: 1, ox: 0, oy: 0, u: 1, M: 0, uox: 0, UX0: 0, UX1: UW, safeL: 0, safeR: 0 };
const safeProbe = document.createElement('div'); safeProbe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)'; document.body.appendChild(safeProbe);
const FONT = '"Baloo 2", "Segoe UI", system-ui, sans-serif';
let screen = null, nextScreen = null, time = 0, timeScale = 1;
const isTouch = () => E.touchMode;

function resize() {
  S.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  S.W = Math.round(innerWidth * S.dpr); S.H = Math.round(innerHeight * S.dpr);
  cv.width = S.W; cv.height = S.H; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
  VW = Math.max(BW, Math.min(MAXW, 2 * Math.round(VH * S.W / S.H / 2))); if (buf.width !== VW) { buf.width = VW; bctx.imageSmoothingEnabled = false; }
  const s = Math.min(S.W / VW, S.H / VH); let z = Math.floor(s); if (z < 1 || z / s < 0.97) z = s; // whole-number scale only if it nearly fills the screen; otherwise fill it
  S.z = z; S.ox = Math.floor((S.W - VW * z) / 2); S.oy = Math.floor((S.H - VH * z) / 2); S.u = BW * z / UW;
  S.M = (VW - BW) / 2; S.uox = S.ox + S.M * z; // UI 1280x720 stays centred; S.M = extra world px on each side
  const cs = getComputedStyle(safeProbe); S.safeL = (parseFloat(cs.paddingLeft) || 0) * S.dpr; S.safeR = (parseFloat(cs.paddingRight) || 0) * S.dpr;
  S.UX0 = Math.max((S.ox - S.uox) / S.u, (S.safeL - S.uox) / S.u); S.UX1 = Math.min((S.ox + VW * z - S.uox) / S.u, (S.W - S.safeR - S.uox) / S.u);
}
addEventListener('resize', () => { resize(); if (lastPad !== undefined) setPad(lastPad); }); resize();

// ---------------- input ----------------
const keys = {}, pressed = {};
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyS: 'firm', ArrowDown: 'firm', KeyC: 'call', KeyX: 'swap', Enter: 'ok', Escape: 'pause', KeyP: 'pause', KeyM: 'mute', KeyF: 'fs' };
addEventListener('keydown', e => {
  const a = KEYMAP[e.code]; E.touchMode = false; unlockAudio();
  if (a) { if (!keys[a]) pressed[a] = true; keys[a] = true; e.preventDefault(); }
  if (e.code === 'Space' || e.code === 'Enter') { pressed.ok = true; }
  pressed.any = true;
});
addEventListener('keyup', e => { const a = KEYMAP[e.code]; if (a) keys[a] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const ptrs = new Map(); // pointerId -> {x,y}
let uiButtons = [], padButtons = [];
function toUI(px, py) { return [(px - S.uox) / S.u, (py - S.oy) / S.u]; }
cv.addEventListener('pointerdown', e => {
  unlockAudio(); if (e.pointerType === 'touch') E.touchMode = true; else if (e.pointerType === 'mouse') E.touchMode = false;
  const px = e.clientX * S.dpr, py = e.clientY * S.dpr; ptrs.set(e.pointerId, { x: px, y: py });
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  // pad buttons first (screen space)
  { const b = padAt(px, py); if (b) { if (b.tap) pressed[b.id] = true; return; } }
  const [ux, uy] = toUI(px, py);
  for (let i = uiButtons.length - 1; i >= 0; i--) { const b = uiButtons[i]; if (ux >= b.x && ux <= b.x + b.w && uy >= b.y && uy <= b.y + b.h) { if (!b.disabled) { E.sfx('click', 0.5); b.cb(); } return; } }
  if (inJumpZone(px, py)) { ptrs.get(e.pointerId).jump = true; ripples.push({ x: px, y: py, t: 0 }); return; } // tap the right side = jump (hold = higher)
  pressed.ok = true; pressed.any = true; pressed.tap = true;
});
cv.addEventListener('pointermove', e => { const q = ptrs.get(e.pointerId); if (q) { q.x = e.clientX * S.dpr; q.y = e.clientY * S.dpr; } E.hover = toUI(e.clientX * S.dpr, e.clientY * S.dpr); });
const up = e => { ptrs.delete(e.pointerId); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('contextmenu', e => e.preventDefault());
function hitCircle(b, x, y) { return Math.hypot(x - b.cx, y - b.cy) <= b.r * 1.15; }
function padHeld(id) { for (const p of ptrs.values()) { if (id === 'jump') { if (p.jump) return true; continue; } if (p.jump) continue; const b = padAt(p.x, p.y); if (b && b.id === id) return true; } return false; }
function held(a) { return !!keys[a] || padHeld(a); }
function hit(a) { return !!pressed[a]; }

// ---------------- audio ----------------
let AC = null, master = null;
const save = loadSave();
let muted = !!save.muted;
function unlockAudio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = muted ? 0 : 1; master.connect(AC.destination); } catch (_) {} }
  if (AC && AC.state === 'suspended') AC.resume();
  if (curMusic && curMusic.el.paused && !musicHeld && !muted) curMusic.el.play().catch(() => {});
}
const MUSIC = {}; let curMusic = null, musicHeld = false;
function music(name, opts) {
  opts = opts || {};
  if (curMusic && curMusic.name === name) { if (curMusic.el.paused && !muted) curMusic.el.play().catch(() => {}); return; }
  if (curMusic) { const old = curMusic; old.target = 0; old.kill = true; }
  if (!name) { curMusic = null; return; }
  let el = MUSIC[name]; if (!el) { el = new Audio('assets/music/' + name + '.mp3'); el.preload = 'auto'; MUSIC[name] = el; }
  el.loop = opts.loop !== false; el.currentTime = 0; el.volume = 0;
  curMusic = { name, el, target: opts.vol || 0.55, kill: false }; fading.push(curMusic);
  musicHeld = false; if (!muted) el.play().catch(() => {});
}
const fading = [];
function musicUpdate(dt) {
  for (let i = fading.length - 1; i >= 0; i--) { const m = fading[i]; const talking = bub.list.some(b => !b.auto && !b.closed); const tv = muted ? 0 : m.target * (talking ? 0.4 : 1); const v = m.el.volume + Math.sign(tv - m.el.volume) * Math.min(Math.abs(tv - m.el.volume), dt * 1.2);
    m.el.volume = Math.max(0, Math.min(1, v)); if (m.kill && m.el.volume <= 0.001) { m.el.pause(); fading.splice(i, 1); } }
}
function holdMusic(on) { musicHeld = on; if (!curMusic) return; if (on) curMusic.el.pause(); else if (!muted) curMusic.el.play().catch(() => {}); }
function setMute(m) { muted = m; save.muted = m; writeSave(); if (master) master.gain.value = m ? 0 : 1; if (curMusic) { if (m) curMusic.el.pause(); else if (!musicHeld) curMusic.el.play().catch(() => {}); } }
const SFX = {};
function sfx(name, vol) { if (muted || E.ff) return; let base = SFX[name]; if (!base) { base = new Audio('assets/sfx/' + name + '.mp3'); SFX[name] = base; } const a = base.cloneNode(); a.volume = Math.min(1, vol == null ? 0.6 : vol); a.play().catch(() => {}); }
// code-made sounds
function tone(f0, f1, dur, type, gain, when) {
  if (!AC || muted) return; const t = AC.currentTime + (when || 0); const o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, f, q, gain, when) {
  if (!AC || muted) return; const t = AC.currentTime + (when || 0); const n = AC.createBuffer(1, Math.ceil(AC.sampleRate * dur), AC.sampleRate); const d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = AC.createBufferSource(); s.buffer = n; const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(f, t); bp.frequency.exponentialRampToValueAtTime(f * 0.4, t + dur); bp.Q.value = q || 1;
  const g = AC.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(bp); bp.connect(g); g.connect(master); s.start(t);
}
const snd = {
  jump() { tone(300, 560, 0.13, 'sine', 0.07); },
  blip(base) { const f = base * (0.85 + Math.random() * 0.45); tone(f, f * (base < 220 ? 1.15 : 1.6), 0.06, base < 220 ? 'triangle' : 'square', base < 220 ? 0.16 : 0.075); },
  glow() { if (!AC || muted) return; const t = AC.currentTime;
    for (const det of [0, 7]) { const o = AC.createOscillator(), lp = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(110 + det, t); o.frequency.exponentialRampToValueAtTime(340 + det, t + 1.3);
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(2600, t + 1.2); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(lp); lp.connect(g); g.connect(master); o.start(t); o.stop(t + 1.7); }
    for (let i = 0; i < 9; i++) tone(1500 + Math.random() * 2400, 1800 + Math.random() * 2400, 0.35, 'sine', 0.025, 0.3 + i * 0.12);
  },
  gong() { if (!AC || muted) return; for (const [f, g, d] of [[73, 0.22, 3.6], [146, 0.1, 2.6], [214, 0.07, 2.2], [331, 0.04, 1.6]]) tone(f, f * 0.99, d, 'sine', g); noise(0.15, 600, 0.7, 0.05); },
  splash() { noise(0.6, 1400, 0.8, 0.25); noise(0.35, 500, 0.6, 0.15, 0.05); },
  whoosh() { noise(0.3, 2200, 1.4, 0.12); },
  hiss() { noise(0.7, 4000, 0.5, 0.06); },
  chime() { tone(660, 660, 0.25, 'triangle', 0.06); tone(990, 990, 0.35, 'triangle', 0.05, 0.08); },
  // old bolt-action rifle: sharp crack + low boom + echo off the walls
  gunshot(when, vol, far) { if (!AC || muted || E.ff) return; vol = vol == null ? 1 : vol; const t = AC.currentTime + (when || 0);
    const nb = noiseBuf(); const src = AC.createBufferSource(); src.buffer = nb; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(far ? 2200 : 5200, t); lp.frequency.exponentialRampToValueAtTime(380, t + 0.28);
    const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.55 * vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.12 * vol, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    src.connect(lp); lp.connect(g); g.connect(master); g.connect(echo()); src.start(t, Math.random() * 0.4, 0.5);
    const o = AC.createOscillator(), og = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.22); og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.5 * vol, t + 0.004); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(og); og.connect(master); og.connect(echo()); o.start(t); o.stop(t + 0.35);
    const hp = AC.createBufferSource(); hp.buffer = nb; const hf = AC.createBiquadFilter(); hf.type = 'highpass'; hf.frequency.value = 2500; const hg = AC.createGain(); hg.gain.setValueAtTime(0.32 * vol * (far ? 0.3 : 1), t); hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.025); hp.connect(hf); hf.connect(hg); hg.connect(master); hp.start(t, Math.random() * 0.4, 0.05);
  },
  volley(n, spread, vol) { if (E.ff) return; n = n || 8; for (let i = 0; i < n; i++) snd.gunshot(Math.random() * (spread || 0.22), (vol || 0.55) * (0.7 + Math.random() * 0.3)); },
  whistle() { tone(2100, 2350, 0.22, 'sine', 0.09); setTimeout(() => tone(2100, 2400, 0.4, 'sine', 0.09), 260); },
  clang() { tone(220, 210, 0.6, 'square', 0.05); tone(331, 320, 0.5, 'triangle', 0.06); noise(0.12, 1800, 2, 0.12); },
};
let NB = null, ECHO = null;
// test helper: record a sound into a buffer (used to make listening samples)
async function renderSfx(fn, secs) { const k = [AC, master, ECHO, NB, muted]; AC = new OfflineAudioContext(2, Math.ceil(44100 * secs), 44100); master = AC.createGain(); master.connect(AC.destination); ECHO = null; NB = null; muted = false;
  try { fn(); return await AC.startRendering(); } finally { [AC, master, ECHO, NB, muted] = k; } }
function noiseBuf() { if (NB) return NB; NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return NB; }
function echo() { if (ECHO) return ECHO; const len = Math.floor(AC.sampleRate * 2.4), ir = AC.createBuffer(2, len, AC.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) { const k = i / len; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 3.4) * (i < AC.sampleRate * 0.06 ? 0.2 : 1); } }
  const cv = AC.createConvolver(); cv.buffer = ir; const g = AC.createGain(); g.gain.value = 0.42; cv.connect(g); g.connect(master); ECHO = cv; return ECHO; }

// ---------------- save ----------------
function loadSave() { try { return Object.assign({ prologue: false, done: 0, muted: false, seen: {} }, JSON.parse(localStorage.getItem('roadToSwaraj') || '{}')); } catch (_) { return { prologue: false, done: 0, muted: false, seen: {} }; } }
function writeSave() { try { localStorage.setItem('roadToSwaraj', JSON.stringify(save)); } catch (_) {} }

// ---------------- scripts (generators) ----------------
let scripts = [];
function run(gen, onDone) { const s = { gen, wait: null, onDone, dead: false }; scripts.push(s); step(s); return s; }
function step(s) {
  while (!s.dead) {
    const r = s.gen.next(); if (r.done) { s.dead = true; if (s.onDone) s.onDone(); return; }
    const w = r.value;
    if (typeof w === 'number') { s.wait = { t: w }; return; }
    if (typeof w === 'function') { if (w()) continue; s.wait = { f: w }; return; }
    if (w == null) { s.wait = { t: 0 }; return; }
  }
}
function scriptsUpdate(dt) {
  for (const s of scripts.slice()) { if (s.dead) continue; const w = s.wait; if (!w) continue;
    if (w.t != null) { w.t -= dt; if (w.t <= 0) { s.wait = null; step(s); } } else if (w.f && w.f()) { s.wait = null; step(s); } }
  scripts = scripts.filter(s => !s.dead);
}
function killScripts() { for (const s of scripts) s.dead = true; scripts = []; }

// ---------------- bubbles, banner, bars, fade ----------------
const bub = { list: [] };
function say(who, text, opts) {
  opts = opts || {}; if (opts.auto) bub.list = bub.list.filter(o => !o.auto); const b = { who, text, n: 0, done: false, closed: false, voice: opts.voice == null ? 320 : opts.voice, auto: opts.auto || 0, age: 0, quiet: !!opts.quiet };
  bub.list.push(b); return () => b.closed;
}
function bubblesUpdate(dt) {
  if (E.ff) { for (const b of bub.list) b.closed = true; bub.list = []; return; }
  for (const b of bub.list) {
    b.age += dt;
    if (!b.done) { const prev = Math.floor(b.n); b.n += dt * 40; if (Math.floor(b.n) !== prev && Math.floor(b.n) % 2 === 0 && b.voice && !b.quiet) { const ch = b.text[Math.floor(b.n)]; if (ch && ch !== ' ') snd.blip(b.voice); } if (b.n >= b.text.length) { b.n = b.text.length; b.done = true; b.doneAt = b.age; } }
    if (b.auto) { if (b.done && b.age - b.doneAt > b.auto) b.closed = true; }
  }
  const waiting = bub.list.filter(b => !b.auto && !b.closed);
  if (waiting.length && (pressed.ok || pressed.tap)) { const b = waiting[0]; if (!b.done) { b.n = b.text.length; b.done = true; b.doneAt = b.age; } else { b.closed = true; sfx('select', 0.25); } pressed.ok = pressed.tap = false; }
  bub.list = bub.list.filter(b => !b.closed);
}
function wrap(c, text, maxW) { const words = text.split(' '), lines = []; let line = ''; for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; } if (line) lines.push(line); return lines; }
function drawBubbles(c, camX, camY) {
  for (const b of bub.list) {
    const pos = typeof b.who === 'function' ? b.who() : b.who; if (!pos) continue;
    const fs = b.auto ? 26 : 30; c.font = `600 ${fs}px ${FONT}`;
    const full = wrap(c, b.text, b.auto ? 400 : 520); const lh = fs * 1.18;
    const w = Math.max(...full.map(l => c.measureText(l).width)) + 44, h = full.length * lh + 26;
    let ax = (pos.x - camX) * 4, ay = (pos.y - camY) * 4 - 20;
    let x = Math.round(ax - w / 2), y = Math.round(ay - h - 22);
    x = Math.max(S.UX0 + 16, Math.min(S.UX1 - w - 16, x)); y = Math.max(70, y);
    pixBox(c, x, y, w, h, '#ffffff', '#2e2018', 5);
    // tail
    const tx = Math.max(x + 24, Math.min(x + w - 24, ax)); c.fillStyle = '#2e2018';
    c.beginPath(); c.moveTo(tx - 14, y + h - 2); c.lineTo(tx + 6, y + h - 2); c.lineTo(tx - 8, y + h + 20); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(tx - 9, y + h - 6); c.lineTo(tx + 1, y + h - 6); c.lineTo(tx - 7, y + h + 9); c.closePath(); c.fill();
    // text typed
    let left = Math.floor(b.n); c.fillStyle = '#2e2018'; c.textAlign = 'left'; c.textBaseline = 'top';
    full.forEach((l, i) => { if (left <= 0) return; const s = l.slice(0, left); left -= l.length + 1; c.fillText(s, x + 22, y + 15 + i * lh); });
    if (b.done && !b.auto && Math.floor(time * 3) % 2 === 0) { c.fillStyle = '#c9772f'; c.beginPath(); c.moveTo(x + w - 30, y + h - 22); c.lineTo(x + w - 16, y + h - 22); c.lineTo(x + w - 23, y + h - 12); c.fill(); }
  }
}
function pixBox(c, x, y, w, h, fill, edge, t) {
  t = t || 4; c.fillStyle = edge; c.fillRect(x + t, y, w - 2 * t, h); c.fillRect(x, y + t, w, h - 2 * t);
  c.fillStyle = fill; c.fillRect(x + t, y + t, w - 2 * t, h - 2 * t); c.fillRect(x + 2 * t, y + t / 2 + 0.5, w - 4 * t, h - t - 1); c.fillRect(x + t / 2 + 0.5, y + 2 * t, w - t - 1, h - 4 * t);
}
const fx = { fade: 0, fadeTarget: 0, fadeSpeed: 2, bars: 0, barsTarget: 0, banner: null, flash: 0 };
function fadeTo(v, speed) { fx.fadeTarget = v; fx.fadeSpeed = speed || 2; return () => Math.abs(fx.fade - v) < 0.01; }
function bars(on) { fx.barsTarget = on ? 1 : 0; return () => Math.abs(fx.bars - fx.barsTarget) < 0.01; }
function banner(text, sub) { fx.banner = { text, sub, t: 0 }; }
function fxUpdate(dt) {
  if (E.ff) { fx.fade = fx.fadeTarget; fx.bars = fx.barsTarget; fx.banner = null; }
  fx.fade += Math.sign(fx.fadeTarget - fx.fade) * Math.min(Math.abs(fx.fadeTarget - fx.fade), dt * fx.fadeSpeed);
  fx.bars += Math.sign(fx.barsTarget - fx.bars) * Math.min(Math.abs(fx.barsTarget - fx.bars), dt * 3);
  if (fx.banner) { fx.banner.t += dt; if (fx.banner.t > 4) fx.banner = null; }
  fx.flash = Math.max(0, fx.flash - dt * 2);
}
function drawFx(c) {
  if (fx.bars > 0) { const bh = Math.round(64 * fx.bars); c.fillStyle = '#000'; c.fillRect(-2000, -2000, UW + 4000, 2000 + bh); c.fillRect(-2000, UH - bh, UW + 4000, 2000); }
  if (fx.banner) { const b = fx.banner, t = b.t; const s = t < 0.5 ? 1 - Math.pow(1 - t / 0.5, 3) : t > 3.4 ? Math.max(0, 1 - (t - 3.4) / 0.5) : 1;
    c.font = `700 40px ${FONT}`; const w = c.measureText(b.text).width + 80; const x = -w + s * (w + 40), y = fx.bars > 0.5 ? 90 : 110;
    pixBox(c, x, y, w, 70, '#f6efdc', '#2e2018', 5); c.fillStyle = '#2e2018'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(b.text, x + 40, y + 37); }
  if (fx.flash > 0) { c.fillStyle = `rgba(255,246,214,${fx.flash * 0.7})`; c.fillRect(-2000, 0, UW + 4000, UH); }
}

// ---------------- text / buttons ----------------
function text(c, s, x, y, size, col, align, weight, base) { c.font = `${weight || 600} ${size}px ${FONT}`; c.fillStyle = col || '#fff'; c.textAlign = align || 'left'; c.textBaseline = base || 'middle'; c.fillText(s, x, y); }
function button(c, id, x, y, w, h, label, cb, opts) {
  opts = opts || {}; const hov = E.hover && E.hover[0] >= x && E.hover[0] <= x + w && E.hover[1] >= y && E.hover[1] <= y + h && !E.touchMode;
  const fill = opts.disabled ? '#5b5650' : (opts.fill || '#c9772f'); pixBox(c, x, y, w, h, hov && !opts.disabled ? shade(fill, 1.12) : fill, '#2e2018', 6);
  if (!opts.disabled) { c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x + 12, y + 8, w - 24, 6); }
  if (opts.icon) opts.icon(c, x + w / 2, y + h / 2);
  else text(c, label, x + w / 2, y + h / 2 + 3, opts.size || Math.round(h * 0.46), opts.disabled ? '#a59d92' : (opts.color || '#fff8ea'), 'center', 700);
  uiButtons.push({ id, x, y, w, h, cb, disabled: opts.disabled });
}
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const r = Math.min(255, (n >> 16) * f) | 0, g = Math.min(255, ((n >> 8) & 255) * f) | 0, b = Math.min(255, (n & 255) * f) | 0; return `rgb(${r},${g},${b})`; }
function iconPause(c, x, y, s) { c.fillStyle = '#fff'; c.fillRect(x - s * 0.35, y - s * 0.4, s * 0.25, s * 0.8); c.fillRect(x + s * 0.1, y - s * 0.4, s * 0.25, s * 0.8); }
function iconSound(c, x, y, s, off) {
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - s * 0.45, y - s * 0.15); c.lineTo(x - s * 0.2, y - s * 0.15); c.lineTo(x + s * 0.08, y - s * 0.42); c.lineTo(x + s * 0.08, y + s * 0.42); c.lineTo(x - s * 0.2, y + s * 0.15); c.lineTo(x - s * 0.45, y + s * 0.15); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = s * 0.09; c.lineCap = 'round';
  if (off) { c.beginPath(); c.moveTo(x + s * 0.2, y - s * 0.2); c.lineTo(x + s * 0.5, y + s * 0.2); c.moveTo(x + s * 0.5, y - s * 0.2); c.lineTo(x + s * 0.2, y + s * 0.2); c.stroke(); }
  else { c.beginPath(); c.arc(x + s * 0.1, y, s * 0.22, -0.9, 0.9); c.stroke(); c.beginPath(); c.arc(x + s * 0.1, y, s * 0.4, -0.9, 0.9); c.stroke(); }
}
function iconPlay(c, x, y, s, col) { c.fillStyle = col || '#fff'; c.beginPath(); c.moveTo(x - s * 0.3, y - s * 0.4); c.lineTo(x + s * 0.42, y); c.lineTo(x - s * 0.3, y + s * 0.4); c.fill(); }
function fsAvailable() { const d = document; if (!(d.fullscreenEnabled || d.webkitFullscreenEnabled)) return false; if (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches) return false; return true; }
function isFs() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
let fsManual = 0;
function toggleFs() { fsManual = performance.now(); const d = document, el = d.documentElement; try { if (isFs()) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } catch (_) {} }
function onFsChange() { if (!isFs() && performance.now() - fsManual > 1500 && screen && screen.fsLost) screen.fsLost(); } // Esc left full screen -> pause
document.addEventListener('fullscreenchange', onFsChange); document.addEventListener('webkitfullscreenchange', onFsChange);
function iconFs(c, x, y, s, on) { c.strokeStyle = '#fff'; c.lineWidth = s * 0.11; c.lineCap = 'square'; const a = s * 0.38, b = s * 0.16;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); if (!on) { c.moveTo(x + sx * a, y + sy * (a - b)); c.lineTo(x + sx * a, y + sy * a); c.lineTo(x + sx * (a - b), y + sy * a); } else { c.moveTo(x + sx * (a - b), y + sy * b * 0.3 + sy * (a - b) * 0.3); c.lineTo(x + sx * (a - b) * 0.45, y + sy * (a - b) * 0.45); c.moveTo(x + sx * b * 0.4, y + sy * (a - b) * 0.45); c.lineTo(x + sx * (a - b) * 0.45, y + sy * (a - b) * 0.45); c.lineTo(x + sx * (a - b) * 0.45, y + sy * b * 0.4); } c.stroke(); } }
function cornerButtons(c, opts) { // fullscreen + mute (+ pause) top-right
  const s = 64; let x = S.UX1 - s - 20;
  if (fsAvailable()) { button(c, 'fs', x, 18, s, s, '', toggleFs, { fill: '#3a3f44', icon: (cc, cx, cy) => iconFs(cc, cx, cy, 44, isFs()) }); x -= s + 12; }
  button(c, 'mute', x, 18, s, s, '', () => setMute(!muted), { fill: '#3a3f44', icon: (cc, cx, cy) => iconSound(cc, cx, cy, 40, muted) });
  if (opts && opts.pause) { x -= s + 12; button(c, 'pause', x, 18, s, s, '', opts.pause, { fill: '#3a3f44', icon: (cc, cx, cy) => iconPause(cc, cx, cy, 36) }); }
}

// ---------------- touch pad ----------------
const UIIMG = {}; for (const n of ['circle', 'left', 'right', 'jump', 'shield', 'talk']) { const im = new Image(); im.src = 'assets/ui/' + n + '.png'; UIIMG[n] = im; }
let lastPad; const ripples = [];
// Touch controls: ◀ ▶ under the left thumb; tap anywhere on the right half to jump (hold = higher);
// Shield and Call side by side at the bottom right.
function setPad(spec) { // spec: {firm:bool, call:bool, callLit:bool}
  lastPad = spec; padButtons = []; if (!spec || !E.touchMode) return;
  const H = Math.min(S.W, S.H), L = S.safeL, Rr = S.W - S.safeR, by = S.H - H * 0.2;
  const r = H * 0.068;
  padButtons.push({ id: 'left', cx: L + H * 0.17, cy: by, r, img: 'left', reach: 2.1 });
  padButtons.push({ id: 'right', cx: L + H * 0.39, cy: by, r, img: 'right', reach: 2.1 });
  if (spec.call) padButtons.push({ id: 'call', cx: Rr - H * 0.16, cy: S.H - H * 0.16, r, img: 'talk', icon: true, tap: true, lit: spec.callLit, dim: !spec.callLit, reach: 1.45 });
  if (spec.firm) padButtons.push({ id: 'firm', cx: Rr - H * 0.37, cy: S.H - H * 0.16, r, img: 'shield', icon: true, tap: !spec.firmHold, lit: spec.firmLit, reach: 1.45, custom: spec.firmIcon ? PADICON[spec.firmIcon] : null });
  if (spec.swap) padButtons.push({ id: 'swap', cx: Rr - H * 0.37, cy: S.H - H * 0.16, r, img: 'shield', icon: true, tap: true, lit: spec.swapLit, reach: 1.45, custom: PADICON.swap });
}
// extra button icons drawn in code (Level 3): swap characters, bow, hide
const PADICON = {
  swap(c, x, y, r) { c.strokeStyle = '#fff'; c.lineWidth = r * 0.12; c.lineCap = 'round'; c.lineJoin = 'round'; const a = r * 0.42;
    c.beginPath(); c.moveTo(x - a, y - a * 0.35); c.lineTo(x + a, y - a * 0.35); c.lineTo(x + a * 0.55, y - a * 0.8); c.stroke();
    c.beginPath(); c.moveTo(x + a, y + a * 0.35); c.lineTo(x - a, y + a * 0.35); c.lineTo(x - a * 0.55, y + a * 0.8); c.stroke(); },
  bow(c, x, y, r) { c.strokeStyle = '#fff'; c.lineWidth = r * 0.1; c.lineCap = 'round'; c.beginPath(); c.arc(x - r * 0.25, y, r * 0.5, -1.1, 1.1); c.stroke();
    c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(x - r * 0.25 + Math.cos(-1.1) * r * 0.5, y + Math.sin(-1.1) * r * 0.5); c.lineTo(x - r * 0.25 + Math.cos(1.1) * r * 0.5, y + Math.sin(1.1) * r * 0.5); c.stroke();
    c.lineWidth = r * 0.09; c.beginPath(); c.moveTo(x - r * 0.35, y); c.lineTo(x + r * 0.5, y); c.stroke(); c.beginPath(); c.moveTo(x + r * 0.5, y); c.lineTo(x + r * 0.3, y - r * 0.15); c.moveTo(x + r * 0.5, y); c.lineTo(x + r * 0.3, y + r * 0.15); c.stroke(); },
  hide(c, x, y, r) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - r * 0.18, r * 0.16, 0, 7); c.fill(); c.fillRect(x - r * 0.16, y - r * 0.05, r * 0.32, r * 0.2);
    c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(x + i * r * 0.18, y + r * 0.22, r * 0.17, Math.PI, 0); c.fill(); } c.fillRect(x - r * 0.5, y + r * 0.22, r, r * 0.16); },
};
function inJumpZone(x, y) { return padButtons.length > 0 && x >= S.W * 0.5 && y >= Math.min(S.W, S.H) * 0.2; }
// each button answers to touches beyond what is drawn: the nearest button within its reach wins
function padAt(x, y) { let best = null, bd = 1e9; for (const b of padButtons) { const d = Math.hypot(x - b.cx, y - b.cy) / b.r; if (d < (b.reach || 2) && d < bd) { bd = d; best = b; } } return best; }
function drawPad(c) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  for (const b of padButtons) {
    const down = (!b.tap && padHeld(b.id)) || (b.tap === false && b.custom && padHeld(b.id)); c.globalAlpha = b.dim ? 0.2 : (down ? 0.75 : 0.4);
    if (b.lit) { c.globalAlpha = 0.85; c.fillStyle = `rgba(242,193,78,${0.35 + 0.2 * Math.sin(time * 6)})`; c.beginPath(); c.arc(b.cx, b.cy, b.r * 1.05, 0, Math.PI * 2); c.fill(); }
    const img = UIIMG[b.icon ? 'circle' : b.img]; if (img.complete) c.drawImage(img, b.cx - b.r, b.cy - b.r, b.r * 2, b.r * 2);
    if (b.custom) { c.globalAlpha = Math.min(1, c.globalAlpha + 0.35); b.custom(c, b.cx, b.cy, b.r); }
    else if (b.icon) { const im = UIIMG[b.img]; if (im.complete) c.drawImage(im, b.cx - b.r * 0.55, b.cy - b.r * 0.55, b.r * 1.1, b.r * 1.1); }
  }
  // small ring where the right side was tapped to jump
  const H = Math.min(S.W, S.H);
  for (const q of ripples) { q.t += 1 / 60; const k = q.t / 0.3; c.globalAlpha = Math.max(0, 0.45 * (1 - k)); c.strokeStyle = '#fff'; c.lineWidth = H * 0.008; c.beginPath(); c.arc(q.x, q.y, H * (0.03 + 0.05 * k), 0, Math.PI * 2); c.stroke(); }
  for (let i = ripples.length - 1; i >= 0; i--) if (ripples[i].t > 0.3) ripples.splice(i, 1);
  c.globalAlpha = 1;
}

// ---------------- main loop ----------------
let last = performance.now(), fpsHook = null;
function frame(now) {
  let dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; dt = E.fixedDt || dt;
  tick(dt); requestAnimationFrame(frame);
}
function tick(dt) {
  time += dt;
  if (nextScreen) { const n = nextScreen; nextScreen = null; E.ff = false; timeScale = 1; killScripts(); bub.list = []; fx.banner = null; if (screen && screen.exit) screen.exit(); screen = n; if (screen.enter) screen.enter(); }
  if (pressed.mute) setMute(!muted); if (pressed.fs && fsAvailable()) toggleFs();
  const sdt = dt * (E.ff ? 40 : timeScale);
  musicUpdate(dt); fxUpdate(dt); bubblesUpdate(dt);
  if (screen && !E.paused) { scriptsUpdate(sdt); if (screen.update) screen.update(sdt, dt); }
  else if (screen && E.paused && screen.pausedUpdate) screen.pausedUpdate(dt);
  // draw world
  bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.imageSmoothingEnabled = false; bctx.fillStyle = '#16181a'; bctx.fillRect(0, 0, VW, VH);
  if (screen && !screen.wide) bctx.setTransform(1, 0, 0, 1, S.M, 0); // older screens draw their 320 px in the middle
  if (screen && screen.draw) screen.draw(bctx);
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#121416'; ctx.fillRect(0, 0, S.W, S.H);
  ctx.drawImage(buf, 0, 0, VW, VH, S.ox, S.oy, VW * S.z, VH * S.z);
  // ui
  uiButtons = [];
  ctx.setTransform(S.u, 0, 0, S.u, S.uox, S.oy); ctx.imageSmoothingEnabled = true;
  if (screen && screen.ui) screen.ui(ctx);
  drawBubbles(ctx, screen && screen.camX || 0, screen && screen.camY || 0);
  drawFx(ctx);
  if (screen && screen.ui2) screen.ui2(ctx);
  if (fx.fade > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${fx.fade})`; ctx.fillRect(0, 0, S.W, S.H); ctx.setTransform(S.u, 0, 0, S.u, S.uox, S.oy); }
  if (screen && screen.overlay) screen.overlay(ctx);
  if (screen && screen.pad) drawPad(ctx);
  for (const k in pressed) pressed[k] = false;
}
function go(s) { nextScreen = s; }
function start(first) { screen = null; go(first); requestAnimationFrame(frame); }

const E = { _pad: () => padButtons, get VW() { return VW; }, BW, VH, UW, UH, S, FONT, buf, bctx, ctx, held, hit, pressed, keys, run, killScripts, say, bars, fadeTo, banner, fx, text, button, pixBox, cornerButtons, fsAvailable, isFs, toggleFs, iconPlay, iconPause, iconSound,
  music, holdMusic, sfx, snd, setMute, get muted() { return muted; }, save, writeSave, go, start, setPad, get time() { return time; }, set timeScale(v) { timeScale = v; }, get timeScale() { return timeScale; },
  bub, tick, renderSfx, ff: false, touchMode: false, paused: false, hover: null, fixedDt: 0, get screen() { return screen; } };
return E;
})();
