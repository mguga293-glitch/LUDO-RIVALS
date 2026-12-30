import {catalog,cardArt} from './catalogo.js';
import {scene,duration,loadScenes} from '../cenas.js?v=152';
import {CARD,hopDuration,pawnTiming} from '../game.js';
const memo=new Map();
function once(key,fn){
 if(!memo.has(key))memo.set(key,Promise.resolve().then(fn).then(x=>{
  if(x===false||Array.isArray(x)&&x.includes(false))throw Error('Arte ausente em '+key);
  return x;
 }).catch(e=>{memo.delete(key);throw e}));
 return memo.get(key);
}
const texture=src=>once(src,async()=>{const pic=new Image();pic.src=src;await pic.decode();return pic});
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const clamp=t=>Math.max(0,Math.min(1,t));
const piece=(id,index)=>once(id+index,async()=>{
 const pic=await texture('./assets/peoes/rivals/'+id+'.webp'),el=canvas(368,400);
 el.getContext('2d').drawImage(pic,368*index,0,368,400,0,0,368,400);return el;
});
function token(c,img,x,y,w,angle=0,s=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(w*(2-s),w*s);c.drawImage(img,-.5,-.64,1,400/368);c.restore();
}
const site=()=>once('table',async()=>{
 const board=await texture('./assets/board-tradicional.webp'),el=canvas(768,400);
 const ctx=el.getContext('2d');ctx.scale(2,2);
 for(let i=0;i<5;i++)ctx.drawImage(board,i===4?748:821,499,i===4?77:78,79,32+i*64,113,64.4,64.4);
 return el;
});
const sheets={atual:()=>import('../sprites2d.js?v=155'),153:()=>import('./origem153.js'),154:()=>import('./origem154.js')};
async function flat(el,id,code){
 const name=['espiral','lisa'].includes(code)?154:code;
 const m=await sheets[name]();
 await once('flat'+name,m.prepare);
 const board=await site(),film=canvas(768,400),ctx=el.getContext('2d');
 const table={width:384,height:200,path:[64,128,192,256,320].map(x=>[x,161]),unit:1,trial:code==='espiral',viewport:{x:0,y:0,w:384,h:200}};
 return t=>{
  m.render(film,table,id,t);
  ctx.clearRect(0,0,768,400);ctx.drawImage(board,0,0);ctx.drawImage(film,0,0);
 };
}
async function classic(host,el,id,code,blue){
 const board=await site(),c=el.getContext('2d');
 const stage=document.createElement('div');stage.className='retro-stage';host.append(stage);
 if(code==='140'){
  const m=await import('./estreia.js');
  await texture(cardArt(id));
  m.announceCard(stage,{id},()=>cardArt(id));
 }else{
  const m=await import('./auras.js');
  stage.dataset.effect=id;m.emit(stage,0,365,'move');
 }
 const animations=stage.getAnimations({subtree:true});animations.forEach(a=>a.pause());
 c.scale(2,2);
 return t=>{
   c.clearRect(0,0,384,200);c.drawImage(board,0,0,384,200);
   if(code==='140'){
    animations.forEach(a=>a.currentTime=850*t);
   }else{
    const pos=Math.min(3.999,t*4),i=Math.floor(pos),q=pos-i;
    const u=clamp(q/.77),x=64+64*(i+u),y=134-4*u*(1-u)*38;
    token(c,blue,x,y,69,.117*Math.sin(u*6.28));
    stage.style.left=100*x/384+'%';stage.style.top=y/2+'%';
    animations.forEach(a=>a.currentTime=365*q);
   }
 };
}
// Os estudos usavam o mesmo salto com uma câmera que seguia o peão.
// Aqui os cinco centros são fixos, para facilitar a comparação.
async function study(el,entry,code,blue,red){
 const {leap}=await import('./ink.js');
 const first=code==='147';
 const m=first?await import('./hits147.js'):code==='pintura'?await import('./pintura.js'):await import('./desenho.js');
 const mode=['fire','ninja','volt'][entry.study]||'volt';
 const i=first?['hit-shark','hit-spring','hit-magic'].indexOf(entry.id):entry.index;
 if(first)await once('pre147',async()=>m.stock(await texture('./impactos.webp')));
 if(code==='pintura')await once('studies',async()=>m.loadPaintedParts(await texture('./arquivo156/partes.webp'),[
   [0,0,312,310],[313,6,311,300],[626,10,310,286],[936,44,318,216],
   [9,314,301,300],[313,316,314,298],[625,310,341,295],[926,326,328,280],
   [0,621,311,316],[319,633,297,295],[618,647,337,260],[969,620,268,322],
   [0,941,309,300],[309,928,320,326],[628,951,310,276],[952,937,302,309]
 ]));
 const board=await site(),c=el.getContext('2d');c.scale(2,2);
 const hero=mode==='ninja'?await piece('ninja',0):blue;
 const capture=mode==='volt',hop=hopDuration(4),hits=[.68,1.68,2.68,3.68].map(n=>n*hop),land=hits[3];
 const body=ms=>{
   const pos=clamp(ms/(hop*4))*4,n=Math.min(3,Math.floor(pos)),p=leap(mode,pos-n);
   return [(capture?0:64)+64*(n+p.advance),134-48*p.height,p];
 };
 return progress=>{
   const t=progress*(land+(capture?870:704)),hit=(t-land)/pawnTiming.capture;
   const [x,y,p]=body(t);
   c.clearRect(0,0,384,200);c.drawImage(board,0,0,384,200);
   if(!capture){
    c.save();c.scale(.82,.82);m.trail(c,mode,i,ms=>{
     const [a,b]=body(ms);return [a/.82,b/.82+17];
    },t,land,hits);c.restore();
   }else if(hit<0)token(c,red,256,134,68);
   if(!capture||hit<0||hit>.25)token(c,hero,x,y,67*p.scale,p.tilt,p.stretch);
   if(capture){
     const v=clamp(hit);
     if(hit>=0&&v<1){
      c.save();c.globalAlpha=clamp((1-v)*3);
      token(c,red,256-204*v,134-330*v*(1-v),67*(1-.38*v),Math.PI*2*v);
      c.restore();
     }
     c.save();c.translate(256,151);c.scale(.72,.72);
     if(first)m.impact(c,i,hit);else m.strike(c,i,hit);c.restore();
   }
 };
}
export async function mount(host,id,code){
 const el=canvas(768,400),entry=catalog.get(id);
 if(!entry||!entry.options.some(o=>o.code===code))throw Error('Opção inválida');
 host.replaceChildren(el);
 host.dataset.code=code;
 if(['atual','153','lisa','espiral'].includes(code))return flat(el,id,code);
 if(code.startsWith('arte')){
   await once('cenas',loadScenes);
   const paint=scene(el,id,Number(code.at(-1))-1);
   return t=>paint(t*duration(id));
 }
 const [blue,red]=await Promise.all([piece('default-pawn',0),piece('default-pawn',1)]);
 if(code==='145'||id==='hit-classic')return board145(host,el,id,code,blue,red);
 if(code==='140'||code==='141')return classic(host,el,id,code,blue);
 if(['pintura','desenho'].includes(code)||code==='147'&&entry.group==='captura')return study(el,entry,code,blue,red);
 const styled=code.startsWith('estilo'),index=styled?Number(code.at(-1))-1:-1;
 const edition=styled?'152':code==='jogo'?'151':code;
 if(styled){
   const library=await import('./style-vfx.js');
   await once('style'+index,()=>Promise.all([library.loadPowers(),library.loadStyle(index)]));
 }
 if(CARD[id]){
   const m=await import('./cartas'+edition+'.js');
   await once('spells'+edition,m.prepareSpells);
   const draw=m.previewSpell(el,id,blue,red,'default-pawn',styled?{style:index}:undefined);
   return t=>draw(t*(id==='boost'&&Number(edition)>=150?1410:2170));
 }
 const m=await import('./motor'+edition+'.js');
 await once('motor'+edition,styled?m.prepareScenes:m.ready);
 const draw=styled?m.effectPlayer(el,id,index,blue,red):m.player(el,id,blue,red);
 return t=>draw(t*(entry.group==='captura'?2680:1990));
}
export function peak(id,code){
 const {group}=catalog.get(id);
 if(code==='145')return id==='mirror'?.47:id==='portal'?.466:.412;
 if(group==='captura'){
  if(code.startsWith('arte'))return .481;
  if(['pintura','desenho','147'].includes(code))return .55;
  if(['atual','lisa','espiral','153'].includes(code))return id==='hit-magic'?.56:id==='hit-spring'&&code==='atual'?.37:.426;
  return .582;
 }
 return group==='cartas'?.438:.412;
}


// Alinha o contato das capturas sem alterar a ordem dos desenhos ou a física.
// A troca de A ou B preserva o instante da comparação, inclusive na pausa.
export function aligned(id,code,t){
 if(!id.startsWith('hit-'))return t;
 const main=({'hit-spring':.339,'hit-shark':.378,'hit-magic':.425,'hit-ninja':.39})[id]||.5;
 let hit=main;
 if(code==='153'&&id==='hit-spring')hit=.352;
 if(code.startsWith('arte'))hit=.47;
 if(['pintura','desenho','147'].includes(code))hit=3.68*hopDuration(4)/(3.68*hopDuration(4)+870);
 if(['jogo','148','146','146b'].includes(code)||code.startsWith('estilo')){
   hit=['hit-spring','hit-shark','hit-magic'].includes(id)?1380/2680:(200+420*2.73)/2680;
 }
 const d=hit-main;
 const u=t<main?t/main:(1-t)/(1-main);
 return clamp(t+d*u*(2-u));
}

const legacyBadges={
 'trail-fire':[13,27,305,285],'trail-ninja':[323,26,299,283],'trail-ice':[627,26,298,278],'trail-king':[937,32,305,270],
 'trail-volt':[16,325,289,294],'trail-space':[308,334,315,270],'trail-gem':[628,335,296,283],'trail-dragon':[936,319,307,298],
 'trail-ghost':[321,629,302,285],'hit-king':[934,626,306,294],'hit-volt':[13,937,277,275],
 'hit-dragon':[295,937,332,275],'hit-space':[628,943,299,269]
};
const prototypes={'trail-magma':[313,6,311,300],'hit-hammer':[0,621,311,316],'hit-plasma':[319,633,297,295],'hit-storm':[618,647,337,260]};
export async function emblem(id){
 if(id==='hit-classic')return './assets/icons/duel-stand.webp';
 if(cardArt(id))return cardArt(id);
 return once('icon'+id,async()=>{
   const el=canvas(116,116),c=el.getContext('2d');
   const clip=legacyBadges[id]||prototypes[id];
   if(clip){
    const source=await texture(legacyBadges[id]?'./assets/efeitos/rivals146.webp':'./arquivo156/partes.webp');
    const [,,w,h]=clip,k=112/Math.max(w,h);
    c.drawImage(source,...clip,(116-w*k)/2,(116-h*k)/2,w*k,h*k);
   }else if(catalog.get(id).options[0].code==='141'){
    const m=await import('./auras.js'),box=document.createElement('span');
    box.innerHTML=m.tokens(id);
    const svg=box.querySelector('svg');
    svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
    return 'data:image/svg+xml,'+encodeURIComponent(svg.outerHTML);
   }else{
    const m=await sheets.atual();await once('flatatual',m.prepare);m.icon(el,id);
   }
   return el.toDataURL('image/png');
 });
}

async function board145(host,el,id,code,blue,red){
 const m=await import('./mesa145.js'),board=await site();
 const c=el.getContext('2d');c.scale(2,2);
 const stage=document.createElement('div'),panel=document.createElement('div'),body=document.createElement('div');
 stage.className='retro-stage';panel.className='retro-panel';body.className='retro-body';
 stage.append(panel);host.append(stage);panel.append(body);
 const size=()=>{panel.style.transform='scale('+stage.clientWidth/384+')'};
 size();const obs=new ResizeObserver(size);obs.observe(stage);
 const actor=canvas(368,400);actor.getContext('2d').drawImage(id==='freeze'?red:blue,0,0);
 actor.className='retro-token';body.append(actor);
 const ice=id==='freeze',guard=id==='shield',mirror=id==='mirror';
 if(ice||guard){
  const layers=ice?[['pawn-ice pawn-ice-back','gelo-fundo'],['pawn-ice pawn-ice-front','gelo-frente'],['pawn-ice pawn-ice-crack','gelo-rachadura']]:[['pawn-guard','escudo']];
  await Promise.all(layers.map(async([cls,asset])=>{
    const node=(await texture('./assets/efeitos/'+asset+'.webp')).cloneNode();
    node.className=cls;body.append(node);
  }));
  if(ice){
    m.animateIce(body,0,false);m.animateIce(body,1190,true);
  }else{
    m.animateGuard(body,0,'shield');m.animateGuard(body,1120,'shield-hit');
  }
  for(const x of panel.getAnimations({subtree:true}))if(x.effect.getTiming().delay>=1000)x.effect.updateTiming({fill:'forwards'});
 }else if(mirror){
  m.animateMirrorFlash(panel,{point:[.5,.65],at:0});
 }else if(id==='boost'){
   const trail=document.createElement('span');trail.className='pawn-turbo-trail';body.append(trail);
   m.animateTurboTrail({piece:body,at:0,interval:280,angle:0});
 }else{
   body.hidden=true;
   m.burst(panel,code,id==='portal'?'portal':'capture');
   await Promise.all([...panel.querySelectorAll('img')].map(pic=>pic.decode()));
 }
 const anim=panel.getAnimations({subtree:true});anim.forEach(a=>a.pause());
 return t=>{
  c.clearRect(0,0,384,200);c.drawImage(board,0,0,384,200);
  let time=t*1920;
  if(id==='boost'){
    const pos=Math.min(3.999,t*4),u=pos%1;
    body.style.transform='translate('+(pos*64-128)+'px,'+(-108*u*(1-u))+'px)';
    time=u*280;
  }else if(mirror)time=Math.max(0,(t-.34)*1600);
  else if(id==='portal'){
    const u=clamp((t-.34)/.3),x=clamp((t-.1)/.24);
    token(c,blue,u<.5?64+128*x:319,134-33*Math.sin(x*Math.PI),68*Math.abs(Math.cos(u*Math.PI)),Math.PI*u*2);
    time=Math.max(0,(t-.34)*1970);
  }else if(id==='hit-classic'){
    const u=clamp((t-.48)/.4),pos=clamp((t-.08)/.40)*2;
    token(c,blue,64+64*pos,134-29*Math.abs(Math.sin(Math.PI*pos)),69);
    c.save();c.globalAlpha=1-u**3;token(c,red,192+116*u,134-300*u*(1-u),69*(1-.6*u),Math.PI*2*u);c.restore();
    time=Math.max(0,(t-.48)*1700);
  }
  anim.forEach(a=>a.currentTime=time);
 };
}

