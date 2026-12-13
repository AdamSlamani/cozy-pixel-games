// Honey Hollow (web edition)
// Cozy pixel-art bee farm feeding an underground honey factory.
// Loop: plant flowers -> bees gather nectar -> hives drop combs -> send combs down the hopper ->
// conveyor machines turn them into jars, labels, gift boxes -> sell -> automate -> win the Blue Ribbon.
// No music: meadow ambience + synthesized sound effects only. No paid random rewards.
(() => {
'use strict';

// ======================= SDK wrapper =======================
const KEY = 'honey-hollow-v1';
const REAL = typeof ytgame !== 'undefined' && ytgame.IN_PLAYABLES_ENV;
const SDK = (() => {
  if (REAL) return {
    real: true,
    firstFrameReady: () => ytgame.game.firstFrameReady(),
    gameReady: () => ytgame.game.gameReady(),
    loadData: () => ytgame.game.loadData(),
    saveData: s => ytgame.game.saveData(s),
    sendScore: v => ytgame.engagement.sendScore({ value: Math.floor(v) }),
    lang: () => ytgame.system.getLanguage(),
    audioOn: () => ytgame.system.isAudioEnabled(),
    onAudio: cb => ytgame.system.onAudioEnabledChange(cb),
    onPause: cb => ytgame.system.onPause(cb),
    onResume: cb => ytgame.system.onResume(cb),
    interstitial: () => ytgame.ads.requestInterstitialAd(),
    rewarded: id => ytgame.ads.requestRewardedAd(id),
  };
  const fakeAd = (label, secs) => new Promise(res => {
    const el = document.getElementById('fakead');
    if (!el) return res();
    el.querySelector('b').textContent = label;
    el.hidden = false;
    let s = secs; const t = el.querySelector('i'); t.textContent = s;
    const iv = setInterval(() => { s--; t.textContent = s; if (s <= 0) { clearInterval(iv); el.hidden = true; res(); } }, 1000);
  });
  return {
    real: false,
    firstFrameReady() {}, gameReady() {},
    loadData: async () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } },
    saveData: async s => { try { localStorage.setItem(KEY, s); } catch (e) {} },
    sendScore: async () => {},
    lang: async () => navigator.language || 'en',
    audioOn: () => true, onAudio() {}, onPause() {}, onResume() {},
    interstitial: () => fakeAd('Interstitial', 2),
    rewarded: () => fakeAd('Rewarded', 3).then(() => true),
  };
})();

// ======================= Text =======================
const TX = {
  en: {
    play: 'Play', cont: 'Continue', newg: 'New farm', sub: 'Bee farm · Honey factory', time: 'Time', season: 'Season',
    farm: 'Farm', help: 'Help', mach: 'Machines', style: 'Style', max: 'Max', sell: 'Sell', perS: '/s',
    granny: 'Granny Wren', claim: 'Claim', done: 'Quest done!', equip: 'Equip', equipped: 'Equipped', locked: 'Locked',
    needs: 'Needs', adx2: 'Ad: ×2', golden: 'Golden hour ×2', rain: 'Spring rain! Flowers regrow', rush: 'Fair rush! Prices ×2', rushT: 'Rush!',
    rushEnd: 'Rush over:', sold: 'sold', raccoon: 'Raccoon! Tap it', shoo: 'Shooed!', stole: 'It stole', full: 'Full',
    gift: 'Daily gift', giftT: 'Golden hour 60 s', ok: 'OK!', win: 'Blue Ribbon won!', best: 'Best times', again: 'New season',
    keep: 'Keep playing', jelly: 'Royal jelly: +20% value per season', soon: 'Coming soon: winter hives + bee pals',
    noAd: 'No ad right now', hopper: 'Hopper', tapFlower: 'Tap the bed to plant', scoop: 'Tap or swipe the combs',
    medal: ['', 'Bronze', 'Silver', 'Gold'], wait: 'Wait', reset: 'Start over?', resetT: 'Your farm will be erased.', yes: 'Yes', no: 'No', settings: 'Sound',
    allDone: 'All quests done!', golden2: 'Golden bee!', paint: 'Hive paint',
  },
  fr: {
    play: 'Jouer', cont: 'Continuer', newg: 'Nouvelle ferme', sub: 'Ferme d’abeilles · Usine à miel', time: 'Temps', season: 'Saison',
    farm: 'Ferme', help: 'Aides', mach: 'Usine', style: 'Style', max: 'Max', sell: 'Vendre', perS: '/s',
    granny: 'Mamie Wren', claim: 'Prendre', done: 'Quête finie !', equip: 'Choisir', equipped: 'Choisie', locked: 'Bloquée',
    needs: 'Il faut', adx2: 'Pub : ×2', golden: 'Heure dorée ×2', rain: 'Pluie de printemps ! Les fleurs repoussent', rush: 'Ruée de la foire ! Prix ×2', rushT: 'Ruée !',
    rushEnd: 'Fin de la ruée :', sold: 'vendus', raccoon: 'Un raton ! Tape-le', shoo: 'Chassé !', stole: 'Il a volé', full: 'Plein',
    gift: 'Cadeau du jour', giftT: 'Heure dorée 60 s', ok: 'OK !', win: 'Ruban bleu gagné !', best: 'Meilleurs temps', again: 'Nouvelle saison',
    keep: 'Continuer', jelly: 'Gelée royale : +20 % de valeur par saison', soon: 'Bientôt : ruches d’hiver et compagnons',
    noAd: 'Pas de pub pour le moment', hopper: 'Trémie', tapFlower: 'Tape le potager pour planter', scoop: 'Tape ou balaie les rayons',
    medal: ['', 'Bronze', 'Argent', 'Or'], wait: 'Attends', reset: 'Tout recommencer ?', resetT: 'Ta ferme sera effacée.', yes: 'Oui', no: 'Non', settings: 'Son',
    allDone: 'Toutes les quêtes sont finies !', golden2: 'Abeille dorée !', paint: 'Peinture de ruche',
  },
};
let LG = 'en', L = TX.en;
const tr = o => (typeof o === 'string' ? o : (o[LG] || o.en));

// ======================= Palette =======================
const C = {
  ol: '#2a1a24', sky1: '#6fc3fb', sky2: '#8fd2ff', sky3: '#b3e3ff', sky4: '#d8f2ff',
  cloud: '#ffffff', cloudS: '#d2e9f8', mt1: '#86a9d4', mt2: '#a2c0e3', mtS: '#eef6fd',
  hill1: '#56b35a', hill2: '#449b4c', tree1: '#2c7a3d', tree2: '#3c9447', tree3: '#58b55a',
  g1: '#7fd34f', g2: '#6cc244', g3: '#5bb03c', g4: '#9be268', gd: '#479a36',
  d1: '#9b6640', d2: '#7f5033', d3: '#643d28', d4: '#4a2c20', d5: '#c08a58', d6: '#b07848',
  st1: '#8f8c9c', st2: '#6c6a7c', st3: '#b3b0c0',
  w1: '#c98a4b', w2: '#a86c38', w3: '#7f4f2a', w4: '#e5ad6a', w5: '#5e3820',
  wall1: '#5d3c2e', wall2: '#462b22', wall3: '#6d4836', wall4: '#7a5340',
  hon1: '#ffd866', hon2: '#ffb627', hon3: '#f08c1a', hon4: '#c9650e',
  m1: '#dfe6ef', m2: '#aab6c6', m3: '#7b889c', m4: '#56627a',
  belt1: '#3d3549', belt2: '#2b2536', belt3: '#514862', chev: '#ffc53a',
  cream: '#fbecc5', cream2: '#f0d9a6', cream3: '#d6b77c', txt: '#3a2418', txt2: '#8a5c3a',
  red: '#e0574a', redD: '#a83a33', grn: '#5fc54c', grnD: '#3c8f33', blue: '#4aa3f0', blueD: '#2f6fb8',
  white: '#ffffff', dark: '#1d1219',
};
const PAINTS = [
  { k: 'classic', n: { en: 'Classic', fr: 'Classique' }, c: ['#f2d48a', '#fcebbb', '#cfa455', '#b88d3f'], how: { en: 'Free', fr: 'Gratuite' } },
  { k: 'mint', n: { en: 'Mint', fr: 'Menthe' }, c: ['#8fe0c0', '#c8f5e2', '#55b993', '#3f9a78'], how: { en: 'Quest 6', fr: 'Quête 6' } },
  { k: 'rose', n: { en: 'Rose', fr: 'Rose' }, c: ['#ff9fb6', '#ffd3de', '#de6c8b', '#c25374'], how: { en: 'Quest 10', fr: 'Quête 10' } },
  { k: 'sky', n: { en: 'Sky', fr: 'Ciel' }, c: ['#8ec9ff', '#cbe7ff', '#5a9ce0', '#447fc2'], how: { en: 'Quest 15', fr: 'Quête 15' } },
  { k: 'night', n: { en: 'Night', fr: 'Nuit' }, c: ['#666bb0', '#9599da', '#44477e', '#33356a'], how: { en: 'Silver in a rush', fr: 'Argent à une ruée' } },
  { k: 'gold', n: { en: 'Gold', fr: 'Or' }, c: ['#ffd23f', '#fff1a8', '#dda100', '#b88400'], how: { en: 'Blue Ribbon', fr: 'Ruban bleu' } },
];

// ======================= Pixel helpers =======================
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function spr(w, h, draw) {
  const c = mkc(w, h), x = c.getContext('2d');
  const g = {
    x, w, h,
    p(a, b, col) { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), 1, 1); },
    r(a, b, ww, hh, col) { x.fillStyle = col; x.fillRect(a, b, ww, hh); },
    e(cx, cy, rx, ry, col) {
      x.fillStyle = col; const ax = rx + 0.5, ay = ry + 0.5;
      for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++)
        if ((xx * xx) / (ax * ax) + (yy * yy) / (ay * ay) <= 1) x.fillRect(Math.round(cx + xx), Math.round(cy + yy), 1, 1);
    },
    l(x0, y0, x1, y1, col) {
      x.fillStyle = col; let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1, er = dx + dy;
      for (;;) { x.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * er; if (e2 >= dy) { er += dy; x0 += sx; } if (e2 <= dx) { er += dx; y0 += sy; } }
    },
    clr(a, b) { x.clearRect(a, b, 1, 1); },
  };
  draw(g);
  return c;
}
function outline(src, col = C.ol, diag = false) {
  const w = src.width + 2, h = src.height + 2, c = mkc(w, h), x = c.getContext('2d');
  x.drawImage(src, 1, 1);
  const d = x.getImageData(0, 0, w, h), a = d.data, o = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) o[i] = a[i * 4 + 3] > 40 ? 1 : 0;
  const [r, gg, b] = hex(col);
  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
    const i = y * w + xx; if (o[i]) continue;
    const n = (xx > 0 && o[i - 1]) || (xx < w - 1 && o[i + 1]) || (y > 0 && o[i - w]) || (y < h - 1 && o[i + w]) ||
      (diag && ((xx > 0 && y > 0 && o[i - w - 1]) || (xx < w - 1 && y > 0 && o[i - w + 1]) || (xx > 0 && y < h - 1 && o[i + w - 1]) || (xx < w - 1 && y < h - 1 && o[i + w + 1])));
    if (n) { a[i * 4] = r; a[i * 4 + 1] = gg; a[i * 4 + 2] = b; a[i * 4 + 3] = 255; }
  }
  x.putImageData(d, 0, 0);
  return c;
}
function flip(src) { const c = mkc(src.width, src.height), x = c.getContext('2d'); x.translate(src.width, 0); x.scale(-1, 1); x.drawImage(src, 0, 0); return c; }
function tint(src, col, alpha = 1) { const c = mkc(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = alpha; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; }
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ======================= Pixel font (Galmuri11 Bold, OFL) =======================
// Galmuri11 Bold by Minseo Lee, SIL Open Font License 1.1 (latin + French subset).
// Rendered ONLY at its native 12 px, thresholded to 1-bit, cached, then blitted at integer scales.
const FONT_B64 = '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';
const FONT_NAME = 'HHGalmuri11B', FPX = 12, CAP = 11, F_BASE = 15, F_H = 19, F_TOP = F_BASE - CAP; // image rows: cap top at F_TOP
let fontReady = false;
async function loadFont() {
  try {
    const ff = new FontFace(FONT_NAME, 'url(data:font/woff2;base64,' + FONT_B64 + ')');
    await ff.load(); document.fonts.add(ff); await document.fonts.ready; fontReady = true;
  } catch (e) { fontReady = false; }
}
const fctx = mkc(4, 4).getContext('2d');
const wcache = new Map(), tcache = new Map();
const fontCss = () => FPX + 'px ' + (fontReady ? '"' + FONT_NAME + '"' : 'monospace');
function textW(s, sc = 1) {
  s = String(s); if (!s) return 0;
  let w = wcache.get(s);
  if (w === undefined) { if (wcache.size > 3000) wcache.clear(); fctx.font = fontCss(); w = Math.round(fctx.measureText(s).width); wcache.set(s, w); }
  return w * sc;
}
// 1-bit glyph strip: cap top at row F_TOP, baseline at row F_BASE; 1 px margin left/right
function textImg(s, col, oc) {
  const key = s + '|' + col + '|' + oc;
  let c = tcache.get(key); if (c) return c;
  if (tcache.size > 900) tcache.clear();
  const w = textW(s) + 2;
  c = mkc(w, F_H); const x = c.getContext('2d');
  x.font = fontCss(); x.textBaseline = 'alphabetic'; x.fillStyle = '#ffffff'; x.fillText(s, 1, F_BASE);
  const d = x.getImageData(0, 0, w, F_H), a = d.data, [r, g, b] = hex(col);
  for (let i = 0; i < a.length; i += 4) { if (a[i + 3] > 110) { a[i] = r; a[i + 1] = g; a[i + 2] = b; a[i + 3] = 255; } else a[i + 3] = 0; }
  x.putImageData(d, 0, 0);
  if (oc) c = outline(c, oc, true);
  tcache.set(key, c);
  return c;
}
// draws text with its cap-top at y (accents rise 3 px above, descenders drop 2-3 px below the baseline)
function text(ctx, s, x, y, col = C.white, opt = {}) {
  s = String(s); if (!s) return 0;
  const sc = opt.s || 1, oc = opt.o === undefined ? C.ol : opt.o;
  const w = textW(s, sc); x = Math.round(x); y = Math.round(y);
  let dx = x; if (opt.a === 'c') dx = x - Math.round(w / 2); else if (opt.a === 'r') dx = x - w;
  if (sc > 1) {
    const main = textImg(s, col, null), iw = main.width * sc, ih = main.height * sc, ox = dx - sc, ty = y - F_TOP * sc;
    if (oc) {
      const dk = textImg(s, oc, null);
      ctx.drawImage(textImg(s, opt.shc || '#5a2e1a', null), ox, ty + Math.max(1, sc >> 1) + 1, iw, ih);
      for (const [ax, ay] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) ctx.drawImage(dk, ox + ax, ty + ay, iw, ih);
    }
    ctx.drawImage(main, ox, ty, iw, ih);
    if (opt.hi) { ctx.save(); ctx.beginPath(); ctx.rect(ox, y, iw, 2 * sc); ctx.clip(); ctx.drawImage(textImg(s, opt.hi, null), ox, ty, iw, ih); ctx.restore(); }
    return w;
  }
  const img = textImg(s, col, oc), pad = oc ? 1 : 0;
  if (opt.sh) { ctx.globalAlpha = 0.35; ctx.drawImage(textImg(s, '#000000', null), dx - 1, y - F_TOP + 1); ctx.globalAlpha = 1; }
  ctx.drawImage(img, dx - 1 - pad, y - F_TOP - pad);
  return w;
}
// word wrap; French spaces before ! ? : ; » and after « are kept unbreakable
function wrap(s, maxW) {
  const words = String(s).replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (textW(t) > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
// shortens a string with an ellipsis until it fits
function fit(s, maxW) {
  s = String(s); if (textW(s) <= maxW) return s;
  while (s.length > 1 && textW(s + '…') > maxW) s = s.slice(0, -1).trimEnd();
  return s + '…';
}
function fmt(n) {
  n = Math.floor(n);
  if (n < 1000) return '' + n;
  const u = ['k', 'M', 'B', 'T']; let i = -1;
  while (n >= 1000 && i < 3) { n /= 1000; i++; }
  return (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)) + u[i];
}
const clock = t => { t = Math.floor(t); const m = Math.floor(t / 60), s = t % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; };

// ======================= Sprites =======================
const SP = {};
function buildSprites() {
  // --- bees ---
  const bee = (frame, type) => {
    const gold = type === 1;
    const Y = gold ? '#fff09a' : C.hon1, Y2 = gold ? '#f7c21b' : C.hon2, K = gold ? '#9a6a00' : '#3b2a24';
    return outline(spr(11, 8, g => {
      if (frame === 1) { g.r(2, 2, 3, 1, '#cbe9fb'); g.r(5, 2, 3, 1, '#b9def5'); }
      g.e(5, 4, 3, 2, Y);
      g.r(3, 6, 5, 1, Y2); g.p(2, 5, Y2);
      for (let y = 2; y <= 6; y++) { g.p(4, y, K); g.p(6, y, K); }
      g.p(3, 3, '#fff8d8');
      g.e(8, 4, 1, 1, K);
      g.p(9, 3, '#ffffff');
      g.p(1, 4, K);
      if (frame === 0) { g.e(4, 1, 1, 1, '#eef9ff'); g.e(6, 1, 1, 1, '#cfeafa'); g.p(4, 0, '#ffffff'); }
      if (type === 2) { g.r(7, 2, 3, 1, C.blue); g.p(10, 3, C.blue); g.p(7, 1, C.blueD); g.p(8, 1, C.blue); }
    }), gold ? '#6a4400' : C.ol);
  };
  SP.bee = [bee(0, 0), bee(1, 0)]; SP.beeL = SP.bee.map(flip);
  SP.gbee = [bee(0, 1), bee(1, 1)]; SP.gbeeL = SP.gbee.map(flip);
  SP.cbee = [bee(0, 2), bee(1, 2)]; SP.cbeeL = SP.cbee.map(flip);

  // --- hives ---
  SP.hive = PAINTS.map(p => {
    const [M, Lt, D, D2] = p.c;
    return outline(spr(18, 24, g => {
      g.r(2, 23, 2, 1, C.w5); g.r(14, 23, 2, 1, C.w5);
      g.r(0, 22, 18, 1, C.w2); g.r(3, 21, 12, 1, C.w4);
      for (let b = 0; b < 3; b++) {
        const y = 3 + b * 6;
        g.r(1, y, 16, 5, M); g.r(1, y, 16, 1, Lt); g.r(1, y, 1, 5, Lt); g.r(16, y, 1, 5, D); g.r(2, y + 4, 15, 1, D);
        g.r(7, y + 2, 4, 1, D2); g.p(7, y + 1, D); g.p(10, y + 1, D);
        g.r(1, y + 5, 16, 1, D2);
      }
      g.r(1, 20, 16, 1, D2); g.r(5, 20, 8, 1, '#1b1220');
      g.r(0, 0, 18, 3, C.m2); g.r(0, 0, 18, 1, C.m1); g.r(1, 2, 16, 1, C.m3); g.p(0, 2, C.m3); g.p(17, 2, C.m3);
      g.p(3, 1, C.m1); g.p(14, 1, C.m1);
    }));
  });

  // --- flowers ---
  const FK = [
    { p: '#ffd23f', s: '#f0a020', c: '#7a4a22', t: 'sun' },
    { p: '#ffffff', s: '#dfe3ef', c: '#ffc933', t: 'round' },
    { p: '#ff5d73', s: '#d63a55', c: '#ffd866', t: 'tulip' },
    { p: '#b892ff', s: '#8a62d9', c: '#b892ff', t: 'spike' },
    { p: '#64b4ff', s: '#3b80d9', c: '#ffffff', t: 'round' },
    { p: '#ff9ad5', s: '#e06aae', c: '#fff1a8', t: 'round' },
  ];
  SP.fk = FK;
  const STEM = '#3f9a3a', LEAF = '#62c447', LEAF2 = '#4aa83a';
  const flower = (k, st) => outline(spr(11, 15, g => {
    const F = FK[k];
    const mound = () => { g.r(2, 13, 7, 2, C.d2); g.r(3, 12, 5, 1, C.d1); g.p(4, 12, C.d5); };
    if (st === 0) { mound(); g.p(5, 11, '#e8d29a'); return; }
    if (st === 1) { mound(); g.r(5, 9, 1, 3, STEM); g.p(4, 9, LEAF); g.p(3, 8, LEAF); g.p(6, 10, LEAF); g.p(7, 9, LEAF); return; }
    if (st === 4) {
      g.r(5, 10, 1, 4, '#8a8a3a'); g.p(6, 9, '#8a8a3a'); g.p(7, 8, '#8a8a3a');
      g.p(4, 12, '#9a9a48'); g.p(3, 13, '#9a9a48'); g.p(6, 12, '#9a9a48');
      g.e(8, 9, 1, 1, '#a88454'); g.p(9, 10, '#8c6a40'); g.p(7, 11, '#8c6a40'); g.p(8, 9, '#6e5030');
      return;
    }
    g.r(5, 6, 1, 8, STEM);
    g.p(4, 11, LEAF); g.p(3, 10, LEAF); g.p(2, 10, LEAF2); g.p(6, 12, LEAF); g.p(7, 11, LEAF); g.p(8, 11, LEAF2);
    if (st === 2) { g.e(5, 5, 1, 2, '#4caf50'); g.p(5, 3, F.p); g.p(4, 4, F.s); return; }
    if (F.t === 'round' || F.t === 'sun') {
      const n = F.t === 'sun' ? 8 : 6, rad = F.t === 'sun' ? 3 : 2.6;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2; g.e(5 + Math.round(Math.cos(a) * rad), 4 + Math.round(Math.sin(a) * rad * 0.85), 1, 1, i >= n / 2 - 1 && i <= n - 2 ? F.s : F.p); }
      g.e(5, 4, F.t === 'sun' ? 2 : 1, F.t === 'sun' ? 1 : 1, F.c);
      if (F.t === 'sun') { g.p(4, 4, '#5a3418'); g.p(6, 3, '#5a3418'); } else g.p(4, 3, '#ffffff');
    } else if (F.t === 'tulip') {
      g.r(3, 2, 5, 5, F.p); g.r(6, 2, 2, 5, F.s); g.p(3, 1, F.p); g.p(5, 1, F.p); g.p(7, 1, F.s); g.r(4, 6, 3, 1, F.s); g.p(4, 3, '#ffb3bf'); g.clr(3, 6); g.clr(7, 6);
    } else {
      g.r(5, 1, 1, 6, STEM);
      for (let y = 1; y <= 7; y++) { if (y % 2) { g.p(4, y, F.p); g.p(6, y, F.s); } else g.p(5, y, F.p); }
      g.p(5, 0, F.p);
    }
  }));
  SP.fl = FK.map((_, k) => [0, 1, 2, 3, 4].map(st => flower(k, st)));

  // --- items: comb, jar, labeled jar, gift box, royal box ---
  SP.item = [
    outline(spr(7, 6, g => {
      const rows = ['..XXX..', '.XXXXX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..'];
      rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') g.p(x, y, C.hon2); }));
      g.p(2, 2, C.hon3); g.p(4, 2, C.hon3); g.p(3, 3, C.hon3); g.p(5, 3, C.hon3); g.p(2, 4, C.hon3); g.p(4, 4, C.hon3);
      g.p(2, 1, C.hon1); g.p(3, 0, C.hon1); g.p(1, 2, C.hon1);
    })),
    outline(spr(6, 8, g => {
      g.r(1, 0, 4, 2, C.w2); g.r(1, 0, 4, 1, C.w4);
      g.r(0, 2, 6, 6, '#e9f6ff'); g.r(0, 3, 6, 5, C.hon2); g.r(4, 3, 2, 5, C.hon3); g.r(1, 3, 1, 3, C.hon1); g.p(1, 2, '#ffffff');
    })),
    outline(spr(6, 8, g => {
      g.r(1, 0, 4, 2, C.red); g.r(1, 0, 4, 1, '#ff8a7e');
      g.r(0, 2, 6, 6, '#e9f6ff'); g.r(0, 3, 6, 5, C.hon2); g.r(4, 3, 2, 5, C.hon3); g.r(1, 3, 1, 1, C.hon1);
      g.r(0, 4, 6, 3, C.cream); g.r(2, 5, 2, 1, C.red); g.r(5, 4, 1, 3, C.cream2);
    })),
    outline(spr(8, 8, g => {
      g.r(0, 2, 8, 6, '#ff7a96'); g.r(0, 2, 8, 1, '#ffb0c2'); g.r(6, 3, 2, 5, '#d9506f');
      g.r(3, 2, 2, 6, C.hon1); g.r(0, 4, 8, 1, C.hon1);
      g.p(2, 0, C.hon1); g.p(2, 1, C.hon2); g.p(5, 0, C.hon1); g.p(5, 1, C.hon2); g.p(3, 1, C.hon2); g.p(4, 1, C.hon2);
    })),
    outline(spr(8, 8, g => {
      g.r(0, 2, 8, 6, '#ffd23f'); g.r(0, 2, 8, 1, '#fff1a8'); g.r(6, 3, 2, 5, '#dda100');
      g.r(3, 2, 2, 6, '#8a4fd6'); g.r(0, 4, 8, 1, '#8a4fd6');
      g.p(2, 0, '#b07cff'); g.p(2, 1, '#8a4fd6'); g.p(5, 0, '#b07cff'); g.p(5, 1, '#8a4fd6'); g.p(3, 1, '#8a4fd6'); g.p(4, 1, '#8a4fd6');
      g.p(1, 3, '#ffffff');
    })),
  ];

  // --- machines (2 frames each) ---
  const machine = (type, f) => outline(spr(28, 27, g => {
    const pal = [
      [C.m2, C.m1, C.m3, C.m4],
      ['#3fb6a8', '#77dccf', '#2b867c', '#1f625b'],
      ['#ef6b7e', '#ff9fae', '#c2465c', '#8f3043'],
      ['#7f55cc', '#a885ee', '#5c3a9e', '#432a75'],
    ][type];
    const [M, Lt, D, D2] = pal;
    // body
    g.r(2, 8, 24, 17, M); g.r(2, 8, 24, 1, Lt); g.r(2, 8, 1, 17, Lt); g.r(25, 8, 1, 17, D); g.r(3, 24, 23, 1, D);
    // feet
    g.r(2, 25, 4, 2, D2); g.r(22, 25, 4, 2, D2);
    // belt opening
    g.r(8, 16, 12, 11, '#1b1220'); g.r(9, 15, 10, 1, '#1b1220'); g.r(8, 16, 12, 1, '#2d2030');
    g.r(7, 15, 1, 12, D); g.r(20, 15, 1, 12, D); g.r(9, 14, 10, 1, D);
    // rivets
    g.p(4, 10, Lt); g.p(23, 10, D); g.p(4, 22, D); g.p(23, 22, D);
    if (type === 0) { // extractor: drum + crank + gauge
      g.e(13, 5, 8, 4, C.m1); g.e(13, 6, 8, 3, C.m2); g.r(5, 6, 17, 3, C.m2); g.r(5, 8, 17, 1, C.m3);
      g.e(13, 4, 6, 2, C.m3); g.e(13, 4, 4, 1, C.hon2); g.p(11, 4, C.hon1);
      g.r(3, 11, 22, 2, C.hon2); g.r(3, 11, 22, 1, C.hon1);
      g.e(5, 18, 2, 2, C.white); g.p(5, 18, C.ol); if (f) g.p(6, 17, C.red); else g.p(4, 17, C.red);
      g.r(26, 9, 1, 4, C.m4);
      if (f) { g.r(26, 13, 1, 1, C.m4); } else { g.r(26, 6, 1, 3, C.m4); g.p(27, 6, C.red); }
      g.e(22, 18, 1, 2, C.hon2); g.p(22, 17, C.hon1);
    } else if (type === 1) { // labeler: label roll + stamp arm
      g.e(9, 4, 4, 4, C.cream); g.e(9, 4, 2, 2, C.cream2); g.p(9, 4, C.ol); if (f) { g.p(9, 2, C.red); } else { g.p(11, 4, C.red); }
      g.r(18, 1, 6, 3, D); g.r(18, 1, 6, 1, Lt); g.r(20, 4, 2, f ? 6 : 3, C.m3); g.r(19, f ? 10 : 7, 4, 1, C.red);
      g.r(3, 11, 22, 2, C.cream); g.r(4, 11, 3, 1, C.red); g.r(12, 11, 3, 1, C.red); g.r(20, 11, 3, 1, C.red);
      g.r(4, 18, 2, 3, C.cream); g.r(22, 18, 2, 3, Lt);
    } else if (type === 2) { // gift packer: box stack + ribbon spool
      g.r(4, 2, 10, 3, C.cream); g.r(4, 2, 10, 1, '#fff6dc'); g.r(5, 5, 9, 3, C.cream2); g.r(5, 5, 9, 1, C.cream);
      g.e(20, 4, 3, 3, C.hon2); g.e(20, 4, 1, 1, C.hon4); if (f) g.p(23, 1, C.hon1); else g.p(17, 7, C.hon1);
      g.r(3, 11, 22, 2, C.hon1); g.r(13, 9, 2, 6, C.hon1);
      g.p(4, 19, C.hon1); g.p(5, 18, C.hon1); g.p(5, 20, C.hon1); g.p(23, 19, C.hon1);
    } else { // royal seal: gold press + crown
      g.r(10, 0, 8, 2, '#ffd23f'); g.r(10, 0, 8, 1, '#fff1a8'); g.r(13, 2, 2, f ? 7 : 4, C.m3);
      g.r(4, 4, 6, 4, D); g.r(18, 4, 6, 4, D); g.r(4, 4, 6, 1, Lt); g.r(18, 4, 6, 1, Lt);
      g.r(3, 11, 22, 2, '#ffd23f'); g.r(3, 11, 22, 1, '#fff1a8');
      g.r(11, 17, 1, 2, '#ffd23f'); g.r(14, 16, 1, 3, '#ffd23f'); g.r(17, 17, 1, 2, '#ffd23f');
      g.r(4, 18, 3, 2, '#ffd23f'); g.r(22, 18, 2, 2, '#ffd23f');
    }
  }));
  SP.mach = [0, 1, 2, 3].map(t => [machine(t, 0), machine(t, 1)]);

  // --- hopper (meadow funnel) ---
  SP.hopper = outline(spr(24, 13, g => {
    for (let y = 2; y < 13; y++) {
      const ins = Math.round((y - 2) * 0.75); g.r(ins, y, 24 - ins * 2, 1, C.w1);
      for (let x = ins + 3; x < 24 - ins; x += 5) g.p(x, y, C.w2);
      g.p(ins, y, C.w4); g.p(23 - ins, y, C.w3);
    }
    g.r(0, 0, 24, 2, C.w4); g.r(0, 1, 24, 1, C.w2); g.r(2, 2, 20, 2, '#3a2218'); g.r(3, 2, 18, 1, '#24140f');
    g.p(2, 0, C.m2); g.p(21, 0, C.m2);
  }));

  // --- market bin ---
  SP.binBack = spr(38, 18, g => { g.r(1, 2, 36, 16, '#3a2218'); g.r(1, 2, 36, 2, '#2a170f'); for (let x = 5; x < 36; x += 8) g.r(x, 4, 1, 8, '#4a2c20'); });
  SP.binFront = outline(spr(38, 10, g => {
    g.r(0, 0, 38, 10, C.w1); g.r(0, 0, 38, 1, C.w4); g.r(0, 4, 38, 1, C.w2); g.r(0, 9, 38, 1, C.w3);
    g.r(0, 0, 3, 10, C.w3); g.r(35, 0, 3, 10, C.w3); g.r(0, 0, 3, 1, C.w2);
    for (let x = 8; x < 34; x += 9) { g.p(x, 2, C.w3); g.p(x, 7, C.w3); }
  }));
  SP.bell = outline(spr(7, 7, g => { g.e(3, 3, 2, 2, C.hon1); g.r(1, 4, 5, 1, C.hon2); g.r(0, 5, 7, 1, C.hon3); g.p(3, 0, C.hon3); g.p(3, 6, C.ol); g.p(2, 2, '#fff6c8'); }));

  // --- cart ---
  SP.cart = outline(spr(22, 12, g => {
    g.r(1, 2, 20, 6, C.m3); g.r(0, 1, 22, 2, C.m1); g.r(1, 3, 20, 1, C.m2); g.r(19, 3, 2, 5, C.m4);
    g.p(4, 5, C.m1); g.p(10, 5, C.m1); g.p(16, 5, C.m1);
    g.e(5, 9, 2, 2, '#2a2a33'); g.e(16, 9, 2, 2, '#2a2a33'); g.p(5, 9, C.m1); g.p(16, 9, C.m1);
  }));

  // --- raccoon ---
  const racc = f => outline(spr(17, 11, g => {
    const B = '#8f8c9c', B2 = '#b9b6c6', K = '#2f2a38';
    for (let i = 0; i < 5; i++) g.p(i, 3 - (i > 2 ? 1 : 0) + (f && i < 2 ? 1 : 0), i % 2 ? K : B), g.p(i, 4 - (i > 2 ? 1 : 0) + (f && i < 2 ? 1 : 0), i % 2 ? K : B2);
    g.e(8, 6, 4, 2, B); g.r(5, 8, 6, 1, B2);
    g.e(13, 4, 2, 2, B); g.r(12, 3, 4, 1, K); g.p(14, 3, '#ffffff'); g.p(16, 5, K); g.r(14, 6, 2, 1, B2);
    g.p(12, 1, B); g.p(15, 1, B); g.p(12, 2, K);
    if (f) { g.r(5, 9, 1, 2, K); g.r(11, 9, 1, 2, K); } else { g.r(7, 9, 1, 2, K); g.r(9, 9, 1, 2, K); }
  }));
  SP.rac = [racc(0), racc(1)]; SP.racL = SP.rac.map(flip);

  // --- puppy ---
  const pup = f => outline(spr(15, 11, g => {
    const B = '#dba26a', W = '#fff3e0', E = '#8a5a3b';
    g.e(6, 6, 4, 2, B); g.r(4, 8, 5, 1, W);
    g.e(11, 4, 2, 2, B); g.p(10, 2, E); g.r(9, 2, 1, 4, E); g.p(12, 3, C.ol); g.p(14, 5, C.ol); g.r(12, 5, 2, 1, W);
    g.r(8, 6, 2, 1, C.red);
    if (f) { g.p(1, 3, B); g.p(2, 4, B); } else { g.p(1, 5, B); g.p(2, 5, B); }
    if (f) { g.r(4, 9, 1, 2, E); g.r(9, 9, 1, 2, E); } else { g.r(5, 9, 1, 2, E); g.r(8, 9, 1, 2, E); }
  }));
  SP.pup = [pup(0), pup(1)]; SP.pupL = SP.pup.map(flip);

  // --- mole gardener ---
  SP.mole = outline(spr(10, 9, g => {
    g.e(5, 5, 3, 3, '#6b4f43'); g.e(5, 6, 2, 2, '#8a6a5a');
    g.r(1, 1, 8, 1, '#f3d27a'); g.r(3, 0, 4, 1, '#f3d27a'); g.r(3, 1, 4, 1, C.red);
    g.p(3, 4, C.ol); g.p(7, 4, C.ol); g.e(5, 5, 1, 0, '#ff9fb0'); g.p(1, 7, '#ff9fb0'); g.p(9, 7, '#ff9fb0');
  }));
  SP.mound = outline(spr(10, 3, g => { g.r(1, 1, 8, 2, C.d2); g.r(2, 0, 6, 1, C.d1); g.p(3, 0, C.d5); }));

  // --- granny wren (npc) ---
  const gran = f => outline(spr(12, 19, g => {
    const S = '#f2c09a', V = '#ece5d1';
    g.r(0, 3, 12, 1, V); g.r(3, 0, 6, 3, V); g.r(3, 0, 6, 1, '#ffffff'); g.r(3, 2, 6, 1, C.hon2);
    g.r(2, 4, 8, 4, S); g.r(1, 4, 1, 3, '#c9c3d6'); g.r(10, 4, 1, 3, '#c9c3d6');
    g.p(4, 5, C.ol); g.p(7, 5, C.ol); g.r(3, 5, 2, 1, '#55505f'); g.r(7, 5, 2, 1, '#55505f'); g.p(6, 7, '#d0766a'); g.p(5, 7, '#d0766a');
    g.r(2, 8, 8, 7, '#f6f6f6'); g.r(8, 8, 2, 7, '#d8dde6'); g.r(4, 10, 4, 4, C.hon1); g.r(4, 10, 4, 1, C.hon2);
    if (f) { g.r(10, 6, 1, 3, '#f6f6f6'); g.p(10, 5, S); } else { g.r(10, 9, 1, 4, '#f6f6f6'); g.p(10, 13, S); }
    g.r(1, 9, 1, 4, '#f6f6f6'); g.p(1, 13, S);
    g.r(3, 15, 2, 4, '#5e3820'); g.r(7, 15, 2, 4, '#5e3820');
  }));
  SP.gran = [gran(0), gran(1)];
  SP.portrait = outline(spr(20, 20, g => {
    const S = '#f2c09a', V = '#ece5d1';
    g.r(0, 6, 20, 2, V); g.r(4, 0, 12, 6, V); g.r(4, 0, 12, 1, '#ffffff'); g.r(4, 5, 12, 1, C.hon2);
    g.e(10, 13, 6, 6, S); g.r(3, 8, 3, 7, '#d6d1e3'); g.r(14, 8, 3, 7, '#d6d1e3'); g.r(5, 8, 10, 2, '#d6d1e3');
    g.e(7, 12, 2, 1, '#fdf3e6'); g.e(13, 12, 2, 1, '#fdf3e6'); g.p(7, 12, C.ol); g.p(13, 12, C.ol);
    g.r(5, 11, 5, 1, '#55505f'); g.r(11, 11, 5, 1, '#55505f'); g.p(10, 12, '#55505f');
    g.p(5, 15, '#f4a0a0'); g.p(15, 15, '#f4a0a0'); g.r(8, 16, 4, 1, '#c0625a'); g.p(7, 15, '#c0625a'); g.p(12, 15, '#c0625a');
    g.r(4, 19, 12, 1, '#f6f6f6');
  }));

  // --- icons ---
  SP.coin = outline(spr(7, 7, g => { g.e(3, 3, 3, 3, C.hon2); g.e(3, 3, 2, 2, C.hon1); g.r(3, 1, 1, 5, C.hon3); g.p(2, 1, '#fffbe0'); }));
  SP.drop = outline(spr(7, 9, g => { g.p(3, 0, C.hon2); g.r(2, 1, 3, 2, C.hon2); g.e(3, 5, 3, 3, C.hon2); g.e(4, 6, 1, 1, C.hon3); g.p(2, 4, '#fff6c8'); g.p(2, 3, C.hon1); }));
  SP.star = outline(spr(9, 9, g => {
    const rows = ['....X....', '...XXX...', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '.XXXXXXX.', '.XXX.XXX.', 'XX.....XX', '.........'];
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') g.p(x, y, y < 3 ? '#fff1a8' : '#ffd23f'); }));
  }));
  SP.sprinkler = outline(spr(12, 12, g => {
    g.r(5, 5, 2, 7, C.m3); g.r(3, 4, 6, 2, C.m2); g.r(3, 4, 6, 1, C.m1);
    [[1, 1], [3, 0], [8, 0], [10, 1], [0, 3], [11, 3]].forEach(([x, y]) => g.p(x, y, '#58b4ff'));
    g.p(5, 2, '#9ad6ff'); g.p(6, 1, '#58b4ff');
  }));
  SP.beltIcon = outline(spr(12, 6, g => {
    g.r(0, 0, 12, 4, C.belt1); g.r(0, 4, 12, 2, C.belt2);
    [1, 5, 9].forEach(x => { g.p(x + 1, 1, C.chev); g.p(x, 2, C.chev); g.p(x + 1, 3, C.chev); });
  }));
  SP.ribbon = outline(spr(13, 17, g => {
    g.r(3, 9, 3, 8, '#3b7fd9'); g.r(7, 9, 3, 8, '#2f6fb8'); g.clr(4, 16); g.clr(8, 16);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.e(6 + Math.round(Math.cos(a) * 4), 6 + Math.round(Math.sin(a) * 4), 1, 1, '#4aa3f0'); }
    g.e(6, 6, 3, 3, '#4aa3f0'); g.e(6, 6, 2, 2, '#ffd23f'); g.p(5, 5, '#fff1a8');
  }));
  SP.crate = outline(spr(12, 9, g => { g.r(0, 0, 12, 9, C.w1); g.r(0, 0, 12, 1, C.w4); g.r(0, 4, 12, 1, C.w2); g.r(0, 0, 2, 9, C.w3); g.r(10, 0, 2, 9, C.w3); g.p(4, 0, C.hon2); g.p(7, 0, C.hon2); }));
  SP.wing = outline(spr(12, 9, g => { g.e(5, 3, 4, 2, '#eef9ff'); g.e(6, 6, 3, 1, '#cfeafa'); g.p(3, 2, '#ffffff'); g.r(9, 2, 3, 1, '#8fd2ff'); g.r(10, 5, 2, 1, '#8fd2ff'); }));
  SP.lock = outline(spr(7, 8, g => { g.r(1, 0, 5, 1, C.m3); g.r(1, 0, 1, 4, C.m3); g.r(5, 0, 1, 4, C.m3); g.r(0, 3, 7, 5, C.hon2); g.r(0, 3, 7, 1, C.hon1); g.r(3, 5, 1, 2, C.ol); }));
  SP.snd = [0, 1].map(on => outline(spr(9, 8, g => {
    g.r(0, 2, 2, 4, C.cream); g.r(2, 1, 1, 6, C.cream); g.r(3, 0, 1, 8, C.cream);
    if (on) { g.p(5, 3, C.cream); g.p(5, 4, C.cream); g.p(6, 1, C.cream); g.r(7, 2, 1, 4, C.cream); g.p(6, 6, C.cream); }
    else { g.p(5, 2, C.red); g.p(6, 3, C.red); g.p(7, 4, C.red); g.p(8, 5, C.red); g.p(8, 2, C.red); g.p(7, 3, C.red); g.p(6, 4, C.red); g.p(5, 5, C.red); }
  })));
  SP.arrow = outline(spr(7, 7, g => { g.r(2, 0, 3, 3, '#ffffff'); g.r(0, 3, 7, 1, '#ffffff'); g.r(1, 4, 5, 1, '#ffffff'); g.r(2, 5, 3, 1, '#ffffff'); g.p(3, 6, '#ffffff'); g.r(2, 0, 1, 3, '#ffe9a6'); }));
  SP.bush = [0, 1, 2].map(i => outline(spr([14, 18, 11][i], [9, 11, 8][i], g => {
    const R = rng(i * 31 + 7), w = g.w, h = g.h;
    for (let k = 0; k < 7; k++) g.e(3 + R() * (w - 6), h - 3 - R() * (h - 6), 2 + (R() * 2 | 0), 2, C.tree2);
    g.r(1, h - 3, w - 2, 3, C.tree1);
    for (let k = 0; k < 5; k++) g.p(2 + R() * (w - 4), 1 + R() * (h - 5), C.tree3);
    if (i === 1) { g.p(4, 4, C.red); g.p(9, 6, C.red); g.p(13, 3, C.red); }
    if (i === 2) { g.p(3, 3, '#ffffff'); g.p(7, 2, '#ffffff'); }
  }), '#1f4d2a'));
  SP.rock = [0, 1].map(i => outline(spr(i ? 7 : 10, i ? 4 : 6, g => { g.e(g.w / 2 - 0.5, g.h - 2.5, (g.w / 2) | 0, (g.h / 2) | 0, C.st1); g.r(1, g.h - 1, g.w - 2, 1, C.st2); g.p(2, 1, C.st3); g.p(3, 1, C.st3); })));
  SP.stump = outline(spr(10, 7, g => { g.r(1, 2, 8, 5, C.w2); g.e(5, 1, 4, 1, C.w4); g.p(5, 1, C.w2); g.r(8, 2, 1, 5, C.w3); g.p(0, 6, C.w3); g.p(9, 6, C.w3); }));
  SP.post = outline(spr(46, 21, g => { g.r(21, 13, 3, 8, C.w3); g.r(0, 0, 46, 14, C.w1); g.r(0, 0, 46, 1, C.w4); g.r(0, 13, 46, 1, C.w3); g.r(1, 5, 44, 1, C.w2); g.r(1, 10, 44, 1, C.w2); }));
  SP.shroom = outline(spr(6, 5, g => { g.e(3, 1, 2, 1, C.red); g.p(2, 0, '#ffffff'); g.p(4, 1, '#ffffff'); g.r(2, 3, 2, 2, C.cream); }));
  SP.cloud = [0, 1, 2].map(i => outline(spr([30, 22, 38][i], [10, 8, 12][i], g => {
    const w = g.w, h = g.h, R = rng(i * 17 + 3);
    for (let k = 0; k < 6 + i * 2; k++) { const cx = 4 + R() * (w - 8), cy = h - 3 - R() * (h - 6); g.e(cx, cy, 2 + (R() * 3 | 0), 2 + (R() * 2 | 0), C.cloud); }
    g.r(2, h - 3, w - 4, 3, C.cloud);
    for (let x = 2; x < w - 2; x++) g.p(x, h - 1, C.cloudS);
  }), '#bfe0f5'));
}

// ======================= Audio =======================
const AU = { ctx: null, on: true, sdk: true, master: null, last: {} };
function auInit() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  const c = new A(); AU.ctx = c;
  const m = c.createGain(); m.gain.value = AU.on && AU.sdk ? 1 : 0; m.connect(c.destination); AU.master = m;
  const len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
  const wb = c.createBuffer(1, len, c.sampleRate), wd = wb.getChannelData(0); for (let i = 0; i < len; i++) wd[i] = Math.random() * 2 - 1;
  AU.white = wb;
  // meadow breeze
  const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
  const g = c.createGain(); g.gain.value = 0.16; src.connect(lp).connect(g).connect(m); src.start();
  const lfo = c.createOscillator(); lfo.frequency.value = 0.11; const lg = c.createGain(); lg.gain.value = 0.07; lfo.connect(lg).connect(g.gain); lfo.start();
  // bee hum
  const hf = c.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 430; hf.Q.value = 3;
  const hg = c.createGain(); hg.gain.value = 0;
  [208, 211.5, 417].forEach((f, i) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const og = c.createGain(); og.gain.value = i === 2 ? 0.3 : 1; o.connect(og).connect(hf); o.start(); });
  const vl = c.createOscillator(); vl.frequency.value = 5.3; const vg = c.createGain(); vg.gain.value = 0.004; vl.connect(vg).connect(hg.gain); vl.start();
  hf.connect(hg).connect(m); AU.hum = hg;
  // workshop machinery bed
  const ms = c.createBufferSource(); ms.buffer = buf; ms.loop = true; ms.playbackRate.value = 0.5;
  const mf = c.createBiquadFilter(); mf.type = 'bandpass'; mf.frequency.value = 160; mf.Q.value = 1.5;
  const mg = c.createGain(); mg.gain.value = 0; ms.connect(mf).connect(mg).connect(m); ms.start(); AU.mach = mg;
  // rain
  const rs = c.createBufferSource(); rs.buffer = wb; rs.loop = true;
  const rf = c.createBiquadFilter(); rf.type = 'highpass'; rf.frequency.value = 1400;
  const rg = c.createGain(); rg.gain.value = 0; rs.connect(rf).connect(rg).connect(m); rs.start(); AU.rain = rg;
}
function auApply() { if (AU.master) AU.master.gain.setTargetAtTime(AU.on && AU.sdk ? 1 : 0, AU.ctx.currentTime, 0.05); }
function rate(k, ms) { const n = performance.now(); if (AU.last[k] && n - AU.last[k] < ms) return false; AU.last[k] = n; return true; }
function tone(f0, f1, dur, type = 'sine', vol = 0.2, delay = 0) {
  const c = AU.ctx; if (!c || !AU.on || !AU.sdk) return;
  const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(AU.master); o.start(t); o.stop(t + dur + 0.05);
}
function hiss(dur, f, q, vol, type = 'bandpass', delay = 0, f1) {
  const c = AU.ctx; if (!c || !AU.on || !AU.sdk) return;
  const t = c.currentTime + delay, s = c.createBufferSource(); s.buffer = AU.white;
  const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur); fl.Q.value = q;
  const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl).connect(g).connect(AU.master); s.start(t, Math.random() * 2); s.stop(t + dur + 0.05);
}
const SFX = {
  pop() { if (rate('pop', 60)) tone(480, 900, 0.09, 'sine', 0.14); },
  scoop() { if (rate('scoop', 45)) { hiss(0.12, 900, 2, 0.12, 'bandpass', 0, 3000); tone(600, 1000, 0.07, 'triangle', 0.06); } },
  plunk() { if (rate('plunk', 70)) { tone(240, 120, 0.12, 'triangle', 0.18); hiss(0.05, 600, 1, 0.05); } },
  coin() { if (rate('coin', 80)) { tone(988, 988, 0.07, 'square', 0.05); tone(1319, 1319, 0.16, 'square', 0.05, 0.06); } },
  bigcoin() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.12, 'square', 0.05, i * 0.05)); },
  buy() { [523, 659, 784].forEach((f, i) => tone(f, f, 0.1, 'triangle', 0.14, i * 0.05)); },
  build() { tone(110, 70, 0.3, 'square', 0.07); hiss(0.25, 400, 1, 0.12, 'lowpass'); [392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.12, 'triangle', 0.12, 0.15 + i * 0.06)); },
  err() { if (rate('err', 150)) tone(170, 120, 0.15, 'square', 0.06); },
  plant() { if (rate('plant', 50)) { hiss(0.07, 500, 1, 0.12, 'lowpass'); tone(330, 540, 0.08, 'sine', 0.08, 0.03); } },
  bloom() { if (rate('bloom', 90)) tone(760, 1250, 0.1, 'sine', 0.05); },
  machine(t) { if (rate('m' + t, 120)) { tone([95, 140, 120, 80][t], 70, 0.14, 'square', 0.035); hiss(0.05, 2500, 3, 0.04); } },
  squeak() { tone(1300, 2300, 0.07, 'square', 0.04); tone(2100, 1500, 0.08, 'square', 0.035, 0.08); },
  bark() { tone(420, 260, 0.08, 'sawtooth', 0.06); tone(440, 280, 0.08, 'sawtooth', 0.06, 0.13); },
  chirp() { const b = 2400 + Math.random() * 900; tone(b, b * 1.25, 0.05, 'sine', 0.025); tone(b * 1.2, b * 0.9, 0.07, 'sine', 0.025, 0.08); if (Math.random() < 0.5) tone(b, b * 1.3, 0.05, 'sine', 0.02, 0.2); },
  ding() { tone(1046, 1046, 0.25, 'triangle', 0.1); tone(1568, 1568, 0.3, 'triangle', 0.07, 0.1); },
  quest() { [659, 784, 988, 1319].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.12, i * 0.07)); },
  tap() { if (rate('tap', 40)) tone(700, 600, 0.04, 'triangle', 0.06); },
  whoosh() { hiss(0.3, 300, 1, 0.1, 'bandpass', 0, 1500); },
  bell() { tone(1760, 1760, 0.35, 'sine', 0.08); tone(2637, 2637, 0.25, 'sine', 0.04); },
};

// ======================= Content =======================
const BASE = 5, NPC = 2, GMAX = 6, PER_HIVE = 6;
const MACH = [
  { k: 'ext', n: { en: 'Extractor', fr: 'Extracteur' }, d: { en: 'Comb → jar ×3', fr: 'Rayon → pot ×3' }, cost: 120, mult: 3 },
  { k: 'lab', n: { en: 'Labeler', fr: 'Étiqueteuse' }, d: { en: 'Labels jars ×1.5', fr: 'Étiquette ×1,5' }, cost: 1800, mult: 1.5 },
  { k: 'pack', n: { en: 'Gift packer', fr: 'Emballeuse' }, d: { en: 'Gift box ×2', fr: 'Boîte cadeau ×2' }, cost: 9000, mult: 2 },
  { k: 'seal', n: { en: 'Royal seal', fr: 'Sceau royal' }, d: { en: 'Royal box ×2', fr: 'Boîte royale ×2' }, cost: 45000, mult: 2 },
];
const HIVE_COST = [0, 120, 900, 5000, 22000, 80000];
const BED_COST = [40, 700, 6000];
const goalCost = () => Math.round(200000 * Math.pow(1.6, S.season - 1));

let S; // persistent state
function fresh(keep) {
  const s = {
    v: 1, coins: 15, total: 0, sold: 0, time: 0, bees: 2, hives: 1, slots: 6,
    lv: { nectar: 0, wings: 0, sprk: 0, mole: 0, coll: 0, cart: 0, bin: 0, belt: 0, dog: 0 },
    m: [0, 0, 0, 0], q: 0, paint: 0, paints: [1, 0, 0, 0, 0, 0], planted: 0, chuted: 0, shoo: 0, rushBest: 0,
    won: 0, season: 1, jelly: 0, best: [], gift: '', flowers: [], ground: [2, 0, 0, 0, 0, 0], queue: 0, bin: [],
    ev: { rain: 170, rush: 300, rac: 230, gold: 75 }, started: 1,
  };
  if (keep) { s.paints = keep.paints; s.paint = keep.paint; s.best = keep.best; s.season = keep.season + 1; s.jelly = keep.jelly + 1; s.rushBest = keep.rushBest; s.gift = keep.gift; }
  for (let i = 0; i < 24; i++) s.flowers.push({ s: 0, t: 0, n: 0, k: i % 6 });
  return s;
}

// shop definitions
const binCap = () => 10 + 6 * S.lv.bin;
const beeSpeed = () => 38 * (1 + 0.18 * S.lv.wings);
const growTime = () => 7 / (1 + 0.45 * S.lv.sprk);
const bloomNectar = () => 4 + S.lv.sprk;
const beltSpeed = () => 30 * (1 + 0.32 * S.lv.belt) * Math.max(1, SCN.w / 300);
const procTime = () => 0.55 / (1 + 0.3 * S.lv.belt);
const valueMult = () => (1 + 0.25 * S.lv.nectar) * (1 + 0.2 * S.jelly);
const cost = (b, g, l) => Math.round(b * Math.pow(g, l));

const FR = () => LG === 'fr';
const SHOP = [
  // FARM
  { id: 'bee', tab: 0, icon: () => SP.bee[0], n: { en: 'Worker bee', fr: 'Abeille' }, d: () => (FR() ? '+1 abeille · ' : '+1 bee · ') + S.bees + '/' + S.hives * PER_HIVE,
    cost: () => cost(6, 1.2, S.bees - 2), lvl: () => S.bees, max: () => S.hives * PER_HIVE, cap: 36,
    lock: () => S.bees >= S.hives * PER_HIVE && S.hives < 6 ? (FR() ? 'Il faut une ruche' : 'Needs a new hive') : null, buy: () => { S.bees++; syncBees(); } },
  { id: 'hive', tab: 0, icon: () => SP.hive[S.paint], n: { en: 'New hive', fr: 'Nouvelle ruche' }, d: () => (FR() ? '+6 places d’abeilles' : '+6 bee slots'),
    cost: () => HIVE_COST[S.hives] || 0, lvl: () => S.hives, max: () => 6, buy: () => { S.hives++; syncBees(); burstAt(hivePos(S.hives - 1).x, hivePos(S.hives - 1).y - 12, 'dust', 14); } },
  { id: 'bed', tab: 0, icon: () => SP.fl[0][3], n: { en: 'Flower bed', fr: 'Potager' }, d: () => (FR() ? '+6 fleurs · ' : '+6 flowers · ') + S.slots + '/24',
    cost: () => BED_COST[(S.slots - 6) / 6] || 0, lvl: () => (S.slots - 6) / 6, max: () => 3, buy: () => { S.slots += 6; renderBG(); } },
  { id: 'nectar', tab: 0, icon: () => SP.drop, n: { en: 'Rich nectar', fr: 'Nectar riche' }, d: () => (FR() ? 'Prix +25 % · ×' + (1 + 0.25 * S.lv.nectar).toFixed(2).replace('.', ',') : 'Value +25% · ×' + (1 + 0.25 * S.lv.nectar).toFixed(2)),
    cost: () => cost(80, 2.5, S.lv.nectar), lvl: () => S.lv.nectar, max: () => 8, buy: () => S.lv.nectar++ },
  { id: 'wings', tab: 0, icon: () => SP.wing, n: { en: 'Swift wings', fr: 'Ailes rapides' }, d: () => (FR() ? '+18 % · ' : '+18% · ') + Math.round(beeSpeed()) + ' px/s',
    cost: () => cost(50, 2.3, S.lv.wings), lvl: () => S.lv.wings, max: () => 8, buy: () => S.lv.wings++ },
  { id: 'sprk', tab: 0, icon: () => SP.sprinkler, n: { en: 'Sprinkler', fr: 'Arroseur' }, d: () => (FR() ? growTime().toFixed(1).replace('.', ',') : growTime().toFixed(1)) + ' s · ' + bloomNectar() + ' nectar',
    cost: () => cost(150, 3, S.lv.sprk), lvl: () => S.lv.sprk, max: () => 5, buy: () => S.lv.sprk++ },
  { id: 'goal', tab: 0, icon: () => SP.ribbon, n: { en: 'Blue Ribbon', fr: 'Ruban bleu' }, d: () => (FR() ? 'Gagne la foire' : 'Win the fair'), gold: 1,
    cost: () => goalCost(), lvl: () => S.won, max: () => 1, hide: () => S.won, buy: () => winGame() },
  // HELPERS
  { id: 'mole', tab: 1, icon: () => SP.mole, n: { en: 'Gardener mole', fr: 'Taupe jardinière' }, d: () => (S.lv.mole ? (FR() ? 'Replante en ' + (3.2 / S.lv.mole).toFixed(1).replace('.', ',') : 'Replants in ' + (3.2 / S.lv.mole).toFixed(1)) + ' s' : (FR() ? 'Replante seule' : 'Auto-replants')),
    cost: () => cost(250, 3, S.lv.mole), lvl: () => S.lv.mole, max: () => 5, buy: () => S.lv.mole++ },
  { id: 'coll', tab: 1, icon: () => SP.cbee[0], n: { en: 'Collector bee', fr: 'Abeille coursière' }, d: () => (FR() ? 'Porte ' : 'Carries ') + Math.max(1, Math.min(5, S.lv.coll)) + (FR() ? ' rayons' : ' combs'),
    cost: () => cost(400, 2.7, S.lv.coll), lvl: () => S.lv.coll, max: () => 6, buy: () => { S.lv.coll++; } },
  { id: 'cart', tab: 1, icon: () => SP.cart, n: { en: 'Honey cart', fr: 'Chariot à miel' }, d: () => (FR() ? 'Vend ' : 'Sells ') + (6 + 4 * Math.max(1, S.lv.cart)) + (FR() ? ' par tour' : ' per trip'),
    cost: () => cost(600, 3, S.lv.cart), lvl: () => S.lv.cart, max: () => 5, buy: () => S.lv.cart++ },
  { id: 'bin', tab: 1, icon: () => SP.crate, n: { en: 'Bigger bin', fr: 'Grand bac' }, d: () => (FR() ? 'Capacité ' : 'Holds ') + binCap(),
    cost: () => cost(100, 2.5, S.lv.bin), lvl: () => S.lv.bin, max: () => 5, buy: () => S.lv.bin++ },
  { id: 'dog', tab: 1, icon: () => SP.pup[0], n: { en: 'Guard pup', fr: 'Chiot de garde' }, d: () => (FR() ? 'Chasse les ratons' : 'Chases raccoons'),
    cost: () => 2500, lvl: () => S.lv.dog, max: () => 1, buy: () => S.lv.dog = 1 },
  // MACHINES
  { id: 'belt', tab: 2, icon: () => SP.beltIcon, n: { en: 'Fast belt', fr: 'Tapis rapide' }, d: () => (FR() ? 'Tapis ' : 'Belt ') + Math.round(beltSpeed()) + ' px/s',
    cost: () => cost(90, 2.25, S.lv.belt), lvl: () => S.lv.belt, max: () => 10, buy: () => S.lv.belt++ },
  ...MACH.map((M, i) => ({
    id: M.k, tab: 2, icon: () => SP.mach[i][0], n: M.n, d: () => tr(M.d), cost: () => M.cost, lvl: () => S.m[i], max: () => 1,
    lock: () => (i > 0 && !S.m[i - 1] ? (FR() ? 'Il faut : ' : 'Needs: ') + tr(MACH[i - 1].n) : null),
    buy: () => { S.m[i] = 1; const mp = machPos(i); burstAt(mp.x, mp.y - 12, 'dust', 22); burstAt(mp.x, mp.y - 14, 'spark', 16); shake = 4; SFX.build(); },
  })),
];
const TABS = [() => L.farm, () => L.help, () => L.mach, () => L.style];

const QUESTS = [
  { t: { en: 'Plant 4 flowers: tap the soil beds', fr: 'Plante 4 fleurs : tape la terre' }, p: () => [S.planted, 4], r: 10 },
  { t: { en: 'Send 3 honeycombs down the hopper', fr: 'Envoie 3 rayons dans la trémie' }, p: () => [S.chuted, 3], r: 15 },
  { t: { en: 'Tap the sell bin to sell your honey', fr: 'Tape le bac pour vendre ton miel' }, p: () => [S.sold, 1], r: 20 },
  { t: { en: 'Grow your swarm to 3 bees', fr: 'Agrandis l’essaim à 3 abeilles' }, p: () => [S.bees, 3], r: 25 },
  { t: { en: 'Build the extractor (Machines tab)', fr: 'Construis l’extracteur (onglet Usine)' }, p: () => [S.m[0], 1], r: 40 },
  { t: { en: 'Expand the flower bed', fr: 'Agrandis le potager' }, p: () => [S.slots, 12], r: 80, paint: 1 },
  { t: { en: 'Set up a second hive', fr: 'Installe une deuxième ruche' }, p: () => [S.hives, 2], r: 120 },
  { t: { en: 'Hire the gardener mole', fr: 'Embauche la taupe jardinière' }, p: () => [S.lv.mole, 1], r: 200 },
  { t: { en: 'Earn 3k coins in total', fr: 'Gagne 3k pièces au total' }, p: () => [S.total, 3000], r: 300 },
  { t: { en: 'Get the honey cart', fr: 'Achète le chariot à miel' }, p: () => [S.lv.cart, 1], r: 400, paint: 2 },
  { t: { en: 'Grow your swarm to 12 bees', fr: 'Agrandis l’essaim à 12 abeilles' }, p: () => [S.bees, 12], r: 600 },
  { t: { en: 'Build the labeler', fr: 'Construis l’étiqueteuse' }, p: () => [S.m[1], 1], r: 900 },
  { t: { en: 'Shoo away a raccoon', fr: 'Chasse un raton laveur' }, p: () => [S.shoo, 1], r: 1000 },
  { t: { en: 'Earn 25k coins in total', fr: 'Gagne 25k pièces au total' }, p: () => [S.total, 25000], r: 2000 },
  { t: { en: 'Build the gift packer', fr: 'Construis l’emballeuse' }, p: () => [S.m[2], 1], r: 3000, paint: 3 },
  { t: { en: 'Sell 40 items in one fair rush', fr: 'Vends 40 objets en une ruée' }, p: () => [S.rushBest, 40], r: 5000 },
  { t: { en: 'Build the royal seal', fr: 'Construis le sceau royal' }, p: () => [S.m[3], 1], r: 8000 },
  { t: { en: 'Grow your swarm to 30 bees', fr: 'Agrandis l’essaim à 30 abeilles' }, p: () => [S.bees, 30], r: 15000 },
  { t: { en: 'Win the Blue Ribbon at the fair', fr: 'Gagne le ruban bleu à la foire' }, p: () => [S.won, 1], r: 0, paint: 5 },
];

// ======================= Layout =======================
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
let W = 320, H = 240, SC = 1, LAND = true;
let PANEL, SCN, MEAD, WORK, SKYH = 34;
let bgSky, bgMain;
let PATH = [], PATHLEN = 0, MACHD = [], HOP, BIN, U, LW;
function layout() {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const pw = Math.max(1, Math.round(innerWidth * dpr)), ph = Math.max(1, Math.round(innerHeight * dpr));
  LAND = innerWidth / innerHeight > 1.05;
  SC = Math.max(1, LAND ? Math.min(Math.round(ph / 250), Math.floor(pw / 400)) : Math.round(pw / 270)); // landscape keeps >= 400 logical px of width for scene + panel
  W = Math.ceil(pw / SC); H = Math.ceil(ph / SC);
  cv.width = W; cv.height = H;
  cv.style.width = (W * SC / dpr) + 'px'; cv.style.height = (H * SC / dpr) + 'px';
  if (LAND) { const pwid = Math.min(216, Math.max(192, Math.round(W * 0.42))); PANEL = { x: W - pwid, y: 0, w: pwid, h: H }; SCN = { x: 0, y: 0, w: W - pwid, h: H }; }
  else { const sh = Math.min(Math.round(H * 0.53), 340); SCN = { x: 0, y: 0, w: W, h: sh }; PANEL = { x: 0, y: sh, w: W, h: H - sh }; }
  const workH = Math.max(96, Math.round(SCN.h * 0.37));
  MEAD = { x: 0, y: SKYH, w: SCN.w, h: SCN.h - SKYH - workH - 6 };
  WORK = { x: 0, y: MEAD.y + MEAD.h + 6, w: SCN.w, h: workH };
  const sw = SCN.w;
  U = WORK.y + 30; LW = WORK.y + WORK.h - 13;
  PATH = [[sw - 16, U], [14, U], [14, LW], [sw - 66, LW]];
  PATHLEN = 0; for (let i = 1; i < PATH.length; i++) PATHLEN += Math.abs(PATH[i][0] - PATH[i - 1][0]) + Math.abs(PATH[i][1] - PATH[i - 1][1]);
  const segLen0 = PATH[0][0] - PATH[1][0], segLen1 = LW - U;
  const xs = [Math.round(sw * 0.66), Math.round(sw * 0.36), Math.round(sw * 0.3), Math.round(sw * 0.6)];
  MACHD = [PATH[0][0] - xs[0], PATH[0][0] - xs[1], segLen0 + segLen1 + (xs[2] - 14), segLen0 + segLen1 + (xs[3] - 14)];
  HOP = { x: sw - 20, y: MEAD.y + MEAD.h - 26 };
  BIN = { x: sw - 62, y: WORK.y + WORK.h - 4 - 18, w: 38, h: 18 };
  renderBG();
  ctx.imageSmoothingEnabled = false;
}
function posAt(d) {
  for (let i = 1; i < PATH.length; i++) {
    const [x0, y0] = PATH[i - 1], [x1, y1] = PATH[i], L0 = Math.abs(x1 - x0) + Math.abs(y1 - y0);
    if (d <= L0 || i === PATH.length - 1) { const t = Math.min(1, d / L0); return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, seg: i - 1 }; }
    d -= L0;
  }
  return { x: PATH[PATH.length - 1][0], y: PATH[PATH.length - 1][1], seg: 2 };
}
function machPos(i) { const p = posAt(MACHD[i]); return { x: Math.round(p.x), y: Math.round(p.y) }; }
function hivePos(i) {
  const col = i % 3, row = (i / 3) | 0;
  const rowGap = Math.min(52, Math.max(36, Math.round((MEAD.h - 22) / 2)));
  return { x: 17 + col * 26, y: MEAD.y + 34 + row * rowGap };
}
function bedGeo() {
  const x0 = 96, x1 = SCN.w - 38, y0 = MEAD.y + 6, y1 = MEAD.y + MEAD.h - 12;
  const cw = Math.max(13, Math.min(22, Math.floor((x1 - x0) / 6))), rh = Math.max(16, Math.min(30, Math.floor((y1 - y0) / 4)));
  const bx = Math.round(x0 + Math.min(10, ((x1 - x0) - cw * 6) / 2)), by = Math.round(y0 + Math.max(0, ((y1 - y0) - rh * 4) / 2));
  return { cw, rh, bx, by };
}
function slotPos(i) { const g = bedGeo(); const col = i % 6, row = (i / 6) | 0; return { x: g.bx + col * g.cw + Math.round(g.cw / 2), y: g.by + row * g.rh + g.rh - 3 }; }

function renderBG() {
  if (!S) return;
  const sw = SCN.w, R = rng(1234);
  // sky
  bgSky = spr(sw, SKYH + 4, g => {
    const bands = [C.sky1, C.sky2, C.sky3, C.sky4];
    for (let y = 0; y < SKYH + 4; y++) {
      const t = y / (SKYH + 4) * 3.2; const bi = Math.min(3, Math.floor(t)), fr = t - bi;
      for (let x = 0; x < sw; x++) { const dith = fr > 0.7 && ((x + y) & 1) ? Math.min(3, bi + 1) : bi; g.p(x, y, bands[dith]); }
    }
  });
  bgMain = spr(W, H, g => {
    // far mountains
    for (let x = 0; x < sw; x++) {
      const h = 15 + 7 * Math.sin(x * 0.045 + 1) + 4 * Math.sin(x * 0.13 + 2) + 2 * Math.sin(x * 0.31);
      const top = Math.round(SKYH - h);
      for (let y = top; y < SKYH; y++) g.p(x, y, y < top + 3 && h > 19 ? C.mtS : ((x * 7 + y * 3) % 11 === 0 ? C.mt1 : C.mt2));
      if (h > 16) g.p(x, top + 3 + (x % 3 === 0 ? 1 : 0), C.mt1);
    }
    // hills
    for (let x = 0; x < sw; x++) {
      const h = 9 + 4 * Math.sin(x * 0.06 + 4) + 2 * Math.sin(x * 0.17);
      const top = Math.round(SKYH - h);
      for (let y = top; y < SKYH; y++) g.p(x, y, y === top ? C.tree3 : (y < top + 3 ? C.hill1 : C.hill2));
    }
    // tree line
    for (let i = 0; i < sw / 7; i++) {
      const x = Math.round(R() * sw), r = 2 + Math.round(R() * 3), y = SKYH - 5 - Math.round(R() * 3);
      g.e(x, y, r, r, C.tree1); g.e(x - 1, y - 1, r - 1, r - 1, C.tree2); g.p(x - 1, y - r + 1, C.tree3);
    }
    // meadow base
    for (let y = MEAD.y - 4; y < MEAD.y + MEAD.h; y++) for (let x = 0; x < sw; x++) {
      const v = R(); g.p(x, y, v < 0.06 ? C.g3 : v < 0.1 ? C.g1 : v < 0.115 ? C.g4 : C.g2);
    }
    // light dither patches
    for (let i = 0; i < sw * MEAD.h / 500; i++) {
      const cx = R() * sw, cy = MEAD.y + R() * MEAD.h, rx = 6 + R() * 12, ry = 3 + R() * 5;
      for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) < 1 && ((Math.round(cx + x) + Math.round(cy + y)) & 1)) g.p(cx + x, cy + y, C.g1);
    }
    // fence
    const fy = MEAD.y - 6;
    for (let x = 0; x < sw; x++) { g.p(x, fy + 1, C.w2); g.p(x, fy + 2, C.w1); g.p(x, fy + 5, C.w2); g.p(x, fy + 6, C.w1); g.p(x, fy + 3, C.w3); g.p(x, fy + 7, C.w3); }
    for (let x = 4; x < sw; x += 14) { g.r(x, fy - 2, 3, 11, C.w1); g.r(x, fy - 2, 1, 11, C.w4); g.r(x + 2, fy - 2, 1, 11, C.w3); g.r(x, fy - 3, 3, 1, C.w4); g.r(x, fy + 9, 3, 1, C.gd); }
    // path along the bottom of the meadow
    const py = MEAD.y + MEAD.h - 9;
    for (let x = 0; x < sw; x++) {
      const w0 = Math.round(py + Math.sin(x * 0.07) * 1.5);
      for (let y = w0; y < w0 + 6; y++) g.p(x, y, (y === w0 || y === w0 + 5) ? C.d6 : (R() < 0.1 ? C.d6 : C.d5));
      if (R() < 0.05) g.p(x, w0 + 2 + (R() * 2 | 0), C.st3);
    }
    // grass tufts + small wildflowers
    for (let i = 0; i < sw * MEAD.h / 70; i++) {
      const x = Math.round(R() * sw), y = Math.round(MEAD.y + 2 + R() * (MEAD.h - 4));
      if (y > py - 2 && y < py + 7) continue;
      g.p(x, y, C.gd); g.p(x - 1, y - 1, C.g3); g.p(x + 1, y - 1, C.g3); g.p(x, y - 2, C.g4);
    }
    for (let i = 0; i < sw * MEAD.h / 260; i++) {
      const x = Math.round(R() * sw), y = Math.round(MEAD.y + 2 + R() * (MEAD.h - 4)); if (y > py - 2 && y < py + 7) continue;
      const c = ['#ffffff', '#ffe066', '#ff9ad5', '#b892ff'][(R() * 4) | 0]; g.p(x, y, c); g.p(x + 1, y, c); g.p(x, y + 1, c); g.p(x + 1, y + 1, '#ffd23f');
    }
    // decor: bushes, rocks, stumps, signpost (kept away from play areas)
    const bg = bedGeo();
    const lastHive = hivePos(3);
    const avoid = [
      [0, MEAD.y - 2, 92, lastHive.y + 14], [bg.bx - 6, bg.by - 4, bg.bx + bg.cw * 6 + 6, bg.by + bg.rh * 4 + 2],
      [HOP.x - 18, HOP.y - 12, sw, MEAD.y + MEAD.h], [50, py - 28, 92, py + 8], [4, py - 26, 58, py + 2], [0, py - 3, sw, py + 8],
    ];
    const free = (x, y, w, h) => avoid.every(([a, b, c, d]) => x + w < a || x > c || y + h < b || y > d) && y > MEAD.y + 2 && y + h < MEAD.y + MEAD.h - 1 && x > 1 && x + w < sw - 1;
    const placed = [];
    const dec = [SP.bush[0], SP.bush[1], SP.bush[2], SP.rock[0], SP.rock[1], SP.stump, SP.shroom, SP.bush[0], SP.rock[1], SP.shroom];
    for (let tries = 0, n = 0; tries < 400 && n < Math.min(24, Math.round(sw * MEAD.h / 1500)); tries++) {
      const im = dec[n % dec.length]; const x = Math.round(R() * sw), y = Math.round(MEAD.y + R() * MEAD.h);
      if (!free(x, y, im.width, im.height) || placed.some(([a, b, w, h]) => !(x + im.width < a || x > a + w || y + im.height < b || y > b + h))) continue;
      g.x.fillStyle = 'rgba(0,0,0,.14)'; g.x.fillRect(x + 1, y + im.height - 1, im.width - 2, 2);
      g.x.drawImage(im, x, y); placed.push([x, y, im.width, im.height]); n++;
    }
    g.x.drawImage(SP.post, 8, py - 21);
    const ttl = textImg('Honey', C.cream, C.w5); g.x.drawImage(ttl, 8 + 24 - Math.round(ttl.width / 2), py - 21 + 3 - F_TOP);
    // flower bed soil
    for (let row = 0; row < 4; row++) {
      const unlocked = row * 6 < S.slots; const y = bg.by + row * bg.rh + bg.rh - 9;
      const x0 = bg.bx - 2, ww = bg.cw * 6 + 4;
      if (unlocked) {
        g.r(x0, y, ww, 8, C.d2); g.r(x0, y, ww, 1, C.d1); g.r(x0, y + 7, ww, 1, C.d3); g.r(x0 - 1, y + 1, 1, 6, C.d3); g.r(x0 + ww, y + 1, 1, 6, C.d3);
        for (let x = x0 + 1; x < x0 + ww - 1; x++) { if (R() < 0.25) g.p(x, y + 2 + (R() * 4 | 0), C.d3); if (R() < 0.12) g.p(x, y + 2 + (R() * 3 | 0), C.d1); }
        for (let x = x0 + 1; x < x0 + ww; x += 1) { g.p(x, y + 3, (x & 1) ? C.d3 : C.d2); }
        g.r(x0 - 1, y + 8, ww + 2, 1, C.gd);
      } else if (row * 6 === S.slots) {
        for (let x = x0; x < x0 + ww; x += 2) { g.p(x, y, C.g4); g.p(x, y + 7, C.g4); }
        for (let yy = y; yy < y + 8; yy += 2) { g.p(x0, yy, C.g4); g.p(x0 + ww - 1, yy, C.g4); }
      }
    }
    // pipe from hopper down into the workshop
    const px = HOP.x - 3;
    for (let y = HOP.y + 10; y < U - 8; y++) { g.r(px, y, 6, 1, C.m2); g.p(px, y, C.m1); g.p(px + 5, y, C.m3); if ((y - HOP.y) % 9 === 0) g.r(px - 1, y, 8, 2, C.m3); }
    // soil cut
    const sy = MEAD.y + MEAD.h;
    for (let x = 0; x < sw; x++) {
      for (let y = sy; y < sy + 6; y++) g.p(x, y, y < sy + 2 ? C.d2 : C.d3);
      if (R() < 0.5) g.p(x, sy, C.gd);
      if (R() < 0.25) g.p(x, sy + 1, C.g3);
      if (R() < 0.06) g.p(x, sy + 3 + (R() * 2 | 0), C.st2);
    }
    for (let y = sy; y < sy + 6; y++) { g.r(px, y, 6, 1, C.m2); g.p(px, y, C.m1); g.p(px + 5, y, C.m3); }
    // workshop wall planks
    for (let y = WORK.y; y < WORK.y + WORK.h; y++) for (let x = 0; x < sw; x++) {
      const pl = Math.floor(x / 9); const sx = x % 9;
      let c = pl % 2 ? C.wall1 : C.wall3;
      if (sx === 0) c = C.wall2;
      if (((y + pl * 13) % 31) === 0) c = C.wall2;
      g.p(x, y, c);
    }
    for (let x = 4; x < sw; x += 9) for (let y = WORK.y + 6; y < WORK.y + WORK.h; y += 31) g.p(x, y, C.wall4);
    // ceiling beam + posts
    g.r(0, WORK.y, sw, 5, C.w3); g.r(0, WORK.y, sw, 1, C.w2); g.r(0, WORK.y + 4, sw, 1, C.w5);
    for (let x = 40; x < sw - 30; x += 78) { g.r(x, WORK.y + 5, 5, WORK.h - 9, C.w3); g.r(x, WORK.y + 5, 1, WORK.h - 9, C.w2); g.r(x + 4, WORK.y + 5, 1, WORK.h - 9, C.w5); g.r(x - 3, WORK.y + 5, 11, 2, C.w5); }
    // shelves with jars (decor, low contrast)
    const shelfY = Math.round((U + LW) / 2) - 4;
    for (let s = 0; s < 1; s++) {
      const x0 = Math.round(sw * 0.45 - 17), ww = 34;
      if (shelfY - 8 < U + 8 || shelfY + 2 > LW - 26) continue;
      g.r(x0, shelfY, ww, 2, C.w2); g.r(x0, shelfY, ww, 1, C.w4);
      for (let j = 0; j < 5; j++) { const jx = x0 + 2 + j * 7; g.r(jx, shelfY - 5, 4, 5, '#a56a2a'); g.r(jx, shelfY - 6, 4, 1, C.w3); g.p(jx, shelfY - 4, '#d39a4a'); }
    }
    // floor
    const fl = WORK.y + WORK.h - 4;
    for (let y = fl; y < WORK.y + WORK.h; y++) for (let x = 0; x < sw; x++) g.p(x, y, y === fl ? C.st3 : ((x + (y - fl) * 5) % 12 === 0 ? C.st2 : C.st1));
    // left tunnel (raccoon) and right tunnel (cart)
    g.e(0, fl - 6, 6, 7, '#1b1220'); g.r(0, fl - 1, 7, 1, '#1b1220');
    g.e(sw, fl - 7, 8, 8, '#1b1220');
    // rails
    for (let x = sw - 26; x < sw; x++) { g.p(x, fl - 1, C.m3); if (x % 5 === 0) g.r(x, fl, 2, 1, C.w3); }
    // lift shaft frame
    g.r(8, U - 6, 2, LW - U + 10, C.m3); g.r(19, U - 6, 2, LW - U + 10, C.m3); g.r(8, U - 6, 13, 2, C.m3);
    // belt legs
    const legs = (x0, x1, y) => { for (let x = x0 + 8; x < x1; x += 22) { g.r(x, y + 6, 2, (y === LW ? fl - y - 6 : 6), C.m4); g.p(x, y + 6, C.m3); } };
    legs(22, sw - 16, U); legs(22, sw - 68, LW);
    // output spout above belt start
    g.r(px - 1, U - 10, 8, 4, C.m3); g.r(px - 1, U - 10, 8, 1, C.m2); g.r(px + 1, U - 6, 4, 2, '#1b1220');
    // panel
    const P = PANEL;
    for (let y = P.y; y < P.y + P.h; y++) for (let x = P.x; x < P.x + P.w; x++) {
      const pl = Math.floor((y - P.y) / 10); let c = pl % 2 ? '#8a5532' : '#7a4a2c';
      if ((y - P.y) % 10 === 0) c = '#5e3820';
      if (((x - P.x) + pl * 37) % 53 === 0) c = '#5e3820';
      g.p(x, y, c);
    }
    if (LAND) { g.r(P.x, 0, 2, H, C.ol); g.r(P.x + 2, 0, 1, H, '#a8703f'); }
    else { g.r(0, P.y, W, 2, C.ol); g.r(0, P.y + 2, W, 1, '#a8703f'); }
  });
}

// ======================= Runtime entities =======================
let bees = [], combs = [], fly = [], belt = [], parts = [], floats = [], hiveN = [0, 0, 0, 0, 0, 0];
let coll = null, cart = { st: 'gone', x: 0, t: 4, load: [] }, rac = null, pup = { x: 0, f: 1, st: 'sit', t: 0 }, mole = null, gbee = null;
let clouds = [];
let shake = 0, T = 0, saveT = 0, incomeLog = [], machAnim = [0, 0, 0, 0];
let golden = 0, rain = 0, rush = { on: 0, t: 0, n: 0, warn: 0 }, banner = null, adCd = 0;
let screen = 'title', overlay = null, paused = false, tab = 0, scroll = 0, hover = null;
let questFlash = 0;

function syncBees() {
  while (bees.length < S.bees) { const i = bees.length, h = i % S.hives, hp = hivePos(h); bees.push({ h, x: hp.x + (Math.random() * 16 - 8), y: hp.y - 10, st: 'home', t: Math.random(), tgt: -1, ph: Math.random() * 6, carry: 0, dir: 1 }); }
  bees.forEach((b, i) => { b.h = i % S.hives; });
}
function hiveEntrance(h) { const p = hivePos(h); return { x: p.x, y: p.y - 4 }; }
const groundSpots = [[-11, 3], [11, 3], [-6, 7], [6, 7], [-12, 9], [12, 9]];
function rebuildCombs() {
  combs = [];
  for (let h = 0; h < S.hives; h++) for (let k = 0; k < S.ground[h]; k++) { const p = hivePos(h), o = groundSpots[k % 6]; combs.push({ h, x: p.x + o[0], y: p.y + o[1], z: 0, vz: 0, tx: p.x + o[0], ty: p.y + o[1], age: 1 }); }
}

// particles
function part(x, y, o) { if (parts.length > 420) parts.shift(); parts.push(Object.assign({ x, y, vx: 0, vy: 0, g: 0, life: 1, max: 1, col: '#fff', sz: 1 }, o)); }
function burstAt(x, y, kind, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 10 + Math.random() * 30;
    if (kind === 'dust') part(x, y, { vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.5 - 8, g: 20, life: 0.6, max: 0.6, col: Math.random() < 0.5 ? C.cream2 : C.d5, sz: 2 });
    else if (kind === 'spark') part(x, y, { vx: Math.cos(a) * s * 1.3, vy: Math.sin(a) * s * 1.3, life: 0.7, max: 0.7, col: Math.random() < 0.5 ? '#ffffff' : C.hon1, sz: 1, tw: 1 });
    else if (kind === 'coin') part(x, y, { vx: (Math.random() - 0.5) * 50, vy: -40 - Math.random() * 40, g: 140, life: 0.9, max: 0.9, img: SP.coin, bounce: y + 4 });
    else if (kind === 'pollen') part(x, y, { vx: (Math.random() - 0.5) * 10, vy: -5 - Math.random() * 8, life: 0.8, max: 0.8, col: C.hon1, sz: 1 });
    else if (kind === 'leaf') part(x, y, { vx: Math.cos(a) * s * 0.6, vy: -15 - Math.random() * 15, g: 50, life: 0.6, max: 0.6, col: Math.random() < 0.5 ? '#62c447' : '#9be268', sz: 1 });
    else if (kind === 'steam') part(x, y, { vx: (Math.random() - 0.5) * 8, vy: -14 - Math.random() * 8, life: 0.7, max: 0.7, col: '#f4efe6', sz: 2, fade: 1 });
    else if (kind === 'drop') part(x, y, { vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 25, g: 120, life: 0.6, max: 0.6, col: C.hon2, sz: 1 });
  }
}
function floatText(x, y, s, col = C.hon1, big) { floats.push({ x, y, s, col, life: 1.2, big }); if (floats.length > 40) floats.shift(); }
function showBanner(s, col = C.hon1, dur = 2.6) { banner = { s, col, t: dur, max: dur }; }

// ======================= Game actions =======================
function plantSlot(i, byMole) {
  const f = S.flowers[i]; if (i >= S.slots) return false;
  if (f.s === 0 || f.s === 4) {
    f.s = 1; f.t = 0; f.n = 0; f.res = 0; f.k = (Math.random() * 6) | 0;
    const p = slotPos(i); burstAt(p.x, p.y - 2, 'dust', 4); burstAt(p.x, p.y - 4, 'leaf', 3);
    if (!byMole) { S.planted++; SFX.plant(); } else SFX.plant();
    return true;
  }
  return false;
}
function collectComb(c) {
  const i = combs.indexOf(c); if (i < 0) return;
  combs.splice(i, 1); S.ground[c.h] = Math.max(0, S.ground[c.h] - 1);
  fly.push({ x0: c.x, y0: c.y - c.z, x1: HOP.x, y1: HOP.y - 2, t: 0, d: 0.35 + Math.hypot(HOP.x - c.x, HOP.y - c.y) / 420 });
  SFX.scoop(); burstAt(c.x, c.y, 'drop', 3);
}
function sellItems(items, x, y) {
  if (!items.length) return 0;
  let v = 0; for (const it of items) v += it.v;
  const m = (golden > 0 ? 2 : 1) * (rush.on ? 2 : 1);
  v = Math.max(1, Math.round(v * m));
  S.coins += v; S.total += v; S.sold += items.length;
  if (rush.on) rush.n += items.length;
  incomeLog.push([T, v]);
  floatText(x, Math.min(y, BIN.y - 36), '+' + fmt(v), m > 1 ? '#ffe36e' : C.hon1, true);
  burstAt(x, y, 'coin', Math.min(10, 2 + items.length));
  if (items.length >= 8) SFX.bigcoin(); else SFX.coin();
  return v;
}
function trySell() {
  if (!S.bin.length) { SFX.err(); return; }
  const items = S.bin.splice(0); sellItems(items, BIN.x + BIN.w / 2, BIN.y - 4); SFX.bell();
}
function buy(it) {
  if (it.lvl() >= it.max()) return;
  if (it.lock && it.lock()) { SFX.err(); return; }
  const c = it.cost();
  if (S.coins < c) { SFX.err(); return; }
  S.coins -= c; it.buy(); if (it.id !== 'goal' && !MACH.some(m => m.k === it.id)) SFX.buy();
  save();
}
function winGame() {
  S.won = 1; S.paints[5] = 1;
  S.best.push({ t: Math.floor(S.time), s: S.season }); S.best.sort((a, b) => a.t - b.t); S.best = S.best.slice(0, 5);
  SDK.sendScore(Math.floor(S.total));
  SFX.quest(); SFX.bigcoin();
  for (let i = 0; i < 6; i++) setTimeout(() => burstAt(Math.random() * SCN.w, MEAD.y + Math.random() * MEAD.h, 'spark', 20), i * 150);
  overlay = { k: 'win' };
  save();
}
function newSeason() {
  const keep = S; S = fresh(keep); bees = []; syncBees(); rebuildCombs(); belt = []; fly = []; coll = null; rac = null; gbee = null; mole = null;
  hiveN = [0, 0, 0, 0, 0, 0]; cart = { st: 'gone', x: 0, t: 4, load: [] }; golden = 0; rain = 0; rush = { on: 0, t: 0, n: 0, warn: 0 };
  renderBG(); overlay = null; save();
  SDK.interstitial && Promise.resolve(SDK.interstitial()).catch(() => {});
}
function claimQuest() {
  const q = QUESTS[S.q]; if (!q) return;
  const [a, b] = q.p(); if (a < b) return;
  S.coins += q.r; S.total += q.r; if (q.paint) S.paints[q.paint] = 1;
  floatText(PANEL.x + PANEL.w / 2, PANEL.y + 50, '+' + fmt(q.r), C.hon1, true);
  S.q++; SFX.quest(); questFlash = 1; save();
}
function adBoost() {
  if (adCd > 0) return;
  adCd = 180; paused = true;
  Promise.resolve(SDK.rewarded('golden_hour')).then(ok => { paused = false; if (ok === false) { showBanner(L.noAd, C.cream); return; } golden = Math.max(golden, 90); showBanner(L.golden, '#ffe36e'); SFX.ding(); })
    .catch(() => { paused = false; showBanner(L.noAd, C.cream); });
}

// ======================= Update =======================
function update(dt) {
  T += dt;
  S.time += dt;
  if (golden > 0) golden -= dt;
  if (adCd > 0) adCd -= dt;
  if (shake > 0) shake = Math.max(0, shake - dt * 20);
  if (questFlash > 0) questFlash -= dt;
  if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }

  // flowers
  const gt = growTime() / (rain > 0 ? 6 : 1);
  for (let i = 0; i < S.slots; i++) {
    const f = S.flowers[i];
    if (f.s === 1 || f.s === 2) { f.t += dt / gt; if (f.s === 1 && f.t > 0.45) f.s = 2; if (f.t >= 1) { f.s = 3; f.n = bloomNectar(); f.res = 0; const p = slotPos(i); burstAt(p.x, p.y - 10, 'spark', 4); SFX.bloom(); } }
  }
  // bees
  const sp = beeSpeed();
  let active = 0;
  for (const b of bees) {
    const he = hiveEntrance(b.h);
    if (b.st === 'home') {
      b.t -= dt;
      const a = T * 2.2 + b.ph; const tx = he.x + Math.sin(a) * 9, ty = he.y - 12 + Math.cos(a * 1.3) * 4;
      b.dir = Math.cos(a) >= 0 ? 1 : -1; b.x += (tx - b.x) * Math.min(1, dt * 4); b.y += (ty - b.y) * Math.min(1, dt * 4);
      if (b.t <= 0) {
        b.t = 0.6;
        if (S.ground[b.h] >= GMAX) { b.full = 1; continue; }
        b.full = 0;
        let best = -1, bd = 1e9;
        for (let i = 0; i < S.slots; i++) { const f = S.flowers[i]; if (f.s === 3 && f.n - (f.res || 0) > 0) { const p = slotPos(i); const d = Math.hypot(p.x - b.x, p.y - b.y) + Math.random() * 40; if (d < bd) { bd = d; best = i; } } }
        if (best >= 0) { S.flowers[best].res = (S.flowers[best].res || 0) + 1; b.tgt = best; b.st = 'go'; b.hungry = 0; } else b.hungry = 1;
      }
    } else if (b.st === 'go' || b.st === 'back') {
      active++;
      let tx, ty;
      if (b.st === 'go') { const p = slotPos(b.tgt); tx = p.x; ty = p.y - 12; } else { tx = he.x; ty = he.y - 2; }
      const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
      if (d < 2) {
        if (b.st === 'go') { b.st = 'sip'; b.t = 1.1; }
        else {
          b.st = 'home'; b.t = 0.25 + Math.random() * 0.4; b.carry = 0;
          hiveN[b.h]++;
          if (hiveN[b.h] >= NPC) {
            hiveN[b.h] -= NPC;
            if (S.ground[b.h] < GMAX) {
              const k = S.ground[b.h]; S.ground[b.h]++;
              const hp = hivePos(b.h), o = groundSpots[k % 6];
              combs.push({ h: b.h, x: hp.x, y: hp.y - 2, z: 0, vz: 0, sx: hp.x, sy: hp.y - 2, tx: hp.x + o[0], ty: hp.y + o[1], age: 0 });
              SFX.pop();
            }
          }
        }
      } else {
        const st = Math.min(d, sp * dt);
        b.x += dx / d * st; b.y += dy / d * st + Math.sin(T * 9 + b.ph) * 0.25;
        b.dir = dx >= 0 ? 1 : -1;
      }
    } else if (b.st === 'sip') {
      active++;
      b.t -= dt;
      const f = S.flowers[b.tgt];
      b.y += Math.sin(T * 12 + b.ph) * 0.15;
      if (Math.random() < dt * 6) burstAt(b.x, b.y + 4, 'pollen', 1);
      if (f.s !== 3) { b.st = 'back'; continue; }
      if (b.t <= 0) {
        f.n--; f.res = Math.max(0, (f.res || 0) - 1); b.carry = 1; b.st = 'back';
        if (f.n <= 0) { f.s = 4; f.res = 0; const p = slotPos(b.tgt); burstAt(p.x, p.y - 6, 'leaf', 3); }
      }
    }
  }
  // ground combs pop animation
  for (const c of combs) {
    if (c.age < 1) { c.age = Math.min(1, c.age + dt * 2.6); const t = c.age; c.x = c.sx + (c.tx - c.sx) * t; c.y = c.sy + (c.ty - c.sy) * t; c.z = Math.sin(t * Math.PI) * 10; if (c.age >= 1) burstAt(c.x, c.y, 'dust', 2); }
  }
  // flying combs to hopper
  for (let i = fly.length - 1; i >= 0; i--) {
    const f = fly[i]; f.t += dt / f.d;
    if (f.t >= 1) { fly.splice(i, 1); S.queue++; S.chuted++; SFX.plunk(); hopJig = 0.25; }
  }
  if (hopJig > 0) hopJig -= dt;
  // collector bee
  if (S.lv.coll > 0) {
    if (!coll) coll = { x: HOP.x, y: HOP.y - 10, st: 'idle', t: 0.5, load: 0, dir: -1, h: 0 };
    const cs = 45 + 12 * S.lv.coll, cap = Math.min(5, S.lv.coll);
    if (coll.st === 'idle') {
      coll.t -= dt; coll.y += Math.sin(T * 4) * 0.2;
      if (coll.t <= 0) { let bh = -1, bn = 0; for (let h = 0; h < S.hives; h++) if (S.ground[h] > bn) { bn = S.ground[h]; bh = h; } if (bh >= 0) { coll.h = bh; coll.st = 'go'; } else coll.t = 0.5; }
    } else {
      const tgt = coll.st === 'go' ? (() => { const p = hivePos(coll.h); return { x: p.x, y: p.y + 2 }; })() : { x: HOP.x, y: HOP.y - 8 };
      const dx = tgt.x - coll.x, dy = tgt.y - coll.y, d = Math.hypot(dx, dy);
      coll.dir = dx >= 0 ? 1 : -1;
      if (d < 3) {
        if (coll.st === 'go') {
          let n = 0; for (let i = combs.length - 1; i >= 0 && n < cap; i--) if (combs[i].h === coll.h && combs[i].age >= 1) { combs.splice(i, 1); S.ground[coll.h]--; n++; }
          coll.load = n; coll.st = 'ret'; if (n) SFX.scoop();
        } else { S.queue += coll.load; S.chuted += coll.load; if (coll.load) { SFX.plunk(); hopJig = 0.25; } coll.load = 0; coll.st = 'idle'; coll.t = 0.2; }
      } else { const st = Math.min(d, cs * dt); coll.x += dx / d * st; coll.y += dy / d * st; }
    }
  }
  // mole gardener
  if (S.lv.mole > 0) {
    if (!mole) mole = { t: 1, i: -1, a: 0 };
    if (mole.i >= 0) { mole.a += dt; if (mole.a > 0.9) mole.i = -1; }
    mole.t -= dt;
    if (mole.t <= 0) {
      mole.t = 3.2 / S.lv.mole;
      const cand = []; for (let i = 0; i < S.slots; i++) if (S.flowers[i].s === 0 || S.flowers[i].s === 4) cand.push(i);
      if (cand.length) { const i = cand[(Math.random() * cand.length) | 0]; plantSlot(i, true); mole.i = i; mole.a = 0; }
    }
  }
  // belt
  if (S.queue > 0 && (!belt.length || belt[belt.length - 1].d >= 10)) { S.queue--; belt.push({ d: 0, v: BASE * valueMult(), k: 0, done: 0, p: 0 }); }
  const bs = beltSpeed(), pt = procTime();
  for (let i = 0; i < belt.length; i++) {
    const it = belt[i]; const ahead = i > 0 ? belt[i - 1].d - 10 : PATHLEN;
    let lim = Math.min(ahead, PATHLEN);
    let stop = false;
    for (let m = 0; m < 4; m++) {
      if (!S.m[m] || it.done & (1 << m)) continue;
      if (it.d <= MACHD[m] && it.d + bs * dt >= MACHD[m] - 0.01 || Math.abs(it.d - MACHD[m]) < 0.02) {
        if (it.d >= MACHD[m] - 0.5) {
          it.d = MACHD[m]; it.p += dt; machAnim[m] = 0.25; stop = true;
          if (it.p >= pt) {
            it.p = 0; it.done |= 1 << m; it.v *= MACH[m].mult; it.k = m + 1; SFX.machine(m);
            const mp = machPos(m); burstAt(mp.x, mp.y - 22, 'steam', 2);
          }
        } else lim = Math.min(lim, MACHD[m]);
        break;
      }
    }
    if (!stop) it.d = Math.min(lim, it.d + bs * dt);
  }
  // end of belt -> bin
  if (belt.length && belt[0].d >= PATHLEN - 0.01) {
    if (S.bin.length < binCap()) { const it = belt.shift(); S.bin.push({ k: it.k, v: it.v }); SFX.tap(); }
  }
  for (let m = 0; m < 4; m++) if (machAnim[m] > 0) machAnim[m] -= dt;
  // cart
  if (S.lv.cart > 0) {
    const park = SCN.w - 12, start = SCN.w + 26;
    if (cart.st === 'gone') { cart.x = start; cart.t -= dt; if (cart.t <= 0 && S.bin.length) cart.st = 'in'; }
    else if (cart.st === 'in') { cart.x -= 60 * dt; if (cart.x <= park) { cart.x = park; cart.st = 'load'; cart.t = 0.5; const n = Math.min(S.bin.length, 6 + 4 * S.lv.cart); cart.load = S.bin.splice(0, n); if (cart.load.length) SFX.tap(); } }
    else if (cart.st === 'load') { cart.t -= dt; if (cart.t <= 0) cart.st = 'out'; }
    else if (cart.st === 'out') { cart.x += 70 * dt; if (cart.x >= start) { sellItems(cart.load, SCN.w - 20, BIN.y - 6); cart.load = []; cart.st = 'gone'; cart.t = 8 / (1 + 0.5 * (S.lv.cart - 1)); } }
  }
  // events
  const ev = S.ev;
  ev.gold -= dt; ev.rain -= dt; ev.rush -= dt; ev.rac -= dt;
  if (ev.gold <= 0 && !gbee) { gbee = { t: 0, d: 9, y0: MEAD.y + 14 + Math.random() * (MEAD.h - 40), dir: Math.random() < 0.5 ? 1 : -1 }; ev.gold = 100 + Math.random() * 70; }
  if (gbee) { gbee.t += dt; const u = gbee.t / gbee.d; gbee.x = gbee.dir > 0 ? -10 + u * (SCN.w + 20) : SCN.w + 10 - u * (SCN.w + 20); gbee.y = gbee.y0 + Math.sin(gbee.t * 3) * 10; if (Math.random() < dt * 14) part(gbee.x, gbee.y, { vx: 0, vy: 6, life: 0.5, max: 0.5, col: '#fff1a8', sz: 1, tw: 1 }); if (u >= 1) gbee = null; }
  if (ev.rain <= 0 && rain <= 0) { rain = 13; ev.rain = 210 + Math.random() * 90; showBanner(L.rain, '#bfe6ff'); for (let i = 0; i < S.slots; i++) { const f = S.flowers[i]; if (f.s === 4 || f.s === 0) { f.s = 1; f.t = 0.2; f.k = (Math.random() * 6) | 0; } else if (f.s === 3) f.n = bloomNectar(); } }
  if (rain > 0) rain -= dt;
  if (!rush.on && ev.rush <= 0) { rush.on = 1; rush.t = 45; rush.n = 0; ev.rush = 420; showBanner(L.rush, '#ffe36e', 3); SFX.ding(); }
  if (rush.on) { rush.t -= dt; if (rush.t <= 0) { rush.on = 0; const md = rush.n >= 100 ? 3 : rush.n >= 50 ? 2 : rush.n >= 20 ? 1 : 0; if (rush.n > S.rushBest) S.rushBest = rush.n; if (md >= 2) S.paints[4] = 1; showBanner(L.rushEnd + ': ' + rush.n + ' ' + L.sold + (md ? '  ' + L.medal[md] : ''), md ? '#ffe36e' : C.cream, 3.5); if (md) { S.coins += md * 50 * S.hives; } SFX.ding(); } }
  if (ev.rac <= 0 && !rac) { rac = { x: -8, hp: 3, st: 'in', f: 0, hop: 0, steal: [] }; ev.rac = 110 + Math.random() * 60; showBanner(L.raccoon, '#ffd0a0'); SFX.squeak(); }
  if (rac) {
    rac.f += dt * 10; if (rac.hop > 0) rac.hop -= dt * 4;
    const tx = BIN.x - 6;
    if (rac.st === 'in') { rac.x += 20 * dt; if (rac.x >= tx) { rac.st = 'steal'; rac.t = 0.7; } }
    else if (rac.st === 'steal') { rac.t -= dt; if (rac.t <= 0) { rac.steal = S.bin.splice(0, Math.min(5, S.bin.length)); if (rac.steal.length) { floatText(rac.x, rac.y - 10, L.stole + ' ' + rac.steal.length, '#ff9a8a'); SFX.squeak(); } rac.st = 'out'; } }
    else if (rac.st === 'out' || rac.st === 'flee') { rac.x -= (rac.st === 'flee' ? 70 : 30) * dt; if (rac.x < -20) rac = null; }
  }
  // puppy guard
  if (S.lv.dog) {
    const home = BIN.x - 16;
    if (rac && rac.st !== 'flee' && rac.st !== 'out') { pup.st = 'chase'; const dx = rac.x + 6 - pup.x; pup.f = dx >= 0 ? 1 : -1; pup.x += Math.sign(dx) * Math.min(Math.abs(dx), 55 * dt); if (Math.abs(dx) < 4) { shoo(true); } }
    else { pup.st = 'home'; const dx = home - pup.x; if (Math.abs(dx) > 1) { pup.f = dx >= 0 ? 1 : -1; pup.x += Math.sign(dx) * Math.min(Math.abs(dx), 30 * dt); } else pup.f = -1; }
  }
  // particles
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.bounce && p.y > p.bounce) { p.y = p.bounce; p.vy *= -0.45; p.vx *= 0.7; }
  }
  for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.life -= dt; f.y -= dt * 14; if (f.life <= 0) floats.splice(i, 1); }
  for (const c of clouds) { c.x += c.v * dt; if (c.x > SCN.w + 40) c.x = -40; }
  // income estimate
  while (incomeLog.length && incomeLog[0][0] < T - 20) incomeLog.shift();
  // ambience
  if (AU.ctx) {
    AU.hum.gain.setTargetAtTime(Math.min(0.03, 0.0025 * active + (gbee ? 0.006 : 0)), AU.ctx.currentTime, 0.3);
    AU.mach.gain.setTargetAtTime(belt.length ? Math.min(0.2, 0.06 + 0.012 * belt.length) : 0.02, AU.ctx.currentTime, 0.4);
    AU.rain.gain.setTargetAtTime(rain > 0 ? 0.09 : 0, AU.ctx.currentTime, 0.5);
    birdT -= dt; if (birdT <= 0) { birdT = 3 + Math.random() * 6; if (rain <= 0) SFX.chirp(); }
  }
  saveT += dt; if (saveT > 6) { saveT = 0; save(); }
}
let birdT = 2, hopJig = 0;
function shoo(byDog) {
  if (!rac || rac.st === 'flee') return;
  rac.st = 'flee'; S.shoo++;
  if (rac.steal.length) { S.bin.push(...rac.steal.splice(0)); }
  const bonus = Math.round(20 * valueMult() * (1 + S.m.reduce((a, b) => a + b, 0)));
  S.coins += bonus; S.total += bonus;
  floatText(rac.x, LW - 6, L.shoo + ' +' + fmt(bonus), '#ffe36e');
  burstAt(rac.x, WORK.y + WORK.h - 6, 'dust', 10);
  if (byDog) SFX.bark(); else SFX.squeak();
}
const incomePerSec = () => { let s = 0; for (const [, v] of incomeLog) s += v; return s / 20; };

// ======================= Render =======================
let btns = [];
function button(x, y, w, h, fn, id) { btns.push({ x, y, w, h, fn, id }); }
function plate(x, y, w, h, fill, edge = C.ol, hi, lo) {
  ctx.fillStyle = edge; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
  ctx.fillStyle = fill; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  if (hi) { ctx.fillStyle = hi; ctx.fillRect(x + 2, y + 1, w - 4, 1); }
  if (lo) { ctx.fillStyle = lo; ctx.fillRect(x + 2, y + h - 2, w - 4, 1); }
}
function woodBtn(x, y, w, h, label, fn, col = C.w1, hiC = C.w4, loC = C.w3, tc = C.white, id) {
  const hov = hover && hover.id === id;
  plate(x, y, w, h, hov ? hiC : col, C.ol, hiC, loC);
  text(ctx, fit(label, w - 6), x + w / 2, y + Math.floor((h - CAP) / 2), tc, { a: 'c' });
  button(x, y, w, h, fn, id);
}
function draw() {
  btns = [];
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const ox = shake ? Math.round((Math.random() - 0.5) * shake) : 0, oy = shake ? Math.round((Math.random() - 0.5) * shake) : 0;
  ctx.save(); ctx.beginPath(); ctx.rect(SCN.x, SCN.y, SCN.w, SCN.h); ctx.clip(); ctx.translate(ox, oy);
  drawScene();
  ctx.restore();
  ctx.drawImage(bgMain, PANEL.x, PANEL.y, PANEL.w, PANEL.h, PANEL.x, PANEL.y, PANEL.w, PANEL.h);
  if (LAND) { ctx.fillStyle = C.ol; ctx.fillRect(PANEL.x, 0, 2, H); }
  const nb = btns.length; drawPanel(); if (screen !== 'game') btns.length = nb;
  drawHud();
  if (overlay) drawOverlay();
  if (screen === 'title') drawTitle();
}
function drawScene() {
  // sky + clouds
  ctx.drawImage(bgSky, 0, 0);
  for (const c of clouds) ctx.drawImage(SP.cloud[c.i], Math.round(c.x), c.y);
  ctx.drawImage(bgMain, 0, 0, SCN.w, SCN.h, 0, 0, SCN.w, SCN.h);
  if (rain > 0) { ctx.fillStyle = 'rgba(40,60,110,' + (0.18 * Math.min(1, rain, 13 - rain)) + ')'; ctx.fillRect(0, 0, SCN.w, MEAD.y + MEAD.h); }
  // meadow objects sorted by y
  const objs = [];
  for (let h = 0; h < S.hives; h++) { const p = hivePos(h); objs.push({ y: p.y, f: () => drawHive(h, p) }); }
  for (let i = 0; i < S.slots; i++) { const p = slotPos(i); objs.push({ y: p.y, f: () => drawFlower(i, p) }); }
  for (const c of combs) objs.push({ y: c.y, f: () => { if (c.z < 1) { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(Math.round(c.x) - 3, Math.round(c.y) + 1, 7, 1); } const hv = hover && hover.comb === c; ctx.drawImage(hv ? SP.itemHi : SP.item[0], Math.round(c.x) - 4, Math.round(c.y - c.z) - 6); } });
  const gp = { x: 70, y: MEAD.y + MEAD.h - 8 };
  objs.push({ y: gp.y, f: () => drawGranny(gp) });
  objs.sort((a, b) => a.y - b.y).forEach(o => o.f());
  // hopper
  const hj = hopJig > 0 ? Math.round(Math.sin(hopJig * 60) * 1) : 0;
  ctx.drawImage(SP.hopper, HOP.x - 13 + hj, HOP.y - 4);
  if (S.queue > 0) { text(ctx, '×' + S.queue, HOP.x, HOP.y - 18, C.hon1, { a: 'c' }); }
  // flying combs
  for (const f of fly) { const t = f.t; const x = f.x0 + (f.x1 - f.x0) * t, y = f.y0 + (f.y1 - f.y0) * t - Math.sin(t * Math.PI) * 22; ctx.drawImage(SP.item[0], Math.round(x) - 4, Math.round(y) - 4); }
  // bees
  for (const b of bees) drawBee(b.x, b.y, b.dir, SP.bee, SP.beeL, b.carry, b.ph);
  if (coll) { drawBee(coll.x, coll.y, coll.dir, SP.cbee, SP.cbeeL, 0, 1); if (coll.load) ctx.drawImage(SP.item[0], Math.round(coll.x) - 4, Math.round(coll.y) + 3); }
  if (gbee) { drawBee(gbee.x, gbee.y, gbee.dir, SP.gbee, SP.gbeeL, 0, 2); }
  // hive status bubbles: neighbouring full hives share one "Full" bubble so they never overlap
  const hst = [], hl = hudLayout(), hid = [hl.rush, hl.ban].filter(Boolean);
  const clear = (x, y, w, h) => hid.every(r => x + w <= r.x || x >= r.x + r.w || y + h <= r.y || y >= r.y + r.h);
  for (let h = 0; h < S.hives; h++) hst.push(S.ground[h] >= GMAX ? 2 : bees.some(b => b.h === h && b.hungry && b.st === 'home') ? 1 : 0);
  for (let h = 0; h < S.hives; h++) {
    const p = hivePos(h), bob = Math.round(Math.sin(T * 4 + h) * 1), by = p.y - 43 + bob;
    if (hst[h] === 1) { if (!clear(p.x - 7, by + 1, 15, 15)) continue; plate(p.x - 7, by + 1, 15, 15, C.white, C.ol); ctx.drawImage(SP.fl[0][3], 0, 0, 13, 9, p.x - 6, by + 4, 13, 9); }
    else if (hst[h] === 2 && (h % 3 === 0 || hst[h - 1] !== 2)) {
      let e = h; while (e + 1 < S.hives && (e + 1) % 3 !== 0 && hst[e + 1] === 2) e++;
      const cx = (p.x + hivePos(e).x) / 2, bw = Math.max(textW(L.full) + 8, hivePos(e).x - p.x + 14);
      const bx = Math.max(1, Math.round(cx - bw / 2));
      if (!clear(bx, by, bw, 16)) continue;
      plate(bx, by, bw, 16, C.white, C.ol);
      text(ctx, L.full, bx + bw / 2, by + 2, C.red, { a: 'c', o: null });
    }
  }
  // workshop
  drawWorkshop();
  // particles
  for (const p of parts) {
    if (p.img) { ctx.drawImage(p.img, Math.round(p.x) - 4, Math.round(p.y) - 4); continue; }
    if (p.tw && Math.random() < 0.3) continue;
    ctx.globalAlpha = p.fade ? Math.max(0, p.life / p.max) * 0.8 : 1;
    ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.sz, p.sz);
  }
  ctx.globalAlpha = 1;
  // rain
  if (rain > 0) {
    const a = Math.min(1, rain, 13 - rain);
    ctx.fillStyle = 'rgba(200,225,255,' + (0.65 * a) + ')';
    const n = Math.round(SCN.w * (MEAD.y + MEAD.h) / 90);
    for (let i = 0; i < n; i++) { const sx = (i * 73.13 + T * 40) % (SCN.w + 30) - 15, sy = (i * 37.7 + T * 230) % (MEAD.y + MEAD.h); ctx.fillRect(Math.round(sx - sy * 0.25 + 15), Math.round(sy), 1, 4); }
    ctx.fillStyle = 'rgba(220,240,255,' + (0.8 * a) + ')';
    for (let i = 0; i < 12; i++) { const k = Math.floor(T * 3 + i * 0.37); const rx = (k * 97 + i * 53) % SCN.w, ry = MEAD.y + 6 + (k * 61 + i * 29) % (MEAD.h - 10); const ph = (T * 3 + i * 0.37) % 1; const r = Math.round(ph * 3); ctx.fillRect(rx - r, ry, r * 2 + 1, 1); }
  }
  // floating texts
  for (const f of floats) { ctx.globalAlpha = Math.min(1, f.life * 2); const hw2 = Math.ceil(textW(f.s) / 2) + 2; text(ctx, f.s, Math.max(hw2, Math.min(SCN.w - hw2, Math.round(f.x))), Math.max(22, Math.round(f.y) - 4), f.col, { a: 'c' }); }
  ctx.globalAlpha = 1;
  // hint arrow
  const ht = hintTarget();
  if (ht && !overlay && screen === 'game') { const by = Math.round(Math.sin(T * 6) * 2); ctx.drawImage(SP.arrow, ht.x - 4, ht.y - 14 + by); }
  // scoop hover marker
  if (hover && hover.slot !== undefined) { const p = slotPos(hover.slot); ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = 0.7; ctx.strokeRect(p.x - 6.5, p.y - 15.5, 13, 17); ctx.globalAlpha = 1; }
}
function drawBee(x, y, dir, R, Lf, carry, ph) {
  const fr = (Math.floor(T * 22 + ph * 3) & 1);
  const img = (dir >= 0 ? R : Lf)[fr];
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(Math.round(x) - 2, Math.round(y) + 9, 5, 1);
  ctx.drawImage(img, Math.round(x) - 6, Math.round(y) - 5);
  if (carry) { ctx.fillStyle = C.hon1; ctx.fillRect(Math.round(x) - (dir >= 0 ? 1 : 0), Math.round(y) + 3, 2, 1); }
}
function drawHive(h, p) {
  ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(p.x - 10, p.y + 1, 21, 2);
  ctx.drawImage(SP.hive[S.paint], p.x - 10, p.y - 25);
  // nectar progress drips
  const n = hiveN[h];
  for (let k = 0; k < n; k++) { ctx.fillStyle = C.hon2; ctx.fillRect(p.x - 5 + k * 4, p.y - 15, 2, 2 + Math.round(Math.sin(T * 2 + k) + 1)); }
}
function drawFlower(i, p) {
  const f = S.flowers[i];
  const st = f.s === 0 ? 0 : f.s === 1 ? (f.t < 0.2 ? 0 : 1) : f.s === 2 ? 2 : f.s === 3 ? 3 : 4;
  const sway = st >= 2 && st < 4 ? Math.round(Math.sin(T * 1.6 + i * 0.7) * 0.6) : 0;
  ctx.drawImage(SP.fl[f.k][st], p.x - 6 + sway, p.y - 15);
  if (f.s === 3 && f.n > 0) { for (let k = 0; k < Math.min(6, f.n); k++) { ctx.fillStyle = C.hon1; ctx.fillRect(p.x - 5 + k * 2, p.y + 2, 1, 1); } }
  if (mole && mole.i === i) { const up = Math.min(1, Math.sin(Math.min(1, mole.a / 0.9) * Math.PI) * 1.4); const mh = Math.round(up * 8); ctx.drawImage(SP.mound, p.x - 2, p.y - 1); if (mh > 0) ctx.drawImage(SP.mole, 0, 0, 12, mh + 1, p.x + 1, p.y - mh, 12, mh + 1); }
}
function drawGranny(p) {
  const q = QUESTS[S.q]; const ready = q && q.p()[0] >= q.p()[1];
  const fr = ready ? (Math.floor(T * 4) & 1) : (Math.floor(T * 0.8) % 5 === 0 ? 1 : 0);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(p.x - 5, p.y, 12, 2);
  ctx.drawImage(SP.gran[fr], p.x - 7, p.y - 20 + (ready ? -Math.abs(Math.round(Math.sin(T * 8))) : 0));
  if (ready) { const by = p.y - 38 + Math.round(Math.sin(T * 5)); plate(p.x - 5, by, 11, 15, '#ffe36e', C.ol); text(ctx, '!', p.x + 1, by + 2, C.red, { a: 'c', o: null }); }
  button(p.x - 8, p.y - 22, 16, 24, () => { if (ready) claimQuest(); else { tab = 0; SFX.tap(); } }, 'granny');
}
function drawWorkshop() {
  const sw = SCN.w;
  const off = (T * beltSpeed()) % 8;
  // upper belt (moving left)
  const drawHBelt = (x0, x1, y, dirLeft) => {
    ctx.fillStyle = C.belt1; ctx.fillRect(x0, y, x1 - x0, 4); ctx.fillStyle = C.belt3; ctx.fillRect(x0, y, x1 - x0, 1);
    ctx.fillStyle = C.belt2; ctx.fillRect(x0, y + 4, x1 - x0, 2);
    ctx.fillStyle = C.ol; ctx.fillRect(x0, y + 6, x1 - x0, 1); ctx.fillRect(x0, y - 1, x1 - x0, 1);
    ctx.fillStyle = C.chev;
    for (let x = x0 + (dirLeft ? 8 - off : off) - 8; x < x1; x += 8) {
      if (x < x0 + 1 || x > x1 - 4) continue;
      if (dirLeft) { ctx.fillRect(Math.round(x) + 2, y + 1, 1, 1); ctx.fillRect(Math.round(x) + 1, y + 2, 1, 1); ctx.fillRect(Math.round(x) + 2, y + 3, 1, 1); ctx.fillRect(Math.round(x) + 3, y + 1, 1, 1); ctx.fillRect(Math.round(x) + 2, y + 2, 1, 1); ctx.fillRect(Math.round(x) + 3, y + 3, 1, 1); }
      else { ctx.fillRect(Math.round(x) + 1, y + 1, 1, 1); ctx.fillRect(Math.round(x) + 2, y + 2, 1, 1); ctx.fillRect(Math.round(x) + 1, y + 3, 1, 1); ctx.fillRect(Math.round(x), y + 1, 1, 1); ctx.fillRect(Math.round(x) + 1, y + 2, 1, 1); ctx.fillRect(Math.round(x), y + 3, 1, 1); }
    }
    ctx.fillStyle = C.m3; for (let x = x0 + 3; x < x1; x += 10) ctx.fillRect(x, y + 4, 2, 2);
  };
  drawHBelt(10, sw - 12, U, true);
  drawHBelt(10, sw - 64, LW, false);
  // lift (moving down)
  ctx.fillStyle = C.belt1; ctx.fillRect(10, U, 9, LW - U + 4); ctx.fillStyle = C.ol; ctx.fillRect(9, U, 1, LW - U + 4); ctx.fillRect(19, U, 1, LW - U + 4);
  ctx.fillStyle = C.chev; for (let y = U + 4 + off; y < LW; y += 8) { ctx.fillRect(12, Math.round(y), 1, 1); ctx.fillRect(13, Math.round(y) + 1, 1, 1); ctx.fillRect(14, Math.round(y) + 2, 1, 1); ctx.fillRect(15, Math.round(y) + 1, 1, 1); ctx.fillRect(16, Math.round(y), 1, 1); }
  // items on belt
  for (const it of belt) { const p = posAt(it.d); const img = SP.item[it.k]; ctx.drawImage(img, Math.round(p.x - img.width / 2), Math.round(p.y - img.height + 1)); }
  // machines
  for (let m = 0; m < 4; m++) {
    const mp = machPos(m);
    if (S.m[m]) {
      const fr = machAnim[m] > 0 ? (Math.floor(T * 10) & 1) : 0;
      const jig = machAnim[m] > 0 ? (Math.floor(T * 20) & 1) : 0;
      ctx.drawImage(SP.mach[m][fr], mp.x - 15, mp.y - 22 - jig);
      ctx.fillStyle = machAnim[m] > 0 ? (Math.floor(T * 8) & 1 ? '#ffe36e' : C.hon3) : '#7dff8a'; ctx.fillRect(mp.x + 9, mp.y - 7 - jig, 2, 2);
    } else {
      ctx.globalAlpha = 0.35 + 0.1 * Math.sin(T * 2);
      ctx.strokeStyle = '#ffffff'; ctx.setLineDash([2, 2]); ctx.strokeRect(mp.x - 12.5, mp.y - 18.5, 25, 19); ctx.setLineDash([]);
      if (screen === 'game') {
      ctx.globalAlpha = 0.85; ctx.drawImage(SP.coin, mp.x - Math.round((textW(fmt(MACH[m].cost)) + 10) / 2), mp.y - 13); text(ctx, fmt(MACH[m].cost), mp.x + 5, mp.y - 15, C.white, { a: 'c' }); }
      ctx.globalAlpha = 1;
    }
  }
  // lantern glow
  ctx.globalCompositeOperation = 'lighter';
  for (let x = 30; x < sw - 20; x += 78) {
    const fl = 0.08 + Math.sin(T * 7 + x) * 0.01;
    const gr = ctx.createRadialGradient(x, WORK.y + 9, 1, x, WORK.y + 9, 26);
    gr.addColorStop(0, 'rgba(255,190,90,' + (fl * 2) + ')'); gr.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = gr; ctx.fillRect(x - 26, WORK.y, 52, 36);
  }
  ctx.globalCompositeOperation = 'source-over';
  for (let x = 30; x < sw - 20; x += 78) { ctx.fillStyle = C.m4; ctx.fillRect(x, WORK.y + 5, 1, 2); ctx.fillStyle = C.ol; ctx.fillRect(x - 2, WORK.y + 7, 5, 5); ctx.fillStyle = '#ffd27a'; ctx.fillRect(x - 1, WORK.y + 8, 3, 3); ctx.fillStyle = '#fff4c8'; ctx.fillRect(x, WORK.y + 9, 1, 1); }
  // bin
  ctx.drawImage(SP.binBack, BIN.x, BIN.y);
  const n = S.bin.length;
  for (let i = 0; i < Math.min(n, 16); i++) { const it = S.bin[i]; const img = SP.item[it.k]; const col = i % 8, row = (i / 8) | 0; ctx.drawImage(img, BIN.x + 3 + col * 4, BIN.y + 6 - row * 4 - (col % 2)); }
  ctx.drawImage(SP.binFront, BIN.x - 1, BIN.y + 8);
  const fullBin = n >= binCap();
  const signW = textW(L.sell) + 12;
  const sx = Math.round(BIN.x + BIN.w / 2 - signW / 2), sy = BIN.y - 20;
  ctx.fillStyle = C.w3; ctx.fillRect(sx + 3, sy + 15, 1, 6); ctx.fillRect(sx + signW - 4, sy + 15, 1, 6);
  const hv = hover && hover.id === 'bin';
  plate(sx, sy, signW, 16, n ? (hv ? '#fff4c8' : C.cream) : C.cream2, C.ol, '#fff8e0', C.cream3);
  text(ctx, L.sell, sx + signW / 2, sy + 2, n ? C.red : C.txt2, { a: 'c', o: null });
  ctx.drawImage(SP.bell, sx + signW - 2, sy - 3 + (n && Math.floor(T * 3) % 4 === 0 ? -1 : 0));
  text(ctx, n + '/' + binCap(), BIN.x + BIN.w / 2, BIN.y + 7, fullBin ? '#ff9a8a' : C.cream, { a: 'c' });
  button(Math.min(BIN.x - 2, sx), sy - 2, Math.max(BIN.w + 4, signW), BIN.h + 24, trySell, 'bin');
  // cart
  if (S.lv.cart > 0 && cart.st !== 'gone') { const cy = WORK.y + WORK.h - 16; ctx.drawImage(SP.cart, Math.round(cart.x) - 12, cy); for (let i = 0; i < Math.min(5, cart.load.length); i++) ctx.drawImage(SP.item[cart.load[i].k], Math.round(cart.x) - 9 + i * 3, cy - 5); }
  // puppy
  if (S.lv.dog) { if (!pup.x) pup.x = BIN.x - 16; const fr = pup.st === 'chase' ? Math.floor(T * 10) & 1 : Math.floor(T * 3) & 1; const img = (pup.f >= 0 ? SP.pup : SP.pupL)[fr]; ctx.drawImage(img, Math.round(pup.x) - 8, WORK.y + WORK.h - 15); }
  // raccoon
  if (rac) {
    const fr = rac.st === 'steal' ? 0 : Math.floor(rac.f) & 1; const goingLeft = rac.st === 'out' || rac.st === 'flee';
    const img = (goingLeft ? SP.racL : SP.rac)[fr]; const ry = WORK.y + WORK.h - 15 - Math.round(Math.max(0, rac.hop) * 6);
    rac.y = ry;
    ctx.drawImage(img, Math.round(rac.x) - 9, ry);
    if (rac.steal.length) ctx.drawImage(SP.item[rac.steal[0].k], Math.round(rac.x) + (goingLeft ? -10 : 6), ry + 1);
    if (rac.st !== 'flee') for (let k = 0; k < rac.hp; k++) { ctx.fillStyle = C.red; ctx.fillRect(Math.round(rac.x) - 4 + k * 3, ry - 4, 2, 2); }
  }
}
const HUD_H = 16;
function hudPlate(x, y, label, col, fill = 'rgba(42,26,36,.78)', hi) {
  const w = textW(label) + 10;
  plate(x, y, w, HUD_H, fill, C.ol, hi);
  text(ctx, label, x + 5, y + 2, col, { o: null });
  return w;
}
// HUD row: timer / season / golden / rush plaques; words are dropped before anything moves to a 2nd row
function hudLayout() {
  const room = SCN.w - 26, sp = 3;
  const cl = clock(S.time), items = [{ l: L.time + ' ' + cl, s: cl, col: C.cream }];
  if (S.season > 1) items.push({ l: L.season + ' ' + S.season, s: 'S' + S.season, col: '#c9b6ff' });
  if (golden > 0) items.push({ l: '×2 ' + Math.ceil(golden) + ' s', s: '×2 ' + Math.ceil(golden) + ' s', col: C.txt, gold: 1 });
  const rt = rush.on ? L.rushT + ' ' + Math.ceil(rush.t) + ' s · ' + rush.n : null;
  const wOf = (labs, withRush) => labs.reduce((a, l) => a + textW(l) + 10 + sp, 0) + (withRush ? textW(rt) + 10 + sp : 0);
  let labs = items.map(i => i.l), inRow = !!rt;
  if (wOf(labs, inRow) > room) { labs = items.map(i => i.s); if (wOf(labs, inRow) > room) inRow = false; if (wOf(labs, false) > room) labs = items.map(i => i.l); }
  if (wOf(labs, false) > room) labs = items.map(i => i.s);
  const out = { items: [], rush: null, ban: null };
  let x = 3;
  items.forEach((it, i) => { out.items.push({ x, lab: labs[i], col: it.col, gold: it.gold }); x += textW(labs[i]) + 10 + sp; });
  if (rt) { const w = textW(rt) + 10; out.rush = inRow ? { x, y: 3, w, h: HUD_H, t: rt } : { x: SCN.w - w - 3, y: 22, w, h: HUD_H, t: rt }; }
  if (banner) {
    const lines = wrap(banner.s, SCN.w - 30);
    const w = Math.max(...lines.map(l => textW(l))) + 14, h = lines.length * 13 + 7;
    const y = out.rush && out.rush.y > 3 ? out.rush.y + HUD_H + 3 : 22;
    out.ban = { x: Math.round(SCN.w / 2 - w / 2), y, w, h, lines };
  }
  return out;
}
function drawHud() {
  if (screen !== 'game') return;
  // sound toggle (top right of the scene)
  const sx = SCN.w - 20;
  plate(sx, 3, 17, HUD_H, 'rgba(42,26,36,.78)', C.ol);
  ctx.drawImage(SP.snd[AU.on ? 1 : 0], sx + 3, 6);
  button(sx - 2, 1, 21, HUD_H + 4, () => { AU.on = !AU.on; auApply(); save(); }, 'snd');
  const hl = hudLayout();
  for (const it of hl.items) it.gold ? hudPlate(it.x, 3, it.lab, it.col, '#ffd23f', '#fff1a8') : hudPlate(it.x, 3, it.lab, it.col);
  if (hl.rush) { const r = hl.rush; plate(r.x, r.y, r.w, r.h, '#ff6f61', C.ol, '#ff9f94', '#c84a3e'); text(ctx, r.t, r.x + 5, r.y + 2, C.white, { o: '#a83a33' }); }
  if (hl.ban) {
    const B = hl.ban, a = Math.min(1, banner.t * 2, (banner.max - banner.t) * 4); ctx.globalAlpha = a;
    plate(B.x, B.y, B.w, B.h, 'rgba(42,26,36,.88)', C.ol);
    B.lines.forEach((l, i) => text(ctx, l, SCN.w / 2, B.y + 4 + i * 13, banner.col, { a: 'c', o: null }));
    ctx.globalAlpha = 1;
  }
  // golden bee button
  if (gbee) button(gbee.x - 9, gbee.y - 9, 18, 18, () => { golden = Math.max(golden, 30); burstAt(gbee.x, gbee.y, 'spark', 24); floatText(gbee.x, gbee.y - 8, L.golden2 + ' ×2', '#ffe36e'); SFX.ding(); gbee = null; }, 'gbee');
  if (rac && rac.st !== 'flee') button(rac.x - 11, (rac.y || LW) - 6, 22, 20, () => { rac.hp--; rac.hop = 1; SFX.squeak(); burstAt(rac.x, rac.y + 6, 'dust', 4); if (rac.hp <= 0) shoo(false); }, 'rac');
}
let cardRects = {};
const CARD_H = 52, CARD_GAP = 3, HEAD_H = 32, QUEST_H = 58, TAB_H = 18;
function drawPanel() {
  const P = PANEL;
  cardRects = {};
  const pad = 4;
  // header: coins
  const hx = P.x + pad, hy = P.y + pad, hw = P.w - pad * 2;
  plate(hx, hy, hw, HEAD_H, C.cream, C.ol, '#fff8e0', C.cream3);
  ctx.drawImage(SP.coin, hx + 4, hy + 7, 18, 18);
  const inc = '+' + fmt(incomePerSec()) + L.perS;
  const adw = textW(L.adx2) + 12;
  const rw = Math.max(adw, textW(inc) + 4, textW(clock(adCd)) + 4);
  const cs = textW(fmt(S.coins), 2) + 26 + 6 + rw <= hw - 4 ? 2 : 1;
  text(ctx, fmt(S.coins), hx + 26, cs === 2 ? hy + 5 : hy + 10, C.hon2, { s: cs, hi: C.hon1 });
  text(ctx, inc, hx + hw - 5, hy + 3, C.txt2, { a: 'r', o: null });
  const adx = hx + hw - adw - 3;
  if (adCd <= 0) woodBtn(adx, hy + 15, adw, 15, L.adx2, adBoost, '#8e5bd8', '#b38cff', '#5f3a9e', C.white, 'ad');
  else text(ctx, clock(adCd), hx + hw - 5, hy + 17, C.cream3, { a: 'r', o: null });
  // quest card
  const qy = hy + HEAD_H + 3, qh = QUEST_H;
  const q = QUESTS[S.q];
  const flash = questFlash > 0 && (Math.floor(T * 10) & 1);
  plate(hx, qy, hw, qh, flash ? '#fff4c8' : C.cream, C.ol, '#fff8e0', C.cream3);
  ctx.drawImage(SP.portrait, hx + 3, qy + 4);
  const tx = hx + 29, tw = hw - 33;
  text(ctx, L.granny, tx, qy + 4, C.hon3, { o: null });
  if (q) text(ctx, (S.q + 1) + '/' + QUESTS.length, hx + hw - 5, qy + 4, C.txt2, { a: 'r', o: null });
  const two = str => { const ls = wrap(str, tw); return ls.length > 2 ? [ls[0], fit(ls.slice(1).join(' '), tw)] : ls; };
  if (q) {
    const [a, b] = q.p(); const done = a >= b;
    if (done) {
      text(ctx, fit(L.done, tw), tx, qy + 18, C.grnD, { o: null });
      woodBtn(tx, qy + qh - 21, tw, 17, L.claim + (q.r ? '  +' + fmt(q.r) : ''), claimQuest, C.grn, '#8be07a', C.grnD, C.white, 'claim');
    } else {
      two(tr(q.t)).forEach((l, i) => text(ctx, l, tx, qy + 18 + i * 13, C.txt, { o: null }));
      const by = qy + qh - 10;
      ctx.fillStyle = C.ol; ctx.fillRect(tx, by, tw, 6); ctx.fillStyle = C.cream3; ctx.fillRect(tx + 1, by + 1, tw - 2, 4);
      ctx.fillStyle = C.hon2; ctx.fillRect(tx + 1, by + 1, Math.round((tw - 2) * Math.min(1, a / b)), 4);
    }
  } else {
    two(S.won ? L.soon : L.allDone).forEach((l, i) => text(ctx, l, tx, qy + 18 + i * 13, C.txt, { o: null }));
  }
  // tabs: widths follow their labels
  const ty = qy + qh + 3;
  const labs = TABS.map(f => f()), lw = labs.map(l => textW(l) + 8);
  const extra = Math.max(0, Math.floor((hw + 1 - lw.reduce((a, b) => a + b + 1, 0)) / 4));
  let tx0 = hx;
  for (let i = 0; i < 4; i++) {
    const on = tab === i; const x = tx0, w = i === 3 ? hx + hw - x : lw[i] + extra;
    tx0 += w + 1;
    plate(x, ty + (on ? 0 : 2), w, on ? TAB_H : TAB_H - 2, on ? C.hon2 : '#6a4029', C.ol, on ? C.hon1 : '#8a5532', on ? C.hon3 : '#4a2c20');
    text(ctx, fit(labs[i], w - 4), x + w / 2, ty + (on ? 3 : 4), on ? C.white : C.cream2, { a: 'c', o: on ? C.ol : null });
    button(x, ty, w, TAB_H, () => { tab = i; scroll = 0; SFX.tap(); }, 'tab' + i);
  }
  // list
  const ly = ty + TAB_H + 3, lh = P.y + P.h - ly - pad;
  LIST = { x: hx, y: ly, w: hw, h: lh };
  ctx.save(); ctx.beginPath(); ctx.rect(hx - 1, ly, hw + 2, lh); ctx.clip();
  const cols = Math.max(1, Math.floor((hw + CARD_GAP) / (196 + CARD_GAP))); const cw = Math.floor((hw - (cols - 1) * CARD_GAP) / cols), ch = CARD_H;
  let items;
  if (tab < 3) items = SHOP.filter(s => s.tab === tab && !(s.hide && s.hide()));
  else items = PAINTS.map((p, i) => ({ paint: i }));
  const rows = Math.ceil(items.length / cols);
  maxScroll = Math.max(0, rows * (ch + CARD_GAP) - CARD_GAP - lh);
  scroll = Math.max(0, Math.min(maxScroll, scroll));
  const sbw = maxScroll > 0 ? 4 : 0; // keep the cards clear of the scrollbar
  items.forEach((it, i) => {
    const col = i % cols, row = (i / cols) | 0;
    const x = hx + col * (cw + CARD_GAP), y = Math.round(ly + row * (ch + CARD_GAP) - scroll);
    if (y > ly + lh || y + ch < ly) return;
    const w = col === cols - 1 ? cw - sbw : cw;
    if (it.paint !== undefined) drawPaintCard(it.paint, x, y, w, ch); else drawCard(it, x, y, w, ch);
  });
  ctx.restore();
  if (maxScroll > 0) {
    const sh = Math.max(10, lh * lh / (lh + maxScroll)), sy = ly + (lh - sh) * (scroll / maxScroll);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(hx + hw - 2, ly, 3, lh); ctx.fillStyle = C.cream2; ctx.fillRect(hx + hw - 2, Math.round(sy), 3, Math.round(sh));
  }
}
let LIST = { x: 0, y: 0, w: 0, h: 0 }, maxScroll = 0;
// shared card frame: icon box, name, one description line; returns the text column
function cardBase(x, y, w, h, fill, hiC, loC, boxC, img, locked, name, nameC, desc, descC) {
  plate(x, y, w, h, fill, C.ol, hiC, loC);
  const by = y + Math.round((h - 30) / 2);
  plate(x + 4, by, 30, 30, boxC, C.cream3);
  const s = img.width * 2 <= 28 && img.height * 2 <= 28 ? 2 : 1;
  const iw = Math.min(img.width * s, 28), ih = Math.min(img.height * s, 28);
  ctx.drawImage(img, 0, 0, Math.min(img.width, 28 / s), Math.min(img.height, 28 / s), x + 5 + Math.round((28 - iw) / 2), by + 1 + Math.round((28 - ih) / 2), iw, ih);
  if (locked) ctx.drawImage(SP.lock, x + 26, by + 21);
  const tx = x + 39, tw = w - 39 - 5;
  text(ctx, fit(name, tw), tx, y + 5, nameC, { o: null });
  text(ctx, fit(desc, tw), tx, y + 19, descC, { o: null });
  return { tx, tw };
}
function drawCard(it, x, y, w, h) {
  const lvl = it.lvl(), max = it.max(), maxed = lvl >= max;
  const lock = !maxed && it.lock ? it.lock() : null;
  const c = it.cost(); const afford = S.coins >= c;
  const hv = hover && hover.id === 'card:' + it.id;
  const fill = it.gold ? (hv ? '#d9ecff' : '#c4e1ff') : lock ? '#d9c9a6' : (hv ? '#fff4d4' : C.cream);
  const { tx } = cardBase(x, y, w, h, fill, it.gold ? '#e8f4ff' : '#fff8e0', it.gold ? '#8fb8e8' : C.cream3, it.gold ? '#9fcaf5' : C.cream2,
    it.icon(), !!lock, tr(it.n), it.gold ? C.blueD : C.txt, lock || it.d(), lock ? C.redD : C.txt2);
  // price / max tag (bottom right)
  const pw = Math.max(40, textW(maxed ? L.max : fmt(c)) + (maxed ? 12 : 22)), px = x + w - pw - 4, py = y + h - 19;
  // pips (bottom left of the text column)
  if (max > 1 && max <= 10) { const st = Math.min(5, Math.floor((px - 4 - tx) / max)); for (let k = 0; k < max; k++) { ctx.fillStyle = k < lvl ? C.hon2 : C.cream3; ctx.fillRect(tx + k * st, py + 6, st - 1, 4); } }
  else if (max > 10) text(ctx, (FR() ? 'Niv. ' : 'Lv ') + lvl, tx, py + 2, C.txt2, { o: null });
  if (maxed) { plate(px, py, pw, 16, C.cream3, C.ol); text(ctx, L.max, px + pw / 2, py + 2, C.txt, { a: 'c', o: null }); }
  else {
    const ok = afford && !lock;
    plate(px, py, pw, 16, ok ? C.grn : C.red, C.ol, ok ? '#8be07a' : '#ff8a7e', ok ? C.grnD : C.redD);
    ctx.drawImage(SP.coin, px + 3, py + 4, 9, 9);
    text(ctx, fmt(c), px + 14 + (pw - 14) / 2, py + 2, C.white, { a: 'c', o: ok ? C.grnD : C.redD });
  }
  cardRects[it.id] = { x: x + w / 2, y: y + 2 };
  if (y + h > LIST.y && y < LIST.y + LIST.h) button(x, Math.max(y, LIST.y), w, Math.min(y + h, LIST.y + LIST.h) - Math.max(y, LIST.y), () => buy(it), 'card:' + it.id);
}
function drawPaintCard(i, x, y, w, h) {
  const p = PAINTS[i], owned = S.paints[i], eq = S.paint === i;
  const hv = hover && hover.id === 'paint' + i;
  cardBase(x, y, w, h, eq ? '#fff1b8' : owned ? (hv ? '#fff4d4' : C.cream) : '#d9c9a6', '#fff8e0', C.cream3, C.cream2,
    SP.hive[i], !owned, tr(p.n), C.txt, owned ? L.paint : tr(p.how), owned ? C.txt2 : C.redD);
  const lab = eq ? L.equipped : owned ? L.equip : L.locked; const pw = textW(lab) + 12, px = x + w - pw - 4, py = y + h - 19;
  plate(px, py, pw, 16, eq ? C.hon2 : owned ? C.blue : C.cream3, C.ol, eq ? C.hon1 : owned ? '#8cc8ff' : null, eq ? C.hon3 : owned ? C.blueD : null);
  text(ctx, lab, px + pw / 2, py + 2, owned ? C.white : C.txt2, { a: 'c', o: eq ? C.hon4 : owned ? C.blueD : null });
  if (y + h > LIST.y && y < LIST.y + LIST.h) button(x, Math.max(y, LIST.y), w, Math.min(y + h, LIST.y + LIST.h) - Math.max(y, LIST.y), () => { if (owned) { S.paint = i; SFX.buy(); save(); } else SFX.err(); }, 'paint' + i);
}
function hintTarget() {
  const q = S.q;
  if (q === 0) { for (let i = 0; i < S.slots; i++) if (S.flowers[i].s === 0 || S.flowers[i].s === 4) { const p = slotPos(i); return { x: p.x, y: p.y - 6 }; } }
  if (q === 1 && combs.length && S.chuted < 3) { const c = combs[0]; return { x: Math.round(c.x), y: Math.round(c.y) - 4 }; }
  if (q === 2 && S.bin.length && S.sold < 1) return { x: BIN.x + BIN.w / 2, y: BIN.y - 16 };
  return null;
}
function drawBoard(w, h) {
  const x = Math.round(W / 2 - w / 2), y = Math.round(H / 2 - h / 2);
  ctx.fillStyle = 'rgba(20,10,20,.55)'; ctx.fillRect(0, 0, W, H);
  plate(x, y, w, h, C.w1, C.ol, C.w4, C.w3);
  for (let yy = y + 5; yy < y + h - 3; yy += 8) { ctx.fillStyle = C.w2; ctx.fillRect(x + 2, yy, w - 4, 1); }
  plate(x + 6, y + 6, w - 12, h - 12, C.cream, C.ol, '#fff8e0', C.cream3);
  [[x + 3, y + 3], [x + w - 5, y + 3], [x + 3, y + h - 5], [x + w - 5, y + h - 5]].forEach(([a, b]) => { ctx.fillStyle = C.m2; ctx.fillRect(a, b, 2, 2); });
  return { x, y };
}
// big modal title: 2x if it fits, else 1x
function title2(s, cx, y, col, maxW) { const sc = textW(s, 2) <= maxW ? 2 : 1; text(ctx, fit(s, maxW), cx, sc === 2 ? y : y + 6, col, { a: 'c', s: sc, o: sc === 2 ? C.ol : null }); return sc; }
function drawOverlay() {
  if (overlay.k === 'gift') {
    const w = Math.min(W - 16, 236);
    const line = L.giftT + '  +' + fmt(overlay.c);
    const lines = wrap(line, w - 24);
    const h = 30 + 24 + 22 + lines.length * 13 + 8 + 20 + 12; const { x, y } = drawBoard(w, h);
    title2(L.gift, x + w / 2, y + 13, C.hon3, w - 24);
    ctx.drawImage(SP.gbee[Math.floor(T * 20) & 1], x + w / 2 - 12, y + 44 + Math.round(Math.sin(T * 4) * 2), 24, 16);
    lines.forEach((l, i) => text(ctx, l, x + w / 2, y + 68 + i * 13, C.txt, { a: 'c', o: null }));
    woodBtn(x + w / 2 - 36, y + h - 32, 72, 18, L.ok, () => { golden = Math.max(golden, 60); S.coins += overlay.c; S.total += overlay.c; S.gift = today(); overlay = null; SFX.ding(); save(); }, C.grn, '#8be07a', C.grnD, C.white, 'giftok');
  } else if (overlay.k === 'win') {
    const w = Math.min(W - 12, 320), iw = w - 24;
    const jelly = wrap(L.jelly, iw), soon = wrap(L.soon, iw), best = S.best.slice(0, 3);
    const ribH = H >= 300 ? 34 : 0;
    const bw = Math.floor((w - 30) / 2), stack = Math.max(textW(L.again), textW(L.keep)) + 12 > bw;
    let h = 12 + ribH + (ribH ? 4 : 0) + 28 + 13 + 4 + 13 + best.length * 13 + 4 + jelly.length * 13 + 6 + (stack ? 40 : 18) + 5 + soon.length * 13 + 10;
    h = Math.min(H - 8, h);
    const { x, y } = drawBoard(w, h);
    let yy = y + 12;
    if (ribH) { ctx.drawImage(SP.ribbon, x + w / 2 - 13, yy, 26, 34); yy += ribH + 4; }
    else { ctx.drawImage(SP.ribbon, x + 12, y + 10); ctx.drawImage(SP.ribbon, x + w - 27, y + 10); }
    const wsc = title2(L.win, x + w / 2, yy, C.blueD, ribH ? iw : iw - 34); yy += wsc === 2 ? 28 : 20;
    text(ctx, fit(L.time + ' ' + clock(S.best.length ? S.time : 0) + ' · ' + L.season + ' ' + S.season, iw), x + w / 2, yy, C.txt, { a: 'c', o: null }); yy += 17;
    text(ctx, L.best, x + w / 2, yy, C.hon3, { a: 'c', o: null }); yy += 13;
    best.forEach((b, i) => { text(ctx, fit((i + 1) + '. ' + clock(b.t) + ' (' + L.season + ' ' + b.s + ')', iw), x + w / 2, yy, C.txt2, { a: 'c', o: null }); yy += 13; });
    yy += 4;
    jelly.forEach(l => { text(ctx, l, x + w / 2, yy, '#7f55cc', { a: 'c', o: null }); yy += 13; });
    yy += 6;
    if (stack) {
      woodBtn(x + 12, yy, w - 24, 18, L.again, () => newSeason(), '#7f55cc', '#a885ee', '#5c3a9e', C.white, 'ns');
      woodBtn(x + 12, yy + 22, w - 24, 18, L.keep, () => { overlay = null; }, C.grn, '#8be07a', C.grnD, C.white, 'kp');
      yy += 45;
    } else {
      woodBtn(x + 10, yy, bw, 18, L.again, () => newSeason(), '#7f55cc', '#a885ee', '#5c3a9e', C.white, 'ns');
      woodBtn(x + w - 10 - bw, yy, bw, 18, L.keep, () => { overlay = null; }, C.grn, '#8be07a', C.grnD, C.white, 'kp');
      yy += 23;
    }
    soon.forEach(l => { text(ctx, l, x + w / 2, yy, C.txt2, { a: 'c', o: null }); yy += 13; });
  } else if (overlay.k === 'reset') {
    const w = Math.min(W - 16, 220), iw = w - 24;
    const sub = wrap(L.resetT, iw);
    const h = 14 + 13 + 6 + sub.length * 13 + 8 + 18 + 12; const { x, y } = drawBoard(w, h);
    text(ctx, fit(L.reset, iw), x + w / 2, y + 13, C.redD, { a: 'c', o: null });
    sub.forEach((l, i) => text(ctx, l, x + w / 2, y + 32 + i * 13, C.txt2, { a: 'c', o: null }));
    const bw = Math.floor((w - 36) / 2);
    woodBtn(x + 12, y + h - 30, bw, 18, L.yes, () => { S = fresh(); bees = []; syncBees(); rebuildCombs(); belt = []; renderBG(); overlay = null; screen = 'game'; save(); }, C.red, '#ff8a7e', C.redD, C.white, 'ry');
    woodBtn(x + w - 12 - bw, y + h - 30, bw, 18, L.no, () => { overlay = null; }, C.grn, '#8be07a', C.grnD, C.white, 'rn');
  }
}
function drawTitle() {
  ctx.fillStyle = 'rgba(20,10,20,.25)'; ctx.fillRect(0, 0, W, H);
  // hanging sign
  const title1 = 'HONEY', title2 = 'HOLLOW';
  const CX = LAND ? Math.round(SCN.w / 2) : Math.round(W / 2), AW = LAND ? SCN.w : W;
  const sc = Math.max(1, Math.min(4, Math.floor((AW - 60) / (textW(title2) + 4)), Math.floor((H * 0.4 - 24) / (CAP * 2 + 4))));
  const sw = textW(title2, sc) + 16 + 12 * sc, sh = sc * (CAP * 2 + 4) + 24;
  const x = Math.round(CX - sw / 2), y = Math.round(H * 0.1);
  ctx.fillStyle = '#8a6a3a'; ctx.fillRect(x + 16, 0, 2, y); ctx.fillRect(x + sw - 18, 0, 2, y);
  plate(x, y, sw, sh, C.w1, C.ol, C.w4, C.w3);
  for (let yy = y + 6; yy < y + sh - 3; yy += 9) { ctx.fillStyle = C.w2; ctx.fillRect(x + 2, yy, sw - 4, 1); }
  [[x + 3, y + 3], [x + sw - 5, y + 3], [x + 3, y + sh - 5], [x + sw - 5, y + sh - 5]].forEach(([a, b]) => { ctx.fillStyle = C.m2; ctx.fillRect(a, b, 2, 2); });
  text(ctx, title1, CX, y + 11, C.white, { a: 'c', s: sc, hi: '#fff6d8' });
  text(ctx, title2, CX, y + 11 + sc * (CAP + 4), C.hon2, { a: 'c', s: sc, hi: C.hon1 });
  for (let i = 0; i < 5; i++) { const a = T * 1.3 + i * 1.25; drawBee(CX + Math.cos(a) * (sw / 2 + 8), y + sh / 2 + Math.sin(a * 1.7) * (sh / 2 + 6), -Math.sin(a), SP.bee, SP.beeL, 0, i); }
  const sub = wrap(L.sub.replace(' · ', '\u00a0· '), AW - 16);
  const subW = Math.max(...sub.map(l => textW(l))) + 14;
  plate(Math.round(CX - subW / 2), y + sh + 6, subW, sub.length * 14 + 6, 'rgba(42,26,36,.85)', C.ol);
  sub.forEach((l, i) => text(ctx, l, CX, y + sh + 9 + i * 14, C.cream, { a: 'c', o: null }));
  const has = S.started && (S.total > 0 || S.planted > 0);
  const bw = Math.min(AW - 24, Math.max(96, textW(L.newg) + 24)), bx = Math.round(CX - bw / 2);
  const by = Math.round(Math.min(H - (has ? 48 : 26), y + sh + 14 + sub.length * 14 + 6));
  woodBtn(bx, by, bw, 20, has ? L.cont : L.play, startGame, C.grn, '#8be07a', C.grnD, C.white, 'play');
  if (has) woodBtn(bx + 6, by + 25, bw - 12, 17, L.newg, () => { overlay = { k: 'reset' }; screen = 'game'; }, C.w1, C.w4, C.w3, C.white, 'new');
}
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
function startGame() {
  auInit(); screen = 'game'; SFX.ding();
  if (S.gift !== today()) overlay = { k: 'gift', c: Math.round(30 * Math.max(1, S.bees) * (1 + S.m.reduce((a, b) => a + b, 0))) };
}

// ======================= Input =======================
let ptr = { down: false, x: 0, y: 0, sx: 0, sy: 0, moved: 0, inList: false, scroll0: 0, scene: false };
function toLocal(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
function hitBtn(x, y) { for (let i = btns.length - 1; i >= 0; i--) { const b = btns[i]; if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return b; } return null; }
function inScene(x, y) { return x >= SCN.x && x < SCN.x + SCN.w && y >= SCN.y && y < SCN.y + SCN.h; }
function sceneTouch(x, y) {
  // combs
  let got = false;
  for (let i = combs.length - 1; i >= 0; i--) { const c = combs[i]; if (c.age >= 1 && Math.abs(c.x - x) < 7 && Math.abs(c.y - 3 - y) < 7) { collectComb(c); got = true; } }
  // flower slots
  for (let i = 0; i < S.slots; i++) { const p = slotPos(i); if (Math.abs(p.x - x) < 8 && y > p.y - 16 && y < p.y + 4) { if (plantSlot(i)) got = true; } }
  return got;
}
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); auInit();
  const p = toLocal(e); ptr = { down: true, x: p.x, y: p.y, sx: p.x, sy: p.y, moved: 0, inList: false, scroll0: scroll, scene: false, id: e.pointerId };
  try { cv.setPointerCapture(e.pointerId); } catch (er) {}
  if (overlay || screen !== 'game') return;
  if (p.x >= LIST.x && p.x < LIST.x + LIST.w && p.y >= LIST.y && p.y < LIST.y + LIST.h) ptr.inList = true;
  if (inScene(p.x, p.y) && !hitBtn(p.x, p.y)) { ptr.scene = true; sceneTouch(p.x, p.y); }
});
cv.addEventListener('pointermove', e => {
  const p = toLocal(e);
  hover = null;
  if (!ptr.down) {
    const b = hitBtn(p.x, p.y); if (b) hover = { id: b.id };
    else if (screen === 'game' && !overlay && inScene(p.x, p.y)) {
      for (const c of combs) if (Math.abs(c.x - p.x) < 7 && Math.abs(c.y - 3 - p.y) < 7) hover = { comb: c };
      if (!hover) for (let i = 0; i < S.slots; i++) { const sp = slotPos(i); const f = S.flowers[i]; if ((f.s === 0 || f.s === 4) && Math.abs(sp.x - p.x) < 8 && p.y > sp.y - 16 && p.y < sp.y + 4) hover = { slot: i }; }
    }
    cv.style.cursor = hover ? 'pointer' : 'default';
    return;
  }
  const dx = p.x - ptr.sx, dy = p.y - ptr.sy; ptr.moved = Math.max(ptr.moved, Math.hypot(dx, dy));
  if (ptr.inList && ptr.moved > 3) scroll = ptr.scroll0 - dy;
  if (ptr.scene) {
    const steps = Math.ceil(Math.hypot(p.x - ptr.x, p.y - ptr.y) / 3);
    for (let k = 1; k <= steps; k++) sceneTouch(ptr.x + (p.x - ptr.x) * k / steps, ptr.y + (p.y - ptr.y) * k / steps);
  }
  ptr.x = p.x; ptr.y = p.y;
});
const endPtr = e => {
  if (!ptr.down) return; ptr.down = false;
  const p = toLocal(e);
  if (ptr.moved < 6 || (!ptr.inList && !ptr.scene)) { const b = hitBtn(p.x, p.y); if (b) b.fn(); }
};
cv.addEventListener('pointerup', endPtr);
cv.addEventListener('pointercancel', () => { ptr.down = false; });
cv.addEventListener('wheel', e => { scroll += e.deltaY * 0.25; e.preventDefault(); }, { passive: false });
window.addEventListener('keydown', e => { if (e.key === 'm' || e.key === 'M') { AU.on = !AU.on; auApply(); } });

// ======================= Save / load =======================
function save() {
  if (!S) return;
  const s = Object.assign({}, S, { queue: S.queue + belt.length + fly.length + (coll ? coll.load : 0), bin: S.bin.concat(cart.load || []).slice(0, 60) });
  s.flowers = S.flowers.map(f => ({ s: f.s === 1 || f.s === 2 ? 1 : f.s, t: f.s === 1 || f.s === 2 ? 0 : f.t, n: f.n, k: f.k }));
  try { const str = JSON.stringify(s); Promise.resolve(SDK.saveData(str)).catch(() => {}); } catch (e) {}
}
async function load() {
  let raw = '';
  try { raw = await SDK.loadData(); } catch (e) {}
  const f = fresh();
  try {
    if (raw) { const d = JSON.parse(raw); S = Object.assign(f, d); S.lv = Object.assign(fresh().lv, d.lv || {}); S.ev = Object.assign(fresh().ev, d.ev || {}); }
    else S = f;
  } catch (e) { S = f; }
  while (S.flowers.length < 24) S.flowers.push({ s: 0, t: 0, n: 0, k: 0 });
  S.flowers.forEach(fl => { fl.res = 0; });
  belt = []; syncBees(); rebuildCombs();
}

// ======================= Boot =======================
let lastT = 0;
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastT) / 1000 || 0); lastT = ts;
  if (screen === 'game' && !overlay && !paused) update(dt);
  else { T += dt; for (const c of clouds) { c.x += c.v * dt; if (c.x > SCN.w + 40) c.x = -40; } if (screen === 'title') titleSim(dt); }
  draw();
  requestAnimationFrame(frame);
}
function titleSim(dt) {
  // gentle life on the title screen: bees buzz around their hive
  for (const b of bees) { const he = hiveEntrance(b.h); const a = T * 2.2 + b.ph; b.x = he.x + Math.sin(a) * 9; b.y = he.y - 12 + Math.cos(a * 1.3) * 4; b.dir = Math.cos(a) >= 0 ? 1 : -1; }
}
(async () => {
  await loadFont();
  buildSprites();
  SP.itemHi = outline(spr(7, 6, g => { const rows = ['..XXX..', '.XXXXX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..']; rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') g.p(x, y, C.hon1); })); g.p(3, 2, C.hon2); g.p(2, 3, C.hon2); g.p(4, 3, C.hon2); }), '#ffffff');
  try { const lg = await SDK.lang(); if (String(lg).toLowerCase().startsWith('fr')) { LG = 'fr'; L = TX.fr; } } catch (e) {}
  try { AU.sdk = !!SDK.audioOn(); SDK.onAudio(on => { AU.sdk = !!on; auApply(); }); } catch (e) {}
  SDK.onPause(() => { paused = true; save(); if (AU.ctx) AU.ctx.suspend(); });
  SDK.onResume(() => { paused = false; if (AU.ctx) AU.ctx.resume(); });
  layout();
  await load();
  renderBG();
  clouds = [0, 1, 2, 0, 1].map((i, k) => ({ i, x: k * SCN.w / 4 + Math.random() * 30, y: 2 + Math.round(Math.random() * 10), v: 2 + Math.random() * 3 }));
  if (typeof AU.on === 'boolean' && S.mute) AU.on = false;
  window.addEventListener('resize', () => { layout(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  window.addEventListener('pagehide', save);
  SDK.firstFrameReady();
  const ld = document.getElementById('load'); if (ld) ld.remove();
  requestAnimationFrame(t => { lastT = t; frame(t); });
  SDK.gameReady();
  const qs = new URLSearchParams(location.search);
  window.__hh = () => ({ coins: Math.floor(S.coins), q: S.q, planted: S.planted, chuted: S.chuted, sold: S.sold, bees: S.bees, screen, overlay: overlay && overlay.k, bin: S.bin.length, combs: combs.length, belt: belt.length, queue: S.queue, sc: SC,
    slots: [0, 1, 2, 3, 4, 5].map(i => { const p = slotPos(i); return [p.x * SC, (p.y - 6) * SC]; }), combsXY: combs.filter(c => c.age >= 1).map(c => [c.x * SC, (c.y - 3) * SC]), binXY: [(BIN.x + BIN.w / 2) * SC, (BIN.y + 6) * SC], card: k => cardRects[k], tw: s => textW(s), dbg: (k, v) => { if (k === 'win') { S.best = [{ t: 2400, s: 1 }, { t: 3100, s: 2 }]; S.season = 3; winGame(); } else if (k === 'ev') S.ev[v] = 0; else if (k === 'golden') golden = 30; else overlay = k === 'gift' ? { k, c: 1234 } : { k }; }, cards: () => SHOP.map(it => [tr(it.n), (it.lock && it.lock()) || it.d()].map(x => x + ':' + textW(x))).concat(PAINTS.map(p => tr(p.how) + ':' + textW(tr(p.how)))).concat(QUESTS.map(q => tr(q.t) + ':' + textW(tr(q.t)))), btns: () => btns.map(b => [b.id, b.x * SC, b.y * SC, b.w * SC, b.h * SC]) });
  if (qs.has('autoplay')) { startGame(); overlay = null; }
  if (qs.has('sim')) {
    // pacing test: an active bot plays the whole game at 10x steps, logs milestones
    S = fresh(); bees = []; syncBees(); rebuildCombs(); screen = 'game';
    const log = []; let lastQ = 0, acc = 0;
    for (let step = 0; step < 36000 * 1.5 && !S.won; step++) {
      update(0.1); acc += 0.1;
      if (acc >= 1) {
        acc = 0;
        if (Math.floor(S.time) % 300 === 0) log.push(clock(S.time) + ' inc=' + fmt(incomePerSec()) + ' b=' + S.bees);
        for (let i = 0; i < S.slots; i++) plantSlot(i);
        for (const c of combs.slice()) if (c.age >= 1) collectComb(c);
        if (S.bin.length >= binCap() * 0.6 || (S.lv.cart === 0 && S.bin.length)) trySell();
        if (rac && rac.st === 'in') { shoo(false); }
        if (QUESTS[S.q] && QUESTS[S.q].p()[0] >= QUESTS[S.q].p()[1]) { claimQuest(); log.push(clock(S.time) + ' Q' + S.q + ' coins=' + fmt(S.coins)); }
        const opts = SHOP.filter(it => it.lvl() < it.max() && !(it.lock && it.lock()) && !(it.hide && it.hide()));
        const goal = opts.find(o => o.id === 'goal');
        if (goal && S.coins >= goal.cost()) { buy(goal); log.push(clock(S.time) + ' WIN'); break; }
        const cheap = opts.filter(o => o.id !== 'goal').sort((a, b) => a.cost() - b.cost())[0];
        if (cheap && S.coins >= cheap.cost() && (!goal || cheap.cost() < goal.cost() * 0.25)) { buy(cheap); }
      }
    }
    console.log('SIM ' + log.join(' | ') + ' | end ' + clock(S.time) + ' bees=' + S.bees + ' hives=' + S.hives + ' m=' + S.m.join('') + ' total=' + fmt(S.total) + ' inc=' + fmt(incomePerSec()));
  }
  if (qs.has('demo')) {
    const lvl = +qs.get('demo') || 1;
    S = fresh(); S.started = 1; S.coins = 2400; S.total = 9000; S.q = 8; S.planted = 30; S.chuted = 40; S.sold = 60;
    S.hives = lvl > 1 ? 5 : 3; S.bees = lvl > 1 ? 26 : 12; S.slots = lvl > 1 ? 24 : 18; S.m = lvl > 1 ? [1, 1, 1, 0] : [1, 1, 0, 0];
    S.lv.mole = 2; S.lv.coll = 2; S.lv.cart = 1; S.lv.dog = lvl > 1 ? 1 : 0; S.lv.belt = 3; S.time = 754;
    S.flowers.forEach((f, i) => { f.s = 3; f.n = 4; f.k = i % 6; f.t = 1; });
    S.ground = [3, 2, 4, 1, 2, 0]; S.queue = 6; S.bin = [{ k: 2, v: 10 }, { k: 2, v: 10 }, { k: 1, v: 10 }, { k: 2, v: 10 }, { k: 3, v: 10 }];
    S.gift = today(); bees = []; syncBees(); rebuildCombs(); renderBG(); screen = 'game'; overlay = null; tab = +qs.get('tab') || 0;
    for (let i = 0; i < 300; i++) update(0.05);
    if (qs.has('rac')) { S.ev.rac = 0; update(0.05); for (let i = 0; i < 40; i++) update(0.05); }
    if (qs.has('rain')) { S.ev.rain = 0; update(0.05); for (let i = 0; i < 30; i++) update(0.05); }
  }
})();
})();
