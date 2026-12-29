// O relógio é o da jogada. Coordenadas em unidades de 1/64 de casa.
// Cada emissão tem um tempo de vida próprio. Amostrar por tempo, sem acumular
// partículas entre quadros, mantém o mesmo resultado a 30 ou 120 Hz e ao rebobinar.
const {PI,cos,sin}=Math,turn=PI*2;
const clamp=x=>Math.min(1,Math.max(x,0));
const out=x=>1-(1-clamp(x))**3;
const mix=(a,b,v)=>a+(b-a)*v;
function rand(i){
  let n=Math.imul(i+97,0x45d9f3b);
  n=Math.imul(n^(n>>>16),0x45d9f3b);
  return ((n^(n>>>16))>>>0)/4294967296;
}
function ink(c,fill,line,w=1.6){
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke();}
  if(fill){c.fillStyle=fill;c.fill();}
}
function oval(c,x,y,rx,ry,fill,line,w=1.6){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,turn);ink(c,fill,line,w);
}
function halo(c,x,y,r,tone,strength,scale=1){
  c.save();c.globalAlpha*=strength;c.translate(x,y);c.scale(1,scale);
  const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,tone+'ff');g.addColorStop(.4,tone+'94');g.addColorStop(1,tone+'00');
  c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
}
function star(c,x,y,s,angle,col,outline){
  if(s<.15)return;
  c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);
  c.beginPath();c.moveTo(0,-1.32);c.quadraticCurveTo(.14,-.15,.91,0);
  c.quadraticCurveTo(.11,.12,0,1.32);c.quadraticCurveTo(-.14,.14,-.91,0);
  c.quadraticCurveTo(-.12,-.14,0,-1.32);ink(c,col,outline,.36);c.restore();
}
// O pedestal das 11 artes tem o centro na linha 357 de 400.
// Na mesa, o eixo do botão e o centro da imagem têm alturas diferentes.
export const sole=357/400;
export function pawnFit(piece){
  const art=piece.firstElementChild,style=getComputedStyle(art);
  const width=parseFloat(style.width)||art.offsetWidth;
  const height=parseFloat(style.height)||width*400/368;
  const pivot=parseFloat(style.getPropertyValue('--art-pivot'))||.51;
  const axis=parseFloat(style.getPropertyValue('--axis'))/100||.64;
  const hinge=(axis-.5)*parseFloat(getComputedStyle(piece).height);
  return {width,height,hinge,offset:height*(sole-pivot)};
}
// Unidades normalizadas do salto. A saída, o voo e o amortecimento
// compartilham o mesmo relógio do dado e terminam no mesmo instante.
export function leap(theme,u,air=.68){
  const q=clamp(u/air),p=clamp((u-air)/(1-air)),arch=4*q*(1-q);
  const dash=['shuriken','sakura','ravens'].includes(theme),sweep=q*q*(3-2*q);
  const advance=mix(q,sweep,dash?.80:.24);
  const spring=sin(PI*p),squash=Math.exp(-p*4)*cos(p*6.4)*(1-p);
  const height=arch*(dash?.65:1.04)+.066*spring;
  const tilt=(dash?.36:.23)*sin(PI*q)*(1.55-1.38*q)-.13*spring;
  const stretch=1+(dash?.085:.092)*sin(q*turn)*sin(q*PI)-.16*q**8*squash;
  return {advance,height,tilt,stretch,scale:1+.095*arch+.048*spring};
}
function ramp(c,x,y,a,b,colors){
  const g=c.createLinearGradient(x,y,a,b);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
}
export {halo,star,clamp,mix,rand,out,oval,ramp};
