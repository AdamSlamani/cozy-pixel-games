/* Facteur Hibou : arcade de vol cozy pixel. Original. */
(function(){
'use strict';
const W=480,H=270,TAU=Math.PI*2;
K.init({w:W,h:H,id:'facteur-hibou',title:'Facteur Hibou'});
const C=K.ctx,P=K.pal,F=Math.floor,R=Math.round,ab=Math.abs,sin=Math.sin,cos=Math.cos,mn=Math.min,mx=Math.max,cl=K.clamp,sqrt=Math.sqrt;
const L=a=>K.lang==='fr'?a[0]:a[1];
const Q=new URLSearchParams(location.search);
const DEMO=Q.has('demo');
const INK='#2b1a1a';
/* ---------- helpers de dessin pixel ---------- */
function mk(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;if(fn)fn(x,c);return c;}
function rc(x,col,a,b,w,h){x.fillStyle=col;x.fillRect(a,b,w,h);}
function el(x,col,cx,cy,rx,ry){x.fillStyle=col;for(let j=-F(ry);j<=F(ry);j++){const k=F(rx*sqrt(mx(0,1-(j*j)/(ry*ry+0.3)))+0.5);x.fillRect(cx-k,cy+j,k*2+1,1);}}
function ln(x,col,x0,y0,x1,y1,t){x.fillStyle=col;const n=mx(ab(x1-x0),ab(y1-y0))|0||1,s=t||1;for(let i=0;i<=n;i++)x.fillRect(R(x0+(x1-x0)*i/n),R(y0+(y1-y0)*i/n),s,s);}
function ring(x,col,cx,cy,r){x.fillStyle=col;for(let a=0;a<TAU;a+=0.18)x.fillRect(R(cx+cos(a)*r),R(cy+sin(a)*r),1,1);}
function ol(c,col){const t=mk(c.width,c.height,x=>{x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);});return mk(c.width+2,c.height+2,x=>{for(const[dx,dy]of[[0,1],[2,1],[1,0],[1,2]])x.drawImage(t,dx,dy);x.drawImage(c,1,1);});}
function crop(c){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1;for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(d[(j*c.width+i)*4+3]>0){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j;}if(x1<0)return c;return mk(x1-x0+1,y1-y0+1,t=>t.drawImage(c,-x0,-y0));}
function scl(c,k){return mk(c.width*k,c.height*k,x=>x.drawImage(c,0,0,c.width*k,c.height*k));}
function hx(c){return[parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)];}
function mix(a,b,t){const A=hx(a),B=hx(b);return'#'+[0,1,2].map(i=>('0'+R(A[i]+(B[i]-A[i])*t).toString(16)).slice(-2)).join('');}
function hazeC(c,col,a){return mk(c.width,c.height,x=>{x.drawImage(c,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=a;x.fillStyle=col;x.fillRect(0,0,c.width,c.height);});}
function dith(x,col,a,b,w,h,ph){x.fillStyle=col;for(let j=0;j<h;j++)for(let i=(j+(ph||0))&1;i<w;i+=2)x.fillRect(a+i,b+j,1,1);}
const SP={};
/* le glyphe % de la police est illisible en 16 px : on le dessine à la main */
const _t=K.text,_w=K.textW;
K.textW=(s,size)=>{s=String(s);if(s.indexOf('%')<0)return _w(s,size);const ps=s.split('%'),pw=(size||16)>=32?14:8;let w=0;ps.forEach((p,i)=>{if(p)w+=_w(p,size);if(i<ps.length-1)w+=pw;});return w;};
K.text=function(str,x,y,o){str=String(str);if(str.indexOf('%')<0)return _t(str,x,y,o);o=o||{};const size=o.size||16,k=size>=32?2:1,pw=k*7+1,ps=str.split('%'),tw=K.textW(str,size),oo=Object.assign({},o,{align:'l'});let px=x;if(o.align==='c')px=x-tw/2;else if(o.align==='r')px=x-tw;px=px|0;
  const pat=['##...#','##..#.','...#..','..#...','..#...','.#..##','#...##'];
  ps.forEach((p,i)=>{if(p)px+=_t(p,px,y,oo);if(i<ps.length-1){const yy=(y|0)+2*k;const col=o.color||'#fff6e0';const sh=o.outline||(o.shadow&&(o.shadow===true?'#2b1a1a':o.shadow));
    if(o.alpha!=null)C.globalAlpha=o.alpha;pat.forEach((r,j)=>{for(let c=0;c<6;c++)if(r[c]==='#'){if(sh){C.fillStyle=sh;C.fillRect(px+c*k+(o.outline?0:0),yy+j*k+(o.outline?0:1),k,k);}}});
    pat.forEach((r,j)=>{for(let c=0;c<6;c++)if(r[c]==='#'){C.fillStyle=col;C.fillRect(px+c*k,yy+j*k,k,k);}});if(o.alpha!=null)C.globalAlpha=1;px+=pw;}});return tw;};
/* ---------- hibou ---------- */
function wing(x,f){const ang=[-2.1,-2.95,2.25][f]!==undefined?[-2.1,-2.95,2.25][f]:-2.5,len=12,px=12,py=16,dx=cos(ang),dy=sin(ang),nx=-dy,ny=dx;
  for(let i=0;i<=len;i++){const th=2+R(2.4*sin(Math.PI*(i+1.5)/(len+3)));const cx=px+dx*i,cy=py+dy*i;
    for(let k=-th;k<=th;k+=0.5){const X=R(cx+nx*k*0.62),Y=R(cy+ny*k*0.62);x.fillStyle=k<=-th+0.5?'#b98558':(k>=th-0.5||i>len-3)?'#5e3a26':(i%4===2?'#7a4d2e':'#8a5a3a');x.fillRect(X,Y,1,1);}}}
function drawOwl(x,f,eq,hurt){
  const D='#5e3a26',M='#8a5a3a',B='#b98558',cr='#f6e7c1',cd='#d9b57a';
  const plc=eq.plume&&({gold:['#f2b630','#ffe08a'],azure:['#3f8fd0','#a8dcf5'],scarlet:['#c0392b','#f59a80']})[eq.plume];
  if(plc){ln(x,plc[0],7,16,0,11,2);ln(x,plc[1],7,16,1,12,1);ln(x,plc[0],7,19,0,20,2);}
  rc(x,D,1,15,8,5);rc(x,M,2,15,7,3);rc(x,B,3,15,5,1);rc(x,'#3b2418',1,19,8,1);
  rc(x,'#e29a2a',10,24,4,2);rc(x,'#e29a2a',17,24,4,2);
  el(x,M,14,17,9,7);el(x,B,12,14,6,3);el(x,cr,17,19,5,5);
  for(const[a,b]of[[15,16],[19,16],[17,19],[14,21],[20,20],[17,22]]){rc(x,cd,a,b,2,1);rc(x,cd,a+1,b+1,1,1);}
  if(eq.bag)ACC[eq.bag](x,f);
  wing(x,f);
  el(x,M,17,9,10,7);el(x,B,16,4,6,2);
  rc(x,D,8,1,3,5);rc(x,M,9,0,2,4);rc(x,D,24,1,3,5);rc(x,M,24,0,2,4);
  el(x,cd,13,10,5,5);el(x,cd,21,10,5,5);el(x,cr,13,10,4,4);el(x,cr,21,10,4,4);
  if(hurt){ln(x,INK,12,8,16,12);ln(x,INK,16,8,12,12);ln(x,INK,20,8,24,12);ln(x,INK,24,8,20,12);}
  else{el(x,'#f2b630',14,10,3,3);rc(x,INK,14,9,2,3);rc(x,'#fff',14,9,1,1);el(x,'#f2b630',22,10,3,3);rc(x,INK,22,9,2,3);rc(x,'#fff',22,9,1,1);}
  rc(x,'#f2a02a',16,12,3,2);rc(x,'#c9761a',17,14,1,1);
  if(eq.neck)ACC[eq.neck](x,f);
  if(eq.eyes)ACC[eq.eyes](x,f);
  if(eq.head)ACC[eq.head](x,f);
}
const ACC={
  cap(x){el(x,'#3d6fb0',17,3,7,3);rc(x,'#2b4e82',10,5,15,1);rc(x,'#2b4e82',22,5,8,2);rc(x,'#f2b630',16,1,3,2);rc(x,'#6fa0e0',13,1,3,1);},
  beret(x){el(x,'#b8453a',17,3,8,3);el(x,'#d9654f',15,2,5,1);rc(x,'#7a2a22',16,-1,2,2);rc(x,'#7a2a22',9,5,17,1);},
  straw(x){el(x,'#e8c35a',17,5,13,2);el(x,'#f0d27a',17,3,6,3);rc(x,'#d9573f',12,4,11,1);rc(x,'#b99a3e',5,6,24,1);},
  helmet(x){el(x,'#7a4d2e',17,4,9,4);el(x,'#a06a40',15,2,5,1);rc(x,'#5e3a26',7,5,3,7);rc(x,'#5e3a26',25,5,3,7);rc(x,'#c8a24a',16,0,3,1);},
  goggles(x){ring(x,'#c8a24a',14,10,5);ring(x,'#c8a24a',14,10,4.4);ring(x,'#c8a24a',22,10,5);ring(x,'#c8a24a',22,10,4.4);rc(x,'#c8a24a',18,9,3,2);rc(x,'#6b4228',7,8,2,2);rc(x,'#6b4228',26,8,2,2);x.globalAlpha=.4;el(x,'#9fd3e6',14,10,4,4);el(x,'#9fd3e6',22,10,4,4);x.globalAlpha=1;},
  monocle(x){ring(x,'#e0b83a',22,10,5);ring(x,'#e0b83a',22,10,4.4);ln(x,'#e0b83a',24,15,26,23);},
  scarf(x,f){const o=f===0?-1:f===2?1:0;rc(x,'#d9573f',8,15,17,3);rc(x,'#a63a2c',8,17,17,1);rc(x,'#f08a70',10,15,6,1);rc(x,'#d9573f',3,16+o,6,2);rc(x,'#a63a2c',1,17+o,4,2);rc(x,'#f2b630',4,16+o,1,2);},
  bow(x){rc(x,'#3d6fb0',13,16,4,4);rc(x,'#3d6fb0',20,16,4,4);rc(x,'#2b4e82',13,19,4,1);rc(x,'#2b4e82',20,19,4,1);rc(x,'#f2b630',17,17,3,3);},
  bell(x){el(x,'#e8b930',17,18,3,3);rc(x,'#fff1a0',16,17,1,1);rc(x,'#7a5a10',17,20,1,1);rc(x,'#d9573f',9,15,16,1);},
  satchel(x){ln(x,'#6b4228',9,11,21,23,2);rc(x,'#9a6a3a',3,18,9,8);rc(x,'#7a4d2e',3,18,9,2);rc(x,'#e8b930',7,20,2,2);rc(x,'#6b4228',3,25,9,1);},
  satchel2(x){ln(x,'#2f7a5a',9,11,21,23,2);rc(x,'#3f9a6a',2,17,11,9);rc(x,'#2f7a5a',2,17,11,3);rc(x,'#f2b630',6,21,3,3);rc(x,'#ffe08a',7,22,1,1);rc(x,'#f2b630',4,19,1,1);rc(x,'#f2b630',11,23,1,1);},
  basket(x){el(x,'#c99a4b',14,25,10,3);rc(x,'#a97b2f',4,24,21,1);for(let i=5;i<25;i+=3)rc(x,'#e0b866',i,23,1,5);rc(x,'#8a5a1e',4,27,21,1);ln(x,'#8a5a1e',7,22,10,18,1);ln(x,'#8a5a1e',21,22,18,18,1);},
};
ACC.gold=ACC.azure=ACC.scarlet=()=>{};
function buildOwl(eq){SP.owl=[0,1,2,3].map(f=>ol(mk(30,29,x=>drawOwl(x,f===3?1:f,eq,f===3)),INK));}
/* ---------- objets ---------- */
function mkLetter(t){const col=['#fff1d0','#cfe6f5','#f7d3d3'][t];return ol(mk(11,8,x=>{rc(x,col,0,0,11,8);rc(x,'rgba(60,40,20,.15)',0,6,11,2);ln(x,'#b99a68',0,0,5,4);ln(x,'#b99a68',10,0,6,4);rc(x,'#d9573f',5,4,2,2);}),'#5e3a26');}
function mkSmall(){return ol(mk(12,10,x=>{rc(x,'#c99a5b',0,0,12,10);rc(x,'#e0b678',0,0,12,2);rc(x,'#a97b43',0,8,12,2);rc(x,'#f1dcae',5,0,2,10);rc(x,'#f1dcae',0,4,12,1);rc(x,'#d9573f',4,-0,4,1);}),'#5e3a26');}
function mkBig(){return ol(mk(16,13,x=>{rc(x,'#b88a50',0,0,16,13);rc(x,'#d4a868',0,0,16,3);rc(x,'#96693a',0,11,16,2);rc(x,'#d9573f',6,0,4,13);rc(x,'#d9573f',0,5,16,3);rc(x,'#f08a70',6,0,1,13);rc(x,'#fff1d0',1,9,4,2);}),'#5e3a26');}
function mkGold(){return ol(mk(14,12,x=>{rc(x,'#f2b630',0,0,14,12);rc(x,'#ffe08a',0,0,14,3);rc(x,'#c98a14',0,10,14,2);rc(x,'#d9573f',5,0,4,12);rc(x,'#d9573f',0,4,14,3);rc(x,'#fff6c0',2,5,1,1);}),'#7a4d10');}
function mkBalloon(col){return ol(mk(12,16,x=>{el(x,col,6,6,5,6);el(x,mix(col,'#000',.2),7,8,4,4);el(x,col,6,6,4,5);rc(x,mix(col,'#fff',.6),3,2,2,3);rc(x,mix(col,'#000',.35),5,12,3,2);}),INK);}
function mkMail(col,up){return ol(mk(16,26,x=>{rc(x,'#8a5a3a',6,13,4,13);rc(x,'#b57c4e',6,13,1,13);rc(x,col,1,3,14,11);rc(x,col,3,1,10,2);rc(x,mix(col,'#fff',.35),3,2,10,1);rc(x,mix(col,'#000',.3),1,12,14,2);rc(x,INK,3,3,10,2);rc(x,'#fff1d0',4,8,4,3);rc(x,'#6b4228',4,10,4,1);rc(x,'#f2b630',14,6,1,1);
  if(up){rc(x,'#7a4d2e',13,1,1,6);rc(x,'#f2b630',13,0,3,3);rc(x,'#fff1a0',13,0,3,1);}else{rc(x,'#7a4d2e',14,6,1,5);rc(x,'#f2b630',14,10,2,2);}}),INK);}
function mkKite(c1,c2){return ol(mk(14,18,x=>{for(let j=0;j<18;j++){const hw=j<=6?j+1:mx(0,R((17-j)*0.62));if(hw<=0)continue;rc(x,c1,7-hw,j,hw,1);rc(x,c2,7,j,hw,1);}rc(x,'#fff1d0',6,0,1,18);rc(x,'#fff1d0',0,6,14,1);rc(x,mix(c1,'#fff',.5),5,3,1,2);}),INK);}
function mkCrow(f){return ol(mk(20,14,x=>{el(x,'#3a3552',11,8,6,4);el(x,'#3a3552',5,6,3,3);rc(x,'#c9a46e',0,6,3,2);rc(x,'#fff',4,5,1,1);rc(x,'#2a2638',15,8,5,3);rc(x,'#554e72',9,6,4,1);
  if(f===0){ln(x,'#2a2638',11,7,15,0,3);ln(x,'#4a4466',12,7,15,2,1);}else{ln(x,'#2a2638',11,9,15,13,3);ln(x,'#4a4466',12,9,15,12,1);}}),'#14101e');}
function mkCoin(w){return mk(7,7,x=>{const cx=3,rx=w;el(x,'#c98a14',cx,3,rx,3);el(x,'#f2b630',cx,3,mx(0,rx-1),2);if(rx>1)rc(x,'#fff1a0',cx-1,1,1,1);});}
function mkRing(){return ol(mk(14,24,x=>{for(let a=0;a<TAU;a+=0.05){const X=R(7+cos(a)*5.5),Y=R(12+sin(a)*10.5);rc(x,a>3.6&&a<5.2?'#fff1a0':'#f2b630',X,Y,2,2);}rc(x,'#c98a14',12,12,1,1);}),'#7a4d10');}
function mkCloud(w,h,s){return mk(w,h,x=>{const r=K.rnd;K.seed(s);const n=5+F(w/14);for(let i=0;i<n;i++){const cx=6+r()*(w-12),cy=h-6-r()*(h*.45),rr=5+r()*(h*.4);el(x,'#ffffff',R(cx),R(cy),R(rr*1.4),R(rr));}
  x.globalCompositeOperation='source-atop';rc(x,'rgba(150,170,210,.45)',0,h-4,w,4);rc(x,'rgba(150,170,210,.25)',0,h-7,w,3);});}
function mkPillar(r,h,w){return ol(mk(w,h,x=>{
  if(r===0){rc(x,'#7a4d2e',4,10,w-8,h-10);rc(x,'#a06a40',4,10,3,h-10);rc(x,'#5e3a26',w-7,10,3,h-10);for(let j=14;j<h;j+=9)rc(x,'#5e3a26',6,j,w-12,1);el(x,'#4f8f3c',w/2|0,7,w/2-1,7);el(x,'#7cbc4c',(w/2|0)-3,5,w/2-5,4);}
  else if(r===1){rc(x,'#b8553f',2,6,w-4,h-6);for(let j=6;j<h;j+=4){rc(x,'#8e3a2c',2,j,w-4,1);for(let i=2+((j>>2)&1)*3;i<w-2;i+=6)rc(x,'#8e3a2c',i,j,1,4);}rc(x,'#d97a5f',2,6,2,h-6);rc(x,'#6e6a74',0,0,w,6);rc(x,'#9a96a2',0,0,w,2);rc(x,INK,3,0,w-6,2);}
  else if(r===2){rc(x,'#efe9d8',3,0,w-6,h);rc(x,'#fffaf0',3,0,2,h);rc(x,'#cfc7b0',w-6,0,3,h);K.seed(h*7+w);for(let j=4;j<h-3;j+=6+F(K.rnd()*7)){rc(x,'#4a4038',3+F(K.rnd()*3),j,2+F(K.rnd()*4),1);rc(x,'#4a4038',4,j+1,2,1);}rc(x,'#7cbc4c',0,0,w,3);rc(x,'#a6d06a',2,0,w-5,1);}
  else if(r===3){for(let j=0;j<h;j++){const t=j/h,hw=R((w/2)*(0.25+0.75*t));rc(x,'#9a98a2',(w/2|0)-hw,j,hw*2,1);rc(x,'#c0bec6',(w/2|0)-hw,j,mx(1,hw>>1),1);rc(x,'#6e6c7a',(w/2|0)+hw-mx(1,hw>>1),j,mx(1,hw>>1),1);if(j%9===4)rc(x,'#7e7c8a',(w/2|0)-hw,j,hw*2,1);}rc(x,'#eef3fa',(w/2|0)-2,0,4,3);}
  else{for(let j=0;j<h;j++){const t=j/h,hw=R((w/2)*(0.45+0.55*t));rc(x,'#6a6a7e',(w/2|0)-hw,j,hw*2,1);rc(x,'#8a8aa0',(w/2|0)-hw,j,mx(1,hw>>1),1);if(j%8===3)rc(x,'#55556a',(w/2|0)-hw,j,hw*2,1);}rc(x,'#eae4d2',(w/2|0)-3,0,6,2);rc(x,'#fff',(w/2|0)-1,1,2,1);rc(x,'#e8f6fa',0,h-3,w,3);}
}),INK);}
function mkHang(r,h,w){return ol(mk(w,h,x=>{const c=w/2|0;
  if(r===0){rc(x,'#7a4d2e',c-2,0,5,h-8);rc(x,'#a06a40',c-2,0,1,h-8);ln(x,'#7a4d2e',c,h-14,c+7,h-8,2);for(const[a,b,s]of[[c,h-6,6],[c-6,h-9,4],[c+6,h-10,5]]){el(x,'#4f8f3c',a,b,s,s-1);el(x,'#7cbc4c',a-1,b-2,s-2,s-3);}}
  else if(r===1){rc(x,'#4a4a58',c-1,0,3,h-14);rc(x,'#4a4a58',c-1,h-26>0?4:0,10,2);rc(x,'#6a6a7a',c,0,1,h-14);rc(x,'#4a4a58',c-1,h-14,1,3);el(x,'#e8b930',c,h-8,5,5);el(x,'#fff1a0',c-1,h-9,3,3);rc(x,INK,c-2,h-3,5,1);}
  else if(r===2){rc(x,'#efe9d8',c-2,0,5,h-8);rc(x,'#4a4038',c-2,6,3,1);rc(x,'#4a4038',c,15,2,1);ln(x,'#efe9d8',c,h-18,c-8,h-9,2);for(const[a,b,s]of[[c,h-5,6],[c-8,h-9,5],[c+5,h-9,4]]){el(x,'#a6c94a',a,b,s,s-1);el(x,'#d4e06a',a-1,b-2,s-2,s-3);}}
  else if(r===3){for(let j=0;j<h;j++){const t=1-j/h,hw=R((w/2)*(0.1+0.9*t));rc(x,'#8e8c98',c-hw,j,hw*2+1,1);rc(x,'#b6b4c0',c-hw,j,mx(1,hw>>1),1);rc(x,'#666470',c+hw-mx(1,hw>>1),j,mx(1,hw>>1),1);}}
  else{rc(x,'#8a5a3a',c-1,0,3,h-10);ln(x,'#6fae4a',c,h-12,c-9,h-3,3);ln(x,'#6fae4a',c,h-12,c+9,h-3,3);ln(x,'#4f8f3c',c,h-12,c,h-2,3);ln(x,'#a6d06a',c,h-12,c-8,h-4,1);ln(x,'#a6d06a',c,h-12,c+8,h-4,1);}
}),INK);}
function mkHouse(w,h,wall,roof){return ol(mk(w,h,x=>{const rh=R(h*.42);rc(x,wall,1,rh,w-2,h-rh);rc(x,mix(wall,'#000',.18),1,h-3,w-2,3);rc(x,mix(wall,'#fff',.3),1,rh,2,h-rh);
  for(let j=0;j<rh;j++){const k=R(j*(w/2)/rh);rc(x,roof,w/2-k-1|0,j,k*2+2,1);if(j%3===0)rc(x,mix(roof,'#000',.22),w/2-k-1|0,j,k*2+2,1);}rc(x,mix(roof,'#fff',.3),(w/2|0)-1,0,2,1);
  const dw=5,dx=(w/2|0)-2;rc(x,'#6b4228',dx,h-9,dw,9);rc(x,'#f2b630',dx+3,h-5,1,1);
  rc(x,'#ffe9a8',4,rh+4,5,5);rc(x,'#8bc4e0',w-9,rh+4,5,5);rc(x,'#6b4228',4,rh+6,5,1);rc(x,'#6b4228',w-9,rh+6,5,1);rc(x,'#6b4228',6,rh+4,1,5);rc(x,'#6b4228',w-7,rh+4,1,5);
  if(w>30){rc(x,'#8e3a2c',w-8,1,4,rh-3);}}),INK);}
function mkTree(h,crown,trunk){return ol(mk(26,h,x=>{const c=13;rc(x,trunk,c-2,h-12,4,12);rc(x,mix(trunk,'#fff',.2),c-2,h-12,1,12);for(const[dx,dy,r]of[[0,h-22,9],[-6,h-18,7],[6,h-18,7],[0,h-30>0?h-30:6,7]]){el(x,mix(crown,'#000',.2),c+dx+1,dy+1,r,r-1);el(x,crown,c+dx,dy,r,r-1);el(x,mix(crown,'#fff',.3),c+dx-2,dy-3,r-4,r-5);}}),INK);}
function mkPalm(h){return ol(mk(30,h,x=>{ln(x,'#8a5a3a',14,h,17,10,3);ln(x,'#b57c4e',14,h,16,10,1);for(const a of[-2.7,-2.1,-1.1,-0.5,0.3]){const L2=11;ln(x,'#4f8f3c',17,9,17+cos(a)*L2,9+sin(a)*L2*0.7+3,2);ln(x,'#7cbc4c',17,9,17+cos(a)*L2,9+sin(a)*L2*0.7+2,1);}el(x,'#8a5a3a',17,11,2,2);}),INK);}
function mkBush(w,h,c){return ol(mk(w,h,x=>{el(x,mix(c,'#000',.22),w/2|0,h-3,w/2-1,h/2-1);el(x,c,(w/2|0)-1,h-4,w/2-2,h/2-2);rc(x,mix(c,'#fff',.35),3,h-h/2|0,3,2);}),INK);}
function mkMush(){return ol(mk(8,8,x=>{rc(x,'#f6e7c1',3,4,2,4);el(x,'#d9573f',4,3,3,2);rc(x,'#fff',2,2,1,1);rc(x,'#fff',5,3,1,1);}),INK);}
function mkRock(w,h){return ol(mk(w,h,x=>{el(x,'#8e8c98',w/2|0,h-h/2|0,w/2-1,h/2-1);el(x,'#b6b4c0',(w/2|0)-2,(h/2|0)-1,w/3|0,h/4|0);rc(x,'#666470',2,h-3,w-4,2);}),INK);}
function mkShell(){return ol(mk(6,5,x=>{el(x,'#f7c8c0',3,3,2,1);rc(x,'#fff1d0',2,1,2,1);}),INK);}
function mkHut(){return ol(mk(28,22,x=>{rc(x,'#b57c4e',3,9,22,13);for(let i=3;i<25;i+=4)rc(x,'#8a5a3a',i,9,1,13);rc(x,'#5e3a26',11,13,6,9);for(let j=0;j<9;j++){const k=R(j*1.6);rc(x,j%3==0?'#a07a3e':'#d9b85a',14-k-3,j,k*2+6,1);}rc(x,'#8bc4e0',5,13,4,4);}),INK);}
function mkFlower(c){return mk(5,6,x=>{rc(x,'#4f8f3c',2,3,1,3);rc(x,c,1,0,3,3);rc(x,'#fff1a0',2,1,1,1);});}
function mkWindmill(){return ol(mk(34,40,x=>{rc(x,'#d9c9a8',12,14,10,26);rc(x,'#b4a482',19,14,3,26);for(let j=0;j<10;j++){rc(x,'#b8553f',17-j-3|0,5+j|0,0,0);}rc(x,'#b8553f',10,10,14,5);rc(x,'#8e3a2c',10,13,14,2);rc(x,'#6b4228',15,32,4,8);ln(x,'#f1e7d0',17,12,2,0,1);ln(x,'#f1e7d0',17,12,32,24,1);ln(x,'#f1e7d0',17,12,32,0,1);ln(x,'#f1e7d0',17,12,2,24,1);rc(x,'#f1e7d0',2,0,5,1);}),'#6e6a8a');}
function mkLight(){return ol(mk(14,36,x=>{for(let j=0;j<24;j++){const hw=3+R(j*0.12);rc(x,j%6<3?'#f7f1e2':'#d9573f',7-hw,12+j,hw*2,1);}rc(x,'#6e6a74',3,6,8,6);rc(x,'#ffe9a8',5,7,4,4);rc(x,'#d9573f',4,3,6,3);rc(x,'#6e6a74',6,1,2,2);}),'#6e6a8a');}
/* ---------- icônes UI ---------- */
function ic(rows,pal){return K.spr(rows,pal,{outline:INK});}
function buildIcons(){
  SP.heart=ic(['.aa.aa.','abbabba','abbbbba','abbbbba','.abbba.','..aba..','...a...'].map(r=>r.replace(/a/g,'r')),{r:'#d9573f',b:'#ff9a86'});
  SP.heart0=ic(['.aa.aa.','abbabba','abbbbba','abbbbba','.abbba.','..aba..','...a...'].map(r=>r.replace(/a/g,'r')),{r:'#8a7a78',b:'#b4a6a2'});
  SP.star=ic(['...a...','...a...','..aaa..','aaaaaaa','.aaaaa.','..aaa..','.aa.aa.','.a...a.'].map(r=>r.replace(/a/g,'y')),{y:'#f2b630'});
  SP.star0=ic(['...a...','...a...','..aaa..','aaaaaaa','.aaaaa.','..aaa..','.aa.aa.','.a...a.'].map(r=>r.replace(/a/g,'y')),{y:'#8a7a68'});
  SP.starB=scl(SP.star,2);SP.starB0=scl(SP.star0,2);
  SP.coin=ol(mkCoin(3),INK);
  SP.clock=ic(['..aaa..','.abbba.','abbcbba','abbcccb','abbbbba','.abbba.','..aaa..'].map(r=>r),{a:'#6b4228',b:'#fff1d0',c:'#2b1a1a'});
  SP.lock=ic(['..aaa..','.a...a.','.a...a.','bbbbbbb','bbbcbbb','bbbcbbb','bbbbbbb'],{a:'#8a7a68',b:'#c9a46e',c:'#5e3a26'});
  SP.flag=ic(['aaaaa.','aaabbb','aaabbb','aaaaaa','a.....','a.....','a.....'].map(r=>r.replace(/a/g,'w')),{w:'#fff1d0',b:'#2b1a1a'});
  SP.flag=ic(['wbwbw.','bwbwbw','wbwbwb','bwbwb.','w.....','w.....','w.....'].map(r=>r.replace(/w/g,'a')),{a:'#f6e7c1',b:'#2b1a1a'});
  SP.wind=ic(['aaaaa.a','.......','.bbbbbbb','.......','cccc.cc'].map(r=>r),{a:'#fff',b:'#fff',c:'#fff'});
  SP.sun=ic(['..a.a..','.aaaaa.','aabbbaa','.abbba.','aabbbaa','.aaaaa.','..a.a..'],{a:'#f2b630',b:'#ffe08a'});
  SP.rain=ic(['.aaaa..','aaaaaaa','aaaaaaa','.......','b.b.b.b','.b.b.b.'],{a:'#c4d6e8',b:'#5aa7c9'});
  SP.windI=ic(['aaaaaa.','.....a.','bbbbbbb','.......','..cccccc','.....c.'].map(r=>r.replace(/[abc]/g,'w')),{w:'#d8ecf5'});
  SP.pause=mk(9,9,x=>{rc(x,INK,1,1,3,7);rc(x,INK,5,1,3,7);rc(x,'#fff1d0',1,1,2,6);rc(x,'#fff1d0',5,1,2,6);});
  SP.arrowR=mk(7,9,x=>{for(let i=0;i<4;i++)rc(x,'#fff',3-i,4-i,1,1+i*2);});SP.arrowL=K.flip(SP.arrowR);
  SP.check=ic(['.....a','....aa','a..aa.','aaaa..','.aa...'].map(r=>r),{a:'#fff'});
  SP.gift=ic(['..a.a..','.aa.aa.','bbbcbbb','bddcddb','bddcddb','bbbcbbb'],{a:'#d9573f',b:'#3d6fb0',c:'#f2b630',d:'#5a90d0'});
  SP.trophy=ic(['aaaaaaa','abbbbba','.abbba.','..aba..','...a...','..aaa..'],{a:'#d99a14',b:'#ffd96a'});
  SP.wrench=ic(['.aa..a.','.aaa.aa','..aaaaa','...aaa.','..aaa..','.aaa...','aaa....'],{a:'#8e8c98'});
  SP.mapI=ic(['aaabbbccc','adabbbcdc','aaabbbccc','abbbbbbbc','aaabdbccc'].map(r=>r),{a:'#fff1d0',b:'#e8cf9c',c:'#fff1d0',d:'#d9573f'});
  SP.nestI=ic(['..bbb..','.bcccb.','bcdcdcb','bbbbbbb','.bbbbb.'],{b:'#8a5a3a',c:'#c99a5b',d:'#fff1d0'});
  SP.envI=mkLetter(0);SP.parcelI=mkSmall();
  SP.bolt=ic(['..aa','.aa.','aaaa','..aa','.a..','a...'],{a:'#f2b630'});
  SP.eye=ic(['..aaaaa..','.abbbbba.','abbcccbba','abbcdcbba','abbcccbba','.abbbbba.','..aaaaa..'],{a:'#5e3a26',b:'#fff1d0',c:'#3f8fd0',d:'#2b1a1a'});
  SP.magnet=ic(['rr...bb','rr...bb','rr...bb','rrr.bbb','.rrbbb.','..rbb..'],{r:'#d9573f',b:'#5aa7c9'});
  SP.featherI=ic(['....aa','...abb','..abba','.abba.','abba..','aa....'].map(r=>r),{a:'#8a5a3a',b:'#d9b57a'});
  SP.stamp=ic(['..aaa..','.abbba.','abcccba','abcdcba','abcccba','.abbba.','.aaaaa.'],{a:'#a63a2c',b:'#d9573f',c:'#ffd96a',d:'#d9573f'});
  SP.bagI=ic(['.aaaa.','a....a','bbbbbb','bcbbcb','bbbbbb','bbbbbb'],{a:'#5e3a26',b:'#9a6a3a',c:'#f2b630'});
  SP.glideI=ic(['......aa','....aabb','..aabbb.','aabbb...','abb.....'],{a:'#5aa7c9',b:'#cfe6f5'});
  SP.pin=ic(['.aaa.','abbba','abcba','.abba','..a..'].map(r=>r),{a:'#a63a2c',b:'#d9573f',c:'#fff'});
  SP.house=ic(['...aa...','..aaaa..','.aaaaaa.','aaaaaaaa','.bbbbbb.','.bcbbdb.','.bbbbdb.'],{a:'#d9573f',b:'#f1dcae',c:'#8bc4e0',d:'#6b4228'});
  SP.cross=ic(['a...a','.a.a.','..a..','.a.a.','a...a'],{a:'#fff'});
  SP.dot=ic(['.a.','aaa','.a.'],{a:'#fff'});
}
/* ---------- décors, ciel, calques, terrain ---------- */
const TOD=[
{n:['Matin','Morning'],a:'#7fb4e0',b:'#c4e0ee',c:'#ffe0b0',tint:'#fff0d8',ta:1,sun:[330,74,'#fff0b0']},
{n:['Plein jour','Midday'],a:'#5aa6e8',b:'#a6d6f2',c:'#e6f4f0',tint:'#ffffff',ta:0,sun:[372,50,'#fff6c0']},
{n:['Heure dorée','Golden hour'],a:'#6a9ad6',b:'#f0c690',c:'#ffd8a0',tint:'#ffd0a0',ta:1,sun:[392,118,'#ffe6a0']},
{n:['Crépuscule','Dusk'],a:'#46589a',b:'#c88aa6',c:'#f6b27c',tint:'#c4a8e0',ta:1,sun:[410,164,'#ffcf8a']}];
const TODS=[0,1,1,2,1,2,2,3,3];
const RG=[
{n:['Collines de Trèfle','Clover Hills'],s:['Collines','Hills']},
{n:['Village de Pontcloche','Bellbridge Village'],s:['Village','Village']},
{n:['Forêt des Bouleaux','Birch Forest'],s:['Forêt','Forest']},
{n:['Falaises de Venteclair','Windclear Cliffs'],s:['Falaises','Cliffs']},
{n:['Archipel des Mouettes','Gull Archipelago'],s:['Archipel','Islands']}];
const TN=[
[['Premier vol','First flight'],['Lettre au meunier',"Letter to the miller"],['Course du trèfle','Clover race'],['Colis du fermier',"Farmer's parcel"],['Brise légère','Light breeze'],['Course des moulins','Windmill race'],['Fleurs pour Mamie','Flowers for Gran'],['Pique-nique express','Express picnic'],['Le grand tour','The grand tour']],
[['Arrivée au village','Into the village'],['Courrier du matin','Morning post'],['Course des toits','Rooftop race'],['Colis du boulanger',"Baker's parcel"],['Cartes postales','Postcards'],['Course du clocher','Steeple race'],['Fête de la cloche','Bell festival'],['Livraison du soir','Evening round'],['Tournée du bourgmestre',"Mayor's round"]],
[['Sous les feuilles','Under the leaves'],['Lettre à la chouette','Letter to the owl'],['Course des troncs','Trunk race'],['Colis de champignons','Mushroom parcel'],['Brume dorée','Golden mist'],['Course des fougères','Fern race'],['Le sentier blanc','The white path'],['Pluie de feuilles','Leaf rain'],['Cœur de forêt','Heart of the forest']],
[['Pied de falaise','Cliff foot'],['Courants ascendants','Updrafts'],['Course des pics','Peak race'],['Colis du phare','Lighthouse parcel'],['Vents croisés','Crosswinds'],['Course du vertige','Vertigo race'],['Lettre au berger','Letter to the shepherd'],['Corniche étroite','Narrow ledge'],['Sommet venteux','Windy summit']],
[['Premier îlot','First islet'],['Courrier des pêcheurs',"Fishers' mail"],['Course des voiliers','Sailboat race'],['Colis du phare',"Keeper's parcel"],['Embruns','Sea spray'],['Course des marées','Tide race'],['Bouteille à la mer','Message in a bottle'],['Mille mouettes','A thousand gulls'],['Le grand large','The open sea']]];
function tourInfo(i){const r=F(i/9),n=i%9,d=i/44;const race=n%3===2;
  const len=3700+i*105,speed=(60+r*6+n*1.2)*(race?1.12:1);
  const quota=race?3+F(i/9)+(n>6?1:0):3+F(i*0.1)+F(n/4);
  const q3=quota+2;
  const par=len/speed*0.93;
  return{i,r,n,d,race,len,speed,quota,q3,par,tod:TODS[n],name:TN[r][n]};}
/* ciel et calques parallax */
function mkSky(t){const T=TOD[t];return mk(W,H,x=>{const bands=16,hh=215;let prev=null;
  for(let i=0;i<bands;i++){const tt=i/(bands-1),col=tt<.55?mix(T.a,T.b,tt/.55):mix(T.b,T.c,(tt-.55)/.45),y0=F(i*hh/bands),y1=F((i+1)*hh/bands);rc(x,col,0,y0,W,y1-y0+1);
    if(prev)for(let xx=0;xx<W;xx+=2){rc(x,col,xx,y0-1,1,1);rc(x,prev,xx+1,y0,1,1);}prev=col;}
  rc(x,T.c,0,hh,W,H-hh);const[sx,sy,sc]=T.sun;for(const[r,a]of[[32,.1],[24,.14],[16,.22]]){x.globalAlpha=a;el(x,sc,sx,sy,r,r);}x.globalAlpha=1;el(x,sc,sx,sy,9,9);el(x,'#fffbe0',sx-1,sy-1,6,6);});}
function hillsL(x,base,amp,ks,col,rim,dcol,seed){K.seed(seed);const ph=ks.map(()=>K.rnd()*TAU),ys=[];
  for(let i=0;i<W;i++){let s=0;ks.forEach((k,n)=>s+=sin(TAU*k*i/W+ph[n])/(n+1));const y=R(base+amp*s/1.5);ys.push(y);rc(x,col,i,y,1,H-y);rc(x,rim,i,y,1,2);if(dcol)rc(x,dcol,i,y+3+(i&1),1,1);}return ys;}
function wrapDraw(c,x,px,py){x.drawImage(c,px,py);if(px+c.width>W)x.drawImage(c,px-W,py);if(px<0)x.drawImage(c,px+W,py);}
const BGC={};
function bgFor(r){if(BGC[r])return BGC[r];K.seed(500+r);const rn=K.rnd;let far,mid;
  if(r===0){far=mk(W,H,x=>{hillsL(x,150,26,[1,2,3],'#a9c4e0','#c9dcf0','#b8cee6',11);});
    mid=mk(W,H,x=>{const ys=hillsL(x,192,16,[2,3,5],'#86b86a','#a8d47c','#7cae60',12);wrapDraw(hazeC(mkWindmill(),'#c8d8e8',.2),x,288,ys[300]-38);for(let i=0;i<9;i++){const px=F(rn()*W);wrapDraw(hazeC(mkTree(24,'#5f9a4c','#6b4228'),'#c8d8e8',.25),x,px,ys[px]-22);}});}
  else if(r===1){far=mk(W,H,x=>{hillsL(x,158,20,[1,2,4],'#b2c4dc','#ccd9ec','#bccfe6',21);});
    mid=mk(W,H,x=>{const ys=hillsL(x,206,5,[1,3],'#9db98a','#b8d29a','#8fae7c',22);let px=4;while(px<W-30){const w=24+F(rn()*18),h=22+F(rn()*14);const wall=K.pick(['#f1dcae','#f4cfc0','#cfe0f0','#e8e0c0','#f6e7c1']),roof=K.pick(['#b8553f','#7a5a8a','#5a7aa0','#b8553f']);
      wrapDraw(hazeC(mkHouse(w,h,wall,roof),'#c8d0e4',.34),x,px,ys[px+4]-h+3);px+=w+F(rn()*8);}
      const tw=hazeC(ol(mk(14,48,t=>{rc(t,'#d8cfc0',2,10,10,38);rc(t,'#b8553f',0,0,14,10);for(let j=0;j<10;j++)rc(t,'#b8553f',7-j*.7|0,0-j,0,0);rc(t,'#e8b930',5,20,4,6);rc(t,INK,6,22,2,3);}),INK),'#c8d0e4',.34);wrapDraw(tw,x,120,ys[126]-46);});}
  else if(r===2){far=mk(W,H,x=>{for(let i=0;i<W;i+=9){const hh=18+F(rn()*14);for(const o of[0,-W,W])el(x,'#a8c8b8',i+o,160+F(rn()*6),11,hh);}rc(x,'#a8c8b8',0,170,W,H-170);});
    mid=mk(W,H,x=>{rc(x,'#7fae6a',0,214,W,H-214);dith(x,'#6f9e5c',0,214,W,4,0);let px=6;while(px<W){const th=70+F(rn()*40),tw=4+F(rn()*3);const trunk=mk(tw+2,214-th,t=>{rc(t,'#e8e2cf',1,0,tw,214-th);rc(t,'#fffaf0',1,0,1,214-th);rc(t,'#c4bca4',tw,0,1,214-th);for(let j=5;j<214-th;j+=7+F(rn()*8))rc(t,'#5a5048',1+F(rn()*2),j,2+F(rn()*3),1);});
      wrapDraw(hazeC(trunk,'#c8e0d0',.3),x,px,th);for(const[dx,dy,s]of[[0,0,12],[-9,8,9],[9,10,8],[3,-7,8]]){for(const o of[0,-W,W]){x.globalAlpha=.9;el(x,K.pick(['#86b870','#a4cc78','#78a864']),px+dx+o,th+dy,s,s-3);x.globalAlpha=1;}}px+=18+F(rn()*22);}});}
  else if(r===3){far=mk(W,H,x=>{K.seed(33);const ph=K.rnd()*TAU;for(let i=0;i<W;i++){const s=ab(sin(TAU*3*i/W+ph)),s2=ab(sin(TAU*5*i/W+ph*2))*.4;const y=R(190-85*(1-s)-20*s2);rc(x,'#9aa7c2',i,y,1,H-y);rc(x,'#b6c2da',i,y,1,2);if(y<115)rc(x,'#f2f6fc',i,y,1,R((115-y)*.6)+1);rc(x,'#8a98b4',i,y+(s>.5?6:12),1,1);}});
    mid=mk(W,H,x=>{K.seed(34);const ph=K.rnd()*TAU;for(let i=0;i<W;i++){const st=F(sin(TAU*2*i/W+ph)*2.4+sin(TAU*5*i/W)*1.2)*13,y=176+st;rc(x,'#8f8f9c',i,y,1,H-y);rc(x,'#a8a8b6',i,y,1,2);rc(x,'#7a7a8a',i,y+2,1,H);if((i+st)%6<1)rc(x,'#9d9dab',i,y+4,1,H-y);}for(let j=0;j<8;j++)rc(x,'rgba(60,60,80,.18)',0,196+j*7,W,2);for(const wx of[90,330]){rc(x,'#f2f8ff',wx,170,3,50);rc(x,'#cfe6f5',wx+1,170,1,50);}});}
  else{far=mk(W,H,x=>{const bands=['#a4dde4','#92d4e0','#7fcadc','#6cbcd4','#5cb0cc','#4ea4c4'];bands.forEach((c,i)=>{rc(x,c,0,184+i*14,W,15);if(i)dith(x,c,0,184+i*14-1,W,2,0);});
      for(let j=0;j<6;j++){const px=F(rn()*W),pw=20+F(rn()*30);for(const o of[0,-W])el(x,'#7fb0a8',px+o,185,pw,5+F(rn()*4));}for(let j=0;j<4;j++){const px=F(rn()*W);rc(x,'#fff',px,176,1,6);rc(x,'#fff',px+1,177,2,1);rc(x,'#f1dcae',px,181,3,1);}});
    mid=mk(W,H,x=>{for(const[px,w,hh]of[[60,70,18],[250,90,22],[400,60,14]]){for(const o of[0,-W]){el(x,'#5f9a58',px+o,206,w/2|0,hh);el(x,'#7cbc4c',px+o-6,204,w/3|0,hh-6);rc(x,'#e8d59a',px+o-(w/2|0),205,w,3);}}wrapDraw(hazeC(mkLight(),'#c8e4ec',.2),x,190,168);wrapDraw(hazeC(mkPalm(34),'#c8e4ec',.2),x,266,176);wrapDraw(hazeC(mkPalm(26),'#c8e4ec',.2),x,70,184);});}
  return BGC[r]={far,mid};}
const SKYC={};
function skyFor(t){return SKYC[t]||(SKYC[t]=mkSky(t));}
function buildDecorSprites(){
  SP.cloud=[mkCloud(56,22,1),mkCloud(40,16,2),mkCloud(76,26,3),mkCloud(48,18,4)];
  SP.bush=[mkBush(16,11,'#5f9a4c'),mkBush(12,9,'#7cbc4c'),mkBush(14,10,'#4f8f3c')];
  SP.flower=['#f06a8a','#fff1a0','#f2b630','#b08ae0','#f08a70'].map(mkFlower);
  SP.mush=mkMush();SP.rock=[mkRock(10,8),mkRock(14,10),mkRock(8,6)];SP.shell=mkShell();SP.hut=mkHut();
  SP.balloon=['#d9573f','#3d8fd0','#f2b630','#6fae4a','#b06ac0'].map(mkBalloon);
  SP.letter=[0,1,2].map(mkLetter);SP.small=mkSmall();SP.big=mkBig();SP.gold=mkGold();
  SP.mail=[['#d9573f','#d9573f'],['#3d6fb0','#3d6fb0'],['#2f9a6a','#2f9a6a']].map(a=>[mkMail(a[0],true),mkMail(a[0],false)]);
  SP.mailG=[mkMail('#f2b630',true),mkMail('#f2b630',false)];
  SP.kite=[mkKite('#d9573f','#f2b630'),mkKite('#3d8fd0','#fff1d0'),mkKite('#6fae4a','#f08a70'),mkKite('#b06ac0','#ffd96a')];
  SP.crow=[mkCrow(0),mkCrow(1)];SP.coinA=[mkCoin(3),mkCoin(2),mkCoin(1),mkCoin(2)].map(c=>ol(c,'#7a4d10'));SP.ring=mkRing();
  SP.raft=ol(mk(22,6,x=>{rc(x,'#b57c4e',0,1,22,4);for(let i=3;i<22;i+=5)rc(x,'#8a5a3a',i,1,1,4);rc(x,'#d49a5c',0,1,22,1);}),INK);
  SP.post=ol(mk(46,50,x=>{rc(x,'#f1dcae',2,18,42,32);rc(x,'#d9c08c',2,46,42,4);for(let j=0;j<18;j++){const k=R(j*1.3);rc(x,j%4===0?'#8e3a2c':'#b8553f',23-k-4,j,k*2+8,1);}rc(x,'#6b4228',19,34,9,16);rc(x,'#f2b630',25,41,1,1);rc(x,'#8bc4e0',6,26,9,9);rc(x,'#8bc4e0',32,26,9,9);rc(x,'#6b4228',10,26,1,9);rc(x,'#6b4228',36,26,1,9);el(x,'#fff1d0',23,14,5,5);rc(x,INK,23,11,1,4);rc(x,INK,23,14,3,1);rc(x,'#3d6fb0',36,4,6,10);}),INK);
  SP.rainbow=mk(160,64,x=>{const cs=['#d9573f','#f2873a','#f2d23a','#6fae4a','#3d8fd0','#8a5ac0'];for(let b=0;b<6;b++)for(let a=Math.PI;a<TAU+0.01;a+=0.006){const rr=70-b*3;x.globalAlpha=.5;x.fillStyle=cs[b];x.fillRect(R(80+cos(a)*rr*(1.1)),R(64+sin(a)*rr*0.9),2,2);}x.globalAlpha=1;});
  SP.gem=ol(mk(9,9,x=>{rc(x,'#6fd0e8',2,0,5,9);rc(x,'#6fd0e8',0,2,9,5);rc(x,'#d8f6fc',3,1,2,2);}),INK);
}
/* ---------- terrain ---------- */
function genTerrain(r,len,seed){K.seed(seed);const h=new Float32Array(len),a=K.rnd()*9,b=K.rnd()*9,c=K.rnd()*9;
  if(r===3){const pts=[];let x=0,cur=212;while(x<len+900){pts.push([x,cur]);x+=320+F(K.rnd()*280);cur=cl(cur+(K.rnd()-.5)*100,170,238);}
    for(let i=0;i<len;i++){let k=0;while(k<pts.length-2&&pts[k+1][0]<=i)k++;const p0=pts[k],p1=pts[k+1],tt=cl((i-(p1[0]-130))/130,0,1),s=tt*tt*(3-2*tt);h[i]=p0[1]+(p1[1]-p0[1])*s+sin(i/21+a)*1.5;}}
  else if(r===4){h.fill(262);let cx=60;const isl=[];while(cx<len+400){const w=170+F(K.rnd()*140),pk=204+F(K.rnd()*24);isl.push([cx,w,pk]);cx+=w*1.5+F(K.rnd()*180);}
    for(const[c0,w,pk]of isl){for(let i=mx(0,c0-w);i<mn(len,c0+w);i++){const d=1-ab(i-c0)/w,s=d*d*(3-2*d),y=262-(262-pk)*Math.pow(s,.55)+sin(i/17+a)*1.2;if(y<h[i])h[i]=y;}}}
  else for(let i=0;i<len;i++){h[i]=r===0?214+14*sin(i/150+a)+9*sin(i/57+b)+4*sin(i/23+c):r===1?232+3*sin(i/220+a)+2*sin(i/31+b):228+8*sin(i/140+a)+5*sin(i/53+b);}
  return h;}
function buildGround(lv){const r=lv.r,h=lv.h,len=h.length;K.seed(900+lv.i);const rn=K.rnd;lv.sway=[];
  const cv=mk(len,H,x=>{for(let i=0;i<len;i++){const y=R(h[i]),sl=(h[mn(len-1,i+1)]-h[mx(0,i-1)])/2;
    if(r===0||r===2){const cs=r===0?['#9bd05a','#7cbc4c','#4f8f3c','#a8744a','#96653f','#7a4d2e','#5e3a26']:['#8cc060','#6a9e50','#46793f','#5e4636','#4e382a','#3e2c22','#32241c'];
      rc(x,cs[0],i,y,1,1);rc(x,cs[1],i,y+1,1,2);rc(x,cs[2],i,y+3,1,2);rc(x,cs[3],i,y+5,1,40);dith(x,cs[4],i,y+5,1,4,i);rc(x,cs[4],i,y+26,1,H);rc(x,cs[5],i,y+46,1,H);if(rn()<.012)rc(x,cs[6],i,y+7+F(rn()*30),2,1);}
    else if(r===1){rc(x,'#e0cfae',i,y,1,1);rc(x,'#c4b08c',i,y+1,1,5);rc(x,'#a69272',i,y+6,1,H);if((i%9)===(F((y)/6)%2?0:4))rc(x,'#8a7a62',i,y+1,1,5);for(let j=y+6;j<H;j+=7){rc(x,'#8a7a62',i,j,1,1);if(((i+(j%14?4:0))%9)===0)rc(x,'#8a7a62',i,j,1,7);}rc(x,'#8a7a62',i,y+1,1,0);}
    else if(r===3){const dark=ab(sl)>1.2;rc(x,'#9bd05a',i,y,1,1);rc(x,'#6fae4a',i,y+1,1,2);rc(x,dark?'#6e6c7a':'#9a98a2',i,y+3,1,H);if(!dark)rc(x,'#b4b2bc',i,y+3,1,1);for(let j=y+8;j<H;j+=13){rc(x,'#7e7c8a',i,j+((i>>4)&3),1,1);}if(rn()<.02)rc(x,'#6e6c7a',i,y+6+F(rn()*40),1,3);dith(x,'#86848f',i,y+4,1,H,i);}
    else{rc(x,'#f6e8b4',i,y,1,2);rc(x,'#e0c883',i,y+2,1,3);rc(x,'#cba96a',i,y+5,1,H);dith(x,'#bd9a58',i,y+5,1,6,i);rc(x,'#9a7a44',i,y+30,1,H);if(rn()<.01)rc(x,'#f6e8b4',i,y+8+F(rn()*20),2,1);}}
    const solid=i=>r===4?h[i]<238:true;
    // décor statique
    let px=40;while(px<len-30){const i=F(px),y=R(h[i]);if(!solid(i)){px+=18;continue;}
      const draw=(s,dx,dy)=>x.drawImage(s,i+(dx||0),y-s.height+(dy==null?3:dy));
      if(r===0){const q=rn();if(q<.28)draw(K.pick(SP.bush));else if(q<.5){draw(mkTree(30+F(rn()*10),K.pick(['#5f9a4c','#6fae4a','#4f8f3c']),'#6b4228'));px+=24;}else if(q<.8){for(let k=0;k<3;k++)x.drawImage(K.pick(SP.flower),i+k*5,y-6+F(rn()*2));lv.sway.push({x:i+17,y});}else draw(K.pick(SP.rock));px+=18+F(rn()*40);}
      else if(r===1){const q=rn();if(q<.42){const w=34+F(rn()*14),hh=30+F(rn()*10);draw(mkHouse(w,hh,K.pick(['#f1dcae','#f4cfc0','#cfe0f0','#e8e0c0','#f6e7c1']),K.pick(['#b8553f','#7a5a8a','#5a7aa0'])),0,2);px+=w+12;}
        else if(q<.6){draw(ol(mk(5,22,t=>{rc(t,'#4a4a58',2,4,1,18);rc(t,'#e8b930',0,0,5,4);rc(t,'#fff1a0',1,1,3,2);}),INK),0,2);}
        else if(q<.8)draw(ol(mk(11,10,t=>{rc(t,'#8a5a3a',0,0,11,10);rc(t,'#5e3a26',0,2,11,1);rc(t,'#5e3a26',0,7,11,1);rc(t,'#b57c4e',1,0,2,10);}),INK),0,2);else for(let k=0;k<3;k++)x.drawImage(K.pick(SP.flower),i+k*5,y-6);px+=20+F(rn()*46);}
      else if(r===2){const q=rn();if(q<.25)draw(SP.mush);else if(q<.5){x.drawImage(mkBush(14,10,'#4f9a4c'),i,y-9);lv.sway.push({x:i+4,y});}else if(q<.7){draw(mkBush(18,12,'#3f7a35'));}else if(q<.85){const hh=24+F(rn()*14);x.drawImage(ol(mk(5,hh,t=>{rc(t,'#efe9d8',1,0,3,hh);rc(t,'#4a4038',1,6,2,1);rc(t,'#7cbc4c',0,0,5,4);}),INK),i,y-hh+2);}else for(let k=0;k<3;k++)x.drawImage(K.pick(SP.flower),i+k*5,y-6);px+=16+F(rn()*40);}
      else if(r===3){const q=rn();if(q<.35)draw(K.pick(SP.rock));else if(q<.6){draw(mkBush(12,9,'#7a9a4c'));lv.sway.push({x:i+3,y});}else if(q<.8)draw(mkTree(26,'#3f7a45','#5e3a26'));else for(let k=0;k<2;k++)x.drawImage(K.pick(SP.flower),i+k*5,y-6);px+=24+F(rn()*50);}
      else{const q=rn();if(q<.3&&h[i]<232){draw(mkPalm(26+F(rn()*14)),-14);px+=34;}else if(q<.45&&h[i]<228){draw(SP.hut,0);px+=34;}else if(q<.65)draw(SP.shell);else if(q<.85){draw(K.pick(SP.rock));}else lv.sway.push({x:i,y});px+=18+F(rn()*40);}}
  });
  lv.ground=cv;}
/* ---------- données de progression ---------- */
const ITEM={L:{w:1,v:6,g:230,c:.5},S:{w:3,v:15,g:340,c:.2},B:{w:6,v:32,g:400,c:.1},G:{w:4,v:90,g:340,c:.15}};
const UP=[
{id:'strong',n:['Plumes robustes','Sturdy feathers'],d:['Le courrier pèse moins lourd en vol.','Cargo feels lighter in flight.'],e:['-8 % de poids ressenti par niveau','-8% felt weight per level'],max:5,cost:[50,120,230,420,750],icon:'featherI'},
{id:'hearts',n:['Cœur de plume','Feather heart'],d:['Un cœur de plus pour encaisser les chocs.','One more heart to absorb bumps.'],e:['+1 cœur par niveau','+1 heart per level'],max:4,cost:[150,350,700,1300],icon:'heart'},
{id:'magnet',n:['Aimant à courrier','Mail magnet'],d:['Les ballons viennent à toi.','Balloons drift toward you.'],e:['+10 px de portée par niveau','+10 px pickup range per level'],max:4,cost:[80,180,360,700],icon:'magnet'},
{id:'aim',n:['Œil de lynx','Lynx eye'],d:['Trajectoire plus longue et boîtes plus faciles à viser.','Longer aim path, wider mailbox catch.'],e:['Visée +0,3 s et zone +2 px par niveau','Aim +0.3 s and catch +2 px per level'],max:4,cost:[100,220,450,900],icon:'eye'},
{id:'cap',n:['Sacoche extensible','Roomy satchel'],d:['Porte plus de lettres et colis.','Carry more letters and parcels.'],e:['+1 place de courrier par niveau','+1 cargo slot per level'],max:4,cost:[120,300,650,1200],icon:'bagI'},
{id:'coin',n:['Tampon doré','Golden stamp'],d:['Chaque livraison rapporte davantage.','Every delivery pays more.'],e:['+10 % de pièces par niveau','+10% coins per level'],max:5,cost:[150,300,600,1100,1900],icon:'stamp'},
{id:'glide',n:['Plumes de planeur','Glider feathers'],d:['Plane plus doucement en maintenant.','Glide more gently when holding.'],e:['Chute en plané -15 % par niveau','Glide fall -15% per level'],max:3,cost:[100,260,600],icon:'glideI'},
{id:'vigor',n:['Ailes vives','Lively wings'],d:['Chaque battement porte plus haut.','Each flap lifts higher.'],e:['+4 % de puissance de battement par niveau','+4% flap power per level'],max:3,cost:[140,340,800],icon:'bolt'}];
const GEAR=[
{id:'cap',s:'head',n:['Casquette du facteur',"Postman's cap"],e:['+8 % de pièces','+8% coins'],cost:90},
{id:'beret',s:'head',n:['Béret bleu nuit','Midnight beret'],e:['+1 cœur','+1 heart'],cost:220},
{id:'straw',s:'head',n:['Chapeau de paille','Straw hat'],e:['Pluie : -50 % de pénalité','Rain: -50% penalty'],cost:180},
{id:'helmet',s:'head',n:['Casque de cuir','Leather helmet'],e:['+0,5 s d’invulnérabilité','+0.5 s invulnerability'],cost:340},
{id:'goggles',s:'eyes',n:["Lunettes d'aviateur",'Aviator goggles'],e:['Visée +0,6 s','Aim +0.6 s'],cost:160},
{id:'monocle',s:'eyes',n:['Monocle doré','Golden monocle'],e:['Zone de dépôt +3 px','Mailbox catch +3 px'],cost:280},
{id:'scarf',s:'neck',n:['Écharpe rouge','Red scarf'],e:['Rafales -30 %','Gusts -30%'],cost:120},
{id:'bow',s:'neck',n:['Nœud papillon','Bow tie'],e:['+5 % de pièces, combo +1','+5% coins, combo cap +1'],cost:240},
{id:'bell',s:'neck',n:['Grelot doré','Golden bell'],e:['Aimant +12 px','Magnet +12 px'],cost:200},
{id:'satchel',s:'bag',n:['Sacoche de toile','Canvas satchel'],e:['+1 place','+1 slot'],cost:100},
{id:'satchel2',s:'bag',n:['Besace brodée','Embroidered bag'],e:['+2 places','+2 slots'],cost:420,req:25},
{id:'basket',s:'bag',n:["Panier d'osier",'Wicker basket'],e:['+3 places','+3 slots'],cost:800,req:60},
{id:'gold',s:'plume',n:['Plume dorée','Golden plume'],e:['+10 % de pièces','+10% coins'],cost:300},
{id:'azure',s:'plume',n:['Plume azur','Azure plume'],e:['Poids ressenti -10 %','Felt weight -10%'],cost:360,req:12},
{id:'scarlet',s:'plume',n:['Plume écarlate','Scarlet plume'],e:['Battement +5 %','Flap power +5%'],cost:480,req:45}];
const SLOTN={head:['Tête','Head'],eyes:['Yeux','Eyes'],neck:['Cou','Neck'],bag:['Sac','Bag'],plume:['Plume','Plume']};
const NEST=[
{id:'moss',n:['Lit de mousse','Moss bed'],d:['Un coin douillet pour récupérer.','A cosy spot to recover.'],e:['+1 cœur','+1 heart'],cost:80},
{id:'roof',n:['Toit de chaume','Thatched roof'],d:['La pluie goutte moins sur tes plumes.','Less rain on your feathers.'],e:['Pluie : -50 % de pénalité','Rain: -50% penalty'],cost:150},
{id:'lantern',n:['Lanterne','Lantern'],d:['Une lumière chaude pour les longues tournées.','Warm light for long rounds.'],e:['+8 % de pièces','+8% coins'],cost:200},
{id:'homebox',n:['Boîte du nid','Nest mailbox'],d:['Ta propre boîte aux lettres.','Your very own mailbox.'],e:['+1 place de courrier','+1 cargo slot'],cost:260},
{id:'flowers',n:['Pots de fleurs','Flower pots'],d:['Des fleurs pour un dépôt parfait.','Flowers for perfect drops.'],e:['Dépôt parfait +25 %','Perfect drop +25%'],cost:320},
{id:'bunting',n:['Guirlande de fanions','Bunting'],d:['L’ambiance de fête fait durer les séries.','Festive mood extends streaks.'],e:['Combo max +2','Combo cap +2'],cost:400},
{id:'balcony',n:['Balcon de bois','Wooden balcony'],d:['Pour se remettre d’un choc.','A place to recover from bumps.'],e:['+0,4 s d’invulnérabilité','+0.4 s invulnerability'],cost:520},
{id:'chimney',n:['Cheminée fumante','Smoky chimney'],d:['Un chocolat chaud avant chaque départ.','Hot cocoa before each flight.'],e:['+8 % de pièces','+8% coins'],cost:650},
{id:'vane',n:['Girouette','Weather vane'],d:['Tu sens les rafales venir.','You feel gusts coming.'],e:['Rafales -25 %','Gusts -25%'],cost:800},
{id:'hammock',n:['Hamac','Hammock'],d:['Une vraie sieste, un vrai cœur en plus.','A real nap, a bonus heart.'],e:['+1 cœur','+1 heart'],cost:950},
{id:'telescope',n:['Longue-vue','Spyglass'],d:['Tu repères mieux les boîtes.','You spot mailboxes better.'],e:['Zone de dépôt +2 px','Mailbox catch +2 px'],cost:1100},
{id:'clock',n:['Horloge de la poste','Post clock'],d:['Un peu plus de temps pour les courses.','A little more time for races.'],e:['Temps de référence +6 %','Par time +6%'],cost:1300},
{id:'windmill',n:['Moulin miniature','Tiny windmill'],d:['Il tourne… et les anneaux donnent plus.','It spins, and rings give more.'],e:['Anneaux de vent +15 %','Wind rings +15%'],cost:1600}];
const QUESTS=[
{id:'q1',n:['Premier courrier','First delivery'],d:['Livre 1 courrier','Deliver 1 item'],k:'deliv',t:1,r:30},
{id:'q2',n:['Facteur du village','Village postie'],d:['Livre 25 courriers','Deliver 25 items'],k:'deliv',t:25,r:80},
{id:'q3',n:['Courrier express','Express mail'],d:['Livre 100 courriers','Deliver 100 items'],k:'deliv',t:100,r:220},
{id:'q4',n:["Tireur d'élite",'Sharpshooter'],d:['10 dépôts parfaits','10 perfect drops'],k:'perfect',t:10,r:120},
{id:'q5',n:['Sous la pluie','In the rain'],d:['10 livraisons sous la pluie','10 deliveries in rain'],k:'rain',t:10,r:150},
{id:'q6',n:['Petit collectionneur','Little collector'],d:['Gagne 10 étoiles','Earn 10 stars'],k:'stars',t:10,r:100},
{id:'q7',n:['Constellation','Constellation'],d:['Gagne 50 étoiles','Earn 50 stars'],k:'stars',t:50,r:320},
{id:'q8',n:['Esquive de corbeaux','Crow dodger'],d:['Esquive 30 corbeaux','Dodge 30 crows'],k:'crows',t:30,r:120},
{id:'q9',n:['Bien équipé','Well equipped'],d:['Possède 4 accessoires','Own 4 accessories'],k:'gearN',t:4,r:150},
{id:'q10',n:['Architecte de nid','Nest architect'],d:['Installe 6 décors au nid','Place 6 nest items'],k:'nestN',t:6,r:250},
{id:'q11',n:['Coursier chevronné','Seasoned courier'],d:['Termine 20 tournées','Finish 20 rounds'],k:'cleared',t:20,r:300},
{id:'q12',n:['Combo magistral','Master combo'],d:['Série de 8 dépôts','Streak of 8 drops'],k:'combo',t:8,r:200},
{id:'q13',n:['Maître des courses','Race master'],d:['3 étoiles à 3 courses','3 stars on 3 races'],k:'race3',t:3,r:250},
{id:'q14',n:['Longue route','Long road'],d:['Parcours 100 km','Fly 100 km'],k:'dist',t:100,r:260},
{id:'q15',n:["Roi de l'archipel",'Archipelago hero'],d:["Termine la dernière tournée",'Finish the last round'],k:'last',t:1,r:600}];
const TIPS=[
['Maintiens pour planer : tu tombes plus doucement.','Hold to glide: you fall more gently.'],
['Un colis lourd fatigue ! Dépose-le en premier.','Heavy parcels tire you out. Drop them first.'],
['La flèche de visée montre où tombera le courrier.','The aim path shows where mail will land.'],
['Un dépôt au centre de la boîte est « Parfait ».','A dead-centre drop is “Perfect”.'],
['Les corbeaux volent le courrier. Esquive-les !','Crows steal mail. Dodge them!'],
['Sous la pluie, tout paie 20 % de plus.','In the rain, deliveries pay 20% more.'],
['Les anneaux dorés donnent un coup de vent arrière.','Golden rings give a tailwind boost.'],
['Améliore ton nid : chaque décor aide en vol.','Upgrade your nest: every piece helps in flight.']];
const ITEMN={L:['Lettre','Letter'],S:['Petit colis','Small parcel'],B:['Gros colis','Big parcel'],G:['Colis doré','Golden parcel']};
/* ---------- état & sauvegarde ---------- */
function newS(){return{coins:50,stars:Array(45).fill(0),up:{strong:0,hearts:0,magnet:0,aim:0,cap:0,coin:0,glide:0,vigor:0},gear:{own:{},eq:{head:'',eyes:'',neck:'',bag:'',plume:''}},nest:{},claimed:{},st:{deliv:0,perfect:0,rain:0,crows:0,combo:0,race3:0,dist:0,picked:0,tours:0,falls:0},gift:'',streak:0,intro:0,seen:{},sel:0,savedAt:0};}
let S=newS();
function loadS(){const d=K.load(),b=newS();if(d){for(const k in b){if(d[k]!==undefined){if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k]))Object.assign(b[k],d[k]);else b[k]=d[k];}}b.gear.eq=Object.assign({head:'',eyes:'',neck:'',bag:'',plume:''},d.gear&&d.gear.eq);}
  if(!Array.isArray(b.stars)||b.stars.length<45){const s=Array(45).fill(0);(b.stars||[]).forEach((v,i)=>s[i]=v|0);b.stars=s;}S=b;
  if(DEMO){S.coins=5000;S.stars=S.stars.map((v,i)=>i<30?3:i<34?2:0);for(const u of UP)S.up[u.id]=Math.min(2,u.max);for(const g of GEAR)S.gear.own[g.id]=1;S.gear.eq={head:'cap',eyes:'goggles',neck:'scarf',bag:'satchel',plume:'gold'};for(const n of NEST.slice(0,7))S.nest[n.id]=1;S.intro=1;S.st.deliv=60;S.st.perfect=12;}}
function saveS(){S.savedAt=Date.now();K.save(S);}
let FX={};
function fx(){const u=S.up,e=S.gear.eq,n=S.nest,gi=(s,id)=>e[s]===id;
  FX={hearts:3+u.hearts+(gi('head','beret')?1:0)+(n.moss?1:0)+(n.hammock?1:0),
  cap:3+u.cap+(gi('bag','satchel')?1:0)+(gi('bag','satchel2')?2:0)+(gi('bag','basket')?3:0)+(n.homebox?1:0),
  coinPct:u.coin*10+(gi('head','cap')?8:0)+(gi('neck','bow')?5:0)+(gi('plume','gold')?10:0)+(n.lantern?8:0)+(n.chimney?8:0),
  weightRes:mn(.7,u.strong*.08+(gi('plume','azure')?.1:0)),magnet:u.magnet*10+(gi('neck','bell')?12:0),
  aim:u.aim+(gi('eyes','goggles')?2:0),catchW:u.aim*2+(gi('eyes','monocle')?3:0)+(n.telescope?2:0),
  glide:u.glide*.15,vigor:u.vigor*.04+(gi('plume','scarlet')?.05:0),inv:1.6+(gi('head','helmet')?.5:0)+(n.balcony?.4:0),
  rainRes:mn(.9,(n.roof?.5:0)+(gi('head','straw')?.5:0)),gust:1-(gi('neck','scarf')?.3:0)-(n.vane?.25:0),
  perfect:1.5+(n.flowers?.25:0),comboCap:6+(gi('neck','bow')?1:0)+(n.bunting?2:0),par:1+(n.clock?.06:0),ring:1+(n.windmill?.15:0)};return FX;}
function totalStars(){return S.stars.reduce((a,b)=>a+b,0);}
function statVal(k){const st=S.st;switch(k){case'stars':return totalStars();case'gearN':return Object.keys(S.gear.own).length;case'nestN':return Object.keys(S.nest).length;case'cleared':return S.stars.filter(v=>v>0).length;case'last':return S.stars[44]>0?1:0;case'dist':return F(st.dist/1000);case'race3':return st.race3;default:return st[k]||0;}}
function claimable(){return QUESTS.filter(q=>!S.claimed[q.id]&&statVal(q.k)>=q.t).length;}
function today(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function giftReady(){return S.gift!==today();}
function unlocked(i){return i===0||S.stars[i-1]>0||DEMO;}
function ownedAny(){return Object.keys(S.gear.own).length;}
/* ---------- génération de niveau ---------- */
function genLevel(i){const lv=tourInfo(i);K.seed(7000+i*131);const rn=K.rnd,r=lv.r,d=lv.d;
  lv.h=genTerrain(r,lv.len+900,3000+i);const hh=lv.h;
  lv.gy=x=>hh[cl(F(x),0,hh.length-1)];lv.surf=x=>r===4?mn(lv.gy(x),246):lv.gy(x);
  lv.wx=[];let x=800;while(x<lv.len-600){const q=rn(),pw=.15+(r===3?.15:0)+(r===4?.1:0)+d*.08,pr=.12+(r===2||r===0?.08:0)+d*.05;
    if(q<pw){const w=420+F(rn()*320);lv.wx.push({x0:x,x1:x+w,t:'wind',dir:rn()<.5?1:-1});x+=w+380;}else if(q<pw+pr){const w=460+F(rn()*360);lv.wx.push({x0:x,x1:x+w,t:'rain'});x+=w+380;}else x+=320;}
  const E=lv.ents=[];let c=0,mails=0,lastY=110,sx=560,se=0;const need=lv.q3+3,pickBase=.05+.03*r;
  const pickItem=()=>{const q=rn();return q<pickBase+.02?'B':q<pickBase+.3?'S':'L';};
  const bal=(x,y,it)=>E.push({k:'bal',x,y:cl(y,56,lv.gy(x)-46),it,col:F(rn()*5),ph:rn()*6,dx:0,dy:0});
  const mail=(x,gold)=>{let mxx=x;if(r===4){let b=null;for(let o=0;o<150;o+=6){for(const s of[1,-1]){if(lv.gy(x+o*s)<234){b=x+o*s;break;}}if(b!=null)break;}if(b!=null)mxx=b;}
    const raft=r===4&&lv.gy(mxx)>=238;E.push({k:'mail',x:mxx,y:raft?246:lv.gy(mxx+8)+1,col:F(rn()*3),gold:!!gold,flag:1,bump:0,raft});mails++;};
  const gate=(x)=>{const gap=cl(104-d*32+rn()*20,72,122),gy0=lv.gy(x+16);let gc=cl(lastY+(rn()-.5)*100,70+gap/2,mn(176,gy0-gap/2-26));if(gc<gap/2+30)gc=gap/2+30;lastY=gc;
    const th=R(gc-gap/2),hw=28+F(rn()*6);E.push({k:'hang',x,w:hw,h:th,spr:mkHang(r,th,hw)});
    const top=gc+gap/2,pw=[24,16,14,22,22][r]+F(rn()*4);const ph=lv.gy(x+pw/2)-top+2;if(ph>=24){E.push({k:'pil',x:x+F(rn()*6),w:pw,y:R(top),h:R(ph),spr:mkPillar(r,R(ph),pw)});}};
  const banner=(x,t)=>E.push({k:'banner',x:x-340,t});
  while(sx<lv.len-520){const left=(lv.len-520-sx)/215,q=rn();let ty;
    if(c<=0)ty=q<.62?'pick':q<.8?'gate':q<.9?'kite':'coin';
    else if(mails<need&&left<=need-mails+1.2)ty='mail';
    else ty=q<.24?'pick':q<.62?'mail':q<.76?'gate':q<.83?'kite':q<.89?'crow':q<.93?'coin':q<.93+(lv.race?.04:.015)?'ring':'ev';
    if(ty==='mail'&&c<=0)ty='pick';
    if(ty==='pick'&&c>=3)ty=rn()<.5?'gate':'kite';
    if(ty==='mail'&&mails>=need-1&&left>need-mails+2.5&&rn()<.55)ty=rn()<.6?'gate':'kite';
    se++;if(ty!=='mail'&&ty!=='pick'&&se>=5&&rn()<.5)ty='ev';if(ty==='ev')se=0;
    if(ty==='pick'){const nb=1+(rn()<.5?1:0)+(rn()<.2?1:0);for(let k=0;k<nb;k++)bal(sx+k*50,60+rn()*100,pickItem());c=mn(c+nb,5);}
    else if(ty==='mail'){mail(sx);c--;if(rn()<.3&&c>0){mail(sx+130+F(rn()*40));c--;}}
    else if(ty==='gate')gate(sx);
    else if(ty==='kite'){const nk=1+(rn()<.4+d*.3?1:0);for(let k=0;k<nk;k++){const ky=60+rn()*(lv.gy(sx)-150);E.push({k:'kite',x:sx+k*70,y:ky,amp:14+rn()*16,ph:rn()*6,spr:F(rn()*4)});}}
    else if(ty==='crow'){E.push({k:'crow',x:sx,y:lastY+(rn()-.5)*60});if(d>.5&&rn()<.5)E.push({k:'crow',x:sx+90,y:lastY+(rn()-.5)*80});}
    else if(ty==='coin'){for(let k=0;k<7;k++)E.push({k:'coin',x:sx+k*22,y:cl(lastY+sin(k/6*Math.PI)*-34,40,lv.gy(sx)-40),v:1,got:0});}
    else if(ty==='ring'){const nr=lv.race?3:1;for(let k=0;k<nr;k++){lastY=cl(lastY+(rn()-.5)*70,50,lv.gy(sx)-60);E.push({k:'ring',x:sx+k*90,y:lastY,got:0});}}
    else if(ty==='ev'){const e=F(rn()*5);
      if(e===0){banner(sx,['Arc-en-ciel de pièces !','Rainbow of coins!']);E.push({k:'rbw',x:sx});for(let k=0;k<9;k++){const a=Math.PI+k/8*Math.PI;E.push({k:'coin',x:sx+80+cos(a)*70,y:cl(lastY+60+sin(a)*52,40,lv.gy(sx)-40),v:3,got:0});}}
      else if(e===1){banner(sx,['Colis doré en vue !','Golden parcel ahead!']);bal(sx,70+rn()*60,'G');c=mn(c+1,5);}
      else if(e===2){banner(sx,['Embuscade de corbeaux !','Crow ambush!']);for(let k=0;k<3;k++)E.push({k:'crow',x:sx+k*34,y:50+k*55+rn()*20});}
      else if(e===3){banner(sx,['Fête des ballons !','Balloon festival!']);for(let k=0;k<5;k++)bal(sx+k*34,70+(k%2)*60+rn()*30,k%2?'S':'L');c=mn(c+3,5);}
      else{banner(sx,['Courant ascendant !','Thermal updraft!']);E.push({k:'therm',x:sx,w:64,y0:56});for(let k=0;k<4;k++)E.push({k:'coin',x:sx+32,y:70+k*30,v:2,got:0});}}
    sx+=190+F(rn()*60)+(ty==='ev'||ty==='coin'?40:0);}
  lv.need=need;E.sort((a,b)=>a.x-b.x);return lv;}
/* ---------- jeu : une tournée ---------- */
const OX=112;let run=null,scene='title',trans=null,blk=false,tipTxt=null,dlg=null,modal=null,mt=0;
const AMB=[];function initAmb(){AMB.length=0;K.seed(5);for(let i=0;i<22;i++)AMB.push({x:K.rnd()*W,y:K.rnd()*H*.8,vx:-(8+K.rnd()*14),vy:4+K.rnd()*8,ph:K.rnd()*6,s:K.rnd()});}
const BIRDS=[];
function updAmb(dt,r,sp){for(const a of AMB){a.x+=(a.vx-sp*.35)*dt;a.y+=(a.vy*(r===2?1.2:.4)+sin(K.t*2+a.ph)*8)*dt;a.ph+=dt;if(a.x<-6){a.x=W+4;a.y=K.rnd()*H*.8;}if(a.y>H-30)a.y=10;}
  if(K.rnd()<dt*.15&&BIRDS.length<4)BIRDS.push({x:W+10,y:20+K.rnd()*80,v:20+K.rnd()*20,ph:K.rnd()*6});for(let i=BIRDS.length-1;i>=0;i--){const b=BIRDS[i];b.x-=(b.v+sp*.2)*dt;b.ph+=dt*8;if(b.x<-10)BIRDS.splice(i,1);}}
function drawAmb(r,tod){const cs=[['#ffd0e0','#fff'],['#fff6c0','#fff'],['#c8e060','#e8b040'],['#fff','#e8f0ff'],['#fff','#d8f6ff']][r];
  for(const a of AMB){C.fillStyle=cs[a.s<.5?0:1];if(r===2||r===0)C.fillRect(R(a.x),R(a.y),3,2);else C.fillRect(R(a.x),R(a.y),2,1);if(r===2&&tod>=2&&sin(a.ph*3)>.3){C.fillStyle='#fff6a0';C.fillRect(R(a.x),R(a.y)+4,2,2);}}
  C.fillStyle='rgba(43,26,40,.6)';for(const b of BIRDS){const f=sin(b.ph)>0?1:0;C.fillRect(R(b.x),R(b.y)+f,2,1);C.fillRect(R(b.x)-2,R(b.y)+1-f,2,1);C.fillRect(R(b.x)+2,R(b.y)+1-f,2,1);}}
const CL=[];function initClouds(){CL.length=0;K.seed(9);for(let i=0;i<7;i++)CL.push({x:K.rnd()*W,y:10+K.rnd()*100,s:F(K.rnd()*4),f:.04+K.rnd()*.06});}
function drawSkyAll(r,tod,sc){C.drawImage(skyFor(tod),0,0);const bg=bgFor(r);
  for(const c of CL){const sp=SP.cloud[c.s];const x=((c.x-(sc*c.f+K.t*3))%(W+90)+W+90)%(W+90)-80;K.draw(sp,x,c.y,{alpha:.9});}
  let o=-(R(sc*.1)%W);C.drawImage(bg.far,o,0);C.drawImage(bg.far,o+W,0);o=-(R(sc*.26)%W);C.drawImage(bg.mid,o,0);C.drawImage(bg.mid,o+W,0);
  if(r===4){for(let i=0;i<14;i++){const x=((i*89+R(K.t*6)+i*13)%W),y=190+((i*37)%52);if(sin(K.t*3+i)>.2){C.fillStyle='rgba(255,255,255,.7)';C.fillRect(x,y,2,1);}}}}
function tintScene(tod){const T=TOD[tod];if(T.ta){C.globalCompositeOperation='multiply';C.globalAlpha=tod===3?.85:.55;C.fillStyle=T.tint;C.fillRect(0,0,W,H);C.globalCompositeOperation='source-over';C.globalAlpha=1;}}
function hint(t,s){if(!run)return;run.hint=t;run.hintT=s||4;}
function weightNow(){let w=0;for(const it of run.items)w+=ITEM[it].w;return w*(1-run.fx.weightRes);}
function startRun(i){const lv=genLevel(i);buildGround(lv);fx();initAmb();initClouds();BIRDS.length=0;
  run={lv,i,scroll:0,t:0,time:0,state:'ready',y:110,vy:0,hearts:FX.hearts,maxH:FX.hearts,inv:0,items:[],sel:0,coins:0,deliv:0,perf:0,combo:0,best:0,hurts:0,used:false,drops:[],crows:[],fx:FX,speed:lv.speed,wm:1,rain:0,fa:0,hold:0,boost:0,shake:0,banner:null,bT:0,hint:null,hintT:0,picked:0,dodged:0,rainD:0,tut:{},paused:false,dying:0,fin:0,ph:0,flash:0,ev:0,wz:null,rot:0,bannerSeen:{},warnT:0,carry:0};
  S.seen.tut||hint(K.tr("Touche l'écran (ou Espace) pour battre des ailes. Maintiens pour planer.",'Tap (or Space) to flap. Hold to glide.'),99);
  K.sfx.ambient('wind');K.platform.gameplay(true);}
function wzAt(x){for(const w of run.lv.wx)if(x>=w.x0&&x<=w.x1)return w;return null;}
function hurt(kind){const r=run,f=r.fx;if(r.inv>0||r.state!=='fly')return;r.hearts--;r.hurts++;r.inv=f.inv;r.shake=.3;r.flash=.15;K.sfx.thud();K.sfx.bad();
  K.burst(OX,r.y,10,{colors:['#d9b57a','#b98558','#fff'],speed:50,up:20,life:.6});K.float(kind==='water'?K.tr('Plouf !','Splash!'):'-1',OX,r.y-14,'#ff9a86');
  if(r.hearts<=0){r.state='dying';r.dying=0;r.vy=-130;S.st.falls++;K.sfx.tone(300,.5,{to:80,type:'sawtooth',vol:.12});}else r.vy=mn(r.vy,-80);}
function stealCrow(c){const r=run;r.inv=mx(r.inv,.9);c.flee=true;K.sfx.tone(780,.12,{to:480,type:'sawtooth',vol:.07});K.sfx.tone(700,.12,{to:430,type:'sawtooth',vol:.07,delay:.16});r.shake=.15;
  if(r.items.length){const k=r.items.splice(r.sel%r.items.length,1)[0];c.carry=k;r.sel=0;K.float(K.tr('Voleur !','Thief!'),OX,r.y-16,'#ff9a86');}else{const l=mn(r.coins,10);r.coins-=l;K.float('-'+l,OX,r.y-16,'#ff9a86');}}
function dropItem(){const r=run;if(r.state!=='fly'||!r.items.length)return;const k=r.items.splice(r.sel%r.items.length,1)[0];r.sel=0;const I=ITEM[k];
  r.drops.push({k,wx:r.scroll+OX,y:r.y+8,py:r.y+8,vy:r.vy*.4,vxw:r.speed*(1-I.c),rot:0,t:0,st:0});K.sfx.whoosh();K.sfx.tone(520,.08,{to:320,vol:.05,type:'triangle'});}
function deliver(m,d){const r=run,f=r.fx,I=ITEM[d.k],dx=ab(d.wx-(m.x+8)),perfect=dx<=3.5;
  r.combo++;r.best=mx(r.best,r.combo);const cm=1+.1*mn(r.combo-1,f.comboCap);
  let v=I.v*cm*(1+f.coinPct/100)*(perfect?f.perfect:1)*(m.gold?3:1);const rain=r.rain>.5;if(rain){v*=1.2;r.rainD++;S.st.rain++;}v=mx(1,R(v));
  r.coins+=v;r.deliv++;S.st.deliv++;if(perfect){r.perf++;S.st.perfect++;}S.st.combo=mx(S.st.combo,r.combo);m.flag=0;m.bump=.4;
  const sx=m.x+8-r.scroll;K.burst(sx,m.y-26,perfect?18:10,{colors:perfect?['#f2b630','#fff1a0','#fff']:['#fff1d0','#f1dcae','#fff'],speed:60,up:30,life:.7});
  K.float('+'+v,sx,m.y-40,perfect?'#ffe08a':'#fff6e0');if(perfect)K.float(K.tr('Parfait !','Perfect!'),sx,m.y-54,'#ffd96a');
  if(r.combo>=3)K.float('x'+r.combo,sx+18,m.y-30,'#b8f08a');
  if(perfect){K.sfx.good();K.sfx.coin();}else{K.sfx.coin();K.sfx.tone(660,.1,{vol:.08,delay:.08,type:'triangle'});}}
function missDrop(d,water){const r=run;if(d.st)return;d.st=1;r.combo=0;K.sfx.thud();const sx=d.wx-r.scroll;K.burst(sx,d.y,5,{colors:water?['#e8fbff','#8fd8e8']:['#c4a070','#8a5a3a'],speed:30,up:20,life:.5});if(water)K.sfx.splash();}
function flapSfx(){K.sfx.noise(.09,{f:700+Math.random()*400,vol:.045});}
function updatePlay(dt){const r=run,lv=r.lv,f=r.fx,kp=K.keyPressed,kk=K.keys,p=K.ptr;
  if(r.paused){return;}
  r.t+=dt;r.ph+=dt;if(r.fa>0)r.fa-=dt;if(r.shake>0)r.shake-=dt;if(r.flash>0)r.flash-=dt;if(r.inv>0)r.inv-=dt;if(r.boost>0)r.boost-=dt;if(r.hintT>0){r.hintT-=dt;if(r.hintT<=0)r.hint=null;}if(r.bT>0)r.bT-=dt;
  /* entrées */
  let flap=!!(kp.Space||kp.ArrowUp||kp.KeyW),hold=!!(kk.Space||kk.ArrowUp||kk.KeyW),drop=!!(kp.ArrowDown||kp.KeyS||kp.KeyX||kp.Enter);
  if(kp.KeyP||kp.Escape){r.paused=true;K.platform.gameplay(false);return;}
  if(kp.Tab||kp.KeyQ){r.sel=(r.sel+1)%mx(1,r.items.length);}
  if(p.pressed){const px=p.x,py=p.y;
    if(px>=408&&py>=196){drop=true;}else if(px>=412&&py<26){/* pause/mute zone */if(px<444){r.paused=true;K.platform.gameplay(false);return;}}
    else if(py>=238&&px<4+28*FX.cap){const k=F((px-4)/28);if(k<r.items.length){r.sel=k;K.sfx.click();}}
    else if(py>=24){flap=true;r.ptrHold=true;}}
  if(!p.down)r.ptrHold=false;hold=hold||!!r.ptrHold;
  if(r.state==='ready'){r.y=110+sin(K.t*3)*4;r.vy=0;if(flap){r.state='fly';r.vy=-150;r.fa=.28;flapSfx();if(S.seen.tut)r.hint=null;else hint(K.tr('Frôle les ballons pour attraper le courrier.','Touch balloons to catch the mail.'),5);}updAmb(dt,lv.r,10);return;}
  if(r.state==='dying'){r.dying+=dt;r.vy+=520*dt;r.y+=r.vy*dt;r.rot+=dt*6;r.scroll+=r.speed*.25*dt;if(r.dying>1.1&&!modal){modal={t:'fall',t0:0};mt=0;K.platform.gameplay(false);}updAmb(dt,lv.r,r.speed*.2);return;}
  const wgt=weightNow(),wo=r.scroll+OX;
  /* météo */
  const wz=wzAt(wo);r.wz=wz;const tw=wz&&wz.t==='wind'?1+.22*wz.dir:1;r.wm+=(tw-r.wm)*mn(1,dt*1.6);const trn=wz&&wz.t==='rain'?1:0;r.rain+=(trn-r.rain)*mn(1,dt*1.2);const ak=r.rain>.5?'rain':'wind';if(r.amb!==ak){r.amb=ak;K.sfx.ambient(ak);}
  if(r.state==='fly'){
    const G=430*(1+.04*wgt+.1*r.rain*(1-f.rainRes));
    if(flap){r.vy=-150*(1-.012*wgt)*(1+f.vigor);r.fa=.28;r.hold=0;flapSfx();K.burst(OX-8,r.y+6,2,{colors:['#d9b57a','#b98558'],speed:18,up:-6,g:50,life:.5,size:1});}
    else{r.vy+=G*dt;if(hold)r.hold+=dt;else r.hold=0;
      if(hold&&r.hold>.1&&r.vy>0){const cap=(52+3*wgt)*(1-f.glide);r.vy+=(mn(r.vy,cap)-r.vy)*mn(1,dt*10);}}
    if(wz&&wz.t==='wind')r.vy+=95*sin(r.t*1.4)*f.gust*dt;
    r.vy=mn(r.vy,235);
  }else r.vy+=0;
  /* thermiques */
  for(const e of lv.ents){if(e.k==='therm'&&wo>e.x&&wo<e.x+e.w&&r.y>e.y0-20&&r.state==='fly'){r.vy-=620*dt;r.vy=mx(r.vy,-120);if(Math.random()<.3)K.burst(e.x-r.scroll+Math.random()*e.w,r.y+14,1,{colors:['#fff','#d8f6ff'],speed:6,up:30,g:-30,life:.6,size:1});}}
  r.y+=r.vy*dt;if(r.y<16){r.y=16;if(r.vy<0)r.vy=0;}
  const sf=lv.surf(wo);if(r.y+9>=sf&&r.state==='fly'){const water=lv.r===4&&lv.gy(wo)>=246;if(r.inv<=0)hurt(water?'water':'ground');else{K.sfx.thud();}r.y=sf-9;if(r.state==='fly')r.vy=-175;if(water)K.burst(OX,sf,8,{colors:['#e8fbff','#8fd8e8'],speed:40,up:50,life:.6});else K.burst(OX,sf,5,{colors:['#c4a070','#8a5a3a'],speed:25,up:20,life:.4});}
  /* défilement */
  const tutS=lv.i===0?.88:1;r.speed=lv.speed*r.wm*(r.boost>0?1.35:1)*tutS;r.scroll+=r.speed*dt;if(r.state==='fly'||r.state==='fin')r.time+=dt;S.st.dist+=r.speed*dt;
  if(r.state==='fin'){r.fin+=dt;r.y+=(100-r.y)*dt;if(r.fin>1.7&&!modal)endRun(true);}
  else if(wo>=lv.len){r.state='fin';r.fin=0;K.sfx.good();K.burst(OX+40,100,40,{colors:['#f2b630','#d9573f','#3d8fd0','#6fae4a','#fff'],speed:90,up:60,life:1.2,size:2});}
  /* entités */
  const mr=14+f.magnet*.8,sc=r.scroll;
  for(const e of lv.ents){if(e.x>sc+W+100)break;const sx=e.x-sc;if(sx<-90&&e.k!=='crow')continue;
    if(e.k==='bal'&&!e.got){const ey=e.y+e.dy+sin(r.t*2+e.ph)*4,ex=e.x+e.dx,ddx=ex-wo,ddy=ey+8-r.y,dist=sqrt(ddx*ddx+ddy*ddy);
      if(dist<mr+10&&f.magnet>0&&r.items.length<f.cap){e.dx-=ddx*dt*3.5;e.dy-=ddy*dt*3.5;}
      if(dist<15){if(r.items.length<f.cap){e.got=1;r.items.push(e.it);r.picked++;S.st.picked++;K.sfx.pop();K.burst(ex-sc,ey,12,{colors:[SP.balloon&&['#d9573f','#3d8fd0','#f2b630','#6fae4a','#b06ac0'][e.col],'#fff'],speed:50,up:20,life:.5});K.float(L(ITEMN[e.it]),ex-sc,ey-14,'#fff6e0');if(e.it==='G')K.sfx.good();}
        else if(r.warnT<=0){r.warnT=1.2;K.float(K.tr('Plein !','Full!'),OX,r.y-16,'#ffd96a');}}}
    else if(e.k==='coin'&&!e.got){const dx=e.x-wo,dy=e.y-r.y;if(dx*dx+dy*dy<(11+f.magnet*.4)*(11+f.magnet*.4)){e.got=1;const v=mx(1,R(e.v*(1+f.coinPct/100)));r.coins+=v;K.sfx.tone(1100+Math.random()*200,.06,{vol:.05});K.burst(e.x-sc,e.y,4,{colors:['#ffe08a','#fff'],speed:30,life:.4,size:1});if(e.v>1)K.float('+'+v,e.x-sc,e.y-8,'#ffe08a');}}
    else if(e.k==='ring'&&!e.got){if(ab(e.x+7-wo)<7&&ab(e.y-r.y)<14){e.got=1;r.boost=1.6*f.ring;r.coins+=R(5*f.ring);K.sfx.tone(600,.2,{to:1200,vol:.08,type:'triangle'});K.burst(e.x-sc+7,e.y,16,{colors:['#f2b630','#fff1a0'],speed:70,life:.6});K.float(K.tr('Vent arrière !','Tailwind!'),OX+30,r.y-18,'#ffe08a');}}
    else if(e.k==='hang'&&r.inv<=0&&r.state==='fly'){const rx=e.x+4,rw=e.w-8;if(circR(wo,r.y,7,rx,0,rw,e.h-2))hurt('obs');}
    else if(e.k==='pil'&&r.inv<=0&&r.state==='fly'){if(circR(wo,r.y,7,e.x+3,e.y+2,e.w-6,e.h))hurt('obs');}
    else if(e.k==='kite'&&r.inv<=0&&r.state==='fly'){const ky=e.y+sin(r.t*1.6+e.ph)*e.amp;const dx=e.x+7-wo,dy=ky+9-r.y;if(dx*dx+dy*dy<13*13)hurt('obs');}
    else if(e.k==='crow'&&!e.sp&&sc+W+20>=e.x){e.sp=1;r.crows.push({sx:W+24,y:cl(e.y,30,lv.gy(e.x)-30),vx:-(52+lv.d*34+Math.random()*16),wob:Math.random()*6,flee:false,carry:null});K.sfx.tone(600,.1,{to:900,type:'sawtooth',vol:.04});}
    else if(e.k==='banner'&&!e.sh&&sc+W*.55>=e.x&&sc<e.x+400){e.sh=1;r.banner=L(e.t);r.bT=3;K.sfx.tone(880,.08,{vol:.06,type:'triangle'});K.sfx.tone(1180,.12,{vol:.06,type:'triangle',delay:.08});}
    else if(e.k==='mail'&&e.bump>0)e.bump-=dt;}
  if(r.warnT>0)r.warnT-=dt;
  /* corbeaux */
  for(let i=r.crows.length-1;i>=0;i--){const c=r.crows[i];c.wob+=dt;
    if(!c.flee){c.sx+=c.vx*dt;if(c.sx>OX+30)c.y+=cl((r.y-c.y)*1.3,-40,40)*dt;c.y+=sin(c.wob*5)*18*dt;const dx=c.sx+10-OX,dy=c.y+7-r.y;if(r.inv<=0&&r.state==='fly'&&dx*dx+dy*dy<15*15)stealCrow(c);if(c.sx<-30){r.dodged++;S.st.crows++;r.crows.splice(i,1);}}
    else{c.sx+=(30+r.speed*.2)*dt;c.y-=26*dt;if(c.sx>W+30||c.y<-20)r.crows.splice(i,1);}}
  /* courrier lâché */
  const hw=7+f.catchW;
  for(let i=r.drops.length-1;i>=0;i--){const d=r.drops[i];d.t+=dt;d.rot+=dt*(d.k==='L'?7:3);if(d.st){d.y+=60*dt;if(d.t>d.dead)r.drops.splice(i,1);else if(d.t-d.t0>.7)r.drops.splice(i,1);continue;}
    d.py=d.y;d.vy+=ITEM[d.k].g*dt;d.y+=d.vy*dt;d.wx+=d.vxw*dt;let got=false;
    for(const m of lv.ents){if(m.k!=='mail')continue;if(m.x>d.wx+40)break;if(m.x+16<d.wx-40)continue;const top=m.y-23;if(d.py<top&&d.y>=top&&ab(d.wx-(m.x+8))<=hw){deliver(m,d);got=true;break;}}
    if(got){r.drops.splice(i,1);continue;}
    const s=lv.surf(d.wx);if(d.y>=s-3){missDrop(d,lv.r===4&&lv.gy(d.wx)>=246);d.t0=d.t;}}
  if(drop)dropItem();
  updAmb(dt,lv.r,r.speed);
  /* tutoriel */
  if(!S.seen.tut&&lv.i===0){if(!r.tut.b&&r.t>3&&r.items.length===0){r.tut.b=1;hint(K.tr('Frôle les ballons pour attraper le courrier.','Touch balloons to catch the mail.'),5);}
    if(!r.tut.c&&r.items.length>0){for(const m of lv.ents)if(m.k==='mail'&&m.x-wo>40&&m.x-wo<300){r.tut.c=1;hint(K.tr('Lâche le courrier avec le bouton « Lâcher » (ou la flèche bas) quand la cible est sur la boîte.','Drop mail with the Drop button (or Down arrow) when the target is over the mailbox.'),7);break;}}}
  if(r.state==='fly'&&r.hearts<=0){}
}
function circR(cx,cy,r,x,y,w,h){const nx=cl(cx,x,x+w),ny=cl(cy,y,y+h),dx=cx-nx,dy=cy-ny;return dx*dx+dy*dy<r*r;}
function endRun(done){const r=run,lv=r.lv;K.platform.gameplay(false);
  let stars=0,coins=r.coins,prime=0;
  if(done){stars=1;if(r.deliv>=lv.quota)stars=2;if(lv.race){if(r.deliv>=lv.quota&&r.time<=lv.par*r.fx.par)stars=3;}else if(r.deliv>=lv.q3)stars=3;
    prime=25+lv.i*3+stars*15;coins+=prime;const old=S.stars[lv.i];if(stars>old){S.stars[lv.i]=stars;}S.st.tours++;if(lv.race&&stars===3&&old<3)S.st.race3++;K.platform.score(S.st.deliv);}
  S.seen.tut=1;S.coins+=coins;S.st.coinsAll=(S.st.coinsAll||0)+coins;saveS();
  modal=null;res={i:lv.i,done,stars,coins:r.coins,prime,total:coins,time:r.time,deliv:r.deliv,perf:r.perf,best:r.best,quota:lv.quota,q3:lv.q3,race:lv.race,par:lv.par*r.fx.par,doubled:false,t:0,isNew:done&&stars>0};
  go('result');}
let res=null;
function continueAfterFall(){const r=run;r.state='fly';r.hearts=mn(2,r.maxH);r.y=90;r.vy=0;r.inv=2.6;r.used=true;r.dying=0;r.rot=0;modal=null;K.platform.gameplay(true);K.float(K.tr('On repart !','Off again!'),OX,70,'#b8f08a');}
/* ---------- rendu du jeu ---------- */
function planPreview(){const r=run,f=r.fx,lv=r.lv;if(!r.items.length||r.state!=='fly')return null;const k=r.items[r.sel%r.items.length],I=ITEM[k];
  let wx=r.scroll+OX,y=r.y+8,vy=r.vy*.4,t=0;const vx=r.speed*(1-I.c),T=.8+.3*f.aim,pts=[],hw=7+f.catchW;let end=null;
  while(t<T+0.01&&t<2.4){const py=y;vy+=I.g*.03;y+=vy*.03;wx+=vx*.03;t+=.03;pts.push([OX+(wx-(r.scroll+OX)),y]);
    let hit=null;for(const m of lv.ents){if(m.k!=='mail')continue;if(m.x>wx+30)break;if(m.x+16<wx-30)continue;const top=m.y-23;if(py<top&&y>=top&&ab(wx-(m.x+8))<=hw){hit=m;break;}}
    if(hit){end={x:OX+(wx-(r.scroll+OX)),y:hit.y-23,ok:1};break;}const s=lv.surf(wx);if(y>=s-3){end={x:OX+(wx-(r.scroll+OX)),y:s-1,ok:0};break;}}
  return{pts,end};}
const ITSP=k=>({L:SP.letter[0],S:SP.small,B:SP.big,G:SP.gold})[k];
function renderPlay(){const r=run,lv=r.lv,sc=r.scroll,rg=lv.r;
  C.save();if(r.shake>0)C.translate(R((Math.random()-.5)*3),R((Math.random()-.5)*3));
  drawSkyAll(rg,lv.tod,sc);
  C.drawImage(lv.ground,F(sc),0,W,H,0,0,W,H);
  /* herbes animées */
  for(const s of lv.sway){const sx=s.x-F(sc);if(sx<-8||sx>W+8)continue;const o=R(sin(K.t*2.2+s.x*.1)*1.2);C.fillStyle=rg===4?'#6fae4a':rg===3?'#7a9a4c':'#6fae4a';for(let k=0;k<3;k++){C.fillRect(sx+k*2+(k===1?o:o>>1),s.y-4-(k===1?2:0),1,4);}C.fillStyle='#9bd05a';C.fillRect(sx+2+o,s.y-6,1,2);}
  if(rg===4){C.fillStyle='rgba(76,170,200,.8)';C.fillRect(0,247,W,H-247);C.fillStyle='rgba(30,100,150,.35)';C.fillRect(0,258,W,H-258);C.fillStyle='#a8e8f4';C.fillRect(0,246,W,2);for(let i=0;i<W;i+=3){const yy=246+R(sin((i+sc)/7+K.t*2.5)*1.3);C.fillStyle='#e8fbff';C.fillRect(i,yy,2,1);}}
  /* arrivée */
  const fx0=lv.len-sc;if(fx0>-60&&fx0<W+60){const gy=lv.gy(lv.len);K.draw(SP.post,fx0-23,gy-48);for(let k=0;k<7;k++){const bx=fx0-80+k*22;C.fillStyle=['#d9573f','#f2b630','#3d8fd0','#6fae4a'][k%4];C.fillRect(bx,gy-52+R(sin(K.t*3+k)*1),6,4);}C.fillStyle='#fff1d0';C.fillRect(fx0-80,gy-54,140,1);
    C.fillStyle='rgba(255,255,255,.5)';for(let k=0;k<5;k++)C.fillRect(fx0-1+k*0,0+k*0,1,0);}
  /* entités */
  for(const e of lv.ents){if(e.x>sc+W+60)break;const sx=e.x-sc;if(sx<-120)continue;
    if(e.k==='rbw'){K.draw(SP.rainbow,sx,lv.gy(e.x)-70-60);continue;}
    if(e.k==='therm'){for(let k=0;k<7;k++){const yy=lv.gy(e.x)-((K.t*60+k*38)%(lv.gy(e.x)-30));C.fillStyle='rgba(255,255,255,.35)';C.fillRect(sx+6+k*8+R(sin(K.t*3+k)*3),R(yy),1,10);C.fillRect(sx+10+k*7+R(sin(K.t*3+k*2)*3),R(yy)+20,1,6);}continue;}
    if(e.k==='mail'){const spr=e.gold?SP.mailG[e.flag?0:1]:SP.mail[e.col][e.flag?0:1];if(e.raft)K.draw(SP.raft,sx-3,e.y-3+R(sin(K.t*2+e.x)*1));const by=e.bump>0?-R(sin(e.bump*14)*2):0;K.draw(spr,sx-1,e.y-26+by);
      if(r.items.length&&e.flag&&sx>0&&sx<W-30){C.fillStyle='#ffd96a';const ay=e.y-36+R(sin(K.t*5+e.x)*2);C.fillRect(sx+4,ay,7,1);C.fillRect(sx+5,ay+1,5,1);C.fillRect(sx+6,ay+2,3,1);C.fillRect(sx+7,ay+3,1,1);}continue;}
    if(e.k==='bal'){if(e.got)continue;const ex=e.x+e.dx-sc,ey=e.y+e.dy+sin(r.t*2+e.ph)*4;K.draw(SP.balloon[e.col],ex-7,ey-9);C.fillStyle='#5e3a26';C.fillRect(R(ex),R(ey+7),1,6);const is=ITSP(e.it);K.draw(is,ex-is.width/2,ey+13);if(e.it==='G'&&sin(K.t*8)>0){C.fillStyle='#fff';C.fillRect(R(ex)+8,R(ey)+10,2,2);C.fillRect(R(ex)-9,R(ey)+18,1,1);}continue;}
    if(e.k==='coin'){if(e.got)continue;K.draw(SP.coinA[F(K.t*8+e.x*.1)&3],sx-4,e.y-4+R(sin(K.t*3+e.x)*1.5));continue;}
    if(e.k==='ring'){if(e.got)continue;K.draw(SP.ring,sx,e.y-13+R(sin(K.t*3+e.x)*2));if(sin(K.t*7)>.5){C.fillStyle='#fff';C.fillRect(sx+2,R(e.y)-8,1,1);}continue;}
    if(e.k==='hang'){K.draw(e.spr,sx-1,-1);continue;}
    if(e.k==='pil'){K.draw(e.spr,sx-1,e.y);continue;}
    if(e.k==='kite'){const ky=e.y+sin(r.t*1.6+e.ph)*e.amp,gyy=lv.gy(e.x+7);C.fillStyle='rgba(255,246,224,.55)';for(let yy=R(ky)+18;yy<gyy;yy+=3)C.fillRect(sx+7-R((yy-ky)*.08),yy,1,1);K.draw(SP.kite[e.spr],sx-1,ky-1);
      for(let k=0;k<5;k++){C.fillStyle=k%2?'#fff1d0':['#d9573f','#3d8fd0','#f2b630','#b06ac0'][e.spr];C.fillRect(sx+6+R(sin(r.t*5+k*1.1)*2),R(ky)+19+k*3,2,2);}}}
  /* corbeaux */
  for(const c of r.crows){const fr=F(K.t*8+c.wob)&1;K.draw(SP.crow[fr],c.sx,c.y);if(c.carry){const is=ITSP(c.carry);K.draw(is,c.sx+4,c.y+13);}}
  /* ombre + visée */
  const wo=sc+OX,sfy=lv.surf(wo);if(r.state!=='dying'){const hgt=sfy-r.y;K.shadow(OX,sfy,mx(3,12-hgt*.04),2,.25*cl(1-hgt/220,.2,1));}
  const pv=planPreview();if(pv){const n=pv.pts.length;pv.pts.forEach((q,i)=>{if(i%2)return;C.fillStyle='rgba(43,26,26,.5)';C.fillRect(R(q[0]),R(q[1])+1,2,2);C.fillStyle=pv.end&&pv.end.ok?'#c8ff9a':'#fffbe0';C.globalAlpha=1-i/n*.5;C.fillRect(R(q[0]),R(q[1]),2,2);C.globalAlpha=1;});
    if(pv.end){const e=pv.end,pu=1+sin(K.t*8)*.5;C.fillStyle=e.ok?'#6fd05a':'#f2b630';for(let k=-4;k<=4;k++){C.fillRect(R(e.x)+k,R(e.y)+(ab(k)>2?1:0),1,1);}C.fillRect(R(e.x)-1,R(e.y)-1,3,1);if(e.ok){C.fillStyle='#fff';C.fillRect(R(e.x)-1,R(e.y)-3,1,1);C.fillRect(R(e.x),R(e.y)-2,1,1);C.fillRect(R(e.x)+1,R(e.y)-4,1,2);}}}
  /* courrier lâché */
  for(const d of r.drops){const sx=d.wx-sc,is=ITSP(d.k);if(d.st&&d.t-d.t0>.4&&F(K.t*20)%2)continue;C.save();C.translate(R(sx),R(d.y));C.rotate(d.st?0:sin(d.rot)*(d.k==='L'?.7:.25));C.drawImage(is,-is.width/2|0,-is.height/2|0);C.restore();}
  /* hibou */
  if(r.state==='ready'||r.state==='fly'||r.state==='fin'||r.state==='dying'){const f=r.state==='dying'?3:(r.fa>0?(r.fa>.14?0:2):1)+0;const fr=r.state==='dying'?3:((r.fa>.19)?0:(r.fa>.08)?2:1);
    const bob=r.state==='ready'?0:0;let vis=true;if(r.inv>0&&r.state==='fly'&&F(K.t*14)%2)vis=false;
    if(vis){const spr=SP.owl[fr];if(r.state==='dying'){C.save();C.translate(OX,R(r.y));C.rotate(r.rot);C.drawImage(spr,-16,-15);C.restore();}else K.draw(spr,OX-16,r.y-15);
      /* courrier porté */
      let k=0;for(const it of r.items){const is=ITSP(it);K.draw(is,OX-6-k*0+((k%2)?-3:2),r.y+11+k*2-(k>3?6:0)+0,{});k++;if(k>=3)break;}}}
  if(r.boost>0){C.fillStyle='rgba(255,246,200,.7)';for(let k=0;k<6;k++)C.fillRect(OX-20-k*14-R((K.t*200)%14),R(r.y)-8+((k*7)%18),10,1);}
  /* effets d'ambiance */
  drawAmb(rg,lv.tod);
  if(r.wz&&r.wz.t==='wind'||r.wm>1.02||r.wm<.98){C.fillStyle='rgba(255,255,255,.45)';for(let k=0;k<12;k++){const x=((k*97-K.t*(r.wz&&r.wz.dir<0?-1:1)*260-k*31)%(W+60)+W+60)%(W+60)-30,y=30+(k*53)%190;C.fillRect(R(x),y,14+k%3*6,1);}}
  if(r.rain>.02){C.fillStyle='rgba(50,70,110,'+(.2*r.rain).toFixed(2)+')';C.fillRect(0,0,W,H);C.fillStyle='rgba(200,225,250,'+(.7*r.rain).toFixed(2)+')';for(let k=0;k<70;k++){const x=((k*53+K.t*60)%(W+40)),y=((k*29+K.t*300+k*7)%(H+20));C.fillRect(R(x)-F(y/10)%2,R(y),1,4);}}
  tintScene(lv.tod);
  if(r.flash>0){C.fillStyle='rgba(255,255,255,'+(r.flash*3).toFixed(2)+')';C.fillRect(0,0,W,H);}
  C.restore();
}
function drawHUD(){const r=run,lv=r.lv,f=r.fx;
  C.fillStyle='rgba(43,26,26,.62)';C.fillRect(0,0,W,22);C.fillStyle='rgba(255,255,255,.12)';C.fillRect(0,21,W,1);
  for(let i=0;i<r.maxH;i++)K.draw(i<r.hearts?SP.heart:SP.heart0,5+i*11,5);
  K.draw(SP.coin,5+r.maxH*11+6,7);K.text(String(r.coins),5+r.maxH*11+19,3,{size:16,color:'#ffe08a'});
  const qx=170;K.draw(SP.mail[0][0],qx-2,-1,{sx:.5,sy:.5});K.text(r.deliv+'/'+lv.quota,qx+10,3,{size:16,color:r.deliv>=lv.quota?'#b8f08a':'#fff6e0'});
  /* progression */
  const bx=232,bw=130,pr=cl((r.scroll+OX)/lv.len,0,1);C.fillStyle=INK;C.fillRect(bx-1,8,bw+2,6);C.fillStyle='#8a7a68';C.fillRect(bx,9,bw,4);
  for(const w of lv.wx){C.fillStyle=w.t==='rain'?'#5aa7c9':'#e8f0f8';C.fillRect(bx+R(w.x0/lv.len*bw),9,mx(1,R((w.x1-w.x0)/lv.len*bw)),4);}
  C.fillStyle='#6fae4a';C.fillRect(bx,12,R(bw*pr),1);K.draw(SP.flag,bx+bw-2,3);K.draw(SP.pin,bx+R(bw*pr)-3,2);
  if(lv.race){K.draw(SP.clock,368,6);const tt=r.time,tc=tt<=lv.par*f.par?'#b8f08a':'#ff9a86';K.text(F(tt/60)+':'+('0'+F(tt%60)).slice(-2),380,3,{size:16,color:tc});}
  else{const st=(r.combo>1)?'x'+r.combo:'';if(st)K.text(st,372,3,{size:16,color:'#b8f08a'});}
  C.fillStyle='rgba(43,26,26,.5)';C.fillRect(416,2,28,18);C.fillStyle=INK;C.fillRect(417,3,26,16);C.fillStyle='#8a5a3a';C.fillRect(418,4,24,14);K.draw(SP.pause,424,6);
  /* file de courrier */
  for(let i=0;i<f.cap;i++){const x=4+i*28,y=240,sel=i===r.sel%mx(1,r.items.length)&&r.items.length>0;C.fillStyle=INK;C.fillRect(x,y,26,26);C.fillStyle=sel&&r.items[i]?'#f2b630':'#5e3a26';C.fillRect(x+1,y+1,24,24);C.fillStyle='rgba(43,26,26,.78)';C.fillRect(x+2,y+2,22,22);
    const it=r.items[i];if(it){const is=ITSP(it);K.draw(is,x+13-(is.width>>1),y+13-(is.height>>1));if(i===r.sel%r.items.length){C.fillStyle='#ffe08a';C.fillRect(x+10,y-3+R(sin(K.t*6)),5,1);}}}
  if(r.items.length){const w=weightNow();K.text(K.tr('Poids ','Load ')+R(w*10)/10,8+f.cap*28,246,{size:16,color:w>10?'#ff9a86':w>5?'#ffd96a':'#fff6e0',outline:INK});}
  /* bouton lâcher */
  const dx=412,dy=204,over=K.hit(K.ptr.x,K.ptr.y,dx,dy,60,56)&&K.ptr.down;C.fillStyle=INK;C.fillRect(dx,dy,60,56);C.fillStyle='#5e3a26';C.fillRect(dx+1,dy+1,58,54);C.fillStyle=r.items.length?(over?'#e0a02a':'#f2b630'):'#8a7a68';C.fillRect(dx+3,dy+3,54,50);C.fillStyle='rgba(255,255,255,.3)';C.fillRect(dx+3,dy+3,54,1);
  if(r.items.length){const is=ITSP(r.items[r.sel%r.items.length]);K.draw(is,dx+30-(is.width>>1),dy+10+R(sin(K.t*5)*1));}for(let k=0;k<4;k++){C.fillStyle=INK;C.fillRect(dx+26+k,dy+28+k*0,8-k*2,1);C.fillRect(dx+26+k,dy+28+k,8-k*2,1);}
  K.text(K.tr('Lâcher','Drop'),dx+30,dy+36,{size:16,align:'c',color:'#fff',shadow:INK});
  /* bannière / aide */
  if(r.banner&&r.bT>0){const a=mn(1,r.bT*2);K.panel(W/2-110,26,220,20,{});K.text(r.banner,W/2,28,{size:16,align:'c',color:'#8a3a1e',alpha:a});}
  if(r.hint&&r.hintT>0&&r.state!=='dying'){const ls=K.textLines(r.hint,300,16),h=ls.length*14+8;const hy=(r.banner&&r.bT>0)?50:26;K.panel(W/2-160,hy,320,h+4,{});ls.forEach((l,i)=>K.text(l,W/2,hy+4+i*14,{size:16,align:'c',color:'#5e3a26'}));}
  if(r.state==='ready'){const t=K.tr('Touche pour décoller','Tap to take off');K.text(t,W/2,150,{size:32,align:'c',color:'#fff6e0',outline:INK});}
  if(r.state==='fin'){K.text(K.tr('Arrivée !','Finish!'),W/2,100,{size:32,align:'c',color:'#ffe08a',outline:INK});}
  if(r.state==='fly'&&r.fa<=0&&r.t>2&&!r.tut.x){}
  K.muteButton(448,2);
}
/* ---------- interface ---------- */
function B(label,x,y,w,h,o){o=o||{};const p=K.ptr,dis=o.disabled,over=!blk&&!dis&&K.hit(p.x,p.y,x,y,w,h),down=over&&p.down;
  const col=dis?'#a89a86':(o.color||P.green),dk=dis?'#7d7062':(o.dark||P.greenD),off=down?1:0;
  C.fillStyle=INK;C.fillRect(x+1,y,w-2,h);C.fillRect(x,y+1,w,h-2);C.fillStyle=dk;C.fillRect(x+1,y+1,w-2,h-2);C.fillStyle=col;C.fillRect(x+2,y+2+off,w-4,h-5-off);C.fillStyle='rgba(255,255,255,.3)';C.fillRect(x+2,y+2+off,w-4,1);
  if(over&&!down){C.fillStyle='rgba(255,255,255,.18)';C.fillRect(x+2,y+2,w-4,h-5);}
  let tx=x+w/2+(o.tx||0);if(o.icon){const iw=o.icon.width;K.draw(o.icon,x+6,y+R((h-o.icon.height)/2)+off);tx+=(iw+2)/2;}
  if(label)K.text(label,tx,y+R((h-16)/2)+off,{size:16,align:'c',color:dis?'#d8ccb8':'#fff',shadow:dk});
  if(over&&p.clicked){p.clicked=false;K.sfx.click();return true;}return false;}
function hot(x,y,w,h){const p=K.ptr;if(!blk&&K.hit(p.x,p.y,x,y,w,h)&&p.clicked){p.clicked=false;K.sfx.click();return true;}return false;}
function hov(x,y,w,h){return!blk&&K.hit(K.ptr.x,K.ptr.y,x,y,w,h);}
function muteB(x,y){const m=K.sfx.isMuted();if(B(m?'x':'son',x,y,26,18,{color:'#8a7a68',dark:'#5a4a3a'}))K.sfx.setMuted(!m);}
function go(to,fn){if(trans)return;trans={t:0,to,fn,sw:0};}
function ease(t){t=cl(t,0,1);return 1-Math.pow(1-t,3);}
function stars(x,y,n,big,max){max=max||3;for(let i=0;i<max;i++){const s=i<n?(big?SP.starB:SP.star):(big?SP.starB0:SP.star0);K.draw(s,x+i*(big?18:10),y);}}
function coinTxt(x,y,v,col,align){const s=K.fmt(v);const w=K.textW(s,16)+10;const sx=align==='r'?x-w:x;K.draw(SP.coin,sx,y+3);K.text(s,sx+11,y,{size:16,color:col||'#ffe08a'});return w;}
const OWLC={};function owlFor(eq,f){const k=JSON.stringify(eq)+f;if(OWLC[k])return OWLC[k];if(Object.keys(OWLC).length>60)for(const q in OWLC)delete OWLC[q];return OWLC[k]=ol(mk(30,29,x=>drawOwl(x,f===3?1:f,eq,f===3)),INK);}
function accIcon(id,slot){const c=mk(30,29,x=>{if(slot==='head'||slot==='eyes'||slot==='neck'||slot==='bag'){ACC[id](x,1);}else{const pc={gold:['#f2b630','#ffe08a'],azure:['#3f8fd0','#a8dcf5'],scarlet:['#c0392b','#f59a80']}[id];ln(x,pc[0],4,22,22,4,3);ln(x,pc[1],4,22,21,4,1);ln(x,pc[0],8,24,24,8,2);}});return scl(ol(crop(c),INK),slot==='bag'||slot==='plume'?1:2);}
/* nid */
function NS(){const nd=SP.nd={};
  nd.moss=mk(50,14,x=>{el(x,'#4f8f3c',25,8,24,6);el(x,'#7cbc4c',24,6,21,4);dith(x,'#9bd05a',8,4,30,3,0);});
  nd.roof=ol(mk(70,26,x=>{for(let j=0;j<26;j++){const k=R(j*35/26);rc(x,j%4===0?'#a07a3e':'#d9b85a',35-k-1,j,k*2+2,1);if(j%4===2)dith(x,'#b8944a',35-k,j,k*2,1,j);}rc(x,'#8a6a2e',0,24,70,2);}),INK);
  nd.lantern=ol(mk(10,18,x=>{rc(x,'#5e3a26',4,0,2,4);rc(x,'#4a4a58',2,4,6,2);rc(x,'#ffd96a',3,6,4,8);rc(x,'#fff6c0',4,7,2,4);rc(x,'#4a4a58',2,14,6,2);x.globalAlpha=.25;el(x,'#ffd96a',5,10,5,6);x.globalAlpha=1;}),INK);
  nd.flowers=ol(mk(30,16,x=>{for(const px of[2,17]){rc(x,'#b8553f',px,9,10,7);rc(x,'#8e3a2c',px,9,10,1);for(let k=0;k<3;k++){rc(x,'#4f8f3c',px+2+k*3,4,1,5);rc(x,['#f06a8a','#fff1a0','#b08ae0'][k],px+1+k*3,1+(k%2),3,3);}}}),INK);
  nd.bunting=mk(50,14,x=>{for(let i=0;i<50;i++){const y=R(sin(i/50*Math.PI)*5);rc(x,'#6b4228',i,y,1,1);}for(let k=0;k<6;k++){const px=3+k*8,y=R(sin((px+2)/50*Math.PI)*5)+1;const c=['#d9573f','#f2b630','#3d8fd0','#6fae4a','#b06ac0','#f08a70'][k];for(let j=0;j<6;j++)rc(x,c,px+(j>>1),y+j,5-j,1);}});
  nd.balcony=ol(mk(66,14,x=>{rc(x,'#b57c4e',0,8,66,6);for(let i=0;i<66;i+=8)rc(x,'#8a5a3a',i,8,1,6);rc(x,'#d49a5c',0,8,66,1);rc(x,'#8a5a3a',0,0,2,9);rc(x,'#8a5a3a',64,0,2,9);rc(x,'#8a5a3a',0,0,66,1);for(let i=8;i<64;i+=10)rc(x,'#8a5a3a',i,1,2,7);}),INK);
  nd.chimney=ol(mk(12,22,x=>{rc(x,'#b8553f',1,4,10,18);for(let j=4;j<22;j+=4)rc(x,'#8e3a2c',1,j,10,1);rc(x,'#6e6a74',0,0,12,4);rc(x,'#9a96a2',0,0,12,1);}),INK);
  nd.vane=ol(mk(14,14,x=>{rc(x,'#4a4a58',6,4,2,10);rc(x,'#f2b630',1,2,12,3);rc(x,'#f2b630',10,0,3,7);rc(x,'#d9573f',0,3,3,2);}),INK);
  nd.hammock=ol(mk(40,20,x=>{for(let i=0;i<40;i++){const y=R(4+sin(i/40*Math.PI)*10);rc(x,'#d9573f',i,y,1,3);rc(x,'#f08a70',i,y,1,1);}rc(x,'#6b4228',0,0,2,6);rc(x,'#6b4228',38,0,2,6);}),INK);
  nd.telescope=ol(mk(22,22,x=>{ln(x,'#6b4228',11,12,5,22,1);ln(x,'#6b4228',11,12,17,22,1);ln(x,'#6b4228',11,12,11,22,1);ln(x,'#c8a24a',6,10,18,3,4);rc(x,'#8bc4e0',3,10,2,3);rc(x,'#fff1a0',10,6,3,1);}),INK);
  nd.clock=ol(mk(16,16,x=>{el(x,'#6b4228',8,8,7,7);el(x,'#fff1d0',8,8,6,6);rc(x,INK,8,3,1,5);rc(x,INK,8,8,4,1);rc(x,'#d9573f',8,8,1,1);}),INK);
  nd.windmill=ol(mk(26,32,x=>{rc(x,'#d9c9a8',9,12,8,20);rc(x,'#b8553f',8,8,10,5);ln(x,'#f1e7d0',13,10,3,2,1);ln(x,'#f1e7d0',13,10,23,18,1);ln(x,'#f1e7d0',13,10,23,2,1);ln(x,'#f1e7d0',13,10,3,18,1);rc(x,'#6b4228',11,26,4,6);}),INK);
  nd.homebox=SP.mail[1][1];}
const NC={};
function nestCanvas(eq){const k=JSON.stringify(S.nest)+JSON.stringify(eq);if(NC.k===k)return NC.c;const n=S.nest,cnt=Object.keys(n).length,nd=SP.nd;
  const c=mk(200,98,x=>{x.drawImage(skyFor(2),300,100,200,98,0,0,200,98);const bg=bgFor(0);x.drawImage(bg.far,300,100,200,98,0,0,200,98);x.drawImage(bg.mid,300,100,200,98,0,0,200,98);
    rc(x,'#6b4228',0,78,200,13);rc(x,'#8a5a3a',0,78,200,3);rc(x,'#4e2f1e',0,89,200,2);for(let i=6;i<200;i+=17)rc(x,'#4e2f1e',i,82,5,1);for(let i=0;i<6;i++){el(x,'#4f8f3c',10+i*38,76,12,5);el(x,'#7cbc4c',8+i*38,74,8,3);}
    const W2=30+mn(12,cnt*1.3);
    if(n.bunting)for(let i=0;i<4;i++)x.drawImage(nd.bunting,i*50,2);
    if(n.hammock){x.drawImage(nd.hammock,10,38);rc(x,'#6b4228',6,36,3,42);}
    if(n.roof){rc(x,'#8a5a3a',72,38,3,32);rc(x,'#8a5a3a',126,38,3,32);x.drawImage(nd.roof,65,14);}
    if(n.vane)x.drawImage(nd.vane,93,3);if(n.chimney){x.drawImage(nd.chimney,114,6);for(let k=0;k<3;k++){x.globalAlpha=.5-k*.12;el(x,'#fff',118+k*3,2-k*3,2+k,2+k);x.globalAlpha=1;}}
    if(n.clock)x.drawImage(nd.clock,148,10);if(n.windmill)x.drawImage(nd.windmill,168,12);
    if(n.lantern){x.drawImage(nd.lantern,60,34);}
    el(x,'#6b4228',100,70,W2+3,11);el(x,'#8a5a3a',100,69,W2,9);for(let i=-W2;i<W2;i+=4)rc(x,'#4e2f1e',100+i,64+R(sin(i)*2)+2,3,1);
    x.drawImage(owlFor(eq,1),84,42);
    el(x,'#6b4228',100,76,W2+2,7);el(x,'#8a5a3a',100,75,W2-1,5);for(let i=-W2;i<W2;i+=5){rc(x,'#4e2f1e',100+i,72+R(cos(i)*1),4,1);rc(x,'#b57c4e',100+i+1,76,2,1);}
    if(n.moss)x.drawImage(nd.moss,75,68);
    if(n.balcony)x.drawImage(nd.balcony,67,74);
    if(n.flowers)x.drawImage(nd.flowers,134,63);
    if(n.homebox)x.drawImage(nd.homebox,164,51);if(n.telescope)x.drawImage(nd.telescope,36,57);});
  NC.k=k;NC.c=c;return c;}
function ndIcon(id){const s=SP.nd[id];return s.width<=30&&s.height<=17?scl(s,2):s;}
const IC={};function iconFor(kind,it){const k=kind+it.id;if(IC[k])return IC[k];let c;if(kind==='atelier')c=scl(SP[it.icon],it.icon==='heart'?3:2);else if(kind==='tenue')c=accIcon(it.id,it.s);else c=ndIcon(it.id);return IC[k]=c;}
/* guide */
function guideSprite(){if(SP.guide)return SP.guide;const c=ol(mk(30,29,x=>drawOwl(x,1,{head:'helmet',eyes:'monocle',neck:'scarf',bag:'',plume:''},false)),INK);return SP.guide=hazeC(c,'#b4bccc',.4);}
function say(lines,cb){dlg={lines,i:0,c:0,cb};K.sfx.tone(520,.06,{vol:.05});}
function drawDlg(){const d=dlg;const l=L(d.lines[d.i]),sh=F(d.c);const e=ease(mt);C.globalAlpha=e;K.panel(8,192+(1-e)*10|0,464,72,{});
  K.draw(scl(guideSprite(),2),16,198+((1-e)*10|0));K.text('Oncle Hulotte',92,198+((1-e)*10|0),{size:16,color:'#b8553f'});
  const ls=K.textLines(l,366,16);let n=sh;ls.forEach((t,i)=>{K.text(t.slice(0,mx(0,n)),92,214+i*15+((1-e)*10|0),{size:16,color:'#5e3a26'});n-=t.length+1;});
  if(sh>=l.length&&F(K.t*3)%2)K.draw(SP.arrowR,452,248,{});C.globalAlpha=1;}
function updDlg(dt){if(!dlg)return;const l=L(dlg.lines[dlg.i]);if(dlg.c<l.length){dlg.c+=dt*46;if(Math.floor(dlg.c)%3===0)K.sfx.tone(400+Math.random()*60,.02,{vol:.02,type:'triangle'});}
  if(K.ptr.pressed||K.keyPressed.Space||K.keyPressed.Enter){if(dlg.c<l.length){dlg.c=l.length;}else{dlg.i++;dlg.c=0;if(dlg.i>=dlg.lines.length){const cb=dlg.cb;dlg=null;if(cb)cb();}}K.ptr.clicked=false;K.ptr.pressed=false;}}
/* ---------- titre ---------- */
let TG=null,tl={t:3.2,ph:0,flag:1};
function drawTitle(){if(!TG){const lv={r:0,i:3,h:genTerrain(0,W+40,77),sway:[]};buildGround(lv);TG=lv;}
  drawSkyAll(0,1,K.t*24);C.drawImage(TG.ground,0,0);for(const s of TG.sway){const o=R(sin(K.t*2.2+s.x*.1)*1.2);C.fillStyle='#6fae4a';for(let k=0;k<3;k++)C.fillRect(s.x+k*2+o,s.y-4,1,4);}
  const mgy=R(TG.h[390])+1;K.draw(scl(SP.mail[0][tl.flag?0:1],2),372,mgy-52);
  tl.t+=K.dt;const oy=96+sin(K.t*2)*6,fr=F(K.t*5)%3===1?0:(F(K.t*5)%3===2?2:1);K.draw(scl(owlFor(S.gear.eq,[1,0,1,2][F(K.t*5)%4]),2),84,oy);
  if(tl.t>3.5){const u=(tl.t-3.5)/1.1;if(u<1){const lx=150+u*214,ly=oy+30+u*u*(mgy-oy-80)-sin(u*Math.PI)*20;C.save();C.translate(R(lx),R(ly));C.rotate(u*5);C.drawImage(SP.letter[0],-5,-4);C.restore();}else{tl.t=-1;tl.flag=0;K.burst(382,mgy-50,12,{colors:['#f2b630','#fff','#fff1a0'],speed:50,up:30});K.sfx.good();setTimeout(()=>tl.flag=1,2500);}}
  updAmb(K.dt,0,12);drawAmb(0,1);tintScene(1);
  /* logo */
  const word=(s,y,col)=>{let tw=0;const ws=[...s].map(ch=>K.textW(ch,32)+1);tw=ws.reduce((a,b)=>a+b,0);let x=W/2-tw/2;[...s].forEach((ch,i)=>{const yy=y+R(sin(K.t*2.4+i*.7)*2);K.text(ch,x+2,yy+3,{size:32,color:'#5e3a26'});K.text(ch,x,yy,{size:32,color:col,outline:INK});x+=ws[i];});};
  K.panel(W/2-98,16,196,92,{fill:'#fff1d0',border:'#5e3a26'});word('FACTEUR',24,'#d9573f');word('HIBOU',60,'#3d6fb0');K.draw(SP.letter[0],W/2-96-0,14,{});K.draw(SP.letter[1],W/2+86,100,{});
  if(B(K.tr('Jouer','Play'),W/2-52,176,104,30,{color:'#6fae4a'}))go('map',()=>{K.sfx.ambient('birds');if(!S.intro){S.intro=1;saveS();setTimeout(()=>say([['Bienvenue, petit ! Je suis Oncle Hulotte, vieux facteur de la vallée.',"Welcome, little one! I'm Uncle Hoot, the valley's old postman."],['Mes ailes ne portent plus tout ce courrier. Tu prends la relève ?','My wings can no longer carry all this mail. Will you take over?'],['Bats des ailes, ramasse les ballons, puis lâche le courrier au-dessus des boîtes. Gare aux corbeaux !','Flap, catch the balloons, then drop mail over the mailboxes. Beware of crows!'],['Commence par la tournée 1. Chaque étoile ouvre de nouveaux horizons.','Start with round 1. Every star opens new horizons.']]),600);}});
  if(B(K.tr('Effacer','Reset'),6,248,70,18,{color:'#a85a4a',dark:'#6e3a2c'})){modal={t:'reset'};mt=0;}
  muteB(448,4);K.text(K.tr('Ambiance : vent, oiseaux','Ambience: wind, birds'),W/2,238,{size:16,align:'c',color:'#fff6e0',outline:INK});}
/* ---------- carte et menus ---------- */
const TABS=[['map','Carte','Map','mapI'],['atelier','Atelier','Workshop','wrench'],['tenue','Tenue','Outfit','cap'],['nid','Nid','Nest','nestI'],['defis','Défis','Goals','trophy']];
let regSel=0,brief=null,shopSel={atelier:0,tenue:0,nid:0},shopPage={atelier:0,tenue:0,nid:0},qPage=0,tipI=0,tipT=0;
function drawHeader(){C.fillStyle='#4a3a52';C.fillRect(0,0,W,H);for(let i=0;i<H;i+=2){C.fillStyle=i%4?'#52425a':'#4a3a52';C.fillRect(0,i,W,1);}
  let x=6;TABS.forEach((t,i)=>{const lab=L([t[1],t[2]]),on=scene===t[0];const ico=t[3]==='cap'?(SP.capI||(SP.capI=ol(crop(mk(30,29,x=>ACC.cap(x,1))),INK))):SP[t[3]];const tall=ico.height>16,w=K.textW(lab,16)+30+(tall?ico.width-6:0)+(t[0]==='defis'?6:0);
    if(B(lab,x,3,w,22,{color:on?'#f2b630':'#8a6a4a',dark:on?'#b8861a':'#5a3a2a',icon:tall?null:ico,tx:tall?(ico.width+2)/2+3:(t[0]==='defis'?-3:0)})&&!on){go(t[0]);K.sfx.ambient('birds');}
    if(tall)K.draw(ico,x+4,5);
    if(t[0]==='defis'){const n=claimable();if(n){const ns=String(n),bw=mx(13,K.textW(ns,16)+8);C.fillStyle=INK;C.fillRect(x+w-bw+1,0,bw,12);C.fillStyle='#d9573f';C.fillRect(x+w-bw+2,1,bw-2,10);K.text(ns,x+w-bw/2+1,-1,{size:16,align:'c',color:'#fff'});}}x+=w+4;});
  K.panel(366,3,80,22,{});coinTxt(374,6,S.coins,'#8a5a1e');muteB(450,5);}
function regLocked(r){return!unlocked(r*9);}
function drawMap(){drawHeader();
  /* régions */
  for(let r=0;r<5;r++){const x=6+r*86,lk=regLocked(r),on=regSel===r;
    if(B('',x,29,82,33,{disabled:lk,color:on?'#f2b630':'#6fae4a',dark:on?'#b8861a':'#3f7a35'})&&!lk){regSel=r;}
    K.text(L(RG[r].s),x+41,32,{size:16,align:'c',color:'#fff',shadow:on?'#b8861a':'#3f7a35'});
    if(lk)K.draw(SP.lock,x+37,46);else{const done=S.stars.slice(r*9,r*9+9).reduce((a,b)=>a+b,0);K.draw(SP.star,x+18,46);K.text(done+'/27',x+31,44,{size:16,color:on?'#7a4d10':'#d8f0c0'});}}
  if(giftReady()){const g=3+R(sin(K.t*6)*2);if(B('',452,29,24,33,{color:'#d9573f',dark:'#8e3a2c'})){modal={t:'gift'};mt=0;}K.draw(SP.gift,456,37-(g>4?1:0));}
  else{B('',452,29,24,33,{disabled:true});K.draw(SP.gift,456,37);}
  /* aperçu région */
  const th=thumb(regSel);K.panel(6,64,212,102,{});K.draw(th,10,68);K.draw(owlFor(S.gear.eq,F(K.t*5)%3===1?0:1),150,86+R(sin(K.t*2)*4));K.text(L(RG[regSel].n),112,150,{size:16,align:'c',color:'#fff',outline:INK});
  /* guide */
  K.panel(6,170,212,96,{});K.draw(scl(guideSprite(),2),10,196-((K.t*1.4)%1>.5?1:0));K.text('Oncle Hulotte',10,172,{size:16,color:'#b8553f'});
  tipT+=K.dt;if(tipT>9){tipT=0;tipI=(tipI+1)%TIPS.length;}
  if(S.stars[44]>0){K.text(K.tr('Bientôt !','Coming soon!'),72,188,{size:16,color:'#2f7a3a'});K.para(K.tr('Bravo, facteur ! De nouvelles régions et saisons arrivent.','Well done! New regions and seasons are on the way.'),72,202,140,{size:16,lh:13,color:'#5e3a26'});}
  else K.para(L(TIPS[tipI]),72,188,140,{size:16,lh:13,color:'#5e3a26'});
  /* tournées */
  for(let j=0;j<9;j++){const i=regSel*9+j,x=224+(j%3)*84,y=64+F(j/3)*62,lk=!unlocked(i),info=tourInfo(i),st=S.stars[i];const hv=hov(x,y,80,60)&&!lk;
    K.panel(x,y,80,60,{fill:lk?'#b9ab92':hv?'#fff8e0':'#fff1d0',border:info.race?'#a63a2c':'#5e3a26'});
    K.text(String(j+1),x+8,y+6,{size:32,color:lk?'#8a7a68':'#5e3a26'});
    if(info.race){K.draw(SP.flag,x+58,y+8);}
    if(lk)K.draw(SP.lock,x+34,y+26);else{stars(x+12,y+42,st,false);}
    if(!lk&&hv)tipTxt=L(info.name)+(info.race?' ('+K.tr('course','race')+')':'');
    if(!lk&&hot(x,y,80,60)){openBrief(i);}}
  K.text(K.tr('Total ','Total ')+totalStars()+'/135',360,251,{size:16,align:'c',color:'#ffe08a',outline:INK});K.draw(SP.star,404,252);}
const THC={};function thumb(r){return THC[r]||(THC[r]=mk(204,94,x=>{const bg=bgFor(r);x.drawImage(skyFor(1),100,110,204,94,0,0,204,94);x.drawImage(bg.far,100,110,204,94,0,0,204,94);x.drawImage(bg.mid,100,110,204,94,0,0,204,94);const gc=[['#7cbc4c','#a8744a'],['#c4b08c','#a69272'],['#6a9e50','#5e4636'],['#9a98a2','#86848f'],['#e0c883','#cba96a']][r];rc(x,gc[0],0,84,204,3);rc(x,gc[1],0,87,204,7);}));}
function openBrief(i){brief=tourInfo(i);brief.wxs=genLevel(i).wx;modal={t:'brief'};mt=0;}
function drawBrief(){const b=brief,e=ease(mt);C.fillStyle='rgba(20,12,30,'+(.6*e)+')';C.fillRect(0,0,W,H);C.globalAlpha=e;const oy=R((1-e)*14);
  const px=70,py=28+oy;K.panel(px,py,340,214,{});K.text(L(b.name),px+170,py+8,{size:16,align:'c',color:'#b8553f'});K.text(L(RG[b.r].n)+' · '+L(TOD[b.tod].n),px+170,py+24,{size:16,align:'c',color:'#8a5a3a'});
  const gl=[[1,K.tr('Arriver au bout de la tournée','Reach the end of the round')],[2,K.tr('Livrer ','Deliver ')+b.quota+K.tr(' courriers',' items')],b.race?[3,K.tr('Livrer ','Deliver ')+b.quota+K.tr(' en moins de ',' in under ')+F(b.par*(FX.par||1)/60)+':'+('0'+F(b.par*(FX.par||1)%60)).slice(-2)]:[3,K.tr('Livrer ','Deliver ')+b.q3+K.tr(' courriers',' items')]];
  gl.forEach((g,i)=>{stars(px+16,py+46+i*20,g[0],false);K.text(g[1],px+60,py+44+i*20,{size:16,color:'#5e3a26'});if(S.stars[b.i]>=g[0])K.draw(SP.check,px+312,py+47+i*20);});
  K.text(K.tr('Météo prévue','Forecast'),px+16,py+108,{size:16,color:'#8a5a3a'});const bx=px+16,bw=308;C.fillStyle=INK;C.fillRect(bx-1,py+127,bw+2,10);C.fillStyle='#bfe0a0';C.fillRect(bx,py+128,bw,8);
  for(const w of b.wxs){C.fillStyle=w.t==='rain'?'#5aa7c9':'#e8f0f8';C.fillRect(bx+R(w.x0/b.len*bw),py+128,mx(1,R((w.x1-w.x0)/b.len*bw)),8);}
  K.draw(SP.rain,px+16,py+140);K.text(K.tr('pluie : +20 % de gains','rain: +20% pay'),px+30,py+139,{size:16,color:'#5e3a26'});K.draw(SP.windI,px+16,py+156);C.fillStyle='#8a7a68';C.fillRect(px+16,py+156,7,5);
  K.text(K.tr('vent : pousse, ralentit, secoue','wind: pushes, slows, shakes'),px+30,py+153,{size:16,color:'#5e3a26'});
  K.text(K.tr('Cœurs ','Hearts ')+FX.hearts+'  '+K.tr('Places ','Slots ')+FX.cap,px+16,py+171,{size:16,color:'#8a5a3a'});
  if(B(K.tr('Voler !','Fly!'),px+60,py+188,100,22,{}))launch(b.i);
  if(B(K.tr('Retour','Back'),px+180,py+188,100,22,{color:'#c9604a',dark:'#8e3a2c'}))modal=null;C.globalAlpha=1;}
function launch(i){modal=null;const first=!S.seen['r'+RG.length+i];go('play',()=>{startRun(i);const r=tourInfo(i).r,n=i%9;if(n===0&&!S.seen['r'+r]){S.seen['r'+r]=1;saveS();const intro=[[['Les collines de Trèfle : douces et fleuries. Idéal pour s’échauffer !','Clover Hills: gentle and flowery. Perfect for warming up!']],[['Pontcloche ! Attention aux cheminées : elles sortent des toits.','Bellbridge! Mind the chimneys: they stick out of the roofs.']],[['La forêt de bouleaux : branches basses et pluie fine. Reste léger.','Birch Forest: low branches and light rain. Stay light.']],[['Venteclair : les rafales te secouent, les falaises montent et descendent.','Windclear: gusts shake you, cliffs rise and fall.']],[['L’archipel ! Si tu touches l’eau, plouf. Les boîtes flottent sur des radeaux.','The archipelago! Touch the water and splash. Mailboxes float on rafts.']]][r];setTimeout(()=>say(intro),400);}});}
/* boutique */
function shopItems(k){return k==='atelier'?UP:k==='tenue'?GEAR:NEST;}
function drawShop(kind){drawHeader();const items=shopItems(kind),pg=shopPage[kind],sel=items[shopSel[kind]];
  K.panel(6,30,208,104,{fill:'#bfe0f0'});
  if(kind==='nid')K.draw(nestCanvas(S.gear.eq),10,33);
  else{const eq=Object.assign({},S.gear.eq);if(kind==='tenue'&&sel&&sel.s)eq[sel.s]=sel.id;C.fillStyle='#a8d4ea';C.fillRect(9,33,202,98);C.fillStyle='#7cbc4c';C.fillRect(9,106,202,25);dith(C,'#6fae4a',9,104,202,3,0);
    K.shadow(110,108,26,4,.3);K.draw(scl(owlFor(eq,F(K.t*4)%3===0?0:1),3),R(110-45),38+R(sin(K.t*3)*2));
    if(kind==='atelier'){for(let i=0;i<FX.hearts;i++)K.draw(SP.heart,14+i*10,36);}else{K.text(sel?L(SLOTN[sel.s]):'',204,36,{size:16,align:'r',color:'#5e3a26'});}}
  /* détail */
  K.panel(6,138,208,128,{});if(sel){K.text(L(sel.n),14,144,{size:16,color:'#b8553f'});let d=kind==='tenue'?'':L(sel.d);let yy=160;if(d)yy+=K.para(d,14,yy,192,{size:16,lh:13,color:'#5e3a26'});
    const ef=Array.isArray(sel.e[0])||typeof sel.e==='string'?sel.e:L(sel.e);K.para(ef,14,yy+2,192,{size:16,lh:13,color:'#2f7a3a'});
    detailBtn(kind,sel);}
  /* grille */
  const per=9,start=pg*per;for(let k=0;k<per;k++){const idx=start+k,it=items[idx];if(!it)continue;const x=218+(k%3)*86,y=30+F(k/3)*68,on=shopSel[kind]===idx,hv=hov(x,y,82,64);
    K.panel(x,y,82,64,{fill:on?'#fff8d8':hv?'#fff6e0':'#fff1d0',border:on?'#d99a14':'#5e3a26'});const ic=iconFor(kind,it);K.draw(ic,x+41-(ic.width>>1),y+6+R((34-ic.height)/2));
    const st=cardState(kind,it);if(st.icon)K.draw(st.icon,x+8,y+46);K.text(st.t,x+(st.icon?22:41),y+46,{size:16,align:st.icon?'l':'c',color:st.c});
    if(hv){tipTxt=L(it.n);}if(hot(x,y,82,64)){shopSel[kind]=idx;K.sfx.pop();}}
  const np=Math.ceil(items.length/per);if(np>1){if(B('',270,242,34,20,{icon:SP.arrowL,disabled:pg<=0}))shopPage[kind]--;K.text((pg+1)+'/'+np,360,244,{size:16,align:'c',color:'#fff6e0'});if(B('',420,242,34,20,{icon:SP.arrowR,disabled:pg>=np-1}))shopPage[kind]++;}}
function cardState(kind,it){if(kind==='atelier'){const lv=S.up[it.id];return lv>=it.max?{t:K.tr('MAX','MAX'),c:'#2f7a3a'}:{t:String(it.cost[lv]),c:S.coins>=it.cost[lv]?'#8a5a1e':'#b04a3a',icon:SP.coin};}
  if(kind==='tenue'){if(S.gear.eq[it.s]===it.id)return{t:K.tr('Équipé','On'),c:'#2f7a3a'};if(S.gear.own[it.id])return{t:K.tr('Acheté','Owned'),c:'#5e7a9a'};if(it.req&&totalStars()<it.req)return{t:it.req+'',c:'#8a7a68',icon:SP.star0};return{t:String(it.cost),c:S.coins>=it.cost?'#8a5a1e':'#b04a3a',icon:SP.coin};}
  if(S.nest[it.id])return{t:K.tr('Installé','Placed'),c:'#2f7a3a'};return{t:String(it.cost),c:S.coins>=it.cost?'#8a5a1e':'#b04a3a',icon:SP.coin};}
function buy(cost,name){S.coins-=cost;K.sfx.coin();K.sfx.good();K.burst(110,70,22,{colors:['#f2b630','#fff1a0','#fff'],speed:80,up:40,life:.8});K.float(L(name),110,50,'#fff6e0');fx();saveS();}
function detailBtn(kind,it){const x=14,y=238,w=192,h=22;
  if(kind==='atelier'){const lv=S.up[it.id];K.text(K.tr('Niveau ','Level ')+lv+'/'+it.max,14,232-13,{size:16,color:'#8a5a3a'});if(lv>=it.max)B(K.tr('Niveau max','Max level'),x,y,w,h,{disabled:true});
    else{const c=it.cost[lv];if(B(K.tr('Améliorer · ','Upgrade · ')+c,x,y,w,h,{disabled:S.coins<c,icon:null})){S.up[it.id]++;buy(c,it.n);}}}
  else if(kind==='tenue'){const own=S.gear.own[it.id],eq=S.gear.eq[it.s]===it.id;
    if(own){if(B(eq?K.tr('Retirer','Remove'):K.tr('Équiper','Equip'),x,y,w,h,{color:eq?'#c9604a':'#6fae4a',dark:eq?'#8e3a2c':'#3f7a35'})){S.gear.eq[it.s]=eq?'':it.id;fx();saveS();K.sfx.pop();}}
    else if(it.req&&totalStars()<it.req)B(K.tr('Verrouillé : ','Locked: ')+it.req+' ★',x,y,w,h,{disabled:true});
    else if(B(K.tr('Acheter · ','Buy · ')+it.cost,x,y,w,h,{disabled:S.coins<it.cost})){S.gear.own[it.id]=1;S.gear.eq[it.s]=it.id;buy(it.cost,it.n);}}
  else{if(S.nest[it.id])B(K.tr('Installé','Placed'),x,y,w,h,{disabled:true});else if(B(K.tr('Acheter · ','Buy · ')+it.cost,x,y,w,h,{disabled:S.coins<it.cost})){S.nest[it.id]=1;buy(it.cost,it.n);}}}
function drawQuests(){drawHeader();const per=5,st=qPage*per;
  for(let k=0;k<per;k++){const q=QUESTS[st+k];if(!q)continue;const y=32+k*42,v=statVal(q.k),done=v>=q.t,cl2=S.claimed[q.id];
    K.panel(6,y,468,38,{fill:cl2?'#e4dcc4':'#fff1d0'});K.text(L(q.n),14,y+4,{size:16,color:cl2?'#8a7a68':'#b8553f'});K.text(L(q.d),14,y+19,{size:16,color:'#5e3a26'});
    const bw=120,bx=250;C.fillStyle=INK;C.fillRect(bx-1,y+21,bw+2,10);C.fillStyle='#b9ab92';C.fillRect(bx,y+22,bw,8);C.fillStyle=done?'#6fae4a':'#f2b630';C.fillRect(bx,y+22,R(bw*mn(1,v/q.t)),8);K.text(mn(v,q.t)+'/'+q.t,bx+bw/2,y+5,{size:16,align:'c',color:'#5e3a26'});
    if(cl2){K.draw(SP.check,430,y+14);}else if(B('+'+q.r,386,y+6,80,26,{disabled:!done,color:'#f2b630',dark:'#b8861a',icon:SP.coin})){S.claimed[q.id]=1;S.coins+=q.r;K.sfx.good();K.burst(420,y+18,16,{colors:['#f2b630','#fff1a0'],speed:70,up:30});saveS();}}
  const np=Math.ceil(QUESTS.length/per);if(B('',150,246,34,20,{icon:SP.arrowL,disabled:qPage<=0}))qPage--;K.text((qPage+1)+'/'+np,240,248,{size:16,align:'c',color:'#fff6e0'});if(B('',296,246,34,20,{icon:SP.arrowR,disabled:qPage>=np-1}))qPage++;}
/* ---------- modales ---------- */
function dim(a){C.fillStyle='rgba(20,12,30,'+(a*ease(mt))+')';C.fillRect(0,0,W,H);}
function drawModal(){const m=modal;if(!m)return;
  if(m.t==='brief')return drawBrief();
  dim(.6);const e=ease(mt);C.globalAlpha=e;const oy=R((1-e)*14);
  if(m.t==='reset'){K.panel(110,80+oy,260,110,{});K.text(K.tr('Effacer la sauvegarde ?','Erase your save?'),240,92+oy,{size:16,align:'c',color:'#b8553f'});K.para(K.tr('Toute la progression sera perdue.','All progress will be lost.'),130,114+oy,220,{size:16,color:'#5e3a26'});
    if(B(K.tr('Effacer','Erase'),130,150+oy,100,26,{color:'#c9604a',dark:'#8e3a2c'})){S=newS();fx();buildOwl(S.gear.eq);saveS();modal=null;}if(B(K.tr('Annuler','Cancel'),250,150+oy,100,26,{color:'#6fae4a'}))modal=null;}
  else if(m.t==='gift'){K.panel(120,60+oy,240,150,{});K.text(K.tr('Cadeau du jour','Daily gift'),240,70+oy,{size:16,align:'c',color:'#b8553f'});K.draw(scl(SP.gift,4),226,90+oy+R(sin(K.t*4)*2));
    const st=S.streak||0,rw=40+20*mn(st,6);K.text('+'+rw,240,142+oy,{size:32,align:'c',color:'#d99a14',outline:INK});K.draw(SP.coin,198,150+oy);K.text(K.tr('Série : ','Streak: ')+(st+1)+K.tr(' j',' d'),240,172+oy,{size:16,align:'c',color:'#5e3a26'});
    if(B(K.tr('Récupérer','Collect'),170,184+oy,140,22,{})){const t=new Date();const ys=new Date(t.getTime()-864e5);const yk=ys.getFullYear()+'-'+(ys.getMonth()+1)+'-'+ys.getDate();S.streak=S.gift===yk?st+1:1;const rw2=40+20*mn(S.streak-1,6);S.coins+=rw2;S.gift=today();K.sfx.good();K.burst(240,120,30,{colors:['#f2b630','#fff1a0','#fff'],speed:90,up:50,life:1});saveS();modal=null;}}
  else if(m.t==='fall'){K.panel(110,52+oy,260,166,{});K.text(K.tr('Chute !','You fell!'),240,62+oy,{size:32,align:'c',color:'#b8553f'});K.para(K.tr('Quelques plumes en bataille, mais le courrier t’attend.','A few ruffled feathers, but the mail is waiting.'),130,100+oy,220,{size:16,lh:14,color:'#5e3a26'});
    K.text(K.tr('Pièces gagnées : ','Coins earned: ')+run.coins,240,136+oy,{size:16,align:'c',color:'#8a5a1e'});
    if(!run.used){if(B(K.tr('Pub : continuer','Ad: continue'),130,156+oy,220,26,{color:'#3d8fd0',dark:'#2b5e90'})){K.ads.rewarded('continue').then(ok=>{if(ok)continueAfterFall();});}}else K.text(K.tr('(continuer : 1 fois par tournée)','(continue: once per round)'),240,162+oy,{size:16,align:'c',color:'#8a7a68'});
    if(B(K.tr('Terminer','Finish'),130,188+oy,220,22,{color:'#c9604a',dark:'#8e3a2c'}))endRun(false);}
  C.globalAlpha=1;}
function drawPause(){C.fillStyle='rgba(20,12,30,.6)';C.fillRect(0,0,W,H);K.panel(150,70,180,130,{});K.text(K.tr('Pause','Paused'),240,80,{size:32,align:'c',color:'#b8553f'});
  if(B(K.tr('Reprendre','Resume'),170,124,140,26,{})){run.paused=false;K.platform.gameplay(true);}if(B(K.tr('Abandonner','Give up'),170,158,140,26,{color:'#c9604a',dark:'#8e3a2c'})){run.paused=false;endRun(false);}}
function drawResult(){const r=res;r.t+=K.dt;drawHeaderBG();const e=ease(r.t*3);C.globalAlpha=e;const oy=R((1-e)*16);K.panel(60,12+oy,360,248,{});
  K.text(r.done?K.tr('Tournée terminée !','Round complete!'):K.tr('Tournée interrompue','Round interrupted'),240,20+oy,{size:16,align:'c',color:'#b8553f'});K.text(L(tourInfo(r.i).name),240,36+oy,{size:16,align:'c',color:'#8a5a3a'});
  if(r.done){for(let i=0;i<3;i++){const on=i<r.stars&&r.t>.5+i*.45;const k=r.t-(.5+i*.45);const s=on?SP.starB:SP.starB0;const sc=on&&k<.3?1+(.3-k)*3:1;K.draw(scl(s,2),R(240-54+i*40-(sc>1?4:0)),62+oy-(sc>1?(sc-1)*6|0:0));if(on&&k>0&&k<.05){K.sfx.tone(700+i*180,.14,{vol:.08,type:'triangle'});K.burst(240-36+i*40,80,10,{colors:['#ffe08a','#fff'],speed:50,life:.6});}}}
  const rows=[[K.tr('Courriers livrés','Delivered'),r.deliv+'/'+r.quota+(r.done?'':'')],[K.tr('Dépôts parfaits','Perfect drops'),String(r.perf)],[K.tr('Meilleure série','Best streak'),String(r.best)],[r.race?K.tr('Temps','Time'):K.tr('Durée','Duration'),F(r.time/60)+':'+('0'+F(r.time%60)).slice(-2)]];
  rows.forEach((q,i)=>{K.text(q[0],84,112+oy+i*16,{size:16,color:'#5e3a26'});K.text(q[1],396,112+oy+i*16,{size:16,align:'r',color:'#8a5a3a'});});
  K.text(K.tr('Pièces ramassées','Coins collected'),84,178+oy,{size:16,color:'#5e3a26'});coinTxt(396,178+oy,r.coins,'#8a5a1e','r');
  if(r.done){K.text(K.tr('Prime de tournée','Round bonus'),84,194+oy,{size:16,color:'#5e3a26'});coinTxt(396,194+oy,r.prime+(r.doubled?r.total-r.prime*0:0)*0,'#8a5a1e','r');}
  if(r.doubled)K.text(K.tr('Gains doublés !','Doubled!'),240,218+oy,{size:16,align:'c',color:'#2f7a3a'});
  const by=214+oy;
  if(r.done&&!r.doubled){if(B(K.tr('Pub : pièces x2','Ad: coins x2'),76,by,328,22,{color:'#3d8fd0',dark:'#2b5e90'})){K.ads.rewarded('double').then(ok=>{if(ok){S.coins+=r.total;r.doubled=true;r.total*=2;r.coins*=2;r.prime*=2;saveS();K.sfx.good();K.burst(240,150,30,{colors:['#f2b630','#fff1a0'],speed:90,up:50});}});}}
  const nx=r.i+1,canNext=r.done&&nx<45&&unlocked(nx);
  const leave=to=>{K.ads.interstitial().then(()=>{if(to==='map'){regSel=F(r.i/9);go('map');K.sfx.ambient('birds');}else if(to==='next'){regSel=F(nx/9);go('map',()=>openBrief(nx));}else{go('play',()=>startRun(r.i));}});};
  if(B(K.tr('Carte','Map'),76,by+26,100,22,{color:'#8a6a4a',dark:'#5a3a2a'}))leave('map');
  if(B(r.done?K.tr('Rejouer','Replay'):K.tr('Réessayer','Retry'),186,by+26,100,22,{color:'#f2b630',dark:'#b8861a'}))leave('retry');
  if(canNext){if(B(K.tr('Suivante','Next'),296,by+26,108,22,{}))leave('next');}
  C.globalAlpha=1;}
function drawHeaderBG(){drawSkyAll(res?F(res.i/9):0,1,K.t*14);const lv=null;C.fillStyle='rgba(20,12,30,.45)';C.fillRect(0,0,W,H);}
/* ---------- boucle ---------- */
function update(dt){
  if(trans){trans.t+=dt/.2;if(trans.t>=1&&!trans.sw){trans.sw=1;scene=trans.to;mt=0;modal=null;if(trans.fn)trans.fn();}if(trans.t>=2)trans=null;K.ptr.clicked=false;}
  mt=mn(1,mt+dt/.2);updDlg(dt);
  if(scene==='play'&&run&&!modal&&!dlg)updatePlay(dt);
  else if(scene==='play'&&run&&modal&&modal.t==='fall'){}
  if(scene!=='play'&&scene!=='title'){updAmb(dt,regSel,10);}
}
function render(){blk=!!trans||!!dlg||!!modal;tipTxt=null;
  if(scene==='title')drawTitle();
  else if(scene==='map')drawMap();else if(scene==='atelier'||scene==='tenue'||scene==='nid')drawShop(scene);else if(scene==='defis')drawQuests();
  else if(scene==='play'&&run){blk=!!trans||!!dlg||!!modal||run.paused;renderPlay();drawHUD();if(run.paused){blk=false;drawPause();}}
  else if(scene==='result'&&res)drawResult();
  if(modal){const was=blk;blk=!!trans||!!dlg;drawModal();blk=was;}
  if(dlg){blk=!!trans;drawDlg();}
  if(tipTxt&&!blk){const w=K.textW(tipTxt,16)+12,x=cl(K.ptr.x-w/2,2,W-w-2),y=K.ptr.y<40?K.ptr.y+14:K.ptr.y-26;K.panel(x|0,y|0,w,20,{});K.text(tipTxt,x+6,y+3,{size:16,color:'#5e3a26'});}
  if(trans){const a=trans.t<1?trans.t:2-trans.t;C.fillStyle='rgba(26,16,32,'+cl(a,0,1)+')';C.fillRect(0,0,W,H);}}
K.onPause=p=>{if(p&&run&&scene==='play'&&!run.paused&&run.state==='fly'){run.paused=true;K.platform.gameplay(false);}};
K.start(async()=>{loadS();fx();buildIcons();buildDecorSprites();buildOwl(S.gear.eq);NS();initAmb();initClouds();
  if(Q.has('sheet')){}
  K.autosave(()=>{S.savedAt=Date.now();return S;},10);
  window.__game={get S(){return S;},get run(){return run;},get scene(){return scene;},go,startRun:i=>{go('play',()=>startRun(i));},openBrief,fx,say,set regSel(v){regSel=v;},get FX(){return FX;},tourInfo,genLevel,endRun,saveS,newS,pv:planPreview};
  const qs=Q.get('tour');if(qs!=null){scene='play';startRun(+qs);}else if(Q.get('scene'))scene=Q.get('scene');
  K.run(update,render);});
})();
