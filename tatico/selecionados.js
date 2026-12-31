// Recortes e movimentos escolhidos no comparador. Coordenadas locais no pé do peão.
import {halo,star,rand,out,sole} from './rivals-vfx.js';
const boxes={
 "saltos153": {
  "up": [39,8,298,306],
  "half": [319,72,620,288],
  "down": [628,111,941,297],
  "ember": [1025,105,1194,264]
 },
 "capturas153": {
  "glove": [31,330,307,631],
  "spring": [361,337,593,622],
  "poof": [655,362,892,602],
  "star": [961,353,1225,599],
  "glint": [1004,677,1189,879]
 },
 "cartas153": {
  "die": [963,338,1232,615],
  "dust": [373,1031,537,1210],
  "cloud": [635,988,920,1231],
  "goggles": [939,1018,1250,1195]
 },
 "itens153": {
  "canopy": [630,68,930,286],
  "rain": [995,52,1196,325],
  "twinkle": [662,653,894,905],
  "splash": [961,682,1230,908],
  "six": [972,974,1218,1220]
 },
 "rivais": {
  "cubo": [321,631,615,926],
  "portal": [628,635,928,930]
 },
 "poderes2d": {
  "pega": [655,36,937,304],
  "bau": [945,959,1239,1245]
 },
 "aventura": {
  "porco": [15,972,313,1234],
  "seguro": [332,951,593,1237]
 },
 "impacto": {
  "moeda": [312,934,625,1254]
 },
 "partes": {
  "wisp": [626,10,936,296],
  "hammer": [0,621,311,937],
  "shock": [0,941,309,1241],
  "arc": [309,928,629,1254]
 },
 "impactos": {
  "impact": [428,431,823,812]
 }
};
const frames=new Map();
const image=async (file,base='./assets/')=>{const img=new Image();img.src=base+file+'.webp';await img.decode();return img};
function crop(key,img,[x,y,r,b]){
 // Um cache pequeno por pose evita a reamostragem da folha inteira a cada quadro.
 const el=document.createElement('canvas');
 el.width=Math.round((r-x)*.58);el.height=Math.round((b-y)*.58);
 const c=el.getContext('2d');c.imageSmoothingQuality='high';
 c.drawImage(img,x,y,r-x,b-y,0,0,el.width,el.height);
 frames.set(key,el);
}

const pending=new Map();
function sheet(file){
 if(!pending.has(file)){
   const url=file==='partes'?'./arquivo156/':file==='impactos'?'./':'./assets/efeitos/';
   pending.set(file,image(file,url).then(pic=>{
     for(const [key,box] of Object.entries(boxes[file]))crop(key,pic,box);
     return true;
   }).catch(()=>{pending.delete(file);return false}));
 }
 return pending.get(file);
}
const bundles={
 phoenix:['saltos153'],wisp:['partes'],spring:['capturas153','impactos'],hammer:['partes'],
 freeze:['rivais'],portal:['rivais'],investment:['aventura','impacto'],insurance:['aventura'],
 swap:['poderes2d'],treasure:['poderes2d','impacto'],boost:['cartas153','itens153'],dash:['cartas153','itens153'],
 shelter:['itens153'],reroll:['cartas153','itens153']
};
export const hasArt=id=>Object.hasOwn(bundles,id);
export const selectedReady=id=>hasArt(id)&&bundles[id].every(file=>frames.has(Object.keys(boxes[file])[0]));
export const loadSelected=(...ids)=>Promise.all([...new Set(ids.flatMap(id=>bundles[id]||[]))].map(sheet)).then(r=>r.every(Boolean));
export const art=key=>frames.get(key);

const {PI,sin,cos}=Math,turn=2*PI;
const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,v)=>a+(b-a)*v;
const phase=(t,a=0,b=1)=>clamp((t-a)/(b-a));
const ease=(t,a=0,b=1)=>{const v=phase(t,a,b);return v*v*(3-2*v)};
const arch=(t,a=0,b=1)=>sin(PI*phase(t,a,b));
const show=(t,a=.03,b=.19,c=.8,d=.97)=>ease(t,a,b)*(1-ease(t,c,d));
const up=(t,a,b)=>{const u=phase(t,a,b);return 1+(2.4*u-1)*(1-u)**3};
const pop=(t,a=.04,b=.29,c=.79,d=.96)=>up(t,a,b)*(1-ease(t,c,d));
const sides=[-1,1];

// Origem local da peça: centro inferior do pedestal. Uma transformação de pai
// acompanha tanto a inclinação quanto o contato, sem esticar a arte do peão.
function pose(c,x,y,r,s,draw,alpha=1){
 if(s<=.002||alpha<=0)return;
 c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(s,s);c.globalAlpha*=clamp(alpha);
 draw();c.restore();
}
function sprite(c,id,x,y,w,r=0,ax=.5,ay=.5,opacity=1,flip=false,aspect=1){
 if(w<.12||opacity<=0)return;
 const img=frames.get(id);if(!img)return;
 const h=w*img.height/img.width;
 c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(flip?-1:1,aspect);
 c.globalAlpha*=clamp(opacity);
 c.drawImage(img,-w*ax,-h*ay,w,h);c.restore();
}

function glint(c,t,x,y,size=12){
 sprite(c,'twinkle',x,y,size*arch(t),t*1.5);
}
function prints(c,t,power=1){
 if(t<0||t>1)return;
 for(const d of sides){
  const v=1-(1-t)**2;
  sprite(c,d<0?'cloud':'dust',d*(13+19*v),-4-15*t*t,(12+14*v)*power,d*.6*v,.5,.55,show(t,0,.1,.35,1),d<0);
 }
}

function oval(c,x,y,rx,ry,fill){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,turn);c.fillStyle=fill;c.fill();
}

// Grãos com impulso, gravidade e um quique curto. Os parâmetros são fixos
// para que pausar, voltar e mudar de tabuleiro preservem a trajetória.
function grains(c,age,x,y,count,scale,palette){
 if(age<=0||age>=1)return;
 for(let i=0;i<count;i++){
  const u=phase(age,(i%3)*.072,.8+.04*(i%6));
  if(u<=0||u>=1)continue;
  const d=i%2?1:-1;
  const a=u<.7?u/.7:(u-.7)/.3;
  const h=4*a*(1-a)*(u<.7?1:.16);
  const dist=scale*(13+(i*13%30))*(u*1.55-.55*u*u);
  const size=scale*(1.7+(i*7%5)*.55)*show(u,0,.13,.56,1);
  if(size<.2)continue;
  const px=d*(x+dist),py=y-h*scale*(10+(i*17%36))+u*5;
  oval(c,px,py,size*1.19,size*1.22,palette[0]);
  oval(c,px,py-size*.15,size,size*.92,palette[i%3===1?1:2]);
  if(size>2.5)oval(c,px-.26*size,py-.52*size,size*.37,size*.29,'#fffbe7');
 }
}
const sand=['#883b21','#ffc655','#fff1b3'],coals=['#a12a14','#ff7416','#ffdb45'];

// A mola de prata é a ilustração original. A parte comprimida fica
// escondida no alçapão, mantendo as espiras legíveis durante o recuo.
function silverSpring(c,hand){
 if(hand.y>=4)return;
 const length=Math.max(32,6-hand.y),width=31.5-.9*clamp(-hand.y/48);
 const img=frames.get('spring');
 const slope=Math.atan2(hand.x,length);
 sprite(c,'spring',hand.x,hand.y-3,width,slope,.50,.045,1,false,length*img.width/(width*img.height));
}
function punchPose(t){
 const wind=arch(t,.15,.285);
 const launch=ease(t,.285,.428),bounce=ease(t,.428,.505),echo=ease(t,.505,.56);
 const retract=ease(t,.56,.739);
 const x=-4*launch+6*bounce-3*echo+retract;
 const y=59-7*ease(t,.127,.24)-11*wind-100*launch+18*bounce-9*echo+98*retract;
 const angle=(-.087*wind-.13*launch+.205*bounce-.1*echo+.025*retract);
 // A boca da braçadeira é a origem da luva. O topo toca a base do rival.
 return {x,y,angle,top:Math.min(0,y-45.35)};
}
function launchPad(c,t,hand){
 const open=ease(t,.055,.184)*(1-ease(t,.71,.811));
 if(open<=0)return;
 const ink='#170e2b';
 pose(c,0,-9,0,open,()=>{
  oval(c,0,2.5,30.4,12.5,ink);
  oval(c,0,1.5,28.6,11.9,'#90401c');
  oval(c,0,-.6,29.9,12.1,ink);
  oval(c,0,-.6,28.4,10.9,'#ffac13');
  oval(c,0,-1.3,27.7,9.75,'#ffe052');
  oval(c,0,-.75,25,8.4,ink);
  oval(c,0,1,23.1,6.25,'#332449');
  oval(c,0,3,21,4.8,'#150f2b');
  for(const d of sides){
   oval(c,d*26.7,-.9,1.32,1.08,ink);
   oval(c,d*26.7,-1.3,.85,.71,'#fff6bc');
   oval(c,d*15.4,7.34,2.1,.64,'#fff9a3');
  }
 });
 if(hand.y>52.5||open<.98)return;
 c.save();
 // A parte da luva ainda dentro do chão fica oculta pela borda frontal.
 c.beginPath();
 c.moveTo(-60,-173);c.lineTo(60,-173);c.lineTo(60,-28);
 c.lineTo(24.6,-9.75);
 c.ellipse(0,-9.75,24.6,8.12,0,0,PI);
 c.lineTo(-60,-28);c.closePath();c.clip();
 silverSpring(c,hand);
 sprite(c,'glove',hand.x,hand.y,52,hand.angle,.515,.895);
 c.restore();
}
function boxing(c,t,table,at,token){
 const hit=.339,hand=punchPose(t);
 const {unit,end}=table,release=punchPose(hit);
 const contact=release.x+48*sin(release.angle);
 const flash=phase(t,hit,hit+.103);
 const xHit=contact+11*ease(flash,0,.43);
 const yHit=release.top-40*ease(flash,-.076,.45);
 pose(c,...at,0,unit,()=>{
  // A faísca começa entre o punho e o pedestal. As pontas da
  // ilustração aparecem atrás dos dois e se dissipam no lançamento.
  if(flash>0&&flash<1){
   const size=92*(1-(1-phase(flash,0,.39))**3)*(1-.19*ease(flash,.42,1));
   sprite(c,'impact',xHit,yHit,size,.14-.32*flash,.5,.5,1-ease(flash,.38,1));
  }
  launchPad(c,t,hand);
  if(t<hit){
   const push=ease(t,.285,hit);
   token(hand.x+48*sin(hand.angle)*push,hand.top,-.08*arch(t,.155,.285)-.1*push,1-.05*arch(t,.185,.297));
  }
 });
 if(t>=hit){
  const u=phase(t,hit,.793);
  const aim=end||[at[0]+106,at[1]+4];
  const start=[at[0]+contact*unit,at[1]+release.top*unit];
  const jump=4*u*(1-u)*(end?Math.min(151,52+Math.hypot(...end)*.16):80*(1.67-1.56*u));
  const p=[mix(start[0],aim[0],1-(1-u)**2.38),mix(start[1],aim[1],u*u)];
  p[1]-=unit*(jump+9*arch(t,.793,.86));
  const size=unit*(1-(end?.17:.58)*arch(u));
  const spin=-.1*(1-u)+turn*ease(u)+.18*arch(u);
  pose(c,p[0],p[1]-30*size,spin,size,()=>token(0,30),end?1:1-ease(u,.5,.857));
 }
 pose(c,...at,0,unit,()=>{
  if(flash>0&&flash<.43){
   const light=arch(flash,0,.43);
   sprite(c,'glint',xHit,yHit,23*light,-.48+.87*flash);
  }
  for(const d of sides){
   const u=phase(t,.296+(d+1)*.009,.536),arc=4*u*(1-u);
   sprite(c,'poof',d*(15+23*u),-7-13*arc,18*arch(u),d*u,.5,.5,1,d<0);
   const v=phase(t,hit+.065+(d+1)*.012,.607+(d+1)*.025);
   sprite(c,'star',d*(12+27*(2*v-v*v)),-46-49*4*v*(1-v)+12*d*v,15*pop(v,0,.335,.56,1),v*d*2.9);
  }
  grains(c,(t-.291)/.272,17,-4,5,.76,sand);
  grains(c,(t-.676)/.153,12,-3,4,.54,sand);
 });
}


export function phoenix(c,at,t,end,lands){
 const stamps=[0,...lands];
 const i=Math.min(lands.length-1,Math.max(0,lands.findIndex(s=>s>=t)));
 const prev=i?lands[i-1]:0;
 const u=t>end?1:clamp((t-prev)/(lands[i]-prev||1));
 const beat=turn*u,air=4*u*(1-u),spread=pop(t,0,Math.min(end*.7,185),end,end+265);
 const [x,y]=at(t);
 for(const [index,ms] of stamps.entries()){
   const age=(t-ms)/470;
   if(age<0||age>=1)continue;
   const [a,b]=at(ms);
   pose(c,a,b,0,1,()=>{
    grains(c,age*1.36,9,-6,5,.68,coals);
    for(let j=0;j<3;j++){
     const d=(j+index)%2?1:-1,life=phase(age,j*.08,1);
     const px=d*(7+(1-(1-age)**3)*(19+4*j)),py=-6-arch(life)*(16+4*j);
     sprite(c,'ember',px,py,10+3*j,life*1.9-.7,.5,.5,show(life,0,.1,.5,1),d<0);
    }
   });
 }
 pose(c,x,y,0,1+.04*air,()=>{
   const flap=Math.cos(beat-.3);
   const wing=flap>.5?'up':flap<-.5?'down':'half';
   for(const d of sides){
    const tilt=(wing==='up'?.84:wing==='half'?.56:.21)-.5-.59*flap+.43*(1-spread);
    const span=(wing==='up'?42:wing==='half'?51:54)*(1+.06*air);
    sprite(c,wing,d*7,-16,spread*span,d*tilt,.075,.88,1,d<0);
   }
 });
}
const TAU=turn;
const pulse=u=>Math.pow(Math.max(0,sin(PI*clamp(u))),.76);
const rise=(u,attack=.16,release=.67)=>ease(u/attack)*ease((1-u)/(1-release));

function part(c,key,x,y,w,r=0,ax=.5,ay=.5,flip=false,alpha=1){
 sprite(c,key,x,y,w,r,ax,ay,alpha,flip);
}
function flare(c,x,y,r,a,c1,c2){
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
   flare(c,x-6-(10+46*s)*u,y-2-(20+45*rand(i))*u+7*sin(5*u+i),(.75+s)*4.6*pulse(u),.65*u,'#fffde1',rgb);
 });
}

export function spirits(c,at,t,end,lands){
 const [x,y]=at(t);
 const a=t*.0128,dist=50+sin(a*.96)*7;
 halo(c,x,y-8,83,'#13ccff',.64,.72);
 for(const k of [0,1]){
   const p=a+PI*k,depth=sin(p),d=cos(p);
   const px=x+dist*d-11,py=y-17+26*depth+10*cos(p*1.8);
   const size=46+depth*6;
   halo(c,px,py,49,'#037aff',.93);
   part(c,'wisp',px,py,size,.16*sin(2*p),.49,.58,false);
 }
 bursts(t,lands,430,(i,u,ms)=>{
   const [a,b]=at(ms);
   halo(c,a,b+1,57*pulse(u),'#24f6ff',.64,.27);
   for(let j=0;j<4;j++){
     const seed=i*4+j,r=rand(seed+52);
     const dx=sin(4.57*j+2)*out(u)*39;
     flare(c,a+dx,b+4-4*u*(1-u)*(17+39*r),pulse(u)*(3+4*r),.3-u,'#c9ffff','#008aff');
   }
 });
 glints(c,at,t,end,'#14cfff');
}



function shower(c,u,tint,amount=9){
 if(u<=0||u>=1)return;
 const d=out(u*1.35);
 for(let j=0;j<amount;j++){
   const a=TAU*j/amount+.36,rad=(67+rand(j+19)*39)*d;
   const x=cos(a)*rad,y=sin(a)*rad*.31-31*pulse(u)+6*u;
   flare(c,x,y,(4+rand(j+52)*6)*pulse(u),.27+u,'#fffadc',tint);
 }
}
function aftershock(c,u,level=1){
 if(u<-.022||u>=.81)return;
 const p=(u+.022)/.832,flash=rise(p,.21,.37);
 halo(c,0,0,102*pulse(p),'#0087ff',.98,.46);
 halo(c,0,0,65*flash,'#baffff',.96,.51);
 part(c,'shock',0,10,level*(54+76*out(p*1.8)),0,.5,.94,false,flash);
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
   part(c,'arc',x+side*16,y-5,h,-side*(.12+sin(u*12)*.17),.15,.82,side<0,charge);
 }
 part(c,'hammer',x,y,105*s,r,.41,.64);
 flare(c,x-21*s,y-19*s,(5+4*sin(u*16))*s,u,'#fffef8','#ffbe00');
}

export function impactSelected(c,id,t,victim,endX,endY,returning,homeSize){
 const token=(x,y,angle=0,scale=1)=>{
   const w=63*scale*mix(1,homeSize,ease(t,.65,1)),h=w*400/368;
   c.save();c.translate(x,y);c.rotate(angle);
   if(!returning)c.globalAlpha*=1-ease(t,.49,.92);
   c.drawImage(victim,-w*.5,-h*sole,w,h);c.restore();
 };
 c.save();c.translate(0,15);
 if(id==='spring'){
   // Preserva o contato no quadro 0,339 e ocupa só o tempo da captura real.
   boxing(c,.339+t*.53,{unit:1,end:[endX,endY]},[0,0],token);
 }else{
   const v=clamp(t);
   token(mix(0,endX,v),mix(0,endY,v)-330*v*(1-v),turn*v,1-.38*arch(v));
   c.translate(0,-8);c.scale(.82,.82);
   const e=ease((t+.86)*3)*ease((1-t)*3);
   halo(c,0,-40,143,'#0a0449',.84*e);
   hammer(c,t);
 }
 c.restore();
}

let sun;
export function prepareSun(){
 if(sun)return Promise.resolve(true);
 return image('icons/duel').then(img=>{sun=img;return true}).catch(()=>false);
}
// A vitrine segue a composição do pulso de captura original.
export function solar(c,t){
 if(!sun||t<=0||t>=1)return;
 const u=out(t),s=.48+.6*ease(u,0,.23)+.57*ease(u,.35,1);
 pose(c,0,0,0,s,()=>{
   halo(c,0,0,53,'#ff9a72',.8);
   c.strokeStyle='#ff9a72';c.lineWidth=3;
   c.beginPath();c.arc(0,0,29,0,turn);c.stroke();
   c.setLineDash([4,4]);c.lineWidth=1.5;
   c.beginPath();c.arc(0,0,35,0,turn);c.stroke();
   c.drawImage(sun,-18,-23,36,36);
 },show(t,0,.10,.28,1));
 for(let i=0;i<10;i++){
   const a=i*PI/5,d=(i%2?44:61)*u;
   pose(c,d*cos(a),d*sin(a)+u*u*7-u*24,a+u*4,show(t,0,.1,.21,1),()=>{
     c.beginPath();
     for(const [x,y] of [[-1,-11],[8,-11],[2,-2],[8,-2],[-6,11],[-2,2],[-8,2]])c.lineTo(x,y);
     c.closePath();c.fillStyle=i%2?'#ff7939':'#ffdc33';c.fill();
   });
 }
}
export function badgeSelected(c,theme){
 if(theme==='classic'){
   pose(c,80,53,0,.78,()=>solar(c,.31));
 }else if(theme==='hammer'){
   pose(c,80,84,0,.77,()=>hammer(c,.12));
 }else if(theme==='spring'){
   pose(c,80,88,0,.83,()=>{
     sprite(c,'impact',0,-55,91);
     launchPad(c,.413,punchPose(.413));
   });
 }else if(theme==='phoenix'){
   for(const d of sides)sprite(c,'up',80+4*d,76,67,d*.11,.075,.88,1,d<0);
   sprite(c,'ember',80,65,39);
 }else if(theme==='wisp'){
   sprite(c,'wisp',91,43,88,-.15);
   sprite(c,'wisp',47,67,46,.23);
 }
}


// Cartas da galeria. O catálogo e as partidas usam estes mesmos recortes.
// Pinça da galeria. A trajetória e a pegada têm o mesmo relógio na mesa e no catálogo.
export function gripPose(from,to,t,unit,board=false){
 const dx=to[0]-from[0],dy=to[1]-from[1],d=Math.hypot(dx,dy)||1;
 const u=ease(t,.18,.8),h=sin(PI*u),bend=unit*h*(.60+.18*Math.abs(dx)/d);
 const side=Math.sign(Math.abs(dx)>.001?dx:dy)||1;
 const lift=unit*.25*h;
 const point=[mix(from[0],to[0],u)+bend*dy/d,mix(from[1],to[1],u)-bend*dx/d-lift];
 if(board){
   // Desloque as duas curvas juntas nas bordas para não prensar uma peça contra a outra.
   const other=[to[0]+from[0]-point[0],to[1]+from[1]-point[1]-2*lift];
   for(const axis of [0,1]){
     const low=Math.min(axis===1?.068:.034,from[axis],to[axis]);
     const high=Math.max(.964,from[axis],to[axis]);
     point[axis]+=Math.max(0,low-Math.min(point[axis],other[axis]))-
       Math.max(0,Math.max(point[axis],other[axis])-high);
   }
 }
 return {point,angle:.16*side*sin(turn*u),side};
}
// A ponta dos dedos repousa logo abaixo do topo da cabeça.
export function pinch(c,t,side){
 const k=show(t,.035,.19,.8,.965);
 sprite(c,'pega',side*2,3-31*(1-k),43*k,.18*side,.5,.85,1,side<0);
}
export function iceBlock(c,t){
 const u=pop(t,.06,.31,.72,.91);
 sprite(c,'cubo',1.7*sin(19*turn*t)*u,5,76*u,0,.5,.97);
}
export function vortex(c,t,arrival){
 const k=arrival?show(t,.37,.52,.83,.98):show(t,.02,.18,.47,.68);
 sprite(c,'portal',0,-32,85*k,t*turn*(arrival?-1:1));
}
export function teleportPose(t){
 const arrival=t>=.5;
 const size=arrival?ease(t,.5,.78):1-ease(t,.2,.49);
 return {arrival,size,spin:(arrival?1:0)+(1-size)};
}
export function cardLayer(c,id,t,top=-27,side=1){
 if(t<=0||t>=1)return;
 if(id==='shelter'){
   const roof=pop(t,.03,.283,.802,.96);
   const rise=top-26-4*roof;
   sprite(c,'canopy',0,rise,80*roof,sin(20*t)*.034,.5,.917);
   for(let j=0;j<10;j++){
     const u=phase(t,.107+j*.055,.337+j*.062),d=j%2?1:-1;
     const x=d*(10+(j*13%25)),y=rise-17-13*(1-Math.abs(x)/38);
     const contact=phase(u,.55,1),falling=phase(u,0,.555);
     sprite(c,'rain',x+d*17*contact,y-54*(1-falling*falling)-14*arch(contact)+8*contact,
      (9+j%4)*show(u,0,.165,.69,1),d*contact*2);
     sprite(c,'splash',x,y+5,17*arch(u,.515,.914),d*.35);
   }
 }else if(id==='reroll'){
   const w=pop(t,.043,.317,.735,.968);
   const roll=ease(t,.08,.43),second=ease(t,.431,.81);
   sprite(c,second>.466?'six':'die',0,-78-31*arch(roll)-32*arch(second),37*w,turn*(roll+second));
   glint(c,phase(t,.567,.799),15,-90,15);
 }else{
   const x=side*46,treasure=id==='treasure';
   if(id==='investment')for(let j=0;j<3;j++){
     const q=phase(t,.1+j*.13,.47+j*.13);
     sprite(c,'moeda',x-side*55*(1-q),-17-53*arch(q)-24*(1-q),23*arch(q),q*5);
   }
   const k=treasure?pop(t):show(t,.04,.24,.76,.96);
   const a=treasure?.07*sin(turn*t):.32*arch(t,.09,.48);
   sprite(c,treasure?'bau':id==='insurance'?'seguro':'porco',x,1-(treasure?0:12*arch(t,.28,.62)),62*k,a,.5,.95);
   if(treasure){
     const q=arch(t,.27,.83);
     sprite(c,'moeda',x,-45-32*q,24*q,1.5*q);
   }
 }
}

// Movimento contínuo em qualquer rota. Os passos usam a mesma curva e o
// mesmo relógio para a peça e a nuvem de poeira de cada casa.
export function sprintPath(path,quick=false){
 const count=path.length-1,from=quick?.14:.234,to=quick?.72:.715;
 const stamps=path.map((_,i)=>from+(to-from)*Math.acos(1-2*i/count)/PI);
 function sample(t){
   const clock=phase(t,from,to),pos=(.5-.5*cos(PI*clock))*count;
   const n=Math.min(count-1,Math.floor(pos)),v=pos-n,air=sin(PI*v)**2;
   const point=path[n].map((x,i)=>{
     const y=path[n+1][i];
     const left=n?(y-path[n-1][i])/2:y-x;
     const right=n+1<count?(path[n+2][i]-x)/2:y-x;
     return mix(x,y,ease(v))+v*(1-v)*(left*(1-v)-right*v);
   });
   const prep=arch(t,.055,from),stop=arch(t,to-.02,to+.152);
   const dir=Math.sign(path[n+1][0]-path[n][0])||1;
   const tilt=dir*(.48*arch(clock)-.14*arch(t,to,to+.1)-.29*prep-.1*stop);
   return {point,tilt,air,pos,scale:1-.083*prep-.074*stop+.033*air,dir};
 }
 return {path,quick,sample,stamps};
}
export function dust(c,run,t,unit,project){
 const {path,stamps}=run;
 for(const [j,p] of path.entries()){
   const last=j===path.length-1;
   const u=(t-stamps[j]+.02)/(last?.265:.225);
   if(u<=0||u>=1)continue;
   const dir=Math.sign(path[j+1]?.[0]-p[0])||1;
   pose(c,...project(p),0,unit,()=>{
     c.scale(dir,1);
     grains(c,u,10,-3,last?7:4,last?.95:.59,sand);
     if(last)prints(c,u,1.16);
     else for(let i=0;i<2;i++){
       const s=phase(u,i*.2,1),size=arch(s)*(i===0?27:14);
       sprite(c,i===0?'cloud':'dust',-7-31*s-i*3,-4-14*s+i*7,size,-s*.46,.56,.65,1,true);
     }
   });
 }
}
export function sprintDetails(c,run,t,top){
 const {dir,pos}=run.sample(t);
 if(run.quick){
   glint(c,phase(pos,0,1),-14,-12);
   glint(c,phase(pos,1,2),-20,-28);
   glint(c,phase(pos,2,3),-19,-13);
 }else{
   const wear=pop(t,.033,.22,.824,.967);
   c.scale(dir,1);
   sprite(c,'goggles',3,top-16-27*(1-wear),45*wear,-.069);
   glint(c,phase(t,.1,.263),14,top-24,11);
   glint(c,phase(t,.705,.871),-4,top-22,12);
 }
}

