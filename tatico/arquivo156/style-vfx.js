// Acervo de prévias do Ludo Rivals. Reprodução isolada da partida.
import {halo,star,clamp,mix,rand,out,oval,ramp} from '../rivals-vfx.js';
const {PI,sin,cos}=Math,tau=2*PI;
const bell=t=>sin(PI*clamp(t));
export const collections=['impacto','neon','lendario'];
export const collectionNames=['Impacto','Neon','Lendário'];
const library=[],loading=[],contexts=new WeakMap();
// Cada conjunto tem intervalos transparentes diferentes. As coordenadas são
// bordas da arte, não uma grade que estica a figura para preencher um quadrado.
const bounds=[
 [[0,2,322,314],[322,3,604,310],[631,13,936,306],[942,14,1246,305],
 [0,319,325,612],[306,311,625,616],[640,317,915,625],[943,328,1245,606],
 [13,637,299,922],[318,618,617,932],[630,645,940,907],[939,642,1251,919],
 [13,940,305,1244],[312,934,625,1254],[640,916,931,1254],[980,922,1209,1254]],
 [[4,2,318,312],[335,3,608,310],[625,2,943,310],[942,21,1254,305],
 [0,313,321,622],[320,317,624,625],[646,314,916,628],[938,328,1254,620],
 [10,630,307,929],[322,628,618,930],[633,631,934,925],[938,647,1254,921],
 [20,945,302,1246],[314,944,623,1247],[637,928,935,1254],[982,924,1216,1254]],
 [[4,0,321,314],[324,0,607,313],[622,8,939,314],[939,8,1254,310],
 [0,316,323,622],[314,313,617,625],[639,316,912,628],[938,328,1254,622],
 [14,630,304,925],[317,626,615,931],[634,631,935,917],[941,625,1254,919],
 [11,943,295,1239],[309,931,615,1254],[635,917,931,1254],[975,923,1219,1254]]
];
const powers=['shelter','strike','portal','freeze'];
const extras=[
 [[15,52,366,309],[384,30,708,356],[730,27,1069,360],[1099,10,1432,357]],
 [[13,405,373,660],[383,383,709,712],[719,380,1086,711],[1094,368,1434,710]],
 [[13,752,371,1028],[376,725,710,1067],[720,723,1072,1067],[1098,713,1434,1066]]
];
let pendingPowers,additional;
function loadTiles(source,boxes){
 return boxes.map(([x,y,r,b])=>{
   const canvas=document.createElement('canvas');
   canvas.width=Math.round((r-x)/2);canvas.height=Math.round((b-y)/2);
   const c=canvas.getContext('2d');
   c.imageSmoothingQuality='high';
   c.drawImage(source,x,y,r-x,b-y,0,0,canvas.width,canvas.height);
   return canvas;
 });
}
export function loadPowers(){
 if(pendingPowers)return pendingPowers;
 const source=new Image();
 source.src='./arquivo156/poderes.webp';
 pendingPowers=source.decode().then(()=>{
   additional=extras.map(boxes=>loadTiles(source,boxes));
   return true;
 }).catch(()=>{pendingPowers=null;return false});
 return pendingPowers;
}
export function loadStyle(style){
 if(!collections[style])return Promise.resolve(true);
 if(loading[style])return loading[style];
 const source=new Image();
 source.src=(style?'./arquivo156/':'./assets/efeitos/')+collections[style]+'.webp';
 loading[style]=source.decode().then(()=>{
   library[style]=loadTiles(source,bounds[style]);
   return true;
 }).catch(()=>{loading[style]=null;return false});
 return loading[style];
}
export function bindStyle(c,key,which=-1){
 if(!c)return;
 contexts.set(c,which);
 if(which>=0&&!library[which])loadStyle(which);
 if(which>=0&&powers.includes(key)&&!additional)loadPowers();
}
export const styleOf=c=>contexts.get(c)??-1;
export function emblem(c,i,x,y,w,a=0,flip=false,ax=.5,ay=.5){
 const style=styleOf(c);
 const image=i<16?library[style]?.[i]:additional?.[style]?.[i-16];
 if(!image||w<.45)return false;
 const h=w*image.height/image.width;
 c.save();c.translate(x,y);c.rotate(a);if(flip)c.scale(-1,1);
 c.drawImage(image,-w*ax,-h*ay,w,h);c.restore();
 return true;
}
const colors=[['#f62628','#ffab09','#fff282'],['#812eff','#ff35ed','#42ffff'],['#ba4015','#ffbf19','#fff8af']];
export const accents=c=>colors[styleOf(c)];
const ink='#130f3c';
function stroke(c,col,w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function fill(c,col){c.fillStyle=col;c.fill()}
function at(c,x,y,s,r,fn){
 if(s<.002)return;
 c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore();
}
// Arranque em quadrinhos, órbitas elétricas e uma abertura de joias.
// As três coreografias são construídas em torno do ponto de contato.
export function accent(c,x,y,t,size,angle=0){
 const style=styleOf(c);
 if(style<0||t<=0||t>=1)return;
 const [dark,main,light]=colors[style],v=out(t),p=bell(t);
 at(c,x,y,size,angle,()=>{
   c.lineJoin=c.lineCap='round';
   if(style===0){
     const punch=out(t/.23)*(1-clamp((t-.42)/.58));
     c.globalAlpha*=punch;
     const r=23+15*v;
     c.beginPath();
     for(let j=0;j<28;j++){
       const a=tau*j/28+.14;
       const reach=j%2?1.04+rand(j)*.52:.74;
       c.lineTo(cos(a)*r*reach,sin(a)*r*reach*.8);
     }
     c.closePath();stroke(c,ink,6);stroke(c,dark,3);
     fill(c,ramp(c,0,-r,0,r,[light,main,dark]));
     for(let j=0;j<15;j++){
       const a=tau*j/15,d=r*(.62+.21*rand(j)),k=1.7+1.6*rand(70+j);
       oval(c,d*cos(a),.8*d*sin(a),k,k,'#7f022a63');
     }
     halo(c,0,0,36,'#fffac4',.96);
     for(let i=0;i<6;i++){
       const a=i*tau/6+.34,d=(42+13*rand(i))*v;
       star(c,d*cos(a),.81*d*sin(a),5*p,a,'#fff',ink);
     }
   }else if(style===1){
     for(let j=0;j<2;j++){
       const a=(j===0?1:-1)*(t*tau*1.06)+j*PI;
       at(c,0,0,.76+.24*p,j===1?-.52:.52,()=>{
         c.globalAlpha*=p**.58;
         const len=2.8+.98*p;
         const tone=j?main:light;
         c.beginPath();c.ellipse(0,0,47,25,0,a-len,a);
         stroke(c,dark,8);stroke(c,tone,4);stroke(c,'#fff',1.4);
         const x=47*cos(a),y=25*sin(a);
         halo(c,x,y,13,tone,.87);star(c,x,y,6,t,'#fff',tone);
         for(let i=0;i<5;i++){
           const b=a-len-.24*i;
           oval(c,47*cos(b),25*sin(b),2,2,tone);
         }
       });
     }
   }else{
     for(const d of [-1,1]){
       const unfold=out(t/.44),feather=out((t-.62)/.38);
       for(let i=0;i<4;i++){
         const u=clamp((t-i*.055)/.78),q=out(u);
         const a=.1+(1.07-.26*i)*(unfold-.42*feather);
         at(c,d*(14+29*q*sin(a)),14-(15+9*i)*q*cos(a)-9*feather,bell(u)**.7,d*(a-.1),()=>{
           c.beginPath();c.moveTo(0,-12);c.lineTo(6,0);c.lineTo(0,10);c.lineTo(-6,0);c.closePath();
           stroke(c,ink,3);fill(c,ramp(c,-5,-7,6,9,[light,main,dark]));
           c.beginPath();c.moveTo(0,-9);c.lineTo(0,2);c.lineTo(-4,0);fill(c,'white');
           star(c,-3,-5,3*bell(2*u),.16,'#fff',main);
         });
       }
     }
     halo(c,0,-4,53,'#ffd21c',.47*p);
   }
 });
}
// O relógio das partículas varia. A posição dos peões e o momento do
// contato continuam determinados pelas regras da partida.
export function styleClock(c,t){
 switch(styleOf(c)){
   case 0:return t+.062*sin(t*tau);
   case 1:return t-.064*sin(t*tau);
   case 2:return t-.031*sin(2*t*tau);
   default:return t;
 }
}
const marks={
 freeze:[0,-12,.91],portal:[0,16,.72],boost:[0,17,.66],duel:[0,-36,.82],
 strike:[0,1,.77],shield:[14,8,.68],fortune:[0,-26,.91],extra:[0,-28,.87],
 swap:[0,14,.66],mirror:[0,-7,1],comet:[0,-34,.83],reservePawn:[8,-8,.78],
 armor:[0,-4,.94],invasion:[0,-6,1.05],heal:[0,-31,.87],shelter:[0,-31,.78],
 investment:[0,-9,.91],insurance:[0,0,.97],tax:[0,7,.84],dash:[0,14,.68],
 reroll:[0,-30,.89],treasure:[0,-6,.89]
};
export function cardAccent(c,id,t,sprite){
 const style=styleOf(c),mark=marks[id];
 if(style<0||!mark)return;
 const [x,y,k]=mark;
 const when=({strike:.32,armor:.31,invasion:.35,boost:.60,swap:.62,insurance:.30,tax:.47})[id]??.07;
 const q=clamp((t-when)/(1-when));
 const u=style===0?clamp(q*1.8):style===1?t:q;
 accent(c,x,y,u,k);
 if(id==='boost'||id==='swap')return;
 const col=colors[style];
 if(id==='freeze'||id==='portal'||id==='shelter'||id==='strike'||id==='reservePawn'||id==='dash'){
   const count=style===0?6:style===1?3:4;
   for(let j=0;j<count;j++){
     const v=clamp((t-j*.034)/.83),a=j*tau/count+(style===1?tau*v:.28);
     const radius=style===0?14+36*out(v):style===1?38:22+19*bell(v);
     const px=x+radius*cos(a),py=y+radius*sin(a)*.53-(style===2?20*v:0);
     const icon={freeze:2,shelter:'drop',reservePawn:9,dash:14}[id];
     if(icon!==undefined)sprite(c,icon,px,py,(style===0?12:15)*bell(v),id==='shelter'?.18:a+2*v);
     star(c,px,py,3*bell(v*2),a,'#fff',col[2]);
   }
 }
}

// Trajetórias próprias dos cinco movimentos, no eixo do pedestal.
export function styledTrail(c,front,id,pose,ms,end,landings){
 const style=styleOf(c);
 if(style<0||!library[style])return false;
 const [x,y]=pose(ms),dir=x<pose(ms-45)[0]?-1:1,col=colors[style],power=out(ms/153)*(1-out((ms-end)/365));
 const spin=ms*[.017,.012,.008][style],beat=sin(spin);
 const stamp=landings.findLast(v=>v<=ms)??0;
 const landing=pose(stamp),bounce=bell((ms-stamp)/245);
 accent(c,landing[0],landing[1]-4,(ms-stamp)/272,.64);
 halo(c,x,y-7,58,col[1],.51*power,.6);
 // No Neon os pontos da fita são amostras do salto já percorrido.
 if(style===1){
   c.save();c.globalAlpha*=power;
   c.beginPath();
   for(let i=0;i<=14;i++){
     const [px,py]=pose(ms-i*11);
     c.lineTo(px,py-7+2*sin(spin-.28*i));
   }
   stroke(c,col[0],10);stroke(c,col[2],5);stroke(c,'#fff',1.6);c.restore();
 }
 if(id==='phoenix'){
   const flap=[.32-.47*bounce,.15+.38*beat,.26-.34*sin(spin*1.5)][style];
   for(const d of [-1,1]){
     const size=(style===2?60:53)*power*(1+.07*cos(spin));
     emblem(c,0,x+d*7,y-16,size,d*flap,d<0,.1,.84);
     if(style===2)emblem(c,0,x+d*5,y-8,size*.65,d*(flap+.41),d<0,.1,.84);
     if(style===0)emblem(c,1,landing[0]+d*24*bounce,landing[1]-9*bounce,20*bounce,d*.33);
   }
 }else if(id==='sakura'){
   for(const [i,time] of [0,...landings].entries()){
     const t=clamp((ms-time)/450),[a,b]=pose(time);
     if(!bell(t))continue;
     for(let j=0;j<(style===2?3:1);j++){
       const px=a+(j-1)*24*(style===2?1:0);
       emblem(c,3,px,b-9-12*t,(j===0&&style!==2?38:26)*bell(t)**.65,spin*.13+i+j);
     }
   }
   for(let j=0;j<5;j++){
     const a=tau*j/5+spin*.42;
     const px=x+39*cos(a),py=y-20+sin(a)*(style===1?29:17);
     emblem(sin(a)>.36?front:c,3,px,py,(15+4*sin(a))*power,a);
   }
 }else{
   const icon={wisp:1,shuriken:2,ravens:4}[id];
   const count=style===1?3:2;
   for(let j=0;j<count;j++){
     const d=j===0?1:-1,a=spin+j*tau/count;
     const flap=id==='ravens'?.2*sin(2.5*a):0;
     let dx,dy,depth;
     if(style===0){
       dx=d*(29+18*bounce);dy=-23-15*sin(a*1.21)-14*bounce;depth=sin(a)*.35;
     }else if(style===1){
       dx=45*cos(a);dy=-20+22*sin(a);depth=sin(a);
     }else{
       dx=d*(40+8*cos(spin));dy=-17-22*bell((ms-stamp)/370)+7*sin(a);depth=-.15;
     }
     const size=({ravens:42,wisp:35,shuriken:36})[id]*(1+.19*depth)*power;
     const rot=id==='shuriken'?a*(style===0?2.4:1.6):.21*cos(a)+flap;
     const layer=depth>.4?front:c;
     halo(layer,x+dx,y+dy,size*.82,col[1],.63);
     emblem(layer,icon,x+dx,y+dy,size,rot,id==='ravens'&&dir<0);
   }
 }
 for(let j=0;j<7;j++){
   const u=(ms/390+j*.147)%1,[px,py]=pose(ms-210*u);
   const d=j%2?1:-1;
   star(c,px+d*(12+19*u),py-6-22*u,4.5*bell(u)*power,spin*.23,'#fff',col[2]);
 }
 return true;
}
export function captureAccent(c,id,t){
 const style=styleOf(c);
 if(style<0||t<-.43||t>=.83)return;
 const q=clamp((t+.08)/.84),a=style===1?(t+.39)/1.22:style===0?q*1.32:q;
 const y=({shark:-12,spring:-22,magic:-18,ninja:-3})[id];
 accent(c,0,y,a,1.29);
 for(let j=0;j<3;j++){
   const u=clamp((t-j*.037)/.64);
   if(!bell(u))continue;
   const r=style===1?42:22+31*out(u),angle=j*tau/3+(style===1?tau:1.7)*u;
   const x=r*cos(angle),py=y+.7*r*sin(angle);
   if(style===2&&id!=='magic')emblem(c,0,x,py,22*bell(u),angle,x<0);
   else if(id==='magic')emblem(c,[13,8,10][style],x,py,20*bell(u),angle);
   else star(c,x,py,8*bell(u),angle,'#fff',colors[style][2]);
 }
}

