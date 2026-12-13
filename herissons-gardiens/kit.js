/* PixelKit : mini-moteur partagé des jeux « cozy pixel ». Global K. Aucune dépendance. */
(function(){
'use strict';
const K = window.K = {};
const FONT = {"b64": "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", "nom": "Galmuri11 Bold (OFL)", "map": {"16": 12, "24": 24, "32": 24}, "unit": 12, "cap": 11, "sub": {"œ": "oe", "Œ": "OE"}}; /* police pixel : {b64, nom, map:{taille demandée: taille native}, cap, sub} (générée par make-kit.py) */
K.W = 480; K.H = 270; K.S = 1;
K.t = 0; K.dt = 0;
/* ---------- police pixel (voir FONT.nom) rendue À SA TAILLE NATIVE (grille exacte, 1 bit) -> lettres nettes, jamais déformées. Tailles : 16 (normal), 24, 32 (titres). ---------- */
const fontFace = new FontFace('PixelKit', 'url(data:font/woff2;base64,' + FONT.b64 + ')');
document.fonts.add(fontFace);
const fontReady = fontFace.load();
const tcache = new Map();
const mctx = document.createElement('canvas').getContext('2d');
const natSize = req => FONT.map[req] || Math.max(FONT.unit, Math.round(req * FONT.map[16] / 16 / FONT.unit) * FONT.unit);
const fixStr = str => { for (const k in FONT.sub) str = str.split(k).join(FONT.sub[k]); return str; };
K.fontName = FONT.nom;
function glyphCanvas(str, req) {
  const key = str + '|' + req;
  let c = tcache.get(key); if (c) return c;
  const size = natSize(req), s2 = fixStr(str);
  mctx.font = size + 'px PixelKit';
  const A = size + 2, w = Math.ceil(mctx.measureText(s2).width) + 4, h = A + Math.ceil(size * 0.45) + 2;
  const a = document.createElement('canvas'); a.width = w; a.height = h;
  const x = a.getContext('2d', { willReadFrequently: true });
  x.font = size + 'px PixelKit'; x.textBaseline = 'alphabetic'; x.fillStyle = '#000';
  x.fillText(s2, 2, A);
  const d = x.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const on = p[i + 3] > 110; p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = on ? 255 : 0; }
  x.putImageData(d, 0, 0);
  const cap = Math.round(FONT.cap * size / FONT.map[16]);
  c = { cv: a, w, h, tw: w - 4, A, off: Math.max(Math.round(req * 0.65), cap) - A };
  if (tcache.size > 600) tcache.clear();
  tcache.set(key, c); return c;
}
const tint = new Map();
function tinted(g, color, key) {
  const k = key + color; let t = tint.get(k); if (t) return t;
  t = document.createElement('canvas'); t.width = g.w; t.height = g.h;
  const x = t.getContext('2d'); x.drawImage(g.cv, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, g.w, g.h);
  if (tint.size > 900) tint.clear();
  tint.set(k, t); return t;
}
/* K.text(str,x,y,{size:16,color,shadow,outline,align:'l|c|r',alpha}) : y = haut du texte. Tailles conseillées : 8,16,24 (multiples de 8 = grille native). */
K.text = function (str, x, y, o) {
  o = o || {}; str = String(str);
  const size = o.size || 16, g = glyphCanvas(str, size), ctx = K.ctx;
  let px = x | 0; if (o.align === 'c') px = (x - g.tw / 2) | 0; else if (o.align === 'r') px = (x - g.tw) | 0;
  const py = (y | 0) + g.off;
  const col = o.color || '#fff6e0', key = str + size;
  if (K.dbg) K.dbg.t.push([str, px, px + g.tw, y | 0, size, K.dbg.p.length]);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.outline) { const oc = tinted(g, o.outline, key); for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]]) ctx.drawImage(oc, px - 2 + dx, py + dy); }
  else if (o.shadow !== false && o.shadow) { ctx.drawImage(tinted(g, o.shadow === true ? '#2b1a1a' : o.shadow, key), px - 2, py + 1); }
  ctx.drawImage(tinted(g, col, key), px - 2, py); if (o.bold) ctx.drawImage(tinted(g, col, key), px - 1, py);
  if (o.alpha != null) ctx.globalAlpha = 1;
  return g.tw;
};
K.textW = (str, size) => glyphCanvas(String(str), size || 16).tw;
K.textLines = function (str, maxW, size) { // retourne lignes coupées
  const out = []; let line = '';
  for (const w of String(str).split(' ')) { const t = line ? line + ' ' + w : w; if (K.textW(t, size) > maxW && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out;
};
K.para = function (str, x, y, maxW, o) { o = o || {}; const s = o.size || 16, lh = o.lh || s + 2; const L = K.textLines(str, maxW, s); L.forEach((l, i) => K.text(l, x, y + i * lh, o)); return L.length * lh; };
/* ---------- sprites : dessin ASCII + palette ---------- */
/* K.spr(['..aa..','.abba.'], {a:'#f00',b:'#fa0'}, {outline:'#2b1a1a', scale:1}) -> canvas */
K.spr = function (rows, pal, o) {
  o = o || {}; const h = rows.length, w = Math.max.apply(null, rows.map(r => r.length)), pad = o.outline ? 1 : 0;
  const c = document.createElement('canvas'); c.width = w + pad * 2; c.height = h + pad * 2; const x = c.getContext('2d');
  const set = (px, py, col) => { x.fillStyle = col; x.fillRect(px + pad, py + pad, 1, 1); };
  if (o.outline) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const ch = rows[j][i]; if (ch && ch !== '.' && ch !== ' ') for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const r = rows[j + dy] && rows[j + dy][i + dx]; if (!r || r === '.' || r === ' ') set(i + dx, j + dy, o.outline); } } }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const ch = rows[j][i]; if (ch && ch !== '.' && ch !== ' ' && pal[ch]) set(i, j, pal[ch]); }
  c.ox = pad; c.oy = pad; return c;
};
K.flip = function (c) { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return o; };
K.canvas = function (w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; if (fn) fn(x, c); return c; };
K.draw = function (c, x, y, o) { o = o || {}; const ctx = K.ctx; x = Math.round(x); y = Math.round(y);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.sx || o.sy) { ctx.drawImage(c, x, y, Math.round(c.width * (o.sx || 1)), Math.round(c.height * (o.sy || 1))); } else ctx.drawImage(c, x, y);
  if (o.alpha != null) ctx.globalAlpha = 1; };
K.shadow = function (cx, cy, rx, ry, a) { const ctx = K.ctx; ctx.fillStyle = 'rgba(40,20,30,' + (a == null ? 0.28 : a) + ')'; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 7); ctx.fill(); };
/* ---------- utilitaires ---------- */
let seed = 12345; K.seed = s => seed = s >>> 0;
K.rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
K.ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
K.pick = a => a[Math.floor(Math.random() * a.length)];
K.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
K.lerp = (a, b, t) => a + (b - a) * t;
K.fmt = function (n) { n = Math.floor(n); if (n < 1e4) return String(n); const u = ['', 'k', 'M', 'B', 'T', 'Qa', 'Qi']; let i = 0, v = n; while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; } return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + u[i]; };
K.hit = (px, py, x, y, w, h) => px >= x && px < x + w && py >= y && py < y + h;
K.lang = (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
K.tr = (fr, en) => K.lang === 'fr' ? fr : en;
/* ---------- panneaux et boutons ---------- */
K.pal = { ink: '#2b1a1a', wood: '#8a5a3a', woodD: '#5e3a26', woodL: '#b57c4e', cream: '#fff1d0', creamD: '#e8cf9c', green: '#6fae4a', greenD: '#3f7a35', red: '#d9573f', gold: '#f2b630', blue: '#5aa7c9', sky: '#9fd3e6' };
K.panel = function (x, y, w, h, o) { o = o || {}; const c = K.ctx, P = K.pal; if (K.dbg) K.dbg.p.push([x, y, w, h, 3]);
  c.fillStyle = P.ink; c.fillRect(x + 1, y, w - 2, h); c.fillRect(x, y + 1, w, h - 2);
  c.fillStyle = o.border || P.woodD; c.fillRect(x + 1, y + 1, w - 2, h - 2);
  c.fillStyle = o.fill || P.cream; c.fillRect(x + 3, y + 3, w - 6, h - 6);
  c.fillStyle = o.hi || 'rgba(255,255,255,.35)'; c.fillRect(x + 3, y + 3, w - 6, 1);
  c.fillStyle = o.lo || P.creamD; c.fillRect(x + 3, y + h - 4, w - 6, 1); };
K.buttons = [];
/* bouton immédiat : retourne true au clic. o:{color, disabled, icon, size} */
K.button = function (id, label, x, y, w, h, o) { o = o || {}; const c = K.ctx, P = K.pal, p = K.ptr; if (K.dbg) K.dbg.p.push([x, y, w, h, 2]);
  const over = K.hit(p.x, p.y, x, y, w, h) && !o.disabled, down = over && p.down;
  const col = o.disabled ? '#a89a86' : (o.color || P.green), dk = o.disabled ? '#7d7062' : (o.dark || P.greenD);
  const off = down ? 1 : 0;
  c.fillStyle = P.ink; c.fillRect(x + 1, y, w - 2, h); c.fillRect(x, y + 1, w, h - 2);
  c.fillStyle = dk; c.fillRect(x + 1, y + 1, w - 2, h - 2);
  c.fillStyle = over && !down ? '#ffffff22' : 'rgba(0,0,0,0)';
  c.fillStyle = col; c.fillRect(x + 2, y + 2 + off, w - 4, h - 5 - off);
  c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x + 2, y + 2 + off, w - 4, 1);
  if (over && !down) { c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + 2, y + 2, w - 4, h - 5); }
  const s = o.size || 16; K.text(label, x + w / 2, y + Math.round((h - s) / 2) + off, { size: s, align: 'c', color: o.disabled ? '#d8ccb8' : '#fff', shadow: dk });
  K.buttons.push({ id, x, y, w, h, disabled: !!o.disabled });
  if (K.ptr.clicked && over) { K.ptr.clicked = false; K.sfx.click(); return true; } return false; };
/* ---------- particules / textes flottants ---------- */
K.parts = [];
K.burst = function (x, y, n, o) { o = o || {}; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = (o.speed || 40) * (0.4 + Math.random()); K.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (o.up || 0), g: o.g == null ? 120 : o.g, life: o.life || 0.7, t: 0, col: K.pick(o.colors || ['#ffe36e', '#fff']), sz: o.size || 2 }); } };
K.float = function (str, x, y, color) { K.parts.push({ txt: str, x, y, vx: 0, vy: -22, g: 0, life: 1, t: 0, col: color || '#fff6e0' }); };
K.updateParts = function (dt) { for (let i = K.parts.length - 1; i >= 0; i--) { const p = K.parts[i]; p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.life) K.parts.splice(i, 1); } };
K.drawParts = function () { const c = K.ctx; for (const p of K.parts) { const a = 1 - p.t / p.life; if (p.txt) K.text(p.txt, p.x, p.y, { size: 16, align: 'c', color: p.col, outline: '#2b1a1a', alpha: Math.min(1, a * 2) }); else { c.globalAlpha = Math.min(1, a * 2); c.fillStyle = p.col; c.fillRect(Math.round(p.x), Math.round(p.y), p.sz, p.sz); c.globalAlpha = 1; } } };
/* ---------- canvas, échelle entière, entrées ---------- */
K.ptr = { x: -99, y: -99, down: false, pressed: false, released: false, clicked: false, wheel: 0 };
K.keys = {}; K.keyPressed = {};
K.init = function (o) {
  K.W = o.w || 480; K.H = o.h || 270; K.id = o.id || 'game'; K.title = o.title || 'Game';
  const cv = K.cv = document.getElementById('c') || document.body.appendChild(document.createElement('canvas'));
  cv.width = K.W; cv.height = K.H; K.ctx = cv.getContext('2d'); K.ctx.imageSmoothingEnabled = false;
  function fit() { const dpr = window.devicePixelRatio || 1; let s = Math.floor(Math.min(innerWidth * dpr / K.W, innerHeight * dpr / K.H)); if (s < 1) s = 1; K.S = s;
    cv.style.width = (K.W * s / dpr) + 'px'; cv.style.height = (K.H * s / dpr) + 'px'; cv.style.left = Math.floor((innerWidth - K.W * s / dpr) / 2) + 'px'; cv.style.top = Math.floor((innerHeight - K.H * s / dpr) / 2) + 'px'; K.dpr = dpr; }
  addEventListener('resize', fit); fit();
  const pos = e => { const r = cv.getBoundingClientRect(); K.ptr.x = (e.clientX - r.left) * K.W / r.width; K.ptr.y = (e.clientY - r.top) * K.H / r.height; };
  cv.addEventListener('pointerdown', e => { pos(e); K.ptr.down = true; K.ptr.pressed = true; K.ptr.clicked = true; K.sfx.unlock(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
  cv.addEventListener('pointermove', e => { pos(e); });
  cv.addEventListener('pointerup', e => { pos(e); K.ptr.down = false; K.ptr.released = true; });
  cv.addEventListener('pointercancel', () => { K.ptr.down = false; });
  cv.addEventListener('wheel', e => { K.ptr.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => { if (!K.keys[e.code]) K.keyPressed[e.code] = true; K.keys[e.code] = true; K.sfx.unlock(); if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); });
  addEventListener('keyup', e => { K.keys[e.code] = false; });
  addEventListener('blur', () => { K.keys = {}; K.ptr.down = false; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) K.pauseHook(true); else K.pauseHook(false); });
};
K.pauseHook = function (p) { K.paused = p; K.sfx.suspend(p); if (K.onPause) K.onPause(p); };
/* boucle : K.run(update(dt), render()) */
K.run = function (update, render) {
  let last = null;
  function frame(now) {
    if (last === null) last = now; let dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; K.t += dt; K.dt = dt;
    K.buttons.length = 0; if (K.dbg) { K.dbg.t.length = 0; K.dbg.p.length = 0; }
    if (!K.paused) { update(dt); K.updateParts(dt); }
    render(); K.drawParts(); K.adOverlay(); if (K.dbg) K.dbgCheck();
    K.ptr.pressed = false; K.ptr.released = false; K.ptr.clicked = false; K.ptr.wheel = 0; K.keyPressed = {};
    requestAnimationFrame(frame);
  }
  fontReady.then(() => requestAnimationFrame(frame));
};
/* debug débordement de texte : K.dbg = {t:[],p:[],found:{}} (activé par les tests) */
K.dbgCheck = function () { const d = K.dbg; for (const t of d.t) { const [str, x0, x1, y, size, pn] = t; let best = null;
    for (let i = 0; i < pn; i++) { const r = d.p[i], [x, yy, w, h] = r; if (x0 >= x && x0 < x + w - 4 && y + size * 0.3 >= yy && y + size * 0.6 < yy + h + 2) best = r; }
    let bad = null; if (best && x1 > best[0] + best[2] - best[4] + 1) bad = 'panel ' + [best[0] | 0, best[1] | 0, best[2] | 0, best[3] | 0].join(',') + ' dépasse de ' + Math.round(x1 - (best[0] + best[2])) + 'px';
    else if (x1 > K.W || x0 < 0) bad = 'hors écran';
    if (bad) { const k = str + '|' + bad.split(' dépasse')[0]; if (!d.found[k]) d.found[k] = { str, bad, x0, x1, y, size, fresh: 1 }; if (d.mark) { const c = K.ctx; c.strokeStyle = '#ff2030'; c.lineWidth = 1; c.strokeRect(Math.round(x0) - 1.5, Math.round(y) - 1.5, Math.round(x1 - x0) + 3, size * 0.8 + 3); if (best) { c.strokeStyle = '#2060ff'; c.strokeRect(best[0] + .5, best[1] + .5, best[2] - 1, best[3] - 1); } } } } };
/* ---------- audio : effets synthétisés + ambiance (jamais de musique) ---------- */
const A = K.sfx = {}; let ac = null, master = null, amb = null, muted = false;
A.unlock = function () { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ac.destination); if (A._ambPending) A.ambient(A._ambPending); } catch (_) {} } else if (ac.state === 'suspended' && !K.paused) ac.resume(); };
A.suspend = function (p) { if (!ac) return; if (p) ac.suspend(); else if (!muted) ac.resume(); };
A.setMuted = function (m) { muted = m; if (master) master.gain.value = m ? 0 : 0.8; };
A.isMuted = () => muted;
A.tone = function (f, d, o) { if (!ac || muted) return; o = o || {}; const t = ac.currentTime + (o.delay || 0), os = ac.createOscillator(), g = ac.createGain();
  os.type = o.type || 'square'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol || 0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  os.connect(g); g.connect(master); os.start(t); os.stop(t + d + 0.02); };
A.noise = function (d, o) { if (!ac || muted) return; o = o || {}; const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.value = o.f || 1200; const g = ac.createGain(); g.gain.value = o.vol || 0.15; s.connect(f); f.connect(g); g.connect(master); s.start(ac.currentTime + (o.delay || 0)); };
A.click = () => A.tone(660, 0.05, { vol: 0.07 });
A.pop = () => { A.tone(500, 0.08, { to: 900, vol: 0.1 }); };
A.coin = () => { A.tone(880, 0.07, { vol: 0.1 }); A.tone(1320, 0.12, { vol: 0.1, delay: 0.06 }); };
A.good = () => { [523, 659, 784, 1046].forEach((f, i) => A.tone(f, 0.12, { vol: 0.1, delay: i * 0.07, type: 'triangle' })); };
A.bad = () => { A.tone(220, 0.25, { to: 110, vol: 0.12, type: 'sawtooth' }); };
A.whoosh = () => A.noise(0.18, { f: 900, vol: 0.1 });
A.thud = () => { A.tone(120, 0.15, { to: 50, vol: 0.2, type: 'sine' }); A.noise(0.08, { f: 300, vol: 0.1, type: 'lowpass' }); };
A.splash = () => A.noise(0.3, { f: 1800, vol: 0.12 });
/* ambiance : 'wind' 'water' 'crickets' 'rain' 'cave' 'workshop' 'birds' 'night' */
A.ambient = function (kind) {
  A._ambPending = kind; if (!ac) return; if (amb) { try { amb.src.stop(); } catch (_) {} }
  const n = ac.sampleRate * 4, b = ac.createBuffer(1, n, ac.sampleRate), ch = b.getChannelData(0); let l = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = l * 0.97 + w * 0.03; ch[i] = l * 3; }
  const s = ac.createBufferSource(); s.buffer = b; s.loop = true; const f = ac.createBiquadFilter(); f.type = 'lowpass';
  const cfg = { wind: [500, 0.1], water: [1400, 0.09], rain: [3000, 0.07], cave: [250, 0.12], workshop: [350, 0.07], birds: [700, 0.05], crickets: [450, 0.04], night: [400, 0.06] }[kind] || [600, 0.06];
  f.frequency.value = cfg[0]; const g = ac.createGain(); g.gain.value = cfg[1]; s.connect(f); f.connect(g); g.connect(master); s.start();
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.15; lg.gain.value = cfg[0] * 0.3; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
  amb = { src: s }; clearInterval(A._amb2);
  if (kind === 'birds' || kind === 'crickets' || kind === 'night') A._amb2 = setInterval(() => { if (document.hidden || muted) return; if (kind === 'birds') { const f0 = 1800 + Math.random() * 1200; A.tone(f0, 0.08, { to: f0 * 1.3, vol: 0.025, type: 'sine' }); A.tone(f0 * 1.2, 0.08, { to: f0, vol: 0.025, type: 'sine', delay: 0.1 }); } else { for (let i = 0; i < 3; i++) A.tone(4200, 0.03, { vol: 0.012, type: 'sine', delay: i * 0.06 }); } }, kind === 'birds' ? 3500 : 1100);
};
/* ---------- sauvegarde ---------- */
K.save = function (data) { K.saveData = data; try { localStorage.setItem('pk_' + K.id, JSON.stringify(data)); } catch (_) {} P.save(JSON.stringify(data)); };
K.load = function () { try { const s = localStorage.getItem('pk_' + K.id); return s ? JSON.parse(s) : null; } catch (_) { return null; } };
K.autosave = function (getData, every) { setInterval(() => K.save(getData()), (every || 10) * 1000); addEventListener('pagehide', () => K.save(getData())); };
/* ---------- plateformes + pubs (récompensées au choix du joueur, interstitielles aux pauses) ---------- */
const P = K.platform = { name: 'web', ready: false, lastInter: Date.now() - 60000, adBusy: false };
const YT = typeof ytgame !== 'undefined' && ytgame.IN_PLAYABLES_ENV;
const GDOPT = {};
P.detect = function () { if (YT) P.name = 'youtube'; else if (window.CrazyGames && window.CrazyGames.SDK) P.name = 'crazygames'; else if (window.bridge && window.bridge.advertisement) P.name = 'playgama'; else if (window.gdsdk) P.name = 'gamedistribution'; return P.name; };
P.init = async function () { P.detect();
  try {
    if (P.name === 'crazygames') { await CrazyGames.SDK.init(); }
    else if (P.name === 'playgama') { await bridge.initialize(); }
    else if (P.name === 'youtube') { ytgame.game.firstFrameReady(); try { ytgame.system.onPause(() => K.pauseHook(true)); ytgame.system.onResume(() => K.pauseHook(false)); ytgame.system.onAudioEnabledChange(on => A.setMuted(!on)); A.setMuted(!ytgame.system.isAudioEnabled()); const l = ytgame.system.getLanguage(); if (l) K.lang = l.toLowerCase().startsWith('fr') ? 'fr' : 'en'; } catch (_) {} }
  } catch (e) { console.warn('SDK init', e); }
  P.ready = true; };
P.loadRemote = async function () { try {
    if (P.name === 'youtube') { const s = await ytgame.game.loadData(); return s ? JSON.parse(s) : null; }
    if (P.name === 'crazygames') { const s = CrazyGames.SDK.data.getItem('pk_' + K.id); return s ? JSON.parse(s) : null; }
    if (P.name === 'playgama') { const s = await bridge.storage.get('pk_' + K.id); return s ? JSON.parse(s) : null; }
  } catch (_) {} return null; };
P.save = function (s) { try {
    if (P.name === 'youtube') ytgame.game.saveData(s);
    else if (P.name === 'crazygames') CrazyGames.SDK.data.setItem('pk_' + K.id, s);
    else if (P.name === 'playgama') bridge.storage.set('pk_' + K.id, s);
  } catch (_) {} };
P.gameReady = function () { try { if (P.name === 'youtube') ytgame.game.gameReady(); } catch (_) {} };
P.gameplay = function (on) { try { if (P.name === 'crazygames') on ? CrazyGames.SDK.game.gameplayStart() : CrazyGames.SDK.game.gameplayStop(); } catch (_) {} };
P.score = function (v) { try { if (P.name === 'youtube') ytgame.engagement.sendScore({ value: Math.floor(v) }); } catch (_) {} };
/* Boot standard : K.start(async init) charge SDK + sauvegarde distante */
K.start = async function (initFn) { await P.init(); const remote = await P.loadRemote(); if (remote && (!K.load() || (remote.savedAt || 0) >= (K.load().savedAt || 0))) { try { localStorage.setItem('pk_' + K.id, JSON.stringify(remote)); } catch (_) {} } await initFn(); const l = document.getElementById('load'); if (l) l.hidden = true; P.gameReady(); };
/* Pub récompensée : K.ads.rewarded('id').then(ok => ...) à n'appeler QUE sur clic explicite du joueur. */
let fake = null;
function fakeAd(kind, secs) { return new Promise(res => { fake = { kind, left: secs, res }; K.paused = true; }); }
K.adOverlay = function () { if (!fake) return; const c = K.ctx; c.fillStyle = 'rgba(10,8,14,.92)'; c.fillRect(0, 0, K.W, K.H);
  K.text(K.tr('Pub simulée', 'Simulated ad') + ' (' + fake.kind + ')', K.W / 2, K.H / 2 - 24, { align: 'c', size: 16, color: '#fff' });
  K.text(String(Math.ceil(fake.left)), K.W / 2, K.H / 2, { align: 'c', size: 24, color: '#f2b630' });
  fake.left -= K.dt || 0.016; if (fake.left <= 0) { const r = fake.res; fake = null; K.paused = false; r(true); } };
K.ads = {
  busy: () => P.adBusy,
  rewarded: function (placement) {
    if (P.adBusy) return Promise.resolve(false); P.adBusy = true; A.suspend(true); P.gameplay(false);
    const done = ok => { P.adBusy = false; A.suspend(false); P.gameplay(true); return ok; };
    try {
      if (P.name === 'youtube') return Promise.resolve(ytgame.ads.requestRewardedAd(placement || 'reward')).then(() => done(true), () => done(false));
      if (P.name === 'crazygames') return new Promise(res => CrazyGames.SDK.ad.requestAd('rewarded', { adStarted: () => {}, adFinished: () => res(done(true)), adError: () => res(done(false)) }));
      if (P.name === 'playgama') return new Promise(res => { let ok = false; const h = st => { if (st === bridge.REWARDED_STATE.REWARDED) ok = true; if (st === bridge.REWARDED_STATE.CLOSED || st === bridge.REWARDED_STATE.FAILED) { bridge.advertisement.off(bridge.EVENT_NAME.REWARDED_STATE_CHANGED, h); res(done(ok)); } }; bridge.advertisement.on(bridge.EVENT_NAME.REWARDED_STATE_CHANGED, h); bridge.advertisement.showRewarded(); });
      if (P.name === 'gamedistribution') return gdsdk.showAd('rewarded').then(() => done(true), () => done(false));
    } catch (e) { return Promise.resolve(done(false)); }
    return fakeAd('rewarded', 3).then(() => done(true));
  },
  /* À appeler seulement aux vraies pauses (fin de partie, changement de niveau). Minimum 90 s entre deux. */
  interstitial: function () {
    if (P.adBusy || Date.now() - P.lastInter < 90000) return Promise.resolve(false); P.lastInter = Date.now(); P.adBusy = true; A.suspend(true); P.gameplay(false);
    const done = () => { P.adBusy = false; A.suspend(false); P.gameplay(true); return true; };
    try {
      if (P.name === 'youtube') return Promise.resolve(ytgame.ads.requestInterstitialAd()).then(done, done);
      if (P.name === 'crazygames') return new Promise(res => CrazyGames.SDK.ad.requestAd('midgame', { adStarted: () => {}, adFinished: () => res(done()), adError: () => res(done()) }));
      if (P.name === 'playgama') return new Promise(res => { const h = st => { if (st === bridge.INTERSTITIAL_STATE.CLOSED || st === bridge.INTERSTITIAL_STATE.FAILED) { bridge.advertisement.off(bridge.EVENT_NAME.INTERSTITIAL_STATE_CHANGED, h); res(done()); } }; bridge.advertisement.on(bridge.EVENT_NAME.INTERSTITIAL_STATE_CHANGED, h); bridge.advertisement.showInterstitial(); });
      if (P.name === 'gamedistribution') return gdsdk.showAd().then(done, done);
    } catch (e) { return Promise.resolve(done()); }
    return fakeAd('interstitial', 2).then(done);
  }
};
/* bouton audio standard (coin haut-droit) */
K.muteButton = function (x, y) { const m = A.isMuted(); if (K.button('mute', m ? 'x' : 'son', x, y, 26, 18, { color: '#8a7a68', dark: '#5a4a3a', size: 16 })) { A.setMuted(!m); } };
})();
