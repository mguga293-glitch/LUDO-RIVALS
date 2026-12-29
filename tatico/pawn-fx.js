import {newCapture,prepareCaptures,impactBadge,captureScene} from './capture-art.js';
import {wake,thunder,leap} from './rivals-vfx.js';
import {illustrated,prepareIllustrations,paintTrail,paintBadge} from './illustrated-fx.js';
// Animação vetorial em coordenadas do tabuleiro. O catálogo usa os mesmos desenhos.
import {items} from './cosmetics.js';

const ink='#1a113c',white='#fffef6',tau=Math.PI*2;
const {sin,cos,PI}=Math;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-(1-clamp(x))**3;
const mix=(a,b,t)=>a+(b-a)*t;
const palettes={
 shark:['#49f3ff','#173cba','#018cff','#edfffc'],
 spring:['#ffcb46','#a60e31','#fb433d','#fff7af'],
 magic:['#fd9af5','#50188c','#c329f5','#ffebf6'],
 phoenix:['#ffb825','#a80d32','#ff5004','#fff0ab'],
 wisp:['#72faff','#0643c3','#00c8ff','#e5ffff'],
 shuriken:['#fb707c','#91214c','#ff225c','#fff5b1'],
 ravens:['#bb7dff','#31146e','#8949ea','#bfd8ff'],
 fire:['#ffbe38','#bd1334','#ff3800','#fff26f'],
 ninja:['#b373ff','#39209a','#b343ff','#f2cbff'],
 ice:['#94ffff','#1461c9','#1ba9ff','#e3ffff'],
 king:['#ffbc31','#c92e4a','#ff9e0c','#fff480'],
 volt:['#47eaff','#2733b5','#059cff','#92ffff'],
 space:['#aa58ff','#301180','#7a38ff','#ff89fc'],
 gem:['#6cd9ff','#6126d8','#677fff','#a1fffc'],
 dragon:['#71ffac','#006967','#00cf89','#e1ff82'],
 sakura:['#ffafd7','#af2078','#f947a3','#ffe0ea'],
 ghost:['#27f9df','#15518a','#00b6ce','#8ffff7']
};
export function fxColor(id){
 const it=items[id],p=it.theme==='dragon'&&it.category==='captures'?palettes.fire:palettes[it.theme];
 return '--sun:'+p[0]+';--shade:'+p[1];
}
function ramp(g,colors){
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
 return g;
}
function shade(c,x,y,x1,y1,...colors){return ramp(c.createLinearGradient(x,y,x1,y1),colors);}
function glow(c,x,y,r,col,a=.7){
 c.save();c.globalAlpha*=a;
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function orbit(c,x,y,r,s,draw,sy=s){
 c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);draw();c.restore();
}
const paths=new Map();
function path(c,d,fill,line,width=1){
 let p=paths.get(d);
 if(!p){p=new Path2D(d);paths.set(d,p);}
 if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p);}
 if(fill){c.fillStyle=fill;c.fill(p);}
}
function oval(c,x,y,rx,ry,col,stroke,w=1){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
 if(col){c.fillStyle=col;c.fill();}
}
function shine(c,x,y,size,col=white,r=0){
 orbit(c,x,y,r,size,()=>path(c,'M0 -1.35Q.13 -.16 1 0Q.12 .13 0 1.35Q-.12 .13 -1 0Q-.13 -.16 0 -1.35',col));
}
function crown(c,x,y,s,r){
 if(sprite(c,3,x,y,46*s,r))return;
 orbit(c,x,y,r,s,()=>{
  path(c,'M-19 -11L-9 -5 0 -18 9 -5 19 -11 15 10Q0 15 -15 10Z',shade(c,0,-16,0,12,'#fff88a','#ffb70c','#e44c08'),ink,3.8);
  path(c,'M-16 -7L-9 -2 0 -14 8 -2 16 -7 12 6 -12 6Z','#ffc300');
  path(c,'M-14 -6L-10 -2 -7 5 -11 6ZM-9 -1L0 -15 -4 1Z','#fff584');
  path(c,'M-16 6Q0 9 16 6L16 12Q0 16 -16 12Z',shade(c,0,6,0,14,'#fff896','#ffb607','#cd4e09'),ink,2.7);
  path(c,'M-15 7Q-8 9 6 8L-13 10Z',white);
  for(const x of [-19,0,19])oval(c,x,x?-11:-18,3.1,3.1,'#ffdf26',ink,2.4);
  path(c,'M0 -7 5 0 0 7 -5 0Z','#f3244d','#812235',2.5);
  path(c,'M0 -6 0 0 -4 0Z','#ff96bc');path(c,'M0 0 4 0 0 6Z','#a30645');
  shine(c,11,-4,3.7);
 });
}
function jewel(c,x,y,s,r,pink=false){
 if(sprite(c,6,x,y,25*s,r))return;
 orbit(c,x,y,r,s,()=>{
  path(c,'M-10 -3 -6 -8H6L10 -3 0 9Z',pink?'#ed42ee':'#15d8ff',ink,2.4);
  path(c,'M-10 -3 -6 -8H6L10 -3Z',pink?'#ffbeff':'#acfaff');
  path(c,'M-10 -3H-4L0 9ZM-6 -8H6L0 -3Z',pink?'#b02db6':'#207bee');
  path(c,'M10 -3H4L0 9Z',pink?'#7527af':'#2937c1');
  path(c,'M-4 -3 0 -8 4 -3ZM-4 -2 3 -2 0 4Z',white);
 });
}
// Faixa de espessura variável orientada pela tangente do salto.
function band(c,pts,width,fill){
 c.beginPath();
 for(const side of [1,-1])for(let j=0;j<pts.length;j++){
  const i=side>0?j:pts.length-1-j;
  const [x,y]=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];
  const dx=b[0]-a[0],dy=b[1]-a[1],k=side*width(i/(pts.length-1))/(Math.hypot(dx,dy)||1);
  c.lineTo(x-dy*k,y+dx*k);
 }
 c.closePath();c.fillStyle=fill;c.fill();
}
function line(c,pts,col,w){
 c.beginPath();for(const p of pts)c.lineTo(...p);
 c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
const curve=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function flash(c,points,w=1){
 for(const [a,b] of [['#201970',6],['#1a9eff',4.7],['#72faff',3],[white,1.3]])line(c,points,a,w*b);
}
function flame(c,x,y,s,r){
 orbit(c,x,y,r,s,()=>{
  path(c,'M-1 -15C0 -8 10 -6 7 1Q10 -1 9 -4C19 12 -1 16 -7 10Q-14 5 -8 -5Q-9 0 -5 0Q0 -4 -1 -15Z','#ff5409','#801431',2);
  path(c,'M-2 0Q2 -2 2 -7C13 6 5 12 -2 10Q-9 8 -6 2L-4 5Z','#ffd319');
  path(c,'M0 1Q8 10 -1 10Q-5 9 0 1Z','#fffbb0');
 });
}
function dragon(c,x,y,s,r,hot=false){
 if(sprite(c,hot?13:7,x,y,62*s,r))return;
 orbit(c,x,y,r,s,()=>{
  const scales=hot?['#fff070','#ff720e','#eb1339']:['#bfff65','#00cf78','#007570'];
  const edge=hot?'#5e0c2c':'#00334a';
  path(c,'M-3 -9Q-12 -26 -22 -24L-16 -18 -29 -21 -16 -7 -34 -9 -22 3 -33 9 -17 12 -20 20 -2 14Z',shade(c,0,-16,0,14,'#fff140','#ff970c','#fd3621'),edge,3);
  path(c,'M-7 -11Q-18 -14 -24 -28Q-26 -14 -12 -4L-20 -5Q-20 1 -9 3Z','#ffe272',ink,2.8);
  path(c,'M1 -13L9 -24 10 -10 17 -15 17 -5Z','#ffbe21',ink,2.8);
  path(c,'M-18 7Q-22 -10 -6 -14L11 -11 18 -4 24 -4Q30 -2 26 6L17 8 10 6Q2 5 4 12Q9 15 18 13L18 18Q-7 23 -18 7Z',shade(c,3,-15,3,16,...scales),edge,3.6);
  path(c,'M-9 6Q-2 20 18 15Q8 11 9 4Z','#680d39',ink,1.6);
  path(c,'M9 5 14 6 11 12ZM5 13 8 9 11 14Z',white,ink,1);
  path(c,'M-7 -9Q2 -8 10 0Q-2 4 -7 -9Z',white,ink,2.9);
  oval(c,4,-2.6,2.5,2.8,ink);oval(c,22,-.5,1.8,1.4,edge);
  path(c,'M-13 -14Q1 -15 11 -4L9 -2Q-3 -10 -13 -10Z',scales[0],edge,1.5);
  path(c,'M-18 1L-10 1 -8 4 -15 6ZM16 -4L20 -2 14 -1Z',scales[0]);
  line(c,[[21,6],[13,5],[0,9],[-10,14],[-21,13]],'#ffdd42',1.9);
 });
}


// O ponto final é o pé do peão. A trilha fica para trás no tabuleiro.
function trail(c,theme,at,t,source){
 const [,shadeColor,base,light]=palettes[theme],a=at(0),b=at(1);
 const sway=(u,amp=1)=>{let [x,y]=at(u);return [x,y+amp*5*sin(u*8-t*4)*sin(u*PI)]};
 const pts=curve(22,u=>sway(u,theme==='dragon'?2:1));
 const rampWidth=u=>Math.sqrt(u)*(1-.35*u);
 glow(c,b[0],b[1],26,base,.9);
 if(theme==='fire'||theme==='ninja'){
   wake(c,theme,ms=>at(ms/354),354,354,source,[]);
 }else if(theme==='volt'){
  for(const d of [-1,1]){
   const p=curve(9,u=>{const [x,y]=at(u);return [x,y+d*(6+6*sin(u*42+t*14))*sin(PI*u)]});
   flash(c,p,d<0?1.55:1);
   if(d>0)sprite(c,4,...at(.45),24,sin(t*11)*.2);
  }
 }else if(theme==='ice'){
  band(c,pts,u=>9*rampWidth(u),'#225bb6');
  for(let i=0;i<6;i++){
   const [x,y]=at(.04+.15*i);
   const h=.65+.49*sin(i*2+t*3)**2+i*.07;
   if(i%2===0&&sprite(c,2,x+4,y-8,18+12*h,.15*sin(i*4+t)))continue;
   orbit(c,x,y,-.5+.3*sin(i*4),h,()=>{
    path(c,'M-7 3L-5 -13 0 -22 6 -10 6 4 -3 8Z',shade(c,0,-19,0,6,white,'#30eaff','#418afa'),'#15287a',2);
    path(c,'M-5 -13L0 -21 0 3 -3 6Z','#cbffff');
    path(c,'M0 2L6 -10 6 4 -3 8Z','#4264e3');path(c,'M-6 -3L5 -11 -1 0Z',white);
   });
  }
 }else if(theme==='king'||theme==='gem'){
  band(c,pts,u=>13*rampWidth(u),shade(c,...a,...b,shadeColor,base,light));
  band(c,pts,u=>4*rampWidth(u),white);
  for(const u of [.1,.43,.74]){
   const [x,y]=at(u),r=.35*sin(u*9+t*5);
   if(theme==='king')crown(c,x,y-8+8*sin(u*10+t*3),.35+.24*u,r);
   else jewel(c,x,y-8+10*sin(u*10+t*3),.9+.5*u,r,u===.43);
  }
 }else if(theme==='space'){
  band(c,pts,u=>15*rampWidth(u),shade(c,...a,...b,'#351072','#630fc5','#ff76ff'));
  for(const k of [-1,1]){
   const spiral=curve(27,u=>sway(u,3.3*k));
   band(c,spiral,u=>sin(u*PI)*2.5,k<0?'#79ffff':'#ff81fa');
  }
  for(let i=0;i<18;i++){const [x,y]=at((i+.4)/19);oval(c,x,y+11*sin(i*7.79+t*4),1,1,white);}
  const [x,y]=at(.34);
  if(!sprite(c,5,x,y-7,39,.18*sin(t*4)))orbit(c,x,y-7,-.4,1,()=>{
   oval(c,0,0,11,11,shade(c,-5,-9,4,10,'#ffd179','#ff569b','#6c1bb5'),ink,2.3);
   path(c,'M-11 -4Q-32 6 0 5Q32 3 11 -4Q29 1 0 1Q-29 2 -11 -4Z','#a6ffff',ink,1.6);
  });
 }else if(theme==='dragon'){
  for(const [color,size] of [['#003347',13],['#ffbc21',11],['#00ab78',8],['#9cf646',3.5]])band(c,pts,u=>size*Math.sqrt(u),color);
  const [x,y]=sway(.64,2),[xx,yy]=sway(.7,2),dir=Math.atan2(yy-y,xx-x);
  const left=cos(dir)<0;
  if(!sprite(c,7,x,y-6,43,(left?-1:1)*.3*sin(t*6),left))dragon(c,x,y-6,.64,dir);
 }else if(theme==='ghost'){
  for(const u of [.12,.46,.77]){
   const [x,y]=at(u);
   c.save();c.globalAlpha*=.3+.5*u;
   glow(c,x,y-12,26,'#22ffe2',1);
   if(source)c.drawImage(source,x-18,y-31,36,39);
   c.restore();
  }
  const [x,y]=at(.24);
  sprite(c,9,x,y-18+sin(t*6)*5,28,-.3,b[0]<a[0]);
  band(c,pts,u=>10*rampWidth(u),'#00ffd8bb');band(c,pts,u=>3*rampWidth(u),white);
 }
 for(let i=0;i<7;i++){
  const u=(i+.45)/8,[x,y]=at(u),q=sin(i*4.6+t*5);
  const dy=(i%2?-1:1)*(10+q*6)-(theme==='ghost'?13:3);
  if(i===0&&sprite(c,15,x,y+dy,9+2*q,t))continue;
  if(i%3===0)shine(c,x,y+dy,3+1.75*q,white,.17);
  else oval(c,x,y+dy,1.7,1.7,light);
 }
}
function ring(c,t,color,w=5){
 const f=ease(t);
 oval(c,0,2,52*f,16*f,null,color,w*(1-f)+.3);
}
function hit(c,theme,t){
 if(theme==='volt')return orbit(c,0,6,0,.46,()=>thunder(c,t));
 const [,,main,lit]=palettes[theme==='dragon'?'fire':theme];
 const z=clamp(t*14)*clamp((1-t)*3.8),f=ease(t);
 c.save();c.globalAlpha*=z;
 glow(c,0,-5,54,main,.94);
 if(theme!=='space'){
  ring(c,t,lit);if(t>.18)ring(c,t-.18,white,3);
  // Gravidade e velocidade diferentes por fragmento.
  for(let i=0;i<14;i++){
   const a=i*tau/14+.25,s=(i%3?43:59)*f;
   const x=s*cos(a),y=s*sin(a)*.76-8+19*t*t;
   orbit(c,x,y,a+t*1.65,(1-t)*(.8+i%3*.24),()=>{
    path(c,'M-6 0L1 -3 7 0 1 3Z',i%2?main:lit,ink,1.1);
    path(c,'M-1 -2L6 0H0Z',white);
   });
  }
 }
 if(theme==='ninja'){
  for(const d of [1,-1]){
   const q=clamp((t-(d<0?.115:0))*1.42);
   if(!q)continue;
   const lo=clamp((q-.38)*1.7),hi=ease(q*2.65);
   const p=curve(26,v=>{const u=mix(lo,hi,v);return [(u-.5)*100,d*(37-83*u+8*sin(u*PI))-5]});
   for(const [col,width] of [[ink,11],[main,9],['#ff9eff',6],[white,3.1]])band(c,p,u=>width*sin(PI*u)**.75*(1-.45*q),col);
  }
  if(t>.12&&t<.62){
   c.save();c.globalAlpha*=sin(PI*(t-.12)/.5);
   sprite(c,10,0,-4,72+18*t,.05);c.restore();
  }
  shine(c,-1,-3,12*sin(PI*clamp(t*1.5)),white,.4);
 }else if(theme==='king'){
  const q=clamp(t/.28),b=Math.max(0,t-.28);
  const squash=1-.28*cos(24*b)*Math.exp(-b*6);
  orbit(c,0,-12-43*(1-q**3)-9*Math.max(0,sin(b*13))*Math.exp(-b*3),-.21+.3*q,1.68,()=>{if(!sprite(c,11,0,0,45))crown(c,0,0,1,0);},1.65*mix(1,squash,q));
  shine(c,-21,-14,8*clamp(t*4),white,.12);
 }else if(theme==='dragon'){
  const l=ease(t*4);
  for(const d of [1,-1]){
   flame(c,10,1+d*6,1.46+.22*sin(t*18),1.98+d*.29);
  }
  dragon(c,-28+l*16,-19+3*sin(t*9),1.25+.17*sin(PI*t),.1+.12*cos(t*15),true);
  flame(c,24,4,1.45+.25*sin(t*16),1.94);shine(c,19,5,9);
 }else if(theme==='space'){
  orbit(c,0,-8,-.32,1,()=>{
   for(let i=0;i<4;i++){
    const arc=curve(28,u=>{const a=i*PI/2+u*3.8+t*6,r=49-u*39;return [cos(a)*r,sin(a)*r*.82]});
    for(const [color,w] of [['#3b086b',10],[i%2?'#bc43fa':'#7732ff',8],['#fe8dff',4],[white,1.3]])band(c,arc,u=>w*Math.sqrt(u),color);
   }
   const radius=17+3*sin(t*8);
   oval(c,0,0,radius,radius*.93,'#0e062d','#95eaff',4);
   path(c,'M-19 -4Q-54 -1 -41 3Q0 16 44 2Q54 -3 18 -6Q49 -1 27 1Q-53 7 -19 -4Z','#ffbeff','#5c1996',2);
   sprite(c,14,0,0,82-t*26,-t*5);
   for(let i=0;i<10;i++){
    const a=i*4.4+t*5,r=48-((t*40+i*9)%31);
    shine(c,cos(a)*r,sin(a)*r*.79,2+i%4,white,.3);
   }
  });
 }
 c.restore();
}


// Miniatura desenhada no instante mais legível. Só a prévia aberta fica animada.
export function previewEffect(id,pawn,detail=false){
 const it=Object.hasOwn(items,id)&&items[id];
 if(!it?.theme)return '<span class="fx-off" aria-hidden="true"></span>';
 const skin=Object.hasOwn(items,pawn)&&items[pawn].category==='pawns'?pawn:'default-pawn';
 const victim=detail&&it.category==='captures'?'<canvas hidden data-rival data-preview-pawn="default-pawn"></canvas>':'';
 return '<span class="fx-sheet" data-scene="'+id+'" aria-hidden="true"><canvas class="fx-picture"></canvas>'+
  (it.category==='effects'||detail?'<canvas hidden data-preview-pawn="'+skin+'"></canvas>':'')+victim+'</span>';
}
function actor(c,source,x,y,w,r=0,s=1){
 if(!source?.width)return;
 orbit(c,x,y,r,w,()=>c.drawImage(source,-.5,-.92,1,400/368),w*s);
}
// Atlas com transparência. As janelas preservam a proporção de cada desenho.
const artCells=[
 [13,27,305,285],[323,26,299,283],[627,26,298,278],[937,32,305,270],
 [16,325,289,294],[308,334,315,270],[628,335,296,283],[936,319,307,298],
 [9,635,302,274],[321,629,302,285],[628,640,293,271],[934,626,306,294],
 [13,937,277,275],[295,937,332,275],[628,943,299,269],[956,945,262,264]
];
const symbols={fire:0,ninja:1,ice:2,king:3,volt:4,space:5,gem:6,dragon:7,ghost:9};
const strikes={ninja:10,king:11,volt:12,dragon:13,space:14};
let atlas,artReady;
function loadArt(){
 if(!artReady){
  atlas=new Image();
  atlas.src='./assets/efeitos/rivals146.webp';
  artReady=atlas.decode().then(()=>true,()=>false);
 }
 return artReady;
}
function sprite(c,key,x,y,size,rotation=0,flip=false){
 if(!atlas?.complete||!atlas.naturalWidth)return false;
 const [u,v,w,h]=artCells[key],scale=size/Math.max(w,h);
 c.save();c.translate(x,y);c.rotate(rotation);if(flip)c.scale(-1,1);
 c.drawImage(atlas,u,v,w,h,-w*scale/2,-h*scale/2,w*scale,h*scale);
 c.restore();
 return true;
}
function poster(c,it,source){
 const painted=illustrated(it.theme),key=it.category==='captures'?strikes[it.theme]:symbols[it.theme];
 if(newCapture(it.theme)){impactBadge(c,it.theme);return;}
 if(!painted&&!atlas?.naturalWidth){fallback(c,it,source);return;}
 glow(c,80,48,66,'#fff4a9',.48);
 for(let j=0;j<12;j++){
   const a=j*2.4,dist=38+(j*13)%22;
   const x=80+dist*1.12*cos(a),y=48+dist*.75*sin(a);
   if(j%3===0)shine(c,x,y,3+j%4,white,.2);
   else oval(c,x,y,1+j%2*.4,1+j%2*.4,'#ffffffb0');
 }
 c.save();c.shadowOffsetY=3.5;c.shadowColor='#1006339c';c.shadowBlur=1;
 if(painted){if(!paintBadge(c,it.theme))actor(c,source,80,78,65);}
 else sprite(c,key,80,47,key===13||key===5?99:91);
 c.restore();
}


function fallback(c,it,source){
 if(it.category==='captures'){
  orbit(c,80,57,0,it.theme==='volt'?.8:it.theme==='dragon'?.84:.96,()=>hit(c,it.theme,.365));
 }else{
  glow(c,95,54,62,palettes[it.theme][3]);
  const arc=u=>[16+97*u,75-12*u-16*sin(PI*u)+7*sin(tau*u)];
  trail(c,it.theme,arc,.45,source);
  actor(c,source,112,68,65,.19);
  shine(c,134,27,6);
  shine(c,29,41,4);
 }
}
function lane(c){
 const row=(x,y,w,h,r,color)=>{
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
 };
 row(7,91,278,45,10,'#0c122e');row(8,92,276,39,9,'#345dd0');
 row(8,92,276,36,9,shade(c,8,92,8,128,'#7edfff','#4063b7','#162451'));
 for(let i=0;i<4;i++){
  const x=13+i*67;
  row(x-1,94,67,36,6,'#0a102c');
  row(x,96,65,32,5,i===3?'#af3612':'#3c55ac');
  row(x,96,65,30,5,i===3?'#ff7307':'#5f8be6');
  row(x,95,65,28,5,i===3?'#fff8a9':'#fffef2');
  row(x+1,97,63,25,5,shade(c,x,96,x,124,...(i===3?['#fff170','#ffc020','#ff9500']:['#fffceb','#ffe4c6','#ffc696'])));
  row(x+2,97,61,12,4,'#ffffff38');
  pathShine(x+3,97);
  if(i===3){
   orbit(c,x+32,108,0,.8,()=>{
    path(c,'M0 -13L4 -4 14 -3 7 4 8 12 0 8 -8 12 -7 4 -14 -3 -4 -4Z',shade(c,0,-12,0,13,'#fffec7','#ffe950','#ffd334'),'#7d3212',3.2);
    path(c,'M0 -11L1 -3 -8 -1 -2 -3Z',white);
   });
  }
 }
 function pathShine(x,y){
  orbit(c,x,y,0,1,()=>path(c,'M0 5Q0 0 6 0L42 0 9 2Q2 2 0 5',white));
 }
}

function capturePreview(c,theme,source,rival,ms){
 const t=(ms-1380)/875;
 const step=clamp((ms-160)/820)*2;
 const pos=step<2?step:2+clamp((t-.34)/.65);
 const k=Math.min(2,Math.floor(pos)),pose=leap('classic',pos-k,.82);
 const x=45.5+67*(k+pose.advance);
 c.save();c.translate(17,8);c.scale(.87,.90);
 lane(c);
 oval(c,x,111,17-pose.height*6,5,'#10245466');
 orbit(c,246.5,98,0,.83,()=>captureScene(c,theme,t,rival,-194,0,false));
 actor(c,source,x,109-33*pose.height,53*pose.scale*(2-pose.stretch),pose.tilt,pose.stretch/(2-pose.stretch));
 c.restore();
}
function scene(c,it,source,rival,ms){
 if(newCapture(it.theme))return capturePreview(c,it.theme,source,rival,ms);
 const strike=it.category==='captures',when=ms-200,step=420;
 const u=clamp(when/(step*3)),phase=clamp((when%step)/(step*.73));
 const jump=Math.floor(when/step);
 const electric=strike&&it.theme==='volt';
 const painted=!strike&&illustrated(it.theme);
 const special=electric||painted||(!strike&&['fire','ninja'].includes(it.theme));
 const pathAt=time=>{
   if(special){
     const j=clamp(time/(step*3))*3,k=Math.min(Math.floor(j),2),f=leap(it.theme,j-k,.73);
     return [45.5+67*(k+f.advance),110-34*f.height];
   }
   const j=Math.floor(time/step),a=clamp((time%step)/(step*.73));
   return [45.5+67*clamp((j+a)/3)*3,110-34*4*a*(1-a)];
 };
 const [x,y]=pathAt(when),k=(when-step*(2+.73))/800;
 if(electric||painted){c.save();c.translate(16,7);c.scale(.89,.89);}
 lane(c);
 oval(c,x,111,18-(110-y)*.2,5,'#10245466');
 if(strike&&k<0){oval(c,247,111,17,5,'#10165277');actor(c,rival,247,110,49);}
 if(painted){
   const ground=[.73,1.73,2.73].map(n=>n*step);
   // A vitrine tem menos espaço vertical que a mesa. Mantenha as asas inteiras.
   const scale=.69;
   c.save();c.scale(scale,scale);
   paintTrail(c,it.theme,ms=>pathAt(ms).map(v=>v/scale),when,ground.at(-1),ground);
   c.restore();
 }else if(!strike&&['fire','ninja'].includes(it.theme)){
   const ground=[.73,1.73,2.73].map(n=>n*step);
   wake(c,it.theme,pathAt,when,ground[2],source,ground);
 }else if(!strike&&when>0&&when<3*step+90){
  c.save();c.globalAlpha*=clamp(when/90)*clamp((3*step+90-when)/220);
  trail(c,it.theme,v=>pathAt(Math.max(0,when-365*(1-v))),when/370,source);
  if(jump<3&&phase>=1)ringAt(c,x,110,(when%step-step*.73)/120,palettes[it.theme][3]);
  c.restore();
 }
 if(strike&&k>=0&&k<1){
   const f=ease(k);
   c.save();c.globalAlpha=clamp(1.5-1.8*k);
   actor(c,rival,246-164*f,111-83*4*k*(1-k),49*(1-.48*k),k*tau);
   c.restore();
 }
 if(special){
   const f=leap(it.theme,(u*3)%1,.73);
   actor(c,source,x,y,53*f.scale*(2-f.stretch),f.tilt,f.stretch/(2-f.stretch));
 }else actor(c,source,x,y,53,.13*sin(phase*PI),1-(when>0&&u<1&&phase===1?.075:0));
 if(electric&&k>=-.48&&k<1)orbit(c,246,110,0,.59,()=>thunder(c,k));
 else if(strike&&k>=0&&k<1)orbit(c,229,89,0,1.23,()=>hit(c,it.theme,k));
 if(electric||painted)c.restore();
}
function ringAt(c,x,y,t,col){
 orbit(c,x,y,0,.48,()=>ring(c,clamp(t),col));
}
export function paintEffects(root){
 for(const sheet of root.querySelectorAll('.fx-sheet')){
  const target=sheet.querySelector('.fx-picture'),it=items[sheet.dataset.scene];
  const source=sheet.querySelector('[data-preview-pawn]'),rival=sheet.querySelector('[data-rival]');
  const detail=!!sheet.closest('.market-view');
  const [w,h]=detail?[292,145]:[160,95];
  const ratio=detail?2.5:sheet.closest('.kit-slot')?1:2;
  target.width=w*ratio;target.height=h*ratio;
  const c=target.getContext('2d');
  c.scale(ratio,ratio);c.lineCap='round';c.lineJoin='round';
  const draw=t=>{
   c.clearRect(0,0,w,h);
   if(detail)scene(c,it,source,rival,t);
   else poster(c,it,source);
  };
  const still=()=>draw(it.category==='captures'?1630:815);
  if(source)source.onArtwork=still;
  if(rival)rival.onArtwork=still;
  if(newCapture(it.theme))prepareCaptures().then(()=>{if(sheet.isConnected)still()});
  else if(illustrated(it.theme))prepareIllustrations().then(()=>{if(sheet.isConnected)still();});
  else if(!atlas?.naturalWidth)loadArt().then(()=>{if(sheet.isConnected)still();});
  still();
  if(!detail)continue;
  let raf=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  sheet.play=manual=>{
   cancelAnimationFrame(raf);
   const start=performance.now();
   const frame=now=>{
    if(!sheet.isConnected||!sheet.closest('dialog[open][data-panel=shop]'))return;
    if(!manual&&reduce.matches){still();return;}
    const elapsed=now-start,cycle=it.category==='captures'?2800:2110;
    if(manual&&elapsed>=cycle){still();return;}
    draw(elapsed%cycle);
    raf=requestAnimationFrame(frame);
   };
   raf=requestAnimationFrame(frame);
  };
  if(!reduce.matches)sheet.play(false);
 }
}
// Uma pausa ou um salto vertical preserva o último sentido horizontal.
// As mudanças de lado são interpoladas durante o salto seguinte.
function trailRoute(steps){
 const signs=steps.map(h=>{
   const dx=h.point[0]-h.from[0];
   return Math.abs(dx)>.002?Math.sign(dx):0;
 });
 let dir=signs.find(Boolean)||1;
 const hops=steps.map((hop,i)=>{
   const from=dir;
   dir=signs[i]||dir;
   return {hop,from,to:dir};
 });
 return {hops,lands:steps.map(h=>h.at-steps[0].takeoff)};
}
// Uma camada por jogada, compartilhada por todos os saltos do percurso.
export function animateCosmetics(layer,landings,pulses,width,height,duration,followers=[]){
 if(!width||!height||!duration)return;
 const groups=new Map(),hits=pulses.filter(p=>p.impact);
 for(const hop of landings){
  if(!hop.theme)continue;
  if(!groups.has(hop.piece))groups.set(hop.piece,[]);
  groups.get(hop.piece).push(hop);
 }
 if(!hits.length&&!groups.size)return;
 const baseScale=width*(layer.closest('.star-route') ? .000854 : .00094);
 const routes=new Map();
 for(const [piece,steps] of groups){
   const route=trailRoute(steps);
   // O desenho mede cerca de 63 unidades, inclusive nos tabuleiros menores.
   const artWidth=illustrated(steps[0].theme)&&piece.querySelector('canvas')?.offsetWidth;
   route.scale=artWidth?artWidth/63:baseScale;
   routes.set(piece,route);
 }
 if(landings.some(h=>illustrated(h.theme)))prepareIllustrations();
 if(landings.some(h=>h.theme&&!illustrated(h.theme)&&!['fire','ninja'].includes(h.theme))||hits.some(h=>h.impact!=='volt'&&!newCapture(h.impact)))loadArt();
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 canvas.className='table-fx';
 const ratio=Math.min(2,devicePixelRatio||1);
 canvas.width=width*ratio;canvas.height=height*ratio;
 const c=canvas.getContext('2d');
 c.scale(ratio,ratio);c.lineCap='round';c.lineJoin='round';
 layer.append(canvas);
 // Separe os impactos em primeiro plano das asas e rastros atrás da peça.
 const front=hits.some(h=>newCapture(h.impact))?canvas.cloneNode():null;
 const fg=front?.getContext('2d');
 if(front){front.classList.add('capture-fx');front.style.zIndex='2650';fg.scale(ratio,ratio);layer.append(front)}
 const start=performance.now(),rise=Math.max(.77,Math.min(1,width/365));
 let raf;
 const stop=()=>{cancelAnimationFrame(raf);canvas.remove();front?.remove();};
 const tick=now=>{
  const time=Math.max(0,now-start);
  const done=time>=duration||!canvas.isConnected||document.hidden;
  for(let i=followers.length-1;i>=0;i--){
   const follower=followers[i];
   if(done||time>=follower.duration){
    follower.animation.finish();
    followers.splice(i,1);
   }else follower.animation.currentTime=time;
  }
  if(done)return stop();
  c.clearRect(0,0,width,height);fg?.clearRect(0,0,width,height);
  for(const [piece,steps] of groups){
   const first=steps[0],last=steps.at(-1);
   if(time<first.takeoff||time>last.at+440)continue;
   const painted=illustrated(first.theme);
   if(painted||first.theme==='fire'||first.theme==='ninja'){
     const {hops,lands,scale}=routes.get(piece);
     const sample=ms=>{
       const stamp=ms+first.takeoff;
       let current=hops[0];
       for(const h of hops){if(h.hop.takeoff>stamp)break;current=h;}
       const {hop,from,to}=current;
       const f=leap(first.theme,clamp((stamp-hop.takeoff)/hop.interval));
       const x=mix(hop.from[0],hop.point[0],f.advance)*width;
       const y=mix(hop.from[1],hop.point[1],f.advance)*height-hop.lift*rise*f.height;
       return [x/scale,y/scale+17,mix(from,to,f.advance)];
     };
     c.save();c.scale(scale,scale);
     c.globalAlpha=clamp((duration-time)/Math.min(110,last.interval*.32));
     if(painted)paintTrail(c,first.theme,sample,time-first.takeoff,last.at-first.takeoff,lands);
     else wake(c,first.theme,sample,time-first.takeoff,last.at-first.takeoff,piece.firstElementChild,lands);
     c.restore();continue;
   }
   if(time>last.at+185)continue;
   const size=width*(piece.classList.contains('small')?.0009:.00113);
   const sample=stamp=>{
    let hop=first;
    for(const s of steps){if(s.takeoff>stamp)break;hop=s;}
    const t=clamp((stamp-hop.takeoff)/(hop.at-hop.takeoff));
    const x=mix(hop.from[0],hop.point[0],t)*width;
    const y=mix(hop.from[1],hop.point[1],t)*height+size*9-hop.lift*rise*4*t*(1-t);
    return [x/size,y/size];
   };
   const at=v=>sample(Math.max(first.takeoff,time-(1-v)*Math.min(395,first.interval*1.45)));
   const fade=clamp((last.at+185-time)/165)*clamp((time-first.takeoff)/60);
   c.save();c.globalAlpha=fade;c.scale(size,size);
   trail(c,first.theme,at,time/350,piece.firstElementChild);
   for(const hop of steps)if(time>=hop.at&&time<hop.at+130){
    ringAt(c,hop.point[0]*width/size,hop.point[1]*height/size+9,(time-hop.at)/130,palettes[first.theme][3]);
   }
   c.restore();
  }
  for(const pulse of hits){
   const t=(time-pulse.at)/pulse.ms;
   if(newCapture(pulse.impact)){
     if(time<pulse.start||t>=1)continue;
     const [x,y]=pulse.point,[bx,by]=pulse.end;
     orbit(fg,x*width,y*height,0,baseScale,()=>captureScene(fg,pulse.impact,t,pulse.victim,
       (bx-x)*width/baseScale,(by-y)*height/baseScale,!pulse.eliminated));
     continue;
   }
   if(t<(pulse.impact==='volt'?-.48:0)||t>=1)continue;
   const [x,y]=pulse.point;
   if(t>=0&&!canvas.style.zIndex)canvas.style.zIndex='2650';
   if(pulse.impact==='volt'){
    orbit(c,x*width,y*height+17*baseScale,0,baseScale,()=>thunder(c,t));
    continue;
   }
   orbit(c,x*width,y*height,0,Math.max(.49,Math.min(.88,width*.002)),()=>hit(c,pulse.impact,t));
  }
  raf=requestAnimationFrame(tick);
 };
 raf=requestAnimationFrame(tick);
 return stop;
}
