/* Les Hérissons Gardiens : tower defense cozy. Original. */
(function(){
'use strict';
const P = K.pal, INK = '#2b1a1a';
K.init({ w: 480, h: 270, id: 'herissons-gardiens', title: 'Les Hérissons Gardiens' });
const L = (fr, en) => K.lang === 'fr' ? fr : en;
const T = 16, GW = 24, GH = 14, MY = 22, MW = 384, MH = 224;
const clamp = K.clamp, rnd = K.rnd;
const q = new URLSearchParams(location.search);
const DEMO = q.get('demo') === '1';
/* ---------- sprites ---------- */
const S1 = (rows, pal) => K.spr(rows, pal, { outline: INK });
function bob(c, dy) { return K.canvas(c.width, c.height, x => x.drawImage(c, 0, dy)); }
function rect(x, z, X, Y, w, h, col) { x.fillStyle = col; x.fillRect(X, Y, w, h); }
function disc(x, cx, cy, r, col) { x.fillStyle = col; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) x.fillRect(cx + i, cy + j, 1, 1); }
function outlined(c) { const w = c.width, h = c.height, o = K.canvas(w + 2, h + 2), x = o.getContext('2d'), d = c.getContext('2d').getImageData(0, 0, w, h).data;
  x.fillStyle = INK; const a = (i, j) => i >= 0 && j >= 0 && i < w && j < h && d[(j * w + i) * 4 + 3] > 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!a(i, j) && (a(i + 1, j) || a(i - 1, j) || a(i, j + 1) || a(i, j - 1))) x.fillRect(i + 1, j + 1, 1, 1);
  x.drawImage(c, 1, 1); return o; }
const SP = {};   // sprites
/* --- gardiens (16 de large) --- */
const TS = {
  heri: [['................', '.....sSsSs......', '...sSsSsSsSs....', '..sSsSsSsSsSs...', '.sSsSsSsSsSsSff.', '.sSsSsSsSsSsfffn', 'sSsSsSsSsSsSfeffn'.slice(0, 16), 'sSsSsSsSsSsSffff', '.sSsSsSsSsSsSff.', '..sSsSsSsSsSfAA.', '...ssssssssssAA.', '....ff....ff....'],
    { s: '#5a3b2a', S: '#8c6644', f: '#f3d2a2', e: INK, n: INK, A: '#e0553f' }],
  hibou: [['.t..........t...', '.tt........tt...', '.bbbbbbbbbbbb...', 'bBBBBBBBBBBBBb..', 'bBwwwBBBBwwwBb..', 'bBwEwBBkkBwEwB..'.slice(0, 15), 'bBwwwBBkkBwwwBb.', 'bBBBBBkkBBBBBBb.', 'bBcccBBBBBcccBb.', 'bBcBcBcBcBcBcBb.', '.bBcBcBcBcBcBb..', '..bbBBBBBBBbb...', '...yy.....yy....'],
    { t: '#6b4a35', b: '#5e4030', B: '#9a7350', w: '#fff1d0', E: INK, k: '#f2b630', c: '#d8b58a', y: '#f2b630' }],
  grenouille: [['................', '..gg.......gg...', '.gwwg.....gwwg..', '.gEwg.....gEwg..', '.ggggggggggggg..', 'gGGGGGGGGGGGGGg.', 'gGGGGGGGGGGGGGg.', 'gGGppGGGGGppGGg.', 'gGGGGGGGGGGGGGg.', '.gGGGGGGGGGGGg..', '.lgg.gggggg.ggl.', 'lll...........ll'],
    { g: '#3f7a35', G: '#6fae4a', w: '#fff1d0', E: INK, p: '#e48a7a', l: '#4f8f3f' }],
  chat: [['..o.....o.......', '..oo....oo......', '..oooooooo......', '.oOOOOOOOOo.....', '.oOwEOOwEOo.....', '.oOOOnnOOOo.....', '.ooOOwwOOoo.o...', '..ooooooooooo...', '.oOOOOOOOOOOoo..', '.oOoOOoOOoOOOo..', '.oOOOOOOOOOOOo..', '.oOOOOOOOOOOoo..', '..ooo....ooo....'],
    { o: '#c2692b', O: '#e8903f', w: '#fff1d0', E: INK, n: '#e48a7a' }],
  epou: [['....hhhhhh......', '..hhhhhhhhhh....', '.hhhHHHHHHhhh...', '...ssssssss.....', '...sEsssEss.....', '...sssvvsss.....', '..tssssssst.....', '.ttttttttttt....', 'tt.rrrrrrr.tt...', 'ts.rrRRRRr.st...', 'ts.rrRRRRr.st...', '...rrRRRRr......', '...rrrrrrr......', '....p...p.......', '....p...p.......'],
    { h: '#8a5a3a', H: '#c9a06a', s: '#e8cf9c', E: INK, v: '#d9573f', t: '#d8b04a', r: '#4a78a8', R: '#6a9ac8', p: '#6b4a35' }],
  abeille: [['....wwww....ww.', '...wWWWWw..wWw.', '..wWWWWWWwwWw..', '...ww.yyyyyww..', '....yyyyyyyyy..', '...yykyykyykyy.', '..yyyyyyyyyyyyE', '..yykyykyykyyEE', '...yyyyyyyyyyE.', '....yyyyyyyyy..', '.....kyy.yyk...', '................'].map(r => r.padEnd(16, '.')),
    { w: '#bfe6f0', W: '#e9fbff', y: '#f2c230', k: '#3a2418', E: INK }],
  coccinelle: [['................', '....kkkkkkkk....', '..kkRRRkRRRkk...', '.kRRkkRRRkkRRk..', '.kRRkkRRRkkRRk..', 'kkRRRRRRRRRRRkk.', 'kkRRRkkRRkkRRkk.', 'kkRRRkkRRkkRRkk.', '.kRRRRRRRRRRRk..', '..kkRRRRRRRkk...', '...kk.kkk.kk....', '................'],
    { k: '#2f2a2e', R: '#e0452f' }],
  canard: [['....yyyy........', '...yYYYYy.......', '..yYYwEYy.......', '..yYYYYYyoooo...', '..yYYYYYyooo....', '...yYYYYy.......', '..yyYYYYyyy.....', '.yYYYYYYYYYyy...', 'yYYYYYYYYYYYYy..', 'yYyYYYYYYYYyYy..', '.yYYYYYYYYYYy...', '..yyyyyyyyyy....', '...oo....oo.....'],
    { y: '#d9a625', Y: '#f6d654', w: '#fff1d0', E: INK, o: '#e8803a' }],
  tortue: [['................', '....gggggggg....', '..gghGhhGhGgg...', '.gGhGGhGGhGGhg..', '.gGGhGGhGGhGGg..', 'gGhGGhGGhGGhGgg.', 'ggggggggggggggt.', 'tttsssssssssssTt', '.t.tt......tt.t.', '................'].map(r => r.padEnd(16, '.')),
    { g: '#3f6a35', G: '#6a9a4a', h: '#9ac56a', s: '#2f4a28', t: '#a8c46a', T: '#c8d98a' }],
  poule: [['.....rr.........', '....rRRr........', '....wwwwb.......', '...wwEwwbb......', '...wwwwwbo......', '....wwwwr.......', '...wWWWWWw......', '..wWWWWWWWw..w..', '.wWWWWWWWWWwww..', '.wWwwWWWWWWwWw..', '.wWWwwWWWWWwW...', '..wWWWWWWWWw....', '...wwwwwwww.....', '....o....o......'],
    { r: '#d9473a', R: '#f06a52', w: '#e8dcc2', W: '#fff6e0', b: '#f2b630', o: '#e8803a', E: INK }],
  ecureuil: [['..............bb', '.......bbb...bBb', '......bBBBb.bBBb', '...bb.bBwEb.bBBb', '..bBBbBBwwb.bBBb', '..bBBBBBBBbbBBb.', '...bBBBBBBBBBb..', '...bBccBBBBBb...', '..bBBccBBBBb....', '..bBBccBBBb.....', '..bBBBBBBBb.....', '...bbBBBBb......', '....bb.bb.......'].map(r => r.padEnd(16, '.')),
    { b: '#8a4a28', B: '#c27a40', c: '#f0d4a0', w: '#fff1d0', E: INK }],
  renard: [['..o.....o.......', '..oo...oo.......', '..ooooooo.......', '.oOOOOOOOo......', '.oOwEOwEOoo.....', '.oOOOnOOOOoo....', '..owwwwwOOOoo...', '...owwwwwOOOOo..', '..oOOOOOOOOOOOo.', '.oOOOOOOOOOOOOwo', '.oOOooOOooOOOwwo', '..oo.oo..oo.owwo', '...kk.kk.kk..ww.'].map(r => r.padEnd(16, '.')),
    { o: '#b84d1f', O: '#e3762e', w: '#fff1d0', E: INK, n: INK, k: '#3a2418' }]
};
/* --- nuisibles --- */
const ES = {
  limace: [['..........e..e..', '..........e..e..', '...bbbb..bbbbb..', '..bBBBBbbBBBBBb.', '.bBhhBBBBBBBBBb.', 'bBBBBBBBBBBBBBEb', 'yyyyyyyyyyyyyyy.'],
    { b: '#a8643c', B: '#d58f55', h: '#f0c58a', y: '#e8cf9c', e: '#6b4a35', E: INK }],
  mulot: [['..........pp....', '.........pppp...', '...gggggggpgg...', '..gGGGGGGGGGgg..', '.gGGGGGGGGGGGgn.', 'gGGGGGGGGGGGGgEn', 'gGGGGGGGGGGGGgg.', '.gggggggggggg...', '..f.f....f.f....'],
    { g: '#7a6a62', G: '#a89890', p: '#e8a0a0', n: '#e07070', E: INK, f: '#e8a0a0' }],
  campagnol: [['.........pp.....', '...bbbbbbbbpb...', '..bBBBBBBBBBbb..', '.bBBBBBBBBBBBbn.', 'bBBBBBBBBBBBBbEn', 'bBBBBBBBBBBBBbb.', '.bbbbbbbbbbbb...', '..f.f...f.f.....'],
    { b: '#8a5230', B: '#c0804a', p: '#e8a0a0', n: '#e07070', E: INK, f: '#e8a0a0' }],
  escargot: [['..........e..e..', '..........e..e..', '...ssssss.e..e..', '..sSSSSSSsbbbb..', '.sSSssssSSbBBBbE', '.sSsSSSSsSbBBBBb', '.sSsSssSsSbBBBBb', '.sSsSSSSsSbBBBB.', '..sSssssSbbbBB..', '...ssSSssbbbbbb.', 'yyyyyyyyyyyyyyy.'].map(r => r.padEnd(16, '.')),
    { s: '#8a5a8a', S: '#c08ac0', b: '#d8c098', B: '#ecdcb8', e: '#a88a68', E: INK, y: '#c8b088' }],
  corbeauA: [['................', '.......kkk......', '.....kkKKkk.....', '..kkkkKKKKkkk...', '.kKKKKKKKKKkkEy.', 'kKKKKKKKKKKkkyyy', '.kKKkKKKKKkk....', '..kkkkkkkkk.....', '....t..t........'].map(r => r.padEnd(16, '.')),
    { k: '#2a2840', K: '#4c4a72', E: '#fff1d0', y: '#f2b630', t: '#2a2840' }],
  corbeauB: [['..kk.......kk...', '.kKKk.....kKKk..', '.kKKKkkkkkKKKk..', '..kKKKKKKKKKk...', '...kKKKKKKKkkEy.', '...kKKKKKKKkkyyy', '....kKKKKkk.....', '.....kkkkk......', '......t.t.......'].map(r => r.padEnd(16, '.')),
    { k: '#2a2840', K: '#4c4a72', E: '#fff1d0', y: '#f2b630', t: '#2a2840' }]
};
function buildSprites() {
  for (const id in TS) { const c = S1(TS[id][0], TS[id][1]); SP[id] = [c, bob(c, 1)]; }
  const mk = (r, p, f) => S1(r, p);
  SP.limace = [S1(...ES.limace), K.canvas(ES.limace[0][0].length + 2, 9, x => { const c = S1(...ES.limace); x.drawImage(c, 0, 1); })];
  SP.limace[1] = bob(SP.limace[0], 1);
  SP.mulot = [S1(...ES.mulot), null]; SP.mulot[1] = bob(SP.mulot[0], 1);
  SP.campagnol = [S1(...ES.campagnol), null]; SP.campagnol[1] = bob(SP.campagnol[0], 1);
  SP.escargot = [S1(...ES.escargot), null]; SP.escargot[1] = bob(SP.escargot[0], 1);
  const ca = S1(...ES.corbeauA), cb = S1(...ES.corbeauB);
  SP.corbeau = [ca, cb];
  const pg = { k: '#6a7088', K: '#a4acc4', E: '#fff1d0', y: '#f2b630', t: '#6a7088' };
  SP.pigeon = [S1(ES.corbeauA[0], pg), S1(ES.corbeauB[0], pg)];
  /* gros corbeau : x2 + petit chapeau de paille */
  const big = (c, hat) => K.canvas(c.width * 2, c.height * 2 + 6, x => { x.drawImage(c, 0, 6, c.width * 2, c.height * 2); if (hat) { rect(x, 0, 18, 9, 14, 2, '#e8c870'); rect(x, 0, 21, 5, 8, 4, '#e8c870'); rect(x, 0, 21, 8, 8, 1, '#c8402a'); rect(x, 0, 21, 5, 8, 1, '#f6e098'); } });
  SP.boss = [big(ca, 1), big(cb, 1)];
  /* chenille : 4 images */
  SP.chenille = [0, 1, 2, 3].map(f => K.canvas(26, 12, x => {
    for (let s = 0; s < 4; s++) { const cx = 4 + s * 5, cy = 7 - Math.round(Math.sin((s + f * 1.0) * 1.6) * 1.6); disc(x, cx, cy, 3, s % 2 ? '#7fc652' : '#5faa40'); rect(x, 0, cx - 1, cy - 2, 2, 1, '#b4e68a'); }
    disc(x, 22, 6, 3, '#e8c25a'); rect(x, 0, 23, 5, 1, 1, INK); rect(x, 0, 24, 5, 1, 1, INK); rect(x, 0, 24, 8, 2, 1, '#c94a3a'); rect(x, 0, 21, 2, 1, 2, '#6b4a35'); rect(x, 0, 24, 2, 1, 2, '#6b4a35');
  })).map(outlined);
  /* ---- pieds de socle + fanions par niveau ---- */
  SP.ped = [1, 2, 3].map(l => K.canvas(22, 10, x => {
    if (l === 1) { disc(x, 11, 6, 6, '#9a7040'); rect(x, 0, 4, 4, 14, 1, '#b88a52'); rect(x, 0, 6, 8, 2, 2, '#6b4a2a'); rect(x, 0, 14, 7, 3, 1, '#7a5a30'); rect(x, 0, 9, 3, 3, 1, '#c8a060'); }
    if (l === 2) { rect(x, 0, 3, 3, 16, 6, '#8a5a3a'); rect(x, 0, 3, 3, 16, 2, '#c08a58'); rect(x, 0, 5, 5, 12, 1, '#6b4228'); rect(x, 0, 3, 7, 16, 2, '#5e3a26'); rect(x, 0, 8, 6, 2, 1, '#6b4228'); }
    if (l === 3) { rect(x, 0, 2, 3, 18, 6, '#9a9aa8'); rect(x, 0, 2, 3, 18, 2, '#d4d4e0'); rect(x, 0, 2, 7, 18, 2, '#6a6a7a'); rect(x, 0, 2, 5, 18, 1, '#f2b630'); rect(x, 0, 4, 3, 2, 1, '#fff'); }
  })).map(outlined);
  SP.flag = [null, 2, 3].map((l, i) => l && K.canvas(8, 12, x => { rect(x, 0, 0, 0, 1, 12, '#6b4a35'); rect(x, 0, 1, 1, 5, 4, l === 2 ? '#6fae4a' : '#f2b630'); rect(x, 0, 1, 1, 5, 1, l === 2 ? '#a8d878' : '#fff0a0'); if (l === 3) { rect(x, 0, 3, 2, 1, 2, '#c8881a'); } })).map(c => c && outlined(c));
  /* légumes (potager) */
  SP.carotte = S1(['..gg..', '.gGGg.', '..oo..', '.oOOo.', '.oOOo.', '..oo..', '..o...'], { g: '#3f7a35', G: '#6fae4a', o: '#d9701f', O: '#f09a3a' });
  SP.chou = S1(['..gggg..', '.gGGGGg.', 'gGhGGhGg', 'gGGGGGGg', 'gGhGGGhg', '.gGGGGg.', '..gggg..'], { g: '#3f7a35', G: '#78b852', h: '#b4e68a' });
  SP.tomate = S1(['..g.g..', '..ggg..', '.rRRRr.', 'rRhRRRr', 'rRRRRRr', '.rRRRr.', '..rrr..'], { g: '#3f7a35', r: '#c93a2a', R: '#ea5a40', h: '#ff9a80' });
  SP.laitue = S1(['.gGgGg.', 'gGhGGhGg', 'gGGhGGGg', '.gGGGGg.', '..gggg..'], { g: '#5ea040', G: '#92d060', h: '#c8f090' });
  SP.croque = S1(['..g..', '.g.g.', '..g..', '.bbb.'], { g: '#5a7a35', b: '#8a6a40' });
  SP.pomme = K.canvas(5, 5, x => { disc(x, 2, 3, 2, '#e0553f'); rect(x, 0, 2, 0, 1, 1, '#6b4a35'); rect(x, 0, 3, 0, 1, 1, '#6fae4a'); rect(x, 0, 1, 2, 1, 1, '#ff9a80'); });
  SP.coin = [0, 1, 2, 3].map(f => K.canvas(10, 10, x => { const w = [8, 6, 3, 6][f]; x.fillStyle = INK; x.fillRect(5 - w / 2 - 1, 1, w + 2, 8); x.fillStyle = '#f2b630'; x.fillRect(5 - w / 2, 2, w, 6); x.fillStyle = '#fff0a0'; x.fillRect(5 - w / 2, 2, Math.max(1, w / 3), 6); }));
  SP.heart = S1(['.rr.rr.', 'rRRrRRr', 'rRRRRRr', '.rRRRr.', '..rRr..', '...r...'], { r: '#c93a2a', R: '#f06a52' });
  SP.star = (on) => S1(['....y....', '...yyy...', 'yyyyyyyyy', '.yyyyyyy.', '..yyyyy..', '..yyyyy..', '.yyy.yyy.', '.yy...yy.'], { y: on ? '#f6c42a' : '#a8987c' });
  SP.starOn = SP.star(1); SP.starOff = SP.star(0);
  SP.seed = S1(['..g..', '.bBb.', 'bBBBb', '.bBb.'], { g: '#6fae4a', b: '#8a5a2a', B: '#c88a4a' });
  SP.lock = S1(['.kkkk.', 'k....k', 'k....k', 'yyyyyy', 'yyEEyy', 'yyEEyy', 'yyyyyy'], { k: '#6a5a4a', y: '#d8b04a', E: INK });
  SP.cloud = K.canvas(40, 16, x => { x.fillStyle = 'rgba(255,255,255,.55)'; for (const [cx, cy, r] of [[10, 10, 5], [20, 7, 7], [30, 10, 5], [16, 11, 6], [26, 11, 6]]) disc(x, cx, cy, r, 'rgba(255,255,255,.55)'); });
  SP.bird = [0, 1].map(f => K.canvas(9, 5, x => { x.fillStyle = '#3a3050'; if (f) { x.fillRect(0, 0, 2, 1); x.fillRect(2, 1, 2, 1); x.fillRect(4, 2, 1, 1); x.fillRect(5, 1, 2, 1); x.fillRect(7, 0, 2, 1); } else { x.fillRect(0, 2, 2, 1); x.fillRect(2, 1, 2, 1); x.fillRect(4, 2, 1, 1); x.fillRect(5, 1, 2, 1); x.fillRect(7, 2, 2, 1); } }));
  /* mamie */
  const mamie = (f) => K.canvas(16, 24, x => {
    const dy = f ? 1 : 0;
    rect(x, 0, 4, 1 + dy, 8, 3, '#c9c4cc'); rect(x, 0, 3, 2 + dy, 10, 5, '#e6e0e8'); rect(x, 0, 4, 4 + dy, 8, 5, '#f1cfa0'); rect(x, 0, 5, 5 + dy, 1, 1, INK); rect(x, 0, 9, 5 + dy, 1, 1, INK); rect(x, 0, 6, 7 + dy, 3, 1, '#d9877a');
    rect(x, 0, 3, 9 + dy, 10, 11, '#d86a5a'); rect(x, 0, 3, 9 + dy, 10, 2, '#f09080'); rect(x, 0, 5, 12 + dy, 6, 8, '#fff1d0'); rect(x, 0, 6, 13 + dy, 1, 1, '#e0a050'); rect(x, 0, 9, 15 + dy, 1, 1, '#e0a050');
    rect(x, 0, 1, 10 + dy, 2, 6, '#f1cfa0'); rect(x, 0, 13, 10 + dy, 2, 6, '#f1cfa0'); rect(x, 0, 4, 20, 3, 3, '#6b4a35'); rect(x, 0, 9, 20, 3, 3, '#6b4a35');
    if (f) { rect(x, 0, 14, 8, 1, 7, '#a8693a'); rect(x, 0, 13, 7, 3, 2, '#7ab0d0'); }
  });
  SP.mamie = [outlined(mamie(0)), outlined(mamie(1))];
  SP.portrait = outlined(K.canvas(16, 16, x => { rect(x, 0, 2, 1, 12, 5, '#e6e0e8'); rect(x, 0, 4, 5, 8, 8, '#f1cfa0'); rect(x, 0, 5, 7, 2, 2, INK); rect(x, 0, 10, 7, 2, 2, INK); rect(x, 0, 6, 11, 4, 1, '#d9877a'); rect(x, 0, 3, 3, 10, 2, '#e6e0e8'); rect(x, 0, 2, 12, 12, 3, '#d86a5a'); }));
  /* icônes sorts */
  SP.iPluie = outlined(K.canvas(14, 12, x => { disc(x, 7, 4, 4, '#d8e8f0'); rect(x, 0, 2, 4, 11, 3, '#d8e8f0'); for (const [a, b] of [[3, 8], [7, 9], [11, 8], [5, 10]]) rect(x, 0, a, b, 1, 2, '#4a9ac8'); }));
  SP.iVent = outlined(K.canvas(14, 12, x => { rect(x, 0, 1, 3, 9, 1, '#e8f4f8'); rect(x, 0, 10, 2, 2, 1, '#e8f4f8'); rect(x, 0, 12, 3, 1, 2, '#e8f4f8'); rect(x, 0, 0, 6, 12, 1, '#e8f4f8'); rect(x, 0, 11, 5, 2, 1, '#e8f4f8'); rect(x, 0, 2, 9, 8, 1, '#e8f4f8'); rect(x, 0, 9, 8, 2, 1, '#e8f4f8'); rect(x, 0, 11, 9, 1, 2, '#e8f4f8'); }));
  SP.iPub = outlined(K.canvas(12, 10, x => { rect(x, 0, 0, 0, 12, 8, '#5a4a6a'); rect(x, 0, 1, 1, 10, 6, '#8ad0e8'); rect(x, 0, 5, 2, 1, 4, '#fff'); rect(x, 0, 6, 3, 1, 2, '#fff'); rect(x, 0, 4, 8, 4, 1, '#5a4a6a'); }));
  SP.iPiece = outlined(K.canvas(10, 10, x => { disc(x, 5, 5, 4, '#f2b630'); rect(x, 0, 4, 3, 2, 4, '#c8881a'); }));
  SP.iCle = SP.iPub;
  SP.slot = [0, 1].map(f => K.canvas(16, 16, x => { disc(x, 8, 9, 6, '#8a6a3e'); disc(x, 8, 8, 5, '#a88050'); rect(x, 0, 5, 6, 2, 1, '#c8a070'); rect(x, 0, 9, 9, 3, 1, '#7a5a30'); rect(x, 0, 6, 10, 1, 1, '#6b4a2a'); rect(x, 0, 11, 6, 1, 1, '#6fae4a'); rect(x, 0, 4, 9, 1, 1, '#6fae4a'); if (f) { rect(x, 0, 7, 7, 2, 2, '#f6e08a'); } }));
}
/* ---------- données ---------- */
const TW = [
  { id: 'heri', n: ['Hérisson lanceur', 'Apple Hedgehog'], d: ['Lance des pommes qui éclatent en petite zone.', 'Tosses apples that burst in a small area.'], cost: 60, rng: 58, rate: 1.0, dmg: 14, kind: 'proj', air: 1, splash: 12, speed: 150, need: 0, col: '#e0553f' },
  { id: 'grenouille', n: ['Grenouille', 'Frog'], d: ['Langue collante : ralentit les nuisibles au sol.', 'Sticky tongue: slows ground pests.'], cost: 50, rng: 46, rate: 0.8, dmg: 5, kind: 'tongue', air: 0, slow: 0.4, need: 0, col: '#e48a7a' },
  { id: 'chat', n: ['Chat de ferme', 'Barn Cat'], d: ['Griffes très rapides, courte portée, au sol.', 'Very fast claws, short range, ground only.'], cost: 70, rng: 36, rate: 0.42, dmg: 8, kind: 'claw', air: 0, need: 0, col: '#fff1d0' },
  { id: 'epou', n: ['Épouvantail', 'Scarecrow'], d: ['Fait peur : ralentit tous les nuisibles proches.', 'Scares pests nearby: slows them all.'], cost: 80, rng: 56, rate: 0, dmg: 0, kind: 'aura', air: 1, slow: 0.2, need: 0, col: '#d8b04a' },
  { id: 'ecureuil', n: ['Écureuil', 'Squirrel'], d: ['Lance des noisettes très vite, au sol et en l’air.', 'Throws nuts quickly at ground and air.'], cost: 55, rng: 62, rate: 0.55, dmg: 6, kind: 'proj', air: 1, speed: 210, need: 0, col: '#c27a40' },
  { id: 'poule', n: ['Poule pondeuse', 'Laying Hen'], d: ['Pond des pièces : gagne de l’argent en continu.', 'Lays coins: earns money over time.'], cost: 90, rng: 0, rate: 0, dmg: 0, kind: 'eco', air: 0, inc: 3, need: 2, col: '#fff6e0' },
  { id: 'hibou', n: ['Hibou', 'Owl'], d: ['Très longue portée, gros dégâts, voit tout.', 'Very long range, heavy damage, hits air too.'], cost: 140, rng: 98, rate: 1.5, dmg: 38, kind: 'proj', air: 1, speed: 280, need: 3, col: '#9a7350' },
  { id: 'abeille', n: ['Abeille gardienne', 'Guardian Bee'], d: ['Dard empoisonné : dégâts sur la durée.', 'Poison sting: damage over time.'], cost: 110, rng: 58, rate: 0.62, dmg: 4, kind: 'proj', air: 1, speed: 240, poison: 7, need: 5, col: '#f2c230' },
  { id: 'coccinelle', n: ['Coccinelle', 'Ladybug'], d: ['Touche plusieurs nuisibles à la fois.', 'Hits several pests at once.'], cost: 120, rng: 54, rate: 0.95, dmg: 9, kind: 'multi', air: 1, nt: 2, need: 8, col: '#e0452f' },
  { id: 'canard', n: ['Canard', 'Duck'], d: ['Jet d’eau qui repousse les nuisibles en arrière.', 'Water jet that pushes pests back.'], cost: 100, rng: 52, rate: 1.0, dmg: 5, kind: 'jet', air: 0, knock: 9, need: 11, col: '#5aa7c9' },
  { id: 'tortue', n: ['Tortue', 'Tortoise'], d: ['Gros projectile de zone, lente mais costaude.', 'Heavy area shell, slow but strong.'], cost: 150, rng: 66, rate: 2.2, dmg: 46, kind: 'proj', air: 0, splash: 24, speed: 110, need: 14, col: '#6a9a4a' },
  { id: 'renard', n: ['Renard apprivoisé', 'Tame Fox'], d: ['Redoutable : gros dégâts à longue portée.', 'Fearsome: huge damage at long range.'], cost: 260, rng: 86, rate: 1.05, dmg: 72, kind: 'proj', air: 1, speed: 320, need: 18, col: '#e3762e' }
];
const TWI = {}; TW.forEach((t, i) => { t.i = i; TWI[t.id] = t; });
const EN = [
  { id: 'limace', n: ['Limace', 'Slug'], d: ['Lente mais gourmande : elle adore les salades.', 'Slow but hungry: loves lettuce.'], hp: 32, spd: 15, coin: 4, fly: 0, w: 15, h: 8 },
  { id: 'chenille', n: ['Chenille', 'Caterpillar'], d: ['Petite et rapide, grignote tout sur son passage.', 'Small and quick, nibbles everything.'], hp: 20, spd: 22, coin: 3, fly: 0, w: 26, h: 12 },
  { id: 'mulot', n: ['Mulot', 'Field Mouse'], d: ['Il court vite vers les carottes.', 'Runs fast towards the carrots.'], hp: 26, spd: 34, coin: 4, fly: 0, w: 16, h: 9 },
  { id: 'corbeau', n: ['Corbeau', 'Crow'], d: ['Vole au-dessus des herbes : les chats ne l’atteignent pas.', 'Flies over: cats and frogs cannot reach it.'], hp: 42, spd: 30, coin: 6, fly: 1, w: 16, h: 9 },
  { id: 'escargot', n: ['Escargot', 'Snail'], d: ['Sa coquille amortit les coups (dégâts réduits).', 'Its shell softens hits (reduced damage).'], hp: 120, spd: 11, coin: 10, fly: 0, armor: 0.3, w: 16, h: 11 },
  { id: 'campagnol', n: ['Campagnol', 'Vole'], d: ['Un sprinteur du potager, difficile à ralentir.', 'A garden sprinter, hard to slow down.'], hp: 55, spd: 44, coin: 7, fly: 0, resist: 0.5, w: 16, h: 8 },
  { id: 'pigeon', n: ['Pigeon goulu', 'Greedy Pigeon'], d: ['Costaud et volant : il picore les graines.', 'Sturdy flyer: pecks at the seeds.'], hp: 100, spd: 24, coin: 9, fly: 1, w: 16, h: 9 },
  { id: 'boss', n: ['Gros corbeau', 'Big Crow'], d: ['Un énorme corbeau au chapeau de paille. Plus bruyant que méchant !', 'A huge crow in a straw hat. Louder than mean!'], hp: 500, spd: 17, coin: 120, fly: 1, boss: 1, w: 34, h: 24 }
];
const ENI = {}; EN.forEach((e, i) => { e.i = i; ENI[e.id] = e; });
/* cartes */
const MAPS = [
  { n: ['Le Potager', 'The Veggie Patch'], wp: [[-1, 2], [19, 2], [19, 6], [4, 6], [4, 10], [21, 10]], g: ['#78b052', '#6ba84a', '#86bd5e'], theme: 'potager', amb: 'birds' },
  { n: ['Le Verger', 'The Orchard'], wp: [[-1, 11], [6, 11], [6, 3], [13, 3], [13, 10], [19, 10], [19, 5], [21, 5]], g: ['#80b457', '#74aa4c', '#8ec062'], theme: 'verger', amb: 'birds' },
  { n: ['La Prairie', 'The Meadow'], wp: [[-1, 7], [5, 7], [5, 2], [10, 2], [10, 11], [16, 11], [16, 4], [21, 4]], g: ['#8cc45c', '#7fb850', '#9ad068'], theme: 'prairie', amb: 'wind' },
  { n: ['Le Bord d’étang', 'The Pond Side'], wp: [[-1, 3], [8, 3], [8, 9], [15, 9], [15, 3], [19, 3], [19, 11], [21, 11]], g: ['#6fa860', '#64a058', '#7ab468'], theme: 'etang', amb: 'water', pond: [9, 4, 6, 5] }
];
const DIFFS = [
  { n: ['Douce brise', 'Gentle Breeze'], hp: 0.8, coin: 1.15, lives: 25, start: 220 },
  { n: ['Beau temps', 'Fair Weather'], hp: 1.0, coin: 1.0, lives: 20, start: 160 },
  { n: ['Grand orage', 'Big Storm'], hp: 1.2, coin: 0.95, lives: 12, start: 160 }
];
const WAVES = 40;
function hpMul(n) { return 1 + 0.13 * n + 0.0125 * n * n; }
function buildWave(n) {
  const avail = [0]; if (n >= 2) avail.push(1); if (n >= 4) avail.push(2); if (n >= 6) avail.push(3); if (n >= 9) avail.push(4); if (n >= 13) avail.push(5); if (n >= 16) avail.push(6);
  const fac = [1, 1.3, 1, 0.9, 0.5, 0.9, 0.5], out = []; let t = 0;
  const groups = Math.min(4, 1 + Math.floor(n / 9));
  const budget = 5 + n * 1.45;
  for (let g = 0; g < groups; g++) {
    const ty = g === 0 && avail.length > 1 && n % 3 !== 0 ? avail[avail.length - 1 - (n % 2)] : avail[(n * 5 + g * 3) % avail.length];
    const cnt = Math.max(2, Math.round(budget / groups * fac[ty]));
    const gap = (1.1 + (ty === 2 || ty === 5 ? -0.3 : 0)) * (n > 25 ? 0.8 : 1);
    for (let i = 0; i < cnt; i++) { out.push({ t: t + i * gap, ty }); }
    t += cnt * gap + 2;
  }
  if (n % 10 === 0) { out.push({ t: t + 1, ty: 7 }); }
  return out.sort((a, b) => a.t - b.t);
}
const BOSSHP = { 10: 650, 20: 1900, 30: 4200, 40: 8500 };
/* chemin */
function mkPath(wp) { const pts = wp.map(p => [(p[0] + 0.5) * T, (p[1] + 0.5) * T]), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1])); return { pts, cum, len: cum[cum.length - 1] }; }
function posAt(p, d) { d = clamp(d, 0, p.len); let i = 1; while (i < p.pts.length - 1 && p.cum[i] < d) i++; const a = p.pts[i - 1], b = p.pts[i], t = (d - p.cum[i - 1]) / ((p.cum[i] - p.cum[i - 1]) || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, b[0] - a[0]]; }
const MP = [];
function prepMaps() {
  for (let m = 0; m < MAPS.length; m++) {
    const M = MAPS[m], path = mkPath(M.wp), tiles = new Set(), tl = [];
    for (let i = 1; i < M.wp.length; i++) { const a = M.wp[i - 1], b = M.wp[i]; const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]); let x = a[0], y = a[1]; for (;;) { if (x >= 0 && x < GW && y >= 0 && y < GH) tiles.add(x + ',' + y); if (x === b[0] && y === b[1]) break; x += dx; y += dy; } }
    const end = M.wp[M.wp.length - 1], er = end[1], bad = (c, r) => tiles.has(c + ',' + r) || c >= 21 && Math.abs(r - er) <= 2 || c < 1 || (M.pond && c >= M.pond[0] - 1 && c < M.pond[0] + M.pond[2] + 1 && r >= M.pond[1] - 1 && r < M.pond[1] + M.pond[3] + 1) || r < 1 || r > GH - 2 && false;
    const cand = [];
    for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) { if (bad(c, r)) continue; let near = 0, cov = 0; for (const k of tiles) { const [tc, tr] = k.split(',').map(Number); const d = Math.hypot(tc - c, tr - r); if (d <= 2.3) near++; if (d <= 4.2) cov++; } if (near > 0) cand.push({ c, r, s: cov + near * 0.5 }); }
    cand.sort((a, b) => b.s - a.s || a.r - b.r || a.c - b.c); const slots = [];
    for (const k of cand) { if (slots.length >= 16) break; if (slots.every(s => Math.max(Math.abs(s.c - k.c), Math.abs(s.r - k.r)) >= 3 || (Math.abs(s.c - k.c) + Math.abs(s.r - k.r)) >= 4 && Math.max(Math.abs(s.c - k.c), Math.abs(s.r - k.r)) >= 2)) slots.push({ c: k.c, r: k.r, t: null }); }
    slots.sort((a, b) => a.c - b.c || a.r - b.r);
    MP.push({ path, tiles, slots, end, er });
  }
}
/* meta améliorations (graines) */
const META = [
  { id: 'sac', n: ['Sac de graines', 'Seed Bag'], d: ['Pièces au départ : +40 par niveau.', 'Starting coins: +40 per rank.'], c: [5, 12, 25], ic: 'iPiece' },
  { id: 'arro', n: ['Arrosoir doré', 'Golden Can'], d: ['Les sorts se rechargent plus vite : x0.85 par niveau.', 'Spells recharge faster: x0.85 per rank.'], c: [6, 14, 28], ic: 'iPluie' },
  { id: 'gants', n: ['Gants de jardin', 'Garden Gloves'], d: ['Dégâts des gardiens : x1.06 par niveau.', 'Guardian damage: x1.06 per rank.'], c: [8, 18, 34], ic: 'pomme' },
  { id: 'panier', n: ['Panier solide', 'Sturdy Basket'], d: ['Revente des gardiens : 78, 86, 94 pour cent.', 'Resale value: 78, 86, 94 percent.'], c: [4, 10, 20], ic: 'chou' },
  { id: 'porte', n: ['Porte-bonheur', 'Lucky Charm'], d: ['Légumes de départ : +2 vies par niveau.', 'Starting veggies: +2 lives per rank.'], c: [6, 15, 30], ic: 'heart' },
  { id: 'compost', n: ['Compost', 'Compost'], d: ['Pièces par nuisible : x1.06 par niveau.', 'Coins per pest: x1.06 per rank.'], c: [7, 16, 32], ic: 'carotte' },
  { id: 'jumelles', n: ['Longues-vues', 'Spyglass'], d: ['Portée des gardiens : x1.04 par niveau.', 'Guardian range: x1.04 per rank.'], c: [6, 14, 26], ic: 'iCle' },
  { id: 'nichoir', n: ['Nichoir', 'Birdhouse'], d: ['La Pluie dure +2 s par niveau.', 'Rain lasts +2 s per rank.'], c: [5, 12, 24], ic: 'iPluie' },
  { id: 'rafale', n: ['Rafale', 'Gust'], d: ['Le Vent repousse +20 pixels par niveau.', 'Wind pushes +20 pixels per rank.'], c: [5, 12, 24], ic: 'iVent' },
  { id: 'recolte', n: ['Bonne récolte', 'Bountiful Harvest'], d: ['Prime de fin de vague : +4 pièces par niveau.', 'Wave-end bonus: +4 coins per rank.'], c: [6, 14, 28], ic: 'tomate' }
];
/* objectifs */
const QUESTS = [
  { id: 'q1', n: ['Premiers pas', 'First steps'], d: ['Vaincre 30 nuisibles', 'Defeat 30 pests'], g: 30, f: () => S.st.kills, r: 3 },
  { id: 'q2', n: ['Jardinier', 'Gardener'], d: ['Vaincre 300 nuisibles', 'Defeat 300 pests'], g: 300, f: () => S.st.kills, r: 8 },
  { id: 'q3', n: ['Légende', 'Legend'], d: ['Vaincre 2000 nuisibles', 'Defeat 2000 pests'], g: 2000, f: () => S.st.kills, r: 20 },
  { id: 'q4', n: ['Limaces', 'Slug patrol'], d: ['Vaincre 60 limaces', 'Defeat 60 slugs'], g: 60, f: () => S.kills.limace || 0, r: 5 },
  { id: 'q5', n: ['Corbeaux', 'Crow chaser'], d: ['Vaincre 60 corbeaux', 'Defeat 60 crows'], g: 60, f: () => S.kills.corbeau || 0, r: 5 },
  { id: 'q6', n: ['Bâtisseur', 'Builder'], d: ['Placer 25 gardiens', 'Place 25 guardians'], g: 25, f: () => S.st.built, r: 4 },
  { id: 'q7', n: ['Chouchouter', 'Pampering'], d: ['Améliorer 20 fois', 'Upgrade 20 times'], g: 20, f: () => S.st.ups, r: 5 },
  { id: 'q8', n: ['Météo', 'Weather'], d: ['Lancer 15 sorts', 'Cast 15 spells'], g: 15, f: () => S.st.spells, r: 4 },
  { id: 'q9', n: ['Boss doux', 'Gentle boss'], d: ['Gros corbeau x2', 'Big Crow x2'], g: 2, f: () => S.st.bosses, r: 8 },
  { id: 'q10', n: ['Vague dix', 'Wave ten'], d: ['Atteindre la vague 10', 'Reach wave 10'], g: 10, f: () => S.st.best, r: 3 },
  { id: 'q11', n: ['Vague 25', 'Wave 25'], d: ['Atteindre la vague 25', 'Reach wave 25'], g: 25, f: () => S.st.best, r: 7 },
  { id: 'q12', n: ['Sauvé !', 'Saved!'], d: ['Finir les 40 vagues', 'Clear all 40 waves'], g: 1, f: () => S.st.wins, r: 12 },
  { id: 'q13', n: ['Étoiles', 'Stars'], d: ['12 étoiles au total', '12 stars in total'], g: 12, f: () => totalStars(), r: 10 },
  { id: 'q14', n: ['Naturaliste', 'Naturalist'], d: ['Découvrir 8 nuisibles', 'Discover 8 pests'], g: 8, f: () => Object.keys(S.seen).length, r: 6 }
];
/* ---------- sauvegarde ---------- */
const defSave = () => ({ seeds: 0, stars: {}, kills: {}, seen: {}, claimed: {}, meta: {}, daily: '', gift: 0, run: null, st: { kills: 0, built: 0, ups: 0, spells: 0, bosses: 0, best: 0, wins: 0 }, savedAt: 0, tuto: 0 });
let S = Object.assign(defSave(), K.load() || {}); S.st = Object.assign(defSave().st, S.st);
const totalStars = () => { let n = 0; for (const k in S.stars) n += S.stars[k]; return DEMO ? 36 : n; };
const mlv = id => DEMO ? 2 : (S.meta[id] || 0);
const mapOpen = m => DEMO || m === 0 || Object.keys(S.stars).some(k => k.startsWith((m - 1) + '-') && S.stars[k] > 0);
const twOpen = t => DEMO || totalStars() >= t.need;
const save = () => { S.savedAt = Date.now(); K.save(S); };
/* ---------- décor ---------- */
const flips = new Map(), whites = new Map();
const flipOf = c => { let f = flips.get(c); if (!f) { f = K.flip(c); flips.set(c, f); } return f; };
const whiteOf = c => { let f = whites.get(c); if (!f) { f = K.canvas(c.width, c.height, x => { x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(0, 0, c.width, c.height); }); whites.set(c, f); } return f; };
const DEC = {};
function buildDeco() {
  const tree = (apples, col) => K.canvas(32, 34, x => {
    rect(x, 0, 14, 22, 5, 11, '#6b4a35'); rect(x, 0, 14, 22, 2, 11, '#8a6244'); rect(x, 0, 11, 31, 11, 2, '#5a3b2a');
    disc(x, 16, 13, 12, col[0]); disc(x, 10, 16, 8, col[0]); disc(x, 23, 16, 8, col[0]); disc(x, 14, 10, 9, col[1]); disc(x, 20, 9, 6, col[2]); disc(x, 9, 13, 4, col[1]);
    for (let i = 0; i < 14; i++) rect(x, 0, 4 + ((i * 7) % 24), 4 + ((i * 5) % 18), 2, 1, col[2]);
    if (apples) for (const [a, b] of [[8, 14], [20, 12], [14, 19], [24, 18], [12, 8], [18, 16]]) { rect(x, 0, a, b, 3, 3, '#d9473a'); rect(x, 0, a, b, 1, 1, '#ff9a80'); }
  });
  DEC.tree = outlined(tree(0, ['#4f8f3f', '#68aa4c', '#8ac860'])); DEC.apple = outlined(tree(1, ['#4f8f3f', '#68aa4c', '#8ac860']));
  DEC.willow = outlined(tree(0, ['#5a9a62', '#74b47a', '#9ad49a']));
  DEC.bush = outlined(K.canvas(16, 10, x => { disc(x, 8, 6, 5, '#4a8a3a'); disc(x, 4, 7, 3, '#4a8a3a'); disc(x, 12, 7, 3, '#4a8a3a'); disc(x, 7, 5, 3, '#6aaa4a'); rect(x, 0, 5, 3, 2, 1, '#9ad06a'); rect(x, 0, 10, 6, 2, 2, '#e0553f'); rect(x, 0, 4, 7, 2, 2, '#e0553f'); }));
  DEC.rock = outlined(K.canvas(10, 7, x => { disc(x, 5, 4, 3, '#9a9aa4'); rect(x, 0, 2, 4, 6, 2, '#8a8a94'); rect(x, 0, 3, 2, 3, 1, '#c8c8d0'); }));
  DEC.flowers = [['#fff', '#f2b630'], ['#f09ac0', '#f2e04a'], ['#e0553f', '#f2e04a'], ['#9a8ae0', '#fff0a0'], ['#f2c230', '#8a5a2a']].map(c => K.canvas(5, 6, x => { rect(x, 0, 2, 3, 1, 3, '#3f7a35'); rect(x, 0, 1, 2, 3, 1, c[0]); rect(x, 0, 2, 1, 1, 3, c[0]); rect(x, 0, 2, 2, 1, 1, c[1]); }));
  DEC.reed = K.canvas(5, 12, x => { rect(x, 0, 2, 0, 1, 12, '#5a7a35'); rect(x, 0, 1, 2, 1, 10, '#6a9a45'); rect(x, 0, 3, 4, 1, 8, '#6a9a45'); rect(x, 0, 2, 0, 2, 3, '#8a5a2a'); });
  DEC.lily = K.canvas(9, 6, x => { disc(x, 4, 3, 3, '#4f9a4a'); rect(x, 0, 4, 2, 5, 1, '#4f9fc4'); rect(x, 0, 3, 1, 2, 2, '#f09ac0'); });
  DEC.hay = outlined(K.canvas(14, 12, x => { disc(x, 7, 7, 6, '#d8b04a'); rect(x, 0, 2, 6, 10, 1, '#b88a2a'); rect(x, 0, 3, 9, 8, 1, '#b88a2a'); rect(x, 0, 5, 3, 3, 1, '#f0d070'); }));
  DEC.fence = outlined(K.canvas(10, 14, x => { rect(x, 0, 1, 2, 3, 12, '#b57c4e'); rect(x, 0, 1, 2, 1, 12, '#d8a070'); rect(x, 0, 0, 5, 10, 2, '#a06a3e'); rect(x, 0, 0, 10, 10, 2, '#a06a3e'); }));
}
const BG = [], BGA = [];
function genBg(m) {
  const M = MAPS[m], mp = MP[m], er = mp.er; K.seed(900 + m * 131);
  const occ = new Set(); for (const s of mp.slots) occ.add(s.c + ',' + s.r);
  const pond = M.pond, inPond = (c, r) => pond && c >= pond[0] && c < pond[0] + pond[2] && r >= pond[1] && r < pond[1] + pond[3];
  const isGarden = (c, r) => c >= 22 && Math.abs(r - er) <= 2;
  const nearPath = (c, r, d) => { for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (mp.tiles.has((c + i) + ',' + (r + j))) return true; return false; };
  const anim = { sway: [], pond: pond ? [pond[0] * T, pond[1] * T, pond[2] * T, pond[3] * T] : null };
  const cv = K.canvas(MW, MH, x => {
    for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) {
      const px = c * T, py = r * T, path = mp.tiles.has(c + ',' + r);
      if (path) {
        rect(x, 0, px, py, T, T, rnd() < 0.5 ? '#cfa66e' : '#d6b07a');
        for (let i = 0; i < 12; i++) rect(x, 0, px + (rnd() * 15 | 0), py + (rnd() * 15 | 0), 1, 1, rnd() < 0.5 ? '#b88c58' : '#e6c48e');
        if (rnd() < 0.3) rect(x, 0, px + 3 + (rnd() * 8 | 0), py + 3 + (rnd() * 8 | 0), 2, 1, '#a07a4c');
      } else {
        rect(x, 0, px, py, T, T, M.g[((c * 7 + r * 13) >> 1 & 1) ? (rnd() < 0.7 ? 0 : 2) : (rnd() < 0.7 ? 1 : 0)]);
        for (let i = 0; i < 10; i++) rect(x, 0, px + (rnd() * 16 | 0), py + (rnd() * 16 | 0), 1, 1, rnd() < 0.5 ? M.g[2] : M.g[1]);
        for (let i = 0; i < 3; i++) { const a = px + 1 + (rnd() * 13 | 0), b = py + 3 + (rnd() * 11 | 0); rect(x, 0, a, b, 1, 2, '#4f8f3f'); rect(x, 0, a + 1, b + 1, 1, 1, '#4f8f3f'); rect(x, 0, a - 1, b + 1, 1, 1, '#a0d070'); }
      }
    }
    /* bords de chemin */
    for (const k of mp.tiles) { const [c, r] = k.split(',').map(Number); for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const nc = c + dx, nr = r + dy; if (nc < 0 || nr < 0 || nc >= GW || nr >= GH || mp.tiles.has(nc + ',' + nr)) continue;
      const px = c * T, py = r * T; for (let i = 0; i < T; i++) { const gap = rnd() < 0.15; const ex = dx === 0 ? px + i : (dx < 0 ? px : px + 15), ey = dy === 0 ? py + i : (dy < 0 ? py : py + 15); rect(x, 0, ex, ey, 1, 1, gap ? '#d6b07a' : '#8f6a44'); const ex2 = dx === 0 ? ex : ex + (dx < 0 ? 1 : -1), ey2 = dy === 0 ? ey : ey + (dy < 0 ? 1 : -1); rect(x, 0, ex2, ey2, 1, 1, rnd() < 0.5 ? '#b08454' : '#a07a4c'); }
      if (rnd() < 0.5) { const sx = dx === 0 ? px + (rnd() * 12 | 0) : (dx < 0 ? px - 1 : px + 15), sy = dy === 0 ? py + (rnd() * 12 | 0) : (dy < 0 ? py - 1 : py + 15); rect(x, 0, sx, sy, 3, 2, '#a8a8b0'); rect(x, 0, sx, sy, 3, 1, '#cfcfd8'); } } }
    /* étang */
    if (pond) { const [pc, pr, pw, ph] = pond; rect(x, 0, pc * T - 3, pr * T - 3, pw * T + 6, ph * T + 6, '#d6c08a'); rect(x, 0, pc * T - 1, pr * T - 1, pw * T + 2, ph * T + 2, '#7a6a48'); rect(x, 0, pc * T, pr * T, pw * T, ph * T, '#4a96bf');
      for (let i = 0; i < 90; i++) rect(x, 0, pc * T + (rnd() * pw * T | 0), pr * T + (rnd() * ph * T | 0), 1 + (rnd() * 3 | 0), 1, rnd() < 0.5 ? '#6ab4d8' : '#3a82a8');
      for (let i = 0; i < 6; i++) x.drawImage(DEC.lily, pc * T + 8 + (rnd() * (pw * T - 24) | 0), pr * T + 8 + (rnd() * (ph * T - 20) | 0));
      for (let i = 0; i < pw * 2; i++) x.drawImage(DEC.reed, pc * T + 4 + (rnd() * (pw * T - 8) | 0), pr * T - 8 + (rnd() < 0.5 ? 0 : ph * T - 2)); }
    /* décor */
    const trees = [];
    for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) {
      if (mp.tiles.has(c + ',' + r) || occ.has(c + ',' + r) || isGarden(c, r) || inPond(c, r) || (c === 21 && Math.abs(r - er) <= 2)) continue;
      const px = c * T, py = r * T, far = !nearPath(c, r, 1), rr = rnd();
      if (M.theme === 'potager' && far && nearPath(c, r, 3) === false ? false : false) {}
      if (M.theme === 'potager') {
        if (far && !occ.has((c) + ',' + r) && rr < 0.5 && nearPath(c, r, 2) === false) { rect(x, 0, px + 1, py + 1, 14, 14, '#7a5a3a'); for (let k = 0; k < 3; k++) rect(x, 0, px + 1, py + 3 + k * 4, 14, 1, '#5e432a'); const sp = [SP.chou, SP.laitue, SP.carotte, SP.tomate][(c + r * 3) % 4]; x.drawImage(sp, px + 4, py + 4); }
        else if (far && rr > 0.93) x.drawImage(DEC.bush, px, py + 4);
      } else if (M.theme === 'verger') {
        if (far && rr < 0.3 && trees.every(t => Math.max(Math.abs(t[0] - c), Math.abs(t[1] - r)) >= 2) && !nearPath(c, r, 2)) { trees.push([c, r]); }
      } else if (M.theme === 'prairie') {
        if (rr < 0.28) x.drawImage(DEC.flowers[(rnd() * 5) | 0], px + (rnd() * 10 | 0), py + (rnd() * 8 | 0));
        if (rr > 0.94 && far) x.drawImage(DEC.hay, px + 1, py + 2); else if (rr > 0.9) x.drawImage(DEC.rock, px + 3, py + 6); else if (rr > 0.86 && far) x.drawImage(DEC.bush, px, py + 4);
      } else {
        if (rr < 0.12) x.drawImage(DEC.flowers[(rnd() * 5) | 0], px + (rnd() * 10 | 0), py + (rnd() * 8 | 0));
        if (rr > 0.93 && far && !nearPath(c, r, 2)) trees.push([c, r]); else if (rr > 0.88) x.drawImage(DEC.rock, px + 3, py + 6); else if (rr > 0.82 && far) x.drawImage(DEC.bush, px, py + 4);
      }
      if (M.theme === 'verger' || M.theme === 'potager') if (rnd() < 0.18) x.drawImage(DEC.flowers[(rnd() * 5) | 0], px + (rnd() * 10 | 0), py + (rnd() * 8 | 0));
    }
    for (const [c, r] of trees) x.drawImage(M.theme === 'verger' ? DEC.apple : DEC.willow, c * T - 8, r * T - 16);
    /* emplacements */
    for (const s of mp.slots) x.drawImage(SP.slot[0], s.c * T, s.r * T);
    /* jardin de mamie */
    rect(x, 0, 22 * T, (er - 2) * T, 2 * T, 5 * T, '#7a5a3a'); for (let k = 0; k < 5; k++) { rect(x, 0, 22 * T + 1, (er - 2) * T + 4 + k * T, 2 * T - 2, 1, '#5e432a'); rect(x, 0, 22 * T + 1, (er - 2) * T + 12 + k * T, 2 * T - 2, 1, '#8f6c48'); }
    for (let k = 0; k < 5; k++) { x.drawImage(DEC.fence, 21 * T + 3, (er - 2) * T + k * T + 1); }
    x.drawImage(DEC.fence, 21 * T + 3, (er - 2) * T + 0 * T - 3);
    for (let c = 22; c < 24; c++) { x.drawImage(DEC.fence, c * T + 2, (er - 3) * T + 6); x.drawImage(DEC.fence, c * T + 2, (er + 3) * T - 4); }
    /* touffes animées */
    for (let i = 0; i < 46; i++) { const c = (rnd() * GW) | 0, r = (rnd() * GH) | 0; if (mp.tiles.has(c + ',' + r) || inPond(c, r) || isGarden(c, r)) continue; anim.sway.push([c * T + (rnd() * 14 | 0), r * T + 8 + (rnd() * 7 | 0), rnd() * 6]); }
  });
  BG[m] = cv; BGA[m] = anim;
}
/* ---------- logique de partie ---------- */
let G = null;
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
function tstat(t) {
  const d = TWI[t.id], l = t.l, mul = 1 + 0.8 * (l - 1), gl = 1 + 0.06 * mlv('gants'), rm = 1 + 0.04 * mlv('jumelles');
  return { dmg: d.dmg * mul * gl, rng: d.rng * (1 + 0.08 * (l - 1)) * rm, rate: d.rate * Math.pow(0.86, l - 1), splash: d.splash ? d.splash * (1 + 0.15 * (l - 1)) : (d.id === 'heri' ? 0 : 0),
    slow: d.slow ? d.slow + (d.id === 'epou' ? 0.1 : 0.07) * (l - 1) : 0, poison: d.poison ? d.poison * mul * gl : 0, n: (d.nt || 0) + (l - 1), inc: d.inc ? [3, 5, 8][l - 1] : 0, knock: d.knock ? d.knock * (1 + 0.6 * (l - 1)) : 0 };
}
const upCost = t => t.l >= 3 ? 0 : Math.round(TWI[t.id].cost * (t.l === 1 ? 0.75 : 1.3));
const resale = () => [0.7, 0.78, 0.86, 0.94][mlv('panier')];
const sellVal = t => Math.floor(t.paid * resale());
function newGame(m, d, resume) {
  const D = DIFFS[d], mp = MP[m];
  G = { m, d, mp, path: mp.path, slots: mp.slots.map(s => ({ c: s.c, r: s.r, t: null })), towers: [], en: [], pr: [], fx: [], drops: [], spawn: [], wave: 0, waveT: 0, lives: D.lives + 2 * mlv('porte'), coins: D.start + 40 * mlv('sac'), speed: 1, state: 'build', sel: null, place: null, menu: false,
    sp: { rain: { cd: 0, on: 0 }, wind: { cd: 0, on: 0 } }, extra: { rain: 0, wind: 0 }, say: null, auto: false, adCoin: 0, adSpell: 0, leak: 0, res: null, tip: 0, t: 0, shake: 0, unlockTip: {} };
  G.max = G.lives;
  if (S.giftSp) { G.extra.rain++; G.extra.wind++; S.giftSp = 0; }
  if (resume && S.run && S.run.m === m && S.run.d === d) { const R = S.run; G.wave = R.wave; G.coins = R.coins; G.lives = R.lives; G.max = R.max; for (const [si, id, l, paid] of R.t) { const s = G.slots[si]; if (s) { s.t = { id, l, paid, c: s.c, r: s.r, cd: 0, kick: 0, face: 1, ph: Math.random() * 3, acc: 0, si }; G.towers.push(s.t); } } }
  else { S.run = null; }
  K.platform.gameplay(true); K.sfx.ambient(MAPS[m].amb);
  if (!resume || !S.run) say(L('Bonjour mon chou ! Choisis un gardien à droite, puis touche un emplacement de terre.', 'Hello dear! Pick a guardian on the right, then tap a dirt spot.'), 9);
  scr = 'game';
}
function say(txt, dur) { if (G) G.say = { txt, t: dur || 7, at: K.t }; }
function saveRun() { if (!G || G.state !== 'build' || G.wave === 0) return; S.run = { m: G.m, d: G.d, wave: G.wave, coins: G.coins, lives: G.lives, max: G.max, t: G.towers.map(t => [t.si, t.id, t.l, t.paid]) }; save(); }
function tileXY(s) { return [s.c * T + 8, s.r * T + 8]; }
function placeTower(id, slot) {
  const d = TWI[id]; if (!slot || slot.t || G.coins < d.cost || !twOpen(d)) { if (G.coins < d.cost) { K.sfx.bad(); K.float(L('Pas assez', 'Not enough'), slot.c * T + 8, slot.r * T + MY - 8, '#ff9a80'); } return; }
  G.coins -= d.cost; const si = G.slots.indexOf(slot);
  slot.t = { id, l: 1, paid: d.cost, c: slot.c, r: slot.r, cd: 0.3, kick: 0, face: 1, ph: Math.random() * 3, acc: 0, si }; G.towers.push(slot.t); S.st.built++;
  K.burst(slot.c * T + 8, slot.r * T + 10 + MY, 14, { colors: ['#a88050', '#e8d49a', '#6fae4a'], speed: 38, up: 30, life: 0.5 }); K.sfx.pop(); K.sfx.thud(); G.sel = slot.t; G.place = null;
}
function upgrade(t) { const c = upCost(t); if (!c || G.coins < c) { K.sfx.bad(); return; } G.coins -= c; t.paid += c; t.l++; S.st.ups++; K.sfx.good(); K.burst(t.c * T + 8, t.r * T + 6 + MY, 22, { colors: ['#f2b630', '#fff0a0', '#fff'], speed: 50, up: 40 }); K.float(L('Niveau ', 'Level ') + t.l, t.c * T + 8, t.r * T - 6 + MY, '#ffe36e'); }
function sell(t) { G.coins += sellVal(t); K.float('+' + sellVal(t), t.c * T + 8, t.r * T + MY, '#ffe36e'); K.sfx.coin(); const s = G.slots[t.si]; s.t = null; G.towers.splice(G.towers.indexOf(t), 1); G.sel = null; }
function mkEn(ty) {
  const d = EN[ty], D = DIFFS[G.d]; let hp = d.hp * hpMul(G.wave) * D.hp; if (d.boss) hp = (BOSSHP[G.wave] || 800) * D.hp;
  const p = posAt(G.path, 0);
  return { ty, d: 0, x: p[0], y: p[1], dir: 1, hp, mhp: hp, spd: d.spd * (1 + Math.min(0.25, G.wave * 0.005)), fly: d.fly, armor: d.armor || 0, boss: d.boss, coin: d.coin * (1 + G.wave * 0.03) * D.coin * (1 + 0.06 * mlv('compost')), ph: Math.random() * 6, slowV: 0, slowT: 0, aura: 0, poi: 0, poiT: 0, push: 0, flash: 0, dead: 0, w: d.w, h: d.h };
}
function startWave() {
  if (G.state !== 'build') return; G.wave++; G.spawn = buildWave(G.wave).map(s => Object.assign({}, s)); G.waveT = 0; G.state = 'wave'; G.sel = null; G.place = null;
  for (const s of G.spawn) { if (!S.seen[EN[s.ty].id]) { S.seen[EN[s.ty].id] = 1; G.newPest = EN[s.ty]; G.newPestT = 4; } }
  K.sfx.whoosh(); if (G.wave > S.st.best) S.st.best = G.wave;
  if (G.wave % 10 === 0) say(L('Un GROS corbeau ! Il fait surtout du bruit, mais il a faim.', 'A BIG crow! Mostly noisy, but hungry.'), 6);
}
function leak(e) { const n = e.boss ? 3 : 1; G.lives -= n; G.shake = 0.3; K.sfx.bad(); K.burst(e.x, e.y + MY, 10, { colors: ['#6fae4a', '#e0553f', '#fff'], speed: 40 }); K.float(L('Miam ! -', 'Munch! -') + n, e.x, e.y - 10 + MY, '#ff9a80'); e.dead = 2;
  if (G.lives <= 0 && G.state !== 'lost') endGame(false); else if (G.leak++ % 3 === 0) say(L('Oh non, mes légumes ! Tenez bon, les petits !', 'Oh no, my veggies! Hold on, little ones!'), 4); }
function hurt(e, a, o) { if (e.dead) return; o = o || {}; if (e.armor && !o.pierce) a *= 1 - e.armor; e.hp -= a; e.flash = 0.08; if (e.hp <= 0) kill(e); }
function kill(e) { e.dead = 1; G.coins += Math.round(e.coin); S.st.kills++; const id = EN[e.ty].id; S.kills[id] = (S.kills[id] || 0) + 1; if (e.boss) { S.st.bosses++; say(L('Hop, le gros corbeau s’envole en riant. Bravo !', 'The big crow flies off laughing. Well done!'), 5); G.dropAt = [e.x, e.y]; for (let i = 0; i < 12; i++) G.drops.push({ x: e.x + (Math.random() - 0.5) * 60, y: e.y + (Math.random() - 0.5) * 40, t: 0, v: 12 + G.wave, life: 8 }); }
  K.burst(e.x, e.y + MY, e.boss ? 30 : 8, { colors: e.fly ? ['#fff', '#8a8aa8'] : ['#fff1d0', '#ffe36e'], speed: 36, up: 20, life: 0.5 }); K.float('+' + Math.round(e.coin), e.x, e.y - 8 + MY, '#ffe36e'); K.sfx.coin(); }
function targets(t, st, extraAir) { const d = TWI[t.id], cx = t.c * T + 8, cy = t.r * T + 8, out = []; for (const e of G.en) { if (e.dead || e.d < 2) continue; if (e.fly && !d.air) continue; if (dist(e.x, e.y, cx, cy) <= st.rng + e.w / 4) out.push(e); } return out.sort((a, b) => b.d - a.d); }
function fire(t, st, tg) {
  const d = TWI[t.id], cx = t.c * T + 8, cy = t.r * T + 4, e = tg[0]; t.face = e.x < cx - 1 ? -1 : 1; t.kick = 0.14; t.cd = st.rate;
  if (d.kind === 'proj') { G.pr.push({ x: cx, y: cy - 2, e, id: t.id, sp: d.speed, dmg: st.dmg, splash: st.splash, poi: st.poison, l: t.l, x0: cx, y0: cy, tot: dist(cx, cy, e.x, e.y) }); if (t.id === 'hibou') K.sfx.tone(520, 0.1, { to: 340, vol: 0.06, type: 'triangle' }); else if (t.id === 'heri') K.sfx.tone(300, 0.07, { to: 600, vol: 0.05 }); else K.sfx.tone(900, 0.04, { vol: 0.04 }); }
  else if (d.kind === 'tongue') { hurt(e, st.dmg); e.slowV = Math.max(e.slowV, st.slow); e.slowT = 1.6; G.fx.push({ k: 'tongue', x: cx, y: cy, x2: e.x, y2: e.y, t: 0, life: 0.16 }); K.sfx.tone(700, 0.05, { to: 300, vol: 0.06, type: 'sine' }); }
  else if (d.kind === 'claw') { hurt(e, st.dmg * (Math.random() < 0.15 + 0.05 * t.l ? 2 : 1)); G.fx.push({ k: 'slash', x: e.x, y: e.y, t: 0, life: 0.2 }); K.sfx.noise(0.05, { f: 2500, vol: 0.05 }); }
  else if (d.kind === 'multi') { tg.slice(0, st.n).forEach(z => { hurt(z, st.dmg); G.fx.push({ k: 'spark', x: cx, y: cy, x2: z.x, y2: z.y, t: 0, life: 0.16 }); }); K.sfx.tone(1200, 0.05, { vol: 0.04 }); }
  else if (d.kind === 'jet') { hurt(e, st.dmg); e.push += st.knock; G.fx.push({ k: 'jet', x: cx, y: cy, x2: e.x, y2: e.y, t: 0, life: 0.25 }); K.sfx.noise(0.12, { f: 1600, vol: 0.05 }); }
}
function step(dt) {
  G.t += dt; const D = DIFFS[G.d]; if (K.parts.length > 260) K.parts.splice(0, K.parts.length - 200);
  for (const k of ['rain', 'wind']) { const s = G.sp[k]; if (s.cd > 0) s.cd -= dt; if (s.on > 0) s.on -= dt; }
  if (G.state === 'wave') { G.waveT += dt; while (G.spawn.length && G.spawn[0].t <= G.waveT) G.en.push(mkEn(G.spawn.shift().ty)); }
  /* ennemis */
  for (const t of G.towers) if (TWI[t.id].kind === 'aura') { const st = tstat(t), cx = t.c * T + 8, cy = t.r * T + 8; for (const e of G.en) if (!e.dead && dist(e.x, e.y, cx, cy) <= st.rng) e.aura = Math.max(e.aura, st.slow); }
  for (const e of G.en) {
    if (e.dead) { e.dead += dt * 4; continue; }
    if (e.slowT > 0) e.slowT -= dt; let sl = Math.max(e.slowT > 0 ? e.slowV : 0, e.aura, G.sp.rain.on > 0 ? 0.45 : 0); e.aura = 0; if (ENI[EN[e.ty].id].resist) sl *= 0.5;
    if (e.poiT > 0) { e.poiT -= dt; hurt(e, e.poi * dt, { pierce: 1 }); if (e.dead) continue; }
    if (G.sp.rain.on > 0) hurt(e, 1.2 * dt * (1 + G.wave * 0.1), { pierce: 1 });
    if (e.flash > 0) e.flash -= dt;
    if (e.push > 0) { const m = Math.min(e.push, 160 * dt); e.push -= m; e.d = Math.max(0, e.d - m); } else e.d += e.spd * (1 - clamp(sl, 0, 0.7)) * dt;
    const p = posAt(G.path, e.d); e.x = p[0]; e.y = p[1]; if (Math.abs(p[2]) > 0.1) e.dir = p[2] > 0 ? 1 : -1;
    if (e.d >= G.path.len) leak(e);
  }
  if (G.state === 'lost') return;
  /* tours */
  for (const t of G.towers) {
    const d = TWI[t.id], st = tstat(t); if (t.kick > 0) t.kick -= dt;
    if (d.kind === 'eco') { t.acc += dt; if (t.acc >= 4) { t.acc = 0; G.coins += st.inc; K.float('+' + st.inc, t.c * T + 8, t.r * T - 4 + MY, '#ffe36e'); K.sfx.tone(1500, 0.05, { vol: 0.03, type: 'sine' }); } continue; }
    if (d.kind === 'aura') continue;
    t.cd -= dt; if (t.cd > 0) continue; const tg = targets(t, st); if (tg.length) fire(t, st, tg);
  }
  /* projectiles */
  for (const p of G.pr) {
    let tx = p.e.x, ty = p.e.y; if (p.e.dead) { if (p.lx == null) { p.lx = tx; p.ly = ty; } tx = p.lx; ty = p.ly; } else { p.lx = tx; p.ly = ty; }
    const dx = tx - p.x, dy = ty - p.y, dd = Math.hypot(dx, dy), m = p.sp * dt;
    if (dd <= m + 2) { p.done = 1; if (p.splash) { for (const e of G.en) if (!e.dead && dist(e.x, e.y, tx, ty) <= p.splash) hurt(e, p.dmg * (e === p.e ? 1 : 0.7)); K.burst(tx, ty + MY, 10, { colors: p.id === 'tortue' ? ['#a8d878', '#fff'] : ['#ff9a80', '#fff0a0', '#e0553f'], speed: 36, up: 14, life: 0.4 }); G.fx.push({ k: 'ring', x: tx, y: ty, t: 0, life: 0.22, r: p.splash }); K.sfx.noise(0.08, { f: 700, vol: 0.06 }); }
      else if (!p.e.dead) { hurt(p.e, p.dmg); if (p.poi) { p.e.poi = p.poi; p.e.poiT = 3 + p.l; } K.burst(tx, ty + MY, 3, { colors: ['#fff', '#ffe36e'], speed: 20, life: 0.25 }); } }
    else { p.x += dx / dd * m; p.y += dy / dd * m; }
  }
  G.pr = G.pr.filter(p => !p.done);
  for (const f of G.fx) f.t += dt; G.fx = G.fx.filter(f => f.t < f.life);
  G.en = G.en.filter(e => e.dead < 1.2 || e.dead === 0);
  for (const dr of G.drops) { dr.t += dt; if (dr.t > dr.life) { G.coins += dr.v; dr.gone = 1; } } G.drops = G.drops.filter(d => !d.gone);
  if (G.shake > 0) G.shake -= dt; if (G.say) { G.say.t -= dt; if (G.say.t <= 0) G.say = null; } if (G.newPestT > 0) G.newPestT -= dt;
  if (G.state === 'wave' && !G.spawn.length && !G.en.some(e => !e.dead)) endWave();
  if (G.adCoin > 0 && 0) G.adCoin--;
}
function endWave() {
  G.state = 'build'; const b = 14 + G.wave * 2 + 4 * mlv('recolte'); G.coins += b; K.float(L('Récolte +', 'Harvest +') + b, 190, 120, '#ffe36e'); K.sfx.good(); G.en.length = 0;
  if (G.adCoin > 0) G.adCoin--; if (G.adSpell > 0) G.adSpell--; G.sp.rain.on = 0;
  if (G.wave >= WAVES) { endGame(true); return; }
  S.st.best = Math.max(S.st.best, G.wave); const tips = TIPS[G.wave]; if (tips) say(L(tips[0], tips[1]), 8);
  else if (G.wave % 10 === 9) say(L('Prépare-toi : le gros corbeau arrive à la prochaine vague !', 'Get ready: the Big Crow comes next wave!'), 7);
  else if (G.wave % 5 === 0) { const z = K.pick(CHAT)[0]; say(z, 5); };
  saveRun(); if (G.auto) startWave();
}
const CHAT = [['Que de beaux légumes, grâce à vous !'], ['Je prépare une tarte aux pommes pour vous.'], ['Les oiseaux chantent, bon signe.'], ['Un peu de pluie ne ferait pas de mal.'], ['Les hérissons sont mes meilleurs voisins.']];
const TIPS = {
  1: ['Bravo ! Les gardiens se vendent 70 pour cent de leur prix si tu changes d’avis.', 'Well done! Guardians resell for 70 percent if you change your mind.'],
  2: ['Touche un gardien posé pour l’améliorer : 3 niveaux, de plus en plus beaux.', 'Tap a placed guardian to upgrade it: 3 levels, each prettier.'],
  3: ['Les corbeaux volent ! Hibou, hérisson et écureuil les atteignent, pas le chat.', 'Crows fly! Owl, hedgehog and squirrel reach them, not the cat.'],
  4: ['La Pluie ralentit tout le monde et le Vent les repousse. C’est gratuit !', 'Rain slows everyone and Wind pushes them back. It is free!'],
  6: ['La poule pondeuse rapporte des pièces : pose-la tôt.', 'The hen lays coins: place her early.'],
  8: ['Les escargots sont blindés : privilégie les gros dégâts.', 'Snails are armored: favor heavy hitters.']
};
function cast(k) {
  const s = G.sp[k], cdm = (k === 'rain' ? 38 : 52) * Math.pow(0.85, mlv('arro'));
  if (s.cd <= 0) s.cd = cdm; else if (G.extra[k] > 0) G.extra[k]--; else { K.sfx.bad(); return; }
  S.st.spells++;
  if (k === 'rain') { s.on = 7 + 2 * mlv('nichoir'); K.sfx.splash(); K.sfx.ambient('rain'); setTimeout(() => G && K.sfx.ambient(MAPS[G.m].amb), (s.on + 1) * 1000); }
  else { const push = 70 + 20 * mlv('rafale'); for (const e of G.en) if (!e.dead) e.push += e.fly ? push * 1.4 : push; s.on = 1.2; K.sfx.whoosh(); K.sfx.noise(0.5, { f: 600, vol: 0.12 }); }
}
function endGame(win) {
  K.platform.gameplay(false); G.state = win ? 'won' : 'lost'; G.en.length = 0; G.menu = false; const key = G.m + '-' + G.d; let stars = 0, seeds;
  if (win) { stars = G.lives >= G.max * 0.9 ? 3 : G.lives >= G.max * 0.5 ? 2 : 1; S.stars[key] = Math.max(S.stars[key] || 0, stars); S.st.wins++; seeds = 8 + G.d * 4 + stars * 3; K.sfx.good(); }
  else { seeds = Math.floor(G.wave / 4); K.sfx.bad(); }
  S.seeds += seeds; S.run = null; G.res = { win, stars, seeds, at: K.t }; K.platform.score(G.wave * 100 + G.lives); save();
}
function giveBonusCoins() { for (let i = 0; i < 16; i++) G.drops.push({ x: 20 + Math.random() * 340, y: 20 + Math.random() * 190, t: -i * 0.12, v: 12 + G.wave * 2, life: 11 + i * 0.12 }); G.adCoin = 3; say(L('Quelle belle pluie de pièces ! Attrape-les !', 'What a lovely coin shower! Catch them!'), 5); }
/* ---------- rendu du monde ---------- */
let scr = 'title', scrAt = 0, dim = 0;
const go = s => { scr = s; scrAt = K.t; };
const ease = t => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
const ctx = () => K.ctx;
function tint(wave) { const t = wave / WAVES; if (t < 0.45) return null; if (t < 0.8) return 'rgba(255,190,90,' + (0.05 + (t - 0.45) * 0.2).toFixed(2) + ')'; return 'rgba(80,50,130,' + (0.1 + (t - 0.8) * 0.5).toFixed(2) + ')'; }
function drawVeg(m, ratio, hitT) {
  const mp = MP[m], er = mp.er, order = [SP.chou, SP.carotte, SP.tomate, SP.laitue, SP.chou, SP.tomate, SP.laitue, SP.carotte, SP.chou, SP.tomate], keep = Math.ceil(10 * ratio);
  for (let i = 0; i < 10; i++) { const col = i % 2, row = (i / 2) | 0, x = 22 * T + 2 + col * T, y = (er - 2) * T + 4 + row * T; const sway = Math.round(Math.sin(K.t * 2 + i) * 0.6); if (i < keep) K.draw(order[i], x + sway, y); else K.draw(SP.croque, x + 2, y + 3); }
}
function drawMamie(m, sc) { const er = MP[m].er, f = ((K.t * 1.5) | 0) % 2; const x = 22 * T + 8, y = (er - 3) * T - 2; K.shadow(x + 8, y + 24, 7, 2); K.draw(SP.mamie[f], x, y - 2); }
function drawTower(t, sc) {
  const d = TWI[t.id], x = t.c * T, y = t.r * T, ped = SP.ped[t.l - 1], fr = SP[t.id], idx = t.kick > 0 ? 1 : (((K.t * 1.6 + t.ph) | 0) % 2), img0 = fr[idx], img = t.face < 0 ? flipOf(img0) : img0;
  K.draw(ped, x + 8 - ped.width / 2, y + 17 - ped.height); let oy = t.kick > 0 ? -1 : 0; if (d.kind === 'eco' && t.acc > 3.6) oy = -2;
  K.draw(img, x + 8 - img.width / 2, y + 10 - img.height + oy);
  if (t.l >= 2) { const fl = SP.flag[t.l - 1]; K.draw(fl, x + 13, y - 4 + Math.round(Math.sin(K.t * 3 + t.ph))); }
  for (let i = 0; i < t.l; i++) { const c = ctx(); c.fillStyle = INK; c.fillRect(x + 8 - t.l * 2 - 1 + i * 4, y + 17, 4, 4); c.fillStyle = t.l === 3 ? '#ffe36e' : '#f2b630'; c.fillRect(x + 8 - t.l * 2 + i * 4, y + 18, 2, 2); }
  if (t.l === 3 && Math.random() < 0.02) K.burst(x + 8 + (Math.random() - 0.5) * 12, y + MY + Math.random() * 10, 1, { colors: ['#fff0a0'], speed: 6, g: -10, life: 0.6 });
  if (sc) { const st = tstat(t), c = ctx(), r = Math.round(st.rng); c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.arc(x + 8, y + 8, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1; c.beginPath(); c.arc(x + 8, y + 8, r, 0, 7); c.stroke(); }
}
function drawEnemy(e) {
  if (e.dead >= 1.2 || e.dead === 2) return; const d = EN[e.ty], fr = e.boss ? SP.boss : SP[d.id], f = fr[((K.t * (e.ty === 1 ? 7 : 5) + e.ph) | 0) % fr.length];
  let img = e.dir < 0 ? flipOf(f) : f; if (e.flash > 0) img = whiteOf(img);
  const lift = e.fly ? (e.boss ? 14 : 9) + Math.round(Math.sin(K.t * 4 + e.ph) * 1.5) : 0, c = ctx(), al = e.dead ? Math.max(0, 1 - e.dead) : 1;
  K.shadow(e.x, e.y + 4, e.boss ? 14 : (e.w / 2.4), e.boss ? 4 : 2, 0.25 * al);
  K.draw(img, e.x - img.width / 2, e.y + 5 - img.height - lift - (e.dead ? e.dead * 6 : 0), { alpha: al });
  if (!e.dead && (e.hp < e.mhp || e.boss)) { const w = e.boss ? 30 : 12, x = Math.round(e.x - w / 2), y = Math.round(e.y - img.height - lift + 1); c.fillStyle = INK; c.fillRect(x - 1, y - 1, w + 2, 4); c.fillStyle = '#7a2a2a'; c.fillRect(x, y, w, 2); c.fillStyle = e.hp / e.mhp > 0.5 ? '#7ad25a' : e.hp / e.mhp > 0.25 ? '#f2b630' : '#e0553f'; c.fillRect(x, y, Math.max(1, Math.round(w * clamp(e.hp / e.mhp, 0, 1))), 2); }
  if (!e.dead && (e.slowT > 0 || (G && G.sp && G.sp.rain.on > 0))) { c.fillStyle = '#9fd3e6'; c.fillRect(Math.round(e.x - 5 + Math.sin(K.t * 5) * 3), Math.round(e.y - lift - 6), 2, 2); }
}
function drawFx(f) {
  const c = ctx(), a = 1 - f.t / f.life;
  if (f.k === 'tongue') { c.strokeStyle = '#e4607a'; c.lineWidth = 2; c.beginPath(); c.moveTo(Math.round(f.x), Math.round(f.y)); c.lineTo(Math.round(f.x + (f.x2 - f.x) * Math.min(1, f.t * 12)), Math.round(f.y + (f.y2 - f.y) * Math.min(1, f.t * 12))); c.stroke(); c.fillStyle = '#ff9aaa'; c.fillRect(Math.round(f.x2) - 1, Math.round(f.y2) - 1, 3, 3); }
  else if (f.k === 'slash') { c.strokeStyle = 'rgba(255,255,255,' + a + ')'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(Math.round(f.x - 5 + i * 3), Math.round(f.y - 6)); c.lineTo(Math.round(f.x - 1 + i * 3), Math.round(f.y + 2)); c.stroke(); } }
  else if (f.k === 'spark') { c.strokeStyle = 'rgba(255,200,90,' + a + ')'; c.lineWidth = 1; c.beginPath(); c.moveTo(Math.round(f.x), Math.round(f.y)); c.lineTo(Math.round(f.x2), Math.round(f.y2)); c.stroke(); c.fillStyle = '#fff'; c.fillRect(Math.round(f.x2) - 1, Math.round(f.y2) - 1, 3, 3); }
  else if (f.k === 'jet') { c.fillStyle = '#9fd3e6'; for (let i = 0; i < 6; i++) { const u = (i / 6 + f.t * 3) % 1; c.fillRect(Math.round(f.x + (f.x2 - f.x) * u), Math.round(f.y + (f.y2 - f.y) * u + Math.sin(u * 9) * 2), 2, 2); } }
  else if (f.k === 'ring') { c.strokeStyle = 'rgba(255,255,255,' + a + ')'; c.lineWidth = 1; c.beginPath(); c.arc(Math.round(f.x), Math.round(f.y), Math.round(f.r * (0.4 + 0.6 * (1 - a))), 0, 7); c.stroke(); }
}
function drawProj(p) {
  const c = ctx(), x = Math.round(p.x), y = Math.round(p.y), lift = p.tot ? Math.round(Math.sin(Math.min(1, dist(p.x0, p.y0, p.x, p.y) / (p.tot || 1)) * 3.14) * (p.id === 'heri' || p.id === 'tortue' ? 12 : 3)) : 0;
  if (p.id === 'heri') K.draw(SP.pomme, x - 2, y - 2 - lift);
  else if (p.id === 'tortue') { c.fillStyle = INK; c.fillRect(x - 3, y - 3 - lift, 6, 6); c.fillStyle = '#6a9a4a'; c.fillRect(x - 2, y - 2 - lift, 4, 4); }
  else if (p.id === 'ecureuil') { c.fillStyle = INK; c.fillRect(x - 2, y - 2, 4, 3); c.fillStyle = '#c8905a'; c.fillRect(x - 1, y - 1, 2, 1); }
  else if (p.id === 'hibou') { c.fillStyle = '#e8d8b8'; c.fillRect(x - 3, y - 1, 6, 2); c.fillStyle = '#9a7350'; c.fillRect(x - 1, y - 1, 3, 1); }
  else if (p.id === 'abeille') { c.fillStyle = INK; c.fillRect(x - 2, y - 1, 4, 2); c.fillStyle = '#f2c230'; c.fillRect(x - 1, y - 1, 2, 1); }
  else if (p.id === 'renard') { c.fillStyle = '#ffe9b0'; c.fillRect(x - 3, y - 2, 6, 4); c.fillStyle = '#e3762e'; c.fillRect(x - 2, y - 1, 4, 2); }
  else { c.fillStyle = '#fff'; c.fillRect(x - 1, y - 1, 3, 3); }
}
const CLOUDS = [[0, 40, 12], [140, 120, 9], [260, 190, 11], [90, 150, 8]];
const BIRDS = [[0, 30, 22], [30, 70, 15]];
function drawMapBase(m, wave) {
  const c = ctx(), A = BGA[m]; K.draw(BG[m], 0, 0);
  for (const [x, y, ph] of A.sway) { const o = Math.round(Math.sin(K.t * 1.6 + ph) * 1.4); c.fillStyle = '#4f8f3f'; c.fillRect(x, y, 1, 2); c.fillRect(x + o, y - 2, 1, 2); c.fillStyle = '#a8dc78'; c.fillRect(x + 2, y, 1, 2); c.fillRect(x + 2 + o, y - 2, 1, 2); c.fillStyle = '#6fae4a'; c.fillRect(x - 2, y + 1, 1, 1); }
  if (A.pond) { const [px, py, pw, ph] = A.pond; c.fillStyle = 'rgba(210,240,255,.65)'; for (let i = 0; i < 16; i++) { const xx = px + 4 + Math.floor((i * 41 + K.t * (6 + i % 4 * 3)) % (pw - 12)), yy = py + 4 + Math.floor((i * 29) % (ph - 8)); c.fillRect(xx, yy, 3 + i % 3, 1); } }
}
function drawMapTop(m, wave, rain, fireflies) {
  const c = ctx();
  for (const [x0, y0, sp] of CLOUDS) { const x = ((x0 + K.t * sp * 0.6) % 520) - 70; c.globalAlpha = 0.07; c.fillStyle = '#10202a'; c.beginPath(); c.ellipse(Math.round(x), y0, 34, 14, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
  const tn = tint(wave); if (tn) { c.fillStyle = tn; c.fillRect(0, 0, MW, MH); }
  for (const [x0, y0, sp] of BIRDS) { const x = ((x0 + K.t * sp) % 600) - 100, y = y0 + Math.round(Math.sin(K.t * 0.8 + x0) * 6); K.draw(SP.bird[((K.t * 5) | 0) % 2], x, y); }
  if (wave > 28 || fireflies) for (let i = 0; i < 14; i++) { const x = (i * 71 + Math.sin(K.t * 0.6 + i) * 14 + 400) % MW, y = (i * 37 + Math.cos(K.t * 0.5 + i * 2) * 10 + 300) % MH; c.fillStyle = (K.t * 2 + i) % 3 < 2 ? '#fff6a0' : '#a8a050'; c.fillRect(Math.round(x), Math.round(y), 2, 2); }
  if (rain) { c.fillStyle = 'rgba(30,60,100,.16)'; c.fillRect(0, 0, MW, MH); c.fillStyle = 'rgba(190,225,255,.8)'; for (let i = 0; i < 70; i++) { const x = (i * 53 + K.t * 40) % MW, y = (i * 97 + K.t * 260 + (i % 5) * 30) % MH; c.fillRect(Math.round(x), Math.round(y), 1, 4); } }
  else for (let i = 0; i < 5; i++) { const x = (i * 97 + K.t * 14 + 40) % (MW + 20) - 10, y = (i * 61 + K.t * 9 + Math.sin(K.t + i) * 8) % MH; c.fillStyle = i % 2 ? '#f6a8c0' : '#fff6e0'; c.fillRect(Math.round(x), Math.round(y), 2, 1); }
}
/* boutons : zone tactile élargie à 24 px de haut sans changer le dessin */
function BTN(id, label, x, y, w, h, o) {
  const p = K.ptr, pad = h < 24 ? Math.ceil((24 - h) / 2) : 0, hot = pad && p.clicked && !(o && o.disabled) && K.hit(p.x, p.y, x, y - pad, w, h + pad * 2);
  const r = K.button(id, label, x, y, w, h, o); if (r) return true; if (hot && p.clicked) { p.clicked = false; K.sfx.click(); return true; } return false;
}
function MUTE(x, y) { const p = K.ptr; if (p.clicked && K.hit(p.x, p.y, x, y - 3, 26, 24) && !K.hit(p.x, p.y, x, y, 26, 18)) { p.clicked = false; K.sfx.setMuted(!K.sfx.isMuted()); } K.muteButton(x, y); }
/* ---------- UI de partie ---------- */
const tips = []; let hoverTip = null;
function banner(lines, h, icon) { const c = ctx(); K.panel(2, MY + 2, 380, lines.length * 13 + 9, { fill: '#fff6dc' }); let y = MY + 7; for (const l of lines) { K.text(l.t, 8 + (icon ? 18 : 0), y, { color: l.c || '#4a2e22' }); y += 13; } }
function statLine(t, st) { const d = TWI[t.id]; if (d.kind === 'eco') return L('Pièces / 4 s : ', 'Coins / 4 s: ') + st.inc; if (d.kind === 'aura') return L('Ralentit de ', 'Slows by ') + Math.round(st.slow * 100) + L(' pour cent', ' percent') + L(' - Portée ', ' - Range ') + Math.round(st.rng); return L('Dégâts ', 'Damage ') + Math.round(st.dmg) + L(' - Portée ', ' - Range ') + Math.round(st.rng) + L(' - Cadence ', ' - Rate ') + (1 / st.rate).toFixed(1); }
const big = n => { n = Math.floor(n); return n >= 1e9 ? Math.floor(n / 1e8) / 10 + 'G' : n >= 1e6 ? Math.floor(n / 1e5) / 10 + 'M' : n >= 1e5 ? Math.floor(n / 100) / 10 + 'k' : String(n); };
const seedTxt = (n, w) => { const a = big(n) + L(' graines', ' seeds'); return K.textW(a) <= w ? a : big(n); };
function coinTxt(n, x, y, col) { K.draw(SP.coin[0], x, y + 2); K.text(String(n), x + 12, y, { color: col || '#fff6e0', shadow: true }); }
function drawGameUI() {
  const c = ctx(), p = K.ptr;
  /* barre haute */
  c.fillStyle = INK; c.fillRect(0, 0, 480, 22); c.fillStyle = '#6b4228'; c.fillRect(0, 0, 480, 21); c.fillStyle = '#8a5a3a'; c.fillRect(0, 0, 480, 2);
  K.draw(SP.coin[((K.t * 6) | 0) % 4], 6, 6); K.text(big(G.coins), 20, 4, { color: '#ffe36e', shadow: true });
  K.draw(SP.heart, 68, 6); K.text(G.lives + '/' + G.max, 80, 4, { color: G.lives <= G.max * 0.3 ? '#ff9a80' : '#fff6e0', shadow: true });
  K.text(L('Vague ', 'Wave ') + G.wave + '/' + WAVES, 134, 4, { color: '#fff6e0', shadow: true });
  const left = G.en.filter(e => !e.dead).length + G.spawn.length; if (G.state === 'wave') K.text(L('Reste ', 'Left ') + left, 220, 4, { color: '#d8c8a8', shadow: true });
  if (BTN('auto', G.auto ? 'Auto ON' : 'Auto', 296, 2, 56, 18, { color: G.auto ? P.green : '#8a7a68', dark: G.auto ? P.greenD : '#5a4a3a' })) G.auto = !G.auto;
  if (BTN('spd', 'x' + G.speed, 356, 2, 34, 18, { color: P.blue, dark: '#3a7a98' })) G.speed = G.speed % 3 + 1;
  MUTE(394, 2);
  if (BTN('menu', L('Menu', 'Menu'), 424, 2, 54, 18, { color: P.red, dark: '#8a3a2a' })) { G.menu = true; G.popAt = K.t; }
  /* panneau droit */
  K.panel(384, 22, 96, 224, { border: P.woodD, fill: '#e8d0a0', lo: '#c8a870' });
  if (G.sel) drawInfo(); else drawPalette();
  /* barre basse */
  c.fillStyle = INK; c.fillRect(0, 246, 480, 24); c.fillStyle = '#6b4228'; c.fillRect(0, 247, 480, 23); c.fillStyle = '#8a5a3a'; c.fillRect(0, 247, 480, 2);
  spellBtn('rain', 3, L('Pluie', 'Rain'), SP.iPluie); spellBtn('wind', 78, L('Vent', 'Wind'), SP.iVent);
  const bt = G.adCoin > 0, bs = G.adSpell > 0;
  if (BTN('adc', '', 154, 249, 82, 19, { color: bt ? '#8a7a68' : '#7a5aa8', dark: bt ? '#5a4a3a' : '#4a3278', disabled: bt || G.state !== 'wave' && G.state !== 'build' })) { G.offer = 'coin'; G.popAt = K.t; }
  K.draw(SP.iPub, 158, 253); K.text(bt ? L('dans ', 'in ') + G.adCoin : L('Pièces', 'Coins'), 174, 251, { color: '#fff', shadow: true }); if (!bt) K.draw(SP.iPiece, 218, 253);
  if (BTN('ads', '', 240, 249, 82, 19, { color: bs ? '#8a7a68' : '#7a5aa8', dark: bs ? '#5a4a3a' : '#4a3278', disabled: bs })) { G.offer = 'spell'; G.popAt = K.t; }
  K.draw(SP.iPub, 244, 253); K.text(bs ? L('dans ', 'in ') + G.adSpell : L('Sorts+', 'Spells+'), 260, 251, { color: '#fff', shadow: true }); if (!bs) K.draw(SP.iPluie, 304, 252);
  const can = G.state === 'build';
  if (BTN('next', can ? L('Vague ', 'Wave ') + (G.wave + 1) + ' >' : L('Vague en cours', 'Wave running'), 340, 249, 138, 19, { disabled: !can, color: P.green })) startWave();
  if (hover('adc', 154, 249, 82, 19)) hoverTip = [L('Pub : vague bonus de pièces', 'Ad: bonus coin wave'), L('16 pièces à attraper sur le terrain.', '16 coins to catch on the field.')];
  if (hover('ads', 240, 249, 82, 19)) hoverTip = [L('Pub : sort gratuit en plus', 'Ad: extra free spell'), L('+1 Pluie et +1 Vent, sans attendre.', '+1 Rain and +1 Wind, no waiting.')];
}
const hover = (id, x, y, w, h) => K.hit(K.ptr.x, K.ptr.y, x, y, w, h);
function spellBtn(k, x, label, ic) {
  const s = G.sp[k], cdMax = (k === 'rain' ? 38 : 52) * Math.pow(0.85, mlv('arro')), ready = s.cd <= 0, ex = G.extra[k], c = ctx(), usable = ready || ex > 0;
  const on = BTN('sp' + k, '', x, 249, 72, 19, { color: usable ? '#4a9ac8' : '#7d7a8a', dark: usable ? '#2f6a90' : '#555062', disabled: !usable });
  K.draw(ic, x + 4, 252); if (ready) K.text(label, x + 22, 251, { color: '#fff', shadow: true }); else K.text(ex > 0 ? '+' + Math.min(ex, 9) + ' ' + Math.ceil(s.cd) : String(Math.ceil(s.cd)), x + 22, 251, { color: '#ffe36e', shadow: true });
  if (!ready) { const w = Math.round(68 * (1 - s.cd / cdMax)); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + 2, 266, w, 2); }
  if (ready && ex > 0) K.text('+' + Math.min(ex, 9), x + 56, 251, { color: '#ffe36e', shadow: true });
  if (on) cast(k);
}
function drawPalette() {
  const c = ctx(), p = K.ptr; K.text(L('Gardiens', 'Guardians'), 432, 26, { align: 'c', color: '#5a3a26' });
  TW.forEach((d, i) => {
    const col = i % 2, row = (i / 2) | 0, x = 386 + col * 47, y = 38 + row * 34, w = 45, h = 33, open = twOpen(d), afford = G.coins >= d.cost, selected = G.place === d.id, over = K.hit(p.x, p.y, x, y, w, h);
    c.fillStyle = INK; c.fillRect(x, y, w, h); c.fillStyle = selected ? '#f2b630' : open ? (over ? '#fff6dc' : '#fff1d0') : '#a89a86'; c.fillRect(x + 1, y + 1, w - 2, h - 2); c.fillStyle = selected ? '#fff0a0' : open ? '#ecd8aa' : '#8a7c68'; c.fillRect(x + 1, y + h - 8, w - 2, 7);
    const fr = SP[d.id][0]; K.draw(fr, x + w / 2 - fr.width / 2, y + 2 + 16 - fr.height + 1, { alpha: open ? 1 : 0.45 });
    if (open) { K.draw(SP.coin[0], x + 8, y + 21); K.text(String(d.cost), x + 20, y + 19, { color: afford ? '#4a2e22' : '#c0392b' }); }
    else { K.draw(SP.lock, x + 4, y + 19); K.draw(SP.starOn, x + 24, y + 20); K.text(String(d.need), x + 33, y + 19, { color: '#fff6e0', shadow: true }); }
    if (over && open) hoverTip = [L(d.n[0], d.n[1]) + ' - ' + d.cost, L(d.d[0], d.d[1])];
    if (over && !open) hoverTip = [L(d.n[0], d.n[1]), L('Verrouillé : ', 'Locked: ') + d.need + L(' étoiles à gagner.', ' stars to earn.')];
    if (over && p.clicked) { p.clicked = false; if (open) { G.place = G.place === d.id ? null : d.id; G.sel = null; K.sfx.click(); } else K.sfx.bad(); }
  });
}
function drawInfo() {
  const t = G.sel, d = TWI[t.id], st = tstat(t), c = ctx(), x0 = 388;
  K.para(L(d.n[0], d.n[1]), 432, 26, 88, { align: 'c', color: '#5a3a26', lh: 12 }) ; const nl = K.textLines(L(d.n[0], d.n[1]), 88).length;
  const ox = 390, oy = 28 + nl * 12;
  K.text(L('Niveau ', 'Level ') + t.l + '/3', 432, oy, { align: 'c', color: '#a8681a' });
  const ped = SP.ped[t.l - 1], img = SP[t.id][((K.t * 1.6) | 0) % 2];
  K.draw(ped, 432 - ped.width, oy + 36, { sx: 2, sy: 2 }); K.draw(img, 432 - img.width, oy + 28 - img.height * 2 + 16, { sx: 2, sy: 2 });
  let y = oy + 62; const lines = [];
  if (d.kind === 'eco') lines.push([L('Pièces', 'Coins'), '+' + st.inc]); else if (d.kind === 'aura') lines.push([L('Frousse', 'Fright'), Math.round(st.slow * 100) + ' %']); else lines.push([L('Dégâts', 'Damage'), Math.round(st.dmg)]);
  if (d.kind !== 'eco') lines.push([L('Portée', 'Range'), Math.round(st.rng)]); if (st.rate && d.kind !== 'aura' && d.kind !== 'eco') lines.push([L('Tirs/s', 'Shots/s'), (1 / st.rate).toFixed(1)]);
  if (d.kind === 'multi') lines.push([L('Cibles', 'Targets'), st.n]); if (st.poison) lines.push([L('Poison', 'Poison'), Math.round(st.poison)]); if (st.splash) lines.push([L('Zone', 'Area'), Math.round(st.splash)]);
  if (d.kind === 'tongue') lines.push([L('Lenteur', 'Slow'), Math.round(st.slow * 100)]); if (d.kind === 'jet') lines.push([L('Recul', 'Push'), Math.round(st.knock)]);
  for (const [a, b] of lines.slice(0, 3)) { K.text(a, ox, y, { color: '#5a3a26' }); K.text(String(b), 474, y, { align: 'r', color: '#2b1a1a' }); y += 14; }
  K.text(d.air ? L('Sol et ciel', 'Ground + air') : L('Au sol', 'Ground'), 432, y, { align: 'c', color: '#3f7a35' });
  const uc = upCost(t);
  if (BTN('up', t.l >= 3 ? L('Niveau max', 'Max level') : L('Améliorer ', 'Upgrade ') + uc, 388, 174, 88, 22, { disabled: t.l >= 3 || G.coins < uc, color: P.green })) upgrade(t);
  if (t.l < 3 && hover('up', 388, 174, 88, 22)) { const t2 = { id: t.id, l: t.l + 1 }, s2 = tstat(t2); hoverTip = [L('Niveau ', 'Level ') + t2.l + ' : ' + L(d.n[0], d.n[1]), statLine(t2, s2)]; }
  if (BTN('sell', L('Vendre ', 'Sell ') + sellVal(t), 388, 199, 88, 20, { color: P.red, dark: '#8a3a2a' })) sell(t);
  if (BTN('close', L('Fermer', 'Close'), 388, 222, 88, 20, { color: '#8a7a68', dark: '#5a4a3a' })) G.sel = null;
}
function popup(w, h) { const k = ease((K.t - (G.popAt || 0)) / 0.25), c = ctx(); c.fillStyle = 'rgba(20,12,24,' + (0.55 * k) + ')'; c.fillRect(0, 0, 480, 270); const x = (480 - w) / 2 | 0, y = ((270 - h) / 2 + (1 - k) * 24) | 0; K.panel(x, y, w, h); return [x, y]; }
function gameOverlays() {
  const c = ctx();
  if (G.res) { const [x, y] = popup(260, 176), r = G.res, win = r.win; { const tt = win ? L('Potager sauvé !', 'Garden saved!') : L('Le potager est grignoté…', 'The garden got nibbled…'); K.text(tt, 240, y + 10, { align: 'c', size: K.textW(tt, 24) > 244 ? 16 : 24, color: win ? '#3f7a35' : '#a8402a' }); }
    K.draw(SP.portrait, x + 12, y + 44, { sx: 2, sy: 2 }); K.para(win ? L('Merci, mes petits gardiens ! Quelle belle récolte.', 'Thank you, little guardians! What a harvest.') : L('Ce n’est pas grave, on replante demain !', 'No worries, we replant tomorrow!'), x + 54, y + 44, 190, { color: '#4a2e22', lh: 14 });
    if (win) for (let i = 0; i < 3; i++) { const k = ease((K.t - r.at - 0.4 - i * 0.35) / 0.3); if (k > 0) K.draw(i < r.stars ? SP.starOn : SP.starOff, 240 - 44 + i * 30, y + 86 - (1 - k) * 20, { sx: 3.5 * k > 3 ? 3 : 3, sy: 3 }); if (k > 0 && k < 0.1 && i < r.stars) K.sfx.pop(); }
    else K.text(L('Vague atteinte : ', 'Wave reached: ') + G.wave, 240, y + 88, { align: 'c', color: '#4a2e22' });
    K.draw(SP.seed, 180, y + 120); K.text('+' + r.seeds + L(' graines', ' seeds'), 192, y + 118, { color: '#6b4a1a' });
    if (BTN('cont', L('Continuer', 'Continue'), x + 14, y + 142, 108, 24)) { K.platform.gameplay(false); K.ads.interstitial().then(() => { G = null; go('maps'); }); K.sfx.ambient('birds'); }
    if (BTN('again', L('Rejouer', 'Replay'), x + 138, y + 142, 108, 24, { color: P.blue, dark: '#3a7a98' })) { const m = G.m, d = G.d; K.platform.gameplay(false); K.ads.interstitial().then(() => newGame(m, d, false)); }
    return true; }
  if (G.offer) { const [x, y] = popup(280, 130), o = G.offer; K.text(o === 'coin' ? L('Vague bonus de pièces', 'Bonus coin wave') : L('Sort gratuit en plus', 'Extra free spell'), 240, y + 10, { align: 'c', size: 16, color: '#4a2e22', bold: true });
    K.para(o === 'coin' ? L('Regarde une courte pub : 16 pièces tombent sur le terrain, attrape-les !', 'Watch a short ad: 16 coins fall on the field, catch them!') : L('Regarde une courte pub : +1 Pluie et +1 Vent utilisables tout de suite.', 'Watch a short ad: +1 Rain and +1 Wind ready to use now.'), x + 14, y + 34, 252, { color: '#4a2e22', lh: 14 });
    if (BTN('watch', L('Regarder la pub', 'Watch ad'), x + 14, y + 88, 130, 26, { color: '#7a5aa8', dark: '#4a3278' })) { G.offer = null; K.ads.rewarded(o === 'coin' ? 'coins' : 'spell').then(ok => { if (!G) return; if (ok) { if (o === 'coin') giveBonusCoins(); else { G.extra.rain++; G.extra.wind++; G.adSpell = 5; K.float(L('+1 Pluie +1 Vent', '+1 Rain +1 Wind'), 190, 110, '#9fd3e6'); K.sfx.good(); } } }); }
    if (BTN('no', L('Non merci', 'No thanks'), x + 156, y + 88, 110, 26, { color: '#8a7a68', dark: '#5a4a3a' })) G.offer = null; return true; }
  if (G.menu) { const [x, y] = popup(210, 150); K.text(L('Pause', 'Pause'), 240, y + 10, { align: 'c', size: 24, color: '#4a2e22' });
    if (BTN('res', L('Reprendre', 'Resume'), x + 25, y + 46, 160, 26)) G.menu = false;
    if (BTN('quit', G.wave > 0 && G.state === 'build' ? L('Sauver et quitter', 'Save and quit') : L('Quitter le niveau', 'Leave level'), x + 25, y + 80, 160, 26, { color: P.red, dark: '#8a3a2a' })) { if (G.state === 'build') saveRun(); K.platform.gameplay(false); G = null; go('maps'); K.sfx.ambient('birds'); return true; }
    K.text(L('Sauvé à chaque vague.', 'Progress saves every wave.'), 240, y + 118, { align: 'c', color: '#7a5a3a' }); return true; }
  return false;
}
function gameFrame() {
  const c = ctx(), p = K.ptr; hoverTip = null;
  const shk = G.shake > 0 ? Math.round(Math.sin(K.t * 60) * 1.5) : 0;
  c.save(); c.translate(shk, MY); c.beginPath(); c.rect(0, 0, MW, MH); c.clip();
  drawMapBase(G.m, G.wave); drawVeg(G.m, G.lives / G.max); drawMamie(G.m);
  const mx = p.x, my = p.y - MY, hs = G.slots.map(s => [dist(mx, my, s.c * T + 8, s.r * T + 8), s]).filter(a => a[0] <= 13).sort((a, b) => a[0] - b[0]).map(a => a[1])[0];
  if (G.place) for (const s of G.slots) if (!s.t) { const pulse = Math.round(Math.sin(K.t * 5 + s.c) * 1); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(s.c * T + 1, s.r * T + 1, 14, 14); c.strokeStyle = s === hs ? '#fff6a0' : 'rgba(255,246,160,.75)'; c.lineWidth = 1; c.strokeRect(s.c * T + 0.5, s.r * T + 0.5 + pulse * 0, 15, 15); K.draw(SP.slot[((K.t * 3) | 0) % 2], s.c * T, s.r * T - (s === hs ? 1 : 0), { alpha: 0.9 }); }
  const items = []; for (const t of G.towers) items.push([t.r * T + 16, 0, t]); for (const e of G.en) items.push([e.y + 6, 1, e]);
  items.sort((a, b) => a[0] - b[0]); for (const [, k, o] of items) k ? drawEnemy(o) : drawTower(o, o === G.sel);
  if (G.place && hs && !hs.t) { const d = TWI[G.place], st = tstat({ id: d.id, l: 1 }); c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.arc(hs.c * T + 8, hs.r * T + 8, Math.round(st.rng), 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(hs.c * T + 8, hs.r * T + 8, Math.round(st.rng), 0, 7); c.stroke(); K.draw(SP[d.id][0], hs.c * T + 8 - SP[d.id][0].width / 2, hs.r * T + 10 - SP[d.id][0].height, { alpha: 0.8 }); }
  for (const f of G.fx) drawFx(f); for (const pr of G.pr) drawProj(pr);
  if (G.sp.wind.on > 0) { c.fillStyle = 'rgba(235,248,255,.85)'; for (let i = 0; i < 22; i++) { const x = ((i * 67 + (1.2 - G.sp.wind.on) * 500) % 440) - 30, y = (i * 41) % MH; c.fillRect(Math.round(x), y, 14 + i % 3 * 6, 1); } }
  drawMapTop(G.m, G.wave, G.sp.rain.on > 0);
  for (const d of G.drops) if (d.t >= 0) { const a = d.life - d.t < 2 ? ((K.t * 8 | 0) % 2 ? 0.4 : 1) : 1; K.draw(SP.coin[((K.t * 8 + d.x) | 0) % 4], d.x - 5, d.y - 5 + Math.round(Math.sin(K.t * 3 + d.x) * 2), { alpha: a }); }
  c.restore();
  /* clics sur le terrain (après l'UI) */
  const ovl = G.res || G.offer || G.menu, cl0 = p.clicked; if (ovl) p.clicked = false; drawGameUI(); if (ovl) p.clicked = cl0;
  if (ovl) { gameOverlays(); return; }
  if (G.newPestT > 0 && G.newPest) { const nt = L('Nouveau dans le carnet : ', 'New in the notebook: ') + L(G.newPest.n[0], G.newPest.n[1]), nw = Math.min(370, Math.ceil(K.textW(nt)) + 20); K.panel(192 - (nw >> 1), 120, nw, 22, { fill: '#e8f6d8' }); K.text(nt, 192, 124, { align: 'c', color: '#2f5a28' }); }
  /* infobulle / bulle de mamie */
  if (hoverTip) banner([{ t: hoverTip[0], c: '#a8402a' }].concat(K.textLines(hoverTip[1], 350).map(l => ({ t: l }))), 13 + 13 * K.textLines(hoverTip[1], 350).length - 13 + 4);
  else if (G.place) { const d = TWI[G.place]; banner([{ t: L('Pose : ', 'Place: ') + L(d.n[0], d.n[1]) + L(' - touche une terre brune.', ' - tap a brown spot.'), c: '#a8402a' }], 8); }
  else if (G.sel) { const st = tstat(G.sel); banner([{ t: statLine(G.sel, st), c: '#4a2e22' }], 8); }
  else if (G.say) { const lines = K.textLines(G.say.txt, 322), h = lines.length * 14 + 2, k = ease((K.t - G.say.at) / 0.2); K.panel(2, MY + 2 - (1 - k) * 30 | 0, 380, h + 8, { fill: '#fff6dc' }); K.draw(SP.portrait, 6, MY + 4 - (1 - k) * 30 | 0); lines.forEach((l, i) => K.text(l, 30, MY + 7 + i * 14 - (1 - k) * 30 | 0, { color: '#4a2e22' })); }
  /* entrées terrain */
  if (p.clicked && p.x < MW && p.y >= MY && p.y < MY + MH) {
    p.clicked = false; let got = false;
    for (const d of G.drops) if (d.t >= 0 && dist(d.x, d.y, mx, my) < 14) { G.coins += d.v; d.gone = 1; K.float('+' + d.v, d.x, d.y + MY - 6, '#ffe36e'); K.sfx.coin(); K.burst(d.x, d.y + MY, 5, { colors: ['#ffe36e', '#fff'], speed: 30 }); got = true; break; }
    if (!got) { if (hs && hs.t) { G.sel = hs.t; G.place = null; K.sfx.click(); } else if (hs && G.place) placeTower(G.place, hs); else if (hs) { K.float(L('Choisis un gardien', 'Pick a guardian'), clamp(hs.c * T + 8, 56, MW - 56), hs.r * T + MY - 6, '#fff6e0'); K.sfx.click(); } else { G.sel = null; G.place = null; } }
    G.drops = G.drops.filter(d => !d.gone);
  }
  /* clavier */
  for (let i = 0; i < 12; i++) if (K.keyPressed['Digit' + ((i + 1) % 10)] && i < 10 && twOpen(TW[i])) { G.place = TW[i].id; G.sel = null; }
  if (K.keyPressed.Space && G.state === 'build') startWave(); if (K.keyPressed.Escape) { G.place = null; G.sel = null; } if (K.keyPressed.KeyU && G.sel) upgrade(G.sel); if (K.keyPressed.KeyQ) cast('rain'); if (K.keyPressed.KeyW) cast('wind');
}
/* ---------- écrans ---------- */
let TBG = null, demo = null, selMap = 0, selDiff = 1, selTw = 0, selPest = 0, selMeta = 0, selQ = 0, confirmReset = false, toast = null;
function genTitleBg() {
  K.seed(77); TBG = K.canvas(480, 270, x => {
    for (let r = 0; r < 17; r++) for (let c = 0; c < 30; c++) { rect(x, 0, c * T, r * T, T, T, MAPS[0].g[(rnd() * 3) | 0]); for (let i = 0; i < 8; i++) rect(x, 0, c * T + (rnd() * 16 | 0), r * T + (rnd() * 16 | 0), 1, 1, rnd() < 0.5 ? '#a0d070' : '#5a9a45'); if (rnd() < 0.12) x.drawImage(DEC.flowers[(rnd() * 5) | 0], c * T + 4, r * T + 4); }
    for (let c = 0; c < 4; c++) { rect(x, 0, c * T, 23 + 2 * T, T, T, '#cfa66e'); for (let i = 0; i < 10; i++) rect(x, 0, c * T + (rnd() * 16 | 0), 23 + 2 * T + (rnd() * 16 | 0), 1, 1, '#b88c58'); }
    x.drawImage(BG[0], 48, 23);
    for (const [cx, cy] of [[4, 8], [2, 13], [27, 3], [28, 12], [25, 15], [1, 4]]) x.drawImage(cx % 2 ? DEC.tree : DEC.apple, cx * T - 8, cy * T - 16);
  });
}
function initDemo() { demo = { en: [], t: 0, towers: [] }; const sl = MP[0].slots; [0, 3, 5, 8, 10, 13].forEach((i, k) => { const s = sl[i % sl.length]; demo.towers.push({ id: ['heri', 'hibou', 'chat', 'ecureuil', 'epou', 'abeille'][k], l: 1 + (k % 3), c: s.c, r: s.r, kick: 0, face: 1, ph: k, acc: 0 }); }); }
function demoStep(dt) { if (!demo) return; demo.t += dt; if (demo.t > 2.2) { demo.t = 0; demo.en.push({ d: 0, ty: (Math.random() * 4) | 0, ph: Math.random() * 6, x: 0, y: 0, dir: 1, hp: 1, mhp: 1, fly: 0, w: 14, flash: 0, dead: 0, slowT: 0, spd: 26 }); }
  for (const e of demo.en) { e.d += (e.ty === 2 ? 36 : 24) * dt; const p = posAt(MP[0].path, e.d); e.x = p[0]; e.y = p[1]; if (Math.abs(p[2]) > 0.1) e.dir = p[2] > 0 ? 1 : -1; e.ty === 3 ? e.fly = 1 : 0; } demo.en = demo.en.filter(e => e.d < MP[0].path.len); for (const t of demo.towers) { t.kick -= dt; if (t.kick <= 0 && Math.random() < 0.02) t.kick = 0.14; } }
const DEMOSP = ['limace', 'chenille', 'mulot', 'corbeau'];
function drawTitleScene() {
  const c = ctx(); if (!TBG) genTitleBg(); if (!demo) initDemo();
  K.draw(TBG, 0, 0); c.save(); c.translate(48, 23); const A = BGA[0];
  for (const [x, y, ph] of A.sway) { const o = Math.round(Math.sin(K.t * 1.6 + ph) * 1.4); c.fillStyle = '#4f8f3f'; c.fillRect(x, y, 1, 2); c.fillRect(x + o, y - 2, 1, 2); c.fillStyle = '#a8dc78'; c.fillRect(x + 2, y, 1, 2); }
  drawVeg(0, 1); drawMamie(0);
  const items = []; for (const t of demo.towers) items.push([t.r * T + 16, 0, t]); for (const e of demo.en) items.push([e.y + 6, 1, e]); items.sort((a, b) => a[0] - b[0]);
  for (const [, k, o] of items) { if (k) { const f = SP[DEMOSP[o.ty]], fr = f[((K.t * 6 + o.ph) | 0) % f.length], img = o.dir < 0 ? flipOf(fr) : fr, lift = o.fly ? 9 : 0; K.shadow(o.x, o.y + 4, 6, 2, 0.25); K.draw(img, o.x - img.width / 2, o.y + 5 - img.height - lift); } else drawTower(o, false); }
  drawMapTop(0, 0, false); c.restore();
  c.fillStyle = 'rgba(255,230,160,.08)'; c.fillRect(0, 0, 480, 270);
}
function sign(txt, x, y, w) { K.panel(x, y, w, 20, { border: P.woodD, fill: '#8a5a3a', hi: 'rgba(255,255,255,.2)', lo: '#6b4228' }); K.text(txt, x + w / 2, y + 2, { align: 'c', color: '#fff6dc', shadow: true }); }
function frame(title, o) {
  const k = ease((K.t - scrAt) / 0.25), c = ctx(); drawTitleScene(); c.fillStyle = 'rgba(30,20,30,.5)'; c.fillRect(0, 0, 480, 270); const oy = Math.round((1 - k) * 22);
  K.panel(10, 6 + oy, 460, 258, { fill: '#fff1d0' }); K.text(title, 240, o && o.big ? 12 + oy : 10 + oy, { align: 'c', size: o && o.big ? 24 : 16, color: '#5a3a26' });
  if (BTN('back', L('Retour', 'Back'), 18, 236 + oy, 70, 22, { color: '#8a7a68', dark: '#5a4a3a' })) go(o && o.back || 'title');
  MUTE(440, 10 + oy); return oy;
}
function titleScreen() {
  const c = ctx(); drawTitleScene(); const bobv = Math.round(Math.sin(K.t * 2) * 1.5);
  K.panel(96, 8, 288, 74, { border: P.woodD, fill: '#8a5a3a', hi: 'rgba(255,255,255,.22)', lo: '#6b4228' });
  K.text(L('Les Hérissons', 'The Hedgehog'), 240, 12, { align: 'c', size: 32, color: '#fff1d0', outline: INK }); K.text(L('Gardiens', 'Guardians'), 240, 42, { align: 'c', size: 32, color: '#ffd45a', outline: INK });
  const h = SP.heri[((K.t * 2) | 0) % 2]; K.draw(h, 44, 30 + bobv, { sx: 3, sy: 3 }); K.draw(flipOf(SP.heri[((K.t * 2 + 1) | 0) % 2]), 388, 30 - bobv, { sx: 3, sy: 3 });
  K.draw(SP.bird[((K.t * 4) | 0) % 2], 70 + (K.t * 20) % 100, 90 + Math.sin(K.t) * 5);
  K.panel(150, 104, 180, 150, { fill: '#fff1d0' });
  if (BTN('play', L('Jouer', 'Play'), 170, 112, 140, 30)) { go('maps'); K.sfx.ambient('birds'); }
  if (BTN('t1', L('Gardiens', 'Guardians'), 160, 150, 78, 22, { color: P.blue, dark: '#3a7a98' })) go('gardiens');
  if (BTN('t2', L('Jardin', 'Garden'), 242, 150, 78, 22, { color: '#d98a2a', dark: '#9a5a1a' })) go('jardin');
  if (BTN('t3', L('Carnet', 'Notebook'), 160, 176, 78, 22, { color: '#8a6aa8', dark: '#5a4278' })) go('carnet');
  const claimable = Object.keys(S.claimed).length < QUESTS.length && QUESTS.some(q => !S.claimed[q.id] && q.f() >= q.g);
  if (BTN('t4', L('Objectifs', 'Goals') + (claimable ? ' !' : ''), 242, 176, 78, 22, { color: claimable ? P.gold : P.green, dark: claimable ? '#b8881a' : P.greenD })) go('quests');
  const today = new Date().toISOString().slice(0, 10), can = S.daily !== today;
  if (BTN('gift', can ? L('Cadeau du jour', 'Daily gift') : L('Revenez demain', 'Come back tomorrow'), 160, 204, 160, 22, { disabled: !can, color: P.gold, dark: '#b8881a' })) { S.daily = today; S.seeds += 6; S.giftSp = 1; K.sfx.good(); toast = { t: 3, s: L('+6 graines et un sort gratuit !', '+6 seeds and a free spell!') }; save(); }
  K.draw(SP.seed, 168, 232); K.text(seedTxt(S.seeds, 70), 182, 230, { color: '#6b4a1a' }); K.draw(SP.starOn, 262, 230); K.text(totalStars() + '/36', 274, 230, { color: '#6b4a1a' });
  if (BTN('reset', confirmReset ? L('Sûr ? Oui', 'Sure? Yes') : L('Effacer', 'Reset'), 6, 246, 74, 18, { color: confirmReset ? P.red : '#8a7a68', dark: confirmReset ? '#8a3a2a' : '#5a4a3a' })) { if (confirmReset) { S = defSave(); save(); confirmReset = false; toast = { t: 2.5, s: L('Sauvegarde effacée.', 'Save erased.') }; } else confirmReset = true; }
  if (confirmReset && K.ptr.clicked && !K.hit(K.ptr.x, K.ptr.y, 6, 246, 74, 18)) confirmReset = false;
  MUTE(450, 4);
  if (toast) { toast.t -= K.dt; K.panel(90, 232, 300, 22, { fill: '#e8f6d8' }); K.text(toast.s, 240, 236, { align: 'c', color: '#2f5a28' }); if (toast.t <= 0) toast = null; }
}
function starRow(n, x, y, sc) { for (let i = 0; i < 3; i++) K.draw(i < n ? SP.starOn : SP.starOff, x + i * (7 * sc + 2), y, { sx: sc, sy: sc }); }
function mapsScreen() {
  const oy = frame(L('Choisis ton jardin', 'Choose your garden'), { big: 1 }), c = ctx();
  MAPS.forEach((M, i) => { const x = 20 + i * 111, y = 40 + oy, open = mapOpen(i), sel = selMap === i; K.panel(x, y, 105, 124, { border: sel ? '#d9a21a' : P.woodD, fill: sel ? '#fff8dc' : '#f3e0b4' });
    c.save(); c.beginPath(); c.rect(x + 4, y + 4, 97, 56, 0); c.clip(); c.drawImage(BG[i], 0, 0, 384, 224, x + 4, y + 4, 97, 56); c.restore();
    if (!open) { c.fillStyle = 'rgba(30,20,30,.6)'; c.fillRect(x + 4, y + 4, 97, 56); K.draw(SP.lock, x + 46, y + 22, { sx: 2, sy: 2 }); }
    K.para(L(M.n[0], M.n[1]), x + 8, y + 62, 92, { color: '#4a2e22', lh: 14 }); const best = S.stars[i + '-' + selDiff] || 0; starRow(best, x + 22, y + 100, 2);
    if (K.ptr.clicked && K.hit(K.ptr.x, K.ptr.y, x, y, 105, 124)) { K.ptr.clicked = false; if (open) { selMap = i; K.sfx.click(); } else { K.sfx.bad(); toast = { t: 2.5, s: L('Termine la carte précédente pour l’ouvrir.', 'Finish the previous map to open it.') }; } } });
  DIFFS.forEach((D, i) => { if (BTN('d' + i, L(D.n[0], D.n[1]), 20 + i * 148, 172 + oy, 142, 22, { color: selDiff === i ? ['#6fae4a', '#d98a2a', '#c9473a'][i] : '#a89a86', dark: selDiff === i ? ['#3f7a35', '#9a5a1a', '#8a2a1a'][i] : '#7d7062' })) selDiff = i; });
  const D = DIFFS[selDiff]; K.text(L('Vies ', 'Lives ') + (D.lives + 2 * mlv('porte')) + L('   Pièces au départ ', '   Start coins ') + (D.start + 40 * mlv('sac')) + L('   Nuisibles x', '   Pests x') + D.hp, 240, 197 + oy, { align: 'c', color: '#5a3a26' });
  const run = S.run && S.run.m === selMap && S.run.d === selDiff;
  K.text(L('Étoiles : ', 'Stars: ') + (S.stars[selMap + '-' + selDiff] || 0) + '/3', 24, 216 + oy, { color: '#6b4a1a' }); K.panel(206, 212 + oy, 254, 20, { fill: '#e8f0d0' }); K.text(L('Bientôt : de nouveaux jardins !', 'Coming soon: new gardens!'), 333, 215 + oy, { align: 'c', color: '#3f6a35' });
  if (BTN('go', L('Nouvelle partie', 'New game'), 150 + (run ? 0 : 20), 236 + oy, run ? 112 : 130, 24, { disabled: !mapOpen(selMap) })) { S.run = run ? null : S.run; newGame(selMap, selDiff, false); }
  if (run && BTN('cont', L('Reprendre v.', 'Resume w.') + S.run.wave, 268, 236 + oy, 110, 24, { color: P.blue, dark: '#3a7a98' })) newGame(selMap, selDiff, true);
  if (toast) { toast.t -= K.dt; K.panel(60, 100, 360, 24, { fill: '#ffe8d8' }); K.text(toast.s, 240, 105, { align: 'c', color: '#a8402a' }); if (toast.t <= 0) toast = null; }
}
function miniTower(id, l, x, y, sc) { const ped = SP.ped[l - 1], img = SP[id][0]; K.draw(ped, x - ped.width * sc / 2, y - ped.height * sc + 2 * sc, { sx: sc, sy: sc }); K.draw(img, x - img.width * sc / 2, y - ped.height * sc + 6 * sc - img.height * sc, { sx: sc, sy: sc }); if (l > 1) K.draw(SP.flag[l - 1], x + 8 * sc - sc * 2, y - 24 * sc, { sx: sc, sy: sc }); }
function gardiensScreen() {
  const oy = frame(L('Les gardiens', 'The guardians')), c = ctx();
  TW.forEach((d, i) => { const col = i % 3, row = (i / 3) | 0, x = 14 + col * 152, y = 26 + row * 44 + oy, open = twOpen(d), sel = selTw === i; K.panel(x, y, 148, 42, { border: sel ? '#d9a21a' : P.woodD, fill: open ? '#fff8dc' : '#cbbca0' });
    const img = SP[d.id][0]; K.draw(img, x + 6, y + 6, { sx: 2, sy: 2, alpha: open ? 1 : 0.4 }); { const full = L(d.n[0], d.n[1]); K.text(K.textW(full) <= 104 ? full : d.id === 'heri' ? L('Hérisson', 'Hedgehog') : full.split(' ')[0], x + 44, y + 7, { color: '#4a2e22' }); }
    if (open) { K.draw(SP.coin[0], x + 44, y + 27); K.text(String(d.cost), x + 56, y + 25, { color: '#6b4a1a' }); } else { K.draw(SP.lock, x + 44, y + 25); K.draw(SP.starOn, x + 62, y + 26); K.text(String(d.need), x + 74, y + 25, { color: '#6b4a1a' }); }
    if (K.ptr.clicked && K.hit(K.ptr.x, K.ptr.y, x, y, 148, 40)) { K.ptr.clicked = false; selTw = i; K.sfx.click(); } });
  const d = TW[selTw], st = tstat({ id: d.id, l: 1 }), y = 204 + oy; K.panel(96, y, 366, 58, { fill: '#fff8dc' });
  K.text(L(d.n[0], d.n[1]) + (twOpen(d) ? '' : L(' (verrouillé : ', ' (locked: ') + d.need + L(' étoiles)', ' stars)')), 104, y + 5, { color: '#a8402a' });
  const nl2 = K.textLines(L(d.d[0], d.d[1]), 270).length; K.para(L(d.d[0], d.d[1]), 104, y + 18, 270, { color: '#4a2e22', lh: 12 }); K.text(statLine({ id: d.id, l: 1 }, st).split(' - ').slice(0, 2).join(' - ') + (d.air ? '' : L(' - sol', ' - ground')), 104, y + 18 + nl2 * 12 + 1, { color: '#6b4a1a' });
  for (let l = 1; l <= 3; l++) miniTower(d.id, l, 392 + (l - 1) * 24, y + 52, 1);
}
function jardinScreen() {
  const oy = frame(L('Le jardin de mamie', 'Granny’s garden')); const c = ctx();
  K.draw(SP.seed, 340, 16 + oy); K.text(seedTxt(S.seeds, 78), 354, 14 + oy, { color: '#6b4a1a' });
  META.forEach((m, i) => { const col = i % 2, row = (i / 2) | 0, x = 20 + col * 224, y = 38 + row * 34 + oy, lv = S.meta[m.id] || 0, cost = m.c[lv], sel = selMeta === i; K.panel(x, y, 218, 31, { border: sel ? '#d9a21a' : P.woodD, fill: '#fff8dc' });
    const ic = SP[m.ic], isc = ic.width <= 8 ? 2 : 1; K.draw(ic, x + 12 - (ic.width * isc >> 1), y + 16 - (ic.height * isc >> 1), { sx: isc, sy: isc }); K.text(L(m.n[0], m.n[1]), x + 26, y + 3, { color: '#4a2e22' });
    for (let k = 0; k < 3; k++) { c.fillStyle = INK; c.fillRect(x + 28 + k * 11, y + 19, 9, 7); c.fillStyle = k < lv ? '#6fae4a' : '#d8c8a0'; c.fillRect(x + 29 + k * 11, y + 20, 7, 5); }
    if (lv >= 3) K.text(L('Max', 'Max'), x + 178, y + 8, { color: '#3f7a35' }); else if (BTN('m' + i, '', x + 150, y + 4, 62, 23, { disabled: S.seeds < cost, color: P.green })) { S.seeds -= cost; S.meta[m.id] = lv + 1; K.sfx.good(); save(); }
    if (lv < 3) { K.draw(SP.seed, x + 156, y + 10); K.text(String(cost), x + 168, y + 8, { color: '#fff', shadow: S.seeds < cost ? '#5a4a3a' : P.greenD }); }
    if (K.ptr.clicked && K.hit(K.ptr.x, K.ptr.y, x, y, 148, 31)) { K.ptr.clicked = false; selMeta = i; K.sfx.click(); } });
  const m = META[selMeta]; K.panel(96, 210 + oy, 366, 48, { fill: '#fff8dc' }); K.text(L(m.n[0], m.n[1]), 104, 214 + oy, { color: '#a8402a' }); K.para(L(m.d[0], m.d[1]), 104, 230 + oy, 350, { color: '#4a2e22', lh: 12 });
  K.text(L('Gagne des graines en jouant, en finissant des objectifs et avec le cadeau du jour.', ''), 0, 0, { alpha: 0 });
}
function carnetScreen() {
  const oy = frame(L('Carnet des nuisibles', 'Pest notebook')), c = ctx();
  EN.forEach((e, i) => { const col = i % 4, row = (i / 4) | 0, x = 20 + col * 112, y = 36 + row * 84 + oy, seen = S.seen[e.id] || DEMO, sel = selPest === i; K.panel(x, y, 106, 80, { border: sel ? '#d9a21a' : P.woodD, fill: seen ? '#fff8dc' : '#cbbca0' });
    const fr = (e.boss ? SP.boss : SP[e.id]), img = fr[((K.t * 4) | 0) % fr.length]; const sc = e.boss ? 1 : 2, w = img.width * sc, h = img.height * sc; if (seen) K.draw(img, x + 53 - w / 2, y + 30 - h / 2, { sx: sc, sy: sc }); else { K.draw(whiteOf(img), x + 53 - w / 2, y + 30 - h / 2, { sx: sc, sy: sc, alpha: 0.15 }); K.text('?', x + 53, y + 14, { align: 'c', size: 32, color: '#6a5a4a' }); }
    K.text(seen ? L(e.n[0], e.n[1]) : '???', x + 53, y + 50, { align: 'c', color: '#4a2e22' }); if (seen) K.text(L('Vaincus : ', 'Defeated: ') + big(S.kills[e.id] || 0), x + 53, y + 63, { align: 'c', color: '#6b4a1a' });
    if (K.ptr.clicked && K.hit(K.ptr.x, K.ptr.y, x, y, 106, 80)) { K.ptr.clicked = false; selPest = i; K.sfx.click(); } });
  const e = EN[selPest], seen = S.seen[e.id] || DEMO; K.panel(96, 206 + oy, 366, 52, { fill: '#fff8dc' });
  if (seen) { K.text(L(e.n[0], e.n[1]) + ' - ' + L('PV ', 'HP ') + e.hp + L(' - Vitesse ', ' - Speed ') + e.spd + (e.fly ? L(' - Vole', ' - Flies') : ''), 104, 210 + oy, { color: '#a8402a' }); K.para(L(e.d[0], e.d[1]), 104, 226 + oy, 350, { color: '#4a2e22', lh: 12 }); } else K.text(L('Rencontre-le en jeu pour le découvrir.', 'Meet it in game to discover it.'), 104, 216 + oy, { color: '#7a5a3a' });
  K.text(Object.keys(S.seen).length + '/' + EN.length, 380, 14 + oy, { color: '#6b4a1a' });
}
function questsScreen() {
  const oy = frame(L('Objectifs de mamie', 'Granny’s goals')), c = ctx();
  QUESTS.forEach((q, i) => { const col = i % 2, row = (i / 2) | 0, x = 14 + col * 228, y = 34 + row * 24 + oy, v = q.f(), done = v >= q.g, got = S.claimed[q.id], sel = selQ === i; K.panel(x, y, 224, 22, { border: sel ? '#d9a21a' : P.woodD, fill: got ? '#e4efd0' : '#fff8dc' });
    K.text(L(q.n[0], q.n[1]), x + 6, y + 5, { color: '#4a2e22' });
    if (got) { K.draw(SP.starOn, x + 192, y + 6); } else {
      if (!done) K.text(Math.min(v, q.g) + '/' + q.g, x + 160, y + 4, { align: 'r', color: '#6b4a1a' });
      if (BTN('q' + i, '', x + 164, y + 3, 56, 16, { disabled: !done, color: done ? P.gold : '#a89a86', dark: done ? '#b8881a' : '#7d7062' })) { S.claimed[q.id] = 1; S.seeds += q.r; K.sfx.good(); save(); }
      K.draw(SP.seed, x + 172, y + 7); K.text('+' + q.r, x + 184, y + 4, { color: done ? '#4a2e22' : '#f0e6d4' }); }
    if (K.ptr.clicked && K.hit(K.ptr.x, K.ptr.y, x, y, 160, 22)) { K.ptr.clicked = false; selQ = i; K.sfx.click(); } });
  const sq = QUESTS[selQ]; K.panel(96, 206 + oy, 366, 26, { fill: '#fff8dc' }); K.text(L(sq.d[0], sq.d[1]) + '  (' + Math.min(sq.f(), sq.g) + '/' + sq.g + ')', 104, 211 + oy, { color: '#a8402a' });
  K.draw(SP.seed, 340, 16 + oy); K.text(big(S.seeds), 354, 14 + oy, { color: '#6b4a1a' });
}
/* ---------- boucle ---------- */
function update(dt) {
  if (scr === 'game' && G) { if (!G.menu && !G.offer && !G.res && G.state !== 'won' && G.state !== 'lost') for (let i = 0; i < G.speed; i++) step(dt); }
  else demoStep(dt);
}
function render() {
  const c = ctx(); c.fillStyle = '#2a1a2a'; c.fillRect(0, 0, 480, 270);
  const k = ease((K.t - scrAt) / 0.2); c.globalAlpha = scr === 'game' ? 1 : 0.35 + 0.65 * k;
  if (scr === 'game' && G) gameFrame(); else if (scr === 'maps') mapsScreen(); else if (scr === 'gardiens') gardiensScreen(); else if (scr === 'jardin') jardinScreen(); else if (scr === 'carnet') carnetScreen(); else if (scr === 'quests') questsScreen(); else titleScreen();
  c.globalAlpha = 1;
}
function demoStart() {
  const m = +(q.get('map') || 0), d = +(q.get('diff') || 1), w = +(q.get('wave') || 1); newGame(m, d, false); G.wave = w - 1; G.coins = 900;
  const ids = ['heri', 'hibou', 'chat', 'epou', 'ecureuil', 'abeille', 'coccinelle', 'tortue', 'canard', 'renard', 'grenouille', 'poule'];
  G.slots.forEach((s, i) => { if (i < +(q.get('tw') || 10)) { const id = ids[i % ids.length]; s.t = { id, l: 1 + (i % 3), paid: 100, c: s.c, r: s.r, cd: 0, kick: 0, face: 1, ph: i, acc: 0, si: i }; G.towers.push(s.t); } });
  if (q.get('start')) startWave();
}
K.start(async () => {
  buildSprites(); buildDeco(); prepMaps(); for (let i = 0; i < MAPS.length; i++) genBg(i);
  window.__game = { get G() { return G; }, get S() { return S; }, step: n => { for (let i = 0; i < n; i++) if (G) step(0.05); }, go, newGame, startWave, build: (id, i) => placeTower(id, G.slots[i]), upgrade, TW, MP, buildWave, hpMul, tstat, setScr: s => go(s), cast, end: endGame };
  K.onPause = p => { if (p && G && G.state === 'build') saveRun(); };
  K.autosave(() => { S.savedAt = Date.now(); return S; }, 10);
  if (q.get('sheet')) { scr = 'sheet'; }
  if (DEMO && q.get('go') === 'game') demoStart(); else if (q.get('go')) go(q.get('go'));
  K.run(update, render);
});
})();
