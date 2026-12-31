import {weekly,flags,emblems} from './semana.js';
import {positionOf,getColor} from './game.js';
import {paintBoard,paintPawn} from './art.js';
import {personalGap} from './progression.js';
import {seasonLabel} from './journey.js';
import {rankProgress} from './ranks.js';
import {items,rankRules,localPoints} from './cosmetics.js';
import {cups} from './events.js';
export function club(host,api){
 const root=host.attachShadow({mode:'open'});
 root.innerHTML='<link rel="stylesheet" href="./club.css?v=161"><link rel="stylesheet" href="./borders.css?v=147"><link rel="stylesheet" href="./dock.css?v=147"><div id="app"><header id="top"></header><div id="screen"></div><nav id="nav" class="rivals-dock" aria-label="Competição e amigos"></nav></div><dialog id="pop" aria-labelledby="pop-title"></dialog>';
 const $=q=>root.querySelector(q),app=$('#app'),topbar=$('#top'),screenBox=$('#screen'),nav=$('#nav'),pop=$('#pop');
const clean=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const art=n=>`<i aria-hidden="true" class="arena-icon ico-${n}"></i>`;
const img=(src,cls='')=>`<img class="${cls}" alt="" src="./assets/${src}.webp">`;
const paths={refresh:'M21 10A9 9 0 1 0 20 17 M21 3V10H14',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',back:'M10 4l-8 8 8 8M2 12h19',close:'M5 5l14 14M19 5L5 19',add:'M12 4v16M4 12h16',yes:'M3 12l6 6 12-13',copy:'M7 7h14v14H7zM3 15V3h12',down:'M5 9l7 7 7-7',eye:'M1 12Q12-3 23 12Q12 27 1 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',search:'M16 16l5 5M18 10a8 8 0 1 0-16 0 8 8 0 0 0 16 0',group:'M9 14c-4 0-7 3-7 6h14c0-3-3-6-7-6M13 7a4 4 0 1 0-8 0 4 4 0 0 0 8 0M17 11a3.8 3.8 0 0 0 0-7M19 14q3 1 3 6h-2'};
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${['eye','copy','group'].includes(k)?2.1:3.6}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const btn=(act,html,cls='',name='',extra='')=>`<button type="button" class="${cls}" data-do="${act}" ${name?'aria-label="'+clean(name)+'"':''} ${extra}>${html}</button>`;
const label=(txt,cls='')=>`<span class="label ${cls}">${txt}</span>`;
const shortcuts={'go:ranked':8,'mode:legacy':30,'my-profile':26,'cup:turbo':9,match:6,forfeit:28,enter:7,invite:11,person:'friends',stop:28};
function action(act,txt,cls='gold',icon=''){
 const n=shortcuts[act]??shortcuts[act.split(':')[0]];
 if(!icon&&n!==undefined)icon=art(n);
 if(!icon&&['refresh','reload-rank','sync'].includes(act))icon=svg('refresh');
 if(!icon&&act.startsWith('accept:'))icon=svg('yes');
 return btn(act,icon+label(txt),'btn '+cls);
}
const arrow=(side,act)=>btn(act,svg(side),'arrow',side==='left'?'Anterior':'Próximo');
const hero=(i,cls='')=>`<i class="hero ${cls} h${i}" aria-hidden="true"></i>`;
const nf=n=>n.toLocaleString('pt-BR');
const stars='<b class="shine" aria-hidden="true">✦</b><b class="shine s2" aria-hidden="true">✦</b><b class="shine s3" aria-hidden="true">✦</b>';
const tabs=(names,ix,cmd)=>`<div class="tabs">${names.map((s,i)=>btn(cmd+':'+i,label(s),'','','aria-pressed="'+(i===ix)+'"')).join('')}</div>`;
function modal(title,html,classes='',symbol=11){
 pop.className=classes;
 pop.innerHTML=`<div class="pophead">${art(symbol)}<h2 id="pop-title">${title}</h2>${btn('close',svg('close'),'square red','Fechar')}</div><div class="inside">${html}</div>`;
 if(!pop.open)pop.showModal();pop.querySelector('.inside').scrollTop=0;
}

const sections={ranking:['Ranking',3],online:['Online',7],events:['Torneio',9],ranked:['Ranqueada',8],friends:['Amigos','friends'],eventList:['Torneios abertos',9]};
const styles={ranked:'ranqueada',friends:'amigos',events:'torneio',eventList:'abertos'};
const slots=Object.keys(cups),modeText=mode=>mode==='legacy'?'Histórico geral':api.modes[mode][0];
const badge=n=>img('league-'+rankProgress(n).tier.id,'crest');
const photo=p=>p?.photo&&items[p.photo]?.category==='photos'&&p.photo!=='default-photo'?items[p.photo].asset:'./assets/avatar-adventurer.webp';
const avatar=p=>{
 const frame=p.mine?api.state().frame:p.frame;
 return `<i class="avatar a1" data-frame="${items[frame]?.category==='frames'?frame:'original'}"><img src="${photo(p)}" alt=""></i>`;
};
const onlineFriends=()=>people.friends.filter(p=>p.status==='online');
const person=p=>p.mine?'Você':clean(p.name);
const status={online:'Online',offline:'Offline',playing:'Em partida'};
let page='',scope=0,friendTab=0,selected='turbo',rank=null,rankLoading=false,rankError='',mode='turbo';
let people={friends:[],requests:[],sent:[]},found,peopleError='',directory=[],eventsError='',eventsLoading=false;
let rankVersion=0,directoryVersion=0,socialVersion=0,saving=false;
const notice=msg=>`<p class="hint" role="status">${clean(msg)}</p>`;
const rankMode=()=>page==='ranked'?api.state().rankMode:page==='ranking'?mode:selected;
const pick=()=>{
 const id=rankMode();
 return `<div class="pick">${arrow('left','prev')}${btn('modes',(id==='legacy'?art(3):hero(slots.indexOf(id)))+label(modeText(id))+svg('down'),'choose','Modo '+modeText(id))}${arrow('right','next')}</div>`;
};
function chooser(){
 modal('Escolha o modo','<div class="modes">'+slots.map((id,i)=>btn('mode:'+id,hero(i)+label(modeText(id)),'mode-tile tile'+i,'','aria-pressed="'+(id===rankMode())+'"')).join('')+'</div>'+
 (page==='ranking'&&scope===0&&api.state().legacy?action('mode:legacy','Histórico geral','blue'):''),'',6);
}
let feedback='',feedbackTimer;
function announce(text){
 feedback=text;
 clearTimeout(feedbackTimer);
 const el=$('#feedback');
 if(el)el.textContent=text;
 if(text)feedbackTimer=setTimeout(()=>announce(''),text.length>32?3500:2000);
}
function focusHeading(){topbar.querySelector('h1')?.focus({preventScroll:true})}
function render(reset=false){
 if(!page||host.hidden)return;
 const s=api.state(),y=reset?0:$('.scroll')?.scrollTop||0;
 const focused=root.activeElement?.dataset.do;
 if(reset&&app.dataset.page&&app.dataset.page!==(styles[page]||page)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   screenBox.animate([{opacity:.45,translate:'10px 0'},{opacity:1,translate:'0 0'}],{duration:175,easing:'ease-out'});
 }
 app.dataset.page=styles[page]||page;
 const title=sections[page][0];
 topbar.innerHTML=btn('back',svg('back'),'square blue','Voltar')+
 `${art(sections[page][1])}<h1 tabindex="-1" class="label ${title.length>10?'smalltitle':''}">${title}</h1><span id="feedback" role="status">${clean(feedback)}</span>`+
 (s.room?btn('lobby',label('Sala'),'preview'):'');
 nav.hidden=s.offline||!!s.room;
 nav.innerHTML=Object.keys(sections).slice(0,5).map(k=>btn('go:'+k,art(sections[k][1])+label(sections[k][0]),'','','aria-pressed="'+(k===page||page==='eventList'&&k==='events')+'"')).join('');
 screenBox.innerHTML=({ranking,online,events:tournament,ranked:league,friends,eventList:openCups})[page](s);
 fit();
 if($('.scroll'))$('.scroll').scrollTop=y;
 if(focused&&!pop.open)Array.from(root.querySelectorAll('button[data-do]')).find(b=>b.dataset.do===focused)?.focus({preventScroll:true});
 if(s.busy||saving)for(const b of screenBox.querySelectorAll('button'))b.disabled=true;
}
function show(panel){
 const changed=page!==panel||host.hidden;
 host.hidden=false;page=panel;
 if(changed){
   announce('');
   if(pop.open)pop.close();
   const s=api.state();
   if(page==='ranking'){mode=s.rankMode;scope=s.offline?2:0;loadRank()}
   if(page==='friends'){friendTab=0;found=null}
   if(['online','friends','ranking'].includes(page)&&!s.offline)sync();
   if(['events','eventList'].includes(page)&&!s.offline&&navigator.onLine!==false)loadEvents();
 }
 render(changed);
}
function hide(){if(pop.open)pop.close();host.hidden=true;page=''}
async function request(data){
 const r=await api.post(data);
 if(r.type==='error')throw Error(r.message);
 if(r.type!==data.type)throw Error('O servidor precisa ser atualizado.');
 return r;
}
async function loadRank(){
 const v=++rankVersion;
 rank=null;rankError='';rankLoading=scope!==2;
 if(scope===2)return;
 try{
   const result=await request({type:'standings',mode,friends:scope===1,national:scope===3});
   if(v===rankVersion)rank=result;
 }catch{if(v===rankVersion)rankError='Classificação indisponível no momento.'}
 if(v===rankVersion){rankLoading=false;if(page==='ranking')render()}
}
function localRows(s){
 return Object.values(s.locals).sort((a,b)=>localPoints(b)-localPoints(a)||b.vitórias-a.vitórias).map((p,i)=>{
  const mine=p.nome.toLocaleLowerCase('pt-BR')===s.name.toLocaleLowerCase('pt-BR');
  return {mine,name:p.nome,position:i+1,points:localPoints(p),wins:p.vitórias,played:p.partidas,photo:mine?s.photo:null,frame:mine?s.frame:null};
 });
}
function standing(p,index){
 return btn('profile:'+index,`<span class="pos">${p.position}º</span>${avatar(p)}<span class="names"><strong>${person(p)}</strong><small>${rankProgress(p.points+(scope===2?rankRules.start:0)).tier.name}</small></span><span class="score">${scope===2?art(3):badge(p.points)}${nf(p.points)}</span>`,'standing '+(p.mine?'mine':''));
}
// O ranking e o fim de partida usam as mesmas molduras, a coroa e as barras.
function winnerContent(i,portrait,name,score='',tier=''){
 return `<div class="winner">${i===0?art(13):''}${portrait}</div><strong>${name}</strong>${tier?`<small class="podium-tier">${tier}</small>`:""}<div class="step"><b>${i+1}º</b>${score?'<span>'+score+'</span>':''}</div>`;
}
function matchPodium(entries,headline){
 const slots=[1,0,2].map(i=>{
   if(!entries[i])return '';
   const {portrait,name,description}=entries[i];
   const inner=winnerContent(i,portrait,clean(name));
   return `<div role="listitem" class="win w${i}" aria-label="${i+1}º lugar · ${clean(description)}">${inner}</div>`;
 }).join('');
 return `<section class="match-podium"><template>
   <h3 class="label">${clean(headline)}</h3>
   <div class="winners" role="list" aria-label="Pódio da partida">${stars}${slots}</div>
 </template></section>`;
}
function mountPodium(box){
 const template=box?.querySelector('template');
 if(!template)return;
 const view=box.attachShadow({mode:'open'});
 view.append(...[...root.querySelectorAll('link[rel=stylesheet]')].map(link=>link.cloneNode()),template.content);
 template.remove();
}

function winners(rows){
 return `<div class="winners">${stars}${[1,0,2].map(i=>{
 const p=rows[i];
 const portrait=p?avatar(p):'<i class="avatar empty-avatar">'+art(i===0?3:14)+'</i>';
 const content=winnerContent(i,portrait,p?person(p):'Livre',!p?'—':badge(p.points+(scope===2?rankRules.start:0))+nf(p.points),p?rankProgress(p.points+(scope===2?rankRules.start:0)).tier.name:'');
 return p?btn('profile:'+i,content,'win w'+i):`<div class="win w${i}">${content}</div>`;
 }).join('')}</div>`;
}
function positionBar(rows,self){
 if(!self?.position)return '';
 const gap=personalGap(rows,self,scope===2?null:rank?.aheadPoints);
 const target=gap?.cutoff?'entrar no top '+gap.target:'o '+gap?.target+'º lugar';
 const hint=!gap?'Sua classificação':gap.leader?'Você está na liderança!':
   (gap.points===1?'Falta 1 pt':'Faltam '+nf(gap.points)+' pts')+' para '+target;
 return `<div class="pin personal-pin">${btn('profile:self',avatar(self)+
  `<span><b>Você em ${nf(self.position)}º</b><small>${hint}</small></span><strong>${nf(self.points)} pts</strong>`,'my-position')}</div>`;
}
function ranking(s){
 const local=scope===2,rows=local?localRows(s):rank?.rows||[],self=local?rows.find(p=>p.mine):rank?.personal;
 const empty=scope===3&&!people.country?'Escolha seu país para ver o ranking nacional.':local?'Conclua uma partida local para aparecer aqui.':scope===1?'Você e seus amigos aparecerão aqui após jogarem uma ranqueada neste modo.':'A primeira vitória pode ser sua. Jogue uma ranqueada para entrar na lista.';
 return (s.offline?'':tabs(['Global','Amigos','Local','País'],scope,'scope'))+
 `<div class="rank-scroll scroll" tabindex="0">${local?'<h2 class="local-label">Neste dispositivo</h2>':pick()}
 ${btn('season',art(18)+'<b>Temporada</b><span class="countdown">'+seasonLabel()+'</span>'+svg('right'),'rank-season')}
 ${scope===3?action('country',country(),'blue',svg('down')):''}${winners(rows)}${rankLoading?notice('Buscando pontuações…'):rankError?notice(rankError)+action('reload-rank','Tentar novamente','blue'):
 rows.length?`<div class="list-heading"><h2>${local?'Classificação local':scope===1?'Entre amigos':'Melhores jogadores'}</h2><small>Pontos</small></div><div class="rows">${rows.slice(3).map((p,j)=>standing(p,j+3)).join('')}</div>`+
 (rows.length<=3?notice(local?'10 pontos por partida e 20 extras por vitória.':'Toque em um jogador para ver o perfil.'):''):
 `<div class="empty">${notice(empty)}${local?action('setup','Nova partida','gold',art(6)):scope===1?action('go:friends','Adicionar amigos','blue',art('friends')):mode==='legacy'?'':action('rank-play','Jogar ranqueada','gold',art(8))}</div>`}
 </div>${positionBar(rows,self)}`;
}
function rankProfile(index){
 const rows=scope===2?localRows(api.state()):rank?.rows||[];
 const p=index==='self'?(scope===2?rows.find(r=>r.mine):rank?.personal):rows[Number(index)];
 if(!p)return;
 modal('Perfil',`<div class="player-card">${avatar(p)}<div><h3>${person(p)}</h3><p>${p.position}º · ${scope===2?'Local':modeText(mode)}</p></div></div><div class="detail">${scope===2?art(3):badge(p.points)}<div><h3>${nf(p.points)} pontos</h3><p>${p.wins} vitórias · ${p.played} partidas</p></div></div>${p.mine?action('my-profile','Meu perfil','blue'):p.tag?contactActions(p):''}`,'',26);
}
function league(s){
 const n=s.points,{tier,next,percent}=rankProgress(n);
 const active=s.queue||s.live;
 const state=s.live?'Partida em andamento':s.queue?'Buscando jogadores · '+s.waiting+'/4':'';
 return `<div class="scroll page">
 ${active?'<h2 class="status">'+modeText(s.rankMode)+'</h2>':pick()}
 <div class="league-art">${stars}${badge(n)}<h2>${tier.name}</h2></div>
 <div class="meter"><div><strong>${nf(n)} pts</strong><span>${next?'Próxima · '+next.name:'Liga máxima'}</span></div>
 <div class="bar"><i style="width:${percent}%"></i></div>
 <div><small>${nf(Math.max(tier.minimum,Math.min(1000,n)))}</small><small>${next?nf(next.minimum):''}</small></div></div>
 <div class="panel rule"><h2>${s.rules}</h2><p>Mesmas regras para todos</p><div class="result"><span>Vitória <b>+${rankRules.win}</b></span><span>Derrota <b>−${rankRules.loss}</b></span></div></div>
 ${active?`<h2 class="status" role="status">${state}</h2>`:`<div class="double">${action('leagues','Divisões','blue',art(8))}${action('go:ranking','Ranking','blue',art(3))}</div>`}
 </div><div class="footer ${s.live?'double':''}">${s.live?action('match','Voltar ao jogo','gold')+action('forfeit','Abandonar','red'):s.queue?action('stop','Cancelar busca','red'):action('search',s.busy?'Buscando…':'Buscar partida','gold',svg('search'))}</div>`;
}
async function loadEvents(){
 const version=++directoryVersion;
 eventsLoading=true;eventsError='';
 try{
   const r=await request({type:'events'});
   if(version===directoryVersion)directory=r.events;
 }catch{if(version===directoryVersion)eventsError='Não foi possível buscar torneios.'}
 if(version===directoryVersion){eventsLoading=false;if(['events','eventList'].includes(page))render()}
}
function cupRow(id,room){
 const name=room?.event.name??cups[id],desc=modeText(id)+' · '+(room?.event.rounds||3)+' partidas';
 return btn(room?'enter:'+room.code:'cup:'+id,`${hero(slots.indexOf(id))}<div class="names"><strong>${clean(name)}</strong><small>${desc}</small></div><span class="seats-left">${room?room.joined+'/'+room.count:art(9)}</span>${svg('right')}`,'cup-row');
}
function tournament(s){
 if(s.offline||navigator.onLine===false)return '<div class="scroll page"><div class="trophy banner panel"><div class="info"><span class="ribbon">Somente online</span><h2>Torneios</h2><p>Conecte-se para jogar.</p></div>'+art(9)+stars+'</div>'+notice(s.offline?'Abra a versão online do jogo para criar ou disputar uma copa.':'As copas aparecem quando a conexão voltar.')+'</div>';
 const week=weekly(),until=new Date(week.end-1).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:'America/Sao_Paulo'});
 const open=directory.filter(room=>room.event.listed);
 return `<div class="scroll page"><div class="trophy banner panel"><div class="info"><span class="ribbon">Somente online</span><h2>Copa Turbo</h2><p>4 jogadores · 3 partidas</p></div>${art(9)}${stars}${action('cup:turbo','Participar','gold')}</div>
 <section class="panel rv-week"><h2>Copa da Semana</h2><p>${modeText(week.mode)} · Até ${until} · 3 partidas</p>${action('weekly:'+week.mode,'Participar','green',art(9))}</section>
 <div class="list-heading"><h2>Outras copas</h2>${btn('directory','Abertos'+(open.length?' ('+open.length+')':'')+svg('right'),'link')}</div>
 <div class="rows">${['duplas','king','classic','survival','tycoon'].map(id=>cupRow(id)).join('')}</div></div>
 <div class="footer double">${action('create-cup','Criar torneio','gold',svg('add'))}${action('join','Com código','blue',art(16))}</div>`;
}
function cupConnection(){
 if(host.hidden||!['events','eventList'].includes(page))return;
 if(!api.state().offline&&navigator.onLine!==false)loadEvents();
 render();
}
window.addEventListener('online',cupConnection);
window.addEventListener('offline',cupConnection);
function openCups(s){
 if(s.offline||navigator.onLine===false)return tournament(s);
 return `<div class="scroll page"><div class="rows">${eventsLoading?notice('Buscando torneios…'):eventsError?notice(eventsError):directory.length?directory.map(r=>cupRow(r.mode,r)).join(''):notice('Não há torneios abertos agora. Crie uma copa pública para receber jogadores.')}</div><div class="double">${action('join','Com código','blue',art(16))}${action('create-cup','Criar torneio','gold',svg('add'))}</div>${action('refresh','Atualizar lista','blue')}</div>`;
}


async function sync(op='sync',tag='',extra={}){
 if(api.state().offline||saving)return;
 const n=++socialVersion;
 saving=op!=='sync';
 try{
  const result=await request({type:'community',op,tag,...extra});
  if(n!==socialVersion)return;
  const changed=JSON.stringify({...people,found:null})!==JSON.stringify({...result,found:null})||peopleError;
  peopleError='';people=result;
  if(page==='ranking'&&scope===3){if(op==='country')loadRank();render()}
  const count=people.requests.length+people.friends.filter(p=>p.invite).length;
  api.notify(count);
  if(op==='lookup')found=result.found;
  else if(op!=='sync')found=null;
  if(op==='request'||op==='cancel'||op==='accept'||op==='decline')friendTab=1;
  const notes={request:'Pedido enviado',cancel:'Pedido cancelado',accept:'Amizade confirmada',remove:'Amigo removido',invite:'Convite enviado',revoke:'Convite cancelado',decline:'Pedido recusado',dismiss:'Convite recusado'};
  if(notes[op])api.message(notes[op]);
  saving=false;
  if(op==='sync'&&page==='friends'&&friendTab===3&&root.activeElement?.matches('input')&&(!people.club||$('.rv-talk'))){
    if($('.rv-talk')&&people.club)$('.rv-talk').innerHTML=chatLog(people.club);
    return;
  }
  if((op!=='sync'||changed)&&['friends','online'].includes(page)&&!(op==='sync'&&friendTab===2&&$('#id')))render();
  if(op==='lookup')$('#result')?.scrollIntoView({block:'nearest'});
 }catch(e){
  if(n!==socialVersion)return;
  if(op==='sync'){
    peopleError='Não foi possível atualizar os amigos.';
    if(['friends','online'].includes(page)&&!$('#id'))render();
  }else if(op==='lookup'&&$('#lookup-error')){$('#lookup-error').textContent=e.message;if($('#result'))$('#result').innerHTML=''}
  else api.message(e.message);
 }finally{if(n===socialVersion){saving=false;if(!api.state().busy)for(const b of screenBox.querySelectorAll('button:disabled'))b.disabled=false}}
}
function inviteButton(p){
 const s=api.state();
 if(p.watch&&!s.room&&!s.queue)return action('watch:'+p.tag,'Assistir','green',svg('eye'));
 if(p.invite&&!s.room&&!s.queue)return action('enter:'+p.invite.code,'Entrar','gold');
 if(p.sent&&s.room?.code===p.sent)return action('revoke:'+p.tag,'Convidado','sent',svg('yes'));
 if(p.status==='online'&&!s.queue&&!s.room?.game)return action('invite:'+p.tag,'Convidar','green');
 return btn('person:'+p.tag,svg('right'),'arrow','Ver perfil de '+p.name);
}
function contactActions(p){
 if(people.friends.some(f=>f.tag===p.tag))return action('person:'+p.tag,'Ver amizade','blue');
 if(people.sent.some(f=>f.tag===p.tag))return action('cancel:'+p.tag,'Cancelar pedido','red');
 if(people.requests.some(f=>f.tag===p.tag))return action('accept:'+p.tag,'Aceitar pedido','green');
 return action('request:'+p.tag,'Enviar pedido','gold',art(17));
}
function buddy(p,type='friend'){
 const incoming=type==='incoming',friend=type==='friend';
 const label=friend?status[p.status]:'#'+p.tag;
 const icon=friend?p.status==='online'?'live':p.status==='playing'?'away':'off':'';
 return `<div class="buddy">${btn('person:'+p.tag,avatar(p)+`<span class="names"><strong>${clean(p.name)}</strong><small class="${icon}">${label}</small></span>`,'profile-btn')}
 ${friend?inviteButton(p):incoming?btn('decline:'+p.tag,svg('close'),'square red','Recusar '+p.name)+btn('accept:'+p.tag,svg('yes'),'square green','Aceitar '+p.name):action('cancel:'+p.tag,'Cancelar','red')}</div>`;
}
function inviteList(s){
 if(s.room||s.queue)return '';
 return people.friends.filter(p=>p.invite).map(p=>`<div class="detail"><div class="names"><strong>${clean(p.name)}</strong><small>Convite · ${modeText(p.invite.mode)}</small></div>${btn('dismiss:'+p.tag,svg('close'),'square red','Recusar convite') }${btn('enter:'+p.invite.code,svg('yes'),'square green','Entrar na sala de '+p.name)}</div>`).join('');
}
function account(p){
 return `<div class="player-card">${avatar(p)}<div><h3>${clean(p.name)}</h3><p>#${p.tag}</p></div></div>`;
}
function profile(tag){
 const friend=people.friends.find(p=>p.tag===tag);
 const p=friend||[...people.requests,...people.sent].find(x=>x.tag===tag);
 if(!p)return;
 modal('Perfil',account(p)+(friend?(friend.status==='online'&&!api.state().room?.game?inviteButton(friend):notice(status[friend.status]))+action('duels:'+tag,'Confrontos','blue',art(24))+action('confirm-remove:'+tag,'Remover amigo','plain'):contactActions(p)),'',26);
}
const countryNames=Intl.DisplayNames?new Intl.DisplayNames(['pt-BR'],{type:'region'}):{of:k=>k};
const country=()=>people.country?countryNames.of(people.country):'Escolha o país';
function countryForm(){
 const choices=flags.slice().sort((a,b)=>countryNames.of(a).localeCompare(countryNames.of(b),'pt-BR'));
 modal('País da liga',`<form data-form="pais"><label for="nation">Onde você compete?</label>
  <select id="nation"><option value="">Não participar do ranking nacional</option>${choices.map(k=>`<option value="${k}" ${people.country===k?'selected':''}>${countryNames.of(k)}</option>`).join('')}</select>
  <p>Você escolhe o país. O jogo não usa a localização do aparelho.</p>
  <button class="btn gold">${label('Salvar')}</button></form>`,'',3);
}
function clubHome(){
 const c=people.club;
 if(!c)return `<div class="panel rv-team">${art(11)}<div><h2>Seu clube</h2><p>Até 30 membros por clube</p></div></div>
 <form data-form="entrar"><label for="rv-code">Convite do clube</label><div class="field"><input id="rv-code" name="code" autocomplete="off" placeholder="Código" required maxlength="7"><button class="btn blue">${label('Entrar')}</button></div></form>
 <form class="panel rv-create" data-form="criar"><h2>Criar clube</h2><label for="rv-name">Nome</label><input name="clubName" id="rv-name" autocomplete="off" minlength="3" maxlength="22" required>
 <label>Emblema</label><div class="rv-emblems">${emblems.map((k,i)=>`<label><input name="emblem" type="radio" value="${k}" ${i?'':'checked'} aria-label="Emblema ${i+1}">${art(k)}</label>`).join('')}</div>
 <button class="btn gold">${label('Criar clube')}</button></form>`;
 const leader=c.members[0].tag===people.me.tag;
 return `<div class="panel rv-team">${art(c.emblem)}<div><h2>${clean(c.name)}</h2>${btn('copyclub','#'+c.id+svg('copy'),'id','Copiar código do clube')}</div></div>
 <div class="double">${action('crew:chat','Conversa',crew==='chat'?'gold':'blue',art(21))}${action('crew:users','Membros '+c.members.length,crew==='users'?'gold':'blue')}</div>
 ${crew==='chat'?`<form data-form="chat-club"><div class="field"><input name="text" autocomplete="off" required maxlength="160" placeholder="Mensagem para o clube" aria-label="Mensagem"><button class="square green" aria-label="Enviar">${svg('right')}</button></div></form>
 <div class="rows rv-talk">${chatLog(c)}</div>`:`<div class="rows">${c.members.map((m,i)=>`<div class="buddy">${avatar(m)}<div class="names"><strong>${clean(m.name)}</strong><small>${i?'Membro':'Líder'} · ${m.online?'Online':'Offline'}</small></div>${leader&&i?btn('kick:'+m.tag,svg('close'),'square red','Remover '+clean(m.name)):''}</div>`).join('')}</div>${action('leaving','Sair do clube','red')}`}`;
}
function chatLog(c){
 return [...c.chat].reverse().map(m=>`<div class="panel rv-msg"><small>${clean(m.name)} · ${new Date(m.at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</small><p>${clean(m.text)}</p></div>`).join('')||notice('O código acima permite convidar novos membros. Só quem está no clube pode ler a conversa.');
}
let crew='chat',watchVersion=0;
function duels(tag){
 const rows=(people.encounters||[]).filter(x=>!tag||x.others.some(p=>p.tag===tag));
 modal('Confrontos',rows.map(x=>`<div class="panel rv-msg"><small>${new Date(x.at).toLocaleDateString('pt-BR')} · ${modeText(x.mode)}</small>
 <p><em>${x.won?'Vitória':'Derrota'}</em> · ${x.others.map(p=>clean(p.name)).join(', ')}</p></div>`).join('')||notice('Os próximos resultados online ficarão aqui.'),'',24);
}
async function watchFriend(tag){
 const v=++watchVersion;
 modal('Ao vivo','<div id="rv-live" aria-live="polite">Carregando a mesa…</div>','',7);
 const region=$('#rv-live');let last='';
 const watching=()=>v===watchVersion&&pop.open&&region.isConnected&&page==='friends';
 async function poll(){
   if(!watching())return;
   try{
    if(!document.hidden){
     const {board:g}=await request({type:'watch',tag});
     if(!watching())return;
     const key=g.serial+':'+g.players[0].id;
     if(last!==key){
       last=key;
       region.innerHTML=`<b>${modeText(g.duplas?'duplas':g.mode)} · Rodada ${g.round}</b><div class="rv-live-board"><canvas width="1000" height="1000"></canvas></div>
       <p>Vez de ${clean(g.players[g.turn].name)}</p>
       ${g.players.map(p=>`<small><i style="background:${getColor(p.color).hex}"></i>${clean(p.name)} · ${p.points!=null?p.points+' pts':p.captures+' capturas'}</small>`).join('')}`;
       const host=region.querySelector('.rv-live-board');
       paintBoard(host.firstChild,g);
       for(const p of g.players)for(const [i,x] of p.pawns.entries()){
         if(x.life===0)continue;
         const [a,b]=positionOf(g,p,i),node=document.createElement('canvas');
         host.append(node);paintPawn(node,getColor(p.color),p.skin);
         node.style.cssText='left:'+a*100+'%;top:'+b*100+'%;width:'+(g.board==='hex'?4.6:6)+'%';
       }
     }
    }
   }catch(e){if(watching())region.textContent=e.message;return}
   if(watching())setTimeout(poll,2100);
 }
 poll();
}
function friends(s){
 const tag=people.me?.tag;
 const list=[...onlineFriends(),...people.friends.filter(p=>p.status!=='online')];
 const network=peopleError?notice(peopleError)+action('sync','Atualizar','blue'):'';
 const id=tag?btn('copy','#'+tag+svg('copy'),'id','Copiar ID'):'…';
 const main=friendTab===3?clubHome():friendTab===0?`<div class="friendid panel"><div><small>Seu ID de jogador</small>${id}</div>${hero(2)}</div>
 ${action('visibility',people.watch?'Transmitindo • Desativar':'Permitir espectadores','blue',svg('eye'))}
 <small>Só amigos veem sua mesa casual ao vivo. Mãos e mensagens ficam privadas.</small>
 ${action('duels','Confrontos','blue',art(24))}
 ${inviteList(s)}<div class="list-heading"><h2>Minha lista <em>${list.length}</em></h2><small class="live">${onlineFriends().length} online</small></div>
 <div class="rows">${list.map(p=>buddy(p)).join('')||notice('Compartilhe seu ID ou busque outro jogador para começar.')}</div>`:
 friendTab===1?`${inviteList(s)}<div class="list-heading"><h2>Recebidos</h2><small>${people.requests.length}</small></div>
 <div class="rows">${people.requests.map(p=>buddy(p,'incoming')).join('')||notice('Nenhum pedido pendente.')}</div>
 <div class="list-heading"><h2>Enviados</h2><small>${people.sent.length}</small></div>
 <div class="rows">${people.sent.map(p=>buddy(p,'outgoing')).join('')||notice('Nenhum pedido enviado.')}</div>`:
 `<div class="add-art">${hero(2)}${stars}</div><form data-form="friend"><label for="id">ID do jogador</label><div class="field"><input id="id" required maxlength="10" autocapitalize="characters" autocomplete="off" placeholder="Digite o ID" value="${found?'#'+found.tag:''}"><button class="square gold" aria-label="Buscar jogador">${svg('search')}</button></div><p id="lookup-error" role="alert"></p></form><div id="result" aria-live="polite">${found?'<div class="found">'+account(found)+contactActions(found)+'</div>':''}</div><div class="detail"><div><span>Seu ID de jogador</span>${id}</div></div>`;
 return tabs(['Amigos','Pedidos'+(people.requests.length?' ('+people.requests.length+')':''),'Adicionar','Clube'],friendTab,'friendtab')+
 `<div class="scroll page">${network}${main}</div>${friendTab===0?'<div class="footer">'+action('add','Adicionar amigo','gold',svg('add'))+'</div>':''}`;
}
function online(s){
 if(s.queue||s.live)return `<div class="page scroll">${notice('Você tem uma ranqueada em andamento.') }${action('go:ranked','Abrir ranqueada')}</div>`;
 if(s.room&&!s.room.game?.winner)return `<div class="page scroll">${notice('Você já está em uma sala.') }${action(s.room.game?'match':'lobby','Voltar à sala')}</div>`;
 return `<div class="scroll page"><div class="party banner panel"><div><h2>Jogue com<br>amigos</h2><p>Monte sua mesa</p></div>${hero(2)}${stars}</div>
 ${pick()}<div class="double">${action('create-room','Criar sala','gold',svg('add'))}${action('join','Usar código','blue',art(16))}</div>
 ${inviteList(s)}<div class="list-heading"><h2>Amigos online <em>${onlineFriends().length}</em></h2>${btn('go:friends','Ver todos'+svg('right'),'link')}</div>
 <div class="rows">${onlineFriends().map(p=>buddy(p)).join('')||notice(peopleError||'Nenhum amigo online agora.')}</div>
 ${action('add','Adicionar amigo','blue',art('friends'))}</div>`;
}
function join(){
 modal('Entrar com código',`<form data-form="join"><label for="code">Código da sala</label><input id="code" maxlength="5" minlength="5" required autocomplete="off" placeholder="Ex. P6D4K" autocapitalize="characters"><button class="btn gold">${label('Entrar')}</button></form>`,'',16);
}
root.addEventListener('submit',e=>{
 e.preventDefault();
 const fields=Object.fromEntries(new FormData(e.target));
 switch(e.target.dataset.form){
 case 'pais':pop.close();return sync('country','',{country:$('#nation').value});
 case 'criar':return sync('club-create','',{clubName:fields.clubName,emblem:Number(fields.emblem)});
 case 'entrar':return sync('club-join','',{clubId:fields.code});
 case 'chat-club':return sync('club-chat','',{text:fields.text,clubId:people.club?.id});
 }
 if(e.target.dataset.form==='join'){const code=$('#code').value.trim().toUpperCase();pop.close();api.act('enter',code)}
 else if(e.target.dataset.form==='friend')sync('lookup',$('#id').value.trim());
});
root.addEventListener('keydown',e=>{if(pop.open&&e.key==='Escape')e.stopPropagation()});
root.addEventListener('click',async e=>{
 const el=e.target.closest('button[data-do]');
 if(!el||saving||api.state().busy)return;
 const [act,id]=el.dataset.do.split(':');
 if(pop.open)pop.close();
 switch(act){
 case 'country':return countryForm();
 case 'visibility':return sync('visibility','',{on:!people.watch});
 case 'watch':return watchFriend(id);
 case 'duels':return duels(id);
 case 'crew':crew=id;break;
 case 'leaving':return modal('Sair do clube?',notice('O próximo membro assume a liderança se você for o líder.')+action('exit-club','Sair do clube','red')+action('close','Cancelar','blue'));
 case 'exit-club':return sync('club-leave');
 case 'kick':return modal('Remover membro?',action('drop:'+id,'Confirmar','red')+action('close','Cancelar','blue'));
 case 'drop':return sync('club-kick',id);
 case 'copyclub':try{await navigator.clipboard.writeText(people.club.id);api.message('Código copiado.')}catch{api.message(people.club.id)}return;
 case 'close':return;
 case 'modes':return chooser();
 case 'next':case 'prev':case 'mode':{
   const n=slots.indexOf(rankMode()),v=id||slots[(n+(act==='next'?1:slots.length-1))%slots.length];
   if(page==='ranking'){mode=v;loadRank()}
   else if(page==='ranked')api.act('mode',v);
   else selected=v;
   break;
 }
 case 'scope':scope=Number(id);if(scope!==0&&mode==='legacy')mode=api.state().rankMode;loadRank();break;
 case 'reload-rank':loadRank();break;
 case 'profile':return rankProfile(id);
 case 'person':return profile(id);
 case 'rank-play':return api.act('rank-play',mode);
 case 'join':return join();
 case 'create-room':return api.act('create-room',selected);
 case 'friendtab':found=null;friendTab=Number(id);sync();break;
 case 'add':if(page!=='friends')api.act('go','friends');friendTab=2;found=null;break;
 case 'copy':
   try{await navigator.clipboard.writeText('#'+people.me.tag);api.message('ID copiado.')}
   catch{api.message('Seu ID é #'+people.me.tag)}return;
 case 'request':case 'accept':case 'decline':case 'remove':case 'cancel':case 'revoke':case 'dismiss':case 'sync':
   return sync(act,id);
 case 'confirm-remove':return modal('Remover amigo?',action('remove:'+id,'Remover','red')+action('close','Cancelar','blue'));
 case 'invite':{
   const r=api.state().room;
   if(!r||r.game?.winner)return modal('Convidar para jogar',notice('Crie uma sala de '+modeText(selected)+' para enviar o convite.')+action('quick:'+id,'Criar e convidar','gold',art(11)),'',17);
   return sync('invite',id,{code:r.code,token:r.token});
 }
 case 'quick':return api.act('quick',{tag:id,mode:selected});
 case 'refresh':loadEvents();break;
 default:return api.act(act,id);
 }
 render(true)
});

function fit(){
 const list=$('#screen .scroll .rows');
 if(!list||!list.children.length||!list.firstElementChild.matches('.buddy,.cup-row,.standing'))return;
 const sc=list.closest('.scroll');
 const available=Math.floor(sc.getBoundingClientRect().bottom-list.getBoundingClientRect().top-sc.scrollTop-(page==="online"?11:7));
 const w=app.clientWidth, gap=Math.max(8,Math.round(w*.024)),min=list.firstElementChild.matches('.buddy')?55:53,target=Math.min(81,Math.max(min,Math.round(w*.17)));
 if(page==='eventList'){
 const n=list.children.length;
 const amount=(available-67+gap)/n-gap;
 if(amount>=52){list.style.setProperty('--height',Math.min(amount,85)+'px');list.style.setProperty('--gap',gap+'px');list.classList.add('sized');return}
}
 if(available<min||list.children.length*(target+gap)<available-6){list.classList.remove('sized');return}
 const count=Math.min(list.children.length,Math.max(1,Math.min(Math.floor((available+gap)/(min+gap)),Math.round((available+gap)/(target+gap)))));
 const ht=(available+gap)/count-gap;
 list.style.setProperty('--height',Math.min(target+25,ht)+'px');
 list.style.setProperty('--gap',gap+'px');list.classList.add('sized');
}

new ResizeObserver(fit).observe(screenBox);
document.fonts.ready.then(fit);
function presence(){
 if(!document.hidden&&api.state().home&&!api.state().offline&&!['friends','online'].includes(page))sync();
}
document.addEventListener('visibilitychange',presence);
setInterval(presence,15000);
setInterval(()=>{if(!document.hidden&&['friends','online'].includes(page)&&!pop.open&&!saving)sync()},5000);
return {show,hide,matchPodium,mountPodium,sync,presence,focusHeading,announce,back(){if(pop.open){pop.close();return true}return false}};
}
