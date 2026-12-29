import {geometryFor,getColor,hopDuration,pawnEffectTiming,pawnTiming,positionOf} from './game.js';
import {pawnAnchor,scheduleBoardVfx} from './effekseer-vfx.js';

export const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
export const diceDuration=pawnTiming.diceRoll;
export const canAnimate=()=>!reducedMotion.matches&&!document.hidden&&typeof Element.prototype.animate==='function';
export const nativePopupExit=CSS.supports('overlay: auto')&&CSS.supports('transition-behavior: allow-discrete');

const popupAnimations=new WeakMap();
const popupFrames={
  enter:[
    {opacity:0,transform:'translateY(27px) scale(.91)'},
    {opacity:1,transform:'translateY(-4px) scale(1.017)',offset:.68},
    {opacity:1,transform:'none'}
  ],
  switch:[
    {opacity:.48,transform:'translate(11px, 4px) scale(.986)'},
    {opacity:1,transform:'none'}
  ],
  exit:[
    {opacity:1,transform:'none'},
    {opacity:0,transform:'translateY(18px) scale(.94)'}
  ]
};

export function stopPopupMotion(dialog){
  const current=popupAnimations.get(dialog);
  if(current){
    for(const animation of current)animation.cancel();
    popupAnimations.delete(dialog);
  }
  if(dialog.hasAttribute('data-closing')){
    delete dialog.dataset.closing;
    dialog.querySelector('.dialog-layout').inert=false;
  }
}

export function animatePopup(dialog,transition,done){
  const available=canAnimate();
  const layout=dialog.querySelector('.dialog-layout');
  const closing=transition==='exit';
  const visible=available&&closing?getComputedStyle(layout):null;
  const start=visible?{transform:visible.transform,opacity:Number(visible.opacity)}:null;
  stopPopupMotion(dialog);
  if(!available)return;
  const entering=transition==='enter';
  const timedReveal=entering&&dialog.dataset.view==='draw:draw';
  const duration=closing?Number.parseFloat(getComputedStyle(dialog).getPropertyValue('--popup-exit'))||320:
    timedReveal?420:entering?550:360;
  const [first,...rest]=popupFrames[transition];
  const firstFrame=start??(timedReveal?{...first,opacity:.9}:first);
  const panel=layout.animate([firstFrame,...rest],{
    duration,easing:closing?'ease-in-out':'cubic-bezier(.23,.62,.33,1)',fill:closing?'forwards':'none'
  });
  const animations=[panel];
  popupAnimations.set(dialog,animations);
  if(closing){
    dialog.dataset.closing='';
    layout.inert=true;
    panel.onfinish=()=>{if(popupAnimations.get(dialog)===animations)done();};
    return;
  }
  const artwork=dialog.querySelector('.identity-heading-art');
  if(artwork)animations.push(artwork.animate([
    {transform:'translateY(7px) rotate(-7deg) scale(.88)',opacity:.56},
    {transform:'translateY(-4px) rotate(4deg) scale(1.06)',opacity:1,offset:.57},
    {transform:'none',opacity:1}
  ],{duration:duration+65,delay:55,easing:'ease-out',fill:'backwards'}));
}

const travelKinds=new Set(['step','speed','start','portal','capture','swap']);
const effects={
  start:['#8feaff','icons/star'],
  capture:['#ff9a72','icons/duel'],
  portal:['#f3a9ff','art-4'],
  draw:['#ffdc65','icons/star']
};

function frame(time,point,{lift=0,scale=1,opacity=1,angle=0}={}){
  return {time,point,lift,scale,opacity,angle};
}

function hop(frames,from,to,at,duration,height){
  const airTime=duration*.68;
  for(const progress of [.23,.5,.77]){
    const arch=4*progress*(1-progress);
    const point=from.map((value,axis)=>value+(to[axis]-value)*progress);
    frames.push(frame(at+airTime*progress,point,{lift:height*arch,scale:1+.09*arch}));
  }
  frames.push(frame(at+airTime,to,{scale:.95}));
  frames.push(frame(at+duration,to));
  return at+airTime;
}

function vanish(frames,from,to,at,duration,capture){
  if(capture){
    const height=Math.min(67,25+Math.hypot(to[0]-from[0],to[1]-from[1])*52);
    for(let i=1;i<=9;i++){
      const t=i/9,arc=4*t*(1-t);
      const center=from.map((v,axis)=>v+(to[axis]-v)*t);
      frames.push(frame(at+duration*t,center,{lift:height*arc,angle:360*t,scale:1+.32*arc}));
    }
    return;
  }
  frames.push(frame(at+duration*.34,from,{lift:6,scale:.68,opacity:.65,angle:capture?-17:0}));
  frames.push(frame(at+duration*.45,from,{lift:9,scale:.38,opacity:0}));
  frames.push(frame(at+duration*.52,to,{lift:5,scale:.48,opacity:0}));
  frames.push(frame(at+duration*.82,to,{lift:2,scale:1.12}));
  frames.push(frame(at+duration,to));
}

function plan(game,events,sprites,delay){
  const players=new Map(game.players.map(player=>[player.id,player]));
  const tracks=new Map(),payments=[],pulses=[],landings=[],pawnEffects=[],turboTrails=[],arrivals=[];
  let landedAt=delay,portalStart=null,swapStart=null,duration=0;
  for(const event of events){
    if(event.recipient){
      payments.push({...event,at:landedAt});
      duration=Math.max(duration,landedAt+pawnTiming.payment);
      continue;
    }
    const {kind,player:id,index,from,to}=event;
    const key=id+':'+index,player=players.get(id),sprite=sprites.get(key);
    if(!player||!sprite)continue;
    const position=progress=>positionOf(game,player,index,progress);
    if(!travelKinds.has(kind)){
      if(kind==='finish'){
        arrivals.push({piece:sprite.piece,point:sprite.point,at:landedAt});
        duration=Math.max(duration,landedAt+pawnTiming.finishLanding);
      }else if(kind==='mirror-hit'){
        pulses.push({kind,point:position(to),at:landedAt});
        duration=Math.max(duration,landedAt+pawnEffectTiming[kind]);
      }else if(pawnEffectTiming[kind]){
        pawnEffects.push({kind,piece:sprite.piece,at:landedAt});
        duration=Math.max(duration,landedAt+pawnEffectTiming[kind]);
      }else if(effects[kind]){
        pulses.push({kind,point:position(to),at:landedAt});
        duration=Math.max(duration,landedAt+pawnTiming.drawLanding);
      }
      continue;
    }
    let frames=tracks.get(key);
    if(!frames){
      frames=[frame(0,sprite.previous)];
      tracks.set(key,frames);
    }
    const last=frames.at(-1);
    if(kind==='portal'&&portalStart===null)portalStart=landedAt;
    if(kind==='swap'&&swapStart===null)swapStart=landedAt;
    const at=Math.max(last.time,kind==='portal'?portalStart:kind==='swap'?swapStart:landedAt);
    const end=to===player.pawns[index].pos?sprite.point:position(to);
    let cursor=at;
    if(at>last.time)frames.push(frame(at,last.point));
    if(kind==='step'||kind==='speed'||kind==='swap'){
      const delta=Math.sign(to-from),speed=kind==='speed';
      const color=getColor(player.color).light;
      const interval=hopDuration(Math.abs(to-from),speed);
      let previous=last.point;
      for(let pos=from+delta;delta&&pos!==to+delta;pos+=delta){
        const next=pos===to?end:position(pos);
        const at=hop(frames,previous,next,cursor,interval,speed?13:19);
        landings.push({point:next,color,at,turbo:speed,piece:sprite.piece,takeoff:cursor,interval});
        if(speed){
          const angle=Math.atan2(next[1]-previous[1],next[0]-previous[0]);
          turboTrails.push({piece:sprite.piece,at:cursor,interval,angle});
          duration=Math.max(duration,at+pawnTiming.turboLanding);
        }
        previous=next;
        cursor+=interval;
      }
    }else if(kind==='start'){
      const touchdown=hop(frames,last.point,end,at,pawnTiming.start,25);
      landings.push({point:end,color:getColor(player.color).light,at:touchdown,piece:sprite.piece,takeoff:at,interval:pawnTiming.start});
      cursor+=pawnTiming.start;
      pulses.push({kind,point:end,at:cursor-45});
    }else{
      const capture=kind==='capture',length=capture?pawnTiming.capture:pawnTiming.portal;
      vanish(frames,last.point,end,at,length,capture);
      cursor+=length;
      pulses.push({kind,point:position(from),at});
      if(!capture)pulses.push({kind,point:end,at:at+length*.48});
    }
    if(kind!=='capture')landedAt=Math.max(landedAt,cursor);
    duration=Math.max(duration,cursor);
  }
  return {tracks,pulses,landings,pawnEffects,turboTrails,arrivals,payments,duration};
}

function animateTrack(sprite,frames,width,height){
  const {piece,point}=sprite;
  const duration=frames.at(-1).time;
  const rise=Math.max(.77,Math.min(1,width/365));
  const keyframes=frames.map(({time,point:[x,y],lift,scale,opacity,angle})=>({
    offset:time/duration,opacity,
    transform:'translate(calc(-50% + '+((x-point[0])*width)+'px), calc(-64% + '+((y-point[1])*height-lift*rise)+'px)) '+
      'rotate('+angle+'deg) scale('+scale+')'
  }));
  piece.classList.add('pawn-travelling');
  const animation=piece.animate(keyframes,{duration});
  animation.onfinish=()=>piece.classList.remove('pawn-travelling');
  return ()=>{animation.cancel();piece.classList.remove('pawn-travelling');};
}

function boardDecoration(layer,className,[x,y]){
  const decoration=document.createElement('span');
  decoration.className=className;
  decoration.setAttribute('aria-hidden','true');
  decoration.style.left=(x*100)+'%';
  decoration.style.top=(y*100)+'%';
  layer.append(decoration);
  return decoration;
}

function animateDecoration(element,frames,timing){
  const animation=element.animate(frames,timing);
  animation.onfinish=()=>element.remove();
  return ()=>{animation.cancel();element.remove();};
}

function animateShadow(layer,{point},frames,width,height){
  const shadow=boardDecoration(layer,'pawn-shadow',point);
  const duration=frames.at(-1).time;
  const keyframes=frames.map(({time,point:[x,y],lift,opacity})=>({
    offset:time/duration,
    opacity:opacity*(.49-.29*Math.min(1,lift/24)),
    transform:'translate(calc(-50% + '+((x-point[0])*width)+'px), calc(-50% + '+((y-point[1])*height)+'px)) '+
      'scale('+(1-.28*Math.min(1,lift/24))+')'
  }));
  return animateDecoration(shadow,keyframes,{duration});
}

function animateLanding(layer,{point,color,at,turbo}){
  const ring=boardDecoration(layer,'pawn-landing'+(turbo?' pawn-landing-turbo':''),point);
  ring.style.setProperty('--landing-color',color);
  if(turbo){
    const duration=pawnTiming.turboLanding;
    const dust=[[-11,-4],[-7,-11],[-2,-13],[5,-11],[11,-6]].map(([x,y])=>{
      const particle=document.createElement('span');
      particle.className='turbo-particle';
      ring.append(particle);
      return particle.animate([
        {opacity:0,transform:'translate('+x*.25+'px, '+y*.14+'px) scale(.5)'},
        {opacity:.95,offset:.18},
        {opacity:0,transform:'translate('+x+'px, '+y+'px) scale(.75)'}
      ],{duration,delay:at,easing:'ease-out',fill:'both'});
    });
    const removeRing=animateDecoration(ring,[
      {opacity:0,scale:.54},
      {opacity:1,scale:.87,offset:.18},
      {opacity:0,scale:1.33}
    ],{duration,delay:at,easing:'ease-out',fill:'both'});
    return ()=>{dust.forEach(animation=>animation.cancel());removeRing();};
  }
  return animateDecoration(ring,[
    {opacity:0,scale:.72},
    {opacity:.85,scale:.92,offset:.22},
    {opacity:0,scale:1.38}
  ],{duration:315,delay:at,easing:'ease-out',fill:'both'});
}

function animateTurboTrail({piece,at,interval,angle}){
  const trail=piece.querySelector('.pawn-turbo-trail');
  const transform='translate(-50%,-50%) rotate('+angle+'rad)';
  const animation=trail.animate([
    {opacity:0,transform:transform+' scale(.69)'},
    {opacity:.76,transform,offset:.34},
    {opacity:0,transform:transform+' scale(1.16)',offset:.84},
    {opacity:0,transform:transform+' scale(1.16)'}
  ],{duration:interval,delay:at,easing:'ease-out'});
  return ()=>animation.cancel();
}

function animatePawnLayer(layer,frames,delay,duration){
  const animation=layer.animate(frames,{duration,delay,fill:'both',easing:'ease-out'});
  animation.onfinish=()=>animation.cancel();
  return ()=>animation.cancel();
}

function pawnDecoration(piece,className){
  const decoration=document.createElement('span');
  decoration.className=className;
  decoration.setAttribute('aria-hidden','true');
  piece.append(decoration);
  return decoration;
}

function animateIce(piece,at,thaw){
  const duration=thaw?pawnEffectTiming.thaw:pawnEffectTiming.freeze;
  const frames=thaw?[
    {opacity:1,scale:1},
    {opacity:1,scale:'1.04 .98',offset:.25},
    {opacity:0,scale:'1.12 .93',offset:.57},
    {opacity:0,scale:1}
  ]:[
    {opacity:0,scale:'.88 .07'},
    {opacity:.92,scale:'1.04 .88',offset:.53},
    {opacity:1,scale:1}
  ];
  const shell=[...piece.querySelectorAll('.pawn-ice-back,.pawn-ice-front')];
  const cleanups=shell.map(layer=>animatePawnLayer(layer,frames,at,duration));
  if(!thaw)return cleanups;

  cleanups.push(animatePawnLayer(piece.querySelector('.pawn-ice-crack'),[
    {opacity:0},{opacity:1,offset:.23},{opacity:.85,offset:.34},{opacity:0,offset:.60},{opacity:0}
  ],at,duration));
  const width=piece.firstElementChild.offsetWidth;
  for(const [x,y,angle,scale] of [[-.93,-.22,-110,.39],[-.65,-.82,-91,.34],[-.24,-.98,-60,.31],
    [.43,-.95,113,.48],[.97,-.66,94,.45],[1.02,.18,72,.35],[-.71,.26,-86,.34]]){
    const shard=pawnDecoration(piece,'pawn-ice-fragment');
    cleanups.push(animateDecoration(shard,[
      {opacity:0,transform:'translate(-50%,-50%) scale(.24)'},
      {opacity:.96,offset:.15},
      {opacity:0,transform:'translate(calc(-50% + '+x*width+'px),calc(-50% + '+y*width+
        'px)) rotate('+angle+'deg) scale('+scale+')'}
    ],{duration:duration-140,delay:at+140,easing:'ease-out',fill:'both'}));
  }
  return cleanups;
}

function animateGuard(piece,at,kind){
  const hit=kind==='shield-hit';
  const art=piece.querySelector('.pawn-guard');
  const duration=pawnEffectTiming[kind];
  const cleanups=[];
  if(hit){
    const width=piece.firstElementChild.offsetWidth;
    const persistent=piece.hasAttribute('data-guard');
    cleanups.push(animatePawnLayer(art,[
      {opacity:1,scale:1,rotate:'0deg',translate:'0px 0px'},
      {opacity:1,scale:1.10,rotate:'-13deg',translate:width*-.035+'px '+width*-.08+'px',offset:.24},
      {opacity:1,scale:1.04,rotate:'-6deg',translate:width*-.018+'px '+width*-.035+'px',offset:.58},
      {opacity:persistent?1:0,scale:persistent?1:.73,rotate:'0deg',translate:'0px 0px'}
    ],at,duration));
  }else{
    cleanups.push(animatePawnLayer(art,[
      {opacity:0,scale:.64},{opacity:1,scale:1.10,offset:.61},{opacity:1,scale:1}
    ],at,duration));
  }
  if(hit){
    const spark=pawnDecoration(piece,'pawn-shield-spark');
    cleanups.push(animateDecoration(spark,[
      {opacity:0,scale:.42,transform:'translate(-50%,-50%)'},
      {opacity:1,scale:1,offset:.22,transform:'translate(-50%,-50%)'},
      {opacity:0,scale:.40,transform:'translate(-28%,-71%)'}
    ],{duration:260,delay:at+100,easing:'ease-out',fill:'both'}));
  }
  return cleanups;
}

function animateMirrorFlash(layer,{point,at}){
  const duration=pawnEffectTiming['mirror-hit'];
  const ring=boardDecoration(layer,'mirror-ripple',point);
  const cleanups=[animateDecoration(ring,[
    {opacity:0,scale:.49},
    {opacity:1,scale:.96,offset:.26},
    {opacity:0,scale:1.8}
  ],{duration,delay:at,fill:'both',easing:'ease-out'})];
  for(const [x,y,turn] of [[-13,-18,-29],[14,-24,33],[24,-6,51],[-20,7,-47]]){
    const shine=boardDecoration(layer,'mirror-glint',point);
    cleanups.push(animateDecoration(shine,[
      {opacity:0,transform:'translate(-50%,-50%) scale(.40)'},
      {opacity:.95,offset:.32},
      {opacity:0,transform:'translate(calc(-50% + '+x+'px),calc(-50% + '+y+
        'px)) rotate('+turn+'deg) scale(.60)'}
    ],{duration:duration-45,delay:at+35,easing:'ease-out',fill:'both'}));
  }
  return ()=>cleanups.forEach(cleanup=>cleanup());
}

function animateArrival(layer,{piece,point,at}){
  const duration=pawnTiming.finishLanding;
  const scale=Math.min(1.2,layer.clientWidth/345);
  const cleanups=[animatePawnLayer(piece.firstElementChild,[
    {translate:'0 0',scale:'1.05 .94'},
    {translate:'0 '+(-13*scale)+'px',scale:'1.14 1.18',offset:.34},
    {translate:'0 0',scale:'1.07 .94',offset:.70},
    {translate:'0 0',scale:1}
  ],at,duration-115)];
  const rays=boardDecoration(layer,'finish-rays',point);
  cleanups.push(animateDecoration(rays,[
    {opacity:0,transform:'translate(-50%,-50%) scale(.15)'},
    {opacity:.9,offset:.36},
    {opacity:0,transform:'translate(-50%,-50%) scale(1.4) rotate(55deg)'}
  ],{duration,delay:at,easing:'ease-out',fill:'both'}));
  const ring=boardDecoration(layer,'pawn-finish-ring',point);
  cleanups.push(animateDecoration(ring,[
    {opacity:0,scale:.45},{opacity:1,scale:.86,offset:.22},{opacity:0,scale:1.63}
  ],{duration,delay:at,easing:'ease-out',fill:'both'}));
  const label=boardDecoration(layer,'pawn-finish-label',point);
  label.textContent='Chegou!';
  cleanups.push(animateDecoration(label,[
    {opacity:0,translate:'0 0',scale:.72},
    {opacity:1,translate:'0 -8px',scale:1,offset:.32},
    {opacity:1,translate:'0 -11px',scale:1,offset:.68},
    {opacity:0,translate:'0 -19px',scale:.95}
  ],{duration:duration-50,delay:at+45,easing:'ease-out',fill:'both'}));
  return cleanups;
}

function animatePulse(layer,{kind,point:[x,y],at}){
  if(kind==='mirror-hit')return animateMirrorFlash(layer,{point:[x,y],at});
  const [color,image]=effects[kind];
  const pulse=boardDecoration(layer,'board-pulse board-pulse-'+kind,[x,y]);
  pulse.style.setProperty('--pulse-color',color);
  const art=document.createElement('img');
  art.src='./assets/'+image+'.webp';
  art.alt='';
  pulse.append(art);
  return animateDecoration(pulse,[
    {opacity:0,scale:.48},
    {opacity:1,scale:1,offset:.23},
    {opacity:.8,scale:1.18,offset:.54},
    {opacity:0,scale:1.65}
  ],{duration:625,delay:at,easing:'ease-out',fill:'both'});
}

function animatePayment(layer,game,event,width,height){
  const {kind,tile,amount,payer,recipient,at}=event;
  const board=geometryFor(game);
  const base=id=>{
    const spots=board.bases[game.players.find(p=>p.id===id).socket];
    return [0,1].map(d=>spots.reduce((total,pt)=>total+pt[d],0)/spots.length);
  };
  const start=payer?base(payer):board.route[tile],end=base(recipient);
  const dx=width*(end[0]-start[0]),dy=height*(end[1]-start[1]);
  const cleanups=[];
  const count=Math.min(6,amount);
  for(let i=0;i<count;i++){
    const coin=boardDecoration(layer,'rent-coin',start);
    const heightArc=Math.min(start[1],end[1],.32)*height*(.22+i*.048);
    const frames=Array.from({length:19},(_,j)=>{
      const t=j/18,arc=4*t*(1-t);
      return {opacity:Math.min(t*7,1,(1-t)*10),
        transform:'translate(-50%,-50%) translate('+dx*t+'px,'+(dy*t-arc*heightArc)+'px) rotateY('+(540*t)+'deg) scale('+(.78+.56*arc)+')'};
    });
    cleanups.push(animateDecoration(coin,frames,{duration:610,delay:at+i*51,fill:'both'}));
  }
  const tag=boardDecoration(layer,'rent-award',[end[0],end[1]+(end[1]<.5?.08:-.07)]);
  tag.textContent=(kind==='treasure'?'Tesouro':kind==='payday'?'Volta':'Aluguel')+' +'+amount;
  const labels=[[tag,1]];
  if(payer){
    const debit=boardDecoration(layer,'rent-award debit',start);
    debit.textContent='−'+amount;
    labels.push([debit,0]);
  }
  for(const [el,credit] of labels){
    const pose=(d,s)=>'translate(-50%,'+d+'%) scale('+s+')';
    cleanups.push(animateDecoration(el,[
      {opacity:0,transform:pose(0,.65)},{opacity:1,offset:.18,transform:pose(-50,1.1)},
      {opacity:1,offset:.76,transform:pose(-64,1)},{opacity:0,transform:pose(-100,.9)}
    ],{duration:credit?665:610,delay:at+(credit?335:0),fill:'both'}));
  }
  return cleanups;
}

import {emit} from './pawn-fx.js';
const burstByMode={classic:'sun',turbo:'nova',duplas:'ice',survival:'ice',king:'nova',tycoon:'sun'};
export function animateBoard(layer,game,events,sprites,delay,preference='auto'){
  const burst=['ice','sun','nova'].includes(preference)?preference:burstByMode[game.duplas?'duplas':game.mode]||'sun';
  const {tracks,pulses,landings,pawnEffects,turboTrails,arrivals,payments,duration}=plan(game,events,sprites,delay);
  const cleanups=[];
  const {clientWidth:width,clientHeight:height}=layer;
  for(const [key,frames] of tracks){
    const sprite=sprites.get(key);
    if(frames.some(value=>value.lift>6&&value.opacity===1)){
      cleanups.push(animateShadow(layer,sprite,frames,width,height));
    }
    cleanups.push(animateTrack(sprite,frames,width,height));
  }
  for(const payment of payments)cleanups.push(...animatePayment(layer,game,payment,width,height));
  const apply=(piece,at,ms,event)=>{
    if(!piece.dataset?.effect||piece.dataset.effect==='no-effect'||reducedMotion.matches)return;
    const clear=emit(piece,at,ms,event);
    if(clear)cleanups.push(clear);
  };
  for(const landing of landings){
    cleanups.push(animateLanding(layer,landing));
    apply(landing.piece,landing.takeoff,landing.interval,'step');
  }
  for(const trail of turboTrails)cleanups.push(animateTurboTrail(trail));
  const turboLanding=landings.find(landing=>landing.turbo);
  if(turboLanding)cleanups.push(scheduleBoardVfx(layer,'turbo',turboLanding.point,turboLanding.at));
  for(const {kind,piece,at} of pawnEffects){
    if(kind==='freeze'||kind==='thaw')apply(piece,at,pawnEffectTiming[kind],kind);
    const animations=kind==='freeze'||kind==='thaw'?animateIce(piece,at,kind==='thaw'):
      animateGuard(piece,at,kind);
    cleanups.push(...animations);
    cleanups.push(scheduleBoardVfx(layer,kind,()=>pawnAnchor(layer,piece),at));
  }
  for(const arrival of arrivals){
    cleanups.push(...animateArrival(layer,arrival));
    cleanups.push(scheduleBoardVfx(layer,'finish',arrival.point,arrival.at));
  }
  for(const pulse of pulses){
    cleanups.push(animatePulse(layer,pulse));
    cleanups.push(scheduleBoardVfx(layer,pulse.kind,pulse.point,pulse.at,{captureStyle:burst}));
    if(pulse.kind==='capture'){
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5,d=(i%2?29:42)*Math.min(1,width/360);
        const fall=burst==='ice'?38:burst==='nova'?-9:5;
        const chip=boardDecoration(layer,'impact-chip burst-'+burst+(i%2?' hot':''),pulse.point);
        const pose=(t,scale)=>'translate(calc(-50% + '+d*t*Math.cos(a)+'px),calc(-50% + '+(d*t*Math.sin(a)+t*t*fall-16*t)+'px)) rotate('+(a+t*4)+'rad) scale('+scale+')';
        cleanups.push(animateDecoration(chip,[{opacity:0,transform:pose(0,.3)},
          {opacity:1,offset:.22,transform:pose(.36,1.28)},{opacity:0,transform:pose(1,.42)}],
          {duration:pawnTiming.capture,delay:pulse.at,fill:'both',easing:'ease-out'}));
      }
    }
  }
  return {duration,stop:()=>cleanups.forEach(cleanup=>cleanup())};
}
