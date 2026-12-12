/* Étang des Brumes Douces : jeu de pêche cozy pixel. Original. */
(function(){
'use strict';
K.init({w:480,h:270,id:'etang-brumeux',title:'Étang des Brumes Douces'});
const ctx=K.ctx,P=K.pal,W=480,H=270,WY=118,BAR=246,rd=Math.round,fl=Math.floor,M=Math,INK='#2b1a1a',DK='#3a2418';
const T=(a,b)=>K.tr(a,b);
const QS=new URLSearchParams(location.search);
const tx=(s,x,y,c,al,sz,ex)=>K.text(s,x,y,Object.assign({size:sz||16,color:c||DK,align:al||'l'},ex));
const txo=(s,x,y,c,al,sz)=>K.text(s,x,y,{size:sz||16,color:c||'#fff6e0',align:al||'l',outline:INK});
function R(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(rd(x),rd(y),rd(w),rd(h));}
function hx(c){return [parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)];}
function rgb(r,g,b){return '#'+[r,g,b].map(v=>('0'+M.max(0,M.min(255,rd(v))).toString(16)).slice(-2)).join('');}
function mix(a,b,t){const A=hx(a),B=hx(b);return rgb(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t);}
function hs(n){n=n|0;n=M.imul(n^n>>>15,2246822507);n=M.imul(n^n>>>13,3266489909);return (n^n>>>16)>>>0;}
function ell(g,cx,cy,rx,ry,col){g.fillStyle=col;cx=rd(cx);cy=rd(cy);for(let y=-ry;y<=ry;y++){const w=rd(rx*M.sqrt(M.max(0,1-(y*y)/(ry*ry+0.01))));g.fillRect(cx-w,cy+y,w*2+1,1);}}
function px(g,x,y,c,w,h){g.fillStyle=c;g.fillRect(rd(x),rd(y),w||1,h||1);}
function dith(g,x,y,w,h,c,ph){g.fillStyle=c;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(((i+j+(ph||0))&1)===0)g.fillRect(x+i,y+j,1,1);}
function line(g,x0,y0,x1,y1,c){g.fillStyle=c;x0=rd(x0);y0=rd(y0);x1=rd(x1);y1=rd(y1);const dx=M.abs(x1-x0),dy=-M.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy,n=0;for(;;){g.fillRect(x0,y0,1,1);if((x0===x1&&y0===y1)||n++>900)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}}
const ease=t=>1-M.pow(1-M.min(1,M.max(0,t)),3);
/* ---------- données ---------- */
const SEAS=[['Printemps','Spring'],['Été','Summer'],['Automne','Autumn'],['Hiver','Winter']];
const WXN=[['Dégagé','Clear'],['Nuageux','Cloudy'],['Pluie','Rain'],['Brouillard','Fog']];
const BANDN=[['Rivage','Shore'],['Milieu','Mid-water'],['Large','Open water']];
const RARN=[['Commun','Common'],['Peu commun','Uncommon'],['Rare','Rare'],['Épique','Epic'],['Légendaire','Legendary']];
const RARC=['#8a7a68','#4f9140','#3a7ac8','#a050c8','#e08a10'];
const ZONES=[
 {fr:'Étang des Brumes',en:'Mist Pond',price:0,wa:'#79bcc6',wb:'#235f70',sand:'#c9b27c',sandD:'#9a8454'},
 {fr:'Rivière Claire',en:'Clear River',price:250,wa:'#86cccc',wb:'#2a6e78',sand:'#b9ae8c',sandD:'#8a8068'},
 {fr:'Lac de Givre',en:'Frost Lake',price:1400,wa:'#a2dcec',wb:'#2a6a94',sand:'#aab8c0',sandD:'#7a8a98'},
 {fr:'Mangrove Dorée',en:'Golden Mangrove',price:4000,wa:'#74a46c',wb:'#2a4a3a',sand:'#a0884e',sandD:'#6a5a34'}];
// fr,en,zone,forme,corps,ventre,nageoire,motif,prix,min,max,h0,h1,météo,saisons,bande,difficulté,rareté,tags
const FR=[
['Gardon','Roach',0,0,'#8fa6a0','#dfe6dc','#d8643f','n',6,12,30,0,24,-1,'PEAH',0,2,0,'o'],
['Perche soleil','Sunfish',0,1,'#e2a43a','#f2d36a','#d9573f','s',9,8,20,7,19,0,'PEA',0,3,0,'i'],
['Carassin doré','Goldfish',0,1,'#e8873a','#ffd08a','#f2a33a','n',12,10,28,6,20,-1,'PEA',0,3,0,'o'],
['Tanche','Tench',0,1,'#5f8a4a','#c8c068','#4f7a3a','n',16,25,50,18,6,-1,'PEAH',1,4,1,'b'],
['Carpe miroir','Mirror carp',0,1,'#b08a4a','#e6cf8a','#8a6a3a','m',24,40,90,5,10,1,'PEA',1,5,1,'b'],
['Black-bass','Largemouth bass',0,0,'#5a8a3a','#e8e4b0','#4a7a3a','l',34,30,60,17,22,0,'EA',1,6,2,'p'],
['Brochet','Pike',0,2,'#4f7f45','#d8d8a0','#3f6f3a','s',48,50,110,5,9,3,'PAH',2,7,2,'p'],
['Poisson-chat','Catfish',0,0,'#6a5a50','#b0a090','#4a3a34','n',20,25,60,21,5,2,'EA',2,5,1,'b'],
['Carpe koï','Koi',0,1,'#f2f0e6','#ffffff','#f08040','k',90,40,80,8,16,0,'PE',1,7,3,'o'],
['Esturgeon des brumes','Mist sturgeon',0,2,'#7f8fa8','#d8e0ea','#5f6f88','p',260,100,200,4,8,3,'AH',2,9,4,'b'],
['Vairon','Minnow',1,5,'#a0b8a0','#f0f0d8','#c8786a','l',5,5,12,0,24,-1,'PEAH',0,1,0,'i'],
['Chevesne','Chub',1,0,'#7a8a70','#e0e0c0','#d86a50','n',10,20,50,6,20,-1,'PEA',0,3,0,'o'],
['Goujon','Gudgeon',1,0,'#8a7a60','#e8dcb8','#a09070','s',8,10,20,0,24,-1,'PEAH',0,2,0,'b'],
['Truite fario','Brown trout',1,0,'#9a7a4a','#e8d8a8','#b05a3a','s',30,25,55,5,11,1,'PEA',1,5,1,'i'],
['Truite arc-en-ciel','Rainbow trout',1,0,'#7aa0a8','#f0e8e0','#b0c8d0','r',38,30,60,6,18,0,'PE',1,5,1,'i'],
['Ombre','Grayling',1,0,'#8890a0','#d8d8e0','#7a4a90','n',44,30,50,9,17,3,'AH',1,6,2,'i'],
['Barbeau','Barbel',1,2,'#9a8a5a','#e0d8a8','#8a7a4a','n',28,40,80,18,24,2,'PEA',1,5,1,'b'],
['Saumon','Salmon',1,0,'#8a98a8','#e8e0e0','#c05a50','s',70,60,100,5,11,1,'A',2,7,3,'p'],
['Anguille','Eel',1,2,'#3f5a40','#c8d070','#2f4a30','n',40,50,100,22,4,2,'PEAH',2,6,2,'b'],
['Silure','Wels catfish',1,2,'#4a4a52','#b0b098','#3a3a42','n',160,120,250,22,4,3,'E',2,9,4,'p'],
['Éperlan','Smelt',2,5,'#b8d0e0','#f4f8fc','#9ab8d0','l',8,8,18,0,24,-1,'PEAH',0,2,0,'i'],
['Lavaret','Whitefish',2,0,'#a8b8c8','#f0f4f8','#8098b0','n',14,20,40,6,14,-1,'PEAH',0,3,0,'i'],
['Corégone','Cisco',2,0,'#98b0c0','#e8f0f4','#7090a8','l',18,25,45,10,18,1,'PEAH',1,4,0,'i'],
['Perche des glaces','Ice perch',2,1,'#6a9ab8','#d8ecf4','#d8e0f0','b',22,15,35,8,16,0,'PEAH',1,4,1,'p'],
['Omble chevalier','Arctic char',2,0,'#5a6a88','#f08a50','#f0a070','s',42,30,70,7,13,3,'PEAH',1,5,1,'i'],
['Lotte','Burbot',2,2,'#7a7a50','#d8d098','#6a6a40','m',36,40,90,20,4,1,'PEAH',2,6,2,'b'],
['Touladi','Lake trout',2,0,'#4a6a7a','#c8d8d8','#5a7a8a','s',66,50,100,6,10,3,'PEAH',2,7,2,'p'],
['Lamproie','Lamprey',2,2,'#7a6a5a','#c8b8a0','#6a5a4a','n',30,30,60,21,3,2,'PEAH',2,6,1,'b'],
['Poisson de givre','Frost fish',2,1,'#bfe8ff','#ffffff','#8fd0ff','g',160,20,50,11,17,0,'PEAH',2,8,3,'i'],
['Dragon de glace','Ice dragon',2,2,'#6ad0e8','#e8fcff','#2a90c8','p',480,150,250,22,4,3,'H',2,10,4,'p'],
['Périophtalme','Mudskipper',3,5,'#8a8a50','#d8d8a0','#e0a040','s',12,8,18,6,18,-1,'PEAH',0,2,0,'i'],
['Mulet','Mullet',3,0,'#8aa0a0','#e8f0e0','#c8d0c0','l',14,20,45,0,24,-1,'PEAH',0,3,0,'o'],
['Tilapia','Tilapia',3,1,'#8a9a70','#d8dca8','#b86a6a','b',16,15,35,8,18,0,'PEAH',0,3,0,'o'],
['Poisson-archer','Archerfish',3,1,'#d8d098','#f8f0d0','#8a8a50','b',26,12,25,9,15,0,'PEAH',1,5,1,'i'],
['Lutjan rouge','Red snapper',3,0,'#d8503f','#f0a090','#c03a30','n',38,30,70,5,10,1,'PEAH',1,5,1,'p'],
['Poisson-ballon','Pufferfish',3,4,'#d8c070','#fff0c0','#c0a050','s',44,10,30,10,19,0,'PEAH',1,6,2,'b'],
['Raie pastenague','Stingray',3,3,'#7a6a58','#d8c8a8','#6a5a48','s',80,40,110,21,5,2,'PEAH',2,6,2,'b'],
['Barracuda','Barracuda',3,2,'#8a98a0','#e8ecec','#5a6a70','l',62,60,140,5,10,0,'PEAH',2,7,2,'p'],
['Tarpon','Tarpon',3,0,'#b8c4c8','#f4f4ec','#8a989c','m',140,100,220,17,22,2,'PEAH',2,8,3,'p'],
['Poisson-lune doré','Golden moonfish',3,1,'#f4d060','#fff4b0','#e8a030','g',420,40,90,21,3,0,'PEAH',2,9,4,'o']];
const FISHES=FR.map((a,i)=>({id:i,fr:a[0],en:a[1],z:a[2],shape:a[3],body:a[4],belly:a[5],fin:a[6],pat:a[7],price:a[8],min:a[9],max:a[10],h0:a[11],h1:a[12],wx:a[13],seas:a[14],band:a[15],diff:a[16],rar:a[17],tags:a[18]}));
const nm=f=>K.lang==='fr'?f.fr:f.en;
const KG=[14,22,7,18,28,16];
const kgOf=(f,s)=>KG[f.shape]*M.pow(s/100,3);
const RODS=[
 {fr:'Branche de noisetier',en:'Hazel branch',price:0,bar:34,ctrl:1,reach:.55,luck:0,size:0,col:'#8a6a3a',dk:'#5e4326'},
 {fr:'Canne en bambou',en:'Bamboo rod',price:120,bar:40,ctrl:1.05,reach:.7,luck:.05,size:.02,col:'#d8b45a',dk:'#9a7a30'},
 {fr:'Canne en fibre',en:'Fibre rod',price:420,bar:46,ctrl:1.12,reach:.82,luck:.1,size:.04,col:'#5aa07a',dk:'#34684c'},
 {fr:'Canne télescopique',en:'Telescopic rod',price:1300,bar:53,ctrl:1.2,reach:.92,luck:.2,size:.06,col:'#9aa2b4',dk:'#5c6478'},
 {fr:'Canne en carbone',en:'Carbon rod',price:3600,bar:60,ctrl:1.3,reach:1,luck:.35,size:.09,col:'#3a3a48',dk:'#d9573f'},
 {fr:'Canne de la Brume',en:'Mist rod',price:9500,bar:70,ctrl:1.4,reach:1,luck:.6,size:.14,col:'#9ad8e8',dk:'#4a98b8'}];
const REELS=[
 {fr:'Moulinet en bois',en:'Wooden reel',price:0,gain:1,guard:0,col:'#8a5a3a'},
 {fr:'Moulinet en laiton',en:'Brass reel',price:150,gain:1.2,guard:.1,col:'#c8a850'},
 {fr:'Moulinet bleu',en:'Blue reel',price:500,gain:1.4,guard:.2,col:'#5aa7c9'},
 {fr:'Moulinet rapide',en:'Fast reel',price:1500,gain:1.65,guard:.3,col:'#d9573f'},
 {fr:'Moulinet doré',en:'Golden reel',price:4500,gain:1.95,guard:.45,col:'#f2b630'}];
const BAITS=[
 {fr:'Ver de terre',en:'Earthworm',price:20,pack:10,speed:1.25,rare:1,tags:'bo',fav:1.5,d:['Touches un peu plus rapides. Attire les fonds et les omnivores.','Slightly faster bites. Lures bottom feeders and omnivores.']},
 {fr:'Pâte à pain',en:'Bread dough',price:30,pack:10,speed:1.35,rare:1,tags:'o',fav:2.2,d:['Adorée des omnivores (gardons, carpes koï, mulets).','Loved by omnivores (roach, koi, mullet).']},
 {fr:'Mouche',en:'Fly',price:60,pack:8,speed:1.5,rare:1.1,tags:'i',fav:2.5,d:['Idéale pour les truites et les mangeurs d’insectes.','Perfect for trout and insect eaters.']},
 {fr:'Criquet',en:'Cricket',price:90,pack:8,speed:1.6,rare:1.15,tags:'ip',fav:1.8,d:['Insectivores et petits prédateurs adorent ça.','Insect eaters and small predators love it.']},
 {fr:'Crevette',en:'Shrimp',price:120,pack:8,speed:1.7,rare:1.3,tags:'bp',fav:2,d:['Fonds et prédateurs. Touches rapides.','Bottom feeders and predators. Quick bites.']},
 {fr:'Vif',en:'Live minnow',price:200,pack:6,speed:1.8,rare:1.5,tags:'p',fav:3,d:['Les gros prédateurs ne résistent pas.','Big predators cannot resist.']},
 {fr:'Leurre brillant',en:'Shiny lure',price:300,pack:6,speed:2,rare:2.2,tags:'',fav:1,d:['Beaucoup plus de poissons rares.','Many more rare fish.']},
 {fr:'Perle de brume',en:'Mist pearl',price:800,pack:5,speed:2.4,rare:3.2,tags:'',fav:1,d:['Touches très rapides et poissons rarissimes.','Very fast bites and extremely rare fish.']}];
const TIERS=[{cap:4,price:0},{cap:8,price:400},{cap:12,price:1500},{cap:16,price:5000}];
const DECOR=[
 {fr:'Algue verte',en:'Green weed',price:15,b:1,k:'weed'},{fr:'Grande laminaire',en:'Tall kelp',price:30,b:1,k:'kelp'},
 {fr:'Galets',en:'Pebbles',price:20,b:1,k:'peb'},{fr:'Rocher moussu',en:'Mossy rock',price:40,b:2,k:'rock'},
 {fr:'Coquillage',en:'Seashell',price:50,b:2,k:'shell'},{fr:'Corail rose',en:'Pink coral',price:90,b:3,k:'coral'},
 {fr:'Bulleur',en:'Bubbler',price:120,b:2,k:'bubl'},{fr:'Coffre au trésor',en:'Treasure chest',price:150,b:3,k:'chest'},
 {fr:'Château de sable',en:'Sand castle',price:220,b:4,k:'castle'},{fr:'Lanterne lumineuse',en:'Glow lantern',price:300,b:4,k:'lamp'},
 {fr:'Arche de pierre',en:'Stone arch',price:380,b:4,k:'arch'},{fr:'Statue du vieux pêcheur',en:'Old fisher statue',price:600,b:5,k:'stat'}];
/* ---------- état ---------- */
function defState(){return{coins:50,day:1,tm:7*60,zone:0,rod:0,reel:0,rods:[1,0,0,0,0,0],reels:[1,0,0,0,0],bait:0,baits:[10,0,0,0,0,0,0,0],zones:[1,0,0,0],gold:0,jr:{},inv:[],
 tank:{tier:0,fish:[],decor:[],own:{},tips:0},qc:{},gift:0,tut:0,mt:0,st:{caught:0,z:[0,0,0,0],rain:0,night:0,sold:0,earn:0,best:0,tw:0,legend:0,tp:0,trav:0},tour:{w:0,last:0},zp:{},seasonSeen:0,played:0};}
let S=defState();
const season=d=>fl((d-1)/7)%4;
function wxFor(day,half){const r=hs(day*131+half*17+5)%100,s=season(day);const t=[[35,60,85],[55,75,90],[25,50,70],[35,65,75]][s];return r<t[0]?0:r<t[1]?1:r<t[2]?2:3;}
const curWx=()=>G.wxo!=null?G.wxo:wxFor(S.day,S.tm>=720?1:0);
const hourNow=()=>fl(S.tm/60);
const clock=()=>('0'+hourNow()).slice(-2)+':'+('0'+fl(S.tm%60/10)*10).slice(-2).replace(/^0(\d)$/,'0$1');
function clockStr(){const h=hourNow(),m=fl(S.tm%60/10)*10;return (h<10?'0':'')+h+':'+(m<10?'0':'')+m;}
function avail(f,h,s){const ok=f.h0<=f.h1?(h>=f.h0&&h<f.h1):(h>=f.h0||h<f.h1);return ok&&f.seas.indexOf('PEAH'[s])>=0;}
const demandFish=()=>FISHES[hs(S.day*7+3)%40];
const valueOf=(it)=>{const f=FISHES[it.id],r=(it.size-f.min)/(f.max-f.min||1);let v=f.price*(0.55+0.9*r)*(it.perf?1.2:1)*(it.dbl?2:1);if(demandFish().id===it.id)v*=1.5;return M.max(1,rd(v));};
function jr(id){return S.jr[id];}
function speciesCount(){return Object.keys(S.jr).length;}
/* ---------- génération des sprites ---------- */
const SH=[[22,11,.55],[20,15,.55],[34,8,.5],[22,8,.55],[15,14,.55],[13,6,.55]];
function makeFish(sp,wob){
  const f=M.min(1.5,.8+sp.max/180),sh=SH[sp.shape];
  const L=rd(sh[0]*f),Hh=M.max(4,rd(sh[1]*f)),tl=sp.shape===3?rd(9*f):M.max(3,rd(L*.26)),pad=2;
  const cw=L+tl+pad*2+1,ch=Hh+8+pad*2,cy=rd(ch/2),ox=pad+tl,g=[];
  for(let j=0;j<ch;j++){g.push(new Array(cw).fill(null));}
  const S_=(x,y,c)=>{if(x>=0&&y>=0&&x<cw&&y<ch)g[y][x]=c;};
  const c0=sp.shape===2?.5:sh[2];
  const dark=mix(sp.body,'#1a1a2a',.3),bel=sp.belly;
  const top=[],bot=[];
  for(let x=0;x<L;x++){
    const t=(x+.5)/L,d=t<c0?(c0-t)/c0:(t-c0)/(1-c0)*.9,hh=(Hh/2)*M.sqrt(M.max(0,1-d*d))*(.6+.4*t);
    let hi=M.floor(hh);if(hi<1&&t>.12&&t<.97)hi=1; if(hi<1&&!(t>.12))continue;
    top[x]=cy-hi;bot[x]=cy+hi-(sp.shape===3?0:0);
    for(let y=cy-hi;y<=cy+hi;y++){
      const v=(y-(cy-hi))/(hi*2+1);let c;
      if(v<.28)c=dark;else if(v<.6)c=sp.body;else if(v<.72)c=((x+y)&1)?sp.body:bel;else c=bel;
      const hh2=hs(x*31+y*17+sp.id*101)%100;
      switch(sp.pat){
        case 's':if(hh2<15&&v<.75)c=mix(sp.fin,INK,.2);break;
        case 'l':if(y===cy&&x>L*.12&&x<L*.92)c=mix(sp.fin,'#ffffff',.35);break;
        case 'r':if(y===cy&&x>L*.1)c='#e8707f';else if(y===cy-1&&x>L*.1)c='#c4dcec';break;
        case 'b':if(x%5<2&&v<.85&&x>L*.2&&x<L*.8)c=mix(sp.body,INK,.4);break;
        case 'm':if((x+(y&1)*2)%4===0&&y%2===0)c=mix(sp.body,bel,.55);break;
        case 'k':{const r=hs(M.floor(x/5)*7+M.floor(y/4)*13+3)%6;if(r<2)c='#ee7a38';else if(r===2)c='#34343c';else c=v<.6?'#f6f2e8':'#ffffff';break;}
        case 'p':if(v<.3&&x%3===0)c=mix(sp.body,'#ffffff',.45);else if(y===cy&&x%3===1)c=mix(sp.body,'#ffffff',.35);break;
        case 'g':if(hh2<12)c=(hh2&1)?'#ffffff':sp.fin;break;
        default:if(((x+y)%4)===0&&v<.6)c=mix(c,'#ffffff',.1);
      }
      S_(ox+x,y,c);
    }
  }
  const fcol=sp.fin,fd=mix(sp.fin,INK,.3);
  if(sp.shape!==3&&sp.shape!==5||sp.shape===5){
    const x0=rd(L*.34),x1=rd(L*.62),df=M.max(2,rd(Hh*(sp.shape===2?.28:.4)));
    const a=sp.shape===2?rd(L*.18):x0,b=sp.shape===2?rd(L*.8):x1;
    for(let x=a;x<=b&&top[x]!=null;x++){const k=(x-a)/(b-a||1),hgt=sp.shape===2?M.max(1,rd(df*(k<.15?k/.15:1))):M.max(1,rd(df*(1-k*.75)));for(let j=1;j<=hgt;j++)S_(ox+x,top[x]-j,j===hgt?fd:fcol);}
  }
  for(let x=rd(L*.42);x<=rd(L*.55);x++){if(bot[x]==null)continue;const k=x-rd(L*.42);const hgt=M.max(1,2-(k>>1));for(let j=1;j<=hgt;j++)S_(ox+x,bot[x]+j,fcol);}
  if(sp.shape===3){for(let i=1;i<=tl;i++)S_(ox-i,cy,dark);}
  else for(let i=1;i<=tl;i++){const th=M.max(1,rd(Hh*.5*(.35+.85*i/tl)));for(let y=-th;y<=th;y++){if(i>tl*.55&&M.abs(y)<=M.floor(.32*(i-tl*.5)))continue;S_(ox-i,cy+y,(i===tl||M.abs(y)===th)?fd:fcol);}}
  const ex=rd(L*.8),ey=cy-M.max(0,M.floor(Hh*.12));
  S_(ox+ex,ey,INK);S_(ox+ex-1,ey,'#ffffff');if(Hh>8)S_(ox+ex,ey-1,'#ffffff');
  if(L>12)S_(ox+L-1,cy+1,mix(sp.body,INK,.6));
  const oc=mix(sp.body,INK,.78);
  const c=K.canvas(cw,ch);const g2=c.getContext('2d');
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){let col=g[y][x];if(!col){const n=(y>0&&g[y-1][x])||(y<ch-1&&g[y+1][x])||(x>0&&g[y][x-1])||(x<cw-1&&g[y][x+1]);if(n)col=oc;}if(col){g2.fillStyle=col;g2.fillRect(x,y,1,1);}}
  return c;
}
function silOf(c,col){return K.canvas(c.width,c.height,g=>{g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col||'#0e2c3a';g.fillRect(0,0,c.width,c.height);});}
const SPR={fish:[],fishL:[],sil:[],silL:[]};
const PAL_C={o:INK,y:'#f2b630',Y:'#b87a1a',w:'#fff6e0',r:'#d9573f',b:'#5aa7c9',B:'#35668a',g:'#6fae4a',G:'#3f7a35',n:'#8a5a3a',N:'#5e3a26',c:'#fff1d0',k:'#a8a8b0',K:'#6a6a74',p:'#f0a0b8',q:'#8a6ab0'};
const IC={};
function mkIcons(){
const A=(n,rows)=>{IC[n]=K.spr(rows,PAL_C);};
A('coin',["...oooooo...","..oyyyyyyo..",".oywwyyyyYo.",".oywyyyyyYo.",".oyyyyyyyYo.",".oyyyyyyyYo.",".oyyyyyyYYo.",".oyyyyyYYYo.","..oYYYYYYo..","...oooooo..."]);
A('book',[".oooooooooo.","occccoccccco","ockkcockkkco","occccoccccco","ockkcockkkco","occccoccccco","ockkcockkkco","occccoccccco",".oooooooooo."]);
A('rod',[".........nn.","........nn..",".......nn...","......nn....",".....nn.....","..yy.n......",".yyyn.......","..yn........",".nn.........","nn.........."]);
A('map',["oooooooooooo","ocgcbbcgccco","ogggcbbcgcco","ocgcbcccgggo","occcbbcgcgco","ocgcbbcccgco","oooooooooooo"]);
A('scroll',[".oooooooooo.","occcccccccco","ockkkkkkkcco","occcccccccco","ockkkkkkkcco","occcccccccco","ockkkkcccco.",".oooooooooo."]);
A('tank',["oooooooooooo","obbbbbbbbbbo","obbbbboobbbo","obbboooobbbo","obbbbboobbgo","obbbbbbbbggo","onnnnnnnnnno","oooooooooooo"]);
A('bucket',["..oooooooo..",".onnnnnnnno.","obbbbbbbbbbo","onnnnnnnnnno","onNnnnnnnNno",".onnnnnnnno.",".onnnnnnnno.","..oooooooo.."]);
A('trophy',["oyyyyyyyyyyo","oyyyyyyyyyyo",".oyyywwyyyo.","..oyyyyyyo..","...oyyyyo...","....oyyo....",".....yy.....","....oYYo....","...oYYYYo..."]);
A('talk',[".oooooooooo.","occcccccccco","occoccoccoco","occcccccccco",".oooooooocco","....occooooo",".....oo....."]);
A('gift',["...rr..rr...","..r..rr..r..","oooooooooooo","orrrrggrrrro","orrrrggrrrro","oooooggooooo","orrrrggrrrro","orrrrggrrrro","oooooooooooo"]);
A('lock',["...oooo...","..oKKKKo..","..oK..Ko..",".oooooooo.",".oyyyyyyo.",".oyyooyyo.",".oyyooyyo.",".oyyyyyyo.",".oooooooo."]);
A('star',["....yy....","....yy....","yyyyyyyyyy",".yyyyyyyy.","..yyyyyy..","..yyyyyy..",".yyy..yyy.",".yy....yy."]);
IC.sun=K.canvas(12,12,g=>{ell(g,6,6,3,3,'#f8c838');ell(g,6,6,2,2,'#ffe888');[[6,0],[6,11],[0,6],[11,6],[2,2],[10,2],[2,10],[10,10]].forEach(a=>px(g,a[0],a[1],'#f8c838'));});
const cl=(g,c1,c2)=>{ell(g,4,7,3,3,c2);ell(g,8,7,3,3,c2);ell(g,6,5,3,3,c1);g.fillStyle=c1;g.fillRect(3,6,7,3);};
IC.cloud=K.canvas(12,12,g=>{cl(g,'#f4f6f8','#bcc6d0');});
IC.rain=K.canvas(12,12,g=>{cl(g,'#d0d8e0','#8a98a8');[[3,10],[6,11],[9,10]].forEach(a=>{px(g,a[0],a[1]-1,'#5aa7c9',1,2);});});
IC.fog=K.canvas(12,12,g=>{[2,5,8].forEach((y,i)=>{g.fillStyle=i===1?'#c8d4dc':'#e8eef2';g.fillRect(1+i,y,10-i,2);});});
IC.moon=K.canvas(12,12,g=>{ell(g,6,6,5,5,'#f4e8a8');ell(g,8,5,4,4,'#0000');g.globalCompositeOperation='destination-out';ell(g,8,5,4,4,'#000');});
IC.wx=[IC.sun,IC.cloud,IC.rain,IC.fog];
IC.sea=[K.canvas(12,12,g=>{ell(g,6,6,2,2,'#f8d848');[[6,2],[6,10],[2,6],[10,6],[3,3],[9,3],[3,9],[9,9]].forEach(a=>ell(g,a[0],a[1],1,1,'#f4a8c8'));}),
 IC.sun,
 K.canvas(12,12,g=>{ell(g,6,6,4,3,'#e0842e');line(g,2,10,10,2,'#8a481f');px(g,6,6,'#f6c048');px(g,5,5,'#f6c048');}),
 K.canvas(12,12,g=>{g.fillStyle='#bfe8ff';g.fillRect(5,1,2,10);g.fillRect(1,5,10,2);line(g,2,2,9,9,'#bfe8ff');line(g,9,2,2,9,'#bfe8ff');px(g,5,5,'#ffffff',2,2);})];
}
const BSPR=[];
function mkBaits(){
  const B=(i,fn)=>{BSPR[i]=K.canvas(14,14,g=>fn(g));};
  B(0,g=>{[[2,10],[3,9],[4,8],[5,8],[6,9],[7,10],[8,10],[9,9],[10,8],[10,7]].forEach(a=>{px(g,a[0],a[1],'#e8808a',2,2);px(g,a[0],a[1]+1,'#b84a5a',2,1);});px(g,10,6,INK);});
  B(1,g=>{ell(g,7,8,5,4,INK);ell(g,7,8,4,3,'#f0d8a0');ell(g,6,7,2,1,'#fff4d0');px(g,9,9,'#c8a870',2,1);});
  B(2,g=>{ell(g,5,6,3,3,'#a8d8f0');ell(g,9,6,3,3,'#a8d8f0');ell(g,7,8,2,3,'#2a3a50');px(g,7,5,'#d9573f');line(g,6,11,4,13,INK);line(g,8,11,10,13,INK);});
  B(3,g=>{ell(g,7,8,4,3,'#4a8a3a');ell(g,10,7,2,2,'#6fae4a');line(g,3,11,1,13,'#2a5a24');line(g,6,11,5,13,'#2a5a24');line(g,11,5,13,2,'#2a5a24');px(g,11,6,INK);px(g,6,6,'#8ccc60',3,1);});
  B(4,g=>{[[3,4],[2,6],[3,8],[5,10],[8,11],[10,10]].forEach(a=>ell(g,a[0]+2,a[1],1,1,'#f08a50'));px(g,3,4,'#d86a30',1,6);px(g,2,12,'#f0b080',3,1);px(g,5,3,INK);});
  B(5,g=>{ell(g,7,7,5,2,INK);ell(g,7,7,4,2,'#c8d4dc');px(g,4,6,'#f4f8fc',5,1);px(g,12,5,INK,2,5);px(g,10,6,INK);});
  B(6,g=>{ell(g,6,7,3,5,INK);ell(g,6,7,2,4,'#e8e8f0');px(g,6,4,'#fff',1,2);px(g,6,9,'#d9573f',1,2);line(g,6,12,10,12,'#a8a8b0');px(g,10,11,INK,1,2);});
  B(7,g=>{ell(g,7,7,5,5,INK);ell(g,7,7,4,4,'#cfe8f8');ell(g,6,6,2,2,'#ffffff');px(g,9,9,'#8ab8e0',2,2);});
  B(8,g=>{[[2,10],[3,9],[4,8],[5,8],[6,9],[7,10],[8,10],[9,9],[10,8],[10,7]].forEach(a=>{px(g,a[0],a[1],'#ffd84a',2,2);px(g,a[0],a[1]+1,'#d89a10',2,1);});px(g,10,6,INK);px(g,2,3,'#fff',1,3);px(g,1,4,'#fff',3,1);});
}
function rodSprite(i,r,n){n=n||46;const s=n/46,R_=RODS[i],E=REELS[r||0],N=rd(24*s)+2;return K.canvas(n,n,g=>{const x0=5*s,y0=41*s,x1=40*s,y1=5*s;const pt=k=>{const t=k/N;return [rd(x0+(x1-x0)*t),rd(y0+(y1-y0)*t),t];};
 for(let k=0;k<=N;k++){const a=pt(k);g.fillStyle=INK;g.fillRect(a[0]-1,a[1]-1,3,3);}
 for(let k=0;k<=N;k++){const a=pt(k);g.fillStyle=a[2]<.25?'#6a4a30':R_.col;g.fillRect(a[0],a[1],2,2);if(a[2]>.25&&(k&3)===0){g.fillStyle=R_.dk;g.fillRect(a[0],a[1],1,1);}}
 const rr=n>40?4:3;ell(g,rd(13*s),rd(33*s),rr,rr,INK);ell(g,rd(13*s),rd(33*s),rr-1,rr-1,E.col);px(g,rd(13*s)-1,rd(33*s)-1,'#ffffff',1,1);});}
/* personnages */
const FIS_ROWS=["....hhhhh.......","...hhhhhhh......",".HHHHHHHHHHH....","...rrsssss......","...rsssesss.....","...rssssssS.....","....SsssssS.....","....bbbbbb......","...bbbbbbbb.....","...bBbbbbbB.....","...bBbbbbbB.....","...bBbbbbbB.....","....BBBBBB......","....pppppp......","....pppppP......","....ppPppP......","....pp..pP......","....pp..pP......","....kk..kk......","...kkk..kkk....."];
const FIS_PAL={h:'#e8c068',H:'#b88a40',r:'#7a4a2a',s:'#f0c090',S:'#c89068',e:INK,b:'#4a86b8',B:'#34587f',p:'#6a4a3a',P:'#4a3226',k:'#3a2a20'};
const MEN_ROWS=["....gggggg......","...gggggggg.....","..GGGGGGGGGG....","...wsssssss.....","...wsssesss.....","...wwsssss......","...wwwwwww......","....wwwww.......","....oooooo......","...oooooooo.....","...oOooooOo.....","...oOooooOo.....","....OOOOOO......","....tttttt......","....tttttT......","....tt..tT......","....tt..tT......","....kk..kk......","...kkk..kkk....."];
const MEN_PAL={g:'#4f9a5a',G:'#2f6a3a',w:'#f2eee6',s:'#e8b080',e:INK,o:'#d8803a',O:'#a85a24',t:'#7a7a8a',T:'#54545f',k:'#3a2a20'};
let FISHER,MENTOR;
/* décors d'aquarium */
const DSPR=[];
function mkDecor(){
  const D=(k,w,h,fn)=>{DSPR[k]=K.canvas(w,h,fn);};
  D('weed',14,22,g=>{for(let s=0;s<3;s++){const bx=3+s*4;for(let y=0;y<20;y++){px(g,bx+rd(M.sin(y*.4+s)*1.5),21-y,s===1?'#4f9a44':'#3a7a38',2,1);}}px(g,3,20,'#8ccc60',1,3);});
  D('kelp',12,34,g=>{for(let y=0;y<32;y++){const x=5+rd(M.sin(y*.3)*3);px(g,x,33-y,'#2f7a4a',3,1);px(g,x,33-y,'#5ab070',1,1);if(y%7===3){ell(g,x+(y%2?-3:5),33-y,2,1,'#3f8a54');}}});
  D('peb',18,9,g=>{ell(g,5,6,4,2,INK);ell(g,5,6,3,2,'#9aa0aa');px(g,4,5,'#cfd4da',2,1);ell(g,12,6,3,2,INK);ell(g,12,6,2,2,'#8a92a0');ell(g,9,3,2,1,INK);ell(g,9,3,1,1,'#a8b0b8');});
  D('rock',24,18,g=>{ell(g,12,11,11,6,INK);ell(g,12,11,10,5,'#7a8290');ell(g,10,9,7,3,'#9aa2b0');ell(g,18,13,5,2,'#5e6672');px(g,6,6,'#5aa04a',6,2);px(g,8,5,'#7ac060',3,1);});
  D('shell',16,14,g=>{ell(g,8,8,7,5,INK);ell(g,8,8,6,4,'#f4b8c0');for(let i=-4;i<=4;i+=2)line(g,8,12,8+i,5,'#d8808c');px(g,6,6,'#fff0f0',2,1);px(g,6,12,'#d8808c',5,1);});
  D('coral',22,24,g=>{const br=[[11,23,11,12],[11,16,5,8],[11,14,18,6],[5,8,3,3],[18,6,20,2],[11,12,12,3]];br.forEach(b=>{line(g,b[0],b[1],b[2],b[3],'#e0607a');line(g,b[0]+1,b[1],b[2]+1,b[3],'#f088a0');px(g,b[2],b[3],'#ffd0d8',2,2);});px(g,8,22,'#c0485f',7,2);});
  D('bubl',14,10,g=>{ell(g,7,7,6,3,INK);ell(g,7,7,5,2,'#8a92a0');ell(g,7,5,3,1,INK);px(g,6,5,'#b8c0cc',3,1);});
  D('chest',22,18,g=>{px(g,2,7,INK,18,10);px(g,3,8,'#9a6a3a',16,8);px(g,3,8,'#b8824a',16,2);ell(g,11,6,9,4,INK);ell(g,11,6,8,3,'#b8824a');px(g,3,10,'#6a4026',16,1);px(g,3,7,'#f2b630',16,1);px(g,9,9,'#f2b630',4,4);px(g,10,10,INK,2,2);px(g,5,3,'#f8d868',1,1);});
  D('castle',30,30,g=>{const sd='#e8d49a',sh='#c8aa66';px(g,2,14,INK,26,15);px(g,3,15,sd,24,13);px(g,3,24,sh,24,4);px(g,3,3,INK,8,13);px(g,4,4,sd,6,12);px(g,19,3,INK,8,13);px(g,20,4,sd,6,12);[4,7,20,23].forEach(x=>px(g,x,2,sd,2,2));px(g,12,20,INK,6,9);px(g,13,21,'#3a2a20',4,8);px(g,14,0,'#d9573f',5,3);px(g,14,0,INK,1,6);px(g,6,8,INK,2,3);px(g,22,8,INK,2,3);});
  D('lamp',12,26,g=>{px(g,5,10,INK,3,16);px(g,5,12,'#6a6a7a',2,14);ell(g,6,6,5,5,INK);ell(g,6,6,4,4,'#ffe08a');ell(g,6,6,2,2,'#fffbe0');px(g,3,1,INK,7,2);});
  D('arch',34,26,g=>{px(g,2,6,INK,30,20);for(let y=0;y<24;y++){for(let x=0;x<32;x++){const d=M.sqrt((x-16)*(x-16)/110+(y-24)*(y-24)/300);if(y>=4&&d>1)px(g,2+x,2+y,'#8a92a0');}}g.globalCompositeOperation='destination-out';ell(g,17,26,8,12,'#000');g.globalCompositeOperation='source-over';ell(g,17,26,8,12,'#0000');px(g,6,8,'#aab2c0',8,2);px(g,18,12,'#6a7280',8,2);px(g,4,20,'#5aa04a',5,2);});
  D('stat',18,34,g=>{px(g,3,28,INK,12,6);px(g,4,29,'#8a92a0',10,4);px(g,5,13,INK,8,16);px(g,6,14,'#a0a8b4',6,14);ell(g,9,9,4,4,INK);ell(g,9,9,3,3,'#b4bcc8');px(g,3,5,INK,12,2);px(g,5,3,INK,8,3);px(g,6,4,'#8a92a0',6,2);line(g,14,12,17,4,'#6a4a30');px(g,8,9,INK,1,1);});
}
/* ---------- décor et scènes (génération) ---------- */
const SPAL=[{l1:'#b6e07a',l2:'#86c45a',l3:'#4f9440',gr:'#8ccc60',gd:'#5aa045',fl:'#f4b8d0'},{l1:'#98d45a',l2:'#62aa42',l3:'#3a7c36',gr:'#74bc4a',gd:'#4a9040',fl:'#fff2a0'},{l1:'#f6c048',l2:'#e0842e',l3:'#a8481f',gr:'#b8a448',gd:'#8a7a34',fl:'#e8602a'},{l1:'#d8e4d0',l2:'#a8bcae',l3:'#6e8880',gr:'#a8b8a4',gd:'#7a9088',fl:'#ffffff'}];
function hillBand(g,col,base,amp,f,sd,bottom){g.fillStyle=col;for(let x=0;x<W;x++){const h=rd(base-amp*(M.sin(x*f+sd)*.5+.5+M.sin(x*f*2.3+sd*1.7)*.25));g.fillRect(x,h,1,bottom-h);}}
function bush(g,x,y,r,p){ell(g,x,y-r*.5,r,rd(r*.7),mix(p.l3,INK,.25));ell(g,x,y-r*.6,r-1,rd(r*.6),p.l3);ell(g,x-1,y-r*.8,rd(r*.75),rd(r*.45),p.l2);ell(g,x-2,y-r*.95,rd(r*.4),rd(r*.25),p.l1);}
function lump(g,cx,cy,rx,ry,p){ell(g,cx,cy+2,rx,ry,mix(p.l3,INK,.2));ell(g,cx,cy+1,rx-1,ry-1,p.l3);ell(g,cx-1,cy-1,rd(rx*.8),rd(ry*.75),p.l2);ell(g,cx-3,cy-3,rd(rx*.5),rd(ry*.42),p.l1);for(let i=0;i<rx;i++){const a=K.rnd()*6.28,r=K.rnd();px(g,cx+M.cos(a)*rx*.7*r,cy+M.sin(a)*ry*.7*r,K.rnd()<.5?p.l1:p.l3);}}
function tree(g,x,y,h,p,trunk){const tw=M.max(2,rd(h/9));g.fillStyle=INK;g.fillRect(x-1-fl(tw/2),y-rd(h*.5),tw+2,rd(h*.5));g.fillStyle=trunk||'#7a5436';g.fillRect(x-fl(tw/2),y-rd(h*.5),tw,rd(h*.5));g.fillStyle='#55391f';g.fillRect(x+fl(tw/2)-1,y-rd(h*.5),1,rd(h*.5));const cy=y-rd(h*.68),rx=rd(h*.32),ry=rd(h*.26);lump(g,x-rd(rx*.5),cy+2,rd(rx*.7),rd(ry*.8),p);lump(g,x+rd(rx*.5),cy+3,rd(rx*.7),rd(ry*.75),p);lump(g,x,cy-rd(ry*.4),rx,ry,p);}
function pine(g,x,y,h,c1,c2,c3){g.fillStyle=INK;g.fillRect(x-1,y-4,3,4);for(let r=0;r<h;r++){const seg=h/4,k=(r%seg)/seg,base=.3+.7*(r/h),hw=rd((1+k*7.5*base)*(h/30+.4));g.fillStyle=k>.8?c3:c2;g.fillRect(x-hw,y-h-3+r,hw*2+1,1);g.fillStyle=c1;g.fillRect(x-hw,y-h-3+r,M.max(1,rd(hw*.7)),1);}}
function reeds(g,x0,x1,y,n,c1,c2){for(let i=0;i<n;i++){const x=x0+rd(K.rnd()*(x1-x0)),h=8+rd(K.rnd()*14),lean=rd((K.rnd()-.5)*3);for(let j=0;j<h;j++){px(g,x+rd(lean*j/h),y-j,j>h*.7?c1:c2);}if(K.rnd()<.35){px(g,x+lean,y-h-3,'#7a4a2a',2,5);}}}
function bare(g,x,y,a,len,d,c){if(d<=0||len<2)return;const x2=x+M.cos(a)*len,y2=y+M.sin(a)*len;line(g,x,y,x2,y2,c);bare(g,x2,y2,a-.45-K.rnd()*.3,len*.72,d-1,c);bare(g,x2,y2,a+.45+K.rnd()*.3,len*.72,d-1,c);}
function mountain(g,cx,w,peak,base,c1,c2,snow){for(let x=cx-w;x<=cx+w;x++){if(x<0||x>=W)continue;const k=1-M.abs(x-cx)/w,h=rd(peak*k+M.sin(x*.4)*1.2+M.sin(x*.13)*2*k);const top=base-h;g.fillStyle=x<cx?c1:c2;g.fillRect(x,top,1,h);if(snow&&h>peak*.62){g.fillStyle=x<cx?'#f6fafc':'#d6e2ee';g.fillRect(x,top,1,rd((h-peak*.62)*.9)+1);if(((x+top)&1)===0&&h-peak*.62<8){g.fillStyle=x<cx?c1:c2;g.fillRect(x,top+rd((h-peak*.62)*.9),1,1);}}}}
function genScenery(z,s){
  K.seed(z*977+s*131+7);const p=SPAL[s],c=K.canvas(W,WY+44),g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const haze=mix('#a8c8d8','#ffffff',.2);
  if(z===0){
    hillBand(g,mix(p.l3,haze,.75),WY-44,22,.013,1,WY);hillBand(g,mix(p.l3,haze,.5),WY-30,17,.019,4,WY);
    for(let x=10;x<W;x+=14+rd(K.rnd()*10)){const h=20+rd(K.rnd()*14);tree(g,x,WY-10+rd(K.rnd()*4),h,{l1:mix(p.l1,haze,.2),l2:mix(p.l2,haze,.25),l3:mix(p.l3,haze,.2)});}
    // saule
    const wx=398,wy=WY-6;g.fillStyle=INK;g.fillRect(wx-4,wy-30,9,30);g.fillStyle='#6a4a30';g.fillRect(wx-3,wy-30,7,30);g.fillStyle='#4a3220';g.fillRect(wx+1,wy-30,2,30);
    lump(g,wx-14,wy-44,24,16,p);lump(g,wx+14,wy-46,24,16,p);lump(g,wx,wy-56,26,16,p);
    for(let i=0;i<46;i++){const x=wx-38+i*1.7,len=14+rd(K.rnd()*26);for(let j=0;j<len;j++){px(g,x+rd(M.sin(j*.2+i)*1),wy-50+j+(M.abs(x-wx)>26?8:0),j>len-4?p.l1:(j%5<2?p.l2:p.l3));}}
    reeds(g,300,360,WY,26,'#7a9a4a','#5a8a3a');reeds(g,430,480,WY,30,'#7a9a4a','#5a8a3a');
  } else if(z===1){
    mountain(g,110,90,70,WY-18,'#8a9cb8','#6e82a0',true);mountain(g,260,110,86,WY-18,'#92a4c0','#7488a6',true);mountain(g,400,80,60,WY-18,'#8a9cb8','#6e82a0',true);
    hillBand(g,mix(p.l3,'#8aa0b8',.55),WY-26,12,.02,2,WY);
    for(let x=4;x<W;x+=9+rd(K.rnd()*7)){const h=22+rd(K.rnd()*22);pine(g,x,WY-8+rd(K.rnd()*4),h,mix(p.l2,'#ffffff',.1),mix(p.l3,'#6a8a9a',.15),mix(p.l3,INK,.2));}
    // pont de pierre
    g.fillStyle=INK;g.fillRect(250,WY-24,110,10);g.fillStyle='#a0a6b0';g.fillRect(251,WY-23,108,8);g.fillStyle='#8a909c';g.fillRect(251,WY-17,108,2);
    for(const bx of [272,305,338]){ell(g,bx,WY-12,12,10,INK);ell(g,bx,WY-12,10,8,'#2a3a50');}
    g.fillStyle='#b8bec8';for(let i=0;i<20;i++)g.fillRect(253+i*5,WY-24,3,2);
  } else if(z===2){
    mountain(g,90,110,76,WY-12,'#b6cadc','#9ab2cc',true);mountain(g,250,130,96,WY-12,'#c0d2e2','#a2b8d0',true);mountain(g,420,100,70,WY-12,'#b6cadc','#9ab2cc',true);
    hillBand(g,'#b4c8d8',WY-18,7,.03,3,WY);
    for(let i=0;i<7;i++){const bx=20+rd(K.rnd()*440);bare(g,bx,WY-8,-1.57,14+rd(K.rnd()*8),4,'#3e3448');}
    // cabane de pêche sur glace
    const hx0=400,hy=WY-2;g.fillStyle=INK;g.fillRect(hx0-1,hy-26,34,26);g.fillStyle='#b8824a';g.fillRect(hx0,hy-25,32,24);g.fillStyle='#9a6a3a';for(let i=0;i<6;i++)g.fillRect(hx0+i*6,hy-25,1,24);g.fillStyle=INK;g.fillRect(hx0-3,hy-34,38,10);g.fillStyle='#d9573f';g.fillRect(hx0-2,hy-33,36,8);g.fillStyle='#ffffff';g.fillRect(hx0-2,hy-33,36,2);g.fillStyle=INK;g.fillRect(hx0+20,hy-44,6,10);g.fillStyle='#8a7a70';g.fillRect(hx0+21,hy-43,4,9);g.fillStyle=INK;g.fillRect(hx0+6,hy-19,10,10);g.fillStyle='#ffd878';g.fillRect(hx0+7,hy-18,8,8);g.fillStyle=INK;g.fillRect(hx0+11,hy-18,1,8);
    g.fillStyle='#dce8f2';for(let i=0;i<10;i++){const x=rd(K.rnd()*W);ell(g,x,WY-3,4+rd(K.rnd()*5),2+rd(K.rnd()*2),'#c8d8e6');ell(g,x-1,WY-4,3,1,'#f2f8fc');}
  } else {
    hillBand(g,mix('#4a7a50',haze,.45),WY-48,16,.02,2,WY);
    for(let x=0;x<W;x+=18){lump(g,x+rd(K.rnd()*8),WY-48+rd(K.rnd()*10),22,14,{l1:'#7aae58',l2:'#4f8a46',l3:'#2f6238'});}
    for(let x=10;x<W;x+=22+rd(K.rnd()*18)){const pxx=x,ph=34+rd(K.rnd()*16);for(let j=0;j<ph;j++){px(g,pxx+rd(M.sin(j*.12)*3),WY-4-j,j>ph-3?'#7a5a38':'#5e4326',2,1);}const tx0=pxx+rd(M.sin(ph*.12)*3),ty=WY-4-ph;for(let a=0;a<7;a++){const an=a*.9-1.4;let lx=tx0,ly=ty;for(let k=0;k<11;k++){lx+=M.cos(an)*1.2;ly+=M.sin(an)*.5+k*.07;px(g,lx,ly,k<7?'#4a9a4a':'#2f7a38',2,1);px(g,lx,ly-1,'#7aca60');}}}
    // racines échasses
    for(const rx of [20,70,150,230,300,370,440]){g.fillStyle='#4a3224';const top=WY-14+rd(K.rnd()*4);for(let k=0;k<4;k++){const dx=(k-1.5)*5;for(let y=top;y<WY+36;y++){const t=(y-top)/(WY+36-top),x=rx+dx*(t*1.2)+M.sin(y*.3+k)*1.2;px(g,x,y,k&1?'#4a3224':'#6a4a34',2,1);}}lump(g,rx,top-6,18,9,{l1:'#7aae58',l2:'#4f8a46',l3:'#2f6238'});}
    // cabane sur pilotis
    const bx0=372,by=WY-14;g.fillStyle=INK;g.fillRect(bx0-1,by-24,34,24);g.fillStyle='#c89a5a';g.fillRect(bx0,by-23,32,22);g.fillStyle='#a87a42';for(let i=0;i<8;i++)g.fillRect(bx0+i*4,by-23,1,22);g.fillStyle=INK;for(let r=0;r<10;r++)g.fillRect(bx0-4+r,by-34+r,40-r*2,1);for(let r=0;r<9;r++){g.fillStyle=r<2?'#e8c868':'#c8a040';g.fillRect(bx0-3+r,by-33+r,38-r*2,1);}g.fillStyle=INK;g.fillRect(bx0+12,by-14,8,13);g.fillStyle='#4a2a1a';g.fillRect(bx0+13,by-13,6,12);
    for(const pxp of [bx0+2,bx0+28]){g.fillStyle=INK;g.fillRect(pxp-1,by,5,60);g.fillStyle='#6a4a34';g.fillRect(pxp,by,3,60);}
    // lianes
    for(let i=0;i<26;i++){const x=rd(K.rnd()*W),len=10+rd(K.rnd()*28);for(let j=0;j<len;j++)px(g,x+rd(M.sin(j*.3+i)),WY-60+j,j>len-3?'#8acc60':'#3a7a3a');}
  }
  // rive gauche (herbe + terre)
  g.fillStyle=INK;g.fillRect(0,WY-12,48,13);g.fillStyle=z===2?'#c8d6e0':p.gd;g.fillRect(0,WY-11,46,3);g.fillStyle=z===2?'#e8f0f6':p.gr;g.fillRect(0,WY-11,46,2);g.fillStyle=z===2?'#a8b6c4':'#8a6a46';g.fillRect(0,WY-8,46,8);
  for(let x=0;x<46;x+=2){px(g,x,WY-12+(hs(x)%2),z===2?'#f2f8fc':p.gr);if(hs(x*3)%5===0)px(g,x,WY-14,p.fl);}
  bush(g,12,WY-10,10,p);bush(g,34,WY-9,7,p);
  // rive droite
  for(let x=W-52;x<W;x++){const h=M.max(0,rd((x-(W-52))*.22));g.fillStyle=INK;g.fillRect(x,WY-4-h-1,1,6+h);g.fillStyle=z===2?'#c8d6e0':p.gd;g.fillRect(x,WY-4-h,1,3);g.fillStyle=z===2?'#e8f0f6':p.gr;g.fillRect(x,WY-4-h,1,1);g.fillStyle=z===2?'#a8b6c4':'#8a6a46';g.fillRect(x,WY-1-h,1,h+2);}
  if(z!==3)reeds(g,W-90,W-40,WY,18,'#7a9a4a','#5a8a3a');
  c.zs=z;return c;
}
const SC={},REFL={},UW={},SKYC={};
function getScenery(z){const s=season(S.day),k=z*10+s;if(!SC[k]){SC[k]=genScenery(z,s);REFL[k]=K.canvas(W,34,g=>{g.translate(0,34);g.scale(1,-1);g.drawImage(SC[k],0,-(WY-34));});}return k;}
function seabedY(z,x){if(x<46)return WY+10;const t=(x-46)/(W-46);return rd(166+t*50+M.sin(x*.05+z)*3+(z===1?M.sin(x*.13)*3:0));}
function genUW(z){
  K.seed(z*53+9);const Z=ZONES[z],hh=H-WY,c=K.canvas(W,hh),g=c.getContext('2d');
  for(let y=0;y<hh;y++){const t=M.min(1,y/(hh*.85));g.fillStyle=mix(Z.wa,Z.wb,t);g.fillRect(0,y,W,1);if(y%4===1&&y>6){dith(g,0,y,W,1,mix(Z.wa,Z.wb,M.min(1,t+.06)),y>>2);}}
  // fond
  for(let x=0;x<W;x++){const by=seabedY(z,x)-WY;g.fillStyle=INK;g.fillRect(x,by-1,1,hh);g.fillStyle=Z.sand;g.fillRect(x,by,1,hh);g.fillStyle=mix(Z.sand,'#ffffff',.25);g.fillRect(x,by,1,1);g.fillStyle=Z.sandD;g.fillRect(x,by+5,1,hh);g.fillStyle=mix(Z.sandD,INK,.35);g.fillRect(x,by+14,1,hh);}
  dith(g,0,0,0,0,'#000');
  for(let i=0;i<110;i++){const x=rd(K.rnd()*W),by=seabedY(z,x)-WY,y=by+2+rd(K.rnd()*16);px(g,x,y,K.rnd()<.5?mix(Z.sand,'#ffffff',.3):Z.sandD);}
  for(let i=0;i<22;i++){const x=50+rd(K.rnd()*420),by=seabedY(z,x)-WY;ell(g,x,by+1,2+rd(K.rnd()*4),2,INK);ell(g,x,by+1,1+rd(K.rnd()*4),1,'#8a92a0');px(g,x-1,by,'#c0c8d0');}
  // terre rive gauche
  g.fillStyle=INK;g.fillRect(0,0,47,hh);g.fillStyle='#8a6a46';g.fillRect(0,0,46,hh);for(let i=0;i<120;i++)px(g,rd(K.rnd()*45),rd(K.rnd()*hh),K.rnd()<.5?'#6a4c30':'#a88458');
  // ponton : poteaux
  for(const pxp of [60,96]){g.fillStyle=INK;g.fillRect(pxp-1,-1,7,seabedY(z,pxp)-WY+4);g.fillStyle='#6a4a30';g.fillRect(pxp,0,5,seabedY(z,pxp)-WY+3);g.fillStyle='#4a3220';g.fillRect(pxp+3,0,2,seabedY(z,pxp)-WY+3);for(let y=4;y<60;y+=10)px(g,pxp+1,y,'#7aa860',2,1);}
  if(z===3)for(const rx of [230,300,370,440]){const top=0;for(let k=0;k<4;k++){const dx=(k-1.5)*5;const by=seabedY(z,rx)-WY;for(let y=top;y<by+2;y++){const t=y/(by+2);px(g,rx+dx*(1+t)+M.sin(y*.3+k)*1.2,y,k&1?'#3a281c':'#5a3e2a',3,1);}}}
  return c;
}
function getUW(z){return UW[z]||(UW[z]=genUW(z));}
function mkWeeds(z){const a=[];K.seed(z*17+3);for(let i=0;i<13;i++){const x=60+rd(K.rnd()*410);a.push({x,y:seabedY(z,x)+1,h:10+rd(K.rnd()*18),c:z===3?['#5a8a3a','#8aac4a']:z===2?['#4a8a8a','#78b8b0']:['#3f8a48','#78c060'],ph:K.rnd()*6});}return a;}
const WEEDS=[0,1,2,3].map(mkWeeds);
function weedSpr(h,c){return K.canvas(7,h,g=>{for(let y=0;y<h;y++){const x=3+rd(M.sin(y*.5)*1.5),w=y<h*.3?2:1;px(g,x,h-1-y,c[0],w+1,1);px(g,x,h-1-y,c[1],1,1);}});}
const WSPR={};
/* ---------- monde : ciel, eau, ponton, météo ---------- */
const G={ph:'idle',pw:0,pd:1,bx:300,bob:0,fl:{t:0,dur:.7,x0:0,x1:0},wait:0,biteAt:0,bt:0,fish:null,fsz:0,band:0,appr:null,fg:null,res:null,msg:'',msgT:0,nib:0,hold:false,rip:[],amb:[],bub:[],rain:[],leaf:[],birds:[],fly:[],lastAmbKind:'',acc:0,tipPulse:0,shake:0,pend:null};
const SKYK=[[0,'#0b1030','#1c2650'],[5,'#1c2a5c','#6a4a78'],[6.5,'#5a7ab8','#f4b080'],[8,'#78b4e0','#cfe8f0'],[12,'#5aa4e0','#bfe4f4'],[17,'#6aa8d8','#f0d8a8'],[19,'#8a6a9a','#f09060'],[20.5,'#2a3068','#8a5a78'],[22,'#0b1030','#1c2650'],[24,'#0b1030','#1c2650']];
function skyAt(h,wx){let i=0;while(i<SKYK.length-2&&h>=SKYK[i+1][0])i++;const a=SKYK[i],b=SKYK[i+1],t=(h-a[0])/(b[0]-a[0]);let top=mix(a[1],b[1],t),bot=mix(a[2],b[2],t);const g=[0,.3,.5,.55][wx];if(g){const gr=h>5&&h<20?'#aab4bc':'#2a3040';top=mix(top,gr,g);bot=mix(bot,gr,g);}return [top,bot];}
function getSky(){const h=S.tm/60,wx=curWx(),key=fl(S.tm/12)+wx*5000;if(SKYC.key!==key){const [t,b]=skyAt(h,wx);SKYC.cv=K.canvas(W,WY,g=>{for(let y=0;y<WY;y++){g.fillStyle=mix(t,b,y/WY);g.fillRect(0,y,W,1);}});SKYC.key=key;}return SKYC.cv;}
function lightOf(h){if(h>=7&&h<18)return [0,'#000'];if(h>=18&&h<20){const t=(h-18)/2;return [.07+.2*t,mix('#ff9a50','#2a3a80',t)];}if(h>=20&&h<22){const t=(h-20)/2;return [.27+.17*t,mix('#2a3a80','#0e1a44',t)];}if(h>=4&&h<7){const t=(h-4)/3;return [.44-.37*t,mix('#0e1a44','#ffb070',t)];}return [.44,'#0e1a44'];}
const isNight=h=>h>=19.5||h<5;
const STARS=[];for(let i=0;i<48;i++)STARS.push([hs(i*3)%W,hs(i*7+1)%(WY-30),hs(i*11)%100]);
function mkCloud(w,h,c1,c2){return K.canvas(w,h,g=>{const n=3+(w>40?2:0);for(let i=0;i<n;i++){const cx=rd(w*(.27+.46*i/(n-1))),cy=rd(h*.62)-(i%2)*3,r=rd(h*.26+(i%3)*2);ell(g,cx,cy+2,r+3,r-1,c2);}for(let i=0;i<n;i++){const cx=rd(w*(.27+.46*i/(n-1))),cy=rd(h*.58)-(i%2)*3,r=rd(h*.26+(i%3)*2);ell(g,cx,cy,r+2,r-1,c1);}});}
const CLW=[mkCloud(46,20,'#ffffff','#d8e4ee'),mkCloud(70,26,'#ffffff','#d8e4ee'),mkCloud(36,16,'#ffffff','#d8e4ee'),mkCloud(58,22,'#ffffff','#d8e4ee')];
const CLG=[mkCloud(46,20,'#c8d0d8','#9aa4b0'),mkCloud(70,26,'#c0c8d2','#929cac'),mkCloud(36,16,'#c8d0d8','#9aa4b0'),mkCloud(58,22,'#c0c8d2','#929cac')];
const CLOUDS=[];for(let i=0;i<7;i++)CLOUDS.push({x:i*70+hs(i)%40,y:10+hs(i*5)%46,v:3+hs(i*9)%7,s:i%4});
function mkFogBand(h,col){return K.canvas(8,h,g=>{for(let y=0;y<h;y++){const a=M.sin(y/h*M.PI);g.globalAlpha=a*a;g.fillStyle=col;g.fillRect(0,y,8,1);}});}
const FOGB=[mkFogBand(40,'#eef4f6'),mkFogBand(46,'#e6eef2')];
const WISP=[0,1,2,3,4].map(i=>K.canvas(90,18,g=>{g.globalAlpha=.5;for(let k=0;k<4;k++)ell(g,18+k*18,9+(k%2)*2,22,6,'#f0f6f8');}));
function wxIconIdx(){return curWx();}
function drawSkyAndSun(){
  const h=S.tm/60,wx=curWx();ctx.drawImage(getSky(),0,0);
  const [la]=lightOf(h);
  if(isNight(h)||la>.2){const sa=M.min(1,la*3)*(wx===0?1:wx===1?.5:.2);ctx.globalAlpha=M.max(0,sa);for(const s of STARS){const tw=(M.sin(K.t*2+s[2])>.2)?1:0;px(ctx,s[0],s[1],tw?'#fff6d0':'#9aa8d0');}ctx.globalAlpha=1;}
  if(S.zone===2&&isNight(h)&&wx<2){for(let x=0;x<W;x+=3){const a=M.sin(x*.03+K.t*.4)*.5+.5,y=24+rd(M.sin(x*.02+K.t*.3)*14),hh=14+rd(a*22);ctx.globalAlpha=.1+a*.12;R(x,y,3,hh,x%9<4?'#6ae8b0':'#80a8ff');}ctx.globalAlpha=1;}
  let u,sun=h>=6&&h<19.2;
  if(sun)u=(h-6)/13.2;else u=((h>=19.2?h-19.2:h+4.8))/10.8;
  const sx=rd(30+u*420),sy=rd(WY-18-M.sin(u*M.PI)*72),vis=wx===0?1:wx===1?.55:.2;
  ctx.globalAlpha=vis*.18;ell(ctx,sx,sy,sun?20:14,sun?20:14,sun?'#fff0a0':'#dce8ff');ell(ctx,sx,sy,sun?14:10,sun?14:10,sun?'#fff0a0':'#dce8ff');ctx.globalAlpha=vis;
  if(sun){ell(ctx,sx,sy,8,8,'#fff4b0');ell(ctx,sx,sy,6,6,'#ffe070');}else{ell(ctx,sx,sy,6,6,'#f4f0d8');ell(ctx,sx+2,sy-1,5,5,'#0000');px(ctx,sx-2,sy-1,'#d8d4b8',2,2);px(ctx,sx+1,sy+2,'#d8d4b8',2,1);}
  ctx.globalAlpha=1;
  const gray=wx>=1;const arr=gray?CLG:CLW,cnt=wx===0?3:7;
  for(let i=0;i<cnt;i++){const c=CLOUDS[i];const cw=arr[c.s].width;ctx.globalAlpha=(wx===0?.9:.95)*(isNight(h)?.8:1);ctx.drawImage(arr[c.s],rd(((c.x+K.t*c.v)%(W+cw+40))-cw-20),c.y);}
  ctx.globalAlpha=1;
}
function fogAmount(){const h=S.tm/60,wx=curWx();let a=[.04,.1,.2,.5][wx];if(h>=5&&h<9)a+=M.sin((h-5)/4*M.PI)*.3;if(S.zone===3)a+=.08;if(S.zone===0)a+=.04;return M.min(.78,a);}
function drawFog(){const a=fogAmount();if(a<.03)return;
  ctx.globalAlpha=a*.9;const o=rd(K.t*3);for(let x=0;x<W;x+=8)ctx.drawImage(FOGB[0],x,WY-34);ctx.globalAlpha=a*.7;for(let x=0;x<W;x+=8)ctx.drawImage(FOGB[1],x,WY-6);
  ctx.globalAlpha=a*.8;for(let i=0;i<5;i++){ctx.drawImage(WISP[i],rd(((i*110+K.t*(4+i*1.5))%(W+180))-90),WY-26+i*7+rd(M.sin(K.t*.3+i)*3));}ctx.globalAlpha=1;}
/* eau */
function drawWater(){
  const z=S.zone,Z=ZONES[z];ctx.drawImage(getUW(z),0,WY);
  const k=getScenery(z);
  // reflet
  ctx.globalAlpha=z===2?.14:.3;for(let i=0;i<17;i++){const sx=rd(M.sin(K.t*1.2+i*.7)*(1+i*.12));ctx.drawImage(REFL[k],0,i*2,W,2,sx+(z===1?rd(K.t*6)%2:0),WY+1+i*2,W,2);}ctx.globalAlpha=1;
  // rayons
  const [la]=lightOf(S.tm/60),day=1-M.min(1,la*2.4);
  if(day>.1&&curWx()<2){for(let r=0;r<3;r++){const x0=120+r*130+rd(M.sin(K.t*.3+r)*10);ctx.globalAlpha=.07*day;for(let y=0;y<90;y+=2)R(x0+y*.45,WY+4+y,16-y*.1,2,'#ffffff');}ctx.globalAlpha=1;}
  // courant
  if(z===1){ctx.globalAlpha=.3;for(let i=0;i<22;i++){const x=((hs(i*5)%W)+K.t*(18+hs(i)%14))%W,y=WY+5+(hs(i*9)%70);R(x-6,y,8+hs(i)%6,1,'#ffffff');}ctx.globalAlpha=1;}
  if(z===3){for(let i=0;i<20;i++){const x=hs(i*13)%W,y=WY+10+(hs(i*7)%80)+rd(M.sin(K.t*.6+i)*3);ctx.globalAlpha=.25;px(ctx,x,y,'#c8e0a0',2,2);}ctx.globalAlpha=1;}
  // plantes
  for(const w of WEEDS[z]){const key=z+'_'+w.h;const s=WSPR[key]||(WSPR[key]=weedSpr(w.h,w.c));for(let j=0;j<w.h;j+=2){const dx=rd(M.sin(K.t*1.4+w.ph+j*.22)*(j/w.h)*3.5)+(z===1?rd(j/w.h*2):0);ctx.drawImage(s,0,M.max(0,w.h-2-j),7,2,w.x+dx,w.y-j-2,7,2);}}
  // bulles
  for(const b of G.bub){px(ctx,b.x+rd(M.sin(b.y*.2+b.p)),b.y,'rgba(255,255,255,.55)',1,1);if(b.r)px(ctx,b.x+rd(M.sin(b.y*.2+b.p)),b.y-1,'rgba(255,255,255,.3)',2,1);}
}
function drawSurface(){
  const z=S.zone;
  if(z===2){// glace
    R(118,WY-1,W-118,7,'#d4eaf6');R(118,WY-1,W-118,1,'#f4fbff');R(118,WY+2,W-118,2,'#b4d6ea');R(118,WY+5,W-118,2,'#7ab4d4');R(118,WY+6,W-118,1,'#4a86ac');
    for(let x=122;x<W;x+=11){if(hs(x)%3===0)px(ctx,x,WY+(hs(x*3)%3),'#ffffff',3,1);}
    ctx.globalAlpha=.5;for(let i=0;i<6;i++){const x=150+i*58+(hs(i)%20);line(ctx,x,WY,x+8,WY+3,'#8ab8d4');line(ctx,x+8,WY+3,x+6,WY+6,'#8ab8d4');}ctx.globalAlpha=1;
    const sp=(M.sin(K.t*2)>.7)?1:0;if(sp)px(ctx,200+rd(K.t*13)%250,WY-1,'#ffffff');
    if(G.ph==='wait'||G.ph==='bite'||G.ph==='fight'||G.ph==='flight'&&G.fl.t>=G.fl.dur-.05){ell(ctx,G.bx,WY+2,10,3,'#cfe6f2');ell(ctx,G.bx,WY+2,8,2,'#2a6a90');ell(ctx,G.bx,WY+2,5,1,'#16486a');}
    return;}
  for(let x=0;x<W;x+=3){const s=M.sin(x*.07+K.t*1.6+(z===1?x*.01:0));if(s>.15){R(x,WY,3,1,'#ffffff');ctx.globalAlpha=.4;R(x,WY,3,1,'#d8f0f8');ctx.globalAlpha=1;}else if(s<-.5)R(x,WY+1,2,1,'rgba(20,50,70,.3)');}
  R(46,WY,W-46,1,'rgba(255,255,255,.35)');
  ctx.globalAlpha=.55;for(let i=0;i<26;i++){const t=(K.t*.8+i*.37)%1.6;if(t<.5){const x=60+(hs(i*17+fl(K.t*.8/1.6+i))%400),y=WY+3+(hs(i*5+fl(K.t*.5))%90);px(ctx,x,y,'#ffffff',t<.25?2:1,1);}}ctx.globalAlpha=1;
  if(z===0){for(const l of [[170,3],[215,5],[268,2],[330,6],[392,4],[440,1]]){const bx=l[0]+rd(M.sin(K.t*.4+l[1])*2),by=WY+1+(l[1]%3);ell(ctx,bx,by,6,2,INK);ell(ctx,bx,by,5,1,'#4f9a44');px(ctx,bx+2,by,'#79bcc6',2,1);if(l[1]%2){px(ctx,bx-1,by-2,'#f4b8d0',3,2);px(ctx,bx,by-3,'#fff0f4',1,1);}}}
  for(const r of G.rip){const a=1-r.t/r.life;if(a<=0)continue;const rx=2+rd(r.t*r.sp),ry=M.max(1,rd(rx*.28));ctx.globalAlpha=a*.7;ctx.fillStyle='#ffffff';for(let k=0;k<28;k++){const an=k/28*6.283;ctx.fillRect(rd(r.x+M.cos(an)*rx),rd(WY+1+M.sin(an)*ry),1,1);}ctx.globalAlpha=1;}
}
function addRip(x,sp,life){G.rip.push({x:x,t:0,sp:sp||18,life:life||1.2});if(G.rip.length>30)G.rip.shift();}
/* ponton et personnages */
function drawDock(){
  const y=WY-6,ni=lightOf(S.tm/60)[0]>.12;
  R(44,y-1,80,8,INK);R(45,y,78,2,'#d29c62');R(45,y+2,78,3,'#a8723e');R(45,y+5,78,1,'#6e4626');
  for(let x=54;x<122;x+=9)R(x,y,1,5,'#7a4e2a');for(let x=49;x<122;x+=18){px(ctx,x,y+1,'#f0c890',2,1);}
  R(118,y+1,5,10,INK);R(119,y+2,3,9,'#6a4a30');
  // lanterne
  R(46,y-30,4,30,INK);R(47,y-30,2,30,'#6a4a30');R(43,y-37,10,9,INK);R(44,y-36,8,7,ni?'#ffe27a':'#d8c690');if(ni)R(46,y-34,4,3,'#fffbe0');R(42,y-39,12,3,INK);R(43,y-39,10,1,'#8a5a3a');
  // seau
  const bx=76,by=y-9;R(bx,by,13,9,INK);R(bx+1,by+1,11,7,'#b57c4e');R(bx+1,by+3,11,1,'#6a4026');R(bx+1,by+6,11,1,'#6a4026');R(bx-1,by,15,2,INK);R(bx,by,13,1,'#d8a070');
  const n=M.min(3,S.inv.length);for(let i=0;i<n;i++){const f=FISHES[S.inv[S.inv.length-1-i].id];R(bx+2+i*4,by-3-(i%2),3,4,INK);R(bx+3+i*4,by-2-(i%2),1,3,f.fin);}
}
let hand={x:0,y:0};
function drawFisher(){
  const fx=98,feet=WY-6,breath=(K.t%2.4<1.2)?0:1;
  const sx=fx-1,sy=feet-21;
  ctx.drawImage(FISHER,0,0,FISHER.width,15,sx,sy+breath,FISHER.width,15);ctx.drawImage(FISHER,0,15,FISHER.width,FISHER.height-15,sx,sy+15,FISHER.width,FISHER.height-15);
  let a=-1.0,bend=0,hx=fx+12,hy=feet-11;
  const ph=G.ph;
  if(ph==='charge'){a=-1.0-1.5*G.pw;hx-=rd(2*G.pw);}
  else if(ph==='flight'){const u=G.fl.t/G.fl.dur;a=u<.2?-2.3+u/.2*1.8:-.62;bend=u<.2?0:M.max(0,.4-u);}
  else if(ph==='wait'){a=-.62;bend=.05+(G.nib>0?M.sin(K.t*40)*.05:0);}
  else if(ph==='bite'){a=-.5;bend=.35+M.sin(K.t*45)*.08;}
  else if(ph==='fight'){const p=G.fg.p;a=-.75+M.sin(K.t*13)*.04;bend=.5+M.sin(K.t*17)*.08;if(G.fg.shake>0)hx+=rd(M.sin(K.t*60));}
  hand.x=hx;hand.y=hy;
  const rod=RODS[S.rod],L=34+S.rod*3,ca=M.cos(a),sa=M.sin(a);
  // bras
  line(ctx,fx+8,feet-12,hx,hy,'#4a86b8');line(ctx,fx+8,feet-13,hx,hy-1,'#34587f');R(hx-1,hy-1,3,3,INK);R(hx-1,hy-1,2,2,'#f0c090');
  let tipx=hx,tipy=hy;
  const N=L;for(let k=0;k<=N;k++){const t=k/N,x=hx-ca*5+ca*(L+5)*t,y=hy-sa*5+sa*(L+5)*t+bend*14*t*t;ctx.fillStyle=INK;ctx.fillRect(rd(x)-1,rd(y)-1,3,3);}
  for(let k=0;k<=N;k++){const t=k/N,x=hx-ca*5+ca*(L+5)*t,y=hy-sa*5+sa*(L+5)*t+bend*14*t*t;ctx.fillStyle=t<.22?'#6a4a30':(k%7===3?rod.dk:rod.col);ctx.fillRect(rd(x),rd(y),2,2);tipx=x;tipy=y;}
  const rx=hx+ca*8,ry=hy+sa*8;ell(ctx,rx,ry+3,3,3,INK);ell(ctx,rx,ry+3,2,2,REELS[S.reel].col);px(ctx,rx-1,ry+2,'#ffffff');
  px(ctx,tipx,tipy,'#fff6e0');G.tip={x:rd(tipx)+1,y:rd(tipy)};
}
function bobberPos(){
  if(G.ph==='flight'){const u=G.fl.t/G.fl.dur,x0=G.tip.x,x1=G.fl.x1;return {x:rd(x0+(x1-x0)*u),y:rd(G.tip.y+(WY-G.tip.y)*u*u-M.sin(u*M.PI)*60*(.4+(x1-x0)/400))};}
  let dip=0;if(G.ph==='wait'){dip=M.sin(K.t*2.4)*1+(G.nib>0?M.sin(K.t*30)*2:0);}else if(G.ph==='bite')dip=5+M.sin(K.t*25)*1;else if(G.ph==='fight')dip=2+M.sin(K.t*20)*1;
  return {x:G.bx,y:WY-2+rd(dip)};
}
const DEPTH=[24,40,60];
function drawLineAndBobber(){
  const col='rgba(255,252,240,.8)',tp=G.tip||{x:130,y:80};
  if(G.ph==='idle'||G.ph==='charge'||G.ph==='result'){const ex=tp.x,ey=tp.y+14;ctx.globalAlpha=.8;line(ctx,tp.x,tp.y,ex,ey,'#fff6e0');ctx.globalAlpha=1;px(ctx,ex,ey,'#cfd4dc',1,2);ctx.drawImage(BSPR[S.bait<0?0:S.bait],ex-3,ey+1,6,6);return;}
  const b=bobberPos();
  const sag=G.ph==='fight'?3:G.ph==='flight'?4:12;
  let pxp=tp.x,pyp=tp.y;ctx.globalAlpha=.85;
  for(let i=1;i<=18;i++){const t=i/18,x=tp.x+(b.x-tp.x)*t,y=tp.y+(b.y-4-tp.y)*t+M.sin(t*M.PI)*sag*(G.ph==='bite'?.5:1);line(ctx,pxp,pyp,x,y,'#fff6e0');pxp=x;pyp=y;}ctx.globalAlpha=1;
  if(G.ph==='flight')return drawBob(b.x,b.y);
  // sous l'eau
  const d=DEPTH[G.band];ctx.globalAlpha=.55;R(b.x,b.y+2,1,d-(b.y-WY)+2,'#fff6e0');ctx.globalAlpha=1;
  const hy=WY+d+(G.ph==='bite'?3:0);
  px(ctx,b.x-1,hy,'#cfd4dc',3,1);px(ctx,b.x+1,hy,'#cfd4dc',1,3);
  if(G.ph!=='fight'||!G.fg.fishVis)ctx.drawImage(BSPR[S.gold>0?8:(S.bait<0?0:S.bait)],b.x-7,hy+1,14,14);
  drawBob(b.x,b.y);
}
function drawBob(x,y){R(x-3,y-5,7,10,INK);R(x-2,y-4,5,4,'#d9573f');R(x-2,y,5,4,'#fff6e0');R(x-2,y-4,2,2,'#f48a74');R(x-1,y-8,1,3,INK);}
function drawAmbient(){
  for(const a of G.amb){const sp=SPR.sil[a.f],c=a.vx<0?SPR.silL[a.f]:sp;ctx.globalAlpha=.42*M.min(1,a.life*2)*M.min(1,(a.maxl-a.age)*2);ctx.drawImage(c,rd(a.x-c.width/2),rd(a.y-c.height/2+M.sin(K.t*2+a.ph)*1.5));}
  ctx.globalAlpha=1;
  if(G.appr){const a=G.appr,c=SPR.fish[a.f.id];ctx.globalAlpha=.85;ctx.drawImage(c,rd(a.x-c.width/2),rd(a.y-c.height/2));ctx.globalAlpha=1;}
  if(G.ph==='fight'&&G.fg.fishVis){const c=G.fg.dirL?SPR.fishL[G.fish.id]:SPR.fish[G.fish.id];ctx.drawImage(c,rd(G.fg.fx-c.width/2),rd(G.fg.fy-c.height/2));}
}
function drawWeatherFront(){
  const wx=curWx();
  if(wx===2){ctx.fillStyle='rgba(205,225,245,.7)';for(const d of G.rain){ctx.fillRect(rd(d.x),rd(d.y),1,4);ctx.fillRect(rd(d.x)-1,rd(d.y)+4,1,2);}}
  const s=season(S.day);
  if((s===0||s===2)&&wx<3){for(const l of G.leaf){ctx.fillStyle=s===0?'#f4b8d0':(l.c?'#e0842e':'#f6c048');ctx.fillRect(rd(l.x),rd(l.y),2,2);ctx.fillRect(rd(l.x)+1,rd(l.y)+1,1,1);}}
  const h=S.tm/60;if(wx<2&&h>6&&h<18)for(const b of G.birds){const f=(K.t*8+b.p)%2<1;px(ctx,b.x-2,b.y+(f?0:1),INK,2,1);px(ctx,b.x,b.y+(f?1:0),INK,1,1);px(ctx,b.x+1,b.y+(f?0:1),INK,2,1);}
}
function drawLightOverlay(){
  const h=S.tm/60,[a,c]=lightOf(h);
  const wx=curWx();let extra=wx===2?.1:wx===1?.04:0;
  if(a+extra>0){ctx.globalAlpha=M.min(.7,a+extra);R(0,0,W,BAR,wx===2&&a<.2?'#40506a':c);ctx.globalAlpha=1;}
  if(a>.1||wx===2){const ga=M.min(1,a*2.2);if(ga>.05){const lx=48,ly=WY-40;ctx.globalAlpha=.1*ga;ell(ctx,lx,ly,34,26,'#ffd070');ell(ctx,lx,ly,22,16,'#ffd070');ctx.globalAlpha=.16*ga;ell(ctx,lx,ly,12,9,'#ffe8a0');ctx.globalAlpha=1;R(40,WY-5,16,1,'rgba(255,226,140,.45)');}}
  if(a>.2||(S.zone===3&&a>.05)){for(const f of G.fly){const b=(M.sin(K.t*3+f.p)>-.2)?1:.3;ctx.globalAlpha=.25*b;ell(ctx,f.x,f.y,3,3,'#e8ff80');ctx.globalAlpha=b;px(ctx,f.x,f.y,'#f6ffb0',2,2);}ctx.globalAlpha=1;}
}
function renderWorld(){
  drawSkyAndSun();
  ctx.drawImage(SC[getScenery(S.zone)],0,0);
  drawWater();drawFog();drawAmbient();
  drawSurface();
  drawDock();
  // mentor
  const mb=(K.t%3<1.5)?0:1;ctx.drawImage(MENTOR,0,0,MENTOR.width,13,55,WY-6-20+mb,MENTOR.width,13);ctx.drawImage(MENTOR,0,13,MENTOR.width,MENTOR.height-13,55,WY-6-20+13,MENTOR.width,MENTOR.height-13);
  R(70,WY-6-12,2,12,'#5e4326');line(ctx,66,WY-6-12,84,WY-6-34,'#8a6a3a');
  drawFisher();drawLineAndBobber();
  // ombres
  K.shadow(106,WY-5,9,2,.25);
  drawWeatherFront();
  drawLightOverlay();
}
function updateWorld(dt){
  const z=S.zone;
  for(const r of G.rip)r.t+=dt;G.rip=G.rip.filter(r=>r.t<r.life);
  // bulles
  if(G.bub.length<14&&M.random()<dt*3){const x=60+rd(M.random()*410);G.bub.push({x,y:seabedY(z,x)-2,p:M.random()*6,r:M.random()<.4});}
  for(const b of G.bub){b.y-=dt*(14+b.p*2);if(b.y<WY+3){b.y=-99;}}G.bub=G.bub.filter(b=>b.y>0);
  // poissons ambiants
  const pool=FISHES.filter(f=>f.z===z&&avail(f,hourNow(),season(S.day)));
  if(G.amb.length<(z===2?4:6)&&pool.length&&M.random()<dt*.8){const f=K.pick(pool);const d=M.random()<.5?1:-1;G.amb.push({f:f.id,x:d>0?120:W-10,y:WY+20+M.random()*(70),vx:d*(10+M.random()*16+(f.shape===2?6:0)),ph:M.random()*6,age:0,maxl:14+M.random()*10,life:1});}
  for(const a of G.amb){a.age+=dt;a.x+=a.vx*dt;a.life=M.min(1,a.life);const sb=seabedY(z,a.x)-8;if(a.y>sb)a.y-=10*dt;if(a.x<110&&a.vx<0)a.vx=-a.vx;if(a.x>W-8&&a.vx>0)a.vx=-a.vx;}
  G.amb=G.amb.filter(a=>a.age<a.maxl);
  // pluie
  const wx=curWx();
  if(wx===2){while(G.rain.length<90)G.rain.push({x:M.random()*(W+40),y:M.random()*WY,v:260+M.random()*80});for(const d of G.rain){d.y+=d.v*dt;d.x-=d.v*.12*dt;if(d.y>WY+M.random()*3){if(M.random()<.5)addRip(d.x<W?M.max(50,d.x):60,12,.6);d.y=-5;d.x=M.random()*(W+40);}}}else G.rain.length=0;
  const s=season(S.day);
  if((s===0||s===2)&&wx<3){while(G.leaf.length<14)G.leaf.push({x:M.random()*W,y:M.random()*WY,vx:8+M.random()*10,vy:10+M.random()*10,p:M.random()*6,c:M.random()<.5});for(const l of G.leaf){l.x+=(l.vx+M.sin(K.t+l.p)*8)*dt;l.y+=l.vy*dt;if(l.y>WY){l.y=-4;l.x=M.random()*W;}if(l.x>W)l.x=0;}}else G.leaf.length=0;
  // oiseaux
  if(S.tm/60>6&&S.tm/60<18&&wx<2){if(G.birds.length<3&&M.random()<dt*.08)G.birds.push({x:-6,y:20+M.random()*40,v:30+M.random()*20,p:M.random()*6});}
  for(const b of G.birds){b.x+=b.v*dt;b.y+=M.sin(K.t+b.p)*4*dt;}G.birds=G.birds.filter(b=>b.x<W+8);
  // lucioles
  const night=z!==2&&wx<2&&(lightOf(S.tm/60)[0]>.2||z===3);if(night&&G.fly.length<16)G.fly.push({x:M.random()*W,y:WY-60+M.random()*70,p:M.random()*6,vx:0,vy:0});for(const f of G.fly){f.x+=M.sin(K.t*.7+f.p)*10*dt;f.y+=M.cos(K.t*.9+f.p*2)*8*dt;}if(!night)G.fly.length=0;
}
/* ---------- logique de pêche ---------- */
const inp={press:false,down:false};
const TO={on:false,t:0,dur:90,score:0,riv:[],res:null,n:0};
const curBait=()=>S.bait>=0&&S.baits[S.bait]>0?BAITS[S.bait]:null;
const goldOn=()=>S.gold>0;
function biteSpeed(){let s=curBait()?curBait().speed:.7;if(goldOn())s*=1.8;if(curWx()===2)s*=1.2;return s;}
function pickFish(z,band){
  const h=hourNow(),s=season(S.day),w=curWx(),b=curBait(),rod=RODS[S.rod];let list=[],tot=0;
  for(const f of FISHES){if(f.z!==z||!avail(f,h,s))continue;let wt=[12,6,2.5,.9,.25][f.rar];
    wt*=f.band===band?3:M.abs(f.band-band)===1?.8:.15;
    if(f.wx>=0)wt*=f.wx===w?2.6:.45;
    if(b){for(const t of b.tags)if(f.tags.indexOf(t)>=0){wt*=b.fav;break;}if(f.rar>=2)wt*=b.rare;else if(f.rar===1)wt*=M.sqrt(b.rare);}
    if(goldOn()&&f.rar>=1)wt*=f.rar>=2?2.5:1.5;
    if(f.rar>=2)wt*=1+rod.luck;
    list.push([f,wt]);tot+=wt;}
  if(!list.length){return FISHES.find(f=>f.z===z&&f.rar===0);}
  let r=M.random()*tot;for(const e of list){r-=e[1];if(r<=0)return e[0];}return list[0][0];
}
function rollSize(f){const rod=RODS[S.rod];let r=M.pow(M.random(),1.55)+rod.size+(goldOn()?.08:0);r=M.min(1,r);return M.max(f.min,rd(f.min+(f.max-f.min)*r));}
function say(txt,t){G.msg=txt;G.msgT=t||2.2;}
function xOfPower(pw){const mx=150+RODS[S.rod].reach*300;return M.max(150,rd(M.min(mx,150+pw*300)));}
function startCharge(){G.ph='charge';G.pw=0;G.pd=1;K.sfx.tone(520,.05,{vol:.05});}
function doCast(){
  const x1=xOfPower(G.pw);G.fl={t:0,dur:.55+(x1-150)/900,x1};G.bx=x1;G.ph='flight';K.sfx.whoosh();}
function landBobber(){
  const x=G.bx;G.band=x<230?0:x<340?1:2;G.ph='wait';G.wait=0;G.nib=0;G.appr=null;
  K.burst(x,WY,12,{colors:['#ffffff','#bfe8f4','#8ad0e8'],speed:50,up:60,g:220,life:.6});addRip(x,20,1.4);K.sfx.splash();
  if(S.bait>=0&&S.baits[S.bait]>0&&!goldOn()){S.baits[S.bait]--;}
  G.fish=pickFish(S.zone,G.band);G.fsz=rollSize(G.fish);
  G.biteAt=M.max(2.6,(3.5+M.random()*7)/biteSpeed());G.goldOn=goldOn();
}
function reelIn(msg){G.ph='idle';G.appr=null;if(msg)say(msg);}
function startFight(){
  const f=G.fish,rod=RODS[S.rod],rl=REELS[S.reel];const zh=M.max(22,rod.bar-f.diff*1.6);
  G.fg={p:.33,zp:(150-zh)/2,zv:0,zh,fp:75,ft:75,tm:.4,dart:0,out:0,fx:G.bx,fy:WY+DEPTH[G.band],fishVis:true,shake:0,spd:34+f.diff*12,gain:.125*rl.gain*(1-f.diff*.022),drain:.09*(1-rl.guard)*(1+f.diff*.05),el:0,tick:0,spl:0,dirL:false,hold:false,lastFp:75};
  G.ph='fight';G.appr=null;K.sfx.tone(300,.1,{to:700,vol:.1,type:'triangle'});say('',0);
}
function updateFight(dt){
  const fg=G.fg,f=G.fish,rod=RODS[S.rod];fg.el+=dt;
  const hold=inp.down;fg.hold=hold;
  const TH=150;
  fg.zv+=(hold?-640*rod.ctrl:500)*dt;fg.zv=M.max(-230,M.min(230,fg.zv));fg.zv*=1-1.2*dt;fg.zp+=fg.zv*dt;
  if(fg.zp<0){fg.zp=0;fg.zv=M.abs(fg.zv)*.25;}if(fg.zp>TH-fg.zh){fg.zp=TH-fg.zh;fg.zv=-M.abs(fg.zv)*.25;}
  fg.tm-=dt;if(fg.tm<=0){fg.tm=.35+M.random()*(1.3-f.diff*.08);const big=M.random()<.35;fg.ft=big?M.random()*TH:M.max(0,M.min(TH,fg.fp+(M.random()*2-1)*(40+f.diff*12)));if(f.diff>=6&&M.random()<.25)fg.dart=.45;}
  let sp=fg.spd;if(fg.dart>0){fg.dart-=dt;sp*=2.4;}
  const d=fg.ft-fg.fp,st=sp*dt;fg.fp+=M.abs(d)<st?d:(d>0?st:-st);fg.fp=M.max(2,M.min(TH-2,fg.fp));
  const inZ=fg.fp>=fg.zp-3&&fg.fp<=fg.zp+fg.zh+3;
  if(inZ){fg.p+=fg.gain*dt;fg.tick-=dt;if(fg.tick<=0){fg.tick=.14;K.sfx.tone(900+fg.p*500,.03,{vol:.035,type:'square'});}}else{fg.p-=fg.drain*dt;fg.out+=dt;}
  fg.fx=G.bx+M.sin(fg.el*4.3)*14+(fg.fp-75)*.15;fg.fy=WY+DEPTH[G.band]+M.sin(fg.el*3.1)*8+(fg.fp-75)*.15;fg.dirL=M.cos(fg.el*4.3)<0;
  fg.spl-=dt;if(fg.spl<=0){fg.spl=.22;K.burst(G.bx+M.random()*8-4,WY-1,3,{colors:['#ffffff','#bfe8f4'],speed:30,up:50,g:200,life:.4});if(inZ)addRip(G.bx,14,.8);}
  if(fg.p>=1)catchFish();else if(fg.p<=0){G.ph='idle';G.fg=null;K.sfx.bad();say(T('Le poisson s’est décroché…','The fish got away…'));}
}
function addXp(){}
function catchFish(){
  const f=G.fish,perf=G.fg.out<.45,size=rd(G.fsz*(perf?1.06:1));const it={id:f.id,size:M.min(f.max+5,size),perf,t:S.day};
  let rec=false,isNew=false;const e=S.jr[f.id];
  if(!e){S.jr[f.id]={n:1,best:size,first:S.day};isNew=true;}else{e.n++;if(size>e.best){e.best=size;rec=true;}}
  if(S.inv.length>=30){let mi=0,mv=1e9;S.inv.forEach((o,i)=>{const v=valueOf(o);if(v<mv){mv=v;mi=i;}});S.inv.splice(mi,1);S.coins+=mv;S.st.earn+=mv;K.float('+'+mv,150,60,'#ffe36e');}
  S.inv.push(it);
  const st=S.st;st.caught++;st.z[f.z]++;if(curWx()===2)st.rain++;const h=hourNow();if(h>=22||h<5)st.night++;if(size>st.best)st.best=size;if(f.rar===4)st.legend++;
  if(TO.on){TO.score+=kgOf(f,size);}
  G.res={it,isNew,rec,perf,t:0};G.ph='result';G.fg=null;
  K.sfx.good();K.burst(G.bx,WY-4,26,{colors:['#ffe36e','#fff','#8ad0e8',f.fin],speed:70,up:70,g:200,life:.9,size:2});
  K.platform.score(S.st.earn+speciesCount()*100);
  save();
}
function updateFishing(dt){
  if(G.msgT>0)G.msgT-=dt;if(G.nib>0)G.nib-=dt;
  switch(G.ph){
    case 'idle':if(inp.press)startCharge();break;
    case 'charge':G.pw+=G.pd*dt*1.05;if(G.pw>=1){G.pw=1;G.pd=-1;}if(G.pw<=0){G.pw=0;G.pd=1;}
      if(!inp.down){if(G.pw<.05){G.ph='idle';}else doCast();}break;
    case 'flight':G.fl.t+=dt;if(G.fl.t>=G.fl.dur)landBobber();break;
    case 'wait':{G.wait+=dt;
      if(inp.press){reelIn(G.appr?T('Trop tôt !','Too early!'):null);K.sfx.whoosh();break;}
      if(G.wait>=G.biteAt-2.5&&!G.appr){const sx=G.bx+(M.random()<.5?-1:1)*(70+M.random()*40);G.appr={f:G.fish,x:M.max(120,M.min(W-10,sx)),y:WY+DEPTH[G.band]+14+M.random()*10};}
      if(G.appr){const a=G.appr,tx=G.bx,ty=WY+DEPTH[G.band]+3,d=M.hypot(tx-a.x,ty-a.y);if(d>3){const sp=M.min(d,(d>20?46:14)*dt);a.x+=(tx-a.x)/d*sp;a.y+=(ty-a.y)/d*sp;}}
      if(G.wait>=G.biteAt-1.1&&G.nib<=0&&G.wait<G.biteAt){G.nib=.25;K.sfx.tone(260+M.random()*40,.06,{vol:.06,type:'sine'});addRip(G.bx,10,.7);}
      if(G.wait>=G.biteAt){G.ph='bite';G.bt=0;K.sfx.tone(700,.1,{to:1100,vol:.14,type:'triangle'});K.burst(G.bx,WY,10,{colors:['#fff','#bfe8f4'],speed:50,up:70,g:220,life:.5});addRip(G.bx,26,1.2);G.shake=.2;}
      break;}
    case 'bite':G.bt+=dt;if(inp.press){startFight();}else if(G.bt>1.35){G.ph='idle';G.appr=null;K.sfx.bad();say(T('Trop tard, il a filé…','Too late, it got away…'));}break;
    case 'fight':updateFight(dt);break;
    case 'result':G.res.t+=dt;if(inp.press&&G.res.t>.5){G.ph='idle';G.res=null;}break;
  }
  if(G.shake>0)G.shake-=dt;
}
/* temps, météo, saisons */
function advanceTime(dt,mult){
  const prevWx=curWx();S.tm+=dt*6*(mult||1);
  if(S.tm>=1440){S.tm-=1440;S.day++;S.st.trav=S.st.trav||0;const s0=season(S.day-1),s1=season(S.day);if(s0!==s1)G.pend='season';say(T('Nouveau jour : jour ','New day: day ')+S.day,3);
    if(S.day%3===0)setTimeout(()=>say(T('Concours de pêche aujourd’hui !','Fishing tournament today!'),3.5),3500);}
  const nw=curWx();if(nw!==prevWx){say(T('Météo : ','Weather: ')+T(WXN[nw][0],WXN[nw][1]),3);}
}
/* concours */
function tourAvail(){return S.day%3===0&&S.tour.last!==S.day&&!TO.on;}
function startTour(){
  TO.on=true;TO.t=0;TO.score=0;TO.res=null;TO.n++;S.tour.last=S.day;
  const base=.9+S.day*.08+S.rod*.45+S.zone*.35;
  TO.riv=[['Mirabelle',.8+M.random()*.4],['Otto',.6+M.random()*.7],['Léonie',.85+M.random()*.45]].map(r=>({n:r[0],tg:base*r[1],sc:0,p:M.random()*6}));
  say(T('Le concours commence ! Plus gros total gagne !','The tournament begins! Biggest total wins!'),3);K.sfx.good();K.platform.gameplay(true);
}
function updateTour(dt){
  if(!TO.on)return;TO.t+=dt;
  for(const r of TO.riv){const u=M.min(1,TO.t/TO.dur);r.sc=r.tg*M.pow(u,1.15)*(1+M.sin(TO.t*.7+r.p)*.06);}
  if(TO.t>=TO.dur)endTour();
}
function endTour(){
  TO.on=false;const all=[{n:T('Toi','You'),sc:TO.score,me:1}].concat(TO.riv.map(r=>({n:r.n,sc:r.sc})));all.sort((a,b)=>b.sc-a.sc);
  const rank=all.findIndex(a=>a.me),prize=[150+S.day*15,80+S.day*8,40,10][rank];
  S.coins+=prize;S.st.earn+=prize;if(rank===0){S.st.tw++;S.tour.w++;}
  TO.res={all,rank,prize};if(G.ph==='fight'||G.ph==='bite'||G.ph==='wait'){G.ph='idle';G.fg=null;G.appr=null;}
  openUI('tourres');K.sfx.good();save();
}
/* ventes */
function sellItem(i){const it=S.inv[i];if(!it)return;const v=valueOf(it);S.inv.splice(i,1);S.coins+=v;S.st.sold+=v;S.st.earn+=v;K.sfx.coin();K.float('+'+v,64,WY-40,'#ffe36e');K.burst(64,WY-34,8,{colors:['#ffe36e','#fff'],speed:40,up:60,g:180});}
function sellAll(){let t=0;for(const it of S.inv)t+=valueOf(it);const n=S.inv.length;S.inv=[];S.coins+=t;S.st.sold+=t;S.st.earn+=t;K.sfx.coin();setTimeout(K.sfx.coin,90);K.float('+'+t,64,WY-40,'#ffe36e');K.burst(64,WY-34,18,{colors:['#ffe36e','#fff','#f2b630'],speed:60,up:70,g:180});save();return t;}
/* ---------- interface ---------- */
let UI=null,tipTxt=null;
function openUI(n,ex){if(UI&&!UI.closing&&UI.n===n)return;UI=Object.assign({n,t:0,closing:false,tab:0,sel:0,pg:0},ex||{});K.sfx.pop();}
function closeUI(){if(UI&&!UI.closing){UI.closing=true;K.sfx.click();}}
const hover=(x,y,w,h)=>K.hit(K.ptr.x,K.ptr.y,x,y,w,h);
function clickIn(x,y,w,h){if(K.ptr.clicked&&hover(x,y,w,h)){K.ptr.clicked=false;K.sfx.click();return true;}return false;}
function tip(s){tipTxt=s;}
function frame(w,h,title,icon){
  const e=ease(UI.t);ctx.globalAlpha=.55*e;R(0,0,W,H,'#14101c');ctx.globalAlpha=1;
  const ox=rd((W-w)/2),oy=rd((H-h)/2-(1-e)*28);
  K.panel(ox,oy,w,h,{fill:'#fbe8bd',border:'#6a4026'});
  R(ox+8,oy+6,w-44,17,'#8a5a3a');R(ox+8,oy+6,w-44,1,'#b57c4e');R(ox+8,oy+22,w-44,1,'#5e3a26');
  if(icon)ctx.drawImage(icon,ox+12,oy+9);
  txo(title,ox+(icon?30:14),oy+7,'#fff6e0','l',16);
  ctx.drawImage(IC.coin,ox+w-92,oy+8);tx(K.fmt(S.coins),ox+w-76,oy+7,DK,'l',16);
  if(K.button('close','x',ox+w-26,oy+5,18,18,{color:P.red,dark:'#8a2a1a'}))closeUI();
  return {ox,oy};
}
const TABST=on=>on?{color:P.green,dark:P.greenD}:{color:'#d8b886',dark:'#8a6a46'};
function card(x,y,w,h,sel,lock){K.panel(x,y,w,h,{fill:sel?'#ffeaa8':lock?'#e0d0b4':'#f6e2b6',border:sel?'#d08a20':'#8a5a3a'});}
function fitDraw(c,x,y,mw,mh,al){let s=1;if(c.width>mw||c.height>mh)s=M.min(mw/c.width,mh/c.height);const w=M.max(1,rd(c.width*s)),h=M.max(1,rd(c.height*s));ctx.drawImage(c,rd(x+(mw-w)/2),rd(y+(mh-h)/2),w,h);}
function bar(x,y,w,v,col){R(x,y,w,6,INK);R(x+1,y+1,w-2,4,'#d8c496');R(x+1,y+1,rd((w-2)*M.max(0,M.min(1,v))),4,col||P.green);}
function statRow(l,txt,v,x,y){tx(l,x,y,DK);bar(x+70,y+5,58,v);tx(txt,x+134,y,'#6a4026');}
function buy(cost){if(S.coins<cost){K.sfx.bad();say(T('Pas assez de pièces','Not enough coins'),1.6);return false;}S.coins-=cost;K.sfx.coin();return true;}
const pad2=n=>(n<10?'0':'')+n;
const hrs=f=>f.h0===0&&f.h1===24?T('Toute la journée','All day'):pad2(f.h0)+'h – '+pad2(f.h1%24)+'h';
const TAGN={b:['fond','bottom'],o:['omnivores','omnivores'],i:['insectes','insects'],p:['prédateurs','predators']};
let reelSprs=[];
function reelSpr(i,n){return K.canvas(n,n,g=>{const c=n/2;ell(g,c,c,c-1,c-1,INK);ell(g,c,c,c-3,c-3,REELS[i].col);ell(g,c,c,c-8<2?2:c-8,c-8<2?2:c-8,INK);ell(g,c,c,M.max(1,c-10),M.max(1,c-10),'#fff6e0');line(g,c,c,c+c-4,c-3,INK);px(g,c+c-4,c-4,INK,3,3);px(g,c-c*.5,c-c*.5,'#ffffff',2,2);});}
/* ---- boutique ---- */
function ui_shop(){
  const {ox,oy}=frame(446,238,T('Boutique du pêcheur','Angler’s shop'),IC.rod);
  [T('Cannes','Rods'),T('Moulinets','Reels'),T('Appâts','Baits')].forEach((n,i)=>{if(K.button('tab'+i,n,ox+12+i*84,oy+28,80,18,Object.assign({size:16},TABST(UI.tab===i)))){UI.tab=i;UI.sel=0;}});
  const items=UI.tab===0?RODS:UI.tab===1?REELS:BAITS,cw=68,ch=54;
  items.forEach((it,i)=>{const cx=ox+12+(i%3)*(cw+4),cy=oy+52+fl(i/3)*(ch+4);
    const owned=UI.tab===0?S.rods[i]:UI.tab===1?S.reels[i]:S.baits[i]>0,eq=UI.tab===0?S.rod===i:UI.tab===1?S.reel===i:S.bait===i;
    card(cx,cy,cw,ch,UI.sel===i);
    if(UI.tab===0)ctx.drawImage(RS30[i],cx+19,cy+3);else if(UI.tab===1)ctx.drawImage(reelSprs[i],cx+20,cy+4);else{ctx.drawImage(BSPR[i],cx+18,cy+4,28,28);if(S.baits[i]>0)txo('x'+S.baits[i],cx+cw-4,cy+4,'#fff6e0','r',16);}
    const lab=eq?T('Équipé','Equipped'):owned&&UI.tab<2?T('Acheté','Owned'):UI.tab===2?(S.baits[i]>0?'':it.price+''):it.price+'';
    if(UI.tab===2&&!(S.baits[i]>0)||UI.tab<2&&!owned){ctx.drawImage(IC.coin,cx+8,cy+36,10,10);tx(lab,cx+22,cy+35,DK);}
    else tx(lab||T('Prêt','Ready'),cx+cw/2,cy+35,eq?P.greenD:DK,'c');
    if(UI.tab<2&&!owned&&i>0&&!(UI.tab===0?S.rods[i-1]:S.reels[i-1]))ctx.drawImage(IC.lock,cx+cw-16,cy+4);
    if(clickIn(cx,cy,cw,ch))UI.sel=i;
    if(hover(cx,cy,cw,ch))tip(T(it.fr,it.en));
  });
  const i=UI.sel,it=items[i],dx=ox+238,dy=oy+52;
  K.panel(dx,dy,198,172,{fill:'#fff3d4',border:'#8a5a3a'});
  K.para(T(it.fr,it.en),dx+8,dy+6,182,{color:DK,size:16});
  if(UI.tab===0){ctx.drawImage(rodSprite(i,S.reel,34),dx+158,dy+4);
    statRow(T('Zone','Zone'),it.bar+'',it.bar/76,dx+8,dy+40);statRow(T('Contrôle','Control'),rd(it.ctrl*100)+'%',(it.ctrl-.9)/.55,dx+8,dy+56);
    statRow(T('Portée','Reach'),rd(it.reach*100)+'%',it.reach,dx+8,dy+72);statRow(T('Rares','Rare'),'+'+rd(it.luck*100)+'%',it.luck/.6,dx+8,dy+88);statRow(T('Taille','Size'),'+'+rd(it.size*100)+'%',it.size/.14,dx+8,dy+104);
    K.para(T('Grande zone = prise facile.','Bigger zone = easier.'),dx+8,dy+122,182,{color:'#6a4026',size:16,lh:14});
  }else if(UI.tab===1){ctx.drawImage(reelSpr(i,34),dx+156,dy+4);
    statRow(T('Vitesse','Speed'),'x'+it.gain.toFixed(2),(it.gain-.9)/1.1,dx+8,dy+40);statRow(T('Tenue','Hold'),'-'+rd(it.guard*100)+'%',it.guard/.45,dx+8,dy+56);
    K.para(T('Remplit la jauge plus vite et la vide moins vite.','Fills the gauge faster and drains it slower.'),dx+8,dy+84,182,{color:'#6a4026',size:16});
  }else{ctx.drawImage(BSPR[i],dx+160,dy+4,28,28);
    statRow(T('Touches','Bites'),'x'+it.speed.toFixed(2),(it.speed-1)/1.5,dx+8,dy+40);statRow(T('Rares','Rare'),'x'+it.rare.toFixed(1),(it.rare-1)/2.3,dx+8,dy+56);
    const tg=it.tags?it.tags.split('').map(t=>T(TAGN[t][0],TAGN[t][1])).join(', '):T('aucun','none');
    K.para(T(it.d[0],it.d[1]),dx+8,dy+74,182,{color:'#6a4026',size:16,lh:14});K.para(T('Favoris : ','Favours: ')+tg,dx+8,dy+116,182,{color:DK,size:16,lh:14});
    tx(T('En stock : ','In stock: ')+S.baits[i],dx+8,dy+130,DK);
  }
  const by=dy+146;
  if(UI.tab<2){const arr=UI.tab===0?S.rods:S.reels,owned=arr[i],eq=(UI.tab===0?S.rod:S.reel)===i;
    if(eq)K.button('a',T('Équipé','Equipped'),dx+8,by,182,20,{disabled:1});
    else if(owned){if(K.button('a',T('Équiper','Equip'),dx+8,by,182,20,{color:P.blue,dark:P.ink==null?'#35668a':'#35668a'})){UI.tab===0?S.rod=i:S.reel=i;K.sfx.good();save();}}
    else if(i>0&&!arr[i-1])K.button('a',T('Verrouillé : améliore avant','Locked: upgrade first'),dx+8,by,182,20,{disabled:1});
    else if(K.button('a',T('Acheter','Buy')+' ('+it.price+')',dx+8,by,182,20,{disabled:S.coins<it.price})){if(buy(it.price)){arr[i]=1;UI.tab===0?S.rod=i:S.reel=i;K.sfx.good();K.burst(dx+100,by,16,{colors:['#ffe36e','#fff'],speed:60,up:50});save();}}
  }else{
    if(K.button('a',T('Acheter ×','Buy ×')+it.pack+' ('+it.price+')',dx+8,by,114,20,{disabled:S.coins<it.price})){if(buy(it.price)){S.baits[i]+=it.pack;S.bait=i;save();}}
    if(K.button('e',S.bait===i?T('Actif','Active'):T('Choisir','Use'),dx+126,by,64,20,{color:P.blue,dark:'#35668a',disabled:S.baits[i]<=0||S.bait===i})){S.bait=i;}
  }
  if(!S.inv)return;
}
/* ---- carnet ---- */
function ui_journal(){
  const {ox,oy}=frame(458,240,T('Carnet de pêche','Fishing journal'),IC.book);
  const z=UI.tab;
  ZONES.forEach((Z,i)=>{if(K.button('tab'+i,T(Z.fr.split(' ')[0],Z.en.split(' ')[0]),ox+12+i*72,oy+28,70,18,TABST(z===i)))UI.tab=i,UI.sel=0;});
  tx(T('Espèces : ','Species: ')+speciesCount()+'/40',ox+458-12,oy+30,DK,'r');
  const list=FISHES.filter(f=>f.z===z);
  list.forEach((f,i)=>{const cx=ox+12+(i%5)*58,cy=oy+52+fl(i/5)*60,e=S.jr[f.id];
    card(cx,cy,56,56,UI.sel===i,!e);
    if(e){fitDraw(SPR.fish[f.id],cx+3,cy+4,50,32);tx('x'+e.n,cx+52,cy+37,DK,'r');txo(RARN[f.rar][0].charAt(0),cx+4,cy+37,RARC[f.rar]==='#8a7a68'?'#d8ccb8':RARC[f.rar],'l');ctx.fillStyle=RARC[f.rar];ctx.fillRect(cx+4,cy+53-2,48,2);}
    else{fitDraw(SPR.sil[f.id],cx+3,cy+4,50,32);ctx.globalAlpha=.6;tx('?',cx+28,cy+36,DK,'c');ctx.globalAlpha=1;}
    if(clickIn(cx,cy,56,56))UI.sel=i;
  });
  const f=list[UI.sel],e=S.jr[f.id],dx=ox+306,dy=oy+52;
  K.panel(dx,dy,140,176,{fill:'#fff3d4',border:'#8a5a3a'});
  if(e){K.para(nm(f),dx+8,dy+6,126,{color:DK,size:16,lh:14});
    fitDraw(SPR.fish[f.id],dx+6,dy+36,56,34);
    tx(T(RARN[f.rar][0],RARN[f.rar][1]),dx+64,dy+40,RARC[f.rar],'l');tx(e.best+' cm',dx+64,dy+54,DK);
    tx(T('Prise : ','Caught: ')+e.n,dx+8,dy+74,DK);
    tx(hrs(f),dx+8,dy+90,'#6a4026');
    ctx.drawImage(f.wx<0?IC.sun:IC.wx[f.wx],dx+8,dy+109);tx(f.wx<0?T('Toute météo','Any weather'):T(WXN[f.wx][0],WXN[f.wx][1]),dx+24,dy+107,'#6a4026');
    for(let s=0;s<4;s++){const has=f.seas.indexOf('PEAH'[s])>=0;ctx.globalAlpha=has?1:.25;ctx.drawImage(IC.sea[s],dx+8+s*16,dy+126);ctx.globalAlpha=1;if(hover(dx+8+s*16,dy+126,12,12))tip(T(SEAS[s][0],SEAS[s][1]));}
    tx(T(BANDN[f.band][0],BANDN[f.band][1]),dx+72,dy+125,'#6a4026');
    ctx.drawImage(IC.coin,dx+8,dy+150,10,10);tx(f.price+'',dx+22,dy+148,DK);
  }else{fitDraw(SPR.sil[f.id],dx+8,dy+10,124,40);tx('???',dx+70,dy+56,DK,'c');
    K.para(T('Zone : ','Zone: ')+T(ZONES[f.z].fr,ZONES[f.z].en),dx+8,dy+80,126,{color:'#6a4026',size:16,lh:14});
    K.para(T('Attrape-le pour remplir sa fiche : heure, météo, saison et profondeur.','Catch it to fill in its card: time, weather, season and depth.'),dx+8,dy+110,126,{color:'#6a4026',size:16,lh:14});}
  const done=list.filter(q=>S.jr[q.id]).length;
  tx(T('Zone : ','Zone: ')+done+'/10',ox+12,oy+176+(done===10?0:4),DK);
  if(done===10&&!S.zp[z]){if(K.button('prime',T('Prime de zone : +','Zone bonus: +')+(400+z*400),ox+12,oy+196,200,20,{color:P.gold,dark:'#a87a1a'})){S.zp[z]=1;S.coins+=400+z*400;S.st.earn+=400+z*400;K.sfx.good();K.burst(ox+100,oy+200,24,{colors:['#ffe36e','#fff'],speed:80,up:60});save();}}
  else if(S.zp[z])tx(T('Prime de zone encaissée','Zone bonus claimed'),ox+12,oy+196,P.greenD);
}
/* ---- carte ---- */
const THUMB={};
function thumb(z){const k=getScenery(z);if(!THUMB[k]){const t=K.canvas(480,190,g=>{g.fillStyle='#9fd3e6';g.fillRect(0,0,480,WY);g.drawImage(SC[k],0,0);g.drawImage(getUW(z),0,WY);});THUMB[k]=K.canvas(112,44,g=>{g.imageSmoothingEnabled=true;g.drawImage(t,40,40,400,150,0,0,112,44);});}return THUMB[k];}
function travel(z){S.zone=z;S.st.trav++;G.ph='idle';G.appr=null;G.amb=[];G.bub=[];K.sfx.splash();say(T('Direction : ','Heading to: ')+T(ZONES[z].fr,ZONES[z].en),2.4);save();}
function ui_map(){
  const {ox,oy}=frame(446,238,T('Carte des plans d’eau','Map of waters'),IC.map);
  ZONES.forEach((Z,i)=>{const cx=ox+12+(i%2)*216,cy=oy+30+fl(i/2)*84,cur=S.zone===i;
    card(cx,cy,210,78,cur);ctx.drawImage(thumb(i),cx+5,cy+5);R(cx+4,cy+4,114,1,INK);
    K.para(T(Z.fr,Z.en),cx+122,cy+5,84,{color:DK,size:16,lh:14});
    const have=FISHES.filter(f=>f.z===i&&S.jr[f.id]).length;tx(have+'/10',cx+122,cy+37,'#6a4026');ctx.drawImage(IC.book,cx+172,cy+39);
    if(S.zones[i]){if(cur)K.button('z'+i,T('Ici','Here'),cx+6,cy+53,198,20,{disabled:1});else if(K.button('z'+i,T('Aller pêcher','Go fishing'),cx+6,cy+53,198,20,{color:P.blue,dark:'#35668a',disabled:TO.on})){travel(i);closeUI();}}
    else{if(K.button('z'+i,T('Débloquer','Unlock')+' ('+Z.price+')',cx+6,cy+53,198,20,{disabled:S.coins<Z.price,color:P.gold,dark:'#a87a1a'})){if(buy(Z.price)){S.zones[i]=1;K.sfx.good();K.burst(cx+100,cy+60,24,{colors:['#ffe36e','#fff'],speed:80,up:60});save();}}}
    if(i>0&&!S.zones[i])ctx.drawImage(IC.lock,cx+198,cy+8);
  });
  const by=oy+200;tx(T('Jour ','Day ')+S.day+' · '+clockStr(),ox+14,by+3,DK);
  if(K.button('w3',T('Attendre 3 h','Wait 3 h'),ox+150,by,130,22,{color:P.blue,dark:'#35668a',disabled:TO.on})){skipTime(180);}
  if(K.button('wd',T('Dormir jusqu’à l’aube','Sleep till dawn'),ox+286,by,148,22,{color:'#8a6ab0',dark:'#5a4080',disabled:TO.on})){const t=S.tm<360?360-S.tm:1440-S.tm+360;skipTime(t);}
}
function skipTime(min){let left=min;const st=S.tm;while(left>0){const step=M.min(left,60);S.tm+=step;left-=step;if(S.tm>=1440){S.tm-=1440;S.day++;if(season(S.day-1)!==season(S.day))G.pend='season';}}G.ph=G.ph==='result'?'result':'idle';G.appr=null;K.sfx.tone(300,.4,{to:600,vol:.06,type:'sine'});say(T('Le temps passe… ','Time passes… ')+clockStr(),2.2);save();}
/* ---- quêtes ---- */
const QUESTS=[
['Premières touches','First bites','Attraper 3 poissons','Catch 3 fish',()=>[S.st.caught,3],40],
['Un gardon pour le dîner','Roach for dinner','Attraper un gardon','Catch a roach',()=>[S.jr[0]?1:0,1],30],
['Page par page','Page by page','5 espèces dans le carnet','5 species in the journal',()=>[speciesCount(),5],60],
['Le marchand de la rive','Shore trader','Vendre pour 300 pièces','Sell 300 coins worth',()=>[S.st.sold,300],80],
['Cap sur la rivière','Off to the river','Débloquer la Rivière Claire','Unlock Clear River',()=>[S.zones[1]?1:0,1],100],
['Beau gabarit','Fine size','Un poisson de 40 cm ou plus','A fish of 40 cm or more',()=>[S.st.best,40],90],
['Collectionneur','Collector','10 espèces dans le carnet','10 species in the journal',()=>[speciesCount(),10],150],
['Fan de truites','Trout fan','Attraper une truite arc-en-ciel','Catch a rainbow trout',()=>[S.jr[14]?1:0,1],120],
['Aquarium vivant','Living aquarium','3 poissons dans l’aquarium','3 fish in the aquarium',()=>[S.tank.fish.length,3],110],
['Petit décorateur','Little decorator','Poser 4 décors','Place 4 decorations',()=>[S.tank.decor.length,4],140],
['Sous la glace','Under the ice','Débloquer le Lac de Givre','Unlock Frost Lake',()=>[S.zones[2]?1:0,1],250],
['Pêche sous la pluie','Rainy angler','5 prises sous la pluie','5 catches in the rain',()=>[S.st.rain,5],130],
['Oiseau de nuit','Night owl','3 prises entre 22 h et 5 h','3 catches between 22:00 and 5:00',()=>[S.st.night,3],150],
['Champion du village','Village champion','Gagner un concours','Win a tournament',()=>[S.st.tw,1],300],
['Mangrove mystérieuse','Mysterious mangrove','Débloquer la Mangrove Dorée','Unlock Golden Mangrove',()=>[S.zones[3]?1:0,1],500],
['Maître pêcheur','Master angler','25 espèces dans le carnet','25 species in the journal',()=>[speciesCount(),25],600],
['Fortune des brumes','Mist fortune','Avoir 10 000 pièces','Hold 10,000 coins',()=>[S.coins,10000],800],
['Légende vivante','Living legend','Attraper un poisson légendaire','Catch a legendary fish',()=>[S.st.legend,1],1000],
['Zone parfaite','Perfect zone','Compléter 10/10 d’une zone','Complete a zone 10/10',()=>[[0,1,2,3].some(z=>FISHES.filter(f=>f.z===z&&S.jr[f.id]).length===10)?1:0,1],400],
['Carnet complet','Complete journal','Attraper les 40 espèces','Catch all 40 species',()=>[speciesCount(),40],3000]];
const questReady=i=>{const p=QUESTS[i][4]();return !S.qc[i]&&p[0]>=p[1];};
const questsReady=()=>QUESTS.reduce((n,q,i)=>n+(questReady(i)?1:0),0);
function ui_quests(){
  const {ox,oy}=frame(446,238,T('Quêtes et objectifs','Quests & goals'),IC.scroll);
  const per=5,pages=M.ceil((QUESTS.length+1)/per);
  for(let r=0;r<per;r++){const i=UI.pg*per+r;if(i>QUESTS.length)break;if(i===QUESTS.length){const y=oy+30+r*35;card(ox+10,y,426,33,0,1);ctx.drawImage(IC.lock,ox+18,y+9);tx(T('Bientôt…','Coming soon…'),ox+40,y+2,'#8a7a68');tx(T('Nouveaux plans d’eau, espèces et concours en préparation !','New waters, species and tournaments on the way!'),ox+40,y+16,'#8a7a68');break;}const q=QUESTS[i],p=q[4](),done=S.qc[i],ready=!done&&p[0]>=p[1],y=oy+30+r*35;
    card(ox+10,y,426,33,0,done);tx(T(q[0],q[1]),ox+16,y+2,done?'#8a7a68':DK);tx(T(q[2],q[3]),ox+16,y+16,'#6a4026');
    bar(ox+226,y+4,86,M.min(1,p[0]/p[1]),ready?P.gold:P.green);tx(K.fmt(M.min(p[0],p[1]))+'/'+K.fmt(p[1]),ox+269,y+15,'#6a4026','c');
    if(done)tx('OK',ox+420,y+8,P.greenD,'r');else if(K.button('q'+i,ready?T('Récupérer','Claim')+' +'+q[5]:'+'+q[5],ox+318,y+5,112,22,{disabled:!ready,color:P.gold,dark:'#a87a1a',size:16})){S.qc[i]=1;S.coins+=q[5];S.st.earn+=q[5];K.sfx.good();K.burst(ox+390,y+10,18,{colors:['#ffe36e','#fff'],speed:70,up:60});save();}}
  if(K.button('pp','<',ox+160,oy+212,26,20,{disabled:UI.pg<=0}))UI.pg--;tx((UI.pg+1)+'/'+pages,ox+223,oy+214,DK,'c');if(K.button('pn','>',ox+260,oy+212,26,20,{disabled:UI.pg>=pages-1}))UI.pg++;
}
/* ---- mentor ---- */
const TUTO=[
['Bienvenue sur l’étang, petit ! Moi, c’est Basile. Je pêche ici depuis cinquante ans.','Welcome to the pond, kid! I am Basil. I have fished here for fifty years.'],
['Maintiens le clic (ou Espace) pour charger la jauge, puis relâche pour lancer. Plus c’est fort, plus ça va loin.','Hold the click (or Space) to charge the gauge, then release to cast. The harder, the farther.'],
['Quand le flotteur plonge, clique vite ! Ensuite, maintiens pour faire monter la zone verte et garde le poisson dedans.','When the bobber sinks, click fast! Then hold to raise the green zone and keep the fish inside.'],
['Chaque poisson a ses heures, sa météo, sa saison et sa profondeur. Tout est noté dans ton carnet quand tu l’attrapes.','Every fish has its hours, weather, season and depth. It is all written in your journal once you catch it.'],
['Vends ta pêche au seau, puis améliore canne, moulinet et appâts à la boutique. Et pense à ton aquarium !','Sell your catch at the bucket, then upgrade rod, reel and bait at the shop. And think of your aquarium!'],
['Tous les trois jours, il y a un concours. Et je te laisse un panier-cadeau chaque jour. Bonne pêche !','Every three days there is a tournament. And I leave you a gift basket every day. Happy fishing!']];
function tipLine(){
  const wx=curWx(),opts=[];
  opts.push(['Le brouillard attire les gros prédateurs, comme le brochet.','Fog draws big predators, like the pike.']);
  opts.push(['Sous la pluie, les anguilles et les poissons-chats sortent.','In the rain, eels and catfish come out.']);
  opts.push(['La mouche, c’est parfait pour les truites. Le vif, pour les prédateurs.','Flies are perfect for trout. Live minnows, for predators.']);
  opts.push(['Un aquarium bien décoré attire des visiteurs. Ils laissent des pourboires !','A well decorated aquarium draws visitors. They leave tips!']);
  opts.push(['Garde le poisson bien dans la zone verte tout le combat : prise parfaite, prix en hausse.','Keep the fish in the green zone all fight long: perfect catch, higher price.']);
  opts.push(['Les gros poissons nagent au large. Il faut une canne qui porte loin !','Big fish swim far out. You need a rod that reaches far!']);
  opts.push(['La demande du jour change chaque matin. Regarde au seau !','Daily demand changes each morning. Check the bucket!']);
  opts.push(['Au lac de Givre, on pêche par un trou dans la glace, même sans neige.','On Frost Lake you fish through an ice hole, even without snow.']);
  const unk=FISHES.filter(f=>!S.jr[f.id]&&S.zones[f.z]);if(unk.length){const f=K.pick(unk);opts.push(['On dit qu’un poisson rôde du côté de « '+ZONES[f.z].fr+' », entre '+hrs(f).replace(' – ','h et ').replace(/h$/,'')+'.','Word is a fish lurks around “'+ZONES[f.z].en+'”, around '+hrs(f).replace(' – ','h and ')+'.']);}
  const o=K.pick(opts);return T(o[0],o[1]);
}
function giftReady(){return S.gift<S.day;}
function takeGift(){S.gift=S.day;const c=20+S.day*4,bi=K.ri(0,M.min(4,1+fl(S.day/3)));S.coins+=c;S.baits[bi]+=4;S.st.earn+=c;K.sfx.good();K.burst(240,150,24,{colors:['#ffe36e','#fff','#f0a0b8'],speed:80,up:60});K.float('+'+c,240,130,'#ffe36e');say(T('Panier : +','Basket: +')+c+' + 4 '+T(BAITS[bi].fr,BAITS[bi].en),3);save();}
function ui_mentor(){
  const e=ease(UI.t),y=BAR-114-(1-e)*-40;ctx.globalAlpha=.35*e;R(0,0,W,H,'#14101c');ctx.globalAlpha=1;
  const oy=rd(y);K.panel(14,oy,452,108,{fill:'#fbe8bd',border:'#6a4026'});
  R(20,oy+6,92,96,'#8fc4d8');R(20,oy+6,92,1,INK);
  ctx.drawImage(MENTOR,0,0,MENTOR.width,MENTOR.height,41,oy+30,MENTOR.width*3,MENTOR.height*3);
  txo(T('Basile','Basil'),66,oy+10,'#fff6e0','c');
  if(UI.txt==null){UI.line=S.mt<TUTO.length?S.mt:-1;UI.txt=UI.line>=0?T(TUTO[UI.line][0],TUTO[UI.line][1]):tipLine();UI.tc=0;UI.lines=K.textLines(UI.txt,320,16);}
  UI.tc+=K.dt*60;let left=rd(UI.tc),cy=oy+14;
  UI.lines.forEach((l,i)=>{const s=l.slice(0,M.max(0,left));left-=l.length+1;tx(s,126,cy+i*16,DK);});
  const full=UI.tc>=UI.txt.length+2;
  if(K.ptr.clicked&&!full&&hover(14,oy,452,108)){UI.tc=999;K.ptr.clicked=false;}
  const by=oy+82;
  if(giftReady()&&S.mt>=1&&K.button('gift',T('Panier du jour (gratuit)','Daily basket (free)'),126,by,190,20,{color:P.gold,dark:'#a87a1a'})){takeGift();}
  if(K.button('next',UI.line>=0&&S.mt<TUTO.length-1?T('Suite','Next'):T('Merci !','Thanks!'),330,by,126,20,{disabled:!full})){if(UI.line>=0&&S.mt<TUTO.length-1){S.mt++;UI.txt=null;}else{if(S.mt<TUTO.length)S.mt=TUTO.length;closeUI();}}
}
/* ---- seau / vente ---- */
function ui_sell(){
  const {ox,oy}=frame(440,238,T('Le seau','The bucket'),IC.bucket);
  const dm=demandFish(),per=5,inv=S.inv,pages=M.max(1,M.ceil(inv.length/per));UI.pg=M.min(UI.pg,pages-1);
  fitDraw(SPR.fish[dm.id],ox+12,oy+26,34,18);tx(T('Demande du jour : ','Today’s demand: ')+nm(dm)+' x1.5',ox+50,oy+28,'#6a4026');
  let best=-1,bv=0;inv.forEach((it,i)=>{const v=valueOf(it);if(v>bv){bv=v;best=i;}});
  if(!inv.length){tx(T('Le seau est vide. Va pêcher !','The bucket is empty. Go fishing!'),ox+220,oy+100,DK,'c');}
  for(let r=0;r<per;r++){const i=UI.pg*per+r;if(i>=inv.length)break;const it=inv[i],f=FISHES[it.id],y=oy+46+r*30,v=valueOf(it);
    card(ox+10,y,420,29,i===best);fitDraw(SPR.fish[f.id],ox+14,y+2,50,24);
    tx(nm(f),ox+70,y,DK);tx(it.size+' cm · '+kgOf(f,it.size).toFixed(1)+' kg',ox+70,y+14,'#6a4026');
    if(it.perf)txo(T('Parfait','Perfect'),ox+222,y+8,'#ffe36e','l');if(it.dbl)txo('x2',ox+276,y+8,'#7aff7a','l');
    if(i===best)ctx.drawImage(IC.star,ox+300,y+8,10,8);
    ctx.drawImage(IC.coin,ox+318,y+8);tx(K.fmt(v),ox+332,y+6,DK);
    if(K.button('s'+i,T('Vendre','Sell'),ox+366,y+3,58,22,{size:16}))sellItem(i);
  }
  tx((UI.pg+1)+'/'+pages,ox+222,oy+201,DK,'c');if(K.button('pp','<',ox+170,oy+198,26,20,{disabled:UI.pg<=0}))UI.pg--;if(K.button('pn','>',ox+248,oy+198,26,20,{disabled:UI.pg>=pages-1}))UI.pg++;
  let tot=0;inv.forEach(it=>tot+=valueOf(it));
  if(K.button('all',T('Tout vendre','Sell all')+' ('+K.fmt(tot)+')',ox+10,oy+198,150,22,{disabled:!inv.length}))sellAll();
  const canAd=best>=0&&!inv[best].dbl;
  if(K.button('ad',T('Pub : prise du jour x2','Ad: catch of day x2'),ox+282,oy+198,148,22,{disabled:!canAd,color:'#d9573f',dark:'#8a2a1a',size:16})){const it=inv[best];K.ads.rewarded('double_catch').then(ok=>{if(ok&&it&&S.inv.indexOf(it)>=0){it.dbl=true;K.sfx.good();say(T('Prise du jour doublée !','Catch of the day doubled!'),2.5);}});}
  if(hover(ox+282,oy+198,148,22))tip(T('Regarde une pub : la plus belle prise vaut le double','Watch an ad: your best catch sells for double'));
}
/* ---- concours ---- */
function ui_tour(){
  const {ox,oy}=frame(380,200,T('Concours de pêche','Fishing tournament'),IC.trophy);
  ctx.drawImage(IC.trophy,ox+18,oy+40,24,27);
  K.para(T('Un concours a lieu tous les 3 jours. Pendant 90 secondes, le plus gros total (en kg) gagne. Prix : 1re place 150+, 2e 80+, 3e 40.','A tournament happens every 3 days. For 90 seconds, the biggest total (kg) wins. Prizes: 1st 150+, 2nd 80+, 3rd 40.'),ox+54,oy+34,308,{color:DK,size:16,lh:16});
  const nextDay=S.day%3===0&&S.tour.last!==S.day?S.day:(fl(S.day/3)+1)*3;
  tx(T('Prochain concours : jour ','Next tournament: day ')+nextDay,ox+20,oy+110,'#6a4026');tx(T('Victoires : ','Wins: ')+S.tour.w,ox+20,oy+128,'#6a4026');
  if(TO.on)K.button('go',T('Concours en cours…','Tournament running…'),ox+20,oy+158,340,26,{disabled:1});
  else if(K.button('go',tourAvail()?T('Participer (gratuit)','Join (free)'):T('Pas de concours aujourd’hui','No tournament today'),ox+20,oy+158,340,26,{disabled:!tourAvail()||G.ph==='fight',color:P.gold,dark:'#a87a1a'})){startTour();closeUI();}
}
function ui_tourres(){
  const {ox,oy}=frame(340,206,T('Résultats du concours','Tournament results'),IC.trophy);const r=TO.res;
  r.all.forEach((a,i)=>{const y=oy+32+i*28;card(ox+14,y,312,24,a.me);tx((i+1)+'.',ox+22,y+4,DK);tx(a.n,ox+44,y+4,DK);tx(a.sc.toFixed(1)+' kg',ox+312,y+4,DK,'r');if(i===0)ctx.drawImage(IC.trophy,ox+130,y+4,14,16);});
  tx(r.rank===0?T('Victoire ! +','Victory! +')+r.prize:T('Place ','Rank ')+(r.rank+1)+' : +'+r.prize,ox+170,oy+150,r.rank===0?P.greenD:DK,'c');
  if(K.button('ok','OK',ox+110,oy+172,120,24)){closeUI();setTimeout(()=>{K.ads.interstitial();},400);}
}
/* ---- paramètres ---- */
function ui_settings(){
  const {ox,oy}=frame(300,186,T('Menu','Menu'),null);
  if(K.button('res',T('Reprendre','Resume'),ox+30,oy+34,240,24))closeUI();
  if(K.button('lang',T('Langue : Français','Language: English'),ox+30,oy+64,240,24,{color:P.blue,dark:'#35668a'})){K.lang=K.lang==='fr'?'en':'fr';}
  if(K.button('title',T('Retour au titre','Back to title'),ox+30,oy+94,240,24,{color:'#8a6ab0',dark:'#5a4080'})){save();UI=null;MODE='title';K.platform.gameplay(false);setTimeout(()=>K.ads.interstitial(),300);}
  if(K.button('rst',T('Effacer la sauvegarde','Erase save'),ox+30,oy+130,240,24,{color:P.red,dark:'#8a2a1a'}))openUI('confirm');
}
function ui_confirm(){
  const {ox,oy}=frame(300,120,T('Effacer la sauvegarde ?','Erase save?'),null);
  K.para(T('Toute ta progression sera perdue.','All your progress will be lost.'),ox+20,oy+34,260,{color:DK,size:16});
  if(K.button('yes',T('Oui, effacer','Yes, erase'),ox+20,oy+78,120,26,{color:P.red,dark:'#8a2a1a'})){try{localStorage.removeItem('pk_etang-brumeux');}catch(_){}S=defState();S.tm=7*60;K.save(S);UI=null;MODE='title';resetWorld();}
  if(K.button('no',T('Non','No'),ox+160,oy+78,120,26))closeUI();
}
/* ---- aquarium ---- */
const TB=[];
const tankBeauty=()=>S.tank.decor.reduce((n,d)=>n+DECOR[d.k].b,0);
const tankRate=()=>{let r=0;for(const it of S.tank.fish)r+=FISHES[it.id].price*.04;return r*(1+tankBeauty()*.06);};
const placedCount=k=>S.tank.decor.filter(d=>d.k===k).length;
function tankFishInit(it,tw,th){if(it.sx==null){it.sx=20+M.random()*(tw-60);it.sy=10+M.random()*(th-50);it.sv=(M.random()<.5?-1:1)*(8+M.random()*14);it.sp=M.random()*6;}}
function drawTank(tx0,ty0,tw,th,live){
  for(let y=0;y<th;y++){R(tx0,ty0+y,tw,1,mix('#92dcea','#2a6e8e',y/th));}
  dith(ctx,tx0,ty0+th-60,tw,6,'#6ec4d8',1);
  ctx.globalAlpha=.1;for(let r=0;r<4;r++){const x0=tx0+40+r*110+rd(M.sin(K.t*.4+r)*8);for(let y=0;y<th-20;y+=2)R(x0+y*.4,ty0+y,14,2,'#ffffff');}ctx.globalAlpha=1;
  const sandY=ty0+th-18;R(tx0,sandY,tw,18,'#d6bf86');R(tx0,sandY,tw,2,'#ecdca4');dith(ctx,tx0,sandY+6,tw,10,'#b89c62',0);
  for(let i=0;i<30;i++){px(ctx,tx0+(hs(i*7)%tw),sandY+3+(hs(i*3)%13),i%2?'#fff1c0':'#a88a52');}
  const ds=S.tank.decor.map((d,i)=>[d,i]).sort((a,b)=>a[0].y-b[0].y);
  const draws=[];
  for(const e of ds){const d=e[0],sp=DSPR[DECOR[d.k].k];draws.push({y:d.y,f:()=>{const x=tx0+d.x-rd(sp.width/2),y=ty0+d.y-sp.height;ctx.drawImage(sp,x,y);
    if(DECOR[d.k].k==='lamp'){ctx.globalAlpha=.18;ell(ctx,x+6,y+6,20,18,'#ffe08a');ell(ctx,x+6,y+6,11,9,'#fff4c0');ctx.globalAlpha=1;}
    if((DECOR[d.k].k==='bubl'||DECOR[d.k].k==='chest')&&M.random()<.04&&TB.length<40)TB.push({x:x+sp.width/2+M.random()*4,y:y+3,v:16+M.random()*10});
    if(DECOR[d.k].k==='weed'||DECOR[d.k].k==='kelp'){}}});}
  S.tank.fish.forEach(it=>{tankFishInit(it,tw,th);draws.push({y:ty0*0+it.sy+18,f:()=>{const c=it.sv<0?SPR.fishL[it.id]:SPR.fish[it.id];ctx.drawImage(c,ty0*0+tx0+rd(it.sx),ty0+rd(it.sy+M.sin(K.t*2+it.sp)*2));}});});
  draws.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
  if(live){S.tank.fish.forEach(it=>{const c=SPR.fish[it.id];it.sx+=it.sv*K.dt;if(it.sx<4){it.sx=4;it.sv=M.abs(it.sv);}if(it.sx>tw-c.width-4){it.sx=tw-c.width-4;it.sv=-M.abs(it.sv);}if(M.random()<K.dt*.15)it.sv=(M.random()<.5?-1:1)*(8+M.random()*14);it.sy+=M.sin(K.t*.7+it.sp)*6*K.dt;it.sy=M.max(4,M.min(th-c.height-20,it.sy));});}
  if(M.random()<.05&&TB.length<40)TB.push({x:tx0+20+M.random()*(tw-40),y:ty0+th-20,v:14+M.random()*10});
  for(const b of TB){b.y-=b.v*K.dt;px(ctx,b.x+rd(M.sin(b.y*.2)),b.y,'rgba(255,255,255,.6)',2,2);}
  for(let i=TB.length-1;i>=0;i--)if(TB[i].y<ty0+3)TB.splice(i,1);
  R(tx0+4,ty0+4,2,th-26,'rgba(255,255,255,.28)');R(tx0+8,ty0+4,1,24,'rgba(255,255,255,.2)');
  ctx.fillStyle=INK;ctx.fillRect(tx0-2,ty0-2,tw+4,2);ctx.fillRect(tx0-2,ty0+th,tw+4,2);ctx.fillRect(tx0-2,ty0-2,2,th+4);ctx.fillRect(tx0+tw,ty0-2,2,th+4);
}
function ui_aquarium(){
  const {ox,oy}=frame(464,254,T('Mon aquarium','My aquarium'),IC.tank);
  const tx0=ox+10,ty0=oy+28,tw=444,th=124,T_=TIERS[S.tank.tier];
  drawTank(tx0,ty0,tw,th,true);
  // interaction dans le bassin
  if(K.ptr.clicked&&hover(tx0,ty0,tw,th)){
    const mx=K.ptr.x-tx0,my=K.ptr.y-ty0;K.ptr.clicked=false;
    if(UI.pick!=null){
      const av=(S.tank.own[UI.pick]||0)-placedCount(UI.pick);
      if(av>0&&S.tank.decor.length<16){S.tank.decor.push({k:UI.pick,x:rd(mx),y:rd(M.max(th-26,M.min(th-4,my)))});K.sfx.pop();K.burst(K.ptr.x,K.ptr.y,8,{colors:['#fff','#bfe8f4'],speed:30,up:20,g:-20});if((S.tank.own[UI.pick]||0)-placedCount(UI.pick)<=0)UI.pick=null;save();}
      else{K.sfx.bad();say(T('Plus de place ou de décor','No room or decor left'),1.6);}
    }else{
      let done=false;
      for(let i=S.tank.fish.length-1;i>=0&&!done;i--){const it=S.tank.fish[i],c=SPR.fish[it.id];if(K.hit(mx,my,it.sx,it.sy,c.width,c.height)){if(S.inv.length<30){S.tank.fish.splice(i,1);S.inv.push({id:it.id,size:it.size,perf:it.perf,t:it.t,dbl:it.dbl});K.sfx.pop();save();}else say(T('Seau plein','Bucket full'),1.4);done=true;}}
      for(let i=S.tank.decor.length-1;i>=0&&!done;i--){const d=S.tank.decor[i],sp=DSPR[DECOR[d.k].k];if(K.hit(mx,my,d.x-sp.width/2,d.y-sp.height,sp.width,sp.height)){S.tank.decor.splice(i,1);UI.pick=d.k;K.sfx.pop();done=true;save();}}
    }
  }
  const y0=oy+158;
  [T('Poissons','Fish'),T('Décors','Decor'),T('Bassin','Tank')].forEach((n,i)=>{if(K.button('t'+i,n,ox+10+i*88,y0,84,18,TABST(UI.tab===i))){UI.tab=i;UI.pg=0;}});
  tx(T('Dans le bassin : ','In tank: ')+S.tank.fish.length+'/'+T_.cap,ox+280,y0+1,DK);
  if(UI.pick!=null)txo(T('Clique dans l’aquarium pour poser : ','Click in the tank to place: ')+T(DECOR[UI.pick].fr,DECOR[UI.pick].en),tx0+8,ty0+6,'#fff6e0','l');
  const cy=y0+24-(UI.tab===1?2:0);
  if(UI.tab===0){
    const per=9,inv=S.inv,pages=M.max(1,M.ceil(inv.length/per));UI.pg=M.min(UI.pg,pages-1);
    if(!inv.length)tx(T('Aucun poisson dans le seau. Attrape-en pour les installer ici !','No fish in the bucket. Catch some to place here!'),ox+10,cy+12,DK);
    for(let r=0;r<per;r++){const i=UI.pg*per+r;if(i>=inv.length)break;const it=inv[i],cx=ox+10+r*44;card(cx,cy,42,50,0);fitDraw(SPR.fish[it.id],cx+2,cy+4,38,30);tx(it.size+'',cx+21,cy+34,'#6a4026','c');
      if(hover(cx,cy,42,50))tip(nm(FISHES[it.id])+' '+it.size+' cm');
      if(clickIn(cx,cy,42,50)){if(S.tank.fish.length>=T_.cap){K.sfx.bad();say(T('Aquarium plein : agrandis-le dans « Bassin »','Tank full: enlarge it in “Tank”'),2.2);}else{S.inv.splice(i,1);S.tank.fish.push(it);K.sfx.pop();save();}}}
    if(K.button('pp','<',ox+410,cy+2,20,18,{disabled:UI.pg<=0}))UI.pg--;if(K.button('pn','>',ox+434,cy+2,20,18,{disabled:UI.pg>=pages-1}))UI.pg++;
    tx(T('Clique un poisson pour l’installer ; clique-le dans le bassin pour le reprendre.','Click a fish to place it; click it in the tank to take it back.'),ox+10,oy+232,'#6a4026');
  }else if(UI.tab===1){
    DECOR.forEach((d,i)=>{const cx=ox+10+i*37;card(cx,cy,35,36,UI.dsel===i);fitDraw(DSPR[d.k],cx+2,cy+3,31,18);const o=S.tank.own[i]||0;tx(o?'x'+o:d.price+'',cx+17,cy+20,o?P.greenD:DK,'c');
      if(hover(cx,cy,35,36))tip(T(d.fr,d.en));if(clickIn(cx,cy,35,36))UI.dsel=i;});
    if(UI.dsel==null)UI.dsel=0;
    const d=DECOR[UI.dsel],o=S.tank.own[UI.dsel]||0,by=oy+231;
    tx(T(d.fr,d.en)+' · '+T('Beauté +','Beauty +')+d.b+' · '+T('Possédé : ','Owned: ')+o+' ('+placedCount(UI.dsel)+' '+T('posé','placed')+')',ox+10,by-15,DK);
    if(K.button('buy',T('Acheter','Buy')+' ('+d.price+')',ox+10,by,150,19,{disabled:S.coins<d.price,color:P.gold,dark:'#a87a1a'})){if(buy(d.price)){S.tank.own[UI.dsel]=o+1;save();}}
    if(K.button('put',T('Poser','Place'),ox+168,by,100,19,{disabled:o-placedCount(UI.dsel)<=0,color:P.blue,dark:'#35668a'})){UI.pick=UI.dsel;}
    if(K.button('clr',T('Tout ranger','Clear'),ox+276,by,100,19,{disabled:!S.tank.decor.length,color:'#8a6a46',dark:'#5a4026'})){S.tank.decor=[];UI.pick=null;save();}
  }else{
    const rate=tankRate(),cap=rate*30,by=cy+4;
    tx(T('Capacité : ','Capacity: ')+T_.cap+T(' poissons',' fish')+' · '+T('Beauté : ','Beauty: ')+tankBeauty(),ox+10,by,DK);
    tx(T('Visiteurs : +','Visitors: +')+rate.toFixed(1)+T(' pièces/min',' coins/min'),ox+10,by+16,DK);
    tx(T('Pourboires : ','Tips: ')+rd(S.tank.tips)+' / '+rd(cap),ox+10,by+32,DK);
    if(K.button('col',T('Récolter','Collect')+' ('+rd(S.tank.tips)+')',ox+260,by,190,20,{disabled:S.tank.tips<1,color:P.gold,dark:'#a87a1a'})){const g=rd(S.tank.tips);S.tank.tips=0;S.coins+=g;S.st.earn+=g;K.sfx.coin();K.burst(ox+350,by,14,{colors:['#ffe36e','#fff'],speed:60,up:50});save();}
    const nt=TIERS[S.tank.tier+1];
    if(nt){if(K.button('up',T('Agrandir : ','Enlarge: ')+nt.cap+T(' poissons',' fish')+' ('+nt.price+')',ox+260,by+28,190,20,{disabled:S.coins<nt.price})){if(buy(nt.price)){S.tank.tier++;K.sfx.good();save();}}}
    else K.button('up',T('Taille maximale','Max size'),ox+260,by+28,190,20,{disabled:1});
  }
}
/* ---------- HUD, surcouches, titre, boucle ---------- */
let MODE='title',worldHold=false,spaceHold=false,saveT=0;
const RS30=[];
function save(){S.savedAt=Date.now();K.save(S);}
function resetWorld(){G.ph='idle';G.amb=[];G.bub=[];G.rip=[];G.appr=null;G.fg=null;G.res=null;TO.on=false;}
function adGold(){K.ads.rewarded('gold_bait').then(ok=>{if(ok){S.gold=300;K.sfx.good();say(T('Appât en or : meilleures touches pendant 5 min !','Golden bait: better bites for 5 min!'),3);K.burst(240,120,26,{colors:['#ffd84a','#fff'],speed:80,up:60});save();}});}
function drawGauge(){
  const x0=150,y=WY-40,xm=150+RODS[S.rod].reach*300;
  R(x0-2,y-2,304,12,INK);R(x0,y,80,8,'#7ac060');R(x0+80,y,110,8,'#e8c040');R(x0+190,y,110,8,'#e07050');
  R(x0,y,300,1,'rgba(255,255,255,.4)');
  if(xm<450){ctx.globalAlpha=.65;R(xm,y,450-xm,8,'#6a6a74');ctx.globalAlpha=1;for(let x=xm;x<450;x+=4)px(ctx,x,y+((x>>2)&1)*4,INK,2,2);}
  txo(T('Rivage','Shore'),x0+40,y-20,'#fff6e0','c');txo(T('Milieu','Mid'),x0+135,y-20,'#fff6e0','c');txo(T('Large','Far'),x0+245,y-20,'#fff6e0','c');
  const mx=x0+rd(G.pw*300),xl=xOfPower(G.pw);
  R(mx-2,y-6,5,5,INK);R(mx-1,y-5,3,3,'#ffffff');R(mx-1,y-2,3,12,INK);R(mx,y-1,1,10,'#ffffff');
  ctx.globalAlpha=.5;for(let yy=y+12;yy<WY-2;yy+=4)px(ctx,xl,yy,'#ffffff',1,2);ctx.globalAlpha=1;
  ell(ctx,xl,WY+1,5,2,'#ffffff');
}
function fitStr(s,w){if(K.textW(s,16)<=w)return s;const p=s.split(/[ -]/)[0];if(K.textW(p,16)<=w)return p;let q=s;while(q.length>1&&K.textW(q+'.',16)>w)q=q.slice(0,-1);return q+'.';}
function drawFightPanel(){
  const fg=G.fg,f=G.fish,x=G.bx>380?6:402,y=40;
  K.panel(x,y,72,176,{fill:'#d4eef2',border:'#5e3a26'});
  const tx0=x+10,ty=y+10,TH=150;
  R(tx0-2,ty-2,28,TH+4,INK);for(let i=0;i<TH;i++)R(tx0,ty+i,24,1,mix('#7ad0e0','#1e5a78',i/TH));
  const inZ=fg.fp>=fg.zp-3&&fg.fp<=fg.zp+fg.zh+3;
  R(tx0,ty+rd(fg.zp),24,rd(fg.zh),inZ?'#7ee060':'#4a9a44');R(tx0,ty+rd(fg.zp),24,2,'#d8ffc0');R(tx0,ty+rd(fg.zp+fg.zh)-2,24,2,'#2f7a34');R(tx0+2,ty+rd(fg.zp)+2,2,rd(fg.zh)-4,'rgba(255,255,255,.35)');
  const ic=SPR.fish[f.id],sc=M.min(1,22/ic.width,16/ic.height),iw=M.max(8,rd(ic.width*sc)),ih=M.max(5,rd(ic.height*sc));
  ctx.drawImage(S.jr[f.id]?ic:SPR.sil[f.id],tx0+12-rd(iw/2),ty+rd(fg.fp)-rd(ih/2),iw,ih);
  const px0=x+44;R(px0-2,ty-2,12,TH+4,INK);R(px0,ty,8,TH,'#5a4a3a');const ph=rd(TH*M.max(0,M.min(1,fg.p)));R(px0,ty+TH-ph,8,ph,fg.p>.66?'#7ee060':fg.p>.33?'#f2c640':'#e0603f');R(px0,ty+TH-ph,8,1,'#fff');
  tx(S.jr[f.id]?fitStr(nm(f),68):'???',x+36,y+161,DK,'c');
  if(inp.down)txo('^',tx0-20,ty+rd(fg.zp+fg.zh/2)-8,'#7ee060','c');
}
function drawResult(){
  const r=G.res,it=r.it,f=FISHES[it.id],e=ease(r.t/.3),w=230,h=124,x=140,y=26-rd((1-e)*30);
  K.panel(x,y,w,h,{fill:'#fbe8bd',border:'#6a4026'});
  R(x+8,y+8,w-16,16,'#8a5a3a');txo(r.isNew?T('Nouvelle espèce !','New species!'):T('Belle prise !','Nice catch!'),x+w/2,y+8,r.isNew?'#ffe36e':'#fff6e0','c');
  const c=SPR.fish[f.id],sc=M.max(1,M.min(2,fl(92/c.width),fl(48/c.height)));ctx.drawImage(c,x+14+rd((92-c.width*sc)/2),y+30+rd((48-c.height*sc)/2),c.width*sc,c.height*sc);
  K.para(nm(f),x+112,y+30,112,{color:DK,size:16,lh:14});
  tx(it.size+' cm · '+kgOf(f,it.size).toFixed(1)+' kg',x+112,y+60,'#6a4026');
  {const vs=K.fmt(valueOf(it)),vw=K.textW(vs,16);ctx.drawImage(IC.coin,x+w-14-vw-14,y+82);tx(vs,x+w-12,y+78,DK,'r');}
  let bx=x+14,by=y+84;if(r.perf){const t=T('Parfait !','Perfect!');txo(t,bx,by,'#ffe36e');bx+=K.textW(t,16)+8;}if(r.rec){txo(T('Record !','Record!'),bx,by,'#9aff9a');}
  tx(T('Clique pour continuer','Click to continue'),x+w/2,y+h-20,'#8a7a68','c');
}
function drawOverlays(){
  if(G.ph==='charge')drawGauge();
  if(G.ph==='bite'){const b=bobberPos();const bo=M.sin(K.t*30)*2;txo('!',b.x,WY-44+bo,'#ffe36e','c',32);}
  if(G.ph==='fight')drawFightPanel();
  if(G.ph==='result'&&G.res)drawResult();
  // pistes
  let hint=null;
  if(G.ph==='idle'&&S.st.caught<5)hint=T('Maintiens le clic ou ESPACE, relâche pour lancer','Hold click or SPACE, release to cast');
  else if(G.ph==='charge')hint=T('Relâche pour lancer !','Release to cast!');
  else if(G.ph==='wait'&&S.st.caught<5)hint=T('Attends que le flotteur plonge…','Wait for the bobber to sink…');
  else if(G.ph==='bite')hint=T('CLIQUE !','CLICK!');
  else if(G.ph==='fight')hint=T('Maintiens pour monter la zone verte','Hold to raise the green zone');
  if(hint)txo(hint,(G.ph==='fight'?190:240),BAR-22,'#fff6e0','c');
  if(G.msgT>0&&G.msg){ctx.globalAlpha=M.min(1,G.msgT*2);txo(G.msg,240,40,'#fff6e0','c');ctx.globalAlpha=1;}
  // pastille mentor
  if(!UI&&G.ph==='idle'&&(S.mt<TUTO.length||giftReady())){const b=M.sin(K.t*4)*2;K.panel(58,WY-50+rd(b),20,16,{fill:'#fff6d0'});tx('!',68,WY-50+rd(b),'#d9573f','c');}
  // concours
  if(TO.on){const all=[{n:T('Toi','You'),sc:TO.score,me:1}].concat(TO.riv.map(r=>({n:r.n,sc:r.sc})));all.sort((a,b)=>b.sc-a.sc);
    K.panel(330,20,148,78,{fill:'#fbe8bd',border:'#6a4026'});R(334,24,140,5,INK);R(335,25,rd(138*(1-TO.t/TO.dur)),3,P.gold);
    all.forEach((a,i)=>{tx(a.n.slice(0,10),338,32+i*15,a.me?P.greenD:DK);tx(a.sc.toFixed(1)+' kg',470,32+i*15,a.me?P.greenD:DK,'r');});}
  if(S.gold>0){const x=346,y=BAR-8;}
}
function drawHUD(){
  R(0,0,W,18,'#5e3a26');R(0,17,W,1,INK);R(0,0,W,1,'#8a5a3a');
  ctx.drawImage(IC.coin,4,3);txo(K.fmt(S.coins),20,1,'#fff6e0','l');
  txo(T('Jour ','Day ')+S.day,86,1,'#fff6e0','l');const s=season(S.day);ctx.drawImage(IC.sea[s],150,3);if(hover(150,2,14,14))tip(T(SEAS[s][0],SEAS[s][1]));
  const night=isNight(S.tm/60);ctx.drawImage(night?IC.moon:IC.sun,172,3);txo(clockStr(),188,1,'#fff6e0','l');
  const wx=curWx();ctx.drawImage(IC.wx[wx],232,3);txo(T(WXN[wx][0],WXN[wx][1]),248,1,'#fff6e0','l');
  if(S.day%3===0&&S.tour.last!==S.day)ctx.drawImage(IC.trophy,326,2,12,14);
  if(K.button('menu','=',W-60,0,26,18,{color:'#8a6a46',dark:'#5a4026'}))openUI('settings');
  K.muteButton(W-30,0);
  // nom du plan d'eau
  txo(T(ZONES[S.zone].fr,ZONES[S.zone].en),6,22,'#fff6e0','l');
  const dm=demandFish();
  // barre du bas
  R(0,BAR,W,H-BAR,'#5e3a26');R(0,BAR,W,1,INK);R(0,BAR+1,W,1,'#8a5a3a');
  const btns=[['shop','rod',T('Boutique','Shop'),0],['journal','book',T('Carnet','Journal'),0],['map','map',T('Carte','Map'),0],['quests','scroll',T('Quêtes','Quests'),questsReady()],['aquarium','tank',T('Aquarium','Aquarium'),0],['sell','bucket',T('Seau : vendre','Bucket: sell'),S.inv.length],['tour','trophy',T('Concours','Tournament'),tourAvail()?'!':0],['mentor','talk',T('Basile','Basil'),giftReady()?'!':0]];
  btns.forEach((b,i)=>{const x=4+i*29;if(K.button('b'+b[0],'',x,BAR+1,27,22,{color:'#c8a070',dark:'#7a5230',disabled:false})&&!UI&&!(TO.on&&b[0]==='map'&&0)){if(!(G.ph==='fight'))openUI(b[0]);}
    ctx.drawImage(IC[b[1]],x+13-rd(IC[b[1]].width/2),BAR+12-rd(IC[b[1]].height/2));
    if(b[3]){const bs=b[3]+'',bw=M.max(10,K.textW(bs,16)+4),bx2=x+27-bw;R(bx2,BAR+1,bw,10,INK);R(bx2+1,BAR+2,bw-2,8,P.red);tx(bs,bx2+bw/2,BAR,'#fff','c',16);}
    if(hover(x,BAR+1,27,22))tip(b[2]);});
  // appât
  const bx=240;K.panel(bx,BAR+1,92,22,{fill:'#fff1d0',border:'#8a5a3a'});
  const bi=S.bait>=0?S.bait:0;ctx.drawImage(BSPR[bi],bx+3,BAR+4,16,16);tx(S.baits[bi]>0?'x'+S.baits[bi]:T('aucun','none'),bx+22,BAR+4,S.baits[bi]>0?DK:P.red);
  if(K.button('baitn','>',bx+70,BAR+3,18,18,{color:P.blue,dark:'#35668a'})){let n=S.bait,t=0;do{n=(n+1)%BAITS.length;t++;}while(t<9&&S.baits[n]<=0);if(S.baits[n]>0){S.bait=n;}else openUI('shop',{tab:2});}
  if(hover(bx,BAR+1,92,22))tip(T(BAITS[bi].fr,BAITS[bi].en)+' : '+T('clique > pour changer','click > to switch'));
  // appât en or (pub)
  const gx=338;
  if(S.gold>0){K.panel(gx,BAR+1,138,22,{fill:'#ffe9a0',border:'#c08a20'});ctx.drawImage(BSPR[8],gx+3,BAR+4,16,16);txo(T('Or ','Gold ')+fl(S.gold/60)+':'+pad2(fl(S.gold%60)),gx+24,BAR+4,'#ffe36e','l');R(gx+84,BAR+8,48,6,INK);R(gx+85,BAR+9,rd(46*S.gold/300),4,P.gold);}
  else if(K.button('gold',T('Appât en or','Golden bait'),gx,BAR+1,138,22,{color:'#e0a020',dark:'#8a5a10',disabled:!!UI||G.ph==='fight'})){adGold();}
  if(S.gold<=0){ctx.drawImage(BSPR[8],gx+4,BAR+4,16,16);if(hover(gx,BAR+1,138,22))tip(T('Pub : meilleures touches pendant 5 min','Ad: better bites for 5 min'));}
}
function drawTip(){if(!tipTxt)return;const w=K.textW(tipTxt,16)+10,x=M.max(2,M.min(W-w-2,rd(K.ptr.x-w/2))),y=M.max(20,rd(K.ptr.y)-26);K.panel(x,y,w,20,{fill:'#fff6d0',border:'#5e3a26'});tx(tipTxt,x+5,y+2,DK);tipTxt=null;}
/* titre */
const TJ={t:2,on:false,x:0,u:0};
function renderTitle(){
  const o0=S.tm,z0=S.zone;S.tm=6.4*60+(K.t*3)%90;S.zone=0;G.ph='idle';
  renderWorld();S.tm=o0;S.zone=z0;
  // poisson sauteur
  if(TJ.on){const u=TJ.u,x=TJ.x+u*50,y=WY-M.sin(u*M.PI)*60+6,c=u<.5?SPR.fish[8]:SPR.fish[8];ctx.drawImage(u>.5?SPR.fishL[8]:SPR.fish[8],rd(x-c.width/2),rd(y-c.height/2+(u>.5?0:0)));}
  const by=rd(M.sin(K.t*1.3)*2);
  line(ctx,150,0,160,24+by,INK);line(ctx,330,0,320,24+by,INK);
  K.panel(100,20+by,280,76,{fill:'#c8894e',border:'#5e3a26',hi:'rgba(255,255,255,.3)',lo:'#a8723e'});
  for(let i=0;i<4;i++)R(106,32+by+i*14,268,1,'rgba(90,50,26,.35)');
  txo('Étang des',240,22+by,'#fff1d0','c',32);txo('Brumes Douces',240,50+by,'#ffe36e','c',32);
  ctx.drawImage(SPR.fish[8],108,62+by);ctx.drawImage(SPR.fishL[8],380-SPR.fish[8].width-8,62+by);
  txo(T('Pêche paisible · 40 espèces · 4 plans d’eau','Cozy fishing · 40 species · 4 waters'),240,102+by,'#fff6e0','c');
  const has=S.played||S.st.caught>0;
  if(K.button('play',has?T('Continuer','Continue'):T('Jouer','Play'),180,152,120,30,{size:24}))startPlay();
  if(K.button('lang',K.lang==='fr'?'FR':'EN',182,194,36,20,{color:P.blue,dark:'#35668a'}))K.lang=K.lang==='fr'?'en':'fr';
  if(K.button('reset',T('Réinitialiser','Reset'),224,194,94,20,{color:P.red,dark:'#8a2a1a'}))openUI('confirm');
  K.muteButton(W-30,2);
  txo(T('Basile t’attend sur le ponton','Basil is waiting on the dock'),240,238,'#fff6e0','c');
  if(UI){frameDispatch();}
}
function startPlay(){MODE='play';S.played=1;K.sfx.unlock();K.sfx.ambient(S.tm/60<19&&S.tm/60>5?'birds':'crickets');G.lastAmbKind='';K.platform.gameplay(true);K.sfx.splash();resetWorld();if(S.mt===0&&!S.st.caught)setTimeout(()=>{if(MODE==='play'&&!UI)openUI('mentor');},900);}
function frameDispatch(){const f={shop:ui_shop,journal:ui_journal,map:ui_map,quests:ui_quests,aquarium:ui_aquarium,sell:ui_sell,tour:ui_tour,tourres:ui_tourres,mentor:ui_mentor,settings:ui_settings,confirm:ui_confirm}[UI.n];if(f)f();}
function ambCtl(){const wx=curWx(),h=S.tm/60;const k=wx===2?'rain':(h>=19.5||h<5)?'crickets':'birds';if(G.lastAmbKind!==k){G.lastAmbKind=k;K.sfx.ambient(k);}}
/* boucle */
function update(dt){
  if(UI){if(UI.closing){UI.t-=dt/.2;if(UI.t<=0)UI=null;}else UI.t=M.min(1,UI.t+dt/.2);}
  if(MODE==='title'){
    TJ.t-=dt;if(!TJ.on&&TJ.t<=0){TJ.on=true;TJ.u=0;TJ.x=180+M.random()*160;K.sfx.splash();addRip(TJ.x,20,1.4);}
    if(TJ.on){TJ.u+=dt/1.1;if(TJ.u>=1){TJ.on=false;TJ.t=4+M.random()*4;addRip(TJ.x+50,24,1.6);K.burst(TJ.x+50,WY,14,{colors:['#fff','#bfe8f4'],speed:50,up:60,g:200,life:.6});K.sfx.splash();}}
    updateWorld(dt);ambCtl();return;}
  const busy=!!UI;
  if(!busy){advanceTime(dt);updateFishing(dt);updateTour(dt);if(S.gold>0){S.gold-=dt;if(S.gold<=0){S.gold=0;say(T('L’appât en or est épuisé','The golden bait has run out'),2.5);}}
    if(G.pend==='season'&&G.ph==='idle'){G.pend=null;const s=season(S.day);say(T('Nouvelle saison : ','New season: ')+T(SEAS[s][0],SEAS[s][1])+' !',3.5);K.sfx.good();setTimeout(()=>{if(!UI&&G.ph==='idle')K.ads.interstitial();},2200);}
  }
  const rate=tankRate();S.tank.tips=M.min(rate*30,S.tank.tips+rate*dt/60);
  updateWorld(dt);ambCtl();
  if(K.keyPressed.Escape){if(UI)closeUI();else openUI('settings');}
  saveT+=dt;
}
function render(){
  ctx.fillStyle='#14101c';ctx.fillRect(0,0,W,H);
  if(MODE==='title'){renderTitle();drawTip();return;}
  const sh=G.shake>0;if(sh){ctx.save();ctx.translate(rd((M.random()-.5)*3),rd((M.random()-.5)*3));}
  renderWorld();
  if(sh)ctx.restore();
  drawOverlays();drawHUD();
  if(UI)frameDispatch();
  drawTip();
  // entrées monde (après les boutons)
  if(!UI){
    inp.press=false;
    if(K.ptr.pressed&&K.ptr.clicked&&K.ptr.y>20&&K.ptr.y<BAR){
      if(hover(50,WY-34,28,30)){openUI('mentor');}
      else if(hover(74,WY-26,20,20)){openUI('sell');}
      else{inp.press=true;worldHold=true;}
    }
    if(K.keyPressed.Space){inp.press=true;spaceHold=true;}
    if(!K.ptr.down)worldHold=false;if(!K.keys.Space)spaceHold=false;
    inp.down=worldHold||spaceHold;
  }else{inp.press=false;inp.down=false;worldHold=false;spaceHold=false;}
}
function loadState(d){const b=defState();if(!d)return b;for(const k in d)if(k in b)b[k]=d[k];const df=defState();b.tank=Object.assign(df.tank,d.tank||{});b.st=Object.assign(df.st,d.st||{});b.tour=Object.assign(df.tour,d.tour||{});
  b.rods=df.rods.map((v,i)=>(d.rods&&d.rods[i])|0);b.reels=df.reels.map((v,i)=>(d.reels&&d.reels[i])|0);b.baits=df.baits.map((v,i)=>(d.baits&&d.baits[i])|0);b.zones=df.zones.map((v,i)=>(d.zones&&d.zones[i])|0);b.rods[0]=b.reels[0]=b.zones[0]=1;
  if(!isFinite(b.coins))b.coins=50;if(!isFinite(b.tm))b.tm=420;return b;}
function demo(){
  S=defState();S.coins=25000;S.day=9;S.tm=14*60;S.zones=[1,1,1,1];S.rods=[1,1,1,1,0,0];S.rod=3;S.reels=[1,1,1,0,0];S.reel=2;S.baits=[12,8,6,5,4,3,2,1];S.bait=2;S.mt=6;S.played=1;
  for(let i=0;i<24;i++){const f=FISHES[i<12?i:i+4];if(!f)continue;S.jr[f.id]={n:1+i%5,best:rd(f.min+(f.max-f.min)*.6),first:1+i%7};}
  for(const id of [0,2,5,8,14]){const f=FISHES[id];S.inv.push({id,size:rd((f.min+f.max)/2),perf:id%2===0,t:8});}
  S.tank.tier=1;S.tank.own={0:2,1:1,3:1,5:2,7:1,9:1};S.tank.fish=[{id:8,size:60,t:3},{id:1,size:14,t:3},{id:2,size:18,t:4},{id:14,size:40,t:4},{id:5,size:42,t:5}];
  S.tank.decor=[{k:0,x:60,y:112},{k:3,x:150,y:116},{k:5,x:250,y:112},{k:7,x:340,y:116},{k:9,x:400,y:110},{k:1,x:30,y:114}];S.tank.tips=42;
  S.st.caught=40;S.st.best=60;S.st.sold=600;S.st.earn=2500;S.tour.last=0;
  if(QS.get('day'))S.day=+QS.get('day');
}
K.start(async()=>{
  mkIcons();mkBaits();mkDecor();
  FISHER=K.spr(FIS_ROWS,FIS_PAL,{outline:INK});MENTOR=K.spr(MEN_ROWS,MEN_PAL,{outline:INK});
  for(let i=0;i<RODS.length;i++)RS30[i]=rodSprite(i,0,30);
  reelSprs=REELS.map((r,i)=>reelSpr(i,24));
  FISHES.forEach(f=>{SPR.fish[f.id]=makeFish(f);SPR.fishL[f.id]=K.flip(SPR.fish[f.id]);SPR.sil[f.id]=silOf(SPR.fish[f.id]);SPR.silL[f.id]=K.flip(SPR.sil[f.id]);});
  S=loadState(K.load());
  if(QS.get('demo'))demo();
  if(QS.get('zone'))S.zone=+QS.get('zone');if(QS.get('hour'))S.tm=+QS.get('hour')*60;if(QS.get('wx')!=null){}
  K.save(S);
  K.autosave(()=>{S.savedAt=Date.now();return S;},8);
  K.onPause=p=>{if(MODE==='play')K.platform.gameplay(!p);if(p)save();};
  setInterval(()=>{if(document.hidden||K.paused||K.sfx.isMuted())return;K.sfx.noise(.7,{f:300+M.random()*350,type:'lowpass',vol:.04});if(S.zone===3&&M.random()<.5){K.sfx.tone(150,.09,{to:210,vol:.03,type:'square'});K.sfx.tone(170,.09,{to:230,vol:.03,type:'square',delay:.12});}if(S.zone===0&&M.random()<.25)K.sfx.tone(120,.07,{to:170,vol:.03,type:'square'});},2600);
  window.__game={wx(v){G.wxo=v;},get S(){return S;},G,TO,openUI,closeUI,startPlay,get UI(){return UI;},demo:()=>demo(),skipTime,startTour,FISHES,say,save,catchFish,set mode(v){MODE=v;},get mode(){return MODE;}};
  if(QS.get('play'))startPlay();
  K.run(update,render);
});
})();
