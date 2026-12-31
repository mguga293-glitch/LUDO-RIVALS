import {awardCard,lockedCrown} from './variant-cards.js';

export const advanced=g=>g?.edition===111||g?.edition===112;
export const simpleTycoon=g=>g?.mode==='tycoon'&&g.edition===112;
export const payday=6;
export const nextIncome=g=>g.round+(3-g.round%3)%3;
export const legacyGuide='Nesta partida salva, a renda é paga por rodada e o valor dos terrenos varia. A meta considera seu saldo menos a dívida.';
export const treasureAt=(g,tile)=>simpleTycoon(g)&&tile!=null&&tile%13===12;
export const completesLap=(from,to,length)=>from>=0&&Math.floor(to/length)>Math.floor(from/length);
export const opening=g=>advanced(g)&&g.phase==='roll'&&!g.rolled&&!g.repeat&&!g.bonusRoll&&!g.winner;
const active=g=>g.players.filter(q=>!q.withdrawn);
export const lots=(g,p)=>Object.keys(g.plots).map(Number).filter(t=>g.plots[t]===p.id);
export const net=p=>p.points-(p.debt||0);
export const buildings=['Terreno','Casa','Hotel','Palácio'];
export const level=(g,t)=>g.buildings?.[t]??0;
export const cost=(g,t)=>3+level(g,t);
export const market=g=>{
  const event=advanced(g)&&!simpleTycoon(g)?g.round%6:0;
  if(event===3)return {name:'Feirão',price:3,rent:3};
  if(event===5)return {name:'Alta',price:5,rent:5};
  return {name:'Mercado',price:4,rent:4};
};
export const rent=(g,t)=>market(g).rent+2*level(g,t);
export const income=(g,q)=>lots(g,q).reduce((n,t)=>n+1+level(g,t),2);
export const management=g=>opening(g)&&g.mode==='tycoon'&&!g.managed;
export const alivePawns=q=>q.pawns.filter(x=>x.life>0);
export const ghost=(g,p)=>advanced(g)&&g.mode==='survival'&&!!p&&!p.withdrawn&&!alivePawns(p).length;
export const storm=g=>advanced(g)&&g.round>=16?2:1;
export const canStand=(g,p)=>opening(g)&&g.mode==='survival'&&!p.standUsed&&alivePawns(p).length===1;
export function revolution(g,p){
  if(!opening(g)||g.mode!=='king'||g.cardUsed||p.revolted)return [];
  const players=active(g),high=Math.max(...players.map(q=>q.points));
  if(p.points===high||players.some(q=>q.points<p.points))return [];
  return players.filter(q=>q.points===high).flatMap(q=>lots(g,q)).filter(t=>!lockedCrown(g,t));
}
export function claim(g,tile,id){
  if(g.plots[tile]!==id&&g.hold)delete g.hold[tile];
  g.plots[tile]=id;
}
export function crownPay(g,p,rng,log){
  if(!advanced(g))return;
  const tiles=lots(g,p);
  if(tiles.includes(g.supreme)&&g.tuned&&g.round<=4){
    p.points++;
    log(g,p.name+' recebeu 2 pontos pela Coroa Suprema.','crown');
  }else if(tiles.includes(g.supreme)){
    p.points+=2;
    log(g,p.name+' recebeu 3 pontos pela Coroa Suprema.','crown');
  }
  if(tiles.length>=3&&!p.empire){
    p.empire=true;p.points+=2;
    log(g,'Império de '+p.name+' · +2 pontos por três coroas.','crown');
  }
  g.hold??={};
  for(const tile of tiles){
    g.hold[tile]=(g.hold[tile]||0)+1;
    if(g.hold[tile]%3===0&&awardCard(g,p,rng))log(g,'Tesouro Real! '+p.name+' ganhou uma carta.','cards');
  }
}
export function nextCrown(g,rng,log){
  if(!advanced(g)||g.mode!=='king')return;
  delete g.supreme;
  if(g.round%4)return;
  const tiles=Object.keys(g.plots).map(Number);
  g.supreme=tiles[Math.floor(rng()*tiles.length)];
  log(g,'Coroa Suprema! A coroa '+g.supreme+' vale três pontos nesta rodada.','crown');
}
export function manage(g,p,a,log){
  if(simpleTycoon(g)&&a.type!=='build')throw Error('Escolha um terreno para construir.');
  if(!management(g))throw Error('A gestão só abre antes da primeira rolagem.');
  if(a.type==='loan'){
    if(p.loanTaken)throw Error('O banco já liberou um empréstimo nesta partida.');
    Object.assign(p,{points:p.points+6,debt:8,due:g.round+3,loanTaken:true});
    log(g,p.name+' recebeu 6 moedas. O banco cobra 8 na rodada '+p.due+'.','coin');
  }else{
    const t=a.tile;
    if(!Number.isInteger(t)||g.plots[t]!==p.id)throw Error('Escolha um terreno seu.');
    if(a.type==='build'){
      if(level(g,t)>=3||p.points<cost(g,t))throw Error('Obra indisponível.');
      p.points-=cost(g,t);
      g.buildings??={};
      g.buildings[t]=level(g,t)+1;
      log(g,p.name+' construiu '+buildings[level(g,t)]+' na casa '+t+'.','coin');
    }else{
      const q=active(g).find(q=>q.id===a.to&&q!==p);
      if(!q)throw Error('Escolha um comprador.');
      const swap=a.other!=null;
      if(swap?(!Number.isInteger(a.other)||g.plots[a.other]!==q.id):
        (![4,6,8,10].includes(a.price)||a.price>q.points))throw Error('Proposta inválida.');
      if(g.ranked&&(swap?level(g,t)!==level(g,a.other):a.price!==4+level(g,t)*2))throw Error('A liga exige valores equivalentes.');
      g.trade={tile:t,to:q.id,price:swap?0:a.price,other:swap?a.other:null};
      g.phase='trade';
      log(g,p.name+' fez uma proposta a '+q.name+'.','coin');
    }
  }
  g.managed=true;
}
export function answerTrade(g,accept,log){
  const {tile,to,price,other}=g.trade,p=g.players[g.turn],q=g.players.find(q=>q.id===to);
  if(accept&&!q.withdrawn&&q.points>=price&&g.plots[tile]===p.id&&(other==null||g.plots[other]===q.id)){
    g.plots[tile]=q.id;
    if(other!=null)g.plots[other]=p.id;
    q.points-=price;p.points+=price;
    log(g,q.name+(price?' pagou '+price+' pela propriedade '+tile+'.':' trocou o terreno '+other+' pelo '+tile+'.'),'coin');
  }else log(g,'Proposta encerrada sem troca.','coin');
  g.phase='roll';delete g.trade;
}
export function startAuction(g,p,tile,log){
  const queue=active(g).filter(q=>q!==p&&q.points>0).map(q=>q.id);
  if(!queue.length)return false;
  g.phase='auction';g.auction={tile,queue,bids:[]};
  log(g,'Leilão do terreno '+tile+'! Cada rival pode fazer um lance secreto.','coin');
  return true;
}
export function bid(g,amount,rng,log){
  const {tile,queue,bids}=g.auction;
  const q=g.players.find(q=>q.id===queue[0]);
  if(!Number.isInteger(amount)||amount<0||amount>q.points)throw Error('Lance inválido.');
  if(amount>0)bids.push({id:q.id,amount});
  queue.shift();
  while(queue.length&&g.players.find(p=>p.id===queue[0]).withdrawn)queue.shift();
  if(queue.length)return false;
  const eligible=bids.filter(b=>active(g).some(p=>p.id===b.id));
  const best=Math.max(0,...eligible.map(b=>b.amount));
  const tied=eligible.filter(b=>b.amount===best);
  if(best){
    const winner=tied[Math.floor(rng()*tied.length)];
    const buyer=g.players.find(p=>p.id===winner.id);
    buyer.points-=best;g.plots[tile]=buyer.id;
    log(g,buyer.name+' arrematou o terreno '+tile+' por '+best+' moedas.','coin');
  }else log(g,'Leilão encerrado sem lances.','coin');
  delete g.auction;
  return true;
}
export function marketBot(g,p){
  if(g.phase==='auction')return {type:'bid',amount:p.points>6&&net(p)<g.target-4?Math.min(4,market(g).price-1):0};
  if(g.phase==='trade'){
    const t=g.trade;
    return {type:'answer',accept:t.other!=null?level(g,t.tile)>=level(g,t.other):
      t.price<=4+level(g,t.tile)*2&&p.points>=t.price+3&&net(g.players[g.turn])+t.price<g.target};
  }
  if(management(g)){
    const tile=lots(g,p).find(t=>level(g,t)<3&&cost(g,t)+3<=p.points);
    if(tile!=null&&net(p)<g.target-9&&(!simpleTycoon(g)||g.round!==nextIncome(g)||p.points+income(g,p)<g.target))return {type:'build',tile};
    if(!simpleTycoon(g)&&!p.loanTaken&&p.points<=2&&!lots(g,p).length)return {type:'loan'};
  }
}
export const guides={
  duplas:'Use a barra abaixo do tabuleiro. Depois de rolar, mova seu peão ou passe o dado inteiro ao parceiro. O passe fica disponível a cada três rodadas. Antes de rolar, toque em Proteger para salvar um aliado de uma captura comum até sua próxima vez. Ele só é gasto quando ocorre a troca. Capture quem capturou o parceiro até o fim da rodada seguinte para ganhar uma carta. Quando cada parceiro levar um peão ao centro, ambos ganham uma carta. Com a mão cheia, a recompensa vira uma rolagem extra.',
  king:'A cada quatro rodadas, a Coroa Suprema vale três pontos. Termine uma rodada com três coroas para ganhar dois pontos extras uma vez. Mantenha uma coroa por três rodadas para ganhar uma carta se houver espaço. Se estiver em último e atrás do líder, toque no placar e use Revolução para disputar uma coroa dele uma vez, no lugar da carta do turno.',
  survival:'Elimine um peão para ganhar uma carta se houver espaço. Com um só peão, toque no placar e use Último Fôlego antes de rolar para evitar uma perda de vida. A tempestade atinge até dois peões por jogador a partir da rodada 16. Quando restam dois jogadores com um peão cada, vence quem ganhar duas rolagens no duelo final. Empates repetem. Eliminados podem torcer com reações de fantasma.',
  tycoon:'Antes de rolar, toque no saldo para construir uma vez por turno. Casa, hotel e palácio custam 3, 4 e 5 moedas. Cada etapa aumenta a renda em 1 e o aluguel em 2. Ao completar uma volta com um peão, você recebe 6 moedas. Ao parar num baú, ganhe de 2 a 5 moedas.',
  legacyTycoon:'Toque no saldo antes de rolar para fazer uma ação de gestão. Construa casa, hotel e palácio. Cada nível acrescenta uma moeda à renda e duas ao aluguel. Negocie vendas ou trocas. Na liga, os valores são tabelados. O banco empresta seis uma vez e desconta oito após três rodadas. Dívidas reduzem o patrimônio para a vitória. A cada seis rodadas, o preço e o aluguel básico caem para três na terceira e sobem para cinco na quinta. Terreno recusado vai a leilão entre os rivais. Maior lance secreto vence e empates são sorteados.'
};
