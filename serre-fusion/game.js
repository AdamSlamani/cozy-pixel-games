/* La Serre Fusion : puzzle de fusion + décoration. Moteur : PixelKit (K). */
(function(){
'use strict';
const P=K.pal, INK='#2b1a1a';
const L=s=>{const a=s.split('|');return K.lang==='fr'?a[0]:a[1]};
const COLS=6, ROWS=7, NC=42, MAXL=8;
const V=[2,6,16,40,100,250,640,1700];           /* valeur par niveau */
const ST=['Graine|Seed','Pousse|Sprout','Plantule|Seedling','Plante|Plant','Bourgeon|Budding','Fleur|Bloom','Grande fleur|Grand bloom','Fleur rare|Rare bloom'];
const STN=['Trois graines font une pousse.|Three seeds make a sprout.','Une pousse fragile mais pleine d\'avenir.|A fragile sprout with a bright future.','Elle prend racine et étend ses feuilles.|It takes root and spreads its leaves.','Une plante robuste, prisée des clients.|A sturdy plant, popular with customers.','Le bourgeon est prêt à s\'ouvrir.|The bud is ready to open.','Une floraison éclatante.|A dazzling bloom.','Une floraison généreuse et parfumée.|A generous, fragrant bloom.','Une merveille que peu de jardiniers voient.|A wonder few gardeners ever see.'];
/* serres : k=type de dessin, ls=style feuilles, fs=style fleur, fc=couleurs fleurs niv5..8 */
const SV=[
{k:'stem',n:'Tempérée|Garden',full:'Serre tempérée|Garden house',lv:1,cost:0,ls:0,fs:0,pot:'#c8643c',lf:['#3f8a3a','#6cbc4a'],sd:'#e8c878',fc:['#f4a0b8','#ffd23c','#ff7a9a','#ff4f86'],cc:'#ffd23c',note:'Douce et lumineuse, la serre des classiques.|Mild and bright, home of the classics.'},
{k:'stem',n:'Tropicale|Tropical',full:'Serre tropicale|Tropical house',lv:3,cost:150,ls:1,fs:1,pot:'#2f9a8a',lf:['#238a4a','#4ccf64'],sd:'#6a3a28',fc:['#ff7a4a','#ff3f5a','#ffb02a','#ffd84a'],cc:'#fff2a0',note:'Chaleur, humidité et grandes feuilles luisantes.|Heat, humidity and big glossy leaves.'},
{k:'stem',n:'Alpine|Alpine',full:'Serre alpine|Alpine house',lv:5,cost:400,ls:2,fs:2,pot:'#9aa0aa',lf:['#5a8a78','#9ccbb0'],sd:'#d8e4ea',fc:['#8aa8ff','#f4f8ff','#b49aff','#9ae8ff'],cc:'#ffd23c',note:'Air vif et roche fraîche pour les petites vaillantes.|Crisp air and cool rock for hardy little ones.'},
{k:'aqua',n:'Aquatique|Aquatic',full:'Serre aquatique|Aquatic house',lv:7,cost:900,ls:0,fs:0,pot:'#3d86b8',lf:['#2f8a52','#5fcf7a'],sd:'#2f5f3a',fc:['#9a7aff','#ff9ac0','#ffe0f0','#d8f4ff'],cc:'#ffd23c',note:'Bassins calmes où flottent feuilles et reflets.|Calm pools of floating leaves and reflections.'},
{k:'bonsai',n:'Bonsaï|Bonsai',full:'Serre bonsaï|Bonsai house',lv:9,cost:1800,ls:0,fs:0,pot:'#4a3a5a',lf:['#3a7a3a','#6cb04a'],sd:'#b46a38',fc:['#ffb0c8','#ff8fb2','#ffd0de','#fff0f6'],cc:'#ffd23c',note:'Patience, ciseaux et petits arbres centenaires.|Patience, shears and tiny centuries-old trees.'},
{k:'cactus',n:'Désert|Desert',full:'Serre du désert|Desert house',lv:11,cost:3500,ls:0,fs:0,pot:'#d6a85a',lf:['#4a8f56','#86c46e'],sd:'#d8b06a',fc:['#ff6a8a','#ff4a4a','#ffd23c','#ffffff'],cc:'#ffd23c',note:'Sable chaud, soleil franc et fleurs de miracle.|Warm sand, bright sun and miracle blooms.'},
{k:'stem',n:'Sous-bois|Woodland',full:'Serre sous-bois|Woodland house',lv:13,cost:6000,ls:3,fs:3,pot:'#6b5a3a',lf:['#2f6f4a','#58a868'],sd:'#7a5a8a',fc:['#7a8aff','#f4f4ff','#c46aff','#e89aff'],cc:'#ffffff',note:'Ombre fraîche, mousse et fougères discrètes.|Cool shade, moss and quiet ferns.'},
{k:'carn',n:'Carnivores|Carnivores',full:'Serre des carnivores|Carnivore house',lv:15,cost:10000,ls:0,fs:0,pot:'#7a3a8a',lf:['#4a8a3a','#8acf4a'],sd:'#a03a4a',fc:['#d83a4a','#b0285a','#ff5a3a','#ffb02a'],cc:'#ffe08a',note:'Des gourmandes qui croquent les moucherons.|Hungry beauties that snack on gnats.'}];
const NM=[
['Graine de trèfle|Clover seed','Trèfle|Clover','Pâquerette|Daisy','Primevère|Primrose','Tulipe|Tulip','Pivoine|Peony','Rose ancienne|Heirloom rose','Rose étoilée|Starlight rose'],
['Graine de palmier|Palm seed','Jeune palmier|Palmlet','Fougère arborescente|Tree fern','Monstera|Monstera','Hibiscus|Hibiscus','Oiseau de paradis|Bird of paradise','Héliconia|Heliconia','Orchidée dorée|Golden orchid'],
['Graine de saxifrage|Saxifrage seed','Mousse alpine|Alpine moss','Joubarbe|Houseleek','Gentiane|Gentian','Edelweiss|Edelweiss','Aster des Alpes|Alpine aster','Rhododendron|Rhododendron','Étoile des glaces|Frost star'],
['Graine de nénuphar|Lily seed','Lentille d\'eau|Duckweed','Jonc fleuri|Flowering rush','Iris d\'eau|Water iris','Nénuphar|Water lily','Papyrus|Papyrus','Lotus rose|Pink lotus','Lotus lunaire|Moon lotus'],
['Graine d\'érable|Maple seed','Érable nain|Dwarf maple','Pin bonsaï|Bonsai pine','Ficus bonsaï|Bonsai ficus','Azalée bonsaï|Bonsai azalea','Prunier en fleurs|Plum blossom','Cerisier bonsaï|Bonsai cherry','Cerisier millénaire|Ancient cherry'],
['Graine de cactus|Cactus seed','Petit cactus|Little cactus','Aloès|Aloe','Agave|Agave','Figuier de Barbarie|Prickly pear','Cactus fleuri|Blooming cactus','Yucca fleuri|Flowering yucca','Reine de la nuit|Queen of the night'],
['Spore de fougère|Fern spore','Petit champignon|Little mushroom','Fougère|Fern','Anémone sylvie|Wood anemone','Jacinthe des bois|Bluebell','Muguet|Lily of the valley','Digitale|Foxglove','Orchidée des bois|Woodland orchid'],
['Graine de drosera|Sundew seed','Drosera|Sundew','Grassette|Butterwort','Dionée|Venus flytrap','Sarracénie|Pitcher plant','Népenthès|Nepenthes','Darlingtonia|Cobra lily','Dionée royale|Royal flytrap']];
const RARE=['Ses pétales luisent comme des étoiles au crépuscule.|Its petals glow like stars at dusk.','Une orchidée si rare que les fleuristes en rêvent.|An orchid so rare florists dream of it.','Elle ne fleurit qu\'une nuit par an, sous la neige.|It blooms one night a year, under the snow.','Ses pétales s\'ouvrent quand la lune se reflète.|Its petals open when the moon reflects.','Un minuscule arbre, des siècles de patience.|A tiny tree, centuries of patience.','Sa fleur géante ne dure qu\'une seule nuit.|Its giant flower lasts only a single night.','Elle se cache sous la mousse, loin des regards.|It hides under the moss, far from prying eyes.','La plus grande et la plus gourmande des dionées.|The biggest and hungriest of the flytraps.'];
/* décorations : fx = effet, a = quantité */
const DEC=[
{n:'Arrosoir en cuivre|Copper watering can',c:30,lv:1,fx:'regen',a:.10,d:'Énergie +10 % plus vite.|Energy refills 10% faster.'},
{n:'Banc de bois|Wooden bench',c:80,lv:1,fx:'maxE',a:4,d:'Énergie max +4.|Max energy +4.'},
{n:'Étagère à pots|Pot shelf',c:150,lv:2,fx:'xp',a:.10,d:'Expérience +10 %.|Experience +10%.'},
{n:'Lanterne de verre|Glass lantern',c:220,lv:2,fx:'lucky',a:.04,d:'Fusion chanceuse +4 %.|Lucky merge +4%.'},
{n:'Tapis de mousse|Moss rug',c:320,lv:3,fx:'seed2',a:.10,d:'Graines niv. 2 : +10 %.|Level 2 seeds: +10%.'},
{n:'Mangeoire à oiseaux|Bird feeder',c:450,lv:4,fx:'birds',a:1,d:'Plus d\'oiseaux, cadeaux x2.|More birds, 2x gifts.'},
{n:'Fontaine de pierre|Stone fountain',c:700,lv:5,fx:'regen',a:.20,d:'Énergie +20 % plus vite.|Energy refills 20% faster.'},
{n:'Suspension de fougères|Hanging ferns',c:950,lv:6,fx:'ordc',a:.10,d:'Gains des commandes +10 %.|Order rewards +10%.'},
{n:'Ruche en bois|Wooden hive',c:1300,lv:7,fx:'poll',a:1,d:'Pollen plus fréquent et long.|Longer, more frequent pollen.'},
{n:'Statue de grenouille|Frog statue',c:1800,lv:8,fx:'sell',a:.25,d:'Prix de vente +25 %.|Sell price +25%.'},
{n:'Carillon à vent|Wind chime',c:2500,lv:9,fx:'xp',a:.20,d:'Expérience +20 %.|Experience +20%.'},
{n:'Bassin à koïs|Koi pond',c:3500,lv:10,fx:'ordc',a:.15,d:'Gains des commandes +15 %.|Order rewards +15%.'},
{n:'Horloge ancienne|Grandfather clock',c:5000,lv:12,fx:'maxE',a:8,d:'Énergie max +8.|Max energy +8.'},
{n:'Arche fleurie|Flowered arch',c:7500,lv:13,fx:'lucky',a:.06,d:'Fusion chanceuse +6 %.|Lucky merge +6%.'},
{n:'Lustre de cristal|Crystal chandelier',c:11000,lv:15,fx:'seed2',a:.15,d:'Graines niv. 2 : +15 %.|Level 2 seeds: +15%.'}];
const CLIENTS=['Fleuriste Anaïs|Florist Anais','Maison Bruyère|House Bruyere','Mme Pivoine|Mrs Peony','Atelier Lilas|Lilac Workshop','Chez Basile|Basil\'s Shop','Boutique Églantine|Eglantine Boutique','Jardinerie Olive|Olive Garden Centre','M. Capucin|Mr Nasturtium'];
const TIPS=['Trois plantes identiques côte à côte fusionnent.|Three matching plants side by side merge.','Le groupe de 4 ou 5 donne des plantes en plus.|Groups of 4 or 5 give extra plants.','L\'énergie revient toute seule, même hors-ligne.|Energy refills on its own, even offline.','Touche un oiseau pour recevoir un cadeau !|Tap a bird to get a gift!','La pollinisation rend les fusions chanceuses.|Pollination makes merges lucky.','Les décorations ont de vrais effets.|Decorations have real effects.','Les fleurs rares valent une fortune.|Rare blooms are worth a fortune.','Remplis les commandes pour gagner des pièces.|Fill orders to earn coins.'];
const SEG=[ /* guide : étapes du didacticiel */
['Bienvenue dans ma serre ! Je suis Tante Balsamine.|Welcome to my greenhouse! I\'m Aunt Balsamine.'],
['Appuie sur Semer pour planter des graines.|Press Sow to plant some seeds.'],
['Glisse 3 graines identiques côte à côte : elles fusionnent !|Drag 3 matching seeds together and they merge!'],
['Super ! Livre maintenant ta première commande.|Great! Now deliver your first order.'],
['Les pièces servent à décorer. Ouvre Déco !|Coins buy decorations. Open Deco!'],
['Tu connais l\'essentiel. Remplis le herbier !|You know the basics. Fill the herbarium!']];
const QD=[
['Première fusion|First merge',1,()=>G.st.merge,{c:30}],
['Semeur appliqué|Eager sower',30,()=>G.st.sow,{c:60}],
['Première livraison|First delivery',1,()=>G.st.deliv,{c:50}],
['Petite touche déco|A touch of decor',1,()=>G.dec.filter(Boolean).length,{c:60,e:5}],
['Jardinier en herbe|Budding gardener',50,()=>G.st.merge,{c:120}],
['Serre tropicale|Tropical house',2,()=>G.un.filter(Boolean).length,{c:150,e:10}],
['Herbier : 15 plantes|Herbarium: 15 plants',15,()=>discN(),{c:200}],
['Livreur fiable|Reliable courier',10,()=>G.st.deliv,{c:250}],
['Un peu de pollen|A bit of pollen',2,()=>G.st.poll,{c:200,s:5}],
['Niveau 8|Level 8',8,()=>G.lv,{c:400,e:20}],
['Herbier : 30 plantes|Herbarium: 30 plants',30,()=>discN(),{c:600}],
['Fleur rare|Rare bloom',1,()=>G.st.rare,{c:800,e:20}],
['Décorateur|Decorator',8,()=>G.dec.filter(Boolean).length,{c:900,s:10}],
['Fusionneur fou|Merge master',400,()=>G.st.merge,{c:1200}],
['Cinq serres|Five houses',5,()=>G.un.filter(Boolean).length,{c:1500,e:30}],
['Livreur d\'élite|Elite courier',40,()=>G.st.deliv,{c:2000}],
['Herbier : 50 plantes|Herbarium: 50 plants',50,()=>discN(),{c:3000,s:10}],
['Herbier complet|Complete herbarium',64,()=>discN(),{c:10000,e:50}]];
let G=null; const discN=()=>G?Object.keys(G.disc).length:0;
/* ---------- primitives de dessin et post-traitement (ombrage auto + contour teinté) ---------- */
function mkc(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;if(fn)fn(x,c);return c}
function pr(x){const r=(X,Y,W,H,c)=>{x.fillStyle=c;x.fillRect(X,Y,W,H)};
 return{r,p:(X,Y,c)=>r(X,Y,1,1,c),
 d:(cx,cy,rad,c)=>{x.fillStyle=c;for(let j=-rad;j<=rad;j++){const hw=Math.floor(Math.sqrt(rad*rad+rad*.8-j*j));x.fillRect(cx-hw,cy+j,hw*2+1,1)}},
 e:(cx,cy,rx,ry,c)=>{x.fillStyle=c;for(let j=-ry;j<=ry;j++){const hw=Math.floor(rx*Math.sqrt(Math.max(0,1-(j*j)/((ry+.5)*(ry+.5))))+.4);x.fillRect(cx-hw,cy+j,hw*2+1,1)}},
 l:(x1,y1,x2,y2,c)=>{x.fillStyle=c;let dx=Math.abs(x2-x1),dy=-Math.abs(y2-y1),sx=x1<x2?1:-1,sy=y1<y2?1:-1,er=dx+dy;for(let n=0;n<200;n++){x.fillRect(x1,y1,1,1);if(x1===x2&&y1===y2)break;const e2=2*er;if(e2>=dy){er+=dy;x1+=sx}if(e2<=dx){er+=dx;y1+=sy}}}}}
function finish(c,o){o=o||{};const w=c.width,h=c.height,x=c.getContext('2d'),d=x.getImageData(0,0,w,h),q=d.data,s=new Uint8ClampedArray(q);
 const A=(i,j)=>i<0||j<0||i>=w||j>=h?0:s[(j*w+i)*4+3];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;
  if(s[k+3]>0){ if(!o.flat){let dl=0;const up=A(i,j-1)===0,dn=A(i,j+1)===0;if(up&&A(i,j+1)>0)dl=26;else if(dn&&A(i,j-1)>0)dl=-32;else if(A(i-1,j)===0&&A(i+1,j)>0)dl=10;else if(A(i+1,j)===0&&A(i-1,j)>0)dl=-14;
    q[k]=Math.max(0,Math.min(255,s[k]+dl));q[k+1]=Math.max(0,Math.min(255,s[k+1]+dl));q[k+2]=Math.max(0,Math.min(255,s[k+2]+dl))}}
  else{let n=-1;for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){if(A(i+dx,j+dy)>0){n=((j+dy)*w+i+dx)*4;break}}
   if(n>=0){const oc=o.outline;q[k]=oc?oc[0]:s[n]*.34+22;q[k+1]=oc?oc[1]:s[n+1]*.30+12;q[k+2]=oc?oc[2]:s[n+2]*.32+14;q[k+3]=255}}}
 x.putImageData(d,0,0);return c}
/* ---------- plantes : 8 niveaux x 8 serres ---------- */
const SPR=[],SIL=[];
function plantSpr(s,l){const S=SV[s];return finish(mkc(26,26,x=>{const {r,p,d,e,l:ln}=pr(x);const [lD,lL]=S.lf,soil='#6e4429',soilL='#8f5c36';
 const pot=(col,hi)=>{r(6,19,14,2,col);r(7,21,12,1,col);r(8,22,10,3,col);r(7,19,12,1,soil);r(8,19,10,1,soilL);r(6,20,14,1,hi||col);r(8,24,10,1,'#00000033');for(let i=0;i<4;i++)p(9+i*3,22,hi||col)};
 const mound=()=>{e(13,22,8,2,soil);e(13,21,6,1,soilL);p(9,22,'#5a3820');p(17,22,'#5a3820')};
 const flower=(cx,cy,sc)=>{const c=S.fc[l-5],cc=S.cc,fs=S.fs;
  if(l===5){e(cx,cy,2,3,c);r(cx-1,cy+2,3,2,lD);p(cx,cy-3,lL);return}
  const R=l>=7?3:2;
  if(fs===0){for(let k=0;k<6;k++){const a=k*1.047;d(cx+Math.round(Math.cos(a)*(R+1)),cy+Math.round(Math.sin(a)*(R+1)),R>2?2:1,c)}d(cx,cy,1,cc)}
  else if(fs===1){e(cx,cy,R+2,R,c);e(cx,cy-1,R,R-1,c);r(cx+1,cy-R-2,1,R+2,cc);p(cx+1,cy-R-3,'#ff3f3f');p(cx-2,cy+1,lL)}
  else if(fs===2){e(cx,cy,R+3,1,c);e(cx,cy,1,R+3,c);e(cx,cy,R+1,R+1,c);d(cx,cy,1,cc)}
  else{for(let k=0;k<5;k++){const w=k<3?2:1;e(cx+(k%2?-1:1)*(k<4?1:0),cy+k*2-2,w,1,c);p(cx+(k%2?-2:2),cy+k*2-2,c)}r(cx,cy-4,1,2,c);p(cx,cy-5,cc)}};
 if(S.k==='stem'){
  if(l===1){mound();e(13,19,3,2,S.sd);p(12,18,'#fff8');p(14,20,'#0003');r(13,14,1,3,lL);p(12,14,lL);p(14,13,lL);return}
  const H=[0,5,8,11,13,14,15,16][l-1],by=l>=3?19:21;
  if(l>=3)pot(S.pot,'#fff3');else mound();
  if(S.ls===2&&l>=3){d(13,by-3,5,lD);d(11,by-4,3,lL);d(16,by-3,3,lL);for(let i=0;i<5;i++)p(9+i*2,by-6+(i%2),'#e6f4ee');
   if(l>=5){r(13,by-8,1,5,lD);flower(13,by-9)}else{ln(13,by-3,13,by-8,lD);p(12,by-9,lL);p(14,by-9,lL)}return}
  if(S.ls===3){const n=l<=2?2:l<5?3:3;for(let k=0;k<n;k++){const sd=k-1,tx=13+sd*(3+l/2|0),ty=by-4-(l*1.3|0)-(k===1?3:0);ln(13,by,tx,ty,lD);for(let t=1;t<7;t++){const px=Math.round(13+(tx-13)*t/7),py=Math.round(by+(ty-by)*t/7);p(px-1,py,lL);p(px+1,py,lL)}p(tx,ty,lL)}
   if(l===2){p(10,19,'#d45a4a');d(12,19,2,'#e8c8a0');r(12,20,2,2,'#f4ecd8');d(16,20,2,'#d45a4a');p(16,19,'#fff')}
   if(l>=5){const fy=by-H-2;ln(13,by,13,fy+3,lD);if(l>=6){flower(13,fy)}else flower(13,fy)}return}
  /* tige */
  if(S.ls===1&&l===3){r(13,by-7,2,7,'#8a5a3a');for(const dx of [-9,-6,-3,3,6,9]){const ty=by-9-(9-Math.abs(dx))/3|0;ln(14,by-7,14+dx,ty+(Math.abs(dx)>5?3:0),dx%2?lD:lL);ln(14,by-8,14+dx,ty+(Math.abs(dx)>5?3:0)-1,lD)}ln(14,by-7,14,by-13,lL);return}
  r(13,by-H,1,H,lD);
  const nl=Math.max(1,Math.floor((H-1)/3));
  for(let k=0;k<nl;k++){const y=by-3-k*3,sd=k%2?1:-1,col=k%2?lL:lD;
   if(S.ls===1){ln(13,y+1,13+sd*3,y,lD);e(13+sd*6,y-1,4,2,col);ln(13+sd*3,y-1,13+sd*8,y-1,lD)}else{ln(13,y+1,13+sd*2,y-1,lD);e(13+sd*4,y-1,2,1,col);p(13+sd*6,y-2,col)}}
  if(l<5){e(11,by-H,2,1,lL);e(15,by-H-1,2,1,lD);p(13,by-H-1,lL)}
  if(l===2){e(11,by-5,2,1,lL);e(15,by-6,2,1,lD)}
  if(l>=5)flower(13,by-H-1);
  if(l>=7&&S.fs!==3){const sv=S;const l0=l;/* 2e fleur plus petite */ const c=S.fc[l-5];d(8,by-H+6,2,c);d(19,by-H+7,2,c);p(8,by-H+6,S.cc);p(19,by-H+7,S.cc);ln(13,by-4,9,by-H+8,lD);ln(13,by-4,18,by-H+9,lD)}
  if(l===8){p(5,6,'#fff');p(4,6,'#fff9');p(6,6,'#fff9');p(5,5,'#fff9');p(5,7,'#fff9');p(21,12,'#fff');p(20,12,'#fff9');p(22,12,'#fff9');p(21,11,'#fff9');p(21,13,'#fff9');r(6,19,14,1,'#ffd23c')}
 }else if(S.k==='aqua'){
  e(13,21,10,4,'#2d6a9a');e(13,20,9,3,'#4aa0d0');e(11,20,3,1,'#9ad8f0');p(17,22,'#9ad8f0');r(4,22,1,2,'#8a6a4a');
  const pad=(cx,cy,rx)=>{e(cx,cy,rx,1,lD);e(cx,cy-1,rx-1,1,lL);p(cx+rx-1,cy,'#4aa0d0')};
  if(l===1){e(13,20,2,1,S.sd);p(13,18,lL);p(12,19,lL);return}
  if(l===2){pad(10,20,3);pad(16,21,2);d(13,20,1,lL);return}
  if(l===3||l===6){const n=l===3?5:8;for(let k=0;k<n;k++){const bx=7+k*(12/n)|0,h=l===3?7+k%3*2:9+(k%3)*3;ln(bx,20,bx+(k%2?1:-1),20-h,lD);ln(bx+1,20,bx+1+(k%2?1:-1),20-h+1,lL)}
   if(l===6){for(let k=0;k<4;k++){const bx=9+k*3;e(bx,20-13-k%2*2,2,2,lL);ln(bx,18,bx,20-12-k%2*2,lD)}}else{p(8,12,'#8a5a3a');p(15,11,'#8a5a3a')}return}
  if(l===4){for(let k=0;k<4;k++){const bx=8+k*3;ln(bx,20,bx+(k-1.5)*1.5|0,9,lD)}pad(8,21,2);d(15,9,2,S.fc[0]);d(11,11,2,S.fc[0]);d(18,12,2,S.fc[0]);p(15,9,S.cc);return}
  /* nénuphar (5), lotus (7,8) */
  pad(8,21,4);pad(18,21,4);
  if(l===5){const c=S.fc[0];e(13,14,2,4,c);e(10,16,2,3,c);e(16,16,2,3,c);e(13,16,3,2,'#fff6');d(13,17,1,S.cc);return}
  const c=S.fc[l-5];e(13,11,2,5,c);e(9,13,2,4,c);e(17,13,2,4,c);e(6,16,2,3,c);e(20,16,2,3,c);e(13,13,1,3,'#fff8');d(13,18,2,S.cc);
  if(l===8){p(4,5,'#fff');p(3,5,'#fff9');p(5,5,'#fff9');p(4,4,'#fff9');p(4,6,'#fff9');p(22,8,'#fff');p(21,8,'#fff9');p(23,8,'#fff9');p(22,7,'#fff9');p(22,9,'#fff9')}
 }else if(S.k==='bonsai'){
  r(4,22,18,3,'#4a3226');r(5,22,16,1,'#6a4a36');e(9,22,2,1,'#6a8a5a');e(18,22,2,1,'#7a7a82');
  if(l===1){e(13,21,3,1,S.sd);p(13,19,lL);return}
  if(l===2){ln(13,21,13,15,'#6a4a2a');e(10,15,2,1,lL);e(16,14,2,1,lD);e(13,13,2,1,lL);return}
  const th=[0,0,7,10,12,13,14,15][l-1];
  r(12,21-th,2,th,'#6a4a2a');ln(13,21,10,20,'#6a4a2a');ln(12,21-th/2,8,21-th/2-3,'#6a4a2a');r(14,21-th*0.6|0,1,1,'#4a2a1a');
  const bl=Math.max(0,l-4)/4,cols=l===3?['#2f6a3a','#4a8a4a']:l===4?['#4a9a3a','#7acb52']:l===5?['#4a8a4a','#7aba5a']:['#4a8a4a','#7aba5a'];
  const cl=(cx,cy,rx,ry)=>{e(cx,cy,rx,ry,cols[0]);e(cx-1,cy-1,rx-1,Math.max(1,ry-1),cols[1])};
  const ty=21-th;
  if(l===3){/* pin : étages d'aiguilles */cl(13,ty-1,6,2);cl(9,ty+3,5,2);cl(17,ty+1,5,2);for(let i=0;i<8;i++)p(8+i*2,ty-1+(i%3),'#9ad87a')}
  else{cl(13,ty-2,7,4);cl(8,ty+2,5,3);cl(18,ty+1,5,3);
   if(l>=5){const bc=S.fc[l-5];const n=Math.round(6+bl*18);for(let i=0;i<n;i++){const a=i*2.4,rr=3+(i*7%5);p(Math.round(13+Math.cos(a)*rr*1.2),Math.round(ty-2+Math.sin(a)*rr*.7),i%3?bc:'#fff')}}
   if(l===8){p(3,7,'#fff');p(2,7,'#fff9');p(4,7,'#fff9');p(3,6,'#fff9');p(3,8,'#fff9');for(let i=0;i<4;i++)p(5+i*5,19+i%2,S.fc[0]);r(4,22,18,1,'#ffd23c')}}
 }else if(S.k==='cactus'){
  pot(S.pot,'#fff3');const cg=lD,cl=lL,sp='#f8f0c8';
  const spine=(x0,y0,n)=>{for(let i=0;i<n;i++)p(x0+(i*3)%5-2,y0-(i*2)%7,sp)};
  const fl=(cx,cy,c,rr)=>{for(let k=0;k<5;k++){const a=k*1.256-1.57;d(cx+Math.round(Math.cos(a)*rr),cy+Math.round(Math.sin(a)*rr),1,c)}d(cx,cy,1,S.cc)};
  if(l===1){mound2();return}
  function mound2(){e(13,22,8,2,soil);e(13,21,6,1,soilL);e(13,19,3,2,S.sd);p(12,18,'#fff8');ln(13,17,13,14,lL);p(12,14,lL)}
  if(l===2){e(13,17,3,3,cg);e(12,16,1,2,cl);p(13,13,'#ff6a8a');p(12,17,sp);p(14,18,sp);return}
  if(l===3){/* aloès */for(let k=-3;k<=3;k++){ln(13,19,13+k*2,8+Math.abs(k)*2,k%2?cl:cg);ln(13+(k>0?1:0),19,13+k*2+(k>0?1:0),9+Math.abs(k)*2,cg)}p(7,13,sp);p(19,13,sp);return}
  if(l===4){/* agave bleu */const bc='#5a9aa0',bl='#8acaca';for(let k=-4;k<=4;k++){ln(13,19,13+k*2,10+Math.abs(k)*1.5|0,k%2?bl:bc)}d(13,16,3,bc);e(13,15,2,2,bl);return}
  if(l===5){/* figuier de Barbarie */const pd=(cx,cy)=>{e(cx,cy,4,5,cg);e(cx-1,cy-1,2,3,cl);spine(cx,cy+2,3)};pd(13,13);pd(8,9);pd(18,8);for(const [a,b] of [[8,5],[18,4],[13,8]])d(a,b,1,'#ff4a6a');return}
  if(l===6){/* cactus fleuri : tonneau */e(13,13,7,7,cg);r(10,7,1,13,cl);r(13,6,1,14,cl);r(16,7,1,13,cl);e(10,10,2,3,cl);spine(13,16,6);fl(13,5,S.fc[1],2);fl(9,8,S.fc[0],1);fl(18,9,S.fc[0],1);return}
  if(l===7){/* yucca fleuri */for(let k=-3;k<=3;k++)ln(13,19,13+k*2,13+Math.abs(k)*1.5|0,k%2?cl:cg);r(13,3,1,12,'#a07a4a');for(let k=0;k<5;k++){d(13+(k%2?-2:2),5+k*2,1,'#ffffff');d(13,4+k*2,1,'#f4f4e0')}return}
  /* reine de la nuit */e(13,11,3,9,cg);e(13,11,1,8,cl);ln(10,13,6,13,cg);ln(6,13,6,8,cg);ln(16,10,20,10,cg);ln(20,10,20,6,cg);spine(13,12,4);const wc='#ffffff';for(let k=0;k<8;k++){const a=k*.785;ln(13,3,13+Math.round(Math.cos(a)*5),3+Math.round(Math.sin(a)*4),wc)}d(13,3,2,'#fff4c0');p(13,3,'#ffd23c');p(4,4,'#fff');p(3,4,'#fff9');p(5,4,'#fff9');p(4,3,'#fff9');p(4,5,'#fff9');p(22,14,'#fff');p(21,14,'#fff9');p(23,14,'#fff9');p(22,13,'#fff9');p(22,15,'#fff9');r(6,19,14,1,'#ffd23c')
 }else{ /* carnivores */
  pot(S.pot,'#fff3');const red='#d8384a',rl='#ff7a8a';
  if(l===1){mound2();return}
  function mound2(){e(13,22,8,2,soil);e(13,21,6,1,soilL);e(13,19,3,2,S.sd);p(12,18,'#fff8');p(14,19,'#0003');ln(13,17,13,14,lL)}
  if(l===2){for(let k=-3;k<=3;k++){ln(13,19,13+k*2,15+Math.abs(k),lD);d(13+k*2,14+Math.abs(k),0,red);p(13+k*2,14+Math.abs(k),rl)}return}
  if(l===3){for(let k=-3;k<=3;k++)e(13+k*2,18-Math.abs(k)%2,3,1,k%2?lL:lD);ln(13,18,13,9,'#7a8a4a');d(13,8,2,S.fc[1]);d(13,8,1,'#f4d8ff');return}
  const trap=(cx,cy,sc)=>{e(cx,cy,3*sc,2*sc,red);e(cx,cy-1,2*sc,1,rl);for(let i=-sc*2;i<=sc*2;i+=2)p(cx+i,cy-sc*2,'#f4f0d8')};
  if(l===4){for(let k=-2;k<=2;k++){ln(13,19,13+k*3,13+Math.abs(k)*2,lD);trap(13+k*4,12+Math.abs(k)*3,1)}d(13,10,2,lL);return}
  const pit=(cx,cy,w,h,lid)=>{e(cx,cy,w,h,lD);e(cx-1,cy-1,Math.max(1,w-2),h-1,lL);for(let i=-h+2;i<h-1;i+=3)r(cx-w+2,cy+i,2,1,red);e(cx,cy-h,w,1,'#7a2a3a');e(cx,cy-h,w-1,0,'#2a1a2a');if(lid)e(cx+w,cy-h-2,w-1,1,lD)};
  if(l===5){pit(13,12,4,6,1);pit(7,15,2,4,0);pit(19,16,2,3,0);return}
  if(l===6){ln(13,19,13,3,'#7a8a4a');ln(13,6,7,9,'#7a8a4a');ln(13,5,19,9,'#7a8a4a');pit(7,13,3,5,0);pit(19,13,3,5,0);pit(13,6,3,4,1);for(let k=-3;k<=3;k++)e(13+k*2,18,3,1,lD);return}
  if(l===7){/* cobra : capuchon torsadé */ln(13,19,13,8,lD);e(13,8,4,5,lD);e(12,7,2,3,lL);e(13,3,2,2,lD);p(11,12,'#e8e0a0');p(15,12,'#e8e0a0');ln(13,12,9,17,red);ln(13,12,17,17,red);e(13,5,1,1,'#f4d8ff');return}
  /* dionée royale */for(let k=-2;k<=2;k++){ln(13,19,13+k*3,12+Math.abs(k)*3,lD)}trap(13,8,2);trap(6,13,1);trap(20,13,1);d(13,7,1,'#ffd23c');p(5,3,'#fff');p(4,3,'#fff9');p(6,3,'#fff9');p(5,2,'#fff9');p(5,4,'#fff9');p(22,9,'#fff');p(21,9,'#fff9');p(23,9,'#fff9');p(22,8,'#fff9');p(22,10,'#fff9');r(6,19,14,1,'#ffd23c')
 }}))}
function silh(c){return mkc(c.width,c.height,x=>{x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#6a5a52';x.fillRect(0,0,c.width,c.height)})}
function genPlants(){for(let s=0;s<8;s++){SPR[s]=[];SIL[s]=[];for(let l=1;l<=8;l++){const c=plantSpr(s,l);SPR[s][l]=c;SIL[s][l]=silh(c)}}}
/* ---------- icônes, décors, personnages, scène ---------- */
const ICO={};
function ico(name,rows,pal,o){ICO[name]=K.spr(rows,pal,o||{outline:'#3a2418'})}
function genIcons(){
 ico('coin',['..aaaa..','.abbbba.','abbccbba','abcddcba','abcddcba','abbccbba','.abbbba.','..aaaa..'],{a:'#c88a1a',b:'#f2b630',c:'#ffe27a',d:'#f2b630'});
 ico('drop',['...a....','..aba...','..abba..','.abbbba.','abbcbbba','abcbbbba','abbbbbba','.abbbba.','..aaaa..'],{a:'#2f78b0',b:'#5ab4e8',c:'#d8f4ff'});
 ico('star',['....a....','...aba...','aaabbbaaa','.abbcbba.','..abbba..','.abbaabb.','.aa...aa.'].map(r=>r),{a:'#c88a1a',b:'#f2b630',c:'#fff0a0'});
 ico('play',['.aaaaa.','abbbbba','abcbbba','abccbba','abcbbba','abbbbba','.aaaaa.'],{a:'#2f6f2f',b:'#6fae4a',c:'#ffffff'});
 ico('gift',['..aa.aa..','.a.bab.a.','.a.bab.a.','ccccbcccc','cddcbcddc','cccccbccc','cddcbcddc','cccccbccc'].map(r=>r.replace(/b/g,'e')),{a:'#e04a4a',e:'#f2b630',c:'#d9573f',d:'#ff8a6a'});
 ico('book',['aaaaaaaaaa','abbbcabbbc','abdbcabdbc','abbbcabbbc','abdbcabdbc','abbbcabbbc','aaaaaaaaaa'].map(r=>r),{a:'#5e3a26',b:'#fff1d0',c:'#8a5a3a',d:'#9ac86a'});
 ico('house',['....aa....','...abba...','..abbbba..','.abbbbbba.','aaaaaaaaaa','acbcbcbcca','abcbcbcbca','acbcbddbca','abcbcddcba','aaaaaaaaaa'],{a:'#3f7a6a',b:'#bfe8ea',c:'#e8fbfb',d:'#8a5a3a'});
 ico('scroll',['.aaaaaaa.','abbbbbbba','abccbcbba','abbbbbbba','abcbccbba','abbbbbbba','.aaaaaaa.'],{a:'#8a5a3a',b:'#fff1d0',c:'#b57c4e'});
 ico('lock',['..aaaa..','.a....a.','.a....a.','bbbbbbbb','bcccccb','bcc dccb'.replace(' ','c'),'bcccccb','bbbbbbbb'],{a:'#8a8a92',b:'#5a5a62',c:'#a0a0a8',d:'#2b1a1a'});
 ico('check',['......aa','.....aba','a...aba.','aa.aba..','ababa...','.aba....','..a.....'],{a:'#2f6f2f',b:'#9fe86a'},{});
 ico('x',['aa....aa','aba..aba','.aba.aba.','..abba..','..abba..','.aba.aba.','aba..aba','aa....aa'],{a:'#8a2a2a',b:'#ff9a8a'},{});
 ico('seed',['..a..','.aba.','abbba','.aba.','..a..'].map(r=>r),{a:'#6a3a1a',b:'#c88a4a'});
 ico('gear',['..aa.aa..','.abbaabb.','abbbbbbba','.abccbba.','aabc.cbaa','.abccbba.','abbbbbbba','.abbaabb.','..aa.aa..'],{a:'#5a4a3a',b:'#a89a86',c:'#d8ccb8'});
 ico('home',['....a....','...aba...','..abbba..','.abbbbba.','aabbbbbaa','.abbdbba.','.abbdbba.','.aaaaaaa.'],{a:'#5e3a26',b:'#d9573f',d:'#fff1d0'});
 ico('trash',['.aaaaaa.','aaaaaaaa','.bcbcbb.','.bcbcbb.','.bcbcbb.','.bcbcbb.','.bbbbbb.'].map(r=>r),{a:'#7a7a82',b:'#a0a0a8',c:'#6a6a72'});
 ico('lv',['aaaaaaa','abbbbba','abccbba','abbbbba','aaaaaaa'],{a:'#3f7a35',b:'#6fae4a',c:'#fff'});
}
function mk(w,h,fn,o){return finish(mkc(w,h,fn),o)}
const DSP=[];
function genDecor(){
 DSP[0]=mk(20,18,x=>{const {r,p,d,e,l}=pr(x);const c='#c8793a';r(3,6,9,9,c);r(4,5,7,1,c);r(3,13,9,2,'#a85a28');l(12,8,17,4,c);l(12,9,18,5,c);r(2,5,1,8,'#e8a05a');l(3,8,1,3,c);l(3,5,6,2,c);r(2,2,4,1,'#e8a05a');r(1,3,6,1,'#e8a05a');p(2,6,'#7ac0e8');p(4,6,'#7ac0e8');p(3,5,'#5ab4e8')});
 DSP[1]=mk(32,18,x=>{const {r,p}=pr(x);const w='#b57c4e',wd='#8a5a3a';r(3,3,26,3,w);r(3,3,26,1,'#d8a070');r(2,8,28,3,w);r(2,8,28,1,'#d8a070');r(4,6,2,2,wd);r(26,6,2,2,wd);r(4,11,3,5,wd);r(25,11,3,5,wd);r(3,15,5,1,'#5e3a26');r(24,15,5,1,'#5e3a26');for(let i=0;i<5;i++)p(7+i*5,9,wd)});
 DSP[2]=mk(26,30,x=>{const {r,p,d,e,l}=pr(x);const w='#b57c4e';r(2,2,22,26,w);r(3,3,20,24,'#8a5a3a');for(let k=0;k<3;k++){r(2,9+k*9-0,22,2,'#d8a070');}
  const potp=(X,Y,c)=>{r(X,Y,6,4,c);r(X-1,Y,8,1,c);e(X+3,Y-3,3,2,'#4cbf5a');p(X+3,Y-6,'#ff7a9a');p(X+3,Y-5,'#4cbf5a')};potp(5,6,'#c8643c');potp(14,6,'#2f9a8a');potp(5,15,'#d6a85a');potp(14,15,'#7a3a8a');r(4,24,6,3,'#6fae4a');r(14,24,6,3,'#ffd23c')});
 DSP[3]=mk(12,22,x=>{const {r,p,e}=pr(x);r(5,0,2,3,'#8a8a92');r(3,3,6,1,'#5a5a62');e(6,10,4,6,'#ffd870');e(6,10,2,4,'#fff6c0');r(3,6,6,1,'#5a5a62');r(3,15,6,1,'#5a5a62');r(4,16,4,2,'#5a5a62');p(6,18,'#ff9a30')});
 DSP[4]=mk(34,12,x=>{const {e,p}=pr(x);e(17,6,15,4,'#4a8a3a');e(17,5,13,3,'#6aa04a');for(let i=0;i<26;i++)p(5+(i*7)%24,3+(i*3)%7,i%2?'#8ac45a':'#3a7a30');p(8,6,'#ffd23c');p(25,4,'#ff9ac0')});
 DSP[5]=mk(22,32,x=>{const {r,p,e,l}=pr(x);r(10,12,3,19,'#8a5a3a');r(7,29,9,2,'#5e3a26');r(2,12,18,3,'#b57c4e');r(3,11,16,1,'#d8a070');r(2,3,18,2,'#c8493a');r(4,5,14,1,'#c8493a');l(1,5,11,0,'#d9573f');l(21,5,11,0,'#d9573f');r(4,8,2,4,'#b57c4e');r(16,8,2,4,'#b57c4e');for(let i=0;i<5;i++)p(5+i*3,10,i%2?'#ffd23c':'#e8a05a');p(9,9,'#ffd23c');p(14,9,'#e8a05a')});
 DSP[6]=mk(30,28,x=>{const {r,p,e,l}=pr(x);const s='#a8a8b0',sl='#d0d0d8';e(15,22,14,5,s);e(15,21,12,4,'#5ab4e8');e(13,21,4,1,'#bfeaff');r(12,10,6,11,s);e(15,10,8,2,s);e(15,9,6,1,'#5ab4e8');r(14,3,2,6,s);e(15,3,3,1,sl);p(15,2,'#bfeaff');l(15,5,9,9,'#9ad8f0');l(15,5,21,9,'#9ad8f0');p(9,10,'#9ad8f0');p(21,10,'#9ad8f0')});
 DSP[7]=mk(26,30,x=>{const {r,p,e,l}=pr(x);r(13,0,1,8,'#8a8a92');l(13,8,6,14,'#8a8a92');l(13,8,20,14,'#8a8a92');e(13,16,8,3,'#b57c4e');e(13,15,7,2,'#6e4429');for(let k=0;k<9;k++){const a=k-4;l(13+a*1,14,13+a*2.2|0,22+Math.abs(a%3)*2,k%2?'#4cbf5a':'#2f8a3a');p(13+a*2.2|0,23+Math.abs(a%3)*2,'#7ae07a')}});
 DSP[8]=mk(24,28,x=>{const {r,p,e}=pr(x);r(3,22,2,5,'#5e3a26');r(19,22,2,5,'#5e3a26');r(2,21,20,2,'#8a5a3a');r(4,14,16,7,'#e0b060');r(4,14,16,1,'#f4d080');r(4,17,16,1,'#b88a40');r(4,20,16,1,'#b88a40');r(10,17,5,3,'#3a2418');r(4,8,16,6,'#e8c070');r(4,11,16,1,'#b88a40');e(12,6,11,3,'#c8493a');e(12,5,9,2,'#e86a4a');p(7,18,'#ffd23c');p(18,16,'#2b1a1a')});
 DSP[9]=mk(16,16,x=>{const {r,p,e,d}=pr(x);r(2,11,12,4,'#a8a8b0');r(1,14,14,1,'#8a8a92');e(8,8,5,4,'#7aa86a');e(8,6,4,2,'#9ac88a');d(5,3,2,'#9ac88a');d(11,3,2,'#9ac88a');p(5,3,'#fff');p(11,3,'#fff');p(5,3,'#2b1a1a');p(11,3,'#2b1a1a');r(6,9,5,1,'#4a6a3a')});
 DSP[10]=mk(18,30,x=>{const {r,p,e,l}=pr(x);r(3,0,12,2,'#8a5a3a');r(8,2,2,2,'#8a8a92');e(9,6,5,2,'#d8a070');for(let k=0;k<4;k++){const X=4+k*3,h=[14,18,22,16][k];r(X,8,2,h,k%2?'#8fd8e8':'#bfeaff');r(X,8+h,2,1,'#5aa7c9');p(X,9,'#fff')}r(8,26,2,2,'#e8a05a')});
 DSP[11]=mk(36,16,x=>{const {r,p,e}=pr(x);e(18,9,17,6,'#8a8a92');e(18,9,15,5,'#a8a8b0');e(18,9,13,4,'#2d82b8');e(18,8,12,3,'#4aa8d8');e(11,9,3,1,'#9ad8f0');e(24,10,2,1,'#2f8a52');p(23,9,'#5fcf7a');e(14,8,3,1,'#ff8a3a');p(17,8,'#ff8a3a');p(11,8,'#2b1a1a');e(26,7,2,1,'#fff6e8');p(28,7,'#fff6e8');p(24,6,'#d9573f')});
 DSP[12]=mk(16,38,x=>{const {r,p,e,d}=pr(x);r(2,3,12,33,'#8a5a3a');r(3,2,10,2,'#a8683a');r(1,34,14,3,'#5e3a26');r(4,4,8,1,'#d8a070');d(8,11,4,'#fff1d0');d(8,11,3,'#f4e8c8');r(8,8,1,3,'#2b1a1a');r(8,11,3,1,'#2b1a1a');r(4,19,8,13,'#3a2418');r(5,20,6,11,'#5a4a3a');r(7,20,2,9,'#ffd23c');d(8,29,1,'#ffd23c')});
 DSP[13]=mk(38,36,x=>{const {r,p,e,d,l}=pr(x);const w='#b57c4e';for(let y=6;y<35;y++){r(3,y,2,1,w);r(33,y,2,1,w)}for(let k=0;k<=18;k++){const a=Math.PI*k/18,X=Math.round(19-16*Math.cos(a)),Y=Math.round(8-7*Math.sin(a));r(X,Y,2,2,w)}
  for(let k=0;k<22;k++){const side=k%2?4:34,Y=8+k*1.3|0;d(side,Y,1,k%3?'#4cbf5a':'#ff8ab0')}for(let k=0;k<14;k++){const a=Math.PI*(k+2)/18;d(Math.round(19-16*Math.cos(a)),Math.round(8-7*Math.sin(a)),1,k%2?'#ff8ab0':'#4cbf5a')}p(19,1,'#ff5e8a');p(18,1,'#4cbf5a')});
 DSP[14]=mk(30,26,x=>{const {r,p,e,l}=pr(x);r(14,0,2,5,'#8a8a92');e(15,7,12,2,'#e8b630');e(15,6,10,1,'#ffe27a');for(let k=0;k<7;k++){const X=4+k*3.7|0;r(X,9,1,3+k%2*3,'#bfeaff');p(X,12+k%2*3,'#fff')}for(let k=0;k<5;k++){p(7+k*4,5,'#fff6c0');r(7+k*4,3,1,2,'#fff1d0')}r(14,12,2,6,'#d8f4ff');e(15,20,3,4,'#bfeaff');p(15,24,'#fff')});
}
/* clients : portraits 16x16 */
const CLI=[];
function genClients(){const skin=['#f4c8a0','#e0a878','#b87a50','#8a5a3a'],hair=['#4a2a1a','#c8a040','#d9573f','#8a8a92','#2b1a1a','#a85a2a'],hat=['#6fae4a','#5aa7c9','#d9573f','#f2b630','#9a6ad8','#e8a0c0'];
 for(let i=0;i<8;i++)CLI.push(mk(18,18,x=>{const {r,p,e,d}=pr(x);const sk=skin[i%4],hr=hair[(i*5)%6],ht=hat[(i*3)%6];
  e(9,15,6,3,ht);e(9,8,5,5,hr);e(9,9,4,4,sk);r(6,8,6,2,i%3?hr:sk);p(7,10,'#2b1a1a');p(11,10,'#2b1a1a');p(9,12,'#c8602a');
  if(i%2){e(9,3,7,2,ht);r(5,1,8,3,ht);r(5,3,8,1,'#fff6')}else{p(4,5,ht);p(5,4,ht);d(4,4,1,ht);d(14,4,1,'#ffd23c')}}))}
/* Tante Balsamine : 16x24, frames 0..3 (face droite) */
const AUNT=[];
function genAunt(){for(let f=0;f<4;f++){const c=mk(18,26,x=>{const {r,p,e,d,l}=pr(x);const bob=f===2?1:0,lg=f===1?1:f===3?-1:0;
  r(6,20,3,4,'#5e3a26');r(10,20,3,4,'#5e3a26');if(lg){r(6+lg,23,3,1,'#2b1a1a');r(10-lg,23,3,1,'#2b1a1a')}
  e(9,15+bob,5,6,'#6fae4a');r(5,16+bob,9,5,'#4f9a3c');r(7,12+bob,5,6,'#fff1d0');r(7,13+bob,5,1,'#e8cf9c');
  r(3,13+bob+(f===3?1:0),2,5,'#f4c8a0');r(14,13+bob+(f===1?1:0),2,5,'#f4c8a0');
  e(9,8+bob,4,4,'#f4c8a0');r(5,6+bob,2,5,'#c8c8d0');r(12,6+bob,2,5,'#c8c8d0');d(9,3+bob,2,'#d8d8e0');
  e(9,5+bob,9,2,'#e8c46a');e(9,4+bob,5,2,'#f0d27a');r(5,4+bob,9,1,'#c8493a');p(7,9+bob,'#2b1a1a');p(11,9+bob,'#2b1a1a');p(9,11+bob,'#d9573f');p(6,10+bob,'#ffb09a');p(12,10+bob,'#ffb09a')});AUNT.push(c)}}
const AUNTF=[];function genAuntF(){AUNT.forEach(c=>AUNTF.push(K.flip(c)))}
/* oiseaux, abeilles */
const BIRD=[],BEE=[];
function genFauna(){for(let f=0;f<2;f++){BIRD.push(mk(12,9,x=>{const {r,p,e}=pr(x);e(6,5,4,2,'#5aa7c9');r(3,5,6,2,'#ffe27a');e(9,3,2,2,'#2f78b0');p(10,3,'#2b1a1a');p(12,4,'#f2b630');r(1,4,2,1,'#2f78b0');if(f)r(4,1,3,2,'#9ad8f0');else r(4,6,3,2,'#9ad8f0')}));
  BEE.push(mk(9,7,x=>{const {r,p,e}=pr(x);e(4,4,2,1,'#ffd23c');r(3,3,1,3,'#2b1a1a');r(5,3,1,3,'#2b1a1a');p(7,4,'#2b1a1a');if(f){r(3,1,2,2,'#e8f8ff');r(5,0,2,2,'#e8f8ff')}else{r(3,2,2,1,'#e8f8ff');r(5,2,2,1,'#e8f8ff')}},{outline:[43,26,26]}))}}
/* scène (148x112) : cadre de verre transparent + briques + sol */
let SCN=null,GRIDBG=null,BGW=null;
function genScene(){K.seed(77);
 SCN=mkc(148,112,x=>{const {r,p,e}=pr(x);
  /* sol */
  for(let j=0;j<36;j++)for(let i=0;i<148;i+=1){const ty=Math.floor(j/6),tx=Math.floor((i+(ty%2?7:0))/14);const a=(tx+ty)%2;x.fillStyle=a?'#e6d4a8':'#dcc896';if((i+(ty%2?7:0))%14===0||j%6===0)x.fillStyle='#b8a074';x.fillRect(i,76+j,1,1)}
  for(let i=0;i<260;i++){x.fillStyle=K.rnd()<.5?'#cdb784':'#f0e2bc';x.fillRect(Math.floor(K.rnd()*148),78+Math.floor(K.rnd()*34),1,1)}
  r(0,76,148,2,'#8a6a4a');
  /* chemin central */
  for(let j=0;j<20;j++){const w=36+j;for(let i=0;i<w;i++){x.fillStyle=K.rnd()<.2?'#a8987a':'#bba98a';x.fillRect(74-(w>>1)+i,92+j,1,1)}}
  /* massifs arrière */
  for(const bx of [4,108]){r(bx,70,36,8,'#5e3a26');r(bx,70,36,2,'#7a5036');for(let i=0;i<10;i++){const px=bx+3+i*3.4|0;r(px,66+(i%3),2,5,['#4cbf5a','#2f8a3a','#6fd06a'][i%3]);if(i%3===0)r(px,64,2,2,['#ff7a9a','#ffd23c','#fff','#c46aff'][(i>>1)%4])}}
  /* briques */
  r(0,62,148,14,'#a85a4a');for(let j=0;j<14;j++){const o=(j>>1)%2?4:0;for(let i=-o;i<148;i+=9){x.fillStyle='#7a3a30';x.fillRect(i,62+j,1,1)}if(j%2===0){x.fillStyle='#7a3a30';x.fillRect(0,62+j,148,1)}}
  for(let i=0;i<60;i++){x.fillStyle=K.rnd()<.5?'#c46a54':'#8f4638';x.fillRect(Math.floor(K.rnd()*148),63+Math.floor(K.rnd()*12),2,1)}
  r(0,60,148,3,'#8a5a3a');r(0,60,148,1,'#c8905a');
  /* ossature : montants, barres, toit */
  const fr='#dfe8d8',fd='#8aa890';
  r(0,0,148,7,fd);r(0,0,148,2,fr);for(let i=0;i<148;i+=6)r(i,5,3,2,'#6a8870');
  for(const X of [0,36,73,110,145]){r(X,7,3,54,fr);r(X+2,7,1,54,fd);r(X,7,1,54,'#fff')}
  r(0,33,148,2,fr);r(0,34,148,1,fd);r(0,59,148,2,fr);
  /* reflets sur le verre */
  x.fillStyle='rgba(255,255,255,.22)';for(const X of [8,44,81,118]){for(let k=0;k<20;k++)x.fillRect(X+k*0.5|0,10+k,2,1)}
  x.fillStyle='rgba(255,255,255,.12)';for(const X of [20,56,93,130]){for(let k=0;k<12;k++)x.fillRect(X+k*0.5|0,38+k,2,1)}
 });
}
function genGrid(){K.seed(5);
 GRIDBG=mkc(186,213,x=>{const {r}=pr(x);r(0,1,186,211,'#2b1a1a');r(1,0,184,213,'#2b1a1a');r(1,1,184,211,'#8a5a3a');r(2,2,182,209,'#b57c4e');r(3,3,180,207,'#8a5a3a');
  for(let i=0;i<8;i++){r(3+i*23,3,1,207,'#7a4a2e')}
  for(let j=0;j<7;j++)for(let i=0;i<6;i++){const X=3+i*30,Y=3+j*30,a=(i+j)%2;r(X,Y,30,30,a?'#6a4428':'#745032');r(X+1,Y+1,28,28,a?'#7a5030':'#805838');
   for(let n=0;n<14;n++){const c=K.rnd();x.fillStyle=c<.4?'#5a3820':c<.8?'#946440':'#a87a50';x.fillRect(X+2+Math.floor(K.rnd()*26),Y+2+Math.floor(K.rnd()*26),1+(c>.8?1:0),1)}
   r(X,Y,30,1,'#5a3820');r(X,Y,1,30,'#5a3820');r(X+1,Y+29,29,1,'#92683f')}
  r(3,3,180,1,'#5e3a26');for(const [X,Y] of [[1,1],[181,1],[1,210],[181,210]])r(X,Y,4,4,'#d8a070')})}
function genBg(){K.seed(9);BGW=mkc(480,270,x=>{const {r}=pr(x);
  for(let j=0;j<270;j++){const t=j/270;x.fillStyle=t<.5?'#a5d0a8':'#8cc296';x.fillRect(0,j,480,1)}
  for(let j=0;j<270;j+=2)for(let i=(j>>1)%2*8;i<480;i+=16){x.fillStyle='#98ca9c';x.fillRect(i,j,2,1)}
  for(let n=0;n<130;n++){const X=Math.floor(K.rnd()*480),Y=Math.floor(K.rnd()*270),c=K.rnd();x.fillStyle=c<.5?'#7fb888':'#b5dcb0';x.fillRect(X,Y,3,2);x.fillRect(X+1,Y-1,1,1)}
  for(let i=0;i<480;i+=24){x.fillStyle='rgba(60,120,80,.12)';x.fillRect(i,0,2,270)}})}
/* ---------- état et logique ---------- */
const GX=159,GY=27,CW=30;
const dayKey=(d)=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function newGame(){return{v:1,coins:50,en:20,enT:Date.now(),xp:0,lv:1,sel:0,un:[1,0,0,0,0,0,0,0],grid:Array(NC).fill(0),disc:{1:1},cnt:{},dec:Array(DEC.length).fill(0),ord:[],qc:{},st:{sow:0,merge:0,deliv:0,poll:0,rare:0,bird:0},gift:{last:'',streak:0},tut:0,evCd:75,freeCd:0,savedAt:0}}
const code=(s,l)=>s*10+l, sOf=c=>(c/10)|0, lOf=c=>c%10;
const nameOf=c=>L(NM[sOf(c)][lOf(c)-1]);
const valOf=c=>Math.round(V[lOf(c)-1]*(1+.25*sOf(c)));
const fx=k=>{let a=0;for(let i=0;i<DEC.length;i++)if(G.dec[i]&&DEC[i].fx===k)a+=DEC[i].a;return a};
const maxE=()=>20+fx('maxE')+(G.lv-1);
const regenS=()=>12/(1+fx('regen'));
const xpNeed=l=>30+l*22+l*l*3;
let modal=null,mq=[],toasts=[],tipTxt='',ev=null,pops={},ghosts=[],chain=[],sel=-1,drag=null,sellMode=false,lastSave=0,orderCd=0,sceneBird=null,welcome='',tutHide=false,state='title',shake=0,flashes=[];
function toast(s,col){toasts.push({s,t:0,col:col||'#fff6e0'});if(toasts.length>3)toasts.shift()}
function openModal(type,data){if(modal){mq.push({type,data});return}modal={type,data:data||{},t:0,pg:0,sub:0};K.sfx.pop()}
function closeModal(){const m=modal;modal=null;if(mq.length){const n=mq.shift();modal={type:n.type,data:n.data||{},t:0,pg:0,sub:0}}else if(m&&m.type==='lvl'){K.ads.interstitial()}}
function updEnergy(){const now=Date.now(),mx=maxE();if(G.en>=mx){G.en=Math.max(G.en>mx?G.en:mx,G.en);G.enT=now;return}const per=regenS()*1000,g=Math.floor((now-G.enT)/per);if(g>0){G.en=Math.min(mx,G.en+g);G.enT+=g*per;if(G.en>=mx)G.enT=now}}
function enTimer(){const per=regenS()*1000;return Math.max(0,Math.ceil((per-(Date.now()-G.enT))/1000))}
function gain(k,n){G[k]+=n}
function addXp(v){v=Math.round(v*(1+fx('xp')));G.xp+=v;while(G.xp>=xpNeed(G.lv)){G.xp-=xpNeed(G.lv);G.lv++;const un=[];SV.forEach((s,i)=>{if(s.lv===G.lv)un.push(i)});G.en=Math.max(G.en,maxE());G.coins+=G.lv*15;K.sfx.good();K.platform.score(score());openModal('lvl',{lv:G.lv,un});K.burst(240,100,30,{colors:['#ffe36e','#fff','#9fe86a'],speed:90,up:40})}}
function score(){return discN()*100+G.st.deliv*10+G.lv*50}
function discover(c){if(G.disc[c]){G.cnt[c]=(G.cnt[c]||0)+1;return}G.disc[c]=1;G.cnt[c]=1;const l=lOf(c);toast(K.tr('Nouvelle plante : ','New plant: ')+nameOf(c),'#ffe27a');addXp(l*5);if(l===8){G.st.rare++;K.sfx.good();K.burst(240,130,40,{colors:['#ffe36e','#fff','#ff9ac0','#9ae8ff'],speed:110,up:50});shake=.4}}
function nbrs(i){const x=i%COLS,y=(i/COLS)|0,o=[];if(x>0)o.push(i-1);if(x<COLS-1)o.push(i+1);if(y>0)o.push(i-COLS);if(y<ROWS-1)o.push(i+COLS);return o}
function groupOf(g,i){const c=g[i];if(!c)return[];const seen=[i];for(let q=0;q<seen.length;q++)for(const b of nbrs(seen[q]))if(g[b]===c&&!seen.includes(b))seen.push(b);return seen}
const cellXY=i=>[GX+(i%COLS)*CW,GY+((i/COLS)|0)*CW];
const pollen=()=>ev&&ev.type==='pollen';
function tryMerge(i){const c=G.grid[i];if(!c||lOf(c)>=MAXL)return false;const g=groupOf(G.grid,i);if(g.length<3)return false;
 const k=Math.floor(g.length/3),used=g.slice(0,3*k),l=lOf(c),s=sOf(c);
 for(const a of used){G.grid[a]=0;if(a!==i)ghosts.push({a,b:i,c,t:0})}
 let any=false;
 for(let j=0;j<k;j++){const cell=used[j];let nl=l+1;const lucky=Math.random()<.06+fx('lucky')+(pollen()?.34:0);if(lucky&&nl<MAXL)nl++;
  G.grid[cell]=code(s,nl);pops[cell]=.4;discover(code(s,nl));chain.push({t:.3+j*.1,cell});
  const [x,y]=cellXY(cell);K.burst(x+15,y+15,10+nl*2,{colors:['#fff','#ffe36e','#9fe86a',SV[s].fc[0]],speed:50+nl*6,up:20});
  if(lucky){K.float(K.tr('Chance !','Lucky!'),x+15,y-2,'#ffe27a');K.sfx.good()}
  if(pollen()){const b=Math.round(V[nl-1]*.25);G.coins+=b;K.float('+'+b,x+15,y+8,'#ffd75a')}
  any=true}
 G.st.merge+=k;addXp(k*(l+1)*2);
 K.sfx.tone(380+l*70,.1,{type:'triangle',vol:.13});K.sfx.tone(570+l*100,.14,{type:'triangle',vol:.11,delay:.07});K.sfx.noise(.1,{f:2400,vol:.06});
 if(g.length>3&&g.length%3){}
 if(g.length>=4)K.float('x'+g.length+'!',cellXY(i)[0]+15,cellXY(i)[1]+6,'#fff');
 return any}
function emptyCells(){const o=[];for(let i=0;i<NC;i++)if(!G.grid[i])o.push(i);return o}
function placeSeeds(n,s,lvl){let k=0;for(let j=0;j<n;j++){const e=emptyCells();if(!e.length)break;const l=lvl||(1+(Math.random()<fx('seed2')?1:0));let i=K.pick(e);if(Math.random()<.4){const nb=e.filter(x=>nbrs(x).some(y=>G.grid[y]===code(s,l)));if(nb.length)i=K.pick(nb)}G.grid[i]=code(s,l);pops[i]=.3;discover(G.grid[i]);const [x,y]=cellXY(i);K.burst(x+15,y+20,6,{colors:['#c8a070','#8fd870','#fff'],speed:30,up:25,g:80});k++;chain.push({t:.15,cell:i})}return k}
function sow(){if(!emptyCells().length){toast(K.tr('Serre pleine ! Fusionne ou vends.','Greenhouse full! Merge or sell.'),'#ff9a8a');K.sfx.bad();return}
 let n=2;if(G.en>=1){G.en-=1}else if(G.freeCd<=0){n=1;G.freeCd=20}else{K.sfx.bad();return}
 const k=placeSeeds(n,G.sel);G.st.sow+=k;K.sfx.pop();shake=.06}
/* déplacer / échanger */
function moveItem(a,b){if(a===b||a<0||b<0)return;const ca=G.grid[a],cb=G.grid[b];G.grid[b]=ca;G.grid[a]=cb;K.sfx.tone(520,.05,{vol:.08});pops[b]=.18;const m1=tryMerge(b);if(cb)tryMerge(a)}
function sellItem(i){const c=G.grid[i];if(!c)return;const p=Math.round(valOf(c)*.5*(1+fx('sell')));G.grid[i]=0;G.coins+=p;const [x,y]=cellXY(i);K.float('+'+p,x+15,y+4,'#ffd75a');K.burst(x+15,y+15,8,{colors:['#ffd75a','#fff'],speed:40,up:30});K.sfx.coin()}
/* commandes */
let ordId=1;
function genOrder(first){const unl=[];G.un.forEach((u,i)=>{if(u)unl.push(i)});const cap=K.clamp(2+Math.floor(G.lv/3),2,7);
 let req=[];if(first)req=[{c:code(0,2),n:2}];else{const nr=1+(Math.random()<.35?1:0);for(let j=0;j<nr;j++){const s=K.pick(unl),l=K.ri(Math.max(2,cap-2),cap),n=l>=5?1:l>=3?K.ri(1,2):K.ri(2,3);if(!req.some(r=>r.c===code(s,l)))req.push({c:code(s,l),n})}}
 let sum=0,xp=0;for(const r of req){sum+=valOf(r.c)*r.n;xp+=lOf(r.c)*3*r.n}
 return{id:ordId++,cl:first?0:K.ri(0,CLIENTS.length-1),req,coins:Math.round(sum*1.35),xp}}
function ordCoins(o){return Math.round(o.coins*(1+fx('ordc'))*(ev&&ev.type==='market'?2:1))}
function have(c){let n=0;for(const x of G.grid)if(x===c)n++;return n}
function canDeliver(o){return o.req.every(r=>have(r.c)>=r.n)}
function deliver(idx){const o=G.ord[idx];if(!o||!canDeliver(o))return;
 for(const r of o.req){let n=r.n;for(let i=0;i<NC&&n>0;i++)if(G.grid[i]===r.c){G.grid[i]=0;n--;const [x,y]=cellXY(i);K.burst(x+15,y+15,6,{colors:['#fff','#ffd75a'],speed:40,up:20})}}
 const c=ordCoins(o);G.coins+=c;G.st.deliv++;addXp(o.xp);K.float('+'+c,402,60+idx*50,'#ffd75a');K.sfx.coin();K.sfx.tone(1200,.12,{delay:.12,vol:.08});K.burst(410,60+idx*50,18,{colors:['#ffd75a','#fff','#9fe86a'],speed:70,up:30});
 G.ord[idx]=genOrder(false);G.ord[idx].new=.5}
function fillOrders(){while(G.ord.length<3)G.ord.push(genOrder(G.st.deliv===0&&G.ord.length===0))}
/* quêtes */
const qDone=i=>QD[i][2]()>=QD[i][1], qOK=i=>qDone(i)&&!G.qc[i];
function qClaim(i){if(!qOK(i))return;G.qc[i]=1;const r=QD[i][3];if(r.c)G.coins+=r.c;if(r.e)G.en+=r.e;if(r.s)placeSeeds(r.s,G.sel);K.sfx.good();K.burst(240,130,20,{colors:['#ffe36e','#fff'],speed:70,up:30});toast(K.tr('Objectif accompli !','Goal complete!'),'#9fe86a')}
const qCount=()=>QD.reduce((a,q,i)=>a+(qOK(i)?1:0),0);
/* déco / serres */
function buyDec(i){const d=DEC[i];if(G.dec[i]||G.lv<d.lv||G.coins<d.c){K.sfx.bad();return}G.coins-=d.c;G.dec[i]=1;K.sfx.good();K.burst(75,80,24,{colors:['#ffe36e','#fff','#9fe86a'],speed:70,up:30});toast(L(d.n)+' !','#9fe86a');shake=.15}
function buySerre(i){const s=SV[i];if(G.un[i]||G.lv<s.lv||G.coins<s.cost){K.sfx.bad();return}G.coins-=s.cost;G.un[i]=1;G.sel=i;G.disc[code(i,1)]=1;K.sfx.good();toast(L(s.full)+' !','#9fe86a')}
function giftAvail(){return G.gift.last!==dayKey()}
function claimGift(){if(!giftAvail())return;const y=new Date();y.setDate(y.getDate()-1);G.gift.streak=G.gift.last===dayKey(y)?G.gift.streak+1:1;G.gift.last=dayKey();const d=((G.gift.streak-1)%7)+1;G.coins+=50*d;placeSeeds(3+d,G.sel);if(d===7)G.en=Math.max(G.en,maxE());else G.en=Math.min(maxE(),G.en+5);K.sfx.good();K.burst(240,130,30,{colors:['#ffe36e','#fff','#ff9ac0'],speed:90,up:40});return d}
/* événements */
const EVN={pollen:['Pollinisation !|Pollination!',45],rain:['Pluie douce !|Gentle rain!',22],bird:['Un oiseau visite la serre !|A bird visits!',22],market:['Marché aux fleurs : commandes x2|Flower market: orders x2',60]};
function startEvent(t){const d=EVN[t][1]+(t==='pollen'?fx('poll')*15:0);ev={type:t,t:0,dur:d};K.sfx.good();toast(L(EVN[t][0]),'#ffe27a');
 if(t==='pollen'){G.st.poll++;bees.length=0;for(let i=0;i<9;i++)bees.push({a:Math.random()*6.28,r:10+Math.random()*50,cx:30+Math.random()*90,cy:30+Math.random()*60,sp:1+Math.random()*1.5,f:0})}
 if(t==='rain'){G.en=Math.min(maxE()+0,Math.max(G.en,0)+6);K.sfx.ambient('rain');toast(K.tr('+6 énergie','+6 energy'),'#9ad8f0')}
 if(t==='bird'){sceneBird={x:-12,y:20,st:'in',t:0,px:102+Math.random()*30,py:50}}}
function endEvent(){if(ev&&ev.type==='rain')K.sfx.ambient('birds');ev=null;G.evCd=Math.max(90,K.ri(150,230)-fx('poll')*40);if(sceneBird&&sceneBird.st!=='out')sceneBird.st='fly'}
const bees=[];
function save(){G.savedAt=Date.now();K.save(G)}
function load(){const d=K.load();if(d&&d.v===1){G=Object.assign(newGame(),d);G.un=G.un.slice(0,8);while(G.un.length<8)G.un.push(0);if(G.dec.length<DEC.length)G.dec=G.dec.concat(Array(DEC.length-G.dec.length).fill(0));G.grid=G.grid.slice(0,NC);while(G.grid.length<NC)G.grid.push(0);const away=(Date.now()-(d.enT||Date.now()))/1000;if(away>120){const g=Math.min(maxE()-G.en,Math.floor(away/regenS()));if(g>0)welcome=K.tr('Bon retour ! +'+g+' énergie pendant ton absence.','Welcome back! +'+g+' energy while away.')}}else G=newGame();
 for(let i=0;i<NC;i++)if(G.grid[i]&&(!G.grid[i]||lOf(G.grid[i])<1||lOf(G.grid[i])>8||sOf(G.grid[i])>7))G.grid[i]=0;
 if(!Array.isArray(G.ord))G.ord=[];G.ord=G.ord.filter(o=>o&&o.req).slice(0,3);fillOrders();for(const k in G.disc)if(sOf(+k)>7)delete G.disc[k]}
function demo(){G.coins=60000;G.lv=14;G.xp=100;G.tut=9;G.un=[1,1,1,1,1,1,1,0];for(let i=0;i<10;i++)G.dec[i]=1;G.en=maxE();for(let s=0;s<7;s++)for(let l=1;l<=8;l++)if(l<7||s<5)G.disc[code(s,l)]=1;
 const g=Array(NC).fill(0);const items=[11,12,13,14,25,24,32,33,33,43,51,52,53,64,65,66,76,77,56,18,28,38,48,58,68,7,21,22,41];let k=0;for(const c of items){const i=(k*7+3)%NC;let j=i;while(g[j])j=(j+1)%NC;g[j]=c;k++}G.grid=g;G.dec[14]=0;G.ord=[];fillOrders();G.sel=1;G.en=17}
/* ---------- scène de la serre, titre ---------- */
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mixc=(a,b,t)=>{a=hx(a);b=hx(b);return 'rgb('+Math.round(a[0]+(b[0]-a[0])*t)+','+Math.round(a[1]+(b[1]-a[1])*t)+','+Math.round(a[2]+(b[2]-a[2])*t)+')'};
const SKYK=[[0,'#f4b98a','#ffe0b0'],[.1,'#7fc4e8','#cfeaf0'],[.5,'#7fc4e8','#cfeaf0'],[.62,'#e8956a','#f8d089'],[.72,'#2a3470','#5a6aa8'],[.92,'#1c2450','#3a4a80'],[1,'#f4b98a','#ffe0b0']];
const pickc=(a,b,t)=>{const A=hx(a),B=hx(b);return '#'+[0,1,2].map(i=>Math.round(A[i]+(B[i]-A[i])*t).toString(16).padStart(2,'0')).join('')};
function skyAt(p){for(let i=1;i<SKYK.length;i++){if(p<=SKYK[i][0]){const a=SKYK[i-1],b=SKYK[i],t=(p-a[0])/(b[0]-a[0]);return[pickc(a[1],b[1],t),pickc(a[2],b[2],t)]}}return[SKYK[0][1],SKYK[0][2]]}
let phaseOv=null;
const phase=()=>phaseOv!=null?phaseOv:((K.t/540+.12)%1);
const nightAt=p=>p>.66&&p<.74?(p-.66)/.08:p>=.74&&p<=.92?1:p>.92?1-(p-.92)/.08:0;
const duskAt=p=>p>.54&&p<.66?Math.sin((p-.54)/.12*Math.PI):0;
const CLOUD=[];
function genClouds(){for(const [w,h] of [[26,9],[36,11],[22,7]])CLOUD.push(mkc(w,h,x=>{const {e,r}=pr(x);e(w/2|0,h-4,w/2-1,3,'#e4eef4');e(w/2|0,h-5,w/2-3,3,'#ffffff');e((w*.35)|0,h-7,w/5,3,'#ffffff');e((w*.65)|0,h-6,w/6,2,'#ffffff')}))}
const DS=[{x:10,y:112},{x:38,y:92},{x:112,y:92},{x:24,y:0,h:1},{x:97,y:111,flat:1},{x:25,y:108},{x:74,y:106},{x:50,y:0,h:1},{x:12,y:95},{x:52,y:111},{x:100,y:0,h:1},{x:127,y:111,flat:1},{x:136,y:93},{x:74,y:94},{x:74,y:0,h:1}];
const aunt={x:60,y:104,tx:60,ty:104,dir:1,wait:2,ft:0,fr:0,say:'',sayT:0};
const flyers=[];const drops=[];
function shelfPlants(){const o=[];for(let s=0;s<8;s++){let b=0;for(let l=8;l>=1;l--)if(G.disc[code(s,l)]){b=l;break}if(b)o.push([s,b])}o.sort((a,b)=>b[1]-a[1]||a[0]-b[0]);return o.slice(0,6)}
function sceneUpdate(dt){const a=aunt;a.sayT-=dt;
 if(a.wait>0){a.wait-=dt;a.fr=(K.t*1.6|0)%2?2:0}else{const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);if(d<1.5){a.wait=2+Math.random()*5;a.tx=10+Math.random()*128;a.ty=98+Math.random()*12}else{a.x+=dx/d*16*dt;a.y+=dy/d*10*dt;a.dir=dx>=0?1:-1;a.ft+=dt;a.fr=(a.ft*5|0)%2?1:3}}
 if(Math.random()<dt*.12&&flyers.length<3)flyers.push({x:-12,y:10+Math.random()*30,v:12+Math.random()*14,t:Math.random()*5,tit:Math.random()<.5});
 for(let i=flyers.length-1;i>=0;i--){const f=flyers[i];f.x+=f.v*dt;f.t+=dt;if(f.x>160)flyers.splice(i,1)}
 const rainy=ev&&ev.type==='rain';if(Math.random()<dt*(rainy?40:.5)){drops.push({x:6+Math.random()*136,y:8,v:rainy?60+Math.random()*30:25,rain:rainy,t:0,fl:rainy?0:1})}
 for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.t+=dt;d.y+=d.v*dt;if(d.y>(d.rain?59:106)){if(!d.rain&&K.rnd()<.3)K.sfx.tone(1700,.03,{vol:.015,type:'sine'});drops.splice(i,1)}}
 for(const b of bees){b.a+=b.sp*dt;b.f+=dt*14}
 if(sceneBird){const b=sceneBird;b.t+=dt;if(b.st==='in'){b.x+=(b.px-b.x)*Math.min(1,dt*2.2);b.y+=(b.py-b.y)*Math.min(1,dt*2.2);if(Math.hypot(b.px-b.x,b.py-b.y)<2){b.st='sit';K.sfx.tone(2600,.07,{to:3400,vol:.05,type:'sine'})}}else if(b.st==='fly'){b.x+=60*dt;b.y-=20*dt;if(b.x>170)sceneBird=null}else if(b.st==='sit'&&Math.random()<dt*.5)K.sfx.tone(2400+Math.random()*800,.06,{to:3200,vol:.03,type:'sine'})}}
function drawScene(ox,oy){const c=K.ctx,ph=phase(),sk=skyAt(ph),n=nightAt(ph),dk=duskAt(ph);
 c.save();c.beginPath();c.rect(ox+3,oy+7,142,53);c.clip();
 for(let b=0;b<14;b++){c.fillStyle=mixc(sk[0],sk[1],b/13);c.fillRect(ox+3,oy+7+b*4,142,4)}
 for(let b=1;b<14;b++){c.fillStyle=mixc(sk[0],sk[1],(b+.5)/13);for(let i=(b%2);i<142;i+=2)c.fillRect(ox+3+i,oy+7+b*4,1,1)}
 if(n>.2){c.fillStyle='#fff';for(let i=0;i<26;i++){if((K.t*1.7+i*.9)%3<2.3){c.globalAlpha=Math.min(1,n);c.fillRect(ox+3+(i*37)%142,oy+8+(i*53)%40,1,1)}}c.globalAlpha=1}
 if(ph<.66&&ph>.04){const u=(ph-.04)/.62,sx=ox+8+u*130,sy=oy+52-Math.sin(u*Math.PI)*40;c.fillStyle='#fff3b0';c.fillRect(sx-4,sy-5,8,10);c.fillRect(sx-5,sy-4,10,8);c.fillStyle='#ffe27a';c.fillRect(sx-3,sy-4,6,8);c.fillRect(sx-4,sy-3,8,6);c.fillStyle='rgba(255,240,160,.25)';c.fillRect(sx-7,sy-2,14,4);c.fillRect(sx-2,sy-7,4,14)}
 else{const u=((ph<.1?ph+1:ph)-.66)/.44,mx=ox+8+u*130,my=oy+50-Math.sin(Math.min(1,u)*Math.PI)*36;c.fillStyle='#f4f0d0';c.fillRect(mx-3,my-4,6,8);c.fillRect(mx-4,my-3,8,6);c.fillStyle=sk[0];c.fillRect(mx+1,my-4,5,6)}
 for(let k=0;k<4;k++){const cx=((K.t*(1.5+k*.7)+k*48)%190)-34;K.draw(CLOUD[k%3],ox+cx,oy+12+k*8,{alpha:.9-n*.5})}
 for(const f of flyers){K.draw(BIRD[(f.t*8|0)%2],ox+f.x,oy+f.y+Math.round(Math.sin(f.t*3)*2),{alpha:.85})}
 c.restore();
 /* gouttes de pluie sur le verre */
 K.draw(SCN,ox,oy);
 /* vitrine : plantes en exposition */
 const sp=shelfPlants();sp.forEach((p,i)=>{const px=ox+8+i*23;K.shadow(px+13,oy+60,9,2,.2);K.draw(SPR[p[0]][p[1]],px,oy+34)});
 if(!sp.length){K.text(K.tr('Vitrine vide','Empty display'),ox+74,oy+42,{size:16,align:'c',color:'#fff6e0',outline:'#5e3a26'})}
 /* éléments triés */
 const dl=[];
 DEC.forEach((d,i)=>{if(!G.dec[i])return;const s=DS[i],sp=DSP[i];const w=sp.width,h=sp.height;
  if(s.h)dl.push({y:-1,f:()=>{const sw=Math.round(Math.sin(K.t*1.2+i)*1);c.fillStyle='#8a8a92';K.draw(sp,ox+s.x-w/2+sw,oy+7)}});
  else dl.push({y:s.flat?70:s.y,f:()=>{if(!s.flat)K.shadow(ox+s.x,oy+s.y-1,w/2-2,2,.22);let bob=0;if(i===10)bob=Math.round(Math.sin(K.t*1.5));K.draw(sp,ox+s.x-w/2+bob*0,oy+s.y-h);
   if(i===6){for(let k=0;k<3;k++){const t=(K.t*1.3+k*.33)%1;c.fillStyle='#bfeaff';c.fillRect(ox+s.x-1+(k-1)*6*t|0,oy+s.y-23+Math.round(Math.sin(t*3.14)*-6+ t*16),1,2)}}}})});
 dl.push({y:aunt.y,f:()=>{const a=aunt;K.shadow(ox+a.x,oy+a.y,6,2,.28);K.draw((a.dir>0?AUNT:AUNTF)[a.fr],ox+a.x-9,oy+a.y-25)}});
 dl.sort((a,b)=>a.y-b.y);dl.forEach(o=>o.f());
 /* abeilles */
 if(ev&&ev.type==='pollen'){for(const b of bees){const x=b.cx+Math.cos(b.a)*b.r*.6,y=b.cy+Math.sin(b.a*1.3)*b.r*.4;K.draw(BEE[(b.f|0)%2],ox+x,oy+y)}}
 /* oiseau d'événement */
 if(sceneBird){const b=sceneBird;K.draw(BIRD[b.st==='sit'?0:(b.t*10|0)%2],ox+b.x,oy+b.y+(b.st==='sit'?0:Math.round(Math.sin(b.t*8))));if(b.st==='sit'&&(K.t*2|0)%2){K.text('!',ox+b.x+6,oy+b.y-16,{size:16,align:'c',color:'#fff',outline:'#c8493a'})}}
 /* gouttes */
 for(const d of drops){if(d.rain){c.fillStyle='rgba(190,225,255,.85)';c.fillRect(ox+d.x|0,oy+d.y|0,1,3)}else{c.fillStyle='rgba(150,210,255,.9)';c.fillRect(ox+d.x|0,oy+d.y|0,1,2);c.fillStyle='rgba(255,255,255,.7)';c.fillRect(ox+d.x|0,oy+d.y|0,1,1)}}
 /* lumière : teinte jour/nuit */
 if(n>0){c.fillStyle='rgba(18,28,90,'+(.38*n).toFixed(3)+')';c.fillRect(ox,oy,148,112)}
 if(dk>0){c.fillStyle='rgba(255,140,70,'+(.16*dk).toFixed(3)+')';c.fillRect(ox,oy,148,112)}
 if(n>.2){/* lueur des lanternes + lucioles */
  if(G.dec[3]){c.fillStyle='rgba(255,220,120,'+(.14*n).toFixed(3)+')';c.fillRect(ox+14,oy+14,20,20);c.fillRect(ox+18,oy+18,12,12)}
  if(G.dec[14]){c.fillStyle='rgba(255,230,150,'+(.12*n).toFixed(3)+')';c.fillRect(ox+60,oy+8,28,22)}
  for(let i=0;i<9;i++){const fx0=ox+10+((i*47+K.t*(3+i%3))%128),fy0=oy+70+i*3+Math.sin(K.t*1.3+i)*6;c.fillStyle='rgba(255,246,140,'+(.5+.5*Math.sin(K.t*3+i)).toFixed(2)+')';c.fillRect(fx0|0,fy0|0,2,2);c.fillStyle='rgba(255,246,140,.18)';c.fillRect((fx0|0)-1,(fy0|0)-1,4,4)}}
 if(ev&&ev.type==='rain'){c.fillStyle='rgba(70,90,130,.14)';c.fillRect(ox,oy,148,112)}
}
/* bulle de dialogue */
function bubble(txt,x,y,w,hint){const L2=K.textLines(txt,w-14,16),h=L2.length*14+12+(hint?14:0);K.panel(x,y,w,h,{fill:'#fff8e0'});L2.forEach((l,i)=>K.text(l,x+7,y+7+i*14,{size:16,color:'#4a2e1e'}));if(hint)K.text(hint,x+w-8,y+h-17,{size:16,align:'r',color:'#3f7a35'});return h}
/* ---------- écran titre ---------- */
let TBG=null,LOGO=null;
function genTitleBg(){K.seed(31);TBG=mkc(480,270,x=>{const {r,e,d}=pr(x);
  const bands=['#8cc0e4','#96c6e6','#a2cce8','#aed2e8','#bcd8e8','#cadde6','#d8e2e2','#e8e6d8','#f4e6cc','#f8dcb8','#f8d0a8','#f6c4a0','#f2b89c','#eeb09c','#e8a89c'];
  bands.forEach((c,i)=>{r(0,i*14,480,15,c)});for(let b=1;b<15;b++)for(let i=b%2;i<480;i+=2)r(i,b*14,1,1,bands[b-1]);
  for(let i=0;i<30;i++){x.fillStyle='rgba(255,255,255,.5)';x.fillRect(Math.floor(K.rnd()*480),Math.floor(K.rnd()*60),1,1)}
  /* collines */
  for(const [col,base,amp,fq] of [['#a8c8a0',150,16,.012],['#8cb890',165,14,.017],['#6fa87a',178,10,.022]]){for(let i=0;i<480;i++){const hh=base-Math.round(Math.sin(i*fq+base)*amp+Math.sin(i*fq*2.7)*amp*.3);r(i,hh,1,270-hh,col)}}
  r(0,196,480,74,'#5e9a52');for(let i=0;i<900;i++){const X=Math.floor(K.rnd()*480),Y=196+Math.floor(K.rnd()*74);x.fillStyle=K.rnd()<.5?'#6fb060':'#4a8844';x.fillRect(X,Y-1,1,2)}
  for(let j=196;j<270;j+=3)for(let i=(j%2)*2;i<480;i+=4){x.fillStyle='rgba(255,255,255,.05)';x.fillRect(i,j,1,1)}
  /* sentier */
  for(let j=214;j<270;j++){const w=30+(j-214)*1.5|0;for(let i=0;i<w;i++){x.fillStyle=K.rnd()<.25?'#bba070':'#d0b684';x.fillRect(240-(w>>1)+i,j,1,1)}}
  /* grande serre */
  const hx0=100,hx1=380,top=70,wy=122,by=204;
  /* intérieur */
  r(hx0,wy,hx1-hx0,by-wy,'#cfe8e0');for(let j=wy;j<by;j++){x.fillStyle=mixc('#d8f0ec','#a8d4cc',(j-wy)/(by-wy));x.fillRect(hx0,j,hx1-hx0,1)}
  for(let j=0;j<by-top;j++){const hw=Math.min(140,j*2.0|0+0);}
  x.fillStyle='#d8f0ec';x.beginPath();x.moveTo(hx0,wy);x.lineTo(240,top);x.lineTo(hx1,wy);x.closePath();x.fill();
  /* étagères et plantes dedans */
  r(hx0+4,by-26,hx1-hx0-8,3,'#8a5a3a');r(hx0+4,by-23,hx1-hx0-8,3,'#5e3a26');
  const pl=[[0,6],[1,6],[2,5],[3,7],[4,6],[5,6],[6,5],[7,6],[1,7],[4,8],[0,7]];pl.forEach((p,i)=>x.drawImage(SPR[p[0]][p[1]],hx0+10+i*25,by-49));
  for(let k=0;k<9;k++)x.drawImage(SPR[k%8][2+k%5],hx0+14+k*30,by-74+(k%2)*2);
  /* verre : reflets */
  x.fillStyle='rgba(255,255,255,.18)';for(let k=0;k<7;k++){for(let j=0;j<40;j++)x.fillRect(hx0+14+k*38+(j>>1),wy+8+j,3,1)}
  /* ossature */
  const fr='#f0f6ee',fd='#7a9a86';
  x.fillStyle=fr;for(let i=0;i<=7;i++){r(hx0+i*40-1,wy,3,by-wy,fr);r(hx0+i*40+1,wy,1,by-wy,fd)}
  r(hx0-3,wy-2,hx1-hx0+6,4,fr);r(hx0-3,wy+1,hx1-hx0+6,1,fd);r(hx0-3,by-3,hx1-hx0+6,6,'#a85a4a');r(hx0-3,by-3,hx1-hx0+6,1,'#c8806a');for(let i=hx0;i<hx1;i+=10)r(i,by,1,3,'#7a3a30');
  for(let k=0;k<=70;k++){const t=k/70;x.fillStyle=fr;x.fillRect(Math.round(hx0+(240-hx0)*t),Math.round(wy+(top-wy)*t)-1,2,3);x.fillRect(Math.round(hx1-(hx1-240)*t)-1,Math.round(wy+(top-wy)*t)-1,2,3)}
  for(let k=1;k<7;k++){const X=hx0+k*40,hh=Math.max(0,Math.round(wy-top-Math.abs(X-240)*(wy-top)/140));if(hh>0)r(X,wy-hh,1,hh,fr)}
  r(237,top-6,6,8,fr);r(239,top-10,2,6,fr);d(240,top-12,2,'#ffd23c');
  r(228,by-34,24,34,'#6a4a30');r(230,by-32,20,32,'#9ad8e0');r(239,by-32,2,32,fr);r(230,by-18,20,1,fr);
  /* avant-plan : parterres */
  for(let i=0;i<20;i++){const X=Math.floor(K.rnd()*480),Y=210+Math.floor(K.rnd()*58);if(X>200&&X<280&&Y<260)continue;const s=Math.floor(K.rnd()*8),l=5+Math.floor(K.rnd()*4);x.drawImage(SPR[s][l],X-13,Y-24)}
  for(let i=0;i<60;i++){const X=Math.floor(K.rnd()*480),Y=200+Math.floor(K.rnd()*68);if(X>205&&X<275)continue;x.fillStyle=['#ff7a9a','#ffd23c','#fff','#c46aff'][i%4];x.fillRect(X,Y,2,2)}
 })}
function genLogo(){const w=190,h=82,g=mkc(w,h),gx=g.getContext('2d');const old=K.ctx;K.ctx=gx;K.text(K.tr('La Serre','The Fusion'),w/2,2,{size:32,align:'c',color:'#fff'});K.text(K.tr('Fusion','Greenhouse'),w/2,34,{size:32,align:'c',color:'#fff'});K.ctx=old;
 const gb=mkc(w,h,q=>{const gr=['#fff6a0','#e8f070','#9fe05a','#5fbf4a','#fff6a0','#ffe27a','#ffc84a','#ff9a3a'];for(let i=0;i<8;i++){q.fillStyle=gr[i];q.fillRect(0,i*10.5|0,w,11)}});
 const o=mkc(w+8,h+10,x=>{const col=mkc(w,h,c=>{c.drawImage(g,0,0);c.globalCompositeOperation='source-in';c.drawImage(gb,0,0)});
  const dk=mkc(w,h,c=>{c.drawImage(g,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#2b1a1a';c.fillRect(0,0,w,h)});
  const br=mkc(w,h,c=>{c.drawImage(g,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#5e3a26';c.fillRect(0,0,w,h)});
  for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[-2,-2],[2,2],[-2,2],[2,-2],[-1,-2],[1,-2],[-2,-1],[2,-1],[-1,2],[1,2],[-2,1],[2,1]])x.drawImage(dk,4+dx,3+dy);
  for(let k=1;k<=3;k++)x.drawImage(dk,4,3+2+k);x.drawImage(br,4,3+3);x.drawImage(col,4,3)});LOGO=o}
function drawTitle(){const c=K.ctx;if(!TBG)genTitleBg();if(!LOGO)genLogo();
 c.drawImage(TBG,0,0);
 for(let k=0;k<5;k++){const cx=((K.t*(2+k*.8)+k*110)%560)-60;K.draw(CLOUD[k%3],cx,14+k*13,{alpha:.9})}
 for(let i=0;i<3;i++){const t=K.t*.6+i*1.7,bx=((t*30)%560)-40,by=60+i*22+Math.sin(t*2)*6;K.draw(BIRD[(K.t*8+i|0)%2],bx,by)}
 /* gouttes du toit */
 for(let i=0;i<6;i++){const t=(K.t*.8+i*.37)%1,X=108+i*48+(i%2)*7;c.fillStyle='#bfeaff';c.fillRect(X,122+t*80|0,1,3);if(t>.93){c.fillStyle='#fff';c.fillRect(X-2,204,5,1)}}
 /* pétales/feuilles */
 for(let i=0;i<14;i++){const t=(K.t*.07+i*.071)%1,X=(i*83+Math.sin(K.t*.8+i)*16+t*60)%480,Y=t*270;c.fillStyle=['#ff9ac0','#ffd23c','#9fe86a','#fff'][i%4];c.fillRect(X|0,Y|0,2,2)}
 /* logo sur panneau */
 const lx=240-LOGO.width/2|0,ly=6+Math.round(Math.sin(K.t*1.5)*1);K.draw(LOGO,lx,ly)}
/* ---------- interface ---------- */
let blocked=false;
const bt=(id,label,x,y,w,h,o)=>{o=o||{};if(blocked)o=Object.assign({},o,{disabled:true});return K.button(id,label,x,y,w,h,o)};
const inP=(x,y,w,h)=>K.hit(K.ptr.x,K.ptr.y,x,y,w,h);
function tip(s,x,y,w,h){if(!blocked&&inP(x,y,w,h))tipTxt=s}
function chip(x,y,w,h,col){const k=K.ctx;k.fillStyle=INK;k.fillRect(x+1,y,w-2,h);k.fillRect(x,y+1,w,h-2);k.fillStyle=col||'#4a2e1e';k.fillRect(x+1,y+1,w-2,h-2);k.fillStyle='rgba(255,255,255,.12)';k.fillRect(x+2,y+1,w-4,1)}
function arrow(x,y,dir,col){const k=K.ctx;k.fillStyle=col||'#fff';for(let i=0;i<5;i++){const w=i+1;k.fillRect(dir<0?x+i:x+4-i,y+4-i,1,1+i*2);if(0)w}}
function icon(n,x,y,o){K.draw(ICO[n],x,y,o)}
function rowClick(x,y,w,h){if(K.ptr.clicked&&K.hit(K.ptr.x,K.ptr.y,x,y,w,h)){K.ptr.clicked=false;K.sfx.click();return true}return false}
const fmtT=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const cellAt=(px,py)=>{const x=px-GX,y=py-GY;if(x<0||y<0||x>=COLS*CW||y>=ROWS*CW)return -1;return((y/CW)|0)*COLS+((x/CW)|0)};
function wouldMerge(a,b){if(a===b)return 0;const g=G.grid.slice();const t=g[a];g[a]=g[b];g[b]=t;let r=0;if(g[b]&&lOf(g[b])<MAXL&&groupOf(g,b).length>=3)r=groupOf(g,b).length;if(g[a]&&lOf(g[a])<MAXL&&groupOf(g,a).length>=3)r=Math.max(r,groupOf(g,a).length);return r}
const itemTip=c=>nameOf(c)+'\n'+L(ST[lOf(c)-1])+' · '+L(SV[sOf(c)].n)+'\n'+K.tr('Vente : ','Sells: ')+Math.round(valOf(c)*.5*(1+fx('sell')))+' '+K.tr('pièces','coins');
/* ---------- boucle de mise à jour ---------- */
function update(dt){
 if(state==='title'){return}
 G.freeCd=Math.max(0,G.freeCd-dt);updEnergy();
 if(shake>0)shake-=dt;
 for(const k in pops){pops[k]-=dt;if(pops[k]<=0)delete pops[k]}
 for(let i=ghosts.length-1;i>=0;i--){ghosts[i].t+=dt;if(ghosts[i].t>.18)ghosts.splice(i,1)}
 for(let i=chain.length-1;i>=0;i--){chain[i].t-=dt;if(chain[i].t<=0){const ch=chain.splice(i,1)[0];if(G.grid[ch.cell])tryMerge(ch.cell)}}
 for(let i=toasts.length-1;i>=0;i--){toasts[i].t+=dt;if(toasts[i].t>2.6)toasts.splice(i,1)}
 for(const o of G.ord)if(o.new>0)o.new-=dt;
 sceneUpdate(dt);
 if(welcome){toast(welcome,'#9ad8f0');welcome=''}
 /* événements */
 if(!modal&&G.tut>=2){if(ev){ev.t+=dt;if(ev.t>=ev.dur)endEvent()}else{G.evCd-=dt;if(G.evCd<=0){const w=['pollen','pollen','rain','bird','bird','market'];if(fx('birds'))w.push('bird');startEvent(K.pick(w))}}}
 if(!modal){
  if(K.keyPressed.Space)sow();
  const px=K.ptr.x,py=K.ptr.y;
  if(K.ptr.pressed){const i=cellAt(px,py);
   if(i>=0){if(sellMode){if(G.grid[i])sellItem(i)}else if(G.grid[i]){drag={from:i,sx:px,sy:py,moved:false}}else if(sel>=0){moveItem(sel,i);sel=-1}}
   else if(K.hit(px,py,4,27,148,112)){const ox=px-4,oy=py-27;
    if(sceneBird&&sceneBird.st==='sit'&&K.hit(ox,oy,sceneBird.x-4,sceneBird.y-4,20,16)){const n=2+(fx('birds')?2:0);const k=placeSeeds(n,G.sel);if(!k){G.coins+=30;K.float('+30',60,60,'#ffd75a')}G.st.bird++;K.sfx.good();toast(K.tr('Cadeau de l\'oiseau : '+n+' graines !','Bird gift: '+n+' seeds!'),'#9fe86a');K.burst(4+sceneBird.x,27+sceneBird.y,16,{colors:['#9ad8f0','#fff','#ffe27a'],speed:60,up:30});sceneBird.st='fly';if(ev&&ev.type==='bird')endEvent()}
    else if(G.tut<6&&!tutHide&&(G.tut===0||G.tut===5)&&ox<148&&oy<80){G.tut++;K.sfx.click()}
    else if(G.tut<6&&!tutHide&&oy<80&&ox>0){tutHide=true;K.sfx.click()}
    else if(Math.abs(ox-aunt.x)<12&&oy>aunt.y-30&&oy<aunt.y+4){aunt.say=K.pick(TIPS);aunt.sayT=5;K.sfx.tone(700,.05,{type:'triangle',vol:.08});aunt.wait=Math.max(aunt.wait,5)}
    else if(G.tut<6&&tutHide&&oy<24){tutHide=false}}
  }
  if(drag){if(K.ptr.down&&Math.hypot(px-drag.sx,py-drag.sy)>4)drag.moved=true;
   if(K.ptr.released||!K.ptr.down&&!K.ptr.pressed){const f=drag.from,t=cellAt(px,py);
    if(drag.moved){if(t>=0&&t!==f)moveItem(f,t);sel=-1}
    else{if(sel>=0&&sel!==f){moveItem(sel,f);sel=-1}else sel=sel===f?-1:f}
    drag=null}}
 }else{drag=null}
 /* didacticiel */
 if(G.tut===1&&G.st.sow>=1){G.tut=2;tutHide=false}
 else if(G.tut===2&&G.st.merge>=1){G.tut=3;tutHide=false}
 else if(G.tut===3&&G.st.deliv>=1){G.tut=4;tutHide=false}
 else if(G.tut===4&&G.dec.some(Boolean)){G.tut=5;tutHide=false}
}
/* ---------- rendu du jeu ---------- */
const EVS={pollen:'Pollen|Pollen',rain:'Pluie|Rain',bird:'Oiseau|Bird',market:'Marché x2|Market x2'};
function drawTop(){const c=K.ctx;c.fillStyle='#8a5a3a';c.fillRect(0,0,480,24);c.fillStyle='#b57c4e';c.fillRect(0,0,480,2);c.fillStyle='#5e3a26';c.fillRect(0,22,480,2);c.fillStyle=INK;c.fillRect(0,24,480,1);
 for(let i=0;i<480;i+=24){c.fillStyle='rgba(0,0,0,.08)';c.fillRect(i,6,10,1);c.fillRect(i+12,15,8,1)}
 chip(4,3,76,18);icon('coin',8,7);K.text(K.fmt(G.coins),22,4,{size:16});tip(K.tr('Pièces','Coins'),4,3,76,18);
 const mx=maxE(),r=K.clamp(G.en/mx,0,1);chip(84,3,100,18);icon('drop',88,6);c.fillStyle='#2a5a8a';c.fillRect(100,6,80,12);c.fillStyle='#4aa8e0';c.fillRect(100,6,Math.round(80*r),12);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(100,6,Math.round(80*r),2);
 K.text(Math.floor(G.en)+'/'+mx,140,4,{size:16,align:'c',color:'#fff',outline:'#1d3a5a'});tip(K.tr('Énergie : semer coûte 1','Energy: sowing costs 1'),84,3,100,18);
 if(G.en<mx){chip(188,3,44,18,'#3a5a2a');K.text(fmtT(enTimer()),210,4,{size:16,align:'c',color:'#d8ffb0'});tip(K.tr('Prochaine énergie','Next energy'),188,3,44,18)}
 chip(236,3,104,18);icon('star',240,6);K.text(K.tr('Niv ','Lv ')+G.lv,254,4,{size:16});const xr=K.clamp(G.xp/xpNeed(G.lv),0,1);c.fillStyle='#2a3a1a';c.fillRect(298,8,38,8);c.fillStyle='#9fe86a';c.fillRect(298,8,Math.round(38*xr),8);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(298,8,Math.round(38*xr),2);tip(K.tr('Expérience : ','Experience: ')+Math.floor(G.xp)+'/'+xpNeed(G.lv),236,3,104,18);
 const ga=giftAvail();if(bt('gift','',388,3,24,18,{color:ga?'#e8a030':'#8a7a68',dark:ga?'#a8661a':'#5a4a3a'}))openModal('gift');icon('gift',394+(ga&&(K.t*4|0)%2?0:0),7+(ga&&Math.sin(K.t*8)>.6?-1:0));tip(K.tr('Cadeau du jour','Daily gift'),388,3,24,18);
 if(bt('opts','',416,3,24,18,{color:'#8a7a68',dark:'#5a4a3a'}))openModal('opts');icon('gear',422,6);tip(K.tr('Options','Options'),416,3,24,18);
 if(!blocked)K.muteButton(448,3);else K.button('mute2','son',448,3,26,18,{disabled:true,size:16})}
function drawScenePanel(){K.panel(1,24,154,118,{fill:'#7a5a40',border:'#5e3a26'});drawScene(4,27);
 const ox=4,oy=27;
 if(ev){const nm=L(EVS[ev.type]),t=fmtT(Math.ceil(ev.dur-ev.t)),w=K.textW(nm+' '+t)+12;chip(ox+3,oy+9,w,18,'#3a5a2a');K.text(nm+' '+t,ox+9,oy+10,{size:16,color:'#d8ffb0'})}
 let say=null;if(G.tut<6&&!tutHide)say=L(SEG[G.tut][0]);else if(aunt.sayT>0)say=L(aunt.say);else if(G.tut<6&&tutHide){chip(ox+3,oy+3,20,18,'#e8a030');K.text('?',ox+13,oy+4,{size:16,align:'c'})}
 if(say){const hint=G.tut<6&&!tutHide&&(G.tut===0||G.tut===5)?K.tr('Touche pour continuer','Tap to continue'):null;bubble(say,ox+2,oy+2,144,hint)}
 const dd=DEC.findIndex((d,i)=>G.dec[i]&&inP(ox+DS[i].x-DSP[i].width/2,oy+(DS[i].h?7:DS[i].y-DSP[i].height),DSP[i].width,DSP[i].height));if(dd>=0)tipTxt=L(DEC[dd].n)+'\n'+L(DEC[dd].d);
 if(inP(ox+aunt.x-9,oy+aunt.y-25,18,26))tipTxt=K.tr('Tante Balsamine : touche-moi !','Aunt Balsamine: tap me!');
 if(sceneBird&&sceneBird.st==='sit'&&inP(ox+sceneBird.x-3,oy+sceneBird.y-3,18,14))tipTxt=K.tr('Touche l\'oiseau !','Tap the bird!')}
function drawGrid(){const c=K.ctx;c.drawImage(GRIDBG,GX-3,GY-3);
 const hov=cellAt(K.ptr.x,K.ptr.y);
 for(let i=0;i<NC;i++){const [x,y]=cellXY(i),it=G.grid[i];
  if(hov===i&&!blocked&&!drag){c.fillStyle=sellMode?'rgba(255,80,60,.25)':'rgba(255,255,255,.14)';c.fillRect(x+1,y+1,28,28)}
  if(!it)continue;if(drag&&drag.moved&&drag.from===i)continue;
  const s=sOf(it),l=lOf(it),sp=SPR[s][l];let dy=0;if(Math.sin(K.t*2.1+i*1.9)>.82)dy=-1;
  K.shadow(x+15,y+25,8,2,.3);
  const pp=pops[i];if(pp>0){const sc=1+Math.sin(pp/.4*3.14)*.28,w=Math.round(26*sc);K.draw(sp,x+2-((w-26)>>1),y+2-(w-26)+dy,{sx:sc,sy:sc})}else K.draw(sp,x+2,y+2+dy);
  if(l===8){const tw=(K.t*3+i)%4;c.fillStyle='#fff';if(tw<2)c.fillRect(x+6+(tw*6|0),y+4,1,1);c.fillRect(x+22,y+8+(tw|0)*2,1,1)}
  for(let k=0;k<l;k++){c.fillStyle=k<l?SV[s].fc[1]:'#000';c.fillRect(x+3+k*3,y+27,2,1)}
  if(sel===i){const a=.6+.4*Math.sin(K.t*8);c.fillStyle='rgba(255,226,120,'+a+')';c.fillRect(x,y,30,2);c.fillRect(x,y+28,30,2);c.fillRect(x,y,2,30);c.fillRect(x+28,y,2,30)}}
 for(const g of ghosts){const [ax,ay]=cellXY(g.a),[bx,by]=cellXY(g.b),u=K.clamp(g.t/.18,0,1);K.draw(SPR[sOf(g.c)][lOf(g.c)],ax+(bx-ax)*u+2,ay+(by-ay)*u+2,{alpha:1-u*.4})}
 if(drag&&drag.moved){const t=cellAt(K.ptr.x,K.ptr.y);if(t>=0){const [x,y]=cellXY(t),m=wouldMerge(drag.from,t);c.fillStyle=m?'rgba(120,255,120,.35)':'rgba(255,255,255,.2)';c.fillRect(x+1,y+1,28,28);if(m)K.text('x'+m,x+15,y+2,{size:16,align:'c',color:'#fff',outline:'#2f6f2f'})}}
 if(pollen()){for(let i=0;i<4;i++){const t=K.t*(.6+i*.13)+i*2,x=GX+90+Math.cos(t)*80,y=GY+105+Math.sin(t*1.3)*90;K.draw(BEE[(K.t*14|0)%2],x,y)}}
 if(sellMode){K.text(K.tr('Touche une plante pour la vendre','Tap a plant to sell it'),GX+90,GY+196,{size:16,align:'c',color:'#fff',outline:'#8a2a1a'})}
 const hi=hov>=0&&G.grid[hov]&&!drag?hov:sel>=0?sel:-1;if(hi>=0&&G.grid[hi])tipTxt=itemTip(G.grid[hi])}
function drawLeft(){const c=K.ctx;K.panel(1,142,154,126,{fill:'#fff1d0'});
 /* sélecteur de serre */
 const un=[];G.un.forEach((u,i)=>{if(u)un.push(i)});const ci=un.indexOf(G.sel);
 if(bt('sp','',6,147,22,20,{color:'#8a7a68',dark:'#5a4a3a'})&&un.length>1){G.sel=un[(ci+un.length-1)%un.length];K.sfx.click()}arrow(14,153,-1);
 if(bt('sn','',128,147,22,20,{color:'#8a7a68',dark:'#5a4a3a'})&&un.length>1){G.sel=un[(ci+1)%un.length];K.sfx.click()}arrow(136,153,1);
 K.text(L(SV[G.sel].n),78,149,{size:16,align:'c',color:'#4a2e1e'});tip(L(SV[G.sel].full)+'\n'+L(SV[G.sel].note),30,147,96,20);
 c.fillStyle='#e8cf9c';c.fillRect(8,172,142,56);c.fillStyle='#d8bb82';c.fillRect(8,172,142,1);
 for(let l=1;l<=8;l++){const x=12+((l-1)%4)*34,y=173+((l-1)/4|0)*27,d=G.disc[code(G.sel,l)];K.draw(d?SPR[G.sel][l]:SIL[G.sel][l],x,y);if(d===undefined){}
  if(inP(x,y,28,27))tipTxt=d?nameOf(code(G.sel,l)):'???'}
 const en=G.en>=1;const lab=en?K.tr('Semer','Sow'):(G.freeCd>0?K.tr('Dans ','In ')+Math.ceil(G.freeCd)+'s':K.tr('Gratuit','Free'));
 const dis=!en&&G.freeCd>0;if(bt('sow','',6,232,88,30,{color:dis?undefined:'#4fa83a',dark:'#2f6f2f',disabled:dis}))sow();
 icon('drop',12,242);K.text(lab,28,239,{size:16,color:dis?'#d8ccb8':'#fff',shadow:'#2f6f2f'});if(en)K.text('x2',74,239,{size:16,color:'#d8ffb0',shadow:'#2f6f2f'});
 tip(K.tr('Semer : 1 énergie = 2 graines\n(Espace) Sans énergie : 1 graine gratuite / 20 s','Sow: 1 energy = 2 seeds\n(Space) No energy: 1 free seed / 20 s'),6,232,88,30);
 if(bt('sell','',98,232,52,30,{color:sellMode?'#d9573f':'#b89a6a',dark:sellMode?'#8a2a1a':'#7a5a3a'})){sellMode=!sellMode;sel=-1}
 K.text(K.tr('Vendre','Sell'),124,239,{size:16,align:'c',color:'#fff',shadow:sellMode?'#8a2a1a':'#7a5a3a'});tip(K.tr('Mode vente : touche une plante pour la vendre','Sell mode: tap a plant to sell it'),98,232,52,30)}
function drawRight(){const c=K.ctx;
 for(let i=0;i<3;i++){const o=G.ord[i],x=346,y=27+i*52,w=130;if(!o)continue;const ok=canDeliver(o);const off=o.new>0?Math.round(o.new*40):0;
  K.panel(x+off,y,w,49,{fill:ok?'#e4f4c8':'#fff1d0'});if(off)continue;
  K.draw(CLI[o.cl],x+5,y+5);if(inP(x+5,y+5,18,18))tipTxt=L(CLIENTS[o.cl]);
  o.req.forEach((r,k)=>{const ix=x+24+k*42,have0=have(r.c),good=have0>=r.n;K.draw(SPR[sOf(r.c)][lOf(r.c)],ix,y+3,{alpha:good?1:.5});
   K.text('x'+r.n,ix+27,y+9,{size:16,color:good?'#2f8a2f':'#6a4a2a'});if(good)icon('check',ix+27,y+24);
   if(inP(ix,y+3,42,26))tipTxt=nameOf(r.c)+'\n'+K.tr('Tu as ','You have ')+have0+K.tr(' sur ',' of ')+r.n});
  if(bt('dm'+i,'',x+w-19,y+2,17,15,{color:'#d9a88a',dark:'#8a5a4a'})){if(G.ord[i]&&orderCd<=0){G.ord[i]=genOrder(false);orderCd=30;K.sfx.whoosh()}else K.sfx.bad()}
  K.ctx.fillStyle='#fff';K.ctx.fillRect(x+w-14,y+6,7,2);K.ctx.fillRect(x+w-12,y+8,3,2);K.ctx.fillRect(x+w-11,y+10,1,1);tip(K.tr('Changer de commande (30 s)','Swap order (30 s)'),x+w-19,y+2,17,15);
  const cc=ordCoins(o);icon('coin',x+7,y+34);K.text(String(cc),x+19,y+31,{size:16,color:ev&&ev.type==='market'?'#c8493a':'#6a4a1a'});
  if(bt('dl'+i,'',x+w-60,y+31,54,15,{color:ok?'#4fa83a':undefined,dark:'#2f6f2f',disabled:!ok})||(ok&&!blocked&&rowClick(x,y,w-22,49)))deliver(i);K.text(K.tr('Livrer','Give'),x+w-33,y+30,{size:16,align:'c',color:ok?'#fff':'#d8ccb8',shadow:ok?'#2f6f2f':'#7d7062'});
  tip(K.tr('Récompense : ','Reward: ')+cc+' '+K.tr('pièces','coins')+' +'+o.xp+' xp',x+6,y+31,50,15)}
 const sdis=false;if(bt('ad1','',346,183,130,24,{color:'#e8a030',dark:'#a8661a'})){K.ads.rewarded('seeds').then(ok=>{if(ok){const k=placeSeeds(5,G.sel);if(k<5)G.coins+=(5-k)*10;toast(K.tr('5 graines bonus !','5 bonus seeds!'),'#9fe86a')}})}
 icon('play',351,190);K.text(K.tr('5 graines bonus','5 bonus seeds'),368,187,{size:16,color:'#fff',shadow:'#a8661a'});tip(K.tr('Regarde une pub : 5 graines offertes','Watch an ad: 5 free seeds'),346,183,130,24);
 const full=G.en>=maxE();if(bt('ad2','',346,210,130,24,{color:full?undefined:'#e8a030',dark:'#a8661a',disabled:full})){K.ads.rewarded('energy').then(ok=>{if(ok){G.en=maxE();toast(K.tr('Énergie pleine !','Energy full!'),'#9ad8f0');K.sfx.good()}})}
 icon('play',351,217);K.text(K.tr('Énergie pleine','Full energy'),368,214,{size:16,color:full?'#d8ccb8':'#fff',shadow:'#a8661a'});tip(K.tr('Regarde une pub : énergie au maximum','Watch an ad: refill energy'),346,210,130,24);
 if(orderCd>0)orderCd-=K.dt}
function tab(id,lbl,ic,x,w,badge){const y=242;if(bt(id,'',x,y,w,24,{color:'#8a6a4a',dark:'#5a3a26'}))return true;icon(ic,x+7,y+6);K.text(lbl,x+22,y+3,{size:16,color:'#fff6e0',shadow:'#3a2418'});if(badge>0){chip(x+w-14,y-3,14,13,'#c8493a');K.text(String(badge),x+w-7,y-4,{size:16,align:'c',color:'#fff'})}return false}
function drawStrip(){if(tab('t1',K.tr('Herbier','Plants'),'book',158,86)){openModal('herb');modal.sub=G.sel}
 if(tab('t2',K.tr('Déco','Decor'),'house',248,62,0))openModal('deco');if(tab('t3',K.tr('Serres','Houses'),'lv',314,74,0))openModal('serres');if(tab('t4',K.tr('Défis','Goals'),'scroll',392,72,qCount()))openModal('quest')}
/* ---------- fenêtres ---------- */
const MD={herb:[432,240],deco:[432,240],serres:[432,240],quest:[432,240],gift:[300,176],lvl:[290,172],opts:[270,180],reset:[290,130]};
function pager(x,y,w,n){const m=modal;if(K.button('pgl','',x+w-110,y+4,24,20,{color:'#c8a070',dark:'#8a5a3a'})){m.pg=(m.pg+n-1)%n}arrow(x+w-100,y+10,-1,'#4a2e1e');
 K.text((m.pg+1)+'/'+n,x+w-71,y+5,{size:16,align:'c',color:'#fff6e0'});
 if(K.button('pgr','',x+w-56,y+4,24,20,{color:'#c8a070',dark:'#8a5a3a'})){m.pg=(m.pg+1)%n}arrow(x+w-48,y+10,1,'#4a2e1e')}
function drawModal(){if(!modal)return;const m=modal,c=K.ctx;m.t+=K.dt;const p=Math.min(1,m.t/.16),e=1-(1-p)*(1-p);
 c.fillStyle='rgba(20,10,20,'+(.55*e).toFixed(2)+')';c.fillRect(0,0,480,270);
 const [W,H]=MD[m.type],cw=Math.round(W*(.55+.45*e)),ch=Math.round(H*(.25+.75*e)),x=Math.round(240-cw/2),y=Math.round(135-ch/2);
 K.panel(x,y,cw,ch,{fill:'#fff1d0'});if(p<1)return;
 c.fillStyle='#8a5a3a';c.fillRect(x+3,y+3,W-6,22);c.fillStyle='#b57c4e';c.fillRect(x+3,y+3,W-6,2);c.fillStyle='#5e3a26';c.fillRect(x+3,y+23,W-6,2);
 const titles={herb:K.tr('Herbier','Herbarium')+'  '+discN()+'/64',deco:K.tr('Décorations','Decorations'),serres:K.tr('Serres','Greenhouses'),quest:K.tr('Défis','Goals'),gift:K.tr('Cadeau du jour','Daily gift'),lvl:K.tr('Niveau supérieur !','Level up!'),opts:K.tr('Options','Options'),reset:K.tr('Attention','Warning')};
 K.text(titles[m.type],x+10,y+5,{size:16,color:'#fff6e0',shadow:true});
 let close=K.button('mx','',x+W-30,y+4,24,20,{color:'#d9573f',dark:'#8a2a1a'});icon('x',x+W-23,y+9);
 if(K.keyPressed.Escape)close=true;
 const bx=x+8,by=y+30;
 if(m.type==='herb'){const s=m.sub;
  for(let i=0;i<8;i++){const tx=bx+i*52,un=G.un[i];if(K.button('hs'+i,'',tx,by,48,30,{color:i===s?'#f2b630':'#c8a070',dark:i===s?'#b07a10':'#8a5a3a'})){m.sub=i;m.pg=0;}
   if(un)K.draw(SPR[i][6],tx+11,by+1);else icon('lock',tx+19,by+9);if(inP(tx,by,48,30))tipTxt=un?L(SV[i].full):L(SV[i].full)+'\\n'+K.tr('Niveau ','Level ')+SV[i].lv}
  const cnt=(()=>{let n=0;for(let l=1;l<=8;l++)if(G.disc[code(s,l)])n++;return n})();
  for(let l=1;l<=8;l++){const tx=bx+(l-1)*52,ty=by+36,d=G.disc[code(s,l)],on=m.pg===l-1;
   K.panel(tx,ty,48,38,{fill:on?'#fff0a0':'#f4e4c0',border:on?'#c8901a':'#8a5a3a'});K.draw(d?SPR[s][l]:SIL[s][l],tx+11,ty+6);
   if(rowClick(tx,ty,48,38))m.pg=l-1}
  const l=m.pg+1,cd=code(s,l),d=G.disc[cd],fy=by+78;
  K.panel(bx,fy,416,H-(fy-y)-8,{fill:'#fffaf0'});
  c.fillStyle='#e8d8b0';c.fillRect(bx+10,fy+10,64,64);c.fillStyle='#d8c498';c.fillRect(bx+10,fy+10,64,2);
  K.draw(d?SPR[s][l]:SIL[s][l],bx+10+6,fy+10+6,{sx:2,sy:2});
  K.text(d?nameOf(cd):'???',bx+84,fy+8,{size:16,color:'#5e3a26',bold:true});
  K.text(L(ST[l-1])+'  ·  '+L(SV[s].full),bx+84,fy+24,{size:16,color:'#3f7a35'});
  const desc=d?(l===8?L(RARE[s]):L(SV[s].note)+' '+L(STN[l-1])):K.tr('Fusionne des plantes pour la découvrir !','Merge plants to discover it!');
  K.para(desc,bx+84,fy+42,326,{size:16,lh:14,color:'#4a2e1e'});
  if(d){K.text(K.tr('Valeur : ','Value: ')+valOf(cd)+'  ·  '+K.tr('Obtenue ','Made ')+(G.cnt[cd]||0)+K.tr(' fois',' times'),bx+84,fy+H-(fy-y)-32,{size:16,color:'#8a5a3a'})}
 }
 else if(m.type==='deco'){const n=Math.ceil(DEC.length/5);m.pg=m.pg%n;pager(x,y,W,n);
  for(let r=0;r<5;r++){const i=m.pg*5+r;if(i>=DEC.length)break;const d=DEC[i],ry=by+r*38-0,own=G.dec[i],lock=G.lv<d.lv,aff=G.coins>=d.c;
   K.panel(bx,ry,416,36,{fill:own?'#e0f2c4':lock?'#e8e0d0':'#fff8e8'});const sp=DSP[i];K.draw(sp,bx+20-sp.width/2|0,ry+18-sp.height/2|0,{alpha:lock?.5:1});
   K.text(L(d.n),bx+44,ry+3,{size:16,color:lock?'#8a7a68':'#4a2e1e'});K.text(L(d.d),bx+44,ry+18,{size:16,color:lock?'#a89a86':'#3f7a35'});
   if(own){icon('check',bx+356,ry+13);K.text(K.tr('Placé','Placed'),bx+372,ry+9,{size:16,color:'#3f7a35'})}
   else if(lock){icon('lock',bx+340,ry+13);K.text(K.tr('Niv ','Lv ')+d.lv,bx+356,ry+9,{size:16,color:'#8a7a68'})}
   else{icon('coin',bx+296,ry+13);K.text(String(d.c),bx+310,ry+9,{size:16,color:aff?'#6a4a1a':'#c8493a'});if(K.button('bd'+i,K.tr('Acheter','Buy'),bx+346,ry+6,66,24,{disabled:!aff}))buyDec(i)}
   if(inP(bx,ry,416,36)&&!own)tipTxt=L(d.d)}}
 else if(m.type==='serres'){const n=2;pager(x,y,W,n);
  for(let r=0;r<5;r++){const i=m.pg*5+r;if(i>8)break;const ry=by+r*38;
   if(i===8){K.panel(bx,ry,416,36,{fill:'#ece4d4'});icon('lock',bx+16,ry+12);K.text(K.tr('Bientôt : la serre des nuages et de nouvelles fleurs...','Coming soon: the cloud house and more blooms...'),bx+44,ry+10,{size:16,color:'#8a7a68'});continue}
   const s=SV[i],un=G.un[i],lock=G.lv<s.lv,aff=G.coins>=s.cost;let k=0;for(let l=1;l<=8;l++)if(G.disc[code(i,l)])k++;
   K.panel(bx,ry,416,36,{fill:un?'#e0f2c4':lock?'#e8e0d0':'#fff8e8'});if(un)K.draw(SPR[i][6],bx+9,ry+5);else K.draw(SIL[i][6],bx+9,ry+5);
   K.text(L(s.full),bx+44,ry+3,{size:16,color:lock?'#8a7a68':'#4a2e1e'});
   K.text(un?k+'/8 '+K.tr('plantes','plants'):K.tr('Niv ','Lv ')+s.lv+'  ·  '+s.cost+' '+K.tr('pièces','coins'),bx+44,ry+18,{size:16,color:un?'#3f7a35':lock?'#a89a86':aff?'#6a4a1a':'#c8493a'});
   if(un){const act=G.sel===i;if(K.button('bs'+i,act?K.tr('Active','Active'):K.tr('Choisir','Pick'),bx+336,ry+6,76,24,{disabled:act}))G.sel=i}
   else if(lock){icon('lock',bx+346,ry+13);K.text(K.tr('Niv ','Lv ')+s.lv,bx+362,ry+9,{size:16,color:'#8a7a68'})}
   else if(K.button('bu'+i,K.tr('Ouvrir','Open'),bx+336,ry+6,76,24,{disabled:!aff,color:'#e8a030',dark:'#a8661a'}))buySerre(i)}}
 else if(m.type==='quest'){const n=Math.ceil((QD.length+1)/5);pager(x,y,W,n);
  for(let r=0;r<5;r++){const i=m.pg*5+r;if(i>QD.length)break;const ry=by+r*38;
   if(i===QD.length){K.panel(bx,ry,416,36,{fill:'#ece4d4'});icon('lock',bx+16,ry+12);K.text(K.tr('Bientôt : de nouveaux défis !','Coming soon: new goals!'),bx+44,ry+10,{size:16,color:'#8a7a68'});continue}
   const q=QD[i],v=Math.min(q[1],q[2]()),done=G.qc[i],ok=qOK(i);
   K.panel(bx,ry,416,36,{fill:done?'#e0f2c4':ok?'#fff0b0':'#fff8e8'});K.text(L(q[0]),bx+8,ry+3,{size:16,color:'#4a2e1e'});
   c.fillStyle='#8a6a4a';c.fillRect(bx+8,ry+20,150,14);c.fillStyle='#f4e4c0';c.fillRect(bx+9,ry+21,148,12);c.fillStyle=done?'#6fae4a':'#4aa8e0';c.fillRect(bx+9,ry+21,Math.round(148*v/q[1]),12);
   K.text(v+'/'+q[1],bx+84,ry+19,{size:16,align:'c',color:'#fff',outline:'#2b1a1a'});
   let rx=bx+190;const R=q[3];if(R.c){icon('coin',rx,ry+13);K.text(String(R.c),rx+12,ry+9,{size:16,color:'#6a4a1a'});rx+=14+K.textW(String(R.c))+8}
   if(R.e){icon('drop',rx,ry+13);K.text('+'+R.e,rx+12,ry+9,{size:16,color:'#2f78b0'});rx+=14+K.textW('+'+R.e)+8}
   if(R.s){icon('seed',rx,ry+13);K.text('+'+R.s,rx+8,ry+9,{size:16,color:'#6a3a1a'})}
   if(done){icon('check',bx+384,ry+13)}else if(K.button('bq'+i,K.tr('Réclamer','Claim'),bx+330,ry+6,82,24,{disabled:!ok,color:'#e8a030',dark:'#a8661a'}))qClaim(i)}}
 else if(m.type==='gift'){const d=m.data;const ga=giftAvail();
  const yk=dayKey(new Date(Date.now()-864e5)),next=((G.gift.last===yk?G.gift.streak:0)%7)+1,today=((G.gift.streak-1)%7)+1;
  for(let i=1;i<=7;i++){const tx=x+14+(i-1)*38,ty=y+34,pas=ga?i<next:i<=today;
   K.panel(tx,ty,34,40,{fill:pas?'#e0f2c4':(ga&&i===next)?'#fff0a0':'#fff8e8'});K.text(String(i),tx+17,ty+3,{size:16,align:'c',color:'#8a5a3a'});icon(i===7?'drop':'coin',tx+12,ty+23);if(pas)icon('check',tx+22,ty+25)}
  if(d.done){K.para(K.tr('Cadeau reçu : '+d.coins+' pièces et des graines !','Gift received: '+d.coins+' coins and seeds!'),x+20,y+84,260,{size:16,lh:14,color:'#3f7a35'})}
  else if(ga){K.para(K.tr('Chaque jour de connexion, le cadeau grandit : pièces, graines et énergie. C\'est gratuit !','Each day the gift grows: coins, seeds and energy. It\'s free!'),x+20,y+84,260,{size:16,lh:14,color:'#4a2e1e'});
   if(K.button('gc',K.tr('Récupérer','Collect'),x+90,y+128,120,30,{color:'#e8a030',dark:'#a8661a'})){const dd=claimGift();m.data={done:dd,coins:50*dd}}}
  else K.para(K.tr('Reviens demain pour un nouveau cadeau !','Come back tomorrow for a new gift!'),x+20,y+90,260,{size:16,lh:14,color:'#4a2e1e'});
  if(d.done||!ga){if(K.button('gok','OK',x+110,y+130,80,28))close=true}}
 else if(m.type==='lvl'){const d=m.data;K.text(K.tr('Niveau ','Level ')+d.lv,x+W/2,y+36,{size:32,align:'c',color:'#c8901a',outline:'#5e3a26'});
  K.para(K.tr('Énergie pleine et '+d.lv*15+' pièces !','Energy full and '+d.lv*15+' coins!'),x+20,y+78,W-40,{size:16,lh:14,color:'#4a2e1e'});
  let yy=y+110;for(const u of d.un){K.draw(SPR[u][6],x+20,yy-6);K.text(K.tr('Nouvelle serre : ','New house: ')+L(SV[u].n),x+52,yy+4,{size:16,color:'#3f7a35'});yy+=24}
  const nd=DEC.filter(q=>q.lv===d.lv);if(nd.length&&yy<y+134){K.text(K.tr('Nouvelle déco disponible !','New decor available!'),x+20,yy,{size:16,color:'#3f7a35'})}
  if(K.button('lok',K.tr('Super !','Great!'),x+90,y+H-40,110,28,{color:'#4fa83a'}))close=true}
 else if(m.type==='opts'){const mu=K.sfx.isMuted();
  if(K.button('o1',mu?K.tr('Son : coupé','Sound: off'):K.tr('Son : activé','Sound: on'),x+20,y+34,W-40,26))K.sfx.setMuted(!mu);
  if(K.button('o2',K.tr('Langue : Français','Language: English'),x+20,y+66,W-40,26,{color:'#5aa7c9',dark:'#2f6f90'})){K.lang=K.lang==='fr'?'en':'fr'}
  if(K.button('o3',K.tr('Retour au titre','Back to title'),x+20,y+98,W-40,26,{color:'#e8a030',dark:'#a8661a'})){close=true;save();state='title';K.platform.gameplay(false);K.ads.interstitial()}
  if(K.button('o4',K.tr('Effacer la sauvegarde','Erase save'),x+20,y+130,W-40,26,{color:'#d9573f',dark:'#8a2a1a'})){close=true;openModal('reset')}}
 else if(m.type==='reset'){K.para(K.tr('Effacer toute ta serre et recommencer ? C\'est définitif.','Erase your whole greenhouse and start over? This cannot be undone.'),x+20,y+36,W-40,{size:16,lh:14,color:'#4a2e1e'});
  if(K.button('r1',K.tr('Annuler','Cancel'),x+20,y+82,120,30))close=true;
  if(K.button('r2',K.tr('Effacer','Erase'),x+150,y+82,120,30,{color:'#d9573f',dark:'#8a2a1a'})){G=newGame();fillOrders();K.save(G);sel=-1;ev=null;close=true;state='title';mq.length=0;toasts.length=0}}
 if(K.ptr.clicked&&!K.hit(K.ptr.x,K.ptr.y,x,y,W,H)&&m.type!=='reset'){close=true}
 if(close){K.ptr.clicked=false;const t=m.type;closeModal();save()}}
/* ---------- titre, rendu global, démarrage ---------- */
let lastMove=0,lpx=0,lpy=0,giftShown=false;
function titleUI(){const c=K.ctx;blocked=!!modal;
 if(!blocked)K.muteButton(448,6);
 if(K.button('lang',K.lang.toUpperCase(),6,6,34,18,{color:'#5aa7c9',dark:'#2f6f90',disabled:blocked})){K.lang=K.lang==='fr'?'en':'fr';LOGO=null}
 const pl=K.button('play',K.tr('Jouer','Play'),180,190,120,34,{size:24,disabled:blocked,color:'#4fa83a',dark:'#2f6f2f'});
 const dis=discN();if(dis>1||G.lv>1){K.panel(150,222,180,22,{fill:'#fff1d0'});K.text(K.tr('Niv ','Lv ')+G.lv+'  ·  '+dis+'/64 '+K.tr('plantes','plants'),240,225,{size:16,align:'c',color:'#4a2e1e'})}
 if(giftAvail()&&G.tut>=6)K.text(K.tr('Cadeau du jour disponible !','Daily gift available!'),240,247,{size:16,align:'c',color:'#ffe27a',outline:'#2b1a1a'});
 if(K.button('rs',K.tr('Effacer la sauvegarde','Erase save'),4,250,172,16,{disabled:blocked,color:'#b0654a',dark:'#7a3a2a'}))openModal('reset');
 if(pl||(!blocked&&K.keyPressed.Enter)){state='play';K.platform.gameplay(true);K.sfx.ambient('birds');K.sfx.pop()}}
function drawToasts(){const base=GX+90;toasts.forEach((t,i)=>{const w=K.textW(t.s)+18,y=30+i*21-(t.t>2.2?Math.round((t.t-2.2)*30):0);K.panel(Math.round(base-w/2),y,w,20,{fill:'#fff8e0'});K.text(t.s,base,y+3,{size:16,align:'c',color:t.col==='#fff6e0'?'#4a2e1e':shadeTxt(t.col)})})}
function shadeTxt(c){return c==='#ffe27a'?'#8a5a10':c==='#9fe86a'?'#2f6f2f':c==='#ff9a8a'?'#a8301a':c==='#9ad8f0'?'#1f5f8a':'#4a2e1e'}
function drawTip(){if(!tipTxt||K.ptr.x<0||K.t-lastMove>4)return;const ls=tipTxt.split('\n'),w=Math.max.apply(null,ls.map(l=>K.textW(l)))+14,h=ls.length*14+10;let x=K.ptr.x+10,y=K.ptr.y+14;if(x+w>478)x=478-w;if(x<2)x=2;if(y+h>268)y=K.ptr.y-h-6;K.panel(x,y,w,h,{fill:'#fff8e0'});ls.forEach((l,i)=>K.text(l,x+7,y+6+i*14,{size:16,color:i?'#6a4a2a':'#3a2418'}))}
function render(){const c=K.ctx;tipTxt='';blocked=!!modal;
 if(K.ptr.x!==lpx||K.ptr.y!==lpy||K.ptr.down){lpx=K.ptr.x;lpy=K.ptr.y;lastMove=K.t}
 if(state==='title'){drawTitle();titleUI();drawModal();drawTip();return}
 c.save();if(shake>0)c.translate(Math.round((Math.random()-.5)*3),Math.round((Math.random()-.5)*3));
 c.drawImage(BGW,0,0);drawScenePanel();drawGrid();drawLeft();drawRight();drawTop();drawStrip();
 if(drag&&drag.moved){const it=G.grid[drag.from];if(it){K.shadow(K.ptr.x,K.ptr.y+8,9,3,.3);K.draw(SPR[sOf(it)][lOf(it)],K.ptr.x-13,K.ptr.y-22)}}
 c.restore();drawToasts();drawTip();drawModal();
 if(!giftShown&&G.tut>=6&&K.t>3&&!modal){giftShown=true;if(giftAvail())openModal('gift')}}
const Q=new URLSearchParams(location.search);
K.init({w:480,h:270,id:'serre-fusion',title:'La Serre Fusion'});
K.start(async()=>{load();genIcons();genPlants();genDecor();genClients();genAunt();genAuntF();genFauna();genScene();genGrid();genBg();genClouds();
 if(Q.get('demo')){demo()}
 if(Q.get('lang'))K.lang=Q.get('lang');
 if(Q.get('play')){state='play'}if(Q.get('nogift'))giftShown=true;
 if(Q.get('ph'))phaseOv=+Q.get('ph');
 K.sfx.ambient('birds');
 K.onPause=p=>{if(p){save();K.platform.gameplay(false)}else if(state==='play')K.platform.gameplay(true)};
 K.autosave(()=>{G.savedAt=Date.now();return G},10);
 window.__game={get G(){return G},set G(v){G=v},K,startEvent,openModal,sow,tryMerge,placeSeeds,demo,code,fillOrders,get state(){return state},set state(v){state=v},setPhase(p){phaseOv=p},get ev(){return ev},get bird(){return sceneBird},get modal(){return modal},deliver,save,load,newGame};
 K.run(update,render)});
})();
