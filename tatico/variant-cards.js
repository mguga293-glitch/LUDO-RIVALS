// Os dois primeiros itens de cada baralho formam a mão inicial de todos.
export const variantDecks={
  king:['shield','invasion','armor','freeze','comet','swap'],
  survival:['shield','duel','heal','shelter','mirror','strike'],
  tycoon:['insurance','tax','investment'],
  tournament:['dash','reroll','boost','portal','extra']
};
export const specialCards=[
  {id:'armor',name:'Coroa Blindada',type:'Defesa',artwork:'coroa-blindada',target:'plot',
    text:'Escolha uma coroa sua. Até sua próxima vez, ninguém pode tomá-la por movimento ou invasão. O peão ainda pode ser capturado.'},
  {id:'invasion',name:'Invasão Real',type:'Duelo',artwork:'invasao-real',target:'plot',
    text:'Dispute uma coroa rival sem blindagem. Cada um rola o dado. Se vencer, a coroa é sua. Em empate, rolem de novo. Os peões ficam onde estão.'},
  {id:'heal',name:'Cura',type:'Defesa',artwork:'cura',target:'own',
    text:'Devolva uma vida a um peão seu que perdeu vida e ainda está em jogo, mesmo na base. Só entra no baralho com duas ou três vidas por peão.'},
  {id:'shelter',name:'Abrigo',type:'Defesa',artwork:'abrigo',
    text:'Proteja seus peões da próxima tempestade, mesmo que seja intensa. Só pode ter um abrigo ativo.'},
  {id:'investment',name:'Investimento',type:'Economia',artwork:'investimento',
    text:'No próximo pagamento de renda, dobre o rendimento da sua melhor propriedade. As construções também contam.'},
  {id:'insurance',name:'Seguro',type:'Economia',artwork:'seguro',
    text:'Fique livre do próximo aluguel que teria de pagar a outro jogador. O seguro vale até ser usado e não acumula.'},
  {id:'tax',name:'Imposto',type:'Economia',artwork:'imposto',
    text:'Receba uma moeda de cada adversário que tiver saldo. Se atingir a meta, você vence imediatamente.'},
  {id:'dash',name:'Arrancada',type:'Movimento',artwork:'arrancada',target:'own',
    text:'Avance exatamente três casas no anel antes de rolar. O avanço não captura peões, não dá carta e não entra na reta final.'},
  {id:'reroll',name:'Segunda Chance',type:'Sorte',artwork:'segunda-chance',
    text:'Ative antes de rolar. Ao ver o dado, escolha entre manter o resultado ou rolar outra vez. A segunda rolagem é definitiva.'}
];
export const hasVariantCards=g=>g?.variantDeckVersion===1&&Object.hasOwn(variantDecks,g.mode);
export function modeDeck(g){
  const ids=variantDecks[g.mode]??[];
  return g.mode==='survival'&&g.target===1?ids.filter(id=>id!=='heal'):ids;
}
export const variantText={
  duel:'Desafie um peão exposto a até seis casas em qualquer direção. O perdedor perde uma vida e volta à base se sobreviver. O vencedor avança cinco casas. Empates repetem o duelo.',
  boost:'Escolha um avanço de uma a seis casas no anel. Ao parar em uma Estrela, receba uma carta se houver espaço. O avanço não captura peões.',
  portal:'Avance até a próxima saída colorida, no máximo 13 casas à frente no anel. O salto não captura peões nem entra na reta final.',
  extra:'Role mais uma vez após as rolagens normais deste turno. O dado extra encerra a vez mesmo se sair seis.',
  swap:'Troque seu peão por um rival de 1 a 12 casas adiante. Ambos devem estar fora de casas seguras. A troca não captura nem muda o dono das coroas.'
};
export const handGuide='Todos começam com as mesmas duas cartas. Use uma antes da primeira rolagem de cada turno. A Estrela protege e dá uma carta ao pousar com o dado. A cada três rodadas completas, todos recebem mais uma. A mão comporta três cartas. Antes de rolar, você pode descartar para abrir espaço.';

export function dealOpening(g,p){
  p.hand=modeDeck(g).slice(0,2);
}
// Sorteio sem reposição. Ataques fortes e rolagens extras são menos frequentes.
export const weights={extra:5,strike:6,duel:7,comet:7,freeze:8,invasion:8,tax:7,boost:9,shield:12,insurance:12,shelter:11};
export function weighted(g,p,deck,rng){
 if(!g.tuned)return Math.floor(rng()*deck.length);
 const w=deck.map(id=>(weights[id]??10)*(p.hand.includes(id)?.25:1));
 let x=rng()*w.reduce((v,n)=>v+n,0);
 for(let i=0;i<w.length;i++)if((x-=w[i])<0)return i;
 return w.length-1;
}
export function awardCard(g,p,rng){
  if(!hasVariantCards(g)||p.hand.length>=3)return false;
  const pool=modeDeck(g).filter(id=>!p.hand.includes(id));
  if(!pool.length)return false;
  p.hand.push(pool[weighted(g,p,pool,rng)]);
  return true;
}
export function starReward(g,p,rng,log){
  if(!hasVariantCards(g))return;
  const received=awardCard(g,p,rng);
  log(g,p.name+(received?' recebeu uma carta da Estrela.':' parou na Estrela com a mão cheia.'),'cards');
  return received;
}
export function lockedCrown(g,tile){
  return g.players.some(q=>q.armored===tile&&g.plots[tile]===q.id);
}
export function canPlaySpecial(g,p,id){
  switch(id){
    case 'insurance':return !p.insured;
    case 'investment':return Object.values(g.plots).includes(p.id)&&!p.invested;
    case 'tax':return g.players.some(q=>q!==p&&!q.withdrawn&&q.points>0);
    case 'shelter':return !p.sheltered;
    default:return true;
  }
}

// As ações automáticas passam pela mesma validação que as de uma pessoa.
export function botCard(g,p,canUse,targets){
  const priority={
    king:['invasion','armor','freeze','swap','comet','shield'],
    survival:['heal','shelter','duel','strike','shield','mirror'],
    tournament:['dash','boost','portal','extra','reroll'],
    tycoon:['tax','investment','insurance']
  };
  for(const id of priority[g.mode]){
    if(!canUse(g,id))continue;
    if(id==='shelter'&&g.round<10&&p.hand.length<3)continue;
    const choices=targets(g,id);
    const action={type:'card',id};
    if(!choices.length)return action;
    if(id==='swap'){
      action.source={player:p.id,index:choices[0].index};
      action.target=targets(g,id,action.source).sort((a,b)=>b.steps-a.steps)[0];
    }else{
      const score=t=>{
        const owner=g.players.find(q=>q.id===t.player);
        if(id==='invasion'||id==='comet')return owner.points;
        if(id==='heal')return -owner.pawns[t.index].life;
        if(id==='duel')return -owner.pawns[t.index].life-(t.pawn.shield?5:0);
        return (t.pos??0)+(t.steps??t.maxSteps??0);
      };
      action.target=choices.sort((a,b)=>score(b)-score(a))[0];
      if(id==='boost')action.steps=action.target.maxSteps;
    }
    action.target={player:action.target.player,index:action.target.index};
    return action;
  }
  return null;
}
