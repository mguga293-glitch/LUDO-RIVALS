// Acervo de prévias do Ludo Rivals. Reprodução isolada da partida.
// As mesmas trajetórias na mesa e na demonstração do catálogo.
import {halo,star,clamp,mix,out,ramp} from '../rivals-vfx.js';
const {PI,sin,cos}=Math;
const bell=t=>sin(PI*clamp(t));
function at(c,x,y,k,angle,draw){
 if(k<.002)return;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);draw();c.restore();
}
// Ambas as folhas têm canal alfa. Cada recorte mantém sua proporção original.
// As miniaturas são reduzidas em estágios para que o contorno continue limpo.
const atlas=Object.create(null);
const packs=[
 {url:'./assets/efeitos/cartas148.webp',boxes:[
   [11,0,288,307],[322,111,296,178],[674,30,237,269],[943,1,303,314],
   [0,319,313,307],[355,320,239,304],[684,316,204,310],[942,332,308,281],
   [6,656,304,270],[324,638,286,287],[624,636,317,287],[955,624,287,314],
   [0,952,309,302],[324,950,289,295],[625,952,300,285],[948,940,301,311]
 ]},
 {url:'./assets/efeitos/cartas151.webp',boxes:{
   target:[50,54,325,336],dart:[426,128,394,183],canopy:[835,94,395,216],
   collar:[20,517,381,219],gate:[404,463,439,306],banner:[869,431,371,341],
   scroll:[32,834,344,359],drop:[904,835,268,359]
 }}
];
async function loadPack(pack){
 const src=new Image();
 src.src=pack.url;
 await src.decode();
 for(const [name,[x,y,w,h]] of Object.entries(pack.boxes)){
   const chain=[];
   // Os recortes maiores ainda têm folga para a prévia em tela de alta densidade.
   for(let k=w>320?2:1;k<=16;k*=2){
     const img=document.createElement('canvas');
     img.width=Math.round(w/k);img.height=Math.round(h/k);
     const ctx=img.getContext('2d'),prev=chain.at(-1);
     if(prev)ctx.drawImage(prev,0,0,img.width,img.height);
     else ctx.drawImage(src,x,y,w,h,0,0,img.width,img.height);
     chain.push(img);
   }
   atlas[name]=chain;
 }
 return true;
}
let ready;
export function prepareSpells(){
 if(ready)return ready;
 ready=Promise.all(packs.map(pack=>pack.loading??=loadPack(pack).catch(()=>{
   pack.loading=null;return false;
 }))).then(results=>{
   if(results.every(Boolean))return true;
   ready=null;return false;
 });
 return ready;
}
function tileFor(c,name,size){
 const chain=atlas[name];
 if(!chain||size<.6)return;
 const m=c.getTransform(),pixels=Math.max(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d))*size;
 let image=chain[0];
 for(const level of chain)if(level.width>=pixels*.91)image=level;
 return image;
}
import {emblem,styleOf,accents} from './style-vfx.js';
const alternatives={3:9,4:18,6:15,8:11,10:10,11:14,12:13,13:12,15:19,canopy:16,target:17};
export function sprite(c,name,x,y,size,angle=0,flip=false){
 const alt=alternatives[name];
 if(alt!==undefined&&emblem(c,alt,x,y,size,angle,flip))return;
 const image=tileFor(c,name,size);
 if(!image)return;
 const h=size*image.height/image.width;
 c.save();c.translate(x,y);c.rotate(angle);if(flip)c.scale(-1,1);
 c.drawImage(image,-size/2,-h/2,size,h);c.restore();
}

export const bullseyeTime=.38;
export function exchange(from,to,t,bend){
 const u=clamp((t-.13)/.68),p=u*u*(3-2*u),bow=bell(p)*bend;
 const dx=to[0]-from[0],dy=to[1]-from[1],len=Math.hypot(dx,dy)||1;
 return [from[0]+dx*p+bow*dy/len,from[1]+dy*p-bow*dx/len];
}
// O rastro é limitado à distância já percorrida. Os vértices seguem as curvas
// do caminho real, incluindo a transição entre duas direções no tabuleiro estrela.
const trails={
 blue:['#0f267f','#097aff','#2ae9ff','#f7ffff'],
 red:['#790e4a','#ff154c','#ff8a82','#fff6e5'],
 green:['#005748','#08b038','#93ff33','#efffe6'],
 yellow:['#894509','#ffb212','#fffc4d','#fffce9'],
 orange:['#9e1810','#ff5b15','#ffc630','#fff7da'],
 purple:['#44107c','#b127fa','#eb8bff','#ffedff']
};
export function wake(c,points,k,t,color){
 if(points.length<2||!k)return;
 const [x,y]=points[0],trail=[[0,0]];
 let length=0;
 for(const [px,py] of points.slice(1)){
   const prev=trail.at(-1),dx=(px-x)/k-prev[0],dy=(py-y)/k-prev[1],distance=Math.hypot(dx,dy);
   if(distance<1.1)continue;
   const d=Math.min(distance,99-length);
   trail.push([prev[0]+dx*d/distance,prev[1]+dy*d/distance]);
   length+=d;if(d<distance)break;
 }
 if(length<4)return;
 const alpha=clamp((length-4)/24)*bell((t-.06)/.91)**.42;
 const original=trails[color]??trails.blue,palette=accents(c),style=styleOf(c);
 const tones=palette?[palette[0],original[1],palette[2],'#fff']:original;
 c.save();c.translate(x,y);c.scale(k,k);c.globalAlpha*=alpha;c.lineJoin='round';
 halo(c,0,0,40,tones[1],.85);
 // Normais locais da fita, da base até a ponta.
 const edge=trail.map(([px,py],j)=>{
   const a=trail[Math.max(0,j-1)],b=trail[Math.min(trail.length-1,j+1)];
   const theta=Math.atan2(a[1]-b[1],a[0]-b[0]);
   return [px,py,-sin(theta),cos(theta)];
 });
 function ribbon(width,offset,end,fill){
   const n=edge.length-1;
   const vertex=(u,d)=>{
     const f=u*n*end,i=Math.floor(f),p=edge[i],q=edge[Math.min(n,i+1)];
     const braid=style===1?9*sin(u*8-t*18)*sin(PI*u):0;
     const depth=offset*(1-.21*u)+braid+d*width*(1-u**1.8)*(1+.12*sin(11*u-28*t));
     c.lineTo(mix(p[0],q[0],f-i)+mix(p[2],q[2],f-i)*depth,
       mix(p[1],q[1],f-i)+mix(p[3],q[3],f-i)*depth);
   };
   c.beginPath();
   for(let j=0;j<=18;j++)vertex(j/18,1);
   for(let j=18;j>=0;j--)vertex(j/18,-1);
   c.closePath();c.fillStyle=fill;c.fill();
 }
 const w=style===0?13:style===1?8:10;
 if(style>=0){
   for(let j=1;j<6;j++){
     const u=(t*2.1+j/6)%1,d=j%2?1:-1;
     const [px,py,nx,ny]=edge[Math.floor(u*(edge.length-1))];
     const r=d*(13+6*bell(u));
     const xx=px+r*nx,yy=py+r*ny;
     if(style===2)emblem(c,0,xx,yy,18*bell(u),Math.atan2(-nx,ny)+PI,d<0);
     else star(c,xx,yy,(style===0?7:5)*bell(u),6*t,'#fff',tones[2]);
   }
 }
 ribbon(w+2,0,1,tones[0]);ribbon(w,0,.97,tones[1]);ribbon(w*.77,0,.9,tones[2]);
 ribbon(w*.46,0,.78,tones[3]);
 for(const d of [-1,1]){
   const tail=.68+.17*sin(t*33+d);
   ribbon(w*.34,d*w,tail,tones[0]);ribbon(w*.28,d*w,tail*.94,tones[1]);
   ribbon(w*.14,d*w,tail*.86,tones[3]);

   const i=Math.floor((.62+.23*cos(t*21+d))*(edge.length-1)),[px,py,nx,ny]=edge[i];
   star(c,px+nx*d*w*1.4,py+ny*d*w*1.4,3.4,t*8,'#fff',tones[2]);
 }
 c.restore();
}

// Corrida contínua. Arredondamos apenas a quina de cada curva, dentro
// da própria casa. Uma tabela de distâncias evita frear em cada vértice.
const smooth=t=>{const q=clamp(t);return q*q*(3-2*q)};
export function racePath(route){
 const points=[route[0]],lengths=[0];
 let length=0;
 function push(p){
   const prev=points.at(-1),step=Math.hypot(p[0]-prev[0],p[1]-prev[1]);
   if(step>1e-8){points.push(p);length+=step;lengths.push(length)}
 }
 for(let i=1;i<route.length-1;i++){
   const b=route[i],a=b.map((v,k)=>mix(v,route[i-1][k],.38)),d=b.map((v,k)=>mix(v,route[i+1][k],.38));
   push(a);
   for(let j=1;j<=12;j++){
     const q=j/12;
     push(b.map((v,k)=>mix(mix(a[k],v,q),mix(v,d[k],q),q)));
   }
 }
 push(route.at(-1));
 function position(u){
   if(u<=0||length===0)return points[0];
   if(u>=1)return points.at(-1);
   const dist=length*u;
   let a=0,b=lengths.length-1;
   while(b-a>1){
     const m=(a+b)>>1;
     if(lengths[m]<dist)a=m;else b=m;
   }
   const v=(dist-lengths[a])/(lengths[b]-lengths[a]);
   return [mix(points[a][0],points[b][0],v),mix(points[a][1],points[b][1],v)];
 }
 function pose(t){
   const phase=clamp((t-.105)/.635);
   const p=smooth(phase),drive=bell(phase),start=bell(t/.19),stop=bell((t-.69)/.17),returning=bell((t-.82)/.18);
   const tangent=position(p+.065),back=position(p-.04);
   const dx=tangent[0]-back[0],dy=tangent[1]-back[1];
   const dir=dx/(Math.hypot(dx,dy)||1);
   const tilt=dir*(drive*.44-start*.14-stop*.17+returning*.046);
   return {point:position(p),p,drive,tilt,lift:drive*3.2,
     stretch:1-.14*start-.065*drive-.105*stop+.042*returning};
 }
 return {pose,position,length};
}

// Rastro desenhado com o mesmo relógio do peão. Duas correntes de ar
// mudam de espessura e de direção seguindo a tangente da pista.
export function slipstream(c,path,t,scale){
 const {p,drive}=path.pose(t);
 const tail=path.pose(t-.242).p;
 const length=Math.min(127,(p-tail)*path.length*scale);
 if(length<.8)return;
 const head=path.position(p),n=32;
 const axis=[];
 for(let j=0;j<=n;j++){
   const f=j/n,u=p-f*length/(path.length*scale),pt=path.position(u);
   const delta=9/(path.length*scale);
   const a=path.position(u-delta),b=path.position(u+delta);
   const dx=b[0]-a[0],dy=b[1]-a[1],norm=Math.hypot(dx,dy)||1;
   axis.push([(pt[0]-head[0])*scale,(pt[1]-head[1])*scale,-dy/norm,dx/norm]);
 }
 const fade=smooth(length/18)*(1-smooth((t-.73)/.22));
 const w=clamp(.3+length/95);
 c.save();c.translate(0,-9);c.lineJoin='round';c.globalAlpha*=fade;
 const last=axis[n];
 const style=styleOf(c),palette=accents(c);
 const glaze=ramp(c,last[0],last[1],0,0,palette?[palette[0]+'00',palette[1]+'80',palette[2]+'cc','#fff']:['#109dff00','#0099ff80','#6bffffc9','#f8ffff']);
 function strip(side,offset,thick,end,fill,start=0){
   const vertex=(u,d)=>{
     const k=clamp(start+(end-start)*u)*n,i=Math.min(n-1,Math.floor(k));
     const a=axis[i],b=axis[i+1],v=k-i;
     const crest=sin(PI*u),wave=sin(7*u-t*15+side*.8);
     const bend=style===1?10*sin(8*u-t*18)*crest:style===0?5*Math.abs(sin(9*u-t*8))*crest:style===2?9*crest:0;
     const spread=offset*(.72+.37*crest)+side*(3.1*wave+2*crest+bend)*w;
     const width=thick*(.48*(1-u)+.69*crest**.65)*(1-.19*wave)*w;
     const r=spread+d*width;
     c.lineTo(mix(a[0],b[0],v)+mix(a[2],b[2],v)*r,mix(a[1],b[1],v)+mix(a[3],b[3],v)*r);
   };
   c.beginPath();
   for(let i=0;i<=n;i++)vertex(i/n,-1);
   for(let i=n;i>=0;i--)vertex(i/n,1);
   c.closePath();c.fillStyle=fill;c.fill();
 }
 strip(0,0,17,1,glaze);
 for(const d of [-1,1]){
   const end=(d===1?.84:.96)+.036*cos(18*t+d);
   const offset=d*10*w;
   strip(d,offset,6.3,end,palette?.[0]??'#0827a6');
   strip(d,offset,5.25,end*.984,palette?.[1]??'#0095fa');
   strip(d,offset,4.15,end*.953,palette?.[2]??'#42faff');
   strip(d,offset,2.55,end*.925,'#ffffff');
   const cut=.04+.06*(1+sin(t*21+d));
   strip(d,d*20*w,1.95,end*.68,palette?.[0]??'#0874e9',cut);
   const [, ,nx,ny]=axis[0];
   if(style===2){
     c.save();c.rotate(Math.atan2(-nx,ny)+PI);c.scale(1,d);
     emblem(c,0,0,-6,36*w,.26+.16*sin(t*18),false,.08,.84);
     c.restore();
   }
   strip(d,d*20*w,1.15,end*.64,'#fbffff',cut);
 }
 for(let i=0;i<7;i++){
   const u=(t*2.6+i*.317)%1,d=i%2?1:-1;
   const [x,y,nx,ny]=axis[Math.floor(u*n)];
   const offset=d*(13+10*bell(u))*w;
   star(c,x+nx*offset,y+ny*offset,3.9*bell(u),t+i,'#fff',palette?.[1]??(i%3?'#00ccff':'#ffbf10'));
 }
 halo(c,0,0,29,palette?.[2]??'#6effff',.52+.39*drive,.74);
 c.restore();
}

// De pequenas nuvens de vento na saída a uma onda curta na freada.
export function gust(c,t,back){
 const launch=clamp((t-.065)/.23),stop=clamp((t-.676)/.324);
 const pulse=bell(launch)+bell(stop),q=stop>0?stop:launch;
 if(!back){
   for(const d of [-1,1]){
     star(c,d*(18+19*out(q)),2-20*bell(q),6*pulse,.1+d*q,'white','#54eaff');
   }
   return;
 }
 const run=bell((t-.07)/.72);
 halo(c,0,-7,37+13*pulse,'#12bfff',.64*run+.74*pulse,.51);
 if(pulse<.01)return;
 c.save();c.globalAlpha*=pulse;
 c.beginPath();c.ellipse(0,0,17+30*out(q),5+9*out(q),0,0,2*PI);
 c.lineWidth=5*(1-q);c.strokeStyle='#0b80fe';c.stroke();
 c.lineWidth=3*(1-q);c.strokeStyle='#efffff';c.stroke();
 for(const d of [-1,1]){
   const x=d*(12+25*out(q)),y=-3-10*q;
   const k=(1-q*.48)*pulse;
   at(c,x,y,k,.38*d*q,()=>{
     c.scale(d,1);c.beginPath();c.moveTo(-15,5);
     c.bezierCurveTo(-10,4,-12,-3,-5,-4);
     c.bezierCurveTo(-4,-14,9,-13,9,-5);
     c.bezierCurveTo(17,-2,10,6,6,6);c.closePath();
     c.lineWidth=2.1;c.strokeStyle='#116ac3';c.stroke();
     c.fillStyle=ramp(c,0,-8,0,6,['#fff','#e0ffff','#67cfff']);c.fill();
   });
 }
 c.restore();
}


// O dardo inclina durante o voo. A ponta, e não o centro da textura,
// é a âncora que encontra o miolo do alvo.
export function hunt(c,t,origin=[-90,-18]){
 const h=bullseyeTime,hit=bell((t-h)/.21);
 const u=clamp((t-.105)/(h-.105)),v=.38*u+.62*u*u;
 const [dx,dy]=origin,arc=Math.min(18,.11*Math.hypot(dx,dy));
 const s=out(t/.14)*(1-out((t-.58)/.27));
 const palette=accents(c);
 const recoil=hit*2.3;
 const angle=Math.atan2(-dy-4-arc*PI*cos(PI*v),-dx)+.15*sin(58*(t-h))*hit;
 const tx=recoil*cos(angle),ty=-4+recoil*sin(angle);
 at(c,tx,ty,s,0,()=>{
   const lock=out(t/.26),radius=17+2*bell((t-.075)/.2)-hit*2;
   halo(c,0,0,30,'#ff1b20',.57);
   sprite(c,'target',0,0,2*radius,-.44*(1-lock));
   for(let j=0;j<4;j++){
     c.rotate(PI/2);
     star(c,0,-radius-2-10*(1-lock),4.2*bell(t/.32),.07,'#fff','#ffc917');
   }
 });
 const size=out((t-.07)/.12)*(1-out((t-.51)/.15));
 at(c,dx*(1-v)+tx,dy*(1-v)+v*ty-arc*bell(v),size,angle,()=>{
   const length=42+5*bell(u)-4*hit;
   if(u>0&&u<1){
     const end=length+bell(u)*38;
     c.beginPath();c.moveTo(-18,-3);c.lineTo(-end,0);c.lineTo(-18,3);
     c.fillStyle=ramp(c,-end,0,-18,0,palette?[palette[0]+'00',palette[1],palette[2]]:['#ff4a1000','#ffd600','#fffcba']);c.fill();
   }
   sprite(c,'dart',-length*.49,0,length);
 });
 star(c,tx,ty,15*hit,.31,'white','#ffc91a');
 for(let j=0;j<6;j++){
   const q=clamp((t-h)/.36),r=12+28*out(q),a=j*PI/3+.22;
   star(c,r*cos(a),r*sin(a)-4+9*q*q,5*bell(q),a+t,'#fff','#ff8212');
 }
}

// O cabo fica atrás da cabeça. O tecido abre pelo eixo central e cada
// gota encontra a altura da cobertura na posição em que cai.
export function umbrella(c,t,top,rear){
 const open=out((t-.055)/.235),fold=out((t-.82)/.2);
 const spring=bell((t-.17)/.22),s=out(t/.14)*(1-fold);
 const y=top+2+10*(1-open)-2*spring;
 const tilt=.14*(1-open)+.038*sin(t*13);
 const width=65*(.16+.84*open+.095*spring-.36*fold);
 at(c,0,y,s,tilt,()=>{
   if(rear){
     c.lineCap='round';
     for(const [color,w] of [['#23144a',5],['#ffda49',2.7]]){
       c.beginPath();c.moveTo(0,-15);c.quadraticCurveTo(0,1,9,21);
       c.strokeStyle=color;c.lineWidth=w;c.stroke();
     }
     return;
   }
   c.save();c.scale(width/65,1-.09*spring);
   sprite(c,'canopy',0,styleOf(c)<0?-14:-20,65);c.restore();
   for(let j=0;j<7;j++){
     const q=clamp((t-.145-j*.073)/.31);
     if(q===0||q===1)continue;
     const d=j%2?1:-1,rx=.22+.295*(j%3),x=d*rx*width*.5;
     const level=(styleOf(c)<0?-28:-40)+19*(1-Math.sqrt(1-rx*rx));
     const v=clamp((q-.46)/.54),approach=clamp(q/.46);
     const bx=x+d*(24*v+3*(1-approach)),by=level-4-24*(1-approach)-10*bell(v)+18*v*v;
     const squash=bell((q-.4)/.17);
     at(c,bx,by,bell(q),d*(2.6*v-.15),()=>{
       c.scale(1+.4*squash,1-.43*squash);
       sprite(c,'drop',0,0,10);
     });
     star(c,x,level,4.4*bell(v*2),.21,'white','#66eeff');
   }
 });
}

// Duas metades fecham sobre a borda da coroa. A gema fica no eixo da casa.
function collar(c,t){
 const q=clamp((t-.2)/.3),lock=q*q*(3-2*q),tap=bell((t-.5)/.18);
 const s=out(q*2);
 if(!s)return;
 const y=7+12*(1-lock)+1.7*tap;
 if(lock>=1)sprite(c,'collar',0,y,56);
 else for(const d of [-1,1]){
   at(c,d*24*(1-lock),y,s,d*(1-lock)*.38,()=>{
     c.beginPath();c.rect(d<0?-30:0,-19,30,38);c.clip();
     sprite(c,'collar',0,0,56);
   });
 }
 star(c,0,y+3,10*tap,.24,'white','#00cfff');
 const v=clamp((t-.53)/.28);
 for(const d of [-1,1])star(c,d*25*v,y+3-10*v*v,5*bell(v),v,'#fff','#ffe040');
}
// A miniatura protegida substitui a coroa comum durante toda a blindagem.
export const armorReady=()=>!!(atlas.collar&&atlas[10]);
export function armoredCrown(c){
 at(c,0,3,1.29,0,()=>{
   sprite(c,10,0,-7,51);
   sprite(c,'collar',0,7,56);
 });
}
function standard(c,t,d){
 const raise=out((t-(d<0?.10:.16))/.28),thud=bell((t-.41)/.19);
 at(c,d*(19+11*(1-raise)),-6-19*(1-raise)+2*thud,raise,d*(.19+.48*(1-raise)),()=>{
   c.scale(d,1);
   // Ondulação em torno do mastro. O ponto de apoio não sai do chão.
   const phase=t*21+d;
   c.translate(0,13);c.transform(1+.08*cos(phase),.105*sin(phase),0,1,0,0);
   sprite(c,'banner',14,-16,35);
 });
}
export function royalTile(c,t,invasion){
 const s=out(t/.19)*(1-out((t-.85)/.21));
 at(c,0,1,s,0,()=>{
   if(invasion){
     const hit=bell((t-.51)/.22),swing=clamp((t-.3)/.23);
     const cut=swing*swing*(3-2*swing);
     standard(c,t,-1);standard(c,t,1);
     at(c,0,20,1,0,()=>{
       c.scale(1+.065*hit,1-.1*hit);
       sprite(c,'gate',0,-20,57);
       sprite(c,10,0,-43-4*hit,31,.13*hit);
     });
     // A espada chega ao portão em um único arco, sem antecipar a vitória.
     const a=-.93+1.91*cut-.22*hit;
     at(c,-24,20,out((t-.18)/.15)*(1-out((t-.73)/.24)),a,()=>{
       sprite(c,6,0,-17,26);
     });
     star(c,2,0,14*hit,.3,'white','#ffb422');
     for(const d of [-1,1])star(c,d*(10+14*hit),-4-10*hit,4.5*hit,.17,'white','#ffdf64');
   }else{
     const strike=bell((t-.46)/.21);
     sprite(c,10,0,-7+3*strike,51,-.16*(1-out(t/.31)));
     collar(c,t);
   }
 });
}

// Os rolos conservam o diâmetro enquanto a janela do pergaminho se abre.
export function policy(c,t,coin){
 const progress=clamp((t-.09)/.34),press=bell((t-.41)/.18);
 const reveal=out(progress)*(1-out((t-.8)/.2));
 const appear=out(t/.14)*(1-out((t-.87)/.16));
 at(c,-2,19,appear,-.1-.21*(1-reveal)+.07*press,()=>{
   const paper=tileFor(c,'scroll',51);
   if(!paper)return;
   const h=51*paper.height/paper.width,lip=10,room=(h-2*lip)*reveal;
   const strip=(start,len,offset)=>c.drawImage(paper,0,start/h*paper.height,paper.width,
      len/h*paper.height,-25.5,offset,51,len);
   if(room>.01)strip(lip,room,-lip-room);
   strip(0,lip+.4,-2*lip-room);strip(h-lip-.4,lip+.4,-lip-.4);
   const v=clamp((t-.16)/.4);
   coin(c,36-16*out(v),-15-30*bell(v),.92*out((t-.1)/.16),PI*2*(1-v));
   star(c,12,-lip-room*.71,7*press,.2,'#fff','#7aff73');
   star(c,24,-22,5*bell((t-.6)/.19),.4,'#fff','#ffdf44');
 });
}

