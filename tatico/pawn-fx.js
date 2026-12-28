// Partículas locais. Nunca alteram a posição da peça, a ordem ou o tempo de jogo.
const star='M16 1 20 11 31 12 23 20 25 30 16 25 7 30 9 20 1 12 12 11Z';
const shine='M16 0 Q18 14 32 16 Q18 18 16 32 Q14 18 0 16 Q14 14 16 0';
const motifs={
 sparks:['#fff57f','#ff8e00',shine],
 frost:['#89faff','#0093ec','M13 1H19L18 12 28 6 31 12 21 16 31 20 28 26 18 20 19 31H13L14 20 4 26 1 20 11 16 1 12 4 6 14 12Z'],
 turbo:['#ffe72e','#f56207','M15 1H29L19 13H29L6 31 12 19H3Z'],
 'victory-stars':['#fff04f','#f69400',star],
 'aura-ninja':['#c6e6ff','#5376b1','M18 1 19 11 31 18 21 19 14 31 13 21 1 14 11 13Z','<circle cx="16" cy="16" r="3" fill="#273051"/>'],
 'aura-king':['#ffdf43','#f68e09','M2 8 11 14 16 3 21 14 30 8 26 26H6Z','<path fill="#ff4563" d="M16 12 20 17 16 22 12 17Z"/><path d="M6 24H26" stroke="#fff37b"/>'],
 'aura-knight':['#d6f9ff','#5686ee','M30 2 29 10 13 24 8 19 22 3Z','<path d="M3 30 12 21M4 16 16 28" stroke="#121638" stroke-width="7"/><path d="M3 30 12 21M4 16 16 28" stroke="#ffb817" stroke-width="4"/>'],
 'aura-guardian':['#69cfff','#464bdb','M16 2 30 6Q30 24 16 30 2 24 2 6Z','<path d="M16 6 19 13 26 14 20 18 22 25 16 21 10 25 12 18 6 14 13 13Z" fill="#ffe241"/>'],
 'aura-football':['white','#c1c9e5','M16 2a14 14 0 1 0 .01 0','<path fill="#111832" d="M16 9 23 14 20 22H12L9 14ZM10 3H22L16 7ZM2 11 7 14 3 20ZM29 11 25 14 29 20ZM9 24 14 29 6 26ZM23 24 18 29 26 26Z"/>'],
 'aura-wizard':['#ff8cfe','#9034ee',star,'<path d="M16 8 18 15 24 16 18 18 16 25 14 18 8 16 14 15" fill="#ffc"/>'],
 'aura-astro':['#ffa955','#f54830','M16 5a11 11 0 1 0 .01 0','<path d="M6 14Q-10 31 18 20Q40 11 25 10" fill="none" stroke="#1c1640" stroke-width="6"/><path d="M6 14Q-10 31 18 20Q40 11 25 10" fill="none" stroke="#ffe98f" stroke-width="3"/>'],
 'aura-robot':['#4affff','#006df1','M4 5H28V27H4Z','<path fill="#14265a" d="M8 9H24V22H8Z"/><path d="M13 13V18M19 13V18" stroke="cyan" stroke-width="3"/>'],
 'aura-gem':['#6ffaff','#0a78ec','M1 12 8 4H24L31 12 16 29Z','<path fill="none" stroke="#fff" d="M3 12H29M16 26 10 12 16 5 22 12Z"/>'],
 'aura-pirate':['#ffe859','#ef740d','M16 2a14 14 0 1 0 .01 0','<circle cx="16" cy="16" r="10" stroke="#dc6114" fill="#ffbc10"/><path d="M16 8 22 16 16 24 10 16Z" fill="#fff68c"/>'],
 'aura-blue':['#82ffff','#3877ff','M16 2a14 14 0 1 0 .01 0','<circle cx="12" cy="10" r="4" fill="white"/>']
};
export function tokens(id){
 const motif=Object.hasOwn(motifs,id)&&motifs[id];
 if(!motif)return '';
 const [color,shade,d,inner='']=motif;
 const glyph='<svg viewBox="-3 -3 38 38" aria-hidden="true"><path fill="'+shade+'" stroke="#090f35" stroke-linejoin="round" stroke-width="3" d="'+d+'"/><path d="'+d+'" fill="'+color+'" transform="translate(2 1) scale(.87)"/>'+inner+'<path fill="#fff" opacity=".8" d="M9 8 15 5 12 8Z"/></svg>';
 return '<span class="aura" aria-hidden="true" style="--light:'+color+';--tone:'+shade+'">'+glyph.repeat(4)+'</span>';
}
export function previewEffect(id,skin){
 return '<span class="fx-demo" data-fx="'+id+'"><span class="fx-model"><canvas class="shop-pawn" data-preview-pawn="'+skin+'" aria-hidden="true"></canvas><i class="fx-ice"></i>'+tokens(id)+'</span></span>';
}
export function emit(piece,at,length,kind){
 const html=tokens(piece.dataset.effect);
 if(!html)return null;
 piece.insertAdjacentHTML('beforeend',html);
 const box=piece.lastElementChild;
 const ice=kind==='freeze'||kind==='thaw',inward=kind==='freeze';
 const time=Math.min(length,ice?600:365),fan=kind==='thaw'?1.48:1;
 const spin=piece.dataset.effect==='aura-ninja'?330:piece.dataset.effect==='aura-king'?12:55;
 const animations=Array.from(box.children,(el,i)=>{
   const dir=i%2?1:-1, high=i<2;
   const pose=t=>{
     const v=inward?1-t:t;
     let x=dir*(60+v*(high?106:136))*fan;
     let y=(high?-1:1)*(25+v*77)*fan-(ice?0:72*t);
     const style=piece.dataset.effect;
     if(['aura-king','aura-blue','aura-pirate'].includes(style)){
       x=dir*((high?65:110)+v*42);y=(high?15:85)-v*165;
     }else if(['aura-astro','aura-wizard'].includes(style)){
       const a=i*Math.PI/2+v*1.65;
       x=Math.cos(a)*(65+v*95);y=Math.sin(a)*(45+v*80)-25;
     }else if(style==='aura-ninja'||style==='aura-knight'){
       x=dir*(52+v*123);y=(high?-1:1)*(125-v*75)-25;
     }
     return 'translate('+x+'%,'+y+'%) rotate('+(dir*spin*t)+'deg) scale('+(t===0?.32:t===1?.24:1)+')';
   };
   return el.animate([{opacity:0,transform:pose(0)},{offset:.3,opacity:1,transform:pose(.3)},
     {offset:.66,opacity:1,transform:pose(.66)},{opacity:0,transform:pose(1)}],
     {duration:time,delay:at,fill:'both'});
 });
 animations[0].onfinish=()=>box.remove();
 return ()=>{animations.forEach(a=>a.cancel());box.remove()};
}
