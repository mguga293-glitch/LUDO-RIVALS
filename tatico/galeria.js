import {items} from './cosmetics.js';
import {CARD,getColor} from './game.js';
import {previewSpell,prepareSpells} from './flair.js';
import {paintPawn} from './art.js';
import {previewEffect,paintEffects} from './pawn-fx.js';
import {mix,play,hush,samples,sampleEffect,wakeAudio} from './som.js';
import {moments,flourish,trailMark} from './ritmo.js';
import {prizeArt,rewardName} from './colecao.js';
import {tracks,pass,mastery,daily} from './premios.js';
const $=id=>document.getElementById(id),spot=$('spot'),grid=$('grid');
const groups={
 Movimento:Object.keys(items).filter(k=>k.startsWith('trail-')),
 Captura:Object.keys(items).filter(k=>k.startsWith('hit-')),
 Cartas:Object.keys(CARD),
 Mesa:Object.keys(moments),
 Coleção:[...new Set([...pass,...daily,'rim-galaxy',...Object.keys(tracks).flatMap(mastery)].filter(id=>typeof id==='string'))]
};
const explanations=[
 'Ouça as asas, as brasas e as pétalas a cada salto. Toque no efeito para testar três saltos e em Ouvir para escutar só um.',
 'Acompanhe o golpe desde a preparação até o impacto. Ouvir toca apenas o som.',
 'Ouça as espadas no Duelo e cada moeda que cai no cofrinho. A prévia é mais lenta que a partida para você acompanhar a ação.',
 'Sons e destaques da partida em demonstrações curtas. A mesa usa as peças e a patente de cada jogador.',
 'Prêmios do passe, presentes e maestrias. As edições combinam ilustrações do jogo com partículas próprias. Veja as regras em Missões, Temporada e Perfil.'
];
let tab,key,serial=0,soundOnly=0,timers=[];
function icon(id){
 if(CARD[id])return `<img loading="lazy" alt="" src="./assets/cartas/${CARD[id].artwork}.webp?v=146">`;
 if(moments[id])return `<img alt="" src="./assets/${id==='break'?'efeitos/escudo':'icons/'+moments[id][1]}.webp">`;
 return prizeArt(id);
}
const name=id=>CARD[id]?.name||moments[id]?.[0]||rewardName(id);
function pawn(color,skin='default-pawn'){
 const c=document.createElement('canvas');paintPawn(c,getColor(color),skin);return c;
}
function renderPawns(el){
 for(const canvas of el.querySelectorAll('canvas[data-preview-pawn]'))paintPawn(canvas,getColor(canvas.hasAttribute('data-rival')?'red':'blue'),canvas.dataset.previewPawn);
}
function show(category,id,manual){
 tab=category;
 for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',b.textContent===tab);
 const list=groups[tab];
 $('title').textContent=tab+' · '+list.length;
 $('notes').textContent=explanations[Object.keys(groups).indexOf(tab)];
 grid.innerHTML=list.map(k=>`<button type="button" data-key="${k}"><span class="rv-icon ${CARD[k]?'card':''}">${icon(k)}</span><span class="name">${name(k)}</span></button>`).join('');
 renderPawns(grid);
 select(list.includes(id)?id:list[0],manual);
}
function select(id,manual=true){
 key=id;
 const v=++serial;
 const item=items[id],sound=item?.theme||id,card=CARD[id];
 for(const b of grid.children)b.setAttribute('aria-pressed',b.dataset.key===key);
 hush();timers.forEach(clearTimeout);timers=[];spot.replaceChildren();
 $('type').textContent=tab+' · '+(groups[tab].indexOf(id)+1)+' / '+groups[tab].length;
 $('name').textContent=name(id);
 $('detail').textContent=item?.description||samples[id]||'Recompensa cosmética';
 $('hear').disabled=!samples[sound];$('hear').style.display=samples[sound]?'':'none';
 $('status').textContent=!samples[sound]?'Arte da coleção':!+$('volume').value?'Sem som':manual?'Som ativado':'Toque para ouvir';
 if(manual)wakeAudio();
 if(card){
   const c=document.createElement('canvas');c.className='scene';spot.append(c);
   prepareSpells(id).then(()=>{
     if(v!==serial)return;
     previewSpell(c,id,pawn('blue'),pawn('red'),'default-pawn',span=>{
       if(manual&&v===serial&&v!==soundOnly)play(sound,0,1,1,{span});
     });
   });
 }else if(item?.theme){
   const skin=item.master?id.replace(/^maestria-(mov|cap)-/,''):'default-pawn';
   spot.innerHTML=previewEffect(id,skin==='pass'?'wizard-gold':skin,true);
   renderPawns(spot);paintEffects(spot);
   spot.querySelector('.fx-sheet').play(true);
   if(item.master){
     const cap=item.category==='captures';
     for(const [i,t] of (cap?[1380]:[510,930,1350]).entries())timers.push(setTimeout(()=>trailMark(spot,[cap?.81:.39+i*.20,.65],item.master,cap),t));
   }
   if(manual)sampleEffect(item);
 }else{
   spot.innerHTML=`<span class="rv-icon">${icon(id)}</span>`;renderPawns(spot);
   if(moments[id]){
     const poster=spot.firstChild;poster.style.opacity=0;
     flourish(spot,id);
     timers.push(setTimeout(()=>poster.style.opacity=1,950));
     if(manual)play(id);
   }
 }
}
for(const k of Object.keys(groups)){
 const button=document.createElement('button');button.textContent=k;
 button.onclick=()=>{show(k,null,false);window.scrollTo(0,0)};
 document.querySelector('nav').append(button);
}
$('volume').oninput=()=>{mix(+$('volume').value);$('value').textContent=$('volume').value+'%';$('status').textContent=+$('volume').value?'Volume da galeria':'Sem som'};
$('hear').onclick=()=>{hush();soundOnly=serial;play(items[key]?.theme||key);$('status').textContent=+$('volume').value?'Som da prévia':'Sem som'};
$('replay').onclick=()=>select(key);
grid.onclick=e=>{const button=e.target.closest('button');if(button){select(button.dataset.key);if(innerHeight<625)window.scrollTo(0,0)}};
const first=new URLSearchParams(location.search).get('efeito');
const category=Object.keys(groups).find(k=>groups[k].includes(first));
show(category||'Movimento',first,false);
