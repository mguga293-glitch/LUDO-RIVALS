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
  const dash=['ninja','shuriken','sakura','ravens'].includes(theme),sweep=q*q*(3-2*q);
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
function fire(c,pose,t,last){
  const head=Math.min(t,last),age=t-head;
  const [x,y]=pose(head),[ox,oy]=pose(Math.max(0,head-214));
  const dx=x-ox,dy=y-oy,dist=Math.max(1,hypot(dx,dy));
  const phase=t*.026,heat=clamp(t/95)*clamp(1-age/213);
  // Plumas desprendidas, nascidas no trajeto e sopradas para trás.
  for(let i=Math.floor(t/66);i>=0&&t-i*66<396;i--){
    const birth=i*66;if(birth>last)continue;
    const r=rand(73*i),u=(t-birth)/(268+r*126);if(u>=1)continue;
    const [sx,sy]=pose(birth),[px,py]=pose(Math.max(0,birth-80));
    const lift=sin(Math.PI*u)**.68;
    const xx=sx+((rand(i+7)-.5)*37-(sx-px)*.72)*u+sin(6*u+i)*6*u;
    const yy=sy-u*(6+r*21)-u*(sy-py)*.22;
    c.save();c.globalAlpha*=clamp((1-u)*2.15);
    flare(c,xx,yy,lift*(6+r*4),lift*(21+24*r),sin(i+u*7)*1.25,.72*cos(i+u*9),false);c.restore();
  }
  if(heat>0){
    c.save();c.globalAlpha*=heat;
    halo(c,x-10*dx/dist,y-7,62,'#ff5f00',.92,.81);
    // A cauda retém o impulso horizontal enquanto a chama sobe. O caminho
    // é filtrado numa janela curta para não desenhar um "V" no pouso.
    const span=Math.min(head,339+27*sin(t*.017));
    const [oldX,oldY]=pose(head-span);
    const tailX=oldX-x,tailY=oldY-y;
    const mag=Math.max(1,hypot(tailX,tailY));
    const nx=-tailY/mag,ny=tailX/mag;
    const ridge=Array.from({length:30},(_,i)=>{
      const u=i/29,stamp=head-span*u;
      const [a,b]=pose(stamp);
      const [l,m]=pose(Math.max(0,stamp-67)),[r,s]=pose(Math.min(head,stamp+67));
      const f=sin(PI*u),drag=.34+f*.18;
      const xx=mix(x+tailX*u,(a*2+l+r)*.25,drag);
      const yy=mix(y+tailY*u,(b*2+m+s)*.25,drag*.81);
      const roll=sin(u*9-phase*.81)*u*9+f*2*cos(phase-u*15);
      return [xx+tailX*.29*u+nx*roll, yy+ny*roll-4-(11+sin(phase*.6)*8)*u-12*f];
    });
    const gradient=ramp(c,...ridge.at(-1),x,y,['#df1e16','#ff4b02','#ff8d00','#ffce11','#fff265']);
    function wick(k,n,width,paint,outline,weight,shift=0){
      const path=ridge.slice(0,n).map(([a,b],i)=>{
        const u=i/(n-1),f=sin(PI*u),delta=k*(u*(17+9*sin(phase*.73+k))+
          5*f*sin(u*7-phase*.84+k))+shift;
        return [a+nx*delta,b+ny*delta];
      });
      ribbon(c,path,u=>heat*width*(1-u)**.62*(1+.18*cos(u*14-phase*.86+k)+.15*sin(u*19-phase*1.07)),paint,outline,weight);
    }
    for(const k of [-1,1]){
      const len=Math.round(21+6*sin(phase*.68+k*2.2));
      wick(k,len,13,gradient,'#b42013',2.5);
      wick(k,len-4,8,'#ffbc00');
    }
    wick(0,30,19,gradient,'#c53112',2.2);
    wick(0,26,16,ramp(c,...ridge.at(-1),x,y,['#ff6814','#ff9904','#ffe61d','#fff992']));
    wick(.12,22,11,ramp(c,...ridge[23],x,y,['#ffef20','#fff851','#ffffd6']));
    wick(-.14,17,7,'#fffef0');
    wick(.5,13,2.3,'#ffffff',null,0,5);

    halo(c,x,y-5,24,'#fff5a5',.87);
    c.restore();
  }
  for(let i=Math.floor(t/24);i>=0&&t-24*i<444;i--){
    const birth=i*24;if(birth>last)continue;
    const z=rand(i*61),u=(t-birth)/(221+222*z);if(u>=1)continue;
    const [a,b]=pose(birth),vx=(rand(i+14)-.5)*64,vy=-24-rand(i+81)*69;
    const xx=a+vx*u+sin(i+u*5.8)*8*u,yy=b+vy*u+17*u*u;
    const r=(1.3+2.7*z)*sin(PI*u**.75);
    if(i%5===1)star(c,xx,yy,r*1.56,u*.8,'#fffdec','#f78302');
    else{
      c.save();c.translate(xx,yy);c.rotate(Math.atan2(vy+34*u,vx));
      oval(c,0,0,2.1*r,r,'#ffb205','#ff4300',r*.55);
      oval(c,.7*r,0,1.33*r,r*.53,'#fffcbf');c.restore();
    }
  }
}
const masks=new WeakMap();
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
function ninja(c,pose,t,last,source){
  const ghost=silhouette(source),clock=t*.017;
  if(ghost)for(let i=3;i>0;i--){
    const born=t-i*67;if(born<0||born>last)continue;
    const [x,y]=pose(born);
    c.save();c.globalAlpha*=(.80-.18*i)*clamp(born/66)*clamp((last-born)/55);
    c.translate(x,y);c.rotate(.18*sin(born*.018));c.scale(1-.06*i,1+.05*i);
    c.drawImage(ghost,-30,-56,60,65);c.restore();
  }
  for(let n=Math.floor(t/53);n>=0&&t-n*53<=465;n--){
    const born=n*53;if(born>last)continue;
    const h=rand(n*38+5),u=(t-born)/(304+161*h);
    if(u<=0||u>=1)continue;
    const [x,y]=pose(born),d=n%2?1:-1;
    const sz=(9+12*h)*sin(PI*u**.64)**.75;
    const phase=n*1.3+u*4.8;
    const px=x+(rand(n+1)-.5)*56*u+cos(phase)*u*18,py=y+4-u*(h*32+11+14*d)+sin(phase)*10*u;
    c.save();c.globalAlpha*=clamp((1-u)*2.3);
    smoke(c,px,py,sz,d*u*2.55,d);
    smoke(c,px+sz*cos(phase),py+sz*sin(phase),sz*.54,-d*u*2,-d);
    c.restore();
  }
  if(t<last+157){
    const [x,y]=pose(Math.min(t,last));
    c.save();c.globalAlpha*=clamp(t/48)*clamp((last+157-t)/157);
    for(const k of [-1,1]){
      const line=Array.from({length:22},(_,i)=>{
        const u=i/21,[a,b]=pose(Math.max(0,Math.min(t-u*(295+sin(clock)*58),last)));
        return [a+sin(clock-7*u)*u*9,b-6-(1-u)*10+k*(8+9*sin(PI*u))+sin(clock-9*u)*8*u];
      });
      const width=u=>3.65*sin(PI*u)**.78;
      ribbon(c,line,width,k>0?'#ff42dc':'#be7bff','#301268',1.8);
      ribbon(c,line.slice(0,19),u=>width(u)*.48,'#fffaff');
    }
    cut(c,x,y-16,clock*.95,2.71,36,2.6,'#ff71f0',.48);
    c.restore();
  }
  for(let n=Math.floor(t/39);n>=0&&t-n*39<390;n--){
    const born=n*39;if(born>last)continue;
    const u=(t-born)/390,[x,y]=pose(born),a=n*2.4+u*2.4;
    star(c,x+cos(a)*45*u,y-32*u+sin(a)*33*u,sin(u*PI)*(3+rand(n+2)*5),u*1.7,n%3?'#fffbff':'#ff63ca','#7f26e6');
  }
}
export function wake(c,theme,pose,time,last,source,landings){
  if(time<=0||time>last+470)return;
  c.save();c.lineJoin=c.lineCap='round';
  const hot=theme==='fire';
  if(hot)fire(c,pose,time,last);
  else ninja(c,pose,time,last,source);
  for(const at of landings){
    const u=(time-at)/285;if(u<0||u>=1)continue;
    const [x,y]=pose(at);
    puffRing(c,x,y,u,hot?'#fffbb2':'#ffcbff',hot?'#ff5406':'#9228ef');
    c.save();c.globalAlpha*=clamp((1-u)*2);
    if(hot){
      halo(c,x,y,40*(1-u)+8,'#ff9f04',.8,.49);
      for(let j=-2;j<=2;j++){
        const h=rand(Math.floor(at)+j),q=clamp(u*(1.33-.3*h));
        const s=sin(PI*q**.73),dx=j*(10+13*out(q)),dy=-48*(.45+.55*h)*q+36*q*q;
        c.save();c.translate(x+dx,y+dy);c.rotate(j*(.56-q*.45));
        flare(c,0,0,8*s,(25+21*h)*s,sin(q*8+j),cos(q*4),true);c.restore();
      }
    }else{
      for(const k of [-1,1]){
        const d=(10+26*out(u))*k;
        smoke(c,x+d,y-19*u,13*sin(PI*u)**.74,u*2.5*k,k);
        cut(c,x,y-2,4.8*out(u)+k*1.57,3.6*(1-u),30+u*33,5*(1-u),k===1?'#a477ff':'#fd68d4',.41);
      }
    }
    c.restore();
  }
  c.restore();
}
// Raio com comprimento animado. A abertura percorre o mesmo caminho que
// o núcleo branco e cada ramificação pode nascer em outro instante.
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
function mainBolt(c,t,side,scale){
  if(t<=0||t>=1)return;
  const move=sin(t*8+side),reach=clamp(t*5),w=scale*(1-t*t);
  c.save();c.globalAlpha*=clamp((1-t)*2.5);c.scale(side,1);
  const top=49+11*move;
  const m=move*9,k=move*6;
  const path=[[top,-157],[13+8*move,-119],[28,-124],[-4+m,-84],[14+m,-89],[-17+k,-45],[5+k,-50],[0,0]];
  for(let j=1;j<7;j+=2){
    const [x,y]=path[j],q=clamp((reach-j/7)*3.8);
    const a=j===3?.49:2.63;
    const fork=branch(x,y,a+.22*sin(4*t+j),53+j*2,j*37+side);
    channel(c,fork,q,w*.28,side<0);
    channel(c,branch(...fork[4],a+(j===3?1:-1),26,j+2),q*2-1,w*.13);
  }
  const blade=[[top,-157],[5+m,-112],[18+m,-116],[-14+m,-77],[5+m,-82],[-28+k,-34],[-1+k,-43],[0,1],[14+k,-58],[-5+k,-52],[28+m,-97],[6+m,-90],[41+m,-134],[22+m,-129]];
  const core=[[top,-157],[12+m,-118],[22+m,-121],[-6+m,-82],[10+m,-86],[-19+k,-42],[3+k,-48],[0,0],[8+k,-53],[-12+k,-47],[19+m,-91],[1+m,-87],[34+m,-128],[16+m,-123]];
  // Duas facetas de cor e um filete branco percorrem a descarga de cima para baixo.
  c.save();
  c.beginPath();c.rect(-65,-173,142,177*reach);c.clip();
  c.lineJoin='round';
  stroke(c,path,21,side>0?'#20b4ff49':'#aa80ff49');
  const field=side>0?['#17bfff','#0075ff','#1c38e1','#1af0ff','#007aff']:['#f689ff','#8b2bed','#752eff','#c8deff'];
  poly(c,blade,ramp(c,0,-144,0,-14,field),'#17218f',3.4);
  poly(c,core,'#fbfffe',side>0?'#43ffff':'#eeaaff',6.8);
  poly(c,core,'#fffef6');
  poly(c,[[top,-157],[13+m,-118],[19+m,-120]],'#e8ffff');
  poly(c,[[5+m,-82],[-28+k,-34],[-19+k,-42]],'#d8feff');
  c.restore();
  halo(c,top,-157,26,side>0?'#12ccff':'#ba60ff',.86);
  star(c,top,-157,9+4*sin(PI*t),t*.41,'#fff',side>0?'#07cfff':'#c592ff');
  if(reach<1)star(c,mix(top,0,reach),-156+156*reach,11,0,'#fff','#00b8ff');
  c.restore();
}

function burst(c,t){
  const f=clamp(t/.38);
  if(f<=0||f>=1)return;
  c.save();c.globalAlpha*=clamp((1-f)*2.4);
  const radius=(1-(1-f)**4)*72;
  const corners=Array.from({length:26},(_,i)=>{
    const a=i*turn/26+.28*f,len=radius*(i%2?.29:.64+rand(22+i)*.43);
    return [cos(a)*len,sin(a)*len*.74];
  });
  c.translate(0,-8);
  poly(c,corners,'#1577eb','#141684',3);
  const ring=d=>corners.map(([x,y])=>[x*d,y*d]);
  poly(c,ring(.89),'#57ffff');
  poly(c,ring(.77),'#fffde8');halo(c,0,0,39,'#ffffe8',1);
  c.restore();
}
export function thunder(c,t){
  if(t<-.48||t>=1)return;
  c.save();c.lineJoin=c.lineCap='round';
  if(t<0){
    const u=1+t/.48;
    halo(c,0,-8,80,'#0526ac',.63*u);
    for(let i=0;i<7;i++){
      const a=i*turn/7+u*1.85,d=77-61*u*u;
      const f=clamp((u-i*.054)*1.8);
      const x=d*cos(a),y=-8+.63*d*sin(a);
      star(c,x,y,6.2*f,u,'#fff','#1e99ff');
      if(f>.3)channel(c,branch(x,y,a+3.42,15*f,3*i),f,1.84*f);
    }
    puffRing(c,0,0,1-u,'#deffff','#048fff');
    c.restore();return;
  }
  const release=clamp((1-t)*1.76)*(.4+.6*clamp(t*11));
  halo(c,0,-13,125,'#111578',.86*release);
  halo(c,0,-8,78,'#00baff',.81*release);
  mainBolt(c,t/.52,1,10.6);
  mainBolt(c,(t-.39)/.38,-1,5.2);
  // A onda leva as faíscas para fora, deixando a casa visível novamente.
  for(const delay of [.055,.32]){
    const u=(t-delay)/.60;
    if(u<0||u>=1)continue;
    c.save();c.scale(1,.41);c.globalAlpha*=1-u*u;
    const r=9+(1-(1-u)**2)*86;
    for(let i=0;i<4;i++){
      const a=i*PI*.5+u*1.4,b=a+1.46-u*.78;
      c.beginPath();c.arc(0,0,r,a,b);
      ink(c,null,'#283fc8',13*(1-u)+1);
      ink(c,null,'#0ce7ff',10*(1-u));
      ink(c,null,'#ffffed',4.5*(1-u));
      star(c,cos(b)*r,sin(b)*r,6*(1-u),b,'#fff');
    }
    c.restore();
  }
  for(let i=0;i<8;i++){
    const u=(t-.052-.115*rand(i))/(.55+.24*rand(i+91));
    if(u<=0||u>=1)continue;
    c.save();c.scale(1,.57);c.globalAlpha*=clamp((1-u)*2.4);
    const a=i*turn/8+.32+u*.15,r=12+28*u;
    const line=branch(r*cos(a),r*sin(a),a,58+19*rand(i+15),i*51);
    channel(c,line,u*3,4*(1-u)+.52);
    channel(c,branch(...line[4],a+.8,24,i+72),u*4-1,2.4*(1-u));
    c.restore();
  }
  burst(c,t-.07);
  for(let i=0;i<20;i++){
    const u=clamp((t-.063-.12*rand(i+33))*(1.21+.55*rand(i+3)));
    if(u<=0||u>=1)continue;
    const a=i*2.4,d=(62+58*rand(i))*(1-(1-u)**2.2);
    const x=d*cos(a),y=d*sin(a)*.73-67*u+90*u*u-8;
    const s=(3+rand(i*17)*6)*sin(PI*u)**.71;
    if(i%3===0)star(c,x,y,s*1.27,2*u,'#fffec8','#17bcff');
    else {
      c.save();c.translate(x,y);c.rotate(a+u*3.7);
      poly(c,[[-1.3*s,0],[s*.3,-s*.49],[s*1.51,.2],[.4*s,s*.39]],i%3===1?'#f5ffff':'#ffeb2a',i%3===1?'#0698ff':'#f38103',1.5);
      c.restore();
    }
  }
  c.restore();
}

export {halo,star,clamp,mix,rand,out,oval,ramp};
