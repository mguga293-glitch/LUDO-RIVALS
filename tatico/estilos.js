import {CARD} from './game.js?v=151';
import {items} from './cosmetics.js?v=151';
import {acts,loadScenes,badge,duration,scene} from './cenas.js?v=152';

const storage='rivals-favoritos-2d-152';
let prefs={};
try{prefs=JSON.parse(localStorage.getItem(storage)||'{}')||{}}catch{}
const choice=id=>[0,1,2].includes(prefs[id])?prefs[id]:-1;
function saveStyle(keys,value){
 const next={...prefs};
 for(const key of keys)if(value===-1)delete next[key];else next[key]=value;
 try{localStorage.setItem(storage,JSON.stringify(next));prefs=next;return true}catch{return false}
}
const names=id=>acts[id].map(s=>s.split('/')[0]);
const symbol=(id,i)=>acts[id][i].split('/')[1];
const $=id=>document.getElementById(id);
const category=name=>Object.keys(items).filter(id=>items[id].category===name&&items[id].theme);
const groups={movimento:category('effects'),captura:category('captures'),cartas:Object.keys(acts).filter(id=>CARD[id])};
const all=Object.values(groups).flat();
const title=id=>(CARD[id]||items[id]).name;
const params=new URLSearchParams(location.search);
const requested=params.get('efeito');
let group=Object.keys(groups).find(g=>groups[g].includes(requested)||params.get('grupo')===g)||'movimento';
let key=groups[group].includes(requested)?requested:groups[group][0];
const tabButtons=[...document.querySelectorAll('[data-group]')];
let focus=-1;
const panels=[0,1,2].map(i=>{
 const panel=$('panel').content.firstElementChild.cloneNode(true);
 panel.className="opcao"+(i+1);

 panel.querySelector('.focus').onclick=()=>enlarge(focus===i?-1:i);
 const use=panel.querySelector('.use');
 use.addEventListener('click',()=>apply(choice(key)===i?-1:i));
 $('gallery').append(panel);
 return panel;
});
function enlarge(index){
 focus=index;
 $('gallery').classList.toggle('enlarged',index!==-1);
 $('compare').hidden=index===-1;
 panels.forEach((panel,i)=>{
   panel.hidden=index!==-1&&index!==i;
   const trigger=panel.querySelector('.focus');
   trigger.setAttribute('aria-expanded',String(i===index));
   trigger.setAttribute('aria-label',(index===i?'Reduzir ':'Ampliar ')+names(key)[i]);
 });
 render();
}
$('compare').onclick=()=>enlarge(-1);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&focus>=0)enlarge(-1);
});
function apply(style){
 if(!saveStyle([key],style)){
   $('feedback').textContent='O navegador bloqueou o armazenamento das escolhas.';
   return;
 }
 update();
}
function update(){
 const collectionNames=names(key);
 const selected=choice(key);
 $('amount').textContent=all.filter(id=>choice(id)!==-1).length+' / '+all.length;
 panels.forEach((panel,i)=>{
   const btn=panel.querySelector('.use'),active=i===selected;
   panel.classList.toggle('selected',active);
   panel.querySelector('h2').textContent=collectionNames[i];
   btn.textContent=active?'Favorito':'Escolher';
   btn.setAttribute('aria-pressed',String(active));
   btn.setAttribute('aria-label',(active?'Remover favorito ':'Escolher ')+collectionNames[i]+' em '+title(key));
 });
 $('restore').hidden=selected<0;
 $('feedback').textContent=selected<0?'Qual versão você prefere?':'Favorito • '+collectionNames[selected];
}
$('restore').onclick=()=>apply(-1);
let elapsed=0,length=1,draws=[],speed=1,ready=false,previous=null,frame;
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function render(){
 draws.forEach((draw,i)=>{if(focus<0||focus===i)draw(elapsed)});
 $('timeline').value=Math.round(elapsed*1000/length);
 $('timeline').style.setProperty('--played',(100*elapsed/length)+'%');
}
function tick(now){
 if(previous!==null)elapsed=(elapsed+(now-previous)*speed)%length;
 previous=now;render();
 frame=requestAnimationFrame(tick);
}
function sync(){
 cancelAnimationFrame(frame);previous=null;
 $('play').setAttribute('aria-label',paused?'Reproduzir':'Pausar');
 $('play').querySelector('path').setAttribute('d',paused?'M9 5 26 16 9 27Z':'M10 6v20M22 6v20');
 if(ready&&!paused&&!document.hidden)frame=requestAnimationFrame(tick);
}
function switchTo(g,id){
 group=g;key=id;
 const list=groups[g],index=list.indexOf(id),card=CARD[id];
 const url=new URL(location.href);
 url.searchParams.set('grupo',g);url.searchParams.set('efeito',key);
 history.replaceState(null,'',url);
 for(const b of tabButtons)b.setAttribute('aria-pressed',String(b.dataset.group===g));
 $('select').replaceChildren(...list.map(item=>new Option(title(item),item)));
 $('select').value=key;
 $('position').textContent=(index+1)+' de '+list.length+(['dash','reroll'].includes(id)?' • Torneio':id==='treasure'?' • Partidas antigas':'');
 $('name').textContent=title(id);
 $('picture').hidden=!card;$('token').hidden=!!card;
 if(card)$('picture').src='./assets/cartas/'+card.artwork+'.webp';
 else if(ready)badge($('token'),symbol(key,0));
 $('gallery').classList.toggle('cards',!!card);
 update();
 if(!ready)return;
 length=duration(key);
 draws=panels.map((panel,i)=>{
   const canvas=panel.querySelector('.scene');
   canvas.setAttribute('aria-label',title(id)+' • '+names(id)[i]);
   badge(panel.querySelector('.badge'),symbol(key,i));
   return scene(canvas,key,i);
 });
 elapsed=paused?length*(g==='captura'?.482:card?.44:.43):0;
 enlarge(-1);sync();
}
for(const b of tabButtons){
 b.onclick=()=>{
   const g=b.dataset.group;
   if(group!==g)switchTo(g,groups[g][0]);
 };
}
function move(dir){
 const list=groups[group];
 switchTo(group,list[(list.indexOf(key)+dir+list.length)%list.length]);
}
$('prev').onclick=()=>move(-1);
$('next').onclick=()=>move(1);
$('select').onchange=e=>switchTo(group,e.target.value);
$('play').onclick=()=>{paused=!paused;sync()};
$('again').onclick=()=>{elapsed=0;paused=false;render();sync()};
$('rate').onclick=()=>{
 speed=speed===1?.5:speed===.5?.25:1;
 $('rate').textContent=String(speed).replace('.',',')+'×';
};
$('timeline').oninput=e=>{
 paused=true;sync();
 elapsed=Number(e.target.value)*(length-1)/1000;render();
};
document.addEventListener('visibilitychange',sync);
window.addEventListener('pageshow',sync);
window.addEventListener('pagehide',()=>cancelAnimationFrame(frame));
switchTo(group,key);
async function start(){
 await loadScenes();
 ready=true;switchTo(group,key);
 $('load').hidden=true;
 $('gallery').setAttribute('aria-busy','false');
}
start().catch(err=>{
 console.error(err);
 const retry=document.createElement('button');
 retry.textContent='Tentar de novo';
 retry.onclick=()=>location.reload();
 $('load').replaceChildren('Não foi possível carregar as artes. ',retry);
});
