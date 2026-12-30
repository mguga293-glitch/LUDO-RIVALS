// Acervo de prévias do Ludo Rivals. Reprodução isolada da partida.
import {ink,star,stroke,halo,poly,oval,puffRing,ramp,ribbon,flare,smoke,cut,channel,branch,rand,out,mix,clamp} from './ink.js';
const {PI,sin,cos}=Math,tau=2*PI;
const palette=['#f94608','#76136e','#148aff'];
const cache=new Map();
function art(c,d,fill,border,w=2){
 let p=cache.get(d);
 if(!p){p=new Path2D(d);cache.set(d,p);}
 if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke(p)}
 if(fill){c.fillStyle=fill;c.fill(p)}
}
function group(c,x,y,r,s,render,sy=s){
 c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);render();c.restore();
}
function fade(c,f,draw){
 if(f<=0)return;
 c.save();c.globalAlpha*=clamp(f);draw();c.restore();
}
const pathAt=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1)));
const pulse=t=>Math.pow(Math.max(0,sin(PI*clamp(t))),.67);
const tint=(c,high,mid,low,r=25)=>ramp(c,0,-r,0,r,[high,mid,low]);
function scatter(t,interval,life,last,fn){
 for(let i=Math.floor(t/interval);i>=0&&t-i*interval<life;i--){
   const born=i*interval;
   if(born>last)continue;
   const u=(t-born)/life;
   if(u>.001&&u<1)fn(i,u,born);
 }
}
function ring(c,x,y,r,ang,w,inner,outer,span=5.5,flat=.32){
 c.save();c.translate(x,y);c.scale(1,flat);
 c.beginPath();c.arc(0,0,r,ang,ang+span);
 ink(c,null,outer,w*1.8);ink(c,null,inner,w);
 c.restore();
}
// Fênix. As penas batem em sequência a partir da articulação da asa.
function phoenix(c,at,t,end,lands){
 const [x,y]=at(t),beat=t*.02244;
 halo(c,x,y-15,74,'#ff4f00',.76);
 scatter(t,24,420,end,(i,u,b)=>{
  const [a,z]=at(b),d=i%2?-1:1;
  const px=a+d*48*u*(.6+rand(i)) -24*u, py=z+sin(u*4+i)*11-24*u;
  if(i%3)star(c,px,py,pulse(u)*(4+rand(i)*4),u*1.1,'#fffdd7','#fe8301');
  else group(c,px,py,d*(u*3+1),pulse(u),()=>{
   art(c,'M0 7Q-10 1 2-12Q9 2 0 7Z','#ff7110','#bd1f22',1.8);
   art(c,'M0 6L2-9Q6 1 0 6','#ffef33');
  });
 });
 for(const side of [-1,1]){
  group(c,x+side*5,y-14,0,side,()=>{
    for(let j=3;j>=0;j--){
      const flap=cos(beat-j*.38);
      const angle=-.4+.31*j-.35*flap;
      group(c,0,2*j,angle,1-j*.11,()=>{
        art(c,'M0 0Q13-17 36-13Q52-10 76-29Q72-2 56 2L63 3Q41 18 15 9Z',
            ramp(c,6,1,65,-13,['#fff050','#ffab00','#ff5000','#e42030']),'#941322',3.5);
        art(c,'M4 1Q15-12 39-9Q55-8 69-21Q56-3 43-2L51 1Q24 9 4 1Z','#ffb90a');
        art(c,'M5 1Q21-6 37-5L53-9Q46-5 40-3L26 3Z','#fffab0');
        art(c,'M27 8Q58 6 71-19Q61-1 47 3L51 4Z','#fb3e00');
      },1);
    }
    group(c,15,0,.12-.28*cos(beat),1,()=>{
      art(c,'M0 2Q3-20 31-13Q23-10 25-8L36-8Q23 10 0 7Z','#ffc500','#b24109',3);
      art(c,'M3 1Q15-13 24-11L14-3L28-5L10 4Z','#fff9b2');
      star(c,21,-6,6+sin(beat)*3,.3,'#fff','#ffba07');
    });
  },1);
 }
 for(const l of lands){
   const u=(t-l)/310;
   if(u>=0&&u<1){
    const [x,y]=at(l);puffRing(c,x,y,u,'#fff9ca','#ff5600');
    for(const d of [-1,1])flare(c,x+d*out(u)*29,y,8*pulse(u),35*pulse(u),d*1.6,-d,true);
   }
 }
}
// Magma. Cada pisada deixa uma rachadura incandescente e desloca rocha e lava.
function magma(c,at,t,end,lands){
 const hits=[0,...lands];
 for(const l of hits){
   const u=(t-l)/533;if(u<0||u>=1)continue;
   const [x,y]=at(l);
   const size=out(u*5)*clamp((1-u)*2.3);
   group(c,x,y,0,size,()=>{
     halo(c,0,0,55,'#ff4700',.94,.72);
     for(let i=0;i<9;i++){
       const a=tau*i/9,r=(28+13*rand(i*7))*out(u*2.5);
       const pts=[[0,0],[cos(a)*r*.42,sin(a)*r*.25],[cos(a+.28)*r*.64,sin(a+.28)*r*.4],[cos(a)*r,sin(a)*r*.54]];
       stroke(c,pts,6,'#511526');stroke(c,pts,3,'#ff4700');stroke(c,pts,.9,'#ffea34');
     }
     oval(c,0,0,24,9,'#d22208','#3b1524',3);
     oval(c,0,-2,20,7,'#ff9a05','#ff470a',2);
     oval(c,0,-2,13,4,'#fff150');
     for(let j=0;j<5;j++){
      const w=rand(j*44+7),h=(21+w*36)*pulse(u*1.4);
      flare(c,(j-2)*8,0,8,h,(j-2)*(1-u),sin(9*u+j),j===2);
     }
   });
   for(let j=0;j<7;j++){
    const k=j+Math.floor(l),s=rand(k+1),q=clamp(u*(1.18+s*.57));
    const px=x+(j-3)*20*q,py=y-(31+s*51)*4*q*(1-q)+q*12;
    if(q<=0||q>=1)continue;
    group(c,px,py,q*(j%2?4:-4)+j,(.49+s*.62)*pulse(q),()=>{
      halo(c,0,0,24,'#ff4300',1);
      art(c,'M-10-6L-1-13 10-8 13 2 5 13-7 9-13 1Z','#271736','#761721',3);
      art(c,'M-10-6L-1-13 10-8 5-4 -5-2Z','#895069');
      art(c,'M-12-1L-5-3 0 1 6-6 5 2 12 3 6 6 4 12 1 4 -5 1Z','#ff5800','#b33a08',1.8);
      art(c,'M-7-2L0 2 4-2 2 4Z','#fff33d');
    });
   }
 }
 scatter(t,16,256,end,(i,u,b)=>{
  const [x,y]=at(b);
  group(c,x+(rand(i+3)-.5)*37*u,y-2-u*24,u*2,Math.max(.1,pulse(u)),()=>{
   poly(c,[[-5,0],[1,-8],[6,1],[0,6]],i%2?'#ffe535':'#ff9611','#b5300c',2);
  });
 });
}
// Fogo-fátuo. Dois espíritos com caudas líquidas fazem órbitas opostas.
function wisp(c,x,y,k,t,scale){
 group(c,x,y,.34*sin(t*.017+k),scale,()=>{
   const bend=cos(t*.021+k)*14;
   halo(c,0,0,35,'#007aff',.82);
   c.beginPath();c.moveTo(-16,6);
   c.bezierCurveTo(-23,-8,-12,-11,-14,-24);c.quadraticCurveTo(-10,-24,-6,-15);
   c.bezierCurveTo(-5,-27,9+bend,-30,bend,-45);
   c.bezierCurveTo(24+bend,-29,6,-20,15,-14);c.lineTo(18,-24);
   c.bezierCurveTo(31,-4,12,21,-3,16);c.quadraticCurveTo(-13,15,-16,6);
   ink(c,ramp(c,0,-41,0,15,['#fff','#4effff','#18bfff','#2540ff','#5711b7']),'#16167a',3.5);
   art(c,'M-14 4Q-11-8 3-24Q0-12 10-11L15-15Q22 10 3 12Q-10 14-14 4Z','#42fbff');
   oval(c,2,1,12,10,'#1151ba','#3120aa',1.9);
   for(const d of [-1,1])oval(c,3+5*d,-1,2.5,4.7,'#fffbd2');
   art(c,'M-16 4Q-19-6-14-10Q-15 0-10 5Z','#fff');
 },scale);
}
function spirits(c,at,t,end){
 const [x,y]=at(t);
 halo(c,x,y-10,60,'#45ffff',.67,.69);
 for(let k=0;k<2;k++){
   const move=ms=>{
     const a=ms*.0145+PI*k;
     const [x,y]=at(ms);
     return [x+44*cos(a)-16,y-13+21*sin(a)-10*cos(a*.82+k)];
   };
   const curve=pathAt(26,u=>move(Math.max(0,t-u*190)));
   ribbon(c,curve,u=>8*(1-u),'#2364ff','#29178c',1.9);
   ribbon(c,curve,u=>4*(1-u),'#4dfffc');
   ribbon(c,curve,u=>2*(1-u),'#fff');
   const [a,b]=move(t);
   wisp(c,a,b,k,t,.81+.15*sin(t*.0145+PI*k));
 }
 scatter(t,30,401,end,(i,u,b)=>{
   const [a,b0]=at(b);star(c,a+sin(i)*35*u,b0-u*(27+39*rand(i)),pulse(u)*6.5,u*1.1,'#fff','#00aeeb');
 });
}

// Ninja carmesim
function shuriken(c,x,y,a,s){
 group(c,x,y,a,s,()=>{
   for(let k=0;k<4;k++){
     c.rotate(PI/2);
     art(c,'M-11 1Q-14-19 0-30Q0-14 16-10L10 5Z',ramp(c,-10,-20,11,2,['#c3efff','#fff','#7486a8','#0c1338']),'#090e28',3.2);
     art(c,'M0-28Q-4-11 15-9L5-2-6-4Z','#354071');
     art(c,'M-1-24Q-9-17-9-7L-5-10Z','#fff');
   }
   oval(c,0,0,11,11,'#ffc525','#160d35',3.4);
   oval(c,0,0,7,7,tint(c,'#ffb082','#ff1f29','#840c46',7),'#501037',1.7);
   oval(c,-2,-2,2.2,1.8,'#fff');
 });
}
function rouge(c,at,t,end){
 for(const k of [-1,1]){
   const pts=pathAt(28,u=>{
     const [x,y]=at(Math.max(0,t-327*u));
     return [x-42*u,y-24+k*12*sin(PI*u)+10*sin(t*.021-6*u+k)*u];
   });
   ribbon(c,pts,u=>8-6*u,'#ff233c','#680c2b',3.6);
   ribbon(c,pts,u=>3-2*u,k===1?'#ffbf2a':'#ff7a6e');
 }
 const [x,y]=at(t);
 const a=t*.014;
 cut(c,x,y-16,a,3.8,57,4.2,'#ff295b',.48);
 for(let j=0;j<2;j++){
  const p=a+PI*j;
  const dx=x+48*cos(p),dy=y-15+23*sin(p);
  shuriken(c,dx,dy,t*.024+j,.74+.2*sin(p));
  star(c,dx-11,dy-7,6+3*sin(2*p),0,'#fff','#3f81df');
 }
 scatter(t,33,335,end,(i,u,b)=>{
  const [x,y]=at(b);
  star(c,x-32*u,y-62*u*rand(i+16),pulse(u)*6.5,u*2,'#fff','#ff433c');
 });
}
function flower(c,x,y,r,s){
 group(c,x,y,r,s,()=>{
   for(let i=0;i<5;i++){
    c.rotate(tau/5);
    art(c,'M0 0C-12-5-9-19-3-17L0-14L3-17C11-17 10-4 0 0Z',tint(c,'#fff6f8','#ff9ad5','#f21b95',16),'#9b126e',1.9);
    art(c,'M0-1L-2-11L0-8L3-11Z','#e64099');
   }
   oval(c,0,0,4,4,'#ffe12e','#b3313b',1.6);
   oval(c,-1,-1,1.65,1.65,'#fff');
 });
}
function sakura(c,at,t,end,lands){
 const [x,y]=at(t),q=t*.014;
 halo(c,x,y-20,63,'#ff7ac7',.73);
 for(const k of [-1,1]){
   const pts=pathAt(24,u=>{
     const [a,b]=at(Math.max(0,t-360*u));
     return [a-u*30,b-8-32*u+k*(16+u*8)*sin(q-6*u)];
   });
   ribbon(c,pts,u=>6*(1-u),'#fff5ed','#dc317f',3.9);
 }
 for(const l of [0,...lands]){
   const f=(t-l)/498;if(f<0||f>=1)continue;
   const [x,y]=at(l);
   flower(c,x-8-16*f,y-46*f,f*2,1.38*pulse(f));
   cut(c,x,y-13,-3+out(f)*3.8,3.28*(1-f),22+f*50,5*pulse(f),'#fc63d4',-.67);
 }
 scatter(t,23,520,end,(i,u,b)=>{
   const [x,y]=at(b);
   const a=i+u*5;
   group(c,x+u*(cos(a)*39-14),y+u*(sin(a)*36-49),a,(.52+.46*rand(i))*pulse(u),()=>{
    art(c,'M0 9Q-13-4-3-11L0-8L4-10Q11-3 0 9Z',tint(c,'#fff','#ffacdf','#fe348b',11),'#b42e77',1.7);
    art(c,'M0 5L-2-4L0-2Z','#fff');
   });
 });
 flower(c,x-40+cos(q)*8,y-21+sin(q)*12,q*.59,.82);
}
function raven(c,x,y,a,size){
 group(c,x,y,.11*sin(a),size,()=>{
  for(const side of [-1,1]){
   group(c,0,0,0,side,()=>{
    group(c,0,0,-.6-.69*sin(a),1,()=>{
     art(c,'M0 0Q5-16 21-12L37-17L34-10L29-7L32-5L25-1L26 2L11 7Z',tint(c,'#7e68fa','#26205b','#090e28',14),'#07062c',2.6);
     art(c,'M1-2Q12-15 23-10L32-13L25-7L15-6L11-3Z','#998dff');
     art(c,'M7 0L27-4L14 2Z','#4b44cb');
    });
   },1);
  }
  art(c,'M-6 4L-10 17L-2 14L4 18L8 6Z','#221866','#0a082b',2.5);
  oval(c,0,0,10,12,tint(c,'#5141b6','#171439','#050923',10),'#04051e',2.3);
  poly(c,[[2,-3],[15,0],[6,4]],'#ffca4d','#110e32',1.7);
  art(c,'M-4-8L7-5Q2 2-4-8Z','#83fff8','#252057',1.6);
 });
}
function ravens(c,at,t,end){
 const [x,y]=at(t);
 halo(c,x,y,58,'#4631bb',.73);
 scatter(t,123,530,end,(i,u,b)=>{
   const [a,z]=at(b);
   const dir=i%3?1:-1;
   const xx=a-34*u+dir*(20+30*u)*cos(u*3.6+i),yy=z-14-(50+24*rand(i))*u;
   fade(c,clamp(5*u)*clamp(4-4*u),()=>raven(c,xx,yy,t*.032+i,.82-.22*u));
 });
 scatter(t,45,348,end,(i,u,b)=>{
   const [a,z]=at(b);
   const x=a-18*u+30*u*sin(i+u*4),y=z+24*u*sin(i*3+u*2);
   group(c,x,y,i*.5+u*3,pulse(u),()=>{
     art(c,'M0 11Q-13-7 4-16L6-7L2-3L7-5L6 1Z','#211456','#100f2d',2);
     art(c,'M1 7Q-5 1 4-12L0-1Z','#9067ff');
   });
 });
 cut(c,x,y-12,t*.021,2.9,40,3.8,'#7665ff',.47);
}
export function trail(c,mode,index,pose,t,end,lands){
 if(t<0||t>=end+500)return;
 const at=ms=>pose(Math.min(end,Math.max(0,ms)));
 c.save();c.lineJoin=c.lineCap='round';
 const fn=(mode==='fire'?[phoenix,magma,spirits]:[rouge,sakura,ravens])[index];
 fade(c,clamp(t/105)*clamp((end+424-t)/395),()=>fn(c,at,t,end,lands));
 c.restore();
}

// As três animações de captura usam u=0 no instante em que o rival é atingido.
function shock(c,u,bolt,base){
 if(u<0||u>=1)return;
 const f=out(u*1.1);
 fade(c,1-u*u,()=>{
  ring(c,0,0,12+f*82,u*6,6*(1-u)+1,'#fff',base,5.85,.31);
  ring(c,0,0,10+f*65,-u*7,4*(1-u)+1,bolt,base,3.7,.35);
  for(let i=0;i<9;i++){
    const a=tau*i/9+.22*sin(u*4),s=17+f*25;
    group(c,0,0,0,1,()=>{
     channel(c,branch(s*cos(a),s*sin(a),a,f*(37+rand(i)*35),i*31+Math.trunc(u*7)),clamp(u*6),3.7*(1-u)+.15,base==='#7f17ef');
    },.56);
  }
 });
 for(let j=0;j<17;j++){
   const a=j*2.4,d=26+(32+50*rand(j))*f;
   const x=cos(a)*d,y=sin(a)*d*.59-44*u+53*u*u;
   star(c,x,y,(4+5*rand(j+83))*pulse(u),a+u, j%3?'#fffde7':bolt,base);
 }
}
function hammer(c,u){
 fade(c,clamp((u+.76)*3)*clamp((.83-u)*3),()=>{
  const fall=clamp((u+.56)/.56)**2.65;
  const bounce=clamp(u/.76);
  const x=(1-fall)*46-11+13*bounce,y=-39-(1-fall)*58-39*sin(bounce*PI);
  const spin=-(1-fall)*1.58+.12+.31*sin(bounce*PI);
  halo(c,x,y,77,'#20dfff',.88);
  for(let i=0;i<5;i++)channel(c,branch(x,y,i*1.25+u*.88,73+i*3,i+Math.floor(u*12)),1,3.1);
  group(c,x,y,spin,.9,()=>{
   group(c,0,-3,.65,1,()=>{
     art(c,'M-7-67L-7 0H7V-67Z','#882b0b','#201025',4);
     for(let i=0;i<4;i++)stroke(c,[[-7,-31-i*8],[7,-37-i*8]],4,'#ffb500');
     art(c,'M-12-73L-8-80H8L12-73 9-66H-9Z','#ffbd0a','#25112c',3);
   });
   const gold=tint(c,'#fffd9c','#ffc000','#cf4a04',23);
   art(c,'M-52-17L-40-28H41L52-17V17L41 28H-40L-52 17Z',tint(c,'#d3ffff','#37acff','#351997',25),'#0c1132',5);
   for(const d of [-1,1])group(c,0,0,0,d,()=>{
    art(c,'M27-29H42L52-18V18L42 29H27Z',gold,'#361436',3.9);
    art(c,'M29-24H40L48-16H29Z','#fff5b6');
    art(c,'M36 21L46 15V0H35Z','#ef7902');
   },1);
   art(c,'M-23-16L0-25 23-16V14L0 25-23 14Z','#123b91','#66f7ff',3);
   art(c,'M0-20H16L4-3H15L-11 24-4 4H-14Z',gold,'#0c174c',3);
   art(c,'M2-17H10L-7 1Z','#fffbc5');
   star(c,31,-22,8+2*sin(u*21),u*.8,'#fff','#ffc600');
  });
 });
 if(u>=0){
   halo(c,0,0,80,'#18cfff',.74*(1-u),.46);shock(c,u,'#78fdff','#055aff');
   fade(c,1-u*2,()=>star(c,0,0,35*pulse(u*2),.13,'#fff','#34eaff'));
 }
}
function tesla(c,u){
 const g=clamp((u+.82)*1.45)*clamp((.88-u)*2.4);
 if(g<=0)return;
 const r=(30+11*sin(PI*clamp((u+.05)*3)))*g;
 const y=-21-43*(1-clamp((u+.48)/.58)**2);
 const a=u*6.2;
 halo(c,0,y,105,'#5601ea',.92*g);
 for(let k=0;k<3;k++){
   group(c,0,y,a+k*PI/3,1,()=>{
     ring(c,0,0,r*1.72,k*2+a*2,4,'#ffebff','#7f17ef',5.32,.38);
     const theta=k*2+a*2;
     star(c,r*1.72*cos(theta),r*.654*sin(theta),9*g,theta,'#fff','#ff32eb');
   });
 }
 group(c,0,y,0,g,()=>{
   const R=r/g;
   const grad=c.createRadialGradient(-9,-8,0,0,0,R);
   ['#fff8ff','#ff8ffc','#bc22ff','#6602ce','#230576'].forEach((x,i)=>grad.addColorStop(i/4,x));
   oval(c,0,0,R,R,grad,'#27104d',4);
   oval(c,0,0,R-3,R-3,null,'#eea0ff',2);
   for(let j=0;j<7;j++){
     const angle=a*.54+j*tau/7;
     const pts=pathAt(8,k=>{
       const b=angle+.34*sin(k*8-u*18+j);
       return [cos(b)*k*(R-2),sin(b)*k*(R-2)];
     });
     stroke(c,pts,4.5,'#f346ff');stroke(c,pts,2.1,'#fff7ff');
   }
   star(c,0,0,13+sin(a*2)*3,a,'#fff','#ffcfff');
   oval(c,-10,-R*.56,7.1,3.9,'#fffafa');
 });
 if(u>=-.08){
   const q=clamp(u+.08);
   for(let j=0;j<6;j++){
     const angle=j*tau/6+.28+a*.17;
     const d=27+61*out(q*3),e=angle+sin(a+j)*.31;
     const pts=branch(r*cos(e),y+r*sin(e),angle,d,31*j+Math.floor(q*11));
     channel(c,pts,out(q*6),g*3.1,true);
     if(q>.21)star(c,...pts.at(-1),5*g,a,'#fff','#922bff');
   }
 }
 if(u>=0)shock(c,u,'#ffb1ff','#7f17ef');
}
function storm(c,u){
 const amp=clamp((u+.86)*3)*clamp((.9-u)*3);
 const x=26*cos(u*5.6)*clamp(-u*2)+4*sin(u*37),y=-111+sin(u*11)*5;
 if(u>=-.06&&u<.88){
  const q=clamp((u+.06)/.94);
  fade(c,clamp(q*7)*clamp((1-q)*3),()=>{
    halo(c,0,-10,79,'#ffd310',.9);
    for(const d of [-1,1]){
      const p=[[x+25*d,y+15],[45*d,-67],[32*d,-63],[d*(58+8*sin(21*u)),-36],[49*d,-34],[d*64,1]];
      stroke(c,p,10,'#562162');stroke(c,p,6,'#ff9600');stroke(c,p,2.4,'#fffcc2');
    }
    group(c,0,0,0,1+sin(q*13)*.18,()=>{
     art(c,'M-5-111H26L3-67 21-72-5-33 6-35 0 0-20-17-7-17-25-45-8-48-22-43Z',tint(c,'#fff38a','#ffc600','#fb5400',70),'#311345',5);
    },1);
    const b=sin(19*u)*5;
    const pts=[[-2+b,y+11],[27+b,y+11],[1,-66],[24,-73],[-2+b,-30],[12,-34],[0,0],[-13,-21],[-5,-23],[-24,-48],[-7,-53],[-23,-49]];
    poly(c,pts,ramp(c,0,y,0,1,['#ffffb3','#ffdc00','#ff8100']),'#682009',2.8);
    poly(c,[[7+b,y+17],[18+b,y+17],[-8,-60],[13,-66],[-8,-32],[-3,-36],[-13,-49],[-3,-57],[-14,-55]],'#fffddd');
  });
 }
 group(c,x,y,-.064*sin(u*13),amp,()=>{
  const cloud='M-51 14C-70 10-63-17-42-14C-42-31-21-37-9-25C-2-47 32-41 34-20C56-26 69 0 55 13Q45 25 23 18Q3 31-21 20Q-45 27-51 14Z';
  art(c,cloud,tint(c,'#959dff','#574b99','#222051',34),'#170e38',4.8);
  art(c,'M-57-1Q-54-13-38-9Q-37-30-11-20Q2-45 24-26Q1-32-5-12Q-28-22-32-4Q-49-9-57-1Z','#d6edff');
  art(c,'M-31-6L-6 1Q-12 17-25 9ZM31-6L6 1Q12 17 25 9Z','#ffe219','#151238',3.8);
  for(const d of [-1,1])oval(c,d*18,4,4.9,2.6,'#fffed4');
  stroke(c,[[-6,14],[0,11],[6,14]],3,'#140c39');
 });
 if(u>=0){
  const d=out(u*2.1);
  fade(c,1-u,()=>{
   ring(c,0,0,15+74*d,u*5,6,'#ffffb5','#ef6e0b');
   for(let i=0;i<12;i++){
     const a=tau*i/12,s=26+d*(53+21*rand(i));
     const x=cos(a)*s,y=sin(a)*s*.56;
     star(c,x,y,12*pulse(u),u*2.6,'#fff99e','#fa6604');
   }
  });
 }
}
export function strike(c,index,u){
 if(u<-.86||u>=1)return;
 c.save();c.lineJoin=c.lineCap='round';
 halo(c,0,-31,132,'#170b4f',.77*clamp((u+.86)*3)*clamp((1-u)*3));
 [hammer,tesla,storm][index](c,u);c.restore();
}
