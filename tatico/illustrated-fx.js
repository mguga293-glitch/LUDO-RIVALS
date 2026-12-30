import {halo,star,clamp,mix,rand,out,oval,ramp} from './rivals-vfx.js';
const {PI,sin,cos}=Math,TAU=PI*2;
import {loadSelected,selectedReady,phoenix as wings,spirits as wisps,badgeSelected} from './selecionados.js';
const sprites=[];
let resolution=1;
const S={wing:0,wisp:1,flame:2,star:3,flower:4,raven:5,scarlet:6,feather:7};
const ease=u=>clamp(u)**2*(3-2*clamp(u));
const pulse=u=>Math.pow(Math.max(0,sin(PI*clamp(u))),.76);
const rise=(u,attack=.16,release=.67)=>ease(u/attack)*ease((1-u)/(1-release));
const cells=[[0,0,312,310],[342,0,310,286],[684,0,318,216],[1026,0,301,300],[0,312,311,298],[342,312,341,295],[684,312,328,280],[1026,312,302,309]];
function loadPaintedParts(sheet){
 for(const [x,y,w,h] of cells){
   const el=document.createElement('canvas');el.width=w;el.height=h;
   const ctx=el.getContext('2d');
   if(x===342&&y===312||x===684&&y===312){ctx.beginPath();if(x===342){ctx.moveTo(0,0);ctx.lineTo(341,0);ctx.lineTo(341,214);ctx.lineTo(275,295);ctx.lineTo(0,295)}else{ctx.moveTo(0,274);ctx.lineTo(50,181);ctx.lineTo(64,0);ctx.lineTo(w,0);ctx.lineTo(w,h);ctx.lineTo(0,h)}ctx.closePath();ctx.clip()}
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
   const [x,y,dir=1]=at(b),s=rand(i+140);
   pop(c,x-dir*(4+(9+34*s)*u),y-2-(20+45*rand(i))*u+7*sin(5*u+i),(.75+s)*4.6*pulse(u),.65*u,'#fffde1',rgb);
 });
}
// Rising feathers, sparks and flame jets are emitted by the jump itself.
function phoenix(c,at,t,end,lands){
 const [x,y]=at(t),beat=sin(t*.02244-.48);
 const spread=ease(t/155)*(1-ease((t-end)/310));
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
   const sx=x+side*7,sy=y-16+2*beat;
   const size=(67+3*beat)*(.56+.44*spread),angle=.33-.37*beat-.38*(1-spread);
   part(c,S.wing,sx,sy,size,side*angle,.09,.85,side<0);
   // A luz acompanha a pena externa mesmo quando as asas se recolhem.
   const tip=angle-.69;
   pop(c,sx+side*size*.95*cos(tip),sy+size*.95*sin(tip),spread*(4+2*sin(t*.03+side)),-.13,'#fff8a0','#ffa312');
 }
}
function spirits(c,at,t,end,lands,front){
 const [x,y,dir=1]=at(t);
 const a=t*.0128,dist=44+sin(a*.96)*4;
 halo(c,x,y-8,83,'#13ccff',.64,.72);
 for(const k of [0,1]){
   const p=a+PI*k,depth=sin(p),d=cos(p);
   const px=x+dist*d-5*dir,py=y-19+28*depth+3*cos(p*2);
   const target=depth>0?front:c;
   halo(target,px,py,32,'#037aff',.72);
   part(target,S.wisp,px,py,31+depth*3,dir*.16*sin(2*p),.49,.58,dir<0);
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
function blades(c,at,t,end,lands,front){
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
   const px=x+46*b,py=y-18+30*z;
   const s=27+4*z,target=z>0?front:c;
   const swing=1-.54*Math.abs(z);
   halo(target,px,py,32,'#ff2445',.87);
   part(target,S.scarlet,px,py,s*1.47,-PI/2+Math.atan2(30*b,-46*z)+.21,.50,.59,false,.88*swing);
   part(target,S.star,px,py,s,t*.018+d*.48);
   pop(target,px-8,py-9,7*(.5+.5*cos(t*.039+d)),.2,'#fff','#fff7c5');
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
function blossoms(c,at,t,end,lands,front){
 const [x,y]=at(t);
 halo(c,x,y-22,81,'#ff4f9d',.58,.83);
 bursts(t,lands,614,(i,u,ms)=>{
   const [a,b]=at(ms);
   const sz=46*rise(u,.29,.39),dx=a+8*sin(i+u*PI)*u,dy=b-2-38*u;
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
   part(sin(a)>0?front:c,S.flower,x+cos(a)*39,y-21+sin(a)*26,sz,.007*t+d);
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
     const px=x+cos(a)*35*lift,py=y-26*u+sin(a)*12-6;
     part(c,S.feather,px,py,(19+j*3)*pulse(u),u*3+i+j);
   }
 });
 // Flock drafts in two offset arcs. Do not trace the pawn path with a polyline.
 for(let j=0;j<2;j++){
   const a=t*.0105+PI*j;
   const [px,py,dir=1]=at(t-65-j*65);
   const sx=mix(px,x,.52)+dir*(-28-j*19+6*cos(a));
   const sy=mix(py,y,.58)-34-11*sin(a)-j*14;
   const size=44+5*cos(a)-j*9;
   halo(c,sx,sy,42,'#862cff',.72);
   part(c,S.raven,sx,sy,size,dir*(.19*cos(a)+.085*sin(a*3.8)),.56,.55,dir<0);
   pop(c,sx+(dir<0?-1:1)*.27*size,sy-.06*size,3+sin(a*2)*1.4,.23,'#d5ffff','#03b7ff');
 }
}

const effects={phoenix,wisp:spirits,shuriken:blades,sakura:blossoms,ravens};
export const illustrated=theme=>Object.hasOwn(effects,theme);
let ready;
export function prepareIllustrations(theme){
 if(theme==='phoenix'||theme==='wisp')return loadSelected(theme);
 if(!theme)return Promise.all([prepareIllustrations('sakura'),loadSelected('phoenix','wisp')]).then(a=>a.every(Boolean));
 if(ready)return ready;
 const img=new Image();
 img.src='./assets/efeitos/movement147.webp';
 ready=img.decode().then(()=>{loadPaintedParts(img);return true}).catch(()=>{
   ready=null;sprites.length=0;return false;
 });
 return ready;
}
export function paintBadge(c,theme){
 if(selectedReady(theme)){badgeSelected(c,theme);return true;}
 if(!sprites.length)return false;
 resolution=c.getTransform().a;
 if(theme==='phoenix'){
   for(const sign of [-1,1])part(c,S.wing,80+2*sign,71,68,sign*.1,.06,.85,sign<0);
   part(c,S.flame,80,51,69,1.57);
 }else if(theme==='shuriken'){
   part(c,S.scarlet,79,48,109,.19);
   part(c,S.star,80,46,82,-.25);
 }else if(theme==='wisp'){
   part(c,S.wisp,91,43,91,-.15);
   part(c,S.wisp,47,67,46,.23);
 }else if(theme==='sakura'){
   part(c,S.flower,80,48,89,-.17);
   petal(c,127,23,19,-.65);petal(c,34,66,21,.9);
 }else if(theme==='ravens'){
   part(c,S.raven,81,46,101,-.18);
   part(c,S.feather,112,79,25,.43);
 }
 return true;
}
// O brilho se espalha uma vez, no contato. A marca permanece na casa
// de origem enquanto o peão já salta para a próxima.
const tones={phoenix:'#ff731b',ravens:'#8550fb',wisp:'#17d6ff',sakura:'#ff5da8',shuriken:'#ff303c'};
function touchdown(c,theme,at,t,lands){
 bursts(t,lands,214,(_,u,born)=>{
   const [x,y]=at(born),q=out(u),f=pulse(u),tint=tones[theme];
   if(f<.01)return;
   c.save();c.translate(x,y);c.globalAlpha*=f;
   halo(c,0,1,44*f,tint,.76,.28);
   for(const d of [-1,1]){
     c.save();c.scale(d,1);c.translate(8+26*q,1);
     c.scale(.76+.35*q,.6+.4*f);
     c.beginPath();c.moveTo(-15,2);
     c.quadraticCurveTo(-5,1,8,-12);c.lineTo(6,-4);c.lineTo(15,-6);
     c.quadraticCurveTo(6,5,-15,2);
     c.strokeStyle='#241451';c.lineWidth=2.4;c.stroke();
     c.fillStyle=ramp(c,0,4,0,-10,[tint,'#fffddb','#fff']);c.fill();
     c.restore();
   }
   c.restore();
 });
}
export function paintTrail(c,theme,pose,t,end,lands,front=c){
 if(t<=0||t>=end+391||!illustrated(theme))return;
 if(selectedReady(theme)){
   const at=ms=>pose(clamp(ms/(end||1))*end);
   c.save();c.lineJoin=c.lineCap='round';
   if(theme==='phoenix')wings(c,at,t,end,lands);
   else{
     c.globalAlpha*=ease(t/118)*ease((end+391-t)/366);
     wisps(c,at,t,end,lands);
   }
   c.restore();return;
 }
 if(!sprites.length)return;
 // Cada partícula mantém a orientação do salto em que nasceu.
 const at=ms=>pose(Math.max(0,ms));
 resolution=c.getTransform().a;
 c.save();
 c.lineJoin=c.lineCap='round';
 c.globalAlpha*=ease(t/118)*ease((end+391-t)/366);
 if(c!==front){front.save();front.globalAlpha=c.globalAlpha;}
 touchdown(c,theme,at,t,lands);
 effects[theme](c,at,t,end,lands,front);
 if(c!==front)front.restore();
 c.restore();
}
