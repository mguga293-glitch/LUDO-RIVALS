import {advanced,simpleTycoon,nextIncome,management,market,net,rent,income,level,buildings,cost,lots,ghost,revolution,canStand} from './challenges.js';
import {getColor,actorFor,pairChoices} from './game.js';

const color=p=>getColor(p.color).name;
const picture=id=>'<span data-icon="'+(id==='ranked'?'shield':id)+'" aria-hidden="true"></span>';
const action=(id,text,symbol,disabled=false)=>'<button type="button" data-special="'+id+'"'+(disabled?' disabled':'')+'>'+picture(symbol)+text+'</button>';
const picker=(id,title,options)=>'<label>'+title+'<select data-choice="'+id+'">'+options.map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join('')+'</select></label>';
const section=(title,body)=>'<section class="power-panel"><h3>'+title+'</h3>'+body+'</section>';
const summary=(title,body)=>'<details><summary>'+title+'</summary>'+body+'</details>';
const note=text=>'<p>'+text+'</p>';
const line=(a,b)=>'<div class="power-row">'+a+b+'</div>';
export function teamExtras(g,p,ally,active,coverOnly=false){
  if(!advanced(g))return '';
  const mission=p.mission?'Missão concluída!':'Missão · Levem um peão de cada cor ao centro.';
  const revenge=p.revenge?.until>=g.round?g.players.find(q=>q.id===p.revenge.id):null;
  const parts=[note(mission)];
  if(revenge)parts.push(note('Vingança · Capture '+color(revenge)+' até a rodada '+p.revenge.until+'.'));
  if(p.cover)parts.push(note('Seu peão '+(p.cover.index+1)+' protege o peão '+(p.cover.other+1)+' do parceiro.'));
  if(p.sacrificed)parts.push(note('Sacrifício já utilizado.'));
  const choices=active?pairChoices(g,'cover').map(({index:i,other:j},k)=>
    [k,color(p)+' '+(i+1)+' · '+color(ally)+' '+(j+1)]):[];
  if(choices.length){
    const body=note('Seu peão volta à base no lugar do parceiro na próxima captura comum até sua vez. Usa a ação de carta.')+
      picker('cover','Seu peão e o protegido',choices)+action('cover','Proteger parceiro','ranked');
    if(coverOnly)return '<div class="power-panel">'+body+'</div>';
    parts.push(summary('Sacrifício',body));
  }
  return section('Jogo em equipe',parts.join(''));
}
export function powers(g,canAct,viewer){
  if(!advanced(g)||g.winner)return '';
  const p=actorFor(g),q=viewer||p;
  if(g.mode==='king'){
    const options=revolution(g,p);
    const body=note(g.supreme!=null?'Coroa Suprema · Casa '+g.supreme+' vale 3 pontos.':'Coroa Suprema na rodada '+(g.round+(4-g.round%4))+'.')+
      note(q.empire?'Império conquistado · +2 pontos.':'Império · '+Math.min(3,lots(g,q).length)+'/3 coroas.')+
      (lots(g,q).length?note('Tesouro · '+lots(g,q).map(t=>'Casa '+t+' ('+((g.hold?.[t]||0)%3)+'/3)').join(' · ')):'')+
      (canAct&&options.length?action('revolution','Revolução','crown')+note('Escolha uma coroa do líder no tabuleiro. Usa a ação de carta.'):
      note(q.revolted?'Revolução utilizada.':'Em último, desafie o líder uma vez antes de rolar.'));
    return section('Domínio das coroas',body);
  }
  if(g.mode==='survival'){
    if(ghost(g,q))return section('Modo fantasma',note('Você pode torcer pelo menu Emojis. Suas reações exclusivas estão no início da lista.'));
    return section('Sobrevivência',note(g.round>=16?'Tempestade intensa · Até dois peões em risco.':
      g.round>=12?'Tempestade ativa · Dobra na rodada 16.':'Tempestade na rodada 12 · Dobra na 16.')+
      note('Caçada · Elimine um peão para ganhar uma carta.')+
      (canAct&&canStand(g,p)?action('stand','Ativar Último Fôlego','bolt')+note('Evite a próxima perda de vida antes do duelo final.'):
        note(q.standingGuard?'Último Fôlego ativo.':q.standUsed?'Último Fôlego utilizado.':'Com um peão, use Último Fôlego antes de rolar.')));
  }
  if(g.mode!=='tycoon')return '';
  const info=t=>buildings[level(g,t)]+' '+t;
  const owner=t=>g.players.find(x=>x.id===g.plots[t]);
  if(simpleTycoon(g)){
    const tiles=lots(g,q);
    const bonus=q.invested?Math.max(0,...tiles.map(t=>level(g,t)+1)):0;
    const canBuild=management(g)&&canAct&&p===q;
    let body='<div class="rent-balance">'+picture('coin')+'<strong>'+q.points+' / 50</strong><span>Renda na '+nextIncome(g)+'ª <b>+'+(income(g,q)+bonus)+'</b></span></div>';
    if(q.insured||q.invested)body+=note([q.insured?'Seguro ativo':'',q.invested?'Investimento ativo':''].filter(Boolean).join(' · '));
    if(!tiles.length)body+=note('Pare em uma moeda e compre o terreno por 4. Cada volta rende 6 e cada baú dá de 2 a 5 moedas.');
    else{
      if(canBuild&&tiles.some(t=>level(g,t)<3))body+=note('Escolha uma obra antes de rolar. Cada melhoria aumenta a renda em 1 e o aluguel em 2.');
      else if(canAct&&tiles.some(t=>level(g,t)<3))body+=note(g.managed?'Você já construiu neste turno.':'Construa antes da primeira rolagem.');
      for(const t of tiles){
        const n=level(g,t);
        const upgrade=canBuild&&n<3?
          action('build-'+t,buildings[n+1]+' · '+cost(g,t),'coin',q.points<cost(g,t)):'';
        const art=n?'<canvas width="100" height="100" data-estate="'+n+'" aria-hidden="true"></canvas>':picture('coin');
        body+='<div class="estate">'+art+'<div><strong>'+info(t)+'</strong><small>Renda '+(1+n)+' · Aluguel '+rent(g,t)+'</small></div>'+upgrade+'</div>';
      }
    }
    return section('Propriedades · '+color(q),body);
  }
  if(g.phase==='auction'){
    const {tile}=g.auction;
    const fields='<label>Seu lance<input data-choice="amount" type="number" inputmode="numeric" min="1" max="'+p.points+'" value="'+Math.min(p.points,3)+'"></label>';
    return section('Leilão · Terreno '+tile,note(color(p)+' joga · Saldo de '+p.points+' moedas. Maior lance vence. Empates são sorteados.')+
      (canAct?fields+line(action('bid','Ofertar','coin'),action('pass-bid','Passar','arrow')):note('Aguardando lance secreto.')));
  }
  if(g.phase==='trade'){
    const {tile,price,other}=g.trade;
    return section('Proposta para '+color(p),note(color(g.players[g.turn])+' oferece '+info(tile)+(price?' por '+price+' moedas.':' em troca de '+info(other)+'.'))+
      note('Aluguel oferecido · '+rent(g,tile)+' moedas.')+
      (canAct?line(action('accept','Aceitar','check'),action('decline','Recusar','close')):note('Aguardando resposta.')));
  }
  const economy=market(g);
  let body=note(economy.name+' · Compra '+economy.price+' · Aluguel básico '+economy.rent)+
    note(color(q)+' · Saldo '+q.points+' · Renda +'+income(g,q)+(q.debt?' · Dívida '+q.debt+' na rodada '+q.due+' · Líquido '+net(q):''));
  const available=lots(g,q);
  if(available.length)body+=note(available.map(t=>info(t)+' · aluguel '+rent(g,t)).join('  •  '));
  if(management(g)&&canAct){
    const upgrades=available.filter(t=>level(g,t)<3&&cost(g,t)<=p.points);
    if(upgrades.length)body+=summary('Construir',picker('build','Propriedade',upgrades.map(t=>[t,info(t)+' → '+buildings[level(g,t)+1]+' · '+cost(g,t)]))+
        note('Cada nível rende +1 por rodada e +2 de aluguel.')+action('build','Construir','coin'));
    else body+=note(available.length?'Sem obras disponíveis neste turno.':'Compre um terreno para construir e negociar.');
    if(available.length){
      const exchanges=[];
      for(const t of available)for(const [i,r] of g.players.entries()){
        if(r===p||r.withdrawn)continue;
        for(const value of (g.ranked?[4+level(g,t)*2]:[4,6,8,10]))if(r.points>=value)
          exchanges.push([[t,i,value,''].join('/'),info(t)+' → '+color(r)+' · '+value+' moedas']);
        for(const k of lots(g,r))if(!g.ranked||level(g,k)===level(g,t))
          exchanges.push([[t,i,0,k].join('/'),info(t)+' ⇄ '+color(r)+' · '+info(k)]);
      }
      if(exchanges.length)body+=summary('Negociar',picker('offer','Vender ou trocar',exchanges)+note('O outro jogador pode aceitar ou recusar.')+action('offer','Enviar proposta','people'));
    }
    if(!p.loanTaken)body+=summary('Banco',note('Receba 6 agora e pague 8 na rodada '+(g.round+3)+'. A dívida é descontada do saldo para calcular a vitória.')+action('loan','Pedir empréstimo','coin'));
  }else if(canAct&&tiles.some(t=>level(g,t)<3))body+=note(g.managed?'Gestão utilizada neste turno.':'A gestão abre antes da primeira rolagem.');
  if(Object.values(g.plots).some(Boolean))body+=summary('Mapa de propriedades',Object.keys(g.plots).filter(t=>owner(t)).map(t=>note(info(t)+' · '+color(owner(t))+' · aluguel '+rent(g,t))).join(''));
  return section('Gestão de terrenos',body);
}
export function specialAction(g,id,container){
  const value=name=>container.querySelector('[data-choice="'+name+'"]')?.value;
  if(id==='cover')return pairChoices(g,id)[Number(value(id))];
  if(id.startsWith('build-'))return {type:'build',tile:Number(id.slice(6))};
  if(id==='build')return {type:id,tile:Number(value(id))};
  if(id==='offer'){
    const [tile,i,price,other]=value(id).split('/');
    return {type:id,tile:Number(tile),to:g.players[Number(i)].id,price:Number(price),other:other===''?null:Number(other)};
  }
  if(id==='bid'||id==='pass-bid'){
    const amount=id==='bid'?Number(value('amount')):0;
    if(id==='bid'&&(!Number.isInteger(amount)||amount<=0||amount>actorFor(g).points))return null;
    return {type:'bid',amount};
  }
  if(id==='accept'||id==='decline')return {type:'answer',accept:id==='accept'};
  if(id==='stand'||id==='loan')return {type:id};
  return null;
}

export function tally(data,g,p,key){
  if(!g.winner||!key||!p||data.recent.includes(key))return null;
  const mode=g.duplas?'duplas':g.mode;
  const won=(g.winners??[g.winner]).includes(p.id);
  const captures=p.metrics?.captures??p.captures;
  const rounds=(g.pastRounds||0)+g.round;
  const badges=[];
  for(const name of ['all',mode]){
    const row=data.modes[name]??={games:0,wins:0,captures:0,streak:0,run:0,best:0,duels:0,cards:0,arrivals:0,quick:0};
    row.games++;row.wins+=Number(won);row.run=won?row.run+1:0;
    row.captures+=captures;
    for(const stat of ['cards','duels','arrivals'])row[stat]+=p.metrics?.[stat]||0;
    if(captures>row.best){row.best=captures;if(name===mode)badges.push(captures+(captures===1?' captura':' capturas'));}
    if(row.run>row.streak){row.streak=row.run;if(name===mode&&row.streak>=2)badges.push(row.streak+' vitórias seguidas');}
    if(won&&(!row.quick||rounds<row.quick)){row.quick=rounds;if(name===mode)badges.push('vitória em '+rounds+(rounds===1?' rodada':' rodadas'));}
  }
  data.recent=[key,...data.recent.slice(0,99)];
  return {won,badges,captures};
}
export function records(data,modes,mode){
  const row=data.modes[mode]||{};
  const options=[['all','Todos os modos'],...Object.entries(modes).map(([id,[title]])=>[id,title])];
  const rows=[['Partidas',row.games],['Vitórias',row.wins],['Aproveitamento',row.games?Math.round(row.wins*100/row.games)+'%':'0%'],
    ['Capturas',row.captures],['Cartas usadas',row.cards],['Duelos ganhos',row.duels],['Chegadas',row.arrivals]];
  const best=[['Capturas numa partida',row.best],['Vitórias seguidas',row.streak],['Vitória mais rápida',row.quick?row.quick+' rod.':'—']];
  const list=items=>'<dl class="record-grid">'+items.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+(v??0)+'</dd></div>').join('')+'</dl>';
  return '<div class="identity-content progress-scroll personal"><div class="rule-picker">'+picture('trophy')+
    '<select aria-label="Estatísticas por modo" id="record-mode">'+options.map(([k,v])=>'<option value="'+k+'"'+(mode===k?' selected':'')+'>'+v+'</option>').join('')+
    '</select></div><h3>Recordes pessoais</h3>'+list(best)+'<h3>Estatísticas</h3>'+list(rows)+
    note('Partidas concluídas neste dispositivo desde a versão 111.')+'</div>';
}
