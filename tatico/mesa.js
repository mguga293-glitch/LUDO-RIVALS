import {getColor,geometryFor,maxProgress} from './game.js';
import {circuit,variantScore} from './variants.js';

const $=id=>document.getElementById(id);
const symbols={classic:6,turbo:20,king:13,tycoon:5,survival:24,tournament:9};

// Ordena as bases pela posição no desenho, independentemente da ordem dos jogadores.
export function seatsFor(game){
  const sides=[[],[]];
  geometryFor(game).bases.forEach((base,socket)=>{
    const x=base.reduce((sum,p)=>sum+p[0],0)/base.length;
    const y=base.reduce((sum,p)=>sum+p[1],0)/base.length;
    const player=game.players.find(p=>p.socket===socket);
    sides[Number(y>.5)].push({x,player});
  });
  return sides.map(side=>side.sort((a,b)=>a.x-b.x).map(({player})=>player));
}

function playerBars(game,active,avatar,esc){
  const star=game.board==='hex',goal=maxProgress(game);
  const seat=(p,i,row)=>{
    if(!p)return '';
    const done=p.pawns.filter(q=>q.pos===goal).length;
    const moving=p.pawns.filter(q=>q.pos>=0&&q.pos<goal).length;
    const turn=active.id===p.id&&!game.winner;
    const score=circuit(game)?variantScore(game,p):null;
    const status=p.withdrawn?'Saiu':score||moving+' na pista, '+done+' no centro';
    const label=p.name+', '+getColor(p.color).name+(turn?', jogando':'')+', '+status+'. Ver jogadores';
    const name=star&&p.bot?({'Capitão Rubi':'Rubi','Mestre Folha':'Folha'}[p.name]??p.name):p.name;
    const bars='<i class="chegou"></i>'.repeat(done)+'<i class="rota"></i>'.repeat(moving)+
      '<i></i>'.repeat(p.pawns.length-done-moving);
    const progress=p.withdrawn||score?'<span class="placar-valor">'+esc(status)+'</span>':
      '<span class="andamento" aria-hidden="true">'+bars+'</span>';
    return '<button type="button" class="competidor '+p.color+(turn?' vez':'')+(i===row.length-1?' direita':'')+
      '" style="grid-column:'+(i+1)+'" data-socket="'+p.socket+'" data-open="players" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+
      avatar(p)+'<span class="info"><b class="'+(name.startsWith('Jogador ')?'local':name.length>=8?'longo':'')+'">'+esc(name)+'</b>'+progress+'</span></button>';
  };
  seatsFor(game).forEach((side,i)=>{
    const area=$(i?'sul':'norte'),html=side.map(seat).join('');
    if(area.placar!==html){area.innerHTML=html;area.placar=html;}
  });
}

function turnPanel(active){
  const turn=$('turn-card'),sub=turn.querySelector('small');
  if(sub.title.endsWith('joga agora')){
    sub.textContent=getColor(active.color).name;
    sub.style.setProperty('--swatch',getColor(active.color).hex);
  }
  turn.classList.toggle('bot',!!active.bot);
  const action=turn.querySelector('.turn-action > button');
  if(action){
    const text=document.createElement('strong');
    text.textContent=active.bot&&action.dataset.action==='roll'?'Aguarde':action.textContent;
    action.replaceChildren(text);
    action.classList.toggle('extenso',text.textContent.length>=13);
  }
  if(!turn.querySelector('.turn-action')){
    const wrap=turn.querySelector('.turn-content'),move=document.createElement('div');
    move.className='escolha';
    if(active.bot)move.textContent='Jogando…';
    else if(turn.querySelector('.choosing-pawn')){
      wrap.classList.add('decisao');
      move.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#ffe830" stroke="#060f28" stroke-width="3" stroke-linejoin="round" d="M16 2 2 16h8v13h12V16h8Z"/></svg>';
    }else move.textContent='Aguarde';
    wrap.append(move);
  }
}

export function renderTable(game,active,{avatar,esc,pair,spec,kind}){
  const match=$('match-screen');
  match.classList.toggle('estrela',game.board==='hex');
  match.classList.toggle('online',kind==='online');
  match.classList.toggle('variante',!!spec);
  match.classList.toggle('duplas',!!game.duplas);
  match.classList.toggle('torneio',!!game.event);
  match.classList.toggle('sem-volta',$('pause-local').hidden);
  $('mesa-simbolo').className='arena-icon ico-'+(game.duplas?11:symbols[game.mode]??6);
  const total=$('mesa-total');
  total.hidden=!!(game.event||spec||pair);
  total.querySelector('b').textContent=game.players.length;
  total.setAttribute('aria-label','Ver os '+game.players.length+' jogadores');
  $('mode-chip').hidden=!spec&&!pair;
  if(pair){
    const ally=getColor(pair.ally.color).name;
    $('mode-chip').innerHTML='<img src="./assets/icons/duplas.svg" alt="">'+ally+' ▾';
    $('mode-chip').setAttribute('aria-label','Dupla com '+ally+'. Abrir ações');
  }else $('mode-chip').removeAttribute('aria-label');
  $('board-key').hidden=!spec;
  if(game.event){
    const cup=$('cup-score');
    cup.setAttribute('aria-label',cup.textContent);
    cup.innerHTML='<i class="arena-icon ico-9" aria-hidden="true"></i><b>'+cup.textContent.split(' ').at(-1)+'</b>';
  }
  playerBars(game,active,avatar,esc);
  turnPanel(active);
}
