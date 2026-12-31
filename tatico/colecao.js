import {items} from './cosmetics.js';
import {daily,pass,passGoals,masteryGoals,tracks,dice,titleName,prizeState,pinFaces} from './premios.js';
import {calendar} from './progression.js';
export function rewardName(id){
 if(typeof id==='number')return id+' fichas';
 if(id==='chest')return 'Baú da Galáxia';
 if(dice[id])return dice[id];
 if(id.startsWith('title-'))return titleName(id);
 if(id.startsWith('emo-')){
   const pic=id.slice(4);
   return 'Emoji · '+(pinFaces[pic]||items['face-'+pic]?.name||'Rivals');
 }
 return items[id]?.name||'';
}
export function prizeArt(id){
 const it=items[id],picture=url=>`<img loading="lazy" alt="" src="./assets/${url}">`;
 if(typeof id==='number')return picture('icons/coin.webp');
 if(id==='chest')return picture('arena/ico-23.webp');
 if(dice[id])return `<span class="rv-die ${id}">${picture('icons/dice.webp')}</span>`;
 if(id.startsWith('title-'))return picture('icons/crown.webp');
 if(it?.category==='pawns')return `<canvas data-preview-pawn="${id}"></canvas>`;
 if(id.startsWith('emo-'))return `<span class="rv-pin">${picture('portraits/'+id.slice(4)+'.webp')}</span>`;
 if(it?.category==='photos')return picture(it.asset.slice(9));
 if(it?.category==='frames')return picture('frames/'+id+'.png?v=146');
 if(it?.theme){
   const hit=it.category==='captures';
   const idx=(hit?['shark','spring','magic','ninja','hammer','classic']:['phoenix','wisp','shuriken','sakura','ravens']).indexOf(it.theme);
   return `<span class="rv-cover" style="background-image:url(./assets/efeitos/vitrine-${hit?'captura':'movimento'}.webp);background-position:${idx%2*100}% ${Math.floor(idx/2)*50}%"></span>`;
 }
 return '';
}
const meter=(value,total)=>`<progress max="${total}" value="${Math.min(total,value)}"></progress>`;
const action=(text,id,att='')=>`<button type="button" class="path-btn" data-action="${id}" ${att}>${text}</button>`;
export function prizeList(w,data,kind,pawn){
 const day=calendar().day,season=day.slice(0,7);
 const goals=kind==='daily'?daily:kind==='pass'?passGoals:masteryGoals;
 const n=kind==='pass'?data.seasons?.[season]||0:data.mastery?.[pawn]||0;
 return '<div class="rv-prizes '+kind+'">'+goals.map((goal,i)=>{
  const s=prizeState(w,data,day,kind,i,pawn),id=s.id;
  const tag=kind==='daily'?'Dia '+(i+1):kind==='pass'?goal+' ★':'Nv. '+(i+1)+' · '+goal+(goal===1?' partida':' partidas');
  const button=s.done?'<b>Recebido</b>':s.ready?action('Receber','prize-'+kind,`data-index="${i}" data-pawn-id="${pawn||''}" data-day="${day}"`):'<small>'+ (kind==='daily'?'Dia '+(i+1):Math.min(n,goal)+'/'+goal)+'</small>';
  const hint=items[id]?.category;
  const caption=id==='chest'?'150 fichas + moldura Galáxia':({effects:'Movimento',captures:'Captura',frames:'Moldura',photos:'Foto',pawns:'Peão'})[hint]||'';
  return `<div class="rv-prize ${s.done?'owned':s.ready?'rv-ready':''}"><div class="rv-icon">${prizeArt(id)}</div><div><small>${tag}${caption?' · '+caption:''}</small><strong>${rewardName(id)}</strong>${kind==='daily'||s.done?'':meter(n,goal)}</div>${button}</div>`;
 }).join('')+'</div>';
}
export function masteryView(w,data,selected){
 const pawn=w.owned.includes(selected)&&Object.hasOwn(tracks,selected)?selected:w.equipped.pawns;
 const n=data.mastery?.[pawn]||0,level=masteryGoals.filter(g=>n>=g).length;
 return `<div class="rv-master"><div class="rv-choose">${prizeArt(pawn)}<div><small>Maestria · Nível ${level}/7</small>
 <select data-track aria-label="Ver maestria do peão">${Object.keys(tracks).filter(id=>w.owned.includes(id)).map(id=>`<option value="${id}" ${pawn===id?'selected':''}>${items[id].name}</option>`).join('')}</select>
 ${meter(n,30)}<small>${n} partidas · ${w.equipped.pawns===pawn?'Equipado':'Na coleção'}</small></div></div>
 <p class="path-note">Conclua partidas com o peão equipado. Vitórias e derrotas contam. Equipe os itens na loja.</p>
 ${prizeList(w,data,'master',pawn)}</div>`;
}
export function diceShelf(w){
 return `<div class="rv-shelf"><strong>Meu dado</strong><div>${Object.entries(dice).map(([id,label])=>{
   const disabled=id!=='dice-base'&&!w.prizes?.[id],selected=(w.prizes?.die||'dice-base')===id;
   return action(prizeArt(id)+'<span>'+(disabled?'Passe · '+passGoals[pass.indexOf(id)]+' ★':label.replace('Dado ',''))+'</span>','die-'+id,'aria-pressed="'+selected+'" '+(disabled?'disabled':''));
 }).join('')}</div></div>`;
}
