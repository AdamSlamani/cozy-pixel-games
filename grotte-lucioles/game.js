(function(){
'use strict';
/* La Grotte aux Lucioles : creusage cozy en coupe. Jeu 100 % original. */
const T=16,WC=48,SURF=9,DR=200,HR=SURF+DR+3,WPX=WC*T,HPX=HR*T,W=480,H=270;
K.init({w:W,h:H,id:'grotte-lucioles',title:'La Grotte aux Lucioles'});
const INK='#2b1a1a', CR='#fff1d0', N=a=>a[K.lang==='fr'?0:1];
const hh=(x,y)=>(Math.imul(x,73856093)^Math.imul(y,19349663))>>>0;
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const clamp=K.clamp, lerp=K.lerp;
const mk=(w,h,fn)=>K.canvas(w,h,x=>{const p=(a,b,ww,hh2,c)=>{x.fillStyle=c;x.fillRect(a,b,ww,hh2)};fn(p,x)});
const scale2=(c,s)=>K.canvas(c.width*s,c.height*s,x=>{x.imageSmoothingEnabled=false;x.drawImage(c,0,0,c.width*s,c.height*s)});
const mix=(a,b,t)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const r=lerp(A>>16,B>>16,t)|0,g=lerp((A>>8)&255,(B>>8)&255,t)|0,bl=lerp(A&255,B&255,t)|0;return 'rgb('+r+','+g+','+bl+')'};

/* ---------- strates ---------- */
const STR=[
 {n:['Terre','Earth'],top:0,tile:1,amb:[26,14,16],ico:'#8a5a3a'},
 {n:['Argile','Clay'],top:30,tile:2,amb:[30,14,14],ico:'#c4764a'},
 {n:['Calcaire','Limestone'],top:62,tile:3,amb:[18,16,28],ico:'#c9bd9b'},
 {n:['Grotte de glace','Ice Cave'],top:96,tile:4,amb:[8,18,40],ico:'#7fc0e0'},
 {n:['Lac souterrain','Underground Lake'],top:130,tile:5,amb:[6,16,34],ico:'#4b6178'},
 {n:['Forêt de champignons','Mushroom Forest'],top:164,tile:6,amb:[14,10,36],ico:'#5a7a3a'}
];
const TILEHP=[0,.5,.85,1.35,1.8,2.2,1.6,.3,1e9];
const TD={1:['#7a4e32','#94643f','#5c3a26','#b07c52'],2:['#b8663f','#d08256','#8f4a30','#e8a878'],3:['#b9ae8c','#d4cba8','#8d8468','#efe8d0'],4:['#8fcbe6','#b6e4f6','#5f9cc8','#ffffff'],5:['#4f6880','#6a8aa2','#3a4d62','#8fd0d8'],6:['#4d5a36','#677a42','#38442a','#6af0d0'],7:['#8f847a','#aba095','#6a6058','#c8beb2'],8:['#3a2f48','#4a3d5c','#2a2236','#6a5a80']};
const TNAME={1:['terre','earth'],2:['argile','clay'],3:['calcaire','limestone'],4:['glace','ice'],5:['ardoise','slate'],6:['terreau','loam'],7:['gravier','gravel']};

/* ---------- objets à trouver ---------- */
const SHAPES={
gem:['....dd....','...dbba...','..dbbaaa..','.dbbaaaac.','.bbaaaacc.','.baaaaacc.','..baaaccc.','...aaccc..','....acc...'],
shard:['.....d....','....dba...','..d.bbaa..','.dbabbaac.','.bbabaaac.','.babaaacc.','.bacaaacc.','..cccaccc.','..cccccc..'],
shell:['...bbbb...','..bddaab..','.bdaaaaab.','.bdabbaac.','.baabcbac.','.baacbbac.','..baaaacc.','...cccc...'],
mush:['...aaaa...','..abdbaa..','.abbaabaa.','.aabaaaac.','.cccccccc.','...eeee...','...eeec...','...eecc...'],
root:['..a.......','..ab..a...','...ab.ab..','....abab..','.a..aab...','.ab.aa....','..abaa.b..','...aaabb..','....ac....','....cc....'],
chunk:['...bbbb...','..bdbaaab.','.bbaaadaac','.baadaaaac','.baaaaabac','..caaaaacc','...cccccc.'],
worm:['....cc....','....c.....','....c.....','...ca.....','...aab....','...abb....','...aab....','....bd....','....dd....'],
bone:['...c.c.c..','.bbaaaaab.','bdaa.a.a.a','.bbaaaaab.','...c.c.c..'],
pearl:['...bbbb...','..bddbaa..','.bdbaaaac.','.bbaaaaac.','.baaaaacc.','..aaaaac..','...cccc...'],
leaf:['....dd....','...dbbd...','..bbdbab..','.aaabbbaa.','aaaaaaaaac','.acccccca.']
};
const ITM=[null,
{n:['Racine tendre','Tender root'],sh:'root',p:{a:'#b88a58',b:'#d8b27a',c:'#6e4a2c'},v:3,s:[0],w:10,cat:'root'},
{n:['Pied-bleu','Blue-foot mushroom'],sh:'mush',p:{a:'#6f8fb8',b:'#9cb8d8',c:'#46628a',d:'#e6f0ff',e:'#e8dcc0'},v:4,s:[0,1],w:8,cat:'fungus',air:'floor'},
{n:['Silex doré','Golden flint'],sh:'chunk',p:{a:'#c9a24a',b:'#e8cc78',c:'#7a5a22',d:'#fff0b0'},v:6,s:[0,1],w:6,cat:'other'},
{n:['Coquillage fossile','Fossil shell'],sh:'shell',p:{a:'#e8d8b0',b:'#fff1d0',c:'#a08c60',d:'#ffffff'},v:14,s:[1],w:9,cat:'fossil'},
{n:['Argile rose','Pink clay'],sh:'chunk',p:{a:'#d98a84',b:'#f0b0a4',c:'#9a504c',d:'#ffd8cc'},v:9,s:[1],w:8,cat:'other'},
{n:['Ambre','Amber'],sh:'gem',p:{a:'#e8902a',b:'#ffc460',c:'#a85a14',d:'#fff0b0'},v:28,s:[1,2],w:4,cat:'mineral',gl:[22,'#ffb24a']},
{n:['Ammonite','Ammonite'],sh:'shell',p:{a:'#c88a5a',b:'#e8b68a',c:'#7a4a30',d:'#fff1d0'},v:32,s:[2],w:7,cat:'fossil'},
{n:['Quartz rose','Rose quartz'],sh:'gem',p:{a:'#e87aa8',b:'#f8b0cc',c:'#a8447a',d:'#ffe6f0'},v:24,s:[2,3],w:6,cat:'mineral',gl:[18,'#ff9ac8']},
{n:['Ver luisant','Glowworm'],sh:'worm',p:{a:'#7ad06a',b:'#b8f090',c:'#3e8a3a',d:'#f4ffc8'},v:14,s:[2,3,4],w:5,cat:'worm',air:'ceil',gl:[30,'#aaff70']},
{n:['Arête fossile','Fossil fishbone'],sh:'bone',p:{a:'#e8dcc0',b:'#fff6e0',c:'#a89a78',d:'#fff'},v:38,s:[2,3],w:4,cat:'fossil'},
{n:['Cristal de givre','Frost crystal'],sh:'shard',p:{a:'#6cc4e8',b:'#b0e8ff',c:'#3a84b8',d:'#ffffff'},v:46,s:[3],w:9,cat:'mineral',gl:[26,'#8ae0ff']},
{n:['Opale glacée','Ice opal'],sh:'gem',p:{a:'#b8a4e8',b:'#e0d4ff',c:'#7a68b8',d:'#ffffff'},v:66,s:[3,4],w:4,cat:'mineral',gl:[26,'#c8b8ff']},
{n:['Perle lacustre','Lake pearl'],sh:'pearl',p:{a:'#dcecf4',b:'#ffffff',c:'#8aa4bc',d:'#ffffff'},v:85,s:[4],w:8,cat:'other',gl:[20,'#cfeaff']},
{n:['Azurite','Azurite'],sh:'gem',p:{a:'#3a6ad8',b:'#6a9cf0',c:'#22408c',d:'#c8dcff'},v:74,s:[4,5],w:6,cat:'mineral',gl:[22,'#6aa0ff']},
{n:['Nénuphar nocturne','Night lily'],sh:'leaf',p:{a:'#3ab0a0',b:'#7ae0c8',c:'#1e6a64',d:'#f8c8f0'},v:56,s:[4],w:6,cat:'plant',air:'floor',gl:[26,'#7af0d0']},
{n:['Champignon lumineux','Glow mushroom'],sh:'mush',p:{a:'#38d0c0',b:'#8af8e0',c:'#1e8a88',d:'#e0fff8',e:'#d8f0e0'},v:44,s:[5],w:9,cat:'fungus',air:'floor',gl:[34,'#5af0d8']},
{n:['Truffe d’or','Golden truffle'],sh:'chunk',p:{a:'#e8b830',b:'#ffe070',c:'#8a6410',d:'#fffbd0'},v:120,s:[5],w:3,cat:'other'},
{n:['Spores d’argent','Silver spores'],sh:'pearl',p:{a:'#c8c8e8',b:'#ffffff',c:'#7878a8',d:'#ffffff'},v:96,s:[5],w:5,cat:'fungus',gl:[28,'#d8d8ff']},
{n:['Cristal de lumière','Light crystal'],sh:'shard',p:{a:'#ffe060',b:'#fff6b0',c:'#d89a20',d:'#ffffff'},v:160,s:[],w:0,cat:'light',gl:[56,'#ffe890']},
{n:['Racine dorée','Golden root'],sh:'root',p:{a:'#e8c040',b:'#fff0a0',c:'#a07820'},v:18,s:[0,1],w:2,cat:'root'},
{n:['Améthyste','Amethyst'],sh:'gem',p:{a:'#9a5ae0',b:'#c898ff',c:'#5a2a98',d:'#f0e0ff'},v:40,s:[2,3,4],w:5,cat:'mineral',gl:[20,'#c090ff']},
{n:['Émeraude de mousse','Moss emerald'],sh:'gem',p:{a:'#3ac86a',b:'#80f0a0',c:'#1e7a3c',d:'#e0ffe8'},v:90,s:[5],w:4,cat:'mineral',gl:[22,'#70ff9a']}
];
const NI=ITM.length-1, LIGHTC=19;
const ITS=STR.map((_,s)=>{const a=[];ITM.forEach((m,i)=>{if(m&&m.s.indexOf(s)>=0&&!m.air)a.push([i,m.w])});return a});
const ITA={floor:STR.map((_,s)=>ITM.map((m,i)=>m&&m.air==='floor'&&m.s.indexOf(s)>=0?i:0).filter(i=>i)),ceil:STR.map((_,s)=>ITM.map((m,i)=>m&&m.air==='ceil'&&m.s.indexOf(s)>=0?i:0).filter(i=>i))};
const ICON=[null],ICON2=[null];
ITM.forEach((m,i)=>{if(!m)return;const c=K.spr(SHAPES[m.sh],m.p,{outline:INK});ICON[i]=c;ICON2[i]=scale2(c,2)});

/* ---------- améliorations ---------- */
const UP=[
{k:'pick',n:['Pioche','Pickaxe'],v:[1,1.5,2.2,3.2,4.6],c:[0,60,220,700,2000],
 nm:[['Pioche de pierre','Stone pickaxe'],['Pioche de cuivre','Copper pickaxe'],['Pioche d’acier bleu','Blue-steel pickaxe'],['Pioche de cristal','Crystal pickaxe'],['Pioche d’étoile','Star pickaxe']],
 ef:v=>['Creusage ×'+v,'Dig speed ×'+v]},
{k:'bag',n:['Sac','Bag'],v:[8,12,18,26,38,55],c:[0,25,90,260,700,1800],
 nm:[['Besace de toile','Canvas satchel'],['Sac à dos','Backpack'],['Sac renforcé','Reinforced bag'],['Hotte du mineur','Miner’s basket'],['Sac à fermoir d’argent','Silver-clasp bag'],['Sac du grand cueilleur','Grand forager’s pack']],
 ef:v=>[v+' emplacements',v+' slots']},
{k:'oil',n:['Lanterne','Lantern'],v:[60,85,115,150,195,250],c:[0,18,70,220,600,1500],
 nm:[['Petite lanterne','Small lantern'],['Lanterne à huile','Oil lantern'],['Lanterne de laiton','Brass lantern'],['Lanterne à double mèche','Double-wick lantern'],['Lanterne de cristal','Crystal lantern'],['Lanterne des étoiles','Star lantern']],
 ef:v=>['Huile : '+v+' s','Oil: '+v+' s']},
{k:'light',n:['Lumière','Light'],v:[52,66,82,100,122,148],c:[0,40,150,420,1100,2800],
 nm:[['Verre simple','Plain glass'],['Verre poli','Polished glass'],['Verre de givre','Frost glass'],['Lentille de cristal','Crystal lens'],['Prisme de lucioles','Firefly prism'],['Cœur de lumière','Heart of light']],
 ef:v=>['Rayon : '+(v/16).toFixed(1)+' cases','Radius: '+(v/16).toFixed(1)+' tiles']},
{k:'rope',n:['Corde','Rope'],v:[0,25,55,90,125,160],c:[0,80,300,800,2000,4500],
 nm:[['Pas de corde','No rope'],['Corde de chanvre','Hemp rope'],['Corde tressée','Braided rope'],['Corde de soie','Silk rope'],['Corde d’argent','Silver rope'],['Corde lumineuse','Glowing rope']],
 ef:v=>v?['Départ jusqu’à '+v+' m','Start down to '+v+' m']:['Départ à la surface','Start at the surface']},
{k:'lad',n:['Échelles','Ladders'],v:[4,8,14,22,34,50],c:[0,15,60,190,520,1300],
 nm:[['Quelques échelons','A few rungs'],['Fagot d’échelons','Bundle of rungs'],['Échelle pliante','Folding ladder'],['Caisse d’échelles','Ladder crate'],['Chariot d’échelles','Ladder cart'],['Atelier d’échelles','Ladder workshop']],
 ef:v=>[v+' échelons / descente',v+' rungs / dive']},
{k:'mkt',n:['Marché','Market'],v:[0,10,20,35,50],c:[0,120,500,1500,4000],
 nm:[['Prix du marché','Market price'],['Balance polie','Polished scale'],['Carnet de clients','Customer book'],['Étal réputé','Famed stall'],['Marchand de renom','Renowned trader']],
 ef:v=>['Prix de vente ×'+(1+v/100).toFixed(2),'Sell price ×'+(1+v/100).toFixed(2)]}
];

/* ---------- textures de tuiles ---------- */
const TILES={},WALL={},EDGE=[],CRACK=[],GRASS=[];
function mkTile(k,v){
 K.seed(k*1013+v*77+5);const c=TD[k],R=K.rnd;
 return mk(T,T,p=>{
  p(0,0,T,T,c[0]);
  for(let i=0;i<48;i++)p(R()*16|0,R()*16|0,1,1,R()<.5?c[1]:c[2]);
  if(k===1){for(let i=0;i<3;i++){const a=R()*13|0,b=R()*13|0;p(a,b,2,2,c[3]);p(a+1,b+2,2,1,c[2]);p(a,b,1,1,'#c89a6a')}
   for(let i=0;i<2;i++){let a=R()*14|0,b=R()*12|0;for(let j=0;j<4;j++){p(a,b,1,1,'#a88a5a');a+=R()<.5?1:0;b++}}}
  else if(k===2){for(let y=3;y<16;y+=5){for(let a=0;a<16;a++)if((a+y)%3)p(a,y+((a>>2)&1),1,1,c[2]);p(0,y-1+v%2,16,1,c[1])}for(let i=0;i<3;i++)p(R()*14|0,R()*14|0,2,1,c[3])}
  else if(k===3){for(let y=4;y<16;y+=6){p(0,y,16,1,c[2]);p(0,y+1,16,1,c[1])}let a=3+(R()*10|0),b=0;for(let j=0;j<10;j++){p(a,b,1,1,c[2]);b++;a+=R()<.5?(R()<.5?1:-1):0;a=clamp(a,0,15)}for(let i=0;i<4;i++)p(R()*14|0,R()*14|0,2,1,c[3])}
  else if(k===4){for(let i=0;i<3;i++){const a=R()*8|0,b=R()*8|0;for(let j=0;j<6;j++){p(a+j,b+j,1,1,c[3]);p(a+j+1,b+j,1,1,c[1])}}for(let i=0;i<6;i++)p(R()*16|0,R()*16|0,1,1,c[3])}
  else if(k===5){for(let y=2;y<16;y+=4){const a=R()*8|0;p(a,y,6+(R()*5|0),1,c[2]);p(a+1,y+1,5,1,c[1])}for(let i=0;i<3;i++)p(R()*15|0,R()*15|0,1,1,c[3])}
  else if(k===6){for(let i=0;i<4;i++){const a=R()*13|0,b=1+(R()*13|0);p(a,b,3,2,'#7a9a4a');p(a+1,b-1,2,1,'#8cb25a')}for(let i=0;i<3;i++)p(R()*15|0,R()*15|0,1,1,c[3])}
  else if(k===7){for(let i=0;i<7;i++){const a=R()*12|0,b=R()*12|0,s=2+(R()*2|0);p(a,b,s,s,c[1]);p(a,b+s-1,s,1,c[2]);p(a,b,1,1,c[3])}}
  else if(k===8){let a=3+(R()*10|0);for(let b=0;b<16;b++){p(a,b,1,1,c[2]);a+=R()<.5?(R()<.5?1:-1):0;a=clamp(a,0,15)}for(let i=0;i<3;i++)p(R()*14|0,R()*14|0,2,2,c[1])}
 });
}
for(let k=1;k<=8;k++){TILES[k]=[];for(let v=0;v<4;v++)TILES[k].push(mkTile(k,v))}
STR.forEach((s,i)=>{WALL[i]=[];for(let v=0;v<4;v++)WALL[i].push(mk(T,T,(p,x)=>{x.drawImage(TILES[s.tile][v],0,0);p(0,0,T,T,'rgba(18,8,28,.64)');p(0,0,T,3,'rgba(0,0,0,.18)')}))});
for(let m=0;m<16;m++)EDGE.push(mk(T,T,p=>{
 if(m&1){p(0,0,T,1,'rgba(30,16,16,.6)');p(0,1,T,1,'rgba(255,240,200,.3)');p(0,2,T,1,'rgba(255,240,200,.1)')}
 if(m&2){p(15,0,1,T,'rgba(30,16,16,.6)');p(14,0,1,T,'rgba(0,0,0,.2)')}
 if(m&4){p(0,15,T,1,'rgba(30,16,16,.7)');p(0,14,T,1,'rgba(0,0,0,.3)');p(0,13,T,1,'rgba(0,0,0,.12)')}
 if(m&8){p(0,0,1,T,'rgba(30,16,16,.6)');p(1,0,1,T,'rgba(255,240,200,.12)')}
}));
for(let s=0;s<4;s++)CRACK.push(mk(T,T,p=>{K.seed(900+s);const n=3+s*3;for(let i=0;i<n;i++){let a=2+(K.rnd()*12|0),b=2+(K.rnd()*12|0);for(let j=0;j<4+s;j++){p(a,b,1,1,'rgba(25,12,12,.85)');a+=(K.rnd()*3|0)-1;b+=(K.rnd()*3|0)-1}}}));
for(let v=0;v<4;v++)GRASS.push(mk(T,T,p=>{K.seed(300+v);p(0,0,T,4,'#6fae4a');p(0,0,T,1,'#8fd060');p(0,3,T,1,'#3f7a35');p(0,4,T,1,'#4a8a3a');for(let i=0;i<8;i++){const a=K.rnd()*16|0;p(a,4+(K.rnd()*2|0),1,1,'#3f7a35')}for(let i=0;i<4;i++)p(K.rnd()*16|0,0,1,1,'#b8e878');p(0,0,T,1,'rgba(30,16,16,0)')}));

/* ---------- décors de grotte ---------- */
function cone(p,cx,y0,len,w0,dir,c){for(let i=0;i<len;i++){const w=Math.max(1,Math.round(w0*(1-i/len)));const x0=cx-(w>>1),y=y0+i*dir;p(x0,y,w,1,c[1]);p(x0,y,1,1,c[0]);if(w>1)p(x0+w-1,y,1,1,c[2])}}
const DEC={stal:[],mite:[],icic:[],spike:[],root:[],pebble:[],moss:[],weed:[[],[]],mush:[],big:[],bounce:null,vine:[]};
const LC3=['#d8cfae','#b3a784','#8e8467'],IC3=['#eaffff','#a8e0f4','#5a98c4'];
[[7,6,9],[10,8,6],[13,9,7]].forEach(([l,w,x])=>{DEC.stal.push(mk(T,T,p=>cone(p,x,0,l,w,1,LC3)));DEC.mite.push(mk(T,T,p=>cone(p,x,15,l,w,-1,LC3)));DEC.icic.push(mk(T,T,p=>{cone(p,x,0,l,w-1,1,IC3);p(x,2,1,1,'#fff')}));DEC.spike.push(mk(T,T,p=>{cone(p,x,15,l+1,w,-1,IC3);cone(p,x+4,15,l-3,4,-1,IC3);p(x,13,1,1,'#fff')}))});
for(let v=0;v<3;v++){DEC.root.push(mk(T,T,p=>{K.seed(500+v);let a=4+v*3;for(let y=0;y<8+v*2;y++){p(a,y,1,1,y%3?'#a87848':'#c89a62');if(K.rnd()<.35)a+=K.rnd()<.5?1:-1;if(y>3&&K.rnd()<.25)p(a+1,y,1,1,'#8a6038')}}));
 DEC.pebble.push(mk(T,T,p=>{K.seed(520+v);for(let i=0;i<3;i++){const a=2+(K.rnd()*11|0),s=1+(K.rnd()*2|0);p(a,15-s,s+1,s,'#8f847a');p(a,15-s,s+1,1,'#b0a69a');p(a,15,s+1,1,'#5c5048')}}));
 DEC.moss.push(mk(T,T,p=>{K.seed(540+v);for(let i=0;i<9;i++){const a=K.rnd()*14|0,h=1+(K.rnd()*3|0);p(a,16-h,2,h,i%2?'#5a9a48':'#7ac060');p(a,16-h,1,1,'#a8e088')}}));
 DEC.vine.push(mk(T,T,p=>{K.seed(560+v);for(let i=0;i<4;i++){let a=2+i*4+(K.rnd()*2|0);const l=4+(K.rnd()*8|0);for(let y=0;y<l;y++){p(a,y,1,1,y%2?'#3f8a4a':'#5ab060');if(K.rnd()<.3)a+=K.rnd()<.5?1:-1}p(a,l,1,1,'#8af0c8')}}));
 for(let f=0;f<2;f++)DEC.weed[f].push(mk(T,T,p=>{K.seed(580+v);for(let i=0;i<3;i++){let a=3+i*4+(K.rnd()*2|0);const l=6+(K.rnd()*7|0);for(let y=0;y<l;y++){p(a+(Math.sin(y*.5+f*1.7)*1.4|0),15-y,1,1,y%3?'#2f8a6a':'#58c898')}}}));
 DEC.mush.push(mk(T,T,p=>{K.seed(600+v);for(let i=0;i<3;i++){const a=1+i*5,h=2+(K.rnd()*4|0);p(a+1,15-h,1,h,'#d8f0e0');p(a,13-h,3,2,i%2?'#58e8d0':'#a878f0');p(a,13-h,3,1,'#d8fff4');p(a+1,12-h,1,1,'#fff')}}));
 DEC.big.push(mk(T,24,p=>{K.seed(620+v);p(6,12,4,12,'#d8f0e0');p(6,12,1,12,'#fff');p(9,12,1,12,'#a8c0b8');const cc=[['#38c8d8','#8af8f0','#1e8a98'],['#a878f0','#d8b8ff','#6a40b0'],['#58e898','#a8ffd0','#2a9a60']][v];p(1,6,14,6,cc[0]);p(2,4,12,3,cc[0]);p(4,2,8,3,cc[0]);p(5,1,6,1,cc[1]);p(2,4,12,1,cc[1]);p(1,11,14,1,cc[2]);p(2,10,12,1,cc[2]);p(4,6,2,2,'#fff');p(10,4,2,2,'#fff');p(8,8,1,1,'#fff');p(12,8,1,1,cc[1])}));
}
DEC.bounce=mk(T,12,p=>{p(7,6,2,6,'#f0d8e0');p(1,2,14,5,'#d85a98');p(3,0,10,3,'#d85a98');p(1,6,14,1,'#8a2a66');p(4,1,3,2,'#ffd0e8');p(10,3,2,2,'#ffd0e8');p(3,0,10,1,'#f890c0')});
const HEART=mk(40,48,p=>{const c=['#fff8d0','#ffe060','#d89a20','#ffffff'];
 const shard=(cx,by,h,wm)=>{for(let i=0;i<h;i++){const f=i/h,w=Math.max(1,Math.round(f<.7?wm:wm*(1-(f-.7)/.3)*1.0));const x0=cx-(w>>1),y=by-i;p(x0,y,w,1,c[1]);p(x0,y,1,1,c[0]);if(w>2)p(x0+w-1,y,1,1,c[2]);if(w>3&&i<h-4)p(cx,y,1,1,c[3])}};
 p(2,43,36,5,'#5a4a30');p(4,42,32,2,'#8a7040');p(6,41,28,1,'#a89050');
 shard(8,43,16,5);shard(32,43,20,6);shard(14,43,30,7);shard(26,43,26,7);shard(20,43,42,9);
 p(18,20,1,14,c[3]);p(19,12,1,8,c[3])});
const LADD=mk(T,T,p=>{p(2,0,2,T,'#8a5a3a');p(12,0,2,T,'#8a5a3a');p(2,0,1,T,'#b57c4e');p(12,0,1,T,'#b57c4e');p(3,0,1,T,'#5e3a26');p(13,0,1,T,'#5e3a26');for(let y=2;y<T;y+=5){p(4,y,8,2,'#b57c4e');p(4,y+1,8,1,'#7a4c30')}});
const ROPE=mk(T,T,p=>{for(let y=0;y<T;y++){p(7,y,2,1,y%3?'#e8d8a8':'#b8a070')}p(6,5,4,2,'#8a7040');p(6,13,4,2,'#8a7040');p(6,5,4,1,'#c8b078')});

/* ---------- contour automatique ---------- */
function outl(c,col){const o=K.canvas(c.width+2,c.height+2,x=>{
 const t=K.canvas(c.width,c.height,y=>{y.drawImage(c,0,0);y.globalCompositeOperation='source-in';y.fillStyle=col;y.fillRect(0,0,c.width,c.height)});
 for(const[dx,dy]of[[0,1],[2,1],[1,0],[1,2]])x.drawImage(t,dx,dy);x.drawImage(c,1,1)});o.ox=1;o.oy=1;return o}

/* ---------- le petit mineur-cueilleur ---------- */
function minerFrame(bl,leg,bob,pose){
 return outl(mk(20,22,p=>{
  const sk='#f3c9a0',tn='#3f87a6',tl='#6ab4cc',td='#2c6480';
  // sac à dos (grandit avec l'amélioration)
  const bw=3+Math.min(bl,3),bt=bl>=2?9:10;
  p(8-bw,bt+bob+1,bw,8-(bt-10),'#b57c4e');p(8-bw,bt+bob+1,1,8,'#d89a68');p(7,bt+bob+3,1,5,'#7a4c30');
  if(bl>=1)p(8-bw,bt+bob-1,bw+1,2,'#e8d8a8');
  if(bl>=3){p(8-bw-1,bt+bob+5,2,3,'#8a5a3a');p(8-bw-1,bt+bob+5,2,1,'#b57c4e')}
  if(bl>=5)p(8-bw,bt+bob-3,bw,2,'#c8c8e8');
  // jambes
  const la=[-1,0,1,0][leg&3],lb=-la,liftA=(leg&3)===1?1:0,liftB=(leg&3)===3?1:0;
  const legCol='#5a4a3a',boot='#3a2418';
  if(pose===3){p(8,17,2,3,legCol);p(12,17,2,3,legCol);p(7,19,3,2,boot);p(12,19,3,2,boot)}
  else if(pose===1){const u=leg&1;p(8,17-u,2,4,legCol);p(11,16+u,2,4,legCol);p(8,20-u,3,2,boot);p(11,19+u,3,2,boot)}
  else{p(8+la,17,2,4-liftA,legCol);p(11+lb,17,2,4-liftB,legCol);p(7+la,20-liftA,3,2,boot);p(11+lb,20-liftB,3,2,boot)}
  // tunique
  p(8,12+bob,6,5,tn);p(8,12+bob,6,1,tl);p(8,16+bob,6,1,'#5e3a26');p(11,16+bob,1,1,'#f2b630');p(8,13+bob,1,3,td);
  // écharpe
  p(8,10+bob,7,2,'#e8883a');p(8,10+bob,7,1,'#f8b060');p(6,11+bob,3,3,'#e8883a');p(6,13+bob,2,1,'#c06a28');
  // tête
  p(8,5+bob,6,5,sk);p(8,9+bob,6,1,'#dba783');p(10,7+bob,1,2,INK);p(12,7+bob,1,2,INK);p(12,9+bob,1,1,'#e88a8a');p(7,6+bob,1,3,'#7a4a2a');p(8,5+bob,1,1,'#7a4a2a');
  // bonnet vert à lampe
  p(7,3+bob,8,3,'#4f9a58');p(8,2+bob,6,1,'#4f9a58');p(8,2+bob,6,1,'#7bc46a');p(9,1+bob,3,1,'#4f9a58');p(7,5+bob,8,1,'#2f6a3c');p(12,3+bob,2,1,'#7bc46a');p(10,0+bob,2,1,'#ffe28a');
  // bras
  if(pose===1){p(8,7+bob,2,5,td);p(12,7+bob,2,5,td);p(8,6+bob,2,1,sk);p(12,6+bob,2,1,sk)}
  else if(pose===3){p(7,8+bob,2,4,td);p(13,8+bob,2,4,td);p(7,7+bob,2,1,sk);p(13,7+bob,2,1,sk)}
  else if(pose!==2){p(7,12+bob,2,4,td);p(13,12+bob,2,3,tn);p(13,15+bob,2,1,sk)}
  // lanterne
  p(14,15,1,1,'#5e3a26');p(15,16,4,1,'#5e3a26');p(15,16,1,5,'#5e3a26');p(18,16,1,5,'#5e3a26');p(15,20,4,1,'#5e3a26');p(16,17,2,3,'#ffd36a');p(16,18,2,1,'#fff6c0');
 }),INK);
}
let minerSet=null,minerBL=-1;
function buildMiner(bl){if(bl===minerBL)return;minerBL=bl;const m={idle:[minerFrame(bl,1,0,0),minerFrame(bl,1,1,0)],walk:[0,1,2,3].map(i=>minerFrame(bl,i,i&1?0:1,0)),climb:[minerFrame(bl,0,0,1),minerFrame(bl,1,1,1)],dig:minerFrame(bl,1,0,2),fall:minerFrame(bl,1,0,3)};
 for(const k in m){if(Array.isArray(m[k]))m[k]=m[k].map(c=>[c,K.flip(c)]);else m[k]=[m[k],K.flip(m[k])]}minerSet=m}

/* ---------- Mirabelle la taupe (guide) ---------- */
function miraFrame(f){return outl(mk(20,22,p=>{
 const fur='#8a7468',lt='#a89484',dk='#5e4c44',b=f===1?1:0;
 p(5,9+b,10,10-b,fur);p(7,11+b,6,8-b,CR);p(7,11+b,1,8-b,'#e0c890');p(9,15+b,3,2,'#e0c890');
 p(4,3+b,10,7,fur);p(9,6+b,6,4,lt);p(14,7+b,2,2,'#e88a98');p(14,7+b,1,1,'#ffb0bc');
 p(4,2+b,2,2,dk);p(12,2+b,2,2,dk);
 p(8,5+b,1,2,INK);p(11,5+b,1,2,INK);p(7,4+b,3,1,'#5e3a26');p(7,7+b,3,1,'#5e3a26');p(7,4+b,1,4,'#5e3a26');p(9,4+b,1,4,'#5e3a26');p(10,4+b,3,1,'#5e3a26');p(10,7+b,3,1,'#5e3a26');p(10,4+b,1,4,'#5e3a26');p(12,4+b,1,4,'#5e3a26');p(8,5+b,1,2,'#bfe6f0');
 p(4,0+b,10,3,'#d9573f');p(4,0+b,10,1,'#f08060');p(8,0+b,3,1,'#ffe28a');p(4,2+b,10,1,'#9a3a2a');
 if(f===2){p(15,8,2,5,fur);p(15,7,3,2,'#e8c8b0');p(2,12,3,4,fur)}else{p(3,11+b,2,5,fur);p(15,11+b,2,4,fur);p(15,14+b,3,2,'#e8c8b0');p(2,15+b,3,1,'#e8c8b0')}
 p(6,19,3,2,dk);p(11,19,3,2,dk);
}),INK)}
const MIRA=[miraFrame(0),miraFrame(1),miraFrame(2)];

/* ---------- créatures ---------- */
const CR_BAT=[K.spr(['a..a....a..a','aa.ab..ba.aa','aaabbbbbbaaa','.aabbbbbbaa.','..a.bffb.a..','....bbbb....','.....cc.....'],{a:'#5a4a7e',b:'#8a76ae',c:'#e8a0b8',f:'#fff'},{outline:INK}),K.spr(['....b..b....','...bbbbbb...','.aabbffbbaa.','aaaabbbbaaaa','aa..abbba..a','a....bbbb...','......cc....'],{a:'#5a4a7e',b:'#8a76ae',c:'#e8a0b8',f:'#fff'},{outline:INK})];
const CR_BATH=K.spr(['..b....b..','.bbbbbbbb.','.bbfbbfbb.','..bbbbbb..','...bbbb...','....cc....'].reverse().reverse(),{b:'#8a76ae',c:'#e8a0b8',f:'#fff'},{outline:INK});
const CR_FISH=[K.spr(['..aaa.....','.abbbaa..c','abfbbbbaac','.abbbbaa.c','..aaaa....'],{a:'#3a9ab0',b:'#8af0f0',f:'#2b1a1a',c:'#58d0d8'},{outline:INK}),K.spr(['..aaa....c','.abbbaa.cc','abfbbbbaac','.abbbbaa..','..aaaa....'],{a:'#3a9ab0',b:'#8af0f0',f:'#2b1a1a',c:'#58d0d8'},{outline:INK})];
const CR_SNAIL=[K.spr(['...aaaa...','..abbbba..','.abbddbba.','.abdbbdba.','.abbbbbaa.','eeeaaaaaee','.eeeeeeeee'],{a:'#38c8c0',b:'#8af8e0',d:'#e0fff8',e:'#d8b890'},{outline:INK}),K.spr(['...aaaa...','..abbbba..','.abbddbba.','.abdbbdba.','.abbbbbaa.','.eeaaaaaee','eeeeeeeee.'],{a:'#38c8c0',b:'#8af8e0',d:'#e0fff8',e:'#d8b890'},{outline:INK})];
const CR_CRICK=[K.spr(['..a....','.aaa..a','aaaaaa.','a.a.a.a'],{a:'#6a8a3a'},{outline:INK}),K.spr(['.....a.','..aaaa.','aaaaa.a','a.a.a..'],{a:'#6a8a3a'},{outline:INK})];
const MOLE2=outl(mk(18,16,p=>{p(2,4,14,10,'#6a5a7a');p(3,5,12,2,'#8a7a9a');p(11,6,6,6,'#a89cb8');p(15,8,2,2,'#e88a98');p(8,6,1,2,INK);p(12,6,1,1,INK);p(1,0,6,5,'#4a8aa8');p(1,0,6,1,'#7ac0d8');p(3,13,3,2,'#4a3a58');p(10,13,3,2,'#4a3a58');p(0,6,3,6,'#b57c4e');p(0,6,3,1,'#d89a68')}),INK);
const HEARTS=K.spr(['.aa.aa.','aaaaaaa','aaaaaaa','.aaaaa.','..aaa..','...a...'],{a:'#ff6a8a'},{outline:INK});

/* ---------- masques de lumière (tramage de Bayer) ---------- */
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],LM=new Map();
function lightSpr(r,col){r=Math.max(8,(r+2)>>2<<2);const key=r+(col||'');let c=LM.get(key);if(c)return c;
 const s=r*2;c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d'),id=x.createImageData(s,s),d=id.data;
 let cr=0,cg=0,cb=0;if(col){const n=parseInt(col.slice(1),16);cr=n>>16;cg=(n>>8)&255;cb=n&255}
 for(let j=0;j<s;j++)for(let i=0;i<s;i++){const dx=i+.5-r,dy=j+.5-r,dd=Math.sqrt(dx*dx+dy*dy)/r;if(dd>=1)continue;const a=Math.pow(1-dd,1.25),lv=a*6,b=Math.floor(lv),q=(b+((lv-b)>(B4[(j&3)*4+(i&3)]+.5)/16?1:0))/6,o=(j*s+i)*4;d[o]=cr;d[o+1]=cg;d[o+2]=cb;d[o+3]=Math.round(q*(col?70:255))}
 x.putImageData(id,0,0);if(LM.size>140)LM.clear();LM.set(key,c);return c}

/* ---------- camp : décor pré-rendu ---------- */
const CAMPY=SURF*T;
function rect3(p,x,y,w,h,c){p(x,y,w,h,c[0]);p(x,y,w,1,c[1]);p(x,y+h-1,w,1,c[2])}
const SPR={};
SPR.tent=outl(mk(60,46,p=>{ // comptoir de Mirabelle : auvent rayé et balance
 p(4,40,52,6,'#5e3a26');p(4,40,52,1,'#8a5a3a');
 for(let i=0;i<6;i++)p(6+i*8,20,2,22,'#8a5a3a');
 for(let y=0;y<18;y++){const w=60-Math.round(y*.9);const x0=(60-w)>>1;for(let x=x0;x<x0+w;x++)p(x,2+y,1,1,((x>>3)&1)?'#d9573f':CR);}
 for(let x=0;x<60;x+=8)p(x,19,8,3,((x>>3)&1)?'#b84030':'#e8cf9c');
 for(let x=0;x<60;x+=4)p(x,22,4,2,((x>>3)&1)?'#d9573f':CR);
 p(8,30,44,10,'#b57c4e');p(8,30,44,2,'#d89a68');p(8,38,44,2,'#7a4c30');
 p(14,24,2,6,'#5e3a26');p(14,24,12,1,'#5e3a26');p(25,24,1,3,'#5e3a26');p(12,27,5,1,'#f2b630');p(23,27,5,1,'#f2b630');
 p(36,26,8,4,'#f2b630');p(37,26,6,1,'#ffe070');p(38,25,4,1,'#f2b630');
 p(46,28,5,2,'#6fae4a');p(47,26,3,2,'#e8883a');
 p(26,2,8,3,'#f2b630');p(28,0,4,2,'#ffe070');
}),INK);
SPR.hut=outl(mk(60,48,p=>{ // établi (atelier)
 p(6,18,48,28,'#a06a44');for(let y=20;y<46;y+=5)p(6,y,48,1,'#7a4c30');for(let x=8;x<54;x+=8)p(x,18,1,28,'#8a5a3a');
 p(6,18,2,28,'#c28a5a');p(52,18,2,28,'#6a4028');
 for(let y=0;y<18;y++){const w=60-Math.round(y*.55);p(30-(w>>1),y,w,1,y%3?'#5a8a4a':'#7ab05a');}
 p(0,16,60,3,'#3f7a35');for(let x=1;x<60;x+=3)p(x,18,1,2,'#5a8a4a');
 p(40,2,6,10,'#7a6a60');p(40,2,6,2,'#9a8a7e');p(41,0,4,2,'#5a4a42');
 p(10,28,18,14,'#2a1a1a');p(12,30,14,12,'#3a2a22');p(14,32,3,3,'#f8a040');p(15,31,1,1,'#ffe070');
 p(32,30,18,3,'#5e3a26');p(32,30,18,1,'#8a5a3a');p(34,33,2,10,'#5e3a26');p(46,33,2,10,'#5e3a26');
 p(36,24,10,6,'#7a8a9a');p(36,24,10,2,'#aab8c8');p(34,28,14,2,'#5a6878');p(40,22,2,3,'#7a8a9a');
 p(12,22,2,6,'#8a5a3a');p(10,22,6,2,'#a8a8b8');p(30,20,2,6,'#8a5a3a');p(28,20,6,2,'#b8c8d8');
}),INK);
SPR.puits=outl(mk(44,44,p=>{
 p(0,36,44,8,'#8f847a');for(let x=0;x<44;x+=6){p(x,36,5,3,'#aba095');p(x+2,40,5,3,'#6a6058')}
 p(2,10,4,28,'#8a5a3a');p(38,10,4,28,'#8a5a3a');p(2,10,1,28,'#b57c4e');p(38,10,1,28,'#b57c4e');
 for(let y=0;y<10;y++){const w=44-y*2;p(22-(w>>1),y,w,1,y%2?'#b84030':'#d9573f')}
 p(0,8,44,2,'#7a3020');p(6,16,32,3,'#b57c4e');p(6,16,32,1,'#d89a68');
 p(21,19,2,17,'#e8d8a8');p(18,28,8,7,'#7a4c30');p(18,28,8,2,'#b57c4e');p(10,24,6,5,'#f2b630');p(11,25,4,2,'#ffe070');
}),INK);
SPR.chest=outl(mk(18,14,p=>{p(1,5,16,8,'#8a5a3a');p(1,5,16,2,'#b57c4e');p(1,1,16,5,'#a06a44');p(1,1,16,1,'#d89a68');p(8,5,2,3,'#f2b630');p(1,10,16,1,'#5e3a26');p(1,5,1,8,'#5e3a26');p(16,5,1,8,'#5e3a26');p(0,8,18,1,'#f2b630');p(8,0,2,13,'#d9573f');p(8,0,2,1,'#f08060')}),INK);
SPR.sign=outl(mk(34,30,p=>{p(15,12,4,18,'#8a5a3a');p(15,12,1,18,'#b57c4e');p(1,2,30,12,'#b57c4e');p(1,2,30,2,'#d89a68');p(1,12,30,2,'#7a4c30');p(24,0,8,16,'#b57c4e');p(30,4,4,8,'#b57c4e');p(30,6,3,4,'#d89a68');p(4,5,2,4,'#5e3a26');p(8,5,2,4,'#5e3a26');p(12,5,2,4,'#5e3a26');p(16,5,2,4,'#5e3a26');p(20,5,2,4,'#5e3a26')}),INK);
const TREEPAL=[['#3f7a35','#5aa045','#2a5a2a'],['#4a8a3a','#78c050','#2f6a30'],['#8a6a3a','#c8a050','#5e4426']];
SPR.tree=[0,1,2].map(v=>outl(mk(40,56,p=>{K.seed(40+v);const c=TREEPAL[v];p(18,34,5,22,'#6a4028');p(18,34,1,22,'#8a5a3a');p(23,34,1,22,'#4a2c1a');
 if(v===1){[[3,22,34,18],[6,10,28,16],[12,0,16,14]].forEach(([x,y,w,h])=>{p(x,y,w,h,c[0]);p(x+2,y,w-4,2,c[1]);p(x,y+h-3,w,3,c[2])})}
 else{for(let i=0;i<4;i++){const y=4+i*8,w=12+i*7;p(20-(w>>1),y,w,10,c[0]);p(20-(w>>1),y,w,2,c[1]);p(20-(w>>1),y+8,w,2,c[2])}if(v===2)for(let i=0;i<6;i++)p(8+K.rnd()*22|0,8+K.rnd()*24|0,2,2,'#f2b630')}
 for(let i=0;i<10;i++)p(4+K.rnd()*32|0,2+K.rnd()*34|0,1,1,c[1])}),INK));
SPR.bush=outl(mk(22,12,p=>{p(0,4,22,8,'#4a8a3a');p(3,0,16,6,'#5aa045');p(3,0,16,1,'#78c050');p(0,10,22,2,'#2f6a30');p(5,4,2,2,'#d9573f');p(14,3,2,2,'#d9573f');p(10,7,2,2,'#f2b630')}),INK);
SPR.rock=outl(mk(16,10,p=>{p(1,3,14,7,'#8f847a');p(3,0,9,5,'#aba095');p(3,0,9,1,'#c8beb2');p(1,8,14,2,'#6a6058');p(8,3,1,4,'#6a6058')}),INK);
SPR.post=outl(mk(10,34,p=>{p(4,8,2,26,'#5e3a26');p(4,8,1,26,'#8a5a3a');p(1,2,8,7,'#5e3a26');p(2,3,6,5,'#ffd36a');p(3,4,4,2,'#fff6c0');p(0,1,10,1,'#5e3a26')}),INK);
SPR.flower=[['#d9573f','#f2b630'],['#e87aa8','#fff1d0'],['#7ab0f0','#fff1d0'],['#f2b630','#fff6c0']].map(c=>mk(7,9,p=>{p(3,4,1,5,'#3f7a35');p(1,6,2,1,'#3f7a35');p(3,1,1,1,c[0]);p(1,2,1,1,c[0]);p(5,2,1,1,c[0]);p(3,3,1,1,c[0]);p(2,2,3,1,c[0]);p(3,2,1,1,c[1])}));
SPR.fence=mk(16,14,p=>{p(1,2,3,12,'#b57c4e');p(12,2,3,12,'#b57c4e');p(1,2,1,12,'#d89a68');p(12,2,1,12,'#d89a68');p(0,5,16,2,'#a06a44');p(0,5,16,1,'#d89a68');p(0,10,16,2,'#a06a44');p(0,10,16,1,'#d89a68')});
SPR.cloud=[[30,10],[44,12],[22,8]].map(([w,h],v)=>mk(w+2,h+2,p=>{K.seed(70+v);for(let i=0;i<5;i++){const cw=8+(K.rnd()*10|0),cx=(K.rnd()*(w-cw)|0)+1,cy=h-5-(K.rnd()*(h-6)|0);p(cx,cy,cw,5,'#ffffff');p(cx+1,cy-1,cw-2,1,'#ffffff')}p(1,h-1,w,2,'#ffffff');p(1,h,w,2,'#d8e8f4')}));
SPR.flame=[0,1,2].map(f=>mk(14,18,p=>{const h=[12,14,11][f],o=[0,1,-1][f];p(4,17,6,1,'#5e3a26');p(2,16,10,2,'#6a4028');p(1,15,12,1,'#8a5a3a');p(4,17-h,6,h,'#e8602a');p(5,16-h,4,h,'#f8a040');p(6+o,15-h+3,2,h-5,'#ffe070');p(6,3-f+ (f==1?0:1),2,2,'#fff6c0');p(5+o,15-h,1,2,'#e8602a')}));
SPR.logs=outl(mk(20,6,p=>{p(0,3,20,3,'#6a4028');p(0,3,20,1,'#8a5a3a');p(3,0,14,3,'#5e3a26');p(3,0,14,1,'#8a5a3a');p(0,3,2,3,'#d8a870');p(18,3,2,3,'#d8a870')}),INK);
SPR.star=mk(3,3,p=>{p(1,0,1,3,'#fff');p(0,1,3,1,'#fff')});
let HILLS=null;
function buildHills(){const hw=Math.ceil(W+(WPX-W)*.4)+4;HILLS=mk(hw,110,(p)=>{K.seed(11);
 for(let x=0;x<hw;x++){const y1=40+Math.sin(x*.012)*16+Math.sin(x*.031+2)*8;p(x,y1|0,1,110,'#9cc0d0');const y2=62+Math.sin(x*.02+1)*10+Math.sin(x*.05)*5;p(x,y2|0,1,110,'#7aa890');}
 for(let i=0;i<30;i++){const x=K.rnd()*hw|0,y=70+(K.rnd()*8|0);p(x,y-8,1,2,'#5a8a6a');p(x-1,y-6,3,2,'#5a8a6a');p(x-2,y-4,5,2,'#5a8a6a');p(x,y-2,1,3,'#4a6a5a')}
 })}
/* sol décoré hors-grille (herbe haute, fleurs) pré-calculé */
const CAMPDECOR=[];
function buildCampDecor(){K.seed(77);CAMPDECOR.length=0;
 const add=(sp,x,y)=>CAMPDECOR.push({sp,x,y});
 [[4,0],[22,1],[300,1],[352,0],[392,2],[438,1],[470,0],[520,2],[560,1],[660,2],[700,0],[742,1]].forEach(([x,v])=>add(SPR.tree[v],x,CAMPY-SPR.tree[v].height+2));
 [[104,0],[176,0],[290,0],[470,0],[640,0],[712,0]].forEach(([x])=>add(SPR.bush,x,CAMPY-SPR.bush.height+1));
 [[348],[408],[610],[690]].forEach(([x])=>add(SPR.rock,x,CAMPY-SPR.rock.height+2));
 for(let i=0;i<26;i++)add(SPR.flower[i%4],30+K.rnd()*700|0,CAMPY-8);
 for(let x=268;x<340;x+=16)add(SPR.fence,x,CAMPY-13);
 [[194],[330]].forEach(([x])=>add(SPR.post,x,CAMPY-33));
}

/* ---------- état du jeu et sauvegarde ---------- */
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function newG(){return{v:1,coins:20,up:{pick:0,bag:0,oil:0,light:0,rope:0,lad:0,mkt:0},bag:new Array(NI+1).fill(0),
 st:{maxD:0,sold:0,dives:0,pets:0,bonks:0,tiles:0,heart:0,zones:0,found:{},col:{}},q:[],gift:'',tips:0,startD:0,seed:(Math.random()*1e9)|0,dive:null,intro:0}}
let G=newG();
const upv=k=>UP.find(u=>u.k===k).v[G.up[k]];
const bagCap=()=>S.endless?9999:upv('bag');
const bagUsed=()=>G.bag.reduce((a,b)=>a+(b||0),0);
const itemVal=id=>ITM[id].v+(id===LIGHTC?Math.floor(S.lastDepth||0):0);
const bagValue=()=>{let v=0;for(let i=1;i<=NI;i++)v+=G.bag[i]*ITM[i].v;return Math.floor(v*(1+upv('mkt')/100))};
function loadG(){const s=K.load();if(!s)return false;try{const g=newG();Object.assign(g,s);g.up=Object.assign(newG().up,s.up);g.st=Object.assign(newG().st,s.st);g.st.found=s.st&&s.st.found||{};g.st.col=s.st&&s.st.col||{};g.bag=(s.bag||[]).concat(new Array(NI+1).fill(0)).slice(0,NI+1);G=g;return true}catch(e){return false}}
function snap(){G.savedAt=Date.now();G.dive=null;if(S.mode==='play'&&world&&S.pl.y>SURF*T+8){const p=S.pl;G.dive={seed:world.seed,t:Array.from(world.t).map(v=>String.fromCharCode(48+v)).join(''),it:Array.from(world.it).map(v=>String.fromCharCode(48+v)).join(''),x:Math.round(p.x),y:Math.round(p.y),oil:+S.oil.toFixed(1),lad:S.lad,end:S.endless?1:0,sd:S.startDepth,rx:world.ropeX,dp:S.deepest}}
 G.sound=K.sfx.isMuted()?0:1;return G}
function saveG(){K.save(snap())}

/* ---------- génération de la carte (aléatoire mais soignée) ---------- */
let world=null;
const solidT=v=>v>=1&&v<=8;
function tileAt(x,y){if(x<0||x>=WC||y<0||y>=HR)return 8;return world.t[y*WC+x]}
const isSolid=(x,y)=>solidT(tileAt(x,y));
const isOpenT=v=>v===0||v===9||v>=10;
function genWorld(seed){
 K.seed(seed);const R=K.rnd;
 const t=new Uint8Array(WC*HR),it=new Uint8Array(WC*HR),dc=new Uint8Array(WC*HR),sm=new Uint8Array(WC*HR);
 const wob=[];for(let k=0;k<6;k++){const pts=[];for(let i=0;i<10;i++)pts.push((R()-.5)*7);const a=[];for(let x=0;x<WC;x++){const f=x/6,i0=f|0,fr=f-i0,e=(1-Math.cos(fr*Math.PI))/2;a.push(Math.round(pts[i0]*(1-e)+pts[Math.min(9,i0+1)]*e))}wob.push(a)}
 for(let y=SURF;y<HR;y++)for(let x=0;x<WC;x++){const d=y-SURF;let s=0;for(let k=1;k<6;k++)if(d>=STR[k].top+wob[k][x])s=k;sm[y*WC+x]=s;t[y*WC+x]=y>=HR-2?8:STR[s].tile}
 // grottes par automate cellulaire
 let a=new Uint8Array(WC*HR).fill(1);
 for(let y=SURF+4;y<HR-4;y++)for(let x=1;x<WC-1;x++){const s=sm[y*WC+x];a[y*WC+x]=R()<(s===4?.5:s===5?.55:s===0?.62:.58)?1:0}
 for(let n=0;n<4;n++){const b=a.slice();for(let y=SURF+4;y<HR-4;y++)for(let x=1;x<WC-1;x++){let c=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)c+=a[(y+dy)*WC+x+dx];b[y*WC+x]=c>=5?1:0}a=b}
 for(let y=SURF+4;y<HR-4;y++)for(let x=1;x<WC-1;x++)if(!a[y*WC+x])t[y*WC+x]=0;
 // galeries horizontales
 for(let w=0;w<42;w++){let x=2+R()*(WC-4),y=SURF+9+R()*(DR-22),dir=R()<.5?-1:1;const len=14+R()*26|0;for(let s=0;s<len;s++){for(let dy=0;dy<(R()<.3?3:2);dy++)for(let dx=0;dx<2;dx++){const xx=(x|0)+dx,yy=(y|0)+dy;if(xx>0&&xx<WC-1&&yy>SURF+4&&yy<HR-4)t[yy*WC+xx]=0}x+=dir;if(R()<.14)y+=R()<.5?-1:1;if(R()<.04)dir=-dir;x=clamp(x,1,WC-3)}}
 // chambre du cœur lumineux
 const hx=WC>>1,hy=HR-10;for(let y=hy-6;y<=hy+5;y++)for(let x=hx-13;x<=hx+13;x++){const dx=(x-hx)/13,dy=(y-hy)/5.6;if(dx*dx+dy*dy<=1&&y<HR-4)t[y*WC+x]=0}
 // lacs
 const L0=SURF+STR[4].top,LV=L0+9;
 for(let e=0;e<5;e++){const cx=6+(R()*(WC-12)|0),cy=L0+6+(R()*16|0),rx=6+(R()*6|0),ry=3+(R()*3|0);for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++){const dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy<=1&&x>0&&x<WC-1&&sm[y*WC+x]===4)t[y*WC+x]=0}}
 for(let y=LV;y<SURF+STR[5].top+6;y++)for(let x=0;x<WC;x++)if(sm[y*WC+x]===4&&t[y*WC+x]===0)t[y*WC+x]=9;
 // poches de gravier (éboulis doux)
 for(let n=0;n<40;n++){const cx=2+R()*(WC-4)|0,cy=SURF+5+(R()*95|0),r=1+(R()*2|0);for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if(x>0&&x<WC-1&&solidT(t[y*WC+x])&&t[y*WC+x]<7&&R()<.85)t[y*WC+x]=7}
 for(let pass=0;pass<8;pass++){let ch=0;for(let y=HR-4;y>SURF;y--)for(let x=0;x<WC;x++){const i=y*WC+x;if(t[i]===7&&(t[i+WC]===0||t[i+WC]===9)){t[i+WC]=7;t[i]=0;ch=1}}if(!ch)break}
 // objets enfouis
 const pickIt=s=>{const L=ITS[s];let tot=0;for(const q of L)tot+=q[1];let r=R()*tot;for(const q of L){r-=q[1];if(r<=0)return q[0]}return L[0][0]};
 const op=(x,y)=>x<0||x>=WC||y<0||y>=HR?false:isOpenT(t[y*WC+x]);
 for(let y=SURF+2;y<HR-3;y++)for(let x=0;x<WC;x++){const i=y*WC+x,v=t[i];if(v<1||v>6)continue;const s=sm[i],near=op(x,y-1)||op(x+1,y)||op(x-1,y)||op(x,y+1);let id=0;
  if(R()<(near?.05:.016))id=pickIt(s);else if(y>SURF+10&&R()<(near?.008:.0025))id=LIGHTC;
  if(id){it[i]=id;if(id!==LIGHTC&&R()<.4){const d=[[1,0],[-1,0],[0,1],[0,-1]][R()*4|0],j=(y+d[1])*WC+x+d[0];if(j>0&&j<t.length&&t[j]>=1&&t[j]<=6&&!it[j])it[j]=id}}}
 // objets dans l'air + décors
 const dcPick=(i,s,floor,ceil,v,x,y)=>{
  if(v===9){if(floor&&R()<.22)dc[i]=8;return}
  if(floor&&ITA.floor[s].length&&R()<(s===5?.1:.04)){it[i]=ITA.floor[s][R()*ITA.floor[s].length|0];return}
  if(ceil&&ITA.ceil[s].length&&R()<.05){it[i]=ITA.ceil[s][R()*ITA.ceil[s].length|0];return}
  const r=R();
  if(ceil){if(s<=1&&r<(s?.035:.07))dc[i]=5;else if(s===2&&r<.16)dc[i]=1;else if(s===3&&r<.18)dc[i]=3;else if(s===4&&r<.08)dc[i]=1;else if(s===5&&r<.1)dc[i]=12}
  if(floor&&!dc[i]){const r2=R();if(s<=1&&r2<.08)dc[i]=6;else if(s===2&&r2<.12)dc[i]=2;else if(s===2&&r2<.16)dc[i]=6;else if(s===3&&r2<.14)dc[i]=4;else if(s===4&&r2<.06)dc[i]=2;else if(s===4&&r2<.14)dc[i]=7;else if(s===5){if(r2<.07&&t[i-WC]===0)dc[i]=10;else if(r2<.23)dc[i]=9;else if(r2<.26)dc[i]=11;else if(r2<.3)dc[i]=7}}};
 for(let y=SURF+3;y<HR-3;y++)for(let x=1;x<WC-1;x++){const i=y*WC+x,v=t[i];if(v!==0&&v!==9)continue;dcPick(i,sm[i],solidT(t[i+WC]),solidT(t[i-WC]),v,x,y)}
 // cœur
 const hy2=(()=>{let y=hy+6;while(y>hy-2&&!(t[y*WC+hx]===0&&solidT(t[(y+1)*WC+hx])))y--;return y})();
 const W0={seed,t,it,dc,sm,crit:[],fall:[],pend:[],heart:{x:hx,y:hy2},lv:LV,ropeX:-1};
 world=W0;
 // créatures amicales
 const cells=(f)=>{const o=[];for(let y=SURF+6;y<HR-3;y++)for(let x=1;x<WC-1;x++){const i=y*WC+x;if(f(i,x,y))o.push([x,y])}return o};
 const sample=(arr,n)=>{const o=[];for(let k=0;k<n&&arr.length;k++)o.push(arr.splice(R()*arr.length|0,1)[0]);return o};
 sample(cells(i=>t[i]===0&&sm[i]>0),46).forEach(([x,y])=>W0.crit.push({k:'fly',x:x*T+8,y:y*T+8,vx:0,vy:0,ph:R()*6,hx:x*T+8,hy:y*T+8}));
 sample(cells(i=>t[i]===0&&solidT(t[i-WC])&&sm[i]>=2&&sm[i]<=4),16).forEach(([x,y])=>W0.crit.push({k:'bat',x:x*T+8,y:y*T+5,vx:0,vy:0,ph:R()*6,st:0,hx:x*T+8,hy:y*T+5,pet:0}));
 sample(cells(i=>t[i]===9&&t[i-WC]===9),15).forEach(([x,y])=>W0.crit.push({k:'fish',x:x*T+8,y:y*T+8,dir:R()<.5?-1:1,ph:R()*6,pet:0}));
 sample(cells(i=>t[i]===0&&solidT(t[i+WC])&&(sm[i]===5||sm[i]===4)),18).forEach(([x,y])=>W0.crit.push({k:'snail',x:x*T+8,y:y*T+15,dir:R()<.5?-1:1,ph:R()*6,pet:0}));
 sample(cells(i=>t[i]===0&&solidT(t[i+WC])&&sm[i]<=1),18).forEach(([x,y])=>W0.crit.push({k:'cricket',x:x*T+8,y:y*T+15,dir:1,ph:R()*6,hop:0,vy:0,pet:0,yy:y*T+15}));
 return W0}

/* corde de descente + salle d'arrivée */
function carveStart(depthM){const w=world;if(depthM<=0)return null;const rx=38,ay=SURF+depthM;
 for(let y=SURF;y<ay;y++){w.t[y*WC+rx]=11;w.it[y*WC+rx]=0;w.dc[y*WC+rx]=0}
 for(let dy=-2;dy<=1;dy++)for(let dx=-2;dx<=2;dx++){const x=rx+dx,y=ay+dy;if(y>=HR-4)continue;w.t[y*WC+x]=dy===1?(solidT(w.t[y*WC+x])?w.t[y*WC+x]:STR[w.sm[y*WC+x]].tile):0;w.it[y*WC+x]=0;w.dc[y*WC+x]=0}
 w.t[(ay-1)*WC+rx]=11;w.ropeX=rx;return{x:rx*T+8,y:(ay)*T}}

/* ---------- carnet de quêtes ---------- */
const catN=(c)=>G.st.col[c]||0;
const QS=[
{n:['Premiers coups de pioche','First swings'],d:['Creuse jusqu’à 10 m de profondeur.','Dig down to 10 m deep.'],g:10,f:()=>G.st.maxD,r:15},
{n:['Racines et champignons','Roots and mushrooms'],d:['Ramasse 10 racines ou champignons.','Gather 10 roots or mushrooms.'],g:10,f:()=>catN('root')+catN('fungus'),r:25},
{n:['Petit commerce','Small trade'],d:['Vends pour 150 pièces au total.','Sell 150 coins worth in total.'],g:150,f:()=>G.st.sold,r:30},
{n:['Sous l’argile','Beneath the clay'],d:['Atteins 30 m de profondeur.','Reach 30 m deep.'],g:30,f:()=>G.st.maxD,r:45},
{n:['Chasseur de fossiles','Fossil hunter'],d:['Déterre 5 fossiles.','Dig up 5 fossils.'],g:5,f:()=>catN('fossil'),r:90},
{n:['Amis des bêtes','Friends of the critters'],d:['Caresse 8 créatures de la grotte (touche-les).','Pet 8 cave critters (tap them).'],g:8,f:()=>G.st.pets,r:70},
{n:['Éboulis amical','Friendly rockfall'],d:['Reçois 3 petits cailloux sur la tête.','Get bonked by 3 little pebbles.'],g:3,f:()=>G.st.bonks,r:35},
{n:['Dans le calcaire','In the limestone'],d:['Atteins 62 m de profondeur.','Reach 62 m deep.'],g:62,f:()=>G.st.maxD,r:150},
{n:['Palette du mineur','Miner’s palette'],d:['Récolte 12 minéraux colorés.','Collect 12 colored minerals.'],g:12,f:()=>catN('mineral'),r:140},
{n:['Lumière en poche','Light in the pocket'],d:['Trouve 3 cristaux de lumière.','Find 3 light crystals.'],g:3,f:()=>catN('light'),r:220},
{n:['Dix descentes','Ten descents'],d:['Fais 10 descentes dans la grotte.','Make 10 descents into the cave.'],g:10,f:()=>G.st.dives,r:200},
{n:['Collectionneur I','Collector I'],d:['Découvre 10 objets différents.','Discover 10 different items.'],g:10,f:()=>Object.keys(G.st.found).length,r:220},
{n:['Grotte de glace','Ice cave'],d:['Atteins 96 m de profondeur.','Reach 96 m deep.'],g:96,f:()=>G.st.maxD,r:320},
{n:['Sous le lac','Under the lake'],d:['Atteins 130 m de profondeur.','Reach 130 m deep.'],g:130,f:()=>G.st.maxD,r:480},
{n:['Grosse fortune','Big fortune'],d:['Vends pour 5 000 pièces au total.','Sell 5,000 coins worth in total.'],g:5000,f:()=>G.st.sold,r:600},
{n:['Forêt luisante','Glowing forest'],d:['Atteins 164 m de profondeur.','Reach 164 m deep.'],g:164,f:()=>G.st.maxD,r:800},
{n:['Collectionneur II','Collector II'],d:['Découvre les 22 objets de la grotte.','Discover all 22 cave items.'],g:NI,f:()=>Object.keys(G.st.found).length,r:1500},
{n:['Le cœur de la grotte','Heart of the cave'],d:['Touche le Cœur lumineux tout au fond.','Touch the glowing Heart at the very bottom.'],g:1,f:()=>G.st.heart,r:2500}
];
function checkQuests(){for(let i=0;i<QS.length;i++){if(G.q.indexOf(i)>=0)continue;const q=QS[i];if(q.f()>=q.g){G.q.push(i);G.coins+=q.r;toast(K.tr('Quête accomplie : ','Quest done: ')+N(q.n)+'  +'+q.r,'q');K.sfx.good();S.questFlash=2.5;saveG()}}}

/* ---------- toasts / bannières ---------- */
const TOASTS=[];
function toast(s,kind){TOASTS.push({s,t:0,k:kind||'i'});if(TOASTS.length>4)TOASTS.shift()}

/* ---------- état d'exécution ---------- */
const S={mode:'title',pl:null,cam:{x:0,y:0},oil:60,lad:4,endless:false,diveT:0,deepest:0,startDepth:0,lastDepth:0,shake:0,tod:.12,fx:[],inp:{ix:0,up:false,dn:false},steer:false,fullT:0,banner:null,stratIdx:-1,evT:80,dripT:2,windT:9,fade:null,ui:null,hud:[],tipT:0,tip:'',counted:false,miraT:0,miraLine:'',questFlash:0,sum:null,gifts:0,faintMsg:false,hint:0,heartDone:false,ambK:'',diveFound:{},smoke:[],near:null,nearR:null,ox:0,oy:0,tipQ:null,sky:null,amb:'20,12,20',ambC:[26,14,16],lastAct:null,steerOnHud:false,respawnFly:0};
const depthM=y=>Math.max(0,Math.floor((y-SURF*T)/T));
const stratOf=m=>{let s=0;for(let k=1;k<6;k++)if(m>=STR[k].top)s=k;return s};
const oilMax=()=>upv('oil'),lightR=()=>upv('light');
function newPl(x,y){return{x,y,vx:0,vy:0,face:1,grounded:false,climb:false,inW:false,anim:0,stun:0,dig:null,sw:0,cling:false,wasG:false,fall:0,step:0,digDir:'r'}}

function readInput(){
 const k=K.keys;let ix=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),up=!!(k.ArrowUp||k.KeyW||k.Space),dn=!!(k.ArrowDown||k.KeyS);
 if(S.steer&&K.ptr.down){const sx=S.pl.x-S.cam.x,sy=S.pl.y-8-S.cam.y,dx=K.ptr.x-sx,dy=K.ptr.y-sy;if(Math.abs(dx)>9)ix=dx>0?1:-1;if(dy<-16)up=true;else if(dy>12&&Math.abs(dy)>Math.abs(dx)*.5)dn=true}
 return{ix,up,dn}}
const isLad=(x,y)=>{const v=tileAt(x,y);return v===10||v===11};
const platAt=(x,y)=>isLad(x,y)&&!isLad(x,y-1);
const PW=5,PH=14;
function moveX(p,dx){if(!dx)return false;const st=Math.ceil(Math.abs(dx)/6),d=dx/st;for(let s=0;s<st;s++){p.x+=d;const tp=p.y-PH+.5,bt=p.y-.5,y0=Math.floor(tp/T),y1=Math.floor(bt/T);
  if(d>0){const c=Math.floor((p.x+PW)/T);for(let y=y0;y<=y1;y++)if(isSolid(c,y)){p.x=c*T-PW-.001;return true}}
  else{const c=Math.floor((p.x-PW)/T);for(let y=y0;y<=y1;y++)if(isSolid(c,y)){p.x=(c+1)*T+PW+.001;return true}}}return false}
function moveY(p,dy,dn){const st=Math.max(1,Math.ceil(Math.abs(dy)/6)),d=dy/st;for(let s=0;s<st;s++){const ob=p.y;p.y+=d;const c0=Math.floor((p.x-PW+.5)/T),c1=Math.floor((p.x+PW-.5)/T);
  if(d>0){const r=Math.floor(p.y/T);for(let c=c0;c<=c1;c++){if(isSolid(c,r)||(!p.climb&&!dn&&platAt(c,r)&&ob<=r*T+.6)){p.y=r*T;p.vy=0;return 1}}}
  else{const r=Math.floor((p.y-PH)/T);for(let c=c0;c<=c1;c++)if(isSolid(c,r)){p.y=(r+1)*T+PH;p.vy=0;return -1}}}return 0}

function bagFullMsg(){if(S.fullT<=0){S.fullT=1.4;K.float(K.tr('Sac plein !','Bag full!'),S.pl.x,S.pl.y-26,'#ff9a8a');K.sfx.bad()}}
function collect(id,wx,wy){
 if(bagUsed()>=bagCap()){bagFullMsg();return false}
 const m=ITM[id];G.bag[id]++;S.diveFound[id]=(S.diveFound[id]||0)+1;G.st.found[id]=(G.st.found[id]||0)+1;G.st.col[m.cat]=(G.st.col[m.cat]||0)+1;
 S.fx.push({k:'fly',id,x:wx,y:wy,t:0});
 K.float('+'+N(m.n),wx,wy-8,id>=LIGHTC||m.v>=40?'#ffe36e':'#fff6e0');
 K.burst(wx,wy,m.v>=40?14:7,{colors:m.gl?['#fff',m.gl[1],'#ffe36e']:['#fff','#ffe36e'],speed:48,g:30,life:.8});
 if(id===LIGHTC){S.oil=Math.min(oilMax(),S.oil+oilMax()*.25);K.float(K.tr('Lanterne +25 %','Lantern +25%'),wx,wy-22,'#ffe890');K.sfx.good()}
 else if(m.v>=40)[880,1175,1568].forEach((f,i)=>K.sfx.tone(f,.12,{vol:.08,delay:i*.06,type:'triangle'}));else K.sfx.coin();
 checkQuests();return true}

/* éboulis doux : le gravier tombe, ne blesse jamais */
function supportCheck(x,y){const w=world;if(y<SURF||x<0||x>=WC)return;const i=y*WC+x;if(w.t[i]===7){const b=w.t[i+WC];if(b===0||b===9){if(!w.pend.some(q=>q.x===x&&q.y===y))w.pend.push({x,y,t:.5})}}}
function updRocks(dt){const w=world,p=S.pl;
 for(let i=w.pend.length-1;i>=0;i--){const q=w.pend[i];q.t-=dt;if(Math.random()<dt*14)K.burst(q.x*T+8,q.y*T+14,1,{colors:['#aba095','#8f847a'],speed:10,g:60,life:.5,size:1});
  if(q.t<=0){w.pend.splice(i,1);const j=q.y*WC+q.x;const b=w.t[j+WC];if(w.t[j]===7&&(b===0||b===9)){w.t[j]=0;w.fall.push({x:q.x,y:q.y*T,vy:0});supportCheck(q.x,q.y-1);K.sfx.noise(.25,{f:260,vol:.07,type:'lowpass'})}}}
 for(let i=w.fall.length-1;i>=0;i--){const f=w.fall[i];f.vy=Math.min(220,f.vy+520*dt);f.y+=f.vy*dt;const r=Math.floor((f.y+T)/T);const b=tileAt(f.x,r);
  // contact avec le joueur : poc doux, le caillou se transforme en poussière
  if(S.inDive||true){const px0=p.x-PW,px1=p.x+PW,py0=p.y-PH,py1=p.y;if(px1>f.x*T&&px0<f.x*T+T&&py1>f.y&&py0<f.y+T&&f.vy>0){w.fall.splice(i,1);p.stun=.55;p.vy=Math.max(p.vy,40);G.st.bonks++;K.float('Boing !',p.x,p.y-30,'#ffe36e');K.burst(p.x,p.y-16,14,{colors:['#aba095','#fff','#ffe36e'],speed:50,g:80,life:.6});K.sfx.tone(300,.15,{to:180,type:'triangle',vol:.1});S.shake=.5;checkQuests();continue}}
  if(solidT(b)||b===10||b===11||(r>=HR)){w.fall.splice(i,1);const row=r-1;if(row>=SURF){w.t[row*WC+f.x]=7;}K.burst(f.x*T+8,row*T+14,6,{colors:['#aba095','#8f847a','#c8beb2'],speed:36,g:60,life:.5});if(Math.abs(f.x*T-p.x)<200&&Math.abs(row*T-p.y)<160)K.sfx.thud()}}}

/* creusage */
function breakTile(x,y){const w=world,i=y*WC+x,v=w.t[i];const c=TD[v]||TD[1];
 K.burst(x*T+8,y*T+8,12,{colors:[c[0],c[1],c[2]],speed:54,up:34,life:.6,size:2});
 w.t[i]=0;G.st.tiles++;
 if(w.t[i-1]===9||w.t[i+1]===9||w.t[i-WC]===9)w.t[i]=9;
 const id=w.it[i];if(id){if(collect(id,x*T+8,y*T+8))w.it[i]=0}
 supportCheck(x,y-1);if(w.t[i-1]===7)supportCheck(x-1,y);
 K.sfx.thud();K.sfx.noise(.1,{f:700+Math.random()*500,vol:.07})}
function digTarget(p,inp){
 const cx=Math.floor(p.x/T),cy=Math.floor((p.y-7)/T);
 if(p.stun>0||p.climb&&!inp.dn&&!inp.ix&&false)return null;
 if(inp.up&&isSolid(cx,Math.floor((p.y-PH-1)/T))&&tileAt(cx,Math.floor((p.y-PH-1)/T))!==8)return{x:cx,y:Math.floor((p.y-PH-1)/T),d:'u'};
 if(inp.dn&&!p.climb&&p.vy>=-5){const ty=Math.floor((p.y+1.5)/T);if(isSolid(cx,ty)&&ty<HR-2&&Math.abs(p.y-ty*T)<2&&tileAt(cx,ty)!==8)return{x:cx,y:ty,d:'d'}}
 if(inp.ix){const tx=Math.floor((p.x+inp.ix*(PW+4))/T);if(tx>=0&&tx<WC&&isSolid(tx,cy)&&tileAt(tx,cy)!==8&&tx!==cx)return{x:tx,y:cy,d:inp.ix>0?'r':'l'}}
 return null}

function pickLine(p,ang,len){const o=[];const x0=0,y0=0,x1=Math.cos(ang)*len,y1=Math.sin(ang)*len,n=Math.ceil(len);for(let i=0;i<=n;i++)o.push([Math.round(x1*i/n),Math.round(y1*i/n)]);return o}

function updPlayer(dt){
 const p=S.pl,w=world;let{ix,up,dn}=S.inp;if(p.stun>0){ix=0;up=false;dn=false}
 const cx=Math.floor(p.x/T),cyC=Math.floor((p.y-7)/T),cell=tileAt(cx,cyC);p.inW=cell===9;
 const onLad=cell===10||cell===11,rope=cell===11;
 // grimper sur échelle/corde
 if(onLad&&(up||dn)&&!(up&&isSolid(cx,Math.floor((p.y-PH-1)/T)))){if(!p.climb){p.climb=true;p.vy=0}}
 else if(dn&&p.grounded&&platAt(cx,Math.floor((p.y+1)/T))){p.climb=true;p.y+=2;p.vy=0;p.grounded=false}
 if(p.climb&&!onLad&&!(dn&&platAt(cx,Math.floor((p.y+1)/T))))p.climb=false;
 const wallL=isSolid(Math.floor((p.x-PW-4)/T),cyC),wallR=isSolid(Math.floor((p.x+PW+4)/T),cyC);
 const headB=isSolid(cx,Math.floor((p.y-PH-1)/T));
 p.cling=!p.climb&&!p.grounded&&!p.inW&&up&&!headB&&(wallL||wallR)&&p.vy>-40;
 // vitesse horizontale
 let sp=p.inW?42:(p.cling?34:64);if(p.climb)sp=44;
 const tv=ix*sp;p.vx+=(tv-p.vx)*Math.min(1,dt*(p.grounded?18:9));if(!ix&&Math.abs(p.vx)<4)p.vx=0;
 if(ix)p.face=ix;
 // verticale
 if(p.climb){const spd=rope?84:56;p.vy=(dn?1:0)*spd-(up?1:0)*spd;if(!up&&!dn)p.vy=0}
 else if(p.cling){p.vy=-30}
 else if(p.inW){p.vy+=250*dt;if(up)p.vy-=520*dt;p.vy=clamp(p.vy,-70,55);if(up&&tileAt(cx,Math.floor((p.y-PH-3)/T))===0&&!headB)p.vy=-150}
 else{p.vy=Math.min(300,p.vy+900*dt);if(up&&p.grounded&&!headB){p.vy=-205;p.grounded=false;K.sfx.whoosh()}}
 if(up&&p.grounded&&p.inW&&!headB)p.vy=-150;
 const hit=moveX(p,p.vx*dt);if(hit)p.vx=0;
 const was=p.grounded;const my=moveY(p,p.vy*dt,dn&&!p.climb&&false);
 p.grounded=my===1;
 // ressort des champignons
 if(p.grounded){const bx=Math.floor(p.x/T),by=Math.floor((p.y-2)/T);if(w.dc[by*WC+bx]===11&&tileAt(bx,by)===0){p.vy=-285;p.grounded=false;K.sfx.tone(300,.2,{to:700,type:'sine',vol:.12});K.burst(p.x,p.y,10,{colors:['#ffd0e8','#d85a98'],speed:40,g:60,life:.5})}}
 if(p.grounded&&!was&&p.fall>26){K.sfx.thud();K.burst(p.x,p.y,5,{colors:['#c8beb2','#8f847a'],speed:28,g:40,life:.4,size:1})}
 if(!p.grounded&&!p.climb)p.fall=p.vy>0?p.fall+p.vy*dt:0;else p.fall=0;
 if(p.inW&&!p.wasW){K.sfx.splash();K.burst(p.x,p.y-8,8,{colors:['#bfe6f0','#fff','#7ac0d8'],speed:40,up:40,g:100,life:.5})}p.wasW=p.inW;
 if(p.x<PW+1)p.x=PW+1;if(p.x>WPX-PW-1)p.x=WPX-PW-1;
 // creuser
 const tg=digTarget(p,{ix,up,dn});
 if(tg){const hp=TILEHP[tileAt(tg.x,tg.y)]||1,pw=upv('pick');
  if(!p.dig||p.dig.x!==tg.x||p.dig.y!==tg.y)p.dig={x:tg.x,y:tg.y,pr:0,hp};
  p.digDir=tg.d;if(tg.d==='l')p.face=-1;if(tg.d==='r')p.face=1;
  if(tg.d==='d'){p.x+=(tg.x*T+8-p.x)*Math.min(1,dt*10)}
  p.dig.pr+=dt*pw;p.sw+=dt;
  if(p.sw>=.27){p.sw-=.27;const c=TD[tileAt(tg.x,tg.y)]||TD[1];K.sfx.tone(150+Math.random()*60,.06,{to:90,type:'square',vol:.07});K.sfx.noise(.05,{f:900+Math.random()*700,vol:.07});K.burst(tg.x*T+8+(tg.d==='l'?6:tg.d==='r'?-6:0),tg.y*T+8+(tg.d==='u'?6:tg.d==='d'?-6:0),4,{colors:[c[1],c[0]],speed:34,up:22,g:100,life:.4,size:1});S.shake=Math.max(S.shake,.12)}
  if(p.dig.pr>=p.dig.hp){const bt=tileAt(tg.x,tg.y);breakTile(tg.x,tg.y);p.dig=null;if(bt===7)p.sw=0}
 }else{p.dig=null;p.sw=.2}
 // objets dans l'air
 const c0=Math.floor((p.x-PW)/T),c1=Math.floor((p.x+PW)/T),r0=Math.floor((p.y-PH)/T),r1=Math.floor((p.y-1)/T);
 for(let y=r0;y<=r1;y++)for(let x=c0;x<=c1;x++){if(x<0||y<0||y>=HR)continue;const i=y*WC+x;const id=w.it[i];if(id&&!solidT(w.t[i])){if(collect(id,x*T+8,y*T+8))w.it[i]=0}}
 // cœur lumineux
 if(!S.heartDone&&Math.abs(p.x-(w.heart.x*T+8))<22&&Math.abs(p.y-(w.heart.y*T+16))<30){S.heartDone=true;G.st.heart=1;K.burst(w.heart.x*T+8,w.heart.y*T-10,60,{colors:['#fff','#ffe060','#fff6b0','#8af0f0'],speed:90,g:-20,life:1.6});K.sfx.good();setTimeout(()=>K.sfx.good(),300);toast(K.tr('Le Cœur lumineux te remercie !','The glowing Heart thanks you!'),'q');S.oil=oilMax();checkQuests();S.shake=.6}
 // lanterne
 const m=depthM(p.y);
 if(p.y>SURF*T+10){let dr=1+(p.dig?.55:0)+(p.cling?.6:0);if(S.stratIdx===3)dr*=1.15;S.oil-=dr*dt}
 S.deepest=Math.max(S.deepest,m);S.lastDepth=m;
 if(m>G.st.maxD){G.st.maxD=m;checkQuests()}
 if(m>=4&&!S.counted){S.counted=true;G.st.dives++;checkQuests()}
 p.anim+=dt*(Math.abs(p.vx)>5?1:0);
 if(p.grounded&&Math.abs(p.vx)>20){p.step+=dt;if(p.step>.3){p.step=0;K.sfx.tone(90,.04,{type:'sine',vol:.05})}}
 // échelle posée (touche E / bouton)
 if(K.keyPressed.KeyE||K.keyPressed.KeyX)placeLadder();
 if(S.oil<=0&&!S.fade)startFade('faint');
}
function placeLadder(){const p=S.pl;if(S.lad<=0){K.float(K.tr('Plus d’échelons','No rungs left'),p.x,p.y-26,'#ff9a8a');K.sfx.bad();return}
 const cx=Math.floor(p.x/T);let y=Math.floor((p.y-4)/T),n=0;
 for(let k=0;k<6&&S.lad>0;k++){const yy=y-k,v=tileAt(cx,yy);if(yy<SURF||isSolidTile(v))break;if(v===0||v===9){world.t[yy*WC+cx]=10;S.lad--;n++}else if(v===10||v===11)continue}
 if(n){K.sfx.tone(260,.05,{type:'square',vol:.08});K.sfx.tone(340,.05,{type:'square',vol:.08,delay:.06});K.burst(p.x,p.y-8,6,{colors:['#b57c4e','#d89a68'],speed:26,g:50,life:.4,size:1})}
 else{K.float(K.tr('Pas de place','No room'),p.x,p.y-26,'#ff9a8a')}}
const isSolidTile=v=>v>=1&&v<=8;

/* ---------- créatures ---------- */
function petCrit(c){if(c.pet>0)return;c.pet=1.4;K.burst(c.x,c.y-6,1,{colors:['#ff6a8a'],speed:1,g:-30,life:1});S.fx.push({k:'heart',x:c.x,y:c.y-8,t:0});
 if(!c.done){c.done=true;G.st.pets++;const g={bat:5,fish:3,snail:4,cricket:2,mole:0}[c.k]||2;G.coins+=g;K.float('+'+g,c.x,c.y-16,'#ffe36e');checkQuests()}
 K.sfx.tone(c.k==='bat'?1500:c.k==='fish'?700:900,.07,{to:c.k==='bat'?1100:1200,type:'sine',vol:.07});K.sfx.tone(1300,.08,{delay:.08,type:'sine',vol:.06})}
function openAt(x,y){return isOpenT(tileAt(Math.floor(x/T),Math.floor(y/T)))}
function updCrit(dt){const w=world,p=S.pl,C=w.crit;
 const tap=K.ptr.clicked&&!S.steerOnHud?{x:K.ptr.x+S.cam.x,y:K.ptr.y+S.cam.y}:null;
 for(let i=C.length-1;i>=0;i--){const c=C[i];if(Math.abs(c.x-p.x)>300||Math.abs(c.y-p.y)>220)continue;c.ph+=dt;if(c.pet>0)c.pet-=dt;
  const dxp=p.x-c.x,dyp=p.y-8-c.y,dp=Math.hypot(dxp,dyp);
  if(c.k==='fly'){const ax=Math.cos(c.ph*1.3+c.hx)*14+(dp<90?dxp/dp*12:0),ay=Math.sin(c.ph*.9+c.hy)*10+(dp<90?dyp/dp*12:0);c.vx+=(ax-c.vx)*dt*2;c.vy+=(ay-c.vy)*dt*2;
   const nx=c.x+c.vx*dt,ny=c.y+c.vy*dt;if(openAt(nx,c.y))c.x=nx;else c.vx=-c.vx;if(openAt(c.x,ny))c.y=ny;else c.vy=-c.vy;
   if(dp<13||(tap&&Math.hypot(tap.x-c.x,tap.y-c.y)<12&&dp<110)){if(S.oil<oilMax()-.5||true){const g=Math.min(5,oilMax()-S.oil);S.oil=Math.min(oilMax(),S.oil+5);K.float(K.tr('+huile','+oil'),c.x,c.y-10,'#d8ff90');K.burst(c.x,c.y,8,{colors:['#d8ff90','#fff6a0'],speed:30,g:-10,life:.6});K.sfx.tone(1400,.08,{to:2000,type:'sine',vol:.07});C.splice(i,1);if(Math.random()<.7)S.respawnFly=(S.respawnFly||0)+1}}}
  else if(c.k==='bat'){if(c.st===0){if(dp<60){c.st=1;c.vx=(Math.random()-.5)*40;c.vy=-10}}else{c.vx+=(Math.cos(c.ph*1.1)*34-c.vx)*dt*2;c.vy+=(Math.sin(c.ph*1.9)*18-c.vy)*dt*2;const nx=c.x+c.vx*dt,ny=c.y+c.vy*dt;if(openAt(nx,c.y))c.x=nx;else c.vx=-c.vx*2;if(openAt(c.x,ny))c.y=ny;else c.vy=-c.vy*2;c.face=c.vx>=0?1:-1}}
  else if(c.k==='fish'){const nx=c.x+c.dir*16*dt;if(tileAt(Math.floor((nx+c.dir*7)/T),Math.floor(c.y/T))===9)c.x=nx;else c.dir=-c.dir;c.yy=c.y+Math.sin(c.ph*2)*.2;c.y+=Math.sin(c.ph*2)*8*dt}
  else if(c.k==='snail'){const nx=c.x+c.dir*4*dt,fx=Math.floor((nx+c.dir*6)/T),r=Math.floor((c.y-4)/T);if(!isSolid(fx,r)&&isSolid(fx,r+1))c.x=nx;else c.dir=-c.dir}
  else if(c.k==='cricket'){c.hop-=dt;if(c.hop<=0){c.hop=1+Math.random()*2.5;c.vy=-90;c.vx=c.dir*34;if(Math.random()<.4)c.dir=-c.dir;K.sfx.tone(3000,.025,{vol:.02,type:'sine'})}
   if(c.vy!==0||c.y<c.yy){c.vy+=500*dt;const ny=c.y+c.vy*dt;if(ny>=c.yy){c.y=c.yy;c.vy=0;c.vx=0}else c.y=ny;const nx=c.x+c.vx*dt;if(openAt(nx,c.y-4))c.x=nx;else c.dir=-c.dir}}
  else if(c.k==='mole'){c.life-=dt;if(c.life<=0)C.splice(i,1)}
  if(tap&&c.k!=='fly'&&Math.hypot(tap.x-c.x,tap.y-8-c.y+8)<(c.k==='mole'?16:13)&&dp<150){if(c.k==='mole'){moleGift(c);C.splice(i,1)}else petCrit(c)}
 }
 // luciole de renfort
 if(S.respawnFly>0&&Math.random()<dt*.15){S.respawnFly--;for(let k=0;k<12;k++){const x=p.x+(Math.random()-.5)*400,y=p.y+(Math.random()-.5)*260;if(openAt(x,y)&&Math.abs(x-p.x)>140){C.push({k:'fly',x,y,vx:0,vy:0,ph:Math.random()*6,hx:x,hy:y});break}}}}
function moleGift(c){const r=Math.random();K.sfx.good();K.burst(c.x,c.y-6,20,{colors:['#ffe36e','#fff','#ff9ac8'],speed:60,g:30,life:1});
 if(r<.4){const g=40+Math.floor(depthM(S.pl.y)*1.5);G.coins+=g;K.float('+'+g,c.x,c.y-20,'#ffe36e');toast(K.tr('La taupe voyageuse te donne '+g+' pièces !','The wandering mole gives you '+g+' coins!'))}
 else if(r<.7){S.oil=oilMax();toast(K.tr('La taupe remplit ta lanterne !','The mole refills your lantern!'))}
 else{const s=stratOf(depthM(S.pl.y)),L=ITS[s]||ITS[0],id=L[Math.random()*L.length|0][0];if(collect(id,c.x,c.y-6))toast(K.tr('La taupe t’offre : ','The mole gives you: ')+N(ITM[id].n));else{G.coins+=30;toast(K.tr('Sac plein : 30 pièces à la place !','Bag full: 30 coins instead!'))}}}

/* ---------- événements variés ---------- */
function updEvents(dt){const p=S.pl,m=depthM(p.y);if(m<5)return;S.evT-=dt;
 if(S.evT<=0){S.evT=70+Math.random()*70;const r=Math.random();
  if(r<.34){S.shake=1.2;toast(K.tr('La grotte soupire… quelques cailloux tombent.','The cave sighs… a few pebbles fall.'));K.sfx.noise(1.2,{f:150,vol:.18,type:'lowpass'});K.sfx.tone(60,1,{type:'sine',vol:.15,to:40});
   for(let n=0;n<40;n++)K.parts.push({x:S.cam.x+Math.random()*W,y:S.cam.y-4,vx:0,vy:60+Math.random()*60,g:300,life:1.5+Math.random(),t:0,col:'#aba095',sz:1+(Math.random()<.4?1:0)});
   const w=world,cx0=Math.floor(S.cam.x/T),cy0=Math.floor(S.cam.y/T);for(let y=cy0;y<cy0+18;y++)for(let x=cx0;x<cx0+31;x++)if(x>=0&&x<WC&&y>=SURF&&world.t[y*WC+x]===7&&Math.random()<.5)supportCheck(x,y)}
  else if(r<.67){toast(K.tr('Un banc de lucioles t’entoure !','A swarm of fireflies gathers around you!'));for(let k=0;k<10;k++){const x=p.x+(Math.random()-.5)*110,y=p.y-8+(Math.random()-.5)*70;if(openAt(x,y))world.crit.push({k:'fly',x,y,vx:0,vy:0,ph:Math.random()*6,hx:x,hy:y})}K.sfx.good()}
  else if(m>=15){for(let k=0;k<20;k++){const x=p.x+(Math.random()<.5?-1:1)*(50+Math.random()*60),y=p.y-8;if(openAt(x,y)&&isSolid(Math.floor(x/T),Math.floor((y+9)/T)+0)){world.crit.push({k:'mole',x,y:Math.floor(y/T)*T+15,life:45,ph:0,pet:0});toast(K.tr('Une taupe voyageuse t’appelle ! Touche-la.','A wandering mole calls you! Tap it.'));K.sfx.pop();break}}}
 }
 S.dripT-=dt;if(S.dripT<=0){S.dripT=1.5+Math.random()*4;const f=1500+Math.random()*1300;K.sfx.tone(f,.07,{to:f*.6,type:'sine',vol:.05});[[.16,.026],[.34,.014],[.58,.007]].forEach(([d,v])=>K.sfx.tone(f*.97,.07,{to:f*.58,type:'sine',vol:v,delay:d}))}
 S.windT-=dt;if(S.windT<=0){S.windT=9+Math.random()*12;K.sfx.noise(2,{f:220+Math.random()*120,vol:.07,type:'lowpass'})}}

/* ---------- ciel, cycle jour / nuit ---------- */
const hx=h=>{const n=parseInt(h.slice(1),16);return[n>>16,(n>>8)&255,n&255]};
const SKYK=[[0,'#e8a090','#fbd8b0',.45],[.1,'#7cc4ec','#d8f0f8',0],[.5,'#7cc4ec','#d8f0f8',0],[.6,'#8a5a9a','#f09870',.35],[.7,'#10163a','#2a3468',1],[.93,'#10163a','#2a3468',1],[1,'#e8a090','#fbd8b0',.45]];
function skyAt(t){for(let i=0;i<SKYK.length-1;i++){const a=SKYK[i],b=SKYK[i+1];if(t>=a[0]&&t<=b[0]){const f=(t-a[0])/(b[0]-a[0]),A=[hx(a[1]),hx(b[1])],B=[hx(a[2]),hx(b[2])];return{top:A[0].map((v,k)=>lerp(v,A[1][k],f)),bot:B[0].map((v,k)=>lerp(v,B[1][k],f)),n:lerp(a[3],b[3],f)}}}return{top:hx('#7cc4ec'),bot:hx('#d8f0f8'),n:0}}
const STARS=[];(function(){K.seed(5);for(let i=0;i<46;i++)STARS.push([K.rnd()*W|0,K.rnd()*(CAMPY-40)|0,K.rnd()*6])})();
const CAMP={tent:{x:40,w:62},hut:{x:118,w:62},fire:{x:204},mira:{x:234},chest:{x:266},puits:{x:593,w:46},sign:{x:536}};
function drawSky(ox,oy){const c=K.ctx,sk=S.sky,h=CAMPY;if(oy+h<=0)return;
 const B=14;for(let i=0;i<B;i++){const f=i/(B-1);c.fillStyle='rgb('+(lerp(sk.top[0],sk.bot[0],f)|0)+','+(lerp(sk.top[1],sk.bot[1],f)|0)+','+(lerp(sk.top[2],sk.bot[2],f)|0)+')';const y0=oy+Math.round(h*i/B),y1=oy+Math.round(h*(i+1)/B);c.fillRect(0,y0,W,y1-y0+1)}
 const t=S.tod%1;
 if(sk.n>.25)for(const s of STARS){c.globalAlpha=Math.min(1,(sk.n-.25)*1.4)*(.55+.45*Math.sin(K.t*2+s[2]));c.fillStyle='#fff';c.fillRect(s[0],s[1]+oy,1,1);if(s[2]>5)c.fillRect(s[0]-1,s[1]+oy,3,1)}c.globalAlpha=1;
 // soleil / lune
 const sunF=(t-.04)/.58,moonF=((t+.4)%1-.1)/.6;
 if(sunF>0&&sunF<1){const x=lerp(40,W-40,sunF),y=oy+120-Math.sin(sunF*Math.PI)*95;c.fillStyle='rgba(255,240,170,.35)';c.fillRect(Math.round(x)-11,Math.round(y)-9,22,18);c.fillRect(Math.round(x)-9,Math.round(y)-11,18,22);c.fillStyle='#ffe888';c.fillRect(Math.round(x)-7,Math.round(y)-5,14,10);c.fillRect(Math.round(x)-5,Math.round(y)-7,10,14);c.fillStyle='#fff6c0';c.fillRect(Math.round(x)-4,Math.round(y)-4,6,6)}
 else if(moonF>0&&moonF<1&&sk.n>.2){const x=lerp(40,W-40,moonF),y=oy+110-Math.sin(moonF*Math.PI)*80;c.globalAlpha=Math.min(1,sk.n);c.fillStyle='#f4f0e0';c.fillRect(Math.round(x)-5,Math.round(y)-7,10,14);c.fillRect(Math.round(x)-7,Math.round(y)-5,14,10);c.fillStyle=mixc(sk.top);c.fillRect(Math.round(x)-1,Math.round(y)-6,6,10);c.fillStyle='#c8c4b4';c.fillRect(Math.round(x)-5,Math.round(y)+2,3,2);c.globalAlpha=1}
 // nuages
 for(let i=0;i<6;i++){const sp=SPR.cloud[i%3],x=((i*131+K.t*(4+i*1.3))%(W+120))-60-S.cam.x*.12,y=oy+14+i*17%70;c.globalAlpha=.9*(1-sk.n*.6);c.drawImage(sp,Math.round(x),Math.round(y));c.globalAlpha=1}
 c.drawImage(HILLS,Math.round(-S.cam.x*.4),oy+CAMPY-110)}
const mixc=a=>'rgb('+(a[0]|0)+','+(a[1]|0)+','+(a[2]|0)+')';

/* ---------- le camp ---------- */
let LIGHTS=[];const fl3=t=>((Math.floor(t*8)%3)+3)%3;
function addLight(x,y,r,col,a){LIGHTS.push([x,y,r,col,a])}
function drawCamp(ox,oy){const c=K.ctx,n=S.sky.n;
 const d=(sp,x,y)=>c.drawImage(sp,Math.round(x+ox),Math.round(y+oy));
 for(const o of CAMPDECOR)d(o.sp,o.x,o.y);
 d(SPR.tent,CAMP.tent.x,CAMPY-SPR.tent.height+1);d(SPR.hut,CAMP.hut.x,CAMPY-SPR.hut.height+1);
 d(SPR.puits,CAMP.puits.x,CAMPY-SPR.puits.height+2);d(SPR.sign,CAMP.sign.x,CAMPY-SPR.sign.height+1);
 // fumée de la cheminée
 if(Math.random()<.06)S.smoke.push({x:CAMP.hut.x+44,y:CAMPY-47,t:0});
 for(let i=S.smoke.length-1;i>=0;i--){const q=S.smoke[i];q.t+=K.dt;q.y-=10*K.dt;q.x+=Math.sin(q.t*2)*6*K.dt+4*K.dt;if(q.t>3){S.smoke.splice(i,1);continue}c.globalAlpha=.5*(1-q.t/3);c.fillStyle='#e8e0d8';const s=2+(q.t*1.6|0);c.fillRect(Math.round(q.x+ox),Math.round(q.y+oy),s,s);c.globalAlpha=1}
 // feu de camp
 d(SPR.logs,CAMP.fire.x-3,CAMPY-6);d(SPR.flame[fl3(K.t)],CAMP.fire.x,CAMPY-19);addLight(CAMP.fire.x+7+ox,CAMPY-10+oy,60+n*34+Math.sin(K.t*13)*2,'#ff9a40',1);
 if(Math.random()<.25)K.burst(CAMP.fire.x+7,CAMPY-18,1,{colors:['#ffb040','#ffe070'],speed:8,g:-40,life:.9,size:1});
 // mirabelle
 const mf=S.miraT>0?2:(Math.floor(K.t*1.3)&1);d(MIRA[mf],CAMP.mira.x,CAMPY-MIRA[0].height+1);
 // coffre cadeau
 const gift=G.gift!==dayKey();d(SPR.chest,CAMP.chest.x,CAMPY-SPR.chest.height+1+(gift?Math.round(Math.sin(K.t*5)):0)*-1);
 if(gift){c.globalAlpha=.6+.4*Math.sin(K.t*6);c.fillStyle='#fff6c0';const sx=CAMP.chest.x+ox+9+Math.round(Math.sin(K.t*3)*7),sy=CAMPY-20+oy+Math.round(Math.cos(K.t*4)*3);c.fillRect(sx,sy,1,3);c.fillRect(sx-1,sy+1,3,1);c.globalAlpha=1;addLight(CAMP.chest.x+9+ox,CAMPY-8+oy,22,'#ffe070',1)}
 // lanternes (lampadaires, nuit) + lanterne de l'établi
 [[188],[560],[110]].forEach(([x])=>{d(SPR.post,x,CAMPY-33);addLight(x+5+ox,CAMPY-27+oy,40+n*40,'#ffd36a',.9)});
 // lucioles décoratives du camp
 if(n>.25){for(let i=0;i<16;i++){const x=60+(i*47)%700+Math.sin(K.t*.7+i)*14,y=CAMPY-20-((i*13)%50)+Math.sin(K.t*.9+i*2)*8;const a=.5+.5*Math.sin(K.t*3+i*1.7);c.globalAlpha=Math.min(1,n*1.3)*a;c.fillStyle='#e8ff90';c.fillRect(Math.round(x+ox),Math.round(y+oy),2,2);c.globalAlpha=1;if(a>.5)addLight(x+ox,y+oy,12,'#e8ff90',.8)}}}
function campRects(ox,oy){const b=(sp,x)=>({x:x,y:CAMPY-sp.height,w:sp.width,h:sp.height});
 return[{id:'sell',...b(SPR.tent,CAMP.tent.x),lab:['Comptoir','Counter']},{id:'forge',...b(SPR.hut,CAMP.hut.x),lab:['Établi','Workshop']},{id:'mira',x:CAMP.mira.x-4,y:CAMPY-24,w:28,h:26,lab:['Mirabelle','Mirabelle']},{id:'gift',x:CAMP.chest.x-2,y:CAMPY-16,w:22,h:18,lab:['Cadeau','Gift']},{id:'well',...b(SPR.puits,CAMP.puits.x),lab:['Puits','Well']}]}

/* ---------- monde souterrain ---------- */
function renderWorld(){
 const c=K.ctx,cam=S.cam,w=world;LIGHTS=[];
 const shx=S.shake>0?Math.round((Math.random()-.5)*S.shake*4):0,shy=S.shake>0?Math.round((Math.random()-.5)*S.shake*4):0;
 const ox=-Math.round(cam.x)+shx,oy=-Math.round(cam.y)+shy;S.ox=ox;S.oy=oy;
 c.fillStyle='#0b0710';c.fillRect(0,0,W,H);
 drawSky(ox,oy);
 if(oy+CAMPY>-40)drawCamp(ox,oy);
 const x0=Math.max(0,Math.floor(-ox/T)),x1=Math.min(WC-1,Math.floor((-ox+W)/T)),y0=Math.max(SURF,Math.floor(-oy/T)),y1=Math.min(HR-1,Math.floor((-oy+H)/T));
 const pend=w.pend,t=w.t,it=w.it,dc=w.dc,sm=w.sm,tk=K.t;
 const op=(x,y)=>{if(x<0||x>=WC||y<0)return false;const v=t[y*WC+x];return v===0||v===9||v>=10};
 const deco=[];
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*WC+x,v=t[i],sx=x*T+ox,sy=y*T+oy,hv=hh(x,y)&3;
  if(v===0||v>=9){c.drawImage(WALL[sm[i]][hv],sx,sy)}
  else{let jx=0;if(v===7&&pend.length&&pend.some(q=>q.x===x&&q.y===y))jx=(Math.random()*2|0)*2-1;
   c.drawImage(TILES[v][hv],sx+jx,sy);
   const m=(y>SURF&&op(x,y-1)?1:0)|(op(x+1,y)?2:0)|(op(x,y+1)?4:0)|(op(x-1,y)?8:0);if(m)c.drawImage(EDGE[m],sx+jx,sy);
   if(y===SURF)c.drawImage(GRASS[hv],sx,sy);
   if(it[i]){const id=it[i],m2=ITM[id];c.drawImage(ICON[id],sx+1,sy+1);if(m2.gl){addLight(sx+8,sy+8,m2.gl[0]*.8,m2.gl[1],.8);if(((tk*2+i)|0)%7===0){c.fillStyle='#fff';c.fillRect(sx+3+(i*7)%9,sy+3+(i*5)%9,1,1)}}}}
  if(v===10)c.drawImage(LADD,sx,sy);else if(v===11)c.drawImage(ROPE,sx,sy);
  if(v===9||v===0||v>=10){const id=it[i];if(id){const m2=ITM[id],bob=Math.round(Math.sin(tk*2+i)*1);const off=m2.air==='ceil'?0:(16-ICON[id].height);c.drawImage(ICON[id],sx+2,sy+off+bob);if(m2.gl)addLight(sx+8,sy+10,m2.gl[0]*(1+.1*Math.sin(tk*3+i)),m2.gl[1],.9)}
   const d=dc[i];if(d)deco.push(i)}}
 // décors (stalactites, champignons, algues)
 for(const i of deco){const x=i%WC,y=(i/WC)|0,sx=x*T+ox,sy=y*T+oy,d=dc[i],v=hh(x,y)%3,up=t[i-WC],dn=t[i+WC];
  if((d===1||d===3||d===5||d===12)&&!solidT(up))continue;if(d!==1&&d!==3&&d!==5&&d!==12&&!solidT(dn))continue;
  if(d===1)c.drawImage(DEC.stal[v],sx,sy);else if(d===3)c.drawImage(DEC.icic[v],sx,sy);else if(d===5)c.drawImage(DEC.root[v],sx,sy);else if(d===12)c.drawImage(DEC.vine[v],sx+Math.round(Math.sin(tk*1.2+x)*1),sy);
  else if(d===2)c.drawImage(DEC.mite[v],sx,sy);else if(d===4)c.drawImage(DEC.spike[v],sx,sy);else if(d===6)c.drawImage(DEC.pebble[v],sx,sy);else if(d===7)c.drawImage(DEC.moss[v],sx,sy);
  else if(d===8)c.drawImage(DEC.weed[Math.floor(tk*2+x)&1][v],sx,sy);
  else if(d===9){c.drawImage(DEC.mush[v],sx,sy);addLight(sx+8,sy+10,24,v===1?'#c898ff':'#5af0d8',.8)}
  else if(d===10){if(t[i-WC]!==0)continue;c.drawImage(DEC.big[v],sx,sy-8);addLight(sx+8,sy-2,40,['#5af0d8','#c898ff','#70ff9a'][v],1)}
  else if(d===11)c.drawImage(DEC.bounce,sx,sy+4)}
 // eau
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(t[y*WC+x]!==9)continue;const sx=x*T+ox,sy=y*T+oy;c.fillStyle='rgba(70,150,210,.34)';c.fillRect(sx,sy,T,T);if(t[(y-1)*WC+x]!==9){c.fillStyle='rgba(210,245,255,.75)';const wv=Math.round(Math.sin(tk*2+x*1.3));c.fillRect(sx,sy+1+wv,T,1);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(sx+((tk*10+x*5)|0)%12,sy+3+wv,3,1)}else if(((tk*3+x*7+y*3)|0)%23===0){c.fillStyle='rgba(220,250,255,.5)';c.fillRect(sx+(x*5+y*3)%12+2,sy+(y*7)%10+2,1,1)}}
 // fissures
 const p=S.pl;if(p.dig){const st=Math.min(3,Math.floor(p.dig.pr/p.dig.hp*4));c.drawImage(CRACK[st],p.dig.x*T+ox,p.dig.y*T+oy)}
 // cœur de la grotte
 {const hx2=w.heart.x*T+8+ox,hy2=w.heart.y*T+16+oy;if(hx2>-60&&hx2<W+60&&hy2>-60&&hy2<H+80){c.drawImage(HEART,hx2-20,hy2-44);addLight(hx2,hy2-20,100+Math.sin(tk*2)*6,'#ffe890',1);if(Math.random()<.2)K.burst(w.heart.x*T+8+(Math.random()-.5)*20,w.heart.y*T-10,1,{colors:['#fff','#ffe060'],speed:12,g:-30,life:1,size:1})}}
 // gravats qui tombent
 for(const f of w.fall)c.drawImage(TILES[7][hh(f.x,3)&3],f.x*T+ox,Math.round(f.y)+oy);
 // créatures
 for(const cr of w.crit){const sx=cr.x+ox,sy=cr.y+oy;if(sx<-20||sx>W+20||sy<-20||sy>H+20)continue;drawCrit(cr,sx,sy,c)}
 drawPlayer(ox,oy);
 // effets : objets qui volent vers le sac, coeurs
 for(let i=S.fx.length-1;i>=0;i--){const f=S.fx[i];f.t+=K.dt;if(f.k==='fly'){const a=Math.min(1,f.t/.35),e=a*a,tx=p.x,ty=p.y-10,x=lerp(f.x,tx,e),y=lerp(f.y,ty,e)-Math.sin(a*Math.PI)*10;c.drawImage(ICON[f.id],Math.round(x+ox-6),Math.round(y+oy-6));if(a>=1)S.fx.splice(i,1)}
  else if(f.k==='heart'){f.y-=14*K.dt;c.globalAlpha=Math.max(0,1-f.t/1.2);c.drawImage(HEARTS,Math.round(f.x+ox-4),Math.round(f.y+oy));c.globalAlpha=1;if(f.t>1.2)S.fx.splice(i,1)}}
 // lanterne du joueur
 const oilF=clamp(S.oil/(oilMax()*.22),.35,1),R=lightR()*(.6+.4*oilF)*(1+.025*Math.sin(tk*9)+.02*Math.sin(tk*23)),lx=Math.round(p.x+ox+p.face*6),ly=Math.round(p.y+oy-8);
 LIGHTS.unshift([lx,ly-1,R,'#ffb050',1,1]);
 // obscurité
 drawDark(ox,oy);
}
function drawCrit(cr,sx,sy,c){sx=Math.round(sx);sy=Math.round(sy);const tk=K.t;
 if(cr.k==='fly'){const a=.6+.4*Math.sin(tk*5+cr.ph*3);c.globalAlpha=.55;c.fillStyle='#fff';const wf=Math.floor(tk*14+cr.ph)&1;c.fillRect(sx-2,sy-1-wf,1,1);c.fillRect(sx+2,sy-1-wf,1,1);c.globalAlpha=1;c.fillStyle=a>.7?'#fff6a0':'#d8f070';c.fillRect(sx-1,sy,2,2);c.fillStyle='#fff';c.fillRect(sx,sy,1,1);addLight(sx,sy,18,'#e8ff80',.9)}
 else if(cr.k==='bat'){if(cr.st===0)c.drawImage(CR_BATH,sx-5,sy-1);else{const f=Math.floor(tk*9+cr.ph)&1;const s=CR_BAT[f];if(cr.face<0){c.save();c.translate(sx,0);c.scale(-1,1);c.drawImage(s,-7,sy-5);c.restore()}else c.drawImage(s,sx-7,sy-5)}}
 else if(cr.k==='fish'){const f=Math.floor(tk*5+cr.ph)&1,s=CR_FISH[f];if(cr.dir<0){c.save();c.translate(sx,0);c.scale(-1,1);c.drawImage(s,-6,sy-4);c.restore()}else c.drawImage(s,sx-6,sy-4);addLight(sx,sy,22,'#6af0e8',.8)}
 else if(cr.k==='snail'){const f=Math.floor(tk*1.5+cr.ph)&1,s=CR_SNAIL[f];if(cr.dir<0){c.save();c.translate(sx,0);c.scale(-1,1);c.drawImage(s,-6,sy-8);c.restore()}else c.drawImage(s,sx-6,sy-8);addLight(sx,sy-4,24,'#70ffe0',.8)}
 else if(cr.k==='cricket'){const s=CR_CRICK[cr.vy!==0?1:0];if(cr.dir<0){c.save();c.translate(sx,0);c.scale(-1,1);c.drawImage(s,-4,sy-6);c.restore()}else c.drawImage(s,sx-4,sy-6)}
 else if(cr.k==='mole'){c.drawImage(MOLE2,sx-9,sy-15+Math.round(Math.sin(tk*3)));c.fillStyle='#ffe36e';c.fillRect(sx-1,sy-24+Math.round(Math.sin(tk*5)),2,5);c.fillRect(sx-1,sy-17,2,2);addLight(sx,sy-8,26,'#ffe890',.8)}}
function drawPlayer(ox,oy){const p=S.pl,m=minerSet,c=K.ctx;let fr;
 if(p.climb)fr=m.climb[p.vy!==0?Math.floor(K.t*8)&1:0];else if(p.cling)fr=m.climb[Math.floor(K.t*5)&1];
 else if(p.dig&&p.stun<=0)fr=m.dig;else if(!p.grounded&&!p.inW)fr=m.fall;else if(Math.abs(p.vx)>8)fr=m.walk[Math.floor(p.anim*9)&3];else fr=m.idle[Math.floor(K.t*1.6)&1];
 const sp=fr[p.face<0?1:0],px=Math.round(p.x)+ox,py=Math.round(p.y)+oy;
 K.shadow(px,py,6,2,.25);
 const wob=p.stun>0?Math.round(Math.sin(K.t*40)):0;
 c.drawImage(sp,px-11+wob,py-23);
 if(p.dig&&p.stun<=0){const ph=Math.min(1,p.sw/.27),e=ph*ph;let a0,a1;const d=p.digDir;if(d==='d'){a0=-20;a1=95}else if(d==='u'){a0=-150;a1=-80}else{a0=-80;a1=20}
  let ang=(lerp(a0,a1,e))*Math.PI/180;if(p.face<0&&d!=='d'&&d!=='u')ang=Math.PI-ang;else if(p.face<0)ang=Math.PI-ang;
  const sx=px+p.face*2,sy=py-12;const pts=pickLine(0,ang,10);
  for(let i=0;i<pts.length;i++){c.fillStyle=i<3?'#2c6480':(i%2?'#8a5a3a':'#b57c4e');c.fillRect(sx+pts[i][0],sy+pts[i][1],1+(i<3?1:0),1)}
  const tx=sx+pts[pts.length-1][0],ty=sy+pts[pts.length-1][1],nx=-Math.sin(ang),ny=Math.cos(ang);
  for(let k=-3;k<=3;k++){c.fillStyle=Math.abs(k)>2?'#7a8896':'#c8d0d8';c.fillRect(Math.round(tx+nx*k),Math.round(ty+ny*k),1,2)}c.fillStyle=INK;c.fillRect(Math.round(tx),Math.round(ty-1),1,1)}
 // lueur de la flamme
 c.fillStyle='#fff6c0';c.fillRect(px+p.face*6-0,py-6,1,1)}
function drawDark(ox,oy,flat){const d=S.dk,x=S.dkx,sk=S.sky,amb=S.amb;
 x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);
 if(flat!=null){x.fillStyle='rgba('+amb+','+flat+')';x.fillRect(0,0,W,H)}else{const nA=oy+CAMPY>-30?Math.min(.6,sk.n*.62):0;
 if(nA>0){x.fillStyle='rgba(12,16,44,'+nA+')';x.fillRect(0,0,W,H)}
 const top=CAMPY+oy+4,g=x.createLinearGradient(0,top,0,top+T*5);g.addColorStop(0,'rgba('+amb+',0)');g.addColorStop(1,'rgba('+amb+',.955)');x.fillStyle=g;x.fillRect(0,Math.max(0,top),W,H)}
 x.globalCompositeOperation='destination-out';
 for(const l of LIGHTS){const r=l[2];if(l[0]<-r||l[0]>W+r||l[1]<-r||l[1]>H+r)continue;x.globalAlpha=Math.min(1,l[4]);x.drawImage(lightSpr(r),Math.round(l[0]-r),Math.round(l[1]-r))}x.globalAlpha=1;
 const c=K.ctx;c.drawImage(d,0,0);
 c.globalCompositeOperation='lighter';for(const l of LIGHTS){const r=l[2];if(!l[3]||l[0]<-r||l[0]>W+r||l[1]<-r||l[1]>H+r)continue;c.drawImage(lightSpr(r,l[3]),Math.round(l[0]-r),Math.round(l[1]-r))}c.globalCompositeOperation='source-over'}

/* ---------- icônes d'interface ---------- */
const IC={
 coin:K.spr(['..aaa..','.abbba.','abbdbba','abdbbba','.abbba.','..aaa..'],{a:'#a8761a',b:'#f2b630',d:'#fff6c0'},{outline:INK}),
 depth:K.spr(['..aa..','..aa..','aaaaaa','.aaaa.','..aa..'],{a:'#8a5a3a'},{outline:INK}),
 lamp:K.spr(['..aa..','.a..a.','aaaaaa','abbbba','abddba','abbbba','aaaaaa'],{a:'#5e3a26',b:'#ffd36a',d:'#fff6c0'},{outline:INK}),
 bag:K.spr(['..aaaa..','.abbbba.','aabbbbaa','abbccbba','abbccbba','abbbbbba','.aaaaaa.'],{a:'#7a4c30',b:'#c28a5a',c:'#e8d8a8'},{outline:INK}),
 play:K.spr(['a...','aa..','aaa.','aaaa','aaa.','aa..','a...'],{a:'#fff'},{outline:'#2b6a2b'}),
 lad:K.spr(['a.a','aaa','a.a','aaa','a.a','aaa'],{a:'#d89a68'},{outline:INK}),
 tick:K.spr(['.....a','....aa','a..aa.','aaaa..','.aa...'],{a:'#3f8a35'},{outline:INK}),
 lock:K.spr(['.aaa.','a...a','aaaaa','abbba','abbba','aaaaa'],{a:'#7d7062',b:'#a89a86'},{outline:INK}),
 star:K.spr(['..a..','..a..','aabaa','.aaa.','aa.aa'],{a:'#ffe36e',b:'#fff'},{outline:INK}),
 arrow:K.spr(['a..','aa.','aaa','aa.','a..'],{a:'#ffe36e'},{outline:INK})
};
const UPIC={};
function upIcon(k,lv){const key=k+lv;if(UPIC[key])return UPIC[key];
 const tint=[['#9a9a9a','#c8c8c8'],['#d98a4a','#f8c080'],['#6a8ac8','#a8c8f8'],['#6ae0e0','#c8ffff'],['#ffd24a','#fff6b0'],['#ffffff','#ffffff']][Math.min(lv,5)];
 const c=mk(16,16,p=>{
  if(k==='pick'){for(let i=0;i<11;i++){p(3+i,13-i,1,1,'#8a5a3a');p(3+i,14-i,1,1,'#b57c4e')}p(2,3,2,2,tint[0]);p(3,2,7,2,tint[0]);p(9,3,2,3,tint[0]);p(11,5,2,3,tint[0]);p(3,2,7,1,tint[1]);p(1,4,2,2,tint[0]);p(11,7,2,1,tint[1])}
  else if(k==='bag'){const col=[['#c28a5a','#8a5a3a'],['#b8783c','#7a4c30'],['#6a8a5a','#3e5a36'],['#a05a3a','#6a3a24'],['#8a8ab8','#5a5a88'],['#e8c040','#a07820']][lv];p(3,4,10,10,col[0]);p(3,12,10,2,col[1]);p(4,1,8,4,col[1]);p(5,2,6,2,col[0]);p(5,7,6,4,col[1]);p(7,8,2,2,'#f2b630');p(1,7,2,5,col[1]);p(13,7,2,5,col[1]);p(3,4,10,1,'rgba(255,255,255,.3)')}
  else if(k==='oil'){const fl=['#ffd36a','#ffb040','#ffe890','#a8f0ff','#d8b8ff','#ffffff'][lv];p(6,0,4,1,'#5e3a26');p(5,1,1,2,'#5e3a26');p(10,1,1,2,'#5e3a26');p(4,3,8,2,'#7a4c30');p(4,5,8,7,'#8a5a3a');p(5,5,6,7,fl);p(7,7,2,3,'#fff6c0');p(3,12,10,2,'#5e3a26');p(5,5,1,7,'rgba(255,255,255,.35)')}
  else if(k==='light'){const cc=['#fff6c0','#ffe890','#bfeaff','#a8f0ff','#e8ff90','#ffffff'][lv];p(7,0,2,16,cc);p(0,7,16,2,cc);p(3,3,10,10,'rgba(255,240,160,.35)');p(4,4,8,8,cc);p(6,6,4,4,'#fff');p(3,3,2,2,cc);p(11,3,2,2,cc);p(3,11,2,2,cc);p(11,11,2,2,cc)}
  else if(k==='rope'){const rc=['#d8c898','#d8c898','#b89868','#f0e8f0','#c8d0e0','#ffe890'][lv];for(let yy=0;yy<16;yy++)for(let xx=0;xx<16;xx++){const d=Math.hypot(xx-6.5,yy-8.5);if(d<6.6&&d>1.6)p(xx,yy,1,1,(Math.floor(d)+((xx+yy)&1))%2?rc:'#8a7040')}p(12,8,3,7,rc);p(12,8,1,7,'#8a7040');p(14,13,1,2,'#8a7040')}
  else if(k==='lad'){p(3,0,2,16,'#8a5a3a');p(11,0,2,16,'#8a5a3a');p(3,0,1,16,'#c28a5a');p(11,0,1,16,'#c28a5a');for(let y=2;y<16;y+=4)p(5,y,6,2,'#c28a5a')}
  else if(k==='mkt'){p(7,1,2,11,'#7a4c30');p(2,3,12,1,'#7a4c30');p(1,4,4,1,'#f2b630');p(0,5,6,1,'#f2b630');p(1,6,4,1,'#f2b630');p(11,4,4,1,'#f2b630');p(10,5,6,1,'#f2b630');p(11,6,4,1,'#f2b630');p(5,12,6,3,'#7a4c30');p(4,14,8,1,'#5e3a26');if(lv>0)p(7,0,2,2,'#ffe36e')}
 });return UPIC[key]=outl(c,INK)}

/* ---------- utilitaires d'interface ---------- */
const DK='#4a2c1e';
const ink=(s,x,y,o)=>K.text(s,x,y,Object.assign({color:DK},o||{}));
const fit=(s,w)=>{if(K.textW(s)<=w)return s;while(s.length>2&&K.textW(s+'.')>w)s=s.slice(0,-1);return s+'.'};
function tooltip(s,x,y,w,h){if(K.hit(K.ptr.x,K.ptr.y,x,y,w,h))S.tipQ=s}
function drawTip(){if(!S.tipQ)return;const L=K.textLines(S.tipQ,200,16),w=Math.min(212,Math.max(...L.map(l=>K.textW(l)))+14),h=L.length*14+10;let x=Math.min(W-w-2,K.ptr.x+10),y=Math.min(H-h-2,K.ptr.y+12);K.panel(x,y,w,h);L.forEach((l,i)=>ink(l,x+7,y+5+i*14));S.tipQ=null}
function hudBtn(id,label,x,y,w,h,o){S.hud.push([x,y,w,h]);return K.button(id,label,x,y,w,h,o)}
const hudHit=(x,y)=>S.hud.some(r=>K.hit(x,y,r[0],r[1],r[2],r[3]));
function bar(x,y,w,h,f,col,bg){const c=K.ctx;c.fillStyle=INK;c.fillRect(x-1,y-1,w+2,h+2);c.fillStyle=bg||'#5e3a26';c.fillRect(x,y,w,h);const fw=Math.round(w*clamp(f,0,1));if(fw>0){c.fillStyle=col[0];c.fillRect(x,y,fw,h);c.fillStyle=col[1];c.fillRect(x,y,fw,1)}}

/* ---------- gestion des fenêtres ---------- */
function openUI(id,opt){if(S.ui&&!S.ui.closing)return;S.ui={id,t:0,closing:false,opt:opt||{}};K.sfx.pop()}
function closeUI(){if(S.ui&&!S.ui.closing){S.ui.closing=true;K.sfx.click()}}
function frameUI(w,h,title){const u=S.ui,e=ease(clamp(u.t,0,1)),x=Math.round((W-w)/2),y0=Math.round((H-h)/2),hh2=Math.max(8,Math.round(h*e)),y=Math.round(y0+(h-hh2)/2);
 const c=K.ctx;c.fillStyle='rgba(10,6,16,'+(.5*e)+')';c.fillRect(0,0,W,H);
 K.panel(x,y,w,hh2);if(u.t<1||u.closing)return null;
 c.fillStyle=K.pal.woodD;c.fillRect(x+3,y+3,w-6,18);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x+3,y+3,w-6,1);
 K.text(title,x+w/2,y+4,{align:'c',color:'#fff1d0',shadow:true});
 if(K.button('close','X',x+w-24,y+3,18,16,{color:K.pal.red,dark:'#8a2a1a',size:16}))closeUI();
 S.hud.push([x,y,w,h]);return{x,y,w,h}}

/* ---------- panneau : vendre ---------- */
function uiSell(){const f=frameUI(440,238,K.tr('Comptoir de Mirabelle','Mirabelle’s Counter'));if(!f)return;const{x,y}=f,u=S.ui;
 const list=[];for(let i=1;i<=NI;i++)if(G.bag[i]>0)list.push(i);
 const per=12,sc=u.opt.sc||0;if(K.ptr.wheel)u.opt.sc=clamp(sc+K.ptr.wheel*2,0,Math.max(0,list.length-per));
 const mk2=1+upv('mkt')/100;
 if(!list.length){ink(K.tr('Ton sac est vide.','Your bag is empty.'),x+220,y+70,{align:'c'});ink(K.tr('Creuse dans la grotte pour trouver des trésors !','Dig in the cave to find treasures!'),x+220,y+92,{align:'c'});K.ctx.drawImage(IC.bag.cloneNode?IC.bag:IC.bag,x+214,y+122)}
 list.slice(sc,sc+per).forEach((id,k)=>{const col=k%2,row=k>>1,cx=x+10+col*202,cy=y+28+row*22,m=ITM[id];
  K.ctx.fillStyle=row%2?'rgba(200,160,110,.18)':'rgba(200,160,110,.1)';K.ctx.fillRect(cx,cy,198,20);
  K.ctx.drawImage(ICON[id],cx+3,cy+4);const cs='×'+G.bag[id],ps=K.fmt(Math.floor(m.v*mk2*G.bag[id])),nx=cx+20+K.textW(cs)+6;ink(cs,cx+20,cy+2);ink(fit(N(m.n),cx+195-K.textW(ps)-6-nx),nx,cy+2);ink(ps,cx+195,cy+2,{align:'r',color:'#9a6a10'});
  tooltip(N(m.n)+' : '+Math.floor(m.v*mk2)+' '+K.tr('pièces l’unité','coins each'),cx,cy,198,20)});
 if(list.length>per){if(K.button('up','^',x+416,y+28,18,18,{size:16}))u.opt.sc=Math.max(0,sc-2);if(K.button('dn','v',x+416,y+50,18,18,{size:16}))u.opt.sc=Math.min(list.length-per,sc+2)}
 const val=bagValue();
 K.ctx.fillStyle='rgba(120,80,40,.25)';K.ctx.fillRect(x+10,y+168,420,1);
 ink(K.tr('Sac : ','Bag: ')+bagUsed()+'/'+(S.endless?K.tr('illim.','unl.'):bagCap()),x+14,y+174);
 if(upv('mkt'))ink(K.tr('Bonus marché ×','Market bonus ×')+mk2.toFixed(2),x+14,y+190,{color:'#3f7a35'});
 K.ctx.drawImage(IC.coin,x+230,y+176);ink(K.tr('Total : ','Total: ')+K.fmt(val),x+244,y+174,{color:'#9a6a10'});
 const dis=val<=0;
 if(K.button('sell',K.tr('Vendre tout','Sell all'),x+14,y+208,130,22,{disabled:dis,color:K.pal.green}))doSell(1);
 if(K.button('sell2',K.tr('Vendre x2 (pub)','Sell x2 (ad)'),x+152,y+208,160,22,{disabled:dis,color:K.pal.gold,dark:'#a8761a'})){K.ads.rewarded('double_sale').then(ok=>{if(ok)doSell(2)})}
 K.ctx.drawImage(IC.play,x+158,y+212);tooltip(K.tr('Regarde une pub : cette vente rapporte le double.','Watch an ad: this sale pays double.'),x+152,y+208,160,22)}
function doSell(mul){const v=bagValue()*mul;if(v<=0)return;G.coins+=v;G.st.sold+=v;G.bag.fill(0);S.endless=false;
 for(let i=0;i<14;i++)setTimeout(()=>{K.sfx.coin();K.burst(W/2+(Math.random()-.5)*160,H/2-20,4,{colors:['#ffe36e','#fff6c0','#f2b630'],speed:50,up:60,life:.9})},i*55);
 K.float('+'+K.fmt(v),W/2,H/2-40,'#ffe36e');S.questFlash=0;checkQuests();saveG()}

/* ---------- panneau : établi ---------- */
function uiForge(){const f=frameUI(456,246,K.tr('Établi : améliorations','Workshop: upgrades'));if(!f)return;const{x,y}=f,u=S.ui,c=K.ctx;u.opt.sel=u.opt.sel||0;
 UP.forEach((up,i)=>{const lv=G.up[up.k],max=up.v.length-1,by=y+26+i*30,sel=u.opt.sel===i;
  c.fillStyle=sel?'#e0b46a':'rgba(200,160,110,.18)';c.fillRect(x+8,by,118,28);if(sel){c.fillStyle=INK;c.fillRect(x+8,by,118,1);c.fillRect(x+8,by+27,118,1);c.fillRect(x+8,by,1,28);c.fillRect(x+125,by,1,28)}
  c.drawImage(upIcon(up.k,lv),x+11,by+4);ink(N(up.n),x+34,by+1);for(let l=0;l<max;l++){c.fillStyle=l<lv?'#f2b630':'#b89868';c.fillRect(x+34+l*9,by+17,7,5);c.fillStyle=INK;c.fillRect(x+34+l*9,by+22,7,1)}
  if(lv<max&&G.coins>=up.c[lv+1]){c.fillStyle='#6fae4a';c.fillRect(x+116,by+3,6,6);c.fillStyle=INK;c.fillRect(x+116,by+9,6,1)}
  tooltip(N(up.nm[lv])+' : '+N(up.ef(up.v[lv])),x+8,by,118,28);if(K.ptr.clicked&&K.hit(K.ptr.x,K.ptr.y,x+8,by,118,28)){u.opt.sel=i;K.ptr.clicked=false;K.sfx.click()}});
 const up=UP[u.opt.sel],lv=G.up[up.k],max=up.v.length-1,dx=x+138;
 c.fillStyle='rgba(200,160,110,.16)';c.fillRect(dx-4,y+26,x+W>0?316:0,210);
 c.drawImage(scale2(upIcon(up.k,lv),2),dx+2,y+32);
 ink(N(up.nm[lv]),dx+46,y+32,{size:16,color:'#8a3a10'});ink(N(up.n)+' '+K.tr('niveau ','level ')+(lv+1)+'/'+(max+1),dx+46,y+48);
 ink(N(up.ef(up.v[lv])),dx+46,y+64,{color:'#3f7a35'});
 K.ctx.fillStyle='rgba(120,80,40,.3)';K.ctx.fillRect(dx,y+86,304,1);
 if(lv<max){const cost=up.c[lv+1],can=G.coins>=cost;
  ink(K.tr('Prochain niveau','Next level'),dx,y+94);c.drawImage(scale2(upIcon(up.k,lv+1),2),dx+2,y+112);
  ink(N(up.nm[lv+1]),dx+46,y+114,{color:'#8a3a10'});ink(N(up.ef(up.v[lv+1])),dx+46,y+130,{color:'#3f7a35'});
  if(up.k==='pick')ink(K.tr('Chaque coup creuse plus vite.','Each swing digs faster.'),dx,y+156);
  else if(up.k==='bag')ink(K.tr('Plus de place pour tes trouvailles.','More room for your finds.'),dx,y+156);
  else if(up.k==='oil')ink(K.tr('Ta lanterne brille plus longtemps.','Your lantern burns longer.'),dx,y+156);
  else if(up.k==='light')ink(K.tr('Tu vois plus loin dans le noir.','You see farther in the dark.'),dx,y+156);
  else if(up.k==='rope')ink(K.tr('Descends d’un coup, remonte par la corde.','Drop in fast, climb back up the rope.'),dx,y+156);
  else if(up.k==='lad')ink(K.tr('Échelons gratuits à chaque descente.','Free rungs on every descent.'),dx,y+156);
  else ink(K.tr('Chaque objet se vend plus cher.','Every item sells for more.'),dx,y+156);
  K.ctx.drawImage(IC.coin,dx+2,y+185);ink(K.fmt(cost),dx+16,y+182,{color:can?'#3f7a35':'#a83a2a'});
  if(K.button('buy',can?K.tr('Acheter','Buy'):K.tr('Pas assez','Not enough'),dx+150,y+176,150,26,{disabled:!can,color:K.pal.gold,dark:'#a8761a'})){G.coins-=cost;G.up[up.k]++;K.sfx.good();K.burst(W/2,H/2,24,{colors:['#ffe36e','#fff','#6fae4a'],speed:80,life:.9});toast(N(up.nm[lv+1])+' !');if(up.k==='bag')buildMiner(Math.min(5,G.up.bag));saveG();checkQuests()}
 }else{ink(K.tr('Niveau maximum atteint !','Maximum level reached!'),dx,y+110,{color:'#3f7a35'});c.drawImage(IC.star,dx+120,y+140)}
 ink(K.tr('Pièces : ','Coins: ')+K.fmt(G.coins),dx,y+214,{color:'#9a6a10'});
}

/* ---------- panneau : carnet ---------- */
function uiBook(){const f=frameUI(456,246,K.tr('Carnet de la grotte','Cave notebook'));if(!f)return;const{x,y}=f,u=S.ui,c=K.ctx;u.opt.tab=u.opt.tab||0;
 ['Quêtes|Quests','Collection|Collection','Bientôt|Coming soon'].forEach((s,i)=>{const lab=K.tr(...s.split('|'));if(K.button('tab'+i,lab,x+10+i*114,y+24,110,20,{color:u.opt.tab===i?K.pal.gold:'#b89868',dark:u.opt.tab===i?'#a8761a':'#7a5a38'}))u.opt.tab=i;});
 if(u.opt.tab===0){const order=[];QS.forEach((q,i)=>{if(G.q.indexOf(i)<0)order.push(i)});QS.forEach((q,i)=>{if(G.q.indexOf(i)>=0)order.push(i)});
  const per=7,sc=u.opt.sc||0;if(K.ptr.wheel)u.opt.sc=clamp(sc+K.ptr.wheel,0,Math.max(0,order.length-per));
  order.slice(sc,sc+per).forEach((qi,k)=>{const q=QS[qi],done=G.q.indexOf(qi)>=0,by=y+50+k*22,sel=u.opt.selq===qi;
   c.fillStyle=sel?'#e0b46a':(k%2?'rgba(200,160,110,.18)':'rgba(200,160,110,.1)');c.fillRect(x+10,by,414,21);
   c.drawImage(done?IC.tick:IC.star,x+14,by+5);if(!done){c.globalAlpha=.4;c.fillStyle='#8a7a68';c.fillRect(x+14,by+5,7,7);c.globalAlpha=1;c.drawImage(IC.lock,x+13,by+4)}
   ink(fit(N(q.n),230),x+30,by+3,{color:done?'#6a8a5a':DK});const pr=Math.min(q.g,q.f());
   bar(x+270,by+6,90,8,pr/q.g,done?['#6fae4a','#a8e078']:['#f2b630','#ffe070']);ink(done?'OK':K.fmt(pr)+'/'+K.fmt(q.g),x+420,by+3,{align:'r',color:done?'#3f7a35':DK});
   if(K.ptr.clicked&&K.hit(K.ptr.x,K.ptr.y,x+10,by,414,21)){u.opt.selq=qi;K.ptr.clicked=false;K.sfx.click()}});
  if(order.length>per){if(K.button('qu','^',x+428,y+50,18,18,{size:16}))u.opt.sc=Math.max(0,sc-1);if(K.button('qd','v',x+428,y+72,18,18,{size:16}))u.opt.sc=Math.min(order.length-per,sc+1)}
  const sq=QS[u.opt.selq!=null?u.opt.selq:order[sc]];c.fillStyle='rgba(120,80,40,.3)';c.fillRect(x+10,y+206,434,1);
  ink(N(sq.d),x+14,y+210);ink(K.tr('Récompense : ','Reward: ')+K.fmt(sq.r)+' '+K.tr('pièces','coins'),x+14,y+226,{color:'#9a6a10'});
  ink(G.q.length+'/'+QS.length,x+440,y+226,{align:'r'})}
 else if(u.opt.tab===1){const cols=8;for(let i=1;i<=NI;i++){const k=i-1,cx=x+12+(k%cols)*54,cy=y+52+Math.floor(k/cols)*50,have=G.st.found[i]>0,sel=u.opt.seli===i;
   c.fillStyle=sel?'#e0b46a':'rgba(200,160,110,.2)';c.fillRect(cx,cy,50,46);c.fillStyle=INK;c.fillRect(cx,cy,50,1);c.fillRect(cx,cy+45,50,1);c.fillRect(cx,cy,1,46);c.fillRect(cx+49,cy,1,46);
   if(have)c.drawImage(ICON2[i],cx+13,cy+4);else{c.globalAlpha=.35;c.drawImage(ICON2[i],cx+13,cy+4);c.fillStyle='rgba(60,40,30,.85)';c.fillRect(cx+13,cy+4,26,26);c.globalAlpha=1;ink('?',cx+25,cy+8,{align:'c',color:'#fff1d0'})}
   if(have)ink('×'+G.st.found[i],cx+25,cy+30,{align:'c',size:16});
   if(K.ptr.clicked&&K.hit(K.ptr.x,K.ptr.y,cx,cy,50,46)){u.opt.seli=i;K.ptr.clicked=false;K.sfx.click()}}
  const si=u.opt.seli||0;c.fillStyle='rgba(120,80,40,.3)';c.fillRect(x+10,y+206,434,1);
  if(si){const have=G.st.found[si]>0;ink(have?N(ITM[si].n):'???',x+14,y+210,{color:'#8a3a10'});if(have)ink(K.tr('Valeur : ','Value: ')+ITM[si].v+' '+K.tr('pièces, trouvé dans : ','coins, found in: ')+(ITM[si].s.length?ITM[si].s.map(s=>N(STR[s].n)).join(', '):K.tr('partout, en profondeur','anywhere deep down')),x+14,y+226,{size:16});else ink(K.tr('Pas encore découvert.','Not found yet.'),x+14,y+226)}
  else ink(K.tr('Touche un objet pour le voir. Découverts : ','Tap an item. Discovered: ')+Object.keys(G.st.found).length+'/'+NI,x+14,y+214)}
 else{const L=[['Nouvelles strates : cité enfouie et cristaux de lave','New layers: buried city and lava crystals'],['Compagnons de grotte qui te suivent','Cave companions that follow you'],['Décorer et agrandir le camp','Decorate and expand the camp'],['Plus de créatures amicales et de saisons','More friendly critters and seasons']];
  ink(K.tr('Bientôt dans la grotte…','Coming soon to the cave…'),x+228,y+56,{align:'c',color:'#8a3a10'});L.forEach((l,i)=>{c.drawImage(IC.star,x+30,y+88+i*28);ink(N(l),x+46,y+86+i*28)});ink(K.tr('Merci de jouer ! Reviens souvent.','Thanks for playing! Come back often.'),x+228,y+214,{align:'c'})}}

/* ---------- panneau : puits de corde (début de descente) ---------- */
function uiWell(){const f=frameUI(380,214,K.tr('Le puits de corde','The rope well'));if(!f)return;const{x,y}=f,u=S.ui,c=K.ctx;const lvl=G.up.rope,opts=UP[4].v.slice(0,lvl+1);
 if(u.opt.i==null)u.opt.i=Math.min(opts.length-1,opts.indexOf(G.startD)>=0?opts.indexOf(G.startD):0);const d=opts[u.opt.i];
 ink(K.tr('Choisis ta profondeur de départ.','Choose your starting depth.'),x+190,y+30,{align:'c'});
 if(K.button('l','<',x+24,y+54,30,30,{disabled:u.opt.i<=0,size:32}))u.opt.i--;if(K.button('r','>',x+326,y+54,30,30,{disabled:u.opt.i>=opts.length-1,size:32}))u.opt.i++;
 ink(d+' m',x+190,y+52,{align:'c',size:32,color:'#8a3a10'});ink(N(STR[stratOf(d)].n),x+190,y+82,{align:'c',color:'#3f7a35'});
 ink(K.tr('Améliore ta corde pour descendre plus bas d’un coup.','Upgrade your rope to start deeper.'),x+190,y+104,{align:'c',size:16});
 ink(K.tr('Échelons : ','Rungs: ')+upv('lad')+'    '+K.tr('Huile : ','Oil: ')+upv('oil')+' s    '+K.tr('Sac : ','Bag: ')+upv('bag'),x+190,y+124,{align:'c'});
 if(K.button('bottomless',S.endless?K.tr('Sac sans fond : actif','Bottomless bag: on'):K.tr('Sac sans fond (pub)','Bottomless bag (ad)'),x+60,y+148,260,22,{disabled:S.endless,color:K.pal.gold,dark:'#a8761a'}))K.ads.rewarded('bottomless_bag').then(ok=>{if(ok){S.endless=true;toast(K.tr('Sac sans fond pour cette descente !','Bottomless bag for this descent!'));K.sfx.good()}});
 if(!S.endless)c.drawImage(IC.play,x+64,y+152);tooltip(K.tr('Regarde une pub : ton sac ne se remplit plus pendant toute cette descente.','Watch an ad: your bag never fills up during this descent.'),x+60,y+148,260,22);
 if(K.button('go',K.tr('Descendre !','Descend!'),x+90,y+178,200,28,{size:16})){G.startD=d;closeUI();S.ui.after=()=>beginDescent(d)}}
function beginDescent(d){const p=S.pl;S.lad=upv('lad');S.oil=oilMax();S.startDepth=d;S.deepest=0;S.counted=false;S.diveFound={};S.diveT=0;S.heartDone=false;
 if(d>0){const sp=carveStart(d);p.x=sp.x;p.y=sp.y;S.cam.x=p.x-W/2;S.cam.y=p.y-H/2;K.sfx.whoosh();toast(K.tr('Tu descends par la corde.','You go down the rope.'))}else{p.x=CAMP.puits.x+64;p.y=SURF*T;toast(K.tr('Creuse où tu veux !','Dig anywhere you like!'))}
 p.vx=p.vy=0;saveG()}

/* ---------- panneau : pause ---------- */
function uiPause(){const f=frameUI(260,206,K.tr('Pause','Paused'));if(!f)return;const{x,y}=f;
 if(K.button('res',K.tr('Reprendre','Resume'),x+30,y+30,200,24))closeUI();
 const m=K.sfx.isMuted();if(K.button('snd',m?K.tr('Son : coupé','Sound: off'):K.tr('Son : activé','Sound: on'),x+30,y+60,200,24,{color:K.pal.blue,dark:'#2f6a8a'}))K.sfx.setMuted(!m);
 if(K.button('home',K.tr('Rentrer au camp','Return to camp'),x+30,y+90,200,24,{disabled:S.deepest<4||depthM(S.pl.y)<1,color:'#c08a3a',dark:'#7a5a1a'})){closeUI();S.ui.after=()=>startFade('home')}
 tooltip(K.tr('Remonte tout de suite, mais perd la moitié du sac.','Return at once, but lose half your bag.'),x+30,y+90,200,24);
 if(K.button('title',K.tr('Écran titre','Title screen'),x+30,y+120,200,24,{color:'#8a7a68',dark:'#5a4a3a'})){saveG();closeUI();S.ui.after=()=>{S.mode='title';K.platform.gameplay(false)}}
 if(K.button('reset',K.tr('Effacer la sauvegarde','Erase save'),x+30,y+156,200,24,{color:K.pal.red,dark:'#8a2a1a'})){closeUI();S.ui.after=()=>openUI('reset')}}
function uiReset(){const f=frameUI(300,130,K.tr('Tout effacer ?','Erase everything?'));if(!f)return;const{x,y}=f;
 ink(K.tr('Ta progression sera perdue.','Your progress will be lost.'),x+150,y+34,{align:'c'});ink(K.tr('Cette action est définitive.','This cannot be undone.'),x+150,y+52,{align:'c'});
 if(K.button('no',K.tr('Non, garder','No, keep'),x+20,y+84,120,26))closeUI();
 if(K.button('yes',K.tr('Oui, effacer','Yes, erase'),x+160,y+84,120,26,{color:K.pal.red,dark:'#8a2a1a'})){G=newG();S.endless=false;K.save(G);closeUI();S.ui.after=()=>{newCampWorld(true);S.mode='title';K.platform.gameplay(false)}}}

/* ---------- panneau : résumé de descente ---------- */
function uiSummary(){const f=frameUI(380,214,K.tr('Retour au camp','Back at camp'));if(!f)return;const{x,y}=f,s=S.sum,c=K.ctx;
 ink(s.why==='faint'?K.tr('Ta lanterne s’est éteinte… les lucioles t’ont ramené !','Your lantern went out… the fireflies carried you home!'):K.tr('Tu as retrouvé la lumière du jour. Bravo !','You are back in the daylight. Well done!'),x+190,y+28,{align:'c',size:16});
 ink(K.tr('Profondeur maximale : ','Max depth: ')+s.depth+' m',x+190,y+52,{align:'c',color:'#8a3a10'});
 ink(N(STR[stratOf(s.depth)].n),x+190,y+68,{align:'c',color:'#3f7a35'});
 const ids=Object.keys(s.found);ink(ids.length?K.tr('Trouvé pendant cette descente :','Found this descent:'):K.tr('Rien ramassé cette fois.','Nothing gathered this time.'),x+190,y+92,{align:'c'});
 ids.slice(0,10).forEach((id,i)=>{const cx=x+190-(Math.min(10,ids.length)*30)/2+i*30;c.drawImage(ICON2[id],cx+2,y+112);ink('×'+s.found[id],cx+14,y+140,{align:'c',size:16})});
 if(s.lost)ink(K.tr('La moitié du sac est restée dans la grotte.','Half of your bag stayed in the cave.'),x+190,y+158,{align:'c',color:'#a83a2a'});
 else ink(K.tr('Va au comptoir vendre tes trouvailles.','Visit the counter to sell your finds.'),x+190,y+158,{align:'c'});
 if(K.button('ok',K.tr('Continuer','Continue'),x+110,y+178,160,26)){closeUI();S.ui.after=()=>{if(s.t>60)K.ads.interstitial()}}}

/* ---------- panneau : cadeau du jour ---------- */
function uiGift(){const f=frameUI(320,170,K.tr('Cadeau du jour','Daily gift'));if(!f)return;const{x,y}=f,u=S.ui,c=K.ctx;const avail=G.gift!==dayKey();
 if(avail&&!u.opt.got){c.drawImage(scale2(SPR.chest,2),x+142,y+34);ink(K.tr('Un petit cadeau t’attend, gratuit !','A little gift awaits, free!'),x+160,y+86,{align:'c'});
  if(K.button('open',K.tr('Ouvrir','Open'),x+100,y+112,120,28,{color:K.pal.gold,dark:'#a8761a'})){G.gift=dayKey();const g=30+Math.floor(Math.random()*40)+Math.floor(G.st.maxD*.8);G.coins+=g;u.opt.got={g};
   const id=1+Math.floor(Math.random()*8);if(G.bag[id]!==undefined&&bagUsed()<bagCap()){G.bag[id]++;G.st.found[id]=(G.st.found[id]||0)+1;u.opt.got.id=id}
   S.oil=oilMax();K.sfx.good();K.burst(W/2,H/2,40,{colors:['#ffe36e','#fff','#ff9ac8','#8af0f0'],speed:90,life:1.1});saveG()}}
 else if(u.opt.got){ink(K.tr('Tu reçois :','You receive:'),x+160,y+36,{align:'c'});c.drawImage(IC.coin,x+112,y+66);ink('+'+u.opt.got.g,x+128,y+62,{size:32,color:'#9a6a10'});
  if(u.opt.got.id){c.drawImage(ICON2[u.opt.got.id],x+104,y+100);ink(N(ITM[u.opt.got.id].n),x+138,y+104)}
  if(K.button('ok','OK',x+100,y+132,120,26))closeUI()}
 else{ink(K.tr('Le cadeau du jour est déjà pris.','Today’s gift is already taken.'),x+160,y+50,{align:'c'});ink(K.tr('Reviens demain !','Come back tomorrow!'),x+160,y+72,{align:'c'});if(K.button('ok','OK',x+100,y+110,120,26))closeUI()}}

/* ---------- Mirabelle ---------- */
const MIRA_L=[
['Bienvenue au camp, petit(e) mineur(se) ! Je suis Mirabelle.','Welcome to camp, little miner! I’m Mirabelle.'],
['Creuse dans la grotte, ramasse des trésors, puis vends-les à mon comptoir.','Dig into the cave, gather treasures, then sell them at my counter.'],
['À l’établi, tu peux améliorer ta pioche, ton sac, ta lanterne et plus encore.','At the workshop you can upgrade your pickaxe, bag, lantern and more.'],
['Ta lanterne s’épuise en bas. Les lucioles et les cristaux de lumière la rechargent.','Your lantern runs low down there. Fireflies and light crystals recharge it.'],
['Si tu es coincé(e), maintiens la direction du haut contre une paroi : tu grimperas avec ta pioche.','If you’re stuck, hold up against a wall: you’ll climb with your pickaxe.'],
['Les petites bêtes sont gentilles. Touche-les pour les caresser !','The little critters are friendly. Tap them to pet them!'],
['Le gravier tombe parfois, mais ça ne fait que « boing ». Promis.','Gravel sometimes falls, but it only goes “boing”. Promise.'],
['Une corde bien longue te laisse descendre d’un coup. Regarde le puits !','A long rope lets you drop in fast. Check out the well!'],
['On raconte qu’un Cœur lumineux bat tout au fond de la grotte…','They say a glowing Heart beats at the very bottom of the cave…'],
['Dans la glace, la lanterne brûle plus vite. Prévois de l’huile !','In the ice, the lantern burns faster. Bring extra oil!'],
['Regarde ton carnet : il y a plein de quêtes pour gagner des pièces.','Check your notebook: plenty of quests to earn coins.'],
['Le lac est calme : nage, ça ne coûte rien. Les perles y brillent.','The lake is calm: swim, it’s free. Pearls shine down there.']];
function miraTalk(){const i=G.intro<MIRA_L.length?G.intro++:(Math.random()*MIRA_L.length|0);S.miraLine=N(MIRA_L[i]);S.miraT=6;K.sfx.tone(520,.05,{type:'triangle',vol:.08});K.sfx.tone(640,.06,{type:'triangle',vol:.08,delay:.06})}

/* ---------- HUD de descente et du camp ---------- */
function drawHUD(){const c=K.ctx,p=S.pl,m=depthM(p.y),inCave=m>=1;
 S.hud=S.hud.filter(r=>r.keep);
 if(inCave){
  K.panel(3,3,152,64);c.drawImage(IC.depth,9,9);ink(m+' m',24,6);c.drawImage(IC.coin,84,9);ink(K.fmt(G.coins),96,6,{color:'#9a6a10'});
  c.drawImage(IC.lamp,9,26);const of=S.oil/oilMax();bar(24,29,78,9,of,of<.25&&((K.t*4|0)&1)?['#e8503a','#ff9a8a']:['#f2b630','#ffe070']);ink(Math.ceil(S.oil)+'',108,23,{color:of<.25?'#c83a2a':DK});
  c.drawImage(IC.bag,9,44);const bf=S.endless?1:bagUsed()/bagCap();bar(24,47,78,9,bf,S.endless?['#8af0f0','#d8ffff']:(bf>=1?['#e8503a','#ff9a8a']:['#6fae4a','#a8e078']));ink(S.endless?K.tr('illim.','unl.'):bagUsed()+'/'+bagCap(),108,41,{size:16});
  tooltip(K.tr('Lanterne : l’huile baisse avec le temps et quand tu creuses.','Lantern: oil drops over time and while digging.'),3,22,152,20);tooltip(K.tr('Sac : tes trouvailles. Remonte les vendre.','Bag: your finds. Go up to sell them.'),3,42,152,22);
  // offres
  if(S.oil<oilMax()*.5&&hudBtn('adoil',K.tr('Lanterne pleine','Full lantern'),3,72,152,20,{color:K.pal.gold,dark:'#a8761a'})){K.ads.rewarded('full_lantern').then(ok=>{if(ok){S.oil=oilMax();K.sfx.good();K.float(K.tr('Lanterne pleine !','Lantern full!'),p.x,p.y-30,'#ffe890')}})}
  else if(!S.endless&&bagUsed()>=bagCap()*.7&&hudBtn('adbag',K.tr('Sac sans fond','Bottomless bag'),3,72,152,20,{color:K.pal.gold,dark:'#a8761a'})){K.ads.rewarded('bottomless_bag').then(ok=>{if(ok){S.endless=true;K.sfx.good();toast(K.tr('Sac sans fond pour cette descente !','Bottomless bag for this descent!'))}})}
  if((S.oil<oilMax()*.5)||(!S.endless&&bagUsed()>=bagCap()*.7))c.drawImage(IC.play,8,76);
  // jauge de profondeur
  const gx=W-9,gy=30,gh=200;for(let s=0;s<6;s++){const a=STR[s].top,b=s<5?STR[s+1].top:DR;c.fillStyle=STR[s].ico;c.fillRect(gx,gy+Math.round(a/DR*gh),5,Math.round((b-a)/DR*gh));}c.fillStyle=INK;c.fillRect(gx-1,gy-1,1,gh+2);c.fillRect(gx+5,gy-1,1,gh+2);c.fillRect(gx-1,gy-1,7,1);c.fillRect(gx-1,gy+gh,7,1);
  const my=gy+Math.round(clamp(m/DR,0,1)*gh);c.fillStyle='#fff';c.fillRect(gx-3,my-1,11,3);c.fillStyle=INK;c.fillRect(gx-4,my-2,13,1);c.fillRect(gx-4,my+2,13,1);
  // corde
  if(world.ropeX>=0){const rx=world.ropeX*T+8,dx=rx-p.x;if(Math.abs(dx)>70){const left=dx<0;c.drawImage(upIcon('rope',1),left?4:W-40,H-70);ink(Math.abs(Math.round(dx/T))+'',left?24:W-60,H-68,{color:'#fff6e0',shadow:true});}}
 }else{
  K.panel(3,3,150,40);c.drawImage(IC.coin,10,9);ink(K.fmt(G.coins),24,6,{color:'#9a6a10'});c.drawImage(IC.bag,84,9);ink(S.endless?K.tr('illim.','unl.'):bagUsed()+'/'+bagCap(),98,6);
  ink(K.tr('Valeur : ','Worth: ')+K.fmt(bagValue()),24,22,{color:'#9a6a10'});tooltip(K.tr('Valeur de ton sac au comptoir.','Value of your bag at the counter.'),3,3,150,40);
  const gift=G.gift!==dayKey(),labels=[['sell','Vendre','Sell'],['forge','Améliorer','Upgrade'],['book','Carnet','Notebook'],['well','Descendre','Descend']];if(gift)labels.unshift(['gift','Cadeau','Gift']);
  const bw=gift?88:106;labels.forEach((l,i)=>{const bx=8+i*(bw+6),wl=l[0]==='well',gf=l[0]==='gift';if(hudBtn('cb'+l[0],K.tr(l[1],l[2]),bx,H-26,bw,22,{color:wl?K.pal.green:gf?K.pal.red:'#c08a3a',dark:wl?K.pal.greenD:gf?'#8a2a1a':'#7a5a1a'}))openUI(l[0])});
 }
 // boutons en haut à droite
 K.muteButton(W-30,4);S.hud.push([W-30,4,26,18]);
 if(hudBtn('pause','II',W-58,4,26,18,{color:'#8a7a68',dark:'#5a4a3a'}))openUI('pause');
 if(inCave){if(hudBtn('lad','',W-76,H-30,72,26,{color:'#b57c4e',dark:'#7a4c30'}))placeLadder();c.drawImage(upIcon('lad',0),W-74,H-29);K.text('x'+S.lad,W-52,H-26,{size:16,color:'#fff',shadow:'#5e3a26'});K.text('E',W-14,H-26,{size:16,color:'#ffe9b0',shadow:'#5e3a26'});tooltip(K.tr('Pose des échelons au-dessus de toi (touche E).','Place rungs above you (key E).'),W-76,H-30,72,26)}
 if(!inCave&&S.near)drawNear();
}
function drawNear(){const r=S.nearR;if(!r||S.miraT>0)return;const x=Math.round(r.x+r.w/2+S.ox),y=Math.round(r.y+S.oy)-16+Math.round(Math.sin(K.t*4)*2);const s=N(r.lab);K.text(s,x,y,{align:'c',color:'#fff6e0',outline:INK});K.ctx.drawImage(IC.arrow,x-1,y+16)}
function drawBubble(){if(S.miraT<=0)return;const x=CAMP.mira.x+S.ox+8;if(x<-30||x>W+30)return;const y=CAMPY+S.oy-30,L=K.textLines(S.miraLine,170,16),w=186,h=L.length*14+12,bx=clamp(x-w/2,4,W-w-4),by=y-h-4;K.panel(bx,by,w,h);L.forEach((l,i)=>ink(l,bx+8,by+6+i*14));K.ctx.fillStyle=INK;K.ctx.fillRect(Math.round(x)-2,by+h,5,1);K.ctx.fillStyle=K.pal.cream;K.ctx.fillRect(Math.round(x)-1,by+h-1,3,2)}
function drawToasts(){let y=26;for(const t of TOASTS){const a=Math.min(1,t.t*4,(4.2-t.t)*2),w=K.textW(t.s)+18;K.ctx.globalAlpha=Math.max(0,a);K.panel(Math.round(W/2-w/2),y,w,20,t.k==='q'?{fill:'#fff0b0',border:'#a8761a'}:{});ink(t.s,W/2,y+3,{align:'c'});K.ctx.globalAlpha=1;y+=23}}
function drawBanner(){const b=S.banner;if(!b)return;const a=Math.min(1,b.t*2,(3.4-b.t)*1.5);if(a<=0)return;K.ctx.globalAlpha=a;K.text(b.s,W/2,150,{size:32,align:'c',color:'#fff1d0',outline:INK});K.text(b.sub,W/2,186,{align:'c',color:'#ffe9b0',outline:INK});K.ctx.globalAlpha=1}
function drawTip2(){if(!S.tip||S.tipT<=0)return;const a=Math.min(1,S.tipT*2),L=K.textLines(S.tip,270,16),w=286,h=L.length*14+12,tx=Math.round((W-w)/2)-34,ty=H-h-6;K.ctx.globalAlpha=a*.95;K.panel(tx,ty,w,h,{fill:'#fff6d8'});L.forEach((l,i)=>ink(l,tx+8,ty+6+i*14));K.ctx.globalAlpha=1}

/* ---------- retour au camp ---------- */
const SPAWN_X=250;
function newCampWorld(){G.seed=(Math.random()*1e9)|0;world=genWorld(G.seed);S.fx.length=0}
function startFade(why){if(S.fade)return;S.fade={t:0,why,did:false};if(why==='faint')K.sfx.tone(320,1.2,{to:70,type:'sine',vol:.14})}
function doReturn(why){const p=S.pl;let lost=false;
 if(why==='faint'||why==='home'){let rm=Math.ceil(bagUsed()/2);lost=rm>0;while(rm>0){const ids=[];for(let i=1;i<=NI;i++)if(G.bag[i]>0)ids.push(i);if(!ids.length)break;G.bag[ids[Math.random()*ids.length|0]]--;rm--}}
 S.sum={why,depth:S.deepest,found:S.diveFound,lost,t:S.diveT};
 newCampWorld();p.x=why==='up'?clamp(p.x,20,WPX-20):SPAWN_X;p.y=SURF*T;p.vx=p.vy=0;p.climb=false;p.dig=null;p.stun=0;
 S.oil=oilMax();S.lad=upv('lad');S.endless=false;S.deepest=0;S.counted=false;S.stratIdx=-1;S.diveFound={};S.diveT=0;
 K.platform.score(G.st.maxD);saveG();openUI('summary')}

/* ---------- mises à jour ---------- */
function ambient(){let k;const m=depthM(S.pl.y);if(m<1)k=S.sky.n>.4?'night':'birds';else{const s=stratOf(m);k=s===3?'wind':s===4?'water':'cave'}if(k!==S.ambK){S.ambK=k;K.sfx.ambient(k)}}
function updCam(dt,snap){const p=S.pl,tx=clamp(p.x-W/2,0,WPX-W),ty=clamp(p.y-14-H/2,0,HPX-H);const k=snap?1:Math.min(1,dt*7);S.cam.x+=(tx-S.cam.x)*k;S.cam.y+=(ty-S.cam.y)*k}
function activate(id){if(id==='sell')openUI('sell');else if(id==='forge')openUI('forge');else if(id==='mira')miraTalk();else if(id==='gift')openUI('gift');else if(id==='well')openUI('well')}
function updTips(dt){const m=depthM(S.pl.y),p=S.pl;if(S.tipT>0)S.tipT-=dt;if(S.tipT>0||S.ui)return;
 const T2=[[1,m>=1,'Maintiens ton doigt (ou la souris) du côté où tu veux aller : ce qui bloque est creusé. Clavier : flèches ou WASD.','Hold your finger (or mouse) toward where you want to go: whatever blocks you is dug. Keyboard: arrows or WASD.'],
 [2,m>=6,'Pour remonter : maintiens la direction du haut contre une paroi pour grimper à la pioche, ou pose des échelons avec le bouton ou la touche E.','To climb back: hold the up direction against a wall to climb with your pickaxe, or place rungs with the button or the E key.'],
 [4,S.oil<oilMax()*.5&&m>=2,'Ta lanterne baisse ! Les lucioles et les cristaux de lumière la rechargent. Remonte avant qu’elle s’éteigne.','Your lantern is dimming! Fireflies and light crystals recharge it. Climb back before it goes out.'],
 [8,!S.endless&&bagUsed()>=bagCap()*.7&&m>=2,'Ton sac est presque plein : remonte vendre tes trouvailles au comptoir.','Your bag is almost full: head up and sell your finds at the counter.']];
 for(const t of T2)if(t[1]&&!(G.tips&t[0])){G.tips|=t[0];S.tip=K.tr(t[2],t[3]);S.tipT=8;return}}

function update(dt){
 S.tod+=dt/420;S.sky=skyAt(S.tod%1);
 for(let i=TOASTS.length-1;i>=0;i--){TOASTS[i].t+=dt;if(TOASTS[i].t>4.2)TOASTS.splice(i,1)}
 if(S.banner){S.banner.t+=dt;if(S.banner.t>3.4)S.banner=null}
 if(S.ui){const u=S.ui;if(u.closing){u.t-=dt*6;if(u.t<=0){const a=u.after;S.ui=null;if(a)a()}}else u.t=Math.min(1,u.t+dt*5);if(K.keyPressed.Escape)closeUI()}
 else if(S.mode==='play'&&K.keyPressed.Escape&&!S.fade)openUI('pause');
 if(S.mode==='title')return;
 const act=!S.ui&&!S.fade;if(act!==S.lastAct){S.lastAct=act;K.platform.gameplay(act)}
 if(S.fade){S.fade.t+=dt;if(!S.fade.did&&S.fade.t>=.6){S.fade.did=true;doReturn(S.fade.why)}if(S.fade.t>=1.3)S.fade=null}
 if(S.miraT>0)S.miraT-=dt;if(S.fullT>0)S.fullT-=dt;if(S.shake>0)S.shake=Math.max(0,S.shake-dt);if(S.questFlash>0)S.questFlash-=dt;
 const p=S.pl;
 if(!S.ui){
  // direction : clavier ou doigt maintenu
  if(K.ptr.pressed){S.steerOnHud=hudHit(K.ptr.x,K.ptr.y);S.steer=!S.steerOnHud}if(!K.ptr.down)S.steer=false;
  S.inp=S.fade?{ix:0,up:false,dn:false}:readInput();
  const m=depthM(p.y);
  if(m<1){ // le camp
   S.near=null;S.nearR=null;const rects=campRects();for(const r of rects){if(Math.abs(p.x-(r.x+r.w/2))<Math.max(26,r.w/2+6)){S.near=r.id;S.nearR=r;break}}
   if(K.ptr.clicked&&!S.steerOnHud&&!S.fade){const wx=K.ptr.x+S.cam.x,wy=K.ptr.y+S.cam.y;for(const r of rects)if(K.hit(wx,wy,r.x-4,r.y-8,r.w+8,r.h+12)){activate(r.id);K.ptr.clicked=false;S.steer=false;break}}
   if(S.near&&(K.keyPressed.KeyE||K.keyPressed.Enter)&&!S.fade)activate(S.near);
   if(G.intro===0&&!S.introDone&&S.mode==='play'){S.introDone=true;setTimeout(()=>{if(G.intro===0&&S.mode==='play')miraTalk()},700)}
  }else{S.diveT+=dt;S.near=null}
  updPlayer(dt);updRocks(dt);updCrit(dt);updEvents(dt);updTips(dt);
  if(m>=1){const si=stratOf(m);if(si!==S.stratIdx){S.stratIdx=si;S.banner={s:N(STR[si].n),sub:m+' m',t:0};if(si>0)K.sfx.tone(520,.4,{type:'sine',vol:.06,to:700})}}
  if(S.deepest>=4&&p.y<=SURF*T+1&&!S.fade&&m<1)startFade('up');
 }
 // couleur ambiante lissée
 const tg=STR[S.stratIdx<0?0:S.stratIdx].amb;for(let i=0;i<3;i++)S.ambC[i]+=(tg[i]-S.ambC[i])*Math.min(1,dt*1.5);S.amb=S.ambC.map(v=>v|0).join(',');
 updCam(dt,false);ambient();
 if(S.shake<=0)S.shake=0;
}

/* ---------- écran titre ---------- */
function renderTitle(){const c=K.ctx;S.hud=[];LIGHTS=[];const tk=K.t;
 c.fillStyle='#0e0814';c.fillRect(0,0,W,H);const cols=30,rows=17;
 const solid=(x,y)=>y<=1||x<=0||x>=cols-1||y>=14||(y<=2&&(x%7<3))||(y>=13&&x%5<2&&x>3);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const hv=hh(x,y)&3;if(solid(x,y)){const k=y<3?1:y>=13?3:3;c.drawImage(TILES[y>=13?6:k][hv],x*T,y*T);const m=(y>0&&!solid(x,y-1)?1:0)|(!solid(x+1,y)?2:0)|(!solid(x,y+1)?4:0)|(x>0&&!solid(x-1,y)?8:0);if(m)c.drawImage(EDGE[m],x*T,y*T)}else c.drawImage(WALL[2][hv],x*T,y*T)}
 // stalactites, champignons, gemmes
 for(let x=2;x<cols-2;x++){if(hh(x,3)%3===0)c.drawImage(DEC.stal[x%3],x*T,3*T);if(hh(x,12)%4===0&&!solid(x,12))c.drawImage(DEC.mite[x%3],x*T,12*T)}
 [[4,12,0],[9,12,1],[21,12,2],[26,12,0]].forEach(([x,y,v])=>{c.drawImage(DEC.big[v],x*T,y*T-8+ (v?0:0));addLight(x*T+8,y*T-2,46,['#5af0d8','#c898ff','#70ff9a'][v],1)});
 [[3,8,6],[26,6,8],[14,2,11],[12,13,12],[22,13,14],[2,5,6]].forEach(([x,y,id])=>{c.drawImage(ICON[id],x*T+2,y*T+2);addLight(x*T+8,y*T+8,34,ITM[id].gl[1],1)});
 // camp des héros
 c.drawImage(SPR.flame[fl3(tk)],232,14*T-19);c.drawImage(SPR.logs,229,14*T-6);addLight(239,14*T-10,70+Math.sin(tk*12)*3,'#ff9a40',1);
 if(!S.tm){S.tm=true;buildMiner(Math.min(5,G.up.bag))}
 c.drawImage(minerSet.idle[Math.floor(tk*1.6)&1][0],196,14*T-23);c.drawImage(MIRA[Math.floor(tk*1.3)&1],262,14*T-22);addLight(214,14*T-9,60,'#ffb050',1);
 for(let i=0;i<22;i++){const x=(i*61+Math.sin(tk*.5+i)*24)%W,y=60+((i*37)%190)+Math.sin(tk*.8+i*2)*12,a=.5+.5*Math.sin(tk*3+i*1.3);c.globalAlpha=.4+.6*a;c.fillStyle='#e8ff90';c.fillRect(Math.round(x),Math.round(y),2,2);c.globalAlpha=1;addLight(x,y,16+a*6,'#e8ff80',.9)}
 S.amb='10,6,20';drawDark(0,0,.8);
 // logo
 c.globalCompositeOperation='lighter';c.drawImage(lightSpr(120,'#ffe890'),W/2-120,70-120+0);c.globalCompositeOperation='source-over';
 K.text('La Grotte',W/2,22,{size:32,align:'c',color:'#ffe9a0',outline:INK});K.text('aux Lucioles',W/2,56,{size:32,align:'c',color:'#d8ff90',outline:INK});
 K.text(K.tr('Creuse, cueille, éclaire la nuit des profondeurs','Dig, forage and light up the deep dark'),W/2,96,{align:'c',color:'#fff1d0',outline:INK});
 for(let i=0;i<3;i++){const a=.5+.5*Math.sin(tk*4+i*2);c.globalAlpha=.5+.5*a;c.fillStyle='#fff6a0';c.fillRect(W/2-148+i*8+ (i*3),30-i*3+Math.round(Math.sin(tk*2+i)*2),2,2);c.fillRect(W/2+140-i*9,70+i*4+Math.round(Math.sin(tk*2.4+i)*2),2,2);c.globalAlpha=1}
 const has=G.st.dives>0||G.coins!==20||Object.keys(G.st.found).length>0;
 if(!S.ui){
  if(K.button('play',has?K.tr('Continuer','Continue'):K.tr('Jouer','Play'),W/2-70,126,140,32,{size:32}))startGame();
  K.muteButton(W-30,4);
  if(K.button('rst',K.tr('Effacer la sauvegarde','Erase save'),6,H-22,168,18,{color:'#8a7a68',dark:'#5a4a3a',size:16}))openUI('reset');
 }
 K.text('v1.0',W-6,H-18,{align:'r',color:'#a89a86'})}

function startGame(){S.mode='play';S.tm=false;K.sfx.good();S.ambK='';S.introDone=false;updCam(0,true);S.pl.vx=0}

/* ---------- rendu général ---------- */
function render(){
 S.hud=[];
 if(S.mode==='title'){renderTitle()}
 else{renderWorld();drawBubble();const px=K.ptr.x,py=K.ptr.y;if(S.ui||S.fade){K.ptr.x=-99;K.ptr.y=-99}drawHUD();K.ptr.x=px;K.ptr.y=py;drawToasts();drawBanner();if(!S.ui)drawTip2()}
 const u=S.ui;if(u){({sell:uiSell,forge:uiForge,book:uiBook,well:uiWell,pause:uiPause,reset:uiReset,summary:uiSummary,gift:uiGift})[u.id]()}
 if(S.fade){const f=S.fade,a=f.t<.6?f.t/.6:1-(f.t-.6)/.7;K.ctx.fillStyle='rgba(8,5,14,'+clamp(a,0,1)+')';K.ctx.fillRect(0,0,W,H);if(f.t>.3&&f.t<1.1){K.text(f.why==='faint'?K.tr('Les lucioles te ramènent au camp…','The fireflies carry you back to camp…'):K.tr('Retour au camp…','Back to camp…'),W/2,H/2-8,{align:'c',color:'#ffe9b0'})}}
 drawTip()}

/* ---------- démarrage ---------- */
K.start(async()=>{
 const had=loadG();if(G.sound===0)K.sfx.setMuted(true);
 buildHills();buildCampDecor();buildMiner(Math.min(5,G.up.bag));
 S.dk=K.canvas(W,H);S.dkx=S.dk.getContext('2d');S.sky=skyAt(.12);S.pl=newPl(SPAWN_X,SURF*T);
 const q=location.search;
 if(q.indexOf('demo=1')>=0){G.coins=99999;G.up={pick:3,bag:3,oil:3,light:3,rope:3,lad:3,mkt:2};G.st.maxD=70;G.st.dives=6;G.st.sold=800;for(let i=1;i<=NI;i+=1){if(i%3){G.st.found[i]=2+i%4;G.st.col[ITM[i].cat]=(G.st.col[ITM[i].cat]||0)+2}G.bag[i]=i%4===0?0:(i%5===0?2:1)}G.q=[];QS.forEach((q,i)=>{if(q.f()>=q.g)G.q.push(i)});G.tips=15;G.intro=3;G.st.pets=3;buildMiner(3)}
 if(q.indexOf('fresh=1')>=0){G=newG()}
 if(had&&G.dive&&G.dive.seed&&G.dive.t&&q.indexOf('demo=1')<0){const d=G.dive;world=genWorld(d.seed);for(let i=0;i<world.t.length;i++){world.t[i]=d.t.charCodeAt(i)-48;world.it[i]=d.it.charCodeAt(i)-48}world.ropeX=d.rx;S.pl=newPl(d.x,d.y);S.oil=d.oil;S.lad=d.lad;S.endless=!!d.end;S.startDepth=d.sd;S.deepest=d.dp||0;S.counted=true}
 else{newCampWorld();S.oil=oilMax();S.lad=upv('lad')}
 S.cam.x=clamp(S.pl.x-W/2,0,WPX-W);S.cam.y=clamp(S.pl.y-14-H/2,0,HPX-H);
 K.onPause=p=>{if(p&&S.pl)saveG()};K.autosave(snap,8);
 if(q.indexOf('play=1')>=0)startGame();
 window.__game={S,get G(){return G},set G(v){G=v},get world(){return world},K,genWorld,
  tp(m,x){x=x||24;const cx=x,cy=SURF+m;for(let dy=-2;dy<=1;dy++)for(let dx=-2;dx<=2;dx++){const i=(cy+dy)*WC+cx+dx;world.t[i]=dy===1?STR[world.sm[i]].tile:0}S.pl.x=cx*T+8;S.pl.y=(cy+1)*T;S.pl.vy=0;S.cam.x=clamp(S.pl.x-W/2,0,WPX-W);S.cam.y=clamp(S.pl.y-14-H/2,0,HPX-H);S.deepest=Math.max(S.deepest,m);S.stratIdx=-1},
  open:openUI,sim(n,dt){dt=dt||.033;for(let i=0;i<n;i++){K.dt=dt;K.t+=dt;update(dt);K.updateParts(dt);K.ptr.clicked=false;K.keyPressed={}}},render,startGame,save:saveG,STR,ITM,QS,UP,collect,placeLadder,beginDescent,doReturn};
 K.run(update,render);
});
})();
