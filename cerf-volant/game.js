/* Le Cerf-Volant des Collines : arcade de pilotage doux, cozy pixel. Original. */
(function(){
'use strict';
const W=480,H=270,TAU=Math.PI*2,PI=Math.PI;
K.init({w:W,h:H,id:'cerf-volant',title:'Le Cerf-Volant des Collines'});
const C=K.ctx,P=K.pal,F=Math.floor,R=Math.round,ab=Math.abs,sin=Math.sin,cos=Math.cos,mn=Math.min,mx=Math.max,cl=K.clamp,sqrt=Math.sqrt,atan2=Math.atan2,hyp=Math.hypot;
const T=(a,b)=>K.tr(a,b);
const Q=new URLSearchParams(location.search),DEMO=Q.has('demo');
const INK='#2b1a1a';
/* ---------- helpers de dessin ---------- */
function mk(w,h,fn){return K.canvas(w,h,fn);}
function rc(x,col,a,b,w,h){x.fillStyle=col;x.fillRect(a,b,w,h);}
function el(x,col,cx,cy,rx,ry){x.fillStyle=col;for(let j=-F(ry);j<=F(ry);j++){const k=F(rx*sqrt(mx(0,1-(j*j)/(ry*ry+0.3)))+0.5);x.fillRect(cx-k,cy+j,k*2+1,1);}}
function ln(x,col,x0,y0,x1,y1,t){x.fillStyle=col;const n=mx(ab(x1-x0),ab(y1-y0))|0||1,s=t||1;for(let i=0;i<=n;i++)x.fillRect(R(x0+(x1-x0)*i/n),R(y0+(y1-y0)*i/n),s,s);}
function hx(c){return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];}
function rgb(a){return '#'+a.map(v=>('0'+cl(R(v),0,255).toString(16)).slice(-2)).join('');}
function shade(c,f){return rgb(hx(c).map(v=>f<1?v*f:v+(255-v)*(f-1)));}
function mixc(a,b,t){const p=hx(a),q=hx(b);return rgb(p.map((v,i)=>v+(q[i]-v)*t));}
function ol(c,col){const t=mk(c.width,c.height,x=>{x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);});return mk(c.width+2,c.height+2,x=>{for(const[dx,dy]of[[0,1],[2,1],[1,0],[1,2]])x.drawImage(t,dx,dy);x.drawImage(c,1,1);});}
function draw(c,x,y,o){K.draw(c,x,y,o);}
function txt(s,x,y,o){return K.text(s,x,y,o);}
function otxt(s,x,y,o){o=o||{};o.outline=o.outline||INK;return K.text(s,x,y,o);}
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
/* ---------- icônes ---------- */
const IC={
heart:K.spr(['.rr...rr.','rRrr.rrrr','rrrrrrrrr','rrrrrrrrr','.rrrrrrr.','..rrrrr..','...rrr...','....r....'],{r:'#e8453c',R:'#ff9a8a'},{outline:INK}),
heartE:K.spr(['.rr...rr.','rrrr.rrrr','rrrrrrrrr','rrrrrrrrr','.rrrrrrr.','..rrrrr..','...rrr...','....r....'],{r:'#7a6a6a'},{outline:INK}),
plume:K.spr(['......wwww','.....wwWww','....wwWwww','...wwWwww.','..wwWwww..','.wwWwww...','wwWwww....','kWwww.....','k.ww......','k.........'],{w:'#7fd8e8',W:'#e8fbff',k:'#5a7a8a'},{outline:INK}),
lock:K.spr(['..ggggg..','.g.....g.','.g.....g.','.g.....g.','ddddddddd','dyyyyyyyd','dyyyyyyyd','dyyyyyyyd','ddddddddd'],{g:'#8a8a98',d:'#7a5a2a',y:'#e0b040'},{outline:INK}),
ok:K.spr(['........g','.......gg','g.....gg.','gg...gg..','.gg.gg...','..ggg....','...g.....'],{g:'#3f9a35'},{outline:INK}),
gift:K.spr(['..rr.rr..','.r..r..r.','bbbbrbbbb','bBBBrBBBb','bBBBrBBBb','rrrrrrrrr','bBBBrBBBb','bBBBrBBBb','bbbbrbbbb'],{r:'#f2b630',b:'#d9573f',B:'#e8765c'},{outline:INK}),
wind:K.spr(['.wwwww...','w.....w..','......w..','wwwwwww..','.........','.wwwwwwww','........w','..wwwww.w','.......w.'],{w:'#fff6e0'},{outline:'#4a7a9a'}),
lockS:null
};
function starSpr(r,c1,c2,k){const n=r*2+2;return mk(n,n,x=>{for(let j=0;j<n;j++)for(let i=0;i<n;i++){const nx=(i+.5-n/2)/r,ny=(j+.5-n/2)/r;if(starIn(nx,ny,5)){x.fillStyle=(i+j<n*0.9&&nx<0.1)?c2:c1;x.fillRect(i,j,1,1);}}});}
function starIn(nx,ny,k){const r=sqrt(nx*nx+ny*ny);if(r>1)return false;const a=atan2(nx,-ny),s=TAU/k;const m=(((a%s)+s)%s)/s;const t=ab(m-.5)*2;return r<=0.42+0.55*t;}
const STAR={s:ol(starSpr(5,'#f2b630','#ffe36e'),INK),b:ol(starSpr(8,'#f2b630','#ffe36e'),INK),g:ol(starSpr(5,'#6a5a5a','#7a6a6a'),INK),m:ol(starSpr(7,'#f2b630','#fff09a'),INK)};
const bowCache={};
function bow(col,s){const k=col+s;if(bowCache[k])return bowCache[k];const dk=shade(col,.7),lt=shade(col,1.4);
 const c=s===0?mk(9,6,x=>{el(x,col,2,2,2,2);el(x,col,6,2,2,2);rc(x,lt,1,1,2,1);rc(x,lt,5,1,2,1);rc(x,dk,4,1,1,3);rc(x,col,3,4,1,2);rc(x,col,5,4,1,2);})
 :mk(15,11,x=>{el(x,col,3,3,3,3);el(x,col,11,3,3,3);rc(x,lt,1,1,3,1);rc(x,lt,9,1,3,1);rc(x,dk,6,1,3,5);rc(x,col,5,6,2,4);rc(x,col,8,6,2,4);rc(x,dk,5,9,2,1);rc(x,dk,8,9,2,1);});
 return bowCache[k]=ol(c,INK);}
const RIB=['#e8543c','#f28a3a','#f5c542','#8cc84b','#3fb0a0','#4fa8e0','#8a63c9','#e87fb0'];
const PAL=['#e8543c','#f28a3a','#f5c542','#8cc84b','#3fa56b','#4fb8c9','#4b86d8','#8a63c9','#e87fb0','#fff3dc','#8a5a3a','#2f3a55'];
/* personnages */
const CHILD=K.spr(['...hhhhh...','..hhhhhhh..','..hhssshh..','..hsksksh..','..hsssssh..','...sssss...','..rrrrrrr..','.rrrrrrrrr.','.rrrrRRrrr.','..rrrrrrr..','..ppppppp..','..pppPppp..','..ppp.ppp..','..ppp.ppp..','..sss.sss..','..bbb.bbb..'],{h:'#6b3a22',s:'#f2c79a',k:INK,r:'#d9573f',R:'#a83b2c',p:'#3f6aa8',P:'#2e4f82',b:'#5e3a26'},{outline:INK});
const GRAND=K.spr(['....tttt.....','...tttttt....','.tttttttttt..','...wsssssw...','...wsksksw...','...wsssssw...','....wwwww....','.....www.....','...ggggggg...','..ggggggggg..','..gggGGGggg..','..ggggggggg..','...ccccccc...','...ccc.ccc...','...ccc.ccc...','...ccc.ccc...','...bbb.bbb...'],{t:'#e0b860',w:'#f4f0e8',s:'#f2c79a',k:INK,g:'#5a8a5a',G:'#3f6a45',c:'#8a6a4a',b:'#5e3a26'},{outline:INK});
/* oiseau grincheux (2 images) */
function birdFrame(up){return ol(mk(22,16,x=>{el(x,'#6a5a72',11,9,7,4);el(x,'#a898b0',11,11,5,2);el(x,'#6a5a72',5,7,3,3);rc(x,'#f2a030',0,7,3,2);rc(x,'#fff',4,6,2,2);rc(x,'#c8302a',3,5,3,1);rc(x,INK,5,7,1,1);
 if(up){ln(x,'#4a3f58',12,8,16,0,3);ln(x,'#4a3f58',14,8,19,2,2);}else{ln(x,'#4a3f58',12,10,16,15,3);ln(x,'#4a3f58',14,10,19,14,2);}
 rc(x,'#4a3f58',17,9,4,2);}),INK);}
const BIRD=[birdFrame(1),birdFrame(0)],BIRDF=BIRD.map(K.flip);
/* nuages décoratifs par ciel et nuages d'orage */
function cloudSpr(w,h,c1,c2,seed){return mk(w,h,x=>{K.seed(seed);const n=mx(3,F(w/15)),bl=[];for(let i=0;i<n;i++){const u=(i+.5)/n,r=h*(.3+.3*sin(PI*u))*(.75+K.rnd()*.5)+3;bl.push([6+u*(w-12),h-mn(r,h*.55)-2,mn(r,h*.55)]);}
 for(const b of bl)el(x,c2,R(b[0]),R(b[1]+2),R(b[2]),R(b[2]));for(const b of bl)el(x,c1,R(b[0]),R(b[1]),R(b[2]),R(b[2]));rc(x,c2,4,h-4,w-8,3);rc(x,c1,4,h-6,w-8,3);});}
const STORM=[ol(cloudSpr(64,34,'#5a5a7a','#3a3a58',7),INK),ol(cloudSpr(88,42,'#575778','#363654',9),INK)];
/* ---------- modèles de cerfs-volants ---------- */
const SHAPES=[['Losange','Diamond',0],['Delta','Delta',0],['Hexagone','Hexagon',0],['Papillon','Butterfly',0],['Poisson','Fish',0],['Hirondelle','Swallow',1],['Cœur','Heart',0],['Étoile','Star',1],['Boîte','Box',1],['Feuille','Leaf',1]];
const ADJ=[['classique','classique','classic'],['doré','dorée','golden'],['céleste','céleste','celestial']];
function kname(m){const s=SHAPES[F(m/3)],a=ADJ[m%3];return K.lang==='fr'?s[0]+' '+a[s[2]?1:0]:a[2]+' '+s[1];}
function kcost(m){return m===0?0:10+m*5;}
function traits(m){const k=m%3+1,t={trick:1,lift:1,stab:0,mag:0,small:0,agile:1,plume:1,star:1,guard:0,tail:0};
 switch(F(m/3)){case 0:t.trick=1+.08*k;break;case 1:t.lift=1+.04*k;break;case 2:t.stab=.1*k;break;case 3:t.mag=8*k;break;case 4:t.small=2*k;break;case 5:t.agile=1+.08*k;break;case 6:t.plume=1+.1*k;break;case 7:t.star=1+.25*k;break;case 8:t.guard=.4*k;break;case 9:t.tail=k;break;}return t;}
function traitTxt(m){const k=m%3+1;return [T('Acrobaties : points x'+(1+.08*k).toFixed(2),'Tricks: points x'+(1+.08*k).toFixed(2)),T('Montée plus rapide : x'+(1+.04*k).toFixed(2),'Faster climb: x'+(1+.04*k).toFixed(2)),T('Stabilité +'+10*k,'Stability +'+10*k),T('Aimant à rubans +'+8*k+' px','Ribbon magnet +'+8*k+' px'),T('Cible plus petite : -'+2*k+' px','Smaller hitbox: -'+2*k+' px'),T('Agilité x'+(1+.08*k).toFixed(2),'Agility x'+(1+.08*k).toFixed(2)),T('Plumes gagnées x'+(1+.1*k).toFixed(1),'Feathers earned x'+(1+.1*k).toFixed(1)),T('Étoiles : points x'+(1+.25*k).toFixed(2),'Stars: points x'+(1+.25*k).toFixed(2)),T('Garde après un choc +'+(.4*k).toFixed(1)+' s','Guard after a hit +'+(.4*k).toFixed(1)+' s'),T('Queue : +'+k+' segment max','Tail: +'+k+' max segment')][F(m/3)];}
function inShape(s,v,nx,ny){switch(s){
 case 0:{const w=[.62,.85,.5][v];return ny<-.25?ab(nx)<=w*(ny+1)/.75:ab(nx)<=w*(1-ny)/1.25;}
 case 1:{const w=[.85,1,.95][v],t=(ny+.9)/1.7;if(t<0||t>1||ab(nx)>w*t)return false;if(v>0&&ny>.45&&ab(nx)<(ny-.45)*.8*v)return false;return true;}
 case 2:{const w=[.9,.95,.75][v],h=[.85,.7,.95][v];if(ab(ny)>h)return false;const e=ab(ny)>h*.5?(ab(ny)-h*.5)/(h*.5)*w*.5:0;return ab(nx)<=w-e;}
 case 3:{const a=[.9,.98,1.05][v],e=(cx,cy,rx,ry)=>((nx-cx)/(rx*a))**2+((ny-cy)/(ry*a))**2<1;return e(-.5,-.3,.5,.55)||e(.5,-.3,.5,.55)||e(-.38,.45,.36,.42)||e(.38,.45,.36,.42)||(ab(nx)<.09&&ab(ny)<.85);}
 case 4:{const b=(nx/(.55*[1,1.15,.9][v]))**2+((ny+.1)/.72)**2<1,t=ny>.5&&ny<.97&&ab(nx)<=(ny-.45)*[1,1.2,1.5][v];return b||t;}
 case 5:{const ax=ab(nx),by=-.6+ax*[.7,.5,.9][v],th=.5*(1-ax*.35);return (ax<=.97&&ny>=by&&ny<=by+th)||(ax<.17&&ny>-.75&&ny<.75)||(ny>.45&&ny<.97&&ax<.3&&ax>(ny-.45)*.3);}
 case 6:{const x=nx*1.2*[1,1.1,.95][v],y=-ny*1.2+.15,q=x*x+y*y-1;return q*q*q-x*x*y*y*y<0;}
 case 7:return starIn(nx,ny,[5,6,5][v]);
 case 8:{if(ab(nx)>[.6,.7,.55][v]||ab(ny)>.9)return false;return ab(ny)>.12;}
 default:{const ay=ab(ny);if(ay>.97)return false;return ab(nx+ny*.12)<=[.62,.8,.7][v]*(1-Math.pow(ay,1.7));}}}
function pat(p,i,j,c){const a=c[0],b=c[1],d=c[2];switch(p){
 case 0:return a;case 1:return i<16?a:b;case 2:return((i+j)>>2)%2?b:a;
 case 3:return((i%6<2&&j%6<2)||((i+3)%6<2&&(j+3)%6<2))?b:a;case 4:return((i>>2)+(j>>2))%2?b:a;
 case 5:{const t=j/32;return t<.3?a:t<.55?((i+j)%2?a:b):t<.8?b:((i+j)%2?b:d);}
 case 6:{const r=(i-16)**2+(j-16)**2;return r<30?d:r<120?b:a;}
 default:return(ab(i-16)<2||ab(j-16)<2)?b:(ab(i-16)<5&&ab(j-16)<5?d:a);}}
const PATN=[['Uni','Plain'],['Moitiés','Halves'],['Rayures','Stripes'],['Pois','Dots'],['Damier','Checks'],['Dégradé','Fade'],['Cible','Target'],['Croix','Cross']];
const kcache={};
function defPaint(m){return {c:[PAL[(m*3)%12],PAL[(m*3+5)%12],PAL[(m*3+8)%12]],p:m%8};}
let S=null;
function getPaint(m){return (S&&S.paint[m])||defPaint(m);}
function kiteSpr(m,pt){pt=pt||getPaint(m);const key=m+'|'+pt.c.join('')+pt.p;if(kcache[key])return kcache[key];
 const s=F(m/3),v=m%3,N=32;const inn=(i,j)=>i>=0&&j>=0&&i<N&&j<N&&inShape(s,v,(i+.5-16)/15,(j+.5-16)/15);
 const c=mk(N,N,x=>{for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(!inn(i,j))continue;const edge=!inn(i-1,j)||!inn(i+1,j)||!inn(i,j-1)||!inn(i,j+1);let col=pat(pt.p,i,j,pt.c);
   if(edge)col=v>0?(v===2&&(i+j)%4===0?'#fff6c0':'#f2d15a'):shade(pt.c[0],.68);else if(j>20&&(i+j)%2)col=shade(col,.9);x.fillStyle=col;x.fillRect(i,j,1,1);}
  const sp=shade(pt.c[0],.45);for(let j=0;j<N;j++)if(inn(16,j)&&!(inn(15,j)===false))rc(x,sp,16,j,1,1);
  if([0,1,2,8].includes(s))for(let i=0;i<N;i++)if(inn(i,14)&&inn(i,12))rc(x,sp,i,13,1,1);
  if(s===4){rc(x,'#fff',13,9,3,3);rc(x,INK,14,10,1,2);}
  if(s===3){ln(x,INK,14,3,12,0,1);ln(x,INK,18,3,20,0,1);}
  if(s===6)rc(x,'#fff',9,9,2,2);
  if(s===7)rc(x,pt.c[2],15,15,2,2);
  if(v===2){rc(x,'#fff',6,6,1,3);rc(x,'#fff',5,7,3,1);rc(x,'#fff',24,20,1,3);rc(x,'#fff',23,21,3,1);}});
 return kcache[key]=ol(c,INK);}
/* ---------- données de jeu ---------- */
const NL=50;
const SKIES=[
 {n:['Collines','Hills'],c:['#58b4ec','#9ad8f2','#e6f5dc'],cl:['#ffffff','#cfe6f2'],amb:'birds'},
 {n:['Plage','Beach'],c:['#3aa8e8','#86d8f0','#fff0c4'],cl:['#ffffff','#c8e6f0'],amb:'birds'},
 {n:['Rizières','Paddies'],c:['#7ec0d4','#d4e6b4','#fbe6a8'],cl:['#fffbe8','#e6dcb4'],amb:'wind'},
 {n:['Toits','Rooftops'],c:['#4a6ec0','#e08e8a','#ffd09a'],cl:['#ffe8d8','#e8b4b0'],amb:'wind'},
 {n:['Montagnes','Mountains'],c:['#5494d8','#a4c8e8','#e8f0f8'],cl:['#ffffff','#bcd2e8'],amb:'wind'},
 {n:['Aurore','Aurora'],c:['#10143a','#26357a','#5a78a8'],cl:['#6a7ab0','#404c88'],amb:'night'}];
const skyOf=i=>mn(5,F(i*6/NL));
const skyRange=s=>{let a=-1,b=-1;for(let i=0;i<NL;i++)if(skyOf(i)===s){if(a<0)a=i;b=i;}return [a,b];};
const goalM=i=>R((300+i*11)/10)*10;
const baseSp=i=>55+i*.9;
const star2=i=>1000+i*70,star3=i=>2200+i*170;
const WORDS=[['VENT','WIND'],['CIEL','SKY'],['AILE','WING'],['NUAGE','CLOUD'],['BRISE','BREEZE'],['OISEAU','BIRD'],['SOLEIL','SUN'],['VOL','FLY'],['PLUME','FEATHER'],['ARC','BOW'],['ENVOL','SOAR'],['AIR','AIR']];
const wordOf=i=>{const w=WORDS[i%WORDS.length][K.lang==='fr'?0:1];return w.length>6?w.slice(0,6):w;};
const UPS=[
 {n:['Ficelle solide','Strong string'],d:['Coeurs max : 4 au niv. 2, 5 au niv. 4','Max hearts: 4 at lv 2, 5 at lv 4'],base:30},
 {n:['Aimant à rubans','Ribbon magnet'],d:['Attire les objets : +6 px par niveau','Pulls pickups in: +6 px per level'],base:25},
 {n:['Voile légère','Light sail'],d:['Montée plus rapide : x1.03 par niveau','Faster climb: x1.03 per level'],base:35},
 {n:['Queue luxuriante','Lush tail'],d:['Plus de segments au départ, queue max +2','More starting segments, max tail +2'],base:30},
 {n:['Porte-bonheur','Lucky charm'],d:['Plus d\'étoiles, plumes x1.05 par niveau','More stars, feathers x1.05 per level'],base:40}];
const upCost=(k,l)=>R(UPS[k].base*Math.pow(1.7,l));
const CHAL=[
 {n:['Premier envol','First flight'],d:['Termine le niveau 1.','Finish level 1.'],g:()=>S.st[0]>0?1:0,m:1,r:15},
 {n:['Dix ciels','Ten skies'],d:['Termine 10 niveaux.','Finish 10 levels.'],g:()=>S.st.filter(v=>v>0).length,m:10,r:30},
 {n:['Mi-chemin','Halfway'],d:['Termine 25 niveaux.','Finish 25 levels.'],g:()=>S.st.filter(v=>v>0).length,m:25,r:60},
 {n:['Maître du vent','Wind master'],d:['Termine les 50 niveaux.','Finish all 50 levels.'],g:()=>S.st.filter(v=>v>0).length,m:50,r:150},
 {n:['Queue de comète','Comet tail'],d:['Atteins une queue de 12 segments.','Reach a 12-segment tail.'],g:()=>S.stat.maxTail,m:12,r:30},
 {n:['Queue de rêve','Dream tail'],d:['Atteins une queue de 20 segments.','Reach a 20-segment tail.'],g:()=>S.stat.maxTail,m:20,r:70},
 {n:['Looping !','Looping!'],d:['Fais 20 boucles au total.','Do 20 loops in total.'],g:()=>S.stat.loops,m:20,r:30},
 {n:['Plongeon','Plunge'],d:['Réussis 15 piqués.','Land 15 dives.'],g:()=>S.stat.dives,m:15,r:30},
 {n:['Frôle-nuages','Cloud skimmer'],d:['Frôle 25 dangers sans les toucher.','Skim 25 hazards without a hit.'],g:()=>S.stat.near,m:25,r:30},
 {n:['Mots magiques','Magic words'],d:['Complète 5 mots avec les lettres.','Complete 5 words with letters.'],g:()=>S.stat.words,m:5,r:40},
 {n:['Ruban d\'or','Golden ribbon'],d:['Ramasse 200 rubans.','Collect 200 ribbons.'],g:()=>S.stat.ribbons,m:200,r:50},
 {n:['Pluie d\'étoiles','Star shower'],d:['Ramasse 100 étoiles.','Collect 100 stars.'],g:()=>S.stat.stars,m:100,r:50},
 {n:['Ciel parfait','Perfect sky'],d:['Obtiens 3 étoiles sur 10 niveaux.','Get 3 stars on 10 levels.'],g:()=>S.st.filter(v=>v>=3).length,m:10,r:80},
 {n:['Roi du festival','Festival king'],d:['Fais 6000 points au festival.','Score 6000 at the festival.'],g:()=>S.stat.fscore,m:6000,r:60},
 {n:['Petit artiste','Little artist'],d:['Peins tes cerfs-volants 3 fois.','Paint your kites 3 times.'],g:()=>S.stat.paints,m:3,r:20},
 {n:['Collectionneur','Collector'],d:['Possède 10 cerfs-volants.','Own 10 kites.'],g:()=>S.own.length,m:10,r:60}];
const TIPS=[
 ['Une longue queue rend le cerf-volant plus beau et plus stable, petit.','A long tail makes your kite prettier and steadier, little one.'],
 ['Dessine un cercle avec ton doigt : voilà une boucle, et des points !','Draw a circle with your finger: that is a loop, and points!'],
 ['Plonge vers le bas, puis remonte vite : c\'est un piqué.','Dive down, then climb back fast: that is a dive.'],
 ['Les nuages sombres piquent. Passe à côté pour les frôler : bonus !','Dark clouds sting. Pass close by to skim them: bonus!'],
 ['Les flèches vertes te hissent plus vite vers le sommet.','Green arrows lift you faster toward the top.'],
 ['Enchaîne les figures vite : le combo multiplie tes points.','Chain tricks quickly: the combo multiplies your points.'],
 ['Les oiseaux grincheux volent un bout de queue. Esquive-les !','Grumpy birds steal a bit of tail. Dodge them!'],
 ['Ramasse les lettres dans l\'ordre pour écrire le mot du ciel.','Collect letters in order to spell the sky\'s word.'],
 ['Quand j\'étais petit, le vent des collines sentait le foin.','When I was little, the hill wind smelled of hay.'],
 ['Un peu de peinture à l\'atelier, et ton cerf-volant est unique !','A little paint at the workshop and your kite is one of a kind!'],
 ['Le festival du vent t\'attend : trois classements, rien que pour toi.','The wind festival awaits: three rankings, just for you.'],
 ['Respire. Le vent fait presque tout le travail.','Breathe. The wind does most of the work.']];
const NPC=['Mila','Noé','Zélie','Tom','Inès','Lou','Hugo','Jade','Basile','Anouk','Sacha','Roméo'];
const NPCV={score:[14200,11800,9600,8100,6900,5600,4500,3600,2800],alt:[1850,1620,1440,1290,1150,1020,900,790,690],acro:[44,38,33,28,23,19,15,11,8]};
function defS(){return {v:1,st:new Array(NL).fill(0),best:new Array(NL).fill(0),plumes:20,own:[0],kite:0,paint:{},up:[0,0,0,0,0],gold:0,gift:'',cl:[],
 stat:{loops:0,dives:0,near:0,ribbons:0,stars:0,letters:0,words:0,maxTail:0,runs:0,paints:0,fscore:0},fest:{score:[],alt:[],acro:[]},tipI:0,savedAt:0};}
(function(){const d=defS(),l=K.load()||{};S=Object.assign(d,l);S.stat=Object.assign(d.stat,l.stat||{});S.fest=Object.assign(d.fest,l.fest||{});
 if(DEMO){S.st=S.st.map((v,i)=>i<34?(i%4===3?2:3):0);S.best=S.best.map((v,i)=>i<34?3000+i*90:0);S.plumes=900;S.own=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18];S.up=[2,3,2,3,1];S.stat.maxTail=14;S.stat.loops=22;S.stat.near=12;S.stat.ribbons=140;S.stat.stars=40;S.kite=7;S.paint[7]={c:['#8a63c9','#f5c542','#fff3dc'],p:6};S.gold=0;}})();
const saveNow=()=>{S.savedAt=Date.now();K.save(S);};
K.autosave(()=>{S.savedAt=Date.now();return S;},10);
/* ---------- décors ---------- */
const skyC=[],farC=[],nearC=[],ANCH=[[],[],[],[],[],[]];
function skyImg(s){if(skyC[s])return skyC[s];const c=SKIES[s].c,N=18,cols=[];for(let k=0;k<=N;k++){const t=k/N;cols.push(t<.5?mixc(c[0],c[1],t*2):mixc(c[1],c[2],(t-.5)*2));}
 return skyC[s]=mk(W,H,x=>{for(let y=0;y<H;y++){const Lv=y/H*N,l0=mn(N-1,F(Lv)),fr=Lv-l0;rc(x,fr<.5?cols[l0]:cols[l0+1],0,y,W,1);if(fr>.25&&fr<.75){x.fillStyle=fr<.5?cols[l0+1]:cols[l0];for(let i=y&1;i<W;i+=2)x.fillRect(i,y,1,1);}}
  K.seed(s*31+5);
  if(s===5){for(let k=0;k<110;k++){const px=F(K.rnd()*W),py=F(K.rnd()*H*.8);rc(x,K.rnd()<.2?'#ffe9a8':'#cfd8ff',px,py,1,1);if(K.rnd()<.12){rc(x,'#fff',px-1,py,3,1);rc(x,'#fff',px,py-1,1,3);}}
   el(x,'#e8ecff',72,54,11,11);el(x,'#10143a',77,50,9,9);}
  else{x.globalAlpha=.22;el(x,'#fff6c8',392,46,26,26);x.globalAlpha=.4;el(x,'#fff6c8',392,46,19,19);x.globalAlpha=1;el(x,'#fffbe0',392,46,13,13);el(x,'#fff6a8',390,44,9,9);}});}
function ridge(x,col,base,a1,f1,a2,f2,ph,bot){for(let i=0;i<W;i++){const t=F(base+sin(i*f1+ph)*a1+sin(i*f2+ph*2)*a2);rc(x,col,i,t,1,bot-t);}}
function ground(x,fn,cols){for(let i=0;i<W;i++){const t=F(fn(i));for(let y=t;y<110;y++){const d=y-t;x.fillStyle=d<2?cols[0]:d<16?cols[1]:d<26?((i+y)%2?cols[1]:cols[2]):cols[2];x.fillRect(i,y,1,1);}}}
function roofTri(x,col,cx,by,w,h){for(let r=0;r<h;r++){const half=F(w/2*(1-r/h));rc(x,r<2?shade(col,1.25):col,cx-half,by-r,half*2+1,1);}}
function house(x,cx,by,w,h,wall,roof,rh){rc(x,wall,cx-w/2,by-h,w,h);rc(x,shade(wall,.85),cx-w/2,by-4,w,4);rc(x,'#7a4a2a',cx-3,by-11,6,11);rc(x,'#ffd890',cx-w/2+4,by-h+5,6,6);rc(x,'#ffd890',cx+w/2-10,by-h+5,6,6);rc(x,'#5a3a22',cx-w/2+4,by-h+8,6,1);roofTri(x,roof,cx,by-h,w+8,rh);}
function tree(x,bx,by,h,c1,c2){rc(x,'#6a3e22',bx-1,by-h*.5,3,h*.5);rc(x,'#8a5a32',bx,by-h*.5,1,h*.5);for(const[dx,dy,r]of[[-5,-h*.55,6],[5,-h*.55,6],[0,-h*.8,8],[-3,-h*.95,5],[4,-h*.9,5]]){el(x,c2,bx+dx,by+dy+2,r,r);}for(const[dx,dy,r]of[[-5,-h*.55,6],[5,-h*.55,6],[0,-h*.8,8],[-3,-h*.95,5],[4,-h*.9,5]])el(x,c1,bx+dx-1,by+dy-1,r-1,r-1);}
function pine(x,bx,by,h,c1,c2,snow){rc(x,'#5a3a22',bx-1,by-3,3,4);const n=4;for(let k=0;k<n;k++){const w=7+k*4,yy=by-3-h*(n-k)/n+ (k*h/n)*0 ;const top=by-3-h+k*(h/n)*.7,hh=h/n+4;for(let r=0;r<hh;r++){const half=F(w/2*(r/hh)+1);rc(x,c1,bx-half,top+r,half*2+1,1);rc(x,c2,bx+F(half*.3),top+r,F(half*.7)+1,1);}if(snow)rc(x,'#fff',bx-F(w/4),top+2,F(w/2),2);}}
function farImg(s){if(farC[s])return farC[s];K.seed(s*13+1);return farC[s]=mk(W,100,x=>{
 if(s===0){ridge(x,'#9fd4aa',40,9,.012,4,.04,1,100);for(let k=0;k<26;k++){const px=F(K.rnd()*W);el(x,'#7fb890',px,F(46+sin(px*.012+1)*9)+4,3,3);}ridge(x,'#86c498',62,7,.018,3,.05,2,100);
   rc(x,'#e8dcc8',120,34,6,22);roofTri(x,'#c8a070',123,34,9,6);ln(x,'#f4eedc',123,38,114,30,1);ln(x,'#f4eedc',123,38,132,46,1);ln(x,'#f4eedc',123,38,132,30,1);ln(x,'#f4eedc',123,38,114,46,1);}
 if(s===1){for(let y=18;y<100;y++){rc(x,mixc('#5ec2ea','#2f98d6',(y-18)/82),0,y,W,1);}for(let k=0;k<90;k++){rc(x,'rgba(255,255,255,.35)',F(K.rnd()*W),20+F(K.rnd()*78),3+F(K.rnd()*5),1);}
   el(x,'#6fae7a',380,24,26,7);el(x,'#8ac890',376,22,16,5);rc(x,'#6a4a2a',384,10,2,14);for(let a=0;a<5;a++)ln(x,'#3f8a3a',385,10,385+(a-2)*5,12+(a%2)*2,1);
   for(const bx of[110,250]){rc(x,'#7a4a2a',bx,34,12,3);ln(x,'#fff',bx+6,33,bx+6,22,1);for(let r=0;r<10;r++)rc(x,'#fff',bx+6,23+r,F(r*.7)+1,1);}}
 if(s===2){ridge(x,'#b0d4a8',32,10,.015,5,.05,0,100);ridge(x,'#98c498',50,8,.02,4,.06,3,100);x.globalAlpha=.4;rc(x,'#fff',0,44,W,10);x.globalAlpha=.25;rc(x,'#fff',0,60,W,8);x.globalAlpha=1;for(let k=0;k<5;k++){const px=40+k*100;rc(x,'#b88a4a',px,40,2,10);roofTri(x,'#d8b45a',px+1,40,12,6);}}
 if(s===3){for(let k=0;k<2;k++){let px=0;const col=k?'#6a5a8a':'#7e6e9e',base=k?60:48;while(px<W){const bw=14+F(K.rnd()*22),bh=base+F(K.rnd()*24);rc(x,col,px,100-bh+20,bw,bh);if(K.rnd()<.3)rc(x,col,px+3,100-bh+14,4,6);for(let wy=100-bh+24;wy<96;wy+=7)for(let wx=px+3;wx<px+bw-3;wx+=5)if(K.rnd()<.45)rc(x,k?'#ffe0a0':'#d8b890',wx,wy,2,3);px+=bw+1;}}
   rc(x,'#5a4a7a',60,20,10,8);rc(x,'#5a4a7a',63,28,3,20);}
 if(s===4){for(const[col,cap,base,sc]of[['#9ab0cc','#fff',40,1.3],['#7e98b8','#f4faff',60,1]]){for(let px=-20;px<W+40;px+=90*sc){const h=F((38+K.rnd()*24)*sc);for(let r=0;r<h;r++){const half=F(h*.9*(r/h)+1);rc(x,col,px-half,100-h+r+base-40,half*2,1);if(r<h*.3)rc(x,cap,px-F(half*.8),100-h+r+base-40,F(half*1.6),1);}}}rc(x,'#7e98b8',0,70,W,30);}
 if(s===5){ridge(x,'#243068',48,12,.014,5,.045,1,100);ridge(x,'#1a2552',64,8,.02,3,.05,4,100);x.globalAlpha=.2;rc(x,'#6fe8c0',0,40,W,10);x.globalAlpha=1;}
});}
function nearImg(s){if(nearC[s])return nearC[s];K.seed(s*57+9);ANCH[s]=[];const A=ANCH[s],g=HGT[s];return nearC[s]=mk(W,110,x=>{
 if(s===0){ground(x,g,['#b4e060','#82c24c','#5c9c3c']);
  for(let k=0;k<70;k++){const px=F(K.rnd()*W),py=F(g(px))+3+F(K.rnd()*42);rc(x,'#4f8c38',px,py,1,2);rc(x,'#4f8c38',px+1,py+1,1,1);rc(x,'#b4e060',px-1,py+1,1,1);}
  for(let k=0;k<50;k++){const px=F(K.rnd()*W),py=F(g(px))+4+F(K.rnd()*38),c=['#ff7a8a','#ffd84a','#fff6e8','#ff9ad0','#8ac8ff'][k%5];rc(x,'#4f8c38',px,py+1,1,2);rc(x,c,px-1,py,3,1);rc(x,c,px,py-1,1,3);rc(x,'#ffe36e',px,py,1,1);}
  tree(x,66,F(g(66))+3,34,'#7ccc4c','#4f9a3a');tree(x,440,F(g(440))+3,30,'#7ccc4c','#4f9a3a');const by=F(g(352))+4;house(x,352,by,40,22,'#f6e8cc','#c8503c',16);rc(x,'#a8402e',362,by-44,6,10);A.push([365,by-46]);
  for(let px=208;px<262;px+=9){rc(x,'#b88a5a',px,F(g(px))-6,2,9);}rc(x,'#b88a5a',208,F(g(208))-3,55,1);rc(x,'#b88a5a',208,F(g(208))-6,55,1);}
 if(s===1){ground(x,g,['#fff0b8','#f2d890','#dcba72']);
  for(let k=0;k<60;k++){const px=F(K.rnd()*W),py=F(g(px))+3+F(K.rnd()*50);rc(x,K.rnd()<.5?'#c8a060':'#fff8e0',px,py,1,1);}
  for(let k=0;k<7;k++){const px=F(K.rnd()*W),py=F(g(px))+10+F(K.rnd()*40);rc(x,'#ff9ab0',px,py,3,2);rc(x,'#fff',px+1,py,1,1);}
  for(const px of[300,388]){const by=F(g(px))+8;rc(x,'#7a5a3a',px,by-26,2,28);for(let r=0;r<10;r++){const half=F(16*sqrt(1-(r/10)**2));for(let i=-half;i<=half;i++)rc(x,(F((i+16)/6)%2)?'#fff':'#e8543c',px+1+i,by-30+r,1,1);}}
  rc(x,'#4fa8e0',330,F(g(330))+16,18,8);rc(x,'#fff',330,F(g(330))+19,18,2);
  const bx=66,by=F(g(bx))+4;for(let r=0;r<30;r++)rc(x,'#7a4a2a',bx+F(sin(r*.1)*3)-1,by-r,3,1);for(let a=0;a<7;a++){const an=-2.6+a*.55;for(let r=0;r<14;r++){const fx=bx+3+cos(an)*r,fy=by-30+sin(an)*r*.7+r*r*.025;rc(x,a%2?'#3f9a3a':'#58b84a',F(fx),F(fy),2,2);}}}
 if(s===2){const rowc=['#a8d860','#7cc04a'];for(let i=0;i<W;i++){const t=F(g(i));for(let y=t;y<110;y++){const d=y-t,b=F(d/11);let col;if(d%11<2)col='#b8dc70';else if(b%2===0)col=(F(i/3)+b)%2?'#8cc84e':'#7cbc44';else col=(i+y)%7===0?'#d8f4f8':'#9adcec';x.fillStyle=col;x.fillRect(i,y,1,1);}}
  for(let b=0;b<8;b++)for(let i=2;i<W;i+=5){const yy=F(g(i))+F(b*11)+5;if(b%2===0){rc(x,'#4f9a3a',i,yy,1,3);rc(x,'#6fba4a',i+1,yy+1,1,2);}}
  const by=F(g(360))+2;rc(x,'#8a5a32',350,by-6,2,8);rc(x,'#8a5a32',372,by-6,2,8);rc(x,'#e8d8a0',348,by-22,28,16);rc(x,'#c8b070',348,by-10,28,4);roofTri(x,'#d8b45a',362,by-22,40,14);rc(x,'#7a5a32',358,by-14,8,8);
  const sx=70,sy=F(g(sx))+2;rc(x,'#8a5a32',sx,sy-24,2,26);rc(x,'#8a5a32',sx-8,sy-18,18,2);rc(x,'#e0c060',sx-5,sy-30,12,4);roofTri(x,'#e0c060',sx+1,sy-26,18,6);rc(x,'#4a6aa8',sx-6,sy-16,5,8);rc(x,'#4a6aa8',sx+3,sy-16,5,8);}
 if(s===3){for(let k=0;k<ROOFS.length;k++){const r=ROOFS[k],t=r[2],w=r[1]-r[0];rc(x,'#7a3a2a',r[0],t,w,110-t);rc(x,'#b85a3a',r[0],t,w,3);for(let y=t+3;y<110;y+=6){for(let i=r[0]+((y/6)%2)*5;i<r[1];i+=10){rc(x,'#c8683e',i,y,9,5);rc(x,'#a8482e',i,y+4,9,1);rc(x,'#d88858',i,y,9,1);}}rc(x,'#4a2a22',r[0]+w-3,t,3,110-t);}
  const ch=[[40,46],[300,42],[430,48]];for(const[cx,ct]of ch){rc(x,'#a85a3a',cx,ct-14,9,14);rc(x,'#7a3a2a',cx,ct-14,9,2);rc(x,'#c8784a',cx+1,ct-12,2,10);A.push([cx+4,ct-16]);}
  rc(x,'#6a4a32',200,50-18,2,18);rc(x,'#6a4a32',250-12,50-18,2,18);A.push([0,0,'line',201,32,237,32]);rc(x,'#6a4a32',330,42-16,2,16);rc(x,'#6a4a32',366,42-16,2,16);A.push([0,0,'line',331,28,367,28]);}
 if(s===4){ground(x,g,['#ffffff','#e6f0fa','#c4d6ea']);for(let k=0;k<40;k++){const px=F(K.rnd()*W),py=F(g(px))+3+F(K.rnd()*50);rc(x,'#fff',px,py,2,1);rc(x,'#a8bcd8',px,py+1,2,1);}
  for(const px of[30,88,170,260,420,462])pine(x,px,F(g(px))+4,28+F(K.rnd()*10),'#2f7a52','#256242',1);
  for(const px of[120,300]){const py=F(g(px))+4;el(x,'#8a94a8',px,py,8,5);el(x,'#a8b2c4',px-2,py-2,5,3);rc(x,'#fff',px-5,py-6,8,2);}
  const by=F(g(380))+4;rc(x,'#9a6a42',366,by-20,28,20);rc(x,'#7a4a2a',366,by-8,28,2);rc(x,'#ffd890',372,by-16,6,6);rc(x,'#5a3a22',384,by-12,6,12);roofTri(x,'#e8f0fa',380,by-20,40,12);rc(x,'#8a5a3a',386,by-36,5,10);A.push([388,by-38]);}
 if(s===5){ground(x,g,['#dce8ff','#a4b8e8','#6e86c4']);for(let k=0;k<40;k++){const px=F(K.rnd()*W),py=F(g(px))+3+F(K.rnd()*50);rc(x,'#fff',px,py,2,1);rc(x,'#7088c8',px,py+1,2,1);}
  for(const px of[24,70,190,270,410,452])pine(x,px,F(g(px))+4,28+F(K.rnd()*10),'#1f4a5c','#163a4a',1);
  const by=F(g(352))+4;rc(x,'#6a4a3a',338,by-20,28,20);rc(x,'#4a3226',338,by-8,28,2);rc(x,'#ffd070',344,by-16,6,6);rc(x,'#ffd070',356,by-16,6,6);roofTri(x,'#dce8ff',352,by-20,40,12);rc(x,'#5a3a2a',358,by-36,5,10);A.push([360,by-38]);}
});}
const HGT=[x=>46+sin(x*.021)*7+sin(x*.057+1)*3,x=>48+sin(x*.03)*3,x=>44+sin(x*.02)*4,x=>{for(const r of ROOFS)if(x>=r[0]&&x<r[1])return r[2];return 50;},x=>50+sin(x*.02)*5+sin(x*.07)*2,x=>52+sin(x*.02)*4+sin(x*.06)*2];
const ROOFS=[[0,130,46],[134,250,50],[254,372,42],[376,480,48]];
function smoke(x,y,t,col){for(let k=0;k<6;k++){const ph=(t*.35+k/6)%1,px=x+sin(ph*6+k)*3+ph*10,py=y-ph*30,r=1+F(ph*3);C.globalAlpha=(1-ph)*.75;el(C,col||'#f0eeee',R(px),R(py),r,r);}C.globalAlpha=1;}
function liveDecor(s,ny,t){const A=ANCH[s];for(const a of A){if(a[2]==='line'){const px0=a[3],px1=a[5],py=ny+a[4];ln(C,'#e8dcc0',px0,py,px1,py,1);for(let k=0;k<3;k++){const cx=px0+6+k*11,sw=R(sin(t*3+k)*1.5);rc(C,['#e8543c','#fff','#4fa8e0'][k],cx+sw,py+1,7,9);}}else smoke(a[0],ny+a[1],t,s===5?'#c8d4f0':'#f4f0f0');}
 if(s===1){for(let xx=0;xx<W;xx+=2){const y=ny+HGT[1](xx)-1+R(sin(xx*.1+t*2)*1.4);rc(C,'#fff',xx,y,2,1);rc(C,'rgba(255,255,255,.45)',xx,y-2+R(sin(xx*.07-t)*1),2,1);}}
 if(s===2){for(let k=0;k<10;k++){if(sin(t*2.5+k*1.7)>.75)rc(C,'#fff',(k*47+13)%W,ny+HGT[2](0)+18+(k%4)*11,2,1);}}
 if(s===5){C.globalAlpha=.5+sin(t*7)*.1;rc(C,'#ffe090',344,ny+HGT[5](352)+4-16,6,6);rc(C,'#ffe090',356,ny+HGT[5](352)+4-16,6,6);C.globalAlpha=1;}}
function aurora(t,alt){const cols=['rgba(80,255,180,','rgba(120,200,255,','rgba(190,130,255,'];for(let b=0;b<3;b++){for(let xx=0;xx<W;xx+=3){const y=40+b*14+sin(xx*.012+t*.5+b*2)*16+sin(xx*.03-t*.7)*6-alt*.08;const hh=26+sin(xx*.05+t+b)*8;for(let k=0;k<5;k++){C.fillStyle=cols[b]+(.07+(k<2?k*.04:(4-k)*.03))+')';C.fillRect(xx,R(y+k*hh/5),3,R(hh/5)+1);}}}}
/* nuages, particules d'ambiance, oiseaux lointains */
const CLD=[],cloudImgs=[];for(let i=0;i<14;i++)CLD.push({x:Math.random()*(W+100)-50,y:Math.random()*H,z:.25+Math.random()*.6,t:i%3});
function cloudImg(s,t){const k=s*3+t;return cloudImgs[k]||(cloudImgs[k]=cloudSpr([72,50,100][t],[26,20,32][t],SKIES[s].cl[0],SKIES[s].cl[1],s*7+t+3));}
function drawClouds(s,dt,spd){for(const c of CLD){c.y+=spd*c.z*dt;c.x+=(6+c.z*10)*dt;if(c.y>H+30){c.y=-40;c.x=Math.random()*W;}if(c.x>W+60)c.x=-110;const im=cloudImg(s,c.t),k=.55+c.z*.7;C.globalAlpha=(s===5?.5:.4+c.z*.55);C.drawImage(im,R(c.x),R(c.y),R(im.width*k),R(im.height*k));}C.globalAlpha=1;}
const AMB=[];for(let i=0;i<34;i++)AMB.push({x:Math.random()*W,y:Math.random()*H,l:8+Math.random()*18,s:.6+Math.random()*.8,k:i%3,ph:Math.random()*6});
const PCOL=['#ffb4c8','#ffffff','#9ad060','#ffd89a','#ffffff','#ffffff'];
function drawAmb(s,dt,spd,gust){for(const a of AMB){a.x-=a.s*(50+gust*260)*dt;a.y+=(a.k?(18+spd*.25)*a.s:3)*dt+(a.k?sin(a.ph+K.t*2)*10*dt:0);if(a.x<-30){a.x=W+10;a.y=Math.random()*H;}if(a.y>H+5)a.y=-5;
  if(a.k===0){C.globalAlpha=.3+gust*.3;rc(C,'#fff',R(a.x),R(a.y),R(a.l*(1+gust*1.5)),1);C.globalAlpha=1;}else{rc(C,PCOL[s],R(a.x),R(a.y),2,s>=4?2:1);if(s<4)rc(C,PCOL[s],R(a.x)+1,R(a.y)+1,1,1);}}}
const FB=[];for(let i=0;i<5;i++)FB.push({x:Math.random()*W,y:30+Math.random()*90,s:.5+Math.random()*.6});
function drawFarBirds(dt,t,col){for(const b of FB){b.x-=b.s*22*dt;if(b.x<-10){b.x=W+10;b.y=30+Math.random()*90;}const w=(F(t*5+b.x*.05)%2)?2:0;C.fillStyle=col;C.fillRect(R(b.x),R(b.y)+w,2,1);C.fillRect(R(b.x)-2,R(b.y)+2-w,2,1);C.fillRect(R(b.x)+2,R(b.y)+2-w,2,1);}}
const CHX=150,GRX=108;
function groundY(s,alt,x){return H-110+alt+HGT[s](x);}
function drawBG(s,alt,dt,spd,gust,skipChars){C.drawImage(skyImg(s),0,0);if(s===5)aurora(K.t,alt);
 if(alt>0){const a=mn(.3,alt/9000);C.fillStyle='rgba(20,30,90,'+a+')';C.fillRect(0,0,W,H);}
 drawFarBirds(dt,K.t,s===5?'#8a98d0':'#6a7a8a');drawClouds(s,dt,spd*.5);
 const fy=H-120+alt*.4;if(fy<H)C.drawImage(farImg(s),0,R(fy));
 const ny=H-110+alt;if(ny<H){C.drawImage(nearImg(s),0,R(ny));liveDecor(s,ny,K.t);}}
function drawChars(s,alt,pull,talk){const gy=groundY(s,alt,CHX);if(gy<-30||gy>H+30)return;const bt=F(K.t*2)%2;
 draw(GRAND,GRX-7,R(groundY(s,alt,GRX))-18+(talk&&F(K.t*4)%2?-1:0));const gx=GRX+6,gyy=R(groundY(s,alt,GRX))-1;ln(C,'#8a5a32',gx+4,gyy-11,gx+5,gyy+1,1);ln(C,INK,gx+3,gyy-11,gx+3,gyy-10,2);
 draw(CHILD,CHX-6,R(gy)-17+bt*0);const hy=R(gy)-12-pull;ln(C,'#f2c79a',CHX+2,R(gy)-10,CHX+7,hy,1);rc(C,'#f2c79a',CHX+7,hy,2,2);return [CHX+8,hy];}
/* queue */
function tailStep(pts,ax,ay,n,dt,t,stab,wind){while(pts.length<n)pts.push({x:ax,y:ay+pts.length*9});pts.length=n;let px=ax,py=ay;
 for(let i=0;i<n;i++){const p=pts[i];p.y+=46*dt;p.x+=(sin(t*3+i*.7)*20*(1-stab)+wind)*dt;const dx=p.x-px,dy=p.y-py,d=hyp(dx,dy)||1;p.x=px+dx/d*9;p.y=py+dy/d*9;px=p.x;py=p.y;}}
function drawTail(pts,segs,ax,ay,alpha){let px=ax,py=ay;if(alpha!=null)C.globalAlpha=alpha;for(let i=0;i<pts.length;i++){ln(C,'#f4ead0',R(px),R(py),R(pts[i].x),R(pts[i].y),1);px=pts[i].x;py=pts[i].y;}
 for(let i=0;i<pts.length;i++){const p=pts[i],sg=segs[i];if(!sg)continue;const x=R(p.x),y=R(p.y);if(sg.l){rc(C,INK,x-6,y-7,13,15);rc(C,'#fff1d0',x-5,y-6,11,13);rc(C,'#e8cf9c',x-5,y+5,11,2);txt(sg.l,x,y-6,{align:'c',size:16,color:'#8a3a2a'});}else draw(bow(sg.c,0),x-5,y-4);}
 C.globalAlpha=1;}
function drawKite(spr,x,y,ang,sc){C.save();C.translate(R(x),R(y));C.rotate(ang);if(sc&&sc!==1)C.scale(sc,sc);C.drawImage(spr,-F(spr.width/2),-F(spr.height/2));C.restore();}
/* ---------- partie ---------- */
let G=null,STATE='title',scrT=0,TIPTXT=null,NOTE=null;
const A=K.sfx;
function go(s){STATE=s;scrT=0;}
function note(t){NOTE={t,l:2.6};}
function mult(g){g=g||G;return (1+g.tail.length*.04)*(S.gold>0?2:1);}
function comboMul(g){return mn(4,1+(g.combo-1)*.5);}
function startRun(mode,i){const tr=traits(S.kite),u=S.up,hpMax=3+(u[0]>=2?1:0)+(u[0]>=4?1:0);
 G={mode,i,sky:mode==='fest'?0:skyOf(i),t:0,alt:0,goal:mode==='fest'?1e12:goalM(i)*10,tLimit:150,score:0,hp:hpMax,hpMax,tr,tail:[],pts:[],tailMax:12+u[3]*2+tr.tail,
  kx:CHX+12,ky:205,kvx:0,kvy:0,ang:0,spin:0,inv:0,stun:0,sp:50,objs:[],dist:0,nextRow:120,nextLet:260,word:wordOf(i||0),wi:0,combo:0,cT:0,evT:14+Math.random()*6,ev:null,
  gust:0,gustT:0,gdir:1,gustF:0,banner:null,flash:0,shake:0,state:'fly',endT:0,intro:1.6,loops:0,dives:0,near:0,rib:0,starsC:0,lets:0,words:0,tricks:0,maxTail:0,lacc:0,la:null,dv:null,lastP:{x:-1,y:-1},useKey:0,
  rc:0,rcT:0,second:false,paused:false,inUp:0,curx:0,pull:0,sk:0,hint:(mode==='level'&&i<3)?6:0,chain:0,lightT:0,hurtT:0};
 for(let k=0;k<u[3]+1;k++)G.tail.push({c:RIB[k%8]});
 G.maxTail=G.tail.length;K.platform.gameplay(true);A.ambient(SKIES[G.sky].amb);go('play');G.banner={t:2.2,s:mode==='fest'?T('Festival du vent !','Wind festival!'):T('Ciel '+(i+1)+' : '+SKIES[G.sky].n[0],'Sky '+(i+1)+': '+SKIES[G.sky].n[1]),col:'#fff6e0'};}
function addTail(seg){const g=G;if(g.tail.length>=g.tailMax){let k=g.tail.findIndex(s=>!s.l);if(k<0)k=0;g.tail.splice(k,1);}g.tail.push(seg);g.maxTail=mx(g.maxTail,g.tail.length);}
function fl(str,x,y,col){const hw=F(K.textW(str,16)/2)+4;K.float(str,cl(x,hw,W-hw),y,col);}
function gain(base,x,y,col,noMul){const g=G,v=R(base*(noMul?1:mult()));g.score+=v;if(x!=null)fl('+'+v,x,y,col||'#fff6e0');return v;}
function banner(s,col,t){G.banner={t:t||1.6,s,col:col||'#fff6e0'};}
function trick(kind,x,y){const g=G;g.combo=g.cT>0?g.combo+1:1;g.cT=3.2;const base={loop:120,dive:150,near:40}[kind],v=R(base*comboMul(g)*g.tr.trick*mult());g.score+=v;g.tricks++;
 if(kind==='loop')g.loops++;else if(kind==='dive')g.dives++;else g.near++;
 const nm={loop:T('Boucle !','Loop!'),dive:T('Piqué !','Dive!'),near:T('Frôlé !','Close call!')}[kind];
 fl(nm+' +'+v,x,y-18,'#ffe36e');if(g.combo>1)fl('Combo x'+comboMul(g).toFixed(1),x,y-32,'#ff9a6a');
 K.burst(x,y,kind==='near'?6:14,{colors:['#ffe36e','#fff','#ff9ab0','#8fe8ff'],speed:70,life:.7,g:0});
 if(kind==='near')A.tone(900,.06,{vol:.08,type:'triangle'});else{A.whoosh();A.good();}}
function hurt(kind,o){const g=G;if(g.inv>0||g.state!=='fly')return;g.hp--;g.inv=1.4+g.tr.guard;g.shake=.35;g.combo=0;g.cT=0;g.hurtT=.4;
 if(kind==='storm'){g.stun=.5;g.tail.splice(-1,1);A.bad();A.thud();K.burst(g.kx,g.ky,14,{colors:['#fff','#ffe36e','#8a8aaa'],speed:90,life:.5,g:0});banner(T('Zap ! Un ruban en moins','Zap! One ribbon less'),'#ffcaa0',1.2);}
 else{g.tail.splice(-2,2);A.bad();K.burst(g.kx,g.ky,10,{colors:['#6a5a72','#fff','#f2a030'],speed:70,life:.6});banner(T('Les oiseaux grincheux volent la queue !','Grumpy birds steal your tail!'),'#ffcaa0',1.2);}
 if(g.hp<=0){g.state='fall';g.endT=0;g.kvy=-120;A.bad();K.platform.gameplay(false);}}
function spawnRow(){const g=G,d=g.mode==='fest'?mn(1,.25+g.t/150*.75):g.i/49,lk=S.up[4];
 const w=[['up',22],['rib',34],['storm',8+d*26],['bird',g.i>=2||g.mode==='fest'?4+d*22:0],['side',g.i>=3||g.mode==='fest'?7+d*7:0],['star',4+lk*1.6],['risk',8]];
 let tot=0;for(const a of w)tot+=a[1];let r=Math.random()*tot,k='rib';for(const a of w){r-=a[1];if(r<=0){k=a[0];break;}}
 const y=-40;
 if(k==='up'){const ww=44+F(Math.random()*24);g.objs.push({k:'up',x:50+Math.random()*(W-100),y:y-60,w:ww,h:130+F(Math.random()*40)});}
 else if(k==='rib'||k==='risk'){const n=3+F(Math.random()*3),x0=40+Math.random()*(W-80),sh=F(Math.random()*3),amp=30+Math.random()*30,c=RIB[F(Math.random()*8)];for(let j=0;j<n;j++){const px=sh===0?x0:sh===1?x0+sin(j*.9)*amp:x0+(j-n/2)*amp*.5;g.objs.push({k:'rib',x:cl(px,18,W-18),y:y-j*26,c,ph:Math.random()*6});}}
 else if(k==='storm'){const t=Math.random()<.5?0:1,x=40+Math.random()*(W-80);g.objs.push({k:'storm',x,y:y-20,t,w:STORM[t].width,h:STORM[t].height,vx:(Math.random()-.5)*34,fl:0,ph:Math.random()*6});
  if(d>.35&&Math.random()<.5){const x2=(x+W/2+Math.random()*60)%(W-60)+30;g.objs.push({k:'storm',x:x2,y:y-90,t:0,w:STORM[0].width,h:STORM[0].height,vx:(Math.random()-.5)*30,fl:0,ph:Math.random()*6});}
  if(Math.random()<.5)for(let j=0;j<3;j++)g.objs.push({k:'rib',x:cl(x+(Math.random()<.5?-1:1)*(70+j*8),18,W-18),y:y-j*20,c:RIB[5],ph:j});}
 else if(k==='bird'){const dir=Math.random()<.5?1:-1;g.objs.push({k:'bird',x:dir>0?-24:W+24,y:y-10,vx:dir*(42+d*50),vy:-g.sp*.55,ph:Math.random()*6});}
 else if(k==='side'){const dir=Math.random()<.5?1:-1,ww=200+F(Math.random()*120);g.objs.push({k:'side',x:ww/2+Math.random()*(W-ww),y:y-20,w:ww,h:36,dir});}
 else if(k==='star'){const n=Math.random()<.3?3:1,x=40+Math.random()*(W-80);for(let j=0;j<n;j++)g.objs.push({k:'star',x:x+(j-1)*28*(n>1),y:y-j*18,ph:j});}
}
function spawnLetter(){const g=G;if(g.objs.some(o=>o.k==='let'))return;g.objs.push({k:'let',x:40+Math.random()*(W-80),y:-30,l:g.word[g.wi],ph:Math.random()*6});}
function doEvent(){const g=G,easy=g.mode==='level'&&g.i<4;const L2=easy?['rain','gold','gust']:['rain','gold','gust','flock','storm','flock'];const k=L2[F(Math.random()*L2.length)];g.ev={k,t:0};
 if(k==='gust'){g.gdir=Math.random()<.5?-1:1;g.gustT=4;banner(T('Rafale ! Tiens bon','Gust! Hold on'),'#c8f0ff');A.noise(1.2,{f:700,vol:.12});}
 if(k==='rain'){banner(T('Pluie de rubans !','Ribbon shower!'),'#ffd0e8');for(let j=0;j<16;j++)g.objs.push({k:'rib',x:36+(j%8)*58,y:-20-F(j/8)*60-(j%8)*9,c:RIB[j%8],ph:j});A.good();}
 if(k==='gold'){banner(T('Grand courant doré !','Great golden stream!'),'#ffe36e');g.objs.push({k:'up',gold:1,x:80+Math.random()*(W-160),y:-170,w:110,h:300});A.good();}
 if(k==='flock'){banner(T('Oiseaux grincheux !','Grumpy birds!'),'#ffcaa0');for(let j=0;j<5;j++){const dir=j%2?1:-1;g.objs.push({k:'bird',x:dir>0?-30-j*10:W+30+j*10,y:-30-j*46,vx:dir*(55+g.i),vy:-g.sp*.5,ph:j});}A.tone(300,.3,{vol:.1,type:'sawtooth'});}
 if(k==='storm'){banner(T('Orage ! Fais le tour','Storm! Go around'),'#c8c8f0');const gap=60+Math.random()*(W-120);for(let j=0;j<4;j++){const x=j*130+Math.random()*30;if(ab(x-gap)<70)continue;g.objs.push({k:'storm',x,y:-30-(j%2)*50,t:j%2,w:STORM[j%2].width,h:STORM[j%2].height,vx:0,fl:0,ph:j});}g.lightT=5;A.noise(.8,{f:200,vol:.2,type:'lowpass'});}
}
function updPlay(dt){const g=G;if(!g||g.paused)return;
 if(K.keyPressed.Escape||K.keyPressed.KeyP){pauseRun(true);return;}
 g.t+=dt;if(S.gold>0&&g.state==='fly')S.gold=mx(0,S.gold-dt);
 if(g.banner){g.banner.t-=dt;if(g.banner.t<=0)g.banner=null;}
 if(g.hint>0)g.hint-=dt;g.shake=mx(0,g.shake-dt);g.flash=mx(0,g.flash-dt*2.2);g.inv=mx(0,g.inv-dt);g.hurtT=mx(0,g.hurtT-dt);g.spin=mx(0,g.spin-dt);g.cT=mx(0,g.cT-dt);if(g.cT<=0)g.combo=0;g.rcT=mx(0,g.rcT-dt);if(g.rcT<=0)g.chain=0;
 // cible
 const kxm=(K.keys.ArrowRight||K.keys.KeyD?1:0)-(K.keys.ArrowLeft||K.keys.KeyA?1:0),kym=(K.keys.ArrowDown||K.keys.KeyS?1:0)-(K.keys.ArrowUp||K.keys.KeyW?1:0);
 if(ab(K.ptr.x-g.lastP.x)+ab(K.ptr.y-g.lastP.y)>.5){g.lastP={x:K.ptr.x,y:K.ptr.y};g.useKey=0;}
 if(kxm||kym){g.useKey=1;g.ktx=cl((g.ktx==null?g.kx:g.ktx)+kxm*250*dt,16,W-16);g.kty=cl((g.kty==null?g.ky:g.kty)+kym*250*dt,44,222);}
 let tx,ty;if(g.useKey){tx=g.ktx;ty=g.kty;}else if(K.ptr.x<-50){tx=W/2;ty=150;}else{tx=cl(K.ptr.x,16,W-16);ty=cl(K.ptr.y,44,222);g.ktx=tx;g.kty=ty;}
 g.tx=tx;g.ty=ty;
 const stab=mn(.75,g.tail.length*.03+g.tr.stab);g.stab=stab;
 if(g.state==='fly'){
  if(g.intro>0){g.intro-=dt;}
  if(g.stun>0){g.stun-=dt;tx=g.kx+sin(g.t*40)*30;ty=g.ky+8;}
  const kf=34*g.tr.agile,kd=8.5;g.kvx+=((tx-g.kx)*kf-g.kvx*kd)*dt;g.kvy+=((ty-g.ky)*kf-g.kvy*kd)*dt;
  g.gustT=mx(0,g.gustT-dt);const gt=g.gustT>0?Math.sin(mn(1,(4-g.gustT)/.8)*PI/2)*mn(1,g.gustT/.6):0;g.gust+=(gt-g.gust)*mn(1,dt*4);g.gustF=g.gdir*g.gust*170;
  g.kvx+=(g.curx+g.gustF)*(1-stab*.8)*dt;g.curx=0;
  g.kvx+=sin(g.t*1.7+1)*8*(1-stab)*dt*10;
  g.kx=cl(g.kx+g.kvx*dt,14,W-14);g.ky=cl(g.ky+g.kvy*dt,34,232);if(g.kx<=14||g.kx>=W-14)g.kvx*=-.3;
  const sp=hyp(g.kvx,g.kvy);
  if(sp>80){const a=atan2(g.kvy,g.kvx);if(g.la!=null){let da=a-g.la;if(da>PI)da-=TAU;if(da<-PI)da+=TAU;g.lacc+=da;}g.la=a;}else{g.la=null;g.lacc*=mx(0,1-2*dt);}
  g.lacc*=1-.35*dt;if(ab(g.lacc)>TAU*.88&&g.intro<=0){trick('loop',g.kx,g.ky);g.lacc=0;g.spin=.55;}
  if(!g.dv&&g.kvy>210)g.dv={y0:g.ky,low:g.ky,t:0};
  if(g.dv){g.dv.t+=dt;g.dv.low=mx(g.dv.low,g.ky);if(g.kvy<-100&&g.dv.low-g.dv.y0>=55){trick('dive',g.kx,g.ky);g.dv=null;}else if(g.dv.t>1.7)g.dv=null;}
  // vitesse du monde
  let base=g.mode==='fest'?70+mn(70,g.t*.5):baseSp(g.i);base*=(1+.03*S.up[2])*g.tr.lift;if(g.intro>0)base*=.7;
  const up=g.inUp;g.sp+=(base*(up===2?2.1:up?1.7:1)-g.sp)*mn(1,dt*3);g.inUp=0;
  g.alt+=g.sp*dt;g.dist+=g.sp*dt;
  gain((4+g.tail.length*1.2)*dt*(g.inUp?1:1),null,null,null);
  if(g.intro<=0){while(g.dist>=g.nextRow){const d=g.mode==='fest'?mn(1,.25+g.t/150*.75):g.i/49;g.nextRow+=170-d*70+Math.random()*30;spawnRow();}
   if(g.dist>=g.nextLet){g.nextLet+=520-(g.i/49)*120;spawnLetter();}
   g.evT-=dt;if(g.evT<=0&&g.alt<g.goal-260){g.evT=22+Math.random()*8;doEvent();}}
  if(g.lightT>0){g.lightT-=dt;if(Math.random()<dt*.9){g.flash=1;A.noise(.9,{f:160,vol:.2,type:'lowpass'});for(const o of g.objs)if(o.k==='storm'&&Math.random()<.5)o.fl=.35;}}
  collide(dt);
  if(g.mode==='level'&&g.alt>=g.goal)endFly(true);
  if(g.mode==='fest'&&g.t>=g.tLimit)endFly(true);
  if(g.mode==='fest'){const sk=F(g.t/25)%6;if(sk!==g.sky){g.sky=sk;g.flash=1;A.ambient(SKIES[sk].amb);banner(T('Ciel : ','Sky: ')+SKIES[sk].n[K.lang==='fr'?0:1],'#fff6e0',1.4);}}
 }else if(g.state==='win'){g.endT+=dt;g.ky-=dt*(30+g.endT*40);g.kx+=(W/2-g.kx)*dt;g.kvx=g.kvy=0;g.sp+=(120-g.sp)*dt;g.alt+=g.sp*dt;if(Math.random()<dt*14)K.burst(Math.random()*W,Math.random()*120,8,{colors:RIB,speed:60,life:1,g:60});
  for(const o of g.objs)o.y+=g.sp*dt;if(g.endT>2.2)finishRun(true);}
 else if(g.state==='fall'){g.endT+=dt;g.kvy+=420*dt;g.ky+=g.kvy*dt;g.kx+=sin(g.t*8)*40*dt;g.spin=1;g.alt+=g.sp*.2*dt;if(g.endT>1.3)finishRun(false);}
 for(let i=g.objs.length-1;i>=0;i--){const o=g.objs[i];o.y+=(g.state==='fly'?g.sp:g.sp*.3)*dt+(o.vy||0)*dt;o.x+=(o.vx||0)*dt;if(o.fl>0)o.fl-=dt;if(o.y>H+170||o.x<-90||o.x>W+90)g.objs.splice(i,1);}
 // queue
 const ox=sin(g.t*2.4)*5*(1-stab)*.5,oy=cos(g.t*1.9)*3*(1-stab);g.ox=ox;g.oy=oy;
 const ta=cl(g.kvx*.0035,-.5,.5)+sin(g.t*2.7)*.09*(1-stab);g.ang+=(ta-g.ang)*mn(1,dt*8);
 const ax=g.kx+ox-sin(g.ang)*15,ay=g.ky+oy+cos(g.ang)*15;tailStep(g.pts,ax,ay,g.tail.length,dt,g.t,stab,g.gustF*.35+g.kvx*-.1);
 g.pull=sin(g.t*3)*1.5+cl(-g.kvy*.02,-3,3);
}
function collide(dt){const g=G,kx=g.kx+(g.ox||0),ky=g.ky+(g.oy||0),kr=Math.max(4,9-g.tr.small),mag=28+S.up[1]*6+g.tr.mag;
 for(let i=g.objs.length-1;i>=0;i--){const o=g.objs[i];
  if(o.k==='up'){if(ab(kx-o.x)<o.w/2&&ab(ky-o.y)<o.h/2){g.inUp=mx(g.inUp,o.gold?2:1);if(F(g.t*8)!==F((g.t-dt)*8))gain(o.gold?5:2,null,null);}}
  else if(o.k==='side'){if(ab(kx-o.x)<o.w/2&&ab(ky-o.y)<o.h/2)g.curx+=o.dir*330;}
  else if(o.k==='storm'){const rx=o.w*.42+kr,ry=o.h*.38+kr,d=sqrt(((kx-o.x)/rx)**2+((ky-o.y)/ry)**2);
   if(d<1){if(!o.hit){o.hit=1;o.ring=0;hurt('storm',o);}}else if(d<1.4&&!o.hit&&!o.nm)o.ring=1;else if(o.ring&&!o.hit&&!o.nm&&d>=1.4){o.nm=1;o.ring=0;if(g.state==='fly')trick('near',kx,ky);}}
  else if(o.k==='bird'){const d=hyp(kx-o.x,ky-o.y)/(11+kr);if(d<1){if(!o.hit){o.hit=1;hurt('bird',o);}}else if(d<1.7&&!o.hit&&!o.nm)o.ring=1;else if(o.ring&&!o.hit&&!o.nm&&d>=1.7){o.nm=1;o.ring=0;if(g.state==='fly')trick('near',kx,ky);}}
  else{const dx=kx-o.x,dy=ky-o.y,d=hyp(dx,dy);
   if(d<mag+10&&d>0&&g.state==='fly'){const f=mn(1,dt*(o.k==='rib'?5:4)*(1+(mag-28)/40));o.x+=dx*f*(d<mag?1:.3);o.y+=dy*f*(d<mag?1:.3);}
   if(d<kr+9&&g.state==='fly'){g.objs.splice(i,1);
    if(o.k==='rib'){g.rib++;addTail({c:o.c});gain(25,o.x,o.y-8,'#fff6e0');g.chain=mn(9,g.chain+1);g.rcT=1.4;A.tone(520*Math.pow(1.07,g.chain),.09,{vol:.09,type:'triangle'});K.burst(o.x,o.y,6,{colors:[o.c,'#fff'],speed:40,life:.5,g:0});}
    else if(o.k==='star'){g.starsC++;const v=R(100*g.tr.star);g.score+=R(v*mult());fl('+'+R(v*mult()),o.x,o.y-8,'#ffe36e');A.coin();K.burst(o.x,o.y,12,{colors:['#ffe36e','#fff','#f2b630'],speed:70,life:.7,g:20});}
    else if(o.k==='let'){g.lets++;g.wi++;addTail({c:'#fff1d0',l:o.l});gain(60,o.x,o.y-8,'#fff6e0');A.tone(780,.1,{vol:.1,type:'triangle'});A.tone(1170,.12,{vol:.1,type:'triangle',delay:.07});K.burst(o.x,o.y,8,{colors:['#fff1d0','#ffe36e'],speed:50,life:.5,g:0});
     if(g.wi>=g.word.length){g.words++;g.wi=0;gain(500,kx,ky-24,'#ffe36e');banner(T('Mot complet : ','Word complete: ')+g.word+' !','#ffe36e',2);A.good();for(let j=0;j<3;j++)addTail({c:RIB[(j*3)%8]});K.burst(kx,ky,24,{colors:RIB,speed:90,life:1,g:30});}}}}
 }}
function endFly(win){const g=G;g.state='win';g.endT=0;K.platform.gameplay(false);A.good();banner(g.mode==='fest'?T('Fin du festival !','Festival over!'):T('Sommet atteint !','Summit reached!'),'#ffe36e',2.2);K.burst(W/2,100,40,{colors:RIB,speed:110,life:1.2,g:50});}
function pauseRun(p){if(!G||STATE!=='play'||G.state!=='fly')return;if(p&&!G.paused){G.paused=true;K.platform.gameplay(false);}else if(!p&&G.paused){G.paused=false;K.platform.gameplay(true);}}
K.onPause=p=>{if(p)pauseRun(true);};
function finishRun(win){const g=G,u=S.up;K.platform.gameplay(false);g.fin=1;g.sd={loops:g.loops,dives:g.dives,near:g.near,rib:g.rib,starsC:g.starsC,lets:g.lets,words:g.words};g.sd={loops:g.loops,dives:g.dives,near:g.near,rib:g.rib,starsC:g.starsC,lets:g.lets,words:g.words};
 const st=S.stat;st.loops+=g.loops;st.dives+=g.dives;st.near+=g.near;st.ribbons+=g.rib;st.stars+=g.starsC;st.letters+=g.lets;st.words+=g.words;st.maxTail=mx(st.maxTail,g.maxTail);st.runs++;
 const plf=g.tr.plume*(1+.05*u[4]),res={win,score:R(g.score),alt:R(g.alt/10),stars:0,pl:0,best:false,first:false};
 if(g.mode==='level'){if(win){res.stars=1+(g.score>=star2(g.i)?1:0)+(g.score>=star3(g.i)?1:0);res.first=S.st[g.i]===0;res.best=g.score>S.best[g.i];S.st[g.i]=mx(S.st[g.i],res.stars);S.best[g.i]=mx(S.best[g.i],res.score);
   res.pl=R((F(g.score/160)+res.stars*4+g.starsC*2+(res.first?8:0))*plf);}else res.pl=R(F(g.score/400)*plf);}
 else{res.pl=R(g.score/120*plf);st.fscore=mx(st.fscore,res.score);const fb=S.fest;const put=(arr,v)=>{arr.push(v);arr.sort((a,b)=>b-a);arr.length=mn(arr.length,5);};put(fb.score,res.score);put(fb.alt,res.alt);put(fb.acro,g.tricks);res.tricks=g.tricks;res.stars=0;}
 S.plumes+=res.pl;g.res=res;saveNow();K.platform.score(res.score);go(win?'result':'fail');if(win)A.good();}
/* ---------- rendu de la partie ---------- */
function drawUp(o,t){const gold=o.gold,col=gold?'#ffe36e':'#9ef07a',lt=gold?'#fff6b0':'#e0ffd0',x0=R(o.x-o.w/2),y0=R(o.y-o.h/2);
 C.globalAlpha=gold?.22:.16;rc(C,col,x0,y0,o.w,o.h);C.globalAlpha=.55;for(let yy=0;yy<o.h;yy+=8){const k=((yy+F(t*40))%o.h);rc(C,lt,x0,y0+o.h-1-k,1,3);rc(C,lt,x0+o.w-1,y0+o.h-1-k,1,3);}
 const cols=o.w>70?3:2;for(let c=0;c<cols;c++){const cx=R(o.x-o.w/2+o.w*(c+.5)/cols);for(let k=0;k<o.h/34+1;k++){const ph=(t*70+k*34)%o.h,y=R(o.y+o.h/2-ph);C.globalAlpha=sin(PI*ph/o.h)*.95;ln(C,lt,cx-7,y+5,cx,y,2);ln(C,lt,cx,y,cx+7,y+5,2);ln(C,col,cx-7,y+8,cx,y+3,1);ln(C,col,cx,y+3,cx+7,y+8,1);}}C.globalAlpha=1;}
function drawSide(o,t){const x0=R(o.x-o.w/2),y0=R(o.y-o.h/2);C.globalAlpha=.15;rc(C,'#8fe8ff',x0,y0,o.w,o.h);C.globalAlpha=1;
 for(let k=0;k<o.w/34+1;k++){const ph=(t*90+k*34)%o.w,x=R(o.dir>0?x0+ph:x0+o.w-ph);C.globalAlpha=sin(PI*ph/o.w);const cy=R(o.y);ln(C,'#d8f8ff',x-5*o.dir,cy-7,x+2*o.dir,cy,2);ln(C,'#d8f8ff',x+2*o.dir,cy,x-5*o.dir,cy+7,2);ln(C,'#d8f8ff',x-12*o.dir,cy-3,x-12*o.dir,cy+3,1);}C.globalAlpha=1;rc(C,'#8fe8ff',x0,y0,o.w,1);rc(C,'#8fe8ff',x0,y0+o.h-1,o.w,1);}
function drawStorm(o,t){const im=STORM[o.t],bx=R(o.x-o.w/2),by=R(o.y-o.h/2+sin(t*1.5+o.ph)*2);draw(im,bx,by);const ex=R(o.x);
 for(const s of[-1,1]){rc(C,'#fff',ex+s*9-2,by+o.h/2-4,5,5);rc(C,INK,ex+s*9-1+(o.vx>0?1:0),by+o.h/2-2,2,3);ln(C,INK,ex+s*9-2*s*(-1)-3*s,by+o.h/2-7,ex+s*9+2*s*(-1)+1*s,by+o.h/2-5,1);}
 if(o.fl>0){C.globalAlpha=.5;rc(C,'#fff',bx,by,o.w,o.h);C.globalAlpha=1;let px=ex,py=by+o.h-6;for(let k=0;k<5;k++){const nx=px+(k%2?-8:8)+((k*7)%5),ny=py+9;ln(C,'#fff6a0',px,py,nx,ny,2);px=nx;py=ny;}}}
function renderPlay(){const g=G,dt=g.paused?0:K.dt,t=g.t;C.save();if(g.shake>0)C.translate(R((Math.random()-.5)*6*g.shake/.35),R((Math.random()-.5)*6*g.shake/.35));
 drawBG(g.sky,g.alt,dt,g.sp,g.gust);const hand=drawChars(g.sky,g.alt,g.pull,false);
 for(const o of g.objs){if(o.k==='up')drawUp(o,t);else if(o.k==='side')drawSide(o,t);}
 const kx=g.kx+(g.ox||0),ky=g.ky+(g.oy||0);
 // ficelle
 const gy=groundY(g.sky,g.alt,CHX);let hx=CHX+8,hy=hand?hand[1]:mn(gy-12,H+34);if(!hand){hy=mn(gy-12,H+34);}
 const bx=kx-sin(g.ang)*8,by=ky+cos(g.ang)*8,cx=(hx+bx)/2+g.gustF*.08,cy=(hy+by)/2+16+ (hand?0:0);
 C.fillStyle='rgba(255,248,224,.9)';for(let k=0;k<=36;k++){const u=k/36,px=(1-u)*(1-u)*hx+2*u*(1-u)*cx+u*u*bx,py=(1-u)*(1-u)*hy+2*u*(1-u)*cy+u*u*by;C.fillRect(R(px),R(py),1,1);}
 for(const o of g.objs){if(o.k==='storm')drawStorm(o,t);else if(o.k==='bird'){const fr=F((t+o.ph)*8)%2;draw((o.vx>0?BIRDF:BIRD)[fr],R(o.x)-12,R(o.y)-9);}
  else if(o.k==='rib'){const bb=R(sin(t*3+o.ph)*2);draw(bow(o.c,1),R(o.x)-8,R(o.y)-6+bb);if(sin(t*6+o.ph*3)>.8){rc(C,'#fff',R(o.x)+5,R(o.y)-6+bb,1,3);rc(C,'#fff',R(o.x)+4,R(o.y)-5+bb,3,1);}}
  else if(o.k==='star'){const bb=R(sin(t*3+o.ph)*2);draw(STAR.m,R(o.x)-9,R(o.y)-9+bb);if(sin(t*5+o.ph)>.6){rc(C,'#fff',R(o.x)-8,R(o.y)-6+bb,3,1);rc(C,'#fff',R(o.x)-7,R(o.y)-7+bb,1,3);}}
  else if(o.k==='let'){const bb=R(sin(t*3+o.ph)*2);rc(C,INK,R(o.x)-8,R(o.y)-10+bb,17,21);rc(C,'#fff1d0',R(o.x)-7,R(o.y)-9+bb,15,19);rc(C,'#e8cf9c',R(o.x)-7,R(o.y)+7+bb,15,2);txt(o.l,R(o.x),R(o.y)-8+bb,{align:'c',size:16,color:'#8a3a2a'});}}
 if(g.state!=='win'||g.endT<1.6){drawTail(g.pts,g.tail,kx-sin(g.ang)*15,ky+cos(g.ang)*15,g.inv>0&&F(t*20)%2?.5:null);
  if(S.gold>0&&Math.random()<.5)K.burst(kx,ky+6,1,{colors:['#ffe36e','#fff6b0'],speed:12,life:.5,g:0});
  const spr=kiteSpr(S.kite);if(!(g.inv>0&&g.state==='fly'&&F(t*20)%2))drawKite(spr,kx,ky,g.ang+g.spin/.55*TAU*(g.spin>0?1:0)*(g.state==='fall'?0:1)+(g.state==='fall'?g.endT*9:0));}
 drawAmb(g.sky,dt,g.sp,g.gust);
 if(g.flash>0){C.globalAlpha=mn(.7,g.flash*.7);rc(C,'#fff',0,0,W,H);C.globalAlpha=1;}
 if(g.hurtT>0){C.globalAlpha=g.hurtT*.6;rc(C,'#d9573f',0,0,W,H);C.globalAlpha=1;}
 C.restore();hud(g);}
function hud(g){const gold=S.gold>0;
 for(let k=0;k<g.hpMax;k++)draw(k<g.hp?IC.heart:IC.heartE,5+k*13,5);
 draw(bow(RIB[1],0),6,22);otxt(T('Queue ','Tail ')+g.tail.length+'/'+g.tailMax,20,18,{size:16});
 otxt('x'+mult(g).toFixed(1),6,32,{size:16,color:gold?'#ffe36e':'#fff6e0'});
 otxt(String(R(g.score)),W/2,4,{size:16,align:'c'});
 if(g.cT>0&&g.combo>1)otxt('Combo x'+comboMul(g).toFixed(1),W/2,18,{size:16,align:'c',color:'#ff9a6a'});
 if(gold){const s=F(S.gold);const tx=T('Vent doré','Gold wind')+' '+F(s/60)+':'+('0'+s%60).slice(-2),gw=K.textW(tx,16)+10;rc(C,INK,5,46,gw,15);rc(C,'#f2b630',6,47,gw-2,13);txt(tx,5+F(gw/2),46,{size:16,align:'c',color:INK});}
 // barre d'altitude / temps
 const fr=g.mode==='fest'?g.t/g.tLimit:g.alt/g.goal;rc(C,INK,W-17,38,12,164);rc(C,'#5a4a3a',W-16,39,10,162);const hh=F(160*cl(fr,0,1));rc(C,'#8fe86a',W-15,200-hh,8,hh);rc(C,'#d8ffc0',W-15,200-hh,8,1);
 for(let k=1;k<4;k++)rc(C,INK,W-16,38+k*40,10,1);draw(IC.wind,W-20,22+0,{alpha:0});rc(C,'#fff',W-19,200-hh-1,16,2);
 otxt(g.mode==='fest'?F(mx(0,g.tLimit-g.t))+' s':R(g.alt/10)+' m',W-10,204,{size:16,align:'r'});
 if(g.mode==='level'){const w=g.word;const x0=F(W/2-w.length*9);for(let k=0;k<w.length;k++){const on=k<g.wi;rc(C,INK,x0+k*18,H-24,17,20);rc(C,on?'#fff1d0':'rgba(120,80,50,.75)',x0+k*18+1,H-23,15,18);txt(w[k],x0+k*18+8,H-22,{size:16,align:'c',color:on?'#8a3a2a':'#e8d8b8'});}}
 if(K.button('pause','II',W-30,4,26,18,{color:P.woodL,dark:P.woodD}))pauseRun(true);K.muteButton(W-58,4);
 if(g.banner){const b=g.banner,a=mn(1,b.t*3),yy=62+R((1-mn(1,(2.2-b.t)*6))*-8);K.textLines(b.s,440,32).forEach((l,k)=>otxt(l,W/2,yy+k*28,{size:32,align:'c',color:b.col,alpha:a}));}
 if(g.hint>0&&g.t<5){const h1=T('Guide le cerf-volant avec la souris ou le doigt.','Steer the kite with the mouse or your finger.'),h2=T('Ramasse les rubans, évite les nuages sombres !','Collect ribbons, avoid dark clouds!'),hw=Math.min(440,Math.max(K.textW(h1),K.textW(h2))+24),hl1=K.textLines(h1,hw-20,16),hl2=K.textLines(h2,hw-20,16),hh0=(hl1.length+hl2.length)*14+12;K.panel(W/2-hw/2,96,hw,hh0);hl1.forEach((l,k)=>txt(l,W/2,103+k*14,{size:16,align:'c',color:'#5e3a26'}));hl2.forEach((l,k)=>txt(l,W/2,103+(hl1.length+k)*14,{size:16,align:'c',color:'#8a3a2a'}));}
 if(g.state==='fly'&&!g.paused){C.globalAlpha=.55;rc(C,'#fff',R(g.tx)-1,R(g.ty)-4,2,9);rc(C,'#fff',R(g.tx)-4,R(g.ty)-1,9,2);C.globalAlpha=1;}
 if(g.paused){C.fillStyle='rgba(30,20,20,.5)';C.fillRect(0,0,W,H);K.panel(W/2-100,70,200,130);txt(T('Pause','Pause'),W/2,80,{size:32,align:'c',color:'#8a3a2a'});
  if(K.button('resume',T('Reprendre','Resume'),W/2-70,120,140,28))pauseRun(false);
  if(K.button('quit',T('Quitter le vol','Leave flight'),W/2-70,154,140,28,{color:P.red,dark:'#8a2a22'})){const G0=G;G.paused=false;G=null;A.ambient('birds');go(G0.mode==='fest'?'fest':'map');}}}
/* ---------- aides d'interface ---------- */
const BG={color:'#f2b630',dark:'#b8801a'},BW={color:P.woodL,dark:P.woodD},BR={color:P.red,dark:'#8a2a22'},BB={color:P.blue,dark:'#2f6a8a'};
function clickIn(x,y,w,h){if(K.ptr.clicked&&K.hit(K.ptr.x,K.ptr.y,x,y,w,h)){K.ptr.clicked=false;A.click();return true;}return false;}
function tip(s,x,y,w,h){if(K.hit(K.ptr.x,K.ptr.y,x,y,w,h))TIPTXT=s;}
function frame(x,y,w,h,t){K.panel(x,y,w,h);if(t)txt(t,x+w/2,y+6,{size:16,align:'c',color:'#8a3a2a'});}
function bar(x,y,w,h,f,c1,c2){rc(C,INK,x,y,w,h);rc(C,'#6a5a4a',x+1,y+1,w-2,h-2);const ww=F((w-2)*cl(f,0,1));rc(C,c1,x+1,y+1,ww,h-2);rc(C,c2,x+1,y+1,ww,1);}
function plumeChip(x,y,right){const w=mx(56,K.textW(String(S.plumes),16)+24);if(right)x=right-w;rc(C,INK,x,y,w,18);rc(C,'#5a4a3a',x+1,y+1,w-2,16);draw(IC.plume,x+3,y+3);txt(String(S.plumes),x+16,y+2,{size:16,color:'#fff6e0'});}
function drawStars(x,y,n,big,t){for(let k=0;k<3;k++){const im=k<n?(big?STAR.b:STAR.s):STAR.g;draw(im,x+k*(big?20:12),y+(k===1&&big?-3:0));}}
function today(){return new Date().toISOString().slice(0,10);}
function giftReady(){return S.gift!==today();}
function claimGift(){S.gift=today();S.plumes+=15;fl('+15',W/2,H/2,'#7fd8e8');K.burst(W/2,H/2,20,{colors:['#7fd8e8','#fff','#ffe36e'],speed:80,life:1,g:30});A.good();saveNow();}
function goldAd(x,y,w,h){if(S.gold>0){frame(x,y,w,h);txt(T('Vent doré : ','Gold wind: ')+F(S.gold/60)+':'+('0'+F(S.gold%60)).slice(-2),x+w/2,y+(h-16)/2,{size:16,align:'c',color:'#b8801a'});return;}
 const gl=T('Pub : vent doré x2','Ad: gold wind x2'),gl2=K.textW(gl,16)<=w-14?gl:T('Pub : vent x2','Ad: wind x2');
 if(K.button('goldad',gl2,x,y,w,h,Object.assign({size:16},BG))){K.ads.rewarded('golden_wind').then(ok=>{if(ok){S.gold=180;note(T('Vent doré : points x2 pendant 3 minutes de vol !','Gold wind: points x2 for 3 minutes of flight!'));A.good();saveNow();}});}
 tip(T('Regarde une pub : tous tes points sont doublés pendant 3 minutes de vol.','Watch an ad: all your points are doubled for 3 minutes of flight.'),x,y,w,h);}
function drawTip(){if(!TIPTXT)return;const s=TIPTXT;TIPTXT=null;const w=170,L2=K.textLines(s,w-12,16),h=L2.length*13+10;let x=cl(K.ptr.x+10,4,W-w-4),y=K.ptr.y+14;if(y+h>H-4)y=K.ptr.y-h-8;K.panel(x,y,w,h);L2.forEach((l,i)=>txt(l,x+6,y+6+i*13,{size:16,color:'#5e3a26'}));}
function drawNote(dt){if(!NOTE)return;NOTE.l-=dt;if(NOTE.l<=0){NOTE=null;return;}const w=300,L2=K.textLines(NOTE.t,w-16,16),h=L2.length*13+12;K.panel(W/2-w/2,H-h-8-(NOTE.l<.4?(.4-NOTE.l)*40:0),w,h);L2.forEach((l,i)=>txt(l,W/2,H-h-8+6+i*13,{size:16,align:'c',color:'#5e3a26'}));}
/* cerf-volant de menu avec queue */
const DM={pts:[],a:0};
function menuKite(x,y,ox,oy,n,sc){const m=S.kite;const ang=cl((x-DM.lx||0)*.2,-.4,.4)||0;DM.lx=x;const ax=x-sin(ang)*15,ay=y+cos(ang)*15;
 tailStep(DM.pts,ax,ay,n,K.dt,K.t,.3,-10);const segs=[];for(let k=0;k<n;k++)segs.push({c:RIB[k%8]});drawTail(DM.pts,segs,ax,ay);drawKite(kiteSpr(m),x,y,ang+sin(K.t*2)*.08,sc);}
function stringTo(hand,x,y){const hx=hand[0],hy=hand[1],cx=(hx+x)/2,cy=(hy+y)/2+14;C.fillStyle='rgba(255,248,224,.9)';for(let k=0;k<=32;k++){const u=k/32,px=(1-u)*(1-u)*hx+2*u*(1-u)*cx+u*u*x,py=(1-u)*(1-u)*hy+2*u*(1-u)*cy+u*u*(y+8);C.fillRect(R(px),R(py),1,1);}}
function bubble(x,y,w,s,tx,ty,typed){const L2=K.textLines(s,w-14,16),h=L2.length*14+12;K.panel(x,y,w,h);let n=typed?F(scrT*40):9999;L2.forEach((l,i)=>{const sh=l.slice(0,mx(0,n));n-=l.length;txt(sh,x+7,y+7+i*14,{size:16,color:'#5e3a26'});});
 rc(C,INK,tx-4,y+h-1,9,3);rc(C,P.cream,tx-3,y+h-2,7,3);rc(C,INK,tx-2,y+h+2,5,1);rc(C,INK,tx-1,y+h+3,3,1);return h;}
/* ---------- écran titre ---------- */
let confirmReset=false;
function renderTitle(){drawBG(0,0,K.dt,16,.05);const hand=drawChars(0,0,0,false);
 const kx=200+cos(K.t*.6)*80+sin(K.t*1.7)*14,ky=112+sin(K.t*.9)*26;if(hand)stringTo(hand,kx,ky);menuKite(kx,ky,0,0,10,1);
 drawAmb(0,K.dt,10,.05);
 K.panel(92,6,296,68);draw(kiteSpr(0,{c:['#e8543c','#f5c542','#fff3dc'],p:2}),100,22);draw(kiteSpr(9,{c:['#4fb8c9','#f5c542','#fff3dc'],p:3}),346,22);
 txt('Le Cerf-Volant',240,10,{size:32,align:'c',color:'#8a3a2a',shadow:'#e8cf9c'});txt('des Collines',240,38,{size:32,align:'c',color:'#3f7a35',shadow:'#e8cf9c'});
 const X=312,Wd=162;let y=90;
 if(K.button('play',T('Jouer','Play'),X,y,Wd,36,{size:32}))go('map');y+=42;
 if(K.button('shop',T('Atelier','Workshop'),X,y,Wd,24,BW))go('shop');y+=28;
 if(K.button('fest',T('Festival du vent','Wind festival'),X,y,Wd,24,BB))go('fest');y+=28;
 const nc=CHAL.filter((c,i)=>!S.cl.includes(i)&&c.g()>=c.m).length;
 if(K.button('chal',T('Défis','Challenges'),X,y,Wd,24,BW))go('chal');if(nc){rc(C,INK,X+Wd-14,y-4,16,16);rc(C,'#e8453c',X+Wd-13,y-3,14,14);txt(String(nc),X+Wd-6,y-3,{size:16,align:'c'});}y+=28;
 if(giftReady()){if(K.button('gift',T('Cadeau du jour','Daily gift'),X,y,Wd,24,BG))claimGift();draw(IC.gift,X-14,y+6);}else goldAd(X,y,Wd,24);y+=28;
 if(giftReady())goldAd(X,y,Wd,24);
 plumeChip(6,6);K.muteButton(W-32,4);
 if(K.button('reset',T('Effacer','Erase'),6,H-26,66,20,{color:'#a89a86',dark:'#6a5a4a'}))confirmReset=true;
 if(confirmReset){C.fillStyle='rgba(30,20,20,.6)';C.fillRect(0,0,W,H);K.panel(110,80,260,100);txt(T('Effacer toute la progression ?','Erase all progress?'),240,92,{size:16,align:'c',color:'#8a3a2a'});txt(T('Cette action est définitive.','This cannot be undone.'),240,108,{size:16,align:'c',color:'#5e3a26'});
  if(K.button('rno',T('Non','No'),126,138,100,28))confirmReset=false;
  if(K.button('ryes',T('Oui, effacer','Yes, erase'),254,138,100,28,BR)){try{localStorage.removeItem('pk_cerf-volant');}catch(e){}S=defS();K.save(S);for(const k in kcache)delete kcache[k];confirmReset=false;note(T('Sauvegarde effacée.','Save erased.'));}}}
/* ---------- carte des ciels ---------- */
let MAPS=0,SELL=0;
function unlocked(i){return i===0||S.st[i-1]>0||DEMO&&i<40;}
function renderMap(){const s=MAPS,[a,b]=skyRange(s);drawBG(s,0,K.dt,12,.05);const hand=drawChars(s,0,0,true);drawAmb(s,K.dt,10,.05);
 frame(4,2,W-8,50);txt(T('Choisis ton ciel','Choose your sky'),10,6,{size:16,color:'#8a3a2a'});plumeChip(0,4,W-10);
 const skn=SKIES.map(q=>q.n[K.lang==='fr'?0:1]),skw=skn.map(q=>K.textW(q,16)),skp=Math.min(26,Math.floor((W-24-2*5-skw.reduce((a,b)=>a+b,0))/6));let skx=8;
 for(let k=0;k<6;k++){const r=skyRange(k),ok=unlocked(r[0]),skW=skw[k]+skp,skX=skx;skx+=skW+2;if(K.button('sk'+k,skn[k],skX,27,skW,22,{size:16,disabled:!ok,color:k===s?P.gold:P.green,dark:k===s?'#b8801a':P.greenD})){MAPS=k;A.pop();}}
 if(K.button('back',T('Retour','Back'),6,H-28,64,22,BW))go('title');
 // grille
 const n=b-a+1,gx=156,gy=62;K.panel(gx-6,gy-6,326,146);
 for(let k=0;k<n;k++){const i=a+k,cx=gx+(k%5)*64,cy=gy+F(k/5)*68,ok=unlocked(i),st=S.st[i];
  if(K.button('lv'+i,'',cx,cy,60,62,{disabled:!ok,color:st>=3?P.gold:P.green,dark:st>=3?'#b8801a':P.greenD})&&ok){SELL=i;go('brief');A.pop();}
  txt(String(i+1),cx+30,cy+5,{size:16,align:'c',color:ok?'#fff':'#d8ccb8',shadow:ok?'#2b1a1a':false});
  if(ok)drawStars(cx+9,cy+26,st,false);else draw(IC.lock,cx+25,cy+26);
  if(ok&&S.best[i])txt(K.fmt(S.best[i]),cx+30,cy+46,{size:16,align:'c',color:'#fff6e0',shadow:'#2b1a1a'});}
 if(S.st[NL-1]>0){K.panel(156,206,318,24);txt(T('Bientôt : de nouveaux ciels !','Coming soon: new skies!'),315,210,{size:16,align:'c',color:'#8a3a2a'});}
 // grand-père
 const gy2=groundY(s,0,GRX);if(K.ptr.clicked&&K.hit(K.ptr.x,K.ptr.y,GRX-20,gy2-40,40,44)){S.tipI=(S.tipI+1)%TIPS.length;scrT=0;A.pop();K.ptr.clicked=false;}
 const tp=TIPS[S.tipI%TIPS.length];bubble(4,56,142,T(tp[0],tp[1]),GRX,0,true);
 let y2=H-30,bxx=74;const mb=(id,lab,col,go2)=>{const bw=K.textW(lab,16)+18;if(K.button(id,lab,bxx,y2,bw,24,col))go2();bxx+=bw+4;};
 mb('shop2',T('Atelier','Workshop'),BW,()=>go('shop'));mb('fest2',T('Festival','Festival'),BB,()=>go('fest'));mb('chal2',T('Défis','Goals'),BW,()=>go('chal'));
 if(giftReady()){mb('gift2',T('Cadeau','Gift'),BG,claimGift);}
 goldAd(bxx,y2,W-4-bxx,24);}
/* ---------- briefing ---------- */
function renderBrief(){const i=SELL,s=skyOf(i);drawBG(s,0,K.dt,12,.05);drawChars(s,0,0,true);drawAmb(s,K.dt,10,.05);
 C.fillStyle='rgba(30,20,20,.35)';C.fillRect(0,0,W,H);K.panel(60,16,360,230);
 {const bt=T('Ciel ','Sky ')+(i+1)+' : '+SKIES[s].n[K.lang==='fr'?0:1],b32=K.textW(bt,32)<=330;txt(bt,240,b32?24:28,{size:b32?32:24,align:'c',color:'#8a3a2a',shadow:'#e8cf9c'});}
 const L2=[[T('Altitude à atteindre','Altitude to reach'),goalM(i)+' m'],[T('Mot à écrire','Word to spell'),wordOf(i)],[T('Meilleur score','Best score'),String(S.best[i])]];
 L2.forEach((r,k)=>{txt(r[0],76,66+k*16,{size:16,color:'#5e3a26'});txt(r[1],250,66+k*16,{size:16,color:'#8a3a2a'});});
 draw(STAR.s,76,118);txt(T('Arriver au sommet','Reach the summit'),96,118,{size:16,color:'#5e3a26'});draw(STAR.s,76,134);draw(STAR.s,88,134);txt(T('Score ','Score ')+star2(i),110,134,{size:16,color:'#5e3a26'});draw(STAR.s,76,150);draw(STAR.s,88,150);draw(STAR.s,100,150);txt(T('Score ','Score ')+star3(i),122,150,{size:16,color:'#5e3a26'});
 drawStars(76,168,S.st[i],false);txt(T('obtenues','earned'),118,170,{size:16,color:'#8a6a4a'});
 const sp=kiteSpr(S.kite);draw(sp,318,56+R(sin(K.t*2)*3),{sx:2,sy:2});txt(kname(S.kite),352,126,{size:16,align:'c',color:'#8a3a2a'});
 if(K.button('chg',T('Changer','Change'),312,142,80,22,BW))go('shop');
 const tp=TIPS[(i*5+3)%TIPS.length];const L3=K.textLines(T(tp[0],tp[1]),328,16);L3.forEach((l,k)=>txt(l,76,186+k*13,{size:16,color:'#3f7a35'}));
 if(K.button('fly',T('Décoller !','Take off!'),76,218,120,24,{size:16}))startRun('level',i);
 if(K.button('bk',T('Retour','Back'),204,218,64,24,BW))go('map');
 goldAd(276,218,138,24);}
/* ---------- résultat / échec ---------- */
function nextLevel(){const i=G.i+1;K.ads.interstitial().then(()=>{if(i<NL){SELL=i;MAPS=skyOf(i);G=null;go('brief');A.ambient('birds');}else{G=null;go('map');}});}
function renderResult(){const g=G,r=g.res,fest=g.mode==='fest';drawBG(g.sky,0,K.dt,12,.05);drawChars(g.sky,0,0,false);C.fillStyle='rgba(30,20,20,.45)';C.fillRect(0,0,W,H);
 K.panel(80,6,320,258);txt(fest?T('Fin du festival !','Festival over!'):T('Bravo !','Well done!'),240,12,{size:32,align:'c',color:'#8a3a2a',shadow:'#e8cf9c'});
 if(!fest){for(let k=0;k<3;k++){const on=k<r.stars&&scrT>.4+k*.45;if(on&&!g['ps'+k]){g['ps'+k]=1;A.coin();K.burst(204+k*40,74,12,{colors:['#ffe36e','#fff'],speed:60,life:.7,g:20});}
   draw(on?STAR.b:STAR.g,F(184+k*40),56+(k===1?-6:0),{sx:2,sy:2});}}
 let y=fest?62:94;const row=(a,b,c)=>{txt(a,100,y,{size:16,color:'#5e3a26'});txt(b,380,y,{size:16,align:'r',color:c||'#8a3a2a'});y+=fest?15:14;};
 row('Score',String(r.score),'#b8801a');
 if(fest){row(T('Altitude','Altitude'),r.alt+' m');row(T('Figures','Tricks'),String(r.tricks));
  const bd=board('score'),pos=bd.findIndex(e=>e.me&&e.v===r.score);row(T('Classement','Ranking'),pos>=0?'#'+(pos+1):T('hors du top 10','outside top 10'));}
 else{row(T('Altitude','Altitude'),r.alt+' m');row(T('Boucles / piqués','Loops / dives'),g.loops+' / '+g.dives);row(T('Queue max','Max tail'),String(g.maxTail));row(T('Mots écrits','Words spelled'),String(g.words));}
 if(r.best&&!fest)txt(T('Nouveau record !','New record!'),240,y,{size:16,align:'c',color:'#e8453c'});
 y=fest?Math.max(y+14,130):178;draw(IC.plume,170,y+2);txt('+'+r.pl+' '+T('plumes','feathers'),188,y,{size:16,color:'#3a8aa0'});
 if(!fest&&g.i===NL-1)txt(T('Bientôt : de nouveaux ciels !','Coming soon: new skies!'),240,y+14,{size:16,align:'c',color:'#8a3a2a'});
 goldAd(110,208,260,20);
 if(!fest){if(K.button('next',g.i<NL-1?T('Ciel suivant','Next sky'):T('Carte','Map'),96,234,110,26)){nextLevel();}
  if(K.button('again',T('Rejouer','Retry'),212,234,86,26,BW)){const i=g.i;startRun('level',i);}
  if(K.button('map',T('Carte','Map'),304,234,80,26,BW)){K.ads.interstitial().then(()=>{MAPS=skyOf(g.i);G=null;go('map');A.ambient('birds');});}}
 else{if(K.button('again',T('Rejouer','Again'),96,234,110,26)){startRun('fest',0);}
  if(K.button('menu',T('Menu','Menu'),212,234,86,26,BW)){K.ads.interstitial().then(()=>{G=null;go('fest');A.ambient('birds');});}}}
function renderFail(){const g=G,r=g.res;drawBG(g.sky,g.alt*.2,K.dt,12,.05);C.fillStyle='rgba(30,20,20,.5)';C.fillRect(0,0,W,H);
 K.panel(90,24,300,210);txt(T('Le cerf-volant est tombé','The kite fell down'),240,32,{size:16,align:'c',color:'#8a3a2a'});draw(kiteSpr(S.kite),223,46);
 draw(GRAND,100,90);const L2=K.textLines(T('Ce n\'est rien, petit. Le vent reviendra. On répare et on repart !','It is nothing, little one. The wind will return. Patch up and go again!'),210,16);L2.forEach((l,k)=>txt(l,126,92+k*14,{size:16,color:'#5e3a26'}));
 txt('Score '+r.score,240,148,{size:16,align:'c',color:'#b8801a'});txt(T('Altitude ','Altitude ')+r.alt+' m',240,162,{size:16,align:'c',color:'#8a3a2a'});draw(IC.plume,196,178);txt('+'+r.pl+' '+T('plumes','feathers'),214,176,{size:16,color:'#3a8aa0'});
 if(g.mode==='level'&&!g.second&&K.button('second',T('Pub : un 2e essai','Ad: a 2nd try'),104,196,132,28,BG)){K.ads.rewarded('second_try').then(ok=>{if(ok){secondTry(r);}});}
 if(g.second&&g.mode==='level')K.textLines(T('2e essai déjà utilisé','2nd try already used'),140,16).forEach((l,k)=>txt(l,181,202+k*13,{size:16,align:'c',color:'#8a6a4a'}));
 if(K.button('retry',T('Réessayer','Retry'),240,196,84,28)){if(g.mode==='fest')startRun('fest',0);else startRun('level',g.i);}
 if(K.button('fmap',g.mode==='fest'?T('Menu','Menu'):T('Carte','Map'),328,196,56,28,BW)){K.ads.interstitial().then(()=>{const m=g.mode;MAPS=skyOf(g.i||0);G=null;go(m==='fest'?'fest':'map');A.ambient('birds');});}}
function secondTry(r){const g=G;S.plumes-=r.pl;const sd=g.sd;if(sd){const st=S.stat;st.loops-=sd.loops;st.dives-=sd.dives;st.near-=sd.near;st.ribbons-=sd.rib;st.stars-=sd.starsC;st.letters-=sd.lets;st.words-=sd.words;st.runs--;}g.second=true;g.hp=mx(2,Math.ceil(g.hpMax/2));g.state='fly';g.inv=3;g.kx=W/2;g.ky=150;g.kvx=g.kvy=0;g.stun=0;g.endT=0;g.fin=0;g.spin=0;g.objs=g.objs.filter(o=>!(o.k==='storm'||o.k==='bird')||o.y<-60);g.banner={t:1.6,s:T('Deuxième essai !','Second try!'),col:'#ffe36e'};K.platform.gameplay(true);go('play');A.good();}
/* ---------- atelier ---------- */
const SH={tab:0,page:0,sel:0,slot:0};
const patCache={};
function patImg(p,c){const k=p+c.join('');return patCache[k]||(patCache[k]=mk(32,32,x=>{for(let j=0;j<32;j++)for(let i=0;i<32;i++){x.fillStyle=pat(p,i,j,c);x.fillRect(i,j,1,1);}}));}
function workshopBG(){for(let x=0;x<W;x+=30){rc(C,(x/30)%2?'#c08850':'#cb9660',x,0,30,H);rc(C,'#9a6a3a',x,0,1,H);}rc(C,'#6a4228',0,H-8,W,8);}
function setPaint(m,fn){const p=JSON.parse(JSON.stringify(getPaint(m)));fn(p);S.paint[m]=p;S.stat.paints++;A.pop();saveNow();}
function renderShop(){workshopBG();
 K.panel(4,2,W-8,28);const tabs=[T('Modèles','Models'),T('Peinture','Paint'),T('Mécanique','Gear')];
 tabs.forEach((n,k)=>{if(K.button('tab'+k,n,10+k*92,5,88,22,{size:16,color:SH.tab===k?P.gold:P.green,dark:SH.tab===k?'#b8801a':P.greenD})){SH.tab=k;A.pop();}});
 plumeChip(300,7);if(K.button('sback',T('Retour','Back'),W-74,5,66,22,BW))go(PREV==='brief'?'brief':PREV==='map'?'map':'title');
 if(SH.tab===0)shopModels();else if(SH.tab===1)shopPaint();else shopGear();}
function shopModels(){const x0=8,y0=34,cw=56,ch=70,n=10,p0=SH.page*n;
 for(let k=0;k<n;k++){const m=p0+k;if(m>=30)break;const x=x0+(k%5)*cw,y=y0+F(k/5)*ch,own=S.own.includes(m),eq=S.kite===m;
  K.panel(x,y,cw-3,ch-3,{fill:SH.sel===m?'#ffe9a8':P.cream});draw(kiteSpr(m),x+10,y+4);
  if(own)draw(IC.ok,x+cw-16,y+ch-14);else{draw(IC.lock,x+cw-17,y+ch-17);}
  if(eq)txt(T('Équipé','Worn'),x+(cw-3)/2,y+40,{size:16,align:'c',color:'#3f7a35'});else if(own)txt(T('Acquis','Owned'),x+(cw-3)/2,y+40,{size:16,align:'c',color:'#8a6a4a'});else{draw(IC.plume,x+8,y+43);txt(String(kcost(m)),x+22,y+40,{size:16,color:S.plumes>=kcost(m)?'#3a8aa0':'#c8503c'});}
  if(clickIn(x,y,cw-3,ch-3)){SH.sel=m;}tip(kname(m)+' - '+traitTxt(m),x,y,cw-3,ch-3);}
 if(K.button('pg-',' < ',8,176,34,24,{disabled:SH.page===0}))SH.page--;if(K.button('pg+',' > ',250,176,34,24,{disabled:SH.page===2}))SH.page++;txt((SH.page+1)+' / 3',146,181,{size:16,align:'c',color:'#fff6e0',shadow:INK});
 K.para(T('Chaque modèle a un petit pouvoir.','Each model has a little power.'),8,206,280,{size:16,lh:14,color:'#fff6e0',shadow:INK});K.para(T('Les 30 se peignent à ta façon.','All 30 can be painted your way.'),8,222,280,{size:16,lh:14,color:'#fff6e0',shadow:INK});
 const m=SH.sel,own=S.own.includes(m),x=294,y=34;K.panel(x,y,182,226);
 txt(kname(m),x+91,y+6,{size:16,align:'c',color:'#8a3a2a'});rc(C,'#9fd3e6',x+57,y+22,68,68);rc(C,'#c8ecf8',x+57,y+22,68,10);draw(kiteSpr(m),x+57,y+22+R(sin(K.t*2)*2),{sx:2,sy:2});
 K.para(traitTxt(m),x+8,y+98,166,{size:16,lh:13,color:'#3f7a35'});txt(T('Modèle n°','Model #')+(m+1)+' / 30',x+8,y+134,{size:16,color:'#8a6a4a'});
 if(!own){draw(IC.plume,x+8,y+154);txt(String(kcost(m)),x+24,y+152,{size:16,color:S.plumes>=kcost(m)?'#3a8aa0':'#c8503c'});
  if(K.button('buy',T('Acheter','Buy'),x+8,y+172,166,24,{disabled:S.plumes<kcost(m)})){S.plumes-=kcost(m);S.own.push(m);S.kite=m;A.good();K.burst(x+91,y+60,20,{colors:RIB,speed:80,life:.9,g:40});saveNow();}}
 else{if(S.kite!==m){if(K.button('eq',T('Équiper','Wear'),x+8,y+172,166,24)){S.kite=m;A.pop();saveNow();}}else txt(T('Équipé en vol','Worn in flight'),x+91,y+176,{size:16,align:'c',color:'#3f7a35'});
  if(K.button('topaint',T('Peindre','Paint'),x+8,y+198,166,22,BW)){SH.tab=1;}}}
function shopPaint(){const m=S.own.includes(SH.sel)?SH.sel:S.kite,pt=getPaint(m);
 K.panel(8,34,150,224);rc(C,'#9fd3e6',14,40,138,150);rc(C,'#c8ecf8',14,40,138,24);
 draw(cloudImg(0,1),22,150);const kx=83,ky=94+sin(K.t*1.6)*4;DM.pts.length=mn(DM.pts.length,6);const ax=kx,ay=ky+16*1.5;
 tailStep(DM.pts,kx,ky+24,6,K.dt,K.t,.3,0);const sg=[];for(let k=0;k<6;k++)sg.push({c:RIB[k%8]});drawTail(DM.pts,sg,kx,ky+24);drawKite(kiteSpr(m,pt),kx,ky,sin(K.t*1.3)*.1,1.5);
 txt(kname(m),83,196,{size:16,align:'c',color:'#8a3a2a'});txt(T('Visible en vol !','Seen in flight!'),83,212,{size:16,align:'c',color:'#3f7a35'});
 if(!S.own.includes(m))K.textLines(T('Achète-le pour le peindre','Buy it to paint it'),136,16).forEach((l,k)=>txt(l,83,228+k*13,{size:16,align:'c',color:'#c8503c'}));
 const x=166;for(let k=0;k<3;k++){const on=SH.slot===k;if(K.button('slot'+k,T('Couleur ','Color ')+(k+1),x+k*104,34,100,24,{color:on?P.gold:P.woodL,dark:on?'#b8801a':P.woodD}))SH.slot=k;rc(C,INK,x+k*104+4,38,8,16);rc(C,pt.c[k],x+k*104+5,39,6,14);}
 K.panel(x,64,230,64);PAL.forEach((c,k)=>{const sx=x+8+(k%6)*37,sy=70+F(k/6)*28;rc(C,INK,sx,sy,34,26);rc(C,c,sx+1,sy+1,32,24);rc(C,shade(c,1.3),sx+1,sy+1,32,2);if(pt.c[SH.slot]===c){rc(C,'#fff',sx+1,sy+1,32,1);rc(C,'#fff',sx+1,sy+24,32,1);rc(C,'#fff',sx+1,sy+1,1,24);rc(C,'#fff',sx+32,sy+1,1,24);}
  if(S.own.includes(m)&&clickIn(sx,sy,34,26))setPaint(m,p=>{p.c[SH.slot]=c;});});
 K.panel(x,134,230,92);PATN.forEach((n,k)=>{const sx=x+8+(k%4)*55,sy=140+F(k/4)*42;rc(C,pt.p===k?'#fff':INK,sx,sy,52,38);rc(C,INK,sx+1,sy+1,50,36);rc(C,P.cream,sx+2,sy+2,48,34);C.drawImage(patImg(k,pt.c),sx+10,sy+3,32,32);
  if(S.own.includes(m)&&clickIn(sx,sy,52,38))setPaint(m,p=>{p.p=k;});tip(PATN[k][K.lang==='fr'?0:1],sx,sy,52,38);});
 const own=S.own.includes(m);
 if(K.button('rnd',T('Couleurs au hasard','Random colors'),x,232,148,24,{disabled:!own}))setPaint(m,p=>{p.c=[K.pick(PAL),K.pick(PAL),K.pick(PAL)];p.p=K.ri(0,7);});
 if(K.button('rst',T('Remettre','Reset'),x+154,232,76,24,{disabled:!own,color:P.red,dark:'#8a2a22'}))setPaint(m,p=>{const d=defPaint(m);p.c=d.c;p.p=d.p;});}
function shopGear(){for(let k=0;k<5;k++){const y=34+k*45,lv=S.up[k],u=UPS[k],cost=lv>=5?0:upCost(k,lv);K.panel(8,y,W-16,43);
  const ic=[IC.heart,STAR.m,kiteSpr(1),bow('#e8543c',1),IC.plume][k];draw(ic,26-F(ic.width/2),y+21-F(ic.height/2));
  txt(u.n[K.lang==='fr'?0:1],44,y+3,{size:16,color:'#8a3a2a'});K.para(u.d[K.lang==='fr'?0:1],44,y+16,262,{size:16,lh:12,color:'#5e3a26'});
  for(let j=0;j<5;j++){rc(C,INK,316+j*13,y+8,11,11);rc(C,j<lv?'#8fc84b':'#c8b898',317+j*13,y+9,9,9);if(j<lv)rc(C,'#d8f4a8',317+j*13,y+9,9,2);}
  if(lv>=5)txt(T('Maximum','Maxed'),392,y+24,{size:16,color:'#3f7a35'});
  else{draw(IC.plume,320,y+26);txt(String(cost),336,y+24,{size:16,color:S.plumes>=cost?'#3a8aa0':'#c8503c'});if(K.button('up'+k,T('Améliorer','Upgrade'),382,y+19,86,21,{disabled:S.plumes<cost})){S.plumes-=cost;S.up[k]++;A.good();K.burst(40,y+20,14,{colors:['#8fe86a','#fff'],speed:60,life:.7,g:20});saveNow();}}
  tip(u.d[K.lang==='fr'?0:1],8,y,300,43);}}
/* ---------- festival ---------- */
let FB_TAB=0;
function board(kind){const arr=NPCV[kind].map((v,i)=>({n:NPC[i],v,me:0}));for(const v of S.fest[kind])arr.push({n:T('Toi','You'),v,me:1});arr.sort((a,b)=>b.v-a.v);return arr.slice(0,10);}
function bunting(){ln(C,INK,0,6,W,6,1);for(let x=4;x<W;x+=22){const y=6+R(sin(x*.05+K.t*1.5)*2);const c=RIB[F(x/22)%8];for(let r=0;r<12;r++)rc(C,c,x+F(r*.35),y+r,14-F(r*.7),1);rc(C,shade(c,.7),x,y+11,1,1);}}
function renderFest(){drawBG(0,0,K.dt,14,.1);drawChars(0,0,0,false);drawAmb(0,K.dt,10,.1);bunting();
 frame(8,26,172,226,T('Festival du vent','Wind festival'));K.para(T('150 secondes de vol libre : les 6 ciels défilent et le vent accélère. Plus ta queue est longue, plus tu marques !','150 seconds of free flight: all 6 skies roll by and the wind picks up. The longer your tail, the more you score!'),16,28+20,156,{size:16,lh:14,color:'#5e3a26'});
 if(K.button('fgo',T('Commencer','Start'),16,150,156,30,{size:16}))startRun('fest',0);
 txt(T('Ton record : ','Your best: ')+(S.fest.score[0]||0),16,186,{size:16,color:'#b8801a'});goldAd(16,206,156,22);
 if(K.button('fback',T('Retour','Back'),16,230,70,20,BW))go('title');
 frame(186,26,286,226);const kinds=['score','alt','acro'],names=['Score','Altitude',T('Figures','Tricks')];
 kinds.forEach((k,i)=>{if(K.button('bt'+i,names[i],192+i*92,32,88,22,{color:FB_TAB===i?P.gold:P.woodL,dark:FB_TAB===i?'#b8801a':P.woodD}))FB_TAB=i;});
 const bd=board(kinds[FB_TAB]);bd.forEach((e,i)=>{const y=60+i*18;if(e.me){rc(C,'#ffe9a8',192,y-2,274,17);}txt('#'+(i+1),198,y,{size:16,color:'#8a6a4a'});txt(e.n,232,y,{size:16,color:e.me?'#b8801a':'#5e3a26'});txt(e.v+(FB_TAB===1?' m':''),460,y,{size:16,align:'r',color:'#8a3a2a'});});
 plumeChip(8,4);}
/* ---------- défis ---------- */
function renderChal(){workshopBG();K.panel(4,2,W-8,26);txt(T('Défis du grand-père','Grandpa\'s goals'),12,7,{size:16,color:'#8a3a2a'});plumeChip(300,6);if(K.button('cback',T('Retour','Back'),W-74,4,66,22,BW))go(PREV==='map'?'map':'title');
 CHAL.forEach((c,i)=>{const col=F(i/8),r=i%8,x=6+col*236,y=30+r*29,done=S.cl.includes(i),v=c.g(),ok=v>=c.m;K.panel(x,y,230,27,{fill:done?'#e0f0c8':P.cream});
  txt(c.n[K.lang==='fr'?0:1],x+6,y+2,{size:16,color:'#8a3a2a'});bar(x+6,y+19,96,6,v/c.m,'#8fc84b','#d8f4a8');txt(mn(v,c.m)+'/'+c.m,x+108,y+14,{size:16,color:'#5e3a26'});
  if(done)draw(IC.ok,x+206,y+8);else if(ok){if(K.button('cl'+i,'+'+c.r,x+172,y+3,52,20,BG)){S.cl.push(i);S.plumes+=c.r;A.good();K.burst(x+190,y+13,12,{colors:['#7fd8e8','#fff'],speed:60,life:.7,g:20});saveNow();}}else{draw(IC.plume,x+176,y+8);txt('+'+c.r,x+190,y+6,{size:16,color:'#8a6a4a'});}
  tip(c.d[K.lang==='fr'?0:1],x,y,230,27);});}
/* ---------- boucle principale ---------- */
let PREV='title',LAST='title';
function update(dt){if(STATE!==LAST){PREV=LAST;LAST=STATE;if(STATE!=='play')A.ambient(STATE==='shop'||STATE==='chal'?'workshop':'birds');}scrT+=dt;if(STATE==='play')updPlay(dt);}
function render(){TIPTXT=TIPTXT;switch(STATE){case 'title':renderTitle();break;case 'map':renderMap();break;case 'brief':renderBrief();break;case 'play':renderPlay();break;case 'result':renderResult();break;case 'fail':renderFail();break;case 'shop':renderShop();break;case 'fest':renderFest();break;case 'chal':renderChal();break;}
 drawTip();drawNote(K.dt);}
K.start(async()=>{
 const sc=Q.get('scene');
 K.platform.gameplay(false);A.ambient('birds');
 if(Q.has('lvl')){MAPS=skyOf(+Q.get('lvl'));startRun('level',+Q.get('lvl'));}
 else if(Q.has('fest'))startRun('fest',0);
 else if(sc)go(sc);
 window.__game={S:()=>S,G:()=>G,go,startRun,finishRun,state:()=>STATE,traits,kiteSpr,SH,set:(s)=>{MAPS=s;},sel:v=>{SELL=v;},endFly,kname,traitTxt,TIPS,CHAL,UPS,SKIES};
 K.run(update,render);
});
})();
