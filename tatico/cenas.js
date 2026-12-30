// A arte vem das folhas transparentes e do tabuleiro do Ludo Rivals.
// O tempo é absoluto para poder comparar, pausar e rebobinar as três cenas.
const {PI,cos,sin}=Math,tau=PI*2;
const clamp=n=>Math.min(1,Math.max(0,n));
const range=(t,a,b)=>clamp((t-a)/(b-a));
const smooth=n=>clamp(n)**2*(3-2*clamp(n));
const ease=(t,a,b)=>smooth(range(t,a,b));
const arc=(t,a=0,b=1)=>sin(PI*range(t,a,b));
const hold=(t,a=.04,b=.24,c=.76,d=.96)=>ease(t,a,b)*(1-ease(t,c,d));
const spring=t=>1-Math.exp(-6.7*clamp(t))*cos(9.6*clamp(t));
const pop=(t,a=.04,b=.32,c=.76,d=.96)=>spring(range(t,a,b))*(1-ease(t,c,d));
const sheets={
 rivais:['ovo lanterna faixa cerejeira coroaCorvo barbatana dedo livro foice cubo portal oculos katana alvo forte poeira',
 [[31,29,304,326],[363,0,589,332],[625,83,930,263],[946,27,1240,316],
 [15,330,313,630],[313,407,624,599],[675,333,878,625],[936,367,1250,614],
 [33,644,276,929],[321,631,615,926],[628,635,928,930],[937,710,1252,854],
 [67,935,256,1254],[321,969,618,1249],[625,959,930,1242],[955,968,1228,1226]]],
 poderes2d:['roda relogio pega lupa manto reserva elmo bandeira abraco guardaChuva pilha garantia coleta kart dados bau',
 [[7,16,306,334],[347,25,594,331],[655,36,937,304],[984,28,1218,332],
 [7,380,310,636],[330,355,616,644],[658,345,905,646],[936,347,1247,649],
 [23,683,310,929],[315,655,622,938],[646,663,916,931],[949,654,1236,936],
 [11,965,305,1242],[311,1019,629,1218],[638,972,921,1236],[945,959,1239,1245]]],
 quadrinhos:['fenix chama ninja ramo pena tubarao mola coelho gato neve boca tenis luva falcao casco bolaNeve',
 [[0,0,313,316],[329,0,611,318],[627,35,945,310],[951,6,1247,310],
 [28,322,295,629],[310,362,636,598],[666,318,897,631],[964,317,1225,632],
 [4,655,312,906],[310,698,628,923],[629,641,937,937],[938,668,1254,904],
 [1,974,315,1216],[314,930,622,1248],[625,972,938,1246],[945,955,1245,1253]]],
 sorte:['trevo dupla pincar reflexo boina surpresa pugilista canhao curativo barraca broto maos bolsa skate bumerangue mapa',
 [[22,37,319,324],[333,42,616,315],[647,9,927,324],[945,9,1228,332],
 [12,349,330,631],[350,328,597,636],[614,370,928,620],[931,373,1250,635],
 [9,682,316,905],[317,664,625,925],[627,635,933,927],[941,667,1235,922],
 [3,941,309,1254],[315,998,622,1237],[641,947,897,1254],[942,961,1250,1240]]],
 aventura:['foguete geleira portao ventosa armadura ima cetro varinha torre ariete pocao cogumelo porco seguro saco tapete',
 [[6,57,313,287],[332,18,605,308],[636,14,934,304],[949,59,1243,284],
 [8,319,309,615],[334,340,615,611],[654,315,925,623],[949,321,1245,621],
 [23,628,278,941],[317,671,624,911],[661,628,905,940],[939,671,1245,906],
 [15,972,313,1234],[332,951,593,1237],[623,944,909,1237],[908,1001,1251,1220]]],
 impacto:['asa espirito estrela flor corvo mordida soco cartola lua escudo coroa coracao dado moeda espelho espada',
 [[0,2,322,314],[322,3,604,310],[631,13,936,306],[942,14,1246,305],
 [0,319,325,612],[325,311,625,616],[640,317,915,625],[943,328,1245,606],
 [13,637,299,922],[318,618,617,932],[630,645,940,907],[939,642,1251,919],
 [13,940,305,1244],[312,934,625,1254],[640,916,931,1254],[980,922,1209,1254]]]
};
const tiles=new Map();
async function image(path){
 const img=new Image();img.src='./assets/'+path+'.webp';await img.decode();return img;
}
function tile(id,img,x,y,r,b){
 const el=document.createElement('canvas');
 el.width=Math.round((r-x)*.53);el.height=Math.round((b-y)*.53);
 const ctx=el.getContext('2d');ctx.imageSmoothingQuality='high';
 ctx.drawImage(img,x,y,r-x,b-y,0,0,el.width,el.height);tiles.set(id,el);
}
export async function loadScenes(){
 await Promise.all([
   ...Object.entries(sheets).map(async([key,[names,cells]])=>{
     const img=await image('efeitos/'+key);
     names.split(' ').forEach((name,i)=>tile(name,img,...cells[i]));
   }),
   image('peoes/rivals/default-pawn').then(img=>{
     for(const [i,id] of ['azul','rival'].entries())tile(id,img,i*368+66,64,i*368+303,386);
   }),
   image('board-tradicional').then(img=>tiles.set('mesa',img)),
   image('efeitos/cartas151').then(img=>tile('dardo',img,426,128,820,311))
 ]);
}
// Nome e desenho principal de cada opção, na ordem em que aparecem na tela.
export const acts={
 'trail-phoenix':['Asas/asa','Revoada/fenix','Renascer/ovo'],
 'trail-wisp':['Duplinha/espirito','Faísca/chama','Lanterna/lanterna'],
 'trail-shuriken':['Órbita/estrela','Sensei/ninja','Bandana/faixa'],
 'trail-sakura':['Pétalas/flor','Ramos/ramo','Jardim/cerejeira'],
 'trail-ravens':['Bando/corvo','Plumas/pena','Rei corvo/coroaCorvo'],
 'hit-shark':['Mordida/mordida','Caçada/tubarao','Barbatana/barbatana'],
 'hit-spring':['Gancho/soco','Mola/mola','Peteleco/dedo'],
 'hit-magic':['Cartola/cartola','Coelho/coelho','Feitiço/livro'],
 'hit-ninja':['Eclipse/lua','Gato ninja/gato','Lua nova/foice'],
 freeze:['Bloco/cubo','Nevasca/neve','Cristais/geleira'],
 portal:['Vórtice/portal','Engolido/boca','Passagem/portao'],
 boost:['Piloto/oculos','Disparada/tenis','Foguete/foguete'],
 duel:['Katanas/katana','Boxe/luva','Cavaleiro/armadura'],
 strike:['Na mira/alvo','Falcão/falcao','Ventosa/ventosa'],
 shield:['Escudo/escudo','Casco/casco','Muralha/forte'],
 fortune:['Girou/roda','Trevo/trevo','Rolagem/dado'],
 extra:['Tempo/relogio','Em dobro/dupla','Magia/varinha'],
 swap:['Pinça/pega','Truque/cartola','Ímãs/ima'],
 mirror:['Reflexo/lupa','Susto/reflexo','Duplo/espelho'],
 comet:['Reinado/manto','Boina/boina','Decreto/cetro'],
 reservePawn:['Reforço/reserva','Surpresa/surpresa','Invocar/varinha'],
 armor:['Elmo/elmo','Lutador/pugilista','Torre/torre'],
 invasion:['Tomada/bandeira','Canhão/canhao','Aríete/ariete'],
 heal:['Abraço/abraco','Curativo/curativo','Poção/pocao'],
 shelter:['Abrigo/guardaChuva','Barraca/barraca','Bosque/cogumelo'],
 investment:['Lucro/pilha','Colheita/broto','Cofrinho/porco'],
 insurance:['Garantia/garantia','Guardião/maos','Apólice/seguro'],
 tax:['Magnata/coleta','Bocão/bolsa','Fortuna/saco'],
 dash:['Kart/kart','Skate/skate','Tapete/tapete'],
 reroll:['Dados/dados','Retorno/bumerangue','Virada/moeda'],
 treasure:['Baú/bau','Mapa/mapa','Prêmio/coleta']
};
const draw=(ctx,name,x,y,width,angle=0,flip=false,ax=.5,ay=.5,opacity=1)=>{
 if(width<.5||opacity<=0)return;
 const tile=tiles.get(name),h=width*tile.height/tile.width;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 if(flip)ctx.scale(-1,1);
 ctx.globalAlpha*=clamp(opacity);
 ctx.drawImage(tile,-width*ax,-h*ay,width,h);
 ctx.restore();
};
export function badge(canvas,name){
 const c=canvas.getContext('2d'),s=canvas.width,img=tiles.get(name);
 c.clearRect(0,0,s,s);
 draw(c,name,s*.5,s*.5,s*.95*Math.min(1,img.width/img.height));
}
const Y=148,X=180,step=64;
function road(c){
 const board=tiles.get('mesa');
 for(let i=0;i<5;i++){
   // A casa creme e a estrela vêm da arte do tabuleiro tradicional.
   c.drawImage(board,i===4?748:821,499,i===4?77:78,79,20+step*i,104,65,65);
 }
}
function pawn(c,x,y=Y,rival=false,size=1,angle=0,opacity=1){
 draw(c,rival?'rival':'azul',x,y,46*size,angle,rival,.5,.985,opacity);
}
function takeoff(t,a,b,count=1){
 const v=range(t,a,b)*count;
 const n=Math.min(count-1,Math.floor(v)),u=v-n;
 const air=range(u,.05,.88);
 return {pos:(n+smooth(air))/count,up:arc(air),turn:sin(tau*air),hit:arc(u,.79,1)};
}
function locomotion(c,id,i,t){
 const {pos,up,turn,hit}=takeoff(t,.08,.83,4);
 const x=52+pos*256,y=Y-up*36;
 const body=()=>pawn(c,x,y,false,1-.055*hit,.115*turn);
 const pulse=t*tau,wear=hold(t,.01,.12,.88,.99);
 const landings=fn=>{
   for(let j=0;j<5;j++){
     const s=(t-.078-j*.1875)/.279;
     if(s>0&&s<1)fn(52+j*64,s,arc(s),j);
   }
 };
 switch(id){
 case 'trail-phoenix':
   if(i===0){
     const swing=.49-.72*up+.06*sin(2*pulse);
     for(const side of [-1,1])draw(c,'asa',x+side*11,y-13,54*wear,side*swing,side<0,.09,.9);
   }else if(i===1){
     const fly=ease(t,.04,.88);
     draw(c,'fenix',x-31+62*fly,y-65-6*sin(3*pulse),48*wear,.25*turn-.14);
   }else landings((z,u,r)=>draw(c,'ovo',z,Y-17*arc(u,.1,.9),48*pop(u,.02,.36,.73,1),.14*sin(3*PI*u),false,.5,.92));
   body();break;
 case 'trail-wisp':
 case 'trail-shuriken':{
   const spirit=id==='trail-wisp';
   if(i===0){
     const pair=front=>{
       for(const a of [pulse*2,pulse*2+PI]){
         if((sin(a)>0)!==front)continue;
         draw(c,spirit?'espirito':'estrela',x+37*cos(a),y-27+37*sin(a),(28+4*sin(a))*wear,spirit?.18*cos(a):a*2.6);
       }
     };
     pair(false);body();pair(true);
   }else if(i===1){
     if(spirit)landings((z,u,r)=>draw(c,'chama',z-10,Y-38*u,35*r,.22*sin(2*PI*u),false,.5,.96));
     else draw(c,'ninja',x-41*wear,Y-23-46*arc((pos*4+.42)%1),45*wear,.18*turn);
     body();
   }else{
     if(spirit)draw(c,'lanterna',x-25,y-63,31*wear,.46*sin(4*pulse),false,.5,.04);
     body();
     if(!spirit){
       draw(c,'faixa',x-9,y-59,53*wear,.115*turn);
       landings((z,u,r)=>draw(c,'estrela',z+24,Y-5-35*u,21*r,u*2*tau));
     }
   }
   break;
 }
 case 'trail-sakura':
   if(i===0){
     for(let j=0;j<5;j++){
       const q=(t*2+j*.2)%1;
       draw(c,'flor',x-30*q+31*cos(q*tau),y-64+66*q,24*arc(q)*wear,3*q+j);
     }
   }else if(i===1){
     for(const d of [-1,1])draw(c,'ramo',x+d*8,y-2,47*wear,d*(.37-.38*up),d<0,.08,.94);
   }else landings((z,u,r)=>draw(c,'cerejeira',z,Y,49*pop(u,0,.48,.61,1),.08*sin(tau*u),false,.5,.95));
   body();break;
 case 'trail-ravens':
   if(i===0){
     for(const d of [-1,1])draw(c,'corvo',x+d*35,y-30-21*sin(3*pulse+d),38*wear,.2*turn,d>0);
   }else if(i===1){
     landings((z,u,r,j)=>draw(c,'pena',z-16*sin(u*PI),Y-62*r,36*r,1.9*sin(PI*u),j%2===1));
   }else draw(c,'coroaCorvo',x+37+4*turn,y-30-7*up,41*wear,.08*turn,true);
   body();break;
 }
}

function capture(c,id,i,t){
 const move=takeoff(t,.03,.36,2),finish=takeoff(t,.61,.84);
 const x=52+128*move.pos+64*finish.pos,z=244;
 const blue=()=>pawn(c,x,Y-31*(move.up+finish.up),false,1,.12*(move.turn+finish.turn));
 const hit=.47,depart=ease(t,hit,.87),power=hold(t,.25,.4,.57,.74);
 const foe=(dy=0)=>pawn(c,z-192*depart,Y-dy-77*arc(depart),true,1-.22*arc(depart),-depart*tau);
 const lunge=arc(t,.29,.69),q=range(t,.23,.78);
 if(id==='hit-magic'){
   const v=1-ease(t,.36,.49),back=pop(t,.68,.9,1.2,1.4);
   const k=pop(t,.17,.39,.62,.83);
   if(i===0){
     draw(c,'cartola',z,Y-7,67*k,0,false,.5,.97);
     pawn(c,z,Y-34*power,true,v,.5*(1-v));
   }else if(i===1){
     pawn(c,z,Y,true,v);
     draw(c,'coelho',z,Y-35*arc(t,.41,.8),45*hold(t,.39,.48,.68,.82),-.24*sin(q*tau),false,.5,.97);
     draw(c,'poeira',z,Y-20,76*arc(t,.34,.55));
   }else{
     draw(c,'livro',z,Y+4,69*k,-.15*sin(t*tau),false,.5,.9);
     pawn(c,z,Y-42*power,true,v,(1-v)*tau);
     draw(c,'varinha',z+36,Y-40,36*power,-1.2*lunge,false,.13,.8);
   }
   pawn(c,52,Y,true,back);
   blue();return;
 }
 if(id==='hit-shark'){
   if(i===0){
     draw(c,'barbatana',z,Y,73*hold(t,.18,.36,.63,.75),0,false,.5,.85);
     draw(c,'mordida',z,Y+8,79*hold(t,.33,.49,.54,.72),-.06,false,.5,1);
   }else if(i===1){
     draw(c,'tubarao',z+(q-.45)*172,Y-36*lunge,91*power,(q-.52)*1.95);
   }else{
     for(const side of [-1,1]){
       const a=q*tau+side*PI/2;
       draw(c,'barbatana',z+36*cos(a),Y-10+10*sin(a),56*power,.07*cos(a),sin(a)>0);
     }
   }
   foe((i===0?62:i===1?38:21)*lunge*(1-depart));blue();return;
 }
 if(id==='hit-spring'){
   const lift=hold(t,.35,.49,.51,.69);
   const dy=[38,61,56][i]*lift;
   if(i===0)draw(c,'soco',z-58*(1-lift),Y-14-22*lift,49*power,.76+.39*lift);
   if(i===1)draw(c,'mola',z,Y+6,54*lift,-.19*lift,false,.5,1);
   if(i===2)draw(c,'dedo',z,Y+7,41*lift,.42*cos(q*PI),false,.5,1);
   foe(dy*(1-depart));blue();return;
 }
 if(i===0){
   draw(c,'lua',z,Y-33,79*power,q*tau-.5);
   foe(19*lunge);blue();
 }else if(i===1){
   foe();blue();
   draw(c,'gato',z+172*(q-.46),Y-41*arc(q),72*power,.85*(q-.5));
 }else{
   draw(c,'foice',z+45*sin(q*tau),Y-38+29*cos(q*tau),58*power,2*q*tau);
   foe(26*lunge);blue();
 }
}

function race(c,id,i,t){
 const fast=id==='boost',phase=range(t,.14,.83);
 const progress=phase*phase*(3-2*phase);
 const x=52+256*progress,gas=arc(phase),u=progress*4;
 const b=hold(t,.02,.16,.8,.96);
 const bob=Math.abs(sin(u*PI)),lift=gas*(fast?[8,4,16][i]:[4,13,19][i]);
 const y=Y-lift-6*bob;
 if(fast){
   if(i===0){
     for(const d of [-1,1]){
       const q=range(t,d===1?.12:.7,d===1?.33:.92);
       draw(c,'poeira',x-21-20*q,Y-8-9*q,27*arc(q),-.28*q,d===1);
     }
     const angle=.26*gas;
     pawn(c,x,y,false,1,angle);
     draw(c,'oculos',x+2+42*sin(angle),y-43*cos(angle),43*b,angle);
   }else if(i===1){
     const step=sin(10*PI*progress);
     draw(c,'tenis',x-15*step,y-4-5*bob,32*b,.43*step);
     pawn(c,x,y-7*b,false,1,.15*gas);
     draw(c,'tenis',x+15*step,y-6,34*b,-.43*step);
   }else{
     draw(c,'foguete',x-24*b,y-22,54*b,-.38*cos(phase*PI));
     pawn(c,x,y,false,1,.32*gas);
   }
 }else{
   if(i===2)draw(c,'tapete',x,y,83*b,.17*sin(PI*u));
   pawn(c,x,y-[14,18,6][i]*b,false,1,.13*gas);
   if(i!==2)draw(c,i===0?'kart':'skate',x,y+6,(i===0?78:67)*b,i===0?-.06*bob:-.21*sin(u*PI),false,.5,.9);
 }
}

function passage(c,id,i,t){
 const swap=id==='swap',v=ease(t,.18,.8),arcHeight=arc(v);
 for(const dir of (swap?[1,-1]:[1])){
   const home=X-dir*64,away=X+dir*64;
   const x=home+(away-home)*v,k=hold(t);
   const y=Y-arcHeight*(dir===1?41:5);
   if(swap){
     if(i===0){
       pawn(c,x,y,dir<0,1,.16*sin(tau*v));
       draw(c,'pega',x+4,y-53-41*(1-k),43*k,.18*dir,dir<0,.5,.85);
     }else if(i===1){
       const p=hold(t,.09,.32,.66,.91);
       draw(c,'cartola',home,Y,60*p,-.1*dir,false,.5,.94);
       pawn(c,v<.5?home:away,Y-32*p,dir<0,1-hold(t,.23,.41,.57,.77),dir*v*tau);
       draw(c,'poeira',home,Y-22,45*arc(t,.39,.64));
     }else{
       draw(c,'ima',away+dir*36,Y-19,41*k,.79+.19*sin(v*tau),dir>0);
       pawn(c,x,y,dir<0,1,.34*arcHeight*dir);
     }
   }else{
     for(const [z,arrival] of [[home,false],[away,true]]){
       const open=arrival?hold(t,.37,.52,.83,.98):hold(t,.02,.18,.47,.68);
       const size=[85,78,79][i]*open;
       draw(c,['portal','boca','portao'][i],z,Y-32,size,i===0?t*tau*(arrival?-1:1):0);
       const amount=arrival?ease(t,.5,.78):1-ease(t,.2,.49);
       const h=Y-32;
       c.save();c.translate(z,h);
       if(i===0)c.rotate(tau*(1-amount));
       pawn(c,0,32*amount,false,amount);
       c.restore();
     }
   }
 }
}

function duel(c,id,i,t){
 const target=id==='strike',contact=.43,angle=arc(t,.24,.61);
 if(target){
   const approach=ease(t,.13,contact),recoil=ease(t,contact,.73);
   const x=244-64*recoil,y=Y-21*arc(recoil);
   const start=52+64*ease(t,.54,.81);
   pawn(c,start,Y-24*arc(t,.54,.81));
   pawn(c,x,y,true,1,-.38*arc(recoil));
   if(i===0){
     draw(c,'alvo',x+18,y-11,45*pop(t,.32,.5,.71,.88),.1*sin(18*t));
     draw(c,'dardo',76+175*approach,Y-15-41*arc(approach),46*hold(t,.08,.16,.37,.435),-.5+approach);
   }else if(i===1){
     draw(c,'falcao',x+48-64*approach,y-53-47*(1-approach)-44*ease(t,.68,.91),71*hold(t,.04,.21,.7,.94),-.38+.33*approach,true);
   }else draw(c,'ventosa',71+(x-85)*approach,y-21-24*arc(approach),55*hold(t,.04,.15,.68,.85),.18*sin(12*t));
   return;
 }
 for(const side of [-1,1]){
   const x=X+side*(66-34*angle+8*arc(t,.44,.6)),y=Y-12*angle;
   const k=hold(t,.04,.23,.68,.93);
   pawn(c,x,y,side>0,1,-side*.14*angle);
   if(i===0)draw(c,'katana',x-17*side,y-12,32*k,-side*(.21+.45*angle),side>0,.29,.84);
   if(i===1)draw(c,'luva',x-side*(19+13*angle),y-23,43*k,-.22*side,side>0);
   if(i===2){
     draw(c,'armadura',x-10*side,y-49,39*k,0,side>0);
     draw(c,'escudo',x-22*side,y-14,31*k,-.3*side,side>0);
   }
 }
}

function card(c,id,i,t){
 const k=hold(t),b=pop(t),u=range(t,.14,.82),wave=sin(t*tau),bounce=arc(u);
 const name=acts[id][i].split('/')[1];
 const drawAt=(x,y,w,angle=0,ay=.5)=>draw(c,name,X+x,Y+y,w,angle,false,.5,ay);
 const wear=(n,dx,dy,w,angle=0)=>draw(c,n,X+dx,Y+dy,w,angle);
 const head=-57,heel=-10;
 if(id==='freeze'){
   const shake=1.7*sin(19*tau*t)*k;
   if(i===0){
     const e=pop(t,.06,.31,.72,.91);
     pawn(c,X+shake,Y,true,1-.15*e);
     drawAt(shake,5,76*e,0,.97);
   }else if(i===1){
     pawn(c,X+shake,Y,true);
     for(let j=0;j<5;j++){
       const q=range(t,.075+j*.054,.33+j*.054);
       wear('bolaNeve',cos(3.9*j)*24,-107+101*q*q,20*arc(q),q*3);
     }
     drawAt(0,12,73*hold(t,.21,.54,.75,.93),0,.89);
   }else{
     const a=hold(t,.06,.32,.77,.97);
     drawAt(0,0,80*a,0,.96);
     pawn(c,X+shake,Y,true);
     for(const d of [-1,1]){
       const f=pop(t,.14+d*.05,.49,.7,.98);
       draw(c,'geleira',X+d*19,Y+3,39*f,d*.24,d<0,.5,.96);
     }
   }
   return;
 }
 if(id==='armor'||id==='invasion'){
   if(id==='armor'){
     wear('coroa',0,-17,43*(1-hold(t,.18,.36,.72,.89)));
     if(i===0)drawAt(0,-14-69*(1-ease(t,.06,.29)),49*b,.28*(1-k),.74);
     if(i===1)drawAt(0,-18-20*Math.abs(sin(2*tau*u)),61*k,.26*sin(2*tau*u));
     if(i===2)drawAt(0,2,53*pop(t,.1,.53,.76,.97),0,.97);
   }else{
     const attack=ease(t,.16,.49),recoil=arc(t,.49,.79);
     wear('coroa',29*recoil,-17-41*recoil,44,.5*recoil);
     if(i===0)drawAt(-57+39*attack,-24-14*arc(attack),60*b,.16*wave);
     if(i===1){
       drawAt(-64-11*recoil,-18,57*k,-.14*recoil);
       wear('bolaNeve',-43+43*attack,-16-21*arc(attack),15*arc(attack));
     }
     if(i===2)drawAt(-93+68*attack-17*recoil,-15,60*k,.05*sin(t*37));
   }
   return;
 }
 if(id==='reservePawn'){
   const arrive=ease(t,.39,.73);
   pawn(c,116);
   if(i===0)drawAt(-11+26*arrive,-34-24*arc(t,.07,.59),40*hold(t,.03,.23,.45,.65),wave*.12);
   if(i===1)drawAt(0,0,57*hold(t,.06,.22,.47,.66),.24*sin(t*40),.98);
   if(i===2){
     drawAt(45,-55,44*k,-1.4*arc(t,.17,.63));
     wear('poeira',0,-20,70*arc(t,.24,.68));
   }
   pawn(c,X,Y-32*arc(arrive),false,arrive,-.19*arc(arrive));return;
 }
 if(['investment','insurance','tax','treasure'].includes(id)){
   const tax=id==='tax',x=tax?0:46;
   pawn(c,tax?116:X-23);
   if(tax||id==='investment'){
     for(let j=0;j<3;j++){
       const q=range(t,.1+j*.13,.47+j*.13);
       const z=tax?(j===1?-118:116)*(1-q):x-55*(1-q);
       wear('moeda',z,-17-53*arc(q)-24*(1-q),23*arc(q),q*5);
     }
   }
   const grow=i===0?pop(t):i===1?hold(t,.07,.44,.73,.93):hold(t);
   const hop=i===2?12*arc(t,.28,.62):0;
   const tilt=i===0?.07*wave:i===1?.17*sin(3*tau*u):.32*arc(t,.09,.48);
   drawAt(x,1-hop,62*grow,tilt,.95);
   if(id==='treasure'){
     const q=arc(t,.27,.83);
     wear(i===1?'bau':'moeda',x,-45-32*q,(i===1?36:24)*q,1.5*q);
   }
   return;
 }
 if(id==='shelter'){
   if(i!==0)drawAt(0,i===1?3:-46,i===1?93*b:80*b,.06*wave,.98);
   if(i===0)drawAt(13,-38,79*b,.12*wave,.94);
   pawn(c,X);
   if(i===1){
     for(const d of [-1,1])wear('bolaNeve',d*38,-90+83*((2*t+.5*d)%1),14*k);
   }
   return;
 }
 if(id==='comet'&&i===0)drawAt(-13,-20,80*b,.1*wave);
 if(id==='mirror'&&i===2)drawAt(0,-35,83*b,-.09*wave);
 if(id==='shield'&&i===2)drawAt(0,3,93*b,0,.97);
 pawn(c,X,Y-4*arc(t,.28,.63),id==='comet');
 switch(id){
 case 'shield':
   if(i===0)drawAt(16+34*(1-k),-18,40*b,.14-.36*arc(t,.46,.63));
   if(i===1)drawAt(0,4,49*b,-wave*.14,.99);
   if(i===2)wear('bandeira',30,-56,27*b,.15*wave);
   break;
 case 'comet':
   if(i===0)wear('coroa',0,-65-31*(1-k),40*b,.12*wave);
   if(i===1)drawAt(0,-68-22*(1-k),43*b,-.19*wave);
   if(i===2)drawAt(24,-25,42*k,-.5*wave);
   break;
 case 'heal':
   if(i===0)drawAt(0,-16,43*b*(1+.09*sin(t*27)));
   if(i===1)drawAt(-51*(1-ease(t,.1,.39)),-17,46*k,.32-.88*(1-k));
   if(i===2){
     drawAt(26,-31-21*bounce,29*k,-1.23*arc(t,.23,.67));
     wear('coracao',0,-55-35*u,26*arc(t,.39,.86));
   }
   break;
 case 'mirror':
   if(i===0)drawAt(36+8*wave,-19-26*bounce,39*b,.42*wave);
   if(i===1)drawAt(44,-17-23*bounce,48*k,-.18*sin(t*23));
   if(i===2)for(const d of [-1,1])pawn(c,X+56*d*k,Y,false,.79*k,.15*d,.67);
   break;
 case 'fortune':
   if(i===0)drawAt(42,-27,59*b,tau*2*ease(t,.06,.72));
   if(i===1)drawAt(25*wave,head-27*bounce,39*b,.18*sin(4*tau*t));
   if(i===2)drawAt(-39+85*u,-16-66*bounce,43*k,tau*2*u);
   break;
 case 'extra':
   if(i===0)drawAt(38,-32-22*bounce,40*b,.37*sin(13*t));
   if(i===1)drawAt(36,-19-44*Math.abs(sin(2*PI*u)),53*k,u*tau);
   if(i===2){
     drawAt(31,-33,38*k,-1.23*arc(t,.2,.7));
     wear('dado',4,head-25*arc(t,.33,.88),35*arc(t,.33,.88),tau*u);
   }
   break;
 case 'reroll':
   if(i===0)drawAt(39,-26-50*Math.abs(sin(PI*u*2)),46*k,2*tau*u);
   if(i===1)drawAt(74*sin(u*tau),-20-58*bounce,37*k,3*tau*u);
   if(i===2){
     drawAt(0,head-25*bounce,33*k*Math.abs(cos(3*PI*u)),tau*u);
     wear('dado',38,heel,33*pop(t,.39,.65,.77,.99),tau*ease(t,.38,.76));
   }
   break;
 }
}
export const duration=id=>id.startsWith('trail-')?2460:id==='boost'?1860:2650;
export function scene(canvas,id,index){
 canvas.width=720;canvas.height=356;
 const ctx=canvas.getContext('2d');
 ctx.setTransform(2,0,0,2,0,0);
 return ms=>{
   const t=clamp(ms/duration(id));
   ctx.clearRect(0,0,360,178);road(ctx);
   ctx.save();
   ctx.globalAlpha=hold(t,0,.03,.94,1);
   if(id.startsWith('trail-'))locomotion(ctx,id,index,t);
   else if(id.startsWith('hit-'))capture(ctx,id,index,t);
   else if(id==='boost'||id==='dash')race(ctx,id,index,t);
   else if(id==='swap'||id==='portal')passage(ctx,id,index,t);
   else if(id==='strike'||id==='duel')duel(ctx,id,index,t);
   else card(ctx,id,index,t);
   ctx.restore();
 };
}
