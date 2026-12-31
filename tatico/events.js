// Um torneio mantém a mesma mesa e as regras do modo em todas as partidas.
import {rankedPreset,isRankMode} from './ranks.js';

export const cups=Object.freeze({
  classic:'Copa Clássica',turbo:'Copa Turbo',duplas:'Copa de Duplas',
  king:'Copa Real',survival:'Copa Sobrevivência',tycoon:'Copa Magnata'
});

export function eventOptions(mode,config={},count=4){
  if(!isRankMode(mode)||!Object.hasOwn(cups,mode))throw Error('Escolha um modo de jogo.');
  if(!config||typeof config!=='object'||Array.isArray(config))throw Error('Torneio inválido.');
  const preset=config.preset===true;
  const rounds=preset?3:config.rounds;
  if(![3,5].includes(rounds))throw Error('Escolha 3 ou 5 partidas.');
  if(count!==4&&(preset||mode!=='duplas'||count!==6))throw Error('Número de participantes inválido.');
  const name=preset?cups[mode]:String(config.name??'').replace(/[\p{C}]/gu,'').trim().replace(/\s+/g,' ');
  if(!name||name.length>32)throw Error('Escolha um nome de até 32 caracteres.');
  return {...rankedPreset(mode),count,board:count===6?'hex':'square',
    event:{name,rounds,preset,listed:preset||config.listed===true}};
}
export const entryKey=p=>p.team??p.id;
export function eventRows(game){
  const {results}=game.event;
  const entries=new Map();
  for(const p of game.players){
    const key=entryKey(p);
    if(!entries.has(key))entries.set(key,{key,players:[],scores:[],points:0,wins:0});
    entries.get(key).players.push(p);
  }
  for(const row of entries.values()){
    row.withdrawn=row.players.some(p=>p.withdrawn);
    for(const order of results){
      const pos=order.indexOf(row.key);
      const score=pos<0?0:entries.size-pos;
      row.scores.push(score);
      row.points+=score;
      if(pos===0)row.wins++;
    }
  }
  return [...entries.values()].sort((a,b)=>Number(a.withdrawn)-Number(b.withdrawn)||b.points-a.points||b.wins-a.wins||
    (b.scores.at(-1)??0)-(a.scores.at(-1)??0));
}

export function recordFinish(game,order){
  const event=game.event;
  event.results.push([...new Set(order.filter(p=>!p.withdrawn).map(entryKey))]);
  if(event.results.length<event.rounds){
    game.winner=null;
    delete game.winners;
    game.phase='eventBreak';
  }else{
    const top=eventRows(game)[0];
    game.winner=top.players[0].id;
    if(game.duplas)game.winners=top.players.map(p=>p.id);
    game.phase='won';
  }
}
export function validEventSave(game){
  const {event,players,phase}=game;
  if(!event)return phase!=='eventBreak';
  const mode=game.duplas?'duplas':game.mode;
  const options=eventOptions(mode,event,players.length);
  if(options.target!==game.target||options.event.rounds!==event.rounds||event.name!==options.event.name)return false;
  const keys=new Set(players.map(entryKey));
  if(!Array.isArray(event.results)||event.results.length>=event.rounds)return false;
  if(phase==='eventBreak'&&!event.results.length)return false;
  return event.results.every(row=>Array.isArray(row)&&new Set(row).size===keys.size&&
    row.length===keys.size&&row.every(k=>keys.has(k)));
}
