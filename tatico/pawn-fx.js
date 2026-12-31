import {newCapture,prepareCaptures,impactBadge,captureScene} from './capture-art.js';
import {leap,sole,pawnFit} from './rivals-vfx.js';
import {illustrated,prepareIllustrations,paintTrail,paintBadge} from './illustrated-fx.js';
// Animação vetorial em coordenadas do tabuleiro. O catálogo usa os mesmos desenhos.
import {items} from './cosmetics.js';

const ink='#1a113c',white='#fffef6',tau=Math.PI*2;
const {sin,cos,PI}=Math;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-(1-clamp(x))**3;
const mix=(a,b,t)=>a+(b-a)*t;
import {solar,prepareSun,badgeSelected} from './selecionados.js';
const orbits=theme=>['shuriken','sakura'].includes(theme);
const palettes={
 hammer:['#8cfaff','#192f97'],classic:['#fff58f','#ed5126'],
 shark:['#49f3ff','#173cba','#018cff','#edfffc'],
 spring:['#ffcb46','#a60e31','#fb433d','#fff7af'],
 magic:['#fd9af5','#50188c','#c329f5','#ffebf6'],
 phoenix:['#ffb825','#a80d32','#ff5004','#fff0ab'],
 wisp:['#72faff','#0643c3','#00c8ff','#e5ffff'],
 shuriken:['#fb707c','#91214c','#ff225c','#fff5b1'],
 ravens:['#bb7dff','#31146e','#8949ea','#bfd8ff'],
 ninja:['#b373ff','#39209a','#b343ff','#f2cbff'],
 sakura:['#ffafd7','#af2078','#f947a3','#ffe0ea'],
};
export function fxColor(id){
 const p=palettes[items[id].theme];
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
const curve=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function ring(c,t,color,w=5){
 const f=ease(t);
 oval(c,0,2,52*f,16*f,null,color,w*(1-f)+.3);
}
function lunarCut(c,t){
 const [,,main,lit]=palettes.ninja;
 const z=clamp(t*14)*clamp((1-t)*3.8),f=ease(t);
 c.save();c.globalAlpha*=z;
 glow(c,0,-5,54,main,.94);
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
 for(const d of [1,-1]){
  const q=clamp((t-(d<0?.115:0))*1.42);
  if(!q)continue;
  const lo=clamp((q-.38)*1.7),hi=ease(q*2.65);
  const p=curve(26,v=>{const u=mix(lo,hi,v);return [(u-.5)*100,d*(37-83*u+8*sin(u*PI))-5]});
  for(const [col,width] of [[ink,11],[main,9],['#ff9eff',6],[white,3.1]])band(c,p,u=>width*sin(PI*u)**.75*(1-.45*q),col);
 }
 if(t>.12&&t<.62){
  c.save();c.globalAlpha*=sin(PI*(t-.12)/.5);
  moon(c,0,-4,72+18*t,.05);c.restore();
 }
 shine(c,-1,-3,12*sin(PI*clamp(t*1.5)),white,.4);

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
 orbit(c,x,y,r,w,()=>c.drawImage(source,-.5,-sole*400/368,1,400/368),w*s);
}
// Apenas o Corte lunar usa a coleção compartilhada anterior.
let atlas,artReady;
function loadArt(){
 if(!artReady){
  atlas=new Image();
  atlas.src='./assets/efeitos/rivals146.webp';
  artReady=atlas.decode().then(()=>true,()=>false);
 }
 return artReady;
}
function moon(c,x,y,size,rotation=0){
 if(!atlas?.complete||!atlas.naturalWidth)return;
 const w=293,h=271,scale=size/w;
 c.save();c.translate(x,y);c.rotate(rotation);
 c.drawImage(atlas,628,640,w,h,-size/2,-h*scale/2,size,h*scale);
 c.restore();
}
function poster(c,it,source){
 if(it.theme==='classic')return badgeSelected(c,'classic');
 if(newCapture(it.theme)){impactBadge(c,it.theme);return;}
 const painted=illustrated(it.theme);
 if(!painted&&!atlas?.naturalWidth){orbit(c,80,57,0,.96,()=>lunarCut(c,.365));return;}
 glow(c,80,48,66,'#fff4a9',.48);
 for(let j=0;j<12;j++){
   const a=j*2.4,dist=38+(j*13)%22;
   const x=80+dist*1.12*cos(a),y=48+dist*.75*sin(a);
   if(j%3===0)shine(c,x,y,3+j%4,white,.2);
   else oval(c,x,y,1+j%2*.4,1+j%2*.4,'#ffffffb0');
 }
 c.save();c.shadowOffsetY=3.5;c.shadowColor='#1006339c';c.shadowBlur=1;
 if(painted){if(!paintBadge(c,it.theme))actor(c,source,80,78,65);}
 else moon(c,80,47,91);
 c.restore();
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
 const selected=['hammer','spring'].includes(theme);
 orbit(c,246.5,98,0,selected?.73:.83,()=>captureScene(c,theme,t,rival,-194,0,false));
 actor(c,source,x,109-33*pose.height,53*pose.scale*(2-pose.stretch),pose.tilt,pose.stretch/(2-pose.stretch));
 c.restore();
}
function scene(c,it,source,rival,ms,foreground){
 if(newCapture(it.theme))return capturePreview(c,it.theme,source,rival,ms);
 const strike=it.category==='captures',when=ms-200,step=420;
 const u=clamp(when/(step*3)),phase=clamp((when%step)/(step*.73));
 const pathAt=time=>{
   if(!strike){
     const j=clamp(time/(step*3))*3,k=Math.min(Math.floor(j),2),f=leap(it.theme,j-k,.73);
     return [45.5+67*(k+f.advance),110-34*f.height];
   }
   const j=Math.floor(time/step),a=clamp((time%step)/(step*.73));
   return [45.5+67*clamp((j+a)/3)*3,110-34*4*a*(1-a)];
 };
 const [x,y]=pathAt(when),k=(when-step*(2+.73))/800;
 if(!strike){c.save();c.translate(16,7);c.scale(.89,.89);}
 lane(c);
 oval(c,x,111,18-(110-y)*.2,5,'#10245466');
 if(strike&&k<0){oval(c,247,111,17,5,'#10165277');actor(c,rival,247,110,49);}
 if(!strike){
   const ground=[.73,1.73,2.73].map(n=>n*step);
   // A vitrine tem menos espaço vertical que a mesa. Mantenha as asas inteiras.
   const scale=.69;
   c.save();c.scale(scale,scale);
   if(foreground){
     foreground.resetTransform();
     foreground.clearRect(0,0,c.canvas.width,c.canvas.height);
     foreground.setTransform(c.getTransform());
   }
   paintTrail(c,it.theme,ms=>pathAt(ms).map(v=>v/scale),when,ground.at(-1),ground,foreground);
   c.restore();
 }
 if(strike&&k>=0&&k<1){
   const f=ease(k);
   c.save();c.globalAlpha=clamp(1.5-1.8*k);
   actor(c,rival,246-164*f,111-83*4*k*(1-k),49*(1-.48*k),k*tau);
   c.restore();
 }
 if(!strike){
   const f=leap(it.theme,(u*3)%1,.73);
   actor(c,source,x,y,53*f.scale*(2-f.stretch),f.tilt,f.stretch/(2-f.stretch));
 }else actor(c,source,x,y,53,.13*sin(phase*PI),1-(when>0&&u<1&&phase===1?.075:0));
 if(strike&&k>=0&&k<1){
   if(it.theme==='classic')orbit(c,246,98,0,.78,()=>solar(c,k));
   else orbit(c,246,91,0,1.19,()=>lunarCut(c,k));
 }
 if(!strike)c.restore();
 if(foreground){
   c.save();c.resetTransform();c.drawImage(foreground.canvas,0,0);c.restore();
 }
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
  const foreground=detail&&orbits(it.theme)?target.cloneNode().getContext('2d'):undefined;
  c.scale(ratio,ratio);c.lineCap='round';c.lineJoin='round';
  const draw=t=>{
   c.clearRect(0,0,w,h);
   if(detail)scene(c,it,source,rival,t,foreground);
   else poster(c,it,source);
  };
  const still=()=>draw(it.category==='captures'?1630:815);
  if(source)source.onArtwork=still;
  if(rival)rival.onArtwork=still;
  if(it.theme==='classic')prepareSun().then(()=>{if(sheet.isConnected)still()});
  else if(newCapture(it.theme))prepareCaptures(it.theme).then(()=>{if(sheet.isConnected)still()});
  else if(illustrated(it.theme))prepareIllustrations(it.theme).then(()=>{if(sheet.isConnected)still();});
  else if(!atlas?.naturalWidth)loadArt().then(()=>{if(sheet.isConnected)still();});
  still();
  if(!detail)continue;
  let raf=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  sheet.play=manual=>{
   cancelAnimationFrame(raf);
   const start=performance.now();
   const frame=now=>{
    if(!sheet.isConnected||!sheet.closest('dialog[open][data-panel=shop], [data-gallery]'))return;
    if(!manual&&reduce.matches){still();return;}
    const elapsed=now-start,cycle=it.category==='captures'?2800:2110;
    if(manual&&elapsed>=cycle){still();return;}
    draw(elapsed%cycle);
    raf=requestAnimationFrame(frame);
   };
   raf=requestAnimationFrame(frame);
  };
  if(!reduce.matches&&!sheet.closest('[data-gallery]'))sheet.play(false);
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
 const groups=new Map(),hits=pulses.filter(p=>newCapture(p.impact)||p.impact==='ninja');
 for(const hop of landings){
  if(!illustrated(hop.theme))continue;
  if(!groups.has(hop.piece))groups.set(hop.piece,[]);
  groups.get(hop.piece).push(hop);
 }
 if(!hits.length&&!groups.size)return;
 const baseScale=width*(layer.closest('.star-route') ? .000854 : .00094);
 const routes=new Map();
 for(const [piece,steps] of groups){
   const route=trailRoute(steps);
   // O desenho mede cerca de 63 unidades, inclusive nos tabuleiros menores.
   const fit=pawnFit(piece);
   route.scale=fit.width?fit.width/63:baseScale;
   route.hinge=fit.hinge/route.scale;
   route.foot=fit.offset/route.scale;
   routes.set(piece,route);
 }
 const captures=new Map();
 for(const hit of hits){
   if(!hit.victim)continue;
   const piece=hit.victim.parentElement,fit=pawnFit(piece);
   const homeSize=piece.dataset.position==='-1'?1.13:1;
   const scale=fit.width?fit.width/(homeSize*63):baseScale;
   const offset=fit.offset/homeSize;
   captures.set(hit,{scale,offset,homeSize});
 }
 for(const theme of new Set(landings.map(h=>h.theme).filter(illustrated)))prepareIllustrations(theme);
 if(hits.some(h=>h.impact==='ninja'))loadArt();
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 canvas.className='table-fx';
 const ratio=Math.min(2,devicePixelRatio||1);
 canvas.width=width*ratio;canvas.height=height*ratio;
 const c=canvas.getContext('2d');
 c.scale(ratio,ratio);c.lineCap='round';c.lineJoin='round';
 layer.append(canvas);
 // Separe os impactos em primeiro plano das asas e rastros atrás da peça.
 const front=hits.length||landings.some(h=>orbits(h.theme))?canvas.cloneNode():null;
 const fg=front?.getContext('2d');
 if(front){
   front.classList.add(hits.length?'capture-fx':'orbit-fx');
   front.style.zIndex='2650';fg.scale(ratio,ratio);fg.lineCap=fg.lineJoin='round';layer.append(front);
 }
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
   const {hops,lands,scale,hinge,foot}=routes.get(piece);
   const sample=ms=>{
     const stamp=ms+first.takeoff;
     let current=hops[0];
     for(const h of hops){if(h.hop.takeoff>stamp)break;current=h;}
     const {hop,from,to}=current;
     const f=leap(first.theme,clamp((stamp-hop.takeoff)/hop.interval));
     const x=mix(hop.from[0],hop.point[0],f.advance)*width;
     const y=mix(hop.from[1],hop.point[1],f.advance)*height-hop.lift*rise*f.height;
     // O botão gira em torno do próprio centro e o pedestal fica abaixo dele.
     const tilt=(Math.sign(hop.point[0]-hop.from[0])||1)*f.tilt;
     const radius=(hinge+foot)*f.scale*f.stretch;
     return [x/scale-radius*sin(tilt),y/scale+radius*cos(tilt)-hinge,mix(from,to,f.advance)];
   };
   c.save();c.scale(scale,scale);
   c.globalAlpha=clamp((duration-time)/Math.min(110,last.interval*.32));
   if(fg){fg.save();fg.scale(scale,scale);}
   paintTrail(c,first.theme,sample,time-first.takeoff,last.at-first.takeoff,lands,fg??c);
   fg?.restore();c.restore();
  }
  for(const pulse of hits){
   const t=(time-pulse.at)/pulse.ms;
   if(newCapture(pulse.impact)){
     if(time<pulse.start||t>=1)continue;
     const [x,y]=pulse.point,[bx,by]=pulse.end;
     const {scale,offset,homeSize}=captures.get(pulse);
     orbit(fg,x*width,y*height+offset-15*scale,0,scale,()=>captureScene(fg,pulse.impact,t,pulse.victim,
       (bx-x)*width/scale,((by-y)*height+offset*(homeSize-1))/scale,!pulse.eliminated,homeSize));
     continue;
   }
   if(t<0||t>=1)continue;
   const [x,y]=pulse.point;
   orbit(fg,x*width,y*height,0,baseScale*1.55,()=>lunarCut(fg,t));
  }
  raf=requestAnimationFrame(tick);
 };
 raf=requestAnimationFrame(tick);
 return stop;
}
