// Camadas e animações originais da mesa 145, com relógio manual.
const pawnEffectTiming={freeze:430,thaw:570,shield:390,"shield-hit":470,"mirror-hit":540};
const pawnTiming={capture:520};
const effects={
  start:['#8feaff','icons/star'],
  capture:['#ff9a72','icons/duel'],
  portal:['#f3a9ff','art-4'],
  draw:['#ffdc65','icons/star']
};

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
  return ()=>{animation.cancel();element.remove();};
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
  const width=69;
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
    const width=69;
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

export function burst(layer,burst,kind){
 const width=360,cleanups=[],pulse={kind,point:[.5,.65],at:0};
 animatePulse(layer,pulse);
 if(kind!=="capture")return;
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
export {animateIce,animateGuard,animateTurboTrail,animateMirrorFlash};
