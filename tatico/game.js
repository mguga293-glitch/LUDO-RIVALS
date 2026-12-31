import {pinIds} from './premios.js';
import {eventOptions,eventRows,recordFinish} from './events.js';
import {advanced,net,canStand,revolution,marketBot} from './challenges.js';
import {weighted,specialCards,variantText,hasVariantCards,modeDeck,lockedCrown,canPlaySpecial,starReward,botCard} from './variant-cards.js';
import {circuit,variantOf,variantTracks,initVariant,ordered,finishVariant,withdrawalOrder,variantActions,variantBot} from './variants.js';
export const COLORS = [
  { id:'blue', name:'Azul', hex:'#2798ee', light:'#6ed3ff', dark:'#185bad', ink:'#173f78', avatar:12 },
  { id:'red', name:'Vermelho', hex:'#f45b65', light:'#ff9a87', dark:'#bb374c', ink:'#812f49', avatar:13 },
  { id:'green', name:'Verde', hex:'#78cb55', light:'#b4ed78', dark:'#498e3c', ink:'#315d39', avatar:14 },
  { id:'yellow', name:'Amarelo', hex:'#ffc653', light:'#ffe996', dark:'#d9892b', ink:'#80552a', avatar:15 },
  { id:'purple', name:'Roxo', hex:'#ad76ed', light:'#d5b2ff', dark:'#7546b4', ink:'#573880', avatar:12 },
  { id:'orange', name:'Laranja', hex:'#fc8b47', light:'#ffbe80', dark:'#c75c2e', ink:'#7c3c2c', avatar:13 }
];
const colorOrders={
  2:['blue','green'],
  3:['blue','red','green'],
  4:['blue','red','green','yellow'],
  5:['blue','green','yellow','orange','red'],
  6:['blue','green','yellow','orange','red','purple']
};
export const colorsForCount=count=>(colorOrders[count]??[]).map(id=>COLORS.find(color=>color.id===id));

export const houseShieldRounds=3;
export const mirrorRounds=5;
export const CARDS = [
  {id:'freeze', name:'Congelamento', type:'Ataque', artwork:'congelamento', target:'enemy', text:'Imobilize um peão rival durante a próxima vez dele, incluindo as rolagens extras normais. Cada jogador pode ter um peão congelado por vez.'},
  {id:'portal', name:'Teletransporte', type:'Movimento', artwork:'teletransporte', target:'own', text:'Leve um peão até a próxima saída segura, a até 13 casas à frente no anel.'},
  {id:'boost', name:'Velocidade Máxima', type:'Movimento', artwork:'velocidade-maxima', target:'own', text:'Avance de 1 a 6 casas com um peão no anel. Ao pousar numa casa especial, ative o efeito dela.'},
  {id:'duel', name:'Duelo Mortal', type:'Duelo', artwork:'duelo-mortal', target:'enemy', text:'Desafie um rival a até 6 casas em qualquer direção. Quem perder volta à base. Quem vencer avança até 5 casas no anel.'},
  {id:'strike', name:'Caçador Implacável', type:'Ataque', artwork:'cacador-implacavel', target:'enemy', text:'Acerte um rival de 1 a 6 casas à frente. Ele recua até 6 casas e o peão que atacou avança até 2.'},
  {id:'shield', name:'Escudo de Proteção', type:'Defesa', artwork:'escudo-de-protecao', target:'own', text:'Bloqueie a primeira captura ou ataque de carta contra o peão até o início do segundo turno seguinte dele.'},
  {id:'fortune', name:'Sorte ou Azar', type:'Sorte', artwork:'sorte-ou-azar', target:'own', text:'Role um dado especial. Com 1 ou 2, recue até 3 casas. Com 3 ou 4, avance até 2. Com 5 ou 6, avance até 4.'},
  {id:'extra', name:'Jogada Extra', type:'Sorte', artwork:'jogada-extra', text:'Ganhe uma rolagem no fim do turno, após os bônus normais. Essa rolagem encerra a sua vez.'},
  {id:'swap', name:'Troca de Posição', type:'Estratégia', artwork:'troca-de-posicao', target:'pair', text:'Troque um peão seu com um rival de 1 a 12 casas à frente. Os dois ficam no anel.'},
  {id:'mirror', name:'Espelho Mágico', type:'Defesa', artwork:'espelho-magico', target:'own', text:'Proteja o peão pelas próximas '+mirrorRounds+' rodadas completas. Ao refletir um ataque de carta, o Espelho se consome e o peão mais avançado do atacante no anel recua até 2 casas.'},
  {id:'comet', name:'Ordem Real', type:'Estratégia', artwork:'ordem-real', target:'player', text:'Escolha um rival. Na próxima rolagem, ele deverá mover o peão menos avançado entre os que puderem jogar.'},
  {id:'reservePawn', name:'Peão Extra', type:'Movimento', artwork:'peao-extra', target:'auto', text:'Coloque o primeiro peão da base na saída livre de rivais. Com todos fora da base, avance até 2 casas com o menos avançado disponível no anel.'}
];
// Cartas que ainda podem estar na mão ou no sorteio de uma partida salva.
const retiredCards = [
  {id:'treasure', name:'Tesouro', type:'Sorte', artwork:'tesouro', image:8, tone:'yellow', text:'Compre até duas cartas. A mão comporta três cartas.'}
];
export const CARD = Object.fromEntries([...CARDS,...specialCards,...retiredCards].map(c => [c.id,c]));
const previousCardRules={
  freeze:{text:'Impeça um peão rival de se mover no próximo turno dele.'},
  portal:{text:'Avance um peão 5 casas no anel.'},
  boost:{target:null,text:'Some 2 pontos à próxima rolagem deste turno.'},
  duel:{text:'Desafie um rival. O peão que perder volta para a base.'},
  strike:{text:'Envie um peão rival exposto para a base.'},
  shield:{text:'Proteja um peão contra a próxima investida.'},
  fortune:{target:null,text:'A próxima rolagem recebe +2 ou −1 ponto, com chances iguais e mínimo de 1.'},
  extra:{text:'Ganhe uma jogada extra ao fim desta jogada.'},
  swap:{text:'Troque de posição com um peão rival no anel.'},
  mirror:{text:'Reflita a próxima investida contra quem atacou.'},
  comet:{target:'own',type:'Movimento',text:'Avance um peão 3 casas no anel.'},
  reservePawn:{target:'own',text:'Coloque um dos seus quatro peões da base na saída da sua cor.'}
};
export const currentRulesVersion=3;
export const referenceRules=game=>game?.rulesVersion===currentRulesVersion;
export function cardInfo(id,game){
  if(game&&!referenceRules(game))return {...CARD[id],...previousCardRules[id]};
  if(hasVariantCards(game)&&variantText[id])return {...CARD[id],text:variantText[id]};
  return CARD[id];
}
export const starterCards=['boost','shield','portal'];
const illustratedDeck=CARDS.map(card=>card.id);
const previousDeck=['boost','shield','mirror','freeze','portal','duel','swap','reroll','treasure','strike','comet','extra'];
const deckFor=game=>game.deckVersion===2?illustratedDeck:previousDeck;
export const REACTIONS = {star:'Boa jogada!', dice:'Que sorte!', shield:'Bem defendido!', duel:'Que duelo!'};
// Cada recorte usa as coordenadas da prancha original de 1536 × 1024.
export const EMOJI_GROUPS = [
  {id:'faces',items:[
    ['smile','Sorriso',[23,178,288,296]],
    ['laugh','Risada',[319,179,290,295]],
    ['wink','Piscadinha',[613,179,288,294]],
    ['starstruck','Olhos de estrela',[909,179,295,295]],
    ['surprise','Surpresa',[1213,178,296,296]],
    ['cry','Choro',[17,557,294,304]],
    ['angry','Bravo',[315,555,295,305]],
    ['thinking','Pensativo',[613,556,290,316]],
    ['relief','Alívio',[909,558,294,302]],
    ['cool','De óculos',[1212,556,301,306]]
  ]},
  {id:'reactions',items:[
    ['clap','Palmas',[35,178,268,288]],
    ['thumbs','Positivo',[329,184,262,266]],
    ['thumbsDown','Negativo',[625,226,244,226]],
    ['wave','Aceno',[894,202,264,246]],
    ['fistBump','Toque de punhos',[1165,203,349,231]],
    ['heart','Coração',[25,595,303,272]],
    ['party','Festa',[345,551,267,317]],
    ['fire','Fogo',[622,552,265,319]],
    ['strength','Força',[901,572,278,279]],
    ['luck','Boa sorte',[1208,571,300,302]]
  ]},
  {id:'match',items:[
    ['play','Bora jogar',[17,156,287,302]],
    ['six','Tirei seis',[326,145,259,303]],
    ['star','Casa Estrela',[597,153,299,289]],
    ['turbo','Turbo',[896,165,321,293]],
    ['shield','Protegido',[1242,148,264,309]],
    ['duel','Duelo',[28,573,258,296]],
    ['almost','Quase',[287,571,338,307]],
    ['returnBase','Voltei à base',[629,561,251,327]],
    ['royal','Peão Real',[911,522,265,365]],
    ['victory','Vitória',[1199,546,329,340]]
  ]},
  {id:'love',items:[
    ['bouquet','Buquê de rosas',[21,129,313,326]],
    ['loveEyes','Apaixonado',[341,124,239,333]],
    ['kiss','Beijo',[613,136,288,323]],
    ['hug','Abraço',[908,129,310,329]],
    ['shy','Tímido',[1270,150,245,305]],
    ['gift','Presente',[6,554,306,327]],
    ['handHeart','Coração com as mãos',[314,561,242,322]],
    ['coupleDance','Dança a dois',[560,533,353,356]],
    ['daydream','Sonhando acordado',[938,529,266,357],'0 0,100% 0,100% 31%,94% 31%,94% 100%,0 100%'],
    ['cupid','Cupido',[1192,522,340,363],'4% 0,100% 0,100% 100%,0 100%,0 33%,4% 33%']
  ]},
  {id:'feelings',items:[
    ['pawnLaugh','Rindo muito',[51,144,248,327]],
    ['startled','Assustado',[329,124,257,333]],
    ['pawnCry','Chorando',[654,156,204,316]],
    ['grumpy','Emburrado',[941,122,260,351]],
    ['facepalm','Que vergonha',[1240,140,245,333]],
    ['sleepy','Com sono',[13,546,302,337]],
    ['confused','Confuso',[313,534,277,347]],
    ['suspicious','Desconfiado',[626,567,252,316]],
    ['pawnRelief','Ufa',[925,535,279,347]],
    ['bored','Entediado',[1257,567,213,317]]
  ]},
  {id:'actions',items:[
    ['chef','Confeiteiro',[21,109,297,349]],
    ['photo','Fotografando',[317,155,266,303]],
    ['guitar','Tocando violão',[609,151,271,307]],
    ['cheer','Torcendo',[905,131,311,328],'0 0,100% 0,100% 25%,97% 25%,97% 100%,0 100%'],
    ['magician','Mágico',[1208,135,310,324],'4% 0,100% 0,100% 100%,0 100%,0 22%,4% 22%'],
    ['coffee','Tomando café',[23,553,247,329]],
    ['explorer','Explorador',[287,535,275,346]],
    ['painter','Pintando',[578,534,283,346]],
    ['gardener','Jardineiro',[862,551,320,332]],
    ['rocket','De foguete',[1197,520,318,366]]
  ]}
];
export const EMOJIS=Object.fromEntries(EMOJI_GROUPS.flatMap(({id:group,items})=>
  items.map(([id,name,region,clip])=>[id,{name,group,region,clip}])
));
EMOJIS.ghostCheer={group:'ghost',name:'Torcida fantasma'};
EMOJIS.ghostBoo={group:'ghost',name:'Buuu!'};
for(const icon of pinIds)EMOJIS['emo-'+icon]={group:'medal',icon,name:'Emblema · '+icon};
export const boardEmojiLifetime=6000;

const squareRoute = [
  [1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],
  [8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],
  [13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14],
  [6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]
];
const squareHome = [
  [[0,7],[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],
  [[7,0],[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],
  [[14,7],[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]],
  [[7,14],[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]]
];
const squareBase = [[2.5,2.5],[11.5,2.5],[11.5,11.5],[2.5,11.5]];
export const squareInset=.0425;
const gridPoint = coords => coords.map(value=>squareInset+(value+.5)*(1-2*squareInset)/15);
const offsets = [[-.92,-.92],[.92,-.92],[-.92,.92],[.92,.92]];
const squareGeometry=(grid,laneGrid,bases,start,safe,special,toPoint=gridPoint)=>({
  route:grid.map(toPoint), grid, lanes:laneGrid.map(lane=>lane.map(toPoint)), laneGrid, bases,
  start,safe,special,colorSockets:{red:0,green:1,yellow:2,blue:3}
});
const legacyBases=squareBase.map(([bx,by])=>offsets.map(([x,y])=>gridPoint([bx+x,by+y])));
const legacySquare=squareGeometry(squareRoute,squareHome,legacyBases,[0,13,26,39],
  [0,8,13,21,26,34,39,47],{4:'card',17:'event',30:'duel',43:'card'});

// Somente coordenadas visuais. Tamanhos em pixels da arte a 1254 × 1254.
export const squareArtwork={size:1254,edge:76,center:[627,627]};
const normalizeArtwork=coords=>coords.map(value=>value/squareArtwork.size);
const artworkPoint=cell=>normalizeArtwork(cell.map((n,i)=>squareArtwork.center[i]+(n-7)*squareArtwork.edge));
const artworkBases=[[971,290],[971,960],[284,960],[284,290]].map(([x,y])=>
  [[-70,-70],[70,-70],[-70,70],[70,70]].map(([dx,dy])=>normalizeArtwork([x+dx,y+dy])));
const redEntry=squareRoute.findIndex(([col,row])=>col===13&&row===6);
const referenceRoute=squareRoute.map((_,i)=>squareRoute[(redEntry+squareRoute.length-i)%squareRoute.length]);
const referenceMarks={
  card:[[6,5],[9,6],[8,9],[5,8]],
  event:[[6,3],[11,6],[8,11],[3,8]],
  duel:[[8,0],[14,8],[6,14],[0,6]],
  safe:[[8,3],[11,8],[6,11],[3,6]]
};
const referenceStarts=[0,39,26,13];
const referenceIndex=([x,y])=>referenceRoute.findIndex(([col,row])=>col===x&&row===y);
const referenceSpecial=Object.fromEntries(['card','event','duel'].flatMap(role=>
  referenceMarks[role].map(cell=>[referenceIndex(cell),role])));
const square=squareGeometry(referenceRoute,[2,3,0,1].map(i=>squareHome[i]),artworkBases,
  referenceStarts,[...referenceStarts,...referenceMarks.safe.map(referenceIndex)],referenceSpecial,artworkPoint);

const point = (a, radius) => [.5+Math.cos(a)*radius,.5+Math.sin(a)*radius];
const hexPoint = (s,r) => point((s*60+120)*Math.PI/180,r);
const hexRoute = Array.from({length:54},(_,i) => {
  const side=Math.floor(i/9), f=(i%9)/9;
  const a=hexPoint(side,.438), b=hexPoint(side+1,.438);
  return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
});
const hex = {
  route:hexRoute, lanes:Array.from({length:6},(_,s) => Array.from({length:7},(_,i) => hexPoint(s,.382-i*.052))),
  bases:Array.from({length:6},(_,s) => {
    const a=(s*60+120)*Math.PI/180;
    const [x,y]=point(a+.355,.289);
    return offsets.map(([dx,dy]) => [x+dx*.029,y+dy*.029]);
  }),
  vertices:Array.from({length:6},(_,s)=>hexPoint(s,.496)),
  start:[0,9,18,27,36,45],safe:[0,5,9,14,18,23,27,32,36,41,45,50],
  special:{3:'card',12:'event',21:'duel',30:'card',39:'event',48:'duel'},
  colorSockets:{blue:0,red:1,green:2,yellow:3,purple:4,orange:5}
};
const blueEntry=square.start[square.colorSockets.blue];
const classicStars=[8,21,34,47];
const fromBlue=index=>(index+square.route.length-blueEntry)%square.route.length;
const classicBoard={
  ...square,
  route:[...square.route.slice(blueEntry),...square.route.slice(0,blueEntry)],
  grid:[...square.grid.slice(blueEntry),...square.grid.slice(0,blueEntry)],
  start:square.start.map(fromBlue),
  lanes:square.lanes.map(lane=>[
    ...lane.slice(1),lane.at(-1).map((coordinate,axis)=>(coordinate+artworkPoint([7,7])[axis])/2)
  ]),
  laneEntry:51,
  safe:classicStars,
  special:Object.fromEntries([
    ...Object.entries(square.special).map(([tile,role])=>[fromBlue(Number(tile)),role==='event'?'speed':role]),
    ...square.safe.filter(tile=>!square.start.includes(tile)).map(tile=>[fromBlue(tile),'shield'])
  ])
};
const starStarts=[0,13,26,39,52,65];
const starPath=Array.from({length:78},(_,tile)=>{
  const side=Math.floor(tile/13), progress=(tile%13)/13;
  const a=progress<.5?hexPoint(side,.442):hexPoint(side+.5,.345);
  const b=progress<.5?hexPoint(side+.5,.345):hexPoint(side+1,.442);
  const along=progress<.5?progress*2:(progress-.5)*2;
  return a.map((coordinate,axis)=>coordinate+(b[axis]-coordinate)*along);
});
const starBoard={
  ...hex,
  route:starPath,
  laneEntry:77,
  outline:Array.from({length:12},(_,i)=>hexPoint(i/2,i%2?.392:.496)),
  start:starStarts,
  safe:starStarts.map(tile=>tile+8),
  special:Object.fromEntries(Object.entries({
    card:[4,17,30,43,56,69],
    speed:[6,19,32,45,58,71],
    shield:[9,22,35,47,61,74],
    duel:[12,25,38,51,64,77]
  }).flatMap(([role,tiles])=>tiles.map(tile=>[tile,role]))),
  colorSockets:Object.fromEntries(colorOrders[6].map((color,index)=>[color,index]))
};

export const hexArtwork={size:1254,edge:68,center:[627,623],radius:553,
  angles:[0,59,121,180,239,301].map(deg=>deg*Math.PI/180)};
const hexArms=hexArtwork.angles;
// Centros das quatro cavidades em cada base da referência.
const starBases=[[244,411],[627,194],[1010,411],[1006,844],[627,1054],[248,844]].map(([cx,cy],i)=>{
  const a=(i-1)*Math.PI/3;
  return [[-44,-44],[44,-44],[-44,44],[44,44]].map(([x,y])=>[
    (cx+x*Math.cos(a)-y*Math.sin(a))/hexArtwork.size,
    (cy+x*Math.sin(a)+y*Math.cos(a))/hexArtwork.size
  ]);
});
function armPoint(angle,row,column){
  const {center,edge,radius,size}=hexArtwork;
  const x=column*edge-radius,y=-row*edge;
  return [(center[0]+x*Math.cos(angle)-y*Math.sin(angle))/size,
          (center[1]+x*Math.sin(angle)+y*Math.cos(angle))/size];
}
const illustratedRoute=hexArms.flatMap((arm,index)=>{
  const next=hexArms[(index+1)%hexArms.length];
  return [
    ...[1,2,3,4,5].map(column=>armPoint(arm,1,column)),
    ...[5,4,3,2,1,0].map(column=>armPoint(next,-1,column)),
    armPoint(next,0,0),armPoint(next,1,0)
  ];
});

const illustratedStar={
  ...starBoard,
  route:illustratedRoute,
  bases:starBases,
  lanes:hexArms.map(arm=>[1,2,3,4,5,6,6.7].map(column=>armPoint(arm,0,column))),
  special:Object.fromEntries(starStarts.flatMap(start=>[
    [start+4,'card'],[start+6,'speed'],[start+9,'shield'],[start+12,'duel']
  ])),
  safe:[]
};
// No tabuleiro ilustrado, Turbo e Duplas usam os mesmos deslocamentos
// em todos os braços. A lista antiga pertence apenas à rota anterior.
const referenceStar={
  ...illustratedStar,
  safe:starBoard.safe
};
export const currentBoardLayout='illustrated';
export const boardFor = (board,layout='reference')=>board==='hex'?hex:layout==='legacy'?legacySquare:square;
// As partidas anteriores já têm posições e casas especiais gravadas na geometria antiga.
export const followsRegulation=game=>game.rulesVersion===2||referenceRules(game);
// Mesas já em andamento mantêm sua rota até a partida terminar.
const competitionBoards=Object.fromEntries(Object.entries({square:classicBoard,hex:referenceStar}).map(([key,b])=>
  [key,{...b,special:{},safe:b.start.map(start=>start+variantTracks[key].star).sort((a,b)=>a-b)}]
));
export function geometryFor(game){
  if(game.trackVersion===2&&variantOf(game))return competitionBoards[game.board];
  if(!followsRegulation(game))return boardFor(game.board,game.layout??'legacy');
  if(game.board==='square')return classicBoard;
  return game.layout===currentBoardLayout?(referenceRules(game)?referenceStar:illustratedStar):starBoard;
}
const laneEntry=board=>board.laneEntry??board.route.length-2;
export const maxProgress = game => {
  const board=geometryFor(game);
  return laneEntry(board)+board.lanes[0].length-1;
};
export function tileRole(game,tile){
  const board=geometryFor(game);
  if(board.start.includes(tile))return 'start';
  if(game.mode==='classic'||variantOf(game)){
    return followsRegulation(game)&&(referenceRules(game)||game.layout!==currentBoardLayout)&&board.safe.includes(tile)?'safe-star':null;
  }
  return board.special[tile]??(!followsRegulation(game)&&board.safe.includes(tile)?'safe':null);
}
const seat=g=>g.players[g.turn];
export const partner=(g,p)=>g.duplas&&g.players.find(q=>q.team===p.team&&q.id!==p.id);
export const current=g=>g.shared||g.helping?partner(g,seat(g)):seat(g);
export const signals=['Me protege!','Preciso de uma carta!','Vou atacar!'];
export function pairChoices(g,type){
  const me=seat(g),ally=partner(g,me);
  if(!advanced(g)||!ally||g.shared||g.helping||g.winner||finished(g,ally.id))return [];
  if(type!=='cover'||g.phase!=='roll'||g.rolled||g.cardUsed||me.sacrificed)return [];
  const choices=[],goal=maxProgress(g);
  me.pawns.forEach((x,i)=>ally.pawns.forEach((y,j)=>{
    if(x.pos<0||y.pos<0||x.pos>=goal||y.pos>=goal||x.frozen||y.frozen)return;
    if(globalPosition(g,me,x)!==null&&globalPosition(g,ally,y)!==null)choices.push({type,index:i,other:j,steps:0});
  }));
  return choices;
}
function teamPrize(g,p,label){
  if(p.hand.length<handLimit(g)){
    const deck=deckFor(g);
    p.hand.push(deck[weighted(g,p,deck,actionRandom.get(g)??Math.random)]);
    log(g,label+' · '+p.name+' ganhou uma carta.','cards');
  }else{
    p.comboBonus=true;
    log(g,label+' · Rolagem extra para '+p.name+'.','dice');
  }
}
export function cooperation(g){
  const p=seat(g),q=partner(g,p);
  if(!q||g.shared||g.helping||g.winner||finished(g,q.id))return {};
  const before=g.phase==='roll'&&!g.rolled&&!g.cardUsed;
  return {
    cover:pairChoices(g,'cover').length>0,
    gift:before&&p.hand.length>0&&q.hand.length<handLimit(g),
    share:g.phase==='move'&&!g.orderRoll&&g.round>=(p.shareAt||1)&&movable(g,q).length>0
  };
}
function teamAction(g,a){
  const p=seat(g),q=partner(g,p),opts=cooperation(g);
  if(!q||actorFor(g)!==p)throw Error('Aguarde seu turno.');
  if(a.type==='signal'&&['roll','move'].includes(g.phase)&&!g.signaled&&Number.isInteger(a.index)&&signals[a.index]){
    g.signaled=true;
    q.note={from:p.name,text:signals[a.index],serial:g.serial,round:g.round};
    return;
  }
  if(a.type==='cover'&&opts.cover){
    const choice=pairChoices(g,'cover').find(c=>c.index===a.index&&c.other===a.other&&c.steps===a.steps);
    if(!choice)throw Error('Escolha dois peões disponíveis.');
    p.cover={index:a.index,other:a.other};g.cardUsed=true;
    log(g,p.name+' protege o peão '+(a.other+1)+' de '+q.name+'.','shield');
    return;
  }
  if(a.type==='share'&&opts.share){
    p.shareAt=g.round+3;
    g.shared=true;
    log(g,p.name+' passou o dado para '+q.name+'.','dice');
    return;
  }
  if(a.type==='gift'&&opts.gift&&Number.isInteger(a.index)&&a.index>=0&&a.index<p.hand.length){
    q.hand.push(p.hand.splice(a.index,1)[0]);
    log(g,p.name+' presenteou '+q.name+' com uma carta.','cards');
  }else throw Error('Ação indisponível.');
  g.cardUsed=true;
}
export const getColor = id => COLORS.find(color => color.id===id);
export const rollDie = (rng=Math.random) => Math.floor(rng()*6)+1;
const pick = (values,rng) => values[Math.floor(rng()*values.length)];
const finished=(game,id)=>game.placements?.includes(id)??false;
const enemy = (game,p) => game.players.filter(other => other.id!==p.id&&!other.withdrawn&&(!game.duplas||other.team!==p.team)&&!finished(game,other.id));
const pawnAt = (player,index) => player?.pawns[Number.isInteger(index) ? index : -1];

export function createGame({players,mode='turbo',event,target,tuned=false,board='square',rulesVersion=currentRulesVersion,legacyMagnata=false},rng=Math.random) {
  if (!Array.isArray(players) || players.length<2 || players.length>6) throw Error('Escolha de 2 a 6 jogadores.');
  const series=event?eventOptions(mode,event,players.length):null;
  if(series)target=series.target;
  const duplas=mode==='duplas';
  if(duplas){
    if(![4,6].includes(players.length)||rulesVersion!==currentRulesVersion)throw Error('Duplas exige 4 ou 6 jogadores e regras atuais.');
    mode='turbo';
  }
  if ((!['classic','turbo'].includes(mode)&&!variantOf({mode})) || !['square','hex'].includes(board)) throw Error('Modo ou tabuleiro inválido.');
  const regulated=followsRegulation({rulesVersion});
  if(regulated)board=players.length>4?'hex':'square';
  const layout=regulated?currentBoardLayout:'reference';
  const geometry=geometryFor({board,layout,rulesVersion});
  if (new Set(players.map(p=>p.id)).size!==players.length || new Set(players.map(p=>p.color)).size!==players.length) throw Error('Cada jogador precisa de uma cor diferente.');
  if (players.some(p => !Object.hasOwn(geometry.colorSockets,p.color))) throw Error('Escolha cores disponíveis para este tabuleiro.');
  if(regulated){
    const order=colorOrders[players.length];
    if(players.some(p=>!order.includes(p.color)))throw Error('Escolha as cores desse número de jogadores.');
    players=[...players].sort((a,b)=>order.indexOf(a.color)-order.indexOf(b.color));
  }
  const game={mode,board,layout,rulesVersion,turn:0,round:1,serial:0,phase:'roll',die:null,raw:null,winner:null,history:[],duel:null,extra:false,boost:0,cardUsed:false,players:[]};
  if(referenceRules(game)){
    const simple=mode==='tycoon'&&!legacyMagnata;
    if(simple&&players.length!==4)throw Error('Magnata exige 4 jogadores.');
    game.edition=simple?112:111;
  }
  if(regulated)Object.assign(game,{placements:[],rolled:false,draw:null,secondChance:false,lastRoll:null});
  if(regulated&&mode==='turbo')game.deckVersion=2;
  if(tuned&&referenceRules(game)&&!event){game.tuned=true;game.turn=Math.floor(rng()*players.length);}
  game.players=players.map(p=>({
    id:p.id, name:p.name, color:p.color, bot:!!p.bot, socket:geometry.colorSockets[p.color],
    pawns:Array.from({length:4},(_,i)=>({pos:!regulated && mode==='turbo' && i===0 ? 0 : -1, shield:'', frozen:false})),
    ...(regulated?{turns:0,misses:0}:{}),
    hand:mode==='turbo'&&!referenceRules(game) ? [...starterCards] : [],
    captures:0
  }));
  if(duplas){
    game.duplas=true;
    game.players.forEach((p,i)=>{p.team=1+i%(players.length/2);});
  }
  if(variantOf(game))initVariant(game,target,geometry,referenceRules(game));
  if(series)game.event={...series.event,results:[]};
  log(game,'A partida começou. '+current(game).name+' joga primeiro.','star');
  return game;
}

export function globalPosition(game, player, pawn) {
  const board=geometryFor(game);
  return pawn.pos>=0 && (circuit(game)||pawn.pos<laneEntry(board)) ? (board.start[player.socket]+pawn.pos)%board.route.length : null;
}

export function positionOf(game,player,index,pos=player.pawns[index].pos) {
  const board=geometryFor(game);
  if(pos<0) return board.bases[player.socket][index];
  const tile=globalPosition(game,player,{pos});
  return tile===null ? board.lanes[player.socket][pos-laneEntry(board)] : board.route[tile];
}

const isSafe = (game,tile)=>{
  if(tile===null)return true;
  const role=tileRole(game,tile);
  return role==='start'||role==='safe'||role==='safe-star';
};
export function fortress(game,owner,pawn){
  if(!game.duplas)return false;
  const tile=globalPosition(game,owner,pawn);
  return tile!==null&&partner(game,owner).pawns.some(x=>globalPosition(game,partner(game,owner),x)===tile);
}
export const houseShielded=(player,pawn)=>(pawn.houseShieldUntil??0)>(player.turns??0);
const asPawn = (player,index) => ({player:player.id,index});
const isActive = (game,pawn) => pawn && pawn.pos>=0 && pawn.pos<maxProgress(game);
const exposedPawn=(game,p,pawn)=>!isSafe(game,globalPosition(game,p,pawn));
const duelSource=(game,p,pawn)=>followsRegulation(game)?exposedPawn(game,p,pawn):globalPosition(game,p,pawn)!==null;
const log = (game,text,icon='dice') => {
  game.history.push({text,icon,id:game.serial+':'+game.history.length});
  if(game.history.length>18) game.history.shift();
};
export function movable(game,player=current(game)){
  if(game.phase!=='move')return [];
  let legal;
  if(variantOf(game)){
    const deployed=player.pawns.some(x=>x.pos>=0);
    legal=player.pawns.flatMap((x,i)=>{
      if(x.life===0||x.frozen)return [];
      if(x.pos<0)return !deployed||(game.raw===6&&!game.boosted)?[i]:[];
      return circuit(game)||x.pos+game.die<=maxProgress(game)?[i]:[];
    });
  }else legal=player.pawns.flatMap((p,i)=>!p.frozen&&(p.pos<0?game.raw===6:p.pos+game.die<=maxProgress(game))?[i]:[]);
  if(!game.orderRoll||legal.length<2)return legal;
  const last=Math.min(...legal.map(index=>player.pawns[index].pos));
  return legal.filter(index=>player.pawns[index].pos===last);
}

function referenceCardTargets(game,id,source){
  const p=current(game), board=geometryFor(game), length=board.route.length;
  const last=circuit(game)?Infinity:laneEntry(board)-1;
  const own=p.pawns.flatMap((pawn,index)=>globalPosition(game,p,pawn)===null?[]:[{
    ...asPawn(p,index),pos:pawn.pos,tile:globalPosition(game,p,pawn),pawn
  }]);
  const moves=own.filter(t=>!t.pawn.frozen);
  const rivals=enemy(game,p);
  const exposed=rivals.flatMap(rival=>rival.pawns.flatMap((pawn,index)=>exposedPawn(game,rival,pawn)?[{
    ...asPawn(rival,index),pos:pawn.pos,tile:globalPosition(game,rival,pawn),pawn
  }]:[]));
  const gap=(from,to)=>(to-from+length)%length;
  switch(id){
    case 'invasion': case 'armor':
      return Object.entries(game.plots??{}).flatMap(([key,owner])=>{
        const index=Number(key);
        const valid=owner!==null&&(id==='armor'?owner===p.id:owner!==p.id);
        return valid&&!lockedCrown(game,index)?[{player:owner,index}]:[];
      });
    case 'heal':
      return p.pawns.flatMap((x,i)=>x.life>0&&x.life<game.target?[asPawn(p,i)]:[]);
    case 'dash':
      return moves.filter(t=>t.pos+3<=last);
    case 'shield': case 'mirror':
      return game.players.flatMap(owner=>{
        if(owner!==p&&(!game.duplas||owner.team!==p.team))return [];
        return owner.pawns.flatMap((pawn,index)=>{
          const tile=globalPosition(game,owner,pawn);
          return tile===null||pawn.shield||houseShielded(owner,pawn)?[]:
            [{...asPawn(owner,index),pos:pawn.pos,tile,pawn}];
        });
      });
    case 'strike': case 'duel':
      return exposed.flatMap(t=>{
        if(id==='strike'&&t.pos===0)return [];
        const distance=from=>{
          const forward=gap(from.tile,t.tile);
          return id==='duel'?Math.min(forward,length-forward):forward;
        };
        const attacker=moves.filter(from=>distance(from)>=1&&distance(from)<=6).sort((a,b)=>distance(a)-distance(b))[0];
        return attacker?[{...t,source:attacker.index,steps:Math.min(2,last-attacker.pos),retreat:Math.min(6,t.pos)}]:[];
      });
    case 'boost':
      return moves.filter(t=>t.pos<last).map(t=>({...t,maxSteps:Math.min(6,last-t.pos)}));
    case 'portal':
      return moves.flatMap(t=>{
        for(let steps=1;steps<=13&&t.pos+steps<=last;steps++){
          const next=(t.tile+steps)%length;
          if(game.mode==='tournament'?board.start.includes(next):isSafe(game,next))return [{...t,steps}];
        }
        return [];
      });
    case 'reservePawn': {
      const base=p.pawns.findIndex(pawn=>pawn.pos===-1);
      if(base>=0){
        const exit=board.start[p.socket];
        return rivals.some(rival=>rival.pawns.some(pawn=>globalPosition(game,rival,pawn)===exit))?[]:[asPawn(p,base)];
      }
      const first=[...moves].sort((a,b)=>a.pos-b.pos)[0];
      return first&&first.pos<last?[{...first,steps:Math.min(2,last-first.pos)}]:[];
    }
    case 'comet':
      return rivals.filter(rival=>!rival.royalOrder&&rival.pawns.filter(pawn=>circuit(game)||pawn.pos!==maxProgress(game)).length>=2)
        .map(rival=>({player:rival.id}));
    case 'swap': {
      const pairs=from=>isSafe(game,from.tile)?[]:exposed.flatMap(t=>{
        const steps=gap(from.tile,t.tile);
        return !t.pawn.frozen&&steps>=1&&steps<=12&&from.pos+steps<=last&&t.pos-steps>=0?[{...t,steps}]:[];
      });
      if(!source)return moves.filter(from=>pairs(from).length);
      const from=moves.find(from=>targetMatches([from],source));
      return from?pairs(from):[];
    }
    case 'fortune': return moves;
    case 'freeze':
      return exposed.filter(t=>!rivals.find(rival=>rival.id===t.player).pawns.some(pawn=>pawn.frozen));
    default: return [];
  }
}

export function targetsFor(game,id,source) {
  if(!CARD[id] || !game.players.length || (variantOf(game)&&(!hasVariantCards(game)||!modeDeck(game).includes(id)))) return [];
  if(referenceRules(game))return referenceCardTargets(game,id,source);
  const p=current(game);
  const own=p.pawns.flatMap((pawn,index)=>isActive(game,pawn) && !pawn.frozen ? [asPawn(p,index)] : []);
  const exposed=enemy(game,p).flatMap(other=>other.pawns.flatMap((pawn,index)=>(
    exposedPawn(game,other,pawn)&&!(id==='freeze'&&pawn.frozen)?[asPawn(other,index)]:[]
  )));
  switch(id){
    case 'freeze': case 'strike': return exposed;
    case 'duel': case 'swap': {
      if(id==='duel' && !own.some(t=>duelSource(game,p,p.pawns[t.index]))) return [];
      if(id==='duel') return exposed;
      const board=geometryFor(game);
      const length=board.route.length;
      const relative=(player,tile)=>(tile-board.start[player.socket]+length)%length;
      const validPair=(from,to)=>{
        const rival=game.players.find(q=>q.id===to.player);
        const ownTile=globalPosition(game,p,p.pawns[from.index]);
        const otherTile=globalPosition(game,rival,rival.pawns[to.index]);
        return !isSafe(game,ownTile) && relative(p,otherTile)<laneEntry(board) && relative(rival,ownTile)<laneEntry(board);
      };
      if(source){
        const validSource=own.find(from=>from.player===source.player && from.index===source.index);
        return validSource ? exposed.filter(to=>validPair(validSource,to)) : [];
      }
      return own.filter(from=>exposed.some(to=>validPair(from,to)));
    }
    case 'shield': case 'mirror': return own.filter(t=>!p.pawns[t.index].shield);
    case 'reservePawn': return p.pawns.flatMap((pawn,index)=>pawn.pos<0&&!pawn.frozen?[asPawn(p,index)]:[]);
    case 'portal': case 'comet': {
      const limit=followsRegulation(game)?laneEntry(geometryFor(game))-1:maxProgress(game);
      return own.filter(t=>p.pawns[t.index].pos+(id==='portal'?5:3)<=limit);
    }
    default: return [];
  }
}

export function canCard(game,id,source) {
  if(hasVariantCards(game)){
    const p=current(game);
    return game.phase==='roll'&&!game.cardUsed&&!game.rolled&&!game.repeat&&!game.bonusRoll&&
      modeDeck(game).includes(id)&&p.hand.includes(id)&&canPlaySpecial(game,p,id)&&
      (!CARD[id].target||targetsFor(game,id,source).length>0);
  }
  if(game.helping||game.mode!=='turbo' || game.cardUsed || !['roll','move'].includes(game.phase) ||
    !current(game).hand?.includes(id) || !deckFor(game).includes(id)) return false;
  if(followsRegulation(game)){
    return game.phase==='roll'&&!game.rolled&&
      (id==='treasure'?current(game).hand.length<handLimit(game):(!cardInfo(id,game).target||targetsFor(game,id,source).length>0));
  }
  if(id==='boost') return game.phase==='roll';
  if(id==='reroll') return game.phase==='move';
  if(id==='treasure') return current(game).hand.length<5;
  return !cardInfo(id,game).target || targetsFor(game,id,source).length>0;
}
export const handLimit=game=>followsRegulation(game)?3:5;
export const canDiscard=(game,id)=>!game.helping&&followsRegulation(game)&&(game.mode==='turbo'||hasVariantCards(game))&&
  game.phase==='roll'&&(referenceRules(game)||!game.rolled)&&current(game).hand.includes(id);

function draw(game,player,count,rng) {
  const deck=deckFor(game);
  for(let i=0;i<count && player.hand.length<handLimit(game);i++) player.hand.push(pick(deck,rng));
}

// Cada ação publica somente os movimentos e efeitos visíveis no tabuleiro.
const actionMotion=new WeakMap();
const actionRandom=new WeakMap();
function recordMotion(game,kind,player,pawn,from=pawn.pos){
  actionMotion.get(game).push({kind,player:player.id,index:player.pawns.indexOf(pawn),from,to:pawn.pos});
}
function returnPawn(game,player,pawn,attacker=null) {
  const from=pawn.pos;
  if(game.duplas){
    const index=player.pawns.indexOf(pawn),ally=partner(game,player);
    if(player.cover?.index===index)delete player.cover;
    if(ally.cover?.other===index)delete ally.cover;
  }
  Object.assign(pawn,{pos:-1,shield:'',frozen:false});
  delete pawn.houseShieldUntil;
  delete pawn.cardShieldTurns;
  if(from>=0){
    recordMotion(game,'capture',player,pawn,from);
    // Quem vence o duelo pode ser o defensor. Tempestades e reflexos não são abates.
    if(attacker)actionMotion.get(game).at(-1).attacker=attacker.id;
  }
}

function thawPawns(game,player){
  for(const pawn of player.pawns){
    if(!pawn.frozen)continue;
    pawn.frozen=false;
    recordMotion(game,'thaw',player,pawn);
  }
}

function blockAttack(game,target,pawn,reflect){
  const mirror=pawn.shield==='mirror';
  if(referenceRules(game)&&mirror&&reflect){
    pawn.shield='';
    delete pawn.cardShieldTurns;
    recordMotion(game,'mirror-hit',target,pawn);
    log(game,target.name+' refletiu o ataque da carta.','shield');
    reflect();
    return true;
  }
  if(houseShielded(target,pawn)){
    recordMotion(game,'shield-hit',target,pawn);
    log(game,target.name+' bloqueou a investida com o escudo da casa.','shield');
    return true;
  }
  if(!pawn.shield||referenceRules(game)&&mirror)return false;
  pawn.shield='';
  delete pawn.cardShieldTurns;
  recordMotion(game,mirror?'mirror-hit':'shield-hit',target,pawn);
  if(mirror)reflect();
  log(game,mirror?target.name+' refletiu a investida.':target.name+' bloqueou a investida.','shield');
  return true;
}

function reflectOn(game,player,pawn,effect){
  if(pawn&&!blockAttack(game,player,pawn,()=>{}))effect(pawn);
}

function attack(game,attacker,target,sourcePawn,targetPawn,ordinary=false){
  const returnAttacker=pawn=>returnPawn(game,attacker,pawn);
  const reflect=()=>{
    if(followsRegulation(game))reflectOn(game,attacker,sourcePawn,returnAttacker);
    else if(sourcePawn)returnAttacker(sourcePawn);
  };
  if(blockAttack(game,target,targetPawn,referenceRules(game)?null:reflect))return false;
  if(ordinary&&game.duplas){
    const ally=partner(game,target),cover=ally.cover,source=ally.pawns[cover?.index];
    if(cover&&target.pawns[cover.other]===targetPawn&&globalPosition(game,ally,source)!==null){
      ally.sacrificed=true;
      delete ally.cover;
      log(game,ally.name+' salvou '+target.name+' com Sacrifício!','shield');
      recordMotion(game,'shield-hit',target,targetPawn);
      capture(game,attacker,ally,source);
      return true;
    }
  }
  capture(game,attacker,target,targetPawn);
  return true;
}

function capture(game,attacker,target,targetPawn){
  returnPawn(game,target,targetPawn,attacker);
  attacker.captures++;
  if(game.duplas){
    attacker.captureRound=game.round;
    const ally=partner(game,attacker);
    if(advanced(game)){
      const avenger=partner(game,target);
      avenger.revenge={id:attacker.id,until:game.round+1};
      if(attacker.revenge?.id===target.id&&attacker.revenge.until>=game.round){
        delete attacker.revenge;
        teamPrize(game,attacker,'Vingança');
      }
    }
    if(ally.captureRound===game.round&&attacker.comboRound!==game.round){
      for(const member of [attacker,ally]){
        member.comboRound=game.round;
        member.comboBonus=true;
      }
      log(game,'Combo da dupla '+attacker.team+'! Uma rolagem extra para cada parceiro.','dice');
    }
  }
  log(game,attacker.name+' mandou um peão de '+target.name+' para a base.','duel');
}

function startDuel(game,attacker,ai,defender,di,remaining=[],card=false){
  const resume=game.phase;
  game.duel={attacker:attacker.id, defender:defender.id, ai, di, a:null, d:null, resume, outcome:null};
  if(followsRegulation(game))Object.assign(game.duel,{remaining,repeat:false,attackerWon:false});
  if(card)game.duel.card=true;
  game.phase='duel';
  log(game,attacker.name+' desafiou '+defender.name+' para um duelo.','duel');
}

export function standing(game){
  if(game.event&&game.event.results.length===game.event.rounds)return eventRows(game).flatMap(r=>r.players);
  if(variantOf(game)){
    const order=ordered(game);
    return game.winner?order.sort((a,b)=>Number(b.id===game.winner)-Number(a.id===game.winner)):order;
  }
  if(game.duplas){
    const score=team=>game.players.filter(p=>p.team===team).reduce((n,p)=>n+p.pawns.reduce((v,x)=>v+x.pos+1,0),0);
    const won=p=>Number(game.winners?.includes(p.id)??false);
    return [...game.players].sort((a,b)=>withdrawalOrder(a,b)||won(b)-won(a)||score(b.team)-score(a.team)||a.team-b.team);
  }
  const placements=new Map((game.placements??[]).map((id,index)=>[id,index]));
  return [...game.players].sort((a,b)=> {
    if(a.withdrawn||b.withdrawn)return withdrawalOrder(a,b);
    if(game.winner===a.id) return -1;
    if(game.winner===b.id) return 1;
    const order=(placements.get(a.id)??game.players.length)-(placements.get(b.id)??game.players.length);
    if(order)return order;
    const score=p=>p.pawns.reduce((sum,pawn)=>sum+Math.max(0,pawn.pos+1),0);
    return score(b)-score(a) || b.captures-a.captures;
  });
}

export const drawTiming={reveal:2800,swap:260,choose:20000};
const referenceDrawTiming={flip:550,swap:480,result:1300};
export const pawnTiming={
  diceRoll:558,rollLead:151,hop:222,turboHop:147,maxRoute:1620,
  start:430,capture:520,portal:550,drawLanding:250,payment:1020,finishLanding:730,turboLanding:380
};
export const pawnEffectTiming={freeze:430,thaw:570,shield:390,'shield-hit':470,'mirror-hit':540};
export const hopDuration=(steps,turbo=false)=>turbo?pawnTiming.turboHop:
  Math.min(pawnTiming.hop,Math.floor(pawnTiming.maxRoute/Math.max(1,steps)));

export function botDelay(game){
  const events=game.motion?.serial===game.serial?game.motion.events:[];
  let travel=0,portal=0,swap=0,landing=0;
  let lead=game.lastRoll?.serial===game.serial-1?pawnTiming.rollLead:0;
  for(const event of events){
    const {kind}=event;
    if(kind==='step'||kind==='speed'){
      const steps=Math.abs(event.to-event.from);
      travel+=steps*hopDuration(steps,kind==='speed');
      if(kind==='speed')landing=Math.max(landing,pawnTiming.turboLanding);
    }else if(kind==='start')travel+=pawnTiming.start;
    else if(kind==='swap'){
      const steps=Math.abs(event.to-event.from);
      swap=Math.max(swap,steps*hopDuration(steps));
    }
    else if(kind==='portal')portal=pawnTiming.portal;
    else if(kind==='capture')landing=Math.max(landing,pawnTiming.capture);
    else if(kind==='finish')landing=Math.max(landing,pawnTiming.finishLanding);
    else if(pawnEffectTiming[kind])landing=Math.max(landing,pawnEffectTiming[kind]);
    else if(event.recipient)landing=Math.max(landing,pawnTiming.payment);
    else if(kind==='draw')landing=Math.max(landing,pawnTiming.drawLanding);
    else if(kind==='duel-roll')lead=pawnTiming.diceRoll;
  }
  return Math.max(850,lead+travel+portal+swap+landing);
}

const drawCardValue=(game,id)=>({extra:7,strike:7,duel:5,reservePawn:4}[id]??6)+
  (targetsFor(game,id).length?2:0)+(id==='reservePawn'&&current(game).pawns.some(pawn=>pawn.pos===-1)?3:0);
const shuffleOrder=draw=>{
  const order=[...draw.cards];
  for(const [a,b] of draw.swaps)[order[a],order[b]]=[order[b],order[a]];
  return order;
};

function startDraw(game,player,rng,now,steps){
  const resume=game.phase==='roll'?'roll':'end';
  const pool=[...deckFor(game)];
  const cards=Array.from({length:4},()=>pool.splice(weighted(game,player,pool,rng),1)[0]);
  const swaps=Array.from({length:6},()=>{
    const a=Math.floor(rng()*cards.length);
    const other=Math.floor(rng()*(cards.length-1));
    return [a,other>=a?other+1:other];
  });
  const rollLead=game.lastRoll?.serial===game.serial?pawnTiming.rollLead:0;
  const captured=actionMotion.get(game).some(event=>event.kind==='capture');
  const landing=captured?pawnTiming.capture:pawnTiming.drawLanding;
  const revealAt=now+rollLead+steps*hopDuration(steps)+landing;
  log(game,player.name+' encontrou uma casa Estrela.','cards');
  if(referenceRules(game)&&player.bot){
    const offer=cards.map(id=>({id,value:drawCardValue(game,id)+rng()})).sort((a,b)=>b.value-a.value)[0].id;
    game.phase='drawResult';
    game.draw={player:player.id,offer,until:revealAt,resume};
    return;
  }
  const revealUntil=revealAt+drawTiming.reveal;
  const timing=referenceRules(game)?referenceDrawTiming:drawTiming;
  const shuffleAt=revealUntil+(timing.flip??0);
  const chooseAt=shuffleAt+swaps.length*timing.swap;
  game.draw={player:player.id,cards,swaps,revealAt,revealUntil,shuffleAt,chooseAt,deadline:chooseAt+drawTiming.choose,selection:null,resume};
  game.phase='draw';
}

function finishDraw(game){
  const resume=game.draw?.resume;
  game.draw=null;
  if(resume==='roll')game.phase='roll';
  else next(game);
}

function confirmDraw(game,player,rng,now){
  const selection=game.draw;
  if(game.phase!=='draw'||now<selection.chooseAt)throw Error('Aguarde o fim do embaralhamento.');
  if(selection.selection===null&&now<selection.deadline)throw Error('Escolha uma carta para confirmar.');
  const order=shuffleOrder(selection);
  const card=selection.selection===null?pick(order,rng):order[selection.selection];
  if(referenceRules(game)){
    game.phase='drawResult';
    game.draw={player:player.id,offer:card,until:now+referenceDrawTiming.result,resume:selection.resume};
    return;
  }
  acceptDraw(game,player,card);
}

function acceptDraw(game,player,offer){
  if(player.hand.length>=handLimit(game)){
    game.phase='exchange';
    game.draw={player:player.id,offer,resume:game.draw.resume};
    return;
  }
  player.hand.push(offer);
  log(game,player.name+' recebeu uma carta.','cards');
  finishDraw(game);
}

export function drawDeadline(game){
  return game.phase==='draw'?game.draw.deadline:game.phase==='drawResult'?game.draw.until:null;
}

export function timedAction(game,now=Date.now()){
  const deadline=drawDeadline(game);
  if(deadline!==null&&now>=deadline)return {type:game.phase==='draw'?'draw-confirm':'draw-reveal-end'};
  return null;
}

function placePawn(game,player,index,steps,motion='step'){
  const pawn=player.pawns[index];
  const from=pawn.pos;
  pawn.pos=from<0?0:from+steps;
  if(from!==pawn.pos)recordMotion(game,from<0?'start':motion,player,pawn,from);
  if(followsRegulation(game))player.misses=0;
  log(game,pawn.pos===0?player.name+' colocou um peão em jogo.':player.name+' avançou '+steps+' casa'+(steps===1?'':'s')+'.','pawn');
  return pawn;
}

function registerArrival(game,player,pawn){
  pawn.shield='';
  delete pawn.houseShieldUntil;
  delete pawn.cardShieldTurns;
  recordMotion(game,'finish',player,pawn);
  log(game,player.name+' levou um peão ao centro.','star');
  if(advanced(game)&&game.duplas){
    const ally=partner(game,player);
    if(!player.mission&&ally.pawns.some(x=>x.pos===maxProgress(game))){
      player.mission=ally.mission=true;
      for(const q of [player,ally])teamPrize(game,q,'Missão da dupla');
    }
  }
  if(!player.pawns.every(piece=>piece.pos===maxProgress(game))){
    game.extra=true;
    return;
  }
  game.placements.push(player.id);
  if(game.duplas){
    const pair=game.players.filter(p=>p.team===player.team);
    if(pair.every(p=>finished(game,p.id))){
      game.winners=pair.map(p=>p.id);
      game.winner=game.winners[0];
      game.phase='won';
      log(game,pair.map(p=>p.name).join(' e ')+' venceram juntos!','trophy');
    }else log(game,player.name+' completou sua parte. Agora é com o parceiro!','star');
    return;
  }
  log(game,player.name+' terminou em '+game.placements.length+'º lugar.','trophy');
  if(game.ranked||game.event){
    game.placements=standing(game).map(other=>other.id);
  }else{
    if(game.placements.length<game.players.length-1)return;
    const last=game.players.find(other=>!finished(game,other.id));
    game.placements.push(last.id);
  }
  game.winner=game.placements[0];
  game.phase='won';
  log(game,'A partida terminou. '+game.players.find(other=>other.id===game.winner).name+' venceu!','trophy');
}

function activateHouse(game,player,index,tile,steps,rng,now){
  const pawn=player.pawns[index],role=tileRole(game,tile);
  if(role==='duel'){
    const rivals=enemy(game,player);
    const challengers=rivals.flatMap(rival=>rival.pawns.flatMap((piece,i)=>
      globalPosition(game,rival,piece)===tile?[asPawn(rival,i)]:[]));
    const [first,...remaining]=challengers;
    if(first)startDuel(game,player,index,rivals.find(rival=>rival.id===first.player),first.index,remaining);
    else if(referenceRules(game))log(game,'Duelo livre. Um confronto começa quando um rival pousar aqui.','duel');
    return;
  }
  if(role==='card'){
    recordMotion(game,'draw',player,pawn);
    startDraw(game,player,rng,now,steps);
  }
  if(role==='shield'){
    if(referenceRules(game)&&pawn.shield==='shield'){
      pawn.shield='';
      delete pawn.cardShieldTurns;
    }
    pawn.houseShieldUntil=player.turns+(referenceRules(game)?houseShieldRounds+1:3);
    recordMotion(game,'shield',player,pawn);
    log(game,player.name+' ganhou a proteção da casa Escudo.','shield');
  }
  if(role==='speed'&&pawn.pos+3<=maxProgress(game))regulatedMove(game,player,index,3,rng,now,true);
}

function regulatedMove(game,player,index,steps,rng,now,fromTurbo=false){
  const pawn=placePawn(game,player,index,steps,fromTurbo?'speed':'step');
  if(pawn.pos===maxProgress(game)){
    registerArrival(game,player,pawn);
    return;
  }
  const tile=globalPosition(game,player,pawn);
  if(isSafe(game,tile))return;
  if(tileRole(game,tile)!=='duel'){
    if(fromTurbo)return;
    for(const rival of enemy(game,player)){
      const pieces=rival.pawns.filter(piece=>globalPosition(game,rival,piece)===tile);
      if(pieces.length&&fortress(game,rival,pieces[0])){
        log(game,'Fortaleza! A dupla '+rival.team+' resistiu à captura.','shield');
        continue;
      }
      const target=pieces.find(piece=>!houseShielded(rival,piece)&&
        (!piece.shield||referenceRules(game)&&piece.shield==='mirror'))??pieces[0];
      if(target&&attack(game,player,rival,pawn,target,true))game.extra=true;
      if(pawn.pos<0)return;
    }
  }
  activateHouse(game,player,index,tile,steps,rng,now);
}

function advance(game,player,index,steps,rng,trigger=true,motion='step'){
  const pawn=placePawn(game,player,index,steps,motion);
  const tile=globalPosition(game,player,pawn);
  if(!isSafe(game,tile)){
    for(const rival of enemy(game,player)){
      for(const target of rival.pawns){
        if(pawn.pos<0) break;
        if(globalPosition(game,rival,target)!==tile)continue;
        if(attack(game,player,rival,pawn,target)&&game.mode==='classic')game.extra=true;
      }
    }
  }
  if(pawn.pos===maxProgress(game)){
    pawn.shield='';
    recordMotion(game,'finish',player,pawn);
    log(game,player.name+' levou um peão à chegada.','star');
    if(player.pawns.every(p=>p.pos===maxProgress(game))){
      game.winner=player.id;
      game.phase='won';
      log(game,player.name+' venceu a partida!','trophy');
      return;
    }
    if(game.mode==='classic')game.extra=true;
  }
  if(!trigger || pawn.pos<0 || game.mode!=='turbo' || tile===null) return;
  const special=tileRole(game,tile);
  if(special==='card'){
    draw(game,player,1,rng);
    log(game,player.name+' encontrou uma casa de carta.','cards');
  }
  if(special==='event'){
    const lucky=rng()<.5;
    log(game,lucky ? player.name+' teve sorte e ganhou uma carta.' : player.name+' teve azar e recuou 2 casas.','star');
    if(lucky) draw(game,player,1,rng);
    else advance(game,player,index,-2,rng,false);
  }
  if(special==='duel'){
    const rivals=targetsFor(game,'duel');
    if(rivals.length){
      const target=pick(rivals,rng);
      startDuel(game,player,index,game.players.find(p=>p.id===target.player),target.index);
    }
  }
}

function next(game) {
  const p=current(game);
  if(followsRegulation(game)){
    const bonus=game.bonusRoll;
    const shared=game.shared;
    delete game.shared;
    let newTurn=shared||finished(game,p.id)||bonus||(!game.extra&&game.raw!==6);
    if(newTurn&&!shared&&!seat(game).withdrawn&&!finished(game,p.id)&&seat(game).comboBonus){
      delete seat(game).comboBonus;
      newTurn=false;
      log(game,'Rolagem extra do combo!','dice');
    }
    delete game.orderRoll;
    delete game.bonusRoll;
    Object.assign(game,{phase:'roll',die:null,raw:null,extra:false,boost:0,duel:null});
    if(newTurn){
      // O passe cede um movimento. A duração dos efeitos pertence ao turno original.
      const owner=shared?seat(game):p;
      thawPawns(game,owner);
      if(game.pendingBonus){
        delete game.pendingBonus;
        if(!shared&&!bonus&&!finished(game,p.id)){
          game.bonusRoll=true;
          log(game,p.name+' ganhou a rolagem final de Jogada Extra.','dice');
          return;
        }
      }
      owner.turns++;
      for(const pawn of owner.pawns){
        if(!houseShielded(owner,pawn))delete pawn.houseShieldUntil;
      }
      do{
        game.turn=(game.turn+1)%game.players.length;
        if(game.turn===(game.event?.results.length??0)%game.players.length)game.round++;
      }while(seat(game).withdrawn||(!game.duplas&&finished(game,seat(game).id)));
      delete game.signaled;
      delete seat(game).cover;
      game.helping=!!game.duplas&&finished(game,seat(game).id);
      if(game.helping)log(game,seat(game).name+' joga pelos peões de '+current(game).name+'.','pawn');
      Object.assign(game,{rolled:false,cardUsed:false,secondChance:false});
      if(referenceRules(game)){
        const nextPlayer=current(game);
        for(const pawn of nextPlayer.pawns){
          if(pawn.cardShieldTurns&&--pawn.cardShieldTurns===0){
            pawn.shield='';
            delete pawn.cardShieldTurns;
            log(game,'A proteção de carta de '+nextPlayer.name+' terminou.','shield');
          }
        }
      }
    }
    return;
  }
  thawPawns(game,p);
  if(!game.extra && game.raw!==6){
    game.turn=(game.turn+1)%game.players.length;
    if(game.turn===0) game.round++;
  }
  Object.assign(game,{phase:'roll',die:null,raw:null,extra:false,boost:0,cardUsed:false,duel:null});
}

// Mantém os quatro lugares e a geometria da mesa. Ninguém joga pelo desistente.
export function withdrawRanked(game,id){
  const player=game.players.find(p=>p.id===id);
  if(!player||player.withdrawn||game.winner||game.duplas)return;
  withdrawSeats(game,[player]);
}

// No torneio a posição pertence à pessoa ou à dupla original até o fim da série.
export function withdrawCup(game,ids){
  if(!game.event||game.winner)return;
  const seats=game.players.filter(p=>!p.withdrawn&&ids.includes(p.id));
  if(!seats.length||!game.players.some(p=>!p.withdrawn&&!seats.includes(p)))return;
  withdrawSeats(game,seats);
}
function clearSeat(game,player,serial){
  player.withdrawn=serial;
  player.hand=[];
  for(const x of player.pawns){
    x.pos=-1;
    if(game.mode==='survival')x.life=0;
  }
  for(const tile of Object.keys(game.plots??{})){
    if(game.plots[tile]===player.id){
      game.plots[tile]=null;
      if(game.hold)delete game.hold[tile];
      if(game.buildings)delete game.buildings[tile];
    }
  }
}
function withdrawSeats(game,seats){
  for(const player of seats){
    clearSeat(game,player,game.serial+1);
    log(game,player.name+' saiu da partida.','flag');
  }
  const remaining=game.players.filter(p=>!p.withdrawn);
  const active=game.players.filter(p=>!p.withdrawn&&(game.mode!=='survival'||p.pawns.some(x=>x.life>0)));
  const events=[];
  actionMotion.set(game,events);
  try{
    if(game.event&&remaining.length===(game.duplas?2:1)){
      game.winner=remaining[0].id;
      if(game.duplas)game.winners=remaining.map(p=>p.id);
      Object.assign(game,{phase:'won',duel:null,draw:null});
      game.placements=standing(game).map(p=>p.id);
      log(game,'Torneio decidido por desistência.','trophy');
    }else if(game.phase==='eventBreak'){
      // A etapa anterior já pontuou. Não repita o resultado ao sair no intervalo.
    }else if(!active.length&&game.event){
      // Os sobreviventes saíram juntos. Preserve a ordem das eliminações da etapa.
      game.winner=standing(game)[0].id;
      Object.assign(game,{phase:'won',duel:null,draw:null});
    }else if(active.length===1){
      game.winner=active[0].id;
      Object.assign(game,{phase:'won',duel:null,draw:null});
      game.placements=standing(game).map(p=>p.id);
      log(game,active[0].name+' venceu por abandono.','trophy');
    }else if(seat(game).withdrawn){
      if(variantOf(game)){
        variantActions(game,null,Math.random,{withdrawTurn:true,sendBack:returnPawn,log,thawPawns});
      }else{
        Object.assign(game,{draw:null,raw:null,extra:false});
        delete game.pendingBonus;
        delete game.fortune;
        next(game);
      }
    }else if(variantOf(game)&&!game.duel){
      for(const player of seats)variantActions(game,null,Math.random,{withdrawOther:player.id,sendBack:returnPawn,log,thawPawns});
    }else if(game.duel){
      const duel=game.duel;
      duel.remaining=duel.remaining.filter(t=>!seats.some(p=>p.id===t.player));
      if(seats.some(p=>p.id===duel.defender)){
        game.phase=duel.resume;
        game.duel=null;
        const [target,...rest]=duel.remaining;
        if(target)startDuel(game,current(game),duel.ai,game.players.find(p=>p.id===target.player),target.index,rest);
        else if(game.phase==='end')next(game);
      }
    }
    if(game.event&&game.winner&&remaining.length>(game.duplas?2:1))recordFinish(game,standing(game));
  }finally{actionMotion.delete(game);}
  game.serial++;
  if(events.length)game.motion={serial:game.serial,actor:seats[0].id,events};
  else delete game.motion;
}

function roll(game,rng){
  const raw=rollDie(rng);
  Object.assign(game,{raw,die:Math.max(1,raw+game.boost),phase:'move',boost:0});
  if(followsRegulation(game))Object.assign(game,{rolled:true,lastRoll:{value:raw,serial:game.serial,player:current(game).id}});
  log(game,current(game).name+' tirou '+raw+' no dado.'+(game.die===raw?'':' Total com carta: '+game.die+'.'),'dice');
  const p=current(game);
  if(p.royalOrder){
    delete p.royalOrder;
    game.orderRoll=true;
    log(game,'Ordem Real: '+p.name+' joga com o peão menos avançado entre os disponíveis.','cards');
  }
}

function moveByRoll(game,player,index,rng,now){
  game.phase='end';
  if(followsRegulation(game))regulatedMove(game,player,index,game.die,rng,now);
  else advance(game,player,index,game.die,rng);
  if(game.phase==='end')next(game);
}

function settleRoll(game,player,rng,now){
  if(game.raw===6||player.pawns.some(pawn=>pawn.pos>=0))player.misses=0;
  else if(game.mode==='turbo'){
    player.misses++;
    if(player.misses===3){
      placePawn(game,player,0,0);
      log(game,'Após três tentativas, um peão de '+player.name+' saiu da base.','pawn');
      next(game);
      return;
    }
  }
  const legal=movable(game,player);
  if(cooperation(game).share)return;
  // Peões idênticos na base são a mesma jogada. Não descarta um passe à dupla.
  if(game.tuned&&legal.length>1&&legal.every(i=>{
    const x=player.pawns[i];return x.pos<0&&!x.frozen&&!x.shield;
  }))return moveByRoll(game,player,legal[0],rng,now);
  if(legal.length===1)moveByRoll(game,player,legal[0],rng,now);
  if(legal.length===0)next(game);
}

export function actorFor(game){
  if(game.phase==='auction'||game.phase==='trade'){
    const id=game.phase==='auction'?game.auction.queue[0]:game.trade.to;
    return game.players.find(p=>p.id===id);
  }
  if(game.helping&&['roll','move'].includes(game.phase))return seat(game);
  if(game.phase!=='duel') return current(game);
  const duel=game.duel;
  const id=duel.a===null || duel.outcome!==null ? duel.attacker : duel.defender;
  return game.players.find(p=>p.id===id);
}

function targetMatches(list,t){
  return t && list.some(x=>x.player===t.player && x.index===t.index);
}

function moveByCard(game,player,pawn,steps,motion='step'){
  if(!steps)return;
  const from=pawn.pos;
  pawn.pos+=steps;
  recordMotion(game,motion,player,pawn,from);
}

function blockCardAttack(game,attacker,target,pawn){
  return blockAttack(game,target,pawn,()=>{
    const last=circuit(game)?Infinity:laneEntry(geometryFor(game))-1;
    const piece=attacker.pawns.filter(piece=>piece.pos>=1&&piece.pos<=last).sort((a,b)=>b.pos-a.pos)[0];
    if(!piece)return;
    const steps=Math.min(2,piece.pos);
    moveByCard(game,attacker,piece,-steps);
    log(game,attacker.name+' recuou '+steps+' casa'+(steps===1?'':'s')+'.','pawn');
  });
}

const cardMovement=(name,steps)=>name+(steps<0?' recuou':steps>0?' avançou':' ficou na mesma casa')+
  (steps?' '+Math.abs(steps)+' casa'+(Math.abs(steps)===1?'':'s'):'')+'.';

function applyReferenceCard(game,player,action,rng,now){
  const id=action.id, card=CARD[id];
  if(card.target==='pair'&&!targetMatches(targetsFor(game,id),action.source))throw Error('Escolha um peão seu na rota.');
  const options=targetsFor(game,id,action.source);
  const option=card.target==='auto'?options[0]:options.find(option=>targetMatches([option],action.target));
  if(card.target&&!option)throw Error(card.target==='player'?'Escolha um jogador válido.':'Escolha um peão válido.');
  if(id==='boost'&&(!Number.isInteger(action.steps)||action.steps<1||action.steps>option.maxSteps)){
    throw Error('Escolha uma distância disponível.');
  }
  player.hand.splice(player.hand.indexOf(id),1);
  game.cardUsed=true;
  log(game,player.name+' usou '+card.name+'.','cards');
  const target=game.players.find(p=>p.id===option?.player);
  const pawn=pawnAt(target,option?.index);
  if(['strike','duel','swap','freeze'].includes(id)&&blockCardAttack(game,player,target,pawn))return;
  switch(id){
    case 'armor':
      player.armored=option.index;
      log(game,'Coroa '+option.index+' protegida até a próxima vez de '+player.name+'.','crown');
      break;
    case 'invasion':
      startDuel(game,player,null,target,null,[],true);
      game.duel.tile=option.index;
      break;
    case 'heal':
      pawn.life++;
      log(game,'Peão '+(option.index+1)+' de '+player.name+' recuperou uma vida.','heart');
      break;
    case 'shelter':player.sheltered=true;break;
    case 'insurance':player.insured=true;break;
    case 'investment':player.invested=true;break;
    case 'tax': {
      let paid=0;
      for(const rival of game.players)if(rival!==player&&!rival.withdrawn&&rival.points>0){
        rival.points--;paid++;
      }
      player.points+=paid;
      log(game,player.name+' recebeu '+paid+' em impostos.','coin');
      if(net(player)>=game.target)finishVariant(game,player,log);
      break;
    }
    case 'dash':
      moveByCard(game,player,pawn,3);
      log(game,cardMovement(player.name,3),'pawn');
      break;
    case 'reroll':game.secondChance=true;break;
    case 'shield': case 'mirror':
      Object.assign(pawn,{shield:id,cardShieldTurns:id==='mirror'?mirrorRounds+1:2});
      if(id==='shield')recordMotion(game,'shield',target,pawn);
      break;
    case 'strike':
      moveByCard(game,target,pawn,-option.retreat);
      moveByCard(game,player,player.pawns[option.source],option.steps);
      log(game,cardMovement(target.name,-option.retreat)+' '+cardMovement(player.name,option.steps),'pawn');
      break;
    case 'duel':
      startDuel(game,player,option.source,target,option.index,[],true);
      break;
    case 'boost': case 'portal': {
      const steps=id==='boost'?action.steps:option.steps;
      moveByCard(game,player,pawn,steps);
      log(game,cardMovement(player.name,steps),'pawn');
      if(id==='boost'){
        const tile=globalPosition(game,player,pawn);
        if(hasVariantCards(game)){
          if(geometryFor(game).safe.includes(tile)&&starReward(game,player,rng,log))recordMotion(game,'draw',player,pawn);
        }else activateHouse(game,player,option.index,tile,steps,rng,now);
      }
      break;
    }
    case 'reservePawn':
      if(pawn.pos===-1)placePawn(game,player,option.index,0);
      else{
        moveByCard(game,player,pawn,option.steps);
        log(game,cardMovement(player.name,option.steps),'pawn');
      }
      break;
    case 'comet':
      target.royalOrder=true;
      log(game,target.name+' deverá mover seu peão menos avançado na próxima rolagem.','cards');
      break;
    case 'swap':
      moveByCard(game,player,player.pawns[action.source.index],option.steps,'swap');
      moveByCard(game,target,pawn,-option.steps,'swap');
      log(game,player.name+' trocou de posição com '+target.name+'.','pawn');
      break;
    case 'extra':
      game.pendingBonus=true;
      break;
    case 'fortune':
      game.phase='fortune';
      game.fortune={index:option.index};
      break;
    case 'freeze':
      pawn.frozen=true;
      recordMotion(game,'freeze',target,pawn);
      log(game,'Um peão de '+target.name+' ficará congelado até o fim das rolagens normais do próximo turno.','cards');
      break;
  }
}

function nextEventMatch(game,rng){
  const {players,event,level,matchId,serial}=game;
  const mode=game.duplas?'duplas':game.mode;
  const fresh=createGame({players,mode,event},rng);
  fresh.event=event;
  fresh.serial=serial+1;
  fresh.pastRounds=(game.pastRounds||0)+game.round;
  if(level)fresh.level=level;
  if(matchId)fresh.matchId=matchId;
  for(const player of fresh.players){
    const old=players.find(p=>p.id===player.id);
    if(old.withdrawn)clearSeat(fresh,player,old.withdrawn);
    player.metrics={...old.metrics};
    player.previousCaptures=old.metrics?.captures??old.captures;
  }
  fresh.turn=event.results.length%players.length;
  while(seat(fresh).withdrawn)fresh.turn=(fresh.turn+1)%players.length;
  fresh.history=[];
  log(fresh,'Partida '+(event.results.length+1)+' de '+event.rounds+'. '+current(fresh).name+' começa.','trophy');
  for(const key of Object.keys(game))delete game[key];
  return Object.assign(game,fresh);
}

export function perform(game,actorId,action,rng=Math.random,now=Date.now()) {
  if(game?.event&&game.phase==='eventBreak'){
    if(action?.type!=='event-next'||!game.players.some(p=>p.id===actorId&&!p.withdrawn))throw Error('Aguarde a próxima partida.');
    return nextEventMatch(game,rng);
  }
  if(!game || !action || game.winner || actorFor(game).id!==actorId) throw Error('Aguarde a sua vez.');
  const events=[];
  actionMotion.set(game,events);
  actionRandom.set(game,rng);
  const duel=game.duel,round=game.round;
  const taxPayers=action.type==='card'&&action.id==='tax'?
    game.players.filter(q=>q.id!==actorId&&!q.withdrawn&&q.points>0).map(q=>q.id):null;
  try{applyAction(game,action,rng,now);}
  finally{actionMotion.delete(game);actionRandom.delete(game);}
  const actor=game.players.find(x=>x.id===actorId);
  if(advanced(game)){
    const inc=(p,key)=>{p.metrics??={};p.metrics[key]=(p.metrics[key]||0)+1;};
    if(action.type==='card')inc(actor,'cards');
    if(action.type==='roll')inc(actor,'rolls');
    if(action.type==='duelClose'&&duel&&!duel.repeat&&duel.a!==duel.d){
      inc(game.players.find(q=>q.id===(duel.attackerWon?duel.attacker:duel.defender)),'duels');
    }
    for(const e of events)if(e.kind==='finish')inc(game.players.find(q=>q.id===e.player),'arrivals');
    for(const q of game.players){
      q.metrics??={};
      q.metrics.captures=(q.previousCaptures||0)+q.captures;
      if(game.phase==='interval')q.previousCaptures=q.metrics.captures;
    }
    if(game.mode==='tournament'&&action.type==='next-stage')game.pastRounds=(game.pastRounds||0)+round;
  }
  if(actor?.bot&&actor.note&&((action.type==='gift'&&actor.note.text===signals[1])||
    (action.type==='card'&&['shield','mirror'].includes(action.id)&&action.target?.player!==actorId&&actor.note.text===signals[0])))delete actor.note;
  if(game.event&&game.winner)recordFinish(game,standing(game));
  game.serial++;
  if(events.length||action.type==='card'){
    game.motion={serial:game.serial,actor:actorId,events};
    if(action.type==='card'){
      // Só o alvo público validado. Nunca repasse objetos de entrada, mão ou sorteio.
      const card=CARD[action.id],cast={id:card.id};
      if(card.target&&card.target!=='auto'&&action.target){
        const player=game.players.find(q=>q.id===action.target.player);
        if(player)cast.player=player.id;
        if(Number.isInteger(action.target.index))cast.index=action.target.index;
      }
      if(card.id==='tax')cast.payers=taxPayers;
      game.motion.cast=cast;
    }
  }else delete game.motion;
  return game;
}

function applyAction(game,action,rng,now){
  // Cartas, descarte e rolagens do duelo têm validação comum no cliente e no servidor.
  if(variantOf(game)&&!['card','discard','duelRoll','duelClose'].includes(action.type)){
    return variantActions(game,action,rng,{
      board:geometryFor(game),goal:maxProgress(game),roll,move:placePawn,sendBack:returnPawn,log,
      legal:movable,position:globalPosition,blockAttack,thawPawns,recordMotion,
      payment:(kind,tile,amount,recipient,payer)=>actionMotion.get(game).push({kind,tile,amount,recipient,payer})
    });
  }
  if(['gift','share','signal','cover'].includes(action.type))return teamAction(game,action);
  const p=current(game);
  switch(action.type){
    case 'roll':
      if(game.phase!=='roll') throw Error('O dado já foi rolado.');
      roll(game,rng);
      if(followsRegulation(game)){
        if(game.secondChance)game.phase='secondChance';
        else settleRoll(game,p,rng,now);
      }
      break;
    case 'second-chance':
      if(game.phase!=='secondChance')throw Error('A Segunda Chance está indisponível.');
      game.secondChance=false;
      if(action.retry===true)roll(game,rng);
      else game.phase='move';
      settleRoll(game,p,rng,now);
      break;
    case 'move':
      if(!movable(game).includes(action.index)) throw Error('Esse peão não pode se mover.');
      moveByRoll(game,p,action.index,rng,now);
      break;
    case 'pass':
      if(game.phase!=='move' || movable(game).length) throw Error('Ainda há um movimento disponível.');
      log(game,p.name+' passou a vez.','dice');
      next(game);
      break;
    case 'draw-pick':
      if(game.phase!=='draw'||now<game.draw.chooseAt||now>=game.draw.deadline||
        !Number.isInteger(action.index)||action.index<0||action.index>=game.draw.cards.length)throw Error('Escolha uma carta disponível.');
      game.draw.selection=action.index;
      break;
    case 'draw-confirm':
      confirmDraw(game,p,rng,now);
      break;
    case 'draw-reveal-end':
      if(game.phase!=='drawResult'||now<game.draw.until)throw Error('Aguarde a revelação da carta.');
      acceptDraw(game,p,game.draw.offer);
      break;
    case 'draw-exchange': {
      if(game.phase!=='exchange')throw Error('A troca está indisponível.');
      const {index}=action;
      if(index!==null&&(!Number.isInteger(index)||index<0||index>=p.hand.length))throw Error('Escolha uma carta da mão para trocar.');
      if(index!==null){
        p.hand[index]=game.draw.offer;
        log(game,p.name+' trocou uma carta da mão.','cards');
      }
      finishDraw(game);
      break;
    }
    case 'discard': {
      if(!canDiscard(game,action.id))throw Error('Descarte uma carta enquanto aguarda a rolagem.');
      p.hand.splice(p.hand.indexOf(action.id),1);
      log(game,p.name+' descartou uma carta.','cards');
      break;
    }
    case 'fortune-roll': {
      if(game.phase!=='fortune')throw Error('O dado especial está indisponível.');
      const pawn=p.pawns[game.fortune.index], value=rollDie(rng);
      const last=laneEntry(geometryFor(game))-1;
      const steps=value<=2?-Math.min(3,pawn.pos):Math.min(value<=4?2:4,last-pawn.pos);
      moveByCard(game,p,pawn,steps);
      game.lastRoll={value,serial:game.serial,player:p.id,kind:'fortune'};
      delete game.fortune;
      game.phase='roll';
      log(game,'Sorte ou Azar · '+value+'. '+cardMovement(p.name,steps),'dice');
      break;
    }
    case 'duelRoll': {
      const d=game.duel;
      if(game.phase!=='duel' || d.outcome!==null) throw Error('Este duelo já terminou.');
      actionMotion.get(game).push({kind:'duel-roll',player:d.a===null?d.attacker:d.defender});
      if(d.a===null) d.a=rollDie(rng);
      else{
        d.d=rollDie(rng);
        const defender=game.players.find(other=>other.id===d.defender);
        if(!referenceRules(game)&&d.a>d.d){
          const captured=attack(game,p,defender,p.pawns[d.ai],defender.pawns[d.di]);
          if(captured&&followsRegulation(game)&&game.mode==='turbo')game.extra=true;
        }
        if(!referenceRules(game)&&d.d>d.a) attack(game,defender,p,defender.pawns[d.di],p.pawns[d.ai]);
        if(followsRegulation(game))Object.assign(d,{attackerWon:d.a>d.d,repeat:d.a===d.d});
        d.outcome=d.a===d.d ? (d.repeat?'Empate! Rolem de novo.':'Empate! Os dois peões continuam no tabuleiro.') : (d.a>d.d?p:defender).name+' venceu a rolagem!';
        log(game,d.outcome,'duel');
      }
      break;
    }
    case 'duelClose': {
      if(game.phase!=='duel' || game.duel.outcome===null) throw Error('Termine o duelo primeiro.');
      const {resume,ai,di,defender,repeat,attackerWon,remaining,card}=game.duel;
      if(repeat){
        Object.assign(game.duel,{a:null,d:null,outcome:null,repeat:false});
        break;
      }
      if(variantOf(game))return variantActions(game,action,rng,{
        resolvedDuel:game.duel,sendBack:returnPawn,move:placePawn,log,thawPawns
      });
      game.duel=null;
      game.phase=resume;
      if(referenceRules(game)){
        const rival=game.players.find(player=>player.id===defender);
        const winner=attackerWon?p:rival, loser=attackerWon?rival:p;
        const winningPawn=attackerWon?p.pawns[ai]:rival.pawns[di];
        const losingPawn=attackerWon?rival.pawns[di]:p.pawns[ai];
        if(card){
          capture(game,winner,loser,losingPawn);
          const steps=Math.min(5,laneEntry(geometryFor(game))-1-winningPawn.pos);
          moveByCard(game,winner,winningPawn,steps);
          log(game,cardMovement(winner.name,steps),'pawn');
        }else attack(game,winner,loser,winningPawn,losingPawn);
      }
      if(attackerWon&&remaining.length&&p.pawns[ai].pos>=0){
        const [target,...rest]=remaining;
        startDuel(game,p,ai,game.players.find(other=>other.id===target.player),target.index,rest);
        break;
      }
      if(resume==='end') next(game);
      break;
    }
    case 'card': {
      const id=action.id;
      if(!canCard(game,id,action.source)) throw Error('Essa carta não pode ser usada agora.');
      if(referenceRules(game)){applyReferenceCard(game,p,action,rng,now);break;}
      const card=cardInfo(id,game);
      if(card.target==='pair' && !targetMatches(targetsFor(game,id),action.source)) throw Error('Escolha um peão seu na rota.');
      if(card.target && !targetMatches(targetsFor(game,id,action.source),action.target)) throw Error('Escolha um peão válido.');
      const target=game.players.find(other=>other.id===action.target?.player);
      const pawn=pawnAt(target,action.target?.index);
      p.hand.splice(p.hand.indexOf(id),1);
      game.cardUsed=true;
      log(game,p.name+' usou '+card.name+'.','cards');
      if(id==='boost') game.boost=2;
      if(id==='fortune'){
        const lucky=rng()<.5;
        game.boost=lucky?2:-1;
        log(game,lucky?'Sorte! Some 2 à próxima rolagem.':'Azar! Subtraia 1 da próxima rolagem.','dice');
      }
      if(id==='shield' || id==='mirror'){
        pawn.shield=id;
        if(id==='shield')recordMotion(game,'shield',target,pawn);
      }
      if(id==='freeze'){
        const freeze=(player,piece)=>{
          piece.frozen=true;
          recordMotion(game,'freeze',player,piece);
        };
        const reflect=()=>{
          const source=p.pawns.find(piece=>exposedPawn(game,p,piece));
          reflectOn(game,p,source,piece=>freeze(p,piece));
        };
        if(!followsRegulation(game)||!blockAttack(game,target,pawn,reflect))freeze(target,pawn);
      }
      if(id==='portal'||id==='comet'){
        const steps=id==='portal'?5:3;
        const motion=id==='portal'?'portal':'speed';
        if(followsRegulation(game))placePawn(game,p,action.target.index,steps,motion);
        else advance(game,p,action.target.index,steps,rng,true,motion);
      }
      if(id==='reservePawn')placePawn(game,p,action.target.index,0);
      if(id==='treasure') draw(game,p,2,rng);
      if(id==='reroll'){
        if(followsRegulation(game))game.secondChance=true;
        else roll(game,rng);
      }
      if(id==='extra') game.extra=true;
      if(id==='strike'){
        const own=p.pawns.find(piece=>followsRegulation(game)?exposedPawn(game,p,piece):isActive(game,piece));
        const captured=attack(game,p,target,own,pawn);
        if(captured&&followsRegulation(game))game.extra=true;
      }
      if(id==='duel'){
        const i=p.pawns.findIndex(piece=>isActive(game,piece)&&!piece.frozen&&duelSource(game,p,piece));
        const reflect=()=>reflectOn(game,p,p.pawns[i],piece=>returnPawn(game,p,piece));
        if(!followsRegulation(game)||!blockAttack(game,target,pawn,reflect))startDuel(game,p,i,target,action.target.index);
      }
      if(id==='swap'){
        const own=p.pawns[action.source.index], b=geometryFor(game), length=b.route.length;
        if(followsRegulation(game)&&blockAttack(game,target,pawn,()=>{}))break;
        const ownTile=globalPosition(game,p,own);
        const otherTile=globalPosition(game,target,pawn);
        const from=own.pos,otherFrom=pawn.pos;
        own.pos=(otherTile-b.start[p.socket]+length)%length;
        pawn.pos=(ownTile-b.start[target.socket]+length)%length;
        recordMotion(game,'portal',p,own,from);
        recordMotion(game,'portal',target,pawn,otherFrom);
      }
      break;
    }
    default: throw Error('Jogada inválida.');
  }
}

function referenceBotCard(game,rng){
  const p=current(game), board=geometryFor(game), length=board.route.length;
  let best=null, bestScore=-Infinity;
  const consider=(id,option,source)=>{
    const target=option&&{player:option.player,index:option.index};
    const pawn=option?.pawn, pos=option?.pos??0;
    const rival=target&&game.players.find(player=>player.id===target.player);
    const shield=pawn&&(pawn.shield||houseShielded(rival,pawn));
    const tile=option?.tile;
    const threats=tile===undefined||isSafe(game,tile)?0:enemy(game,p).reduce((count,other)=>count+
      other.pawns.filter(piece=>{
        const from=globalPosition(game,other,piece);
        return from!==null&&(tile-from+length)%length>=1&&(tile-from+length)%length<=6;
      }).length,0);
    let steps;
    let score;
    switch(id){
      case 'boost':
        steps=Array.from({length:option.maxSteps},(_,i)=>i+1).sort((a,b)=>
          (b+10*isSafe(game,(tile+b)%length))-(a+10*isSafe(game,(tile+a)%length)))[0];
        score=steps+8*isSafe(game,(tile+steps)%length)+Math.min(2,threats)*2-9;
        break;
      case 'shield': score=threats*4+pos/8-9;break;
      case 'mirror': score=enemy(game,p).some(other=>other.hand.length)?threats*3+pos/7-8:-20;break;
      case 'portal': score=option.steps+threats*3-10;break;
      case 'reservePawn': score=p.pawns.filter(piece=>piece.pos>=0).length<2?7:0;break;
      case 'strike': score=shield?-100:option.retreat+option.steps+pos/10-9;break;
      case 'duel': score=shield?-100:(pos-p.pawns[option.source].pos)/3-4;break;
      case 'swap': score=shield?-100:option.steps+pos/9-10;break;
      case 'freeze': score=shield?-100:pos/4-8;break;
      case 'comet': score=Math.max(...rival.pawns.filter(piece=>piece.pos<maxProgress(game)).map(piece=>piece.pos))/5-7;break;
      case 'fortune': score=threats*2-3;break;
      case 'extra': score=p.pawns.filter(piece=>piece.pos>=0&&piece.pos<maxProgress(game)).length>=2?3:-3;break;
    }
    score+=(p.hand.length===handLimit(game)?3:0)+rng()*.5;
    if(score>=0&&score>bestScore){
      best={type:'card',id,target,source,steps};
      bestScore=score;
    }
  };
  for(const id of p.hand){
    if(!canCard(game,id))continue;
    if(id==='extra')consider(id);
    else for(const option of targetsFor(game,id)){
      if(id==='swap'){
        const source=asPawn(p,option.index);
        for(const target of targetsFor(game,id,source))consider(id,target,source);
      }else consider(id,option);
    }
  }
  return best;
}

export function botAction(game,rng=Math.random,now=Date.now()) {
  if(game.phase==='eventBreak')return null;
  const actor=actorFor(game);
  if(!actor.bot || game.winner) return null;
  if(variantOf(game)){
    if(game.phase==='duel')return {type:game.duel.outcome?'duelClose':'duelRoll'};
    if(advanced(game)){
      if(game.mode==='tycoon'){
        const special=marketBot(game,actor);
        if(special)return special;
      }
      if(canStand(game,actor))return {type:'stand'};
      const tiles=revolution(game,actor);
      if(tiles.length)return {type:'revolution',tile:tiles.includes(game.supreme)?game.supreme:tiles[0]};
    }
    if(game.phase==='secondChance'){
      const left=maxProgress(game)-Math.max(...actor.pawns.map(x=>x.pos));
      return {type:'second-chance',retry:game.raw!==left&&(game.raw>left||game.raw<4)};
    }
    if(hasVariantCards(game)&&game.phase==='roll'){
      const card=botCard(game,actor,canCard,targetsFor);
      if(card)return card;
    }
    return variantBot(game,actor,geometryFor(game),movable,globalPosition,maxProgress(game));
  }
  const p=game.helping?current(game):actor;
  const opts=cooperation(game);
  if(game.duplas&&game.phase==='roll'&&!game.rolled&&!game.cardUsed&&!game.helping){
    const ally=partner(game,p);
    const request=p.note?.round>=game.round-1?p.note.text:null;
    if(request===signals[1]&&opts.gift){
      return {type:'gift',index:0};
    }
    if(request===signals[0]){
      for(const id of ['shield','mirror']){
        if(!canCard(game,id))continue;
        const targets=targetsFor(game,id).filter(t=>t.player===ally.id);
        const best=targets.sort((a,b)=>b.pos-a.pos)[0];
        if(best){
          return {type:'card',id,target:{player:ally.id,index:best.index}};
        }
      }
    }
  }
  if(opts.gift&&p.hand.length===3&&!partner(game,p).hand.length)return {type:'gift',index:0};
  if(opts.cover){
    const cover=pairChoices(game,'cover').find(c=>p.pawns[c.index].pos+14<partner(game,p).pawns[c.other].pos);
    if(cover)return cover;
  }
  if(opts.share){
    const ally=partner(game,p);
    const canFinish=who=>movable(game,who).some(i=>who.pawns[i].pos>=0&&who.pawns[i].pos+game.die===maxProgress(game));
    if(!movable(game).length||(!canFinish(p)&&canFinish(ally)))return {type:'share'};
  }
  const timed=timedAction(game,now);
  if(timed)return timed;
  if(game.phase==='fortune')return {type:'fortune-roll'};
  if(game.phase==='drawResult')return null;
  if(game.phase==='draw'){
    if(now<game.draw.chooseAt)return null;
    if(game.draw.selection!==null||now>=game.draw.deadline)return {type:'draw-confirm'};
    const order=shuffleOrder(game.draw);
    const index=referenceRules(game)?order.map((id,index)=>({index,value:drawCardValue(game,id)+rng()}))
      .sort((a,b)=>b.value-a.value)[0].index:Math.floor(rng()*order.length);
    return {type:'draw-pick',index};
  }
  if(game.phase==='exchange'){
    if(referenceRules(game)){
      const weakest=p.hand.map((id,index)=>({index,value:drawCardValue(game,id)})).sort((a,b)=>a.value-b.value)[0];
      return {type:'draw-exchange',index:drawCardValue(game,game.draw.offer)>weakest.value+1?weakest.index:null};
    }
    return {type:'draw-exchange',index:Math.floor(rng()*p.hand.length)};
  }
  if(game.phase==='secondChance')return {type:'second-chance',retry:game.raw<4};
  if(game.phase==='duel') return {type:game.duel.outcome?'duelClose':'duelRoll'};
  if(game.phase==='roll'){
    if(referenceRules(game))return referenceBotCard(game,rng)??{type:'roll'};
    const candidates=p.hand.filter(id=>id!=='swap' && canCard(game,id));
    if(candidates.length && rng()<.42){
      const id=pick(candidates,rng), targets=targetsFor(game,id);
      return {type:'card',id,target:targets.length?pick(targets,rng):undefined};
    }
    return {type:'roll'};
  }
  const choices=movable(game);
  if(!choices.length) return canCard(game,'reroll') ? {type:'card',id:'reroll'} : {type:'pass'};
  const board=geometryFor(game);
  const score=i=>{
    const pawn=p.pawns[i];
    if(pawn.pos<0) return 25+p.pawns.filter(x=>x.pos<0).length;
    const end=pawn.pos+game.die;
    if(end===maxProgress(game)) return 100;
    const tile=end<laneEntry(board) ? (board.start[p.socket]+end)%board.route.length : null;
    if(!isSafe(game,tile)){
      if(enemy(game,p).some(other=>other.pawns.some(piece=>globalPosition(game,other,piece)===tile&&
        !piece.shield&&!houseShielded(other,piece)&&!fortress(game,other,piece))))return 65;
      if(game.duplas&&partner(game,p).pawns.some(piece=>globalPosition(game,partner(game,p),piece)===tile))return 42;
    }
    return end/4+(isSafe(game,tile)?5:0);
  };
  return {type:'move',index:[...choices].sort((a,b)=>score(b)-score(a))[0]};
}

export function viewGame(game,playerId){
  const visible={...game,players:game.players.map(p=>p.id===playerId?p:{...p,hand:Array(p.hand.length).fill(null)})};
  for(const p of visible.players)if(p.id!==playerId)delete p.note;
  if(game.auction)visible.auction={tile:game.auction.tile,queue:game.auction.queue};
  if(game.draw&&game.draw.player!==playerId)visible.draw={player:game.draw.player};
  return visible;
}
