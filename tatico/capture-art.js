import {halo,star,rand,mix,clamp,oval,ramp,out,sole} from './rivals-vfx.js';
const {sin,cos,PI}=Math,tau=PI*2;
const cells=[[12,19,402,394],[435,29,385,366],[845,67,398,308],
 [39,431,355,378],[428,431,395,381],[849,428,390,367],
 [12,870,399,352],[442,826,352,413],[861,835,379,391]];
const gfx=[];
export function stock(img){
 gfx.length=0;
 for(const [x,y,w,h] of cells){
  const a=document.createElement('canvas');a.width=w;a.height=h;
  a.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);
  const chain=[a];
  while(chain.at(-1).width>30){
   const p=chain.at(-1),s=document.createElement('canvas');
   s.width=Math.round(p.width/2);s.height=Math.round(p.height/2);
   s.getContext('2d').drawImage(p,0,0,s.width,s.height);
   chain.push(s);
  }
  gfx.push(chain);
 }
}
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const bell=t=>sin(PI*clamp(t));
const envelope=(t,a,b,c,d)=>ease((t-a)/(b-a))*ease((d-t)/(d-c));
let pixel=1;
// A âncora é um ponto na própria ilustração. Girar a peça mantém o encaixe.
function part(c,i,x,y,w,angle=0,flip=false,alpha=1,ax=.5,ay=.5){
 if(w*pixel<.6||alpha<.001)return;
 const chain=gfx[i],h=w*chain[0].height/chain[0].width;
 let tile=chain[0];
 for(const item of chain)if(item.width>=pixel*w*.92)tile=item;
 c.save();c.globalAlpha*=clamp(alpha);c.translate(x,y);c.rotate(angle);if(flip)c.scale(-1,1);
 c.drawImage(tile,-ax*w,-ay*h,w,h);c.restore();
}
function flecks(c,t,shade,n=9){
 if(t<=0||t>=1)return;
 for(let i=0;i<n;i++){
  const f=clamp(t*(1+.27*rand(i+75))),a=bell(f);
  const u=i*tau/n+.32+.16*sin(f*6+i);
  const r=(43+24*rand(i))*out(f);
  const x=cos(u)*r,y=sin(u)*r*.64-19-23*a+13*f;
  const s=(3+5*rand(15+i))*a;
  star(c,x,y,s,u+f*1.9,'#fffac9',shade);
 }
}
function mist(c,t){
 for(let i=0;i<6;i++){
  const u=clamp(t-rand(i)*.12),a=bell(u);
  if(a<.01)continue;
  const angle=i*tau/6+.19*u,r=(44+21*rand(i+32))*out(u);
  part(c,5,cos(angle)*r,-9+sin(angle)*r*.38-12*u,(16+13*rand(i+8))*a,angle-u*.7,i%2,.95*(1-u*u));
 }
}
// Recorte pela borda frontal de uma abertura elíptica no chão do tabuleiro.
function opening(c,x,y,w,h){
 c.beginPath();c.moveTo(x-w-140,y-180);c.lineTo(x+w+140,y-180);
 c.lineTo(x+w+140,y);c.ellipse(x,y,w,h,0,0,PI);
 c.lineTo(x-w-140,y);c.closePath();c.clip();
}
function glint(c,x,y,r,ang=.25){
 if(r<.4)return;
 star(c,x,y,r,ang,'#fffdf1','#ffaf01');
}
function cast(c,x,y,r,a){
 if(a<.002)return;
 c.save();c.globalAlpha*=a;
 oval(c,x,y+2,r*1.04,r*.32,'#090b4980');
 halo(c,x,y,r*1.42,'#131248',.42,.38);c.restore();
}
// O contato na saída da água ou da luva também define a posição do peão lançado.
function lunge(t){
 const up=out(t/.24),down=ease((t-.31)/.38);
 return up*(1-down);
}
function nose(t){
 const lift=lunge(t);
 return [2+9*lift+5*bell((t-.22)/.45),14-78*lift+Math.min(0,t)*112];
}
function piston(t){
 const lift=out(t/.18)*(1-ease((t-.28)/.43));
 const a=.205+.067*lift;
 const length=92*lift+Math.min(0,t)*100;
 return {a,length,x:-9+length*sin(a),y:15-length*cos(a)};
}
function tide(c,t,red){
 const f=envelope(t,-.51,-.19,.54,.86);
 if(f<=0){if(t<0)red(0,0);return}
 const w=29*f,h=9*f,y=14;
 const [x,tip]=nose(t),lift=lunge(t);
 cast(c,0,y,w+5,f);
 halo(c,0,y-5,65*f,'#0099ff',.71,.59);
 oval(c,0,y,w+1,h+1,ramp(c,0,y-h,0,y+h,['#073eaf','#0c92ef','#70fff9']),'#082978',2*f);
 oval(c,0,y,w*.91,h*.79,'#053c9a','#6de5ff',1.55*f);
 c.save();opening(c,0,y,w*.91,h*.82);
 const fin=clamp((t+.53)/.52);
 if(fin<1)part(c,2,-27+45*fin,y-11*bell(fin),31*bell(fin),-.25+.3*fin);
 if(t>-.025&&t<.69){
  // A ponta do focinho guia o peão enquanto o corpo emerge das ondas.
  part(c,0,x,tip,92,-.37+.31*lift+.1*bell((t-.23)/.44),false,1,.788,.04);
 }
 c.restore();
 const u=clamp(t/.8);
 for(const d of [-1,1]){
  const bump=clamp((t+.012*d)/.78),e=bell(bump)**.62;
  const width=45*e;
  part(c,1,d*(10+5*e),y+4,width,d*(.16-.36*bump),d===1,1,.64,.94);
 }
 // A borda frontal da água esconde a cauda.
 c.beginPath();c.ellipse(0,y,w*.9,h*.8,0,.05,PI-.05);
 c.strokeStyle='#2de8ff';c.lineWidth=3.3*f;c.stroke();
 c.strokeStyle='#e6ffff';c.lineWidth=1.4*f;c.stroke();
 for(let j=0;j<11;j++){
   const z=clamp(u*(1+.34*rand(j))),v=bell(z),d=j%2?1:-1;
   const px=d*(16+(24+39*rand(7+j))*z),py=y-(23+rand(78+j)*47)*4*z*(1-z);
   const s=(2.4+rand(33+j)*2.7)*v;
   if(s<.2)continue;
   oval(c,px,py,s,s*1.25,ramp(c,px,py-s,px,py+s,['#edffff','#26ddff','#1160fa']),'#0d3b95',1.6);
   oval(c,px-.2*s,py-.47*s,s*.36,s*.32,'white');
 }
 if(t<0)red(0,0);
 if(t>=0&&t<.11)red(x-2,tip-14,-.55*t);
 flecks(c,t/.79,'#009fd6',5);
}
function spring(c,len){
 // Uma hélice contínua se comprime entre a base e o punho, sem anéis soltos.
 if(len<.4)return;
 const turns=3.1;
 c.beginPath();
 for(let i=0;i<=74;i++){
  const f=i/74,theta=tau*turns*f;
  const x=10.4*sin(theta),y=-f*len+2.9*cos(theta);
  if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
 }
 for(const [weight,colour] of [[6.6,'#070d32'],[3.9,ramp(c,-11,0,11,0,['#556baa','#a3cbff','#fff','#5484db','#d5eeff'])]]){
  c.strokeStyle=colour;c.lineWidth=weight;c.stroke();
 }
}
function punch(c,t,red){
 const show=envelope(t,-.42,-.16,.55,.83);
 if(show<=0){if(t<0)red(0,0);return}
 const {x,y,a,length}=piston(t);
 const w=54*show,h=8*show;
 const v=clamp(t/.54);
 const flash=bell(v)**.72;
 const force=out(t/.18)*(1-ease((t-.28)/.43));
 halo(c,0,-14,78*flash,'#ff8703',.93);
 part(c,4,6,-36,122*flash,.14-.33*v);
 mist(c,t/.77);
 cast(c,-7,15,w*.53,show);
 const metal=ramp(c,-36,0,20,0,['#991341','#f24116','#ffcb42','#fe4c06','#9d0c43']);
 oval(c,-7,16,w*.5,h,metal,'#420c27',3);
 oval(c,-7,12,w*.5,h,metal,'#3c1036',2);
 oval(c,-7,12,w*.41,h*.77,'#400d34','#ffd153',2);
 c.save();opening(c,-7,12,w*.41,h*.77);
 c.translate(-9,15);c.rotate(a);
 const size=62+force*2;
 // A extremidade da mola entra na manga da luva.
 spring(c,Math.max(0,length-size*.91));
 part(c,3,0,-length,size,0,false,1,.49,.03);
 c.restore();
 flecks(c,t/.75,'#ff8309',8);
 if(t<0)red(0,0);
 if(t>=0&&t<.11)red(x+9*(1-force),y-15,.22*force);
}

function magic(c,t,red){
 const f=envelope(t,-.54,-.27,.50,.87);
 if(f<.001){if(t<0)red(0,0);return}
 const beat=bell((t+.045)/.21);
 const width=(65+3*beat)*f;
 // Altura medida pela borda interna da cartola.
 const foot=19,brim=foot-width*.648;
 cast(c,0,foot-3,width*.39,f);
 halo(c,0,brim,69*f,'#9336ff',.73);
 // A varinha gira no ponto onde a ponta do cabo entra na cartola.
 const swing=ease((t+.39)/.35)*(1-ease((t-.02)/.33));
 const size=49*f,angle=.18-.96*swing+.08*sin(t*14);
 const ax=width*.268,ay=brim+4*f;
 const tipX=ax+size*(.56*cos(angle)+.607*sin(angle));
 const tipY=ay+size*(.56*sin(angle)-.607*cos(angle));
 part(c,8,ax,ay,size,angle,false,1,.13,.86);
 glint(c,tipX,tipY,4*f+5*beat,t*4);
 part(c,6,0,foot,width,0,false,1,.5,.973);
 const vanish=ease((t+.32)/.32);
 const rx=width*.282,ry=width*.093;
 c.save();opening(c,0,brim,rx,ry);
 if(t<0){
   const size=1-.69*vanish;
   const ground=mix(15,brim+23,vanish);
   red(0,ground-15*size,-.48*vanish,size);
 }
 const pop=envelope(t,-.01,.21,.41,.64),w=49*f;
 const pawY=brim+5+(1-pop)*w*1.13-2*bell(t/.29);
 const lean=.042*sin(12*t);
 if(pop>0)part(c,7,0,pawY,w,lean,false,1,.53,.96);
 c.restore();
 // Só as patas ficam à frente da borda dourada.
 if(pop>.91){
   c.save();c.beginPath();
   for(const d of [-1,1]){
     c.moveTo(d*15+9,brim+7);c.ellipse(d*15,brim+7,9,10,0,0,tau);
   }
   c.clip();
   part(c,7,0,pawY,w,lean,false,clamp((pop-.91)/.09),.53,.96);
   c.restore();
 }
 if(beat>0){
   halo(c,0,brim,45*beat,'#ffceff',.84);
   star(c,0,brim-6,17*beat,t*3,'#fffcef','#ff62c0');
 }
 for(let j=0;j<8;j++){
   const u=clamp((t+.055-j*.018)/.66),a=bell(u);
   const d=j%2?-1:1;
   const px=d*(10+out(u)*(20+rand(j+15)*31)),py=brim+12-(19+rand(j+22)*48)*a;
   star(c,px,py,7*a,PI*u+j,'#fffde1',j%3?'#ff9e00':'#c46eff');
 }
}
// t = 0 no contato. A animação inteira é calculada a partir do mesmo relógio.
export function impact(c,i,t,red){
 if(t<-.54){red(0,0);return}
 if(t>.88)return;
 pixel=Math.abs(c.getTransform().a);
 c.save();c.lineJoin=c.lineCap='round';
 [tide,punch,magic][i](c,t,red);
 c.restore();
}
export function launch(i){
 const t=.11;
 if(i===0){const [x,y]=nose(t);return [x-2,y-14,-.55*t]}
 const p=piston(t),force=out(t/.18);
 return [p.x+9*(1-force),p.y-15,.22*force];
}

// A loja e a partida usam a mesma cena. Somente a distância até a base muda.
import {loadSelected,selectedReady,impactSelected,badgeSelected} from './selecionados.js';
const themes=['shark','spring','magic','hammer'];
export const newCapture=theme=>themes.includes(theme);
const chosen=theme=>theme==='spring'||theme==='hammer';
export const captureReady=theme=>chosen(theme)?selectedReady(theme):gfx.length===cells.length;
let ready;
export function prepareCaptures(theme){
 if(chosen(theme))return loadSelected(theme);
 if(!theme)return Promise.all([prepareCaptures('shark'),loadSelected('spring','hammer')]).then(a=>a.every(Boolean));
 if(ready)return ready;
 const img=new Image();
 img.src='./impactos.webp';
 ready=img.decode().then(()=>{stock(img);return true}).catch(()=>{ready=null;gfx.length=0;return false});
 return ready;
}
export function impactBadge(c,theme){
 if(!captureReady(theme))return;
 if(chosen(theme))return badgeSelected(c,theme);
 const index=themes.indexOf(theme);
 c.save();c.translate(80,72);c.scale(.84,.84);
 impact(c,index,.255,()=>{});
 c.restore();
}
export function captureScene(c,theme,t,victim,endX,endY,returning=true,homeSize=1){
 if(!captureReady(theme)||t>=1||!victim?.width)return;
 if(chosen(theme))return impactSelected(c,theme,t,victim,endX,endY,returning,homeSize);
 const i=themes.indexOf(theme);
 function token(x,y,angle=0,size=1){
   // A luva, a cartola e o focinho do tubarão tocam o centro do pedestal.
   const w=63*size*mix(1,homeSize,ease((t-.65)/.35));
   const h=w*400/368;
   c.save();c.translate(x,y+15*size);c.rotate(angle);
   c.drawImage(victim,-w*.5,-h*sole,w,h);c.restore();
 }
 impact(c,i,t,token);
 if(t<.11)return;
 if(i===2){
   if(t<.22)return;
   const v=clamp((t-.22)/.78),a=bell(v);
   const x=mix(0,endX,ease(v)),y=mix(-27,endY,ease(v))-63*4*v*(1-v);
   halo(c,x,y,36*a,'#f896ff',.86);
   star(c,x,y,13*a,4*v,'#fff8d9','#b32ae3');
   const p=clamp((t-.78)/.22);
   if(p>0&&returning)token(endX,endY,.24*(1-p),ease(p)+.24*bell(p));
   return;
 }
 const [x,y,angle]=launch(i),v=clamp((t-.11)/.89),arc=4*v*(1-v);
 const height=Math.min(91,38+Math.hypot(endX,endY)*.11);
 c.save();
 if(!returning)c.globalAlpha*=1-ease((v-.42)/.48);
 token(mix(x,endX,v*(.63+.37*v)),mix(y,endY,v)-height*arc,mix(angle,tau,ease(v)),1+.12*arc);
 c.restore();
}
