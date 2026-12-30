// Acervo de prévias do Ludo Rivals. Reprodução isolada da partida.
// O relógio é o da jogada. Coordenadas em unidades de 1/64 de casa.
// Cada emissão tem um tempo de vida próprio. Amostrar por tempo, sem acumular
// partículas entre quadros, mantém o mesmo resultado a 30 ou 120 Hz e ao rebobinar.
const {PI,cos,sin,hypot}=Math,turn=PI*2;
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
function poly(c,pts,col,border,w){
  c.beginPath();c.moveTo(...pts[0]);
  for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
  c.closePath();ink(c,col,border,w);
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
function stroke(c,pts,w,col){
  c.beginPath();c.moveTo(...pts[0]);
  for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
  c.lineWidth=w;c.strokeStyle=col;c.stroke();
}
function puffRing(c,x,y,t,inner,outer){
  if(t<0||t>=1)return;
  c.save();c.translate(x,y);c.scale(1,.34);c.globalAlpha*=(1-t)**.7;
  const r=9+out(t)*30;
  for(let k=0;k<3;k++){
    const a=k*turn/3+t*1.6;
    c.beginPath();c.arc(0,0,r,a,a+1.67);ink(c,null,outer,9*(1-t)+1);
    ink(c,null,inner,4*(1-t)+.8);
  }
  c.restore();
}

// Unidades normalizadas do salto. A saída, o voo e o amortecimento
// compartilham o mesmo relógio do dado e terminam no mesmo instante.
export function leap(theme,u,air=.68){
  const q=clamp(u/air),p=clamp((u-air)/(1-air)),arch=4*q*(1-q);
  const dash=theme==='ninja',sweep=q*q*(3-2*q);
  const advance=mix(q,sweep,dash?.80:.24);
  const spring=sin(PI*p),squash=Math.exp(-p*4)*cos(p*6.4)*(1-p);
  const height=arch*(dash?.65:1.04)+.066*spring;
  const tilt=(dash?.36:.23)*sin(PI*q)*(1.55-1.38*q)-.13*spring;
  const stretch=1+(dash?.085:.092)*sin(q*turn)*sin(q*PI)-.16*q**8*squash;
  return {advance,height,tilt,stretch,scale:1+.095*arch+.048*spring};
}
// O rastro nasce da trajetória recente. Cada fileira de vértices mantém
// uma idade diferente para a ponta se mover mesmo com o peão no chão.
function strip(c,pts,fill,line,w){
  if(pts.length<3)return;
  c.beginPath();c.moveTo(...pts[0]);
  for(let i=1;i<pts.length-1;i++){
    const [x,y]=pts[i],[a,b]=pts[i+1];
    c.quadraticCurveTo(x,y,(x+a)/2,(y+b)/2);
  }
  c.lineTo(...pts.at(-1));c.closePath();ink(c,fill,line,w);
}
function ramp(c,x,y,a,b,colors){
  const g=c.createLinearGradient(x,y,a,b);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
}
function ribbon(c,line,width,fill,border,strokeWidth=1.8){
  const left=[],right=[];
  let nx=0,ny=1;
  for(let i=0;i<line.length;i++){
    const [x,y]=line[i],a=line[Math.max(i-2,0)],b=line[Math.min(i+2,line.length-1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy);
    if(d>.005){nx=-dy/d;ny=dx/d;}
    const r=width(i/(line.length-1));
    left.push([x+nx*r,y+ny*r]);right.push([x-nx*r,y-ny*r]);
  }
  strip(c,left.concat(right.reverse()),fill,border,strokeWidth);
}
// Chama livre. A ponta sobe, enrola e se divide com o vento.
function flare(c,x,y,w,h,bend,swirl,heat){
  if(w<.45||h<.6)return;
  c.save();c.translate(x,y);
  const tip=bend*w;
  c.beginPath();c.moveTo(.16*w,0);
  c.bezierCurveTo(-1.53*w,-h*.04,-w,-h*.45,-.27*w,-h*.67);
  c.quadraticCurveTo(-.38*w,-h*.5,-.15*w,-h*.47);
  c.bezierCurveTo(w*swirl,-h*.68,tip-w*.48,-h*.77,tip,-h);
  c.bezierCurveTo(tip+w*.02,-h*.76,w*1.5,-h*.57,.68*w,-h*.34);
  c.quadraticCurveTo(.85*w,-h*.33,w,-h*.50);
  c.bezierCurveTo(1.25*w,-h*.18,.8*w,0,.16*w,0);
  ink(c,ramp(c,0,0,0,-h,heat?['#fffefd','#fffa51','#ff9904']:['#ffef1e','#ff8204','#ff3208']),'#bd2420',Math.min(2.3,w*.23));
  c.beginPath();c.moveTo(.12*w,-.05*h);
  c.bezierCurveTo(-.75*w,-.07*h,-.40*w,-.29*h,.24*tip,-.62*h);
  c.quadraticCurveTo(1.1*w,-.14*h,.12*w,-.05*h);ink(c,heat?'#fffef5':'#fff670');
  c.restore();
}
function silhouette(source){
  if(!source?.width)return null;
  const skin=source.parentElement?.dataset.skin;
  if(masks.has(source)&&masks.get(source).skin===skin)return masks.get(source).image;
  const img=document.createElement('canvas');img.width=112;img.height=122;
  const c=img.getContext('2d');
  c.drawImage(source,0,0,112,122);c.globalCompositeOperation='source-in';
  const tint=c.createLinearGradient(0,0,35,122);
  tint.addColorStop(0,'#fabaff');tint.addColorStop(.3,'#8228fd');tint.addColorStop(.72,'#2a076e');tint.addColorStop(1,'#f54aff');
  c.fillStyle=tint;c.fillRect(0,0,112,122);
  masks.set(source,{skin,image:img});return img;
}
// Cada nuvem de fumaça se expande com um redemoinho independente.
function smoke(c,x,y,r,a,flip){
  c.save();c.translate(x,y);c.rotate(a);c.scale(r*flip,r);
  const g=c.createLinearGradient(0,-1,0,1);
  g.addColorStop(0,'#ecabff');g.addColorStop(.22,'#b666ff');
  g.addColorStop(.65,'#7133dc');g.addColorStop(1,'#30156e');
  c.beginPath();c.moveTo(-.88,.32);
  c.bezierCurveTo(-1.35,-.14,-.74,-1.15,0,-.96);
  c.bezierCurveTo(.83,-1.15,1.37,-.03,.77,.45);
  c.bezierCurveTo(.56,.96,-.74,1,-.88,.32);ink(c,g,'#32116c',.15);
  c.beginPath();c.moveTo(-.84,.01);
  c.bezierCurveTo(-.94,-.58,-.23,-1.07,.36,-.77);
  c.bezierCurveTo(.78,-.6,.82,-.06,.37,.11);
  c.bezierCurveTo(-.21,.37,-.46,-.39,.06,-.39);
  c.bezierCurveTo(-.22,-.32,-.01,.05,.26,-.07);
  c.bezierCurveTo(.7,-.35,.11,-.75,-.36,-.47);
  c.quadraticCurveTo(-.65,-.34,-.84,.01);ink(c,'#f6c9ff');
  c.beginPath();c.moveTo(-.94,.19);c.quadraticCurveTo(-.49,.82,.18,.48);
  c.quadraticCurveTo(.55,.67,.83,.13);c.bezierCurveTo(.79,.9,-.6,1.15,-.94,.19);ink(c,'#44199b');
  c.restore();
}
function cut(c,x,y,start,span,r,strength,tint,flip){
  const pts=Array.from({length:21},(_,i)=>{
    const f=i/20,a=start+span*f,d=r*(.74+.26*f);
    return [x+cos(a)*d,y+sin(a)*d*flip];
  });
  const width=u=>Math.pow(Math.sin(u*PI),.8)*strength;
  ribbon(c,pts,width,tint,'#351361',1.8);
  ribbon(c,pts.slice(4),u=>width(u)*.52,'#fffaff');
}
function channel(c,path,progress,width,hue=false){
  if(progress<=0||width<=.1)return;
  const n=clamp(progress)*(path.length-1);
  const nodes=path.slice(0,Math.floor(n)+1);
  if(n%1){
    const a=nodes.at(-1),b=path[nodes.length];
    nodes.push([mix(a[0],b[0],n%1),mix(a[1],b[1],n%1)]);
  }
  const cold=hue?'#a95aff':'#08bdff';
  stroke(c,nodes,width*2.85,hue?'#8917ff36':'#009aff46');
  stroke(c,nodes,width*1.65,'#1530a7');
  stroke(c,nodes,width*1.26,cold);
  stroke(c,nodes,width*.88,hue?'#f9bfff':'#93ffff');
  stroke(c,nodes,width*.39,'#fcffff');
  if(width>3){
    for(let i=1;i<nodes.length;i++){
      const [x,y]=nodes[i-1],[a,b]=nodes[i],l=hypot(a-x,b-y)||1;
      const r=width*(1-i/(nodes.length+.5)),dx=(y-b)/l*r,dy=(a-x)/l*r;
      poly(c,[[x+dx,y+dy],[x-dx,y-dy],[a,b]],'#ecffff');
    }
  }
}
function branch(x,y,angle,r,seed){
  return Array.from({length:8},(_,i)=>{
    const u=i/7;
    const a=angle+sin(u*PI)*(.14+rand(seed+i)*.31)*(i%2?-1:1);
    const d=r*(u+(i===0||i===7?0:(i%2?.046:-.07)));
    return [x+cos(a)*d,y+sin(a)*d];
  });
}
export {ink,star,stroke,halo,poly,oval,puffRing,ramp,strip,ribbon,flare,smoke,cut,channel,branch,rand,out,mix,clamp};
