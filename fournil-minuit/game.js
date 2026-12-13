/* Le Fournil de l'Aube : jeu de gestion de boulangerie (cozy pixel). Utilise le kit K. */
(function(){
'use strict';
const P = K.pal, INK = '#2b1a1a', T = K.tr;
const DAYLEN = 180, H0 = 6, H1 = 19;
const DAYS_FR = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'], DAYS_EN = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const DAYS_FULL_FR = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'], DAYS_FULL_EN = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const dow = d => (d - 1) % 7;
const isMarket = d => { const w = dow(d); return w === 2 || w === 5; };
const dayName = d => T(DAYS_FR, DAYS_EN)[dow(d)];
/* ---- couleurs ---- */
function h2r(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
function r2h(r, g, b) { return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function mix(a, b, t) { const A = h2r(a), B = h2r(b); return r2h(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
const lite = (c, t) => mix(c, '#fff4d8', t == null ? .3 : t), dark = (c, t) => mix(c, '#3a1a1a', t == null ? .3 : t);
const fl = (t, x, y, c) => { const w = K.textW(t, 16) / 2 + 4; K.float(t, K.clamp(x, w, 480 - w), y, c); };
const px = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); };
const rc = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
/* ---- recettes : fr,en,cat,forme,c1,c2,niv,coût,prix,pièces,garniture,déco ---- */
const CATS = [[T('Pains', 'Breads')], [T('Viennoiseries', 'Pastries')], [T('Tartes', 'Tarts')], [T('Gâteaux', 'Cakes')]];
const RC = [
['Baguette','Baguette',0,'bag','#d9963f','#f2c46b',1,0,3,3,0,''],
['Petit pain','Bread roll',0,'roll','#d28c3a','#efc068',1,15,3,4,0,''],
['Croissant','Croissant',1,'crois','#dd9a3c','#f4c870',2,40,6,4,0,''],
['Pain de campagne','Country loaf',0,'loaf','#c98534','#e9b560',2,55,7,2,0,''],
['Pain complet','Wholemeal loaf',0,'loaf','#9a6a3a','#c79a5a',2,80,8,2,0,'seed'],
['Pain au chocolat','Chocolate roll',1,'pchoc','#d9963c','#5a3020',3,100,9,4,0,''],
['Tarte aux pommes','Apple tart',2,'tart','#d9a050','#e8c26a',3,140,14,2,1,'apple'],
['Pain aux noix','Walnut bread',0,'loaf','#a87040','#d09a60',3,150,11,2,0,'nut'],
['Brioche','Brioche',1,'brio','#e6a945','#f8d37a',4,200,14,3,0,''],
['Quiche lorraine','Quiche Lorraine',2,'tart','#d9a85a','#f1d36a',4,230,16,2,0,'quiche'],
['Madeleine','Madeleine',3,'mad','#e2a84a','#f6d684',4,180,6,5,0,''],
['Pain de seigle','Rye bread',0,'loaf','#7a5230','#a88050',4,240,13,2,0,'seed'],
['Chausson aux pommes','Apple turnover',1,'chau','#d99a3c','#f6e0a0',5,300,16,4,0,''],
['Muffin','Muffin',3,'muff','#b87a3a','#d9a0a0',5,320,12,4,0,'choc'],
['Cookie','Cookie',3,'cook','#cf9650','#4a2a1a',5,340,10,5,0,''],
['Pain aux olives','Olive bread',0,'loaf','#b88a40','#d8b070',5,300,15,2,0,'olive'],
['Pain aux raisins','Raisin swirl',1,'rais','#d9923a','#fbe6b0',6,420,18,4,0,''],
['Bretzel','Pretzel',1,'bret','#a8602c','#f6f0e0',6,400,14,4,0,''],
['Tarte au citron','Lemon tart',2,'tart','#d9a050','#f2dc4a',6,480,26,2,1,'lemon'],
['Pain aux céréales','Multigrain bread',0,'loaf','#a67a3a','#d8b46a',6,430,17,2,0,'seed'],
['Beignet','Doughnut',1,'don','#d9a050','#f4a0b8',7,520,16,4,0,''],
['Chouquette','Choux puff',1,'chou','#e6b25a','#fff4e0',7,540,12,6,0,''],
['Tarte aux fraises','Strawberry tart',2,'tart','#d9a050','#f6e6b0',7,620,32,2,1,'straw'],
['Fougasse','Fougasse',0,'fou','#d9a04a','#f0cf80',7,520,20,2,0,''],
['Financier','Financier',3,'fin','#d8a050','#f4e0a0',7,600,15,5,0,''],
['Éclair au chocolat','Chocolate éclair',1,'ecl','#e6b25a','#5a3020',8,720,22,4,1,''],
['Tarte aux poires','Pear tart',2,'tart','#d9a050','#e8d88a',8,740,34,2,1,'pear'],
['Flan pâtissier','Custard flan',2,'tart','#d9a050','#f0d070',8,760,30,2,0,'flan'],
['Gâteau au chocolat','Chocolate cake',3,'cake','#6a3a24','#8a4a30',8,800,38,2,1,'cherry'],
['Pain de mie','Sandwich loaf',0,'mie','#c98a3a','#f6e6bc',8,650,22,2,0,''],
['Éclair au café','Coffee éclair',1,'ecl','#e6b25a','#a87a58',9,850,24,4,1,''],
['Tarte aux myrtilles','Blueberry tart',2,'tart','#d9a050','#4a5a9a',9,880,38,2,1,'blue'],
['Mille-feuille','Mille-feuille',3,'mille','#e0a850','#fff1d0',9,950,42,3,1,''],
['Clafoutis','Cherry clafoutis',2,'tart','#c99040','#e8c880',10,1000,40,2,0,'claf'],
['Paris-Brest','Paris-Brest',3,'pbrest','#e0a850','#f6e6c0',10,1150,48,3,1,''],
['Charlotte aux fraises','Strawberry charlotte',3,'charl','#f0d890','#e8506a',11,1500,60,2,1,''],
['Gâteau d\'anniversaire','Birthday cake',3,'bday','#f2c9a0','#f4a0c0',12,2000,90,1,1,''],
['Pièce montée','Croquembouche',3,'piece','#e0a850','#f6d488',14,3500,160,1,1,'']
];
const R = RC.map((r, i) => ({ id: i, fr: r[0], en: r[1], name: T(r[0], r[1]), cat: r[2], shape: r[3], c1: r[4], c2: r[5], lvl: r[6], cost: r[7], price: r[8], yield: r[9], garn: r[10], deco: r[11],
  proof: Math.round(3 + Math.sqrt(r[8]) * 1.3), bake: Math.round(5 + Math.sqrt(r[8]) * 2.1), hard: r[6] >= 8 ? 1 : 0 }));
const ID = {}; R.forEach(r => ID[r.fr] = r.id);
const ANNIV = ID['Gâteau d\'anniversaire'], PIECE = ID['Pièce montée'], PETIT = ID['Petit pain'];
const MAXLVL = 15;
const xpNeed = l => Math.round(26 * Math.pow(l, 1.65));
/* ---- améliorations ---- */
const UPS = [
 { id: 'petrin', tab: 0, fr: 'Pétrin', en: 'Kneader', max: 5, cost: [20, 90, 300, 900, 2400], ic: 'petrin', d: n => T('Rythme plus tolérant (+' + (n * 20) + ' %), moins de battements.', 'More forgiving rhythm (+' + (n * 20) + '%), fewer beats.') },
 { id: 'four', tab: 0, fr: 'Fours', en: 'Ovens', max: 4, cost: [60, 250, 800, 2200], ic: 'four', d: n => T('Emplacements de cuisson : ' + (2 + n), 'Baking slots: ' + (2 + n)) },
 { id: 'iso', tab: 0, fr: 'Briques réfractaires', en: 'Firebricks', max: 5, cost: [120, 400, 1100, 2800, 6000], ic: 'brick', d: n => T('Cuisson +' + (n * 12) + ' % plus rapide.', 'Baking ' + (n * 12) + '% faster.') },
 { id: 'therm', tab: 0, fr: 'Thermomètre', en: 'Thermometer', max: 4, cost: [100, 350, 1000, 2500], ic: 'therm', d: n => T('Zone parfaite +' + (n * 25) + ' % plus large.', 'Perfect zone ' + (n * 25) + '% wider.') },
 { id: 'etag', tab: 0, fr: 'Étagère de levée', en: 'Proofing rack', max: 4, cost: [50, 200, 700, 2000], ic: 'rack', d: n => T('Emplacements de levée : ' + (2 + n), 'Proofing slots: ' + (2 + n)) },
 { id: 'levain', tab: 0, fr: 'Levain maison', en: 'House starter', max: 5, cost: [150, 500, 1400, 3200, 7000], ic: 'levain', d: n => T('Levée ' + (n * 10) + ' % plus rapide.', 'Proofing ' + (n * 10) + '% faster.') },
 { id: 'vitr', tab: 1, fr: 'Vitrine', en: 'Display case', max: 5, cost: [40, 160, 500, 1400, 3500], ic: 'vitr', d: n => T('Stock max par produit : ' + (8 + n * 4), 'Max stock per item: ' + (8 + n * 4)) },
 { id: 'compt', tab: 1, fr: 'Comptoir élargi', en: 'Wider counter', max: 2, cost: [200, 1200], ic: 'compt', d: n => T('Clients simultanés : ' + (3 + n), 'Simultaneous customers: ' + (3 + n)) },
 { id: 'caisse', tab: 1, fr: 'Caisse enregistreuse', en: 'Cash register', max: 5, cost: [80, 300, 900, 2400, 6000], ic: 'caisse', d: n => T('Prix de vente +' + (n * 8) + ' %.', 'Sale prices +' + (n * 8) + '%.') },
 { id: 'ensei', tab: 1, fr: 'Enseigne lumineuse', en: 'Glowing sign', max: 5, cost: [90, 320, 950, 2300, 5200], ic: 'ensei', d: n => T('Les clients arrivent ' + (n * 8) + ' % plus vite.', 'Customers arrive ' + (n * 8) + '% faster.') },
 { id: 'appr', tab: 2, fr: 'Apprenti Pierrot', en: 'Apprentice Pierrot', max: 3, cost: [250, 1200, 4000], ic: 'appr', d: n => [T('Pas embauché.', 'Not hired.'), T('Sort les fournées et enfourne la pâte levée.', 'Unloads the oven and loads risen dough.'), T('Sert aussi les clients au comptoir.', 'Also serves customers at the counter.'), T('Pétrit seul les produits les plus demandés.', 'Also kneads the most wanted items.')][n] }
];
const UTABS = [T('Cuisine', 'Kitchen'), T('Boutique', 'Shop'), T('Équipe', 'Team')];
/* ---- décor : [fr,en,coût,charme] ---- */
const DEC = {
 mur: [['Crème rayé','Cream stripes',0,0],['Rose fleuri','Pink flowers',60,1],['Boiseries','Wood panels',120,2],['Carreaux bleus','Blue tiles',200,2],['Vert sauge','Sage damask',350,3],['Brique','Brick',500,3]],
 sol: [['Damier','Checkered',0,0],['Parquet','Parquet',50,1],['Carreaux rouges','Red tiles',100,1],['Pierre','Stone',180,2],['Mosaïque','Mosaic',300,3],['Ciel','Sky blue',420,3]],
 cpt: [['Chêne','Oak',0,0],['Marbre','Marble',100,1],['Nappe vichy','Gingham',160,2],['Bleu peint','Painted blue',260,2],['Vitrine dorée','Golden case',600,4]],
 auv: [['Rouge','Red',0,0],['Vert','Green',40,1],['Bleu','Blue',80,1],['Jaune','Yellow',120,1],['Rose','Pink',200,2],['Violet','Purple',300,2]],
 sig: [['Planche','Plank',0,0],['Ardoise','Slate',80,1],['Fer forgé','Wrought iron',200,2],['Doré','Golden',500,3]],
 obj: [['Plante verte','Green plant',30,1],['Horloge','Clock',60,1],['Chat endormi','Sleepy cat',120,2],['Radio','Radio',150,2],['Tableau','Painting',200,2],['Lampe','Lamp',260,3],['Bouquet','Bouquet',90,1],['Guirlande','Bunting',140,2]]
};
const DTABS = [['mur', T('Murs', 'Walls')], ['sol', T('Sol', 'Floor')], ['cpt', T('Comptoir', 'Counter')], ['auv', T('Auvent', 'Awning')], ['sig', T('Enseigne', 'Sign')], ['obj', T('Objets', 'Items')]];
const AWN = ['#d9573f', '#5aa04a', '#4a8ac9', '#f2b630', '#e88aa8', '#8a64b8'];
/* ---- quêtes de la mairie ---- */
const QS = [
 { fr: 'Premiers clients', en: 'First customers', g: 5, v: s => s.st.served, r: 25 },
 { fr: 'Le goûter des écoliers', en: 'School snack', g: 12, v: s => s.st.bakes[PETIT] || 0, r: 45, dfr: 'Cuire 12 petits pains', den: 'Bake 12 bread rolls' },
 { fr: 'Le sourire du maire', en: 'The mayor\'s smile', g: 3, v: s => s.lvl, r: 80, dfr: 'Atteindre la réputation 3', den: 'Reach reputation 3' },
 { fr: 'Dorure parfaite', en: 'Perfect golden crust', g: 5, v: s => s.st.perfect, r: 90, dfr: 'Réussir 5 cuissons parfaites', den: 'Get 5 perfect bakes' },
 { fr: 'Sept jours de fournil', en: 'Seven days of baking', g: 8, v: s => s.day, r: 160, dfr: 'Atteindre le jour 8', den: 'Reach day 8' },
 { fr: 'Les quatre-heures', en: 'Afternoon treats', g: 15, v: s => s.st.cat[1], r: 150, dfr: 'Vendre 15 viennoiseries', den: 'Sell 15 pastries' },
 { fr: 'Tartes pour la kermesse', en: 'Tarts for the fair', g: 8, v: s => s.st.cat[2], r: 220, dfr: 'Vendre 8 tartes', den: 'Sell 8 tarts' },
 { fr: 'Jour de marché', en: 'Market day', g: 15, v: s => s.st.mkt, r: 260, dfr: 'Servir 15 clients un jour de marché', den: 'Serve 15 customers on market days' },
 { fr: 'Chasseur de chats', en: 'Cat chaser', g: 3, v: s => s.st.cats, r: 300, dfr: 'Chasser 3 chats voleurs', den: 'Shoo 3 thieving cats' },
 { fr: 'Clients de marque', en: 'Notable guests', g: 3, v: s => s.st.vip, r: 350, dfr: 'Servir 3 clients VIP', den: 'Serve 3 VIP customers' },
 { fr: 'Mille et une miettes', en: 'A thousand crumbs', g: 200, v: s => s.st.sold, r: 500, dfr: 'Vendre 200 produits', den: 'Sell 200 items' },
 { fr: 'Le critique gourmand', en: 'The hungry critic', g: 1, v: s => s.st.crit, r: 600, dfr: 'Contenter le critique gastronomique', den: 'Please the food critic' },
 { fr: 'Maître pétrisseur', en: 'Master kneader', g: 25, v: s => s.st.kperf, r: 700, dfr: 'Réussir 25 pétrissages parfaits', den: 'Get 25 perfect kneads' },
 { fr: 'Gâteaux d\'anniversaire', en: 'Birthday cakes', g: 3, v: s => s.st.bakes[ANNIV] || 0, r: 1200, dfr: 'Préparer 3 gâteaux d\'anniversaire', den: 'Make 3 birthday cakes' },
 { fr: 'Fournil connu à la ronde', en: 'Famous bakery', g: 20000, v: s => s.st.earned, r: 2000, dfr: 'Gagner 20 000 pièces en tout', den: 'Earn 20,000 coins in total' },
 { fr: 'La grande noce', en: 'The grand wedding', g: 2, v: s => s.st.bakes[PIECE] || 0, r: 3500, dfr: 'Préparer 2 pièces montées', den: 'Make 2 croquembouches' }
];
/* ---- état ---- */
function newState() {
 return { v: 1, money: 15, xp: 0, lvl: 1, day: 1, tod: 0, own: [0], up: {}, dec: { mur: 0, sol: 0, cpt: 0, auv: 0, sig: 0, obj: [] },
  decOwn: { mur: [0], sol: [0], cpt: [0], auv: [0], sig: [0], obj: [] }, stock: {}, proof: [null, null, null, null, null, null], oven: [null, null, null, null, null, null], garn: [],
  st: { served: 0, sold: 0, earned: 0, perfect: 0, bakes: {}, cat: [0, 0, 0, 0], vip: 0, crit: 0, kperf: 0, kneads: 0, mkt: 0, cats: 0, burnt: 0, tips: 0 },
  qdone: [], gift: '', turbo: 0, vipT: 0, tut: 0, last: 0, dd: { sold: 0, earned: 0, tips: 0, lost: 0, bonusAd: 0 }, savedAt: 0, muted: false };
}
let S = newState();
const up = id => S.up[id] || 0;
const nProof = () => 2 + up('etag'), nOven = () => 2 + up('four'), nSlots = () => 3 + up('compt'), stockCap = () => 8 + 4 * up('vitr');
const charm = () => { let c = 0; for (const k of ['mur', 'sol', 'cpt', 'auv', 'sig']) c += DEC[k][S.dec[k]][3]; for (const i of S.dec.obj) c += DEC.obj[i][3]; return c; };
const market = () => isMarket(S.day);
const bakeSpeed = () => (1 + 0.12 * up('iso')) * (S.turbo > 0 ? 2 : 1);
const perfW = () => 2.2 * (1 + 0.25 * up('therm'));
const hourNow = () => H0 + S.tod / DAYLEN * (H1 - H0);
const stockOf = id => (S.stock[id] || []).length;
const totalStock = () => { let n = 0; for (const k in S.stock) n += S.stock[k].length; return n; };
function validate() { // robustesse du chargement
 const d = newState(); for (const k in d) if (S[k] == null) S[k] = d[k];
 for (const k in d.st) if (S.st[k] == null) S.st[k] = d.st[k];
 for (const k in d.dd) if (S.dd[k] == null) S.dd[k] = d.dd[k];
 while (S.proof.length < 6) S.proof.push(null); while (S.oven.length < 6) S.oven.push(null);
 for (const k in d.dec) if (S.dec[k] == null) S.dec[k] = d.dec[k]; for (const k in d.decOwn) if (S.decOwn[k] == null) S.decOwn[k] = d.decOwn[k];
 for (const k of ['money', 'xp', 'tod', 'turbo', 'vipT']) if (!isFinite(S[k])) S[k] = d[k];
}
/* ================= ART ================= */
function outl(c, col) { const w = c.width + 2, h = c.height + 2;
 const t = K.canvas(w, h, g => { [[0, 1], [2, 1], [1, 0], [1, 2]].forEach(([a, b]) => g.drawImage(c, a, b)); g.globalCompositeOperation = 'source-in'; g.fillStyle = col || INK; g.fillRect(0, 0, w, h); });
 return K.canvas(w, h, g => { g.drawImage(t, 0, 0); g.drawImage(c, 1, 1); }); }
const Mk = () => new Set();
function mEll(m, cx, cy, rx, ry) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry; if (dx * dx + dy * dy <= 1) m.add(y * 16 + x); } return m; }
function mRect(m, x0, y0, x1, y1) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m.add(y * 16 + x); return m; }
function mSub(m, o) { for (const p of o) m.delete(p); return m; }
function mRing(m, cx, cy, rx, ry, t, yMin) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { if (yMin != null && y < yMin) continue; const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry, d = dx * dx + dy * dy; if (d <= 1 && d >= t * t) m.add(y * 16 + x); } return m; }
function mLine(m, x0, y0, x1, y1, r) { for (let i = 0; i <= 24; i++) { const t = i / 24; mEll(m, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r); } return m; }
function paint(g, m, base, o) { o = o || {}; const li = o.li || lite(base, .4), da = o.da || dark(base, .32), mid = mix(base, da, .5);
 for (const p of m) { const x = p & 15, y = p >> 4, h = (dx, dy) => { const X = x + dx, Y = y + dy; return X >= 0 && X < 16 && Y >= 0 && Y < 16 && m.has(Y * 16 + X); };
  let c = base; if (!h(0, 1) || !h(1, 0)) c = da; else if (!h(0, -1) || !h(-1, 0)) c = li; else if (!h(0, 2)) c = mid; px(g, x, y, c); } }
function flat(g, m, c) { for (const p of m) px(g, p & 15, p >> 4, c); }
function dots(g, m, n, cols, sd, inner) { K.seed(sd); const a = [...m].filter(p => !inner || (m.has(p + 1) && m.has(p - 1) && m.has(p + 16) && m.has(p - 16))); if (!a.length) return;
 for (let i = 0; i < n; i++) { const p = a[Math.floor(K.rnd() * a.length)]; px(g, p & 15, p >> 4, Array.isArray(cols) ? cols[i % cols.length] : cols); } }
const SH = {};
SH.bag = (g, r) => { const m = Mk(); for (let i = 0; i <= 20; i++) { const t = i / 20; mEll(m, 2.6 + t * 10.8, 13.2 - t * 10.4, 2.2, 2.2); } paint(g, m, r.c1);
 for (let i = 2; i <= 17; i++) { const t = i / 20; px(g, Math.round(2.2 + t * 10.8), Math.round(12 - t * 10.4), r.c2); }
 for (const t of [.2, .4, .6, .8]) { const x = Math.round(2.6 + t * 10.8), y = Math.round(13.2 - t * 10.4); px(g, x, y, dark(r.c1, .5)); px(g, x + 1, y + 1, dark(r.c1, .5)); } };
SH.roll = (g, r) => { const m = mEll(Mk(), 8, 9, 5.8, 4.8); paint(g, m, r.c1); for (const [x, y] of [[5, 6], [6, 6], [4, 7]]) px(g, x, y, r.c2); const d = dark(r.c1, .5); for (const [x, y] of [[8, 6], [8, 7], [7, 8], [9, 8], [6, 9], [10, 9]]) px(g, x, y, d); };
SH.loaf = (g, r) => { const m = mEll(Mk(), 8, 9.6, 7.3, 4.8); mEll(m, 8, 7.2, 6, 3.6); paint(g, m, r.c1); for (let x = 4; x <= 11; x++) px(g, x, x < 6 || x > 9 ? 6 : 5, r.c2);
 const d = dark(r.c1, .5); for (const x of [5, 8, 11]) { px(g, x, 7, d); px(g, x, 8, d); px(g, x + 1, 9, d); }
 if (r.deco === 'seed') dots(g, m, 12, [lite(r.c1, .6), dark(r.c1, .4)], 11, 1); else if (r.deco === 'nut') dots(g, m, 8, ['#e6c690', '#6a4020'], 5, 1); else if (r.deco === 'olive') dots(g, m, 8, ['#5a7a2a', '#2a3a18'], 9, 1); };
SH.crois = (g, r) => { const m = Mk(); [[3, 10.5, 1.9], [5, 7.8, 2.6], [8, 6.6, 3.2], [11, 7.8, 2.6], [13, 10.5, 1.9]].forEach(a => mEll(m, a[0], a[1], a[2], a[2])); paint(g, m, r.c1); const d = dark(r.c1, .45);
 for (const [x, y] of [[4, 8], [4, 9], [6, 5], [6, 6], [6, 7], [10, 5], [10, 6], [10, 7], [12, 8], [12, 9]]) px(g, x, y, d); for (const [x, y] of [[7, 4], [8, 4], [9, 4], [5, 6]]) px(g, x, y, r.c2); };
SH.pchoc = (g, r) => { const m = mRect(Mk(), 2, 5, 13, 11); mSub(m, new Set([5 * 16 + 2, 5 * 16 + 13, 11 * 16 + 2, 11 * 16 + 13])); paint(g, m, r.c1); const d = dark(r.c1, .4); for (let x = 3; x <= 12; x++) { px(g, x, 7, d); px(g, x, 9, d); }
 rc(g, 2, 6, 1, 4, r.c2); rc(g, 13, 6, 1, 4, r.c2); for (let x = 4; x <= 11; x += 2) px(g, x, 6, r.c2 === '#5a3020' ? '#f2d38a' : r.c2); };
SH.brio = (g, r) => { const b = mEll(Mk(), 8, 10, 6.6, 4.2); paint(g, b, r.c1); const t = mEll(Mk(), 8, 5.8, 3.1, 2.6); paint(g, t, r.c1); for (const [x, y] of [[5, 8], [6, 8], [7, 4], [6, 5]]) px(g, x, y, r.c2); const d = dark(r.c1, .4); for (const [x, y] of [[8, 9], [8, 10], [11, 9]]) px(g, x, y, d); };
SH.chau = (g, r) => { const m = mEll(Mk(), 8, 11, 7.3, 7.3); for (const p of [...m]) if ((p >> 4) > 12) m.delete(p); paint(g, m, r.c1); const d = dark(r.c1, .45); for (const [x, y] of [[5, 8], [6, 9], [7, 10], [9, 8], [10, 9]]) px(g, x, y, d); dots(g, m, 7, r.c2, 3, 1); for (let x = 4; x <= 11; x++) px(g, x, 6 + (x > 8 ? 0 : 1) , r.c2); };
SH.rais = (g, r) => { const m = mEll(Mk(), 8, 8.5, 6.8, 6.4); paint(g, m, r.c1); const d = dark(r.c1, .5);
 for (let a = 0; a < 6.3; a += .35) { const rr = 2 + a * .55; px(g, Math.round(8 + Math.cos(a) * rr), Math.round(8.5 + Math.sin(a) * rr), d); }
 for (const [x, y] of [[4, 6], [11, 5], [10, 11], [5, 11]]) { px(g, x, y, '#4a2a4a'); px(g, x + 1, y, '#4a2a4a'); } for (const [x, y] of [[6, 4], [7, 4], [9, 4], [4, 8]]) px(g, x, y, r.c2); };
SH.bret = (g, r) => { const m = Mk(); mRing(m, 5, 6, 3.6, 3.6, .45); mRing(m, 11, 6, 3.6, 3.6, .45); mRing(m, 8, 9, 6.6, 4.8, .6, 8); mLine(m, 5.5, 8, 10.5, 13, 1.1); mLine(m, 10.5, 8, 5.5, 13, 1.1); paint(g, m, r.c1); dots(g, m, 9, r.c2, 5, 1); };
SH.don = (g, r) => { const hole = mEll(Mk(), 8, 9, 2.3, 1.7); const m = mSub(mEll(Mk(), 8, 9, 7.2, 5.6), hole); paint(g, m, r.c1); const ic = mSub(mEll(Mk(), 8, 8.4, 6.2, 4.3), mEll(Mk(), 8, 8.6, 3, 2.2)); paint(g, ic, r.c2); dots(g, ic, 8, ['#fff', '#6ab8e0', '#ffd24a', '#8cc860'], 7, 1); };
SH.chou = (g, r) => { const m = mEll(Mk(), 8, 9.2, 5.4, 4.8); mEll(m, 5.2, 8.2, 2.7, 2.7); mEll(m, 10.8, 8.2, 2.7, 2.7); paint(g, m, r.c1); dots(g, m, 10, r.c2, 6, 1); dots(g, m, 4, dark(r.c1, .35), 2, 1); };
SH.ecl = (g, r) => { const m = mRect(Mk(), 1, 6, 14, 11); mSub(m, new Set([96 + 1, 96 + 14, 176 + 1, 176 + 14])); paint(g, m, r.c1); const ic = mRect(Mk(), 2, 5, 13, 8); paint(g, ic, r.c2); for (let x = 3; x <= 12; x++) px(g, x, 9, '#fff6e0'); for (const x of [3, 6, 10]) px(g, x, 9, r.c2);
 px(g, 4, 5, lite(r.c2, .6)); px(g, 5, 5, lite(r.c2, .6)); };
SH.tart = (g, r) => { const m = mEll(Mk(), 8, 9.5, 7.6, 5.6); paint(g, m, r.c1); for (let a = 0; a < 6.3; a += .5) px(g, Math.round(8 + Math.cos(a) * 7.2), Math.round(9.5 + Math.sin(a) * 5.2), dark(r.c1, .4));
 const f = mEll(Mk(), 8, 9, 5.6, 3.9); flat(g, f, r.c2); const d = r.deco;
 if (d === 'apple') { for (let i = 0; i < 6; i++) { px(g, 4 + i * 1.5, 7 + (i % 2) * 2, '#f6e8b0'); px(g, 5 + i * 1.5, 8 + (i % 2) * 2, '#c8903a'); px(g, 4 + i * 1.5, 10, '#f6e8b0'); } }
 else if (d === 'lemon') { for (const cx of [4.5, 7, 9.5, 12]) { px(g, cx, 8, '#fff'); px(g, cx - 1, 9, '#fff'); px(g, cx + 1, 9, '#fff'); px(g, cx, 9, '#fff'); px(g, cx, 7, '#fff4d0'); } for (const x of [5, 8, 11]) px(g, x, 10, '#d0a838'); }
 else if (d === 'straw') { for (const [x, y] of [[4, 8], [7, 7], [10, 8], [6, 10], [9, 10], [12, 10]]) { px(g, x, y, '#d9304a'); px(g, x + 1, y, '#e8506a'); px(g, x, y + 1, '#a8203a'); px(g, x + 1, y + 1, '#d9304a'); px(g, x, y - 1, '#5aa04a'); } }
 else if (d === 'pear') { for (const [x, y] of [[5, 8], [8, 8], [11, 8], [6, 10], [10, 10]]) { px(g, x, y - 1, '#e8d88a'); px(g, x, y, '#d8c070'); px(g, x + 1, y, '#e8d88a'); px(g, x, y + 1, '#a88a40'); } }
 else if (d === 'blue') { dots(g, f, 16, ['#2a3a7a', '#5a6ab0', '#1a2a5a'], 4); }
 else if (d === 'quiche') { dots(g, f, 9, ['#c8704a', '#e8a070', '#a8c060'], 8); }
 else if (d === 'flan') { flat(g, mEll(Mk(), 8, 9, 4.4, 2.8), '#b8742c'); for (const [x, y] of [[6, 8], [7, 8]]) px(g, x, y, '#e8a850'); }
 else if (d === 'claf') { for (const [x, y] of [[5, 8], [8, 7], [11, 8], [6, 10], [10, 10]]) { px(g, x, y, '#a8203a'); px(g, x + 1, y, '#7a1428'); px(g, x, y + 1, '#7a1428'); px(g, x + 1, y + 1, '#a8203a'); px(g, x, y, '#e8506a'); } dots(g, f, 8, '#fff6e0', 3); } };
SH.mad = (g, r) => { const m = mEll(Mk(), 8, 9.4, 6.8, 4.9); paint(g, m, r.c1); const h = mEll(Mk(), 8, 6.4, 3, 1.8); paint(g, h, lite(r.c1, .25)); const d = dark(r.c1, .4); for (const x of [4, 6, 8, 10, 12]) { px(g, x, 10, d); px(g, x, 11, d); px(g, x + 1, 9, d); } dots(g, m, 6, '#fff6e0', 12, 1); };
SH.muff = (g, r) => { for (let y = 10; y <= 14; y++) for (let x = 4 + (y - 10) * .0; x <= 12 - 0; x++) px(g, Math.round(x + (y > 12 ? 1 : 0)), y, (x % 2 ? r.c2 : dark(r.c2, .2))); rc(g, 4, 14, 8, 1, dark(r.c2, .4));
 const m = mEll(Mk(), 8, 7.6, 6.8, 4.6); paint(g, m, r.c1); dots(g, m, 6, '#3a1a10', 4, 1); px(g, 5, 5, lite(r.c1, .5)); px(g, 6, 4, lite(r.c1, .5)); };
SH.cook = (g, r) => { const m = mEll(Mk(), 8, 9, 6.9, 5.5); paint(g, m, r.c1); dots(g, m, 7, r.c2, 5, 1); dots(g, m, 5, lite(r.c1, .4), 2, 1); };
SH.fin = (g, r) => { const m = mRect(Mk(), 2, 6, 13, 11); mSub(m, new Set([96 + 2, 96 + 13])); paint(g, m, r.c1); for (const x of [4, 7, 10]) { px(g, x, 7, r.c2); px(g, x + 1, 8, r.c2); } dots(g, m, 4, dark(r.c1, .3), 3, 1); };
SH.cake = (g, r) => { const b = mRect(Mk(), 2, 7, 13, 13); paint(g, b, r.c1); rc(g, 2, 10, 12, 1, lite(r.c1, .3)); const t = mEll(Mk(), 8, 7, 6.6, 3.2); paint(g, t, r.c2); for (const [x, y] of [[3, 8], [3, 9], [6, 9], [9, 8], [12, 8], [12, 9]]) px(g, x, y, r.c2);
 px(g, 8, 4, '#d9304a'); px(g, 9, 4, '#d9304a'); px(g, 8, 5, '#a8203a'); px(g, 9, 5, '#d9304a'); px(g, 9, 3, '#5aa04a'); px(g, 8, 4, '#f06a7a'); };
SH.mille = (g, r) => { rc(g, 1, 4, 14, 2, r.c2); for (let x = 2; x < 14; x += 3) px(g, x, 5, '#7a4a30'); rc(g, 1, 6, 14, 2, r.c1); rc(g, 1, 8, 14, 1, '#fff6e0'); rc(g, 1, 9, 14, 2, r.c1); rc(g, 1, 11, 14, 1, '#fff6e0'); rc(g, 1, 12, 14, 2, dark(r.c1, .2)); rc(g, 1, 4, 14, 1, lite(r.c2, .3)); for (const x of [0, 15]) rc(g, x, 6, 1, 7, 'rgba(0,0,0,0)'); rc(g, 1, 13, 14, 1, dark(r.c1, .4)); };
SH.pbrest = (g, r) => { const hole = mEll(Mk(), 8, 9, 2.4, 1.6); const m = mSub(mEll(Mk(), 8, 9, 7.2, 5.6), hole); paint(g, m, r.c1); for (let x = 3; x <= 13; x++) if (!hole.has(10 * 16 + x)) px(g, x, 10, '#fff6e0'); const tp = mSub(mEll(Mk(), 8, 7.8, 6.4, 3.4), mEll(Mk(), 8, 9, 3, 2)); dots(g, tp, 14, ['#f6e6c0', '#d8b070', '#fff'], 3); };
SH.charl = (g, r) => { for (let x = 3; x <= 12; x++) rc(g, x, 7, 1, 7, x % 2 ? r.c1 : lite(r.c1, .25)); rc(g, 3, 13, 10, 1, dark(r.c1, .3)); rc(g, 3, 10, 10, 2, r.c2); rc(g, 3, 10, 10, 1, lite(r.c2, .3)); flat(g, mEll(Mk(), 8, 7, 5.4, 2.8), '#fff6e0');
 for (const [x, y] of [[5, 6], [8, 5], [10, 7]]) { px(g, x, y, '#d9304a'); px(g, x + 1, y, '#d9304a'); px(g, x, y + 1, '#a8203a'); px(g, x + 1, y + 1, '#a8203a'); px(g, x, y, '#f06a7a'); } };
SH.bday = (g, r) => { const b = mRect(Mk(), 2, 9, 13, 14); paint(g, b, r.c1); const t = mRect(Mk(), 4, 6, 11, 9); paint(g, t, r.c1); rc(g, 2, 9, 12, 1, r.c2); for (const x of [3, 6, 9, 12]) px(g, x, 10, r.c2); rc(g, 4, 6, 8, 1, r.c2); for (const x of [5, 8, 10]) px(g, x, 7, r.c2);
 for (const [x, c] of [[5, '#5aa7c9'], [8, '#f2b630'], [11, '#6fae4a']]) { rc(g, x, 3, 1, 3, c); px(g, x, 2, '#ffe27a'); px(g, x, 1, '#ff9a3a'); } rc(g, 3, 12, 10, 1, '#d9573f'); for (let x = 4; x < 13; x += 3) px(g, x, 12, '#fff6e0'); };
SH.piece = (g, r) => { const rows = [[13, [3, 7, 11]], [10.5, [4.5, 8.5, 12.5]], [8, [5.5, 9.5]], [5.5, [7.5, 11]]]; const m = Mk(); [[3, 12.5], [6.4, 12.5], [9.8, 12.5], [13, 12.5], [4.7, 9.8], [8, 9.8], [11.3, 9.8], [6.4, 7.2], [9.6, 7.2], [8, 4.8]].forEach(a => mEll(m, a[0], a[1], 1.9, 1.9)); paint(g, m, r.c1);
 for (const [x, y] of [[4, 11], [7, 11], [10, 11], [6, 8], [9, 8], [7, 5], [8, 6], [5, 10]]) px(g, x, y, r.c2); px(g, 8, 2, '#fff'); px(g, 7, 3, '#f06a7a'); px(g, 9, 3, '#f06a7a'); px(g, 8, 3, '#fff6e0'); };
SH.fou = (g, r) => { const m = mEll(Mk(), 8, 8, 7.3, 5.3); paint(g, m, r.c1); const d = dark(r.c1, .55); for (let x = 3; x <= 12; x++) px(g, x, 8, d); for (const x of [5, 7, 9, 11]) { px(g, x, 6, d); px(g, x - 1, 5, d); px(g, x, 10, d); px(g, x - 1, 11, d); } for (const [x, y] of [[4, 7], [6, 7], [8, 7], [10, 7]]) px(g, x, y, r.c2); };
SH.mie = (g, r) => { const m = mRect(Mk(), 3, 6, 12, 13); mEll(m, 5.6, 5.4, 3.2, 2.6); mEll(m, 10.4, 5.4, 3.2, 2.6); paint(g, m, r.c1); const f = mRect(Mk(), 4, 7, 11, 12); flat(g, f, r.c2); for (const [x, y] of [[5, 8], [8, 9], [10, 11], [6, 11]]) px(g, x, y, dark(r.c2, .12)); };
function drawRecipe(g, r) { SH[r.shape](g, r); }
function makeIcon(r) { return outl(K.canvas(16, 16, g => drawRecipe(g, r))); }
/* ---- sprites personnages ---- */
function person(o, f) {
 return outl(K.canvas(16, 24, g => {
  const sk = o.skin, sh = o.shirt, shd = dark(sh, .3), shl = lite(sh, .25);
  const la = f === 1 ? 1 : 0, lb = f === 2 ? 1 : 0;
  rc(g, 5, 19, 3, 4 - la, o.pants); rc(g, 9, 19, 3, 4 - lb, o.pants); rc(g, 7, 19, 1, 4 - la, dark(o.pants, .3)); rc(g, 11, 19, 1, 4 - lb, dark(o.pants, .3));
  rc(g, 4, 22 - la, 4, 2, o.shoe || '#4a2a20'); rc(g, 9, 22 - lb, 4, 2, o.shoe || '#4a2a20');
  if (o.hs === 1) rc(g, 4, 5, 8, 8, o.hair);
  rc(g, 4, 11, 8, 8, sh); rc(g, 4, 11, 1, 8, shl); rc(g, 11, 11, 1, 8, shd); rc(g, 4, 18, 8, 1, shd);
  if (o.apron) { rc(g, 5, 13, 6, 6, '#fff6e0'); rc(g, 5, 13, 6, 1, '#fff'); rc(g, 10, 14, 1, 5, '#e6d6b0'); rc(g, 4, 15, 8, 1, '#e6d6b0'); }
  else if (o.tie) { px(g, 7, 12, o.tie); px(g, 8, 12, o.tie); px(g, 7, 13, o.tie); px(g, 8, 13, o.tie); px(g, 8, 14, dark(o.tie, .3)); }
  if (f === 3) { rc(g, 3, 12, 3, 3, sh); rc(g, 10, 12, 3, 3, sh); px(g, 6, 14, sk); px(g, 9, 14, sk); px(g, 5, 14, sk); px(g, 10, 14, sk); }
  else { const ay = f === 1 ? 1 : 0, by = f === 2 ? 1 : 0; rc(g, 3, 12 + by, 1, 5, sh); rc(g, 12, 12 + ay, 1, 5, sh); rc(g, 3, 17 + by, 1, 1, sk); rc(g, 12, 17 + ay, 1, 1, sk); px(g, 3, 12 + by, shl); }
  rc(g, 7, 10, 2, 2, dark(sk, .12));
  rc(g, 5, 4, 6, 6, sk); px(g, 5, 4, 'rgba(0,0,0,0)'); g.clearRect(5, 4, 1, 1); g.clearRect(10, 4, 1, 1); rc(g, 10, 5, 1, 4, dark(sk, .1));
  px(g, 6, 7, INK); px(g, 9, 7, INK); px(g, 5, 8, '#f0a090'); px(g, 10, 8, '#f0a090'); px(g, 7, 9, '#9a4a3a'); px(g, 8, 9, '#9a4a3a');
  if (o.glass) { rc(g, 5, 6, 3, 1, '#44403a'); rc(g, 8, 6, 3, 1, '#44403a'); rc(g, 5, 8, 3, 1, 'rgba(120,120,120,.5)'); }
  if (o.beard) { rc(g, 5, 9, 6, 2, o.hair); px(g, 7, 9, '#9a4a3a'); px(g, 8, 9, '#9a4a3a'); }
  const hs = o.hs;
  if (hs === 0) { rc(g, 5, 3, 6, 2, o.hair); px(g, 4, 4, o.hair); px(g, 11, 4, o.hair); px(g, 4, 5, o.hair); px(g, 11, 5, o.hair); }
  else if (hs === 1) { rc(g, 4, 3, 8, 2, o.hair); rc(g, 4, 5, 1, 7, o.hair); rc(g, 11, 5, 1, 7, o.hair); rc(g, 5, 3, 4, 1, lite(o.hair, .3)); }
  else if (hs === 2) { rc(g, 5, 3, 6, 2, o.hair); rc(g, 7, 1, 3, 2, o.hair); px(g, 4, 5, o.hair); px(g, 11, 5, o.hair); }
  else if (hs === 4) { rc(g, 4, 2, 8, 3, o.hair); rc(g, 4, 5, 1, 3, o.hair); rc(g, 11, 5, 1, 3, o.hair); px(g, 5, 2, lite(o.hair, .3)); }
  if (o.hat === 'toque') { rc(g, 4, 3, 8, 1, '#fff'); rc(g, 3, 0, 10, 3, '#fff6e0'); rc(g, 5, -1, 6, 1, '#fff6e0'); rc(g, 3, 2, 10, 1, '#e6d6b0'); rc(g, 4, 3, 8, 1, '#e6d6b0'); }
  else if (o.hat === 'cap') { rc(g, 4, 2, 8, 3, o.hatc); rc(g, 3, 4, 4, 1, dark(o.hatc, .3)); rc(g, 5, 2, 3, 1, lite(o.hatc, .3)); }
  else if (o.hat === 'top') { rc(g, 5, 0, 6, 4, '#2a2030'); rc(g, 3, 4, 10, 1, '#2a2030'); rc(g, 5, 3, 6, 1, '#f2b630'); }
  else if (o.hat === 'beret') { rc(g, 3, 2, 10, 2, o.hatc); rc(g, 4, 1, 7, 1, o.hatc); px(g, 8, 0, dark(o.hatc, .3)); rc(g, 4, 4, 8, 1, dark(o.hatc, .2)); }
  else if (o.hat === 'bow') { rc(g, 4, 2, 8, 2, o.hair); px(g, 11, 2, '#e85a8a'); px(g, 12, 3, '#e85a8a'); px(g, 12, 1, '#e85a8a'); px(g, 11, 3, '#e85a8a'); }
  if (o.scarf) { rc(g, 5, 10, 6, 2, o.scarf); px(g, 5, 12, o.scarf); px(g, 5, 13, o.scarf); }
 }));
}
const SKINS = ['#f4d0a8', '#e8b88a', '#c68e62', '#8a5a3a', '#f8dcc0'], HAIRS = ['#3a2418', '#6a4020', '#a8682a', '#d8b050', '#8a8a8a', '#c04a2a', '#222'], SHIRTS = ['#c85a4a', '#4a8ac9', '#6fae4a', '#e8b030', '#9a64b8', '#e8789a', '#4a9a9a', '#d8d0c0', '#e07a3a'], PANTS = ['#4a5a7a', '#6a4a3a', '#3a3a4a', '#7a6a4a'];
function lookRand(type) {
 const o = { skin: K.pick(SKINS), hair: K.pick(HAIRS), hs: K.pick([0, 0, 1, 2, 4, 3]), shirt: K.pick(SHIRTS), pants: K.pick(PANTS), glass: Math.random() < .15, beard: false };
 if (Math.random() < .25) { o.hat = 'cap'; o.hatc = K.pick(SHIRTS); } if (Math.random() < .12) o.scarf = K.pick(SHIRTS);
 if (Math.random() < .2) { o.hair = '#aaa'; o.glass = true; if (Math.random() < .4) o.beard = true; }
 if (type === 'vip') { o.hat = 'top'; o.shirt = '#7a2a6a'; o.tie = '#f2b630'; o.hs = 0; o.hair = '#ddd'; o.glass = true; o.scarf = null; }
 if (type === 'critic') { o.hat = 'beret'; o.hatc = '#2a4a6a'; o.shirt = '#d8d0c0'; o.scarf = '#d9573f'; o.glass = true; o.hs = 0; o.beard = Math.random() < .5; }
 return o;
}
const personCache = new Map();
function personFrames(o) { const k = JSON.stringify(o); let a = personCache.get(k); if (!a) { a = [0, 1, 2, 3].map(f => person(o, f)); if (personCache.size > 60) personCache.clear(); personCache.set(k, a); } return a; }
/* ---- petites icônes UI 12x12 ---- */
const ICON = {};
function mkIcon(name, w, h, fn) { ICON[name] = outl(K.canvas(w, h, fn)); }
function buildIcons() {
 mkIcon('coin', 10, 10, g => { const m = new Set(); for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { const dx = (x + .5 - 5) / 5, dy = (y + .5 - 5) / 5; if (dx * dx + dy * dy <= 1) { const e = dx * dx + dy * dy > .7; px(g, x, y, e ? '#c78a1a' : (dx + dy < -.5 ? '#ffe27a' : '#f2b630')); } } rc(g, 4, 3, 2, 4, '#c78a1a'); rc(g, 4, 3, 1, 3, '#ffe27a'); });
 mkIcon('star', 11, 11, g => { const c = '#f2b630'; for (const [y, a, b] of [[0, 5, 5], [1, 4, 6], [2, 4, 6], [3, 0, 10], [4, 1, 9], [5, 2, 8], [6, 3, 7], [7, 3, 7], [8, 2, 3], [8, 7, 8], [9, 1, 2], [9, 8, 9]]) rc(g, a, y, b - a + 1, 1, c); rc(g, 4, 2, 2, 2, '#ffe27a'); });
 mkIcon('clock', 11, 11, g => { for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) { const dx = (x - 5) / 5.4, dy = (y - 5) / 5.4, d = dx * dx + dy * dy; if (d <= 1) px(g, x, y, d > .65 ? '#8a5a3a' : '#fff6e0'); } rc(g, 5, 2, 1, 4, INK); rc(g, 5, 5, 3, 1, INK); });
 mkIcon('gear', 12, 12, g => { for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const dx = x - 5.5, dy = y - 5.5, d = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx); const tooth = Math.cos(a * 4) > .2 ? 5.6 : 4.4; if (d <= tooth && d >= 1.8) px(g, x, y, d > 3.6 ? '#8a94a0' : '#b8c0c8'); } });
 mkIcon('book', 12, 12, g => { rc(g, 1, 2, 10, 8, '#b5502e'); rc(g, 2, 3, 4, 6, '#fff1d0'); rc(g, 6, 3, 4, 6, '#f2e0b8'); rc(g, 5, 2, 2, 8, '#8a3a1e'); for (const y of [4, 6]) { rc(g, 3, y, 2, 1, '#c8a878'); rc(g, 7, y, 2, 1, '#c8a878'); } rc(g, 1, 9, 10, 1, '#8a3a1e'); });
 mkIcon('hammer', 12, 12, g => { for (let i = 0; i < 8; i++) rc(g, 2 + i, 9 - i, 2, 2, '#a8683a'); rc(g, 5, 1, 6, 4, '#a0a8b0'); rc(g, 5, 1, 6, 1, '#d8e0e8'); rc(g, 5, 4, 6, 1, '#6a727a'); });
 mkIcon('brush', 12, 12, g => { const m = new Set(); for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const dx = (x - 5.5) / 5.6, dy = (y - 6) / 4.6; if (dx * dx + dy * dy <= 1 && !((x - 8) * (x - 8) + (y - 8) * (y - 8) < 5)) px(g, x, y, '#d9a870'); } for (const [x, y, c] of [[3, 4, '#d9573f'], [6, 3, '#f2b630'], [9, 4, '#5aa7c9'], [3, 7, '#6fae4a']]) rc(g, x, y, 2, 2, c); });
 mkIcon('scroll', 12, 12, g => { rc(g, 2, 2, 8, 8, '#fff1d0'); rc(g, 1, 1, 10, 2, '#b57c4e'); rc(g, 1, 9, 10, 2, '#b57c4e'); for (const y of [4, 6, 8]) rc(g, 3, y, 6, 1, '#a8906a'); rc(g, 1, 1, 10, 1, '#d9a870'); });
 mkIcon('gift', 12, 12, g => { rc(g, 1, 5, 10, 6, '#d9573f'); rc(g, 1, 3, 10, 3, '#e8786a'); rc(g, 5, 3, 2, 8, '#f2b630'); rc(g, 3, 1, 3, 2, '#f2b630'); rc(g, 6, 1, 3, 2, '#f2b630'); rc(g, 1, 5, 10, 1, '#a8382a'); });
 mkIcon('ad', 12, 12, g => { rc(g, 0, 1, 12, 9, '#3a3050'); rc(g, 0, 1, 12, 1, '#5a4a70'); for (let i = 0; i < 4; i++) rc(g, 4 + i, 3 + i, 1, 5 - i * 2 > 0 ? 5 - i * 2 : 1, '#fff'); rc(g, 4, 3, 1, 5, '#fff'); rc(g, 5, 4, 1, 3, '#fff'); rc(g, 6, 5, 1, 1, '#fff'); });
 mkIcon('flame', 10, 12, g => { for (let y = 0; y < 12; y++) for (let x = 0; x < 10; x++) { const dx = (x - 4.5) / 4.6, t = y / 11, w = (t < .3 ? t * 1.5 : 1) * (1 - Math.pow(Math.abs(dx), 2)) ; const r = Math.abs(dx) < (t < .25 ? t * 2.4 : 1 - Math.pow((t - .25) / .8, 2) * .45) * .95; if (r) px(g, x, y, y > 7 && Math.abs(dx) < .45 ? '#ffe27a' : (y > 5 ? '#ff9a3a' : '#e8502a')); } });
 mkIcon('crown', 12, 10, g => { rc(g, 1, 4, 10, 5, '#f2b630'); for (const x of [1, 5, 9]) rc(g, x, 1, 2, 4, '#f2b630'); rc(g, 1, 8, 10, 1, '#c78a1a'); px(g, 3, 6, '#d9304a'); px(g, 6, 6, '#5aa7c9'); px(g, 8, 6, '#d9304a'); rc(g, 2, 4, 8, 1, '#ffe27a'); });
 mkIcon('lock', 10, 12, g => { rc(g, 2, 1, 6, 5, 'rgba(0,0,0,0)'); rc(g, 2, 2, 1, 4, '#8a94a0'); rc(g, 7, 2, 1, 4, '#8a94a0'); rc(g, 3, 1, 4, 1, '#8a94a0'); rc(g, 1, 5, 8, 6, '#c8a040'); rc(g, 1, 5, 8, 1, '#e8c860'); rc(g, 4, 7, 2, 2, '#5a3a10'); });
 mkIcon('check', 10, 10, g => { for (const [x, y] of [[1, 5], [2, 6], [3, 7], [4, 6], [5, 5], [6, 4], [7, 3], [8, 2]]) { rc(g, x, y, 2, 2, '#4aa03a'); } });
 mkIcon('heart', 10, 9, g => { for (const [y, a, b] of [[0, 1, 3], [0, 6, 8], [1, 0, 4], [1, 5, 9], [2, 0, 9], [3, 0, 9], [4, 1, 8], [5, 2, 7], [6, 3, 6], [7, 4, 5]]) rc(g, a, y, b - a + 1, 1, '#e8506a'); px(g, 2, 1, '#ffb0c0'); });
 mkIcon('angry', 10, 10, g => { for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { const dx = (x - 4.5) / 4.8, dy = (y - 4.5) / 4.8; if (dx * dx + dy * dy <= 1) px(g, x, y, '#e8503a'); } rc(g, 2, 3, 3, 1, INK); rc(g, 6, 3, 3, 1, INK); rc(g, 3, 7, 4, 1, INK); });
 mkIcon('hat', 12, 12, g => { rc(g, 2, 7, 8, 3, '#fff6e0'); rc(g, 1, 2, 10, 5, '#fff6e0'); rc(g, 2, 1, 8, 1, '#fff6e0'); rc(g, 2, 9, 8, 1, '#d8c8a0'); rc(g, 9, 3, 1, 4, '#e6d6b0'); });
 mkIcon('help', 10, 12, g => { rc(g, 2, 1, 6, 2, '#5aa7c9'); rc(g, 6, 3, 2, 3, '#5aa7c9'); rc(g, 4, 5, 3, 2, '#5aa7c9'); rc(g, 4, 8, 2, 2, '#5aa7c9'); rc(g, 2, 1, 6, 1, '#9fd3e6'); });
 mkIcon('al', 8, 12, g => { for (let i = 0; i < 6; i++) rc(g, 6 - i, 1 + i, i + 1, 1, '#fff6e0'), rc(g, 6 - i, 11 - i, i + 1, 1, '#fff6e0'); });
 mkIcon('ar', 8, 12, g => { for (let i = 0; i < 6; i++) rc(g, 1, 1 + i, i + 1, 1, '#fff6e0'), rc(g, 1, 11 - i, i + 1, 1, '#fff6e0'); });
 mkIcon('x', 8, 8, g => { for (let i = 0; i < 8; i++) { px(g, i, i, '#fff'); px(g, 7 - i, i, '#fff'); } });
 mkIcon('petrin', 14, 12, g => { rc(g, 1, 5, 12, 5, '#9aa4ae'); rc(g, 2, 10, 10, 1, '#6a727a'); rc(g, 3, 3, 8, 3, '#f2dfb5'); rc(g, 1, 5, 12, 1, '#d0d8e0'); });
 mkIcon('four', 14, 12, g => { rc(g, 1, 1, 12, 10, '#a8553a'); rc(g, 3, 4, 8, 6, '#2a1410'); rc(g, 4, 7, 6, 3, '#ff9a3a'); rc(g, 5, 8, 4, 2, '#ffe27a'); rc(g, 1, 1, 12, 1, '#c8704c'); });
 mkIcon('brick', 14, 12, g => { for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) rc(g, 1 + c * 4 + (r % 2) * 2, 1 + r * 3, 3, 2, r % 2 ? '#c0603f' : '#a8553a'); });
 mkIcon('therm', 8, 14, g => { rc(g, 3, 0, 2, 9, '#fff6e0'); rc(g, 3, 4, 2, 6, '#d9304a'); rc(g, 1, 9, 6, 4, '#d9304a'); rc(g, 2, 10, 2, 1, '#ff8a8a'); });
 mkIcon('rack', 14, 12, g => { rc(g, 1, 0, 2, 12, '#8a5a3a'); rc(g, 11, 0, 2, 12, '#8a5a3a'); for (const y of [3, 7, 11]) rc(g, 1, y, 12, 1, '#b57c4e'); rc(g, 4, 1, 4, 2, '#f2dfb5'); rc(g, 6, 5, 4, 2, '#f2dfb5'); });
 mkIcon('levain', 12, 12, g => { rc(g, 2, 3, 8, 8, '#a8d8e0'); rc(g, 2, 2, 8, 1, '#8a5a3a'); rc(g, 3, 6, 6, 5, '#f2dfb5'); px(g, 4, 7, '#fff'); px(g, 7, 8, '#fff'); px(g, 5, 9, '#fff'); });
 mkIcon('vitr', 14, 12, g => { rc(g, 1, 2, 12, 9, '#c8e8f0'); rc(g, 1, 2, 12, 1, '#fff'); rc(g, 1, 10, 12, 2, '#8a5a3a'); rc(g, 4, 6, 3, 3, '#d9963f'); rc(g, 8, 6, 3, 3, '#e8a850'); });
 mkIcon('compt', 14, 12, g => { rc(g, 0, 2, 14, 3, '#d9a870'); rc(g, 1, 5, 12, 6, '#8a5a3a'); rc(g, 2, 6, 4, 4, '#a8683a'); rc(g, 8, 6, 4, 4, '#a8683a'); });
 mkIcon('caisse', 14, 12, g => { rc(g, 1, 4, 12, 7, '#6a727a'); rc(g, 2, 1, 7, 3, '#fff6e0'); rc(g, 3, 6, 8, 2, '#c8d0d8'); rc(g, 3, 9, 3, 1, '#f2b630'); });
 mkIcon('ensei', 14, 12, g => { rc(g, 1, 2, 12, 7, '#3a2a4a'); rc(g, 2, 3, 10, 5, '#f2b630'); rc(g, 4, 4, 6, 3, '#fff6e0'); rc(g, 6, 9, 2, 3, '#8a5a3a'); });
 mkIcon('appr', 12, 12, g => { rc(g, 2, 0, 8, 4, '#fff6e0'); rc(g, 3, 4, 6, 4, '#f4d0a8'); rc(g, 4, 5, 1, 1, INK); rc(g, 7, 5, 1, 1, INK); rc(g, 2, 8, 8, 4, '#fff6e0'); });
}
/* ---- décors ---- */
const ART = {};
function brickFill(g, x, y, w, h, base, mortar, bw, bh, sd) { K.seed(sd); rc(g, x, y, w, h, mortar);
 for (let r = 0; r * bh < h; r++) { const off = (r % 2) * (bw >> 1); for (let cx = -off; cx < w; cx += bw) { const c = mix(base, K.rnd() < .5 ? '#ffffff' : '#000000', .04 + K.rnd() * .08), x0 = Math.max(0, cx), x1 = Math.min(w, cx + bw - 1), hh = Math.min(bh - 1, h - r * bh);
  if (x1 > x0 && hh > 0) { rc(g, x + x0, y + r * bh, x1 - x0, hh, c); rc(g, x + x0, y + r * bh, x1 - x0, 1, lite(c, .18)); } } } }
const OVEN_COL = ['#a8553a', '#8c8c96', '#5e5e6c', '#b8683a', '#d8b040'];
const SLOT_X = [6, 72], SLOT_Y = [12, 39, 66];
ART.oven = OVEN_COL.map((b, lv) => K.canvas(142, 96, g => {
 brickFill(g, 0, 8, 142, 88, b, dark(b, .45), 10, 5, 100 + lv);
 rc(g, 0, 0, 142, 9, dark(b, .35)); rc(g, 0, 0, 142, 2, lite(b, .3)); rc(g, 0, 8, 142, 1, INK);
 if (lv >= 2) { for (const x of [3, 136]) rc(g, x, 8, 3, 88, lv === 2 ? '#3a3a46' : lv === 3 ? '#e8a060' : '#ffe27a'); }
 for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const x = SLOT_X[c], y = SLOT_Y[r]; rc(g, x - 2, y - 2, 68, 28, INK); rc(g, x - 1, y - 1, 66, 26, lv >= 3 ? lite(b, .3) : '#4a3a34'); rc(g, x, y, 64, 24, '#241008'); rc(g, x, y, 64, 3, '#150a06'); rc(g, x, y + 21, 64, 3, '#38201a'); }
 if (lv === 4) for (let x = 6; x < 140; x += 8) px(g, x, 4, '#fff6b0');
}));
ART.rack = K.canvas(104, 96, g => {
 rc(g, 0, 0, 104, 96, '#6a4128'); rc(g, 2, 2, 100, 92, '#8a5a3a'); K.seed(7); for (let i = 0; i < 60; i++) px(g, 2 + K.rnd() * 100, 2 + K.rnd() * 92, '#7a4c30');
 for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const x = 3 + c * 50, y = 10 + r * 27; rc(g, x - 1, y - 1, 50, 26, '#4a2a18'); rc(g, x, y, 48, 24, '#f0e4c8'); for (let k = 0; k < 48; k += 4) rc(g, x + k, y, 1, 24, '#e6d6b2'); rc(g, x, y + 21, 48, 3, '#d8c49a'); rc(g, x, y, 48, 2, '#6a4128'); }
 rc(g, 0, 0, 104, 8, '#5a3420'); rc(g, 0, 0, 104, 2, '#a8683a'); rc(g, 0, 94, 104, 2, '#3a2010');
});
ART.garn = K.canvas(64, 96, g => {
 rc(g, 0, 0, 64, 96, '#b8b0a8'); rc(g, 1, 1, 62, 94, '#e8e2da'); rc(g, 0, 0, 64, 8, '#8a5a3a'); rc(g, 0, 0, 64, 2, '#c98a50');
 for (let r = 0; r < 3; r++) { const y = 10 + r * 27; rc(g, 3, y - 1, 58, 26, '#6a727a'); rc(g, 4, y, 56, 24, '#fdfaf2'); rc(g, 4, y + 21, 56, 3, '#e6e0d4'); }
 rc(g, 6, 2, 5, 5, '#d9304a'); rc(g, 6, 2, 5, 1, '#f06a7a'); rc(g, 14, 2, 5, 5, '#f2dc4a'); rc(g, 22, 2, 5, 5, '#4a5a9a'); rc(g, 48, 1, 4, 7, '#fff6e0'); rc(g, 54, 1, 4, 7, '#c88a5a');
});
function petrinArt(lv) { const mc = ['#b57c4e', '#c8d0d8', '#9aa4ae', '#d8a040', '#f2c84a'][lv];
 return K.canvas(88, 96, g => {
  rc(g, 4, 60, 80, 6, '#c98a50'); rc(g, 4, 60, 80, 2, '#e8b078'); rc(g, 4, 66, 80, 2, '#6a4128'); rc(g, 8, 68, 6, 26, '#8a5a3a'); rc(g, 74, 68, 6, 26, '#8a5a3a'); rc(g, 8, 68, 6, 26, '#8a5a3a'); rc(g, 8, 68, 2, 26, '#a8683a'); rc(g, 74, 68, 2, 26, '#a8683a'); rc(g, 8, 84, 72, 3, '#8a5a3a'); rc(g, 8, 84, 72, 1, '#a8683a');
  for (let y = 0; y < 18; y++) for (let x = 0; x < 58; x++) { const dx = (x - 29) / 29, dy = (y - 1) / 18; if (dx * dx + dy * dy <= 1 && y >= 0) px(g, 15 + x, 40 + y, dx * dx + dy * dy > .78 ? dark(mc, .35) : (dx < -.2 && dy < .3 ? lite(mc, .35) : mc)); }
  rc(g, 15, 40, 58, 2, lite(mc, .5)); rc(g, 17, 41, 54, 2, '#4a3a30');
  if (lv >= 2) { rc(g, 66, 8, 7, 50, lv === 2 ? '#6a727a' : lv === 3 ? '#b87a30' : '#d8a830'); rc(g, 66, 8, 2, 50, '#d8e0e8'); rc(g, 40, 8, 33, 8, lv === 2 ? '#6a727a' : lv === 3 ? '#b87a30' : '#d8a830'); rc(g, 40, 8, 33, 2, '#d8e0e8'); rc(g, 42, 16, 3, 20, '#4a4a54'); rc(g, 38, 34, 11, 3, '#4a4a54'); }
  rc(g, 4, 40, 18, 20, '#f6f0e0'); rc(g, 4, 40, 18, 3, '#d8d0bc'); rc(g, 6, 48, 14, 6, '#d9573f'); rc(g, 9, 49, 8, 1, '#fff6e0'); rc(g, 4, 58, 18, 2, '#c8c0a8');
  rc(g, 58, 56, 14, 4, '#c8a070'); rc(g, 56, 57, 2, 2, '#a8683a'); rc(g, 72, 57, 2, 2, '#a8683a');
 }); }
ART.petrin = [0, 1, 2, 3, 4].map(petrinArt);
ART.kwall = K.canvas(480, 44, g => { rc(g, 0, 0, 480, 44, '#e8e4dc'); for (let y = 0; y < 44; y += 6) { rc(g, 0, y + 5, 480, 1, '#c8c2b6'); for (let x = -((y / 6) % 2) * 8; x < 480; x += 16) rc(g, x + 15, y, 1, 6, '#c8c2b6'); rc(g, 0, y, 480, 1, '#f6f2ea'); } rc(g, 0, 40, 480, 4, '#a8683a'); rc(g, 0, 40, 480, 1, '#d9a870'); rc(g, 0, 0, 480, 2, 'rgba(60,30,20,.18)'); });
/* murs (480x80) */
const wallCache = {}, floorCache = {}, cptCache = {}, awnCache = {}, sigCache = {};
function getWall(i) { if (wallCache[i]) return wallCache[i]; return wallCache[i] = K.canvas(480, 80, g => {
 if (i === 0) { for (let x = 0; x < 480; x += 8) rc(g, x, 0, 8, 80, (x / 8) % 2 ? '#f0dcaa' : '#f8e8bc'); for (let x = 0; x < 480; x += 8) rc(g, x, 0, 1, 80, '#e8d0a0'); }
 else if (i === 1) { rc(g, 0, 0, 480, 80, '#f0bcc6'); for (let y = 4; y < 80; y += 12) for (let x = ((y / 12) % 2) * 8 + 2; x < 480; x += 16) { px(g, x, y, '#fff6e0'); px(g, x - 1, y, '#e8789a'); px(g, x + 1, y, '#e8789a'); px(g, x, y - 1, '#e8789a'); px(g, x, y + 1, '#e8789a'); px(g, x, y + 4, '#7ab060'); px(g, x + 1, y + 5, '#7ab060'); } }
 else if (i === 2) { for (let x = 0; x < 480; x += 10) { rc(g, x, 0, 10, 80, (x / 10) % 2 ? '#a8723e' : '#b87e46'); rc(g, x, 0, 1, 80, '#5a3418'); K.seed(x); for (let k = 0; k < 6; k++) px(g, x + 2 + K.rnd() * 6, K.rnd() * 80, '#8a5a30'); } }
 else if (i === 3) { rc(g, 0, 0, 480, 80, '#e8f4f6'); for (let y = 0; y < 80; y += 12) for (let x = 0; x < 480; x += 12) { rc(g, x + 1, y + 1, 11, 11, '#8cc4dc'); rc(g, x + 1, y + 1, 11, 1, '#b4e0f0'); rc(g, x + 1, y + 11, 11, 1, '#6aa8c4'); px(g, x + 3, y + 3, '#fff'); } }
 else if (i === 4) { rc(g, 0, 0, 480, 80, '#a8c08a'); for (let y = 0; y < 80; y += 16) for (let x = ((y / 16) % 2) * 8; x < 480; x += 16) { for (let k = 0; k < 6; k++) { rc(g, x + 8 - k, y + 2 + k, k * 2 + 1, 1, '#92ae76'); rc(g, x + 8 - k, y + 12 - k, k * 2 + 1, 1, '#92ae76'); } px(g, x + 8, y + 7, '#c8d8a8'); } }
 else { brickFill(g, 0, 0, 480, 80, '#b8654a', '#d8b89a', 14, 7, 44); }
 rc(g, 0, 0, 480, 3, 'rgba(60,30,20,.28)'); rc(g, 0, 3, 480, 2, 'rgba(60,30,20,.12)');
 rc(g, 0, 56, 480, 24, i === 3 ? '#fff6ee' : mix('#b88858', '#fff', .0)); for (let x = 0; x < 480; x += 24) { rc(g, x, 60, 22, 16, i === 3 ? '#e4eef0' : '#c89a68'); rc(g, x, 60, 22, 1, '#e8c898'); rc(g, x + 21, 60, 1, 16, '#8a6038'); } rc(g, 0, 56, 480, 3, '#e8c898'); rc(g, 0, 58, 480, 1, '#8a6038'); rc(g, 0, 76, 480, 4, '#6a4128'); rc(g, 0, 76, 480, 1, '#a8683a');
 }); }
function getFloor(i) { if (floorCache[i]) return floorCache[i]; return floorCache[i] = K.canvas(480, 70, g => { K.seed(30 + i);
 for (let y = 0; y < 70; y += 14) for (let x = 0; x < 480; x += 14) {
  if (i === 0) { const a = ((x + y) / 14) % 2; rc(g, x, y, 14, 14, a ? '#ead9b4' : '#c9a878'); rc(g, x, y, 14, 1, 'rgba(255,255,255,.3)'); rc(g, x, y, 1, 14, 'rgba(255,255,255,.2)'); }
  else if (i === 1) { rc(g, x, y, 14, 14, ((x / 14 + y / 14) % 2) ? '#b8803e' : '#c8904c'); for (let k = 0; k < 14; k += 4) rc(g, x + (((y / 14) % 2) ? k : 0), y + (((y / 14) % 2) ? 0 : k), ((y / 14) % 2) ? 1 : 14, ((y / 14) % 2) ? 14 : 1, '#8a5a2a'); }
  else if (i === 2) { rc(g, x, y, 14, 14, '#7a3a2a'); rc(g, x + 1, y + 1, 13, 13, mix('#cf5c42', K.rnd() < .5 ? '#fff' : '#000', .06)); rc(g, x + 1, y + 1, 13, 1, '#e88a6a'); }
  else if (i === 3) { rc(g, x, y, 14, 14, '#6a6a70'); rc(g, x + 1, y + 1, 13, 13, mix('#aaa6a0', K.rnd() < .5 ? '#fff' : '#000', .08)); rc(g, x + 1, y + 1, 13, 1, '#d0ccc4'); }
  else if (i === 4) { for (let k = 0; k < 14; k += 3) for (let l = 0; l < 14; l += 3) rc(g, x + k, y + l, 2, 2, K.pick(['#5a9ac0', '#f0e6d0', '#d9783c', '#e8c050', '#7ab070'])); rc(g, x, y, 14, 14, 'rgba(255,255,255,.04)'); }
  else { rc(g, x, y, 14, 14, '#e8f4f6'); rc(g, x + 1, y + 1, 12, 12, '#a8d8ec'); rc(g, x + 1, y + 1, 12, 1, '#d4eef8'); px(g, x + 3, y + 3, '#fff'); }
 } rc(g, 0, 0, 480, 3, 'rgba(40,20,10,.3)'); }); }
function getCounter(i) { if (cptCache[i]) return cptCache[i]; return cptCache[i] = K.canvas(480, 18, g => {
 const top = ['#c98a50', '#f4f0ec', '#c98a50', '#fff1d0', '#e8c050'][i], hi = ['#e8b078', '#fff', '#e8b078', '#fff', '#fff0a0'][i];
 rc(g, 0, 0, 480, 8, top); rc(g, 0, 0, 480, 1, hi); rc(g, 0, 7, 480, 1, dark(top, .3));
 if (i === 1) { K.seed(3); for (let k = 0; k < 40; k++) rc(g, K.rnd() * 480, 1 + K.rnd() * 5, 6 + K.rnd() * 8, 1, '#c8c4c8'); }
 for (let x = 0; x < 480; x += 1) { if (i === 0) rc(g, x, 8, 1, 10, (x % 14 === 0) ? '#5a3418' : '#8a5a3a'); }
 if (i === 0) { rc(g, 0, 8, 480, 1, '#6a4128'); rc(g, 0, 15, 480, 3, '#6a4128'); rc(g, 0, 12, 480, 1, '#e0b048'); }
 else if (i === 1) { rc(g, 0, 8, 480, 10, '#d4d0cc'); for (let x = 0; x < 480; x += 40) { rc(g, x + 2, 10, 36, 6, '#e8e4e0'); rc(g, x + 2, 10, 36, 1, '#fff'); rc(g, x, 8, 1, 10, '#e0b048'); } rc(g, 0, 17, 480, 1, '#8a8480'); }
 else if (i === 2) { for (let y = 0; y < 10; y += 3) for (let x = 0; x < 480; x += 3) rc(g, x, 8 + y, 3, 3, ((x / 3 + y / 3) % 2) ? '#fff6ee' : '#d9573f'); rc(g, 0, 8, 480, 1, '#a83a2a'); }
 else if (i === 3) { rc(g, 0, 8, 480, 10, '#5a9ac0'); for (let x = 0; x < 480; x += 6) { rc(g, x, 9, 1, 9, '#3a7a9a'); rc(g, x + 1, 9, 1, 9, '#7ab8d8'); } rc(g, 0, 8, 480, 1, '#2a5a7a'); rc(g, 0, 16, 480, 2, '#3a7a9a'); }
 else { rc(g, 0, 8, 480, 10, '#c89a30'); for (let x = 0; x < 480; x += 48) { rc(g, x + 3, 10, 42, 6, '#bfe4f0'); rc(g, x + 3, 10, 42, 1, '#fff'); rc(g, x + 6, 12, 8, 1, 'rgba(255,255,255,.7)'); rc(g, x + 8, 14, 5, 1, 'rgba(255,255,255,.5)'); rc(g, x, 8, 3, 10, '#e8c050'); } rc(g, 0, 16, 480, 2, '#8a6a14'); }
 }); }
function getAwning(i) { if (awnCache[i]) return awnCache[i]; const col = AWN[i]; return awnCache[i] = K.canvas(480, 18, g => {
 for (let s = 0; s < 40; s++) { const x0 = s * 12, c = s % 2 ? '#fff6e0' : col; rc(g, x0, 0, 12, 11, c); for (let k = 0; k < 6; k++) { const w = Math.round(Math.sqrt(36 - k * k)); rc(g, x0 + 6 - w, 11 + k, w * 2, 1, c); } rc(g, x0, 0, 12, 2, lite(c, .25)); rc(g, x0, 9, 12, 2, dark(c, .15)); rc(g, x0 + 11, 0, 1, 12, dark(c, .2)); }
 rc(g, 0, 0, 480, 1, dark(col, .5));
 }); }
const SIGC = [['#8a5a3a', '#fff1d0'], ['#3a4048', '#fff'], ['#2a2a30', '#f2d078'], ['#e8c050', '#5a3010']];
function getSign(i) { if (sigCache[i]) return sigCache[i]; const c = SIGC[i]; return sigCache[i] = K.canvas(94, 20, g => {
 rc(g, 0, 2, 94, 18, INK); rc(g, 1, 3, 92, 16, c[0]); rc(g, 1, 3, 92, 1, lite(c[0], .3)); rc(g, 1, 18, 92, 1, dark(c[0], .3)); rc(g, 6, 0, 2, 3, '#6a727a'); rc(g, 86, 0, 2, 3, '#6a727a');
 if (i === 2) { for (const x of [3, 88]) { rc(g, x, 6, 3, 3, '#f2d078'); rc(g, x, 12, 3, 3, '#f2d078'); } } if (i === 3) { for (let x = 3; x < 92; x += 4) px(g, x, 4, '#fff0a0'); }
 }); }
/* objets de décor */
const OBJ = [];
OBJ[0] = outl(K.canvas(14, 16, g => { rc(g, 3, 10, 8, 6, '#c8683a'); rc(g, 2, 9, 10, 2, '#d9804a'); rc(g, 3, 15, 8, 1, '#8a4020'); for (const [x, y, w] of [[2, 5, 4], [7, 4, 5], [4, 1, 5], [8, 7, 4], [1, 8, 3]]) { rc(g, x, y, w, 3, '#5aa04a'); rc(g, x, y, w, 1, '#8acc6a'); } rc(g, 6, 4, 2, 6, '#3f7a35'); }));
OBJ[1] = outl(K.canvas(16, 16, g => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const dx = (x - 7.5) / 8, dy = (y - 7.5) / 8, d = dx * dx + dy * dy; if (d <= 1) px(g, x, y, d > .72 ? '#8a5a3a' : '#fff6e0'); } for (const [x, y] of [[7, 1], [7, 13], [1, 7], [13, 7]]) rc(g, x, y, 2, 2, INK); }));
OBJ[2] = outl(K.canvas(16, 11, g => { const m = '#e8903a'; for (let y = 0; y < 11; y++) for (let x = 0; x < 16; x++) { const dx = (x - 8) / 8, dy = (y - 6.5) / 4.8; if (dx * dx + dy * dy <= 1) px(g, x, y, dy > .5 ? dark(m, .3) : m); } rc(g, 11, 2, 4, 4, m); rc(g, 11, 0, 1, 2, m); rc(g, 14, 0, 1, 2, m); px(g, 12, 3, INK); px(g, 14, 3, INK); for (const x of [4, 7]) rc(g, x, 3, 1, 4, '#c8702a'); rc(g, 0, 7, 3, 2, '#fff6e0'); }));
OBJ[3] = outl(K.canvas(16, 12, g => { rc(g, 0, 3, 16, 9, '#a8683a'); rc(g, 0, 3, 16, 1, '#d9a870'); rc(g, 2, 5, 7, 5, '#3a2a20'); for (let y = 6; y < 10; y += 2) rc(g, 3, y, 5, 1, '#6a5a50'); for (const [x, y] of [[11, 5], [11, 8]]) { rc(g, x, y, 3, 2, '#e8c860'); } rc(g, 13, 0, 1, 3, '#aaa'); }));
OBJ[4] = outl(K.canvas(20, 16, g => { rc(g, 0, 0, 20, 16, '#e0b048'); rc(g, 2, 2, 16, 12, '#9fd3e6'); rc(g, 2, 9, 16, 5, '#7ab060'); rc(g, 6, 8, 8, 3, '#5a8a48'); rc(g, 12, 3, 4, 3, '#fff'); rc(g, 4, 5, 3, 3, '#e8c850'); rc(g, 0, 0, 20, 1, '#fff0a0'); }));
OBJ[5] = outl(K.canvas(12, 20, g => { rc(g, 3, 17, 6, 3, '#6a727a'); rc(g, 5, 8, 2, 10, '#8a94a0'); rc(g, 1, 2, 10, 7, '#f2b630'); rc(g, 2, 1, 8, 1, '#f2b630'); rc(g, 1, 2, 10, 1, '#ffe27a'); rc(g, 2, 8, 8, 1, '#c78a1a'); }));
OBJ[6] = outl(K.canvas(12, 18, g => { rc(g, 3, 11, 6, 7, '#9fd3e6'); rc(g, 3, 11, 6, 1, '#fff'); rc(g, 5, 7, 2, 5, '#3f7a35'); for (const [x, y, c] of [[1, 3, '#e8789a'], [4, 1, '#f2dc4a'], [7, 3, '#fff6e0'], [3, 6, '#e8789a'], [7, 6, '#f2dc4a']]) { rc(g, x, y, 3, 3, c); px(g, x + 1, y + 1, '#c8302a'); } }));
OBJ[7] = outl(K.canvas(14, 12, g => { for (let i = 0; i < 4; i++) { rc(g, 1 + i * 3, 2 + (i % 2) * 2, 3, 6, ['#d9573f', '#f2b630', '#5aa7c9', '#6fae4a'][i]); } rc(g, 0, 1, 14, 1, '#8a5a3a'); }));
const OBJ_NAMES = ['plant', 'clock', 'cat', 'radio', 'painting', 'lamp', 'bouquet', 'bunting'];
/* village dehors */
ART.village = K.canvas(168, 48, g => { K.seed(9);
 for (let x = 0; x < 168; x++) { const h = 14 + Math.sin(x / 19) * 5 + Math.sin(x / 7) * 1.4; rc(g, x, 40 - h, 1, h + 8, '#a8d08a'); }
 for (let x = 0; x < 168; x++) { const h = 8 + Math.sin(x / 13 + 2) * 4; rc(g, x, 44 - h, 1, h + 4, '#8cc070'); }
 const houses = [[6, '#f6e0b8', '#c8503a'], [40, '#f0b0b8', '#6a727a'], [74, '#b8d8e8', '#c8503a'], [108, '#f6e6a0', '#8a5a4a'], [142, '#e8c8a0', '#c8503a']];
 for (const [x, w, r] of houses.map(h => [h[0], h[1], h[2]])) { }
 for (const [x, wc, rc2] of houses) { const hh = 14 + (x % 3) * 3; rc(g, x, 44 - hh, 24, hh, wc); rc(g, x, 44 - hh, 24, 1, lite(wc, .4)); for (let k = 0; k < 9; k++) rc(g, x - 2 + k * 3, 44 - hh - 1 - (k < 5 ? k : 8 - k) * 1, 3, (k < 5 ? k : 8 - k) + 2, rc2); rc(g, x - 2, 44 - hh - 1, 28, 2, rc2); rc(g, x + 3, 44 - hh + 4, 5, 5, '#6a98b8'); rc(g, x + 14, 44 - hh + 4, 5, 5, '#6a98b8'); rc(g, x + 3, 44 - hh + 4, 5, 1, '#fff'); rc(g, x + 10, 44 - 7, 4, 7, '#8a5a3a'); rc(g, x + 19, 44 - hh - 6, 3, 6, '#8a5a4a'); }
 rc(g, 58, 4, 12, 26, '#e0c8a0'); rc(g, 56, 2, 16, 4, '#8a5a4a'); rc(g, 60, 8, 8, 8, '#fff6e0'); rc(g, 63, 10, 1, 3, INK); rc(g, 63, 12, 3, 1, INK); for (let k = 0; k < 6; k++) rc(g, 58 + k, 2 - k * 0, 1, 1, '#8a5a4a');
 for (const x of [24, 96, 130, 160]) { rc(g, x, 30, 2, 12, '#6a4128'); for (let y = 0; y < 14; y++) for (let xx = 0; xx < 14; xx++) { const dx = (xx - 7) / 7, dy = (y - 7) / 7; if (dx * dx + dy * dy <= 1) px(g, x - 6 + xx, 22 + y - 4, dy > .3 ? '#4a8a3a' : (dx < -.2 && dy < 0 ? '#8cc860' : '#62a84a')); } }
 rc(g, 0, 42, 168, 6, '#d8c090'); K.seed(5); for (let i = 0; i < 40; i++) px(g, K.rnd() * 168, 42 + K.rnd() * 6, '#c0a870'); rc(g, 0, 42, 168, 1, '#e8d8a8');
});
ART.stall = outl(K.canvas(26, 20, g => { rc(g, 1, 8, 24, 12, '#c98a50'); rc(g, 0, 2, 26, 7, '#d9573f'); for (let x = 0; x < 26; x += 6) rc(g, x, 2, 3, 7, '#fff6e0'); rc(g, 3, 9, 4, 3, '#6fae4a'); rc(g, 9, 9, 4, 3, '#f2b630'); rc(g, 15, 9, 4, 3, '#d9304a'); }));
/* chat */
function catArt(f) { return outl(K.canvas(16, 12, g => { const m = '#8a8a96', d = '#5a5a66'; rc(g, 3, 4, 10, 5, m); rc(g, 12, 2, 4, 4, m); px(g, 12, 1, m); px(g, 15, 1, m); px(g, 13, 3, '#ffe27a'); px(g, 15, 3, '#ffe27a'); rc(g, 3, 4, 10, 1, lite(m, .3)); rc(g, 0, 3 - f, 3, 2, m); rc(g, 4, 9, 2, 3 - f, d); rc(g, 10, 9, 2, 2 + f, d); for (const x of [5, 8]) rc(g, x, 5, 1, 3, d); })); }
ART.cat = [catArt(0), catArt(1)];
/* personnages fixes */
const BAKER = { skin: '#f4d0a8', hair: '#6a4020', hs: 2, shirt: '#5aa7c9', pants: '#4a5a7a', apron: true, hat: 'toque' };
const GRAN = { skin: '#f4d0a8', hair: '#ddd', hs: 2, shirt: '#8a64b8', pants: '#4a4a5a', glass: true, apron: true };
const APPR = { skin: '#e8b88a', hair: '#3a2418', hs: 0, shirt: '#c85a4a', pants: '#6a4a3a', apron: true, hat: 'cap', hatc: '#fff6e0' };
function buildArt() { buildIcons(); ART.icon = R.map(makeIcon);
 ART.burnt = R.map((r, i) => K.canvas(18, 18, g => { g.drawImage(ART.icon[i], 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(30,14,8,.72)'; g.fillRect(0, 0, 18, 18); }));
 ART.raw = R.map((r, i) => K.canvas(18, 18, g => { g.drawImage(ART.icon[i], 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(250,238,210,.72)'; g.fillRect(0, 0, 18, 18); }));
 ART.baker = [0, 1, 2, 3].map(f => person(BAKER, f)); ART.gran = [0, 1, 2, 3].map(f => person(GRAN, f)); ART.appr = [0, 1, 2, 3].map(f => person(APPR, f));
 ART.dough = outl(K.canvas(14, 10, g => { const m = Mk(); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const dx = (x + .5 - 7) / 6.8, dy = (y + .5 - 5) / 4.6; if (dx * dx + dy * dy <= 1 && x < 14 && y < 10) px(g, x, y, dy > .4 ? '#d8c08a' : dx < -.2 && dy < -.1 ? '#fff4d8' : '#f2dfb5'); } }));
 ART.door = K.canvas(46, 66, g => { rc(g, 0, 0, 46, 66, INK); rc(g, 1, 1, 44, 64, '#8a5a3a'); rc(g, 4, 4, 38, 52, '#b8e0ec'); rc(g, 4, 4, 38, 52, 'rgba(255,255,255,.1)'); rc(g, 22, 4, 2, 52, '#8a5a3a'); rc(g, 4, 28, 38, 2, '#8a5a3a'); for (const [x, y] of [[8, 8], [12, 12], [28, 34], [32, 38]]) rc(g, x, y, 6, 1, 'rgba(255,255,255,.7)'); rc(g, 4, 56, 38, 8, '#a8683a'); rc(g, 5, 58, 36, 4, '#8a5a3a'); rc(g, 36, 32, 3, 8, '#e0b048'); rc(g, 0, 0, 46, 2, '#c98a50'); });
 ART.gran.portrait = K.canvas(40, 28, g => { g.imageSmoothingEnabled = false; g.drawImage(ART.gran[0], 0, 0, 18, 14, 1, 1, 36, 28); });
}
/* ================= LOGIQUE ================= */
const SLOTX = [110, 185, 260, 335, 410];
const ST_X = { petrin: 48, rack: 150, oven: 278, garn: 386 };
const G = { cust: [], spawnT: 4, evT: 95, rush: 0, rain: 0, cat: null, shake: 0, toasts: [], say: [], tipT: 80, playing: false, streak: 0, apprT: 1, ambT: 0, gameplayOn: false,
 baker: { x: 60, tx: 60, work: 0, f: 0, ft: 0 }, appr: { x: 300, tx: 300, work: 0, f: 0, ft: 0 }, ovenPos: 0, closing: false, openSign: 1 };
const ui = { scene: 'title', modal: null, mt: 0, fade: null, tab: 0, page: 0, tip: '', mtip: '', mini: null, bar: 0, confirm: false, ph: 0 };
const TIPS = [
 ['Un pétrissage parfait donne une pièce de plus par fournée.', 'A perfect knead gives one extra piece per batch.'],
 ['Sors le pain quand la barre est verte : la cuisson parfaite rapporte 50 % de plus.', 'Take the bread out in the green zone: a perfect bake earns 50% more.'],
 ['Les pourboires sont plus gros quand le client n\'a pas attendu.', 'Tips are bigger when the customer hasn\'t waited long.'],
 ['Le mercredi et le samedi, c\'est jour de marché : plus de monde et des prix plus doux !', 'Wednesdays and Saturdays are market days: more people and better prices!'],
 ['Ne laisse pas la vitrine vide : les clients commandent ce que tu as en stock.', 'Keep the display stocked: customers like to order what you have.'],
 ['Un décor soigné rend les clients plus patients et plus généreux.', 'A nice decor makes customers more patient and generous.'],
 ['Les gâteaux et les tartes se garnissent au plan de garniture, à droite des fours.', 'Cakes and tarts are decorated at the garnish table, right of the ovens.'],
 ['La mairie récompense les bons boulangers : va voir le parchemin !', 'The town hall rewards good bakers: check the scroll!'],
 ['Un chat rôde parfois sur le comptoir : chasse-le avant qu\'il ne vole un gâteau !', 'A cat sometimes prowls the counter: shoo it before it steals a cake!']
];
function say(txt, dur) { G.say.push({ txt, t: 0, dur: dur || 7 }); if (G.say.length > 3) G.say.shift(); }
function toast(txt, col) { G.toasts.push({ txt, t: 0, col: col || '#fff6e0' }); if (G.toasts.length > 4) G.toasts.shift(); }
function saveNow() { S.savedAt = Date.now(); K.save(S); }
function gameplay(on) { if (G.gameplayOn !== on) { G.gameplayOn = on; K.platform.gameplay(on); } }
function inProcess(id) { let n = 0; for (const s of S.proof) if (s && s.id === id) n += s.n || 1; for (const s of S.oven) if (s && s.id === id) n += s.n; for (const s of S.garn) if (s.id === id) n += s.n; return n; }
function gainXp(n) { S.xp += n; while (S.lvl < MAXLVL && S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; K.sfx.good(); toast(T('Réputation ' + S.lvl + ' !', 'Reputation ' + S.lvl + '!'), '#ffe27a'); K.burst(240, 60, 24, { colors: ['#ffe27a', '#fff', '#f2b630'], speed: 80, up: 40 });
  const nw = R.filter(r => r.lvl === S.lvl).length; if (nw) say(T('Réputation ' + S.lvl + ' ! ' + nw + ' nouvelle' + (nw > 1 ? 's' : '') + ' recette' + (nw > 1 ? 's' : '') + ' à la boutique de recettes.', 'Reputation ' + S.lvl + '! ' + nw + ' new recipe' + (nw > 1 ? 's' : '') + ' in the recipe shop.')); }
 if (S.lvl >= MAXLVL) S.xp = Math.min(S.xp, xpNeed(MAXLVL) - 1); }
function addMoney(n) { S.money += n; S.st.earned += n; S.dd.earned += n; }
function addStock(id, n, m) { const a = S.stock[id] || (S.stock[id] = []); let lost = 0; for (let i = 0; i < n; i++) { if (a.length < stockCap()) a.push(m); else lost++; } if (lost) toast(T('Vitrine pleine : ' + lost + ' perdu' + (lost > 1 ? 's' : ''), 'Display full: ' + lost + ' lost')); S.stock[id].sort((p, q) => p - q); }
function zoneOf(o) { const r = R[o.id], sp = bakeSpeed(), Tt = r.bake, w = perfW() * sp, gr = 3.4 * sp, p = o.p; if (p < Tt * 0.72) return 0; if (p < Tt) return 1; if (p <= Tt + w) return 2; if (p <= Tt + w + gr) return 3; return 4; }
const ZMULT = [0, 0.8, 1.5, 1.0];
/* ---- pétrissage / levée / cuisson ---- */
function freeProof() { for (let i = 0; i < nProof(); i++) if (!S.proof[i]) return i; return -1; }
function freeOven() { for (let i = 0; i < nOven(); i++) if (!S.oven[i]) return i; return -1; }
function startKnead(id) {
 const idx = freeProof(); if (idx < 0) { toast(T('Étagère de levée pleine !', 'Proofing rack full!'), '#ffb0a0'); K.sfx.bad(); return; }
 const lv = up('petrin'), n = Math.max(3, 6 - (lv >> 1) + R[id].hard), ap = 0.95 + 0.05 * lv, beats = []; for (let i = 0; i < n; i++) beats.push({ T: 1.3 + i * 1.05, r: -1 });
 S.proof[idx] = { id, kneading: true, n: 0, q: 0, t: 0, dur: 1 };
 ui.mini = { type: 'knead', id, idx, t: 0, beats, ap, tolP: 0.085 + 0.014 * lv, tolG: 0.2 + 0.02 * lv, fb: [], squash: 0, done: false, tickN: -1, fin: 0 };
 S.last = id; G.baker.tx = ST_X.petrin; G.baker.work = 99; gameplay(true);
}
function finishKnead(m) {
 let sum = 0; for (const b of m.beats) sum += b.r < 0 ? 0 : b.r; const sc = sum / m.beats.length; const r = R[m.id];
 const nUnits = r.yield + (sc >= 0.95 ? 1 : 0), dur = r.proof * (1 - 0.1 * up('levain'));
 S.proof[m.idx] = { id: m.id, n: nUnits, q: 0.5 + 0.5 * sc, t: 0, dur, ready: false }; S.st.kneads++; if (sc >= 0.9) S.st.kperf++;
 K.sfx.thud(); if (sc >= 0.8) K.sfx.good(); G.baker.work = 0.6;
 if (sc >= 0.95) { toast(T('Pâte parfaite ! +1 pièce', 'Perfect dough! +1 piece'), '#ffe27a'); } ui.mini = null; }
function cancelKnead(m) { S.proof[m.idx] = null; ui.mini = null; G.baker.work = 0; }
function toOven(i, byAppr) {
 const p = S.proof[i]; if (!p || p.kneading || p.t < p.dur) return false; const j = freeOven(); if (j < 0) { if (!byAppr) { toast(T('Les fours sont pleins !', 'Ovens are full!'), '#ffb0a0'); K.sfx.bad(); } return false; }
 S.oven[j] = { id: p.id, q: p.q, n: p.n, p: 0, ding: false, smoke: false }; S.proof[i] = null; S.st.ovens = (S.st.ovens || 0) + 1; K.sfx.whoosh(); K.burst(ST_X.oven, 180, 6, { colors: ['#ffb060', '#ff7a30'], speed: 30, up: 30 }); (byAppr ? G.appr : G.baker).tx = ST_X.oven; (byAppr ? G.appr : G.baker).work = 0.5; return true;
}
function takeOut(j, byAppr) {
 const o = S.oven[j]; if (!o) return; const z = zoneOf(o), r = R[o.id], bx = oven_x(j), by = oven_y(j);
 if (z === 0) { if (!byAppr) { fl(T('Pas encore cuit', 'Not baked yet'), bx + 30, by, '#ffd0a0'); K.sfx.bad(); } return; }
 if (z === 4) { S.oven[j] = null; S.st.burnt++; K.sfx.bad(); fl(T('Brûlé !', 'Burnt!'), bx + 30, by, '#ff8a70'); K.burst(bx + 30, by + 10, 10, { colors: ['#444', '#666', '#222'], speed: 24, up: 40, g: -30 }); return; }
 if (r.garn && S.garn.length >= 3) { if (!byAppr) toast(T('Plan de garniture plein !', 'Garnish table full!'), '#ffb0a0'); return; }
 const m = ZMULT[z] * (0.9 + 0.2 * o.q); S.oven[j] = null; S.st.bakes[o.id] = (S.st.bakes[o.id] || 0) + o.n; if (z === 2) { S.st.perfect++; fl(T('Parfait !', 'Perfect!'), bx + 30, by, '#ffe27a'); K.sfx.coin(); K.burst(bx + 30, by + 10, 14, { colors: ['#ffe27a', '#fff', '#ffb040'], speed: 50, up: 30 }); } else K.sfx.pop();
 if (r.garn) S.garn.push({ id: o.id, m, n: o.n }); else addStock(o.id, o.n, m);
 (byAppr ? G.appr : G.baker).tx = ST_X.oven; (byAppr ? G.appr : G.baker).work = 0.5;
}
function startGarnish(k) { const g = S.garn[k]; if (!g) return; const pts = []; for (let i = 0; i < 4; i++) pts.push({ x: 0.2 + Math.random() * 0.6, y: 0.2 + Math.random() * 0.5, T: 0.6 + i * 1.15, hit: 0 }); ui.mini = { type: 'garn', k, t: 0, pts, fb: [], done: false, fin: 0 }; G.baker.tx = ST_X.garn; G.baker.work = 99; }
function finishGarnish(k, g) { const e = S.garn[k]; if (!e) return; S.garn.splice(k, 1); addStock(e.id, e.n, e.m * (1 + 0.3 * g)); K.sfx.good(); G.baker.work = 0.5; }
/* ---- clients ---- */
function genOrder(type) {
 let n = 1 + (Math.random() < .4 ? 1 : 0) + (S.lvl >= 6 && Math.random() < .25 ? 1 : 0); if (type === 'vip') n++; if (type === 'critic') n = 2 + (S.lvl > 6 ? 1 : 0);
 const pool = S.own.slice(), out = [];
 for (let k = 0; k < n; k++) { let id;
  if (type === 'critic') { const top = pool.slice().sort((a, b) => R[b].price - R[a].price).slice(0, 4); id = K.pick(top); }
  else { const stocked = pool.filter(i => stockOf(i) > 0 || inProcess(i) > 0); id = stocked.length && Math.random() < .6 ? K.pick(stocked) : (Math.random() < .5 ? K.pick(pool.slice(-6)) : K.pick(pool)); }
  out.push(id); }
 return out; }
function spawn(forceType) {
 const used = G.cust.map(c => c.slot), free = []; for (let i = 0; i < nSlots(); i++) if (!used.includes(i)) free.push(i); if (!free.length) return null;
 const type = forceType || (S.vipT > 0 && Math.random() < .45 ? 'vip' : 'normal'), look = lookRand(type);
 const patMax = Math.max(26, 42 - S.lvl * .9) * (1 + 0.007 * charm()) * (type === 'vip' ? 1.7 : 1) * (type === 'critic' ? 1.8 : 1) * (G.rain > 0 ? 1.3 : 1);
 const c = { type, slot: K.pick(free), x: 28, state: 'in', look, fr: personFrames(look), order: genOrder(type), patMax, pat: patMax, wt: Math.random() * 6, needQ: type === 'critic' ? 1.3 : 0, happy: false, walk: 0, appear: 0 };
 G.cust.push(c); K.sfx.tone(1568, .12, { vol: .06, type: 'sine' }); K.sfx.tone(2093, .2, { vol: .05, type: 'sine', delay: .1 }); return c; }
function haveList(c) { const used = {}, res = []; for (const id of c.order) { const a = (S.stock[id] || []).filter(m => m >= (c.needQ || 0)); used[id] = (used[id] || 0) + 1; res.push(a.length >= used[id]); } return res; }
function canServe(c) { return haveList(c).every(Boolean); }
function serve(c, byAppr) {
 if (c.state !== 'wait') return false;
 if (!canServe(c)) { if (!byAppr) { const hv = haveList(c), i = hv.indexOf(false); fl(T('Il manque : ', 'Missing: ') + R[c.order[i]].name, SLOTX[c.slot], 60, '#ffb0a0'); K.sfx.bad(); } return false; }
 let base = 0; for (const id of c.order) { const a = S.stock[id]; let bi = -1; for (let i = 0; i < a.length; i++) if (a[i] >= (c.needQ || 0) && (bi < 0 || a[i] > a[bi])) bi = i; base += R[id].price * a[bi]; a.splice(bi, 1); S.st.sold++; S.st.cat[R[id].cat]++; S.dd.sold++; }
 const pm = (1 + 0.08 * up('caisse')) * (market() ? 1.15 : 1) * (c.type === 'vip' ? 3 : 1) * (c.type === 'critic' ? 3 : 1) * (1 + Math.min(.25, G.streak * .05));
 const tip = base * pm * 0.4 * Math.max(0, c.pat / c.patMax) * (1 + 0.01 * charm()), total = Math.max(1, Math.round(base * pm + tip));
 addMoney(total); S.dd.tips += Math.round(tip); S.st.tips += Math.round(tip); S.st.served++; if (market()) S.st.mkt++; if (c.type === 'vip') S.st.vip++; if (c.type === 'critic') { S.st.crit++; gainXp(80); say(T('Le critique sourit : « Un pain d\'exception ! » Ta réputation grandit.', 'The critic smiles: "An exceptional bread!" Your reputation grows.')); }
 gainXp(Math.round(base * 0.45 + 2)); G.streak++; c.state = 'leave'; c.happy = true;
 const cx = SLOTX[c.slot]; fl('+' + total, cx, 66, '#ffe27a'); K.burst(cx, 100, 8, { colors: ['#ffe27a', '#fff', '#f2b630'], speed: 50, up: 40 }); K.sfx.coin(); G.shake = 0.12;
 if (byAppr) { G.appr.tx = cx; G.appr.work = 0.4; } else { G.baker.work = 0.3; } return true; }
function pickAuto() { const want = {}; for (const c of G.cust) if (c.state === 'wait') for (const id of c.order) want[id] = (want[id] || 0) + 1;
 let best = -1, bs = -99; for (const id of S.own) { const sc = (want[id] || 0) * 5 - (stockOf(id) + inProcess(id)) * 1 + R[id].price * .01 - (stockOf(id) >= stockCap() - 2 ? 50 : 0); if (sc > bs) { bs = sc; best = id; } } return bs > -4 ? best : -1; }
function apprTick() { const L = up('appr'); if (L < 1 || ui.mini) return;
 for (let j = 0; j < nOven(); j++) { const o = S.oven[j]; if (o && (zoneOf(o) === 4 || zoneOf(o) === 2 && !(R[o.id].garn && S.garn.length >= 3))) { takeOut(j, true); return; } }
 for (let i = 0; i < nProof(); i++) { const p = S.proof[i]; if (p && !p.kneading && p.t >= p.dur && freeOven() >= 0) { toOven(i, true); return; } }
 if (L >= 2) { if (S.garn.length) { finishGarnish(0, 0.5); G.appr.tx = ST_X.garn; G.appr.work = .5; return; } for (const c of G.cust) if (c.state === 'wait' && canServe(c)) { serve(c, true); return; } }
 if (L >= 3) { const i = freeProof(); if (i >= 0) { const id = pickAuto(); if (id >= 0) { const r = R[id]; S.proof[i] = { id, n: r.yield, q: 0.5 + 0.5 * 0.72, t: 0, dur: r.proof * (1 - 0.1 * up('levain')), ready: false }; G.appr.tx = ST_X.petrin; G.appr.work = .6; K.sfx.thud(); } } } }
/* ---- événements ---- */
function startEvent() {
 const opts = ['rush', 'rain', 'flour']; if (S.lvl >= 3) opts.push('cat', 'cat'); if (S.lvl >= 6) opts.push('critic'); const e = K.pick(opts);
 if (e === 'rush') { G.rush = 40; G.spawnT = 0.5; toast(T('Sortie d\'école ! Beaucoup de clients !', 'School\'s out! Lots of customers!'), '#ffe27a'); K.sfx.good(); }
 else if (e === 'rain') { G.rain = 60; toast(T('Il pleut : les clients sont plus patients.', 'It rains: customers are more patient.'), '#9fd3e6'); }
 else if (e === 'flour') { const g = 20 + S.lvl * 15; addMoney(g); toast(T('Livraison offerte : +' + g + ' pièces !', 'Free delivery: +' + g + ' coins!'), '#ffe27a'); K.sfx.coin(); fl('+' + g, 240, 150, '#ffe27a'); }
 else if (e === 'cat') { G.cat = { x: -20, t: 0, f: 0, steal: false, flee: false }; toast(T('Un chat rôde sur le comptoir !', 'A cat prowls the counter!'), '#ffd0a0'); K.sfx.tone(700, .2, { to: 400, type: 'triangle', vol: .08 }); }
 else if (e === 'critic') { if (spawn('critic')) toast(T('Un critique gastronomique entre !', 'A food critic walks in!'), '#ffe27a'); } }
function updateCat(dt) { const c = G.cat; if (!c) return; c.t += dt; c.f = Math.floor(c.t * 6) % 2;
 if (!c.flee) { c.x += 34 * dt; if (!c.steal && c.x > 230) { c.steal = true; const ks = Object.keys(S.stock).filter(k => S.stock[k].length); if (ks.length) { const k = K.pick(ks); S.stock[k].pop(); fl(T('Le chat vole ', 'The cat stole ') + R[k].name + '!', 240, 96, '#ffb0a0'); K.sfx.bad(); } c.flee = true; } }
 else { c.x += 120 * dt; } if (c.x > 500) G.cat = null; }
/* ---- boucle du monde ---- */
function world(dt) {
 if (!G.playing) return;
 S.tod += dt; if (S.turbo > 0) S.turbo = Math.max(0, S.turbo - dt); if (S.vipT > 0) S.vipT = Math.max(0, S.vipT - dt); if (G.rush > 0) G.rush -= dt; if (G.rain > 0) G.rain -= dt;
 const sp = bakeSpeed();
 for (let i = 0; i < 6; i++) { const p = S.proof[i]; if (p && !p.kneading) { p.t += dt; if (p.t >= p.dur && !p.ready) { p.ready = true; K.sfx.tone(988, .1, { vol: .06, type: 'triangle' }); } } }
 for (let j = 0; j < 6; j++) { const o = S.oven[j]; if (o) { o.p += dt * sp; const z = zoneOf(o); if (z === 2 && !o.ding) { o.ding = true; K.sfx.tone(1568, .12, { vol: .09, type: 'sine' }); K.sfx.tone(2093, .25, { vol: .08, type: 'sine', delay: .1 }); } if (z === 4 && !o.smoke) { o.smoke = true; K.sfx.bad(); fl(T('Ça brûle !', 'Burning!'), oven_x(j) + 30, oven_y(j), '#ff8a70'); } } }
 G.spawnT -= dt;
 if (G.spawnT <= 0 && S.tod < DAYLEN - 14) { spawn(); const base = Math.max(3.6, 11 - S.lvl * .38) * Math.pow(.92, up('ensei')) / (market() ? 1.5 : 1) / (G.rush > 0 ? 2.6 : 1) / (S.vipT > 0 ? 1.3 : 1); G.spawnT = base * (0.8 + Math.random() * 0.4); }
 for (let i = G.cust.length - 1; i >= 0; i--) { const c = G.cust[i]; c.wt += dt; c.appear = Math.min(1, c.appear + dt * 3); const tx = SLOTX[c.slot];
  if (c.state === 'in') { c.x += 70 * dt; c.walk += dt; if (c.x >= tx) { c.x = tx; c.state = 'wait'; } }
  else if (c.state === 'wait') { c.pat -= dt * (G.rain > 0 ? 0.8 : 1); if (c.pat <= 0) { c.state = 'leave'; c.happy = false; c.angry = true; G.streak = 0; S.dd.lost++; K.sfx.bad(); fl('!', tx, 80, '#ff8a70'); } if (S.tod >= DAYLEN) { c.state = 'leave'; } }
  else { c.x -= 80 * dt; c.walk += dt; if (c.x < 30) G.cust.splice(i, 1); } }
 updateCat(dt);
 G.evT -= dt; if (G.evT <= 0 && S.tod < DAYLEN - 30 && S.lvl >= 2) { startEvent(); G.evT = 100 + Math.random() * 90; }
 G.apprT -= dt; if (G.apprT <= 0) { G.apprT = Math.max(.6, 1.5 - .25 * up('appr')); apprTick(); }
 G.tipT -= dt; if (G.tipT <= 0) { G.tipT = 85 + Math.random() * 30; if (!G.say.length) say(T(...K.pick(TIPS)), 8); }
 if (S.tod >= DAYLEN && !G.closing) endDay();
 tutorial();
}
function endDay() { G.closing = true; for (const c of G.cust) c.state = 'leave'; K.sfx.good(); gameplay(false); openModal('dayend'); S.dd.dayNo = S.day; saveNow(); K.platform.score(S.st.earned); }
function nextDay() {
 const go = () => { S.day++; S.tod = 0; S.dd = { sold: 0, earned: 0, tips: 0, lost: 0, bonusAd: 0 }; G.closing = false; G.cust = []; G.streak = 0; G.spawnT = 3; if (market()) { toast(T('C\'est jour de marché ! Plus de clients.', 'It\'s market day! More customers.'), '#ffe27a'); } saveNow(); closeModal(); gameplay(true); };
 K.ads.interstitial().then(go, go); }
function tutorial() {
 const t = S.tut, st = S.st;
 const steps = [
  [() => true, T('Bienvenue au fournil, je suis Bertille, l\'ancienne boulangère ! Touche la baguette en bas de l\'écran pour pétrir.', 'Welcome to the bakery! I\'m Bertille, the old baker. Tap the baguette at the bottom to knead.')],
  [() => st.kneads >= 1, T('Bien pétri ! La pâte lève sur l\'étagère. Touche-la quand elle est prête pour l\'enfourner.', 'Well kneaded! The dough rises on the rack. Tap it when ready to put it in the oven.')],
  [() => (st.ovens || 0) >= 1, T('Surveille le minuteur : sors la fournée quand la barre est verte, c\'est la cuisson parfaite !', 'Watch the timer: take it out in the green zone for a perfect bake!')],
  [() => totalStock() > 0, T('Du pain tout chaud ! Touche un client pour le servir quand ta vitrine contient sa commande.', 'Fresh bread! Tap a customer to serve them when your display has their order.')],
  [() => st.served >= 1, T('Premier client servi ! Avec tes pièces, passe à l\'Atelier (le marteau) pour t\'améliorer.', 'First customer served! Use your coins at the Workshop (the hammer) to upgrade.')],
  [() => S.lvl >= 2, T('Réputation 2 ! Les nouvelles recettes s\'achètent dans le livre. Chaque recette rapporte plus.', 'Reputation 2! New recipes are bought in the book. Each pays more.')],
  [() => S.day >= 2, T('Le mercredi et le samedi, c\'est jour de marché : plus de monde ! Pense aussi au décor.', 'Wednesday and Saturday are market days: more people! Consider decorating too.')],
  [() => S.lvl >= 3, T('La mairie a des petits services à te confier : touche le parchemin pour les quêtes.', 'The town hall has small jobs for you: tap the scroll for quests.')],
  [() => S.money >= 260 && up('appr') < 1, T('Tu as de quoi embaucher Pierrot, mon apprenti ! Il t\'aidera au fournil (Atelier, onglet Équipe).', 'You can afford my apprentice Pierrot! He\'ll help out (Workshop, Team tab).')]
 ];
 if (t < steps.length && steps[t][0]() && !G.say.length && !ui.modal) { say(steps[t][1], 7); S.tut++; }
}
function questDone(i) { return S.qdone.includes(i); }
function claimQuest(i) { const q = QS[i]; if (questDone(i) || q.v(S) < q.g) return; S.qdone.push(i); addMoney(q.r); gainXp(Math.round(q.r * .15)); K.sfx.good(); K.burst(240, 135, 20, { colors: ['#ffe27a', '#fff'], speed: 80, up: 40 }); toast(T('Quête terminée : +' + q.r + ' pièces', 'Quest complete: +' + q.r + ' coins'), '#ffe27a'); }
function claimable() { let n = 0; for (let i = 0; i < QS.length; i++) if (!questDone(i) && QS[i].v(S) >= QS[i].g) n++; return n; }
const todayStr = () => new Date().toISOString().slice(0, 10);
const giftReady = () => S.gift !== todayStr();
function claimGift() { if (!giftReady()) return; S.gift = todayStr(); const g = 40 + 60 * S.lvl; addMoney(g); const id = S.own[S.own.length - 1]; addStock(id, 3, 1.2); K.sfx.good(); K.burst(450, 150, 20, { colors: ['#ffe27a', '#fff', '#e8506a'], speed: 80, up: 50 }); toast(T('Panier du jour : +' + g + ' pièces et 3× ' + R[id].name, 'Daily basket: +' + g + ' coins and 3× ' + R[id].name), '#ffe27a'); saveNow(); }
function buyRecipe(id) { const r = R[id]; if (S.own.includes(id) || S.money < r.cost || S.lvl < r.lvl) return; S.money -= r.cost; S.own.push(id); S.own.sort((a, b) => a - b); K.sfx.good(); K.burst(240, 135, 14, { colors: ['#ffe27a', '#fff'], speed: 70, up: 30 }); toast(T('Nouvelle recette : ' + r.name, 'New recipe: ' + r.name), '#ffe27a'); saveNow(); }
function buyUp(u) { const l = up(u.id); if (l >= u.max || S.money < u.cost[l]) return; S.money -= u.cost[l]; S.up[u.id] = l + 1; K.sfx.good(); K.burst(240, 135, 14, { colors: ['#ffe27a', '#fff'], speed: 70, up: 30 }); toast(T(u.fr + ' amélioré !', u.en + ' upgraded!'), '#ffe27a'); if (u.id === 'appr') G.appr.x = 300; saveNow(); }
function decOwned(k, i) { return S.decOwn[k].includes(i); }
function decAct(k, i) { const d = DEC[k][i], own = decOwned(k, i);
 if (!own) { if (S.money < d[2]) return; S.money -= d[2]; S.decOwn[k].push(i); K.sfx.good(); K.burst(240, 135, 10, { colors: ['#ffe27a', '#fff'], speed: 60, up: 30 }); if (k === 'obj') S.dec.obj.push(i); else S.dec[k] = i; }
 else { K.sfx.click(); if (k === 'obj') { const p = S.dec.obj.indexOf(i); if (p >= 0) S.dec.obj.splice(p, 1); else S.dec.obj.push(i); } else S.dec[k] = i; }
 saveNow(); }
const oven_x = j => 208 + SLOT_X[j & 1], oven_y = j => 138 + SLOT_Y[j >> 1];
/* ================= RENDU ================= */
const ease = t => { t = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - t, 3); };
const inside = (x, y, w, h) => K.hit(K.ptr.x, K.ptr.y, x, y, w, h);
const freeUI = () => !ui.modal && !ui.mini && !K.ads.busy();
function clicked(x, y, w, h) { if (!freeUI()) return false; if (K.ptr.clicked && inside(x, y, w, h)) { K.ptr.clicked = false; return true; } return false; }
function tip(s, x, y, w, h) { if (freeUI() && inside(x, y, w, h)) ui.tip = s; }
function fillEll(cx, cy, rx, ry, col) { const c = K.ctx; c.fillStyle = col; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + .0001)))); c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); } }
function circ(cx, cy, r, col) { const c = K.ctx; c.fillStyle = col; let x = r, y = 0, e = 1 - r; while (x >= y) { for (const [a, b] of [[x, y], [y, x], [-x, y], [-y, x], [x, -y], [y, -x], [-x, -y], [-y, -x]]) c.fillRect(cx + a, cy + b, 1, 1); y++; if (e < 0) e += 2 * y + 1; else { x--; e += 2 * (y - x) + 1; } } }
function rect(x, y, w, h, col) { K.ctx.fillStyle = col; K.ctx.fillRect(x | 0, y | 0, w | 0, h | 0); }
function line(x0, y0, x1, y1, col) { const c = K.ctx; c.fillStyle = col; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); }
const SKY = [[6, '#f19c7e', '#fde1a8'], [8, '#8fcbe8', '#d8f0f0'], [13, '#6db8ea', '#cfeaf5'], [17, '#8fc0e0', '#f8dca8'], [19, '#d7826a', '#f6b27a']];
function skyAt(h) { let i = 0; while (i < SKY.length - 2 && h > SKY[i + 1][0]) i++; const a = SKY[i], b = SKY[i + 1], t = K.clamp((h - a[0]) / (b[0] - a[0]), 0, 1); return [mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
function ico(name, x, y, o) { K.draw(ICON[name], x, y, o); }
const cloudSpr = K.canvas(30, 10, g => { for (const [x, y, r] of [[8, 6, 4], [14, 4, 4], [21, 6, 4], [15, 7, 4]]) for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r) px(g, x + xx, y + yy, yy > 1 ? '#e6eef4' : '#fff'); });
/* ---------- boutique ---------- */
function drawWindow() {
 const c = K.ctx, h = ui.scene === 'title' ? 7 : hourNow(), X = 156, Y = 36;
 rect(X, Y, 174, 52, INK); rect(X + 1, Y + 1, 172, 50, '#c98a50'); rect(X + 4, Y + 4, 166, 44, INK);
 const sk = skyAt(h); for (let y = 0; y < 44; y += 2) rect(X + 5, Y + 5 + y, 164, 2, mix(sk[0], sk[1], y / 44));
 c.save(); c.beginPath(); c.rect(X + 5, Y + 5, 164, 42); c.clip();
 if (h < 17.6) { const t = (h - 6) / 11.6, sx = X + 14 + t * 146, sy = Y + 30 - Math.sin(t * Math.PI) * 22; fillEll(sx, sy, 5, 5, '#fff7b8'); fillEll(sx, sy, 3, 3, '#fffde0'); }
 for (let i = 0; i < 3; i++) { const cx = ((K.t * (2 + i) + i * 70) % 220) - 30; K.draw(cloudSpr, X + 5 + cx, Y + 8 + i * 6, { alpha: .9 }); }
 K.draw(ART.village, X + 5, Y + 3);
 if (ui.scene !== 'title' && market()) for (let i = 0; i < 3; i++) K.draw(ART.stall, X + 18 + i * 52, Y + 26 + (i % 2) * 2);
 const wx = [0, 55, 110]; for (let i = 0; i < 3; i++) { const t = (K.t * (7 + i * 2) + wx[i] * 3) % 200 - 20, py = Y + 38 + (i % 2) * 2, col = ['#d9573f', '#4a8ac9', '#e8b030'][i]; rect(X + 5 + t, py - 5, 3, 5, col); rect(X + 5 + t, py - 8, 3, 3, '#f4d0a8'); rect(X + 5 + t + (K.t * 6 % 2 < 1 ? 0 : 1), py, 1, 2, INK); }
 for (let i = 0; i < 4; i++) { const sm = (K.t * 6 + i * 6) % 22; rect(X + 58 + Math.sin(sm / 3 + i) * 2, Y + 14 - sm, 3, 3, 'rgba(255,255,255,' + (0.5 - sm / 50) + ')'); }
 for (let i = 0; i < 2; i++) { const bx = (K.t * 14 + i * 90) % 190 - 10, by = Y + 12 + Math.sin(K.t * 2 + i) * 4 + i * 8; px(c, X + bx, by + (K.t * 8 % 2 < 1 ? 0 : 1), '#3a3a50'); px(c, X + bx + 1, by + 1, '#3a3a50'); px(c, X + bx + 2, by + (K.t * 8 % 2 < 1 ? 0 : 1), '#3a3a50'); }
 if (G.rain > 0 && ui.scene !== 'title') { rect(X + 5, Y + 5, 164, 44, 'rgba(70,90,120,.3)'); c.fillStyle = '#e4f2ff'; for (let i = 0; i < 40; i++) { const rx = (i * 37 + K.t * 30) % 164, ry = (i * 53 + K.t * 130) % 44; c.fillRect(X + 5 + rx, Y + 5 + ry, 1, 4); } }
 c.restore();
 rect(X + 86, Y + 4, 2, 44, '#c98a50'); rect(X + 4, Y + 26, 166, 2, '#c98a50'); rect(X + 86, Y + 4, 1, 44, '#e8b078');
 rect(X - 4, Y + 50, 182, 5, INK); rect(X - 3, Y + 50, 180, 3, '#e8b078'); rect(X - 3, Y + 52, 180, 1, '#a8683a');
 if (ui.scene !== 'title' && h < 9.5) { const a = .13 * (1 - (h - 6) / 3.5); for (let k = 0; k < 3; k++) for (let y = 90; y < 116; y++) rect(X + 14 + k * 50 + (y - 90) * .9, y, 14, 1, 'rgba(255,238,170,' + a + ')'); }
}
function hand(cx, cy, a, len, col) { line(cx, cy, cx + Math.round(Math.sin(a) * len), cy - Math.round(Math.cos(a) * len), col); }
function drawShopBG() {
 const c = K.ctx; K.draw(getWall(S.dec.mur), 0, 18);
 c.drawImage(getFloor(S.dec.sol), 0, 0, 480, 18, 0, 98, 480, 18); rect(0, 96, 480, 2, '#6a4128'); rect(0, 98, 480, 1, 'rgba(255,255,255,.2)');
 drawWindow();
 K.draw(ART.door, 5, 34);
 const open = !G.closing; rect(18, 56, 20, 9, INK); rect(19, 57, 18, 7, open ? '#6fae4a' : '#d9573f'); rect(24, 58, 6, 5, '#fff6e0');
 const bell = Math.sin(K.t * 7) * (G.cust.some(q => q.state === 'in' && q.x < 60) ? 3 : 0); rect(41 + bell, 38, 3, 4, '#f2b630'); rect(40, 36, 5, 2, '#a8683a');
 K.draw(getSign(S.dec.sig), 56, 36); K.text(T('Boulangerie', 'Bakery'), 103, 38, { align: 'c', size: 16, color: SIGC[S.dec.sig][1], shadow: SIGC[S.dec.sig][0] === '#e8c050' ? false : '#00000066' });
 rect(59, 60, 88, 34, INK); rect(60, 61, 86, 32, '#a8683a'); rect(62, 63, 82, 28, '#2e3a34'); rect(62, 63, 82, 1, '#4a5a52');
 K.text(T(DAYS_FULL_FR, DAYS_FULL_EN)[dow(S.day)], 103, 64, { align: 'c', size: 16, color: '#e8f0e0' });
 K.text(market() ? T('Marché !', 'Market!') : T('Pain frais', 'Fresh bread'), 103, 77, { align: 'c', size: 16, color: market() ? '#ffe27a' : '#f2d8c0' });
 const ob = S.dec.obj;
 if (ob.some(i => [5, 6].includes(i))) { rect(338, 62, 140, 3, INK); rect(338, 62, 140, 2, '#c98a50'); }
 if (ob.some(i => [0, 2, 3].includes(i))) { rect(338, 84, 140, 3, INK); rect(338, 84, 140, 2, '#c98a50'); }
 if (ob.includes(0)) K.draw(OBJ[0], 346, 67); if (ob.includes(2)) { const br = Math.sin(K.t * 1.6) > 0 ? 0 : 1; K.draw(OBJ[2], 376, 72 + br); K.text('z', 394 + Math.sin(K.t) * 2, 62 - (K.t * 8 % 8), { size: 16, color: '#fff6e0', outline: INK, alpha: .8 }); } if (ob.includes(3)) K.draw(OBJ[3], 414, 72);
 if (ob.includes(5)) { K.draw(OBJ[5], 350, 40); rect(344, 46, 24, 14, 'rgba(255,230,140,.10)'); rect(347, 49, 18, 8, 'rgba(255,230,140,.10)'); } if (ob.includes(6)) K.draw(OBJ[6], 382, 43);
 if (ob.includes(1)) { K.draw(OBJ[1], 410, 38); const hh = hourNow(); hand(419, 47, (hh % 12) / 12 * 6.283, 3, INK); hand(419, 47, (hh % 1) * 6.283, 5, INK); }
 if (ob.includes(4)) K.draw(OBJ[4], 446, 40);
 if (ob.includes(7)) { for (let i = 0; i < 12; i++) { const x = 160 + i * 14.5, y = 38 + Math.round(Math.sin(i / 11 * 3.14) * 4); rect(x, y, 6, 1, '#8a5a3a'); const col = ['#d9573f', '#f2b630', '#5aa7c9', '#6fae4a'][i % 4]; for (let k = 0; k < 4; k++) rect(x + k, y + 1 + k, 6 - k * 2, 1, col); } }
 if (ob.length === 0 && false) { }
 if (S.dec.mur === 3) for (let i = 0; i < 0; i++) { }
}
function drawCustomer(c) {
 const cx = Math.round(c.x), moving = c.state !== 'wait', fr = moving ? 1 + (Math.floor(c.walk * 7) % 2) : 0, bob = c.state === 'wait' ? (Math.sin(c.wt * 2.4) > 0.6 ? 1 : 0) : 0;
 let al = c.appear; if (c.state === 'leave') al = K.clamp((c.x - 30) / 24, 0, 1) * (c.happy ? 1 : .95);
 const shake = c.state === 'wait' && c.pat / c.patMax < .25 ? (Math.floor(K.t * 14) % 2) : 0;
 K.shadow(cx, 112, 7, 2, .25 * al); K.draw(c.fr[c.state === 'wait' && c.pat / c.patMax < .3 && false ? 3 : fr], cx - 9 + shake, 86 - bob, { alpha: al });
 if (c.type === 'vip') { const sp = Math.floor(K.t * 5 + c.slot) % 6; if (sp < 2) rect(cx - 8 + sp * 8, 90 + sp * 4, 1, 1, '#ffe27a'); }
}
function drawBubble(c) {
 const n = c.order.length, w = n * 20 + 8, h = 34; let bx = Math.round(c.x - w / 2); bx = K.clamp(bx, 2, 478 - w); const by = 46, ok = canServe(c), hv = haveList(c);
 const pul = ok && Math.floor(K.t * 4) % 2;
 K.panel(bx, by, w, h, { fill: c.type === 'vip' ? '#fff2c0' : c.type === 'critic' ? '#e8f0f8' : '#fff1d0', border: ok ? (pul ? '#4aa03a' : '#6fae4a') : (c.type === 'vip' ? '#c78a1a' : P.woodD) });
 const cx = Math.round(c.x); rect(cx - 2, by + h - 3, 5, 3, ok ? '#6fae4a' : P.woodD); rect(cx - 1, by + h, 3, 2, INK); rect(cx, by + h + 1, 1, 2, INK);
 for (let i = 0; i < n; i++) { const ix = bx + 5 + i * 20, id = c.order[i]; K.draw(ART.icon[id], ix, by + 3, { alpha: hv[i] ? 1 : .4 }); if (hv[i]) K.draw(ICON.check, ix + 9, by + 11); }
 const f = K.clamp(c.pat / c.patMax, 0, 1), bw = w - 10; rect(bx + 5, by + 24, bw, 6, INK); rect(bx + 6, by + 25, bw - 2, 4, '#5a4a3a'); rect(bx + 6, by + 25, Math.round((bw - 2) * f), 4, f > .5 ? '#6fae4a' : f > .25 ? '#e8b030' : '#d9573f'); rect(bx + 6, by + 25, Math.round((bw - 2) * f), 1, 'rgba(255,255,255,.35)');
 if (c.type === 'vip') ico('crown', bx + w - 12, by - 8); else if (c.type === 'critic') ico('star', bx + w - 12, by - 9);
 return { x: bx, y: by, w, h };
}
function drawCounter() {
 K.draw(getCounter(S.dec.cpt), 0, 116);
 const ids = Object.keys(S.stock).map(Number).filter(i => S.stock[i].length).sort((a, b) => a - b);
 ids.slice(0, 17).forEach((id, k) => { const x = 58 + k * 24, a = S.stock[id], best = a[a.length - 1]; K.shadow(x + 9, 122, 8, 2, .22); K.draw(ART.icon[id], x, 104 + (Math.sin(K.t * 2 + k) > .95 ? -1 : 0));
  if (best >= 1.35) { const sp = Math.floor(K.t * 4 + k) % 5; if (sp < 2) rect(x + 3 + sp * 9, 106 + sp * 3, 1, 1, '#fff'); }
  K.text(String(a.length), x + 17, 109, { size: 16, align: 'r', color: '#fff', outline: INK }); tip(R[id].name + ' ×' + a.length, x, 104, 18, 18); });
}
function drawShop() {
 drawShopBG();
 const cs = G.cust.slice().sort((a, b) => a.slot - b.slot);
 for (const c of cs) drawCustomer(c);
 K.draw(getAwning(S.dec.auv), 0, 18); rect(0, 36, 480, 2, 'rgba(60,30,20,.2)');
 drawCounter();
 if (G.cat) { const c = G.cat; K.shadow(c.x + 8, 114, 8, 2, .3); K.draw(ART.cat[c.f], c.x, 100 - (c.flee ? 2 : 0)); if (clicked(c.x - 4, 94, 28, 24)) { c.flee = true; S.st.cats++; const b = 5 + S.lvl * 2; addMoney(b); fl(T('Miaou ! +', 'Meow! +') + b, c.x + 8, 88, '#ffe27a'); K.sfx.tone(900, .15, { to: 500, type: 'triangle', vol: .09 }); K.burst(c.x + 8, 108, 8, { colors: ['#fff', '#aaa'], speed: 40, up: 30 }); } tip(T('Un chat ! Touche-le pour le chasser', 'A cat! Tap it to shoo it away'), c.x - 4, 94, 28, 24); }
 for (const c of cs) { if (c.state !== 'wait') continue; const b = drawBubble(c);
  if (clicked(b.x, b.y, b.w, 112 - b.y)) serve(c, false);
  tip(canServe(c) ? T('Touche pour servir', 'Tap to serve') : T('Il manque des produits en vitrine', 'Missing items in the display'), b.x, b.y, b.w, 112 - b.y); }
}
/* ---------- cuisine ---------- */
function charDraw(ch, spr, y0) { const dx = ch.tx - ch.x; if (Math.abs(dx) > 1) { ch.x += Math.sign(dx) * Math.min(Math.abs(dx), 95 * K.dt); ch.ft += K.dt; } if (ch.work > 0 && ch.work < 90) ch.work -= K.dt; const moving = Math.abs(dx) > 1;
 const f = moving ? 1 + (Math.floor(ch.ft * 8) % 2) : (ch.work > 0 ? 3 : 0), bob = (ch.work > 0 && !moving) ? Math.floor(K.t * 8) % 2 : 0; K.shadow(ch.x, y0 + 1, 7, 2, .3); K.draw(spr[f], ch.x - 9, y0 - 25 + bob); }
function drawKitchen() {
 const c = K.ctx; K.draw(ART.kwall, 0, 134); c.drawImage(getFloor(S.dec.sol), 0, 0, 480, 58, 0, 178, 480, 58); rect(0, 176, 480, 2, '#6a4128');
 for (const [x, y] of [[170, 140], [330, 140]]) { rect(x, y, 1, 10, INK); rect(x - 3, y + 10, 7, 5, '#b87a30'); rect(x - 3, y + 10, 7, 1, '#e8b060'); }
 /* pétrin */
 const pl = up('petrin'); K.draw(ART.petrin[pl], 4, 138);
 const kneading = ui.mini && ui.mini.type === 'knead'; const sq = kneading ? ui.mini.squash : 0; fillEll(48, 182 - sq * 2, 18, 7 - sq * 2, '#d8c08a'); fillEll(48, 181 - sq * 2, 17, 6 - sq * 2, '#f2dfb5'); fillEll(44, 178 - sq * 2, 7, 2, '#fff4d8');
 if (kneading) { if (Math.random() < .25) K.burst(48, 175, 1, { colors: ['#fff', '#f6f0e0'], speed: 20, up: 20, life: .6 }); }
 if (clicked(4, 138, 88, 88)) { if (S.own.includes(S.last)) startKnead(S.last); }
 tip(T('Pétrin (niv. ' + (pl + 1) + ') — touche pour refaire la dernière recette', 'Kneader (lv ' + (pl + 1) + ') — tap to repeat the last recipe'), 4, 138, 88, 88);
 /* étagère de levée */
 K.draw(ART.rack, 98, 138);
 for (let i = 0; i < 6; i++) { const x = 101 + (i & 1) * 50, y = 148 + (i >> 1) * 27, p = S.proof[i];
  if (i >= nProof()) { rect(x, y, 48, 24, 'rgba(30,18,10,.62)'); ico('lock', x + 19, y + 6); tip(T('Emplacement verrouillé : améliore l\'étagère à l\'Atelier', 'Locked slot: upgrade the rack at the Workshop'), x, y, 48, 24); continue; }
  if (!p) continue;
  if (p.kneading) { K.text('...', x + 24, y + 4, { size: 16, align: 'c', color: '#8a5a3a' }); continue; }
  const pr = K.clamp(p.t / p.dur, 0, 1), rdy = pr >= 1, sc = 0.7 + 0.3 * pr;
  if (rdy) { const gl = Math.floor(K.t * 3) % 2; rect(x - 1, y - 1, 50, 26, gl ? '#ffe27a' : '#f2b630'); rect(x, y, 48, 24, '#f6ecd0'); K.draw(ART.icon[p.id], x + 3, y + 3); K.text(T('Prêt', 'Go!'), x + 23, y + 2, { size: 16, color: '#3f7a35' }); rect(x + 23, y + 15, 22, 5, INK); rect(x + 24, y + 16, 20, 3, '#6fae4a'); }
  else { K.draw(ART.raw[p.id], x + 12 - Math.round(9 * sc), y + 12 - Math.round(9 * sc), { sx: sc, sy: sc }); K.text(Math.ceil((p.dur - p.t)) + 's', x + 24, y + 2, { size: 16, color: '#5a3a26' }); rect(x + 23, y + 15, 22, 5, INK); rect(x + 24, y + 16, 20, 3, '#c8b890'); rect(x + 24, y + 16, Math.round(20 * pr), 3, '#e8b030'); }
  tip(R[p.id].name + ' ×' + p.n + (rdy ? T(' — touche pour enfourner', ' — tap to bake') : T(' — la pâte lève', ' — dough is rising')), x, y, 48, 24);
  if (rdy && clicked(x, y, 48, 24)) toOven(i, false); }
 /* four */
 const ol = up('four'); const lv = Math.min(4, Math.floor((up('iso') + up('therm')) / 2.5)); K.draw(ART.oven[lv], 208, 138);
 for (let j = 0; j < 6; j++) { const x = oven_x(j), y = oven_y(j), o = S.oven[j];
  if (j >= nOven()) { rect(x, y, 64, 24, '#3a3a44'); rect(x, y, 64, 2, '#5a5a66'); ico('lock', x + 27, y + 6); tip(T('Four verrouillé : améliore les fours à l\'Atelier', 'Locked oven: upgrade ovens at the Workshop'), x, y, 64, 24); continue; }
  if (!o) { const fl = Math.sin(K.t * 3 + j) * .5 + .5; rect(x, y + 20, 64, 4, 'rgba(255,110,30,' + (.12 + fl * .08) + ')'); continue; }
  const r = R[o.id], z = zoneOf(o), sp = bakeSpeed(), Tt = r.bake, w = perfW() * sp, g = 3.4 * sp, flick = .3 + Math.sin(K.t * 9 + j * 2) * .06 + (z === 2 ? .12 : 0);
  rect(x, y, 64, 24, 'rgba(255,120,30,' + flick + ')'); rect(x, y + 12, 64, 12, 'rgba(255,170,50,' + (flick * .7) + ')');
  K.draw(z === 4 ? ART.burnt[o.id] : ART.icon[o.id], x + 3, y + 3 + (z === 2 ? (Math.floor(K.t * 6) % 2 ? -1 : 0) : 0));
  const bx = x + 24, by = y + 16, bw = 37, L = (Tt + w + g) * 1.2, pos = v => Math.round(bw * Math.min(1, v / L));
  rect(bx - 1, by - 1, bw + 2, 7, INK); const segs = [[0, Tt * .72, '#7a8a9a'], [Tt * .72, Tt, '#e8c050'], [Tt, Tt + w, '#6fd04a'], [Tt + w, Tt + w + g, '#e8c050'], [Tt + w + g, L, '#d9304a']];
  for (const s of segs) rect(bx + pos(s[0]), by, Math.max(1, pos(s[1]) - pos(s[0])), 5, s[2]); rect(bx, by, bw, 1, 'rgba(255,255,255,.3)');
  const mx = bx + Math.min(bw - 1, pos(o.p)); rect(mx - 1, by - 2, 3, 9, INK); rect(mx, by - 1, 1, 7, '#fff');
  const txt = z <= 1 ? Math.ceil((Tt - o.p) / sp) + 's' : z === 2 ? T('Top !', 'Now!') : z === 3 ? T('Vite !', 'Quick!') : T('Brûlé', 'Burnt');
  K.text(txt, bx, y + 1, { size: 16, color: z === 2 ? '#a8ff80' : z === 3 ? '#ffd060' : z === 4 ? '#ff8a70' : '#fff6e0', outline: '#241008' });
  if (z >= 2 && Math.random() < .03) K.burst(x + 14, y + 4, 1, { colors: z === 4 ? ['#555', '#333'] : ['#fff', '#ffe'], speed: 6, up: 16, g: -16, life: 1, size: 2 });
  tip(r.name + ' ×' + o.n + ' — ' + [T('trop tôt', 'too early'), T('presque cuit', 'almost done'), T('cuisson parfaite !', 'perfect!'), T('encore bon, mais vite', 'still fine, hurry'), T('brûlé !', 'burnt!')][z], x, y, 64, 24);
  if (clicked(x, y, 64, 24)) takeOut(j, false); }
 /* garniture */
 K.draw(ART.garn, 354, 138);
 for (let k = 0; k < 3; k++) { const x = 358, y = 148 + k * 27, e = S.garn[k]; if (!e) continue; const pu = Math.floor(K.t * 3) % 2; rect(x - 1, y - 1, 58, 26, pu ? '#f06a7a' : '#d9304a'); rect(x, y, 56, 24, '#fdfaf2'); K.draw(ART.icon[e.id], x + 3, y + 3); K.text('×' + e.n, x + 25, y + 4, { size: 16, color: '#5a3a26' }); ico('star', x + 42, y + 7, { alpha: pu ? 1 : .6 });
  tip(T('Touche pour garnir : ', 'Tap to decorate: ') + R[e.id].name, x, y, 56, 24); if (clicked(x, y, 56, 24)) startGarnish(k); }
 charDraw(G.baker, ART.baker, 232);
 if (up('appr') > 0) charDraw(G.appr, ART.appr, 228);
}
/* ---------- HUD et barres ---------- */
function iconBtn(id, icon, x, y, o) { o = o || {}; const hit = K.button(id, '', x, y, 24, 24, { color: o.col || '#c98a50', dark: o.dk || '#6a4128', disabled: !freeUI() }); const ic = ICON[icon]; K.draw(ic, x + 12 - (ic.width >> 1), y + 11 - (ic.height >> 1)); if (o.badge) { rect(x + 15, y - 1, 10, 10, INK); rect(x + 16, y, 8, 8, '#d9304a'); K.text(String(o.badge), x + 20, y - 1, { size: 16, align: 'c', color: '#fff' }); } if (o.pulse && Math.floor(K.t * 2.5) % 2) rect(x + 18, y + 1, 4, 4, '#ffe27a'); return hit && freeUI(); }
function drawMenuButtons() {
 const defs = [['recipes', 'book', T('Boutique de recettes', 'Recipe shop')], ['atelier', 'hammer', T('Atelier : améliorations', 'Workshop: upgrades')], ['decor', 'brush', T('Décoration de la boutique', 'Shop decoration')], ['mairie', 'scroll', T('Mairie : quêtes', 'Town hall: quests')],
  ['bonus', 'ad', T('Bonus (pub facultative)', 'Bonuses (optional ad)')], ['gift', 'gift', giftReady() ? T('Cadeau du jour : à récupérer !', 'Daily gift: ready!') : T('Cadeau du jour (déjà pris)', 'Daily gift (taken)')], ['help', 'help', T('Conseil de Bertille', 'Bertille\'s tip')], ['menu', 'gear', T('Menu', 'Menu')]];
 defs.forEach((d, i) => { const x = 424 + (i & 1) * 27, y = 136 + (i >> 1) * 25, id = d[0]; tip(d[2], x, y, 24, 24);
  const badge = id === 'mairie' ? claimable() : 0, pulse = (id === 'gift' && giftReady()) || (id === 'atelier' && S.money >= 20 && S.up.petrin == null && S.day < 3);
  if (iconBtn('m' + id, d[1], x, y, { badge, pulse, col: id === 'gift' && giftReady() ? '#e8789a' : id === 'bonus' ? '#7a64b8' : '#c98a50', dk: id === 'bonus' ? '#4a3a78' : '#6a4128' })) { if (id === 'gift') claimGift(); else if (id === 'help') say(T(...K.pick(TIPS)), 8); else openModal(id); } });
}
function drawBar() {
 rect(0, 236, 480, 34, INK); rect(0, 237, 480, 33, '#5e3a26'); rect(0, 237, 480, 1, '#a8683a'); rect(0, 238, 480, 1, '#7a4a30');
 const per = 15, nOwn = S.own.length, maxOff = Math.max(0, nOwn - per); ui.bar = K.clamp(ui.bar, 0, maxOff);
 if (nOwn > per) { if (K.button('barl', '', 2, 239, 18, 28, { color: '#8a5a3a', dark: '#4a2a18', disabled: ui.bar <= 0 || !freeUI() }) && freeUI()) ui.bar--; ico('al', 7, 247); if (K.button('barr', '', 460, 239, 18, 28, { color: '#8a5a3a', dark: '#4a2a18', disabled: ui.bar >= maxOff || !freeUI() }) && freeUI()) ui.bar++; ico('ar', 465, 247); if (freeUI() && K.ptr.wheel) ui.bar = K.clamp(ui.bar + K.ptr.wheel, 0, maxOff); }
 const want = {}; for (const c of G.cust) if (c.state === 'wait') for (const id of c.order) want[id] = 1;
 const x0 = nOwn > per ? 22 : 240 - nOwn * 14;
 for (let k = 0; k < Math.min(per, nOwn); k++) { const id = S.own[k + ui.bar], x = x0 + k * 28, y = 238, full = freeProof() < 0, hov = freeUI() && inside(x, y, 26, 31) && !full, st = stockOf(id);
  rect(x, y, 26, 31, INK); rect(x + 1, y + 1, 24, 29, full ? '#8a7a68' : hov ? '#e8b078' : '#c98a50'); rect(x + 1, y + 1, 24, 1, 'rgba(255,255,255,.35)'); rect(x + 1, y + 28, 24, 2, full ? '#6a5a48' : '#8a5a3a');
  K.draw(ART.icon[id], x + 4, y + 1, { alpha: full ? .5 : 1 }); K.text(String(st), x + 13, y + 16, { size: 16, align: 'c', color: st > 0 ? '#e8ffc8' : '#ffb0a0', outline: '#3a1a10' });
  if (want[id] && st === 0 && Math.floor(K.t * 3) % 2) { rect(x + 20, y + 1, 5, 5, INK); rect(x + 21, y + 2, 3, 3, '#ff5a3a'); }
  const r = R[id]; tip(r.name + T(' — vend ' + r.price + ' ×' + r.yield + ' · levée ' + Math.round(r.proof * (1 - .1 * up('levain'))) + ' s · cuisson ' + r.bake + ' s' + (r.garn ? ' · garniture' : ''), ' — sells ' + r.price + ' ×' + r.yield + ' · rise ' + Math.round(r.proof * (1 - .1 * up('levain'))) + 's · bake ' + r.bake + 's' + (r.garn ? ' · decor' : '')), x, y, 26, 31);
  if (clicked(x, y, 26, 31)) { if (full) { toast(T('Étagère de levée pleine !', 'Proofing rack full!'), '#ffb0a0'); K.sfx.bad(); } else startKnead(id); } }
}
function drawHUD() {
 rect(0, 0, 480, 18, INK); rect(0, 0, 480, 17, '#5e3a26'); rect(0, 0, 480, 1, '#a8683a'); rect(0, 16, 480, 1, '#3a2010');
 ico('coin', 3, 3); K.text(K.fmt(S.money), 17, 2, { size: 16, color: '#ffe27a', outline: '#3a1a10' });
 ico('star', 82, 3); K.text(T('Réput. ', 'Rep. ') + S.lvl, 96, 2, { size: 16, color: '#fff6e0', outline: '#3a1a10' });
 const xf = S.lvl >= MAXLVL ? 1 : S.xp / xpNeed(S.lvl); rect(155, 5, 50, 8, INK); rect(156, 6, 48, 6, '#3a2418'); rect(156, 6, Math.round(48 * K.clamp(xf, 0, 1)), 6, '#f2b630'); rect(156, 6, Math.round(48 * K.clamp(xf, 0, 1)), 2, '#ffe27a'); tip(T('Réputation : ' + Math.floor(xf * 100) + ' % vers le niveau suivant', 'Reputation: ' + Math.floor(xf * 100) + '% to next level'), 80, 0, 130, 17);
 const hh = hourNow(), H = Math.floor(hh), M = Math.floor((hh - H) * 6) * 10; ico('clock', 216, 3); K.text(dayName(S.day) + ' ' + S.day + ' ' + H + 'h' + (M < 10 ? '0' : '') + M, 231, 2, { size: 16, color: market() ? '#ffe27a' : '#fff6e0', outline: '#3a1a10' }); tip(market() ? T('Jour de marché : +15 % sur les prix, plus de clients', 'Market day: +15% prices, more customers') : T('Jour ' + S.day, 'Day ' + S.day), 214, 0, 120, 16);
 rect(0, 16, Math.round(480 * K.clamp(S.tod / DAYLEN, 0, 1)), 1, '#ffe27a');
 let bx = 340; if (S.turbo > 0) { ico('flame', bx, 3); K.text(Math.floor(S.turbo / 60) + ':' + String(Math.floor(S.turbo % 60)).padStart(2, '0'), bx + 12, 2, { size: 16, color: '#ffb060', outline: '#3a1a10' }); tip(T('Four turbo : cuisson x2', 'Turbo oven: baking x2'), bx, 0, 46, 16); }
 if (S.vipT > 0) { ico('crown', 396, 4); K.text(Math.floor(S.vipT / 60) + ':' + String(Math.floor(S.vipT % 60)).padStart(2, '0'), 410, 2, { size: 16, color: '#ffe27a', outline: '#3a1a10' }); tip(T('Clients VIP : prix x3', 'VIP customers: prices x3'), 396, 0, 50, 16); }
 muteBtn(452, 0);
}
function muteBtn(x, y) { const m = K.sfx.isMuted(); if (K.button('mute', m ? 'x' : T('son', 'on'), x, y, 26, 18, { color: '#8a7a68', dark: '#5a4a3a', size: 16, disabled: !freeUI() })) { K.sfx.setMuted(!m); S.muted = !m; } }
function drawToasts() { const dt = K.dt; for (let i = G.toasts.length - 1; i >= 0; i--) { const t = G.toasts[i]; t.t += dt; if (t.t > 3.2) G.toasts.splice(i, 1); }
 G.toasts.forEach((t, i) => { const a = Math.min(1, (3.2 - t.t) * 2, t.t * 6), w = K.textW(t.txt, 16) + 14, x = 240 - w / 2, y = 96 + i * 17 + (1 - Math.min(1, t.t * 5)) * -6; K.ctx.globalAlpha = a; rect(x, y, w, 15, INK); rect(x + 1, y + 1, w - 2, 13, '#4a2e1e'); K.text(t.txt, 240, y + 1, { size: 16, align: 'c', color: t.col }); K.ctx.globalAlpha = 1; }); }
function drawSay() {
 const s = G.say[0]; if (!s) return; s.t += ui.modal ? 0 : K.dt; const a = Math.min(1, s.t * 4, (s.dur - s.t) * 4); if (s.t > s.dur) { G.say.shift(); return; }
 const w = 316, lines = K.textLines(s.txt, w - 62, 16), h = lines.length * 13 + 20, x = 6, y = 20 - (1 - Math.min(1, s.t * 4)) * 8;
 K.ctx.globalAlpha = a * .96; K.panel(x, y, w, h, { fill: '#fff6dc', border: '#8a64b8' }); rect(x + 5, y + 5, 40, Math.min(h - 10, 30), '#d8c8e8'); K.draw(ART.gran.portrait, x + 5, y + 4);
 K.text('Bertille', x + 5, y + 5 + 29 - 12 + 0, { size: 16, color: '#8a64b8', alpha: 0 });
 lines.forEach((l, i) => K.text(l, x + 50, y + 5 + i * 13, { size: 16, color: '#4a2e1e' })); K.ctx.globalAlpha = 1;
 if (K.ptr.clicked && inside(x, y, w, h) && !ui.modal) { K.ptr.clicked = false; G.say.shift(); } }
function drawLight() { if (ui.scene !== 'play') return; const h = hourNow(); let a = 0, col = '255,170,100'; if (h < 8.5) a = .16 * (1 - (h - 6) / 2.5); else if (h > 16.5) { a = .24 * ((h - 16.5) / 2.5); col = '255,120,40'; }
 if (a > .01) rect(0, 18, 480, 218, 'rgba(' + col + ',' + a.toFixed(3) + ')'); K.ctx.fillStyle = 'rgba(255,240,200,.55)'; for (let i = 0; i < 10; i++) { const x = (i * 71 + K.t * 4 + Math.sin(K.t * .6 + i) * 8) % 480, y = 40 + ((i * 37 + K.t * 3) % 150); K.ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } }
function drawTip() { if (K.ptr.x !== ui.lpx || K.ptr.y !== ui.lpy) { ui.lpx = K.ptr.x; ui.lpy = K.ptr.y; ui.tipT = 0; } else ui.tipT = (ui.tipT || 0) + K.dt; if (!ui.tip || ui.tipT > 4) return; const w = Math.min(190, K.textW(ui.tip, 16) + 12), lines = K.textLines(ui.tip, w - 12, 16), h = lines.length * 13 + 8; let x = K.ptr.x + 8, y = K.ptr.y - h - 6; if (x + w > 476) x = 476 - w; if (x < 2) x = 2; if (y < 2) y = K.ptr.y + 14; if (y + h > 268) y = 268 - h;
 rect(x, y, w, h, INK); rect(x + 1, y + 1, w - 2, h - 2, '#3a2418'); lines.forEach((l, i) => K.text(l, x + 6, y + 4 + i * 13, { size: 16, color: '#fff6e0' })); }
/* ================= MODALES ================= */
function openModal(t) { ui.modal = t; ui.mt = 0; ui.tab = 0; ui.page = 0; ui.confirm = false; ui.fade = null; gameplay(false); K.sfx.pop(); if (t === 'mairie') { const f = QS.findIndex((q, i) => !questDone(i)); ui.page = f < 0 ? 0 : Math.floor(f / 4); } if (t === 'decor') ui.tab = 0; }
function closeModal() { if (ui.modal && ui.modal !== 'dayend') { ui.fade = { type: ui.modal, t: 0, tab: ui.tab, page: ui.page }; } ui.modal = null; if (G.playing && !G.closing) gameplay(true); saveNow(); }
function mframe(title, w, h) { const e = ease(ui.mt / 0.16); const x = ((480 - w) / 2) | 0, y = (((270 - h) / 2) | 0) + Math.round((1 - e) * 16); rect(0, 0, 480, 270, 'rgba(20,10,14,' + (.5 * e).toFixed(2) + ')'); K.ctx.globalAlpha = e; K.panel(x, y, w, h);
 rect(x + 8, y + 5, w - 16, 16, '#8a5a3a'); rect(x + 8, y + 5, w - 16, 1, '#b57c4e'); rect(x + 8, y + 20, w - 16, 1, '#5e3a26'); K.text(title, x + w / 2, y + 6, { size: 16, align: 'c', color: '#fff6e0', shadow: '#3a1a10' }); return { x, y, w, h }; }
function mclose(f) { if (K.button('mclose', '', f.x + f.w - 24, f.y + 4, 18, 14, { color: P.red, dark: '#8a2a1a' })) closeModal(); ico('x', f.x + f.w - 19, f.y + 7); if (K.keyPressed.Escape) closeModal(); }
function tabs(f, names, y, w) { const gap = 3, n = names.length; const tw = w || Math.floor((f.w - 16 - gap * (n - 1)) / n); names.forEach((nm, i) => { const x = f.x + 8 + i * (tw + gap), sel = ui.tab === i; if (K.button('tab' + i, nm, x, y, tw, 18, { color: sel ? P.green : '#b57c4e', dark: sel ? P.greenD : '#6a4128' })) { ui.tab = i; ui.page = 0; } }); }
function pager(f, total, per) { const pages = Math.max(1, Math.ceil(total / per)); ui.page = K.clamp(ui.page, 0, pages - 1); if (pages < 2) return; const y = f.y + f.h - 28, x = f.x + f.w - 92;
 if (K.button('pg-', '', x, y, 22, 18, { color: '#b57c4e', dark: '#6a4128', disabled: ui.page <= 0 })) ui.page--; ico('al', x + 7, y + 3); K.text((ui.page + 1) + '/' + pages, x + 46, y + 1, { size: 16, align: 'c', color: P.woodD }); if (K.button('pg+', '', x + 68, y, 22, 18, { color: '#b57c4e', dark: '#6a4128', disabled: ui.page >= pages - 1 })) ui.page++; ico('ar', x + 75, y + 3); }
function footTip(f) { if (ui.mtip) K.para(ui.mtip, f.x + 10, f.y + f.h - 31, f.w - 110, { size: 16, lh: 13, color: P.woodD }); else K.para(T('Bientôt : saisons, nouvelles recettes et événements au village !', 'Coming soon: seasons, new recipes and village events!'), f.x + 10, f.y + f.h - 31, f.w - 110, { size: 16, lh: 13, color: '#a89a86' }); ui.mtip = ''; }
/* carte générique : o = {name, line2(x,y), eq, state:'buy'|'owned'|'locked'|'max', cost, can, label, draw(x,y,w,h), tip} */
function card(x, y, w, h, o) { const hov = inside(x, y, w, h) && !ui.fade; K.panel(x, y, w, h, { fill: o.eq ? '#fff0b0' : hov ? '#fffaea' : '#fbefd0', border: o.eq ? '#c78a1a' : '#8a5a3a' }); o.draw(x + 5, y + (h - 36) / 2 | 0); if (hov && o.tip) ui.mtip = o.tip;
 K.text(o.name, x + 46, y + 4, { size: 16, color: o.state === 'locked' ? '#8a7a68' : P.ink }); if (o.line2) o.line2(x + 46, y + 21);
 const bw = 80, bx = x + w - bw - 6, by = y + h - 22; let hit = false;
 if (o.state === 'buy') { hit = K.button('c' + x + '_' + y, String(o.cost), bx, by, bw, 17, o.can ? { color: P.green } : { color: '#a89a86', disabled: true }); ico('coin', bx + 4, by + 3); }
 else if (o.state === 'owned') { if (o.label) hit = K.button('c' + x + '_' + y, o.label, bx, by, bw, 17, { color: o.eq ? '#c78a1a' : '#5aa7c9', dark: o.eq ? '#8a5a10' : '#356a8a' }); else { const ow = T('Acquis', 'Owned'), ox = bx + Math.floor((bw - 16 - K.textW(ow)) / 2); ico('check', ox, by + 3); K.text(ow, ox + 16, by + 1, { size: 16, color: P.greenD }); } }
 else if (o.state === 'max') { K.text('MAX', bx + bw / 2, by + 1, { size: 16, align: 'c', color: '#c78a1a' }); }
 else { ico('lock', bx + 8, by + 2); K.text(o.lockTxt || '', bx + 22, by + 1, { size: 16, color: '#8a7a68' }); }
 return hit; }
function recipesModal() {
 const f = mframe(T('Livre de recettes', 'Recipe book'), 456, 252); mclose(f); tabs(f, CATS.map(c => c[0]), f.y + 24);
 const list = R.filter(r => r.cat === ui.tab); pager(f, list.length, 8); const pg = list.slice(ui.page * 8, ui.page * 8 + 8);
 pg.forEach((r, i) => { const x = f.x + 8 + (i & 1) * 224, y = f.y + 46 + (i >> 1) * 42, own = S.own.includes(r.id), lock = S.lvl < r.lvl;
  const hit = card(x, y, 220, 40, { name: r.name, state: own ? 'owned' : lock ? 'locked' : 'buy', cost: r.cost, can: S.money >= r.cost, lockTxt: T('Niv ' + r.lvl, 'Lv ' + r.lvl), draw: (ix, iy) => { K.draw(ART.icon[r.id], ix, iy, { sx: 2, sy: 2 }); if (lock) { rect(ix, iy, 36, 36, 'rgba(60,40,30,.5)'); } },
   line2: (tx, ty) => { ico('coin', tx, ty + 2); K.text(r.price + ' ×' + r.yield, tx + 15, ty, { size: 16, color: '#7a5a10' }); }, tip: r.name + T(' : vend ' + r.price + ' pièces ×' + r.yield + ' par fournée. Levée ' + r.proof + ' s, cuisson ' + r.bake + ' s' + (r.garn ? ', à garnir' : '') + '.', ': sells ' + r.price + ' coins ×' + r.yield + ' per batch. Rise ' + r.proof + 's, bake ' + r.bake + 's' + (r.garn ? ', needs decor' : '') + '.') });
  if (hit) buyRecipe(r.id); });
 footTip(f); K.ctx.globalAlpha = 1; }
function atelierModal() {
 const f = mframe(T('Atelier', 'Workshop'), 456, 252); mclose(f); tabs(f, UTABS, f.y + 24); const list = UPS.filter(u => u.tab === ui.tab);
 if (ui.tab < 2) { pager(f, list.length, 8); list.slice(ui.page * 8, ui.page * 8 + 8).forEach((u, i) => { const x = f.x + 8 + (i & 1) * 224, y = f.y + 46 + (i >> 1) * 42, l = up(u.id);
  const hit = card(x, y, 220, 40, { name: T(u.fr, u.en), state: l >= u.max ? 'max' : 'buy', cost: u.cost[l], can: S.money >= u.cost[l], draw: (ix, iy) => { const ic = ICON[u.ic]; rect(ix, iy, 36, 36, '#e8d4a8'); K.draw(ic, ix + 18 - ic.width, iy + 18 - ic.height, { sx: 2, sy: 2 }); },
   line2: (tx, ty) => { for (let k = 0; k < u.max; k++) { rect(tx + k * 9, ty + 3, 8, 8, INK); rect(tx + k * 9 + 1, ty + 4, 6, 6, k < l ? '#f2b630' : '#c8b890'); } }, tip: T(u.fr, u.en) + ' (' + l + '/' + u.max + ')' + T(' : ', ': ') + (l < u.max ? T('prochain niveau — ', 'next level — ') + u.d(l + 1) : u.d(l)) }); if (hit) buyUp(u); }); }
 else { const u = UPS.find(q => q.id === 'appr'), l = up('appr'); K.draw(ART.appr[Math.floor(K.t * 2) % 2 ? 0 : 3], f.x + 24, f.y + 52, { sx: 3, sy: 3 });
  K.text(T('Pierrot, l\'apprenti', 'Pierrot, the apprentice'), f.x + 100, f.y + 50, { size: 16, color: P.woodD }); for (let k = 1; k <= 3; k++) { const y = f.y + 70 + (k - 1) * 18; ico(l >= k ? 'check' : 'lock', f.x + 100, y + 1); K.text(u.d(k), f.x + 116, y, { size: 16, color: l >= k ? P.greenD : '#8a7a68' }); }
  const hit = K.button('appb', l >= 3 ? 'MAX' : (l === 0 ? T('Embaucher ', 'Hire ') : T('Niveau ', 'Level ') + (l + 1) + ' '), f.x + 100, f.y + 134, 130, 22, { color: P.green, disabled: l >= 3 || S.money < u.cost[l] }); if (l < 3) { K.text(String(u.cost[l]), f.x + 236, f.y + 136, { size: 16, color: '#7a5a10' }); ico('coin', f.x + 236 + K.textW(String(u.cost[l])) + 4, f.y + 138); } if (hit) buyUp(u);
  K.para(T('Pierrot travaille pour toi même quand tu es occupé ailleurs.', 'Pierrot keeps working while you\'re busy elsewhere.'), f.x + 100, f.y + 164, 320, { size: 16, lh: 13, color: P.woodD }); }
 footTip(f); K.ctx.globalAlpha = 1; }
function thumb(k, i, x, y) { const c = K.ctx; rect(x, y, 36, 36, '#e8d4a8');
 if (k === 'mur') c.drawImage(getWall(i), 100, 6, 36, 36, x, y, 36, 36); else if (k === 'sol') c.drawImage(getFloor(i), 20, 10, 36, 36, x, y, 36, 36);
 else if (k === 'cpt') { c.drawImage(getCounter(i), 0, 0, 36, 18, x, y + 9, 36, 18); } else if (k === 'auv') { c.drawImage(getAwning(i), 0, 0, 36, 18, x, y + 9, 36, 18); }
 else if (k === 'sig') { c.drawImage(getSign(i), 0, 0, 36, 20, x, y + 8, 36, 20); K.text('Aa', x + 18, y + 10, { size: 16, align: 'c', color: SIGC[i][1] }); }
 else { const o = OBJ[i], s = o.height <= 20 ? 2 : 1; K.draw(o, x + 18 - Math.round(o.width * s / 2), y + 18 - Math.round(o.height * s / 2), { sx: s, sy: s }); } }
function decorModal() {
 const f = mframe(T('Décoration', 'Decoration'), 456, 252); mclose(f); tabs(f, DTABS.map(d => d[1]), f.y + 24); const k = DTABS[ui.tab][0], list = DEC[k];
 list.slice(ui.page * 8, ui.page * 8 + 8).forEach((d, i0) => { const i = ui.page * 8 + i0, x = f.x + 8 + (i0 & 1) * 224, y = f.y + 46 + (i0 >> 1) * 42, own = decOwned(k, i), eq = k === 'obj' ? S.dec.obj.includes(i) : S.dec[k] === i;
  const hit = card(x, y, 220, 40, { name: T(d[0], d[1]), eq, state: own ? 'owned' : 'buy', cost: d[2], can: S.money >= d[2], label: own ? (k === 'obj' ? (eq ? T('Retirer', 'Remove') : T('Poser', 'Place')) : (eq ? T('Équipé', 'Equipped') : T('Utiliser', 'Use'))) : null, draw: (ix, iy) => thumb(k, i, ix, iy),
   line2: (tx, ty) => { ico('heart', tx, ty + 2); K.text('+' + d[3], tx + 15, ty, { size: 16, color: '#b83a4a' }); }, tip: T(d[0], d[1]) + T(' : charme +' + d[3] + ' (patience des clients +' + (d[3] * .7).toFixed(1) + ' %, pourboires +' + d[3] + ' %).', ': charm +' + d[3] + ' (customer patience +' + (d[3] * .7).toFixed(1) + '%, tips +' + d[3] + '%).') }); if (hit) decAct(k, i); });
 K.text(T('Charme total : ', 'Total charm: ') + charm(), f.x + 10, f.y + f.h - 20, { size: 16, color: '#b83a4a' }); pager(f, list.length, 8); K.ctx.globalAlpha = 1; }
const MAYOR = { skin: '#e8b88a', hair: '#8a8a8a', hs: 0, shirt: '#2a4a8a', pants: '#3a3a4a', tie: '#d9573f', glass: true, beard: true, hat: 'top' };
let mayorSpr = null;
function mairieModal() {
 const f = mframe(T('Mairie du village', 'Village town hall'), 456, 252); mclose(f); if (!mayorSpr) mayorSpr = person(MAYOR, 0);
 rect(f.x + 8, f.y + 26, 440, 44, '#d8e0f0'); K.draw(mayorSpr, f.x + 12, f.y + 18, { sx: 2, sy: 2 });
 const done = S.qdone.length, say = done >= QS.length ? T('Le village n\'a plus rien à te demander... pour l\'instant ! Bientôt : de nouvelles missions de la mairie !', 'The village has nothing left to ask... for now! Coming soon: new town hall missions!') : T('Bonjour ! Le village compte sur ton fournil. Voici des petits services à rendre. (' + done + '/' + QS.length + ' accomplis)', 'Hello! The village counts on your bakery. Here are some small jobs. (' + done + '/' + QS.length + ' done)');
 K.para(say, f.x + 58, f.y + 28, 380, { size: 16, lh: 13, color: '#2a3a5a' });
 pager(f, QS.length, 4); QS.slice(ui.page * 4, ui.page * 4 + 4).forEach((q, i0) => { const qi = ui.page * 4 + i0, x = f.x + 8, y = f.y + 74 + i0 * 37, w = 440, h = 35, dn = questDone(qi), v = Math.min(q.g, q.v(S)), can = !dn && v >= q.g;
  K.panel(x, y, w, h, { fill: dn ? '#e6e0cc' : can ? '#fff0b0' : '#fbefd0', border: can ? '#c78a1a' : '#8a5a3a' }); K.text(T(q.fr, q.en), x + 8, y + 2, { size: 16, color: dn ? '#8a7a68' : P.ink }); K.text(q.dfr ? T(q.dfr, q.den) : T('Servir 5 clients', 'Serve 5 customers'), x + 8, y + 14, { size: 16, color: '#7a5a3a' });
  rect(x + 6, y + h - 6, 250, 4, INK); rect(x + 7, y + h - 5, 248, 2, '#c8b890'); rect(x + 7, y + h - 5, Math.round(248 * v / q.g), 2, dn ? '#8a9a7a' : '#6fae4a');
  ico('coin', x + w - 146, y + 12); K.text(String(q.r), x + w - 130, y + 10, { size: 16, color: '#7a5a10' });
  if (dn) { ico('check', x + w - 50, y + 12); } else if (can) { if (K.button('q' + qi, T('Réclamer', 'Claim'), x + w - 90, y + 8, 82, 18, { color: '#e8b030', dark: '#a87a10' })) claimQuest(qi); } else K.text(K.fmt(v) + '/' + K.fmt(q.g), x + w - 10, y + 10, { size: 16, align: 'r', color: '#7a5a3a' }); });
 K.ctx.globalAlpha = 1; }
function adBtn(id, label, x, y, w) { const ok = K.button(id, label, x + 14, y, w - 14, 20, { color: '#7a64b8', dark: '#4a3a78' }); ico('ad', x + 2, y + 4); return ok; }
function bonusModal() {
 const f = mframe(T('Bonus', 'Bonuses'), 380, 214); mclose(f);
 const offers = [['turbo', 'flame', T('Four turbo : 3 minutes', 'Turbo oven: 3 minutes'), T('La cuisson va deux fois plus vite pendant 3 minutes.', 'Baking runs twice as fast for 3 minutes.'), S.turbo],
  ['vip', 'crown', T('Clients VIP : 3 minutes', 'VIP customers: 3 minutes'), T('Des VIP riches et patients paient 3 fois plus.', 'Wealthy, patient VIPs pay 3 times more.'), S.vipT]];
 offers.forEach((o, i) => { const x = f.x + 8, y = f.y + 28 + i * 78, w = 364; K.panel(x, y, w, 72, { fill: '#fbefd0' }); rect(x + 6, y + 6, 40, 60, '#e8d4a8'); K.draw(ICON[o[1]], x + 26 - ICON[o[1]].width, y + 36 - ICON[o[1]].height, { sx: 2, sy: 2 });
  K.text(o[2], x + 54, y + 5, { size: 16, color: P.ink }); K.para(o[3], x + 54, y + 19, w - 64, { size: 16, lh: 13, color: '#7a5a3a' });
  if (o[4] > 0) K.text(T('Actif : ', 'Active: ') + Math.floor(o[4] / 60) + ':' + String(Math.floor(o[4] % 60)).padStart(2, '0'), x + 54, y + 47, { size: 16, color: P.greenD });
  else if (adBtn('ad' + o[0], T('Regarder une pub', 'Watch an ad'), x + 54, y + 46, 150)) { K.ads.rewarded(o[0]).then(ok => { if (ok) { if (o[0] === 'turbo') S.turbo = 180; else S.vipT = 180; K.sfx.good(); toast(o[0] === 'turbo' ? T('Four turbo activé !', 'Turbo oven on!') : T('Clients VIP en route !', 'VIPs on their way!'), '#ffe27a'); saveNow(); } }); } });
 K.text(T('Les pubs sont facultatives, jamais obligatoires.', 'Ads are optional, never required.'), f.x + f.w / 2, f.y + f.h - 20, { size: 16, align: 'c', color: '#8a7a68' }); K.ctx.globalAlpha = 1; }
function menuModal() {
 const f = mframe(T('Menu', 'Menu'), 240, 200); mclose(f); const x = f.x + 20, w = 200; let y = f.y + 30;
 if (K.button('mcont', T('Continuer', 'Resume'), x, y, w, 22)) closeModal(); y += 28;
 if (K.button('msnd', K.sfx.isMuted() ? T('Son : coupé', 'Sound: off') : T('Son : activé', 'Sound: on'), x, y, w, 22, { color: '#5aa7c9', dark: '#356a8a' })) K.sfx.setMuted(!K.sfx.isMuted()); y += 28;
 if (K.button('mttl', T('Retour au titre', 'Back to title'), x, y, w, 22, { color: '#b57c4e', dark: '#6a4128' })) { saveNow(); ui.modal = null; ui.scene = 'title'; G.playing = false; gameplay(false); } y += 28;
 if (!ui.confirm) { if (K.button('mrst', T('Effacer la sauvegarde', 'Reset save'), x, y, w, 22, { color: P.red, dark: '#8a2a1a' })) ui.confirm = true; }
 else { K.text(T('Tout effacer ?', 'Erase everything?'), x + w / 2, y - 2, { size: 16, align: 'c', color: '#a82a1a' }); if (K.button('myes', T('Oui', 'Yes'), x, y + 14, 94, 20, { color: P.red, dark: '#8a2a1a' })) { resetAll(); } if (K.button('mno', T('Non', 'No'), x + 106, y + 14, 94, 20)) ui.confirm = false; }
 K.text(T('Jour ', 'Day ') + S.day + ' · ' + T('Pièces gagnées : ', 'Coins earned: ') + K.fmt(S.st.earned), f.x + f.w / 2, f.y + f.h - 22, { size: 16, align: 'c', color: '#7a5a3a' }); K.ctx.globalAlpha = 1; }
function resetAll() { try { localStorage.removeItem('pk_' + K.id); } catch (_) {} S = newState(); G.cust = []; G.cat = null; G.say = []; G.toasts = []; G.closing = false; ui.modal = null; ui.scene = 'title'; G.playing = false; K.save(S); }
function dayendModal() {
 const d = S.dd, ad = d.tips > 0 && !d.bonusAd, f = mframe(T('Fin de la journée ' + S.day, 'End of day ' + S.day), 320, ad ? 214 : 186); let y = f.y + 30;
 const rows = [['coin', T('Pièces gagnées', 'Coins earned'), d.earned], ['star', T('Produits vendus', 'Items sold'), d.sold], ['heart', T('Pourboires', 'Tips'), d.tips], ['angry', T('Clients partis fâchés', 'Unhappy customers'), d.lost]];
 rows.forEach((r, i) => { ico(r[0], f.x + 30, y + 2); K.text(r[1], f.x + 50, y, { size: 16, color: P.ink }); K.text(K.fmt(r[2]), f.x + f.w - 30, y, { size: 16, align: 'r', color: '#7a5a10' }); y += 19; });
 K.text(T('Total en caisse : ', 'Cash total: ') + K.fmt(S.money), f.x + f.w / 2, y + 2, { size: 16, align: 'c', color: P.greenD }); y += 24;
 if (d.tips > 0 && !d.bonusAd) { if (adBtn('adtips', T('Pub : pourboires x2 (+' + d.tips + ')', 'Ad: tips x2 (+' + d.tips + ')'), f.x + 20, y, 280)) { K.ads.rewarded('tips').then(ok => { if (ok) { S.dd.bonusAd = 1; addMoney(S.dd.tips); K.sfx.coin(); toast(T('Pourboires doublés !', 'Tips doubled!'), '#ffe27a'); } }); } y += 26; } else y += 4;
 if (K.button('next', T('Jour suivant', 'Next day'), f.x + 60, y, 200, 24) && !K.ads.busy()) nextDay(); K.ctx.globalAlpha = 1; }
/* ================= MINI-JEUX ================= */
function knead(m) {
 const dt = K.dt, x = 90, y = 40, w = 300, h = 190; rect(0, 0, 480, 270, 'rgba(20,10,14,.35)'); K.panel(x, y, w, h); rect(x + 8, y + 5, w - 16, 16, '#8a5a3a'); K.text(T('Pétrir : ', 'Knead: ') + R[m.id].name, x + w / 2, y + 6, { size: 16, align: 'c', color: '#fff6e0', shadow: '#3a1a10' });
 if (K.button('kcan', T('Annuler', 'Cancel'), x + 8, y + h - 24, 64, 18, { color: '#b57c4e', dark: '#6a4128' }) || K.keyPressed.Escape) { cancelKnead(m); return; }
 m.t += dt; m.squash = Math.max(0, m.squash - dt * 5); const cx = 240, cy = 140; K.text(T('Touche quand l\'anneau touche le vert', 'Tap when the ring hits the green'), 240, y + 24, { size: 16, align: 'c', color: '#7a5a3a' });
 fillEll(cx, cy + 30, 50, 16, '#4a4a54'); fillEll(cx, cy + 28, 50, 14, '#6a727a'); fillEll(cx, cy + 26, 48, 12, '#9aa4ae'); fillEll(cx - 14, cy + 30, 22, 5, '#c8d0d8'); fillEll(cx, cy + 14, 50, 9, '#5a626a'); fillEll(cx, cy + 14, 46, 7, '#2a2a34'); const sq = m.squash;
 fillEll(cx, cy + 12 - sq * 2, 30 + sq * 5, 14 - sq * 4, '#d8c08a'); fillEll(cx, cy + 10 - sq * 2, 29 + sq * 5, 12 - sq * 4, '#f2dfb5'); fillEll(cx - 8, cy + 5 - sq * 2, 13, 4, '#fff4d8');
 circ(cx, cy, 25, '#3f7a35'); circ(cx, cy, 24, '#6fae4a'); circ(cx, cy, 23, '#a8e07a');
 m.beats.forEach((b, i) => { const d = b.T - m.t; if (b.r < 0 && d > -0.45 && d <= m.ap) { const rr = Math.round(24 + (d / m.ap) * 36); circ(cx, cy, rr, '#fff6e0'); circ(cx, cy, rr + 1, 'rgba(255,246,224,.5)'); }
  if (m.t >= b.T && m.tickN < i) { m.tickN = i; K.sfx.tone(392, .05, { type: 'triangle', vol: .06 }); }
  if (b.r < 0 && m.t > b.T + 0.45) { b.r = 0; m.fb.push({ t: 0, txt: T('Raté', 'Miss'), col: '#ff8a70' }); } });
 const pressed = K.keyPressed.Space || K.keyPressed.Enter || (K.ptr.clicked && inside(x, y + 30, w, h - 56));
 if (pressed && !m.done) { K.ptr.clicked = false; let best = -1, bd = 9; m.beats.forEach((b, i) => { if (b.r < 0) { const d = Math.abs(m.t - b.T); if (d < bd) { bd = d; best = i; } } });
  m.squash = 1; if (best < 0 || bd > 0.42) { K.sfx.tone(160, .08, { type: 'sine', vol: .1 }); } else { const b = m.beats[best]; let txt, col; if (bd <= m.tolP) { b.r = 1; txt = T('Parfait !', 'Perfect!'); col = '#ffe27a'; K.sfx.thud(); K.burst(cx, cy, 8, { colors: ['#fff', '#f6f0e0', '#ffe27a'], speed: 50, up: 20 }); } else if (bd <= m.tolG) { b.r = .65; txt = T('Bien', 'Good'); col = '#a8ff80'; K.sfx.thud(); K.burst(cx, cy, 4, { colors: ['#fff', '#f6f0e0'], speed: 40, up: 20 }); } else { b.r = .2; txt = m.t < b.T ? T('Trop tôt', 'Too early') : T('Trop tard', 'Too late'); col = '#ffb0a0'; K.sfx.tone(200, .1, { type: 'sine', vol: .1 }); } m.fb.push({ t: 0, txt, col }); } }
 for (let i = m.fb.length - 1; i >= 0; i--) { const q = m.fb[i]; q.t += dt; if (q.t > .7) m.fb.splice(i, 1); else K.text(q.txt, cx, cy - 46 - q.t * 14, { size: 16, align: 'c', color: q.col, outline: INK, alpha: 1 - q.t / .7 }); }
 const nb = m.beats.length; let dn = 0; for (const b of m.beats) if (b.r >= 0) dn++; for (let i = 0; i < nb; i++) { const b = m.beats[i], px0 = 240 - nb * 7 + i * 14 + 3; rect(px0, y + h - 20, 10, 10, INK); rect(px0 + 1, y + h - 19, 8, 8, b.r < 0 ? '#c8b890' : b.r >= 1 ? '#f2b630' : b.r > .5 ? '#6fae4a' : b.r > 0 ? '#e8a060' : '#a85a4a'); }
 if (dn === nb) { m.fin += dt; if (!m.done) { m.done = true; } let s = 0; for (const b of m.beats) s += b.r; const sc = s / nb; K.text(sc >= .95 ? T('Pâte parfaite ! +1 pièce', 'Perfect dough! +1 piece') : sc >= .7 ? T('Belle pâte !', 'Nice dough!') : sc >= .4 ? T('Pâte correcte', 'Decent dough') : T('Pâte molle...', 'Floppy dough...'), cx, y + 150, { size: 16, align: 'c', color: sc >= .7 ? P.greenD : '#a85a2a' }); if (m.fin > 0.8) finishKnead(m); } }
function garnish(m) {
 const dt = K.dt, x = 90, y = 40, w = 300, h = 190, e = S.garn[m.k]; if (!e) { ui.mini = null; return; } const r = R[e.id]; rect(0, 0, 480, 270, 'rgba(20,10,14,.35)'); K.panel(x, y, w, h); rect(x + 8, y + 5, w - 16, 16, '#b8304a'); K.text(T('Garnir : ', 'Decorate: ') + r.name, x + w / 2, y + 6, { size: 16, align: 'c', color: '#fff6e0', shadow: '#5a1020' });
 if (K.button('gcan', T('Plus tard', 'Later'), x + 8, y + h - 24, 64, 18, { color: '#b57c4e', dark: '#6a4128' }) || K.keyPressed.Escape) { ui.mini = null; G.baker.work = 0; return; }
 m.t += dt; K.text(T('Touche les points dès qu\'ils apparaissent !', 'Tap the dots as soon as they appear!'), 240, y + 26, { size: 16, align: 'c', color: '#7a5a3a' });
 fillEll(240, 190, 70, 12, '#c8b8a0'); fillEll(240, 188, 66, 10, '#fdfaf2'); K.draw(ART.icon[e.id], 204, 94, { sx: 4, sy: 4 }); const ax = 170, ay = 84, aw = 140, ah = 80;
 m.pts.forEach((p, i) => { const px0 = Math.round(ax + p.x * aw), py0 = Math.round(ay + p.y * ah), d = m.t - p.T;
  if (p.hit) { fillEll(px0, py0, 4, 3, lite(r.c2, .5)); fillEll(px0, py0 - 1, 2, 1, '#fff'); return; }
  if (d >= 0 && d < 1.3) { const rr = Math.round(18 - d / 1.3 * 10); circ(px0, py0, rr, '#fff6e0'); circ(px0, py0, 9, '#d9304a'); fillEll(px0, py0, 6, 6, 'rgba(255,100,120,.6)'); if (K.ptr.clicked && inside(px0 - 16, py0 - 16, 32, 32)) { K.ptr.clicked = false; p.hit = 1; K.sfx.pop(); K.burst(px0, py0, 8, { colors: ['#fff', '#ffe27a', '#f06a7a'], speed: 50, up: 20 }); } }
  else if (d >= 1.3 && !p.miss) { p.miss = 1; } });
 const last = m.pts[m.pts.length - 1]; if (m.t > last.T + 1.4) { m.fin += dt; const hits = m.pts.filter(p => p.hit).length; K.text(hits === 4 ? T('Magnifique !', 'Gorgeous!') : hits >= 2 ? T('Joli travail', 'Nice work') : T('Un peu simple...', 'A bit plain...'), 240, y + 164, { size: 16, align: 'c', color: P.greenD }); if (m.fin > .8) { finishGarnish(m.k, hits / 4); ui.mini = null; } } }
/* ================= TITRE ================= */
function drawTitle() {
 const c = K.ctx, t = K.t; const bands = ['#2c2456', '#3c2c6a', '#5a3a7a', '#8a4a82', '#c0607a', '#e88a6c', '#f4b078', '#fcd8a0'];
 const per = 18; bands.forEach((b, i) => { rect(0, i * per, 480, per + 1, b); if (i < bands.length - 1) for (let x = 0; x < 480; x += 4) rect(x + ((i % 2) ? 2 : 0), (i + 1) * per - 1 - (x / 4 % 2), 2, 1, bands[i + 1]); });
 K.seed(4); for (let i = 0; i < 50; i++) { const sx = K.rnd() * 480, sy = K.rnd() * 70; if (Math.sin(t * 2 + i) > -.3) rect(sx, sy, 1, 1, 'rgba(255,255,230,' + (.8 - sy / 100) + ')'); }
 const sunY = 150 - (Math.sin(t * .15) * .5 + .5) * 30 + 10, sx = 330; for (let i = 0; i < 12; i++) { const a = i * .52 + t * .08; line(sx, sunY, sx + Math.round(Math.cos(a) * 120), sunY + Math.round(Math.sin(a) * 120) , 'rgba(255,230,160,.06)'); }
 fillEll(sx, sunY, 30, 30, 'rgba(255,220,150,.25)'); fillEll(sx, sunY, 22, 22, '#ffd878'); fillEll(sx, sunY, 18, 18, '#fff0a8'); fillEll(sx - 5, sunY - 5, 6, 6, '#fffbe0');
 for (let i = 0; i < 3; i++) K.draw(cloudSpr, ((t * (3 + i) + i * 200) % 560) - 40, 70 + i * 14, { alpha: .6 });
 for (let l = 0; l < 2; l++) for (let x = 0; x < 480; x++) { const hh = (l ? 26 : 38) + Math.sin(x / (l ? 31 : 53) + l * 2) * (l ? 8 : 12); rect(x, 190 - hh, 1, hh + 10, l ? '#6a8a62' : '#7a7aa0'); }
 c.globalAlpha = .85; for (let i = 0; i < 4; i++) K.draw(ART.village, 20 + i * 150 - 40, 172, { sx: 1, sy: 1 }); c.globalAlpha = 1; rect(0, 190, 480, 2, 'rgba(70,40,70,.3)');
 rect(0, 218, 480, 52, '#6aa04a'); K.seed(11); for (let i = 0; i < 160; i++) { const gx = K.rnd() * 480, gy = 218 + K.rnd() * 52, sw = Math.sin(t * 1.5 + gx / 20) > .5 ? 1 : 0; rect(gx + sw, gy, 1, 3, K.rnd() < .5 ? '#8acc5a' : '#4a8a3a'); } for (let i = 0; i < 24; i++) { const fx = K.rnd() * 480, fy = 224 + K.rnd() * 40; rect(fx, fy, 2, 2, K.pick(['#fff6e0', '#f2dc4a', '#e8789a', '#8ab8f0'])); }
 rect(0, 218, 480, 1, '#8acc5a'); for (let x = 0; x < 480; x += 6) rect(x, 219 + (x % 12 ? 0 : 1), 3, 1, '#4a8a3a');
 /* fournil */
 const bx = 160, by = 118; rect(bx, by + 18, 160, 82, '#f0dcaa'); for (let y = 0; y < 82; y += 6) rect(bx, by + 18 + y, 160, 1, '#e0c890'); rect(bx - 6, by + 8, 172, 12, '#b8503a'); for (let x = 0; x < 172; x += 8) rect(bx - 6 + x, by + 16, 6, 4, '#8a3a2a'); rect(bx - 6, by + 8, 172, 2, '#d8705a');
 rect(bx + 20, by - 12, 14, 24, '#a8553a'); rect(bx + 18, by - 14, 18, 4, '#6a3020'); for (let i = 0; i < 6; i++) { const sm = (t * 12 + i * 9) % 54; fillEll(bx + 27 + Math.sin(sm / 7 + i) * 4, by - 18 - sm, 3 + sm / 14, 3 + sm / 14, 'rgba(255,255,255,' + (.55 - sm / 100) + ')'); }
 rect(bx + 12, by + 34, 46, 40, INK); rect(bx + 14, by + 36, 42, 36, '#ffcf70'); const fl = Math.sin(t * 6) * .1; rect(bx + 14, by + 36, 42, 36, 'rgba(255,140,40,' + (.35 + fl) + ')'); rect(bx + 34, by + 36, 2, 36, INK); rect(bx + 14, by + 52, 42, 2, INK); rect(bx + 10, by + 72, 50, 4, '#8a5a3a');
 rect(bx + 100, by + 34, 46, 40, INK); rect(bx + 102, by + 36, 42, 36, '#ffcf70'); rect(bx + 102, by + 36, 42, 36, 'rgba(255,140,40,' + (.35 - fl) + ')'); rect(bx + 122, by + 36, 2, 36, INK); rect(bx + 102, by + 52, 42, 2, INK); rect(bx + 98, by + 72, 50, 4, '#8a5a3a');
 for (let i = 0; i < 6; i++) { const ic = ART.icon[[0, 2, 3, 1, 8, 12][i]]; K.draw(ic, bx + 106 + (i % 3) * 13, by + 54 + (i > 2 ? 0 : -16) - (i > 2 ? 0 : 0) , { alpha: .0 }); }
 rect(bx + 66, by + 44, 28, 56, INK); rect(bx + 68, by + 46, 24, 54, '#8a5a3a'); rect(bx + 70, by + 48, 20, 18, '#b8e0ec'); rect(bx + 80, by + 48, 1, 18, '#8a5a3a'); rect(bx + 86, by + 78, 3, 4, '#e0b048');
 for (let i = 0; i < 20; i++) { const ax = bx - 6 + i * 8.6; rect(ax, by + 7, 8, 2, i % 2 ? '#fff6e0' : '#d9573f'); }
 K.draw(getSign(3), bx + 33, by + 20); K.text('Fournil', bx + 80, by + 22, { size: 16, align: 'c', color: '#5a3010' });
 K.draw(ART.baker[Math.floor(t * 2) % 2 ? 0 : 3], bx + 140, by + 100 - 6); K.shadow(bx + 149, by + 102, 8, 2, .3);
 /* logo */
 const ly = 14 + Math.sin(t * 1.6) * 1.5 | 0; rect(70, ly + 2, 340, 66, INK); rect(72, ly + 4, 336, 62, '#8a5a3a'); rect(75, ly + 7, 330, 56, '#c98a50'); rect(75, ly + 7, 330, 2, '#e8b078'); rect(75, ly + 61, 330, 2, '#8a5a3a'); for (const x of [78, 396]) { rect(x, ly + 10, 4, 4, '#6a4128'); rect(x, ly + 54, 4, 4, '#6a4128'); }
 K.text('Le Fournil', 240, ly + 9, { size: 32, align: 'c', color: '#fff1d0', outline: '#4a2010' }); K.text(T('de l\'Aube', 'at Dawn'), 240, ly + 35, { size: 32, align: 'c', color: '#ffd24a', outline: '#4a2010' });
 K.draw(ART.icon[0], 88, ly + 22, { sx: 2, sy: 2 }); K.draw(ART.icon[2], 354, ly + 22, { sx: 2, sy: 2 }); K.draw(ART.icon[36 % R.length], 130, ly + 40, { alpha: 0 });
 for (let i = 0; i < 3; i++) { const bxx = ((t * 20 + i * 120) % 560) - 40, byy = 92 + Math.sin(t * 2 + i) * 6 + i * 6, fl2 = Math.floor(t * 6 + i) % 2; rect(bxx, byy + fl2, 2, 1, INK); rect(bxx + 2, byy + 1 - fl2, 2, 1, INK); rect(bxx + 4, byy + fl2, 2, 1, INK); }
 for (let i = 0; i < 14; i++) { const fx = (i * 83 + Math.sin(t * .7 + i) * 20) % 480, fy = 200 + ((i * 41 + Math.cos(t * .5 + i) * 20) % 60), a = (Math.sin(t * 2 + i * 3) + 1) / 2; rect(fx, fy, 2, 2, 'rgba(255,240,140,' + (a * .9).toFixed(2) + ')'); }
 const has = S.st.served > 0 || S.day > 1;
 if (K.button('play', has ? T('Continuer', 'Continue') : T('Jouer', 'Play'), 190, 206, 100, 28, { size: 16 })) { startGame(); }
 if (!ui.confirm) { if (K.button('rst', T('Effacer', 'Reset'), 6, 246, 60, 18, { color: '#a85a4a', dark: '#6a2a20' })) ui.confirm = true; } else { K.panel(110, 120, 260, 60); K.text(T('Effacer la sauvegarde ?', 'Erase the save?'), 240, 128, { size: 16, align: 'c', color: P.ink }); if (K.button('ry', T('Oui', 'Yes'), 130, 150, 100, 22, { color: P.red, dark: '#8a2a1a' })) { resetAll(); ui.confirm = false; } if (K.button('rn', T('Non', 'No'), 250, 150, 100, 22)) ui.confirm = false; }
 K.muteButton(452, 4); K.text('v1.0', 474, 256, { size: 16, align: 'r', color: 'rgba(255,255,255,.5)' });
}
function startGame() { ui.scene = 'play'; G.playing = true; if (S.tod >= DAYLEN) { S.tod = 0; } G.closing = false; K.sfx.ambient('birds'); gameplay(true); K.sfx.good(); if (market() && S.tod < 5) toast(T('C\'est jour de marché !', 'It\'s market day!'), '#ffe27a'); }
/* ================= PRINCIPAL ================= */
const MODALS = { recipes: recipesModal, atelier: atelierModal, decor: decorModal, mairie: mairieModal, bonus: bonusModal, menu: menuModal, dayend: dayendModal };
function update(dt) {
 ui.ph += dt; if (G.shake > 0) G.shake -= dt;
 if (ui.scene !== 'play') return;
 if (ui.modal) ui.mt += dt; else world(dt);
 if (ui.fade) { ui.fade.t += dt; if (ui.fade.t > .14) ui.fade = null; }
 if (freeUI()) {
  if (K.keyPressed.Space && S.own.includes(S.last)) startKnead(S.last);
  if (K.keyPressed.Escape) openModal('menu');
  for (let i = 1; i <= 9; i++) if (K.keyPressed['Digit' + i]) { const id = S.own[ui.bar + i - 1]; if (id != null) { if (freeProof() < 0) { toast(T('Étagère de levée pleine !', 'Proofing rack full!'), '#ffb0a0'); } else startKnead(id); } }
 }
}
function render() {
 const c = K.ctx; ui.tip = '';
 if (ui.scene === 'title') { drawTitle(); return; }
 c.save(); if (G.shake > 0) c.translate(Math.round(Math.random() * 2 - 1), Math.round(Math.random() * 2 - 1));
 drawShop(); drawKitchen(); c.restore();
 drawLight(); drawBar(); drawMenuButtons(); drawHUD();
 if (ui.mini) { if (ui.mini.type === 'knead') knead(ui.mini); else garnish(ui.mini); }
 drawSay(); drawToasts();
 if (ui.fade && !ui.modal) { const sv = { x: K.ptr.x, y: K.ptr.y, c: K.ptr.clicked, d: K.ptr.down }, f = ui.fade; K.ptr.x = -99; K.ptr.y = -99; K.ptr.clicked = false; K.ptr.down = false; const sm = ui.modal, st = ui.tab, sp = ui.page, smt = ui.mt;
  ui.modal = f.type; ui.tab = f.tab; ui.page = f.page; ui.mt = .16 * (1 - f.t / .14); MODALS[f.type](); ui.modal = sm; ui.tab = st; ui.page = sp; ui.mt = smt; K.ptr.x = sv.x; K.ptr.y = sv.y; K.ptr.clicked = sv.c; K.ptr.down = sv.d; K.ctx.globalAlpha = 1; }
 if (ui.modal && MODALS[ui.modal]) { MODALS[ui.modal](); K.ctx.globalAlpha = 1; }
 drawTip();
}
function demoState() {
 S.lvl = 12; S.xp = 100; S.money = 60000; S.day = 10; S.tod = 30; S.tut = 99; S.own = R.filter(r => r.lvl <= 12).map(r => r.id); S.up = { petrin: 3, four: 3, iso: 3, therm: 2, etag: 3, levain: 2, vitr: 3, compt: 1, caisse: 3, ensei: 3, appr: 2 };
 for (const k of ['mur', 'sol', 'cpt', 'auv', 'sig']) { S.decOwn[k] = DEC[k].map((_, i) => i).slice(0, 4); S.dec[k] = Math.min(3, DEC[k].length - 1); } S.decOwn.obj = [0, 1, 2, 3, 4, 5, 6, 7]; S.dec.obj = [0, 1, 2, 3, 4, 5, 6, 7];
 S.st.served = 120; S.st.sold = 260; S.st.earned = 24000; S.st.perfect = 30; S.st.kperf = 12; S.st.vip = 3; S.st.cat = [60, 50, 30, 40]; S.qdone = [0, 1, 2, 3, 4];
 for (const id of S.own) { S.stock[id] = []; for (let i = 0; i < 1 + (id % 5); i++) S.stock[id].push(i % 3 ? 1.0 : 1.5); } S.stock[S.own[0]] = [1, 1, 1.5, 1.5, 1, 1];
 const mk = (id, t, d) => ({ id, n: R[id].yield, q: .9, t, dur: d, ready: t >= d }); S.proof[0] = mk(S.own[10], 3, 8); S.proof[1] = mk(S.own[14], 9, 9); S.proof[2] = mk(S.own[20], 1, 12); S.proof[3] = mk(S.own[3], 2, 6);
 S.oven[0] = { id: S.own[6], q: .9, n: 2, p: 5, ding: false, smoke: false }; S.oven[1] = { id: S.own[2], q: .9, n: 3, p: R[S.own[2]].bake + .5, ding: true, smoke: false }; S.oven[2] = { id: S.own[18], q: .9, n: 2, p: 2, ding: false, smoke: false }; S.oven[3] = { id: S.own[9], q: .9, n: 2, p: R[S.own[9]].bake + 5, ding: true, smoke: false };
 S.garn = [{ id: S.own[24], m: 1.2, n: 2 }, { id: S.own[28], m: 1, n: 2 }]; S.turbo = 120; S.vipT = 90; S.gift = ''; }
function boot() {
 const DEMO = /demo=1/.test(location.search);
 K.init({ w: 480, h: 270, id: DEMO ? 'fournil-demo' : 'fournil-minuit', title: 'Le Fournil de l\'Aube' });
 K.start(async () => {
  const sv = K.load(); if (sv && sv.v === 1) { S = sv; validate(); } else S = newState(); if (DEMO) { S = newState(); demoState(); }
  S.own = S.own.filter(i => R[i]); if (!S.own.length) S.own = [0];
  buildArt(); K.sfx.setMuted(!!S.muted);
  K.autosave(() => { S.savedAt = Date.now(); S.muted = K.sfx.isMuted(); return S; }, 8);
  K.onPause = p => { if (p) gameplay(false); else if (G.playing && !ui.modal) gameplay(true); };
  setInterval(() => { if (document.hidden || K.paused) return; if (ui.scene === 'play' && S.oven.some(Boolean) && Math.random() < .75) K.sfx.noise(.03 + Math.random() * .04, { f: 2500 + Math.random() * 3500, vol: .02 + Math.random() * .02, type: 'highpass' }); if (ui.scene === 'title' && Math.random() < .3) K.sfx.noise(.03, { f: 3500, vol: .015, type: 'highpass' }); }, 150);
  window.__game = { get S() { return S; }, ART, ICON, OBJ, G, ui, R, startGame, startKnead, openModal, closeModal, serve, spawn, endDay, nextDay, takeOut, toOven, gainXp, claimQuest, QS, DEC, UPS, saveNow, buyRecipe, startEvent, validate };
  K.run(update, render);
 });
}
boot();
})();
