// Acervo de prévias do Ludo Rivals. Reprodução isolada da partida.
import {halo,star,clamp,mix,rand,out,oval,poly,ramp} from './ink.js';
const {PI,sin,cos}=Math,TAU=PI*2;
const sprites=[];
let resolution=1;
const S={wing:0,magma:1,wisp:2,flame:3,star:4,flower:5,raven:6,scarlet:7,hammer:8,orb:9,cloud:10,thunder:11,shock:12,arc:13,rock:14,feather:15};
const ease=u=>clamp(u)**2*(3-2*clamp(u));
const pulse=u=>Math.pow(Math.max(0,sin(PI*clamp(u))),.76);
const rise=(u,attack=.16,release=.67)=>ease(u/attack)*ease((1-u)/(1-release));
const color=(c,a,callback)=>{if(a<=.001)return;const was=c.globalAlpha;c.globalAlpha*=clamp(a);callback();c.globalAlpha=was};
export function loadPaintedParts(sheet,rects){
 for(const [x,y,w,h] of rects){
   const el=document.createElement('canvas');el.width=w;el.height=h;
   const ctx=el.getContext('2d');
   if(x===625||x===926){ctx.beginPath();if(x===625){ctx.moveTo(0,0);ctx.lineTo(341,0);ctx.lineTo(341,214);ctx.lineTo(275,295);ctx.lineTo(0,295)}else{ctx.moveTo(0,274);ctx.lineTo(64,0);ctx.lineTo(w,0);ctx.lineTo(w,h);ctx.lineTo(0,h)}ctx.closePath();ctx.clip()}
   ctx.drawImage(sheet,x,y,w,h,0,0,w,h);
   // Smooth rotation on tiny tiles by prefiltering instead of sampling 300px at 12px.
   const sizes=[el];
   while(sizes.at(-1).width>20){
     const prev=sizes.at(-1),small=document.createElement('canvas');
     small.width=Math.round(prev.width/2);small.height=Math.round(prev.height/2);
     small.getContext('2d').drawImage(prev,0,0,small.width,small.height);
     sizes.push(small);
   }
   sprites.push(sizes);
 }
}
// All anchors are specified in the artist's coordinate system. Keep proportions
// and move each part on its own pivot, e.g. a wing at the pawn's shoulder.
function part(c,key,x,y,width,rotation=0,ax=.5,ay=.5,flip=false,opacity=1){
 const chain=sprites[key],pixels=width*resolution;
 if(!chain||pixels<1.15||opacity<.015)return;
 let tile=chain[0];
 for(let i=1;i<chain.length&&chain[i].width>=pixels*.94;i++)tile=chain[i];
 const h=chain[0].height/chain[0].width*width;
 c.save();c.translate(x,y);c.rotate(rotation);
 if(flip)c.scale(-1,1);
 c.globalAlpha*=clamp(opacity);c.drawImage(tile,-width*ax,-h*ay,width,h);c.restore();
}
function pop(c,x,y,r,a,c1,c2){
 if(r<.9)return;
 halo(c,x,y,r*1.82,c2,.6);star(c,x,y,r,a,c1,c2);
 if(r>5)star(c,x,y,r*.62,a+.27,'#ffffff',c1);
}
function particles(t,step,life,last,draw){
 for(let i=Math.floor(Math.min(t,last)/step);i>=0&&t-step*i<life;i--){
   const born=i*step,u=(t-born)/life;
   if(u>0&&u<1)draw(i,u,born);
 }
}
function bursts(t,lands,life,draw){
 for(const [i,ms] of [0,...lands].entries()){
   const u=(t-ms)/life;
   if(u>=0&&u<1)draw(i,u,ms);
 }
}
function glints(c,at,t,end,rgb){
 particles(t,43,350,end,(i,u,b)=>{
   const [x,y]=at(b),s=rand(i+140);
   pop(c,x-6-(10+46*s)*u,y-2-(20+45*rand(i))*u+7*sin(5*u+i),(.75+s)*4.6*pulse(u),.65*u,'#fffde1',rgb);
 });
}
// Rising feathers, sparks and flame jets are emitted by the jump itself.
function phoenix(c,at,t,end,lands){
 const [x,y]=at(t),heat=sin(t*.02244-.48);
 halo(c,x,y-4,84,'#ff5e00',.87,.8);
 bursts(t,lands,405,(i,u,ms)=>{
   const [a,b]=at(ms),e=pulse(u);
   halo(c,a,b,57*e,'#ff4a04',.85,.45);
   for(const dir of [-1,1]){
     const v=out(u),px=a+dir*v*31,py=b+2-v*12-6*u;
     part(c,S.flame,px,py,31*e,-dir*(.75+.76*u),.53,.48,dir<0,1-u*u);
   }
 });
 glints(c,at,t,end,'#ff9300');
 for(const side of [-1,1]){
   const beat=sin(t*.02244-.48);
   const sx=x+side*6,sy=y-10+4*beat;
   part(c,S.wing,sx,sy,75+3*beat,side*(.29-.39*beat),.09,.85,side<0);
   pop(c,x+side*45,sy-23-26*heat,4+2*sin(t*.03+side),-.13,'#fff8a0','#ffa312');
 }
}
function volcano(c,at,t,end,lands){
 const [x,y]=at(t);
 halo(c,x,y-5,53,'#ff6100',.71,.74);
 bursts(t,lands,492,(i,u,ms)=>{
   const [a,b]=at(ms),size=rise(u,.18,.36),k=pulse(u);
   halo(c,a,b,69*k,'#ff4100',.93,.65);
   // A fresh eruption expands out of the landing pad. The rocks have their own arcs.
   part(c,S.magma,a,b+12,77*size,-.05+.09*sin(u*7),.5,.94,i%2>0,1-u**4);
   for(const dir of [-1,1]){
    const v=clamp((u-.035)*(dir>0?1.18:1)),toss=4*v*(1-v),dx=dir*(8+49*v),dy=(dir>0?74:55)*toss+4;
    part(c,S.rock,a+dx,b-dy,(dir>0?25:19)*pulse(v),dir*(v*5-1));
   }
 });
 particles(t,30,312,end,(i,u,b)=>{
   const [a,z]=at(b),v=rand(i*4),up=(32+v*34)*u;
   const px=a+(v*57-37)*u,py=z-up;
   halo(c,px,py,10*pulse(u),'#ff3100',.93);
   oval(c,px,py,3.5*pulse(u),4.3*pulse(u),'#ffef67','#ff6d00',1.8*pulse(u));
 });
}
function spirits(c,at,t,end,lands){
 const [x,y]=at(t);
 const a=t*.0128,dist=50+sin(a*.96)*7;
 halo(c,x,y-8,83,'#13ccff',.64,.72);
 for(const k of [0,1]){
   const p=a+PI*k,depth=sin(p),d=cos(p);
   const px=x+dist*d-11,py=y-17+26*depth+10*cos(p*1.8);
   const size=46+depth*6;
   halo(c,px,py,49,'#037aff',.93);
   part(c,S.wisp,px,py,size,.16*sin(2*p),.49,.58,false);
 }
 bursts(t,lands,430,(i,u,ms)=>{
   const [a,b]=at(ms);
   halo(c,a,b+1,57*pulse(u),'#24f6ff',.64,.27);
   for(let j=0;j<4;j++){
     const seed=i*4+j,r=rand(seed+52);
     const dx=sin(4.57*j+2)*out(u)*39;
     pop(c,a+dx,b+4-4*u*(1-u)*(17+39*r),pulse(u)*(3+4*r),.3-u,'#c9ffff','#008aff');
   }
 });
 glints(c,at,t,end,'#14cfff');
}


// Ninja — each footfall releases a new pair of blades. A flash catches the bevel.
function blades(c,at,t,end,lands){
 const [x,y]=at(t),a=t*.0106;
 halo(c,x,y-13,84,'#db1934',.65,.82);
 bursts(t,lands,343,(i,u,ms)=>{
   const [a,b]=at(ms),q=ease(u);
   halo(c,a,b,41*pulse(u),'#ff7900',.73,.41);
   for(const d of [-1,1]){
     const v=rand(41+i*13+d);
     pop(c,a+d*(17+23*q),b-(32+21*v)*pulse(u),pulse(u)*8,u,'#fff7cc','#ff373e');
   }
 });
 for(const d of [-1,1]){
   const p=a+(d===1?0:PI);
   const z=sin(p),b=cos(p);
   const px=x-9+55*b,py=y-17+25*z+6*b;
   const s=35+7*z;
   const swing=1-.54*Math.abs(z);
   halo(c,px,py,32,'#ff2445',.87);
   part(c,S.scarlet,px,py,s*1.47,-PI/2+Math.atan2(25*b,-55*z)+.21,.50,.59,false,.88*swing);
   part(c,S.star,px,py,s,t*.018+d*.48);
   pop(c,px-8,py-9,7*(.5+.5*cos(t*.039+d)),.2,'#fff','#fff7c5');
 }
 glints(c,at,t,end,'#ff3c55');
}
function petal(c,x,y,size,a){
 if(size<.4)return;
 c.save();c.translate(x,y);c.rotate(a);c.scale(size/18,size/18);
 c.beginPath();c.moveTo(0,10);c.bezierCurveTo(-14,2,-8,-11,-3,-9);
 c.lineTo(0,-6);c.lineTo(3,-9);c.bezierCurveTo(10,-9,11,3,0,10);
 c.lineWidth=2.35;c.strokeStyle='#851147';c.stroke();
 c.fillStyle=ramp(c,-4,-5,5,6,['#fff7f6','#ffabd5','#ff61ad','#d62072']);c.fill();
 oval(c,-3,-4,1.65,2.24,'#fff');
 c.restore();
}
function blossoms(c,at,t,end,lands){
 const [x,y]=at(t);
 halo(c,x,y-22,81,'#ff4f9d',.58,.83);
 bursts(t,lands,614,(i,u,ms)=>{
   const [a,b]=at(ms);
   const sz=49*rise(u,.29,.39),dx=a-14*u-6*sin(u*PI),dy=b-3-41*u;
   halo(c,dx,dy,57*pulse(u),'#ff5395',.79);
   part(c,S.flower,dx,dy,sz,u*2.2+i,.5,.52);
   pop(c,dx-13,dy-11,7*pulse(u*1.8),u,'#fff','#ffce35');
   const open=clamp((u-.21)/.79);
   for(let j=0;j<5;j++){
    const ang=j*TAU/5+i+open*1.3;
    petal(c,dx+cos(ang)*42*out(open),dy+sin(ang)*36*out(open)-6*open,15*pulse(open),ang+1.5+open);
   }
 });
 for(const d of [-1,1]){
   const a=t*.013+d*PI/2,sz=22+6*sin(a);
   part(c,S.flower,x-4+cos(a)*44,y-29+sin(a)*31,sz,.007*t+d);
 }
 glints(c,at,t,end,'#ff94ad');
}
function ravens(c,at,t,end,lands){
 const [x,y]=at(t);
 halo(c,x,y-16,69,'#6716e3',.77,.89);
 bursts(t,lands,497,(i,u,ms)=>{
   const [x,y]=at(ms);
   const lift=out(u);
   halo(c,x,y-8,51*pulse(u),'#7022e7',.93,.65);
   for(let j=0;j<3;j++){
     const a=j*2+u*1.3+i;
     const px=x-14+cos(a)*42*lift,py=y-26*u+sin(a)*12-6;
     part(c,S.feather,px,py,(19+j*3)*pulse(u),u*3+i+j);
   }
 });
 // Flock drafts in two offset arcs. Do not trace the pawn path with a polyline.
 for(let j=0;j<2;j++){
   const a=t*.0105+PI*j;
   const [px,py]=at(Math.max(0,t-110-j*110));
   const sx=mix(px,x,.24)-36-j*24+11*cos(a);
   const sy=mix(py,y,.39)-30-14*sin(a)-j*15;
   const size=52+6*cos(a)-j*10;
   halo(c,sx,sy,42,'#862cff',.72);
   part(c,S.raven,sx,sy,size,.19*cos(a)+.085*sin(a*3.8),.56,.55);
   pop(c,sx+.27*size,sy-.06*size,3+sin(a*2)*1.4,.23,'#d5ffff','#03b7ff');
 }
}
export function trail(c,mode,index,pose,t,end,lands){
 if(t<0||t>=end+480)return;
 const at=ms=>pose(Math.min(end,Math.max(0,ms)));
 const fn=(mode==='fire'?[phoenix,volcano,spirits]:[blades,blossoms,ravens])[index];
 resolution=c.getTransform().a;
 c.save();c.lineJoin=c.lineCap='round';
 color(c,ease(t/118)*ease((end+391-t)/366),()=>fn(c,at,t,end,lands));
 c.restore();
}
function shower(c,u,tint,amount=9){
 if(u<=0||u>=1)return;
 const d=out(u*1.35);
 for(let j=0;j<amount;j++){
   const a=TAU*j/amount+.36,rad=(67+rand(j+19)*39)*d;
   const x=cos(a)*rad,y=sin(a)*rad*.31-31*pulse(u)+6*u;
   pop(c,x,y,(4+rand(j+52)*6)*pulse(u),.27+u,'#fffadc',tint);
 }
}
function aftershock(c,u,level=1){
 if(u<-.022||u>=.81)return;
 const p=(u+.022)/.832,flash=rise(p,.21,.37);
 halo(c,0,0,102*pulse(p),'#0087ff',.98,.46);
 halo(c,0,0,65*flash,'#baffff',.96,.51);
 part(c,S.shock,0,10,level*(54+76*out(p*1.8)),0,.5,.94,false,flash);
}
function hammer(c,u){
 const wind=ease((u+.84)/.42),drop=clamp((u+.35)/.38)**2.8,bounce=clamp((u-.03)/.61);
 const s=wind*ease(1-bounce**2);
 const x=27-37*drop+30*bounce,y=-91+63*drop-46*pulse(bounce);
 const r=.56-.97*drop+.72*bounce;
 const charge=ease((u+.52)/.48)*ease((.59-u)*2.6);
 halo(c,x,y,86*s,'#118aff',.94);
 aftershock(c,u,.91);
 if(u>0)shower(c,u,'#228bff');
 // Forks split from the metal just before the strike and snap out after impact.
 for(const side of [-1,1]){
   const h=35+35*charge+6*sin(u*24+side);
   part(c,S.arc,x+side*16,y-5,h,-side*(.12+sin(u*12)*.17),.15,.82,side<0,charge);
 }
 part(c,S.hammer,x,y,105*s,r,.41,.64);
 pop(c,x-21*s,y-19*s,(5+4*sin(u*16))*s,u,'#fffef8','#ffbe00');
}
function plasma(c,u){
 const q=clamp((u+.83)/1.59),s=rise(q,.32,.61);
 const down=ease((u+.39)/.45),recoil=ease((u-.16)/.61);
 const x=sin(u*24)*3,y=-83+45*down-30*recoil;
 const r=(35+9*pulse((u+.04)/.49)+2*cos(u*24))*s;
 halo(c,x,y,115*s,'#5409db',.96);
 halo(c,x,y,67*s,'#ff30f7',.95);
 // Individual branches are rooted under the sphere, with staggered discharge.
 for(let i=0;i<5;i++){
   const f=(u+.27-i*.032)/.8;
   if(f<0||f>1)continue;
   const k=rise(f,.36,.51);
   const angle=TAU*i/5+.36+.36*sin(f*6+i);
   const extent=(26+(47+8*sin(18*f+i))*k)*(1-.33*Math.abs(sin(angle))**3);
   const ox=cos(angle)*17,oy=sin(angle)*14;
   part(c,S.arc,x+ox,y+oy,extent,angle+.785,.08,.92,false,k);
 }
 part(c,S.orb,x,y,r*2.05,u*4.2);
 pop(c,x,y,r*(.33+.16*sin(u*18)),u*2,'#fff','#ff95f8');
 for(let i=0;i<4;i++){
   const a=u*8+i*PI/2;
   const dx=cos(a)*(r+11),dy=sin(a)*(r+9)*.86;
   pop(c,x+dx,y+dy,(5+2.2*sin(a))*s,a,'#fff','#fb6bff');
 }
 if(u>=0){
   halo(c,0,1,96*pulse(u),'#f55bff',.75,.37);
   shower(c,u,'#dc33ff');
 }
}
function storm(c,u){
 const s=rise((u+.85)/1.72,.29,.71);
 const x=14+sin(u*8)*13+2*sin(u*47),y=-104+sin(u*11)*5;
 halo(c,x,y,86*s,'#6640f9',.72);
 const hit=rise((u+.11)/.83,.17,.44);
 if(hit>.001){
   halo(c,0,-28,85*hit,'#ffa100',.94);
   halo(c,0,0,76*hit,'#ffec09',.94,.39);
   for(const d of [-1,1]){
     const v=rise((u+.04+(d===1?.089:0))/.59,.25,.63);
     part(c,S.thunder,x+31*d,y+7,v*(30+4*sin(u*31)),d*.13,.87,.10,d>0,v);
   }
   const k=hit*(1+.068*sin(u*23));
   part(c,S.thunder,0,1,87*k,-.36,.06,.96,false,hit);
   pop(c,0,-2,(23+6*sin(u*34))*hit,-.16,'#ffffdf','#ff9e00');
 }
 part(c,S.cloud,x,y,s*105,sin(u*16)*.076);
 if(u>=0)shower(c,u,'#ff8300',12);
}
export function strike(c,index,u){
 if(u<-.86||u>=1)return;
 resolution=c.getTransform().a;
 c.save();c.lineJoin=c.lineCap='round';
 const e=ease((u+.86)*3)*ease((1-u)*3);
 halo(c,0,-40,143,'#0a0449',.84*e);
 [hammer,plasma,storm][index](c,u);
 c.restore();
}
