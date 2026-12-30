// Acervo de prévias do Ludo Rivals. Reprodução isolada da partida.
import {halo,star,rand,mix,clamp,oval,ramp,out} from './base148.js';
const {sin,cos,PI}=Math,tau=PI*2;
const cells=[[12,19,402,394],[435,29,385,366],[845,67,398,308],
 [39,431,355,378],[428,431,395,381],[849,428,390,367],
 [12,870,399,352],[442,826,352,413],[861,835,379,391]];
const gfx=[];
export function stock(img){
 for(const [x,y,w,h] of cells){
   const a=document.createElement('canvas');a.width=w;a.height=h;
   a.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);gfx.push(a);
 }
}
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const bell=t=>sin(PI*clamp(t));
const envelope=(t,a,b,c,d)=>ease((t-a)/(b-a))*ease((d-t)/(d-c));
function part(c,i,x,y,w,angle=0,flip=false,alpha=1){
 if(w<.45||alpha<.001)return;
 const img=gfx[i],h=w*img.height/img.width;
 c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(angle);if(flip)c.scale(-1,1);
 c.drawImage(img,-w/2,-h/2,w,h);c.restore();
}
function burst(c,t,shade,n=13){
 const f=clamp(t),a=bell(f);
 if(!a)return;
 for(let i=0;i<n;i++){
  const u=i*tau/n-.25+.15*sin(t*7+i),r=(88+48*rand(i))*out(f);
  const x=cos(u)*r,y=sin(u)*r*.57-31-57*f+81*f*f;
  const size=(4+8*rand(15+i))*a;
  halo(c,x,y,size*2,shade,.77);
  star(c,x,y,size,u+f*4,'#fffac9',shade);
 }
}
function mist(c,t,scale=1){
 for(let i=0;i<7;i++){
  const u=clamp(t-rand(i)*.25),a=bell(u);
  if(!a)continue;
  const angle=i*2.4+.19*u,r=(65+39*rand(i+32))*out(u)*scale;
  part(c,5,cos(angle)*r,-28+sin(angle)*r*.5-14*u,(23+19*rand(i+8))*a*scale,angle-u*1.4,i%2,.94*(1-u*u));
 }
}
function shark(c,t){
 const f=envelope(t,-.61,-.31,.66,1.11);
 if(!f)return;
 const surge=envelope(t,-.16,.04,.47,.89),up=clamp((t+.13)/.82);
 const y=-6-69*bell(up),x=-30+62*up;
 halo(c,0,-22,104*f,'#028cff',.87,.65);
 oval(c,0,8,68*f,17*f,ramp(c,0,-6,0,28,['#061288','#0288ff','#91ffff']),'#0352c0',2.2*f);
 oval(c,0,6,58*f,10*f,'#08329b','#72fbff',3*f);
 const a=clamp((t+.62)/.55);
 part(c,2,-80+85*a,-8-8*bell(a),72*bell(a),-.14+sin(7*a)*.11);
 for(const d of [-1,1]){
   const q=clamp((t+.08+(d+1)*.022)/.88);
   const r=bell(q)**.62;
   part(c,1,d*(39+28*out(q)),-11-31*bell(q),89*r,d*(.3-.9*q),d===1);
 }
 c.save();
 c.beginPath();c.rect(-150,-220,300,230);c.clip();
 part(c,0,x,y,117*surge,-.54+.97*up);
 c.restore();
 const r=clamp((t+.02)/.93);
 for(let j=0;j<17;j++){
   const z=clamp(r*(1+.5*rand(j))),v=bell(z),d=j%2?1:-1;
   const px=d*(26+(59+39*rand(7+j))*z),py=5-(34+rand(78+j)*70)*4*z*(1-z);
   const w=(3+rand(33+j)*5)*v;
   if(w<.15)continue;
   oval(c,px,py,w,w*1.24,ramp(c,px,py-w,px,py+w,['#e1fff9','#26ddff','#2673fa']),'#0d3b95',1.8);
   oval(c,px-.2*w,py-.47*w,w*.39,w*.32,'white');
 }
 burst(c,t+.025,'#03c3ff',8);
}
function punch(c,t){
 const f=envelope(t,-.54,-.29,.59,1.03);
 if(!f)return;
 const v=clamp((t+.155)/.22),rebound=clamp((t-.065)/.81);
 const strength=v**3*(1-ease(rebound))+.13*sin(4*PI*rebound)*(1-rebound);
 const x=-37+40*strength,y=12-71*strength+5*sin(t*25);
 halo(c,0,-27,99*f,'#ff6700',.91);
 const r=clamp((t+.044)/.67);
 const burstWidth=171*ease(r/.25)*(1-ease((r-.62)/.38));
 part(c,4,5,-43,burstWidth,-.21+.38*r);
 mist(c,t*1.24);
 c.save();c.translate(-54,24);c.rotate(.53);
 oval(c,0,0,30*f,9*f,'#be2614','#4c171b',3);
 for(let i=0;i<4;i++){
  const cy=-(i+1)*(2+10*strength);
  oval(c,0,cy,15*f,6*f,null,'#111139',7*f);
  oval(c,0,cy,15*f,6*f,null,ramp(c,-14,0,12,0,['#c9f1ff','#3e498f','#fff','#6986bd']),4.4*f);
 }
 c.restore();
 part(c,3,x,y,(70+18*strength)*f,.42+.23*sin(t*13));
 burst(c,t*1.2,'#ff8309');
}
function magic(c,t){
 const f=envelope(t,-.61,-.29,.76,1.13);
 if(!f)return;
 const w=ease((t+.43)/.46);
 halo(c,0,-36,116*f,'#7e19e8',.92);
 const angle=-1.81+.92*w+.13*sin(t*20),px=62+24*(1-w),py=-54-35*(1-w);
 const size=65*f;
 part(c,8,px,py,size,angle);
 const tip=angle-PI*.25;
 star(c,px+cos(tip)*size*.43,py+sin(tip)*size*.43,11*f,t*3,'#fff','#ffb70e');
 const pulse=bell((t+.10)/.42);
 halo(c,0,-40,83*pulse,'#ffcdff',1);
 mist(c,(t+.05)*1.49,.92);
 const pop=envelope(t,-.026,.186,.56,.87);
 const jump=bell((t+.06)/.79);
 const dx=9*sin(t*10),dy=-26-42*jump;
 const width=(90+7*sin(t*16))*f;
 const top=-2-6*jump;
 part(c,6,0,top,width);
 // A borda anterior da cartola cobre o corpo enquanto o coelho emerge.
 c.save();
 c.beginPath();c.rect(-100,-184,200,184+top-width*.12);c.clip();
 part(c,7,dx*pop,dy-11,71*pop,-.14+.15*sin(t*14));
 c.restore();
 for(let i=0;i<7;i++){
   const u=clamp(t*1.08+.15-.024*i);
   const a=t*7+tau*i/7;
   const r=54+25*bell(u);
   const x=r*cos(a),y=top-68*u+31*sin(a);
   star(c,x,y,9*bell(u),a,'#fffdd2',i%2?'#f49000':'#ee45ff');
 }
 burst(c,t,'#ff78f8',8);
}
export function impact(c,i,t){
 if(t<-.63||t>1.14)return;
 c.save();c.lineJoin=c.lineCap='round';
 halo(c,0,-18,144,'#120632',.65*envelope(t,-.55,-.18,.47,1.07));
 [shark,punch,magic][i](c,t);c.restore();
}
