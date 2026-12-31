import {prizeList,masteryView,diceShelf} from './colecao.js';
import {calendarState,passGoals} from './premios.js';
import {calendar,dailyGoals,milestones,progress,remaining} from './progression.js';
import {rankProgress,emblemPath} from './ranks.js';
import {badge} from './impact.js';

const num=n=>n.toLocaleString('pt-BR');
const dateLabel=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short',timeZone:'America/Sao_Paulo'});
const types={local:'Local',bots:'Bots',online:'Online',ranked:'Ranqueada',cup:'Torneio'};
const icons={classic:6,turbo:20,king:13,survival:24,duplas:11,tycoon:5,tournament:9};
const tabs=(list,current,news=false)=>`<div class="path-tabs" role="group" aria-label="Seções">${list.map(([id,name])=>
 `<button type="button" data-action="path-${id}" ${news&&id==='titles'?'class="unread"':''} aria-pressed="${current===id}">${name}</button>`).join('')}</div>`;
const gauge=(n,max,label)=>`<progress aria-label="${label}" value="${Math.min(n,max)}" max="${max}"></progress>`;
const task=(icon,name,body,action,cls='')=>`<div class="path-task ${cls}">${badge(icon)}<div><strong>${name}</strong>${body}</div>${action}</div>`;
const equip=t=>`<button data-action="wear-${t.id}" class="path-btn" type="button">Equipar</button>`;
function titleTask(t,data,season=false){
 const worn=t.id===data.equippedTitle;
 const caption=t.ready?(season?'Título conquistado':t.hint):t.hint;
 const action=t.ready?(worn?'<button data-action="wear-none" class="path-btn worn" aria-label="Remover título equipado">Em uso</button>':equip(t)):
    `<b class="path-count">${Math.min(t.n,t.goal)}/${t.goal}</b>`;
 return task(t.icon,t.title,`<small>${caption}</small>`+(t.ready?'':gauge(t.n,t.goal,t.hint)),action,worn?'chosen':'');
}
export function missionsView(data,wallet){
 const {today}=progress(data);
 const count=dailyGoals.filter(g=>today[g.id]>=g.goal).length;
 const coins=dailyGoals.filter(g=>wallet.claims?.day===today.day&&wallet.claims[g.id]).reduce((sum,g)=>sum+g.coins,0);
 const reset=Date.parse(today.day+'T00:00:00-03:00')+86400000;
 const tasks=dailyGoals.map(g=>{
   const n=today[g.id],claimed=wallet.claims?.day===today.day&&wallet.claims[g.id],ready=n>=g.goal;
   const action=claimed?'<b class="path-count claimed">Recebido</b>':ready?
    `<button class="path-btn" type="button" data-action="claim-${g.id}" data-day="${today.day}">Receber</button>`:
    `<b class="path-count">${n}/${g.goal}</b>`;
   return task(g.icon,g.label,`<small>${badge(5)} +${g.coins} fichas</small>`+gauge(n,g.goal,g.label),action,ready&&!claimed?'ready':'');
 }).join('');
 return `<div class="identity-content path-screen daily-screen">
  <div class="path-banner">${badge(23)}<div><small>Desafios de hoje</small><strong>${count} de ${dailyGoals.length}</strong>
    <span>Renova em <b data-daily-time>${remaining(reset)}</b></span></div>
    <div class="star-count">${badge(5)}<b>${coins}</b><small>de 45 fichas</small></div>
    ${gauge(count,dailyGoals.length,'Missões concluídas')}
  </div>
  <div class="path-list">${tasks}</div>
 <h3>Presentes da semana</h3><p class="path-note">Receba um por dia. Volte amanhã para manter a sequência. Itens repetidos rendem 35 fichas.</p>
 ${prizeList(wallet,data,'daily')}
  <p class="path-note">Conclua as partidas e receba suas fichas antes da meia-noite, no horário de Brasília.</p>
 </div>`;
}
export function seasonView(data,wallet={}){
 const {season,stars,prizes}=progress(data);
 const next=milestones.find(v=>v>stars);
 return `<div class="identity-content path-screen">
   <div class="path-banner">${badge(13)}<div><small>${season.name}</small><strong>${season.motif}</strong>
    <span>Termina em <b data-season-time>${remaining(season.end)}</b></span></div>
    <div class="star-count">${badge(14)}<b>${stars}</b><small>estrelas</small></div>
    ${gauge(stars,16,'Estrelas da temporada')}<p>${next?'Faltam '+(next-stars)+' para o próximo título':'Todos os títulos conquistados!'}</p>
   </div>
       <h3>Rivals Pass · Grátis</h3>
 <p class="path-note">Uma estrela por partida concluída, uma por vitória e uma se fizer capturas. Receba até o fim do mês. Repetidos rendem 35 fichas.</p>
 ${prizeList(wallet,data,'pass')}
 <h3>Títulos da temporada</h3>
 <div class="path-list">${prizes.map(p=>titleTask(p,data,true)).join('')}</div>
    <p class="path-note">Ganhe uma estrela ao concluir uma partida, outra por vencer e mais uma por fazer ao menos uma captura.</p>
    <p class="path-note subtle">Os títulos ficam neste aparelho mesmo depois da temporada. Sua patente permanece.</p>
 </div>`;
}
function career(data,modes){
 const peak=data.peak||{points:1000},tier=rankProgress(peak.points).tier;
 const modeName=id=>id==='local'?'Liga local':modes[id]?.[0]||'Torneio';
 const history=(data.matches||[]).map(m=>`<li class="path-history">
  ${badge(icons[m.mode]??6)}<span><strong>${modeName(m.mode)}</strong><small>${dateLabel.format(m.at)} · ${types[m.kind]||'Local'}</small></span>
  <span><b class="${m.won?'won':''}">${m.won?'Vitória':'Derrota'}</b><small>${m.captures} captura${m.captures===1?'':'s'} · +${m.earned} ★</small></span></li>`).join('');
 return `<div class="career-peak"><img src="${emblemPath(tier)}" alt=""><span><small>Maior patente registrada</small>
 <strong>${tier.name} · ${num(peak.points)} pts</strong><small>${peak.mode?modeName(peak.mode):'Patente inicial'}</small></span></div>
 <div class="rv-streak">Sequência atual · ${data.modes?.all?.run||0} vitórias <br>Recorde · ${data.modes?.all?.streak||0}</div>
 <section class="career-list"><h3>Vitórias por modo</h3>
 ${Object.entries(modes).map(([id,[name]])=>{
   const {games=0,wins=0}=data.modes?.[id]||{},ratio=games?Math.round(100*wins/games):0;
   return `<div class="career-row"><span>${name}</span><small>${wins}/${games}</small>${gauge(ratio,100,name)}<b>${games?ratio+'%':'—'}</b></div>`;
 }).join('')}</section>
 <section class="career-list"><h3>Últimas partidas</h3>${history?`<ul>${history}</ul>`:'<p class="path-note">Conclua uma partida para ver o resultado aqui.</p>'}</section>
 <p class="path-note subtle">Até 12 resultados e maior patente registrada neste aparelho a partir da v140.</p>`;
}
export function profileView(data,modes,view,summary,wallet,track){
 const {medals,title}=progress(data);
 const titles=`<h3>Conquistas · ${medals.filter(t=>t.ready).length}/${medals.length}</h3>
 <div class="path-list">${medals.sort((a,b)=>Number(b.ready)-Number(a.ready)).map(t=>titleTask(t,data)).join('')}</div>
 <button data-action="path-prizes" class="path-btn wide">Ver temporada</button>`;
 return tabs([['summary','Perfil'],['career','Carreira'],['master','Maestria'],['titles','Títulos']],view,medals.some(t=>t.ready&&!data.seenTitles?.includes(t.id)))+
  (title?`<div class="worn-title">${badge(13)}${title}</div>`:'')+
  (view==='career'?career(data,modes):view==='titles'?titles:view==='master'?masteryView(wallet,data,track):summary+diceShelf(wallet));
}
export function homeJourney(data,wallet){
 const {season,today,medals,title}=progress(data);
 const mark=(id,flag)=>document.getElementById(id).classList.toggle('has-news',flag);
 mark('day-button',!calendarState(wallet,today.day).used||dailyGoals.some(g=>today[g.id]>=g.goal&&!(wallet.claims?.day===today.day&&wallet.claims[g.id])));
 mark('month-button',season.id!==data.seenSeason||passGoals.some((n,i)=>data.seasons?.[season.id]>=n&&!wallet.prizes?.['pass:'+season.id+':'+i]));
 mark('lobby-profile',medals.some(m=>m.ready&&!data.seenTitles?.includes(m.id)));
 const el=document.getElementById('worn-title');
 el.hidden=!title;el.textContent=title;
}
export function seasonLabel(){
 const {motif,end}=calendar();
 return motif+' · '+remaining(end);
}
