import {rankRules} from './cosmetics.js';

export const rankTiers=[
  {id:'bronze',name:'Bronze',minimum:0},
  {id:'silver',name:'Prata',minimum:1100},
  {id:'gold',name:'Ouro',minimum:1250},
  {id:'platinum',name:'Platina',minimum:1450},
  {id:'diamond',name:'Diamante',minimum:1700},
  {id:'master',name:'Mestre',minimum:2000}
];

export function rankProgress(points){
  const nextIndex=rankTiers.findIndex(tier=>points<tier.minimum);
  const index=nextIndex===-1?rankTiers.length-1:Math.max(0,nextIndex-1);
  const tier=rankTiers[index];
  const next=rankTiers[index+1]??null;
  const start=Math.max(tier.minimum,rankRules.start);
  const percent=next?Math.max(0,Math.min(100,Math.round((points-start)*100/(next.minimum-start)))):100;
  return {tier,next,percent};
}

export function emblemPath(tier){
  return './assets/league-'+tier.id+'.webp?v=107';
}

// O cliente exibe o mesmo regulamento que o servidor aplica ao formar a mesa.
export const rankedModes=Object.freeze({
  classic:null, turbo:null, duplas:null, king:20, survival:2, tycoon:50, tournament:3
});
export const isRankMode=mode=>typeof mode==='string'&&Object.hasOwn(rankedModes,mode);
export function rankedPreset(mode){
  if(!isRankMode(mode))throw Error('Escolha um modo de ranqueada válido.');
  const target=rankedModes[mode];
  return {mode,board:'square',count:4,...(target===null?{}:{target})};
}
