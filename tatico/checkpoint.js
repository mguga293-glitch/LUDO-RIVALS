import {validEventSave} from './events.js';
import {simpleTycoon} from './challenges.js';
import {hasVariantCards,modeDeck} from './variant-cards.js';
import {circuit,variantOf} from './variants.js';
import {createGame,currentRulesVersion,actorFor,maxProgress,CARD} from './game.js';

export const saveKey='ludo-partida-local-v1';
const phases=['eventBreak','auction','trade','interval','purchase','roll','move','secondChance','draw','drawResult','exchange','duel','fortune'];
const times=['revealAt','revealUntil','shuffleAt','chooseAt','deadline','until'];

// Mantém os intervalos da casa Estrela ao retomar a aba ou abrir a partida salva.
export function resumeDraw(draw,pausedAt,now=Date.now()){
  const elapsed=Math.max(0,now-pausedAt);
  for(const key of times)if(Number.isFinite(draw[key]))draw[key]+=elapsed;
}

// Armazena apenas a mesa local. A animação já exibida não deve repetir na retomada.
export function checkpoint(game,kind,now=Date.now()){
  if(!game||game.winner||!['local','bots'].includes(kind))return null;
  const {motion,...state}=game;
  return {kind,state,savedAt:now};
}
export function restore(data,now=Date.now()){
  try{
    if(!data||!Number.isFinite(data.savedAt))return null;
    const {kind}=data, g=structuredClone(data.state);
    if(!checkpoint(g,kind)||g.rulesVersion!==currentRulesVersion||!phases.includes(g.phase)||
      !Number.isInteger(g.turn)||!g.players[g.turn]||!Number.isInteger(g.serial)||
      !Array.isArray(g.history)||!Array.isArray(g.placements)||!Number.isInteger(g.round))return null;
    if(g.level!==undefined&&!['easy','normal','expert'].includes(g.level))return null;
    if(!validEventSave(g))return null;
    const mode=g.duplas?'duplas':g.mode;
    const base=createGame({players:g.players,mode,target:g.target,legacyMagnata:mode==='tycoon'&&!simpleTycoon(g)});
    if(simpleTycoon(g)&&(['auction','trade'].includes(g.phase)||g.auction||g.trade||g.boosted||g.players.some(p=>p.debt)))return null;
    if(variantOf(g)&&(!Array.isArray(g.stages)||!Array.isArray(g.eliminated)||!g.plots||g.target!==base.target))return null;
    if(g.variantDeckVersion!==undefined&&!hasVariantCards(g))return null;
    if(hasVariantCards(g)){
      const deck=modeDeck(g);
      if(g.players.some(q=>!Array.isArray(q.hand)||q.hand.length>3||q.hand.some(id=>!deck.includes(id))||
        (q.armored!=null&&(mode!=='king'||g.plots[q.armored]!==q.id))))return null;
      if(g.phase==='secondChance'&&(mode!=='tournament'||!g.secondChance))return null;
      if(g.phase==='duel'&&(!g.duel||!['king','survival'].includes(mode)||
        (mode==='king'&&g.plots[g.duel.tile]!==g.duel.defender)))return null;
    }
    if(g.phase==='auction'&&(mode!=='tycoon'||!g.auction?.queue?.length||!Array.isArray(g.auction.bids)||g.plots[g.auction.tile]!==null))return null;
    if(g.phase==='trade'&&(mode!=='tycoon'||!g.trade||g.plots[g.trade.tile]!==g.players[g.turn].id))return null;
    if(g.phase==='purchase'&&(mode!=='tycoon'||g.plots[g.offer]!==null))return null;
    if(g.phase==='interval'&&mode!=='tournament')return null;
    if(g.board!==base.board||g.mode!==base.mode||!g.players.some(p=>p.id==='p0'))return null;
    for(const [i,p] of g.players.entries()){
      if(p.id!==base.players[i].id||p.team!==base.players[i].team||typeof p.name!=='string'||
        !Array.isArray(p.hand)||p.hand.some(id=>!Object.hasOwn(CARD,id))||
        p.pawns.length!==4||p.pawns.some(x=>!Number.isInteger(x.pos)||x.pos< -1||(!circuit(g)&&x.pos>maxProgress(g))))return null;
    }
    if(!actorFor(g)||(['draw','drawResult','exchange'].includes(g.phase)&&!g.draw))return null;
    // O tempo de escolha da carta fica congelado enquanto a mesa está fechada.
    if(g.draw)resumeDraw(g.draw,data.savedAt,now);
    return {kind,game:g};
  }catch{return null;}
}
