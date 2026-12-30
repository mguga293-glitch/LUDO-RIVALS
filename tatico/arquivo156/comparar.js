import {catalog,groups,all,total,option,title,cardArt,groupNames} from './catalogo.js';
import {mount,peak,emblem,aligned} from './palco.js';

const $=id=>document.getElementById(id);
const dom=(name,css,text)=>{
 const el=document.createElement(name);if(css)el.className=css;if(text!=null)el.textContent=text;
 return el;
};
const icon=(src,css)=>{const img=dom('img',css);img.src=src;img.alt='';return img};
const star='./assets/icons/star.webp';
const q=new URL(location.href).searchParams;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const storage='rivals-selecao-156';
const load=name=>{try{return JSON.parse(localStorage.getItem(name))}catch{return null}};
const filter=input=>{
 const out={};
 for(const id of all)if(typeof input?.[id]==='string'&&option(id,input[id]))out[id]=input[id];
 return out;
};
function initial(){
 const previous=load(storage);
 if(previous&&typeof previous==='object')return filter(previous);
 const choices={},fav=load('rivals-favoritos-2d-152'),styles=load('ludo-rivals-estilos-v1');
 for(const id of all){
  if(Number.isInteger(fav?.[id]))choices[id]='arte'+(fav[id]+1);
  else if(Number.isInteger(styles?.[id]))choices[id]='estilo'+(styles[id]+1);
 }
 const early=load('ludo-rivals-preferencias-arte-3');
 for(const [id,v] of catalog){
  if(v.study>=0&&early?.[['fire','ninja','volt'][v.study]]===v.index+1&&!choices[id])choices[id]='pintura';
 }
 try{
   const classic=localStorage.getItem('rivals-captura-147');
   const id=groups.captura.find(x=>title(x)===classic);
   if(id&&!choices[id])choices[id]='147';
 }catch{}
 return filter(choices);
}
let favorites=initial(),shared=false;
const hash=new URLSearchParams(location.hash.slice(1)).get('lista');
if(hash){
 const values=filter(Object.fromEntries(hash.split(',').map(s=>s.split('~'))));
 if(Object.keys(values).length){favorites=values;shared=true}
}
let id=catalog.has(q.get('efeito'))?q.get('efeito'):shared?Object.keys(favorites)[0]:'hit-spring';
const cur=()=>catalog.get(id),saved=()=>all.filter(k=>favorites[k]);
const remembered={},pairs={};
let codes=[],nextSlot=1,focus=-1,revision=0,waiting=0;
const views=[],tiles=new Map(),tabs=[...document.querySelectorAll('[data-group]')];
const labels=['A','B'];
let playing=!reduced.matches,at=0,frame=0,last=null,speed=1,period=2500,onlyPending=false;
function notify(text=''){
 $('warning').hidden=!text;$('warning').textContent=text;
}
function save(){
 if(!shared){
  try{localStorage.setItem(storage,JSON.stringify(favorites));notify()}
  catch{notify('O navegador bloqueou o salvamento. Copie a lista antes de sair.')}
 }
 refresh();updateUrl();
}
function shareHash(){
 return '#lista='+saved().map(k=>k+'~'+favorites[k]).join(',');
}
function updateUrl(){
 const params=new URLSearchParams({v:'156',efeito:id,a:codes[0]});
 if(codes[1])params.set('b',codes[1]);
 history.replaceState(null,'','?'+params+(shared?shareHash():''));
}
function vote(key,code){
 if(favorites[key]===code)delete favorites[key];else favorites[key]=code;
 save();
}
function refresh(){
 $('number').textContent=saved().length;
 $('chosen').setAttribute('aria-label','Minhas escolhas, '+saved().length+' de '+all.length);
 for(const [i,view] of views.entries()){
  if(!codes[i])continue;
  const {panel,choose,slot}=view;
  const active=codes[i]===favorites[id];
  panel.classList.toggle('fav',active);
  choose.setAttribute('aria-pressed',String(active));
  choose.querySelector('span').textContent=active?'Escolhido':'Escolher';
  choose.setAttribute('aria-label',(active?'Desmarcar ':'Escolher ')+option(id,codes[i]).label);
  slot.setAttribute('aria-pressed',String(i===nextSlot));
 }
 for(const [key,tile] of tiles){
  const pos=codes.indexOf(key);
  tile.dataset.active=pos<0?'':labels[pos];
  const flag=tile.querySelector('.flag');flag.hidden=pos<0||codes.length===1;
  flag.textContent=flag.dataset.letter=labels[pos]||'';
  tile.querySelector('.star').hidden=key!==favorites[id];
  tile.setAttribute('aria-pressed',String(pos>=0));
 }
}
function syncClock(){
 cancelAnimationFrame(frame);last=null;
 $('play').setAttribute('aria-label',playing?'Pausar':'Reproduzir');
 $('play').querySelector('path').setAttribute('d',playing?'M10 6v20M22 6v20':'M8 5l17 11L8 27z');
 if(playing&&!waiting&&!document.hidden&&!document.querySelector('dialog[open]'))frame=requestAnimationFrame(tick);
}
function draw(){
 for(let i=0;i<codes.length;i++)if(focus<0||focus===i)views[i].draw?.(at);
 const w=Math.round(at*1000);
 if(Number($('timeline').value)!==w)$('timeline').value=String(w);
 $('timeline').style.setProperty('--played',w/10+'%');
}
function tick(time){
 if(last!=null)at=(at+Math.max(0,time-last)*speed/period)%1;
 last=time;draw();frame=requestAnimationFrame(tick);
}
function expand(index){
 focus=focus===index?-1:index;
 for(const [i,v] of views.entries()){
  v.panel.hidden=!codes[i]||focus!==-1&&focus!==i;
  v.zoom.setAttribute('aria-label',focus===i?'Voltar à comparação':'Ampliar '+labels[i]);
  v.zoom.setAttribute('aria-expanded',String(focus===i));
 }
 $('pair').classList.toggle('focus',focus!==-1);
 if(focus>=0)nextSlot=focus;
 draw();refresh();
}
function chooseSlot(i){
 const chooser=$('alt');chooser.replaceChildren();nextSlot=i;
 $('edHeading').textContent='Versão '+labels[i];
 for(const [code,el] of tiles){
   const clone=el.cloneNode(true);
   if(!el.querySelector('.ready')){
    const thumb=clone.querySelector('.thumb');thumb.replaceChildren();
    thumbnail(id,code,clone,thumb);
   }
   const a=el.querySelector('canvas'),b=clone.querySelector('canvas');
   if(a&&b)b.getContext('2d').drawImage(a,0,0);
   if(el.querySelector('.retro-stage')){const thumb=clone.querySelector('.thumb');thumb.replaceChildren();thumbnail(id,code,clone,thumb)}
   clone.onclick=()=>{$('ed').close();replace(i,code)};
   chooser.append(clone);
 }
 $('ed').showModal();syncClock();
}
for(const [i,letter] of labels.entries()){
 const panel=$('comparePanel').content.firstElementChild.cloneNode(true);
 const slot=panel.querySelector('.slot'),choose=panel.querySelector('.choose'),zoom=panel.querySelector('.enlarge');
 panel.dataset.slot=letter;
 slot.querySelector('b').textContent=letter;
 slot.onclick=()=>chooseSlot(i);
 choose.onclick=()=>vote(id,codes[i]);
 zoom.onclick=()=>expand(i);
 views.push({panel,slot,choose,zoom,draw:null,loading:panel.querySelector('.loading')});
 $('pair').append(panel);
}
async function paintPanel(i,code,epoch){
 const view=views[i],host=dom('div','output'),key=id;
 view.panel.querySelector('.output').replaceWith(host);
 const info=option(key,code);
 view.slot.querySelector('span').textContent=info.label;
 view.slot.setAttribute('aria-label','Trocar '+labels[i]+' · '+info.label);
 view.slot.disabled=codes.length===1;
 view.slot.querySelector('svg').hidden=codes.length===1;
 view.slot.querySelector('b').hidden=codes.length===1;
 view.draw=null;view.loading.hidden=false;view.loading.textContent='Carregando…';
 host.setAttribute('role','img');host.setAttribute('aria-label',title(id)+' · '+info.label);
 try{
   const render=await mount(host,key,code);
   if(epoch!==revision)return;
   const synced=t=>render(aligned(key,code,t));
   synced(at);
   view.draw=synced;
   view.loading.hidden=true;
 }catch(error){
   if(epoch!==revision)return;
   console.error(key,code,error);
   const retry=dom('button','key','Tentar de novo');
   view.loading.replaceChildren(retry);retry.onclick=()=>playPair(true);
 }
}
async function playPair(keep=false){
 const epoch=++revision;waiting=epoch;
 syncClock();
 period=cur().group==='captura'?2620:cur().group==='cartas'?2220:2420;
 if(!keep)at=playing?0:peak(id,codes[0]);
 $('pair').classList.toggle('single',codes.length===1);
 for(const [i,v] of views.entries()){
   v.panel.hidden=!codes[i]||focus!==-1&&focus!==i;
   if(!codes[i])v.draw=null;
 }
 refresh();updateUrl();
 await Promise.all(codes.map((code,i)=>paintPanel(i,code,epoch)));
 if(epoch!==revision)return;
 waiting=0;draw();syncClock();
}
function replace(index,code){
 const current=codes.indexOf(code);
 if(current!==index){
  if(current!==-1)codes[current]=codes[index];
  codes[index]=code;
  pairs[id]=codes.slice();playPair(true);
 }
 refresh();
}
function tileClick(code){
 const pos=codes.indexOf(code);
 if(pos>=0){
  if(focus>=0&&pos!==focus)expand(pos);
  else if(codes.length===1)vote(id,code);
  else expand(pos);
 }else{
  const slot=focus>=0?focus:nextSlot;
  replace(slot,code);
  if(focus<0)nextSlot=1-slot;
 }
 if($('pair').getBoundingClientRect().top<0)$('pair').scrollIntoView({block:'start'});
}
async function thumbnail(key,code,tile,thumb){
 const mini=dom('div','mini');
 thumb.append(mini);
 try{
   if(code==='140'){
     mini.append(icon(cardArt(key),'cover'));return;
   }
   const show=await mount(mini,key,code);
   if(!tile.isConnected)return;
   show(peak(key,code));
   if(code==='141'||code==='145'||key==='hit-classic'){
    for(const a of mini.getAnimations({subtree:true}))a.pause();
    return;
   }
   const src=mini.querySelector('canvas'),small=document.createElement('canvas');
   small.width=290;small.height=Math.round(small.width*src.height/src.width);
   small.getContext('2d').drawImage(src,0,0,small.width,small.height);
   mini.replaceChildren(small);
 }catch(e){mini.replaceChildren(icon(art(key),'cover'))}finally{thumb.classList.add('ready')}
}
function setIcon(img,key){
 img.src=art(key);img.dataset.for=key;
 emblem(key).then(src=>{if(img.dataset.for===key)img.src=src}).catch(()=>{});
 return img;
}
function art(key){
 const g=catalog.get(key).group;
 return cardArt(key)||'./assets/icons/'+(g==='movimento'?'pawn':'duel')+'.webp';
}
function fill(){
 $('editions').replaceChildren();tiles.clear();
 const {options}=cur();
 $('title').textContent=options.length+(options.length===1?' versão':' versões');
 for(const {label,source,code} of options){
   const el=dom('button','tile'),thumb=dom('span','thumb'),flag=dom('b','flag');
   const name=dom('span','caption',label);
   name.append(dom('small','',source));
   el.append(thumb,name,flag,icon(star,'star'));
   el.onclick=()=>tileClick(code);
   el.setAttribute('aria-label',label+' · '+source);el.title=label+' · '+source;
   tiles.set(code,el);$('editions').append(el);
 }
 const key=id,queue=[...tiles];
 async function worker(){
  while(id===key&&queue.length){
   const [code,tile]=queue.shift();
   if(!tile.isConnected)return;
   await thumbnail(key,code,tile,tile.querySelector('.thumb'));
  }
 }
 requestAnimationFrame(()=>{worker();worker()});
}
function change(key,first=false){
 id=key;
 const entry=cur(),g=entry.group,options=entry.options.map(item=>item.code);
 remembered[g]=key;
 const prefer=first?[q.get('a'),q.get('b')]:pairs[id]||[];
 codes=[...new Set([...prefer,favorites[id],...options].filter(code=>options.includes(code)))].slice(0,2);
 nextSlot=codes.length-1;
 focus=-1;$('pair').classList.remove('focus');
 for(const v of views){v.zoom.setAttribute('aria-expanded','false');v.zoom.setAttribute('aria-label','Ampliar '+v.panel.dataset.slot)}
 tabs.forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.group===g)));
 setIcon($('symbol'),id);
 $('position').textContent=(groups[g].indexOf(id)+1)+' de '+groups[g].length+' · '+entry.tag;
 $('name').textContent=entry.title;
 $('boards').hidden=$('previous').hidden=!options.includes('atual');
 $('back').href=$('boards').href='./efeitos-2d.html?v=155'+(options.includes('atual')?'&efeito='+id:'');
 $('previous').href='./estilos.html?v=152&efeito='+id;
 fill();playPair();
}
function move(by){
 const list=groups[cur().group],index=list.indexOf(id);
 change(list[(index+by+list.length)%list.length]);
}
$('next').onclick=()=>move(1);$('prev').onclick=()=>move(-1);
tabs.forEach(b=>b.onclick=()=>{const g=b.dataset.group;change(remembered[g]||groups[g][0])});
$('play').onclick=()=>{playing=!playing;if(playing&&at===1)at=0;syncClock()};
$('again').onclick=()=>{at=0;playing=true;draw();syncClock()};
$('rate').onclick=()=>{speed=speed===1?.5:speed===.5?.25:1;$('rate').textContent=String(speed).replace('.',',')+'×';syncClock()};
$('timeline').oninput=()=>{playing=false;at=$('timeline').valueAsNumber/1000;syncClock();draw()};
document.addEventListener('visibilitychange',syncClock);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&focus>=0&&!document.querySelector('dialog[open]'))expand(focus)});
reduced.addEventListener('change',e=>{if(e.matches){playing=false;syncClock()}});

const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function showList(dialog){
 const picks=dialog===$('picks'),list=picks?$('saved'):$('results'),query=clean($('query').value);
 let n=0;list.replaceChildren();
 for(const [group,keys] of Object.entries(groups)){
  const matching=keys.filter(k=>{
   const e=catalog.get(k);
   if(picks)return favorites[k];
   if(onlyPending&&favorites[k])return false;
   return clean([e.title,e.tag,groupNames[group],...e.options.map(o=>o.label)].join(' ')).includes(query);
  });
  if(!matching.length)continue;
  list.append(dom('h3','',groupNames[group]+' · '+matching.length));
  for(const key of matching){
   const e=catalog.get(key),fav=option(key,favorites[key]),line=dom('div','line');
   const item=dom('button','item'+(id===key?' current':'')),span=dom('span','',e.title);
   const count=e.options.length;
   span.append(dom('small','',picks?fav.label+' · '+fav.source:e.tag+' · '+count+(count===1?' versão':' versões')));
   item.dataset.key=key;
   item.append(setIcon(icon(art(key)),key),span);
   if(fav)item.append(icon(star,'mark'));
   item.onclick=()=>{
     dialog.close();
     if(picks)pairs[key]=[favorites[key]];
     change(key);window.scrollTo(0,0);
   };
   line.append(item);
   if(picks){
    const erase=dom('button','erase');erase.append(icon('./assets/icons/close.webp'));
    erase.setAttribute('aria-label','Desmarcar '+e.title);
    erase.onclick=()=>{delete favorites[key];save();showList(dialog)};
    line.append(erase);
   }
   list.append(line);n++;
  }
 }
 if(!n){
  const empty=dom('div','empty',picks?'Escolha sua versão favorita em cada efeito para montar a lista.':onlyPending&&!query?'Você já escolheu todos os efeitos.':'Nenhum efeito encontrado.');
  const button=dom('button','gold',picks?'Ver animações':'Ver todos');
  button.onclick=()=>{if(picks)dialog.close();else openLibrary()};
  empty.append(button);list.append(empty);
 }
 if(picks){
  $('pickedTitle').textContent=(shared?'Lista recebida':'Minhas escolhas')+' · '+n;
  $('shareBar').hidden=!n;
  $('manual').hidden=true;$('note').textContent='Copie a lista e cole na conversa quando terminar.';
 }else $('summary').textContent=n+' de '+all.length+' efeitos · '+total+' animações no acervo';
}
function openLibrary(){
 $('query').value='';onlyPending=false;
 $('pending').classList.remove('active');$('pending').setAttribute('aria-pressed','false');
 showList($('library'));
 if(!$('library').open)$('library').showModal();
 $('results').scrollTop=0;syncClock();
}
$('find').onclick=$('showAll').onclick=openLibrary;
$('query').oninput=()=>{showList($('library'));$('results').scrollTop=0};
$('pending').onclick=()=>{
 onlyPending=!onlyPending;$('pending').classList.toggle('active',onlyPending);
 $('pending').setAttribute('aria-pressed',String(onlyPending));showList($('library'));$('results').scrollTop=0;
};
$('chosen').onclick=()=>{showList($('picks'));$('picks').showModal();$('saved').scrollTop=0;syncClock()};
for(const dialog of document.querySelectorAll('dialog')){
 dialog.querySelector('.dismiss').onclick=()=>dialog.close();
 dialog.onclose=()=>{if(dialog===$('ed'))$('alt').replaceChildren();syncClock()};
}
async function copy(link){
 const lines=['Ludo Rivals • Minhas escolhas'];
 for(const [g,keys] of Object.entries(groups)){
  const marked=keys.filter(key=>favorites[key]);
  if(!marked.length)continue;
  lines.push('',groupNames[g].toUpperCase());
  for(const key of marked){
   const code=favorites[key],opt=option(key,code);
   lines.push('• '+title(key)+' — '+opt.label+' ('+opt.source+') ['+key+'~'+code+']');
  }
 }
 const url=location.origin+location.pathname+'?v=156'+shareHash();
 const text=link?url:lines.join('\n');
 try{
  await navigator.clipboard.writeText(text);
  $('manual').hidden=true;
  $('note').textContent=link?'Link copiado. Ele abre uma cópia da seleção.':'Lista copiada! Cole na conversa para indicar as versões.';
 }catch{
  const field=$('manual');field.value=text;field.hidden=false;field.focus();field.select();
  $('note').textContent='Segure o texto selecionado e toque em Copiar.';
 }
}
$('copy').onclick=()=>copy(false);$('link').onclick=()=>copy(true);
if(shared){
 notify('Lista compartilhada. As escolhas deste aparelho ficam guardadas à parte.');
 const leave=dom('button','key','Voltar à minha lista');
 leave.onclick=()=>{shared=false;favorites=initial();notify();change(id)};
 $('warning').append(leave);
}
change(id,true);
