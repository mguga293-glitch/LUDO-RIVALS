// Acervo de prévias do Ludo Rivals. Reprodução isolada da partida.
// As quatro folhas contêm os desenhos completos, inclusive as partículas.
// As caixas são os limites da tinta de cada pose no PNG original, em pixels.
// A reprodução usa o mesmo instante absoluto para acessórios, peça e tabuleiro.
import {geometryFor,currentRulesVersion,currentBoardLayout,squareArtwork,hexArtwork,colorsForCount} from '../game.js';
import {preloadBoardArt,paintBoard} from '../art.js';

const atlas={
 saltos:['up half down ember flame wink spark blade high fly low plume bud open bloom petal',
 [[39,8,298,306],[319,72,620,288],[628,111,941,297],[1025,105,1194,264],
 [4,332,308,602],[318,332,617,604],[719,374,852,585],[948,320,1244,623],
 [21,627,309,927],[318,697,625,911],[630,705,939,928],[990,665,1231,916],
 [60,998,252,1217],[342,981,594,1219],[629,947,941,1239],[1011,1005,1211,1202]]],
 capturas:['fin shark wave drop glove spring poof star hat rabbit wand glint sword moon shard smoke',
 [[20,52,314,306],[325,23,628,326],[640,35,938,321],[1014,56,1193,307],
 [31,330,307,631],[361,337,593,622],[655,362,892,602],[961,353,1225,599],
 [22,649,315,923],[331,628,610,934],[649,634,939,925],[1004,677,1189,879],
 [48,951,289,1234],[344,955,602,1230],[693,965,871,1216],[942,950,1236,1214]]],
 cartas:['ice frost chip flake shield portal saber die heart plus crown mirror coin dust cloud goggles',
 [[18,12,299,297],[327,109,617,287],[670,46,893,295],[964,11,1233,299],
 [20,325,294,624],[316,325,619,629],[683,319,886,632],[963,338,1232,615],
 [7,663,306,934],[331,651,608,925],[630,644,938,930],[953,627,1241,947],
 [8,952,304,1254],[373,1031,537,1210],[635,988,920,1231],[939,1018,1250,1195]]],
 itens:['target dart canopy rain collar fort flag flap policy stack twinkle splash cape chest gold six',
 [[26,44,294,324],[326,104,619,263],[630,68,930,286],[995,52,1196,325],
 [16,389,307,592],[315,354,630,610],[654,342,933,621],[961,346,1241,620],
 [35,649,287,926],[329,737,611,843],[662,653,894,905],[961,682,1230,908],
 [13,981,319,1222],[333,984,612,1219],[650,952,913,1230],[972,974,1218,1220]]]
};
export const badges={
 'trail-phoenix':'up','trail-wisp':'flame','trail-shuriken':'blade','trail-sakura':'bloom','trail-ravens':'high',
 'hit-shark':'shark','hit-spring':'glove','hit-magic':'hat','hit-ninja':'moon'
};
const frames=new Map(),boards={};
const image=async file=>{const img=new Image();img.src='./assets/'+file+'.webp';await img.decode();return img};
function crop(key,img,[x,y,r,b]){
 // Um cache pequeno por pose evita a reamostragem da folha inteira a cada quadro.
 const el=document.createElement('canvas');
 el.width=Math.round((r-x)*.58);el.height=Math.round((b-y)*.58);
 const c=el.getContext('2d');c.imageSmoothingQuality='high';
 c.drawImage(img,x,y,r-x,b-y,0,0,el.width,el.height);
 frames.set(key,el);
}
export async function prepare(){
 await Promise.all([
  ...Object.entries(atlas).map(async([file,[names,boxes]])=>{
   const img=await image('efeitos/'+file+'153');
   names.split(' ').forEach((key,i)=>crop(key,img,boxes[i]));
  }),
  image('peoes/rivals/default-pawn').then(img=>{
   ['blue','red','yellow','green','purple','orange'].forEach((key,i)=>{
    const x=(i%3)*368,y=(i>=3?400:0);
    crop(key,img,[x+66,y+64,x+303,y+386]);
   });
  }),
  ...['square','hex'].map(async board=>{
   const setup={board,mode:'turbo',layout:currentBoardLayout,rulesVersion:currentRulesVersion};
   const {image}=preloadBoardArt(board);await image.decode();
   const art=board==='square'?squareArtwork:hexArtwork;
   const units=art.size/art.edge*64,model=geometryFor(setup);
   const baseWidth=units*(board==='square'?.059:.05)*1.13;
   const width=units*(board==='square'?.059:.0465*1.07);
   const scale=width*237/368/46;
   const point=([x,y],w=width)=>[x*units,y*units+w*(382-224)/368];
   boards[board]={units,scale,setup,model,point,baseWidth};
   if(board==='square')frames.set('table',image);
  })
 ]);
}

const {PI,sin,cos}=Math,turn=2*PI;
const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,v)=>a+(b-a)*v;
const phase=(t,a=0,b=1)=>clamp((t-a)/(b-a));
const ease=(t,a=0,b=1)=>{const v=phase(t,a,b);return v*v*(3-2*v)};
const arch=(t,a=0,b=1)=>sin(PI*phase(t,a,b));
const show=(t,a=.03,b=.19,c=.8,d=.97)=>ease(t,a,b)*(1-ease(t,c,d));
const up=(t,a,b)=>{const u=phase(t,a,b);return 1+(2.4*u-1)*(1-u)**3};
const pop=(t,a=.04,b=.29,c=.79,d=.96)=>up(t,a,b)*(1-ease(t,c,d));
const toward=([x,y],[X,Y],u,h=0)=>[mix(x,X,u),mix(y,Y,u)-h*sin(PI*u)];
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
 const img=frames.get(id),h=w*img.height/img.width;
 c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(flip?-1:1,aspect);
 c.globalAlpha*=clamp(opacity);
 c.drawImage(img,-w*ax,-h*ay,w,h);c.restore();
}
function piece(c,color='blue',flip=color==='red'){
 sprite(c,color,0,0,46,0,.5,.987,1,flip);
}
function pawn(c,p,color='blue',r=0,s=1,alpha=1){
 pose(c,...p,r,s,()=>piece(c,color),alpha);
}
export function icon(canvas,key){
 const c=canvas.getContext('2d'),s=canvas.width,id=badges[key],img=frames.get(id);
 c.clearRect(0,0,s,s);sprite(c,id,s/2,s/2,.97*s*Math.min(1,img.width/img.height));
}
const curved=id=>id.startsWith('trail-')||id==='boost'||id==='dash';
export function setupTable(canvas,mode,id){
 const close=mode==='perto',hex=mode==='estrela';
 const b=boards[hex?'hex':'square'];
 const ratio=Math.min(3,Math.max(2,window.devicePixelRatio||1));
 const px=Math.max(384,Math.min(1254,Math.round(canvas.parentElement.clientWidth*ratio)));
 const h=close?Math.round(px*200/384):px;
 canvas.width=px;canvas.height=h;
 const c=canvas.getContext('2d');
 if(close){
  c.scale(px/384,h/200);
  const board=frames.get('table');
  for(let i=0;i<5;i++)c.drawImage(board,i===4?748:821,499,i===4?77:78,79,32+i*64,113,64.4,64.4);
  return {width:384,height:200,path:[64,128,192,256,320].map(x=>[x,161]),unit:1};
 }
 const {model,units,scale,setup,point,baseWidth}=b;
 paintBoard(canvas,setup);
 c.setTransform(px/units,0,0,h/units,0,0);
 const sockets=model.colorSockets;
 const colors=colorsForCount(model.bases.length).slice().sort((a,b)=>sockets[a.id]-sockets[b.id]);
 const bases=model.bases.map(row=>row.map(p=>point(p,baseWidth)));
 const active=id==='tax'?['orange','red','green']:
  ['armor','invasion','treasure'].includes(id)?[]:
  ['comet','freeze'].includes(id)?['red']:
  ['investment','insurance'].includes(id)?['orange']:
  id.startsWith('hit-')||['duel','strike','swap'].includes(id)?['blue','red']:['blue'];
 const end=bases[sockets.red][0];
 bases.forEach((row,i)=>row.forEach((p,j)=>{
  if(j===0&&active.includes(colors[i].id))return;
  pawn(c,p,colors[i].id,0,baseWidth*237/368/46);
 }));
 const first=(hex?0:13)+(curved(id)?2:0);
 const path=model.route.slice(first,first+5).map(p=>point(p));
 const home=model.route[model.start[sockets.blue]];
 return {width:units,height:units,path,unit:scale,end,base:bases[sockets.blue][0],home:point(home)};
}
export function duration(id){
 if(id.startsWith('trail-'))return 2530;
 if(id.startsWith('hit-'))return 2130;
 return ({boost:1760,portal:1930,duel:2140,swap:1900,strike:2060,freeze:2020,tax:2160,dash:1550})[id]||1870;
}

// Pousos e seus resíduos são amostrados a partir das casas alcançadas.
// Assim, uma pétala que ficou no chão não é arrastada na curva seguinte.
function steps({path,unit},t,a,b,count,fast=false){
 const clock=phase(t,a,b),pos=(fast?.5-.5*cos(PI*clock):clock)*count;
 const n=Math.min(Math.floor(pos),count-1),k=pos-n;
 const u=fast?k:ease(k,.022,.978),air=fast?sin(PI*u)**2:4*k*(1-k);
 const point=toward(path[n],path[n+1],u);
 // Em velocidade, mantenha a mesma tangente ao entrar e sair de uma curva.
 // A interpolação passa pelo centro de cada casa no contato com o chão.
 if(fast){
  for(let i=0;i<2;i++){
   const x=path[n][i],y=path[n+1][i];
   const left=n?(y-path[n-1][i])/2:y-x;
   const right=n+1<count?(path[n+2][i]-x)/2:y-x;
   point[i]=mix(x,y,ease(k))+k*(1-k)*(left*(1-k)-right*k);
  }
 }
 point[1]-=(fast?9:31)*unit*air;
 const roll=fast?.48*arch(clock)-.14*arch(t,b,b+.1):.145*sin(turn*u);
 return {point,roll,air,pos};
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
function movement(c,id,t,table){
 const {path,unit}=table,start=.1,end=.81;
 const {point,roll,air,pos}=steps(table,t,start,end,4);
 const spread=pop(t,.012,.18,.8,.94),beat=turn*pos;
 for(let i=0;i<=4;i++){
  const age=(t-start-i*(end-start)/4+.012)/.33;
  if(age<=0||age>=1)continue;
  pose(c,...path[i],0,unit,()=>{
   const u=age,rise=1-(1-u)**3;
   if(id==='trail-sakura'){
    const flower=u<.1?'bud':u<.19?'open':'bloom';
    sprite(c,flower,0,-5-8*rise,(17+15*rise)*pop(u,0,.28,.55,1),u*.8-.4);
   }
   for(let j=0;j<3;j++){
    const d=(j+i)%2?1:-1,life=phase(u,j*.08,1);
    const alpha=show(life,0,.1,.5,1),x=d*(7+rise*(19+4*j)),y=-6-arch(life)*(16+4*j);
    if(id==='trail-phoenix')sprite(c,'ember',x,y,10+3*j,life*1.9-.7,.5,.5,alpha,d<0);
    if(id==='trail-sakura')sprite(c,'petal',x+sin(8*life)*6,y-17*arch(life),9+2*j,life*5+j,.5,.5,alpha,d<0);
    if(id==='trail-ravens')sprite(c,'plume',-7-rise*(18+9*j),y-20*(1-u),14-j,life*3+j,.5,.5,alpha);
    if(id==='trail-wisp')sprite(c,'spark',x*.86,y-14*life,9-j,d*life*.32,.5,.5,alpha);
    if(id==='trail-shuriken')glint(c,life,x,y,12-j);
   }
  });
 }
 pose(c,...point,roll,unit*(1+.04*air-.045*arch(t,.036,.112)),()=>{
  const orbit=front=>{
   for(const d of sides){
    const a=turn*(t*2.7)+(d===1?0:PI),depth=sin(a);
    if((depth>=0)!==front)continue;
    const x=39*cos(a),y=-32+32*depth-4*cos(a*2);
    const w=(id==='trail-wisp'?28:24)*spread*(1+depth*.18);
    if(id==='trail-wisp')sprite(c,sin(t*42+d)>.91?'wink':'flame',x,y,w,.26*sin(a),.5,.52,1,d<0);
    else sprite(c,'blade',x,y,w,d*turn*t*4.3);
   }
  };
  if(id==='trail-phoenix'){
   const flap=Math.cos(beat-.3);
   const wing=flap>.5?'up':flap<-.5?'down':'half';
   for(const d of sides){
    const tilt=(wing==='up'?.84:wing==='half'?.56:.21)-.5-.59*flap+.43*(1-spread);
    const span=(wing==='up'?42:wing==='half'?51:54)*(1+.06*air);
    sprite(c,wing,d*7,-16,spread*span,d*tilt,.075,.88,1,d<0);
   }
  }
  if(id==='trail-ravens'){
   for(const d of sides){
    const fly=sin(beat*1.5+d*.83);
    const frame=fly>.38?'high':fly<-.38?'low':'fly';
    // Olhos e bico mantêm a mesma âncora nas três poses.
    sprite(c,frame,d*36,-38+d*24-7*fly-8*air,39*spread,-.2*fly,.65,
      frame==='high'?.55:frame==='fly'?.32:.28);
   }
  }
  if(id==='trail-shuriken'||id==='trail-wisp')orbit(false);
  piece(c);
  if(id==='trail-shuriken'||id==='trail-wisp')orbit(true);
 });
}

function captured(c,table,t,at,when,tilt=0){
 const u=phase(t,when,when+.44),{end,unit}=table;
 const goal=end||[at[0]+104,at[1]+5];
 const spot=toward(at,goal,u);
 spot[1]-=unit*((end?129:97)*4*u*(1-u)+8*arch(t,when+.44,when+.52));
 const alpha=end?1:1-ease(u,.51,.94);
 const spin=tilt*(1-u)+.62*arch(u)+turn*ease(u),size=unit*(1-(end?.13:.61)*arch(u));
 // O rival gira ao redor do próprio centro, depois assenta o pedestal na base.
 pose(c,spot[0],spot[1]-30*size,spin,size,()=>pawn(c,[0,30],'red'),alpha);
}
function capture(c,id,t,table){
 const {path,unit,end}=table,at=path[2];
 const magic=id==='hit-magic',punch=id==='hit-spring',sea=id==='hit-shark';
 const hit=magic?.425:punch?.352:sea?.378:.39;
 const take=steps(table,t,0,.21,1);
 const land=ease(t,.69,.913);
 const arrival=toward(take.point,at,land,32*unit);
 const blue=()=>pawn(c,arrival,'blue',take.roll-.13*arch(t,.25,.45)+.14*sin(turn*land),unit);
 const local=fn=>pose(c,...at,0,unit,fn);
 if(sea){
  local(()=>{
   const u=ease(t,.04,.32);
   sprite(c,'fin',-36+38*u,1,39*pop(t,.03,.22,.22,.32),-.14,.5,.94);
   sprite(c,'wave',-12,5,76*pop(t,.19,.46,.54,.76),0,.5,.97);
  });
 }else if(!magic&&!punch){
  local(()=>sprite(c,'moon',0,-57-9*arch(t,.08,.73),68*pop(t,.08,.4,.48,.74),-.38+.6*t));
 }
 if(magic){
  const down=ease(t,.256,.45);
  local(()=>{
   const w=pop(t,.072,.31,.65,.806),lip=-40*w;
   sprite(c,'hat',0,2,61*w,0,.5,.99);
   pose(c,0,lip+(1-down)*(-12*arch(t,.17,.38)),down*turn,1-down,()=>piece(c,'red'));
   const bun=pop(t,.425,.625,.59,.73);
   sprite(c,'rabbit',0,lip,44*bun,.13*sin(31*t),.5,.96);
   sprite(c,'wand',39,-27,41*pop(t,.08,.29,.52,.74),.8-1.06*ease(t,.17,.4),.11,.9,1,true);
   for(let j=0;j<5;j++){
    const u=phase(t,.33+j*.041,.6+j*.045);
    glint(c,u,(j%2?1:-1)*(17+u*26),-35-35*arch(u)+j*4,17-j);
   }
  });
  if(end&&t>.45)pose(c,...end,0,unit,()=>{
   sprite(c,'smoke',0,-15,65*pop(t,.45,.69,.59,.79));
   pawn(c,[0,-15*arch(t,.51,.76)],'red',-.2*arch(t,.51,.8),up(t,.51,.78));
  });
 }else{
  const flinch=arch(t,.16,hit);
  captured(c,table,t,at,hit,-.09*flinch);
 }
 if(land<.05)blue();
 local(()=>{
  if(sea){
   const cross=phase(t,.224,.685),h=arch(cross);
   const w=pop(t,.222,.47,.512,.689);
   sprite(c,'shark',-20+60*cross,-2-70*h,77*w,-.58+1.9*cross,.52,.6);
   for(let j=0;j<7;j++){
    const u=phase(t,.333+j*.037,.586+j*.037),d=j%2?1:-1;
    sprite(c,'drop',d*(9+u*(22+j*3)),-(28+6*j)*arch(u),arch(u)*(8+j),d*(u*2-1),.5,.85);
   }
   sprite(c,'splash',15,3,58*pop(t,.545,.7,.707,.84),0,.5,1);
  }else if(punch){
   const arm=pop(t,.273,.522,.505,.716),k=pop(t,.103,.355,.565,.75);
   const top=-8-57*arm+6*arch(t,.21,.3)+3*arch(t,.49,.58);
   sprite(c,'spring',0,2,30*k,0,.5,.99,1,false,(2-top)/38);
   sprite(c,'glove',0,top+6,54*k,-.1+.12*arm,.5,.95);
   for(const d of sides){
    let u=phase(t,.32,.64);
    sprite(c,'poof',d*(10+25*u),-10-25*u,27*arch(u),d*u);
    sprite(c,'star',d*(13+24*u),top-31+9*d,16*arch(u),u*d*3);
   }
  }else if(!magic){
   for(const d of sides){
    const u=ease(t,.185+(d+1)*.04,.535+(d+1)*.04);
    const fly=pop(t,.16,.37,.49,.693);
    sprite(c,'sword',d*(52-51*u),-21-12*arch(u),58*fly,d*(1.05-1.33*u),.5,.53,1,d>0);
    const dust=phase(t,.35,.72);
    sprite(c,'smoke',d*(5+22*dust),-18-27*dust,41*arch(dust),d*dust,.5,.5,.9,d<0);
    sprite(c,'shard',d*37*dust,-57*arch(dust),10*arch(dust),dust*d*3);
   }
   glint(c,phase(t,.34,.54),1,-36,26);
  }
 });
 if(land>=.05)blue();
 local(()=>prints(c,(t-.89)/.11,.64));
}

// Os óculos são posicionados na altura dos olhos antes de inclinar o peão.
function race(c,t,table,quick){
 const {path,unit}=table,count=quick?3:4;
 const from=quick?.14:.234,to=quick?.72:.715;
 const {point,roll,air,pos}=steps(table,t,from,to,count,true);
 const prep=arch(t,.055,from),stop=arch(t,to-.02,to+.152);
 const angle=roll-.29*prep-.1*stop;
 for(let j=0;j<=count;j++){
  const at=from+(to-from)*Math.acos(1-2*j/count)/PI;
  pose(c,...path[j],0,unit,()=>{
   const u=(t-at+.02)/(j===count?.265:.225);
   if(j===count)prints(c,u,1.16);
   else if(u>0&&u<1){
    for(let i=0;i<2;i++){
     const s=phase(u,i*.2,1),size=arch(s)*(i===0?27:14);
     sprite(c,i===0?'cloud':'dust',-7-31*s-i*3,-4-14*s+i*7,size,-s*.46,.56,.65,1,true);
    }
   }
  });
 }
 pose(c,...point,angle,unit*(1-.083*prep-.074*stop+.033*air),()=>{
  piece(c);
  if(!quick){
   const wear=pop(t,.033,.22,.824,.967);
   sprite(c,'goggles',3,-43-27*(1-wear),45*wear,-.069,.5,.5);
   glint(c,phase(t,.1,.263),14,-51,11);
   glint(c,phase(t,.705,.871),-4,-49,12);
  }else{
   glint(c,phase(pos,0,1),-14,-12);
   glint(c,phase(pos,1,2),-20,-28);
   glint(c,phase(pos,2,3),-19,-13);
  }
 });
}
function relocation(c,id,t,table){
 const {unit,path,base,home}=table;
 const a=path[1],b=path[3];
 if(id==='portal'){
  for(const d of sides){
   const p=d<0?a:b,clock=t-(d<0?0:.328);
   pose(c,...p,0,unit,()=>{
    const w=pop(clock,.02,.24,.317,.57),fall=ease(clock,.195,.404);
    const scale=d<0?1-fall:fall;
    sprite(c,'portal',0,-6,70*w,d*turn*clock*1.24,.5,.5,1,false,.49);
    for(let j=0;j<3;j++){
     const ang=j*turn/3+d*clock*9;
     sprite(c,'shard',cos(ang)*35,-9+12*sin(ang)-j*8,8*w,ang);
    }
    pawn(c,[0,-6*(1-scale)-arch(clock,.123,.456)*18],'blue',d*1.6*(1-scale),scale);
   });
  }
 }else if(id==='reservePawn'){
  const x=base||a,y=home||b,u=ease(t,.26,.697);
  pawn(c,toward(x,y,u,50*unit),'blue',.22*sin(turn*u),unit);
  pose(c,...x,0,unit,()=>sprite(c,'plus',0,-62,23*pop(t,.04,.27,.29,.535)));
  pose(c,...y,0,unit,()=>{
   prints(c,(t-.67)/.28);
   sprite(c,'plus',20,-60-16*ease(t,.63,.92),24*pop(t,.589,.81,.809,.96));
  });
 }else{
  const u=ease(t,.148,.759);
  const p=toward(a,b,u,84*unit),q=toward(b,a,u,9*unit);
  pawn(c,p,'blue',.34*sin(turn*u),unit);
  pawn(c,q,'red',-.28*sin(turn*u),unit);
  for(const [i,spot] of [a,b].entries())pose(c,...spot,0,unit,()=>{
    prints(c,(t-.113)/.26,.77);
    prints(c,(t-.74)/.24);
    glint(c,phase(t,.718,.948),i?19:-19,-51,16);
  });
 }
}
function attack(c,id,t,table){
 const {path,unit}=table,a=path[1],b=path[3],center=path[2];
 if(id==='duel'){
  const attack=ease(t,.086,.34),land=ease(t,.566,.818);
  const p=toward(a,center,attack*.455,16*unit),q=toward(b,center,attack*.455,16*unit);
  pawn(c,toward(p,center,land,23*unit),'blue',.17*arch(t,.18,.44),unit);
  captured(c,table,t,q,.467,-.16*arch(t,.17,.42));
  pose(c,...center,0,unit,()=>{
   const hit=pop(t,.111,.39,.542,.716);
   for(const d of sides){
    const turnIn=ease(t,.173,.33)-.38*arch(t,.33,.473);
    sprite(c,'saber',d*(41-19*turnIn),-42-16*hit,42*hit,-d*(.05+.95*turnIn),.51,.83);
   }
   glint(c,phase(t,.299,.45),0,-72,23);
   glint(c,phase(t,.445,.604),1,-76,19);
   prints(c,(t-.81)/.18);
  });
 }else{
  const flight=ease(t,.227,.482),back=ease(t,.483,.79),advance=ease(t,.61,.855);
  const spot=toward(b,path[0],back,74*unit);
  pawn(c,toward(a,center,advance,22*unit),'blue',.116*arch(t,.165,.42),unit);
  pawn(c,spot,'red',-.58*arch(back),unit);
  pose(c,...spot,0,unit,()=>{
   sprite(c,'target',-6,-21,39*pop(t,.052,.305,.487,.631),-.72*(1-ease(t,.03,.325)));
   if(t>.481)prints(c,(t-.481)/.225);
  });
  pose(c,...(t<.482?toward(a,b,flight):spot),0,unit,()=>{
   sprite(c,'dart',mix(7,-6,flight),-21,47*pop(t,.104,.299,.488,.577),0,.975,.5);
  });
 }
}


function freeze(c,t){
 const prison=pop(t,.155,.434,.727,.912);
 const shiver=show(t,.27,.372,.663,.757);
 sprite(c,'ice',0,3,81*prison,0,.5,.989);
 pawn(c,[shiver*sin(turn*11*t)*1.1,0],'red',.026*shiver*sin(t*65));
 sprite(c,'frost',0,3,64*pop(t,.055,.313,.784,.941),0,.5,.978);
 for(let j=0;j<6;j++){
  const d=j%2?1:-1;
  const u=phase(t,.033+j*.068,.463+j*.058),x=d*(22+u*18+5*sin(7*u+j));
  sprite(c,'flake',x,-98+82*u,(12+j)*arch(u),u*2*d);
  const melt=phase(t,.69+j*.014,.895+j*.017);
  sprite(c,'chip',d*(17+32*melt),-13-arch(melt)*(24+j*4),12*arch(melt),-d*3*melt);
 }
}
function guard(c,t){
 const shield=pop(t,.062,.37,.81,.984),block=arch(t,.469,.672);
 const distance=ease(t,.225,.486);
 const recoil=ease(t,.486,.717);
 pawn(c,[0,0],'blue',-.104*block);
 sprite(c,'shield',19*shield-5*block,-19*shield,42*shield,.15-.51*(1-shield)-.16*block);
 sprite(c,'dart',127-87*distance+42*recoil,-18-37*arch(recoil),39*show(t,.23,.32,.578,.73),
  PI+1.98*recoil,.975,.5);
 glint(c,phase(t,.44,.62),36,-17,19);
 glint(c,phase(t,.568,.778),14,-31,13);
}
function mirrors(c,t){
 const spin=ease(t,.13,.834),angle=turn*spin;
 const render=front=>{
  for(const d of sides){
   const a=angle+(d<0?0:PI),z=sin(a);
   if((z>0)!==front)continue;
   const w=41*pop(t,.05,.31,.783,.955)*(.17+.83*Math.abs(cos(a)));
   sprite(c,'mirror',cos(a)*43,-33+z*19,w,.24*cos(a),.5,.5,1,false,1/(.17+.83*Math.abs(cos(a))));
   glint(c,phase(t,d<0?.218:.473,d<0?.427:.678),cos(a)*43+6,-46+z*19,14);
  }
 };
 render(false);piece(c);render(true);
}
function royals(c,t,id){
 if(id==='comet'){
  const crown=pop(t,.067,.38,.815,.956),bounce=arch(t,.247,.427);
  const cloak=pop(t,.179,.444,.758,.927);
  pose(c,0,0,.063*sin(t*turn*2)*cloak,1,()=>{
   sprite(c,'cape',0,1,68*cloak,0,.5,1);
   piece(c,'red');
   sprite(c,'crown',0,-47-57*(1-crown)+3*bounce,42*crown,-.45*(1-crown),.5,.91);
   glint(c,phase(t,.332,.571),13,-69,16);
   glint(c,phase(t,.499,.716),-12,-64,12);
  });
 }else if(id==='armor'){
  const lock=pop(t,.095,.466,.708,.94);
  const dip=arch(t,.267,.452);
  sprite(c,'crown',0,-7+dip*4,53+2*dip,.085*(1-lock),.5,.93);
  sprite(c,'collar',0,-6-52*(1-lock),62*lock,.19*(1-lock),.5,.884);
  for(const d of sides)glint(c,phase(t,.388+d*.052,.696+d*.056),d*21,-14-29*ease(t,.366,.708),16);
 }else{
  const flag=pop(t,.159,.451,.685,.89),gate=pop(t,.04,.34,.763,.979);
  const clash=arch(t,.337,.59);
  for(const d of sides){
   const wind=sin(turn*3*t+d);
   sprite(c,wind>.03?'flag':'flap',d*22,-44*gate,35*flag,d*(.11+.08*wind),.14,.965,1,d<0);
  }
  sprite(c,'fort',0,0,79*gate,0,.5,.956);
  sprite(c,'crown',0,-21-53*gate-21*clash,37+.5*clash,clash*.38);
  for(const d of sides){
   sprite(c,'saber',d*(27-9*clash),-7,26*flag,-d*(.24+clash*.7),.5,.889);
  }
  glint(c,phase(t,.404,.591),0,-26,22);
 }
}
function life(c,t,id){
 if(id==='heal'){
  const pulse=arch(t,.236,.505)+.67*arch(t,.506,.701);
  pawn(c,[0,-pulse*6],'blue',.077*pulse);
  sprite(c,'heart',0,-78-8*pulse,32*pop(t,.044,.37,.757,.98)*(1+.15*pulse),.075*sin(22*t));
  for(let i=0;i<5;i++){
   const u=phase(t,.097+i*.105,.52+i*.097),d=i%2?1:-1;
   sprite(c,'plus',d*(24+10*arch(u)),-7-53*u,(13+i)*arch(u),.46*(u-.52));
  }
  return;
 }
 const roof=pop(t,.03,.283,.802,.96);
 piece(c);
 const rise=-57-4*roof;
 sprite(c,'canopy',0,rise,80*roof,sin(20*t)*.034,.5,.917);
 for(let j=0;j<10;j++){
  const u=phase(t,.107+j*.055,.337+j*.062),d=j%2?1:-1;
  const x=d*(10+(j*13%25)),y=rise-17-13*(1-Math.abs(x)/38);
  const contact=phase(u,.55,1);
  const falling=phase(u,0,.555);
  sprite(c,'rain',x+d*17*contact,y-54*(1-falling*falling)-14*arch(contact)+8*contact,
   (9+j%4)*show(u,0,.165,.69,1),d*contact*2);
  sprite(c,'splash',x,y+5,17*arch(u,.515,.914),d*.35);
 }
}
function flipCoin(c,x,y,w,u){
 const v=cos(turn*u),face=Math.abs(v);
 pose(c,x,y,0,1,()=>{
  if(face<.185)sprite(c,'stack',0,0,w,0);
  else sprite(c,'coin',0,0,w,.08, .5,.5,1,false,face);
 });
}
function dice(c,id,t){
 const fortune=id==='fortune',extra=id==='extra';
 const jump=arch(t,.058,.305)+.57*arch(t,.33,.517);
 pawn(c,[0,-8*jump],'blue',.08*jump);
 const w=pop(t,.043,.317,.735,.968);
 const roll=ease(t,.08,.43),second=ease(t,.431,.81);
 if(fortune){
  const v=phase(t,.04,.83);
  flipCoin(c,-28,-76-31*arch(v),31*w,1.5*v);
  sprite(c,'die',23,-80-18*arch(v),34*w,turn*roll-.1);
  glint(c,phase(t,.403,.62),35,-97);
 }else if(extra){
  sprite(c,'die',-14,-82-19*arch(roll),34*w,turn*roll);
  sprite(c,'plus',19,-83-4*sin(16*t),23*pop(t,.27,.52,.731,.949),.16*sin(16*t));
 }else{
  const spin=arch(second);
  sprite(c,second>.466?'six':'die',0,-78-31*arch(roll)-32*spin,37*w,turn*(roll+second));
  glint(c,phase(t,.567,.799),15,-90,15);
 }
}
function economy(c,t,id){
 if(id==='investment'){
  const land=arch(t,.295,.421)+arch(t,.421,.543)+arch(t,.543,.655);
  pawn(c,[-23,0],'orange',.12*land);
  for(let i=0;i<4;i++){
   const u=phase(t,.047+.122*i,.356+.121*i);
   const y=-7-10*i-65*(1-u*u);
   const w=show(t,.041+.122*i,.147+.131*i,.756+.021*i,.92+.02*i);
   if(u<.89)flipCoin(c,19,y,32*w,u);
   else sprite(c,'stack',19,y,37*w);
  }
  glint(c,phase(t,.64,.851),32,-46,21);
 }else if(id==='insurance'){
  const check=pop(t,.074,.376,.736,.963);
  pawn(c,[-19,0],'orange',.094*arch(t,.381,.619));
  sprite(c,'policy',18,-14-14*check,46*check,.43*(1-check)+.1);
  const u=ease(t,.15,.482),bounce=ease(t,.482,.806);
  flipCoin(c,93-50*u+36*bounce,-25-30*arch(u)-47*arch(bounce),27*show(t,.152,.264,.604,.82),u+bounce);
  glint(c,phase(t,.392,.697),28,-40,19);
 }else{
  const opening=pop(t,.266,.55,.81,.976),w=show(t,.018,.18,.774,.973);
  sprite(c,opening<.48?'chest':'gold',0,2,61*w,-.065*arch(t,.16,.312),.5,.96);
  for(let i=0;i<4;i++){
   const u=phase(t,.287+i*.062,.704+i*.07);
   flipCoin(c,(i%2?1:-1)*(9+i*8)*u,-37-(39+i*8)*arch(u),24*arch(u)**.4,u);
  }
 }
}
function tax(c,t,{unit,path}){
 pawn(c,path[2],'orange',.09*arch(t,.391,.638),unit);
 for(const d of sides){
  const p=path[d<0?0:4],v=phase(t,d<0?.126:.341,d<0?.582:.817);
  pawn(c,p,d<0?'red':'green',d*.111*arch(v),unit);
  const at=toward(p,path[2],ease(v),60*unit);
  pose(c,...at,0,unit,()=>{
   flipCoin(c,d*13,-26,25*show(v,0,.135,.798,1),v);
   glint(c,phase(v,.76,1),d*21,-39,17);
  });
 }
}
export function render(canvas,table,id,t){
 const c=canvas.getContext('2d');
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
 const {x,y,w,h}=table.viewport;
 c.scale(canvas.width/w,canvas.height/h);
 c.translate(-x,-y);
 if(id.startsWith('trail-'))return movement(c,id,t,table);
 if(id.startsWith('hit-'))return capture(c,id,t,table);
 if(id==='boost'||id==='dash')return race(c,t,table,id==='dash');
 if(['portal','reservePawn','swap'].includes(id))return relocation(c,id,t,table);
 if(id==='duel'||id==='strike')return attack(c,id,t,table);
 if(id==='tax')return tax(c,t,table);
 pose(c,...table.path[2],0,table.unit,()=>{
  if(id==='freeze')freeze(c,t);
  else if(id==='shield')guard(c,t);
  else if(id==='mirror')mirrors(c,t);
  else if(['armor','invasion','comet'].includes(id))royals(c,t,id);
  else if(id==='shelter'||id==='heal')life(c,t,id);
  else if(['fortune','extra','reroll'].includes(id))dice(c,id,t);
  else economy(c,t,id);
 });
}
