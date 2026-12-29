// Coordenadas relativas à mesa. O balão fica na borda mais próxima do avatar.
export function seatAnchor(player,fallback){
  const seat=document.querySelector('.competidor[data-socket="'+player.socket+'"] .avatar');
  if(!seat)return fallback;
  const r=seat.getBoundingClientRect(),board=document.getElementById('board-emojis').getBoundingClientRect();
  if(!r.width||!board.width)return fallback;
  const x=(r.left+r.width/2-board.left)/board.width;
  return [Math.max(.086,Math.min(.914,x)),r.top<board.top?.059:.941];
}
import {halo,star,clamp,mix,rand,out,oval,ramp,sole,pawnFit} from './rivals-vfx.js';
import {geometryFor,positionOf} from './game.js';
const {PI,sin,cos}=Math,tau=2*PI;
// Cor, sombra e tempo do efeito em milissegundos. O estoque de cartas não é um cosmético.
export const spells={
 freeze:['#93fdff','#1673fa',760], portal:['#ff9dff','#8526f9',830],
 boost:['#fff563','#ff8b09',740], duel:['#ffe56c','#ee2a45',760],
 strike:['#ffb53c','#e91139',675], shield:['#87faff','#125fff',780],
 fortune:['#ffec50','#ad3deb',760],extra:['#baff4a','#098b4b',880],
 swap:['#82fff5','#0097ea',850],mirror:['#feafff','#742bff',940],
 comet:['#ffdc43','#db3d11',960],reservePawn:['#a4ff77','#03966d',750],
 armor:['#ffdf46','#ff860f',880],invasion:['#fff880','#e82c32',810],
 heal:['#a0ff95','#04ac62',950],shelter:['#7cffff','#1879cf',940],
 investment:['#fff777','#e57b0c',1020],insurance:['#6effe0','#037c90',960],
 tax:['#fff394','#fca207',1030],dash:['#83faff','#1183fe',690],
 reroll:['#ffe645','#fa6c00',920],treasure:['#fcd350','#eb6812',915]
};
const bell=t=>sin(PI*clamp(t)),fade=t=>clamp(t/.16)*clamp((1-t)/.25);
function local(c,x,y,s,r,draw){
 if(s<.001)return;
 c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);draw();c.restore();
}
const atlas=[];
let ready;
export function prepareSpells(){
 if(ready)return ready;
 const image=new Image();
 image.src='./assets/efeitos/cartas148.webp';
 ready=image.decode().then(()=>{
   // Uma só textura transparente. Os limites incluem o contorno de cada ilustração.
   const boxes=[[11,0,288,307],[322,111,296,178],[674,30,237,269],[943,1,303,314],
     [0,319,313,307],[355,320,239,304],[684,316,204,310],[942,332,308,281],
     [6,656,304,270],[324,638,286,287],[624,636,317,287],[955,624,287,314],
     [0,952,309,302],[324,950,289,295],[625,952,300,285],[948,940,301,311]];
   for(const [x,y,w,h] of boxes){
     const sizes=[];
     let prev;
     for(let k=1;k<=16;k*=2){
       const img=document.createElement('canvas');
       img.width=Math.round(w/k);img.height=Math.round(h/k);
       const ctx=img.getContext('2d');
       if(prev)ctx.drawImage(prev,0,0,img.width,img.height);
       else ctx.drawImage(image,x,y,w,h,0,0,w,h);
       sizes.push(img);prev=img;
     }
     atlas.push(sizes);
   }
   return true;
 }).catch(()=>{ready=null;atlas.length=0;return false});
 return ready;
}
function sprite(c,i,x,y,size,angle=0,flip=false){
 if(!atlas[i]||size<.8)return;
 const chain=atlas[i],h=size*chain[0].height/chain[0].width;
 const m=c.getTransform(),pixels=Math.max(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d))*size;
 let image=chain[0];
 for(const tile of chain)if(tile.width>=pixels*.91)image=tile;
 c.save();c.translate(x,y);c.rotate(angle);if(flip)c.scale(-1,1);
 c.drawImage(image,-size/2,-h/2,size,h);c.restore();
}
function arc(c,r,a,b,w,color){
 if(w<=.01)return;
 c.beginPath();c.arc(0,0,r,a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function coin(c,x,y,s,t){
 local(c,x,y,s,.14*sin(t),()=>{
  c.scale(.32+.68*Math.abs(cos(t)),1);sprite(c,12,0,0,28);
  star(c,-8,-9,4*bell(t/6),.3,'#fff','#ffde38');
 });
}
function sparkles(c,t,tint,n=6){
 for(let j=0;j<n;j++){
   const v=clamp((t-j*.021)/.82),a=tau*j/n+t*.52;
   const r=25+out(v)*(15+17*rand(j+30));
   star(c,r*cos(a),r*sin(a)*.72-18*v,bell(v)*(3+4*rand(j)),a,'#fff',tint);
 }
}
function chevron(c,col){
 c.beginPath();c.moveTo(-14,5);c.lineTo(0,-8);c.lineTo(14,5);c.lineTo(14,14);c.lineTo(0,3);c.lineTo(-14,14);c.closePath();
 c.lineWidth=3;c.strokeStyle='#14235b';c.stroke();
 c.fillStyle=ramp(c,0,-10,0,13,['#fff',col[0],col[1]]);c.fill();
}
// As duas metades do feitiço se encontram na borda do pedestal.
// O chão fica atrás do peão e só a borda mais próxima passa à frente.
const footY=22;
function crescent(c,r,depth,a,b,thick,color,shine){
 if(b-a<.02||thick<.05)return;
 const arc=(from,to,width)=>{
   for(let j=0;j<=18;j++){
     const t=j/18,angle=mix(from,to,t);
     const radius=r+width*Math.pow(sin(t*PI),.68);
     c.lineTo(cos(angle)*radius,sin(angle)*depth*radius/r);
   }
 };
 c.beginPath();arc(a,b,thick);arc(b,a,-thick*.56);c.closePath();
 c.fillStyle=ramp(c,0,-depth,0,depth,[color,'#ffffff',shine,color]);c.fill();
 c.beginPath();arc(a+.1,b-.08,thick*.27);arc(b-.08,a+.1,-thick*.22);
 c.fillStyle='#fffef8';c.fill();
}
function fountain(c,t,ice){
 for(const d of [-1,1])for(let j=0;j<3;j++){
   const u=clamp((t-j*.055-(d===1?.035:0))/.8);
   const lift=out(u/.54),v=bell(u),s=(1.1-j*.2)*v;
   const x=d*(12+10*lift+j*5),y=3-j*3;
   local(c,x,y,s,d*(.13+.32*j+u*.34),()=>{
     if(ice){
       const h=21+15*lift-j*6;
       c.beginPath();c.moveTo(-6,0);c.lineTo(-8,-h*.6);c.lineTo(1,-h);
       c.lineTo(8,-h*.64);c.lineTo(6,0);c.closePath();
       c.lineWidth=3;c.strokeStyle='#072573';c.stroke();
       c.fillStyle=ramp(c,0,-h,0,0,['#f9ffff','#5cffff','#108aff','#1835c9']);c.fill();
       c.beginPath();c.moveTo(1,-h);c.lineTo(-8,-h*.6);c.lineTo(-1,-h*.69);c.lineTo(6,0);
       c.fillStyle='#efffff';c.fill();
       c.beginPath();c.moveTo(-1,-h*.69);c.lineTo(7,-h*.64);c.lineTo(6,0);c.fillStyle='#1166df';c.fill();
       star(c,1,-h,5*v,u,'#fff','#83eaff');
     }else{
       c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-11,-5,-9,-18,1,-25);
       c.bezierCurveTo(10,-13,11,-6,0,0);c.lineWidth=3;c.strokeStyle='#074769';c.stroke();
       c.fillStyle=ramp(c,0,-25,0,0,['#faffa8','#88f82e','#039641']);c.fill();
       c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-4,-8,1,-20);c.lineTo(1,-8);
       c.fillStyle='#ffffbb';c.fill();
     }
   });
 }
}
function ground(c,id,t,back){
 const [light,dark]=spells[id],s=fade(t),r=32+5*bell(t);
 c.save();c.translate(0,footY);c.globalAlpha*=s;
 if(back){
   halo(c,0,0,r*1.57,dark,.65,.37);
   if(id==='freeze'||id==='heal'||id==='reservePawn')fountain(c,t,id==='freeze');
 }
 if(id==='portal'){
   c.scale(.35+.65*out(t*4),.36+.64*s);
   if(back){
     oval(c,0,0,34,12,'#210c51','#310979',4);
     c.save();c.scale(1,.38);sprite(c,4,0,0,92,-t*tau);c.restore();
   }
   for(let j=0;j<3;j++){
     const a=j*tau/3-t*tau;
     if((sin(a)<0)===back)star(c,34*cos(a),12*sin(a),5,a,'#fff','#ee8aff');
   }
   const a=back?PI:0;
   crescent(c,36,12,a,a+PI,5,'#6110d6','#ff87ff');
 }else{
   const depth=id==='freeze'?9:8,phase=back?PI:0;
   const sweep=out(t*3.4),rad=r*(.66+.34*sweep);
   const guard=id==='shield'||id==='shelter'||id==='insurance';
   crescent(c,rad,depth,phase,phase+PI*sweep,4.1*s,dark,guard?'#ffdc54':light);
   const k=clamp((t-.08)/.86),a=phase+PI*k;
   star(c,rad*cos(a),depth*sin(a),5*bell(k),a,'#fff',guard?'#ffb81b':light);
 }
 c.restore();
}
function bulwark(c,t,col){
 const rise=out(t/.35),r=34+4*bell(t);
 c.save();c.translate(0,footY);c.globalAlpha*=fade(t);c.scale(1,rise);
 c.beginPath();c.ellipse(0,-10,r,48,0,PI*.92,PI*2.08);
 c.quadraticCurveTo(0,4,-r*.97,2);
 c.fillStyle=ramp(c,0,-58,0,4,['#cefcff','#30b7ff99','#1470ff55','#0637b8']);c.fill();
 c.lineWidth=4;c.strokeStyle='#132a86';c.stroke();
 c.lineWidth=2;c.strokeStyle='#92fdff';c.stroke();
 for(const d of [-1,1]){
   c.save();c.scale(d,1);
   c.beginPath();c.moveTo(r-4,-12);c.quadraticCurveTo(r-5,-36,13,-49);
   c.quadraticCurveTo(r+1,-37,r-4,-12);c.fillStyle='#efffff';c.fill();
   const a=-PI*.48*clamp((t-.05)/.66);
   star(c,r*cos(a),-10+48*sin(a),6,t*3,'#fff',col[0]);
   c.restore();
 }
 c.restore();
}
function shards(c,t,count=8){
 for(let j=0;j<count;j++){
   const u=clamp((t-j*.013)/.84),a=tau*j/count+.34,r=out(u)*(21+28*rand(j+90));
   sprite(c,2,r*cos(a),r*sin(a)*.72+24*u*u-22*bell(u),bell(u)*(8+11*rand(j)),a+5*u);
 }
}
// Em uma partida, o gelo e o escudo permanecem no próprio peão após a conjuração.
export function paintSpell(c,id,t,attached=false,plane="both"){
 if(!spells[id]||t<=0||t>=1)return;
 const col=spells[id],s=fade(t),p=bell(t),pop=s*(1+.16*bell((t-.12)/.33));
 c.save();c.lineJoin=c.lineCap='round';
 if(plane!=='front'){
   ground(c,id,t,true);
   if(id==='shield'||id==='insurance')bulwark(c,t,col);
   if(id==='freeze'&&!attached)sprite(c,0,0,0,58*pop);
 }
 if(plane==='back'){c.restore();return;}
 ground(c,id,t,false);
 switch(id){
  case 'freeze':
   if(!attached)sprite(c,1,0,12,58*pop);
   for(let j=0;j<6;j++){
     const u=clamp((t-j*.047)/.73),d=j%2?1:-1;
     sprite(c,15,d*(30+6*sin(6*u+j)),15-67*out(u),bell(u)*(10+8*rand(j+18)),j+u*2.3);
   }
   local(c,0,footY,1,0,()=>shards(c,t*1.23,5));break;
  case 'portal':break;
  case 'shield':case 'insurance':
   if(!attached||id==='insurance')sprite(c,3,17,12-3*p,32*pop,.23-.19*t);
   if(id==='insurance')coin(c,-26,-14*p,.9*p,t*4);
   star(c,12+17*t,6-3*p,7*bell((t-.26)/.53),t,'white','#ffdc1b');
   break;
  case 'mirror':
   for(let j=0;j<2;j++){
    const a=j*PI+t*4.1,dx=cos(a)*35,dy=sin(a)*29;
    sprite(c,11,dx,dy-6,pop*(26+5*sin(a)),.012*dx);
    star(c,dx-7,dy-14,6*pop,a,'white','#df7fff');
   }
   break;
  case 'duel':case 'invasion': {
   const hit=out((t-.08)/.31),rebound=bell((t-.38)/.25);
   for(const d of [-1,1]){
     const a=d*(.34-1.05*hit+.24*rebound);
     sprite(c,6,d*(42-30*hit+6*rebound),9-40*hit+6*rebound,30*pop,a);
   }
   star(c,0,-45,12*bell((t-.31)/.2),.24,'#fff','#ffd849');
   if(id==='invasion')sprite(c,10,0,-40-15*p,39*pop,-.12);
   break;
  }
  case 'strike':
   for(const d of [-1,1]){
     const u=clamp((t-(d===1?.06:.27))/.54);
     sprite(c,7,d*(-25+46*out(u)),6-21*bell(u),77*bell(u),d*(-.41+1.52*u),d<0);
   }
   star(c,0,-8,11*bell((t-.26)/.39),.38,'#fff','#ffcd08');break;
  case 'boost':case 'dash':
   for(let j=0;j<3;j++)for(const d of [-1,1]){
    const u=clamp((t-.1*j)/.74);
    local(c,d*(24+7*u),26-u*62,.76*bell(u),.04*d,()=>chevron(c,col));
   }
   if(id==='boost')sprite(c,5,19,3-40*p,32*pop,.26-.35*t);
   else sprite(c,14,0,-32*p,32*pop,-1.5);
   break;
  case 'swap':
   for(const d of [-1,1]){
     const a=d*PI/2+out(t)*4;
     local(c,0,0,pop,a,()=>sprite(c,14,0,-32,36,.14));
   }
   break;
  case 'heal':
   for(const k of [-1,1])sprite(c,9,k*(28+4*sin(t*8)),21-55*t,20*s,.14*k);
   sprite(c,8,0,-13-32*out(t),37*pop*(1+.1*sin(16*t)),.09*sin(t*8));
   star(c,-9,-19-32*out(t),5*bell(2*t),.18,'#fff','#ff7699');
   break;
  case 'shelter':
   c.save();c.globalAlpha*=s;arc(c,39,PI,2*PI,8,'#1552b3');arc(c,39,PI,2*PI,4,'#acffff');
   arc(c,33,3.7,4.47,4,'#fff');
   for(let j=0;j<5;j++){
    const a=-2.74+.58*j,u=clamp(t*1.6-j*.12);
    sprite(c,2,45*cos(a),44*sin(a)-17*(1-u),14*bell(u),.31);
   }
   c.restore();sprite(c,3,0,-38,22*pop);break;
  case 'comet':case 'armor':
   sprite(c,10,0,-59+20*out(t*2)-4*p,43*pop,.13*sin(7*t));
   if(id==='armor')sprite(c,3,17,12,32*pop,-.19);
   break;
  case 'extra':case 'fortune':case 'reroll':
   sprite(c,13,0,-10-29*p,39*pop,out(t)*tau-.16);
   if(id==='extra')sprite(c,9,20,-20*p,22*pop,.1);
   if(id==='fortune')coin(c,27,10-37*p,pop,t*8);
   if(id==='reroll')local(c,0,-29,pop,t*tau,()=>sprite(c,14,0,-19,42));
   break;
  case 'reservePawn':
   for(const d of [-1,1])sprite(c,9,d*25,17-36*p,20*pop,d*.13);
   local(c,0,-15-31*p,.92*s,0,()=>chevron(c,col));
   break;
  case 'tax':case 'investment':case 'treasure':
   for(let k=0;k<3;k++){
    const v=clamp((t-k*.1)/.8),angle=v*5+k*tau/3;
    if(id==='tax')coin(c,cos(angle)*(54-36*v),sin(angle)*26-14*bell(v),.89*bell(v),5*v);
    else coin(c,24*(k-1),id==='investment'?12-55*v:6-52*bell(v),bell(v),v*6);
   }
   if(id==='investment')local(c,0,-6-48*t,pop*.67,0,()=>chevron(c,col));
   break;
 }
 if(id!=='freeze'&&id!=='portal')sparkles(c,t,col[0],4);
 c.restore();
}

// Uma jogada só gera efeito depois que as regras aceitam a carta.
export function cardCue(game,cards){
 const motion=game.motion?.serial===game.serial?game.motion:null;
 const cast=motion?.cast;
 if(cast&&Object.hasOwn(spells,cast.id))return {...cast,actor:motion.actor};
 // As salas antigas já informam a carta pública no histórico, mas nem sempre o alvo.
 const entry=game.history.findLast(e=>e.icon==='cards'&&e.id?.startsWith((game.serial-1)+':')&&e.text.includes(' usou '));
 if(!entry)return;
 const card=Object.values(cards).find(c=>entry.text.endsWith(' usou '+c.name+'.'));
 if(!card||!Object.hasOwn(spells,card.id))return;
 const actor=game.players.find(p=>entry.text===p.name+' usou '+card.name+'.');
 if(!actor)return;
 const ev=motion?.events[0];
 const target=ev||game.duel&&{player:game.duel.defender,index:card.id==='invasion'?game.duel.tile:game.duel.di};
 return {id:card.id,actor:actor.id,player:target?.player,index:target?.index??game.fortune?.index};
}
export function spellDuration(cue){
 return cue?spells[cue.id][2]:0;
}
export function animateSpell(layer,game,cue,sprites,delay,duration){
 prepareSpells();
 const {id,actor}=cue,events=game.motion?.serial===game.serial?game.motion.events:[];
 const owner=game.players.find(q=>q.id===actor),board=geometryFor(game);
 if(!owner||!layer.clientWidth||!layer.clientHeight)return;
 if(events.some(e=>['mirror-hit','shield-hit'].includes(e.kind))&&['freeze','swap','strike','duel'].includes(id))return;
 const base=p=>[0,1].map(axis=>board.bases[p.socket].reduce((sum,pt)=>sum+pt[axis],0)/board.bases[p.socket].length);
 const target=game.players.find(p=>p.id===(cue.player??events[0]?.player))||owner;
 const idx=cue.index??events[0]?.index;
 const nodes=[];
 const add=(pt,el,scale=1,off=0,span=1,fit=el?pawnFit(el.parentElement):null)=>
   nodes.push({pt,el,scale,off,span,fit});
 const attach=(q,index,scale=1)=>{
   const el=sprites.get(q.id+':'+index)?.piece.firstElementChild;
   add(positionOf(game,q,index),el,scale);
 };
 if(id==='portal'&&events.length){
   const move=events[0],piece=sprites.get(move.player+':'+move.index);
   if(piece){
     const fit=pawnFit(piece.piece);
     add(piece.previous,null,1,0,.69,fit);add(piece.point,null,1,.31,.69,fit);
   }
 }else if(id==='swap'){
   for(const ev of events.filter(e=>e.kind==='swap'||e.kind==='portal')){
     const p=game.players.find(q=>q.id===ev.player);
     if(p)attach(p,ev.index,.85);
   }
 }else if(id==='armor'||id==='invasion')add(board.route[idx]||base(target));
 else if(id==='shelter'){
   owner.pawns.forEach((p,i)=>{if(p.life!==0)attach(owner,i,.73)});
 }else if(id==='comet')add(base(target));
 else if(Number.isInteger(idx)&&target.pawns[idx])attach(target,idx);
 if(!nodes.length)add(base(owner));
 const canvas=document.createElement('canvas');
 const ratio=Math.min(2.5,devicePixelRatio||1),width=layer.clientWidth,height=layer.clientHeight;
 canvas.className='table-fx spell-fx';canvas.dataset.spell=id;canvas.setAttribute('aria-hidden','true');
 canvas.style.zIndex='2550';canvas.width=width*ratio;canvas.height=height*ratio;
 const floor=canvas.cloneNode();
 floor.className='table-fx spell-ground';floor.style.zIndex='0';
 const rear=floor.getContext('2d');rear.scale(ratio,ratio);
 const c=canvas.getContext('2d');c.scale(ratio,ratio);
 const unit=width*(layer.closest('.star-route')?.000854:.00098);
 const payers=game.players.filter(p=>cue.payers?.includes(p.id)).map(base);
 layer.prepend(floor);layer.append(canvas);
 const start=performance.now()+delay;
 let raf;
 function stop(){cancelAnimationFrame(raf);floor.remove();canvas.remove()}
 function draw(now){
   if(document.hidden||!canvas.isConnected||now>=start+duration)return stop();
   const u=clamp((now-start)/duration);
   c.clearRect(0,0,width,height);rear.clearRect(0,0,width,height);
   const rect=layer.getBoundingClientRect();
   for(const {pt,el,fit,scale,off,span} of nodes){
     const t=(u-off)/span;
     if(t<=0||t>=1)continue;
     let x=pt[0]*width,y=pt[1]*height,k=unit*scale;
     if(fit?.width&&!el){
       k=fit.width/63;
       y+=fit.offset-footY*k;
     }else if(el&&fit.width&&rect.width&&rect.height){
       // O retângulo gira com a peça. Projete o pedestal pela matriz real
       // do salto em vez de usar o limite inferior do retângulo inclinado.
       const box=el.getBoundingClientRect();
       const m=new DOMMatrixReadOnly(getComputedStyle(el.parentElement).transform);
       const dy=(sole-.5)*fit.height;
       k=fit.width/63*scale;
       x=(box.x+.5*box.width-rect.x)*width/rect.width+m.c*dy;
       y=(box.y+.5*box.height-rect.y)*height/rect.height+m.d*dy-footY*k;
     }
     local(rear,x,y,k,0,()=>paintSpell(rear,id,t,true,'back'));
     local(c,x,y,k,0,()=>paintSpell(c,id,t,true,'front'));
   }
   for(const [j,from] of payers.entries()){
     const v=clamp((u-.045*j)/.72),to=nodes[0].pt;
     const x=mix(from[0],to[0],v)*width,y=(mix(from[1],to[1],v)-.075*bell(v))*height;
     coin(c,x,y,1.4*unit*fade(v),v*7);
   }
   raf=requestAnimationFrame(draw);
 }
 raf=requestAnimationFrame(draw);
 return stop;
}

// O catálogo usa o mesmo desenho sobre uma pequena faixa de casas.
export function previewSpell(canvas,id,blue,red){
 const c=canvas.getContext('2d'),W=324,H=152;
 canvas.width=W*2;canvas.height=H*2;c.scale(2,2);
 let start;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mobile=['portal','boost','dash','reservePawn','swap','strike'].includes(id);
 const target=['freeze','duel','comet','strike','invasion'].includes(id);
 function draw(now){
  if(!canvas.isConnected||!canvas.closest('dialog[open]'))return;
  const elapsed=(now-start)%2680;
  const t=reduced?.37:clamp(elapsed/2040),v=clamp((t-.16)/.68);
  c.clearRect(0,0,W,H);c.lineJoin=c.lineCap='round';
  const col=spells[id];
  halo(c,162,84,170,col[1],.68,.72);
  for(let i=0;i<5;i++){
   const x=19+58*i;
   c.beginPath();c.roundRect(x,83,54,49,6);
   c.lineWidth=5;c.strokeStyle='#0b1031';c.stroke();
   c.fillStyle=ramp(c,0,83,0,130,i===2?['#ffff99','#ffb018']:['#fffbee','#ffd8aa']);c.fill();
   c.beginPath();c.roundRect(x+3,85,48,8,3);c.fillStyle='#ffffff79';c.fill();
  }
  c.save();
  if(mobile&&!reduced)c.globalAlpha=clamp((2680-elapsed)/340)*clamp(elapsed/170);
  const y=116,unit=58/63;
  function drawPawn(img,x,base,s=1){
    if(s<=.001)return;
    oval(c,x,y,16*s,4*s,'#23154168');
    c.drawImage(img,x-29*s,base-sole*63*s,58*s,63*s);
  }
  function cast(x,base,at,plane){
    local(c,x,base-footY*unit,unit,0,()=>paintSpell(c,id,at,true,plane));
  }
  if(id==='freeze'||id==='shield'){
    const frozen=id==='freeze',release=clamp((t-.67)/.30);
    const lift=out(t/.25)*(1-out(release)),base=y-3*bell(t/.25);
    cast(162,base,t/.66,'back');
    if(frozen)sprite(c,0,162,base-21*lift,54*lift);
    drawPawn(frozen?red:blue,162,base);
    cast(162,base,t/.66,'front');
    if(frozen){
      const rim=out((t-.065)/.21)*(1-out(release));
      sprite(c,1,162,base-7*rim,54*rim);
      local(c,162,base-9,.92,0,()=>shards(c,release));
    }else{
      const settle=bell((t-.12)/.19),hit=bell((t-.62)/.22);
      sprite(c,3,178-5*hit,base-10-3*settle,30*lift*(1+.13*settle),.14-.37*hit);
      star(c,185,base-16,12*hit,.35,'#fff','#ffb200');
    }
  }else if(id==='portal'){
    const sink=out((v-.14)/.31)-out((v-.53)/.30);
    for(const [x,at] of [[104,t/.69],[220,(t-.31)/.69]]){
      cast(x,y,at,'back');
      if(x===(v<.5?104:220)){
        c.save();c.beginPath();c.rect(x-43,0,86,y+6);c.clip();
        drawPawn(blue,x,y+61*sink,1-.32*sink);
        c.restore();
      }
      cast(x,y,at,'front');
    }
  }else if(id==='swap'){
    const x=104+116*v;
    for(const [piece,cx,py] of [[red,W-x,y],[blue,x,y-30*bell(v)]]){
      cast(cx,py,t,'back');drawPawn(piece,cx,py);cast(cx,py,t,'front');
    }
  }else{
    const x=mobile?(id==='strike'?220-116*v:104+116*v):162;
    const py=y-(mobile?21*Math.abs(sin(v*2*PI)):0);
    cast(x,py,t,'back');drawPawn(target?red:blue,x,py);cast(x,py,t,'front');
  }
  c.restore();
  if(!reduced)requestAnimationFrame(draw);
 }
 prepareSpells().then(()=>{start=performance.now();draw(start)});
}
