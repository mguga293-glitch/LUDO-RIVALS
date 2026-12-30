import {CARD} from './game.js';
import {items} from './cosmetics.js';
import {prepare,badges,icon,setupTable,render,duration} from './sprites2d.js?v=155';

const $=id=>document.getElementById(id),tabs=[...document.querySelectorAll('[data-group]')];
const views=[...document.querySelectorAll('[data-view]')];
const categories={
 movimento:Object.keys(badges).filter(k=>k.startsWith('trail-')),
 captura:Object.keys(badges).filter(k=>k.startsWith('hit-')),
 cartas:['freeze','portal','boost','duel','strike','shield','fortune','extra','swap','mirror','comet',
          'reservePawn','armor','invasion','heal','shelter','investment','insurance','tax','dash','reroll','treasure']
};
const label=id=>(CARD[id]||items[id]).name;
const query=new URLSearchParams(location.search);
const initial=query.get('efeito'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let group=Object.keys(categories).find(g=>categories[g].includes(initial))||'movimento';
let key=categories[group].includes(initial)?initial:categories[group][0];
let view=views.find(btn=>btn.dataset.view===query.get('vista'))?.dataset.view||'perto';
const last={[group]:key};
const film=$('film'),board=$('board'),timeline=$('timeline');
let playing=!reduced.matches,loaded=false,frame=0,table,clock=0,previous=null,rate=1;
function link(){
 const q=new URLSearchParams({v:'155',efeito:key,vista:view});
 history.replaceState(null,'','?'+q);
 $('amount').href='./comparar.html?v=156&efeito='+encodeURIComponent(key);
}
// O tabuleiro é fixo. Só a região percorrida pela jogada precisa de novos
// quadros, mantendo a mesma densidade de pixels que as casas e as bases.
function fitFilm(){
 const {path,unit,end,base,home,width,height}=table;
 const points=path.slice();
 if(key==='reservePawn'&&base)points.push(base,home);
 if((group==='captura'||key==='duel')&&end)points.push(end);
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const x=Math.max(0,Math.min(...xs)-108*unit);
 const y=Math.max(0,Math.min(...ys)-212*unit);
 const right=Math.min(width,Math.max(...xs)+115*unit);
 const bottom=Math.min(height,Math.max(...ys)+68*unit);
 table.viewport={x,y,w:right-x,h:bottom-y};
 const {w,h}=table.viewport;
 film.width=Math.ceil(board.width*w/width);
 film.height=Math.ceil(board.height*h/height);
 Object.assign(film.style,{left:x/width*100+'%',top:y/height*100+'%',
  width:w/width*100+'%',height:h/height*100+'%'});
}
function configure(){
 $('stage').className=view;
 for(const btn of views)btn.setAttribute('aria-pressed',String(btn.dataset.view===view));
 if(!loaded)return;
 table=setupTable(board,view,key);
 fitFilm();
 paint();
}
function paint(){
 if(!loaded)return;
 const d=duration(key),progress=Math.min(1,clock/d);
 render(film,table,key,progress);
 const value=String(Math.round(progress*1000));
 if(timeline.value!==value||!playing){
  timeline.value=value;
  timeline.style.setProperty('--played',Number(value)/10+'%');
 }
 // Uma pequena pausa separa a volta à posição inicial do fim da jogada.
 film.style.opacity=clock>d+110?String(Math.max(0,1-(clock-d-110)/135)):
  playing&&clock<90?String(clock/90):'1';
}
function tick(now){
 if(!playing||!loaded||document.hidden)return;
 if(previous!==null)clock=(clock+Math.max(0,now-previous)*rate)%(duration(key)+245);
 previous=now;paint();
 frame=requestAnimationFrame(tick);
}
function resume(){
 previous=null;cancelAnimationFrame(frame);
 if(playing&&loaded&&!document.hidden)frame=requestAnimationFrame(tick);
 $('play').setAttribute('aria-label',playing?'Pausar':'Reproduzir');
 $('play').querySelector('path').setAttribute('d',playing?'M10 6v20M22 6v20':'M8 5l17 11L8 27z');
}
function fill(g){
 const deck=$('deck'),select=$('select');
 deck.className=g;deck.replaceChildren();select.replaceChildren();
 for(const id of categories[g]){
  const name=label(id),item=document.createElement('button');
  item.dataset.key=id;item.title=name;item.setAttribute('aria-label',name);
  const card=CARD[id];
  if(card){
   const img=new Image();img.alt='';img.src='./assets/cartas/'+card.artwork+'.webp';
   item.append(img);
  }else{
   const token=document.createElement('canvas');token.width=token.height=182;
   if(loaded)icon(token,id);
   item.append(token);
  }
  item.onclick=()=>{
   choose(g,id);
   if($('screen').getBoundingClientRect().top<0)$('screen').scrollIntoView({block:'start'});
  };
  deck.append(item);
  select.add(new Option(name,id));
 }
}
function choose(g,id){
 if(group!==g||!$('deck').childElementCount)fill(g);
 group=g;key=id;last[g]=id;
 const list=categories[group],card=CARD[id];
 for(const btn of tabs)btn.setAttribute('aria-pressed',String(btn.dataset.group===group));
 for(const btn of $('deck').children)btn.setAttribute('aria-pressed',String(btn.dataset.key===key));
 $('name').textContent=label(id);
 film.setAttribute('aria-label','Animação de '+label(id));
 $('select').value=key;
 $('position').textContent=(card?card.type+' · ':'')+(list.indexOf(id)+1)+' de '+list.length;
 $('desc').textContent=card?card.text:items[id].description;
 $('picture').hidden=!card;$('token').hidden=!!card;
 if(card)$('picture').src='./assets/cartas/'+card.artwork+'.webp';
 else if(loaded)icon($('token'),key);
 clock=playing?0:duration(id)*(id==='hit-magic'?.55:group==='captura'?.399:.465);
 configure();link();resume();
}
for(const tab of tabs)tab.onclick=()=>{
 const g=tab.dataset.group;
 choose(g,last[g]||categories[g][0]);
};
for(const btn of views)btn.onclick=()=>{view=btn.dataset.view;configure();link();resume()};
for(const [id,d] of [['prev',-1],['next',1]])$(id).onclick=()=>{
 const list=categories[group];
 choose(group,list[(list.indexOf(key)+d+list.length)%list.length]);
};
$('select').onchange=event=>choose(group,event.target.value);
$('play').onclick=()=>{
 playing=!playing;
 if(clock>=duration(key))clock=playing?0:duration(key);
 resume();paint();
};
$('again').onclick=()=>{playing=true;clock=0;resume();paint()};
$('rate').onclick=()=>{
 rate=rate===1?.5:rate===.5?.25:1;
 $('rate').textContent=String(rate).replace('.',',')+'×';
 resume();
};
timeline.oninput=()=>{
 playing=false;clock=duration(key)*timeline.valueAsNumber/1000;resume();paint();
};
document.addEventListener('visibilitychange',resume);
reduced.addEventListener('change',e=>{if(e.matches){playing=false;clock=Math.min(clock,duration(key));resume();paint()}});
let lastWidth=0;
new ResizeObserver(entries=>{
 const w=entries[0].contentRect.width;
 if(w&&w!==lastWidth){lastWidth=w;configure()}
}).observe($('stage'));
choose(group,key);
prepare().then(()=>{
 loaded=true;fill(group);choose(group,key);
 $('load').hidden=true;$('panel').setAttribute('aria-busy','false');
}).catch(error=>{
 console.error(error);$('load').textContent='Não foi possível carregar os efeitos.';
 const retry=document.createElement('button');
 retry.textContent='Tentar de novo';retry.onclick=()=>location.reload();$('load').append(retry);
});
