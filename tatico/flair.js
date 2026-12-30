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
import {wake,hunt,bullseyeTime,exchange,royalTile,umbrella,policy} from './spell-art.js';
import {geometryFor,maxProgress,positionOf} from './game.js';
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
// Altura da silhueta no eixo central, em unidades da arte de 63 px.
const headY=skin=>({'default-pawn':-27,crystal:-27,astronaut:-32,crowned:-35,
 football:-29,knight:-32,ninja:-32,pirate:-36,'robot-pawn':-29,'shield-knight':-33,wizard:-32})[skin]??-27;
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
function iceCrystals(c,t){
 for(const d of [-1,1])for(let j=0;j<3;j++){
   const u=clamp((t-j*.055-(d===1?.035:0))/.8);
   const lift=out(u/.54),v=bell(u),s=(1.1-j*.2)*v;
   const x=d*(12+10*lift+j*5),y=3-j*3;
   local(c,x,y,s,d*(.13+.32*j+u*.34),()=>{
       const h=21+15*lift-j*6;
       c.beginPath();c.moveTo(-6,0);c.lineTo(-8,-h*.6);c.lineTo(1,-h);
       c.lineTo(8,-h*.64);c.lineTo(6,0);c.closePath();
       c.lineWidth=3;c.strokeStyle='#072573';c.stroke();
       c.fillStyle=ramp(c,0,-h,0,0,['#f9ffff','#5cffff','#108aff','#1835c9']);c.fill();
       c.beginPath();c.moveTo(1,-h);c.lineTo(-8,-h*.6);c.lineTo(-1,-h*.69);c.lineTo(6,0);
       c.fillStyle='#efffff';c.fill();
       c.beginPath();c.moveTo(-1,-h*.69);c.lineTo(7,-h*.64);c.lineTo(6,0);c.fillStyle='#1166df';c.fill();
       star(c,1,-h,5*v,u,'#fff','#83eaff');
   });
 }
}
function ground(c,id,t,back){
 const [light,dark]=spells[id],s=fade(t),r=(id==='swap'?25:32)+5*bell(t);
 c.save();c.translate(0,footY);c.globalAlpha*=s;
 if(back){
   halo(c,0,0,r*1.57,dark,.65,.37);
   if(id==='freeze')iceCrystals(c,t);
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
function shards(c,t,count=8){
 for(let j=0;j<count;j++){
   const u=clamp((t-j*.013)/.84),a=tau*j/count+.34,r=out(u)*(21+28*rand(j+90));
   sprite(c,2,r*cos(a),r*sin(a)*.72+24*u*u-22*bell(u),bell(u)*(8+11*rand(j)),a+5*u);
 }
}
// Em uma partida, o gelo e o escudo permanecem no próprio peão após a conjuração.
export function paintSpell(c,id,t,attached=false,plane="both",top=-27,origin){
 if(!spells[id]||t<=0||t>=1)return;
 const col=spells[id],s=fade(t),p=bell(t),pop=s*(1+.16*bell((t-.12)/.33));
 c.save();c.lineJoin=c.lineCap='round';
 if(plane!=='front'){
   ground(c,id,t,true);
   if(id==='shelter')umbrella(c,t,top,true);
   if(id==='boost'||id==='swap'){
     const pulse=bell((t-.64)/.29);
     halo(c,0,footY,48,col[0],pulse*.85,.44);
   }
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
  case 'shield':
   if(!attached)sprite(c,3,17,12,32*pop,.16);
   star(c,8+22*out((t-.17)/.48),7+9*t,8*bell((t-.17)/.47),t,'white','#ffdc1b');
   break;
  case 'insurance':policy(c,t,coin);break;
  case 'mirror':
   for(let j=0;j<2;j++){
    const a=j*PI+t*4.1,dx=cos(a)*35,dy=sin(a)*29;
    sprite(c,11,dx,dy-6,pop*(26+5*sin(a)),.012*dx);
    star(c,dx-7,dy-14,6*pop,a,'white','#df7fff');
   }
   break;
  case 'duel': {
   const hit=out((t-.08)/.31),rebound=bell((t-.38)/.25);
   for(const d of [-1,1]){
     const a=d*(.34-1.05*hit+.24*rebound);
     sprite(c,6,d*(42-30*hit+6*rebound),9-40*hit+6*rebound,30*pop,a);
   }
   star(c,0,-45,12*bell((t-.31)/.2),.24,'#fff','#ffd849');
   break;
  }
  case 'strike':{
   const x=12;
   local(c,x,16,1,0,()=>hunt(c,t,origin&&[origin[0]-x,origin[1]-16]));
   break;
  }
  case 'boost':case 'swap': {
   const v=clamp((t-(id==='boost'?.65:.76))/.24);
   for(const d of [-1,1]){
     const x=d*(16+22*out(v)),y=footY-16*bell(v);
     star(c,x,y,8*bell(v),t,'#fff',col[0]);
   }
   break;
  }
  case 'dash':
   for(let j=0;j<3;j++)for(const d of [-1,1]){
    const u=clamp((t-.1*j)/.74);
    local(c,d*(24+7*u),26-u*62,.76*bell(u),.04*d,()=>chevron(c,col));
   }
   sprite(c,14,0,-32*p,32*pop,-1.5);
   break;
  case 'heal':
   for(const k of [-1,1])sprite(c,9,k*(28+4*sin(t*8)),21-55*t,20*s,.14*k);
   sprite(c,8,0,-13-32*out(t),37*pop*(1+.1*sin(16*t)),.09*sin(t*8));
   star(c,-9,-19-32*out(t),5*bell(2*t),.18,'#fff','#ff7699');
   break;
  case 'shelter':umbrella(c,t,top,false);break;
  case 'comet':{
   const drop=out(t/.37),bounce=bell((t-.31)/.21);
   const k=out(t/.14)*(1-out((t-.79)/.21)),size=(38-3*bounce)*k;
   const y=top+9-size*.44-18*(1-drop)+3*bounce;
   sprite(c,10,0,y,size,-.38*(1-drop)+.06*bounce);
   star(c,10,y-7,6*bell((t-.41)/.32),t,'#fff','#ffe331');
   break;
  }
  case 'armor':case 'invasion':royalTile(c,t,id==='invasion',sprite);break;
  case 'extra':case 'fortune':case 'reroll':
   sprite(c,13,0,-10-29*p,39*pop,out(t)*tau-.16);
   if(id==='extra')sprite(c,9,20,-20*p,22*pop,.1);
   if(id==='fortune')coin(c,27,10-37*p,pop,t*8);
   if(id==='reroll')local(c,0,-29,pop,t*tau,()=>sprite(c,14,0,-19,42));
   break;
  case 'reservePawn': {
   const v=out((t-.18)/.47);
   sprite(c,9,29,7-40*v,29*s*(1+.17*bell((t-.49)/.29)),.19*(1-v));
   star(c,29,-41,5*bell((t-.48)/.38),.1,'#fff','#38ed21');
   break;
  }
  case 'tax':{
   // Cada moeda que entra já saiu da base de um único pagador.
   const v=clamp((t-.57)/.43);
   halo(c,0,footY,42,'#ffcc00',.84*bell(v),.45);
   star(c,0,footY-3,14*bell(v),.17,'#fff','#ff9510');
   break;
  }
  case 'investment':case 'treasure':
   for(let k=0;k<3;k++){
    const v=clamp((t-k*.1)/.8);
    coin(c,24*(k-1),id==='investment'?12-55*v:6-52*bell(v),bell(v),v*6);
   }
   if(id==='investment')local(c,0,-6-48*t,pop*.67,0,()=>chevron(c,col));
   break;
 }
 if(!['freeze','portal','strike','shelter','boost','swap'].includes(id))sparkles(c,t,col[0],4);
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
   nodes.push({pt,el,scale,off,span,fit,trail:[]});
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
     if(p)attach(p,ev.index);
   }
 }else if(id==='armor'||id==='invasion')add(board.route[idx]||base(target));
 else if(id==='shelter'){
   owner.pawns.forEach((p,i)=>{if(p.life!==0)attach(owner,i)});
 }else if(id==='comet'){
   // A ordem pertence ao rival. O dado ainda decidirá quais peças poderão jogar.
   const options=target.pawns.map((p,i)=>({p,i})).filter(({p})=>
     !p.frozen&&p.life!==0&&(game.mode==='king'||p.pos!==maxProgress(game)))
     .sort((a,b)=>(a.p.pos<0?Infinity:a.p.pos)-(b.p.pos<0?Infinity:b.p.pos));
   attach(target,idx??options[0]?.i??0);
 }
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
 const shot=id==='strike'&&events.find(e=>e.player===actor&&e.kind==='step');
 const launcher=shot&&sprites.get(actor+':'+shot.index)?.previous;
 const start=performance.now()+delay;
 let raf;
 function stop(){cancelAnimationFrame(raf);floor.remove();canvas.remove()}
 function draw(now){
   if(document.hidden||!canvas.isConnected||now>=start+duration)return stop();
   const u=clamp((now-start)/duration);
   c.clearRect(0,0,width,height);rear.clearRect(0,0,width,height);
   const rect=layer.getBoundingClientRect();
   for(const {pt,el,fit,scale,off,span,trail} of nodes){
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
     // Descarte o reposicionamento inicial do DOM antes do arranque.
     if((id==='boost'||id==='swap')&&t>=.13){
       trail.unshift([x,y+8*k,now]);
       while(trail.length>1&&now-trail.at(-1)[2]>(id==='boost'?172:148))trail.pop();
       wake(rear,trail,k,t,id==='boost',el?.parentElement.dataset.team);
       if(id==='boost'&&el&&trail.length>2&&t>.2&&t<.72){
         for(const ms of [93,51]){
           const ghost=trail.find(p=>now-p[2]>=ms);
           if(!ghost||Math.hypot(ghost[0]-x,ghost[1]-y-8*k)<18*k)continue;
           rear.save();rear.globalAlpha=ms===93?.14:.26;
           rear.drawImage(el,ghost[0]-31.5*k,ghost[1]+14*k-sole*fit.height,63*k,fit.height);
           rear.restore();
         }
       }
     }
     const top=headY(el?.parentElement.dataset.skin);
     const origin=launcher?[(launcher[0]*width-x)/k,(launcher[1]*height-y)/k]:undefined;
     local(rear,x,y,k,0,()=>paintSpell(rear,id,t,true,'back',top,origin));
     local(c,x,y,k,0,()=>paintSpell(c,id,t,true,'front',top,origin));
   }
   if(id==='tax')collect(c,payers.map(([x,y])=>[x*width,y*height]),
     [nodes[0].pt[0]*width,nodes[0].pt[1]*height+footY*unit],unit,u);
   raf=requestAnimationFrame(draw);
 }
 raf=requestAnimationFrame(draw);
 return stop;
}

function collect(c,from,[x,y],unit,t){
 for(const [i,[a,b]] of from.entries()){
   const v=clamp((t-.045*i)/.72),p=v*v*(3-2*v);
   const px=mix(a,x,p),py=mix(b,y,p)-unit*52*bell(v);
   halo(c,px,py,23*unit,'#ffab00',.76*fade(v));
   coin(c,px,py,1.12*unit*fade(v),v*6);
   star(c,px-9*unit,py-7*unit,4*unit*bell(v),v,'#fff','#ffcd01');
 }
}

// O catálogo usa o mesmo desenho sobre uma pequena faixa de casas.
export function previewSpell(canvas,id,blue,red,skin){
 const c=canvas.getContext('2d'),W=324,H=152;
 canvas.width=W*2;canvas.height=H*2;c.scale(2,2);
 let start;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mobile=['portal','boost','dash','reservePawn','swap','strike'].includes(id);
 const target=['freeze','duel','comet'].includes(id);
 function draw(now){
  if(!canvas.isConnected||!canvas.closest('dialog[open]'))return;
  const elapsed=(now-start)%2680;
  const t=reduced?.37:clamp(elapsed/(id==='boost'?1250:2040)),v=clamp((t-.16)/.68);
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
  function drawPawn(img,x,base,s=1,a=0,stretch=1){
    if(s<=.001)return;
    oval(c,x,y,16*s,4*s,'#23154168');
    c.save();c.translate(x,base);c.rotate(a);c.scale(s*(2-stretch),s*stretch);
    c.drawImage(img,-29,-sole*63,58,63);c.restore();
  }
  function cast(x,base,at,plane,origin){
    const top=headY(target?null:skin);
    local(c,x,base-footY*unit,unit,0,()=>paintSpell(c,id,at,true,plane,top,origin));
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
  }else if(id==='boost'||id==='swap'){
    const fast=id==='boost',u=clamp((t-.16)/.51);
    const run=q=>[46+232*clamp((q-.16)/.51),y-5*bell((q-.16)/.51)];
    const paths=fast?[[blue,run]]:[
      [red,q=>exchange([220,108],[104,108],q,27)],
      [blue,q=>exchange([104,108],[220,108],q,27)]
    ];
    for(const [img,path] of paths){
      const [x,b]=path(t);
      const points=Array.from({length:16},(_,j)=>{
        const [px,py]=path(t-j*(fast?.018:.011));
        return [px,py-13];
      });
      cast(x,b,t,'back');
      wake(c,points,unit,t,fast,img===red?'red':'blue');
      if(fast&&u>0&&u<1)for(const j of [7,4]){
        c.save();c.globalAlpha*=.26*bell(u);drawPawn(img,...path(t-.015*j),.96,.39,.92);c.restore();
      }
    }
    for(const [img,path] of paths){
      const [x,b]=path(t),brake=bell((t-.67)/.18);
      const a=fast?.45*bell(u)**.6-.14*brake:(img===red?-.21:.21)*bell(v);
      drawPawn(img,x,b,1,a,fast?1-.22*bell(t/.21)-.1*bell(u)-.15*brake:1);
      cast(x,b,t,'front');
    }
  }else if(id==='strike'){
    const r=clamp((t-bullseyeTime)/.32),l=clamp((t-.7)/.24);
    const rx=278-116*out(r),ry=y-22*bell(r),lx=46+58*out(l);
    cast(rx,ry,t,'back');drawPawn(blue,lx,y-16*bell(l),1,.14*bell(l));
    drawPawn(red,rx,ry,1,-.36*bell(r));
    cast(rx,ry,t,'front',[(lx-rx)/unit,(y-ry)/unit-8]);
  }else if(id==='reservePawn'){
    const h=clamp((t-.12)/.56),x=46+116*(h*h*(3-2*h)),py=y-37*bell(h);
    cast(x,py,t,'back');drawPawn(blue,x,py,1,.17*sin(h*tau),1-.15*bell((t-.64)/.16));cast(x,py,t,'front');
  }else if(id==='armor'||id==='invasion'){
    // A disputa acontece na casa, sem deslocar peões.
    oval(c,162,y,20,5,'#23154168');
    const rest=1-out(t/.19)+out((t-.82)/.18);
    sprite(c,10,162,y-11,31*rest);
    cast(162,y,t,'both');
  }else if(id==='tax'||id==='insurance'){
    const x=162;
    cast(x,y,t,'back');drawPawn(blue,x,y);
    if(id==='insurance')local(c,x+22,y-11,.68,0,()=>policy(c,t,coin));
    else cast(x,y,t,'front');
    if(id==='tax')collect(c,[[46,105],[278,105],[134,32]],[162,y],unit,t);
  }else{
    const x=mobile?104+116*v:162;
    const py=y-(mobile?21*Math.abs(sin(v*2*PI)):0);
    cast(x,py,t,'back');drawPawn(target?red:blue,x,py);cast(x,py,t,'front');
  }
  c.restore();
  if(!reduced)requestAnimationFrame(draw);
 }
 prepareSpells().then(()=>{start=performance.now();draw(start)});
}
