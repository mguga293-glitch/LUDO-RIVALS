import {advanced,simpleTycoon,nextIncome,treasureAt,completesLap,payday,net,lots,level,income,market,rent,crownPay,nextCrown,claim,canStand,alivePawns,storm,revolution,
  manage,answerTrade,startAuction,bid} from './challenges.js';
import {hasVariantCards,dealOpening,awardCard,starReward,lockedCrown} from './variant-cards.js';
// Regras compartilhadas pelo cliente, servidor e partidas restauradas.
export const variants={
  king:{name:'Rei do Tabuleiro',icon:'crown',label:'Meta de pontos',options:[12,20,30],unit:'pts',
    summary:'Tome coroas e mantenha o domínio da rota.',
    guide:'Pare numa coroa para dominá-la. Um rival pode tomá-la ao pousar ali ou vencer uma Invasão Real. A blindagem impede as duas formas de conquista. Cada coroa comum rende 1 ponto ao fim da rodada. Vence quem alcançar a meta com mais pontos. Em empate, valem coroas e capturas.'},
  survival:{name:'Sobrevivência',icon:'duel',label:'Vidas por peão',options:[1,2,3],unit:'vidas',
    summary:'Elimine os peões rivais e sobreviva à tempestade.',
    guide:'Cada captura tira uma vida e manda o peão à base. Com zero, ele sai do jogo. A partir do fim da rodada 12, a tempestade tira uma vida do peão mais fraco de cada jogador. O último sobrevivente vence. Se a tempestade for eliminar todos, sobrevive quem tiver mais capturas. A distância percorrida desempata.'},
  tycoon:{name:'Magnata',icon:'coin',label:'Meta de moedas',options:[50],unit:'moedas',
    summary:'Compre, construa e seja o primeiro a juntar 50 moedas.',
    guide:'Quatro jogadores começam com 10 moedas cada. Vence quem juntar 50 primeiro. Ao parar num terreno livre, compre por 4 ou passe. Em terreno rival, o aluguel sai do seu saldo automaticamente. A cada três rodadas, ganhe 2 moedas mais a renda das suas propriedades. Se houver empate, contam terrenos e capturas.'},
  tournament:{name:'Torneio',icon:'trophy',label:'Número de corridas',options:[3,5],unit:'corridas',
    summary:'Dispute corridas e some pontos na classificação.',
    guide:'O primeiro peão no centro encerra a corrida. Use o valor exato. Os demais são ordenados pelo peão mais avançado e pelas capturas da etapa. Com N jogadores, o primeiro ganha N pontos, o segundo N − 1 e assim por diante. A saída muda a cada etapa. No fim, valem pontos, vitórias e posição na última corrida.'}
};
export const variantOf=g=>Object.hasOwn(variants,g.mode)?variants[g.mode]:null;
export const circuit=g=>!!variantOf(g)&&g.mode!=='tournament';
export const lives=p=>p.pawns.reduce((sum,x)=>sum+x.life,0);
export const owned=(g,p)=>Object.values(g.plots).filter(id=>id===p.id).length;
export function variantOptions(mode,target,legacyMagnata=false){
  const spec=variantOf({mode});
  if(!spec)throw Error('Modo inválido.');
  const options=mode==='tycoon'&&legacyMagnata?[30,50,80]:spec.options;
  const value=target??options[0];
  if(!options.includes(value))throw Error('Meta inválida para este modo.');
  return {mode,target:value};
}
// Distâncias relativas à saída, repetidas a cada 13 casas, inclusive nas cores vagas.
// As três posições são casas de marfim da ilustração, fora dos efeitos do Turbo.
export const variantTracks={
  square:{plots:[3,9],star:6},
  hex:{plots:[3,10],star:7}
};
export function initVariant(g,target,board,withCards){
  if(withCards)g.variantDeckVersion=1;
  Object.assign(g,variantOptions(g.mode,target,!simpleTycoon(g)),{plots:{},stages:[],eliminated:[]});
  g.trackVersion=2;
  const slots=g.mode==='king'||g.mode==='tycoon'?variantTracks[g.board].plots:[];
  for(const start of board.start)for(const n of slots)g.plots[start+n]=null;
  for(const p of g.players){
    Object.assign(p,{points:g.mode==='tycoon'?10:0,wins:0,distance:0});
    if(withCards)dealOpening(g,p);
    p.pawns[0].pos=0;
    if(circuit(g))p.pawns[1].pos=1;
    if(g.mode==='survival')for(const pawn of p.pawns)pawn.life=g.target;
  }
}
const progress=p=>Math.max(...p.pawns.map(x=>x.pos));
// Os desistentes ocupam o fim da classificação, em ordem inversa de saída.
export function withdrawalOrder(a,b){
  if(a.withdrawn&&b.withdrawn)return b.withdrawn-a.withdrawn;
  return Number(!!a.withdrawn)-Number(!!b.withdrawn);
}
export function ordered(g){
  const last=g.stages.at(-1);
  return [...g.players].sort((a,b)=>{
    if(a.withdrawn||b.withdrawn)return withdrawalOrder(a,b);
    if(g.mode==='survival'){
      const rank=p=>g.eliminated.indexOf(p.id);
      return lives(b)-lives(a)||rank(b)-rank(a)||b.captures-a.captures||b.distance-a.distance;
    }
    if(g.mode==='tournament')return b.points-a.points||b.wins-a.wins||
      (last?last.indexOf(a.id)-last.indexOf(b.id):progress(b)-progress(a));
    return net(b)-net(a)||owned(g,b)-owned(g,a)||b.captures-a.captures||b.distance-a.distance;
  });
}
export function variantScore(g,p){
  if(g.mode==='survival')return lives(p)+' ♥';
  if(g.mode==='tycoon')return p.points+' moedas';
  return p.points+' pts';
}
export function variantDetail(g,p){
  if(p.withdrawn)return 'Abandonou';
  if(g.mode==='survival')return p.pawns.map(x=>x.life||'×').join(' · ')+'  |  '+p.captures+' capturas';
  if(g.mode==='tournament')return g.stages.length?g.stages.map(order=>(order.indexOf(p.id)+1)+'º').join(' · '):'Primeira corrida';
  return (g.mode==='king'?'Coroas':'Terrenos')+' · '+owned(g,p)+(p.debt?' · Líquido '+net(p):'');
}
export function finishVariant(g,winner,log){
  g.winner=winner.id;
  g.phase='won';
  g.placements=[winner.id,...ordered(g).filter(q=>q!==winner).map(q=>q.id)];
  log(g,winner.name+' venceu em '+variants[g.mode].name+'!','trophy');
}
export function variantActions(g,action,rng,ctx){
  const {board,goal,roll,move,sendBack,log,legal,position}=ctx;
  const p=g.players[g.turn],mode=g.mode;
  const alive=q=>!q.withdrawn&&(mode!=='survival'||lives(q)>0);
  const win=winner=>finishVariant(g,winner,log);
  const simple=simpleTycoon(g);
  // A edição anterior conserva as decisões que já estavam em andamento.
  if(simple&&['loan','offer','answer','bid','invest'].includes(action?.type))
    throw Error('Ação indisponível no Magnata.');
  function reward(kind,tile,amount){
    p.points+=amount;
    ctx.payment(kind,tile,amount,p.id);
    log(g,(kind==='payday'?'Dia de pagamento! ':'Tesouro surpresa! ')+p.name+' ganhou '+amount+' moedas.','coin');
  }
  function loseLife(q,x,winner=null){
    if(q.standingGuard){
      delete q.standingGuard;
      log(g,q.name+' resistiu com Último Fôlego!','shield');
      return false;
    }
    if(g.tuned&&mode==='survival'&&g.round<4&&lives(q)===1){
      log(g,q.name+' manteve a última vida até o fim da 3ª rodada.','shield');
      return false;
    }
    x.life--;
    if(x.pos>=0)sendBack(g,q,x,winner);
    if(!alive(q)){
      g.eliminated.push(q.id);
      log(g,q.name+' foi eliminado.','duel');
    }
  }
  function hunt(winner,loser,pawn){
    loseLife(loser,pawn,winner);
    if(advanced(g)&&!pawn.life&&awardCard(g,winner,rng))log(g,'Caçada! '+winner.name+' ganhou uma carta.','cards');
  }
  function finalDuel(){
    if(!advanced(g)||mode!=='survival'||g.winner)return false;
    const pair=g.players.filter(alive);
    if(pair.length!==2||pair.some(q=>alivePawns(q).length!==1))return false;
    const a=pair.includes(g.players[g.turn])?g.players[g.turn]:pair[0],b=pair.find(q=>q!==a);
    g.turn=g.players.indexOf(a);
    g.phase='duel';
    g.duel={final:true,score:[0,0],attacker:a.id,defender:b.id,a:null,d:null,outcome:null,remaining:[],resume:'roll'};
    log(g,'Duelo final! Vence quem ganhar duas rolagens.','duel');
    return true;
  }
  function closeRound(){
    if(mode==='king'||(mode==='tycoon'&&(!simple||g.round===nextIncome(g)))){
      if(simple)log(g,'Renda da rodada '+g.round+'! Todos recebem 2 moedas mais os ganhos das propriedades.','coin');
      for(const q of g.players.filter(alive)){
        const holdings=owned(g,q);
        q.points+=mode==='tycoon'?income(g,q):holdings;
        if(mode==='king')crownPay(g,q,rng,log);
        if(q.invested&&holdings){
          const bonus=1+Math.max(...lots(g,q).map(t=>level(g,t)));
          q.points+=bonus;
          log(g,q.name+' ganhou +'+bonus+' com Investimento.','coin');
        }
        delete q.invested;
        if(q.debt&&q.due<=g.round){
          const paid=Math.min(q.debt,q.points);
          q.points-=paid;q.debt-=paid;
          log(g,'O banco descontou '+paid+' de '+q.name+'.','coin');
        }
      }
      const top=ordered(g)[0];
      if(net(top)>=g.target)return win(top);
    }
    if(mode==='survival'&&g.round>=12){
      const exposed=ordered(g).filter(alive).reverse();
      const hits=storm(g);
      const doomed=q=>!q.sheltered&&!q.standingGuard&&alivePawns(q).length<=hits&&alivePawns(q).every(x=>x.life===1);
      const protect=exposed.every(doomed)?exposed.at(-1):null;
      log(g,hits===1?'Tempestade! O peão mais fraco perde uma vida.':'Tempestade intensa! Até dois peões perdem vida.','duel');
      for(const q of exposed){
        if(q.sheltered){
          delete q.sheltered;
          log(g,q.name+' usou o abrigo e não perdeu vida.','shield');
          continue;
        }
        const weakest=alivePawns(q).sort((a,b)=>a.life-b.life||a.pos-b.pos).slice(0,hits);
        for(const x of weakest)if(q!==protect||lives(q)>1)loseLife(q,x);
      }
      if(g.players.filter(alive).length<=1)return win(ordered(g)[0]);
    }
    if(hasVariantCards(g)&&g.round%3===0){
      let received=false;
      for(const q of g.players)if(alive(q)&&awardCard(g,q,rng))received=true;
      if(received)log(g,'Fim da rodada '+g.round+' · Carta para quem tinha espaço na mão.','cards');
    }
    g.round++;
    nextCrown(g,rng,log);
    if(advanced(g)&&mode==='tycoon'&&market(g).price!==4)log(g,market(g).name+'! Terreno e aluguel básico por '+market(g).price+'.','coin');
  }
  function endTurn(){
    if(mode==='tycoon'&&net(ordered(g)[0])>=g.target)return win(ordered(g)[0]);
    const again=g.raw===6&&!g.repeat&&!g.bonusRoll&&alive(p);
    Object.assign(g,{raw:null,die:null,rolled:false,phase:'roll',repeat:again,boosted:false,orderRoll:false});
    if(again){finalDuel();return;}
    if(g.pendingBonus&&alive(p)){
      delete g.pendingBonus;
      g.bonusRoll=true;
      return;
    }
    delete g.pendingBonus;
    delete g.bonusRoll;
    delete g.managed;
    g.cardUsed=false;
    g.secondChance=false;
    ctx.thawPawns(g,p);
    p.turns++;
    const start=g.event?g.event.results.length%g.players.length:
      mode==='tournament'&&hasVariantCards(g)?g.stages.length%g.players.length:0;
    do{
      g.turn=(g.turn+1)%g.players.length;
      if(g.turn===start)closeRound();
      if(g.winner)return;
    }while(!alive(g.players[g.turn]));
    if(finalDuel())return;
    delete g.players[g.turn].armored;
    for(const pawn of g.players[g.turn].pawns){
      if(pawn.cardShieldTurns&&--pawn.cardShieldTurns===0){
        pawn.shield='';
        delete pawn.cardShieldTurns;
      }
    }
  }
  function stageEnd(){
    const order=g.players.filter(alive).sort((a,b)=>progress(b)-progress(a)||b.captures-a.captures);
    g.stages.push(order.map(q=>q.id));
    order.forEach((q,i)=>q.points+=g.players.length-i);
    p.wins++;
    log(g,p.name+' venceu a corrida '+g.stages.length+'.','trophy');
    if(g.stages.length===g.target)return win(ordered(g)[0]);
    g.phase='interval';
    g.turn=g.stages.length%g.players.length;
    while(!alive(g.players[g.turn]))g.turn=(g.turn+1)%g.players.length;
  }
  function land(index){
    const from=p.pawns[index].pos;
    const pawn=move(g,p,index,g.die);
    p.distance+=pawn.pos===0?0:g.die;
    if(mode==='tournament'&&pawn.pos===goal){ctx.recordMotion(g,'finish',p,pawn);return stageEnd();}
    const tile=position(g,p,pawn);
    if(simple&&completesLap(from,pawn.pos,board.route.length)){
      reward('payday',board.start[p.socket],payday);
      if(p.points>=g.target)return win(p);
    }
    if(board.safe.includes(tile)&&starReward(g,p,rng,log))ctx.recordMotion(g,'draw',p,pawn);
    if(tile!==null&&!board.start.includes(tile)&&!board.safe.includes(tile)){
      for(const rival of g.players){
        if(rival===p||rival.withdrawn)continue;
        const victim=rival.pawns.find(x=>position(g,rival,x)===tile);
        if(!victim||ctx.blockAttack(g,rival,victim,null))continue;
        if(mode==='survival'&&(rival.standingGuard||(g.tuned&&g.round<4&&lives(rival)===1))){loseLife(rival,victim);continue;}
        p.captures++;
        log(g,p.name+' capturou um peão de '+rival.name+'.','duel');
        if(mode==='survival'){
          hunt(p,rival,victim);
          if(g.players.filter(alive).length===1)return win(p);
        }else sendBack(g,rival,victim,p);
      }
    }
    if(treasureAt(g,tile)){
      reward('treasure',tile,2+Math.floor(rng()*4));
      if(p.points>=g.target)return win(p);
    }
    if(Object.hasOwn(g.plots,tile)){
      const owner=g.players.find(q=>q.id===g.plots[tile]);
      if(mode==='king'&&owner!==p&&lockedCrown(g,tile)){
        log(g,'A blindagem manteve a coroa com '+owner.name+'.','shield');
      }else if(mode==='king'&&owner!==p){
        claim(g,tile,p.id);
        log(g,p.name+' conquistou uma coroa.','crown');
      }
      if(mode==='tycoon'){
        if(!owner&&p.points>=market(g).price){
          g.offer=tile;
          g.phase='purchase';
          return;
        }
        if(!owner&&!simple&&advanced(g)&&startAuction(g,p,tile,log))return;
        if(owner&&owner!==p){
          if(p.insured&&p.points>0){
            delete p.insured;
            log(g,'O seguro de '+p.name+' cobriu o aluguel.','shield');
            return endTurn();
          }
          const charge=Math.min(p.points,rent(g,tile),simple&&g.tuned&&p.points<=5?2:Infinity);
          p.points-=charge;owner.points+=charge;
          if(simple&&charge)ctx.payment('rent',tile,charge,owner.id,p.id);
          log(g,charge?p.name+' pagou '+charge+(charge===1?' moeda':' moedas')+' a '+owner.name+'.':p.name+' ficou sem saldo para o aluguel.','coin');
        }
      }
    }
    endTurn();
  }
  // O desafio usa o mesmo painel de dados, mas a recompensa pertence ao modo.
  if(ctx.resolvedDuel){
    const d=ctx.resolvedDuel;
    const rival=g.players.find(q=>q.id===d.defender);
    const winner=d.attackerWon?p:rival;
    g.duel=null;
    g.phase=d.resume;
    if(d.final){
      d.score[d.attackerWon?0:1]++;
      if(Math.max(...d.score)<2){
        g.phase='duel';g.duel={...d,a:null,d:null,outcome:null,repeat:false,attackerWon:false};
        return;
      }
      const defeated=d.attackerWon?rival:p;
      for(const x of alivePawns(defeated)){
        x.life=0;
        if(x.pos>=0)sendBack(g,defeated,x,winner);
      }
      g.eliminated.push(defeated.id);
      return win(winner);
    }
    if(mode==='king'){
      claim(g,d.tile,winner.id);
      log(g,winner.name+' ficou com a coroa '+d.tile+'.','crown');
      return;
    }
    const loser=d.attackerWon?rival:p;
    if(!loser.standingGuard&&!(g.tuned&&g.round<4&&lives(loser)===1))winner.captures++;
    hunt(winner,loser,loser.pawns[d.attackerWon?d.di:d.ai]);
    move(g,winner,d.attackerWon?d.ai:d.di,5);
    winner.distance+=5;
    if(g.players.filter(alive).length===1)return win(winner);
    if(!alive(p))return endTurn();
    finalDuel();
    return;
  }
  // Apenas o servidor pode interromper um turno por desistência.
  if(ctx.withdrawOther){
    if(g.phase==='auction'&&g.auction.queue[0]===ctx.withdrawOther){
      if(bid(g,0,rng,log))return endTurn();
    }else if(g.phase==='trade'&&g.trade.to===ctx.withdrawOther)answerTrade(g,false,log);
    else if(mode==='survival'&&g.phase==='roll')finalDuel();
    return;
  }
  if(ctx.withdrawTurn){
    delete g.auction;
    delete g.trade;
    if(g.phase==='interval'){
      while(!alive(g.players[g.turn]))g.turn=(g.turn+1)%g.players.length;
      return;
    }
    delete g.offer;
    g.duel=null;
    g.raw=null;
    return endTurn();
  }
  if(advanced(g)){
    if(action.type==='revolution'&&revolution(g,p).includes(action.tile)){
      p.revolted=true;g.cardUsed=true;
      g.duel={attacker:p.id,defender:g.plots[action.tile],tile:action.tile,remaining:[],resume:'roll',a:null,d:null,outcome:null};
      g.phase='duel';
      log(g,p.name+' desafiou o líder pela coroa '+action.tile+'!','crown');
      return;
    }
    if(action.type==='stand'&&canStand(g,p)){
      p.standUsed=p.standingGuard=true;
      log(g,p.name+' ativou Último Fôlego.','shield');
      return;
    }
    if(['build','loan','offer'].includes(action.type))return manage(g,p,action,log);
    if(g.phase==='trade'&&action.type==='answer'&&typeof action.accept==='boolean'){
      answerTrade(g,action.accept,log);
      if(net(p)>=g.target)return win(p);
      return;
    }
    if(g.phase==='auction'&&action.type==='bid'){
      if(bid(g,action.amount,rng,log))return endTurn();
      return;
    }
  }
  if(g.phase==='interval'&&action.type==='next-stage'){
    for(const q of g.players.filter(alive)){
      q.captures=0;
      if(hasVariantCards(g))dealOpening(g,q);
      q.pawns.forEach((x,i)=>x.pos=i===0?0:-1);
    }
    delete g.bonusRoll;
    delete g.pendingBonus;
    Object.assign(g,{phase:'roll',round:1,repeat:false,rolled:false,cardUsed:false,secondChance:false,die:null,raw:null,lastRoll:null});
    log(g,'Começou a corrida '+(g.stages.length+1)+'.','flag');
    return;
  }
  if(g.phase==='purchase'&&['buy','skip-buy'].includes(action.type)){
    if(action.type==='buy'){
      p.points-=market(g).price;g.plots[g.offer]=p.id;
      log(g,p.name+' comprou um terreno.','coin');
    }else if(!simple&&advanced(g)&&startAuction(g,p,g.offer,log)){
      delete g.offer;return;
    }
    delete g.offer;
    return endTurn();
  }
  if(g.phase==='roll'&&action.type==='roll'||
      g.phase==='secondChance'&&g.secondChance&&action.type==='second-chance'){
    if(action.type==='roll'){
      roll(g,rng);
      if(g.secondChance){g.phase='secondChance';return;}
    }else{
      g.secondChance=false;
      if(action.retry===true)roll(g,rng);
      else g.phase='move';
    }
    const options=legal(g);
    if(!options.length)return endTurn();
    if(options.length===1&&(simple||mode!=='tycoon'||p.points<2||p.pawns[options[0]].pos<0))return land(options[0]);
    return;
  }
  if(g.phase==='move'&&action.type==='invest'&&mode==='tycoon'&&!g.boosted&&p.points>=2&&p.pawns.some(x=>x.pos>=0)){
    p.points-=2;g.boosted=true;g.die++;
    log(g,p.name+' investiu 2 moedas para avançar +1.','coin');
    return;
  }
  if(g.phase==='move'&&action.type==='move'&&legal(g).includes(action.index))return land(action.index);
  throw Error('Ação indisponível neste modo.');
}

export function variantBot(g,p,board,legal,position,goal){
  if(g.phase==='interval')return {type:'next-stage'};
  if(g.phase==='purchase'){
    const paydaySoon=!simpleTycoon(g)||g.round===nextIncome(g);
    return {type:paydaySoon&&net(p)+income(g,p)>=g.target?'skip-buy':'buy'};
  }
  if(g.phase==='roll')return {type:'roll'};
  const options=legal(g);
  const score=(index,bonus)=>{
    const x=p.pawns[index];
    if(x.pos<0)return g.mode==='tournament'?3:simpleTycoon(g)?2:12;
    const end=x.pos+g.die+bonus;
    if(g.mode==='tournament'&&end===goal)return 500;
    const tile=position(g,p,{pos:end});
    if(tile===null)return 100+end;
    const safe=board.start.includes(tile)||board.safe.includes(tile);
    let value=safe?4:0;
    if(simpleTycoon(g)){
      if(completesLap(x.pos,end,board.route.length))value+=p.points+payday>=g.target?1000:48;
      if(treasureAt(g,tile))value+=p.points>=g.target-2?500:25;
      value+=(x.pos%board.route.length)*.32;
    }
    if(board.safe.includes(tile)&&hasVariantCards(g)&&p.hand.length<3)value+=14;
    if(!safe&&g.players.some(q=>q!==p&&q.pawns.some(y=>position(g,q,y)===tile)))value+=g.mode==='survival'?100:18;
    if(g.mode==='tournament')value+=end;
    if(Object.hasOwn(g.plots,tile)){
      const owner=g.plots[tile];
      if(g.mode==='king'&&owner!==p.id&&!lockedCrown(g,tile))value+=tile===g.supreme?140:owner?90:60;
      if(g.mode==='tycoon')value+=owner===p.id?0:owner?(p.insured?0:-10*rent(g,tile)):p.points>=market(g).price?24:0;
    }
    return value;
  };
  const best=bonus=>options.map(index=>({index,score:score(index,bonus)})).sort((a,b)=>b.score-a.score)[0];
  const pick=best(0);
  if(g.mode==='tycoon'&&!simpleTycoon(g)&&!g.boosted&&p.points>=6&&p.points+owned(g,p)+2<g.target&&best(1).score>pick.score+12)return {type:'invest'};
  return {type:'move',index:pick.index};
}
