// Acervo de prévias do Ludo Rivals. Reprodução isolada da partida.
// As mesmas trajetórias na mesa e na demonstração do catálogo.
import {halo,star,clamp,mix,out,oval,ramp} from '../rivals-vfx.js';
const {PI,sin,cos}=Math;
const bell=t=>sin(PI*clamp(t)),ink='#190f39';
const paths=new Map();
function shape(c,d,fill,line=ink,width=3){
 if(!paths.has(d))paths.set(d,new Path2D(d));
 const path=paths.get(d);
 if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(path)}
 if(fill){c.fillStyle=fill;c.fill(path)}
}
function at(c,x,y,k,angle,draw){
 if(k<.002)return;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);draw();c.restore();
}
const gold=(c,a,b)=>ramp(c,0,a,0,b,['#fffba6','#ffdb1c','#ff9500','#cb4900']);
const steel=(c,a,b)=>ramp(c,0,a,0,b,['#ffffff','#8edaff','#3555a3','#101e62']);
export const bullseyeTime=.38;
export function exchange(from,to,t,bend){
 const u=clamp((t-.13)/.68),p=u*u*(3-2*u),bow=bell(p)*bend;
 const dx=to[0]-from[0],dy=to[1]-from[1],len=Math.hypot(dx,dy)||1;
 return [from[0]+dx*p+bow*dy/len,from[1]+dy*p-bow*dx/len];
}
// O rastro é limitado à distância já percorrida. Os vértices seguem as curvas
// do caminho real, incluindo a transição entre duas direções no tabuleiro estrela.
const trails={
 blue:['#0f267f','#097aff','#2ae9ff','#f7ffff'],
 red:['#790e4a','#ff154c','#ff8a82','#fff6e5'],
 green:['#005748','#08b038','#93ff33','#efffe6'],
 yellow:['#894509','#ffb212','#fffc4d','#fffce9'],
 orange:['#9e1810','#ff5b15','#ffc630','#fff7da'],
 purple:['#44107c','#b127fa','#eb8bff','#ffedff']
};
export function wake(c,points,k,t,fast,color){
 if(points.length<2||!k)return;
 const [x,y]=points[0],trail=[[0,0]];
 let length=0;
 for(const [px,py] of points.slice(1)){
   const prev=trail.at(-1),dx=(px-x)/k-prev[0],dy=(py-y)/k-prev[1],distance=Math.hypot(dx,dy);
   if(distance<1.1)continue;
   const d=Math.min(distance,(fast?132:99)-length);
   trail.push([prev[0]+dx*d/distance,prev[1]+dy*d/distance]);
   length+=d;if(d<distance)break;
 }
 if(length<4)return;
 const alpha=clamp((length-4)/24)*bell((t-.06)/.91)**.42;
 const tones=fast?['#ab2714','#ff6c05','#ffdd15','#ffffc2']:
   trails[color]??trails.blue;
 c.save();c.translate(x,y);c.scale(k,k);c.globalAlpha*=alpha;c.lineJoin='round';
 halo(c,0,0,40,tones[1],.85);
 // Normais locais da fita, da base até a ponta.
 const edge=trail.map(([px,py],j)=>{
   const a=trail[Math.max(0,j-1)],b=trail[Math.min(trail.length-1,j+1)];
   const theta=Math.atan2(a[1]-b[1],a[0]-b[0]);
   return [px,py,-sin(theta),cos(theta)];
 });
 function ribbon(width,offset,end,fill){
   const n=edge.length-1;
   const vertex=(u,d)=>{
     const f=u*n*end,i=Math.floor(f),p=edge[i],q=edge[Math.min(n,i+1)];
     const depth=offset*(1-.21*u)+d*width*(1-u**1.8)*(1+.12*sin(11*u-28*t));
     c.lineTo(mix(p[0],q[0],f-i)+mix(p[2],q[2],f-i)*depth,
       mix(p[1],q[1],f-i)+mix(p[3],q[3],f-i)*depth);
   };
   c.beginPath();
   for(let j=0;j<=18;j++)vertex(j/18,1);
   for(let j=18;j>=0;j--)vertex(j/18,-1);
   c.closePath();c.fillStyle=fill;c.fill();
 }
 const w=fast?14:10;
 ribbon(w+2,0,1,tones[0]);ribbon(w,0,.97,tones[1]);ribbon(w*.77,0,.9,tones[2]);
 ribbon(w*.46,0,.78,tones[3]);
 for(const d of [-1,1]){
   const tail=.68+.17*sin(t*33+d);
   ribbon(w*.34,d*w,tail,tones[0]);ribbon(w*.28,d*w,tail*.94,tones[1]);
   ribbon(w*.14,d*w,tail*.86,tones[3]);
   if(fast){
     ribbon(w*.095,d*w*1.58,.44+.16*sin(t*26+d*2),tones[2]);
     ribbon(w*.053,d*w*1.58,.38+.16*sin(t*26+d*2),'white');
   }
   const i=Math.floor((.62+.23*cos(t*21+d))*(edge.length-1)),[px,py,nx,ny]=edge[i];
   star(c,px+nx*d*w*1.4,py+ny*d*w*1.4,3.4,t*8,'#fff',tones[2]);
 }
 c.restore();
}

// O alvo aparece no peão rival. O dardo sai do atacante e encontra o miolo.
export function hunt(c,t,origin=[-92,-14]){
 const h=bullseyeTime,hit=bell((t-h)/.22),fade=1-out((t-.53)/.25);
 const v=clamp((t-.13)/(h-.13)),dx=origin[0],dy=origin[1];
 const a=Math.atan2(-dy,-dx);
 const radius=15*(1+.38*(1-out(t/.19))-.17*hit);
 at(c,0,-4,fade*out(t/.095),0,()=>{
   halo(c,0,0,34,'#ff4125',.63);
   for(const [scale,color] of [[1,'#d60833'],[.76,'#fffbdb'],[.54,'#fa1632'],[.32,'#fffce4'],[.19,'#db0935']]){
     oval(c,0,0,radius*scale,radius*scale,color,scale===1?ink:null,3.6);
   }
   shape(c,'M-13 -7 Q-9 -16 0 -14 Q-6 -13 -10 -7 Z','#fff',null);
   for(let j=0;j<4;j++){
     c.rotate(PI/2);
     at(c,0,-radius-5-8*(1-out(t/.27)),.9*(1-v),0,()=>shape(c,'M-4 -4 H4 L0 2Z','#ffe840',ink,2));
   }
 });
 const flight=out((t-.075)/.12)*fade;
 at(c,dx*(1-v)-3*hit*cos(a),dy*(1-v)-4-3*hit*sin(a),flight,a+.19*sin((t-h)*57)*hit,()=>{
   if(v>0&&v<1)shape(c,'M-6 -3 L-66 0 L-6 3Z','#fff2a7aa',null);
   shape(c,'M-33 -2 H-6 V2 H-33Z',gold(c,-2,2));
   shape(c,'M0 0 L-12 -5 L-10 0 L-12 5Z',steel(c,-5,6),ink,2);
   shape(c,'M-20 0 L-29 -8 L-39 -8 L-33 0 L-39 8 L-29 8Z',ramp(c,0,-9,0,7,['#ffac61','#ff1833','#a00043']));
   shape(c,'M-34 0 L-28 -1 L-19 0 L-28 1Z','#fff472',null);
 });
 star(c,0,-4,20*hit,.31,'white','#ffb414');
 for(let i=0;i<7;i++){
   const r=15+31*out((t-h)/.29),angle=i*2*PI/7;
   star(c,r*cos(angle),r*sin(angle)-4,5*bell((t-h)/.37),angle,'#fff','#ff8212');
 }
}

// O cabo passa atrás do peão. A lona abre por cima e rebate cada gota.
export function umbrella(c,t,top,rear){
 const open=out((t-.09)/.24),s=out(t/.15)*(1-out((t-.81)/.23));
 const bounce=bell((t-.21)/.25);
 const y=top-3-3*bounce;
 at(c,0,y,s,.065*sin(t*10),()=>{
   if(rear){
     shape(c,'M-3 -8 H3 V28 Q0 31 -3 28Z',gold(c,0,30));
     return;
   }
   c.save();c.scale(.32+.68*open+.08*bounce,1.24-.24*open);
   oval(c,0,-24,3.6,6,gold(c,-29,-19),ink,2.7);
   shape(c,'M-37 5 C-35 -15 -19 -24 0 -24 S35 -15 37 5 Q29 -2 20 5 Q0 -2 -20 5 Q-29 -2 -37 5Z',gold(c,-24,7),ink,4);
   shape(c,'M-20 5 Q-18 -18 0 -24 Q18 -18 20 5 Q0 -2 -20 5Z',
     ramp(c,0,-24,0,6,['#fffcc1','#ffeb11','#ffb600']),'#a84909',2);
   shape(c,'M-32 -2 Q-25 -18 -8 -21 Q-14 -18 -17 -13 Q-26 -10 -32 -2Z','#fff2aa',null);
   oval(c,-7,-14,5,2.4,'#fff');oval(c,6,-16,2,1.5,'#fff');
   shape(c,'M21 -14 Q30 -7 33 1 L24 0Z','#f78200',null);
   c.restore();
   for(let j=0;j<7;j++){
     const u=clamp((t-.13-j*.075)/.31),d=j%2?1:-1;
     const x=d*(10+j%3*9),y=-22+Math.abs(x)*.41;
     const v=clamp((u-.48)/.52);
     at(c,x+v*d*21,y-Math.max(0,.48-u)*54-9*bell(v)+12*v*v,bell(u)*.92,d*v*1.94,()=>{
       shape(c,'M0 -9 Q10 4 0 5 Q-10 4 0 -9Z',ramp(c,0,-6,0,5,['#afffff','#009fff','#004bde']),ink,2.2);
       oval(c,-1,-1,1,2,'#fff');
     });
     star(c,x,y,5*bell(v*1.8),.2,'white','#46dfff');
   }
 });
}
function gorget(c,t){
 const lock=out((t-.24)/.29),hit=bell((t-.49)/.26);
 for(const d of [-1,1]){
   at(c,d*29*(1-lock),12*(1-lock),lock,d*(1-lock)*.65,()=>{
     c.scale(d,1);
     shape(c,'M-2 6 Q19 7 29 -7 L27 12 Q19 21 -2 21Z',steel(c,2,21),ink,4);
     shape(c,'M0 11 Q15 12 26 2 L25 9 Q13 18 0 17Z','#1650b2',null);
     shape(c,'M2 7 Q18 6 28 -5 L27 -1 Q18 9 2 10Z','#e4ffff',null);
     for(const x of [12,21])oval(c,x,x===12?12:8,2.2,2.2,gold(c,6,13),ink,1);
   });
 }
 at(c,0,13,out((t-.41)/.17)+.24*hit,0,()=>{
   shape(c,'M0 -12 L11 -2 L0 12 L-11 -2Z',gold(c,-10,11));
   shape(c,'M0 -8 L7 -2 L0 8 L-7 -2Z',ramp(c,0,-8,0,7,['#fff','#0afafa','#1127e4']),'#69371e',1.6);
   shape(c,'M0 -7 L0 0 L-6 -2Z','#fff',null);
   star(c,5,-4,7*hit,.4,'#fff','#84ffff');
 });
}
function standard(c,t,d){
 const plant=out((t-(d===1?.06:.14))/.34),shock=bell((t-.4)/.25);
 at(c,d*(30+35*(1-plant)),14-24*(1-plant)+3*shock,plant,d*(.16+.61*(1-plant)),()=>{
   c.scale(d,1);
   shape(c,'M-2 1 V-50 H2 V1Z',gold(c,-50,0));
   shape(c,'M0 -62 L5 -52 L0 -47 L-5 -52Z',gold(c,-61,-47),ink,2.5);
   c.translate(2,-47);c.scale(.86+.1*cos(t*19),1);c.transform(1,.13*sin(19*t),0,1,0,0);
   shape(c,'M0 0 Q8 -6 19 0 T34 0 L27 11 L34 23 Q25 28 16 22 T0 22Z',
     ramp(c,0,0,32,0,['#ad002b','#ff414b','#b80028','#ff1a37']),ink,3.2);
   shape(c,'M1 0 Q9 -5 19 0 T33 0 L30 4 Q24 6 14 2 Q9 0 1 3Z','#ffd233',null);
   shape(c,'M5 6 L11 10 L15 5 L18 11 L24 9 L21 18 L6 16Z',gold(c,7,18),'#760c1f',1.5);
 });
}
// A bandeira desafia o castelo, sem antecipar o vencedor do duelo.
export function royalTile(c,t,invasion,sprite){
 const s=out(t/.23)*(1-out((t-.83)/.23));
 at(c,0,1,s,0,()=>{
   if(invasion){
     standard(c,t,-1);standard(c,t,1);
     const impact=bell((t-.51)/.23);
     at(c,0,-4+impact*4,1,0,()=>{
       shape(c,'M-27 -11 V-21 H-19 V-15 H-13 V-21 H-5 V-10 H5 V-21 H13 V-15 H19 V-21 H27 V-11 L24 -5 V17 H-24 V-5Z',steel(c,-22,19),ink,4);
       shape(c,'M-23 -10 H23 L22 -6 H-22Z','#f9ffff',null);
       shape(c,'M-10 17 V6 A10 10 0 0 1 10 6 V17Z','#251446',ink,2);
       for(const d of [-1,1]){
         oval(c,17*d,4,2.6,5,'#111c54');
         oval(c,17*d,12,3,1,'#7ee7ff');
       }
       sprite(c,10,0,-28,36,.11*impact);
     });
     const cut=out((t-.24)/.31);
     sprite(c,6,-38+30*cut,-33+37*cut-6*impact,27,-.24+1.07*cut);
     star(c,8,-10,16*impact,.43,'#fff','#ffb714');
   }else{
     sprite(c,10,0,-6+4*bell((t-.46)/.24),53);
     gorget(c,t);
   }
 });
}
export function policy(c,t,coin){
 const unfold=out(t/.31),stamped=out((t-.34)/.19),press=bell((t-.47)/.19);
 at(c,-3,2-16*unfold,out(t/.18)*(1-out((t-.8)/.24)),.16-.26*unfold+.07*press,()=>{
   c.save();c.scale(1,.2+.8*unfold);
   shape(c,'M-20 -25 H21 Q16 -2 21 26 H-20 Q-15 -1 -20 -25Z',ramp(c,0,-24,0,26,['#eca459','#ffedac','#ffffe9','#ffbd57']),ink,4);
   for(const d of [-1,1]){
     at(c,0,d*24,1,0,()=>{
       shape(c,'M-21 -5 H21 Q28 -4 22 5 H-21 Q-28 4 -21 -5Z',gold(c,-6,5));
       oval(c,-20,0,3,4,'#b64615',ink,1.4);
       oval(c,-21,-1,1.5,2,'#fff4ae');
     });
   }
   shape(c,'M-10 -15 H11 L10 -12 H-11Z M-8 -9 H9 V-7 H-9Z','#b66321',null);
   c.restore();
   at(c,-1,3,stamped*(1+.39*(1-stamped)+.15*press),-.19*(1-stamped),()=>{
     shape(c,'M-16 3 L-11 -2 L-5 4 L10 -11 L16 -5 L-5 15Z',ramp(c,0,-9,0,14,['#e8ff69','#60f42d','#008954']),ink,4);
     shape(c,'M-6 6 L9 -9 L11 -7 L-5 8Z','#efff9f',null);
   });
   coin(c,35-15*unfold,17-41*bell(unfold),.99*out(t/.13),PI*(1-unfold));
   star(c,12,-5,8*press,.2,'#fff','#71ff74');
 });
}

