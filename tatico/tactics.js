import {simpleTycoon,treasureAt,completesLap,payday,rent} from './challenges.js';
import {hasVariantCards,lockedCrown} from './variant-cards.js';
import {actorFor,botAction,current,fortress,geometryFor,globalPosition,houseShielded,maxProgress,movable,partner,positionOf,referenceRules,tileRole} from './game.js';
import {circuit,owned} from './variants.js';

export const levels={
  easy:['Iniciante','Explora movimentos diferentes e usa menos cartas.'],
  normal:['Normal','Prioriza capturas, chegadas e objetivos do modo.'],
  expert:['Expert','Também avalia ameaças, proteção e oportunidades do rival.']
};
const safe=role=>['safe-star','start','safe'].includes(role);
const protectedAt=(g,p,x)=>(!!x.shield&&!(referenceRules(g)&&x.shield==='mirror'))||houseShielded(p,x)||fortress(g,p,x);

// Analisa somente o tabuleiro visível. Não consome dados nem altera a partida.
export function inspectMove(g,index,extra=0){
  const owner=current(g),pawn=owner.pawns[index],board=geometryFor(g);
  const goal=maxProgress(g),start=pawn.pos;
  const landing=start<0?0:start+g.die+extra;
  const at=pos=>globalPosition(g,owner,{pos});
  const tile=at(landing),role=tileRole(g,tile);
  const opponents=g.players.filter(q=>q!==owner&&(!g.duplas||q.team!==owner.team));
  const same=(q,t)=>t===null?[]:q.pawns.filter(x=>globalPosition(g,q,x)===t);
  const rivals=opponents.filter(q=>same(q,tile).length);
  const captures=safe(role)||role==='duel'?[]:rivals.filter(q=>same(q,tile).some(x=>!protectedAt(g,q,x)));
  const blocked=!safe(role)&&role!=='duel'&&rivals.length>captures.length;
  const surge=role==='speed'&&landing+3<=goal;
  const end=landing+(surge?3:0);
  const endTile=at(end);
  const finish=!circuit(g)&&end===goal;
  const fort=g.duplas&&same(partner(g,owner),endTile).length>0;
  const guarded=houseShielded(owner,pawn)||pawn.shield==='shield'||safe(tileRole(g,endTile))||endTile===null||role==='shield'||fort;
  const threats=guarded?0:opponents.reduce((n,q)=>n+q.pawns.filter(x=>{
    const from=globalPosition(g,q,x);
    if(from===null||x.frozen)return false;
    const delta=(endTile-from+board.route.length)%board.route.length;
    return delta>0&&delta<=6&&globalPosition(g,q,{pos:x.pos+delta})===endTile;
  }).length,0);
  const plot=g.plots?.[tile],free=plot===null;
  const rivalPlot=plot!=null&&plot!==owner.id;
  const duel=role==='duel'&&rivals.length>0;
  const labels=[];
  if(finish)labels.push('Chegada');
  else if(start<0)labels.push('Sair da base');
  if(duel)labels.push('Duelo');
  else if(captures.length)labels.push(captures.length===1?'Captura':captures.length+' capturas');
  else if(blocked)labels.push('Rival protegido');
  if(g.mode==='king'&&plot!==undefined)labels.push(free?'Coroa livre':rivalPlot?'Tomar coroa':'Sua coroa');
  if(g.mode==='tycoon'&&plot!==undefined)labels.push(free?(owner.points-extra*2>=4?'Terreno · 4':'Sem saldo'):rivalPlot?(owner.insured?'Seguro':'Aluguel · até '+rent(g,tile)):'Seu terreno');
  if(treasureAt(g,tile))labels.push('Tesouro');
  if(simpleTycoon(g)&&completesLap(start,end,board.route.length))labels.push('Volta · +'+payday);
  if(surge)labels.push('Turbo +3');
  if(role==='card')labels.push('Comprar carta');
  if(role==='shield')labels.push('Escudo');
  if(fort)labels.push('Fortaleza');
  if(!labels.length)labels.push(endTile===null?'Reta final':guarded?'Casa segura':threats?'Ao alcance rival':'Avançar '+g.die);
  const route=[positionOf(g,owner,index,start)];
  for(let i=start+1;i<=end;i++)route.push(positionOf(g,owner,index,i));
  return {index,start,end,route,tile,role,finish,guarded,fort,threats,duel,blocked,captures,plot,free,rivalPlot,surge,label:labels.join(' · ')};
}

function value(g,m,extra){
  const p=current(g);
  if(m.finish)return 500;
  let score=(m.start<0?18:0)+(m.guarded?14:0)-Math.min(3,m.threats)*9;
  if(!circuit(g))score+=m.end*.44;
  if(m.surge)score+=15;
  if(m.fort)score+=31;
  if((m.role==='card'||m.role==='safe-star'&&hasVariantCards(g))&&p.hand.length<3)score+=20;
  if(m.duel)score+=p.pawns[m.index].shield?32:-5;
  if(m.blocked)score-=22;
  for(const rival of m.captures){
    const x=rival.pawns.find(y=>globalPosition(g,rival,y)===m.tile);
    score+=g.mode==='survival'?(x.life===1?120:92):36+Math.min(x.pos,70)*.32;
    if(g.duplas&&partner(g,p).captureRound===g.round)score+=26;
  }
  if(g.mode==='king'&&m.plot!==undefined){
    if(m.free)score+=65;
    if(m.rivalPlot&&!lockedCrown(g,m.tile))score+=95+g.players.find(q=>q.id===m.plot).points;
  }
  if(g.mode==='tycoon'){
    if(m.rivalPlot&&!p.insured)score-=g.players.find(q=>q.id===m.plot).points+rent(g,m.tile)>=g.target?150:70;
    if(simpleTycoon(g)){
      score+=(m.start<0?-14:(m.start%geometryFor(g).route.length)*.4);
      if(completesLap(m.start,m.end,geometryFor(g).route.length))score+=p.points+payday>=g.target?1000:65;
      if(treasureAt(g,m.tile))score+=p.points>=g.target-2?500:35;
    }
    if(m.free&&p.points-extra*2>=4&&p.points+owned(g,p)+2<g.target)score+=32;
    if(extra)score-=p.points+owned(g,p)+2>=g.target?90:22;
  }
  if(g.mode==='tournament')score+=m.end*1.6;
  return score;
}

export function localBot(g,rng=Math.random,now=Date.now()){
  const actor=actorFor(g);
  if(g.winner||!actor?.bot)return null;
  if(g.level==='easy'){
    if(g.phase==='roll'&&rng()<.65)return {type:'roll'};
    if(g.phase==='move'){
      const options=movable(g);
      if(options.length)return {type:'move',index:options[Math.floor(rng()*options.length)]};
    }
    if(g.phase==='purchase')return {type:rng()<.6?'buy':'skip-buy'};
  }
  const standard=botAction(g,rng,now);
  if(g.level!=='expert'||!['move','invest'].includes(standard?.type))return standard;
  const choices=movable(g);
  const moves=choices.map(i=>inspectMove(g,i));
  const best=moves.map(m=>({score:value(g,m,0),type:'move',index:m.index}));
  if(g.mode==='tycoon'&&!simpleTycoon(g)&&!g.boosted&&actor.points>=2){
    for(const m of moves)if(m.start>=0)best.push({score:value(g,inspectMove(g,m.index,1),1),type:'invest'});
  }
  best.sort((a,b)=>b.score-a.score);
  if(!best.length)return standard;
  return best[0].type==='invest'?{type:'invest'}:{type:'move',index:best[0].index};
}
