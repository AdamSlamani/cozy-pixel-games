/* Le Phare de la Brume : jeu de gestion + timing. Un seul fichier, aucune dépendance. */
(function () {
'use strict';
const W = 480, H = 270, INK = '#2b1a1a', TAU = Math.PI * 2;
const SEA_Y = 54, BOT = 240, BAR_Y = 244;
const T = (fr, en) => K.tr(fr, en);
const clamp = K.clamp, lerp = K.lerp;
const hyp = Math.hypot;
function angDiff(a, b) { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
const hexC = {};
function rgb(h) { let c = hexC[h]; if (!c) { c = hexC[h] = [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; } return c; }
function mix(a, b, t) { const A = rgb(a), B = rgb(b); return 'rgb(' + Math.round(lerp(A[0], B[0], t)) + ',' + Math.round(lerp(A[1], B[1], t)) + ',' + Math.round(lerp(A[2], B[2], t)) + ')'; }
function mixA(a, b, t) { const A = rgb(a), B = rgb(b); return [lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)]; }
const css = a => 'rgb(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ')';
const S = (rows, pal, o) => K.spr(rows, pal, Object.assign({ outline: INK }, o || {}));
function outl(c, col) { const w = c.width + 2, h = c.height + 2; const o = K.canvas(w, h, x => { const t = K.canvas(c.width, c.height, y => { y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = col || INK; y.fillRect(0, 0, c.width, c.height); }); for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) x.drawImage(t, dx, dy); x.drawImage(c, 1, 1); }); return o; }

/* ---------- icônes ---------- */
const IP = { y: '#f2b630', Y: '#ffe27a', o: '#c9762b', r: '#d9573f', R: '#8f3328', w: '#fff6e0', g: '#b4aa9a', G: '#6b6358', b: '#5aa7c9', B: '#2f6f94', c: '#bfe6f2', n: '#8a5a3a', N: '#5e3a26', l: '#b57c4e', e: '#6fae4a', E: '#3f7a35', p: '#f2a0a0', s: '#e8cf9c', k: '#2b1a1a', m: '#e8e0d0', t: '#d9a24c' };
const ICD = {
  coin: ['..oooo..', '.oYYYYo.', 'oYYyyYYo', 'oYyYYyYo', 'oYyYYyYo', 'oYYyyYYo', '.oyyyyo.', '..oooo..'],
  fish: ['...bbbb....b', '.bbccbbbb.bb', 'bbwkbbbbbbbb', 'bbbbbbbbbbbb', '.bbbbbbbb.bb', '...bbbb....b'],
  crab: ['rr.......rr', 'rr.rrrrr.rr', '.rrrrrrrrr.', '..rwrrrwr..', '.rrrrrrrrr.', 'r.rrrrrrr.r', '..r.r.r.r..'],
  can: ['...ss...', '..s..s..', '.rrrrrr.', 'rrrrrrrR', 'rYYYYrrR', 'rYyyYrrR', 'rYYYYrrR', 'rrrrrrrR', 'RRRRRRRR'],
  star: ['....y....', '....y....', '...yYy...', 'yyyyYyyyy', '.yyYYYyy.', '..yYYYy..', '..yyyyy..', '.yyy.yyy.', '.yy...yy.'],
  drop: ['...o...', '..ooo..', '.ooYoo.', 'ooYoooo', 'ooooooo', '.ooooo.'],
  lens: ['..bbbb..', '.bcwcbb.', 'bcwccbbb', 'bccccbbB', 'bcccbbBB', 'bbbbbBBB', '.bBBBBB.', '..BBBB..'],
  sun: ['.....y.....', '..y..y..y..', '...yyyyy...', '..yYYYYYy..', 'yyyYYYYYyyy', '..yYYYYYy..', '...yyyyy...', '..y..y..y..', '.....y.....'],
  gift: ['...rr.rr..', '..r.rrr.r.', 'bbbbyybbbb', 'bccbyybccb', 'bbbbyybbbb', 'bccbyybccb', 'bbbbyybbbb', 'BBBBBBBBBB'],
  hammer: ['.GGGGGG...', 'GggggggG..', 'GgggggGGn.', '.GGGGG.nl.', '.....nl...', '....nl....', '...nl.....', '..nl......'],
  book: ['.BBBBBBB.', 'BbbbbbbbB', 'BbwwwwwbB', 'BbwBBBwbB', 'BbwwwwwbB', 'BbbbbbbbB', 'BBBBBBBBB', '.ssssssss'],
  scroll: ['.lssssssl.', 'lsssssssl.', 'ssnnnnnss.', 'sssssssss.', 'ssnnnnsss.', 'sssssssss.', 'lssnnnnsl.', '.lsssssl..'],
  barrel: ['.nnnnnnnn.', 'nlllllllln', 'GGGGGGGGGG', 'nllllllllN', 'nlllllllln', 'GGGGGGGGGG', 'nllllllllN', 'nnnnnnnnnN', '.NNNNNNN..'],
  brush: ['....nn....', '....nl....', '...GGGG...', '..yyyyyy..', '.yYYYYYYy.', '.yYyyyyYy.', '.yyyyyyyy.'],
  lock: ['..GGGG..', '.G....G.', '.G....G.', 'yyyyyyyy', 'yYYkkYYy', 'yYYkkYYy', 'yyyyyyyy'],
  check: ['.......ee', '......ee.', 'e....ee..', 'ee..ee...', '.eeee....', '..ee.....'],
  xmark: ['rr...rr', '.rr.rr.', '..rrr..', '...r...', '..rrr..', '.rr.rr.', 'rr...rr'],
  flower: ['...ppp...', '.pppYppp.', '.ppYYYpp.', '.pppYppp.', '...ppp...', '....e....', '..e.e.e..', '...eee...', '....e....'],
  leaf: ['.....rrr.', '...rrooor', '..rooyyor', '.rooyyoor', '.rooyoor.', '..rroor..', '...nrr...', '..n......'],
  flake: ['....c....', '.c..c..c.', '..c.c.c..', '...ccc...', 'ccccwcccc', '...ccc...', '..c.c.c..', '.c..c..c.', '....c....'],
  cloud: ['...mmm......', '..mmmmm.mm..', '.mmmmmmmmmm.', 'mmmmmmmmmmmm', '.gggggggggg.'],
  fogI: ['mmmmmmmm....', '..mmmmmmmmmm', 'mmmmmmmm....', '...mmmmmmmmm', 'mmmmmmmm....'],
  rainI: ['..mmmm.....', '.mmmmmmm.m..', 'mmmmmmmmmmm.', '.ggggggggg..', '..b..b..b...', '.b..b..b....', '..b..b..b...'],
  auroraI: ['.....e.....', '...eeec.c..', '..eecccpc..', '.eecccppp..', '.ecc.pp.p..', '.e...p.....'],
  tower: ['...rr...', '...yy...', '..GGGG..', '..cwwc..', '.wwwwww.', '.wcwwwR.', '.rrrrrr.', '.rrrrrR.', '.wwwwwR.', '.wwcwwR.', '.wwwwwR.', 'wwwwwwRR'],
  gear: ['....gg....', '.g.gggg.g.', '.gggGGggg.', '..gGggGg..', 'gggG..Gggg', 'gggG..Gggg', '..gGggGg..', '.gggGGggg.', '.g.gggg.g.', '....gg....'],
  pier: ['nnnnnnnnnn', 'NNNNNNNNNN', '.N..N..N..', '.N..N..N..', 'bbbbbbbbbb', 'BbBbBbBbBb'],
  crane: ['..GGGGGGGG', '..G..r..r.', '..G..r..r.', '..G.....r.', '..G....yy.', 'GGGGG.....', 'GggggG....'],
  buoy: ['...rr...', '...ww...', '..rrrr..', '.wwwwww.', 'rrrrrrrr', '.BBBBBB.', '..bbbb..'],
  sbuoy: ['..bbbb..', '.bBbBbb.', '...rr...', '..rrrr..', '.wwwwww.', 'rrrrrrrr', '.BBBBBB.'],
  gullI: ['ww.....ww', '.www.www.', '..wwwww..', '...wwwy..', '....yy...'],
  spy: ['.......yG.', '.....GGGGG', '...GGggggG', '.nnGGGggGG', 'nn.......'],
  eye: ['..wwww..', '.wbbbbw.', 'wbbkkbbw', '.wbbbbw.', '..wwww..'],
  plus: ['..yy..', '..yy..', 'yyyyyy', 'yyyyyy', '..yy..', '..yy..'],
  anchor: ['...GG...', '..G..G..', '...GG...', 'G..GG..G', 'GG.GG.GG', '.GGGGGG.', '..GGGG..'],
  heart: ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...']
};
const IC = {}; for (const k in ICD) IC[k] = S(ICD[k], IP);
const ICb = {}; // versions sans contour pour la jauge
function ico(name, x, y, sc) { const c = IC[name]; if (!c) return; if (sc && sc > 1) K.draw(c, x, y, { sx: sc, sy: sc }); else K.draw(c, x, y); }

/* ---------- bateaux : dessin procédural ---------- */
const BT = [
  { id: 'barque', fr: 'Barque de pêche', en: 'Fishing skiff', fr_d: 'Une petite barque rouge qui rentre chargée de sardines.', en_d: 'A little red skiff coming home full of sardines.', fame: 0, spd: 11, need: 3, hull: 2, pay: 10, fish: 2, crab: 0, w: 5, sp: { L: 26, hh: 6, mh: 20, c: ['#d98a4e', '#b5522d', '#6c3520'], stripe: '#f2e2b0', masts: [{ x: 16, h: 16, w: 9, col: '#fff1d0' }], flag: '#d9573f' } },
  { id: 'doris', fr: 'Doris du matin', en: 'Morning dory', fr_d: 'Une barque légère à voile jaune, chère aux lève-tôt.', en_d: 'A light dory with a yellow sail, loved by early risers.', fame: 0, spd: 13, need: 2.5, hull: 1, pay: 8, fish: 3, crab: 0, w: 5, sp: { L: 20, hh: 5, mh: 18, c: ['#e8f0f4', '#5aa7c9', '#2f6f94'], stripe: '#fff6e0', masts: [{ x: 11, h: 14, w: 7, col: '#f2d36e' }], flag: '#5aa7c9' } },
  { id: 'crabier', fr: 'Crabier', en: 'Crab boat', fr_d: 'Un bateau de pêcheurs de crabes, le pont plein de casiers.', en_d: 'A crab fishers\' boat with a deck full of pots.', fame: 1, spd: 10, need: 3.5, hull: 2, pay: 14, fish: 0, crab: 2, w: 4, sp: { L: 30, hh: 7, mh: 22, c: ['#6fae9a', '#3f8a78', '#27594f'], stripe: '#d9573f', cabin: { x: 17, w: 8, h: 7, col: '#f2e2b0', roof: '#d9573f' }, masts: [{ x: 12, h: 14, w: 0, col: '' }], pots: [5, 9], flag: '#f2b630' } },
  { id: 'chalutier', fr: 'Chalutier', en: 'Trawler', fr_d: 'Un solide chalutier bleu qui traîne ses filets.', en_d: 'A sturdy blue trawler dragging its nets.', fame: 2, spd: 9, need: 5, hull: 3, pay: 26, fish: 6, crab: 0, w: 4, sp: { L: 38, hh: 8, mh: 26, c: ['#6f9ad0', '#3f6aa8', '#264877'], stripe: '#fff6e0', cabin: { x: 21, w: 11, h: 9, col: '#fff6e0', roof: '#d9573f' }, masts: [{ x: 10, h: 18, w: 0, col: '' }], derrick: true, flag: '#f2b630' } },
  { id: 'langoustier', fr: 'Langoustier', en: 'Lobster boat', fr_d: 'Il revient des casiers du large avec les meilleures langoustes.', en_d: 'It returns from the deep pots with the finest lobsters.', fame: 3, spd: 9.5, need: 4.5, hull: 2, pay: 30, fish: 0, crab: 4, w: 3, sp: { L: 32, hh: 7, mh: 22, c: ['#e0725a', '#b8432f', '#7a2a20'], stripe: '#f2e2b0', cabin: { x: 6, w: 9, h: 8, col: '#fff1d0', roof: '#5e3a26' }, masts: [{ x: 22, h: 13, w: 0, col: '' }], pots: [18, 22], flag: '#fff6e0' } },
  { id: 'goelette', fr: 'Goélette marchande', en: 'Merchant schooner', fr_d: 'Un marchand ambulant : accoste-le pour commercer sur le quai.', en_d: 'A travelling merchant: dock it to trade on the quay.', fame: 3, spd: 8.5, need: 5, hull: 3, pay: 40, fish: 0, crab: 0, w: 2, merch: true, sp: { L: 40, hh: 8, mh: 32, c: ['#5f8f5a', '#3d6a3f', '#274527'], stripe: '#f2b630', masts: [{ x: 14, h: 26, w: 11, col: '#fff1d0' }, { x: 27, h: 22, w: 9, col: '#f6e6bc' }], crates: [17, 21], flag: '#9a6ad0' } },
  { id: 'caboteur', fr: 'Caboteur', en: 'Coaster', fr_d: 'Un cargo côtier lent, rempli de caisses colorées.', en_d: 'A slow coastal freighter packed with colourful crates.', fame: 4, spd: 8, need: 6, hull: 4, pay: 55, fish: 0, crab: 0, w: 3, sp: { L: 46, hh: 9, mh: 28, c: ['#7a8a9a', '#4f5f72', '#2f3948'], stripe: '#d9573f', cabin: { x: 4, w: 12, h: 11, col: '#fff1d0', roof: '#4f5f72' }, stack: [8, 8, '#d9573f'], cargo: [20, 40], flag: '#5aa7c9' } },
  { id: 'pilote', fr: 'Bateau-pilote', en: 'Pilot boat', fr_d: 'Rapide et nerveux : il guide les grands navires.', en_d: 'Fast and nimble: it guides the big ships.', fame: 5, spd: 17, need: 2, hull: 2, pay: 36, fish: 0, crab: 0, w: 3, sp: { L: 28, hh: 6, mh: 20, c: ['#fff6e0', '#e8e0d0', '#b4aa9a'], stripe: '#d9573f', cabin: { x: 10, w: 8, h: 7, col: '#fff6e0', roof: '#d9573f' }, masts: [{ x: 14, h: 14, w: 0, col: '' }], flag: '#d9573f' } },
  { id: 'yacht', fr: 'Yacht de plaisance', en: 'Pleasure yacht', fr_d: 'Les touristes de l\'été laissent de généreux pourboires.', en_d: 'Summer tourists leave generous tips.', fame: 5, spd: 13, need: 3, hull: 2, pay: 70, fish: 0, crab: 0, w: 3, summer: true, sp: { L: 34, hh: 6, mh: 34, c: ['#ffffff', '#e8f0f4', '#a9b8c8'], stripe: '#26467a', masts: [{ x: 17, h: 28, w: 13, col: '#ffffff' }], deck: '#c8924e', flag: '#26467a' } },
  { id: 'remorqueur', fr: 'Remorqueur', en: 'Tugboat', fr_d: 'Petit mais costaud, il tire les plus gros navires.', en_d: 'Small but strong, it tows the biggest ships.', fame: 6, spd: 7, need: 5, hull: 5, pay: 60, fish: 0, crab: 0, w: 2, sp: { L: 32, hh: 8, mh: 24, c: ['#d9573f', '#b03a2a', '#6a2018'], stripe: '#1f1f2a', cabin: { x: 10, w: 11, h: 8, col: '#fff1d0', roof: '#1f1f2a' }, stack: [24, 9, '#1f1f2a'], fenders: true, flag: '#f2b630' } },
  { id: 'troismats', fr: 'Trois-mâts', en: 'Tall ship', fr_d: 'Un grand voilier d\'autrefois : lent mais très précieux.', en_d: 'A tall ship of old days: slow but very valuable.', fame: 7, spd: 6.5, need: 8, hull: 4, pay: 140, fish: 0, crab: 0, w: 2, sp: { L: 58, hh: 9, mh: 44, c: ['#8a5a3a', '#5e3a26', '#3a2218'], stripe: '#f2b630', masts: [{ x: 14, h: 32, w: 14, sq: 1, col: '#f6e6bc' }, { x: 29, h: 38, w: 16, sq: 1, col: '#fff1d0' }, { x: 44, h: 30, w: 13, sq: 1, col: '#f6e6bc' }], flag: '#d9573f' } },
  { id: 'algues', fr: 'Cueilleur d\'algues', en: 'Seaweed gatherer', fr_d: 'Il rapporte des algues fraîches pour les soupes du port.', en_d: 'It brings back fresh seaweed for the harbour soups.', fame: 2, spd: 9, need: 4, hull: 2, pay: 22, fish: 1, crab: 0, w: 3, seasonal: [0, 2], sp: { L: 26, hh: 6, mh: 20, c: ['#9aa84e', '#6f7d34', '#434d20'], stripe: '#e8cf9c', masts: [{ x: 18, h: 14, w: 8, col: '#e8cf9c' }], weed: [4, 14], flag: '#6fae4a' } },
  { id: 'aurore', fr: 'Voilier de l\'aurore', en: 'Dawn sailer', fr_d: 'Un voilier nacré qui n\'apparaît que sous les lueurs de l\'aurore.', en_d: 'A pearly sailer seen only beneath the dawn lights.', fame: 6, spd: 10, need: 4, hull: 3, pay: 120, fish: 0, crab: 0, w: 0, aurora: true, sp: { L: 40, hh: 8, mh: 32, c: ['#f6d8f0', '#c8a0e0', '#7a5aa8'], stripe: '#6fe0c8', masts: [{ x: 14, h: 26, w: 11, col: '#e8d8ff' }, { x: 27, h: 22, w: 9, col: '#d8f0ff' }], flag: '#6fe0c8' } },
  { id: 'regate', fr: 'Voilier de régate', en: 'Racing sloop', fr_d: 'Un fin voilier aux voiles éclatantes, lancé dans la course.', en_d: 'A slender sloop with vivid sails, caught up in the race.', fame: 4, spd: 15, need: 2.5, hull: 2, pay: 50, fish: 0, crab: 0, w: 3, summer: true, sp: { L: 30, hh: 5, mh: 34, c: ['#fff6e0', '#e8e0d0', '#a8a090'], stripe: '#d9573f', masts: [{ x: 15, h: 28, w: 14, col: '#d9573f', col2: '#f2b630' }], flag: '#f2b630' } }
];
function mkBoat(sp, wreck) {
  const L = sp.L, cw = L + 12, ch = sp.mh + 12, base = ch - 5;
  const c = K.canvas(cw, ch, x => {
    const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const hh = sp.hh, yT = base - hh, ox = 4;
    const masts = sp.masts || [];
    if (!wreck) for (const m of masts) {
      const top = yT - m.h;
      if (m.w > 0) {
        if (m.sq) { for (let r = 0; r < 2; r++) { const sy = top + 2 + r * Math.floor(m.h * 0.45), sh = Math.floor(m.h * 0.38); R(ox + m.x - m.w / 2, sy, m.w, sh, m.col); R(ox + m.x - m.w / 2, sy, m.w, 1, '#ffffff66'); R(ox + m.x + m.w / 2 - 3, sy, 3, sh, '#00000018'); R(ox + m.x - m.w / 2, sy + sh - 1, m.w, 1, '#b89e6a'); } }
        else {
          const hgt = m.h - 3;
          for (let r = 0; r < hgt; r++) { const w = 1 + Math.round(r * (m.w - 1) / hgt); R(ox + m.x - w, top + 2 + r, w, 1, m.col); if (w > 3) R(ox + m.x - w, top + 2 + r, 1, 1, '#00000022'); if (r % 5 === 4) R(ox + m.x - w, top + 2 + r, w, 1, '#0000001a'); }
          const jw = Math.floor(m.w * 0.55);
          for (let r = 0; r < hgt * 0.8; r++) { const w = 1 + Math.round(r * (jw - 1) / (hgt * 0.8)); R(ox + m.x + 1, top + 3 + r, w, 1, m.col2 || m.col); }
          R(ox + m.x - m.w, yT - 3, m.w + 1, 1, '#5e3a26');
        }
      }
      R(ox + m.x, top, 1, m.h, '#5e3a26'); if (sp.flag) R(ox + m.x + 1, top - 1, 4, 2, sp.flag);
      R(ox + m.x, top - 1, 1, 1, '#ffe27a');
    }
    if (wreck) for (const m of masts) { R(ox + m.x, yT - 7, 1, 7, '#5e3a26'); R(ox + m.x - 3, yT - 7, 4, 1, '#5e3a26'); }
    // coque
    for (let j = 0; j < hh; j++) {
      const x0 = ox + Math.floor(j * 0.9), x1 = ox + L - Math.floor(j * 1.9) + (j === 0 ? 2 : 0), y = yT + j;
      const col = j === 0 ? sp.c[0] : j === hh - 1 ? sp.c[2] : j === 2 && sp.stripe ? sp.stripe : (j > hh - 3 ? sp.c[2] : sp.c[1]);
      R(x0, y, x1 - x0, 1, col);
      if (j > 1 && j < hh - 1) for (let k = x0 + 5; k < x1 - 3; k += 6) R(k, y, 1, 1, '#00000026');
    }
    R(ox + 1, yT - 1, L - 1, 1, sp.c[0]);
    if (sp.deck) R(ox + 3, yT - 1, L - 6, 1, sp.deck);
    // cabine
    if (sp.cabin) { const cb = sp.cabin; R(ox + cb.x, yT - cb.h, cb.w, cb.h, cb.col); R(ox + cb.x, yT - cb.h, cb.w, 1, '#ffffff66'); R(ox + cb.x + cb.w - 2, yT - cb.h + 1, 2, cb.h - 1, '#0000001c'); R(ox + cb.x - 1, yT - cb.h - 1, cb.w + 2, 2, cb.roof); for (let k = 2; k < cb.w - 2; k += 4) R(ox + cb.x + k, yT - cb.h + 2, 2, 2, '#9fd3e6'); }
    if (sp.stack) { const s = sp.stack; R(ox + s[0], yT - 8 - s[1], 4, s[1] + 1, s[2]); R(ox + s[0], yT - 8 - s[1], 4, 1, '#ffffff44'); R(ox + s[0], yT - 9 - s[1], 4, 1, '#1f1f2a'); R(ox + s[0], yT - 4 - s[1], 4, 1, '#f2b630'); }
    if (sp.pots) for (const px of sp.pots) { R(ox + px, yT - 4, 4, 4, '#b57c4e'); R(ox + px, yT - 4, 4, 1, '#d9a070'); R(ox + px + 1, yT - 3, 1, 3, '#5e3a26'); R(ox + px + 2, yT - 3, 1, 3, '#8a5a3a'); R(ox + px + 1, yT - 8, 3, 4, '#b57c4e'); R(ox + px + 2, yT - 7, 1, 3, '#5e3a26'); }
    if (sp.crates) { const cols = ['#d9573f', '#5aa7c9', '#f2b630']; sp.crates.forEach((px, i) => { R(ox + px, yT - 4, 5, 4, cols[i % 3]); R(ox + px, yT - 4, 5, 1, '#ffffff55'); R(ox + px + 2, yT - 4, 1, 4, '#0000002a'); }); }
    if (sp.cargo) { const cols = ['#d9573f', '#5aa7c9', '#f2b630', '#6fae4a']; for (let px = sp.cargo[0], i = 0; px < sp.cargo[1]; px += 6, i++) { R(ox + px, yT - 5, 6, 5, cols[i % 4]); R(ox + px, yT - 5, 6, 1, '#ffffff55'); R(ox + px + 5, yT - 5, 1, 5, '#0000002a'); if (i % 2) R(ox + px + 1, yT - 9, 5, 4, cols[(i + 2) % 4]); } }
    if (sp.weed) { for (let px = sp.weed[0]; px < sp.weed[1]; px++) { const hgt = 2 + ((px * 7) % 4); R(ox + px, yT - hgt, 1, hgt, px % 2 ? '#3f7a35' : '#6fae4a'); } }
    if (sp.derrick) { R(ox + 8, yT - 20, 1, 20, '#5e3a26'); for (let k = 0; k < 14; k++) R(ox + 8 + k, yT - 20 + Math.floor(k * 0.7), 1, 1, '#2b1a1a'); R(ox + 22, yT - 12, 1, 8, '#2b1a1a88'); R(ox + 20, yT - 4, 4, 1, '#8a8a8a'); }
    if (sp.fenders) for (let k = 5; k < L - 8; k += 6) R(ox + k, yT + 3, 3, 3, '#2b1a1a');
    if (!sp.derrick && sp.mh > 16 && !sp.masts) { }
    // hublots
    for (let k = 6; k < L - 8; k += 7) R(ox + k, yT + 3, 1, 1, '#ffe27a66');
  });
  let o = outl(c, INK);
  if (wreck) { const src = o, w = src.width, h = src.height; o = K.canvas(w, h + 6, x => { for (let i = 0; i < w; i++) x.drawImage(src, i, 0, 1, h, i, Math.round((i - w / 2) * 0.22 + 3), 1, h); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.fillRect(0, h - 3, w, 12); }); }
  return o;
}
const BOATS = BT.map(t => { const s = mkBoat(t.sp); return { r: s, l: K.flip(s), w: mkBoat(t.sp, true) }; });
BT.forEach(t => { t.r = Math.max(8, t.sp.L * 0.38); });

/* ---------- phare ---------- */
const TOWER = {};
function mkTower(fl) {
  const fh = 13, tw0 = 28, tw1 = 19, totalH = fl * fh, cw = 40, ch = totalH + 44, cx = 20;
  let lampY = 0, topY = 0;
  const cv = K.canvas(cw, ch, x => {
    const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const baseY = ch - 4;
    for (let i = 0; i < totalH; i++) {
      const w = Math.round(tw0 - (tw0 - tw1) * i / totalH), x0 = cx - Math.floor(w / 2), y = baseY - i, st = Math.floor(i / fh) % 2;
      const cols = st ? ['#ef7a5e', '#d9573f', '#a8402f'] : ['#fffaf0', '#fff1d0', '#dcbf92'];
      const lw = Math.floor(w * 0.3), dw = Math.floor(w * 0.3);
      R(x0, y, w, 1, cols[1]); R(x0, y, lw, 1, cols[0]); R(x0 + w - dw, y, dw, 1, cols[2]);
      if (i % fh === 0) R(x0, y, w, 1, st ? '#8f3328' : '#c8ab7c');
      if ((i + (st ? 3 : 0)) % 7 === 3 && i % fh > 1) R(x0 + lw + 2 + (i * 5) % 7, y, 2, 1, cols[2]);
    }
    for (let f = 0; f < fl; f++) { const wy = baseY - f * fh - 9, w = Math.round(tw0 - (tw0 - tw1) * (f * fh + 6) / totalH); R(cx - 1, wy, 3, 5, '#3b2a44'); R(cx - 1, wy, 3, 1, '#7a6aa8'); R(cx, wy + 1, 1, 2, '#bfe6f2'); R(cx - 2, wy + 5, 5, 1, '#8a5a3a'); }
    R(cx - 3, baseY - 9, 6, 9, '#5e3a26'); R(cx - 2, baseY - 10, 4, 1, '#5e3a26'); R(cx - 2, baseY - 8, 4, 8, '#8a5a3a'); R(cx + 1, baseY - 4, 1, 1, '#f2b630');
    const yt = baseY - totalH;
    R(cx - 14, yt - 2, 28, 3, '#5e3a26'); R(cx - 14, yt - 2, 28, 1, '#8a5a3a');
    R(cx - 13, yt - 7, 1, 5, '#2b1a1a'); for (let k = -13; k < 14; k += 4) R(cx + k, yt - 6, 1, 4, '#3a2a2a'); R(cx - 13, yt - 7, 27, 1, '#3a2a2a');
    R(cx - 8, yt - 20, 16, 14, '#bfe6f2'); R(cx - 8, yt - 20, 16, 14, 'rgba(255,240,170,.25)'); R(cx - 8, yt - 20, 2, 14, '#ffffffaa');
    R(cx - 9, yt - 20, 1, 14, '#5e3a26'); R(cx + 8, yt - 20, 1, 14, '#5e3a26'); R(cx - 1, yt - 20, 2, 14, '#5e3a26'); R(cx - 9, yt - 8, 18, 2, '#5e3a26');
    R(cx - 11, yt - 23, 22, 3, '#a8402f');
    for (let k = 0; k < 7; k++) { const w = 18 - k * 2; R(cx - Math.floor(w / 2) + 1, yt - 24 - k, w - 1, 1, k % 3 === 0 ? '#ef7a5e' : '#d9573f'); } R(cx - 9, yt - 24, 3, 3, '#ef7a5e44');
    R(cx, yt - 33, 1, 4, '#2b1a1a'); R(cx, yt - 35, 2, 2, '#f2b630');
    lampY = yt - 13; topY = yt;
  });
  const o = outl(cv, INK); o.lampX = cx + 1; o.lampY = lampY + 1; o.topY = topY + 1; o.baseY = ch - 4 + 1; return o;
}
for (let f = 2; f <= 7; f++) TOWER[f] = mkTower(f);

/* ---------- petits sprites ---------- */
const GP = { w: '#fffaf0', g: '#c8c8d0', G: '#8a8a98', y: '#f2b630', k: '#2b1a1a', o: '#e8a040' };
const GULL = [
  S(['.......ww..', 'ww....wwww.', '.wwwwwwwwwy', '..gwwwwwww.', '...ggwwww..'], GP, { outline: null }),
  S(['....g.......', '...gw.......', '..gww..wwy..', '.gwwwwwwww.o', 'wwwwwwwwwk..', '..gggwwww...'], GP, { outline: null }),
  S(['..........', '.....ww...', '..wwwwwwwy', '.wwwwwwww.', '..gggwww..', '...y.y....'], GP, { outline: null })
].map(c => c);
const BUOY = [0, 1].map(on => S(['...yy...', '...ww...', '..rrrr..', '.wwwwww.', '.rrrrrr.', 'wwwwwwww', '.BBBBBB.'], Object.assign({}, IP, on ? {} : { r: '#7a6a6a', y: '#5a4a4a', w: '#b4aa9a' })));
const ONDINE = S(['...yyyyyyy...', '..yYYYYYYYy..', '.yyyyyyyyyyy.', '..hhssssshh..', '..hsksssksh..', '..hsssrrssh..', '...sssssss...', '..bbbbbbbbb..', '.yyYyyyyyYyy.', 'yyyyyyyyyyyyy', 'yyYyyyyyyyYyy', 'ssyyyyyyyyyss', '.nn.yyyyy.nn.', '..nn.....nn..'], Object.assign({}, IP, { h: '#e8e8f0', s: '#f2c9a0', b: '#4f8fc0' }));
function mkReef(r, sd) {
  const sz = r * 2 + 12; K.seed(sd);
  return outl(K.canvas(sz, sz, x => {
    const cols = ['#a8a4a0', '#807c82', '#5a5662', '#d0ccc4'];
    const blob = (cx, cy, rr) => { for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j * 1.5 <= rr * rr) { const d = (i + j * 0.7) / rr; x.fillStyle = d < -0.4 ? cols[3] : d < 0.1 ? cols[0] : d < 0.55 ? cols[1] : cols[2]; x.fillRect(cx + i, cy + j, 1, 1); } };
    blob(sz / 2 | 0, sz / 2 | 0, r - 2); blob((sz / 2 | 0) - r * 0.5 | 0, (sz / 2 | 0) + 3, r * 0.5 | 0); blob((sz / 2 | 0) + r * 0.45 | 0, (sz / 2 | 0) - 2, r * 0.45 | 0);
    for (let i = 0; i < r * 2; i++) { x.fillStyle = K.rnd() < 0.5 ? '#6f6a72' : '#c4c0b8'; x.fillRect((sz / 2 | 0) + ((K.rnd() * r * 1.6 - r * 0.8) | 0), (sz / 2 | 0) + ((K.rnd() * r * 1.2 - r * 0.6) | 0), 2, 1); }
    x.fillStyle = '#6fae4a'; x.fillRect((sz / 2 | 0) - 2, (sz / 2 | 0) - r * 0.5 | 0, 4, 2);
  }), INK);
}
const CLOUDS = [0, 1, 2, 3].map(i => { K.seed(900 + i); return K.canvas(60, 20, x => { for (let b = 0; b < 6; b++) { const cx = 10 + b * 8 + K.rnd() * 4, cy = 12 - Math.sin(b / 5 * 3.14) * 4 + K.rnd() * 2, rr = 5 + K.rnd() * 3; for (let j = -rr; j <= rr; j++) for (let k = -rr; k <= rr; k++) if (k * k + j * j <= rr * rr && cy + j < 17) { x.fillStyle = j < -rr * 0.3 ? '#ffffff' : j < rr * 0.3 ? '#eef2f8' : '#c8d2e4'; x.fillRect((cx + k) | 0, (cy + j) | 0, 1, 1); } } }); });
let seedBase = 777;

/* ---------- données du monde ---------- */
const SEASONS = [
  { fr: 'Printemps', en: 'Spring', icon: 'flower', pay: 1, sea: ['#8ccfd0', '#58a8b8', '#357f9a'], grass: ['#8fcf60', '#6fae4a', '#4c8f3a'], bio: 'Les pêcheurs reprennent la mer.', bioEn: 'Fishers head back to sea.' },
  { fr: 'Été', en: 'Summer', icon: 'sun', pay: 1.1, sea: ['#9fe6dc', '#4cc2c8', '#2a93b4'], grass: ['#a0d860', '#7cbc48', '#58983a'], bio: 'Yachts et régates sur la côte.', bioEn: 'Yachts and regattas on the coast.' },
  { fr: 'Automne', en: 'Autumn', icon: 'leaf', pay: 1.15, sea: ['#a4bcb8', '#62909a', '#3e6478'], grass: ['#e0a848', '#c88a38', '#9a6428'], bio: 'La brume s\'installe, les algues abondent.', bioEn: 'Fog settles in, seaweed abounds.' },
  { fr: 'Hiver', en: 'Winter', icon: 'flake', pay: 1.3, sea: ['#b8ccdc', '#7096b2', '#4a6488'], grass: ['#fbfdff', '#dbe8f2', '#b4c8dc'], bio: 'Tempêtes douces, mais les gains sont plus gros.', bioEn: 'Soft storms, but bigger rewards.' }
];
const SEASON_LEN = 200, DAY_LEN = 84;
const WX = { clear: { fr: 'Ciel dégagé', en: 'Clear sky', icon: 'sun' }, fog: { fr: 'Brume épaisse', en: 'Thick fog', icon: 'fogI' }, storm: { fr: 'Tempête douce', en: 'Soft storm', icon: 'rainI' }, aurora: { fr: 'Aurore', en: 'Aurora', icon: 'auroraI' } };
const WX_W = [{ clear: 4, fog: 3, storm: 1, aurora: 0.4 }, { clear: 6, fog: 1.4, storm: 1, aurora: 0.2 }, { clear: 3, fog: 4, storm: 2, aurora: 0.8 }, { clear: 3, fog: 2, storm: 3.2, aurora: 1.6 }];
const REEFS = [{ x: 195, y: 128, r: 13 }, { x: 255, y: 176, r: 15 }, { x: 245, y: 108, r: 12 }, { x: 305, y: 142, r: 14 }, { x: 330, y: 208, r: 12 }, { x: 180, y: 214, r: 11 }];
const BUOY_REEF = [1, 2, 3, 0, 4, 5];
const REEF_IMG = REEFS.map((r, i) => mkReef(r.r, 40 + i * 7));
const LX = 88, TBASE = 196;
const LAND = [[0, 146], [30, 160], [62, 170], [120, 170], [150, 186], [168, 212], [178, 244]];
function landTop(x) { if (x >= 178) return 999; for (let i = 1; i < LAND.length; i++) if (x <= LAND[i][0]) { const a = LAND[i - 1], b = LAND[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return 999; }
const GATE = { x: 394, y: 196 };
const FL = [0, 10, 30, 70, 130, 220, 350, 520, 750, 1050, 1400];
const FNAME = [['Mousse de quai', 'Dock sprout'], ['Apprenti veilleur', 'Apprentice watcher'], ['Veilleur', 'Watcher'], ['Gardien', 'Keeper'], ['Gardien aguerri', 'Seasoned keeper'], ['Maître-feu', 'Fire master'], ['Guide des brumes', 'Mist guide'], ['Capitaine du port', 'Harbour captain'], ['Étoile du large', 'Star of the deep'], ['Gardien légendaire', 'Legendary keeper'], ['Maître de la Brume', 'Master of the Mist']];
function fameLv(f) { let l = 0; for (let i = 0; i < FL.length; i++) if (f >= FL[i]) l = i; return l; }

/* ---------- état ---------- */
const UPK = ['floors', 'lens', 'turn', 'tank', 'econ', 'brush', 'quai', 'port', 'buoys', 'buoyS', 'atelier', 'nest', 'spy'];
function newState() { return { v: 1, coins: 30, fish: 0, crab: 0, cans: 1, oil: 80, dirt: 0, fame: 0, up: {}, qd: {}, log: {}, st: { docked: 0, wrecks: 0, gulls: 0, refills: 0, polish: 0, repairs: 0, merch: 0, night: 0, fog: 0, aur: 0, refloat: 0, crabs: 0, seasons: 0, earned: 0, storm: 0, big: 0 }, season: 0, seasonT: 0, dayT: 0.2, year: 1, solar: 0, tips: {}, giftDay: '', savedAt: 0, bc: [1, 1, 1, 1, 1, 1], tut: 0, rag: 0, lampX: 0, bestStreak: 0, lamp: 0, sard: 0 }; }
let G = newState(), ST = null;
let D = {};
function up(k) { return G.up[k] || 0; }
function calcD() {
  const lens = up('lens'), fl = up('floors');
  D.floors = 2 + fl; D.range = 225 + 24 * lens + 9 * fl; D.halfW = 0.16 + 0.014 * lens; D.rot = 2.3 + 0.9 * up('turn');
  D.oilCap = 80 + 35 * up('tank') + 12 * fl; D.oilUse = 0.55 * (1 - 0.2 * up('econ')); D.dirtRate = 0.012 * (1 - 0.3 * up('brush'));
  D.payMul = 1 + 0.12 * up('quai'); D.nq = 1 + up('quai'); D.nb = 1 + up('buoys'); D.wear = 0.006 * (1 - 0.3 * up('buoyS'));
  D.gateR = 34 + 7 * up('port'); D.spawn = 1 - 0.1 * up('port'); D.spy = [0, 70, 120, 170][up('spy')];
  D.gullMax = 3 + 2 * up('nest'); D.scoutT = 40 + 15 * up('nest'); D.atelier = up('atelier');
  D.tower = TOWER[D.floors]; D.drawY = TBASE - D.tower.baseY; D.drawX = LX - D.tower.lampX;
  D.lampX = LX; D.lampY = D.drawY + D.tower.lampY;
}
const UPS = {
  floors: { tab: 0, max: 5, icon: 'tower', fr: 'Étages du phare', en: 'Tower floors', cost: [60, 150, 320, 650, 1300], req: [0, 1, 2, 4, 6], fr_d: 'Ajoute un étage visible au phare : la lampe monte, la portée et le réservoir augmentent.', en_d: 'Adds a visible floor: the lamp rises, range and tank grow.', eff: l => T('Portée +' + 9 * l + ', réservoir +' + 12 * l, 'Range +' + 9 * l + ', tank +' + 12 * l) },
  lens: { tab: 0, max: 5, icon: 'lens', fr: 'Lentille de Fresnel', en: 'Fresnel lens', cost: [30, 90, 220, 480, 950], req: [0, 0, 1, 3, 5], fr_d: 'Une lentille plus fine : le faisceau porte plus loin, est plus large et guide plus vite.', en_d: 'A finer lens: the beam reaches farther, is wider and guides faster.', eff: l => T('Portée +' + 24 * l + ', largeur +' + (l * 0.8).toFixed(1) + '°', 'Range +' + 24 * l + ', width +' + (l * 0.8).toFixed(1) + '°') },
  turn: { tab: 0, max: 4, icon: 'gear', fr: 'Mécanisme rotatif', en: 'Rotating gear', cost: [40, 120, 300, 700], req: [0, 1, 2, 4], fr_d: 'Un rouage huilé : le faisceau suit ton doigt plus vite.', en_d: 'An oiled gear: the beam follows your finger faster.', eff: l => T('Vitesse de rotation +' + 39 * l + ' %', 'Turn speed +' + 39 * l + ' %') },
  tank: { tab: 0, max: 4, icon: 'barrel', fr: 'Réservoir d\'huile', en: 'Oil tank', cost: [35, 100, 260, 560], req: [0, 1, 2, 3], fr_d: 'Un plus grand fût d\'huile : tu remplis moins souvent.', en_d: 'A larger oil drum: fewer refills.', eff: l => T('Capacité +' + 35 * l, 'Capacity +' + 35 * l) },
  econ: { tab: 0, max: 3, icon: 'drop', fr: 'Mèche économe', en: 'Thrifty wick', cost: [80, 240, 600], req: [1, 3, 5], fr_d: 'Une mèche en lin fin : la lampe brûle moins d\'huile.', en_d: 'A fine linen wick: the lamp burns less oil.', eff: l => T('Consommation -' + 20 * l + ' %', 'Oil use -' + 20 * l + ' %') },
  brush: { tab: 0, max: 3, icon: 'brush', fr: 'Brosse à lentille', en: 'Lens brush', cost: [25, 160, 420], req: [0, 2, 4], fr_d: 'Une brosse à crin : le sel s\'accumule moins vite sur la vitre.', en_d: 'A horsehair brush: salt builds up more slowly.', eff: l => T('Encrassement -' + 30 * l + ' %', 'Dirt build-up -' + 30 * l + ' %') },
  quai: { tab: 1, max: 4, icon: 'pier', fr: 'Quais', en: 'Quays', cost: [70, 200, 480, 1000], req: [1, 2, 4, 6], fr_d: 'Un nouveau ponton au port : plus de bateaux amarrés et chaque arrivée rapporte plus.', en_d: 'A new pier: more boats moored and every arrival pays more.', eff: l => T((1 + l) + ' quais, gains +' + 12 * l + ' %', (1 + l) + ' quays, pay +' + 12 * l + ' %') },
  port: { tab: 1, max: 3, icon: 'crane', fr: 'Port', en: 'Harbour', cost: [150, 500, 1400], req: [2, 4, 6], fr_d: 'Halle, grue et fanal : la zone du port s\'agrandit et attire plus de bateaux.', en_d: 'Market hall, crane and lantern: the harbour grows and draws more boats.', eff: l => T('Zone +' + 7 * l + ', bateaux +' + 10 * l + ' %', 'Zone +' + 7 * l + ', boats +' + 10 * l + ' %') },
  buoys: { tab: 1, max: 3, icon: 'buoy', fr: 'Balises du récif', en: 'Reef beacons', cost: [60, 200, 520], req: [0, 2, 4], fr_d: 'Une balise de plus : elle repousse les bateaux loin d\'un récif.', en_d: 'One more beacon: it steers boats away from a reef.', eff: l => T((1 + l) + ' balises', (1 + l) + ' beacons') },
  buoyS: { tab: 1, max: 2, icon: 'sbuoy', fr: 'Balises solaires', en: 'Solar beacons', cost: [120, 400], req: [3, 5], fr_d: 'Un petit panneau solaire : les balises s\'usent bien plus lentement.', en_d: 'A little solar panel: beacons wear out much slower.', eff: l => T('Usure -' + 30 * l + ' %', 'Wear -' + 30 * l + ' %') },
  spy: { tab: 1, max: 3, icon: 'spy', fr: 'Longue-vue', en: 'Spyglass', cost: [90, 280, 700], req: [1, 3, 5], fr_d: 'Tu repères les bateaux proches du phare, même dans la brume et la nuit.', en_d: 'You spot boats near the lighthouse even in fog and night.', eff: l => T('Vue sans lumière : ' + [0, 70, 120, 170][l] + ' px', 'Sight without light: ' + [0, 70, 120, 170][l] + ' px') },
  atelier: { tab: 2, max: 3, icon: 'hammer', fr: 'Atelier', en: 'Workshop', cost: [120, 380, 900], req: [2, 4, 6], fr_d: 'Un atelier près du phare : il transforme le poisson en bidons d\'huile tout seul.', en_d: 'A workshop by the tower: it turns fish into oil cans by itself.', eff: l => l ? T('4 poissons → 1 bidon / ' + (36 - 6 * l) + ' s', '4 fish → 1 can / ' + (36 - 6 * l) + ' s') : T('Aucun', 'None') },
  nest: { tab: 2, max: 3, icon: 'gullI', fr: 'Nichoirs à mouettes', en: 'Gull nests', cost: [45, 150, 400], req: [0, 1, 3], fr_d: 'Des abris sur les rochers : plus de mouettes, et leurs vols d\'éclaireuses durent plus longtemps.', en_d: 'Shelters on the rocks: more gulls and longer scouting flights.', eff: l => T((3 + 2 * l) + ' mouettes, éclairage ' + (40 + 15 * l) + ' s', (3 + 2 * l) + ' gulls, scouting ' + (40 + 15 * l) + ' s') }
};
const TABS = [['Phare', 'Tower'], ['Port', 'Port'], ['Atelier', 'Workshop']];
const UP_ORDER = ['floors', 'lens', 'turn', 'tank', 'econ', 'brush', 'quai', 'port', 'buoys', 'buoyS', 'spy', 'atelier', 'nest'];

/* ---------- monde dynamique ---------- */
const boats = [], gulls = [], buoys = [], texts = [];
const beam = { a: 0.35, t: 0.35, on: 1, pol: 0 };
const wx = { kind: 'clear', t: 50, a: { clear: 1, fog: 0, storm: 0, aurora: 0 } };
let slots = [], merch = null, shake = 0, evT = 70, spawnT = 3, queue = [], bann = [], ticker = [], dlg = null, dlgQ = [], qT = 0, atT = 0, played = 0, flash = 0, hintT = 0, boostSun = 0;
function nightF() { const k = [[0, 0.6], [0.12, 0], [0.55, 0], [0.72, 1], [0.97, 1], [1, 0.6]], t = G.dayT; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return lerp(k[i - 1][1], k[i][1], (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return 1; }
function slotY(i) { return 168 + i * 15; }
function slotX(b) { return 424 - BT[b.t].sp.L / 2; }
function beamRange() { let r = D.range * (1 - 0.4 * G.dirt); r *= 1 - 0.18 * wx.a.fog; if (G.oil <= 0 && G.solar <= 0) r *= 0.35; if (G.lamp > 0) r *= 1.2; return Math.max(60, r); }
function beamPower() { return beam.pol > 0 ? 0 : 1; }
function toast(fr, en, col) { ticker.unshift({ t: T(fr, en), c: col || '#fff6e0', a: 6 }); if (ticker.length > 4) ticker.pop(); }
function banner(fr, en, sub, icon) { bann.push({ t: T(fr, en), s: sub ? T(sub[0], sub[1]) : '', a: 0, ic: icon }); }
function say(fr, en, key) { if (key) { if (G.tips[key]) return; G.tips[key] = 1; } dlgQ.push({ t: T(fr, en) }); }
function ftext(s, x, y, c) { K.float(s, x, y, c); }
function earn(n) { G.coins += n; G.st.earned += n; }
function addBuoys() { buoys.length = 0; for (let i = 0; i < 6; i++) { const r = REEFS[BUOY_REEF[i]]; buoys.push({ i, x: r.x + r.r + 8, y: r.y - r.r + 2, c: G.bc[i] == null ? 1 : G.bc[i] }); } }
function buoyOn(i) { return i < D.nb && buoys[i] && buoys[i].c > 0.02; }
function reefProtected(ri) { for (let i = 0; i < D.nb; i++) if (BUOY_REEF[i] === ri && buoys[i].c > 0.02) return true; return false; }

/* ---------- spawn ---------- */
function availTypes() {
  const lv = fameLv(G.fame), out = [];
  BT.forEach((t, i) => {
    if (t.fame > lv) return; let w = t.w;
    if (t.aurora) w = wx.a.aurora > 0.5 ? 6 : 0;
    if (t.summer) w = G.season === 1 ? w : G.season === 0 ? w * 0.3 : 0;
    if (t.seasonal && t.seasonal.indexOf(G.season) < 0) w = 0;
    if (t.merch && (merch || boats.some(b => b.t === i))) w = 0;
    if (w > 0) out.push([i, w]);
  });
  return out;
}
function pickType() { const a = availTypes(); let s = 0; a.forEach(p => s += p[1]); let r = Math.random() * s; for (const p of a) { r -= p[1]; if (r <= 0) return p[0]; } return 0; }
function spawnBoat(ti, o) {
  o = o || {}; if (ti == null) ti = pickType(); const ty = BT[ti], R = beamRange();
  let x, y, tries = 0;
  do {
    if (R > 340 && Math.random() < 0.35) { x = W - 8; y = SEA_Y + 14 + Math.random() * 100; } else { x = clamp(190 + Math.random() * (Math.min(W - 40, LX + R * 0.95) - 190), 190, W - 40); y = SEA_Y + 3; }
    if (o.x != null) { x = o.x; y = o.y; }
    tries++;
  } while (tries < 8 && boats.some(b => hyp(b.x - x, b.y - y) < 40));
  // cible de dérive : un récif au hasard (ou la côte)
  let dt = REEFS[Math.floor(Math.random() * REEFS.length)]; let tx = dt.x, ty2 = dt.y;
  if (Math.random() < 0.18) { tx = 150 + Math.random() * 40; ty2 = 200; }
  const h0 = Math.atan2(ty2 - y, tx - x) * 0.5 + 1.2 * 0.5 + (Math.random() - 0.5) * 0.5;
  const b = { t: ti, x, y, h: h0, spd: ty.spd * (0.92 + Math.random() * 0.16), trust: 0, guided: false, state: 'sail', hull: ty.hull, inv: 0.4, age: 0, dx: tx, dy: ty2, lit: 0, ph: Math.random() * 6, slot: -1, alpha: 0, night: nightF() > 0.4, fog: wx.a.fog > 0.5, aur: wx.a.aurora > 0.5, bonus: 1, seen: 0 };
  boats.push(b); if (ty.merch) { say('Une goélette de marchands ! Guide-la au port : elle ouvrira boutique sur le quai.', 'A merchant schooner! Guide it to port: it will set up shop on the quay.', 'tMerch'); }
  return b;
}
function maxBoats() { return Math.min(9, 2 + Math.floor(fameLv(G.fame) / 2) + up('port')); }
function spawnInterval() { const base = Math.max(6.5, 15 - fameLv(G.fame) * 0.9); return base * D.spawn * (G.season === 3 ? 1.1 : 1) * (0.8 + Math.random() * 0.4); }

/* ---------- logique des bateaux ---------- */
function crash(b, nx, ny) {
  const ty = BT[b.t]; b.hull--; b.inv = 2.2; shake = 0.35; K.sfx.thud(); K.burst(b.x, b.y, 12, { colors: ['#b57c4e', '#fff6e0', '#8a5a3a'], speed: 50, up: 20 });
  ftext('-1', b.x, b.y - 14, '#ff8a70');
  if (b.hull <= 0) {
    b.state = 'wreck'; b.wt = 85; b.guided = false; b.trust = 0; G.st.wrecks++; G.fame = Math.max(FL[fameLv(G.fame)], G.fame - 2);
    banner('Un bateau s\'est échoué !', 'A boat ran aground!', ['Clique sur l\'épave pour la renflouer.', 'Tap the wreck to refloat it.'], 'anchor'); K.sfx.bad();
    say('Oh non, un bateau échoué ! Touche l\'épave : on peut la renflouer avant qu\'elle ne coule.', 'Oh no, a stranded boat! Tap the wreck: we can refloat it before it sinks.', 'tWreck');
    if (b.y > landTop(b.x) - 3 && b.x < 178) b.y = landTop(b.x) - 4;
  } else { b.h = Math.atan2(ny, nx); b.trust = Math.max(0, b.trust - 0.3); b.guided = false; }
}
function updBoat(b, dt) {
  const ty = BT[b.t]; b.age += dt; b.inv = Math.max(0, b.inv - dt); b.alpha = Math.min(1, b.alpha + dt * 1.2);
  if (b.state === 'wreck') { b.wt -= dt; if (b.wt <= 0) { b.dead = true; K.burst(b.x, b.y, 14, { colors: ['#fff6e0', '#9fd3e6'], speed: 30 }); K.sfx.splash(); toast('L\'épave a coulé.', 'The wreck sank.', '#ff9a80'); } return; }
  if (b.state === 'dock') {
    const sx = slotX(b), sy = slotY(b.slot) + 1, d = hyp(sx - b.x, sy - b.y);
    const a = Math.atan2(sy - b.y, sx - b.x); b.h = a; const sp = Math.min(d / dt, ty.spd * 1.3); b.x += Math.cos(a) * sp * dt; b.y += Math.sin(a) * sp * dt;
    if (d < 1.5) { b.state = 'moor'; b.moor = ty.merch ? 999 : 3.6; b.h = 0; b.x = sx; b.y = sy; arrive(b); }
    return;
  }
  if (b.state === 'moor') { b.moor -= dt; if (ty.merch && merch && merch.b === b) { merch.t -= dt; b.moor = merch.t; } if (b.moor <= 0) { b.state = 'leave'; b.lv = 1.4; if (slots[b.slot] === b) slots[b.slot] = null; if (merch && merch.b === b) { merch = null; if (ST && ST.panel === 'merch') ST.closeP(); } } return; }
  if (b.state === 'leave') { b.lv -= dt; b.x += 8 * dt; if (b.lv <= 0) b.dead = true; return; }
  // en mer : lumière ?
  const R = beamRange(), ex = b.x - D.lampX, ey = b.y - 7 - D.lampY, d = hyp(ex, ey);
  let lit = false;
  if (beamPower() > 0 && d < R + 6) { const da = Math.abs(angDiff(Math.atan2(ey, ex), beam.a)); if (da < D.halfW + Math.atan2(ty.r * 0.6, Math.max(20, d))) lit = true; }
  b.litNow = lit; b.lit = lerp(b.lit, lit ? 1 : 0, Math.min(1, dt * 8));
  let scoutBoost = 0; for (const g of gulls) if (g.st === 'scout' && g.tgt === b) scoutBoost = 0.12;
  if (lit) { const need = ty.need * (1 - 0.05 * up('lens')); b.trust += dt / need * (1 + (1 - d / R) * 0.25) * (1 - 0.15 * wx.a.storm); if (!b.guided && b.trust >= 1) { b.guided = true; b.trust = 1; b.gAt = K.t; K.sfx.good(); K.burst(b.x, b.y - 10, 14, { colors: ['#9bff9a', '#fff6e0', '#ffe36e'], speed: 40, up: 30 }); ftext(T('Guidé !', 'Guided!'), b.x, b.y - 22, '#b8ffb0'); G.st.guided = (G.st.guided || 0) + 1; } }
  else if (!b.guided) b.trust = Math.max(0, b.trust - dt * 0.07 + scoutBoost * dt);
  if (scoutBoost && !b.guided) b.trust = Math.min(0.95, b.trust + scoutBoost * dt);
  // cap
  let tg, rate;
  const prot = d < 9999;
  if (b.guided || lit) { tg = Math.atan2(GATE.y - b.y, GATE.x - b.x); rate = b.guided ? 2.2 : 1.3; }
  else { tg = Math.atan2(b.dy - b.y, b.dx - b.x) + Math.sin(b.age * 0.6 + b.ph) * 0.25; rate = 0.26 * (1 + wx.a.storm * 0.9) * (1 - 0.3 * wx.a.aurora); }
  let vx = Math.cos(tg), vy = Math.sin(tg);
  for (let i = 0; i < REEFS.length; i++) {
    const r = REEFS[i], rx = b.x - r.x, ry = b.y - r.y, rd = hyp(rx, ry), zone = r.r + 36;
    if (rd < zone) { const k = b.guided ? 3.4 : lit ? 1.7 : reefProtected(i) ? 1.5 : 0; if (k) { const w = (1 - (rd - r.r) / 36) * k; vx += rx / rd * w; vy += ry / rd * w; } }
  }
  if ((b.guided || lit) && b.y > BOT - 24) vy -= (b.y - (BOT - 24)) / 24 * 2;
  if (b.guided && b.x < 200 && b.y > 150) { vy -= 1; vx += 0.6; }
  tg = Math.atan2(vy, vx);
  const dh = angDiff(tg, b.h); b.h += clamp(dh, -rate * dt, rate * dt);
  const sp = b.spd * (1 + 0.12 * wx.a.storm) * (b.guided ? 1.05 : 1);
  b.x += Math.cos(b.h) * sp * dt; b.y += Math.sin(b.h) * sp * dt;
  // collisions
  if (b.inv <= 0) {
    for (const r of REEFS) { const rx = b.x - r.x, ry = b.y - r.y, rd = hyp(rx, ry); if (rd < r.r + 3) { crash(b, rx / rd, ry / rd); break; } }
    if (b.state === 'sail') { if (b.x < 178 && b.y > landTop(b.x) - 2) crash(b, 0.6, -0.8); else if (b.y > BOT - 1) crash(b, 0, -1); else if (b.x > 449 && b.y > 112) crash(b, -1, -0.1); }
  }
  if (b.state === 'sail') {
    if (hyp(b.x - GATE.x, b.y - GATE.y) < D.gateR) { b.state = 'dock'; b.guided = true; let s = slots.findIndex((q, i) => i < D.nq && !q); if (s < 0) s = Math.floor(Math.random() * D.nq); b.slot = s; slots[s] = b; }
    else if (b.x < -20 || b.y < SEA_Y - 10 || b.x > W + 24 || b.y > H) { b.dead = true; toast('Un bateau s\'est perdu...', 'A boat got lost...', '#ff9a80'); G.fame = Math.max(FL[fameLv(G.fame)], G.fame - 1); }
    else if (b.y < SEA_Y + 1 && b.age > 2) { b.y = SEA_Y + 1; }
  }
}
function arrive(b) {
  const ty = BT[b.t]; const nf = nightF() > 0.45;
  let p = ty.pay * D.payMul * SEASONS[G.season].pay * (G.solar > 0 ? 2 : 1) * (1 + 0.35 * wx.a.storm) * (1 + 0.5 * wx.a.aurora) * (1 + 0.15 * wx.a.fog) * (b.bonus || 1);
  p = Math.round(p); earn(p);
  const fish = Math.round(ty.fish * (G.sard > 0 ? 1.6 : 1)); G.fish += fish; G.crab += ty.crab; G.st.crabs += ty.crab;
  const gain = Math.max(1, Math.round(ty.pay / 14)); G.fame += gain;
  G.st.docked++; if (nf || b.night) G.st.night++; if (b.fog) G.st.fog++; if (b.aur) G.st.aur++; if (ty.pay >= 100) G.st.big++; if (wx.a.storm > 0.5) G.st.storm = (G.st.storm || 0) + 1;
  const x = b.x, y = b.y;
  ftext('+' + p, x, y - 22, '#ffe27a'); if (fish) ftext('+' + fish, x - 16, y - 34, '#9fd3e6'); if (ty.crab) ftext('+' + ty.crab, x + 16, y - 34, '#ff9a80');
  K.burst(x, y - 8, 16, { colors: ['#ffe27a', '#f2b630', '#fff6e0'], speed: 55, up: 40 }); K.sfx.coin(); K.sfx.tone(1568, 0.3, { vol: 0.06, delay: 0.1, type: 'sine' });
  const first = !G.log[ty.id]; G.log[ty.id] = (G.log[ty.id] || 0) + 1;
  if (first) { banner('Nouveau dans le livre de bord !', 'New in the logbook!', [ty.fr, ty.en].map((s, i) => i ? BT[b.t].en : BT[b.t].fr), 'book'); K.sfx.good(); }
  toast(ty.fr + ' +' + p, ty.en + ' +' + p, '#ffe27a');
  K.platform.score(G.st.docked * 10 + G.fame);
  if (ty.merch) { G.st.merch++; merch = { b, t: 55, offers: mkOffers() }; banner('Le marchand est arrivé !', 'The merchant has arrived!', ['Touche sa goélette pour commercer.', 'Tap its schooner to trade.'], 'coin'); K.sfx.good(); }
  if (fameLv(G.fame) > (b.lv0 || 0)) { }
  checkLevel();
}
let lastLv = 0;
function checkLevel() { const l = fameLv(G.fame); if (l > lastLv) { lastLv = l; banner('Renommée : ' + FNAME[l][0] + ' !', 'Fame: ' + FNAME[l][1] + '!', ['De nouveaux bateaux et améliorations arrivent.', 'New boats and upgrades are on their way.'], 'star'); K.sfx.good(); } }
function mkOffers() {
  const pool = [
    { id: 'can', ic: 'can', fr: 'Bidon d\'huile', en: 'Oil can', fr_d: 'Remplit 60 d\'huile à la demande.', en_d: 'Refills 60 oil on demand.', c: 22, f: () => { G.cans++; } },
    { id: 'rag', ic: 'brush', fr: 'Chiffon doré', en: 'Golden rag', fr_d: 'Lentille propre, salit 2x moins (2 min).', en_d: 'Clean lens, dirties 2x slower (2 min).', c: 28, f: () => { G.dirt = 0; G.rag = 120; } },
    { id: 'bread', ic: 'fish', fr: 'Sac de poissons séchés', en: 'Dried fish bag', fr_d: '+6 poissons pour mouettes et atelier.', en_d: '+6 fish for gulls and workshop.', c: 14, f: () => { G.fish += 6; } },
    { id: 'lamp', ic: 'lens', fr: 'Lanterne d\'appoint', en: 'Spare lantern', fr_d: 'Portée +20 % pendant 2 min 30.', en_d: 'Range +20% for 2 min 30.', c: 40, f: () => { G.lamp = 150; } },
    { id: 'buoy', ic: 'buoy', fr: 'Balises neuves', en: 'New beacons', fr_d: 'Répare toutes les balises du récif.', en_d: 'Repairs every reef beacon.', c: 35, f: () => { for (const b of buoys) b.c = 1; } }
  ];
  const a = pool.slice().sort(() => Math.random() - 0.5).slice(0, 3); return a;
}
/* ---------- mouettes ---------- */
const PERCH = []; function layoutPerch() {
  PERCH.length = 0; const ty = D.drawY + D.tower.topY;
  PERCH.push({ x: LX - 13, y: ty - 10 }, { x: LX + 13, y: ty - 10 }, { x: 128, y: 168 }, { x: 148, y: 184 }, { x: 22, y: 148 }, { x: 436, y: 158 }, { x: 47, y: 176 }, { x: 160, y: 200 }, { x: 4, y: 140 }, { x: 446, y: 150 });
}
function addGull() { const p = PERCH[Math.floor(Math.random() * PERCH.length)]; gulls.push({ x: p.x, y: p.y, st: 'perch', p, t: 3 + Math.random() * 6, vx: 0, vy: 0, fed: 0, dir: 1, ph: Math.random() * 6, wx: 0, wy: 0, tgt: null, sc: 0 }); }
function updGull(g, dt) {
  g.ph += dt * 9; g.fed = Math.max(0, g.fed - dt);
  if (g.st === 'perch') { g.x = g.p.x; g.y = g.p.y; g.t -= dt; if (g.t <= 0 && Math.random() < dt * 1.5 + 0.02) { g.st = 'fly'; g.t = 7 + Math.random() * 9; g.wx = 180 + Math.random() * 260; g.wy = 70 + Math.random() * 120; g.vx = 20; g.vy = -20; } return; }
  if (g.st === 'fly') {
    g.t -= dt; if (g.t <= 0) { g.st = 'land'; g.p = PERCH[Math.floor(Math.random() * PERCH.length)]; }
    else { if (hyp(g.x - g.wx, g.y - g.wy) < 20) { g.wx = 90 + Math.random() * 360; g.wy = 66 + Math.random() * 140; } steer(g, g.wx, g.wy, 40, dt); }
  } else if (g.st === 'land') { steer(g, g.p.x, g.p.y, 38, dt); if (hyp(g.x - g.p.x, g.y - g.p.y) < 3) { g.st = 'perch'; g.t = 4 + Math.random() * 10; } }
  else if (g.st === 'scout') {
    g.sc -= dt; if (g.sc <= 0) { g.st = 'fly'; g.t = 6; g.tgt = null; return; }
    if (!g.tgt || g.tgt.dead || g.tgt.state !== 'sail') { g.tgt = null; let best = 1e9; for (const b of boats) if (b.state === 'sail' && !b.guided) { const q = hyp(b.x - 200, b.y - 140); if (q < best) { best = q; g.tgt = b; } } }
    const a = g.ph * 0.35, cx = g.tgt ? g.tgt.x : 240, cy = g.tgt ? g.tgt.y - 22 : 90;
    steer(g, cx + Math.cos(a) * 20, cy + Math.sin(a) * 10, 55, dt);
  }
}
function steer(g, tx, ty, sp, dt) { const a = Math.atan2(ty - g.y, tx - g.x), d = hyp(tx - g.x, ty - g.y); g.vx = lerp(g.vx, Math.cos(a) * Math.min(sp, d * 3), Math.min(1, dt * 3)); g.vy = lerp(g.vy, Math.sin(a) * Math.min(sp, d * 3), Math.min(1, dt * 3)); g.x += g.vx * dt; g.y += g.vy * dt + Math.sin(g.ph * 0.5) * 0.15; if (Math.abs(g.vx) > 2) g.dir = g.vx > 0 ? 1 : -1; }

/* ---------- quêtes ---------- */
const disc = () => BT.filter(t => G.log[t.id]).length;
const QUESTS = [
  { fr: 'Premier feu', en: 'First light', d: ['Guide un bateau jusqu\'au port.', 'Guide a boat into the port.'], goal: 1, val: () => G.st.docked, coins: 20, fame: 2 },
  { fr: 'Mains propres', en: 'Clean hands', d: ['Polis la lentille une fois.', 'Polish the lens once.'], goal: 1, val: () => G.st.polish, coins: 15, fame: 1 },
  { fr: 'Le port s\'éveille', en: 'The port wakes', d: ['Accueille 5 bateaux.', 'Welcome 5 boats.'], goal: 5, val: () => G.st.docked, coins: 40, fame: 3 },
  { fr: 'Fût plein', en: 'Full drum', d: ['Remplis la lampe 3 fois.', 'Refill the lamp 3 times.'], goal: 3, val: () => G.st.refills, coins: 20, fame: 1 },
  { fr: 'Amie des mouettes', en: 'Gull friend', d: ['Nourris 3 mouettes.', 'Feed 3 gulls.'], goal: 3, val: () => G.st.gulls, coins: 25, fame: 2 },
  { fr: 'Balise vaillante', en: 'Brave beacon', d: ['Répare une balise 3 fois.', 'Repair a beacon 3 times.'], goal: 3, val: () => G.st.repairs, coins: 45, fame: 2 },
  { fr: 'Marée haute', en: 'High tide', d: ['Accueille 15 bateaux.', 'Welcome 15 boats.'], goal: 15, val: () => G.st.docked, coins: 80, fame: 4 },
  { fr: 'Un marchand !', en: 'A merchant!', d: ['Accueille une goélette marchande.', 'Welcome a merchant schooner.'], goal: 1, val: () => G.st.merch, coins: 60, fame: 3 },
  { fr: 'Marée de crabes', en: 'Crab tide', d: ['Rapporte 25 crabes au port.', 'Bring 25 crabs to port.'], goal: 25, val: () => G.st.crabs, coins: 120, fame: 3 },
  { fr: 'Livre bien rempli', en: 'Well-filled book', d: ['Découvre 6 types de bateaux.', 'Discover 6 boat types.'], goal: 6, val: disc, coins: 150, fame: 5 },
  { fr: 'Nuit tranquille', en: 'Quiet night', d: ['Amarre 6 bateaux de nuit.', 'Moor 6 boats at night.'], goal: 6, val: () => G.st.night, coins: 90, fame: 4 },
  { fr: 'Brume blanche', en: 'White mist', d: ['Amarre 4 bateaux dans la brume épaisse.', 'Moor 4 boats in thick fog.'], goal: 4, val: () => G.st.fog, coins: 100, fame: 4 },
  { fr: 'Renflouée !', en: 'Afloat again!', d: ['Renfloue un bateau échoué.', 'Refloat a stranded boat.'], goal: 1, val: () => G.st.refloat, coins: 70, fame: 3 },
  { fr: 'Tour de force', en: 'Tower of strength', d: ['Atteins 5 étages au phare.', 'Reach 5 tower floors.'], goal: 5, val: () => 2 + up('floors'), coins: 180, fame: 5 },
  { fr: 'Gardien étoilé', en: 'Starry keeper', d: ['Atteins le rang « Maître-feu ».', 'Reach the "Fire master" rank.'], goal: 5, val: () => fameLv(G.fame), coins: 200, fame: 0 },
  { fr: 'Lueurs polaires', en: 'Polar glow', d: ['Amarre un bateau sous l\'aurore.', 'Moor a boat under the aurora.'], goal: 1, val: () => G.st.aur, coins: 150, fame: 4 },
  { fr: 'Tempête apprivoisée', en: 'Tamed storm', d: ['Amarre 5 bateaux pendant une tempête.', 'Moor 5 boats during a storm.'], goal: 5, val: () => G.st.storm || 0, coins: 220, fame: 5 },
  { fr: 'Flottille', en: 'Flotilla', d: ['Accueille 50 bateaux.', 'Welcome 50 boats.'], goal: 50, val: () => G.st.docked, coins: 300, fame: 6 },
  { fr: 'Une année au phare', en: 'A year at the lighthouse', d: ['Traverse les 4 saisons.', 'Live through all 4 seasons.'], goal: 4, val: () => G.st.seasons, coins: 350, fame: 6 },
  { fr: 'Gros navires', en: 'Big ships', d: ['Amarre 3 gros navires (gain ≥ 100).', 'Moor 3 big ships (pay 100+).'], goal: 3, val: () => G.st.big, coins: 500, fame: 8 },
  { fr: 'Collection complète', en: 'Full collection', d: ['Remplis tout le livre de bord (14 bateaux).', 'Fill the whole logbook (14 boats).'], goal: 14, val: disc, coins: 900, fame: 12 },
  { fr: 'Maître de la Brume', en: 'Master of the Mist', d: ['Accueille 150 bateaux.', 'Welcome 150 boats.'], goal: 150, val: () => G.st.docked, coins: 1500, fame: 20 }
];
function checkQuests() {
  QUESTS.forEach((q, i) => { if (G.qd[i]) return; if (q.val() >= q.goal) { G.qd[i] = 1; earn(q.coins); G.fame += q.fame; banner('Objectif : ' + q.fr, 'Goal: ' + q.en, ['+' + q.coins + ' pièces' + (q.fame ? ', +' + q.fame + ' renommée' : ''), '+' + q.coins + ' coins' + (q.fame ? ', +' + q.fame + ' fame' : '')], 'check'); K.sfx.good(); K.burst(240, 40, 20, { colors: ['#ffe27a', '#fff6e0'], speed: 60 }); checkLevel(); } });
}
function openQuests() { return QUESTS.filter((q, i) => !G.qd[i]); }

/* ---------- actions du joueur ---------- */
function refill() {
  if (G.oil >= D.oilCap - 2) { toast('Le réservoir est déjà plein.', 'The tank is already full.'); return; }
  if (G.cans > 0) { G.cans--; G.oil = Math.min(D.oilCap, G.oil + 60); }
  else { const need = Math.min(40, D.oilCap - G.oil), price = Math.ceil(need * 0.2); if (G.coins < price) { toast('Pas assez de pièces (' + price + ').', 'Not enough coins (' + price + ').', '#ff9a80'); K.sfx.bad(); return; } G.coins -= price; G.oil = Math.min(D.oilCap, G.oil + need); ftext('-' + price, 60, 205, '#ffb0a0'); }
  G.st.refills++; K.sfx.tone(300, 0.2, { to: 180, vol: 0.12, type: 'sine' }); K.sfx.noise(0.25, { f: 500, vol: 0.1, type: 'lowpass' }); K.burst(112, 190, 8, { colors: ['#f2b630', '#c9762b'], speed: 25, up: 25 }); ftext('+' + (G.cans >= 0 ? 'huile' : ''), 112, 172, '#ffe27a');
}
function polish() {
  if (beam.pol > 0) return; if (G.dirt < 0.04) { toast('La lentille est déjà propre.', 'The lens is already clean.'); return; }
  beam.pol = 1.6; beam.polOn = true; K.sfx.noise(0.5, { f: 3000, vol: 0.08 }); K.sfx.tone(900, 0.4, { to: 1400, vol: 0.05, type: 'sine' });
}
function repairBuoy(i) {
  const b = buoys[i], cost = 5 + 3 * i; if (b.c > 0.85) { toast('Cette balise est en bon état.', 'This beacon is in good shape.'); return; }
  if (G.coins < cost) { toast('Réparation : ' + cost + ' pièces.', 'Repair: ' + cost + ' coins.', '#ff9a80'); K.sfx.bad(); return; }
  G.coins -= cost; b.c = 1; G.st.repairs++; K.sfx.good(); K.burst(b.x, b.y - 4, 10, { colors: ['#ffe27a', '#9bff9a'], speed: 30, up: 25 }); ftext('-' + cost, b.x, b.y - 14, '#ffb0a0');
}
function feedGull(g) {
  if (g.fed > 0) return; if (G.fish < 1) { toast('Il te faut du poisson !', 'You need some fish!', '#ff9a80'); return; }
  G.fish--; g.fed = 25; G.st.gulls++; g.st = 'scout'; g.sc = D.scoutT; g.vx = 0; g.vy = -30; K.sfx.pop(); gullCry();
  K.burst(g.x, g.y, 8, { colors: ['#fff6e0', '#9fd3e6'], speed: 30, up: 20 }); ftext(T('Merci !', 'Thanks!'), g.x, g.y - 12, '#fff6e0');
  if (Math.random() < 0.4) { const c = K.ri(3, 8); earn(c); ftext('+' + c, g.x, g.y - 24, '#ffe27a'); K.sfx.coin(); }
}
function gullCry() { const f = 1700 + Math.random() * 500; K.sfx.tone(f, 0.12, { to: f * 1.35, vol: 0.04, type: 'triangle' }); K.sfx.tone(f * 1.1, 0.16, { to: f * 0.8, vol: 0.04, type: 'triangle', delay: 0.14 }); }
function refloat(b, ad) {
  const fin = () => { b.state = 'sail'; b.hull = 1; b.inv = 3; b.guided = true; b.trust = 1; b.alpha = 1; b.bonus = ad ? 1.5 : 1; G.st.refloat++; K.sfx.splash(); K.sfx.good(); K.burst(b.x, b.y, 18, { colors: ['#fff6e0', '#9fd3e6', '#5aa7c9'], speed: 50, up: 30 }); ftext(T('Renflouée !', 'Afloat!'), b.x, b.y - 20, '#b8ffb0'); b.h = Math.atan2(GATE.y - b.y, GATE.x - b.x); };
  if (ad) { K.ads.rewarded('refloat').then(ok => { if (ok && !b.dead && b.state === 'wreck') { fin(); } else if (!ok) toast('La pub n\'a pas pu être lue.', 'The ad could not be played.', '#ff9a80'); }); }
  else { const c = 30 + 4 * fameLv(G.fame); if (G.coins < c) { toast('Il faut ' + c + ' pièces pour renflouer.', 'Refloating costs ' + c + ' coins.', '#ff9a80'); K.sfx.bad(); return false; } G.coins -= c; fin(); }
  return true;
}
function buyUp(k) {
  const u = UPS[k], l = up(k); if (l >= u.max) return false; const cost = u.cost[l];
  if (fameLv(G.fame) < u.req[l]) { K.sfx.bad(); return false; } if (G.coins < cost) { K.sfx.bad(); toast('Pas assez de pièces.', 'Not enough coins.', '#ff9a80'); return false; }
  G.coins -= cost; G.up[k] = l + 1; calcD(); buildFg(); layoutPerch(); K.sfx.good(); K.burst(240, 130, 24, { colors: ['#ffe27a', '#fff6e0', '#9bff9a'], speed: 70, up: 30 });
  if (k === 'floors') { G.oil = Math.min(D.oilCap, G.oil + 20); } if (k === 'tank') G.oil = Math.min(D.oilCap, G.oil + 35);
  while (gulls.length < D.gullMax) addGull();
  toast('Amélioré : ' + u.fr, 'Upgraded: ' + u.en, '#9bff9a'); return true;
}
function claimGift() { const today = new Date().toISOString().slice(0, 10); if (G.giftDay === today) return false; G.giftDay = today; const c = 40 + 12 * fameLv(G.fame); earn(c); G.cans++; G.fish += 5; K.sfx.good(); K.burst(240, 130, 22, { colors: ['#ffe27a', '#ff9a80', '#9fd3e6'], speed: 70, up: 30 }); banner('Cadeau du jour !', 'Daily gift!', ['+' + c + ' pièces, 1 bidon, 5 poissons', '+' + c + ' coins, 1 can, 5 fish'], 'gift'); return true; }
function giftReady() { return G.giftDay !== new Date().toISOString().slice(0, 10); }

/* ---------- saisons, météo, évènements ---------- */
let lastAmb = '';
function nextSeason() {
  G.seasonT = 0; G.season = (G.season + 1) % 4; if (G.season === 0) G.year++; G.st.seasons++; buildFg(); initAmbient();
  banner(SEASONS[G.season].fr + ' arrive', SEASONS[G.season].en + ' begins', [SEASONS[G.season].bio, SEASONS[G.season].bioEn], SEASONS[G.season].icon); K.sfx.good();
  say('Les saisons tournent ! ' + SEASONS[G.season].bio, 'The seasons turn! ' + SEASONS[G.season].bioEn);
  setTimeout(() => { if (ST && ST.mode === 'play' && !ST.panel) K.ads.interstitial(); }, 2200);
}
function pickWeather() {
  const w = WX_W[G.season], ks = Object.keys(w); let s = 0; ks.forEach(k => s += w[k]); let r = Math.random() * s, p = 'clear'; for (const k of ks) { r -= w[k]; if (r <= 0) { p = k; break; } }
  if (p === 'aurora' && (nightF() < 0.4 || fameLv(G.fame) < 2)) p = 'clear'; if ((p === 'storm' || p === 'fog') && G.st.docked < 2) p = 'clear'; return p;
}
function setWeather(k) {
  wx.kind = k; wx.t = (k === 'clear' ? 40 : 50) + Math.random() * 40;
  if (k !== 'clear') { banner(WX[k].fr, WX[k].en, k === 'fog' ? ['La portée du faisceau baisse, les bateaux se cachent.', 'Beam range drops and boats hide.'] : k === 'storm' ? ['Plus de dérive et de sel, mais les gains montent.', 'More drift and salt, but pay rises.'] : ['Magnifique ! Les gains sont majorés.', 'Beautiful! Pay is boosted.'], WX[k].icon); }
  if (k === 'fog') { K.sfx.tone(110, 1.4, { vol: 0.12, type: 'sine' }); say('La brume épaisse ! Les bateaux ne sont visibles que dans le faisceau. Les mouettes éclaireuses aident bien.', 'Thick fog! Boats only show in the beam. Scout gulls really help.', 'tFog'); }
  if (k === 'storm') say('Une tempête douce : les bateaux dérivent plus fort et la lentille se salit vite, mais ça paie mieux.', 'A soft storm: boats drift harder and the lens gets dirty fast, but it pays better.', 'tStorm');
  if (k === 'aurora') say('Une aurore ! Regarde le ciel. Les voiliers rares ne se montrent que sous ces lueurs.', 'An aurora! Look at the sky. Rare sailers only show under these lights.', 'tAur');
  const amb = k === 'storm' ? 'rain' : k === 'fog' ? 'wind' : k === 'aurora' ? 'night' : (nightF() > 0.5 ? 'night' : 'water'); if (amb !== lastAmb) { lastAmb = amb; K.sfx.ambient(amb); }
}
function doEvent() {
  const lv = fameLv(G.fame), o = [];
  if (lv >= 1) o.push('flotilla'); if (G.season === 1 && lv >= 4) o.push('regatta', 'regatta'); o.push('sardines'); if (lv >= 2) o.push('buoybreak');
  if (lv >= 3 && !merch && !boats.some(b => BT[b.t].merch)) o.push('merchant', 'merchant');
  const e = K.pick(o);
  if (e === 'flotilla') { banner('La flottille rentre !', 'The fleet is coming home!', ['Trois pêcheurs arrivent ensemble.', 'Three fishers arrive together.'], 'fish'); [0, 1, 2].forEach((i, k) => setTimeout(() => { if (ST && ST.mode === 'play') spawnBoat(i === 2 && lv < 1 ? 0 : i); }, k * 1800)); }
  else if (e === 'regatta') { banner('Régate d\'été !', 'Summer regatta!', ['Trois voiliers filent vers le port.', 'Three sloops race to port.'], 'sun'); [13, 13, 8].forEach((i, k) => setTimeout(() => { if (ST && ST.mode === 'play') spawnBoat(i); }, k * 1500)); }
  else if (e === 'sardines') { G.sard = 45; banner('Banc de sardines !', 'School of sardines!', ['Les pêcheurs rapportent plus de poisson (45 s).', 'Fishers bring more fish (45 s).'], 'fish'); K.sfx.pop(); }
  else if (e === 'buoybreak') { const w = buoys.filter((b, i) => i < D.nb && b.c > 0.3); if (w.length) { const b = K.pick(w); b.c = 0.02; banner('Une balise a lâché !', 'A beacon has failed!', ['Touche-la pour la réparer.', 'Tap it to repair it.'], 'buoy'); K.sfx.bad(); } }
  else if (e === 'merchant') { spawnBoat(5); banner('Une voile marchande à l\'horizon', 'A merchant sail on the horizon', ['Guide-la jusqu\'au port.', 'Guide it to port.'], 'coin'); }
}

/* ---------- mise à jour du monde ---------- */
function worldUpdate(dt) {
  played += dt; G.dayT = (G.dayT + dt / DAY_LEN) % 1; G.seasonT += dt; if (G.seasonT >= SEASON_LEN) nextSeason();
  wx.t -= dt; if (wx.t <= 0) setWeather(pickWeather());
  for (const k in wx.a) wx.a[k] += ((k === wx.kind ? 1 : 0) - wx.a[k]) * Math.min(1, dt * 0.7);
  beam.a += clamp(angDiff(beam.t, beam.a), -D.rot * dt, D.rot * dt);
  if (beam.pol > 0) { beam.pol -= dt; if (beam.pol <= 0 && beam.polOn) { beam.polOn = false; G.dirt = 0; G.st.polish++; K.sfx.good(); K.burst(D.lampX, D.lampY, 14, { colors: ['#fff6e0', '#bfe6f2', '#ffe27a'], speed: 40 }); ftext(T('Lentille propre !', 'Lens clean!'), D.lampX, D.lampY - 20, '#bfe6f2'); } }
  if (G.solar > 0) G.solar -= dt; else if (beam.pol <= 0) G.oil = Math.max(0, G.oil - D.oilUse * dt);
  if (G.oil <= 0 && G.solar <= 0) { hintT -= dt; if (hintT <= 0) { hintT = 12; toast('Plus d\'huile ! Touche le fût.', 'Out of oil! Tap the barrel.', '#ff9a80'); } }
  for (const k of ['lamp', 'rag', 'sard']) if (G[k] > 0) G[k] -= dt;
  G.dirt = Math.min(1, G.dirt + D.dirtRate * dt * (1 + 2 * wx.a.storm) * (G.rag > 0 ? 0.5 : 1));
  for (let i = 0; i < D.nb; i++) { const b = buoys[i]; b.c = Math.max(0, b.c - D.wear * dt * (1 + wx.a.storm)); }
  spawnT -= dt; if (spawnT <= 0) { if (boats.filter(b => b.state === 'sail').length < maxBoats()) spawnBoat(); spawnT = spawnInterval(); }
  for (const b of boats) updBoat(b, dt); for (let i = boats.length - 1; i >= 0; i--) if (boats[i].dead) { const b = boats[i]; for (const g of gulls) if (g.tgt === b) g.tgt = null; boats.splice(i, 1); }
  while (gulls.length < D.gullMax) addGull(); for (const g of gulls) updGull(g, dt);
  if (D.atelier) { atT += dt; if (atT > 36 - 6 * D.atelier) { atT = 0; if (G.fish >= 4) { G.fish -= 4; G.cans++; ftext('+1 ' + T('bidon', 'can'), 24, 140, '#ffb070'); K.sfx.pop(); K.burst(24, 150, 8, { colors: ['#c9c4c0', '#fff6e0'], speed: 20, up: 25 }); } } }
  evT -= dt; if (evT <= 0) { evT = 75 + Math.random() * 45; doEvent(); }
  qT -= dt; if (qT <= 0) { qT = 0.5; checkQuests(); tips(); }
  for (const t of ticker) t.a -= dt; while (ticker.length && ticker[ticker.length - 1].a <= 0) ticker.pop();
  const nf = nightF(); const amb = wx.kind === 'storm' ? 'rain' : wx.kind === 'fog' ? 'wind' : wx.kind === 'aurora' ? 'night' : (nf > 0.6 ? 'night' : 'water'); if (amb !== lastAmb && K.sfx.isMuted !== undefined) { lastAmb = amb; K.sfx.ambient(amb); }
  if (Math.random() < dt * 0.12 && gulls.length) gullCry(); if (Math.random() < dt * 0.18) K.sfx.noise(1.2, { f: 700 + 500 * wx.a.storm, vol: 0.05 + 0.04 * wx.a.storm, type: 'lowpass' });
  if (wx.a.fog > 0.6 && Math.random() < dt * 0.04) K.sfx.tone(98, 1.6, { vol: 0.07, type: 'sine' });
  if (G.sard > 0 && Math.random() < dt * 0.4) K.burst(300 + Math.random() * 100, 150 + Math.random() * 60, 3, { colors: ['#bfe6f2', '#fff6e0'], speed: 20, up: 20, life: 0.5 });
}
function tips() {
  if (G.st.docked >= 1) say('Bravo, ton premier bateau ! Les pièces servent à améliorer le phare : touche le marteau en bas.', 'Well done, your first boat! Coins upgrade the lighthouse: tap the hammer below.', 'tFirst');
  if (G.oil < D.oilCap * 0.3 && G.solar <= 0) say('Ta lampe manque d\'huile ! Touche le fût en bas à gauche pour la remplir.', 'Your lamp is low on oil! Tap the barrel at the bottom-left to refill.', 'tOil');
  if (G.dirt > 0.5) say('La lentille s\'encrasse : touche le chiffon pour la polir. La lumière s\'éteint un instant, choisis bien ton moment.', 'The lens is getting dirty: tap the rag to polish it. The light goes out for a moment, so pick your timing.', 'tDirt');
  if (buoys.some((b, i) => i < D.nb && b.c < 0.3)) say('Une balise est usée : touche-la sur l\'eau pour la réparer (quelques pièces).', 'A beacon is worn: tap it on the water to repair it (a few coins).', 'tBuoy');
  if (G.fish >= 2 && gulls.length) say('Les mouettes adorent le poisson. Touche-en une pour la nourrir : elle ira repérer les bateaux perdus.', 'Gulls love fish. Tap one to feed it: it will go spot lost boats.', 'tGull');
  if (nightF() > 0.7) say('La nuit tombe. Les bateaux deviennent difficiles à voir : suis leurs petites lanternes.', 'Night falls. Boats get hard to see: follow their little lanterns.', 'tNight');
  if (played > 150) say('Si tu as besoin d\'un coup de pouce, le cadeau du jour t\'attend (touche le paquet). Et la lampe solaire double tes gains !', 'If you need a hand, today\'s gift is waiting (tap the parcel). And the solar lamp doubles your pay!', 'tGift');
  if (G.coins >= 60 && played > 40) say('Tu as de quoi améliorer quelque chose ! Le marteau t\'ouvre l\'atelier.', 'You can afford an upgrade! The hammer opens the shop.', 'tShop');
}

/* ---------- sauvegarde ---------- */
function getData() { G.bc = buoys.map(b => b.c); G.savedAt = Date.now(); return G; }
function loadGame() {
  const s = K.load(); G = newState();
  if (s) { const d = newState(); for (const k in s) G[k] = s[k]; for (const k in d.st) if (G.st[k] == null) G.st[k] = d.st[k]; if (!G.up) G.up = {}; }
  calcD(); addBuoys(); layoutPerch(); lastLv = fameLv(G.fame);
  return s;
}

/* ---------- rendu : décor ---------- */
let FG = null; const SEAC = [], glints = [], tufts = [], ambP = [], rainD = [], stars = [], GULLF = GULL.map(c => K.flip(c));
let FOGC = null, tipText = '';
function buildSea() {
  for (let s = 0; s < 4; s++) {
    const c = SEASONS[s].sea; SEAC[s] = K.canvas(W, H - SEA_Y, x => {
      const n = Math.ceil((H - SEA_Y) / 6);
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1), col = t < 0.5 ? mix(c[0], c[1], t * 2) : mix(c[1], c[2], (t - 0.5) * 2); x.fillStyle = col; x.fillRect(0, i * 6, W, 6);
        if (i > 0) { const pc = (i - 1) / (n - 1), prev = pc < 0.5 ? mix(c[0], c[1], pc * 2) : mix(c[1], c[2], (pc - 0.5) * 2); x.fillStyle = prev; for (let xx = 0; xx < W; xx += 2) x.fillRect(xx + (i & 1), i * 6, 1, 1); for (let xx = 0; xx < W; xx += 4) x.fillRect(xx + 1 + (i & 1), i * 6 + 1, 1, 1); }
      }
      K.seed(55 + s); for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(20,50,90,.10)'; x.fillRect((K.rnd() * W) | 0, (K.rnd() * (H - SEA_Y)) | 0, 3 + (K.rnd() * 6 | 0), 1); }
    });
  }
  K.seed(9); glints.length = 0; for (let i = 0; i < 150; i++) glints.push({ x: K.rnd() * W, y: SEA_Y + 4 + K.rnd() * (BOT - SEA_Y), l: 2 + (K.rnd() * 3 | 0), ph: K.rnd() * 6 });
  stars.length = 0; for (let i = 0; i < 60; i++) stars.push({ x: K.rnd() * W, y: K.rnd() * 46, ph: K.rnd() * 6 });
  FOGC = K.canvas(W, 80, x => { K.seed(31); for (let i = 0; i < 38; i++) { const cx = K.rnd() * W, cy = 20 + K.rnd() * 40, bw = 50 + K.rnd() * 90, bh = 8 + K.rnd() * 12; for (let k = 0; k < 7; k++) { x.fillStyle = 'rgba(240,246,250,0.075)'; const w2 = bw * (1 - k * 0.12), h2 = bh * (1 - k * 0.12); x.fillRect((cx - w2 / 2) | 0, (cy - h2 / 2) | 0, w2 | 0, h2 | 0); x.fillRect(((cx - w2 / 2) | 0) + W, (cy - h2 / 2) | 0, w2 | 0, h2 | 0); } } });
  rainD.length = 0; for (let i = 0; i < 90; i++) rainD.push({ x: Math.random() * W, y: Math.random() * H, s: 150 + Math.random() * 90 });
}
function initAmbient() { ambP.length = 0; for (let i = 0; i < 40; i++) ambP.push({ x: Math.random() * W, y: Math.random() * BOT, ph: Math.random() * 6, s: 0.6 + Math.random() * 0.8 }); }
function house(x, base, w, h, wall, roof, o) {
  o = o || {}; const c = K.ctx; const y = base - h;
  c.fillStyle = INK; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = wall[0]; c.fillRect(x, y, w, h); c.fillStyle = wall[1]; c.fillRect(x + w - 4, y, 4, h); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x, y, 2, h);
  for (let k = 3; k < h - 2; k += 4) { c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(x, y + k, w, 1); }
  const rh = o.rh || 8; for (let k = 0; k < rh; k++) { const inset = Math.floor(k * (w / 2 - 2) / rh); c.fillStyle = INK; c.fillRect(x - 2 + inset, y - 1 - k, w + 4 - inset * 2, 1); c.fillStyle = k % 3 === 2 ? roof[1] : roof[0]; c.fillRect(x - 1 + inset, y - k - 1, w + 2 - inset * 2, 1); }
  c.fillStyle = INK; c.fillRect(x + 2, y - rh - 1, w - 4, 1); c.fillStyle = roof[1]; c.fillRect(x + 3, y - rh, w - 6, 1);
  if (o.door !== false) { c.fillStyle = '#5e3a26'; c.fillRect(x + 3, base - 9, 5, 9); c.fillStyle = '#8a5a3a'; c.fillRect(x + 4, base - 8, 3, 8); c.fillStyle = '#f2b630'; c.fillRect(x + 6, base - 4, 1, 1); }
  if (o.win !== false) { const wx0 = x + w - 11; c.fillStyle = '#5e3a26'; c.fillRect(wx0 - 1, y + 5, 7, 7); c.fillStyle = '#9fd3e6'; c.fillRect(wx0, y + 6, 5, 5); c.fillStyle = '#fff6e0'; c.fillRect(wx0, y + 6, 2, 2); c.fillStyle = '#5e3a26'; c.fillRect(wx0 + 2, y + 6, 1, 5); }
  if (o.chim) { c.fillStyle = INK; c.fillRect(x + o.chim - 1, y - rh - 5, 6, 8); c.fillStyle = '#a8a29c'; c.fillRect(x + o.chim, y - rh - 4, 4, 7); c.fillStyle = '#6f6a72'; c.fillRect(x + o.chim + 3, y - rh - 4, 1, 7); }
}
function buildFg() {
  const s = G.season, gr = SEASONS[s].grass, snow = s === 3; K.seed(1000 + s * 13); tufts.length = 0;
  const rimN = xx => Math.round(Math.sin(xx * 0.9) * 0.8 + Math.sin(xx * 0.31) * 1.2);
  FG = K.canvas(W, H, x => {
    const R = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
    // presqu'île
    for (let xx = 0; xx < 178; xx++) {
      const top = Math.floor(landTop(xx)) + rimN(xx);
      R(xx, top - 1, 1, 1, INK); R(xx, top, 1, 1, '#d2ccc2'); R(xx, top + 1, 1, 2, (xx % 5 < 2) ? '#7c7680' : '#9a948f'); R(xx, top + 3, 1, 1, '#5a5463'); R(xx, top + 4, 1, H - top, gr[1]);
      R(xx, top + 4, 1, 1, gr[0]);
    }
    for (let i = 0; i < 520; i++) { const px = (K.rnd() * 178) | 0, py = (K.rnd() * H) | 0; if (py > landTop(px) + 8) R(px, py, 2, 1, K.rnd() < 0.5 ? gr[0] : gr[2]); }
    for (let i = 0; i < 70; i++) { const px = (K.rnd() * 176) | 0, py = (landTop(px) + 10 + K.rnd() * 60) | 0; if (py < BOT) { if (K.rnd() < 0.5 && !snow) { R(px, py, 1, 2, gr[2]); R(px + 1, py + 1, 1, 1, gr[2]); R(px - 1, py + 1, 1, 1, gr[2]); } else if (snow) { R(px, py, 3, 1, '#ffffff'); R(px + 1, py - 1, 1, 1, '#ffffff'); } else R(px, py, 2, 1, gr[0]); } }
    // fleurs / décor de saison
    for (let i = 0; i < 46; i++) { const px = (K.rnd() * 170) | 0, py = (landTop(px) + 14 + K.rnd() * 55) | 0; if (py > BOT - 4 || (px > 74 && px < 104 && py > 176 && py < 200)) continue;
      if (s === 0) { const cc = K.pick(['#f2a0c0', '#fff6e0', '#ffe27a', '#b8a0f0']); R(px, py, 1, 1, cc); R(px - 1, py, 1, 1, cc); R(px + 1, py, 1, 1, cc); R(px, py - 1, 1, 1, cc); R(px, py + 1, 1, 1, cc); R(px, py, 1, 1, '#ffe27a'); }
      else if (s === 1) { const cc = K.pick(['#ffe27a', '#ff8a70', '#fff6e0']); R(px, py, 2, 2, cc); R(px, py + 2, 1, 2, '#3f7a35'); }
      else if (s === 2) { if (K.rnd() < 0.5) { R(px, py, 3, 2, '#c8472f'); R(px + 1, py, 1, 1, '#ffe27a'); } else { R(px, py, 2, 1, '#e8702f'); R(px, py + 1, 3, 1, '#b8501f'); } }
    }
    for (let i = 0; i < 26; i++) { const px = 6 + (K.rnd() * 166 | 0), py = (landTop(px) + 12 + K.rnd() * 60) | 0; if (py < BOT - 4) tufts.push({ x: px, y: py, ph: K.rnd() * 6 }); }
    // plage en bas
    for (let xx = 160; xx < W; xx++) { R(xx, BOT - 2, 1, H - BOT + 2, '#e8cf9c'); R(xx, BOT - 2, 1, 1, INK); R(xx, BOT - 1, 1, 1, '#f4e4bc'); R(xx, BOT + 4, 1, H, '#d4b684'); }
    for (let i = 0; i < 80; i++) R(160 + (K.rnd() * 320 | 0), BOT + (K.rnd() * 8 | 0), 2, 1, K.rnd() < 0.5 ? '#c4a470' : '#f8ecd0');
    // côte du port (droite)
    for (let xx = 449; xx < W; xx++) { const top = Math.floor(112 - (xx - 449) * 0.65); R(xx, top - 1, 1, 1, INK); R(xx, top, 1, H - top, gr[1]); R(xx, top, 1, 2, gr[0]); }
    for (let i = 0; i < 70; i++) { const px = 450 + (K.rnd() * 30 | 0), py = 100 + (K.rnd() * 50 | 0); if (py > 112 - (px - 449) * 0.65 + 3) R(px, py, 2, 1, K.rnd() < 0.5 ? gr[0] : gr[2]); }
    R(446, 148, 34, BOT - 148, '#a89c88'); for (let yy = 150; yy < BOT; yy += 5) for (let xx = 448; xx < W; xx += 7) { R(xx + ((yy / 5 | 0) % 2) * 3, yy, 6, 4, '#bfb29a'); R(xx + ((yy / 5 | 0) % 2) * 3, yy + 3, 6, 1, '#8f836f'); }
    R(443, 148, 1, BOT - 148, INK); for (let yy = 149; yy < BOT; yy += 6) { R(444, yy, 5, 5, '#9a948f'); R(444, yy, 5, 1, '#c4beb4'); R(444, yy + 4, 5, 1, '#6f6a72'); } R(449, 148, 1, BOT - 148, INK); R(443, 147, 8, 1, INK);
    // pontons
    for (let i = 0; i < D.nq; i++) { const y = slotY(i); R(409, y - 3, 37, 6, INK); R(410, y - 2, 36, 4, '#b57c4e'); R(410, y - 2, 36, 1, '#d9a070'); R(410, y + 1, 36, 1, '#8a5a3a'); for (let k = 414; k < 446; k += 5) R(k, y - 2, 1, 4, '#6a4328'); R(410, y + 3, 4, 3, '#5e3a26'); R(436, y + 3, 4, 3, '#5e3a26'); R(411, y - 5, 2, 3, '#5e3a26'); R(411, y - 5, 2, 1, '#d9a070'); }
    // phare
    K.ctx.save(); const sc = K.ctx; // dessiner le décor avec x (contexte local)
    x.fillStyle = 'rgba(40,20,30,.22)'; x.beginPath(); x.ellipse(LX + 5, TBASE + 1, 23, 6, 0, 0, 7); x.fill();
    x.fillStyle = '#d8b878'; x.beginPath(); x.ellipse(LX, TBASE + 1, 20, 5, 0, 0, 7); x.fill(); x.fillStyle = '#e8cf9c'; x.beginPath(); x.ellipse(LX, TBASE, 18, 4, 0, 0, 7); x.fill();
    x.drawImage(D.tower, D.drawX, D.drawY); K.ctx.restore();
    // clôture + jardinière
    for (let k = 0; k < 5; k++) { R(46 + k * 5, 202, 1, 7, '#5e3a26'); R(46 + k * 5, 201, 3, 1, '#8a5a3a'); } R(46, 204, 22, 1, '#8a5a3a'); R(46, 207, 22, 1, '#8a5a3a');
    R(120, 204, 14, 6, '#5e3a26'); R(121, 204, 12, 2, '#3a2a1a'); if (!snow) for (let k = 0; k < 4; k++) { R(122 + k * 3, 202, 2, 2, ['#f2a0c0', '#ffe27a', '#fff6e0', '#ff8a70'][k]); R(122 + k * 3, 204, 1, 1, '#3f7a35'); }
    // fûts d'huile
    const nb = Math.min(5, 1 + up('tank')); for (let k = 0; k < nb; k++) { const bx = 110 + (k % 3) * 11 - (k > 2 ? 5 : 0), by = (k > 2 ? 182 : 192) + 0; R(bx - 1, by - 11, 10, 12, INK); R(bx, by - 10, 8, 10, '#8a5a3a'); R(bx, by - 10, 3, 10, '#b57c4e'); R(bx, by - 8, 8, 1, '#6b6358'); R(bx, by - 3, 8, 1, '#6b6358'); R(bx, by - 10, 8, 1, '#d9a070'); R(bx + 3, by - 6, 2, 2, '#f2b630'); }
    // atelier
    const al = up('atelier'); if (al > 0) { const ax = 12, ab = 188 + 0; x.save(); const old = K.ctx; K.ctx = x; house(ax, ab, 22 + al * 4, 18 + al * 2, ['#c8a070', '#9a7048'], ['#8f3328', '#a8402f'], { chim: 3, rh: 7 }); if (al >= 2) { R(ax + 24, ab - 6, 6, 6, INK); R(ax + 25, ab - 5, 4, 5, '#8a5a3a'); R(ax + 24, ab - 6, 7, 1, '#d9a070'); } if (al >= 3) { R(ax + 4, ab - 28, 12, 1, INK); R(ax + 3, ab - 27, 14, 5, INK); R(ax + 4, ab - 26, 12, 3, '#5aa7c9'); R(ax + 4, ab - 26, 12, 1, '#bfe6f2'); } K.ctx = old; x.restore(); }
    // port
    const pl = up('port'); const old2 = K.ctx; K.ctx = x;
    house(452, 190, 24, 16, ['#d9c4a0', '#b09a78'], ['#4f8fc0', '#3f6aa8'], { rh: 6, win: false });
    if (pl >= 1) house(452, 152, 26, 20, ['#c8805a', '#a05f3f'], ['#8f3328', '#a8402f'], { rh: 8, chim: 17 });
    if (pl >= 2) { R(430, 108, 3, 42, INK); R(431, 109, 1, 41, '#f2b630'); R(430, 106, 20, 3, INK); R(431, 107, 18, 1, '#f2b630'); R(431, 108, 17, 1, '#c9762b'); for (let k = 0; k < 10; k++) R(431 + k, 109 + k, 1, 1, '#c9762b'); R(440, 109, 1, 14, INK); R(436, 123, 9, 5, INK); R(437, 124, 7, 3, '#d9573f'); }
    if (pl >= 3) { R(459, 84, 10, 30, INK); R(460, 85, 8, 28, '#fff1d0'); R(460, 85, 3, 28, '#fffaf0'); R(465, 85, 3, 28, '#dcbf92'); R(460, 92, 8, 3, '#d9573f'); R(460, 102, 8, 3, '#d9573f'); R(458, 80, 12, 4, INK); R(459, 81, 10, 2, '#d9573f'); R(462, 86, 4, 5, '#3b2a44'); R(463, 87, 2, 3, '#ffe27a'); }
    R(446, 142, 3, 8, INK); R(447, 143, 1, 7, '#5e3a26'); R(445, 140, 5, 3, INK); R(446, 141, 3, 1, '#ffe27a');
    for (let k = 0; k < 3; k++) { R(455 + k * 7, 200, 6, 6, INK); R(456 + k * 7, 201, 4, 4, ['#d9573f', '#f2b630', '#5aa7c9'][k]); } R(458, 210, 7, 9, INK); R(459, 211, 5, 7, '#8a5a3a'); R(459, 213, 5, 1, '#6b6358');
    K.ctx = old2;
  });
}
function skyCols() { const t = G.dayT; let i = 1; const k = SKYK; while (i < k.length - 1 && t > k[i][0]) i++; const a = k[i - 1], b = k[i], f = (t - a[0]) / (b[0] - a[0]); return { top: mixA(a[1], b[1], f), bot: mixA(a[2], b[2], f), ov: mixA(a[3], b[3], f), oa: lerp(a[4], b[4], f) }; }
const SKYK = [[0, '#2a2f66', '#d98a8a', '#ff9a70', 0.08], [0.08, '#6a7ac0', '#f8c090', '#ffb080', 0.1], [0.18, '#79bfe8', '#d4eef2', '#000000', 0], [0.5, '#6fb8e6', '#d8f2f6', '#000000', 0], [0.62, '#8a7ac0', '#f8b078', '#ff8a60', 0.12], [0.72, '#2a2a66', '#8a5a8a', '#2a2060', 0.3], [0.8, '#101a40', '#2a3a6a', '#0a1040', 0.44], [0.97, '#0e1540', '#26356a', '#0a1040', 0.44], [1, '#2a2f66', '#d98a8a', '#ff9a70', 0.08]];
let SK = null;
const cloudsP = [{ x: 30, y: 8, s: 4, i: 0 }, { x: 160, y: 22, s: 2.5, i: 1 }, { x: 300, y: 6, s: 3.5, i: 2 }, { x: 410, y: 28, s: 2, i: 3 }, { x: 90, y: 34, s: 3, i: 1 }];
function drawSky(dt) {
  const c = K.ctx, t = K.t; SK = skyCols(); const nf = nightF();
  for (let i = 0; i < 9; i++) { const f = i / 8; c.fillStyle = 'rgb(' + [0, 1, 2].map(k => Math.round(lerp(SK.top[k], SK.bot[k], f))).join(',') + ')'; c.fillRect(0, i * 6, W, 6); if (i) { c.fillStyle = 'rgb(' + [0, 1, 2].map(k => Math.round(lerp(SK.top[k], SK.bot[k], (i - 1) / 8))).join(',') + ')'; for (let xx = 0; xx < W; xx += 2) c.fillRect(xx + (i & 1), i * 6, 1, 1); } }
  if (nf > 0.05) for (const s of stars) { const a = nf * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + s.ph))); c.fillStyle = 'rgba(255,250,220,' + a * (1 - 0.8 * wx.a.fog) + ')'; c.fillRect(s.x | 0, s.y | 0, s.ph > 4 ? 2 : 1, 1); }
  // soleil / lune
  const dd = G.dayT; if (dd > 0.1 && dd < 0.66) { const p = (dd - 0.1) / 0.56, sx = 30 + p * 420, sy = 48 - Math.sin(p * Math.PI) * 34; c.fillStyle = 'rgba(255,240,170,.25)'; c.beginPath(); c.arc(sx | 0, sy | 0, 13, 0, TAU); c.fill(); c.fillStyle = '#ffe27a'; c.fillRect((sx | 0) - 4, (sy | 0) - 6, 8, 12); c.fillRect((sx | 0) - 6, (sy | 0) - 4, 12, 8); c.fillStyle = '#fff6c0'; c.fillRect((sx | 0) - 3, (sy | 0) - 4, 5, 5); }
  else { let u = dd >= 0.62 ? dd - 0.62 : dd + 0.38; if (u < 0.5) { const p = u / 0.5, mx = 440 - p * 400, my = 44 - Math.sin(p * Math.PI) * 30; c.fillStyle = '#f4f0dc'; c.fillRect((mx | 0) - 3, (my | 0) - 5, 7, 11); c.fillRect((mx | 0) - 5, (my | 0) - 3, 11, 7); c.fillStyle = '#d4d0bc'; c.fillRect((mx | 0) + 1, (my | 0) - 2, 2, 2); c.fillRect((mx | 0) - 2, (my | 0) + 2, 2, 2); } }
  // aurore
  if (wx.a.aurora > 0.02) { const al = wx.a.aurora * (0.45 + 0.5 * nf); c.save(); c.globalCompositeOperation = 'lighter'; for (let r = 0; r < 3; r++) { const col = ['110,255,170', '110,220,255', '255,150,230'][r]; for (let xx = 0; xx < W; xx += 3) { const y0 = 6 + r * 6 + Math.sin(xx * 0.03 + t * 0.5 + r * 2) * 6, hh = 22 + Math.sin(xx * 0.07 + t * 0.8 + r) * 7; for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(' + col + ',' + (al * (0.5 - k * 0.12)) + ')'; c.fillRect(xx, (y0 + k * hh / 4) | 0, 3, Math.ceil(hh / 4)); } } } c.restore(); }
  // nuages
  for (const cl of cloudsP) { cl.x += cl.s * dt * (1 + wx.a.storm); if (cl.x > W + 10) cl.x = -64; c.globalAlpha = 0.85 - 0.3 * nf; K.draw(CLOUDS[cl.i], cl.x, cl.y); }
  c.globalAlpha = 1;
  // îles lointaines
  c.fillStyle = mix('#7d98b0', '#2a3560', nf); for (let i = 0; i < 40; i++) { const xx = 330 + i * 2, h = Math.round(Math.sin(i / 39 * 3.14) * 7); c.fillRect(xx, SEA_Y - h, 2, h); } for (let i = 0; i < 26; i++) { const xx = 420 + i * 2, h = Math.round(Math.sin(i / 25 * 3.14) * 4); c.fillRect(xx, SEA_Y - h, 2, h); }
  if (wx.a.storm > 0.02) { c.fillStyle = 'rgba(40,50,75,' + 0.45 * wx.a.storm + ')'; c.fillRect(0, 0, W, SEA_Y); }
}
function drawSea() {
  const c = K.ctx, t = K.t; K.draw(SEAC[G.season], 0, SEA_Y);
  const amp = 1 + wx.a.storm * 1.6, sp = 8 + 14 * wx.a.storm;
  c.fillStyle = 'rgba(255,255,255,.22)';
  for (let k = 0; k < 17; k++) { const y = SEA_Y + 6 + Math.round(Math.pow(k / 16, 1.3) * (BOT - SEA_Y - 8)), len = 5 + k * 0.6, step = 26 + k * 2; for (let xx = -step; xx < W + step; xx += step) { const px = Math.round(xx + ((t * sp * (0.4 + k * 0.05) + k * 13) % step)); const wy = Math.round(Math.sin(px * 0.05 + t * 1.2 + k) * 0.8 * amp); c.fillRect(px, y + wy, len | 0, 1); c.fillRect(px + 2, y + wy + 1, (len - 3) | 0, 1); } }
  for (const g of glints) { const a = Math.max(0, Math.sin(t * 1.4 + g.ph)); if (a > 0.3) { c.fillStyle = 'rgba(255,255,255,' + (a * 0.55) + ')'; c.fillRect(Math.round(g.x + Math.sin(t * 0.3 + g.ph) * 3), g.y | 0, g.l, 1); } }
  // écume de la côte
  c.fillStyle = 'rgba(255,255,255,.85)'; for (let xx = 0; xx < 178; xx += 4) { const y = landTop(xx) - 3 + Math.round(Math.sin(t * 2 + xx * 0.4) * (1 + wx.a.storm)); c.fillRect(xx, y, 3, 1); }
  for (let xx = 160; xx < W; xx += 5) { const y = BOT - 4 + Math.round(Math.sin(t * 1.7 + xx * 0.3) * (1 + wx.a.storm)); c.fillRect(xx, y, 4, 1); if ((xx / 5 | 0) % 3 === 0) c.fillRect(xx + 1, y - 1, 2, 1); }
  c.fillStyle = 'rgba(255,255,255,.7)'; for (let yy = 115; yy < BOT; yy += 6) { const x = 446 + Math.round(Math.sin(t * 2 + yy) * 1); c.fillRect(x - 1, yy, 2, 1); }
}
function drawReefs() {
  const c = K.ctx, t = K.t;
  REEFS.forEach((r, i) => { const im = REEF_IMG[i]; c.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + t * 0.4; c.fillRect(Math.round(r.x + Math.cos(a) * (r.r + 2 + Math.sin(t * 2 + k) * 1.2)), Math.round(r.y + 3 + Math.sin(a) * (r.r * 0.6 + 2)), 2, 1); } K.draw(im, r.x - im.width / 2, r.y - im.height / 2 - 2); });
  // balises
  buoys.forEach((b, i) => { if (i >= D.nb) return; const on = b.c > 0.02, bob = Math.round(Math.sin(t * 2 + i)); K.shadow(b.x, b.y + 3, 5, 2, 0.2); K.draw(BUOY[on ? 1 : 0], b.x - 5, b.y - 9 + bob); if (on && b.c < 0.3 && ((t * 3) | 0) % 2) { c.fillStyle = '#d9573f'; c.fillRect(b.x - 1, b.y - 12 + bob, 2, 2); } });
  // balises d'entrée du port
  [[-1, '#d9573f'], [1, '#6fae4a']].forEach(([s, col]) => { const bx = GATE.x - 4, by = GATE.y + s * 37 + Math.round(Math.sin(t * 2 + s)); c.fillStyle = INK; c.fillRect(bx - 3, by - 6, 7, 9); c.fillStyle = col; c.fillRect(bx - 2, by - 5, 5, 4); c.fillStyle = '#fff6e0'; c.fillRect(bx - 2, by - 1, 5, 3); });
}
function drawFgDyn() {
  const c = K.ctx, t = K.t;
  K.draw(FG, 0, 0);
  // herbe qui ondule
  const gr = SEASONS[G.season].grass; for (const f of tufts) { const sw = Math.round(Math.sin(t * 2 + f.ph + f.x * 0.05) * (1 + wx.a.storm + 0.3)); c.fillStyle = gr[2]; c.fillRect(f.x, f.y, 1, 3); c.fillRect(f.x + 2, f.y + 1, 1, 2); c.fillStyle = gr[0]; c.fillRect(f.x + sw, f.y - 2, 1, 2); c.fillRect(f.x + 2 + sw, f.y - 1, 1, 2); c.fillRect(f.x + 1 + (sw >> 1), f.y - 3, 1, 3); }
  // drapeau de la guérite (mât + fanion)
  const fx = 470, fy = 100; c.fillStyle = INK; c.fillRect(fx, fy - 12, 1, 14); for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#fff6e0' : '#d9573f'; c.fillRect(fx + 1 + k, fy - 12 + Math.round(Math.sin(t * 5 + k * 0.7) * (1 + wx.a.storm)), 1, 4); }
  // fumée
  if (Math.random() < K.dt * 3) { if (up('atelier')) K.parts.push({ x: 12 + 4 + Math.random(), y: 188 - (18 + up('atelier') * 2) - 14, vx: 5 + Math.random() * 6, vy: -10, g: -3, life: 1.8, t: 0, col: 'rgba(235,230,226,.8)', sz: 2 }); if (up('port') >= 1) K.parts.push({ x: 452 + 17, y: 152 - 20 - 12, vx: -6, vy: -9, g: -3, life: 1.8, t: 0, col: 'rgba(235,230,226,.8)', sz: 2 }); }
}
/* bateaux */
function boatVis(b) {
  if (b.lit > 0.5 || b.guided) return 1; let v = 1 - 0.82 * wx.a.fog; const nf = nightF(); v = Math.min(v, 1 - 0.55 * nf);
  if (hyp(b.x - D.lampX, b.y - D.lampY) < D.spy) v = 1; for (const g of gulls) if (g.st === 'scout' && hyp(g.x - b.x, g.y - b.y) < 55) { v = 1; break; }
  if (b.state !== 'sail') v = Math.max(v, 0.9); return Math.max(0.16, v);
}
function boatImg(b) { const im = BOATS[b.t]; if (b.state === 'wreck') return im.w; const cs = Math.cos(b.h); if (cs > 0.2) b.face = 1; else if (cs < -0.2) b.face = -1; return b.face === -1 ? im.l : im.r; }
function boatPos(b) { const sp = boatImg(b); const bob = b.state === 'wreck' ? Math.round(Math.sin(K.t * 1.3 + b.ph)) : Math.round(Math.sin(K.t * 1.8 + b.ph) * (0.8 + 1.2 * wx.a.storm)); return { sp, x: Math.round(b.x - sp.width / 2), y: Math.round(b.y + bob - sp.height + (b.state === 'wreck' ? 8 : 6)), bob }; }
function drawBoat(b, light) {
  const c = K.ctx, P_ = boatPos(b), sp = P_.sp; if (!b.face) b.face = 1;
  const vis = light ? 1 : boatVis(b), a = (b.state === 'leave' ? clamp(b.lv / 1.4, 0, 1) : 1) * b.alpha * vis;
  if (!light) { K.shadow(b.x, b.y + 1, sp.width * 0.4, 2, 0.22 * a); if (b.state === 'sail' || b.state === 'dock') { c.fillStyle = 'rgba(255,255,255,' + 0.5 * a + ')'; const bx = b.x - Math.cos(b.h) * sp.width * 0.42, by = b.y; for (let k = 0; k < 3; k++) c.fillRect(Math.round(bx - Math.cos(b.h) * k * 4 + Math.sin(K.t * 3 + k)), Math.round(by - 1 + k % 2 * 2), 3 - (k > 1 ? 1 : 0), 1); } }
  if (b.inv > 0 && ((b.inv * 10) | 0) % 2 && b.state === 'sail') return;
  c.globalAlpha = a; c.drawImage(sp, P_.x, P_.y); c.globalAlpha = 1;
  return P_;
}
function drawBoatUi(b) {
  const c = K.ctx, sp = boatImg(b), top = Math.round(b.y - sp.height + 4);
  if (b.state === 'sail') {
    const cx = Math.round(b.x), cy = top - 8;
    if (!b.guided && (b.trust > 0.01 || b.lit > 0.3)) {
      const n = 16, filled = Math.round(b.trust * n); for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + k / n * TAU; c.fillStyle = k < filled ? (b.trust > 0.8 ? '#fff27a' : '#8fff8a') : 'rgba(30,20,30,.65)'; c.fillRect(Math.round(cx + Math.cos(a) * 6) - 1, Math.round(cy + Math.sin(a) * 6) - 1, 2, 2); }
    } else if (b.guided && K.t - (b.gAt || 0) < 3) { K.draw(IC.check, cx - 5, cy - 4); }
    if (b.hull < BT[b.t].hull) { for (let k = 0; k < BT[b.t].hull; k++) { c.fillStyle = INK; c.fillRect(cx - BT[b.t].hull * 2 - 1 + k * 4, top - 2, 4, 4); c.fillStyle = k < b.hull ? '#ff6a5a' : '#6a4a4a'; c.fillRect(cx - BT[b.t].hull * 2 + k * 4, top - 1, 2, 2); } }
  }
  if (b.state === 'wreck') { const cx = Math.round(b.x), cy = top - 6, a = 1 - b.wt / 85; K.draw(IC.anchor, cx - 4, cy - 2 + Math.round(Math.sin(K.t * 3) * 1)); const w = 22, f = clamp(b.wt / 85, 0, 1); c.fillStyle = INK; c.fillRect(cx - w / 2 - 1, cy + 8, w + 2, 4); c.fillStyle = f > 0.3 ? '#9fd3e6' : '#ff8a70'; c.fillRect(cx - w / 2, cy + 9, Math.round(w * f), 2); }
  if (b.state === 'moor' && BT[b.t].merch && merch && merch.b === b && ((K.t * 2) | 0) % 2) { K.draw(IC.coin, Math.round(b.x) - 4, top - 14); }
}
function drawLanterns() {
  const c = K.ctx, t = K.t; c.save(); c.globalCompositeOperation = 'lighter';
  const nf = nightF();
  for (const b of boats) { if (b.state === 'wreck' || b.state === 'leave') continue; const sp = boatImg(b), x = Math.round(b.x + (b.face === -1 ? -1 : 1) * sp.width * 0.28), y = Math.round(b.y - sp.height * 0.45); const on = ((t * 2 + b.ph) % 2) < 1.5, col = b.guided ? '110,255,130' : '255,200,90'; const a = 0.28 + 0.45 * Math.max(nf, wx.a.fog, 0.15); c.fillStyle = 'rgba(' + col + ',' + a * 0.5 + ')'; c.fillRect(x - 2, y - 2, 5, 5); c.fillStyle = 'rgba(' + col + ',' + (on ? 0.95 : 0.5) + ')'; c.fillRect(x - 1, y - 1, 3, 3); }
  c.restore();
}
function drawBeam() {
  const c = K.ctx, R = beamRange(), a = beam.a, hw = D.halfW, lx = D.lampX, ly = D.lampY, nf = nightF();
  if (beamPower() <= 0) return;
  const fogB = 0.07 * wx.a.fog, base = 0.11 + 0.2 * nf + fogB + (G.solar > 0 ? 0.04 : 0) + (G.oil <= 0 && G.solar <= 0 ? -0.05 : 0);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 5; k++) { const len = R * (1 - k * 0.19), h2 = hw * (1 - k * 0.04); c.fillStyle = 'rgba(255,236,150,' + (base * 0.5) + ')'; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + Math.cos(a - h2) * len, ly + Math.sin(a - h2) * len); c.lineTo(lx + Math.cos(a + h2) * len, ly + Math.sin(a + h2) * len); c.closePath(); c.fill(); }
  c.fillStyle = 'rgba(255,250,200,' + (base * 0.5) + ')'; for (let k = 0; k < 3; k++) { const len = R * (0.55 - k * 0.17), h2 = hw * 0.4; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + Math.cos(a - h2) * len, ly + Math.sin(a - h2) * len); c.lineTo(lx + Math.cos(a + h2) * len, ly + Math.sin(a + h2) * len); c.closePath(); c.fill(); }
  // éclat sur l'eau au bout du faisceau
  const ex = lx + Math.cos(a) * R * 0.9, ey = ly + Math.sin(a) * R * 0.9; c.fillStyle = 'rgba(255,240,160,' + base * 0.6 + ')'; c.beginPath(); c.ellipse(ex | 0, ey | 0, 12, 4, 0, 0, TAU); c.fill();
  c.restore();
}
function drawLamp() {
  const c = K.ctx, lx = D.lampX, ly = D.lampY, t = K.t, nf = nightF(), pw = beamPower();
  c.save(); c.globalCompositeOperation = 'lighter'; const oilLow = G.oil <= 0 && G.solar <= 0;
  const g = (oilLow ? 0.25 : 1) * pw; for (let k = 3; k >= 0; k--) { c.fillStyle = 'rgba(255,225,130,' + (0.07 + 0.05 * nf) * g + ')'; c.beginPath(); c.arc(lx, ly, 8 + k * 5, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,240,150,' + (0.9 * g) + ')'; c.fillRect(lx - 4, ly - 4, 8, 8); c.fillStyle = 'rgba(255,255,230,' + g + ')'; c.fillRect(lx - 2, ly - 2, 4, 4);
  c.restore();
  if (G.dirt > 0.25) { c.fillStyle = 'rgba(210,205,195,' + G.dirt * 0.8 + ')'; for (let k = 0; k < G.dirt * 14; k++) c.fillRect(lx - 7 + ((k * 7) % 14), ly - 6 + ((k * 5) % 12), 1, 1); }
  if (beam.pol > 0) { const f = (beam.pol / 1.6); K.draw(IC.brush, lx - 5 + Math.round(Math.sin(t * 14) * 4), ly - 5 + Math.round(Math.cos(t * 9) * 2)); }
  // fenêtres de nuit
  if (nf > 0.1) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,190,90,' + 0.55 * nf + ')'; for (let f = 0; f < D.floors; f++) { const wy = D.drawY + D.tower.baseY - f * 13 - 9; c.fillRect(D.drawX + D.tower.lampX - 1, wy + 1, 3, 4); } if (up('atelier')) c.fillRect(12 + 10, 188 - 12, 4, 4); c.fillStyle = 'rgba(255,200,110,' + 0.6 * nf + ')'; c.fillRect(446, 142, 3, 3); c.beginPath(); c.arc(447, 142, 9, 0, TAU); c.fillStyle = 'rgba(255,210,120,' + 0.12 * nf + ')'; c.fill(); if (up('port') >= 1) c.fillRect(452 + 14, 152 - 11, 4, 4); c.restore(); }
}
function drawGulls() {
  const c = K.ctx;
  for (const g of gulls) {
    let im; const fl = g.st !== 'perch'; if (fl) im = (Math.sin(g.ph) > 0 ? 0 : 1); else im = 2; const arr = g.dir >= 0 ? GULL : GULLF;
    const spr = arr[im]; if (fl) K.shadow(g.x, Math.min(g.y + 26, BOT), 4, 1.5, 0.12);
    K.draw(spr, Math.round(g.x - spr.width / 2), Math.round(g.y - spr.height + (g.st === 'perch' ? 1 : 0)));
    if (g.st === 'scout') { c.fillStyle = '#9fd3e6'; c.fillRect(Math.round(g.x), Math.round(g.y - 9 + Math.sin(K.t * 5)), 1, 2); }
    if (g.st === 'perch' && G.fish > 0 && g.fed <= 0 && ((K.t * 1.2 + g.ph) % 6) < 1.2) { K.draw(IC.fish, Math.round(g.x - 5), Math.round(g.y - 14)); }
  }
}
function drawWeather(dt) {
  const c = K.ctx, t = K.t;
  const nf = nightF();
  if (SK.oa > 0.005) { c.fillStyle = 'rgba(' + Math.round(SK.ov[0]) + ',' + Math.round(SK.ov[1]) + ',' + Math.round(SK.ov[2]) + ',' + SK.oa + ')'; c.fillRect(0, 0, W, BAR_Y); }
  if (wx.a.storm > 0.02) { c.fillStyle = 'rgba(30,40,70,' + 0.22 * wx.a.storm + ')'; c.fillRect(0, SEA_Y, W, BAR_Y - SEA_Y); }
}
function drawWeatherTop(dt) {
  const c = K.ctx, t = K.t;
  if (wx.a.fog > 0.02) { c.fillStyle = 'rgba(222,232,238,' + 0.3 * wx.a.fog + ')'; c.fillRect(0, 0, W, BAR_Y); for (let k = 0; k < 4; k++) { c.globalAlpha = wx.a.fog * 0.9; const off = Math.round((t * (3 + k * 2) + k * 130) % W); const yy = SEA_Y - 22 + k * 48; c.drawImage(FOGC, off, yy); c.drawImage(FOGC, off - W, yy); } c.globalAlpha = 1; }
  if (wx.a.storm > 0.02) { c.fillStyle = 'rgba(200,220,240,.55)'; for (const d of rainD) { d.y += d.s * dt * wx.a.storm; d.x -= d.s * 0.35 * dt * wx.a.storm; if (d.y > BAR_Y) { d.y = -6; d.x = Math.random() * (W + 80); } if (d.x < -4) d.x += W + 40; if (wx.a.storm > 0.3) c.fillRect(d.x | 0, d.y | 0, 1, 4); } }
  // particules de saison
  const s = G.season, nf = nightF();
  for (const p of ambP) {
    p.ph += dt; let wsp = 1 + wx.a.storm * 2.5;
    if (s === 3) { p.y += (14 + 10 * p.s) * dt * wsp; p.x += Math.sin(p.ph * 1.3) * 10 * dt - 4 * wx.a.storm * 10 * dt; c.fillStyle = '#fff'; c.fillRect(p.x | 0, p.y | 0, p.s > 1 ? 2 : 1, p.s > 1 ? 2 : 1); }
    else if (s === 0) { p.y += (8 + 6 * p.s) * dt; p.x += (14 * p.s + Math.sin(p.ph) * 8) * dt * wsp; c.fillStyle = p.s > 1 ? '#f2a0c0' : '#ffd0e0'; c.fillRect(p.x | 0, p.y | 0, 2, 1); }
    else if (s === 2) { p.y += (10 + 8 * p.s) * dt; p.x += (-16 * p.s + Math.sin(p.ph * 1.2) * 12) * dt * wsp; c.fillStyle = p.s > 1 ? '#d9702f' : '#e8a840'; c.fillRect(p.x | 0, p.y | 0, 3, 2); c.fillStyle = '#b8501f'; c.fillRect((p.x | 0) + 1, (p.y | 0) + 1, 1, 1); }
    else { p.x += Math.sin(p.ph * 0.7) * 8 * dt; p.y += Math.cos(p.ph * 0.9) * 6 * dt; if (nf > 0.25 && p.x < 180 && p.y > 150) { const a = nf * Math.max(0, Math.sin(p.ph * 2)); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(220,255,120,' + a + ')'; c.fillRect(p.x | 0, p.y | 0, 2, 2); c.fillStyle = 'rgba(220,255,120,' + a * 0.25 + ')'; c.fillRect((p.x | 0) - 1, (p.y | 0) - 1, 4, 4); c.restore(); } }
    if (p.y > BOT || p.x > W + 4 || p.x < -4) { p.x = s === 2 ? W + 3 : -3 + Math.random() * W; p.y = s === 3 || s === 0 || s === 2 ? -3 : p.y; if (s === 1) { p.x = Math.random() * 176; p.y = 150 + Math.random() * 80; } }
  }
}

/* ---------- interface ---------- */
const PL = K.pal;
function tip(x, y, w, h, txt) { if (K.hit(K.ptr.x, K.ptr.y, x, y, w, h) && !K.ptr.down) tipText = txt; }
function bar(x, y, w, h, f, col, bg) { const c = K.ctx; c.fillStyle = INK; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = bg || '#4a3430'; c.fillRect(x, y, w, h); c.fillStyle = col; c.fillRect(x, y, Math.round(w * clamp(f, 0, 1)), h); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x, y, Math.round(w * clamp(f, 0, 1)), 1); }
function fmtT(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
function ibtn(id, icon, x, y, w, h, o) {
  o = o || {}; const r = K.button(id, '', x, y, w, h, Object.assign({ color: '#b57c4e', dark: '#5e3a26' }, o)); const im = IC[icon];
  if (im) { const dn = K.ptr.down && K.hit(K.ptr.x, K.ptr.y, x, y, w, h) ? 1 : 0; K.ctx.globalAlpha = o.disabled ? 0.5 : 1; K.draw(im, x + Math.round((w - im.width) / 2), y + Math.round((h - im.height) / 2) - 1 + dn); K.ctx.globalAlpha = 1; }
  return r;
}
function dot(x, y, col) { const c = K.ctx; c.fillStyle = INK; c.fillRect(x - 1, y - 1, 6, 6); c.fillStyle = col; c.fillRect(x, y, 4, 4); c.fillStyle = '#ffffff88'; c.fillRect(x, y, 2, 1); }
function drawHUD() {
  const c = K.ctx, p = K.ptr; c.fillStyle = 'rgba(43,26,26,.84)'; c.fillRect(0, 0, W, 18); c.fillStyle = '#5e3a26'; c.fillRect(0, 18, W, 1);
  let x = 4; ico('coin', x, 5); K.text(K.fmt(G.coins), x + 11, 1, { color: '#ffe27a' }); tip(0, 0, 54, 18, T('Pièces : paient les améliorations', 'Coins: pay for upgrades'));
  x = 56; ico('fish', x, 6); K.text(K.fmt(G.fish), x + 14, 1, { color: '#bfe6f2' }); tip(x, 0, 46, 18, T('Poissons : nourrissent les mouettes, alimentent l\'atelier', 'Fish: feed gulls, supply the workshop'));
  x = 106; ico('crab', x, 5); K.text(K.fmt(G.crab), x + 14, 1, { color: '#ff9a80' }); tip(x, 0, 46, 18, T('Crabes : vendus au marchand', 'Crabs: sold to the merchant'));
  x = 154; ico('can', x, 4); K.text(String(G.cans), x + 11, 1, { color: '#ffb070' }); tip(x, 0, 34, 18, T('Bidons d\'huile : remplissent 60 d\'huile', 'Oil cans: refill 60 oil'));
  const lv = fameLv(G.fame), nx = FL[Math.min(lv + 1, FL.length - 1)], pv = FL[lv];
  x = 192; ico('star', x, 4); K.text(String(lv), x + 12, 1, { color: '#fff6e0' }); bar(x + 24, 6, 24, 5, lv >= 10 ? 1 : (G.fame - pv) / (nx - pv), '#f2b630'); tip(x, 0, 56, 18, T('Renommée : ' + FNAME[lv][0] + ' (' + G.fame + (lv < 10 ? '/' + nx : '') + ')', 'Fame: ' + FNAME[lv][1] + ' (' + G.fame + (lv < 10 ? '/' + nx : '') + ')'));
  x = 254; ico('drop', x, 4); const low = G.oil < D.oilCap * 0.25 && G.solar <= 0; bar(x + 9, 6, 46, 5, G.solar > 0 ? 1 : G.oil / D.oilCap, low && ((K.t * 3) | 0) % 2 ? '#d9573f' : '#f2b630'); tip(x, 0, 64, 18, T('Huile : ' + Math.round(G.oil) + '/' + D.oilCap + (G.solar > 0 ? ' (lampe solaire : aucune conso)' : ''), 'Oil: ' + Math.round(G.oil) + '/' + D.oilCap + (G.solar > 0 ? ' (solar lamp: no use)' : '')));
  x = 322; ico('lens', x, 4); bar(x + 11, 6, 46, 5, 1 - G.dirt, G.dirt > 0.6 ? '#d9573f' : '#8fd8f0'); tip(x, 0, 62, 18, T('Lentille : ' + Math.round((1 - G.dirt) * 100) + ' % propre (portée ' + Math.round(beamRange()) + ')', 'Lens: ' + Math.round((1 - G.dirt) * 100) + '% clean (range ' + Math.round(beamRange()) + ')'));
  x = 392; ico(SEASONS[G.season].icon, x, 4); ico(WX[wx.kind].icon, x + 16, 5);
  tip(x, 0, 36, 18, T(SEASONS[G.season].fr + ' (an ' + G.year + ') · ' + WX[wx.kind].fr, SEASONS[G.season].en + ' (yr ' + G.year + ') · ' + WX[wx.kind].en));
  const sp = G.seasonT / SEASON_LEN; bar(x + 1, 15, 34, 2, sp, '#9bd070', '#2b1a1a');
  const nf = nightF(); c.fillStyle = nf > 0.5 ? '#bfc8ff' : '#ffe27a'; c.fillRect(x + 36 + Math.round(G.dayT * 14), 4, 2, 2);
  K.muteButton(452, 0);
  // pastilles de bonus
  let cx = 4; const chip = (ic, txt, col, tp) => { const w = 18 + K.textW(txt); c.fillStyle = 'rgba(43,26,26,.8)'; c.fillRect(cx, 21, w, 15); c.fillStyle = col; c.fillRect(cx, 21, w, 1); ico(ic, cx + 3, 24); K.text(txt, cx + 16, 21, { color: col }); tip(cx, 21, w, 15, tp); cx += w + 3; };
  if (G.solar > 0) chip('sun', 'x2 ' + fmtT(G.solar), '#ffe27a', T('Lampe solaire : gains x2, aucune huile consommée', 'Solar lamp: pay x2, no oil used'));
  if (G.lamp > 0) chip('lens', '+20% ' + fmtT(G.lamp), '#bfe6f2', T('Lanterne d\'appoint : portée +20 %', 'Spare lantern: range +20%'));
  if (G.rag > 0) chip('brush', fmtT(G.rag), '#f2d36e', T('Chiffon doré : encrassement divisé par 2', 'Golden rag: dirt build-up halved'));
  if (G.sard > 0) chip('fish', fmtT(G.sard), '#bfe6f2', T('Banc de sardines : +60 % de poisson', 'Sardine school: +60% fish'));
}
function drawBar() {
  const c = K.ctx; c.fillStyle = '#5e3a26'; c.fillRect(0, BAR_Y, W, H - BAR_Y); c.fillStyle = INK; c.fillRect(0, BAR_Y - 1, W, 1); c.fillStyle = '#8a5a3a'; c.fillRect(0, BAR_Y, W, 2); c.fillStyle = '#6b4530'; for (let x = 0; x < W; x += 24) c.fillRect(x, BAR_Y + 4, 1, H);
  const by = BAR_Y + 2, bw = 32, bh = 22, price = Math.ceil(Math.min(40, D.oilCap - G.oil) * 0.2);
  const b = [['oil', 'barrel', T('Remplir l\'huile (' + (G.cans > 0 ? '1 bidon' : price + ' pièces') + ')', 'Refill oil (' + (G.cans > 0 ? '1 can' : price + ' coins') + ')')], ['pol', 'brush', T('Polir la lentille (lumière coupée 2 s)', 'Polish the lens (light off for 2 s)')], ['gift', 'gift', T('Cadeau du jour et offres', 'Daily gift and offers')], ['shop', 'hammer', T('Atelier : améliorations', 'Workshop: upgrades')], ['log', 'book', T('Livre de bord', 'Logbook')], ['quest', 'scroll', T('Objectifs', 'Goals')], ['sun', 'sun', T('Pub : lampe solaire x2 pendant 3 min', 'Ad: solar lamp x2 for 3 min')]];
  b.forEach((d, i) => {
    const x = 4 + i * (bw + 3); let o = {};
    if (d[0] === 'sun') o = { color: '#e8a838', dark: '#9a6420' }; if (d[0] === 'shop') o = { color: '#6fae4a', dark: '#3f7a35' };
    if (ibtn(d[0], d[1], x, by, bw, bh, o)) { if (d[0] === 'oil') refill(); else if (d[0] === 'pol') polish(); else if (d[0] === 'sun') openModal('solar'); else openP(d[0] === 'quest' ? 'quests' : d[0]); }
    tip(x, by, bw, bh, d[2]);
    if (d[0] === 'gift' && giftReady() && ((K.t * 2) | 0) % 2) dot(x + bw - 7, by + 1, '#ff5a4a');
    if (d[0] === 'shop' && ST.canBuy && ((K.t * 2) | 0) % 2) dot(x + bw - 7, by + 1, '#ffe27a');
    if (d[0] === 'pol' && G.dirt > 0.55) dot(x + bw - 7, by + 1, '#8fd8f0');
    if (d[0] === 'oil' && G.oil < D.oilCap * 0.25 && G.solar <= 0) dot(x + bw - 7, by + 1, '#ff5a4a');
  });
  const tx = 4 + 7 * (bw + 3) + 6; c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(tx - 2, by, W - tx - 2, bh);
  if (ticker[0]) { const t0 = ticker[0]; let t = t0.t; while (K.textW(t) > W - tx - 10) t = t.slice(0, -2); K.text(t, tx + 2, by + 3, { color: t0.c, alpha: Math.min(1, t0.a) }); }
  else K.text(T('Guide les bateaux vers le port !', 'Guide the boats to port!'), tx + 2, by + 3, { color: '#c8a880' });
}
/* panneaux */
function openP(n) { if (ST.modal) return; if (n === 'merch' && !merch) return; ST.want = n; ST.panel = n; ST.sel = ST.sel || {}; K.sfx.pop(); K.platform.gameplay(false); ST.lastW = ST.lastW || {}; }
function closeP() { if (ST.want) { ST.want = null; K.platform.gameplay(true); K.sfx.click(); } }
ST = { mode: 'title', panel: null, want: null, pa: 0, modal: null, ma: 0, tab: 0, selUp: 'floors', selLog: 0, qs: 0, closeP, canBuy: false };
function openModal(kind, data) { if (ST.modal) return; ST.modal = Object.assign({ kind }, data || {}); ST.want = null; ST.ma = 0; K.sfx.pop(); K.platform.gameplay(false); }
function closeModal() { ST.modal = null; K.platform.gameplay(true); }
function frame(x, y, w, h, title, icon) {
  K.panel(x, y, w, h); const c = K.ctx; c.fillStyle = PL.wood; c.fillRect(x + 3, y + 3, w - 6, 18); c.fillStyle = PL.woodL; c.fillRect(x + 3, y + 3, w - 6, 1); c.fillStyle = PL.woodD; c.fillRect(x + 3, y + 20, w - 6, 1);
  if (icon) ico(icon, x + 8, y + 6); K.text(title, x + (icon ? 24 : 10), y + 5, { color: '#fff6e0', shadow: PL.woodD });
  if (K.button('close', '', x + w - 22, y + 4, 16, 16, { color: PL.red, dark: '#8f3328' })) closeP(); K.draw(IC.xmark, x + w - 18, y + 8);
}
function drawPanels(dt) {
  const want = ST.want; ST.pa = clamp(ST.pa + (want ? 1 : -1) * dt * 7, 0, 1); if (!want && ST.pa <= 0) ST.panel = null; if (!ST.panel) return;
  const c = K.ctx, ease = 1 - Math.pow(1 - ST.pa, 3), live = ST.pa > 0.95 && !!want; const sc = K.ptr.clicked; if (!live) K.ptr.clicked = false;
  c.fillStyle = 'rgba(20,12,20,' + 0.45 * ST.pa + ')'; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = ease; c.translate(0, Math.round((1 - ease) * 18));
  const p = ST.panel; let rect;
  if (p === 'shop') rect = drawShop(); else if (p === 'log') rect = drawLog(); else if (p === 'quests') rect = drawQuests(); else if (p === 'gift') rect = drawGift(); else if (p === 'merch') rect = drawMerch();
  c.restore();
  if (live && K.ptr.clicked && rect && !K.hit(K.ptr.x, K.ptr.y, rect[0], rect[1], rect[2], rect[3])) { K.ptr.clicked = false; closeP(); }
  if (!live) K.ptr.clicked = sc && false;
}
function upState(k) { const u = UPS[k], l = up(k); if (l >= u.max) return 'max'; if (fameLv(G.fame) < u.req[l]) return 'lock'; return G.coins >= u.cost[l] ? 'ok' : 'poor'; }
function drawShop() {
  const x0 = 20, y0 = 10, w = 440, h = 248, c = K.ctx; frame(x0, y0, w, h, T('Atelier du gardien', 'Keeper\'s workshop'), 'hammer');
  K.text(K.fmt(G.coins), x0 + w - 36 - K.textW(K.fmt(G.coins)), y0 + 5, { color: '#ffe27a', shadow: PL.woodD }); ico('coin', x0 + w - 32, y0 + 8);
  let tabX = x0 + 8; for (let t = 0; t < 3; t++) { const tabW = Math.max(66, K.textW(T(TABS[t][0], TABS[t][1])) + 14), tx0 = tabX; tabX += tabW + 2; if (K.button('tab' + t, T(TABS[t][0], TABS[t][1]), tx0, y0 + 26, tabW, 18, ST.tab === t ? { color: PL.green } : { color: '#b57c4e', dark: '#5e3a26' })) { ST.tab = t; ST.selUp = UP_ORDER.filter(k => UPS[k].tab === t)[0]; K.sfx.pop(); } }
  const list = UP_ORDER.filter(k => UPS[k].tab === ST.tab); if (!list.includes(ST.selUp)) ST.selUp = list[0];
  list.forEach((k, i) => {
    const u = UPS[k], y = y0 + 48 + i * 28, st = upState(k), sel = ST.selUp === k, l = up(k);
    c.fillStyle = INK; c.fillRect(x0 + 7, y - 1, 186, 28); c.fillStyle = sel ? '#fff6d8' : '#e8cf9c'; c.fillRect(x0 + 8, y, 184, 26); if (sel) { c.fillStyle = PL.gold; c.fillRect(x0 + 8, y, 3, 26); }
    if (K.hit(K.ptr.x, K.ptr.y, x0 + 7, y, 186, 27) && K.ptr.clicked) { K.ptr.clicked = false; ST.selUp = k; K.sfx.click(); }
    const ic = IC[u.icon]; K.draw(ic, x0 + 14 + Math.round((14 - ic.width) / 2), y + 3 + Math.round((14 - ic.height) / 2)); if (st === 'lock') K.draw(IC.lock, x0 + 20, y + 14);
    K.text(T(u.fr, u.en), x0 + 34, y + 1, { color: st === 'lock' ? '#8a7a68' : PL.ink });
    for (let i2 = 0; i2 < u.max; i2++) { c.fillStyle = INK; c.fillRect(x0 + 35 + i2 * 9, y + 17, 8, 6); c.fillStyle = i2 < l ? PL.gold : '#cdb890'; c.fillRect(x0 + 36 + i2 * 9, y + 18, 6, 4); }
    if (st === 'ok') { if (((K.t * 2) | 0) % 2) dot(x0 + 182, y + 3, '#6fae4a'); } else if (st === 'max') K.draw(IC.check, x0 + 178, y + 6);
  });
  // détail
  const u = UPS[ST.selUp], l = up(ST.selUp), st = upState(ST.selUp), dx = x0 + 200, dw = w - 208;
  c.fillStyle = INK; c.fillRect(dx - 1, y0 + 47, dw + 2, 194); c.fillStyle = '#f6e4b8'; c.fillRect(dx, y0 + 48, dw, 192);
  c.fillStyle = INK; c.fillRect(dx + 7, y0 + 54, 50, 56); c.fillStyle = '#9fd3e6'; c.fillRect(dx + 8, y0 + 55, 48, 54); c.fillStyle = '#bfe6f2'; c.fillRect(dx + 8, y0 + 55, 48, 20);
  if (ST.selUp === 'floors') { const tw = TOWER[Math.min(7, D.floors + (l < u.max ? 1 : 0))]; c.save(); c.beginPath(); c.rect(dx + 8, y0 + 55, 48, 54); c.clip(); c.drawImage(tw, 0, tw.topY - 44, 40, 66, dx + 12, y0 + 55, 40, 66); c.restore(); }
  else { const ic = IC[u.icon]; K.draw(ic, dx + 32 - ic.width * 1.5, y0 + 82 - ic.height * 1.5, { sx: 3, sy: 3 }); }
  K.text(T(u.fr, u.en), dx + 64, y0 + 54, { color: PL.ink, bold: true }); K.text(T('Niveau ', 'Level ') + l + '/' + u.max, dx + 64, y0 + 70, { color: '#8a5a3a' });
  const nxt = l < u.max ? u.eff(l + 1) : ''; K.para(T(u.fr_d, u.en_d), dx + 8, y0 + 114, dw - 16, { color: PL.ink, size: 16, lh: 13 });
  const ey = y0 + 114 + K.textLines(T(u.fr_d, u.en_d), dw - 16, 16).length * 13 + 3; const cur = T('Actuel : ', 'Now: ') + (l ? u.eff(l) : T('rien', 'nothing')); const hh = K.para(cur, dx + 8, ey, dw - 16, { color: '#6a5a48', lh: 13 });
  if (nxt) K.para(T('Suivant : ', 'Next: ') + nxt, dx + 8, ey + hh, dw - 16, { color: '#3f7a35', lh: 13 });
  const by = y0 + 218;
  if (st === 'max') { ico('check', dx + 8, by + 6); K.text(T('Niveau maximum', 'Max level'), dx + 24, by + 3, { color: '#3f7a35' }); }
  else { ico('coin', dx + 8, by + 5); K.text(String(u.cost[l]), dx + 23, by + 3, { color: st === 'poor' ? '#b8402f' : PL.ink });
    if (st === 'lock') { const lx = dx + 30 + K.textW(String(u.cost[l])); ico('lock', lx, by + 3); K.text(T('Renommée niv. ' + u.req[l], 'Fame lv. ' + u.req[l]), lx + 14, by + 3, { color: '#b8402f' }); }
    else if (K.button('buy', T('Acheter', 'Buy'), dx + dw - 84, by - 1, 78, 20, st === 'ok' ? {} : { disabled: true })) buyUp(ST.selUp); }
  ST.canBuy = UP_ORDER.some(k => upState(k) === 'ok');
  return [x0, y0, w, h];
}
function silhouette(c) { return K.canvas(c.width, c.height, x => { x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#4a3a44'; x.fillRect(0, 0, c.width, c.height); }); }
const SILS = BOATS.map(b => silhouette(b.r));
function drawLog() {
  const x0 = 20, y0 = 20, w = 440, h = 222, c = K.ctx; frame(x0, y0, w, h, T('Livre de bord', 'Logbook'), 'book');
  K.text(disc() + '/' + BT.length + T(' découverts', ' discovered'), x0 + w - 36 - K.textW(disc() + '/' + BT.length + T(' découverts', ' discovered')), y0 + 5, { color: '#ffe27a', shadow: PL.woodD });
  const cw = 84, ch = 46;
  BT.forEach((t, i) => {
    const col = i % 5, row = (i / 5) | 0, x = x0 + 10 + col * (cw + 2), y = y0 + 27 + row * (ch + 2), has = !!G.log[t.id], sel = ST.selLog === i;
    c.fillStyle = INK; c.fillRect(x - 1, y - 1, cw + 2, ch + 2); c.fillStyle = sel ? '#fff6d8' : '#e8cf9c'; c.fillRect(x, y, cw, ch); c.fillStyle = has ? '#9fd3e6' : '#7a6a78'; c.fillRect(x + 2, y + 2, cw - 4, ch - 18); c.fillStyle = has ? '#6fb8d0' : '#5a4a58'; c.fillRect(x + 2, y + 2 + (ch - 18) * 0.62 | 0, cw - 4, (ch - 18) * 0.38 + 1 | 0);
    if (K.hit(K.ptr.x, K.ptr.y, x, y, cw, ch) && K.ptr.clicked) { K.ptr.clicked = false; ST.selLog = i; K.sfx.click(); }
    const im = has ? BOATS[i].r : SILS[i], sc = im.height > 38 || im.width > 66 ? 0.5 : 1; const dw = Math.round(im.width * sc), dh = Math.round(im.height * sc); c.save(); c.beginPath(); c.rect(x + 2, y + 2, cw - 4, ch - 4); c.clip(); K.draw(im, x + Math.round((cw - dw) / 2), y + ch - 14 - dh + 4, { sx: sc, sy: sc }); c.restore();
    if (has) K.text('x' + G.log[t.id], x + 3, y + ch - 14, { color: PL.ink }); else K.text('?', x + cw - 12, y + ch - 14, { color: '#8a7a68' });
  });
  const t = BT[ST.selLog], has = !!G.log[t.id], dy = y0 + 27 + 3 * 48 + 1;
  c.fillStyle = INK; c.fillRect(x0 + 9, dy - 1, w - 18, 46); c.fillStyle = '#f6e4b8'; c.fillRect(x0 + 10, dy, w - 20, 44);
  if (has) { K.text(T(t.fr, t.en), x0 + 14, dy + 1, { color: PL.ink, bold: true }); K.text(T('Gain ' + t.pay + ' · rang ' + t.fame, 'Pay ' + t.pay + ' · rank ' + t.fame), x0 + w - 16 - K.textW(T('Gain ' + t.pay + ' · rang ' + t.fame, 'Pay ' + t.pay + ' · rank ' + t.fame)), dy + 1, { color: '#8a5a3a' }); K.para(T(t.fr_d, t.en_d), x0 + 14, dy + 14, w - 36, { color: '#5a4a3a', lh: 13 }); }
  else { K.text('???', x0 + 14, dy + 1, { color: '#8a7a68' }); K.text(T(t.fame > fameLv(G.fame) ? 'Atteins la renommée ' + t.fame + ' pour croiser ce bateau.' : t.aurora ? 'Il n\'apparaît que sous une aurore.' : t.summer ? 'À chercher en été.' : t.seasonal ? 'Une saison particulière le voit passer.' : 'Guide-le au port pour le noter.', t.fame > fameLv(G.fame) ? 'Reach fame ' + t.fame + ' to meet this boat.' : t.aurora ? 'Only appears under an aurora.' : t.summer ? 'Look for it in summer.' : t.seasonal ? 'A particular season sees it pass.' : 'Guide it to port to log it.'), x0 + 14, dy + 14, { color: '#5a4a3a' }); }
  return [x0, y0, w, h];
}
function drawQuests() {
  const x0 = 20, y0 = 20, w = 440, h = 222, c = K.ctx; frame(x0, y0, w, h, T('Objectifs du gardien', 'Keeper\'s goals'), 'scroll');
  const done = Object.keys(G.qd).length, order = QUESTS.map((q, i) => i).sort((a, b) => (G.qd[a] ? 1 : 0) - (G.qd[b] ? 1 : 0) || a - b);
  const info = done + '/' + QUESTS.length + T(' accomplis', ' done'); K.text(info, x0 + w - 36 - K.textW(info), y0 + 5, { color: '#ffe27a', shadow: PL.woodD });
  order.push(-1); const rh = 38, vis = 5, ly = y0 + 26; const maxS = Math.max(0, order.length - vis); ST.qs = clamp(ST.qs - K.ptr.wheel, 0, maxS);
  if (K.hit(K.ptr.x, K.ptr.y, x0, ly, w - 24, vis * rh) && K.ptr.down && ST.dragY != null) { ST.qs = clamp(ST.qs - (K.ptr.y - ST.dragY) / rh, 0, maxS); } ST.dragY = K.hit(K.ptr.x, K.ptr.y, x0, ly, w - 24, vis * rh) && K.ptr.down ? K.ptr.y : null;
  const s0 = Math.floor(ST.qs);
  for (let r = 0; r <= vis; r++) {
    const qi = order[s0 + r]; if (qi == null) break; if (qi === -1) { const y = ly + Math.round((r - (ST.qs - s0)) * rh); c.fillStyle = INK; c.fillRect(x0 + 9, y, w - 38, rh - 3); c.fillStyle = '#d6e8f0'; c.fillRect(x0 + 10, y + 1, w - 40, rh - 5); ico('sun', x0 + 14, y + 10); K.text(T('Bientôt...', 'Coming soon...'), x0 + 34, y + 2, { color: PL.ink, bold: true }); K.text(T('De nouvelles côtes, des tempêtes et des bateaux inédits.', 'New coasts, storms and brand-new boats.'), x0 + 34, y + 14, { color: '#4a6478' }); continue; } const q = QUESTS[qi], y = ly + Math.round((r - (ST.qs - s0)) * rh); if (y < ly - 2 || y + rh > ly + vis * rh + 2) continue; const dn = !!G.qd[qi], v = Math.min(q.goal, q.val());
    c.fillStyle = INK; c.fillRect(x0 + 9, y, w - 38, rh - 3); c.fillStyle = dn ? '#d8c8a0' : '#f6e4b8'; c.fillRect(x0 + 10, y + 1, w - 40, rh - 5);
    if (dn) K.draw(IC.check, x0 + 16, y + 11); else ico('scroll', x0 + 14, y + 10);
    K.text(T(q.fr, q.en), x0 + 34, y + 3, { color: dn ? '#8a7a68' : PL.ink, bold: !dn }); K.text(T(q.d[0], q.d[1]), x0 + 34, y + 15, { color: dn ? '#9a8a78' : '#5a4a3a' });
    const rw = '+' + q.coins; K.text(rw, x0 + w - 66 - K.textW(rw), y + 3, { color: dn ? '#9a8a78' : '#9a6a10' }); ico('coin', x0 + w - 62, y + 6);
    if (!dn) { bar(x0 + 34, y + 31, 280, 3, v / q.goal, '#6fae4a', '#cdb890'); K.text(K.fmt(v) + '/' + q.goal, x0 + w - 66 - K.textW(K.fmt(v) + '/' + q.goal), y + 17, { color: '#6a5a48' }); }
  }
  const sx = x0 + w - 22; c.fillStyle = INK; c.fillRect(sx - 1, ly, 12, vis * rh - 3); c.fillStyle = '#cdb890'; c.fillRect(sx, ly + 1, 10, vis * rh - 5); const th = Math.max(14, (vis * rh - 5) * vis / order.length); c.fillStyle = PL.wood; c.fillRect(sx + 1, ly + 1 + Math.round((vis * rh - 5 - th) * (maxS ? ST.qs / maxS : 0)), 8, Math.round(th));
  return [x0, y0, w, h];
}
function drawGift() {
  const x0 = 50, y0 = 28, w = 380, h = 204, c = K.ctx; frame(x0, y0, w, h, T('Cadeau et offres', 'Gift and offers'), 'gift');
  const ready = giftReady();
  const card = (y, ic, title, desc, btn, o, fn) => { c.fillStyle = INK; c.fillRect(x0 + 9, y, w - 18, 54); c.fillStyle = '#f6e4b8'; c.fillRect(x0 + 10, y + 1, w - 20, 52); c.fillStyle = '#9fd3e6'; c.fillRect(x0 + 15, y + 6, 36, 42); const im = IC[ic]; K.draw(im, x0 + 33 - im.width * 1.5, y + 27 - im.height * 1.5, { sx: 3, sy: 3 }); K.text(title, x0 + 60, y + 4, { color: PL.ink, bold: true }); K.para(desc, x0 + 60, y + 19, w - 190, { color: '#5a4a3a', lh: 13 }); if (K.button('b' + ic, btn, x0 + w - 116, y + 16, 100, 22, o)) fn(); };
  card(y0 + 26, 'gift', T('Cadeau du jour', 'Daily gift'), T('Gratuit chaque jour : pièces, bidon, poisson.', 'Free daily: coins, oil can, fish.'), ready ? T('Réclamer', 'Claim') : T('Demain', 'Tomorrow'), ready ? {} : { disabled: true }, () => { claimGift(); });
  card(y0 + 84, 'sun', T('Lampe solaire x2', 'Solar lamp x2'), T('Pub : gains x2 et zéro huile pendant 3 min.', 'Ad: pay x2 and no oil use for 3 min.'), G.solar > 0 ? fmtT(G.solar) : T('Regarder', 'Watch'), G.solar > 0 ? { disabled: true } : { color: '#e8a838', dark: '#9a6420' }, () => { closeP(); openModal('solar'); });
  card(y0 + 142, 'anchor', T('Renflouer un bateau', 'Refloat a boat'), T('Touche une épave pour la renflouer.', 'Tap a wreck to refloat it.'), boats.some(b => b.state === 'wreck') ? T('Aller', 'Go') : T('Aucun', 'None'), boats.some(b => b.state === 'wreck') ? {} : { disabled: true }, () => { closeP(); });
  return [x0, y0, w, h];
}
function drawMerch() {
  const x0 = 50, y0 = 24, w = 380, h = 212, c = K.ctx; frame(x0, y0, w, h, T('Le marchand du quai', 'The quay merchant'), 'coin');
  if (!merch) { closeP(); return [x0, y0, w, h]; }
  K.text(T('Il repart dans ' + fmtT(merch.t), 'Leaves in ' + fmtT(merch.t)), x0 + w - 36 - K.textW(T('Il repart dans ' + fmtT(merch.t), 'Leaves in ' + fmtT(merch.t))), y0 + 5, { color: '#ffe27a', shadow: PL.woodD });
  const rows = [{ ic: 'fish', fr: 'Vendre tout le poisson', en: 'Sell all fish', d: [K.fmt(G.fish) + ' poissons x 3', K.fmt(G.fish) + ' fish x 3'], gain: G.fish * 3, f: () => { earn(G.fish * 3); G.fish = 0; } }, { ic: 'crab', fr: 'Vendre tous les crabes', en: 'Sell all crabs', d: [K.fmt(G.crab) + ' crabes x 7', K.fmt(G.crab) + ' crabs x 7'], gain: G.crab * 7, f: () => { earn(G.crab * 7); G.crab = 0; } }];
  let y = y0 + 26;
  const row = (ic, title, desc, label, ok, fn) => { c.fillStyle = INK; c.fillRect(x0 + 9, y, w - 18, 33); c.fillStyle = '#f6e4b8'; c.fillRect(x0 + 10, y + 1, w - 20, 31); c.fillStyle = '#e0c898'; c.fillRect(x0 + 14, y + 5, 24, 24); const im = IC[ic]; K.draw(im, x0 + 26 - Math.floor(im.width * 1.5 / 1.5) / 2 | 0, y + 17 - im.height / 2 | 0); K.text(title, x0 + 44, y + 3, { color: PL.ink, bold: true }); K.text(desc, x0 + 44, y + 17, { color: '#5a4a3a' }); if (K.button('m' + title, label, x0 + w - 88, y + 5, 74, 22, ok ? {} : { disabled: true })) fn(); y += 36; };
  rows.forEach(r => row(r.ic, T(r.fr, r.en), T(r.d[0], r.d[1]) + ' = ' + K.fmt(r.gain), '+' + K.fmt(r.gain), r.gain > 0, () => { r.f(); K.sfx.coin(); }));
  merch.offers.forEach(o => { row(o.ic, T(o.fr, o.en), T(o.fr_d, o.en_d), o.sold ? T('Vendu', 'Sold') : String(o.c), !o.sold && G.coins >= o.c, () => { G.coins -= o.c; o.f(); o.sold = true; K.sfx.good(); }); if (!o.sold) { const bx = x0 + w - 92 + 62 - 0; } });
  return [x0, y0, w, h];
}
/* modales */
function drawModal(dt) {
  const m = ST.modal; if (!m) return; ST.ma = Math.min(1, ST.ma + dt * 8); const c = K.ctx, e = 1 - Math.pow(1 - ST.ma, 3), live = ST.ma > 0.9;
  c.fillStyle = 'rgba(15,10,18,' + 0.55 * e + ')'; c.fillRect(0, 0, W, H); const w = 340, h = m.kind === 'wreck' ? 150 : 124, x = (W - w) / 2, y = Math.round((H - h) / 2 + (1 - e) * 20);
  const sc = K.ptr.clicked; if (!live) K.ptr.clicked = false;
  c.save(); c.globalAlpha = e; frame(x, y, w, h, m.kind === 'solar' ? T('Lampe solaire', 'Solar lamp') : m.kind === 'wreck' ? T('Bateau échoué', 'Stranded boat') : m.kind === 'reset' ? T('Effacer la sauvegarde ?', 'Erase save?') : T('Pendant ton absence', 'While you were away'), m.kind === 'solar' ? 'sun' : m.kind === 'wreck' ? 'anchor' : m.kind === 'reset' ? 'lock' : 'gift');
  let txt = '';
  if (m.kind === 'solar') { txt = T('Regarde une courte pub pour allumer la lampe solaire : gains x2 et aucune huile consommée pendant 3 minutes.', 'Watch a short ad to light the solar lamp: pay x2 and no oil used for 3 minutes.'); K.para(txt, x + 14, y + 30, w - 28, { color: PL.ink, lh: 14 }); if (K.button('ok', T('Regarder la pub', 'Watch the ad'), x + 20, y + h - 36, 140, 24, { color: '#e8a838', dark: '#9a6420' })) { closeModal(); K.ads.rewarded('solar').then(ok => { if (ok) { G.solar = Math.max(G.solar, 0) + 180; banner('Lampe solaire allumée !', 'Solar lamp is on!', ['Gains x2 pendant 3 minutes.', 'Pay x2 for 3 minutes.'], 'sun'); K.sfx.good(); } else toast('La pub n\'a pas pu être lue.', 'The ad could not be played.', '#ff9a80'); }); } if (K.button('no', T('Plus tard', 'Later'), x + w - 120, y + h - 36, 100, 24, { color: '#b57c4e', dark: '#5e3a26' })) closeModal(); }
  else if (m.kind === 'wreck') { const b = m.b; const cost = 30 + 4 * fameLv(G.fame); K.para(T('L\'épave de ' + BT[b.t].fr + ' dérive sur les rochers. Renfloue-la avant qu\'elle ne coule : le bateau reprendra sa route vers le port.', BT[b.t].en + ' is stuck on the rocks. Refloat it before it sinks: it will sail on to port.'), x + 14, y + 30, w - 28, { color: PL.ink, lh: 14 });
    if (b.dead || b.state !== 'wreck') closeModal();
    else { if (K.button('c', T('Renflouer : ' + cost + ' pièces', 'Refloat: ' + cost + ' coins'), x + 20, y + h - 70, 300, 24, G.coins >= cost ? {} : { disabled: true })) { if (refloat(b, false)) closeModal(); }
      if (K.button('ad', T('Pub : renflouer gratuitement (+50 %)', 'Ad: refloat for free (+50% pay)'), x + 20, y + h - 40, 300, 24, { color: '#e8a838', dark: '#9a6420', size: 16 })) { closeModal(); refloat(b, true); } } }
  else if (m.kind === 'reset') { K.para(T('Toute ta progression sera perdue : phare, port, livre de bord. Cette action est définitive.', 'All your progress will be lost: lighthouse, port, logbook. This cannot be undone.'), x + 14, y + 30, w - 28, { color: PL.ink, lh: 14 }); if (K.button('yes', T('Oui, effacer', 'Yes, erase'), x + 20, y + h - 36, 130, 24, { color: PL.red, dark: '#8f3328' })) { closeModal(); resetGame(); } if (K.button('no', T('Annuler', 'Cancel'), x + w - 140, y + h - 36, 120, 24, { color: '#b57c4e', dark: '#5e3a26' })) closeModal(); }
  else { K.para(m.text, x + 14, y + 30, w - 28, { color: PL.ink, lh: 14 }); if (K.button('ok', 'OK', x + w / 2 - 50, y + h - 36, 100, 24)) closeModal(); }
  c.restore(); if (!live) K.ptr.clicked = false;
}
function closeAllMenusOnWreckFix() { }
/* bannières, dialogue, info-bulle */
function drawBanners(dt) {
  const b = bann[0]; if (!b) return; b.a += dt; const life = 3.6; const e = b.a < 0.35 ? b.a / 0.35 : b.a > life - 0.35 ? (life - b.a) / 0.35 : 1; if (b.a > life) { bann.shift(); return; }
  const c = K.ctx, w = Math.max(K.textW(b.t) + 44, K.textW(b.s) + 44, 180), x = (W - w) / 2, y = Math.round(-34 + 56 * (1 - Math.pow(1 - clamp(e, 0, 1), 3)));
  K.panel(x, y, w, b.s ? 32 : 22); if (b.ic) ico(b.ic, x + 9, y + 8); K.text(b.t, x + w / 2 + 6, y + 4, { align: 'c', color: PL.ink, bold: true }); if (b.s) K.text(b.s, x + w / 2 + 6, y + 17, { align: 'c', color: '#6a5a48' });
}
function drawDialog(dt) {
  if (!dlg && dlgQ.length && !ST.panel && !ST.modal && !bann.length) { dlg = { t: dlgQ.shift().t, a: 0 }; K.sfx.tone(520, 0.08, { vol: 0.05, type: 'triangle' }); }
  if (!dlg) return; dlg.a += dt; const life = 9, e = clamp(Math.min(dlg.a / 0.3, (life - dlg.a) / 0.3), 0, 1); if (dlg.a > life) { dlg = null; return; }
  const c = K.ctx, x = 150, w = 326, lines = K.textLines(dlg.t, w - 62, 16), h = Math.max(40, 26 + lines.length * 14), y = Math.round(BAR_Y - 5 - h + (1 - e) * 30);
  c.globalAlpha = e; K.panel(x, y, w, h, { fill: '#fff8e0' }); K.draw(ONDINE, x + 8, y + h / 2 - ONDINE.height / 2 - 1, { sx: 2, sy: 2 }); K.text('Tante Ondine', x + 48, y + 5, { color: '#a8402f', bold: true }); lines.forEach((l, i) => K.text(l, x + 48, y + 18 + i * 14, { color: PL.ink })); c.globalAlpha = 1;
  if (K.ptr.clicked && K.hit(K.ptr.x, K.ptr.y, x, y, w, h)) { K.ptr.clicked = false; dlg.a = Math.max(dlg.a, life - 0.3); }
}
function drawTip() {
  if (!tipText) return; const lines = K.textLines(tipText, 224, 16), w = Math.max.apply(null, lines.map(l => K.textW(l))) + 12, h = lines.length * 14 + 8; let x = K.ptr.x + 8, y = K.ptr.y + 12; if (x + w > W - 2) x = W - 2 - w; if (y + h > H - 2) y = K.ptr.y - h - 6; if (x < 2) x = 2;
  K.panel(Math.round(x), Math.round(y), w, h, { fill: '#fff8e0' }); lines.forEach((l, i) => K.text(l, Math.round(x) + 6, Math.round(y) + 5 + i * 14, { color: PL.ink }));
}
/* clics dans le monde */
function worldClicks() {
  const p = K.ptr; if (!p.clicked || ST.panel || ST.modal || p.y < 19 || p.y >= BAR_Y) return; const px = p.x, py = p.y;
  for (const b of boats) { if (b.state === 'wreck' && hyp(px - b.x, py - b.y + 8) < 20) { p.clicked = false; openModal('wreck', { b }); return; } if (b.state === 'moor' && merch && merch.b === b && hyp(px - b.x, py - b.y + 8) < 28) { p.clicked = false; openP('merch'); return; } }
  for (const g of gulls) if (hyp(px - g.x, py - g.y + 3) < 10) { p.clicked = false; feedGull(g); return; }
  for (let i = 0; i < D.nb; i++) { const b = buoys[i]; if (hyp(px - b.x, py - b.y + 4) < 11) { p.clicked = false; repairBuoy(i); return; } }
  if (K.hit(px, py, 106, 172, 40, 30)) { p.clicked = false; refill(); return; }
  if (hyp(px - D.lampX, py - D.lampY) < 13) { p.clicked = false; polish(); return; }
}
function hoverTips() {
  const p = K.ptr; if (ST.panel || ST.modal || p.y < 19 || p.y >= BAR_Y || p.down) return;
  for (const b of boats) if (hyp(p.x - b.x, p.y - b.y + 8) < 20) { const ty = BT[b.t]; tipText = T(ty.fr, ty.en) + (b.state === 'wreck' ? T(' (épave : touche pour renflouer)', ' (wreck: tap to refloat)') : b.state === 'sail' ? (b.guided ? T(' : guidé', ': guided') : ' : ' + Math.round(b.trust * 100) + ' %') : ''); return; }
  for (const g of gulls) if (hyp(p.x - g.x, p.y - g.y + 3) < 10) { tipText = g.fed > 0 ? T('Mouette rassasiée', 'Fed gull') : T('Mouette : touche pour la nourrir (1 poisson)', 'Gull: tap to feed (1 fish)'); return; }
  for (let i = 0; i < D.nb; i++) { const b = buoys[i]; if (hyp(p.x - b.x, p.y - b.y + 4) < 11) { tipText = T('Balise : ' + Math.round(b.c * 100) + ' % (réparer : ' + (5 + 3 * i) + ' pièces)', 'Beacon: ' + Math.round(b.c * 100) + '% (repair: ' + (5 + 3 * i) + ' coins)'); return; } }
  if (K.hit(p.x, p.y, 106, 172, 40, 30)) tipText = T('Fûts d\'huile : touche pour remplir', 'Oil barrels: tap to refill'); else if (hyp(p.x - D.lampX, p.y - D.lampY) < 13) tipText = T('Lentille : touche pour polir', 'Lens: tap to polish');
}

/* ---------- scène complète ---------- */
function drawScene(dt, bl) {
  drawSky(dt); drawSea(); drawReefs(); drawFgDyn();
  const sorted = bl.slice().sort((a, b) => a.y - b.y);
  for (const b of sorted) drawBoat(b, false);
  drawGulls(); drawWeather(dt); drawBeam();
  for (const b of sorted) if (b.lit > 0.4 && b.state === 'sail') drawBoat(b, true);
  drawLamp(); drawLanterns(); drawWeatherTop(dt);
  for (const b of sorted) drawBoatUi(b);
}
/* ---------- titre ---------- */
const TB = [];
function titleInit() {
  TB.length = 0; [[3, 0, 70, 6], [8, 1, 110, -8], [0, 2, 150, 9], [10, 3, 90, -5]].forEach((d, i) => { TB.push({ t: d[0], x: 120 + Math.random() * 300, y: 90 + i * 28 + d[2] * 0.2, h: d[3] > 0 ? 0 : Math.PI, spd: Math.abs(d[3]) + 2, face: d[3] > 0 ? 1 : -1, ph: i * 1.7, state: 'sail', alpha: 1, lv: 1, inv: 0, guided: true, trust: 1, lit: 0, hull: 9 }); });
}
function titleUpdate(dt) {
  G.dayT = 0.67; wx.kind = 'clear'; wx.a.clear = 1; wx.a.fog = wx.a.storm = wx.a.aurora = 0; beam.t = 0.5 + Math.sin(K.t * 0.55) * 0.55; beam.a += clamp(angDiff(beam.t, beam.a), -1.2 * dt, 1.2 * dt);
  for (const b of TB) { b.x += Math.cos(b.h) * b.spd * dt; if (b.x > W + 60) b.x = -60; if (b.x < -60) b.x = W + 60; b.lit = 0; }
  for (const g of gulls) updGull(g, dt); while (gulls.length < 4) addGull();
}
function renderTitle(dt) {
  const c = K.ctx; drawScene(dt, TB);
  const x = 100, y = 10, w = 280, h = 100; K.panel(x, y, w, h); c.fillStyle = '#f2d9a0'; c.fillRect(x + 3, y + h - 25, w - 6, 1);
  K.text('Le Phare', 240, y + 10, { size: 32, align: 'c', color: '#c84a32', outline: '#fff1d0' }); K.text('de la Brume', 240, y + 42, { size: 32, align: 'c', color: '#2f6f94', outline: '#fff1d0' });
  K.text(T('Garde la lumière, guide les bateaux', 'Keep the light, guide the boats'), 240, y + h - 21, { align: 'c', color: '#6a4a38' });
  const lv = fameLv(G.fame);
  const cont = G.st.docked > 0;
  if (K.button('play', cont ? T('Continuer', 'Continue') : T('Jouer', 'Play'), 180, 128, 120, 30, {})) startPlay();
  if (cont) K.text(T('Rang : ', 'Rank: ') + T(FNAME[lv][0], FNAME[lv][1]) + ' · ' + G.st.docked + T(' bateaux', ' boats'), 240, 164, { align: 'c', color: '#fff6e0', outline: INK });
  if (K.button('reset', T('Effacer la sauvegarde', 'Erase save'), 168, 188, 144, 20, { color: '#a89a86', dark: '#6a5a4a' })) openModal('reset');
  K.muteButton(452, 2);
  K.text(T('Souris ou doigt : oriente le faisceau', 'Mouse or finger: aim the beam'), 240, 226, { align: 'c', color: '#fff6e0', outline: INK });
  if (ST.modal) drawModal(dt);
}
function startPlay() {
  ST.mode = 'play'; G.dayT = ST.realDay; K.platform.gameplay(true); lastAmb = 'water'; K.sfx.ambient('water'); K.sfx.good();
  if (!ST.forceWx) { wx.kind = 'clear'; wx.t = 40 + Math.random() * 20; wx.a.clear = 1; } boats.length = 0; slots = []; spawnT = 2; evT = 80;
  if (G.st.docked === 0 && !G.tips.tWelcome) { spawnBoat(0, { x: 250, y: SEA_Y + 3 }); say('Bienvenue au Phare de la Brume ! Je suis Tante Ondine. Bouge la souris (ou ton doigt) : le faisceau te suit.', 'Welcome to the Mist Lighthouse! I\'m Aunt Ondine. Move the mouse (or your finger): the beam follows you.', 'tWelcome'); say('Garde la lumière sur un bateau jusqu\'à ce que son anneau soit plein : il saura alors la route du port, à droite.', 'Keep the light on a boat until its ring is full: it will then know the way to the port on the right.', 'tGuide'); }
  if (ST.offline) { openModal('info', { text: T('Le port a continué de travailler pendant ton absence : +' + ST.offline + ' pièces.', 'The port kept working while you were away: +' + ST.offline + ' coins.') }); ST.offline = 0; }
}
function resetGame() {
  try { localStorage.removeItem('pk_phare-brume'); } catch (_) {}
  G = newState(); calcD(); addBuoys(); boats.length = 0; gulls.length = 0; slots = []; merch = null; dlg = null; dlgQ.length = 0; bann.length = 0; ticker.length = 0; lastLv = 0; ST.realDay = G.dayT; layoutPerch(); buildFg(); initAmbient(); K.save(getData()); titleInit();
}
/* ---------- boucle ---------- */
function update(dt) {
  const p = K.ptr;
  if (ST.mode === 'title') { titleUpdate(dt); return; }
  const K_ = K.keys, kp = K.keyPressed;
  if (kp.Escape) { if (ST.want) closeP(); else if (ST.modal && ST.modal.kind !== 'wreck') closeModal(); }
  if (!ST.panel && !ST.modal) {
    if (kp.KeyO) refill(); if (kp.KeyP) polish(); if (kp.KeyB) openP('shop'); if (kp.KeyL) openP('log'); if (kp.KeyQ) openP('quests'); if (kp.KeyG) openP('gift');
    if (K_.ArrowUp || K_.KeyW) beam.t -= 2.4 * dt; if (K_.ArrowDown || K_.KeyS) beam.t += 2.4 * dt;
    if (p.x >= 0 && p.y >= 19 && p.y < BAR_Y && hyp(p.x - D.lampX, p.y - D.lampY) > 8) beam.t = Math.atan2(p.y - D.lampY, p.x - D.lampX);
    worldUpdate(dt);
  }
  ST.selTick = 0;
}
function render() {
  const dt = K.dt; tipText = '';
  if (ST.mode === 'title') { renderTitle(dt); drawTip(); return; }
  drawScene(dt, boats);
  const lock = !!(ST.panel || ST.modal), sc0 = K.ptr.clicked; if (lock) K.ptr.clicked = false;
  drawHUD(); drawBar(); if (lock) { K.ptr.clicked = sc0; tipText = ''; }
  drawBanners(dt); drawDialog(dt);
  drawPanels(dt); if (ST.modal) drawModal(dt);
  if (!ST.panel && !ST.modal) { worldClicks(); hoverTips(); }
  drawTip();
}
function dataForSave() { const d = getData(); if (ST.mode === 'title' && ST.realDay != null) { return Object.assign({}, d, { dayT: ST.realDay }); } return d; }
/* ---------- démarrage ---------- */
K.init({ w: W, h: H, id: 'phare-brume', title: 'Le Phare de la Brume' });
K.start(async () => {
  buildSea(); initAmbient();
  const s = loadGame(); const qs = new URLSearchParams(location.search);
  if (s && s.savedAt) { const away = (Date.now() - s.savedAt) / 1000; if (away > 120 && G.st.docked > 3) { const gain = Math.floor(Math.min(away, 7200) * (0.03 + 0.025 * up('port') + 0.012 * up('quai'))); if (gain > 0) { G.coins += gain; ST.offline = gain; } } }
  if (qs.get('demo')) {
    G.coins = 6000; G.fame = 760; G.cans = 4; G.fish = 14; G.crab = 9; G.season = +(qs.get('season') || 1); G.dayT = +(qs.get('time') || 0.3);
    const lv = { floors: 3, lens: 3, turn: 2, tank: 2, econ: 1, brush: 1, quai: 3, port: 2, buoys: 2, buoyS: 1, atelier: 2, nest: 2, spy: 1 }; for (const k in lv) G.up[k] = lv[k];
    BT.slice(0, 9).forEach(t => G.log[t.id] = 3 + (t.pay % 7)); Object.assign(G.st, { docked: 80, polish: 3, refills: 4, gulls: 5, merch: 1, crabs: 12, night: 3, repairs: 3, seasons: 1 }); for (let i = 0; i < 9; i++) G.qd[i] = 1; G.tips = { tWelcome: 1, tGuide: 1, tFirst: 1, tOil: 1, tDirt: 1, tBuoy: 1, tGull: 1, tNight: 1, tGift: 1, tShop: 1, tFog: 1, tStorm: 1, tAur: 1, tMerch: 1, tWreck: 1 }; G.oil = 100;
    calcD(); addBuoys(); layoutPerch(); lastLv = fameLv(G.fame);
  }
  const gm = qs.get('weather'); if (gm) { wx.kind = gm; wx.a[gm] = 1; wx.a.clear = 0; wx.t = 9999; ST.forceWx = 1; }
  calcD(); buildFg(); layoutPerch(); initAmbient(); while (gulls.length < D.gullMax) addGull(); titleInit(); ST.realDay = G.dayT;
  K.autosave(dataForSave, 10);
  K.onPause = p => { if (ST.mode === 'play' && !ST.panel && !ST.modal) K.platform.gameplay(!p); };
  window.__game = { get G() { return G; }, set G(v) { G = v; calcD(); }, boats, gulls, buoys, beam, wx, ST, D: () => D, spawnBoat, calcD, buildFg, startPlay, openP, closeP, openModal, setWeather, buyUp, refill, polish, doEvent, nextSeason, QUESTS, BT, arrive, worldUpdate, checkQuests, mkOffers, say, banner, getMerch: () => merch, crash, fameLv, layoutPerch };
  if (qs.get('play')) startPlay();
  K.run(update, render);
});
})();
