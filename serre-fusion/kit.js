/* PixelKit : mini-moteur partagé des jeux « cozy pixel ». Global K. Aucune dépendance. */
(function(){
'use strict';
const K = window.K = {};
const FONT_B64 = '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';
K.W = 480; K.H = 270; K.S = 1;
K.t = 0; K.dt = 0;
/* ---------- police : Jersey 15 (OFL, gras, chiffres nets) rastérisée 1 bit -> texte net à l'échelle entière. Tailles : 16 (normal), 24, 32 (titres). ---------- */
const fontFace = new FontFace('PixelKit', 'url(data:font/woff2;base64,' + FONT_B64 + ')');
document.fonts.add(fontFace);
const fontReady = fontFace.load();
const tcache = new Map();
const mctx = document.createElement('canvas').getContext('2d');
function glyphCanvas(str, size, outline) {
  const req = size; size = size === 16 ? 15 : size === 32 ? 30 : size === 24 ? 22 : size;
  const key = str + '|' + req + '|' + (outline ? 1 : 0);
  let c = tcache.get(key); if (c) return c;
  mctx.font = size + 'px PixelKit';
  const w = Math.ceil(mctx.measureText(str).width) + 4, h = Math.ceil(size * 1.4) + 4;
  const a = document.createElement('canvas'); a.width = w; a.height = h;
  const x = a.getContext('2d', { willReadFrequently: true });
  x.font = size + 'px PixelKit'; x.textBaseline = 'alphabetic'; x.fillStyle = '#000';
  x.fillText(str, 2, Math.round(size * 0.82) + 2);
  const d = x.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const on = p[i + 3] > 110; p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = on ? 255 : 0; }
  x.putImageData(d, 0, 0);
  c = { cv: a, w, h, tw: w - 4, base: Math.round(size * 0.82) + 2 };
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
  const py = (y | 0) - 2 - Math.round(size * 0.12);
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
