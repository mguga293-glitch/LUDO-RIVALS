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
// Lâminas de fogo com duas cúspides e miolo incandescente. O vento muda
// tanto a silhueta quanto a posição do miolo.
function tongue(c,x,y,a,len,w,curve,light){
  c.save();c.translate(x,y);c.rotate(a);c.scale(len/64,w/18);
  c.beginPath();c.moveTo(4,-1);
  c.bezierCurveTo(0,-21,-28,-4,-41,curve-14);
  c.quadraticCurveTo(-40,curve-8,-33,curve-4);
  c.bezierCurveTo(-51,curve-7,-52,curve+7,-69,curve-4);
  c.bezierCurveTo(-58,curve+17,-39,curve+1,-27,10);
  c.bezierCurveTo(-13,18,2,10,4,-1);c.closePath();
  ink(c,light?'#ffac09':'#ff4a08',light?'#ff6700':'#a21827',2.1);
  c.beginPath();c.moveTo(1,0);c.quadraticCurveTo(-5,-10,-26,-5);
  c.quadraticCurveTo(-20,-2,-21,1);c.quadraticCurveTo(-27,-4,-48,curve+3);
  c.bezierCurveTo(-25,curve+2,-14,16,1,0);ink(c,light?'#ffffc8':'#ffeb26');c.restore();
}
function fire(c,pose,t,last){
  const age=Math.max(0,t-last),lead=Math.min(t,last);
  const [x,y]=pose(lead),[px,py]=pose(Math.max(0,lead-248));
  const dx=x-px,dy=y-py,dist=hypot(dx,dy);
  const dir=Math.atan2(dy,dx),front=clamp(t/110),f=t*.024;
  const len=Math.min(110,dist*1.02+24)*front;
  c.save();c.globalAlpha*=clamp(1-age/145);
  halo(c,x,y-3,52,'#ff5404',.8,.77);
  if(len>0){
    c.save();c.translate(x,y-6);c.rotate(dir);
    const lean=cos(dir)<0?-1:1;
    c.scale(1,lean);
    // A ponta se divide em três línguas de fogo.
    const bend=7*sin(f)-6;
    tongue(c,-len*.15,-6,-.15,len*(.75+.12*cos(f)),14,bend*1.4,false);
    tongue(c,-4,4,.11,len*.86,14,4+7*sin(f+1.4),false);
    tongue(c,-6,0,-.05,len,20,5*cos(f*.7)-2,false);
    tongue(c,0,1,.01,len*(.79+.09*sin(f)),15,5*sin(f+1),true);
    c.beginPath();c.moveTo(-len*.52,2);
    c.quadraticCurveTo(-len*.17,-6,6,0);c.quadraticCurveTo(-len*.1,10,-len*.52,2);
    ink(c,'#ffffe0');
    c.restore();
  }
  c.restore();
  // Brasas derivam da posição passada e continuam subindo após o pouso.
  for(let n=Math.floor(t/20);n>=0&&t-n*20<440;n--){
    const born=n*20;if(born>last)continue;
    const h=rand(n*17),u=(t-born)/(246+187*h);if(u>=1)continue;
    const [sx,sy]=pose(born);
    const ox=(rand(n+8)-.5)*53,oy=11+44*rand(n+1);
    const xx=sx+ox*u,yy=sy-1-oy*u+7*u*u;
    const r=(2.3+4.7*h)*(1-u)**.72;
    c.save();c.globalAlpha*=clamp(u*8);c.translate(xx,yy);c.rotate(ox*.017+.55*sin(n+t*.013));
    if(n%5===0)star(c,0,0,r*1.35,.18,'#fffbe1','#ff7400');
    else{
      c.beginPath();c.moveTo(0,-r*1.9);c.quadraticCurveTo(1.72*r,r,.12*r,r);
      c.quadraticCurveTo(-1.32*r,r,0,-r*1.9);ink(c,'#ffbf09','#eb3804',1.35);
      oval(c,0,.1*r,r*.35,r*.54,'#fffbc2');
    }
    c.restore();
  }
}
const masks=new WeakMap();
function silhouette(source){
  if(!source?.width)return null;
  if(masks.has(source))return masks.get(source);
  const img=document.createElement('canvas');img.width=112;img.height=122;
  const c=img.getContext('2d');
  c.drawImage(source,0,0,112,122);c.globalCompositeOperation='source-in';
  const tint=c.createLinearGradient(0,0,35,122);
  tint.addColorStop(0,'#fabaff');tint.addColorStop(.3,'#8228fd');tint.addColorStop(.72,'#2a076e');tint.addColorStop(1,'#f54aff');
  c.fillStyle=tint;c.fillRect(0,0,112,122);
  masks.set(source,img);return img;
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
function ninja(c,pose,t,last,source){
  const ghost=silhouette(source);
  if(ghost)for(let i=3;i>0;i--){
    const born=t-i*65;if(born<0||born>last)continue;
    const [x,y]=pose(born);
    c.save();c.globalAlpha*=(.72-.17*i)*clamp(born/68)*clamp((last-born)/70);
    c.drawImage(ghost,x-29,y-56,58,63);c.restore();
  }
  for(let n=Math.floor(t/44);n>=0&&t-n*44<=390;n--){
    const born=n*44;if(born>last)continue;
    const u=(t-born)/390,h=rand(n*38+5),[x,y]=pose(born);
    const sz=(10+11*h)*Math.sin(PI*u**.62)**.64;
    c.save();c.globalAlpha*=clamp((1-u)*2.8);
    smoke(c,x+(rand(n+1)-.5)*33*u,y+2-u*(h*22+6),sz,(n%2?-1:1)*u*1.8,n%2?1:-1);
    c.restore();
  }
  const [x,y]=pose(Math.min(t,last)),[x0,y0]=pose(Math.max(0,t-278));
  const a=Math.atan2(y-y0,x-x0),d=Math.min(112,hypot(y-y0,x-x0)+12);
  c.save();c.translate(x,y-12);c.rotate(a);
  c.globalAlpha*=clamp(t/85)*clamp((last+105-t)/105);
  for(const k of [1,-1]){
    c.save();c.scale(d/100,k);c.translate(1,5);
    c.beginPath();c.moveTo(5,-4);
    c.bezierCurveTo(-19,17,-54,24,-107,11+6*sin(.021*t));
    c.quadraticCurveTo(-56,22,-22,4);
    c.lineTo(-42,7);c.quadraticCurveTo(-18,1,5,-4);
    ink(c,k>0?'#fd4edc':'#a568ff','#3e147a',1.8);
    c.beginPath();c.moveTo(1,-2);c.quadraticCurveTo(-33,21,-79,16);
    c.quadraticCurveTo(-36,18,1,-2);ink(c,'#fff7ff');c.restore();
  }
  c.restore();
  for(let n=Math.floor(t/54);n>=0&&t-n*54<365;n--){
    const born=n*54;if(born>last)continue;
    const u=(t-born)/365,[x,y]=pose(born);
    star(c,x+(rand(n)-.5)*42,y-u*(n%2?52:-18),sin(u*PI)*(3+rand(n+2)*4),u*.6,n%3?'#ffecff':'#ff63ca','#7f26e6');
  }
}
export function wake(c,theme,pose,time,last,source,landings){
  if(time<0||time>last+440)return;
  c.save();c.lineJoin=c.lineCap='round';
  const hot=theme==='fire';
  if(hot)fire(c,pose,time,last);
  else ninja(c,pose,time,last,source);
  for(const at of landings){
    const u=(time-at)/205;if(u<0||u>=1)continue;
    const [x,y]=pose(at);
    puffRing(c,x,y,u,hot?'#fffbb2':'#ffcbff',hot?'#ff5406':'#9228ef');
    for(const k of [-1,1]){
      const d=(15+18*out(u))*k;
      if(!hot)smoke(c,x+d,y-8*u,10*Math.sin(PI*u)**.74,.7*u*k,k);
      else{
        c.save();c.translate(x+d,y-16*u);c.scale(k*(1-u),1-u);
        tongue(c,0,2,1.27,15+14*u,8,-4,true);c.restore();
      }
    }
  }
  c.restore();
}

// Raio modelado por linha central, contorno azul, halo ciano e núcleo branco.
function bolt(c,pts,w){
  stroke(c,pts,w*1.48,'#2421b4');
  stroke(c,pts,w*1.24,'#0378ff');
  stroke(c,pts,w*.85,'#32edff');
  stroke(c,pts,w*.41,'#fffefa');
}
function fork(c,x,y,angle,len,w,seed,part=1){
  const pts=[[0,0]];
  for(let j=1;j<=6;j++){
    const z=j-loop(j,seed);
    pts.push([len*z/6.6,(j%2?1:-1)*len*(.035+.115*rand(j+seed))]);
  }
  function loop(j,i){return j%2?-.85*rand(j+i+1):.37*rand(j+i+1)}
  pts.push([len,0]);
  c.save();c.translate(x,y);c.rotate(angle);
  bolt(c,pts.slice(0,Math.max(2,Math.ceil(8*part))),w);
  c.restore();
}
function corona(c,r,angle){
  const pts=[];
  for(let j=0;j<24;j++){
    const a=j*turn/24+angle,d=r*(j%2?.29:.6+.48*rand(j));
    pts.push([cos(a)*d,sin(a)*d]);
  }
  poly(c,pts,'#15defc','#1638ce',3);
  poly(c,pts.map(([x,y])=>[x*.82,y*.82]),'#fffce8');
}
export function thunder(c,t){
  if(t<0||t>=1)return;
  c.save();c.lineJoin=c.lineCap='round';
  const stage=Math.floor(12*t),after=clamp((1-t)*2.45),wave=out(t*1.5);
  const peak=clamp(t*17)*clamp((.55-t)*4),beat=sin(clamp((t-.37)/.31)*PI);
  const zap=Math.max(peak,beat*.64);
  halo(c,0,-10,116,'#101084',after*.86);
  halo(c,0,-12,81,'#008dff',after*.95);
  for(const delay of [0,.195]){
    const p=(t-delay)*1.47;
    if(p>=0&&p<1){
      c.save();c.globalAlpha*=1-p*p;
      c.scale(1,.41);
      const sz=out(p)*91;
      oval(c,0,0,sz,sz,null,'#123ac5',14*(1-p));
      oval(c,0,0,sz,sz,null,'#2bfaff',10*(1-p));
      oval(c,0,0,sz,sz,null,'#ffffef',4*(1-p));
      c.restore();
    }
  }
  // A descarga se bifurca no piso, com cada ramo em um tempo diferente.
  for(let i=0;i<7;i++){
    const u=clamp((t-.02*rand(i))*(1.05+.55*rand(i+45)));
    if(u===0||u===1)continue;
    c.save();c.globalAlpha*=clamp((1-u)*2.3);
    c.scale(1,.59);
    const a=i*turn/7+.21,len=wave*(62+rand(i)*32);
    fork(c,cos(a)*len*.29,sin(a)*len*.29,a,len*.84,4*(1-u)+.55,i*31+Math.floor(t*8));
    c.restore();
  }
  if(zap>0){
    c.save();c.globalAlpha*=zap;
    const j=stage%3,k=Math.sin(stage*54);
    const pts=[[30+9*k,-152],[4+8*k,-117],[17+5*k,-118],[-11+3*j,-76],[12+6*k,-80],[-16+6*k,-39],[1+9*k,-42],[0,0]];
    stroke(c,pts,29,'#045aff45');
    stroke(c,pts,21,'#0ae8ff68');
    for(let i=0;i<3;i++){
      const [x,y]=pts[1+i*2];
      const a=i===1?.56:-3.71;
      fork(c,x,y,a+j*.09,34+rand(i+stage)*28,2.7,i+stage);
    }
    bolt(c,pts,5+zap*5);
    const start=pts.at(0);
    star(c,...start,7+3*k,.24,'#fff','#5bcaff');
    c.restore();
  }
  if(t<.48){
    const b=clamp(t/.48);
    c.save();c.translate(0,-6);c.globalAlpha*=clamp((1-b)*2.1);
    corona(c,76*Math.pow(sin(b*PI),.55),-.37+b*.42);
    halo(c,0,0,47,'#fff7e4',1);c.restore();
  }
  for(let i=0;i<20;i++){
    const a=i*2.4,u=clamp(t*(1+.53*rand(13*i+3)));
    if(u>=1)continue;
    const d=(57+rand(i)*64)*(1-(1-u)**2.5);
    const x=d*cos(a),y=d*sin(a)*.84-32*u+55*u*u-7;
    const s=(3+rand(i*17)*8)*sin(PI*u)**.78;
    if(i%3===0)star(c,x,y,s,1.8*u,'#fffec8','#17bcff');
    else {
      c.save();c.translate(x,y);c.rotate(a+u*.6);
      poly(c,[[-1.1*s,0],[s*.3,-s*.45],[s*1.5,.2],[.4*s,s*.38]],i%3===1?'#f5ffff':'#ffeb2a',i%3===1?'#0698ff':'#f38103',1.5);
      c.restore();
    }
  }
  c.restore();
}
