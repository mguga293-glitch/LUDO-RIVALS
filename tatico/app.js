import {newCapture,prepareCaptures} from './capture-art.js';
import {illustrated,prepareIllustrations} from './illustrated-fx.js';
import {previewEffect,paintEffects} from './pawn-fx.js';
import {recordJourney,progress,calendar,remaining,dailyReward,peakRating} from './progression.js';
import {profileView,missionsView,seasonView,homeJourney,seasonLabel} from './journey.js';
import {cardCue,previewSpell,prepareSpells,seatAnchor} from './flair.js';
import {renderTable} from './mesa.js';
import {club} from './club.js';
import {badge as impactIcon,mascot,frame,paintMenuIcons} from './impact.js';
import {initMarket} from './market.js';
import {cups,eventRows,eventOptions} from './events.js';
import {advanced,simpleTycoon,legacyGuide,treasureAt,level,buildings,rent,cost,lots,nextIncome,guides,ghost,market,net,revolution,canStand} from './challenges.js';
import {powers,teamExtras,specialAction,tally,records} from './season-ui.js';
import {celebrate,ghostArt,react} from './celebrations.js';
import {hasVariantCards,variantDecks,modeDeck,specialCards,handGuide,lockedCrown} from './variant-cards.js';
import {claimPrize,dice,titleName} from './premios.js';
import {rewardName} from './colecao.js';
import {weekly} from './semana.js';
import {mix,play as playSfx,hush} from './som.js';
import {feedback,previewHold,flourish} from './ritmo.js';
import {localBot,levels} from './tactics.js';
import {variants,variantOf,variantDetail,variantScore,lives,owned,circuit} from './variants.js';
import {checkpoint,restore,resumeDraw,saveKey} from './checkpoint.js';
import {partner,cooperation,signals,fortress} from './game.js';
import {actorFor,boardEmojiLifetime,geometryFor,CARD,CARDS,canCard,canDiscard,cardInfo,colorsForCount,createGame,current,currentBoardLayout,currentRulesVersion,drawTiming,EMOJIS,followsRegulation,getColor,handLimit,houseShielded,houseShieldRounds,maxProgress,mirrorRounds,movable,pawnEffectTiming,pawnTiming,perform,positionOf,REACTIONS,referenceRules,standing,starterCards,targetsFor,tileRole,timedAction} from './game.js';
import {icons,paintEstate,paintBoard,paintPawn,preloadBoardArt} from './art.js';
import {unlocks,wear,appearance,categories,defaults,items as shopItems,localPoints,rankRules} from './cosmetics.js';
import {animateBoard,animatePopup,canAnimate,diceDuration,nativePopupExit,reducedMotion,stopPopupMotion} from './motion.js';
import {emblemPath,rankProgress,rankTiers,rankedModes,rankedPreset,isRankMode} from './ranks.js';
import {webOnlineServer,webLocalOnly} from './hosting.js';

const localOnly=webLocalOnly || location.protocol==='file:' || document.documentElement.hasAttribute('data-local-only');
const $=id=>document.getElementById(id);
const orientationNotice=$('orientation-notice');
const landscapePhone=window.matchMedia?.('(orientation: landscape) and (pointer: coarse) and (hover: none)');
const appBadges={dice:6,chat:21,ranked:8,trophy:3,cards:1,gift:23,shield:25,people:11,book:12,coin:5};
const icon=id=>Object.hasOwn(appBadges,id)?impactIcon(appBadges[id]):'<span data-icon="'+id+'" aria-hidden="true"></span>';
const art=i=>'./assets/art-'+i+'.webp';
const cardArt=card=>'./assets/cartas/'+card.artwork+'.webp?v=146';
const cardBack=cardArt({artwork:'verso'});
const backImage='<img src="'+cardBack+'" alt="" width="525" height="815" draggable="false">';
const emojiAsset=group=>'./assets/emojis/'+group+'.webp';
const esc=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function browserStorage(name){
  try{return window[name];}catch{return null;}
}
const localStore=browserStorage('localStorage');
const sessionStore=browserStorage('sessionStorage');
const stored=(key,fallback,place=localStore)=>{
  try{return JSON.parse(place?.getItem(key))??fallback;}catch{return fallback;}
};
const keep=(key,value,place=localStore)=>{try{place?.setItem(key,JSON.stringify(value));}catch{}};
const makeProfile=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
const savedSettings=stored('ludo-settings',{});
const settings={
  name:'Você',vibration:false,color:'blue',profile:makeProfile(),
  ...savedSettings,
  effectsVolume: volume(savedSettings.effectsVolume ?? (savedSettings.sound===false?0:75)),
  musicVolume: volume(savedSettings.musicVolume ?? (savedSettings.music?45:0))
};
mix(settings.effectsVolume);
keep('ludo-settings',settings);
function volume(value){
  const level=Number(value);
  return Number.isFinite(level)?Math.min(100,Math.max(0,Math.round(level))):0;
}
const recordKey='ludo-historico-v111-'+settings.profile;
const readStats=()=>stored(recordKey,{modes:{},recent:[]});
let chosenTrack='';
let recordMode='all',lastResult=null,profileSection='summary';
function viewPath(id){
  const stats=readStats();
  if(id==='titles')stats.seenTitles=progress(stats).medals.filter(t=>t.ready).map(t=>t.id);
  if(id==='season')stats.seenSeason=calendar().id;
  if(id==='titles'||id==='season'){keep(recordKey,stats);homeJourney(stats,wallet);}
  if(id!=='season')profileSection=id;
}
function recordPeak(scores=rankScores){
  const data=readStats();
  const peak=peakRating(data,localOnly?{local:leaguePoints()}:scores);
  if(peak&&peak!==data.peak){data.peak=peak;keep(recordKey,data);
    wallet.owned=unlocks(wallet.owned,peak.points);
    if(modal==='shop')arenaStore.refresh();}
}
function receiveReward(button){
  button.disabled=true;
  const {action,day}=button.dataset;
  changeWallet(state=>dailyReward(state,readStats(),day,action.slice(6))).then(value=>{
    if(modal==='daily')refreshModal();
    if(value)message('Você recebeu '+value+' fichas!');
  });
}

function saveResult(){
  if(!game.winner||!advanced(game))return;
  const online=kind==='online',p=online?viewer():localProfilePlayer();
  const key=online?room.code+'-'+room.me+((room.match||1)>1?'-'+room.match:''):game.matchId;
  if(!p||p.withdrawn)return;
  const stats=readStats();
  const result=tally(stats,game,p,key);
  if(!result)return;
  const type=game.event?'cup':online&&room.options.ranked?'ranked':kind;
  result.earned=recordJourney(stats,game.duplas?'duplas':game.mode,result,type);
  const skin=game.matchPawn||playerLooks(p).pawns;
  stats.mastery??={};
  stats.mastery[skin]=(stats.mastery[skin]||0)+1;
  lastResult=result;keep(recordKey,stats);
}
const walletKey='ludo-wallet';
const unlimitedCoins=document.documentElement.hasAttribute('data-unlimited-coins');
const coinBalance=state=>unlimitedCoins?Infinity:state.coins;
let wallet=readWallet();
let screen='home', matchStarted=false;

function readWallet(fallback=null){
  const saved=stored(walletKey,fallback);
  const unlocked=Array.isArray(saved?.owned)?saved.owned.filter(id=>typeof id==='string'):[];
  const owned=unlocks(unlocked,readStats().peak?.points);
  const coins=Number.isSafeInteger(saved?.coins)&&saved.coins>=0?saved.coins:120;
  const equipped=appearance(saved?.equipped??{frames:saved?.frame});
  for(const [category,item] of Object.entries(equipped))if(!owned.includes(item))equipped[category]=defaults[category];
  // Guarde o histórico de compras retiradas fora dos itens que podem ser usados.
  const archived=new Set(Array.isArray(saved?.archived)?saved.archived.filter(id=>typeof id==='string'):[]);
  for(const id of unlocked)if(!owned.includes(id)&&/^(trail-|hit-|aura-|sparks$|frost$|turbo$|victory-stars$)/.test(id))archived.add(id);
  return {coins,owned,equipped,prizes:saved?.prizes??{},claims:saved?.claims??{},...(archived.size?{archived:[...archived]}:{})};
}

async function changeWallet(change){
  const apply=()=>{
    const latest=readWallet(wallet);
    const result=change(latest);
    wallet=latest;
    keep(walletKey,wallet);
    return result;
  };
  const result=navigator.locks
    ? await navigator.locks.request(walletKey,apply).catch(apply)
    : apply();
  renderProfile();
  return result;
}

const matchesPerLevel=5;
const rankCacheKey='ludo-ranked-by-mode';
const pointsFormat=new Intl.NumberFormat('pt-BR');
const formatPoints=points=>pointsFormat.format(points);
const validPoints=points=>Number.isSafeInteger(points)&&points>=0;
const cachedRank=stored(rankCacheKey,null);

function leaguePoints(){
  if(!localOnly)return rankScores[rankMode]??rankRules.start;
  const table=stored('ludo-local-ranking',{});
  return rankRules.start+localPoints(table[settings.name.toLocaleLowerCase('pt-BR')]);
}
function renderLeague(){
  const points=leaguePoints();
  const {tier,next,percent}=rankProgress(points);
  if(!localOnly){
    document.querySelector('.league-kicker').textContent=modes[rankMode][0];
    document.querySelector('.ranked-choice strong').textContent=queueMode?'Fila '+queueWaiting+'/'+rankedPreset(queueMode).count:'Ranqueada';
    document.querySelector('.ranked-choice small').textContent=queueMode?'Buscando…':liveRanked()?'Em partida':'4 jogadores';
  }
  $('league-stage').dataset.tier=tier.id;
  const emblem=$('league-emblem');
  const path=emblemPath(tier);
  if(emblem.getAttribute('src')!==path)emblem.src=path;
  $('home-title').textContent=tier.name;
  $('league-points').textContent=formatPoints(localOnly?points-rankRules.start:points)+' pts';
  $('league-progress-bar').value=percent;
  $('league-next').textContent=next?'Faltam '+formatPoints(next.minimum-points)+' pts para '+next.name:'Liga máxima alcançada';
  const division=localOnly?'Liga local':modes[rankMode][0];
  $('league-emblem-button').setAttribute('aria-label',division+', '+tier.name+', '+formatPoints(localOnly?points-rankRules.start:points)+' pontos. Ver divisões.');
}

function updateLeague(mode,points){
  if(!isRankMode(mode))return;
  rankMode=mode;
  if(validPoints(points))rankScores[mode]=points;
  keep(rankCacheKey,{profile:settings.profile,mode,scores:rankScores});
  recordPeak();
  renderLeague();
}


function renderProfile(){
  if(screen==='home')homeJourney(readStats(),wallet);
  const photo=shopItems[wallet.equipped.photos].asset;
  $('lobby-photo').src=wallet.equipped.photos==='default-photo'?'./assets/avatar-adventurer.webp':photo;
  $('lobby-avatar').dataset.frame=wallet.equipped.frames;
  const balance=unlimitedCoins?'∞':wallet.coins;
  $('lobby-balance').textContent=balance;
  $('lobby-balance').classList.toggle('large-balance',String(balance).length>4);
  $('lobby-wallet').setAttribute('aria-label',unlimitedCoins?'Loja, fichas ilimitadas':'Loja, saldo de '+balance+' fichas');

  const ranking=stored('ludo-local-ranking',{});
  const nameKey=settings.name.toLocaleLowerCase('pt-BR');
  const record=Object.hasOwn(ranking,nameKey)?ranking[nameKey]:null;
  const completed=record?.partidas??0;
  const progress=completed%matchesPerLevel;

  $('lobby-player').textContent=settings.name;
  const level=1+Math.floor(completed/matchesPerLevel);
  $('lobby-level').textContent=level;
  $('lobby-level').classList.toggle('high-level',level>=100);
  $('lobby-profile').setAttribute('aria-label','Perfil de '+settings.name+', nível '+level+', '+progress+' de '+matchesPerLevel+' partidas.');
  $('lobby-level-count').textContent=progress+'/'+matchesPerLevel;
  $('lobby-progress').max=matchesPerLevel;
  $('lobby-progress').value=progress;
  renderLeague();
}

function showScreen(next){
  if(next==='match'&&!matchStarted){open('setup');return;}
  if(next==='home')stopPresentation();
  screen=next;
  document.body.dataset.screen=next;
  close();
  const home=next==='home';
  $('home-screen').hidden=!home;
  $('match-screen').hidden=home;

  render();
  if(!$('dialog').open)$(home?'home-title':'match-title').focus({preventScroll:true});
  window.scrollTo(0,0);
}

const defaultNames={red:'Capitão Rubi',green:'Mestre Folha',yellow:'Oliver',blue:'Maré',purple:'Ametista',orange:'Faísca'};
let setup={mode:'turbo',level:'normal',board:'square',count:4,kind:'bots',color:settings.color};
let kind='bots', game=localGame(), room=null, localChat=[], tab=localOnly?'local':'online', bookTab='modes', bookMode='classic';
let deckTab='all',catalogMode='all',bookOverview=false;
const catalogCards=[...CARDS,...specialCards];
let modal='', selected=null, selectedCard=null, gameRanked=false, timer=null, toastTimer=null, onlineBusy=false, boardPainted='', prevRoll='', userClosedWin=false;
let pendingExit=null;
let localEmojis=[], emojiSending=false;
let audio, musicTimer, musicIndex=0;
let networkTail=Promise.resolve(), networkGeneration=0, networkTimer=null, queueMode='', queueWaiting=0;
let rankMode=cachedRank?.profile===settings.profile&&isRankMode(cachedRank.mode)?cachedRank.mode:'turbo';
const rankScores={};
if(cachedRank?.profile===settings.profile){
  for(const id of Object.keys(rankedModes))if(validPoints(cachedRank.scores?.[id]))rankScores[id]=cachedRank.scores[id];
}
let rankSynced=false,boardMode=rankMode,hasLegacy=false,legacyRecord=null;
const arenaStore=initMarket($('arena-market'),{
  state:()=>wallet,preview:itemPreview,unlimited:unlimitedCoins,
  pawnColors:colorsForCount(6),currentColor:()=>settings.color,
  paint:(c,color)=>paintPawn(c,getColor(color||settings.color),c.dataset.previewPawn),
  purchase:selectItem,back:()=>backPanel(true)
});
let drawTimer=null, serverClockOffset=0, suspendedAt=null;
const dropPreview=previewHold($('pieces'),()=>screen==='match'&&!selected&&localActor()&&!modal&&game.phase==='move'&&movementTimer===null?game:null);
let stopFeedback,comboKey='',comboCount=0;
let presentedSerial=0, movementTimer=null, boardMotion=null, duelRolling=null;
const pawns=new Map();

if(localOnly){
  const social=$('social-link');
  social.dataset.open='records';social.title='Recordes';social.setAttribute('aria-label','Recordes');
  social.querySelector('i').className='arena-icon ico-14';social.querySelector('span').textContent='Recordes';
  const nav=document.querySelector('.lobby-modes');
  nav.setAttribute('aria-label','Formas de jogar');
  for(const [i,button] of [...nav.children].slice(0,2).entries()){
    button.removeAttribute('data-open');
    button.dataset.action=i?'start-friends':'start-training';
    button.querySelector('.arena-icon').className='arena-icon ico-'+(i?11:10);
    button.querySelector('strong').textContent=i?'Mesa local':'Treino';
    button.querySelector('small').textContent=i?'Com amigos':'Contra bots';
  }
  document.querySelector('.league-kicker').textContent='Liga local';
}
function localGame(){
  const colors=colorsForCount(setup.count);
  const first=colors.find(c=>c.id===setup.color)||colors[0];
  const players=[first,...colors.filter(c=>c!==first)].slice(0,setup.count).map((c,i)=>({
    id:'p'+i,color:c.id,name:i===0?settings.name:setup.kind==='bots'?defaultNames[c.id]:'Jogador '+(i+1),bot:i>0&&setup.kind==='bots'
  }));
  const match=createGame({...setup,players,tuned:true});
  if(setup.kind==='bots')match.level=setup.level;
  return match;
}
const localProfilePlayer=()=>game.players.find(player=>player.id==='p0');
function playerLooks(player){
  if(kind==='online'&&room){
    const look=appearance(room.members.find(member=>member.id===player.id)?.looks);
    // Salas antigas podem ainda não conhecer os dois espaços de efeitos.
    if(player.id===room.me)return {...look,effects:wallet.equipped.effects,captures:wallet.equipped.captures};
    return look;
  }
  return player.id===localProfilePlayer()?.id?wallet.equipped:appearance();
}
function avatar(player,look){
  const color=getColor(player.color);
  const equipped=look??(player.looks?appearance(player.looks):playerLooks(player));
  const isHuman=player.id===localProfilePlayer()?.id||!!player.looks||!!look||kind==='online'&&!!room?.members.some(m=>m.id===player.id);
  const extraAvatars={orange:'./assets/avatar-robot.webp',purple:'./assets/avatar-owl.webp'};
  const asset=isHuman?(equipped.photos==='default-photo'?'./assets/avatar-adventurer.webp':shopItems[equipped.photos].asset):extraAvatars[player.color]??art(color.avatar);
  return '<span class="avatar" data-frame="'+equipped.frames+'" style="--avatar-bg:'+color.light+';--avatar-border:'+color.ink+'"><img src="'+asset+'" alt=""></span>';
}
let lobbyNotice;
function message(text){
  if($('dialog').open&&$('dialog').hasAttribute('data-club')){
    communityUI.announce(text);
    return;
  }
  if($('dialog').open&&modal==='lobby'){
    const head=$('dialog-head');
    let notice=head.querySelector('.lobby-notice');
    if(!notice){
      notice=document.createElement('span');
      notice.className='lobby-notice';
      notice.setAttribute('role','status');
      head.append(notice);
    }
    notice.textContent=text;
    clearTimeout(lobbyNotice);
    lobbyNotice=setTimeout(()=>notice.remove(),text.length>32?3500:2200);
    return;
  }
  const toast=$('toast');
  if($('dialog').open) $('dialog').append(toast);
  else document.body.append(toast);
  toast.textContent=text;
  toast.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{toast.hidden=true;},3600);
}
function sound(tone='normal'){
  if(settings.vibration&&tone==='roll')navigator.vibrate?.(28);
  playSfx(tone);
}
function music(){
  clearInterval(musicTimer);
  musicTimer=null;
  if(!settings.musicVolume || document.hidden)return;
  try{
    audio ||= new (window.AudioContext||window.webkitAudioContext)();
    const chords=[[48,55,64,67],[45,52,60,64],[41,48,57,60],[43,50,59,62]];
    const melody=[72,76,79,0,76,72,69,0,69,72,76,74,0,67,71,0,76,79,84,83,81,76,72,0,77,76,72,69,71,74,67,0];
    function pluck(note,delay,amplitude,length){
      const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;
      o.type='sine';o.frequency.value=440*2**((note-69)/12);
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(Math.max(.001,amplitude*settings.musicVolume/100),t+.025);
      gain.gain.exponentialRampToValueAtTime(.0001,t+length);
      o.connect(gain);gain.connect(audio.destination);o.start(t);o.stop(t+length);
    }
    const play=()=>{
      if(audio.state!=='running')return;
      const beat=musicIndex++%32;
      const chord=chords[Math.floor(beat/4)%4];
      pluck(chord[[0,2,1,3][beat%4]],0,.048,.78);
      if(beat%4===0)pluck(chord[0]-12,0,.035,1.24);
      if(melody[beat])pluck(melody[beat],.08,.022,.64);
    };
    audio.resume().then(play).catch(()=>{});
    musicTimer=setInterval(play,630);
  }catch{}
}
document.addEventListener('pointerdown',()=>{if(!musicTimer&&settings.musicVolume)music();},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInterval(musicTimer);musicTimer=null;}else if(audio)music();});
const cupPaused=()=>room?.options.onlineOnly&&!room.game?.winner&&room.members.some(m=>!m.connected&&!m.out);
const localActor=()=>{
  if(cupPaused())return false;
  const p=actorFor(game);
  return kind==='online' ? p.id===room?.me && !p.bot : !p.bot;
};
const viewer=()=>kind==='online'?game.players.find(p=>p.id===room?.me):kind==='local'?current(game):localProfilePlayer();
const activeTarget=()=>selected&&CARD[selected.id].target!=='plot'?targetsFor(game,selected.id,selected.source):[];

function die(value,animated=false){
  const faceIndex=Math.min(value||5,6)-1;
  const column=(faceIndex % 2)*6;
  const row=1+Math.floor(faceIndex/2);
  return '<div class="die'+(animated?' rolling':'')+(value?'':' die-ready')+'" role="img" aria-label="'+
    (value?'Dado: '+value:'Dado pronto')+'" style="--die-column:'+column+';--die-row:'+row+'"></div>'+
    (value>6?'<b class="dice-bonus" aria-hidden="true">+'+(value-6)+'</b>':'');
}
function diceScene(n,animated){
  const rolling=animated?' dice-scene-rolling':'';
  const timing=animated?' style="--roll-duration:'+diceDuration+'ms"':'';
  return '<div class="dice-scene'+rolling+'"'+timing+'>'+
    '<img class="dice-deco" src="./assets/icons/star.webp" alt="">'+die(n,animated)+'<img class="dice-deco two" src="./assets/icons/star.webp" alt=""></div>';
}

function paintPieces(locked,recordPositions){
  const host=$('pieces'), keepKeys=new Set();
  const p=current(game);
  const valid=new Set(!locked&&!selected&&localActor()?movable(game):[]);
  const targets=locked?[]:activeTarget();
  if(game.mode!=='classic')prepareSpells();
  const sprites=new Map();
  const countAt=new Map();
  const playing=!game.winner&&!['won','interval','eventBreak'].includes(game.phase);
  const onStar=game.board==='hex'&&game.layout===currentBoardLayout;
  const totals=new Map(),positions=new Map();
  const goal=circuit(game)?null:maxProgress(game);
  const looks=new Map(game.players.map(player=>[player,playerLooks(player)]));
  if(onStar)for(const player of game.players)for(const [index,pawn] of player.pawns.entries()){
    if(player.withdrawn||pawn.life===0)continue;
    const point=positionOf(game,player,index);
    positions.set(pawn,point);
    const place=point.join(',');
    totals.set(place,(totals.get(place)||0)+1);
  }
  for(const player of game.players) for(const [index,pawn] of player.pawns.entries()){
    const key=player.id+':'+index;
    const [x,y]=positions.get(pawn)??positionOf(game,player,index);
    const place=x+','+y;
    const overlap=countAt.get(place)||0;
    const hidden=!!player.withdrawn||pawn.life===0;
    if(!onStar||!hidden)countAt.set(place,overlap+1);
    keepKeys.add(key);
    let piece=pawns.get(key);
    const look=looks.get(player);
    if(!piece){
      piece=document.createElement('button');
      piece.type='button';piece.className='pawn';piece.dataset.pawn=key;
      const canvas=document.createElement('canvas');
      canvas.setAttribute('aria-hidden','true');
      piece.append(canvas);
      for(const cls of ['pawn-ice pawn-ice-back','pawn-ice pawn-ice-front','pawn-ice pawn-ice-crack','pawn-guard']){
        const layer=document.createElement('span');
        layer.className=cls;
        layer.setAttribute('aria-hidden','true');
        piece.append(layer);
      }
      const trail=document.createElement('span');
      trail.className='pawn-turbo-trail';
      trail.setAttribute('aria-hidden','true');
      piece.append(trail);
      const ring=document.createElement('span');
      ring.className='fortress-ring';
      ring.setAttribute('aria-hidden','true');
      piece.append(ring);
      host.append(piece);pawns.set(key,piece);
    }
    if(piece.dataset.skin!==look.pawns||piece.dataset.team!==player.color){
      paintPawn(piece.firstElementChild,getColor(player.color),look.pawns);
      piece.dataset.skin=look.pawns;piece.dataset.team=player.color;
    }
    if(piece.dataset.position!==String(pawn.pos))piece.dataset.position=pawn.pos;
    if(piece.dataset.effect!==look.effects){
      piece.dataset.effect=look.effects;
      if(illustrated(shopItems[look.effects]?.theme))prepareIllustrations(shopItems[look.effects].theme);
    }
    if(piece.dataset.impact!==look.captures){
      piece.dataset.impact=look.captures;
      if(newCapture(shopItems[look.captures]?.theme))prepareCaptures(shopItems[look.captures].theme);
    }
    const legal=(player.id===p.id&&valid.has(index))||targets.some(t=>t.player===player.id&&t.index===index);
    const arrived=goal!==null&&pawn.pos===goal;
    piece.classList.toggle('celebrating',arrived&&playing&&!hidden);
    let offX=0,offY=0;
    const total=totals.get(place)||1;
    piece.toggleAttribute('data-stack',onStar&&total>1);
    if(onStar&&total>1){
      // A pilha permanece centrada na casa, mesmo quando há mais de uma cor.
      const cols=Math.ceil(Math.sqrt(total)),rows=Math.ceil(total/cols);
      const row=Math.floor(overlap/cols),inRow=Math.min(cols,total-row*cols);
      offX=(overlap%cols-(inRow-1)/2)*.022/(cols-1);
      offY=rows>1?(row-(rows-1)/2)*.017/(rows-1):0;
    }else if(!onStar&&overlap){
      offX=[-.012,.014,-.021,.022][(overlap-1)%4];
      offY=.013+Math.floor((overlap-1)/2)*.011;
    }
    const point=[x+offX,y+offY];
    if(recordPositions&&piece.style.left){
      const previous=[Number.parseFloat(piece.style.left)/100,Number.parseFloat(piece.style.top)/100];
      sprites.set(key,{piece,previous,point});
    }
    piece.classList.toggle('small',game.board==='hex');
    piece.classList.toggle('legal',legal);
    piece.style.left=(point[0]*100)+'%';
    piece.style.top=(point[1]*100)+'%';
    piece.style.setProperty('--piece-depth',Math.round((y+offY)*1000));
    if(piece.disabled===legal)piece.disabled=!legal;
    if(piece.hidden!==hidden)piece.hidden=hidden;
    if(pawn.life&&game.target>1&&(pawn.pos>=0||pawn.life<game.target)){
      if(piece.dataset.life!==String(pawn.life))piece.dataset.life=pawn.life;
    }else if(piece.hasAttribute('data-life'))delete piece.dataset.life;
    const shielded=pawn.shield==='shield'||houseShielded(player,pawn);
    const fortified=fortress(game,player,pawn);
    piece.toggleAttribute('data-fortress',fortified);
    piece.toggleAttribute('data-frozen',!!pawn.frozen);
    piece.toggleAttribute('data-guard',shielded);
    const state=pawn.frozen?(shielded?' congelado e protegido':' congelado'):
      shielded?' protegido':arrived?' na chegada':pawn.pos<0?' na base':' na rota';
    const label='Peão '+(index+1)+', '+player.name+', '+getColor(player.color).name+','+state+(fortified?', fortaleza':'')+(pawn.life?', vidas '+pawn.life:'');
    if(piece.getAttribute('aria-label')!==label){
      piece.setAttribute('aria-label',label);
      piece.title=label;
    }
  }
  for(const [key,el] of pawns)if(!keepKeys.has(key)){el.remove();pawns.delete(key);}
  return sprites;
}

function stopPresentation(){
  clearTimeout(movementTimer);
  movementTimer=null;
  dropPreview();
  stopFeedback?.();stopFeedback=null;
  boardMotion?.stop();
  boardMotion=null;
  duelRolling=null;
}

function resetPresentation(){
  suspendedAt=null;
  comboKey='';comboCount=0;
  stopPresentation();
  $('board-emojis').replaceChildren();
  presentedSerial=game.serial;
  prevRoll='';
}

function playPresentation(events,sprites,rolling,cue){
  duelRolling=events.find(event=>event.kind==='duel-roll')?.player??null;
  let delay=duelRolling?diceDuration:rolling?pawnTiming.rollLead:0;
  const dialog=$('dialog');
  if(!rolling&&!duelRolling&&!dialog.open&&(cue||events.some(event=>pawnEffectTiming[event.kind]))){
    for(const animation of dialog.getAnimations()){
      const remaining=animation.effect?.getComputedTiming().endTime-Number(animation.currentTime);
      if(Number.isFinite(remaining))delay=Math.max(delay,remaining);
    }
  }
  boardMotion=animateBoard($('pieces'),game,events,sprites,delay,cue);
  stopFeedback=feedback($('pieces'),boardMotion,game,cue,delay,settings.vibration,comboCount,false);
  const duration=Math.max(boardMotion.duration,rolling||duelRolling?diceDuration:0);
  movementTimer=setTimeout(()=>{
    movementTimer=null;
    duelRolling=null;
    if(screen==='match')render();
  },duration);
}

const circuitGuide='Cada jogador começa com dois peões na rota. Tire 6 para liberar outro e ganhar uma rolagem extra, até duas rolagens normais por turno. Sem peões na rota, qualquer dado libera um peão. As saídas e as estrelas são seguras. Fora do Torneio, os peões dão voltas sem entrar no centro.';
function raceNumber(){
  return Math.min(game.target,game.stages.length+Number(game.phase!=='interval'&&!game.winner));
}
function modeGoal(g){
  if(g.mode==='survival')return g.target+(g.target===1?' vida':' vidas')+' por peão';
  return g.target+' '+variantOf(g).unit;
}
function variantBoard(spec,actor){
  const focus=game.winner||game.phase==='interval'?standing(game)[0]:actor;
  const chip=$('mode-chip');
  chip.innerHTML=icon(game.mode==='survival'?'heart':spec.icon)+esc(game.mode==='survival'?lives(focus)+(lives(focus)===1?' vida':' vidas'):variantScore(game,focus))+' ▾';
  chip.setAttribute('aria-haspopup','dialog');
  chip.disabled=false;
  chip.onclick=()=>open('players');
  $('match-title').textContent=spec.name;
  $('match-title').classList.add('variant-title');
  const title=game.mode==='tournament'?'CORRIDA '+raceNumber()+'/'+game.target:'RODADA '+game.round;
  $('round').textContent=title;
  const info={
    king:'Coroas · '+owned(game,focus)+' · Meta '+game.target+' pts',
    survival:game.round>=12?'Tempestade ativa':'Tempestade na rodada 12',
    tycoon:'Terrenos · '+owned(game,focus)+' · Meta '+game.target,
    tournament:'Rodada '+game.round+' · 1 peão no centro'
  };
  if(advanced(game)){
    if(game.supreme!=null)info.king='Coroa Suprema · 3 pontos';
    if(revolution(game,actor).length)info.king='Revolução disponível ↑';
    if(canStand(game,actor))info.survival='Último Fôlego disponível ↑';
    if(game.round>=16&&!canStand(game,actor))info.survival='Tempestade intensa';
    if(ghost(game,viewer()))info.survival='Fantasma · Torça com emojis';
    if(game.mode==='tycoon'){
      if(simpleTycoon(game))info.tycoon='Meta 50 · Renda na '+nextIncome(game)+'ª';
      else if(focus.debt)info.tycoon='Líquido '+net(focus)+' · Meta '+game.target;
      else if(market(game).price!==4)info.tycoon=market(game).name+' · Terreno '+market(game).price;
      else info.tycoon='Gestão no saldo ↑ · Meta '+game.target;
    }
  }
  if(game.phase==='interval')info.tournament='Líder · '+focus.points+' pts';
  $('board-key').innerHTML='<span><i style="background:'+getColor(focus.color).hex+'"></i>'+getColor(focus.color).name+'</span><span>'+info[game.mode]+'</span>';
  const picking=selected&&CARD[selected.id].target==='plot';
  const valid=selected?.revolt?revolution(game,actor):picking?targetsFor(game,selected.id).map(t=>t.index):[];
  $('territory').innerHTML=Object.entries(game.plots).map(([tile,id])=>{
    const owner=game.players.find(p=>p.id===id);
    const label=(game.mode==='king'?'Coroa':buildings[level(game,tile)])+' '+tile+' · '+(owner?getColor(owner.color).name+(simpleTycoon(game)?' · Aluguel '+rent(game,tile):''):'Livre');
    if(valid.includes(Number(tile))){
      const [x,y]=geometryFor(game).route[tile];
      return '<button type="button" data-crown="'+tile+'" aria-label="'+label+'" style="left:'+100*x+'%;top:'+100*y+'%"></button>';
    }
    return '<span role="img" aria-label="'+label+(lockedCrown(game,Number(tile))?' · blindada':'')+'"></span>';
  }).join('')+(simpleTycoon(game)?geometryFor(game).route.map((_,i)=>treasureAt(game,i)?'<span role="img" aria-label="Baú '+i+' · 2 a 5 moedas"></span>':'').join(''):'');
}
function variantTable(){
  return '<section class="variant-table"><h3>'+variantOf(game).name+' · '+modeGoal(game)+'</h3>'+
    standing(game).map((p,i)=>'<div class="variant-row'+(p.id===actorFor(game).id&&!game.winner?' playing':'')+'">'+
      '<b>'+(i+1)+'º</b>'+avatar(p)+'<div><strong>'+esc(p.name)+'</strong><small>'+getColor(p.color).name+' · '+variantDetail(game,p)+'</small></div><b>'+variantScore(game,p)+'</b></div>').join('')+'</section>';
}

function render(){
  if(screen==='home')renderProfile();
  const serial=game?.serial??0;
  const changed=serial!==presentedSerial;
  const consecutive=serial===presentedSerial+1;
  if(changed){$('life-choice').close();stopPresentation();presentedSerial=serial;}
  if(screen!=='match'||!game){
    icons();
    scheduleDraw();
    return;
  }
  const geom=geometryFor(game), actor=actorFor(game), viewing=viewer(), legal=movable(game);
  const regulated=followsRegulation(game);
  const animate=consecutive&&canAnimate();
  const events=animate&&game.motion?.serial===game.serial?game.motion.events:[];
  const shownDie=game.boosted?game.die:regulated?game.lastRoll?.value:game.raw;
  const rollKey=regulated?game.lastRoll?.serial:(game.raw?[game.round,game.turn,game.serial,game.raw].join(':'):'');
  const rollChanged=consecutive&&rollKey!==prevRoll&&game.lastRoll?.serial===game.serial-1;
  const rolling=animate&&rollKey!==undefined&&rollKey!==''&&rollKey!==prevRoll&&(regulated||game.history.at(-1)?.icon==='dice');
  prevRoll=rollKey;
  if(consecutive&&!document.hidden){
    const recent=game.history.filter(entry=>entry.id?.startsWith((game.serial-1)+':'));
    const effects=game.motion?.serial===game.serial?game.motion.events:[];
    const captures=effects.filter(e=>e.kind==='capture'&&e.attacker);
    if(captures.length){
      const key=game.round+':'+captures[0].attacker;
      comboCount=(comboKey===key?comboCount:0)+captures.length;
      comboKey=key;
    }
    if(!animate){
      const cast=cardCue(game,CARD);
      if(cast)playSfx(cast.id);
      if(effects.some(e=>e.kind==='finish'))playSfx('finish');
      if(effects.some(e=>e.kind==='shield-hit'))playSfx('break');
      const rival=game.players.find(p=>p.id===captures[0]?.attacker);
      if(rival){playSfx(shopItems[playerLooks(rival).captures]?.theme||'hit');if(settings.vibration)navigator.vibrate?.(28)}
      else if(!cast&&effects.some(e=>e.kind==='step'||e.kind==='start')){
        const mover=game.players.find(p=>p.id===game.motion.actor);
        if(mover)playSfx(shopItems[playerLooks(mover).effects]?.theme||'step',0,.58);
      }
    }
    if(rollChanged&&shownDie===6)playSfx('six',animate?180:0,.8);
    const tone=game.motion?.cast||effects.some(e=>['finish','capture','shield-hit'].includes(e.kind))?null:game.phase==='interval'?'finish':
      recent.some(e=>e.icon==='coin')?'coin':
      recent.some(e=>e.icon==='crown'||e.icon==='shield')?'secure':
      recent.some(e=>e.text?.startsWith('Tempestade'))?'danger':null;
    if(tone)sound(tone);
  }
  const hash=[game.board,game.layout,game.rulesVersion,game.mode,game.edition,game.trackVersion,game.offer,game.auction?.tile,game.supreme,...Object.entries(game.buildings||{}),...Object.values(game.plots||{}),...game.players.map(other=>other.color+':'+(other.armored??''))].join('-');
  if(boardPainted!==hash){
    paintBoard($('board-art'),game);
    $('board-art').parentElement.classList.toggle('hex',game.board==='hex');
    $('board-art').parentElement.classList.toggle('star-route',game.board==='hex'&&regulated);
    $('board-art').setAttribute('aria-label','Tabuleiro '+(game.board==='hex'?(regulated?'em estrela':'hexagonal'):'tradicional')+' com '+geom.route.length+' casas no percurso');
    boardPainted=hash;
  }
  const cue=animate?cardCue(game,CARD):null;
  const launching=rolling||events.length>0||!!cue;
  const sprites=paintPieces(launching||movementTimer!==null,events.length>0||!!cue);
  if(launching)playPresentation(events,sprites,rolling,cue);
  const busy=movementTimer!==null;
  const drawing=['draw','drawResult','exchange'].includes(game.phase);
  const preparingDraw=game.phase==='draw'&&(game.draw.revealAt??0)>gameNow();
  const presenting=busy&&(!drawing||preparingDraw);
  const motionActor=game.motion?.serial===game.serial?game.motion.actor:game.lastRoll?.player;
  const turnPlayer=(game.phase==='interval'&&game.players.find(q=>q.id===game.stages.at(-1)[0]))||(presenting&&game.players.find(player=>player.id===motionActor))||actor;
  $('match-kind').hidden=!!game.event;
  $('cup-score').hidden=!game.event;
  if(game.event)$('cup-score').textContent='Placar · Partida '+cupIndex(game)+'/'+game.event.rounds;
  $('match-kind').textContent=kind==='bots'?'BOTS · '+levels[game.level||'normal'][0].toUpperCase():kind==='online'?(room?.options.ranked?'RANQUEADA':'SALA ONLINE · '+room?.code):kind==='local'?'MULTIPLAYER LOCAL':'PARTIDA LOCAL';
  $('pause-local').hidden=kind==='online'||!!game.winner;
  const teamMe=kind==='local'?actor:viewing;
  const spec=variantOf(game);
  const titleBar=$('match-title');
  titleBar.classList.remove('variant-title');
  titleBar.textContent=game.duplas&&teamMe?'Dupla '+teamMe.team+' · '+pairScore(teamMe)+'/8':game.mode==='turbo'?'Turbo':'Clássico';
  const chip=$('mode-chip');
  chip.disabled=!game.duplas;
  chip.onclick=game.duplas?()=>teamPanel():null;
  if(game.duplas)chip.setAttribute('aria-haspopup','dialog');
  else chip.removeAttribute('aria-haspopup');
  if($('team-panel').open){
    if(!game.duplas||game.winner||changed)$('team-panel').close();
    else if(!busy)teamPanel($('team-panel').dataset.view);
  }
  $('mode-chip').classList.toggle('classic',game.mode==='classic');
  const pair=teamState();
  chip.innerHTML=pair?'<img src="./assets/icons/duplas.svg" alt="">Dupla · '+getColor(pair.ally.color).name+' ▾':
    icon(game.mode==='turbo'?'bolt':'dice')+(game.mode==='turbo'?'Modo Turbo':'Modo Clássico');
  $('round').textContent='RODADA '+game.round;
  $('board-key').innerHTML=game.mode==='turbo'
    ? '<span>'+icon('tile-safe')+(regulated?'Escudo':'Casa segura')+'</span><span>'+icon('tile-card')+'Estrela</span><span>'+icon('tile-event')+(regulated?'Turbo +3':'Evento')+'</span><span>'+icon('tile-duel')+'Duelo</span>'
    : '<span>'+icon('tile-start')+'Saída segura</span>'+(geom.safe.some(tile=>tileRole(game,tile)==='safe-star')?'<span>'+icon('tile-card')+'Estrela segura</span>':'');
  const pairNotice=renderPairBar(pair);
  const book=$('table-hand');
  const handAvailable=game.mode==='turbo'||hasVariantCards(game);
  book.dataset.open=handAvailable?'hand':'rules';
  book.querySelector('.table-tool-label').textContent=handAvailable?'Cartas':'Regras';
  book.querySelector('.arena-icon').className='arena-icon ico-'+(handAvailable?1:12);
  if(spec)variantBoard(spec,simpleTycoon(game)&&presenting?turnPlayer:actor);
  else $('territory').replaceChildren();
  const canAct=localActor();
  let title=canAct?(kind==='local'&&actor.name!=='Você'?'Vez de '+actor.name:'Sua vez!'):'Vez de '+actor.name;
  let hint='', label='Rolar dado', action='roll', actionIcon='dice', disabled=!canAct, tone='btn-green';
  if(game.mode==='classic'&&canAct&&game.phase==='roll'&&game.rolled&&game.lastRoll?.player===actor.id)label='Rolar de novo';
  if(!canAct&&game.phase!=='roll')hint=actor.bot?'O bot está jogando.':'Aguardando o outro jogador.';
  const moveOnBoard=game.phase==='move'&&legal.length>0&&!selected;
  if(game.phase==='move'&&!legal.length){
    label='Passar vez';action='pass';actionIcon='arrow';
    if(canAct)hint='Nenhum peão pode avançar.';
  }
  if(game.phase==='duel'){title='Hora do duelo!';label='Abrir duelo';action='duel-open';actionIcon='duel';disabled=false;tone='btn-purple';hint='Os dois competidores rolam o dado.';}
  if(drawing){
    title=game.phase==='exchange'?'Troca de carta':'Casa Estrela';
    label=game.phase==='exchange'?'Trocar carta':game.phase==='drawResult'?'Ver carta':'Escolher carta';
    action='draw-open';actionIcon='cards';disabled=!canAct||preparingDraw;tone='btn-purple';
    hint=canAct?'Resolva a escolha para continuar.':actor.name+' está escolhendo uma carta.';
  }
  if(game.phase==='fortune'){
    title='Sorte ou Azar';label='Dado especial';action='fortune-open';tone='btn-purple';
  }
  if(game.phase==='roll'&&game.bonusRoll){title='Jogada Extra';label='Rolar dado extra';}
  if(game.phase==='secondChance'){
    title='Segunda Chance';hint=canAct?'Escolha qual rolagem vale.':hint;
  }
  if(game.phase==='interval'){
    const ready=canAct||kind!=='online';
    disabled=!ready;
    const best=game.players.find(q=>q.id===game.stages.at(-1)[0]);
    title=best.name+' venceu!';
    hint=ready?'':'Aguardando o próximo jogador.';
    action='next-stage';label=ready?'Próxima corrida':'Aguarde';actionIcon='flag';
  }
  if(game.phase==='eventBreak'){
    title='Partida encerrada';hint='Confira a pontuação do torneio.';
    action='cup-score';label='Ver placar';actionIcon='trophy';disabled=false;
  }
  const bidding=['auction','trade'].includes(game.phase);
  if(bidding){
    title=game.phase==='auction'?'Leilão secreto':'Negociação';
    label=canAct?(game.phase==='auction'?'Fazer lance':'Responder'):'Aguardando';
    action='deal-open';actionIcon='coin';disabled=!canAct;
    hint=actor.bot?'O bot está avaliando.':'Vez de '+getColor(actor.color).name+'.';
  }
  if(game.phase==='purchase'){title=canAct?'Comprar terreno?':'Escolhendo…';hint=simpleTycoon(game)?'Renda +1 · Aluguel 4':'Aluguel básico de '+market(game).rent+' moedas.';}
  if(game.phase==='won'){
    const winner=game.players.find(player=>player.id===game.winner);
    title='Partida concluída';label='Ver classificação';action='win-open';actionIcon='trophy';disabled=false;tone='btn-gold';
    hint=game.event?'Fim de '+game.event.name:spec?winner.name+' venceu!':room?.changes?.reason==='abandono'?'A partida terminou por abandono.':game.duplas?'A dupla '+winner.team+' venceu com 8 peões!':winner.name+' levou os quatro peões à chegada.';
  }
  if(selected){
    title=selected.revolt?'Revolução':CARD[selected.id].name;label='Cancelar seleção';action='target-cancel';actionIcon='close';disabled=false;tone='btn-purple';
    hint=CARD[selected.id].target==='plot'?'Toque na coroa destacada.':
      selected.id==='swap'&&!selected.source?'Escolha primeiro um peão seu.':'Escolha um peão destacado para usar a carta.';
  }
  if(game.duplas&&canAct&&!selected&&['roll','move'].includes(game.phase)){
    if(game.helping)title='Ajuda final';
    if(game.shared)title='Dado recebido!';
    if(game.phase==='move'&&!legal.length&&pair?.opts.share)hint='Seu parceiro pode usar o dado.';
  }
  if(!hint&&!selected&&advanced(game)&&game.phase==='roll'&&canAct){
    if(simpleTycoon(game)&&!game.managed&&!game.repeat){
      hint=lots(game,actor).some(t=>level(game,t)<3&&cost(game,t)<=actor.points)?
        'Toque no saldo para construir.':'Baú +2 a 5 · Volta +6 moedas';
    }else if(game.mode==='tycoon'&&!game.managed&&!game.repeat)hint='Toque no saldo para abrir a gestão.';
    if(revolution(game,actor).length)hint='Toque no placar para desafiar o líder.';
    if(canStand(game,actor))hint='Toque nas vidas e ative Último Fôlego.';
  }
  const invest=game.mode==='tycoon'&&!simpleTycoon(game)&&moveOnBoard&&canAct&&!game.boosted&&actor.points>=2&&actor.pawns.some(x=>x.pos>=0);
  const waitingFor=cupPaused()&&room.members.find(m=>!m.connected&&!m.out);
  const controls=waitingFor?'':presenting&&cue?'<img class="spell-card" alt="" src="'+cardArt(CARD[cue.id])+'">':
    presenting?btn('Aguarde','','btn-purple','dice',true):game.phase==='purchase'?
    '<div class="roll-options">'+btn('Comprar · '+market(game).price,'buy','btn-green','coin',!canAct)+btn('Pular','skip-buy','btn-purple','',!canAct)+'</div>':
    invest?btn('Avançar +1 · 2 moedas','invest','btn-gold','coin'):moveOnBoard?'':game.phase==='secondChance'
    ? '<div class="roll-options">'+btn('Manter','second-keep','btn-green','check',!canAct)+btn('Rolar de novo','second-retry','btn-purple','dice',!canAct)+'</div>'
    : btn(label,action,tone,actionIcon,disabled);
  const choosingPawn=moveOnBoard&&canAct&&!presenting;
  if(choosingPawn)title='Escolha um peão';
  const turnHint=waitingFor?'Aguardando '+waitingFor.name+' voltar.':presenting?'':hint+(game.die!==game.raw?(spec?'Avanço de '+game.die+' casas.':' Total com carta: '+game.die+'.'):'');
  const allyMove=game.duplas&&game.helping&&['move','roll'].includes(game.phase);
  const turnCaption=waitingFor?'Torneio online':game.phase==='eventBreak'&&!presenting?'Intervalo do torneio':game.phase==='interval'&&!presenting?'Corrida '+game.stages.length+' concluída':allyMove&&!presenting?getColor(actor.color).name+' move '+getColor(current(game).color).name:presenting?getColor(turnPlayer.color).name:game.phase==='won'?'Resultado da mesa':getColor(actor.color).name+' joga agora';
  const turnTitle=waitingFor?'Copa em pausa':presenting?(cue?CARD[cue.id].name:'Em movimento'):title;
  $('turn-card').innerHTML=diceScene(shownDie,rolling)+'<div class="turn-content">'+
    '<div class="turn-top'+(choosingPawn&&!invest?' choosing-pawn':'')+'">'+avatar(turnPlayer)+'<div><small title="'+esc(turnCaption)+'">'+esc(turnCaption)+
    '</small><h2 title="'+esc(turnTitle)+'">'+esc(turnTitle)+'</h2></div></div>'+
    (controls?'<div class="turn-action">'+controls+'</div>':'')+
    (turnHint?'<p class="turn-hint">'+esc(turnHint)+'</p>':
      pairNotice&&!presenting?'<p class="turn-hint pair-hint">'+esc(pairNotice)+'</p>':'')+'</div>';
  $('turn-card').dataset.skin=wallet.prizes.die||'dice-base';
  if(rollChanged&&shownDie===6&&animate)$('turn-card').querySelector('.dice-scene')?.classList.add('rv-gold');
  renderTable(game,turnPlayer,{avatar,esc,pair,spec,kind});
  const cards=viewing?.hand?.length??0;
  $('hand-count').textContent=cards;
  $('hand-count').hidden=cards===0;
  icons();
  if(modal==='card-choice'&&(!selected||!canAct))close();
  if(['hand','players','activity'].includes(modal)||modal==='card'&&selectedCard?.origin==='hand')refreshModal();
  if(modal==='emojis'&&kind!=='online'&&changed)refreshEmojiPanel(true);
  if(bidding&&canAct&&!modal&&!busy&&changed)open('players');
  if(game.phase==='duel'&&((!modal&&!busy)||modal==='duel'))open('duel');
  if(modal==='duel' && game.phase!=='duel')close();
  if(game.phase==='fortune'&&canAct&&!modal&&!busy)open('fortune');
  if(modal==='fortune'&&(game.phase!=='fortune'||!canAct))close();
  if(drawing&&canAct&&!preparingDraw&&(!modal||modal==='draw'&&$('dialog').dataset.view!=='draw:'+game.phase))open('draw');
  if(modal==='draw'&&(!drawing||!canAct))close();
  if(modal==='eventScore'&&changed&&game.phase!=='eventBreak')close();
  if(game.phase==='eventBreak'&&!busy&&(!modal||modal==='eventScore'))open('eventScore');
  if(game.phase==='won'&&!busy&&(!modal||modal==='win')&&!userClosedWin)open('win');
  scheduleDraw();
  scheduleBot();
}
function cardImage(card,lazy=false){
  const src=card.artwork?cardArt(card):art(card.image);
  const size=card.artwork?' width="525" height="815"':'';
  return '<img src="'+src+'" alt="" draggable="false"'+size+(lazy?' loading="lazy"':'')+'>';
}
function smallCard(card,origin){
  return '<button type="button" class="play-card '+(card.artwork?'illustrated':card.tone)+'" data-card="'+card.id+
    '" data-origin="'+origin+'" aria-label="'+esc(card.name)+'">'+cardImage(card,origin==='catalog')+
    (card.artwork?'':'<span><strong>'+esc(card.name)+'</strong><small>'+esc(card.type)+'</small></span>')+'</button>';
}

function take(action){
  if(game.winner||cupPaused()||movementTimer!==null&&!action.type.startsWith('draw-'))return;
  if(kind==='online'){
    if(onlineBusy)return;
    onlineBusy=true;
    send({type:'action',serial:game.serial,action});
    return;
  }
  try{
    perform(game,actorFor(game).id,action);
    saveLocal();
    localRanking();saveResult();
    render();
  }catch(e){message(e.message);}
}

function useSelectedCard(id,target,source,steps){
  selected=null;
  if(modal==='card'||modal==='card-choice')close();
  // A mesa toca o som da carta só depois da confirmação da jogada.
  take({type:'card',id,target,source,steps});
}

function chooseCardPawn(target){
  if(selected.id==='swap'&&!selected.source){
    selected.source=target;
    render();
    document.querySelector('.pawn.legal')?.focus();
    return;
  }
  if(referenceRules(game)&&selected.id==='boost'){
    selected.target=target;
    open('card-choice');
    return;
  }
  useSelectedCard(selected.id,target,selected.source);
}
function localRanking(){
  if(!game.winner || gameRanked)return;
  gameRanked=true;
  const table=stored('ludo-local-ranking',{});
  for(const p of game.players.filter(p=>!p.bot)){
    const key=p.name.toLocaleLowerCase('pt-BR');
    const result=Object.hasOwn(table,key)?table[key]:{nome:p.name,partidas:0,vitórias:0};
    result.partidas++;
    result.vitórias+=Number((game.winners??[game.winner]).includes(p.id));
    Object.defineProperty(table,key,{value:result,enumerable:true,configurable:true,writable:true});
  }
  keep('ludo-local-ranking',table);
  if(localOnly)recordPeak();
  const reward=matchReward();
  void changeWallet(state=>{state.coins+=reward;});
  // O efeito de vitória acompanha a abertura da classificação.
}
function matchReward(){
  return (game.winners??[game.winner]).includes(localProfilePlayer()?.id)?40:20;
}
function syncPhoneOrientation(){
  const editing=(document.activeElement?.shadowRoot?.activeElement??document.activeElement)?.matches('input,textarea,[contenteditable="true"]');
  const portraitDevice=window.screen.orientation?.type?.startsWith('portrait')??(window.orientation===0||window.orientation===180);
  const sideways=landscapePhone?.matches&&!(editing&&portraitDevice);
  if(sideways){
    if(!orientationNotice.open)orientationNotice.showModal();
    suspendTable();
  }else{
    if(orientationNotice.open)orientationNotice.close();
    resumeTable();
  }
}
function scheduleBot(){
  clearTimeout(timer);
  if(document.hidden||suspendedAt!==null||$('team-panel').open||['eventBreak','interval'].includes(game.phase))return;
  if(movementTimer!==null||orientationNotice.open||screen!=='match'||kind==='online'||game.winner||!actorFor(game).bot||(modal&&modal!=='duel'&&modal!=='draw'))return;
  const delay=game.phase==='draw'?Math.max(250,game.draw.chooseAt-Date.now()):game.phase==='move'?320:game.phase==='roll'?490:610;
  timer=setTimeout(()=>{
    const action=localBot(game);
    if(action)take(action);
  },delay);
}

const gameNow=()=>kind==='online'?Date.now()+serverClockOffset:(suspendedAt??Date.now());
const drawSwapDuration=draw=>draw.swaps.length?(draw.chooseAt-(draw.shuffleAt??draw.revealUntil))/draw.swaps.length:drawTiming.swap;
function drawPresentation(draw,now){
  const preview=now<draw.revealUntil,ready=now>=draw.chooseAt;
  const interval=drawSwapDuration(draw),shuffleAt=draw.shuffleAt??draw.revealUntil;
  const step=now<shuffleAt?0:ready?draw.swaps.length:
    Math.min(draw.swaps.length,1+Math.floor((now-shuffleAt)/interval));
  const order=draw.cards.map((_,index)=>index);
  for(const [a,b] of draw.swaps.slice(0,step))[order[a],order[b]]=[order[b],order[a]];
  const seconds=Math.max(0,Math.ceil((draw.deadline-now)/1000));
  const status=preview?'Memorize as quatro cartas.':ready?'Escolha uma carta · '+seconds+' s':'Embaralhando as cartas…';
  const nextAt=preview?draw.revealUntil:ready?draw.deadline-(seconds-1)*1000:shuffleAt+step*interval;
  return {preview,ready,order,status,nextAt,stage:preview?'reveal':ready?'pick':'shuffle'};
}

function scheduleDraw(){
  clearTimeout(drawTimer);
  if(kind!=='online'&&(screen!=='match'||document.hidden||suspendedAt!==null))return;
  if(game.phase==='drawResult'&&(localActor()||kind!=='online')){
    drawTimer=setTimeout(()=>{
      const action=timedAction(game,gameNow());
      if(!action){scheduleDraw();return;}
      if(kind==='online')send({type:'poll'},true);
      else take(action);
    },Math.max(1,game.draw.until-gameNow()));
    return;
  }
  if(game.phase!=='draw'||!localActor())return;
  const pending=game.draw;
  const now=gameNow();
  const startsIn=(pending.revealAt??0)-now;
  if(startsIn>0){
    drawTimer=setTimeout(()=>{
      if(screen==='match')render();
      else scheduleDraw();
    },startsIn);
    return;
  }
  if(now>=pending.deadline){
    if(kind==='online')send({type:'poll'},true);
    else take({type:'draw-confirm'});
    return;
  }
  let nextAt=pending.deadline;
  if(modal==='draw'){
    const frame=drawPresentation(pending,now);
    const cards=[...document.querySelectorAll('[data-draw-card]')];
    for(const [slot,index] of frame.order.entries()){
      const card=cards[index];
      const action='draw-pick-'+slot;
      if(card.dataset.action!==action){
        card.style.setProperty('--draw-column',slot%2);
        card.style.setProperty('--draw-row',Math.floor(slot/2));
        card.dataset.action=action;
      }
      card.classList.toggle('face-down',!frame.preview);
      card.disabled=!frame.ready;
      card.setAttribute('aria-pressed',String(pending.selection===slot));
      card.setAttribute('aria-label',frame.preview?CARD[pending.cards[index]].name:'Carta '+(slot+1));
    }
    $('draw-steps').dataset.stage=frame.stage;
    if($('draw-status').textContent!==frame.status)$('draw-status').textContent=frame.status;
    $('draw-confirm').disabled=!frame.ready||pending.selection===null;
    nextAt=frame.nextAt;
  }
  drawTimer=setTimeout(scheduleDraw,Math.max(1,nextAt-now));
}

function liveRanked(){
  return room?.options.ranked&&room.game&&!room.game.winner;
}
function resetConnection(){
  networkGeneration++;
  failures=0;reconnect=null;
  clearTimeout(networkTimer);
  room=null;
  queueMode='';
  queueWaiting=0;
  renderLeague();
  onlineBusy=false;
  emojiSending=false;
  keep('ludo-room',null,sessionStore);
}
function leaveRoom(){
  if(room){
    const session={code:room.code,token:room.token};
    networkTail=networkTail.then(()=>postOnline({type:'leave',...session})).catch(()=>{});
  }
  resetConnection();
}
function returnToLobby(){
  kind='bots';
  matchStarted=false;
  selected=null;
  localChat=[];
  localEmojis=[];
  game=localGame();
  resetPresentation();
  showScreen('home');
}
let localSave=stored(saveKey,null);
function saveLocal(){
  if(kind==='online'||!matchStarted)return false;
  localSave=checkpoint(game,kind,gameNow());
  try{
    if(!localStore)return false;
    if(localSave)localStore.setItem(saveKey,JSON.stringify(localSave));
    else localStore.removeItem(saveKey);
    return true;
  }catch{return false;}
}
// No celular, pagehide e visibilitychange podem chegar em qualquer ordem.
// O aviso de rotação também bloqueia a mesa. Só o servidor controla o tempo online.
function suspendTable(){
  if(kind==='online'||screen!=='match'||!matchStarted||game.winner||suspendedAt!==null)return;
  suspendedAt=Date.now();
  clearTimeout(timer);
  clearTimeout(drawTimer);
  if(game.draw)saveLocal();
}
function resumeTable(){
  if(document.hidden||orientationNotice.open||suspendedAt===null)return;
  const pausedAt=suspendedAt;
  suspendedAt=null;
  if(kind==='online'||screen!=='match'||!matchStarted||game.winner)return;
  if(game.draw){
    // O ponto salvo ainda pode ser usado com o horário original.
    game.draw={...game.draw};
    resumeDraw(game.draw,pausedAt);
  }
  scheduleDraw();
  scheduleBot();
}
// Todas as entradas de Nova partida passam pela mesma verificação, inclusive os atalhos.
function resumeMatch(){
  if(matchStarted&&!game.winner){showScreen('match');return true;}
  if(queueMode){open('ranked');return true;}
  if(room&&!room.game){open('lobby');return true;}
  if(localSave?.state?.event||localSave?.state?.mode==='tournament'){
    // Mantém a cópia original até a próxima gravação de uma partida comum.
    keep('ludo-torneio-anterior-v163',localSave);
    localSave=null;
    message('Os torneios agora são apenas online. Escolha uma nova partida.');
    return false;
  }
  const saved=restore(localSave);
  if(!saved)return false;
  const mine=saved.game.players.find(p=>p.id==='p0');
  setup={kind:saved.kind,level:saved.game.level||'normal',mode:saved.game.duplas?'duplas':saved.game.mode,
    target:saved.game.target,board:saved.game.board,count:saved.game.players.length,color:mine.color};
  startLocal(saved.game);
  return true;
}
function startLocal(savedGame){
  if(savedGame?.event||savedGame?.mode==='tournament'||setup.mode==='tournament'){open('events');return;}
  if(!savedGame&&resumeMatch())return;
  if(liveRanked()||queueMode){open('ranked');return;}
  leaveRoom();close();
  game=savedGame||localGame();
  game.matchId??=makeProfile();game.matchPawn??=wallet.equipped.pawns;lastResult=null;
  seenNotes.clear();
  resetPresentation();
  kind=setup.kind;
  localChat=[];localEmojis=[];selected=null;gameRanked=false;userClosedWin=false;boardPainted='';
  for(const el of pawns.values())el.remove();
  pawns.clear();
  matchStarted=true;
  saveLocal();
  sound();
  showScreen('match');
}
async function postOnline(data){
  const response=await fetch(onlineURL()+'/api/session',{
    method:'POST',headers:{'Content-Type':'application/json'},
    signal:AbortSignal.timeout(8000),
    body:JSON.stringify({client:164,name:settings.name,profile:settings.profile,color:setup.color,looks:wallet.equipped,...data})
  });
  if(!response.ok)throw Error('Servidor online indisponível. Tente novamente.');
  return response.json();
}
let reconnect=null,failures=0;
function scheduleNetwork(){
  clearTimeout(networkTimer);
  const delay=failures?Math.min(12000,850*2**Math.min(failures,4)):document.hidden?6500:screen==='match'&&!room?.game?.winner?820:1500;
  if(reconnect&&!room)networkTimer=setTimeout(()=>send(reconnect,true),delay);
  else if(room&&(!room.game?.winner||screen==='match'))networkTimer=setTimeout(()=>send({type:'poll'},true),delay);
  else if(queueMode)networkTimer=setTimeout(()=>send({type:'rank-join',mode:queueMode},true),1800);
}
function receiveOnline(msg,data,quiet){
  const missingRoom=msg.type==='error'&&/Sala não encontrada|sessão nesta sala expirou/.test(msg.message);
  if(msg.type==='left'||(data.type==='leave'&&missingRoom)){
    const hadMatch=!!room?.game;
    const ranked=room?.options.ranked;
    resetConnection();
    if(hadMatch){
      returnToLobby();
      if(ranked)send({type:'profile',mode:rankMode},true);
    }else if(modal==='ranked')refreshModal();
    else close();
    if(msg.reason)message(msg.reason);
    return;
  }
  if(msg.type==='error'){
    if(quiet&&missingRoom){
      const roomPanel=room&&['lobby','chat','confirm'].includes(modal);
      const onlineMatch=kind==='online';
      resetConnection();
      if(onlineMatch)returnToLobby();
      else if(roomPanel)close();
      message(msg.message);
      send({type:'profile',mode:rankMode},true);
    }else if(!quiet)message(msg.message);
    return;
  }
  if(msg.type==='profile'){
    if(!msg.records){
      if(modal==='ranked')message('O servidor precisa da atualização das ligas.');
      return;
    }
    for(const id of Object.keys(rankedModes)){
      const points=msg.records[id]?.pontos;
      if(validPoints(points))rankScores[id]=points;
    }
    recordPeak(Object.fromEntries(Object.keys(rankedModes).map(id=>[id,msg.records[id]?.peak])));
    hasLegacy=msg.hasLegacy;
    legacyRecord=msg.legacy;
    rankSynced=true;
    updateLeague(rankMode);
    if(['ranked','leagues','ranking'].includes(modal))refreshModal();
    return;
  }
  if(msg.type==='queue'){
    const changed=queueMode!==msg.mode||queueWaiting!==msg.waiting;
    queueMode=msg.mode;
    queueWaiting=msg.waiting;
    if(changed||rankScores[msg.mode]!==msg.rating)updateLeague(msg.mode,msg.rating);
    if(modal==='ranked'&&(changed||!quiet))refreshModal();
    return;
  }
  if(msg.type!=='room')return;
  serverClockOffset=Number.isFinite(msg.now)?msg.now-Date.now():0;
  const before=room?.code===msg.code?room:null;
  const previousGame=(before?.match||1)===(msg.match||1)?before?.game:null;
  const votesChanged=before&&JSON.stringify(msg.votes)!==JSON.stringify(before.votes);
  const membersChanged=JSON.stringify(msg.members)!==JSON.stringify(before?.members);
  queueMode='';
  room=msg;
  if(msg.options.ranked&&(!before||msg.rating!==before.rating))updateLeague(msg.options.mode,msg.rating);
  keep('ludo-room',{code:msg.code,token:msg.token},sessionStore);
  if(msg.game){
    if(!previousGame){
      seenNotes.clear();
      for(const el of pawns.values())el.remove();
      pawns.clear();
      boardPainted='';selected=null;userClosedWin=false;
    }
    if(previousGame&&previousGame.serial!==msg.game.serial)selected=null;

    kind='online';game=msg.game;
    // Algumas salas ainda enviam apenas o registro textual da jogada.
    if(previousGame&&previousGame.serial+1===game.serial&&!game.motion?.cast){
      const cue=cardCue(game,CARD);
      if(cue){
        const action=data.type==='action'&&data.action?.id===cue.id?data.action:null;
        if(action?.target)Object.assign(cue,{player:action.target.player,index:action.target.index});
        for(const q of game.players){
          const before=previousGame.players.find(p=>p.id===q.id);
          if(!before)continue;
          if(cue.id==='comet'&&q.royalOrder&&!before.royalOrder)cue.player=q.id;
          if(cue.id==='armor'&&q.armored!=null&&before.armored!==q.armored)cue.index=q.armored;
          if(cue.id==='mirror'||cue.id==='heal'){
            const i=q.pawns.findIndex((p,k)=>cue.id==='heal'?p.life>before.pawns[k].life:p.shield==='mirror'&&before.pawns[k].shield!=='mirror');
            if(i!==-1)Object.assign(cue,{player:q.id,index:i});
          }
        }
        if(cue.id==='tax')cue.payers=previousGame.players.filter(p=>p.id!==cue.actor&&p.points>0&&!p.withdrawn).map(p=>p.id);
        game.motion??={actor:cue.actor,serial:game.serial,events:[]};
        game.motion.cast=cue;
      }
    }
    if(msg.options.onlineOnly&&membersChanged&&!game.winner){
      const missing=msg.members.find(m=>!m.connected&&!m.out);
      if(missing)message('Aguardando '+missing.name+' se reconectar à copa.');
      else if(msg.members.some(m=>m.out&&!before?.members.find(old=>old.id===m.id)?.out))message(game.duplas?'Uma dupla saiu. A copa continua.':'Um jogador saiu. A copa continua.');
      else if(before?.members.some(m=>!m.connected&&!m.out))message('Todos voltaram à copa!');
    }
    if(!previousGame)lastResult=null;
    if(game.winner)saveResult();
    matchStarted=true;
    const showingMove=screen==='match'&&movementTimer!==null;
    const timedChoice=['draw','drawResult'].includes(game.phase)&&game.draw?.player===msg.me;
    if(!previousGame){resetPresentation();showScreen('match');}
    else if((previousGame.serial!==msg.game.serial||msg.options.onlineOnly&&membersChanged)&&(!showingMove||timedChoice))render();
    else if(modal==='win'&&(votesChanged||membersChanged))refreshModal();
    else if(modal==='players'&&membersChanged)refreshModal();
  }else if(!before){
    open('lobby');
    if(data.type==='create'&&data.inviteTag)communityUI.sync('invite',data.inviteTag,{code:msg.code,token:msg.token});
  }
  else if(modal==='lobby'&&membersChanged)refreshModal();
  if(modal==='chat'&&JSON.stringify(msg.chat)!==JSON.stringify(before?.chat))refreshChat();
  if(msg.game&&screen==='match')presentRoomEmojis(before,data,membersChanged);
}

function send(data,quiet=false){
  if(localOnly){message('Abra a versão com servidor para usar a sala online.');return;}
  if(isNative&&!settings.server){message('Configure o endereço HTTPS do servidor nos ajustes.');return;}
  const generation=networkGeneration;
  const session=room?{code:room.code,token:room.token}:{};
  const sendingEmoji=data.type==='emoji';
  if(sendingEmoji){emojiSending=true;syncEmojiSendButton();}
  clearTimeout(networkTimer);
  networkTail=networkTail.then(async()=>{
    if(generation!==networkGeneration)return;
    try{
      const msg=await postOnline({...session,...data});
      if(generation!==networkGeneration)return;
      if(!quiet&&!sendingEmoji)onlineBusy=false;
      if(failures&&msg.type==='room')message('Conexão restabelecida.');
      if(['join','poll'].includes(data.type)){failures=0;reconnect=null}
      receiveOnline(msg,data,quiet);
      if(msg.type==='error'&&!quiet&&['setup','online','ranked','confirm','cup','eventList','friends','events'].includes(modal))refreshModal();
    }catch(error){
      if(generation!==networkGeneration)return;
      if(!sendingEmoji)onlineBusy=false;
      if(quiet&&(data.type==='poll'||(data.type==='join'&&data.token))){
        if(!room)reconnect=data;
        if(!failures++)message('Reconectando à sala…');
      }
      if(!quiet){
        message(error.message);
        if(['setup','online','ranked','confirm','cup','eventList','friends','events'].includes(modal))refreshModal();
      }
    }finally{
      if(generation===networkGeneration){
        if(sendingEmoji){emojiSending=false;syncEmojiSendButton();}
        scheduleNetwork();
      }
    }
  }).catch(()=>{});
}

const dialogs={daily:'Missões',season:'Temporada',friends:'Amigos',events:'Torneio',cup:'Criar torneio',eventList:'Torneios abertos',eventScore:'Placar',records:'Meus recordes',shop:'Loja',profile:'Meu perfil',ranked:'Ranqueada',leagues:'Divisões',setup:'Nova partida',online:'Online',lobby:'Sala de espera',catalog:'Catálogo de cartas',hand:'Suas cartas',players:'Jogadores',activity:'Atividades',emojis:'Emojis da mesa',card:'Carta',draw:'Casa Estrela',fortune:'Sorte ou Azar',rules:'Livro de regras',ranking:'Ranking',settings:'Configurações',chat:'Chat da mesa',duel:'Duelo',win:'Classificação final',confirm:'Sair da sala'};
function syncDocks(){
  const panel=modal==='card'?selectedCard?.origin??modal:modal;
  const buttons=[...document.querySelectorAll('.lobby-dock button')];
  const current=buttons.find(button=>button.dataset.open===panel)
    ?? buttons.find(button=>button.dataset.action==='show-home');
  for(const button of buttons)button.setAttribute('aria-pressed',String(button===current));
  const tablePanel=panel==='catalog'?'hand':panel==='chat'?'activity':panel;
  for(const button of document.querySelectorAll('.table-tool')){
    button.setAttribute('aria-expanded',String(screen==='match'&&button.dataset.open===tablePanel));
  }
}
let configuring=false,roomCodeDraft='',modeListScroll=0;
const modes={
  classic:['Clássico','Leve 4 peões ao centro.'],
  turbo:['Turbo','Use cartas e vença duelos.'],
  duplas:['Duplas','Levem 8 peões ao centro.'],
  king:[variants.king.name,'Domine as coroas da rota.'],
  survival:[variants.survival.name,'Seja o último a sobreviver.'],
  tycoon:[variants.tycoon.name,'Compre e alugue terrenos.'],
};
// Só as partidas antigas salvas ainda usam o formato de corridas.
Object.defineProperty(modes,'tournament',{value:[variants.tournament.name,'Corridas antigas.']});
function modeIcon(id){
  return '<span class="mode-glyph" data-art="'+id+'" aria-hidden="true"></span>';
}
// As copas usam o mesmo tabuleiro, objetivos e cartas de uma partida normal.
let cupDraft, cupList=[], cupNotice='', cupRequest=0;
const cupIndex=match=>Math.min(match.event.rounds,match.event.results.length+Number(match.phase!=='eventBreak'));
function competitionModes(tournament=false){
  const choices=Object.keys(tournament?cups:rankedModes).map(id=>{
    const action=(tournament?'cup-mode-':'rankmode-')+id;
    const state=tournament?'':' aria-pressed="'+(id===rankMode)+'"';
    return '<button type="button" data-action="'+action+'"'+state+(onlineBusy?' disabled':'')+'>'+
      modeIcon(id)+'<span class="mode-name">'+modes[id][0]+'</span></button>';
  });
  return '<div class="rank-choices">'+choices.join('')+'</div>';
}
const cupOffline=()=>localOnly||isNative&&!settings.server||navigator.onLine===false;
function cupHub(){
  if(cupOffline())return '<p class="identity-note">Torneios são apenas online. Conecte-se para jogar.</p>';
  return '<div class="identity-content cup-content cup-hub">'+
    '<h3 class="picker-heading">Copas online</h3>'+
    '<div class="cup-format"><span>'+icon('people')+'4 jogadores</span><span>'+icon('flag')+'3 partidas</span></div>'+
    competitionModes(true)+
    '<p class="cup-note">Quem somar mais pontos leva a taça.<br>A pontuação da ranqueada não muda.</p></div>'+
    '<div class="dialog-actions identity-actions cup-actions">'+btn('Criar torneio','cup-create','identity-primary','plus')+
    (localOnly?'':btn('Torneios abertos','cup-list','identity-secondary','people'))+'</div>';
}
function cupField(key,label,values){
  return '<div class="cup-field"><span>'+label+'</span><div class="cup-options" role="group" aria-label="'+label+'">'+
    values.map(([v,text])=>'<button type="button" aria-pressed="'+(v===cupDraft[key])+'" data-action="cup-set" data-field="'+key+'" data-choice="'+v+'"'+(onlineBusy?' disabled':'')+'>'+text+'</button>').join('')+'</div></div>';
}
function cupRules(mode,count){
  return (mode==='duplas'?count===6?'As duplas ganham 3, 2 e 1 ponto':'A dupla vencedora ganha 2 pontos e a outra, 1':'Do 1º ao 4º lugar, cada jogador ganha 4, 3, 2 ou 1 ponto')+
    ' por partida. Em caso de empate, vence quem tiver mais vitórias. Se persistir, vale a melhor posição na última partida.'+
    ' Quem abandonar ou ficar 90 segundos sem conexão sai da copa. Em Duplas, a equipe sai junto. A ranqueada não muda.';
}
function cupForm(){
  const {mode,preset,count,listed,name}=cupDraft;
  const hint=preset?'Somente online. A copa começa com '+count+' jogadores conectados. Entre em uma mesa aberta ou crie uma nova.':
    'Somente online · '+count+' jogadores conectados';
  const modeTitle=preset?'<strong>'+(cupDraft.week?'Copa da Semana · '+modes[mode][0]:cups[mode])+'</strong>':
    '<select id="cup-mode" aria-label="Modo">'+Object.keys(cups).map(m=>'<option value="'+m+'"'+(m===mode?' selected':'')+'>'+modes[m][0]+'</option>').join('')+'</select>';
  return '<div class="identity-content cup-content"><div class="cup-banner">'+modeIcon(mode)+'<div class="cup-mode-info">'+modeTitle+'<small>'+
    (preset?'3 partidas · ':'')+rankSettings(mode).replace('2 × 2',count===6?'3 duplas':'2 duplas')+'</small></div></div>'+
    (preset?'':'<label class="cup-field">Nome do torneio<input id="cup-name" autocomplete="off" maxlength="32" placeholder="Ex. Copa dos amigos" value="'+esc(name)+'"></label>'+
      cupField('rounds','Partidas',[[3,'3 partidas'],[5,'5 partidas']])+
      (mode==='duplas'?cupField('count','Participantes',[[4,'2 duplas'],[6,'3 duplas']]):''))+
    (!preset?cupField('listed','Acesso',[[false,'Por código'],[true,'Público']]):'')+
    '<p class="cup-note">'+hint+'</p><details class="cup-details"><summary>Regras da copa</summary><p>'+cupRules(mode,count)+'</p></details></div>'+
    '<div class="dialog-actions identity-actions cup-actions">'+btn(onlineBusy?'Aguarde…':preset?'Participar da copa':'Criar torneio','cup-start','identity-primary','arrow',onlineBusy)+'</div>';
}
function cupDirectory(){
  return '<div class="identity-content cup-content"><form id="join-form" class="cup-join"><label for="room-input">Entrar com código</label>'+
    '<input id="room-input" name="code" required maxlength="5" pattern="[A-Za-z2-9]{5}" autocapitalize="characters" spellcheck="false" autocomplete="off" placeholder="Ex. P6D4K" value="'+esc(roomCodeDraft)+'">'+
    '<button class="btn identity-primary" type="submit"'+(onlineBusy?' disabled':'')+'>Entrar</button></form>'+
    '<h3 class="picker-heading">Com vagas</h3><div class="cup-list">'+(cupNotice?'<p class="cup-note" role="status">'+esc(cupNotice)+'</p>':
    cupList.map(({mode,code,count,event,joined})=>'<button class="cup-banner" data-action="cup-join" data-code="'+esc(code)+'"'+(onlineBusy?' disabled':'')+'>'+
      modeIcon(mode)+'<span><strong>'+esc(event.name)+'</strong><small>'+modes[mode][0]+' · '+event.rounds+' partidas</small></span><b>'+joined+'/'+count+' ›</b></button>').join(''))+'</div></div>'+
    '<div class="dialog-actions identity-actions cup-actions">'+btn('Atualizar lista','cup-refresh','identity-secondary','',onlineBusy)+btn('Criar torneio','cup-create','identity-primary','plus')+'</div>';
}
async function listCups(){
  const request=++cupRequest;
  cupNotice='Buscando torneios…';refreshModal();
  try{
    const result=await postOnline({type:'events'});
    if(request!==cupRequest)return;
    if(result.type!=='events')throw Error();
    cupList=result.events;
    cupNotice=cupList.length?'':'Nenhum torneio aberto no momento. Crie o seu e convide seus amigos.';
  }catch{
    if(request!==cupRequest)return;
    cupNotice='Não foi possível consultar os torneios. Tente atualizar a lista.';
  }
  if(modal==='eventList')refreshModal();
}
function cupBoard(){
  const {event,phase}=game, done=phase==='won', pause=phase==='eventBreak';
  const mode=game.duplas?'duplas':game.mode, rows=eventRows(game);
  const names=row=>row.players.map(p=>esc(p.name)).join(' e ')+(row.withdrawn?' · Saiu':'');
  const last=rows.find(row=>row.key===event.results.at(-1)?.[0]);
  const result=done?'<strong>'+names(rows[0])+'</strong><small>'+(game.duplas?'Dupla campeã':'Campeão do torneio')+' · '+rows[0].points+' pts</small>':
    '<strong>'+esc(event.name)+'</strong><small>'+modes[mode][0]+' · Partida '+cupIndex(game)+' de '+event.rounds+'</small>';
  const podium=done?matchPodium(rows,
    game.duplas?'Dupla '+rows[0].key+' venceu a copa!':names(rows[0])+' venceu a copa!'):'';
  const headings=Array.from({length:event.rounds},(_,i)=>'<th scope="col">'+(i+1)+'</th>').join('');
  return '<div class="identity-content cup-content">'+podium+'<div class="cup-banner">'+modeIcon(done?'tournament':mode)+'<div>'+result+'</div></div>'+
    (last&&pause?'<p class="cup-note"><b>Vitória na partida '+event.results.length+'</b><br>'+names(last)+'</p>':'')+
    '<table class="cup-standings"><caption>'+(done?esc(event.name):'Pontos por partida')+'</caption><thead><tr><th scope="col">'+(game.duplas?'Dupla':'Jogador')+'</th>'+headings+'<th scope="col">Pts</th></tr></thead><tbody>'+
    rows.map((row,i)=>'<tr><th scope="row">'+(event.results.length?(i+1)+'º ':'')+names(row)+'</th>'+
      Array.from({length:event.rounds},(_,j)=>'<td>'+(row.scores[j]??'–')+'</td>').join('')+'<td>'+row.points+'</td></tr>').join('')+
    '</tbody></table><p class="cup-note">'+cupRules(mode,game.players.length)+'</p></div><div class="dialog-actions identity-actions cup-actions">'+
    (done?btn('Ver torneios','cup-home','identity-primary')+btn('Início','show-home','identity-secondary'):
    pause?btn(cupPaused()?'Reconectando…':'Próxima partida','cup-next','identity-primary','arrow',cupPaused()):btn('Continuar','cup-close','identity-primary'))+'</div>';
}
function cupAction(action,button){
  if(action==='cup-score'){open('eventScore');return;}
  if(action==='cup-close'){close();return;}
  if(action==='cup-next'){if(kind==='online'&&!cupPaused()){close();take({type:'event-next'});}return;}
  if(action==='cup-home'){leaveRoom();returnToLobby();open('events');return;}
  if(onlineBusy)return;
  if(action==='cup-create'||action.startsWith('cup-mode-')){
    const preset=action!=='cup-create';
    cupDraft={mode:preset?action.slice(9):'turbo',preset,name:'',rounds:3,count:4,listed:preset};
    drill('cup',button);
  }else if(action==='cup-set'){
    const {field,choice}=button.dataset;
    if(!['count','rounds','listed'].includes(field))return;
    cupDraft[field]=field==='listed'?choice==='true':Number(choice);
    refreshModal();
  }else if(action==='cup-list'){
    roomCodeDraft='';drill('eventList',button);listCups();
  }else if(action==='cup-refresh')listCups();
  else if(action==='cup-join')onlineRequest({type:'join',code:button.dataset.code});
  else if(action==='cup-start'){
    if(cupOffline()){message('Conecte-se à internet para jogar torneios.');return;}
    const {mode,count,preset}=cupDraft;
    let options;
    try{options=eventOptions(mode,cupDraft,count);}
    catch(e){message(e.message);$('cup-name')?.focus();return;}
    onlineRequest({type:preset?'event-enter':'create',mode,count,event:options.event,week:cupDraft.week});
  }
}
document.addEventListener('input',e=>{
  if(e.target.id==='cup-name')cupDraft.name=e.target.value;
  if(e.target.id==='room-input'){
    roomCodeDraft=e.target.value;
    e.target.removeAttribute('aria-invalid');
    if($('join-help'))$('join-help').hidden=true;
  }
});
// O código usa o mesmo alfabeto de cinco caracteres do servidor.
document.addEventListener('invalid',e=>{
  const help=$('join-help');
  if(e.target.id!=='room-input'||!help)return;
  e.preventDefault();
  help.textContent=e.target.value.length<5?'Digite os 5 caracteres do código.':'Confira o código. Ele não usa I, O, 0 ou 1.';
  help.hidden=false;
  e.target.setAttribute('aria-invalid','true');
  e.target.focus();
},true);
document.addEventListener('paste',e=>{
  if(e.target.id!=='room-input'||!$('join-help')||!e.clipboardData)return;
  const code=e.clipboardData.getData('text').replace(/\s/g,'').toUpperCase();
  if(code.length!==5)return;
  e.preventDefault();
  e.target.value=code;
  e.target.dispatchEvent(new Event('input',{bubbles:true}));
});
document.addEventListener('change',e=>{
  if(e.target.id!=='cup-mode')return;
  cupDraft.mode=e.target.value;cupDraft.count=4;
  refreshModal();$('cup-mode').focus({preventScroll:true});
});
function modeMenu(read=false){
  const option=read?'book':'mode';
  return '<nav class="rival-modes '+(read?'book-index':'mode-grid')+'" aria-label="Escolha o modo">'+
    Object.entries(modes).map(([id,[name,description]])=>
      '<button type="button" data-art="'+id+'" data-option="'+option+'" data-value="'+id+'"'+(onlineBusy&&modal==='online'?' disabled':'')+'>'+
      modeIcon(id)+'<span class="rival-caption"><strong>'+name+'</strong><small>'+description+'</small></span>'+
      (read?'<i class="next-mark" aria-hidden="true"></i>':'')+'</button>'
    ).join('')+'</nav>';
}
// Somente a navegação entre menus entra no histórico. Eventos da partida abrem uma nova raiz.
const trail=[];
function drill(name,button){
  const found=trail.findIndex(entry=>entry.name===name);
  if(found!==-1){
    trail.length=found+1;
    backPanel();
    return;
  }
  trail.push({name:modal,configuring,scroll:$('dialog-body').querySelector('.identity-content')?.scrollTop||0,
    action:button.dataset.action,card:button.dataset.card});
  open(name,true);
}
function backPanel(fromShop=false){
  if(communityUI.back())return;
  if(modal==='rules'&&!bookOverview&&!trail.length&&screen==='home'){bookOverview=true;refreshModal(true);$('dialog-title').focus();return;}
  if(modal==='shop'&&!fromShop){arenaStore.back();return;}
  if(configuring&&(modal==='setup'||modal==='online')){
    configuring=false;
    refreshModal(true);
    const list=$('dialog-body').querySelector('.identity-content');
    if(list)list.scrollTop=modeListScroll;
    $('dialog-body').querySelector('[data-option="mode"][data-value="'+setup.mode+'"]')?.focus({preventScroll:true});
    return;
  }
  const entry=trail.pop();
  if(!entry){dismissDialog();return;}
  configuring=entry.configuring;
  open(entry.name,true);
  const body=$('dialog-body');
  const region=body.querySelector('.identity-content');
  if(region)region.scrollTop=entry.scroll;
  const selector=entry.card?'[data-card="'+entry.card+'"]':'[data-action="'+entry.action+'"]';
  body.querySelector(selector)?.focus({preventScroll:true});
}
function open(name,nested=false){
  if(name==='setup'&&resumeMatch())return;
  if(!nested){
    if(name==='profile'){profileSection='summary';chosenTrack='';}
    trail.length=0;
    configuring=false;
    modeListScroll=0;
    roomCodeDraft='';
  }
  if(name==='emojis')emojiPage=0;
  if(name==='events'){
    if(queueMode||liveRanked()){open('ranked');return;}
    if(room&&!room.game){open('lobby');return;}
    if(room?.game&&!room.game.winner){showScreen('match');return;}
    if(room)leaveRoom();
  }
  if(name==='ranking')boardMode=rankMode;
  if(name==='online'&&room&&!room.options.ranked&&!room.game){open('lobby');return;}
  if(nested&&configuring&&(name==='setup'||name==='online'))normalizeSetup(name==='online'||setup.kind==='online');
  const dialog=$('dialog');
  const wasOpen=dialog.open;
  const view=name==='draw'?'draw:'+game.phase:name;
  const changedView=!wasOpen||dialog.dataset.view!==view;
  if(dialog.hasAttribute('data-closing')){
    if(!changedView)return;
    stopPopupMotion(dialog);
  }
  dialog.dataset.view=view;
  modal=name;
  syncDocks();
  clearTimeout(timer);
  refreshModal();
  if(!wasOpen){
    if(orientationNotice.open)orientationNotice.close();
    dialog.showModal();
    syncPhoneOrientation();
    animatePopup(dialog,'enter');
  }else if(changedView){
    if(dialog.hasAttribute('data-club'))communityUI.focusHeading();
    else $(modal==='shop'?'market-title':'dialog-title').focus({preventScroll:true});
    animatePopup(dialog,'switch');
  }
  icons(dialog);
  if(modal==='win'&&changedView){
    const winner=standing(game)[0],up=room?.changes?.delta>0&&dialog.querySelector('.league-change');
    if(up){up.classList.add('rv-rank');playSfx('promote')}
    else if(kind==='local'||(game.winners||[game.winner]).includes(viewer()?.id))playSfx('victory');
    if(canAnimate())celebrate(dialog,winner.color);
  }
  if(modal==='duel')scheduleBot();
  if(modal==='draw')scheduleDraw();
  if(['ranked','leagues','ranking'].includes(modal)&&!localOnly&&!(isNative&&!settings.server)&&!queueMode&&(!rankSynced||name==='ranking'))send({type:'profile',mode:rankMode},true);
}
function close(){
  communityUI.hide();
  if(modal==='shop'||modal==='card')hush();
  if(modal==='win')userClosedWin=true;
  const wasChoosing=modal==='card-choice';
  if(wasChoosing)selected=null;
  modal='';
  trail.length=0;
  configuring=false;
  pendingExit=null;
  syncDocks();
  const dialog=$('dialog');
  if(!dialog.open||!nativePopupExit||!canAnimate())stopPopupMotion(dialog);
  if(dialog.open)dialog.close();
  if($('toast').parentElement!==document.body){$('toast').hidden=true;document.body.append($('toast'));}
  if(wasChoosing&&screen==='match')render();
  scheduleBot();
  scheduleDraw();
}
function requestExit(){
  if(onlineBusy)return;
  const local=screen==='match'&&matchStarted&&kind!=='online';
  if(!local&&!room)return;
  const match=local?game:room.game;
  if(screen==='match'&&match?.winner){
    if(!local)leaveRoom();
    returnToLobby();
    return;
  }
  pendingExit={returnTo:modal,code:room?.code,local,playing:!!match&&!match.winner,ranked:!!liveRanked()};
  open('confirm');
  $('dialog-body').querySelector('[data-action="confirm-keep"]').focus();
}
function cancelExit(){
  if(onlineBusy)return;
  const origin=pendingExit?.returnTo;
  pendingExit=null;
  if(origin&&room){
    open(origin);
    $('dialog-body').querySelector('[data-action="rank-forfeit"],[data-action="leave"]')?.focus();
  }else close();
}
function dismissDialog(){
  if(modal==='confirm'){cancelExit();return;}
  const dialog=$('dialog');
  if(nativePopupExit||!canAnimate()){close();return;}
  if(!dialog.hasAttribute('data-closing'))animatePopup(dialog,'exit',close);
}
function confirmExit(){
  const exit=pendingExit;
  if(!exit){close();return;}
  if(exit.local){localSave=null;keep(saveKey,null);returnToLobby();}
  else if(room?.code===exit.code)onlineRequest({type:'leave'});
  else close();
}
function confirmContent(){
  if(!pendingExit)return '<p class="identity-note">A sala foi encerrada.</p>';
  const {ranked,playing,local}=pendingExit;
  const reason=ranked?(room?.game?.duplas?'Se você sair, sua dupla perde a partida.':'Abandonar a partida conta como derrota.'):
    local?'Você perderá o progresso desta partida e voltará à tela inicial.':
    playing&&room?.options.onlineOnly?(room.game.duplas?'Se sair, sua dupla será eliminada da copa.':'Se sair, você será eliminado da copa. A ranqueada não muda.'):
    playing?'Você vai sair desta partida online.':'Você vai deixar a sala de espera.';
  const leaveLabel=onlineBusy?'Saindo…':playing?'Abandonar':'Sair da sala';
  return '<p id="exit-note" class="identity-note exit-note">'+esc(reason)+'</p><div class="dialog-actions identity-actions exit-actions">'+
    btn(playing?'Continuar jogando':'Ficar na sala','confirm-keep','identity-primary','check',onlineBusy)+
    btn(leaveLabel,'confirm-leave','identity-exit','',onlineBusy)+'</div>';
}
const actionBadges={'show-home':2,'cup-home':9,'cup-list':9,'hand-back':1,'catalog-back':1,'card-discard':1,
 'catalog-open':1,'read-cards':1,'rank-stop':28,'back-ranked':8,'rank-list':3,'rank-play':8,'open-leagues':8,'show-match':6,'back-setup':6,
 'rank-search':8,'chat-open':21,'room-invite':11,'lobby-start':6,'lobby-open':7,'local-board':3,
 'confirm-leave':28,'confirm-keep':6,'rank-forfeit':28,'leave':28,'records':30,'profile-shop':0,'copy-code':30,
 'mode-cards':1,'mode-help':12,'share':6,'gift':1,'cover':25,'signal':21};
function btn(text,action,tone='',symbol='',disabled=false){
  return '<button type="button" data-action="'+action+'" class="btn '+tone+'"'+(disabled?' disabled':'')+'>'+
    (action==='setup-start'&&symbol==='arrow'?impactIcon(6):Object.hasOwn(actionBadges,action)?impactIcon(actionBadges[action]):symbol?icon(symbol):'')+esc(text)+'</button>';
}
const seatIcon={bots:10,local:11,online:7};
function popupImage(id,style){
  return '<img class="'+style+'" src="./assets/popup-'+id+'.webp" alt="">';
}
function setupChoice(key,title,values){
 const buttons=values.map(([id,label])=>{
   const active=setup[key]===id;
   let art='';
   if(key==='color')art='<canvas class="setup-icon" data-pawn-color="'+id+'" aria-hidden="true"></canvas>';
   if(key==='kind')art=impactIcon(seatIcon[id]);
   if(key==='target')art=setup.mode==='king'?impactIcon(13):'<img src="./assets/icons/heart.svg" alt="">';
   const caption=key==='color'?'':'<span>'+esc(label)+'</span>';
   return '<button type="button" data-option="'+key+'" data-value="'+id+'" aria-label="'+esc(label)+'" aria-pressed="'+active+'">'+art+caption+'</button>';
 }).join('');
 const hint=key==='count'?popupImage(setup.board,'auto-board')+(setup.board==='hex'?'Estrela':'Tradicional'):
   key==='color'?getColor(setup.color).name:'';
 return '<section class="pick pick-'+key+'" role="group" aria-label="'+title+'"><h4>'+title+
   (hint?'<span class="field-value" aria-live="polite">'+hint+'</span>':'')+'</h4>'+
   '<div class="pick-row" style="--columns:'+values.length+'">'+buttons+'</div></section>';
}
function normalizeSetup(online){
  const spec=variantOf(setup);
  if(spec&&!spec.options.includes(setup.target))setup.target=spec.options[0];
  if(!spec)delete setup.target;
  if(setup.mode==='tycoon')setup.count=4;
  else if(setup.mode==='duplas'){if(![4,6].includes(setup.count))setup.count=4;}
  else if(online&&setup.count>4)setup.count=4;
  setup.board=setup.count>4?'hex':'square';
  preloadBoardArt(setup.board);
  const colors=colorsForCount(setup.count);
  if(!colors.some(color=>color.id===setup.color))setup.color=colors[0].id;
}
function configFields(){
  const online=modal==='online'||setup.kind==='online';
  const spec=variantOf(setup);
  const colors=colorsForCount(setup.count);
  const paired=setup.mode==='duplas';
  const ally=paired?colors[(colors.findIndex(c=>c.id===setup.color)+setup.count/2)%setup.count]:null;
  if(setup.mode==='tycoon')return '<div class="fortune-rule"><img src="./assets/art-8.webp" alt=""><div><strong>4 jogadores · 50 moedas</strong><span>Comece com 10. Vença ao juntar 50.</span></div></div>'+
    setupChoice('color','Sua cor',colors.map(color=>[color.id,color.name]));
  return (spec?setupChoice('target',spec.label,spec.options.map(n=>[n,String(n)])):'')+
    setupChoice('count',paired?'Equipes':'Jogadores',paired?[[4,'2 × 2'],[6,'2 × 2 × 2']]:Array.from({length:online?3:5},(_,i)=>[i+2,String(i+2)]))+
    setupChoice('color','Sua cor',colors.map(color=>[color.id,color.name]))+
    (paired?'<p class="ally-color" role="status">'+impactIcon(11)+'Seu parceiro <b>'+ally.name+'</b></p>':'');
}
function itemPreview(id,detail=false){
  const item=shopItems[id];
  if(item.category==='frames'||item.category==='photos'){
    const equipped={...wallet.equipped,[item.category]:id};
    return avatar({color:settings.color},equipped);
  }
  if(item.category==='pawns')return '<canvas class="shop-pawn" data-preview-pawn="'+id+'" aria-hidden="true"></canvas>';
  if(['effects','captures'].includes(item.category))return previewEffect(id,wallet.equipped.pawns,detail);
  return item.asset?'<img class="shop-art" src="'+item.asset+'" alt="">':'<i class="arena-icon ico-26" aria-hidden="true"></i>';
}
async function selectItem(id){
  const item=shopItems[id];
  if(!item)return;
  const result=await changeWallet(state=>wear(state,id,unlimitedCoins));
  render();

  if(result)message(result);
}

function profileContent(){
  const key=settings.name.toLocaleLowerCase('pt-BR');
  const ranking=stored('ludo-local-ranking',{});
  const record=Object.hasOwn(ranking,key)?ranking[key]:null;
  const completed=record?.partidas??0,progress=completed%matchesPerLevel;
  const level=1+Math.floor(completed/matchesPerLevel);
  const points=leaguePoints(),{tier,next,percent}=rankProgress(points);
  const stats=[['Partidas',completed,6],['Vitórias',record?.vitórias??0,3],['Pontos',localPoints(record),14]];
  const equipment=Object.entries(categories).map(([category,name])=>{
    const id=wallet.equipped[category];
    const look=category==='frames'?'<span class="avatar frame-swatch" data-frame="'+id+'"></span>':itemPreview(id);
    return '<div class="kit-slot"><div>'+look+'</div><span><small>'+name+'</small><strong>'+shopItems[id].name+'</strong></span></div>';
  }).join('');
  const summary=`<section class="player-banner">
      <span class="avatar" data-frame="${wallet.equipped.frames}"><img src="${esc($('lobby-photo').getAttribute('src'))}" alt=""></span>
      <div class="player-info">
        <div class="player-handle"><strong>${esc(settings.name)}</strong>
          <button type="button" data-action="profile-settings" title="Editar nome" aria-label="Editar nome">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16 15 4l5 5L8 21l-6 1ZM16 3l2-2q1-1 2 0l3 3q1 1 0 2l-2 2Z" fill="white" stroke="#101c40" stroke-width="1.4"/></svg>
          </button>
        </div>
        <div class="player-level">Nível ${level}<span>${progress}/${matchesPerLevel} partidas</span></div>
        <progress value="${progress}" max="${matchesPerLevel}" aria-label="Progresso do nível"></progress>
      </div>
    </section>
    <button class="division-pass" type="button" data-action="profile-leagues" aria-label="Ver divisões, ${tier.name}">
      <img src="${emblemPath(tier)}" alt="">
      <span><small>${localOnly?'Liga local':modes[rankMode][0]}</small>
        <strong>${tier.name}</strong>
        <b>${formatPoints(localOnly?points-rankRules.start:points)} pts</b>
        <progress max="100" value="${percent}" aria-label="Progresso na divisão"></progress>
        <small>${next?'Faltam '+formatPoints(next.minimum-points)+' pts para '+next.name:'Liga máxima alcançada'}</small>
      </span><i aria-hidden="true">›</i>
    </button>
    <section class="profile-run">
      <h3>Desempenho local</h3>
      <div class="run-numbers">${stats.map(([label,value,n])=>`<div>${impactIcon(n)}<strong>${formatPoints(value)}</strong><span>${label}</span></div>`).join('')}</div>
      <button type="button" data-action="records">${impactIcon(19)}Estatísticas e recordes<i aria-hidden="true">›</i></button>
    </section>
    <section class="profile-look"><h3>Em uso</h3><div class="kit-grid">${equipment}</div></section>
  `;
  return `<div class="identity-content rival-profile" data-section="${profileSection}">
    ${profileView(readStats(),modes,profileSection,summary,wallet,chosenTrack)}
  </div>
  <div class="dialog-actions identity-actions profile-footer">
    <span>${impactIcon(5)}${unlimitedCoins?'∞':formatPoints(coinBalance(wallet))}</span>
    <button type="button" class="btn identity-primary" data-action="profile-shop">${impactIcon(0)}Personalizar</button>
  </div>`;
}
window.addEventListener('storage',event=>{
  if(event.key===saveKey&&!matchStarted){localSave=stored(saveKey,null);return;}
  if(event.key==='ludo-local-ranking'){renderProfile();return;}
  if(event.key===recordKey){
    homeJourney(readStats(),wallet);
    if(['season','daily','profile'].includes(modal))refreshModal();
    return;
  }
  if(event.key!==walletKey)return;
  wallet=readWallet();
  render();
  if(['shop','profile','season','daily'].includes(modal))refreshModal();
});

function setupContent(){
  if(!configuring)return '<div class="identity-content mode-picker mode-shelf"><h3 class="picker-heading">Escolha o modo</h3>'+modeMenu()+'</div>';
  const inRoomMenu=modal==='online';
  const online=inRoomMenu||setup.kind==='online';
  const gameKinds=[['bots','Bots'],['local','Local']];
  if(!localOnly)gameKinds.push(['online','Online']);
  const [name,objective]=modes[setup.mode];
  const summary='<section class="play-poster" data-art="'+setup.mode+'"><div><h3>'+name+'</h3><p>'+objective+'</p>'+
    '<div class="mode-tools">'+
    '<button type="button" data-action="mode-help" aria-label="Como jogar '+name+'">'+impactIcon(12)+'Regras</button>'+
    (setup.mode==='classic'?'':'<button type="button" data-action="mode-cards" aria-label="Catálogo de cartas de '+name+'">'+impactIcon(1)+'Cartas</button>')+
    '</div></div>'+modeIcon(setup.mode)+'</section>';
  const players=inRoomMenu?'':setupChoice('kind','Forma de jogar',gameKinds);
  const level=!online&&setup.kind==='bots'?setupChoice('level','Nível',Object.entries(levels).map(([id,[name]])=>[id,name])):'';

  const info=online?'Compartilhe o código da sala com os amigos.':setup.kind==='local'?'Passem o aparelho a cada turno.':'';
  return '<div class="identity-content match-config"><div class="loadout" data-kind="'+(online?'online':setup.kind)+'">'+summary+
    '<div class="session-type">'+players+level+(info?'<p class="how-to">'+info+'</p>':'')+'</div>'+
    '<div class="session-board">'+configFields()+'</div></div></div>'+
    '<div class="dialog-actions identity-actions'+(inRoomMenu?' online-actions':'')+'">'+
      btn(online?(onlineBusy?'Criando sala…':'Criar sala'):'Começar partida',inRoomMenu?'create':'setup-start',inRoomMenu?'online-create':'identity-primary',online?'plus':'arrow',online&&onlineBusy)+'</div>';
}
const offlineMessage=()=>'<p class="identity-note">Abra a versão do navegador com servidor para jogar pela internet.</p>';
function onlineContent(){
  if(localOnly)return offlineMessage();
  if(queueMode||liveRanked())return '<p class="identity-note">Você tem uma ranqueada em andamento.</p><div class="dialog-actions identity-actions">'+
    btn('Abrir ranqueada','back-ranked','identity-primary')+'</div>';
  if(room?.game&&!room.game.winner)return '<p class="identity-note">Você já está em uma sala.</p><div class="dialog-actions identity-actions">'+
    btn('Voltar à partida','show-match','identity-primary')+btn('Sair da sala','leave','identity-exit')+'</div>';
  if(configuring)return setupContent();
  return '<div class="identity-content online-content"><form id="join-form" class="online-join">'+
    '<label for="room-input" class="picker-heading">Entrar com código</label>'+
    '<div class="online-join-row"><input id="room-input" name="code" maxlength="5" required pattern="[A-HJ-NP-Za-hj-np-z2-9]{5}" enterkeyhint="go" aria-describedby="join-help" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Ex. P6D4K" value="'+esc(roomCodeDraft)+'">'+
    '<button type="submit" class="btn online-enter"'+(onlineBusy?' disabled':'')+'>'+(onlineBusy?'Entrando…':'Entrar')+'</button></div><p id="join-help" role="alert" hidden></p></form>'+
    '<h3 class="picker-heading">Criar sala</h3>'+modeMenu()+'</div>';
}
function rankSettings(mode){
  const preset=rankedPreset(mode);
  const goal=variantOf(preset)?modeGoal(preset):mode==='duplas'?'8 peões por dupla':'4 peões no centro';
  return (mode==='duplas'?'2 × 2':preset.count+' jogadores')+' · '+goal;
}
function rankedContent(){
  const points=leaguePoints();
  const {tier,next,percent}=rankProgress(points);
  const nextLabel=next?'Faltam '+formatPoints(next.minimum-points)+' pts para '+next.name:'Liga máxima alcançada';
  const name=modes[rankMode][0];
  const score='<div class="identity-content progress-scroll"><section class="rank-summary compact-league">'+
    '<div class="rank-summary-top"><img src="'+emblemPath(tier)+'" alt="">'+
    '<div><small class="league-mode">'+name+'</small><h3>'+tier.name+'</h3><strong>'+formatPoints(points)+' pts</strong></div>'+
    btn('Ver ligas','open-leagues','identity-secondary')+'</div>'+
    '<progress max="100" value="'+percent+'" aria-label="Progresso da liga"></progress>'+
    '<p>'+nextLabel+'</p></section>';
  if(localOnly)return score+offlineMessage()+'</div>';
  const details='<div class="rank-regulation" aria-live="polite">'+rankSettings(rankMode)+'</div>';
  if(liveRanked())return score+details+'<p class="progress-notice">Partida em andamento. '+(rankMode==='duplas'?'Se você sair, sua dupla perde.':'Abandonar conta como derrota.')+'</p></div>'+
    '<div class="dialog-actions identity-actions">'+btn('Voltar à partida','show-match','identity-primary','arrow')+
    btn('Abandonar partida','rank-forfeit','identity-exit','',onlineBusy)+'</div>';
  if(queueMode){
    const count=rankedPreset(queueMode).count;
    const seats=Array.from({length:count},(_,i)=>'<span class="'+(i<queueWaiting?'occupied':'')+'">'+icon('pawn')+'</span>');
    return score+details+'<div class="rank-waiting" role="status"><strong>Buscando jogadores…</strong>'+
      '<div class="rank-seats" aria-hidden="true">'+seats.join('')+'</div>'+
      '<span>'+queueWaiting+' de '+count+' na fila</span></div></div>'+
      '<div class="dialog-actions identity-actions">'+btn('Cancelar busca','rank-stop','identity-secondary','',onlineBusy)+'</div>';
  }
  return score+'<fieldset><legend>Escolha o modo</legend>'+competitionModes()+'</fieldset>'+
    '<fieldset class="rank-stakes"><legend aria-live="polite">'+rankSettings(rankMode)+'</legend><div>'+
    '<span>Vitória <b>+'+rankRules.win+' pts</b></span><span>Derrota <b>−'+rankRules.loss+' pts</b></span></div></fieldset>'+
    '<p class="rank-fair">Regras fixas para todos · Lugares sorteados</p></div>'+
    '<div class="dialog-actions identity-actions">'+btn('Buscar partida','rank-search','identity-primary','trophy',onlineBusy)+'</div>';
}
function leagueRange(index){
  if(localOnly){
    const from=Math.max(0,rankTiers[index].minimum-rankRules.start);
    const next=rankTiers[index+1];
    return formatPoints(from)+(next?'–'+formatPoints(next.minimum-rankRules.start-1):'+')+' pts';
  }
  const current=rankTiers[index];
  const next=rankTiers[index+1];
  if(!next)return formatPoints(current.minimum)+' pts ou mais';
  if(index===0)return 'Até '+formatPoints(next.minimum-1)+' pts';
  return formatPoints(current.minimum)+'–'+formatPoints(next.minimum-1)+' pts';
}
function leaguesContent(){
  const points=leaguePoints();
  const {tier,next,percent}=rankProgress(points);
  const choose=!localOnly&&!queueMode&&!liveRanked();
  const mode=localOnly?'Liga local':modes[rankMode][0];
  const picker='<div class="division-mode">'+(localOnly?impactIcon(11):modeIcon(rankMode))+
    '<strong>'+mode+'</strong>'+(choose?'<i class="next-mark" aria-hidden="true"></i>'+
    '<select id="division-mode" aria-label="Divisões por modo">'+Object.keys(rankedModes).map(id=>
      '<option value="'+id+'"'+(id===rankMode?' selected':'')+'>'+modes[id][0]+'</option>').join('')+'</select>':'')+'</div>';
  return '<div class="identity-content divisions">'+picker+
    '<section class="division-current" aria-live="polite"><img src="'+emblemPath(tier)+'" alt="">'+
    '<div><small>Divisão atual</small><h3>'+tier.name+'</h3><b>'+formatPoints(localOnly?points-rankRules.start:points)+' pts</b>'+
    '<div class="division-bar" role="progressbar" aria-valuenow="'+percent+'" aria-label="Progresso na divisão"><span style="width:'+percent+'%"></span></div>'+
    '<p>'+(next?'Faltam '+formatPoints(next.minimum-points)+' pts para '+next.name:'Divisão máxima alcançada!')+'</p></div></section>'+
    '<ul class="division-tiers">'+rankTiers.map((entry,index)=>{
      const active=tier.id===entry.id;
      return '<li data-tier="'+entry.id+'"'+(active?' aria-current="true"':'')+'><img src="'+emblemPath(entry)+'" alt="">'+
        '<strong>'+entry.name+'</strong><small>'+leagueRange(index)+'</small></li>';
    }).join('')+'</ul></div><div class="dialog-actions identity-actions">'+
    (localOnly?btn('Ver ranking local','local-board','identity-primary','trophy'):btn('Ranqueada','back-ranked','identity-primary','ranked')+btn('Ranking','rank-list','identity-secondary','trophy'))+'</div>';
}
function lobbyContent(){
  if(!room)return '<p>Aguardando conexão…</p>';
  const host=room.me===room.host, connected=room.members.filter(m=>m.connected).length;
  const {mode,count,event}=room.options;
  const missing=(event?count:2)-connected;
  const waiting=event?(missing===1?'Falta 1 jogador online.':'Faltam '+missing+' jogadores online.'):'Aguardando mais um jogador.';
  const status=missing>0?waiting:host?'Você já pode começar.':'Aguarde o anfitrião iniciar.';
  const paired=mode==='duplas';
  const colors=colorsForCount(count);
  // Agrupar parceiros só na lista de espera. A ordem dos turnos é a do tabuleiro.
  const seatsByTeam=paired?colors.slice(0,count/2).flatMap((c,i)=>[c,colors[i+count/2]]):colors;
  const seats=seatsByTeam.map((color,i)=>{
    const member=room.members.find(m=>m.color===color.id);
    const team=paired?'Dupla '+(Math.floor(i/2)+1):'';
    const seatColor='<span class="seat-color">'+(paired?' · ':'')+color.name+'</span>';
    const status=member?member.connected?'connected':'reconnecting':'empty';
    const identity=member?avatar(member):'<canvas class="free-pawn" data-pawn-color="'+color.id+'" aria-hidden="true"></canvas>';
    const unnamedGuest=member&&member.id!==room.me&&member.name==='Você';
    const name=unnamedGuest?'Jogador '+(room.members.indexOf(member)+1):member?esc(member.name):'Vaga livre';
    const hostName=member&&member.id===room.host?'<span class="seat-host" title="Anfitrião"> · Anfitrião</span>':'';
    const statusLabel=!member?'Disponível':member.connected?'Conectado':'Reconectando';
    return '<li class="identity-seat" data-seat="'+status+'">'+identity+'<div class="seat-player">'+
      '<strong>'+name+'</strong><small>'+team+seatColor+hostName+'</small></div>'+
      '<span class="seat-status" title="'+statusLabel+'">'+statusLabel+'</span></li>';
  }).join('');
  const label=variantOf(room.options)?modeGoal(room.options):paired?(count===4?'2 × 2':'2 × 2 × 2'):count+' jogadores';
  return '<div class="identity-content">'+
    '<div class="identity-ticket">'+modeIcon(mode)+'<div><span>Código da sala</span><code>'+esc(room.code)+'</code></div>'+
    btn('Copiar','copy-code','identity-secondary')+'</div>'+
    (room.options.event?'<div class="cup-ticket"><strong>'+esc(room.options.event.name)+'</strong> · '+room.options.event.rounds+' partidas · '+(room.options.event.listed?'Público':'Por código')+'</div>':'')+
    '<div class="room-summary"><strong>'+modes[mode][0]+'</strong><span>'+label+'</span></div>'+
    '<section class="identity-roster" aria-labelledby="room-participants"><div class="roster-heading">'+
    '<h3 id="room-participants">Participantes</h3><span>'+connected+' de '+room.options.count+'<span class="roster-connected"> conectados</span></span></div>'+
    '<ul class="identity-seats'+(count>=4?' two-columns':'')+(paired?' paired-seats':'')+'">'+seats+'</ul></section>'+
    (room.members.length<count?btn('Convidar amigos','room-invite','identity-secondary lobby-invite','people'):'')+
    '<p class="quiet-note identity-room-note">'+status+
    (!event&&room.members.length<count?' Bots completam a mesa.':'')+'</p></div>'+
    '<div class="dialog-actions identity-actions identity-lobby-actions">'+
    (host?btn(room.options.event?'Iniciar torneio':'Iniciar partida','lobby-start','identity-primary','arrow',missing>0):'')+
    btn('Sair da sala','leave','identity-exit')+btn('Chat','chat-open','identity-secondary','chat')+'</div>';
}
const deckFilters={
  all:{label:'Todas'},
  movement:{label:'Movimento',types:['Movimento']},
  defense:{label:'Defesa',types:['Defesa']},
  tactic:{label:'Ataque e duelo',types:['Ataque','Duelo','Estratégia']},
  luck:{label:'Sorte',types:['Sorte']}
};
function deckIds(mode){
  if(mode==='all')return catalogCards.filter(c=>!['dash','reroll'].includes(c.id)).map(c=>c.id);
  if(Object.hasOwn(variantDecks,mode)){
    return modeDeck(screen==='match'&&game.mode===mode?game:{mode});
  }
  return CARDS.map(c=>c.id);
}
function catalogRules(){
  if(Object.hasOwn(variantDecks,catalogMode))return {mode:catalogMode,variantDeckVersion:1,rulesVersion:currentRulesVersion};
  return screen==='match'&&game.mode==='turbo'?game:null;
}
function modeFilter(value,options,deck=false){
  const name=options.find(([id])=>id===value)?.[1]??modes[value]?.[0];
  return '<div class="rival-filter" data-art="'+value+'">'+
    (value==='all'?impactIcon(1):modeIcon(value))+
    '<span><small>'+(deck?'Baralho':'Regras do modo')+'</small><strong>'+name+'</strong></span>'+
    (deck?'<b>'+deckIds(value).length+' cartas</b>':'')+'<i class="next-mark" aria-hidden="true"></i>'+
    '<select id="'+(deck?'deck-mode':'rule-mode')+'" aria-label="'+(deck?'Cartas por modo':'Regras do modo')+'">'+
    options.map(([id,label])=>'<option value="'+id+'"'+(id===value?' selected':'')+'>'+label+
      (deck?' · '+deckIds(id).length:'')+'</option>').join('')+'</select></div>';
}
function catalogContent(){
  const filter=deckFilters[deckTab];
  const deck=deckIds(catalogMode).map(id=>cardInfo(id,catalogRules()));
  const categories=['all','turbo','duplas'].includes(catalogMode);
  const cards=categories&&filter.types?deck.filter(card=>filter.types.includes(card.type)):deck;
  const tabs=Object.entries(deckFilters).map(([id,item])=>tabButton(item.label,'deck-'+id,deckTab===id)).join('');
  const choices=[['all','Todos os modos'],...Object.entries(modes).filter(([id])=>id!=='classic').map(([id,[label]])=>[id,label])];
  const picker=modeFilter(catalogMode,choices,true);
  return picker+(categories?'<nav class="catalog-tabs" aria-label="Categorias das cartas">'+tabs+'</nav>':'')+
    '<div class="identity-book catalog-album"><div class="identity-content"><div class="catalog">'+
    cards.map(c=>smallCard(c,'catalog')).join('')+'</div></div></div>';
}
const seenNotes=new Map();
function arrivedCount(p){
  return p.pawns.filter(x=>x.pos===maxProgress(game)).length;
}
function pairScore(p){
  return arrivedCount(p)+arrivedCount(partner(game,p));
}
function teamState(){
  if(!game.duplas)return null;
  const me=kind==='local'?actorFor(game):viewer();
  if(!me)return null;
  const ally=partner(game,me),opts=cooperation(game);
  const active=localActor()&&actorFor(game)===me&&!game.winner&&!selected&&movementTimer===null;
  const signalOk=active&&me===game.players[game.turn]&&!game.signaled&&['move','roll'].includes(game.phase);
  const wait=(me.shareAt||0)-game.round;
  const combo=me.comboBonus?'Combo ativo · rolagem extra':ally.captureRound===game.round&&me.captureRound!==game.round?'Capture nesta rodada para completar o combo!':'';
  return {me,ally,opts,active,signalOk,wait,combo};
}
function renderPairBar(pair){
  const bar=$('pair-bar'),key=$('board-key');
  bar.hidden=!pair||!!game.winner;
  bar.parentElement.classList.toggle('paired',!bar.hidden);
  key.classList.remove('team-alert');
  if(bar.hidden){bar.replaceChildren();return;}
  const {me,ally,opts,active,signalOk,wait,combo}=pair;
  const color=getColor(ally.color).name;
  const move=game.phase==='move';
  if(me.note&&seenNotes.get(me.id)?.serial!==me.note.serial){
    seenNotes.set(me.id,{serial:me.note.serial,round:game.round});
  }
  const notice=me.note&&seenNotes.get(me.id)?.round===game.round?color+' · '+me.note.text:
    game.shared?getColor(current(game).color).name+' recebeu o dado':
    game.helping?'Ajuda final · '+getColor(current(game).color).name:combo;
  if(notice){
    key.textContent=notice;
    key.classList.add('team-alert');
  }
  const shortcut=(type,art,label,description)=>{
    const enabled=type==='signal'?signalOk:active&&opts[type];
    const direct=type==='share';
    return '<button type="button" data-quick="'+type+'" title="'+esc(description)+'" aria-label="'+esc(description)+'"'+
      (direct?'':' aria-haspopup="dialog" aria-controls="team-panel"')+(enabled?'':' disabled')+'>'+icon(art)+'<span>'+esc(label)+'</span></button>';
  };
  const die=game.die;
  const next=wait>0?'Volta na rodada '+me.shareAt:'';
  bar.setAttribute('aria-label','Cooperação com '+ally.name+' · '+color);
  bar.innerHTML=(move?
    shortcut('share','dice',next?'Passe · rodada '+me.shareAt:'Passar dado · '+die,'Passar o dado '+die+' para '+color+(next?' · '+next:'')):
    shortcut('gift','gift','Presentear','Presentear '+color+' com uma carta')+
    shortcut('cover','shield','Proteger','Proteger um peão de '+color))+
    shortcut('signal','chat',game.signaled&&me===game.players[game.turn]?'Enviado':'Recado','Enviar recado para '+color);
  paintMenuIcons(bar);
  return notice;
}
$('pair-bar').addEventListener('click',e=>{
  const button=e.target.closest('[data-quick]');
  if(!button||button.disabled||screen!=='match')return;
  const pair=teamState(),type=button.dataset.quick;
  if(!pair?.active||!(type==='signal'?pair.signalOk:pair.opts[type]))return;
  if(type==='share')take({type});
  else teamPanel(type);
});
function teamPanel(view='all'){
  const pair=teamState();
  if(!pair)return;
  const {me,ally,opts,active,signalOk,wait,combo}=pair;
  const panel=$('team-panel');
  const sameView=panel.open&&panel.dataset.view===view;
  const scroll=sameView?panel.querySelector('.team-body').scrollTop:0;
  const expanded=sameView?[...panel.querySelectorAll('details[open] summary')].map(el=>el.textContent):[];
  panel.dataset.view=view;
  const button=(type,label,ok,index=0)=>'<button data-team="'+type+'" data-index="'+index+'"'+(active&&ok?'':' disabled')+'>'+
    (type==='gift'&&CARD[me.hand[index]]?cardImage(CARD[me.hand[index]])+'<span class="gift-label">'+esc(label)+'</span>':
      (type==='signal'?impactIcon([25,1,20][index]??21):type==='share'?impactIcon(6):'')+esc(label))+'</button>';
  const badge=p=>'<div class="ally">'+avatar(p)+'<div><b>'+esc(p.name)+'</b><small>'+getColor(p.color).name+' · '+arrivedCount(p)+'/4</small></div></div>';
  const dots=[me,ally].map(p=>'<div style="--ally:'+getColor(p.color).hex+'">'+
    p.pawns.map(x=>'<i'+(x.pos===maxProgress(game)?' class="home"':'')+'></i>').join('')+'</div>').join('');
  const info=!active?'As ações ficam disponíveis na sua vez.':
    game.helping?'Ajuda final · Mova os peões de '+getColor(ally.color).name+'.':
    game.shared?'Dado recebido · Escolha um peão no tabuleiro.':
    game.phase==='move'?(opts.share?'Passe o dado ou mova um dos seus peões.':
      wait>0?'O passe volta na rodada '+me.shareAt+'.':'Seu parceiro não pode usar este dado.'):
    game.cardUsed||game.rolled?'Você poderá usar outra ação de carta no próximo turno.':
    'Antes de rolar, você pode presentear, proteger o parceiro ou usar uma carta.';
  const actions=button('share',wait>0?'Rodada '+me.shareAt:'Passar dado'+(game.phase==='move'?' · '+game.die:''),opts.share);
  const notes=me.note?'<div class="pair-note">'+esc(me.note.from)+' · '+esc(me.note.text)+'</div>':'';
  const gifts=me.hand.length?'<div class="gifts">'+me.hand.map((id,i)=>button('gift',CARD[id]?.name||'Carta',opts.gift,i)).join('')+'</div>':
    '<p class="team-tip">Sua mão está vazia. Pare numa Estrela para comprar uma carta.</p>';
  const messages='<div class="team-signals">'+signals.map((text,i)=>button('signal',text,signalOk,i)).join('')+'</div>';
  const title={gift:'Presentear carta',signal:'Enviar recado',cover:'Proteger parceiro'}[view]||'Dupla '+me.team;
  const color=getColor(ally.color).name;
  const recipient='<p class="team-tip">Para <b>'+esc(ally.name)+'</b>'+(ally.name===color?'':' · '+color)+
    (view==='gift'?' · '+ally.hand.length+'/3 cartas':'')+'</p>';
  const body=view==='gift'?recipient+gifts:view==='signal'?recipient+messages:
    view==='cover'?teamExtras(game,me,ally,active,true):
    '<section class="team-score"><div class="allies">'+badge(me)+badge(ally)+'</div>'+
    '<div class="pair-track" aria-hidden="true">'+dots+'</div><strong>'+pairScore(me)+' de 8 peões no centro</strong></section>'+
    (combo?'<div class="pair-note">'+combo+'</div>':'')+
    '<div class="pair-tools">'+actions+'<p class="team-tip">'+esc(info)+'</p></div>'+
    teamExtras(game,me,ally,active)+
    '<section class="team-give"><h3>'+impactIcon(23)+'Presentear carta <small>Parceiro · '+ally.hand.length+'/3</small></h3>'+gifts+'</section>'+
    '<section class="team-say"><h3>'+impactIcon(21)+'Recados '+(game.signaled&&active?'<small>Enviado</small>':'')+'</h3>'+notes+messages+'</section>'+
    '<details><summary>Como jogar em dupla</summary><p>Oito peões no centro vencem a partida. Quem terminar primeiro continua jogando pelos peões do parceiro.</p>'+
    '<p><b>Passe</b> · Uma vez a cada três rodadas, entregue o dado ao parceiro para ele mover no seu lugar.</p>'+
    '<p><b>Antes de rolar</b> · Presentear ou proteger o parceiro usa a ação de carta do turno.</p>'+
    '<p><b>Fortaleza</b> · Peões dos dois parceiros na mesma casa resistem a capturas comuns. O anel dourado indica a proteção.</p>'+
    '<p><b>Combo</b> · Se os dois capturarem na mesma rodada, cada um ganha uma rolagem extra.</p><p>'+guides.duplas+'</p></details>';
  const crest=view==='all'?mascot('duplas'):impactIcon({gift:23,signal:21,cover:25}[view]);
  panel.innerHTML='<header class="popup-bar"><span class="impact-crest" aria-hidden="true">'+crest+'</span><h2 id="team-heading">'+title+'</h2><button type="button" class="team-close" aria-label="Fechar"></button></header>'+
    '<div class="team-body" tabindex="0" role="region" aria-labelledby="team-heading">'+body+'</div>';
  const mission=panel.querySelector('.power-panel h3');
  if(mission)mission.insertAdjacentHTML('afterbegin',impactIcon(11));
  for(const detail of panel.querySelectorAll('details'))detail.open=expanded.includes(detail.querySelector('summary').textContent);
  paintMenuIcons(panel);
  const serial=game.serial;
  panel.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled||b.dataset.special)return;
    panel.close();
    if(b.dataset.team&&game.serial===serial){
      take({type:b.dataset.team,index:Number(b.dataset.index)});
    }
  };
  if(!panel.open)panel.showModal();
  panel.querySelector('.team-body').scrollTop=scroll;
  if(kind!=='online')clearTimeout(timer);
}
$('life-close').addEventListener('click',()=>$('life-choice').close(''));
$('team-panel').addEventListener('close',scheduleBot);
function handContent(){
  const player=viewer();
  const hand=player?.hand??[];
  const caption=kind==='local'?'Cartas de '+player.name:'Cartas na mão';
  const variant=hasVariantCards(game);
  const empty=variant?'Pouse numa Estrela ou aguarde a distribuição a cada três rodadas.':'Pouse numa Casa Estrela para comprar uma carta.';
  const effects=player?[player.insured&&'Seguro ativo',player.invested&&'Renda dobrada',player.sheltered&&'Abrigo ativo',
    player.armored!=null&&'Coroa blindada',game.secondChance&&player===current(game)&&'Segunda Chance'].filter(Boolean):[];
  const tip=!localActor()?'Aguarde sua vez.':game.cardUsed?'Você já usou uma carta neste turno.':
    game.phase!=='roll'||game.repeat||game.bonusRoll?'Use uma carta antes da primeira rolagem do turno.':'Escolha uma carta antes de rolar o dado.';
  return '<div class="identity-content table-sheet">'+
    '<div class="hand-caption"><span>'+esc(caption)+'</span><b>'+hand.length+' / '+handLimit(game)+'</b>'+
    (variant?'<button type="button" class="deck-rules" data-action="match-rules" aria-label="Regras do modo">'+icon('book')+'Regras</button>':'')+'</div>'+
    '<div id="hand" class="hand">'+(hand.length?hand.map(id=>id?smallCard(CARD[id],'hand'):
      '<div class="play-card illustrated back" role="img" aria-label="Carta oculta">'+backImage+'</div>').join(''):
      '<p class="identity-note">'+empty+'</p>')+'</div>'+
    (variant&&hand.length?'<p class="deck-note">'+tip+'</p>':'')+
    (effects.length?'<p class="deck-note active">'+effects.join(' · ')+'</p>':'')+'</div>'+
    '<div class="dialog-actions identity-actions">'+btn('Catálogo de cartas','catalog-open','identity-secondary','book')+'</div>';
}
function playersContent(){
  const viewing=viewer(),variant=variantOf(game),mode=game.duplas?'duplas':game.mode;
  const active=game.winner?null:actorFor(game).id;
  const goal=maxProgress(game);
  const list=(variant?standing(game):game.players).map((player,i)=>{
    const color=getColor(player.color),turn=player.id===active;
    const arrived=player.pawns.filter(pawn=>pawn.pos===goal).length;
    const place=(game.placements?.indexOf(player.id)??-1)+1;
    const member=room?.members.find(other=>other.id===player.id);
    const status=[color.name];
    if(game.duplas)status.push('Dupla '+player.team);
    if(player.withdrawn)status.push('Abandonou');
    else if(place&&!variant)status.push(game.duplas?'Concluiu':place+'º lugar');
    else if(member&&!member.connected)status.push('Desconectado');
    else if(player.bot)status.push('Bot');
    else if(player.id===viewing?.id&&kind!=='local'&&player.name!=='Você')status.push('Você');
    const pieces=player.pawns.map(pawn=>'<i class="'+(pawn.pos===goal?'home':pawn.pos>=0?'out':'')+'"></i>').join('');
    const score=variant?`<strong>${esc(variantScore(game,player))}</strong>`:
      `<strong>${arrived}/4</strong><span class="piece-track" aria-hidden="true">${pieces}</span>`;
    return `<li style="--seat:${color.hex};--tint:${color.light};--deep:${color.ink}" ${turn?'aria-current="true"':''}>
      ${variant?'<b class="seat-rank">'+(i+1)+'º</b>':''}${avatar(player)}
      <div class="seat-info"><strong>${esc(player.name)}</strong>
        <small>${esc(status.join(' · '))}</small>
        ${variant&&!player.withdrawn?'<small>'+esc(variantDetail(game,player))+'</small>':''}
      </div>
      <div class="seat-points" ${variant?'':'aria-label="'+arrived+' de 4 peões na chegada"'}>${turn?'<b>Na vez</b>':''}${score}</div>
    </li>`;
  }).join('');
  const info=variant?powers(game,localActor()&&!selected&&movementTimer===null,viewing)+
    '<p class="variant-help">'+(game.mode==='tycoon'&&!simpleTycoon(game)?legacyGuide:variant.guide)+'</p>':'';
  return `<div class="log-round">${modeIcon(mode)}<span>${modes[mode][0]}</span><b>Rodada ${game.round}</b></div>
    <div class="identity-content seats-scroll">
      ${variant?'<div class="seat-goal">Objetivo · '+modeGoal(game)+'</div>':''}
      <ol id="players" class="match-seats" aria-label="Jogadores na mesa">${list}</ol>
      ${info}
    </div>
    ${variant?'':'<div class="track-key"><span><i></i>Base</span><span><i class="out"></i>Na pista</span><span><i class="home"></i>Chegada</span></div>'}`;
}
function activityContent(){
  const rows=[...game.history].reverse().map((event,index)=>{
    const symbol={dice:6,pawn:26,duel:24,cards:1,gift:23,shield:25,bolt:20,coin:5,crown:13,trophy:3,star:31}[event.icon];
    const artwork=symbol===undefined?icon(event.icon):impactIcon(symbol);
    return '<li><span class="log-badge">'+artwork+'</span><div>'+(index?'':'<strong>Última jogada</strong>')+esc(event.text)+'</div></li>';
  }).join('');
  return '<div class="log-round">'+modeIcon(game.duplas?'duplas':game.mode)+'<span>'+modes[game.duplas?'duplas':game.mode][0]+'</span><b>Rodada '+game.round+'</b></div>'+
    '<div class="identity-content log-scroll"><ol id="activity" class="rival-log" aria-label="Histórico de jogadas">'+
    (rows||'<li>Aguardando a primeira jogada.</li>')+'</ol></div>'+
    '<div class="dialog-actions identity-actions">'+btn('Abrir chat','chat-open','identity-secondary','chat')+'</div>';
}
function cardFeature(card,description,showTitle=false){
  return '<div class="feature-card'+(card.artwork?' illustrated':'')+'"><div class="feature-illustration">'+cardImage(card)+'</div>'+
    '<div class="feature-effect">'+(showTitle?'<h3>'+esc(card.name)+'</h3>':'')+
    '<div class="card-category">'+esc(card.type)+'</div><p>'+esc(description)+'</p></div></div>';
}
function cardContent(){
  const {id,origin}=selectedCard,live=origin==='hand';
  prepareSpells();
  const c=cardInfo(id,live?game:catalogRules());
  const availableIn=['turbo','duplas',...Object.keys(variantDecks).filter(id=>id!=='tournament'||game.mode==='tournament')].filter(mode=>
    (variantDecks[mode]??CARDS.map(card=>card.id)).includes(id)).map(mode=>modes[mode][0]);
  const unavailable=hasVariantCards(game)&&localActor()&&game.phase==='roll'&&!game.cardUsed&&!game.repeat?({
    invasion:'É preciso haver uma coroa rival sem blindagem.',armor:'Conquiste uma coroa antes de protegê-la.',
    investment:'Compre um terreno antes de investir.',insurance:'Seu seguro já está ativo.',shelter:'Você já tem um abrigo.',
    heal:'Nenhum peão vivo está ferido.',duel:'Nenhum rival exposto está a até seis casas.',
    strike:'Nenhum rival exposto está ao alcance.',swap:'A troca exige dois peões fora de casas seguras.',
    freeze:'Não há peões rivais disponíveis fora das casas seguras.'
  }[id]??'Não há alvo válido para esta carta.'):'Use uma carta antes da primeira rolagem da sua vez.';
  const enabled=live&&movementTimer===null&&localActor()&&canCard(game,id);
  const oldDescriptions={reroll:'Depois de rolar, substitua seu resultado por uma nova rolagem.',
    treasure:'Compre duas cartas, respeitando o limite de cinco na mão.'};
  const description=screen==='match'&&!followsRegulation(game)?oldDescriptions[id]??c.text:c.text;
  return '<div class="identity-content">'+cardFeature(c,description)+
    (live&&!enabled?'<p class="quiet-note card-unavailable">'+unavailable+'</p>':'')+
    (!live&&catalogMode==='all'?'<p class="deck-note">'+availableIn.join(' · ')+'</p>':'')+
    '</div><div class="dialog-actions identity-actions">'+
    (!live?btn('Ver efeito','card-demo','identity-primary','bolt'):'')+
    (live?btn('Usar carta','card-use','identity-primary','cards',!enabled):btn('Voltar ao catálogo','catalog-back','identity-secondary'))+
    (live&&movementTimer===null&&canDiscard(game,id)&&localActor()?btn('Descartar','card-discard','identity-secondary'):'')+
    (live?btn('Voltar às cartas','hand-back','identity-secondary'):'')+'</div>';
}
function showCardDemo(button){
  if(modal!=='card'||selectedCard?.origin!=='catalog'||!button)return;
  const host=$('dialog-body').querySelector('.identity-content');
  const id=selectedCard.id;
  host.innerHTML='<div class="spell-demo"><canvas role="img" aria-label="Efeito de '+esc(CARD[id].name)+'"></canvas><p>'+esc(cardInfo(id,catalogRules()).text)+'</p></div>';
  const blue=document.createElement('canvas'),red=document.createElement('canvas');
  paintPawn(blue,getColor('blue'),wallet.equipped.pawns);
  paintPawn(red,getColor('red'));
  hush();
  previewSpell(host.querySelector('canvas'),id,blue,red,wallet.equipped.pawns,span=>playSfx(id,0,1,1,{span}));
  button.textContent='Repetir efeito';
  host.scrollTop=0;
}
function cardChoiceContent(){
  const {id,target}=selected;
  let options, prompt;
  if(id==='boost'){
    const pawn=targetsFor(game,id).find(option=>option.player===target.player&&option.index===target.index);
    options=Array.from({length:pawn?.maxSteps??0},(_,index)=>{
      const steps=index+1;
      return btn(steps+(steps===1?' casa':' casas'),'card-steps-'+steps,'identity-secondary');
    });
    prompt='Quantas casas o peão vai avançar?';
  }else{
    options=targetsFor(game,id).map(({player})=>{
      const rival=game.players.find(playerEntry=>playerEntry.id===player);
      return btn(getColor(rival.color).name+' · '+rival.name,'card-player-'+game.players.indexOf(rival),'identity-secondary');
    });
    prompt='Quem deverá mover o peão menos avançado?';
  }
  return '<div class="identity-content"><p class="identity-turn">'+esc(prompt)+'</p>'+
    '<div class="draw-offers">'+options.join('')+'</div></div>'+
    '<div class="dialog-actions identity-actions">'+btn('Cancelar','card-cancel','identity-secondary')+'</div>';
}
function fortuneContent(){
  return '<div class="identity-content">'+cardFeature(CARD.fortune,CARD.fortune.text)+'</div>'+
    '<div class="dialog-actions identity-actions">'+btn('Rolar dado especial','fortune-roll','identity-primary','dice',!localActor()||movementTimer!==null)+'</div>';
}
function drawContent(){
  if(!game.draw||!localActor())return '<p class="identity-note">Aguarde a escolha da carta.</p>';
  if(game.phase==='drawResult'){
    const card=cardInfo(game.draw.offer,game);
    return '<div class="identity-content draw-result" role="status">'+cardFeature(card,card.text,true)+'</div>';
  }
  if(game.phase==='exchange'){
    const card=cardInfo(game.draw.offer,game);
    const offers=current(game).hand.map((id,i)=>{
      const held=CARD[id];
      return '<button type="button" class="btn identity-secondary" data-action="draw-swap-'+i+'" aria-label="'+esc(held.name)+'" title="'+esc(held.name)+'">'+
        cardImage(held)+'<span>'+esc(held.name)+'</span></button>';
    }).join('');
    return '<div class="identity-content draw-result">'+cardFeature(card,card.text,true)+
      '<p class="quiet-note">Qual carta sai da sua mão?</p><div class="draw-offers" style="--offers:'+current(game).hand.length+'">'+offers+'</div></div>'+
      '<div class="dialog-actions identity-actions">'+btn('Recusar nova carta','draw-decline','identity-secondary')+'</div>';
  }
  const frame=drawPresentation(game.draw,gameNow());
  const cards=game.draw.cards.map((id,i)=>{
    const card=CARD[id];
    const slot=frame.order.indexOf(i);
    const location='--draw-column:'+(slot%2)+';--draw-row:'+Math.floor(slot/2);
    return '<button type="button" class="draw-card'+(card.artwork?' illustrated':'')+(frame.preview?'':' face-down')+
      '" data-draw-card="'+i+'" data-action="draw-pick-'+slot+'" style="'+location+'" aria-pressed="'+(game.draw.selection===slot)+
      '" aria-label="'+esc(frame.preview?card.name:'Carta '+(slot+1))+'"'+(frame.ready?'':' disabled')+'><span class="draw-visual" aria-hidden="true">'+
      '<span class="draw-face">'+cardImage(card)+(card.artwork?'':'<strong>'+esc(card.name)+'</strong>')+'</span>'+
      '<span class="draw-back">'+backImage+'</span></span></button>';
  }).join('');
  return '<div id="draw-steps" data-stage="'+frame.stage+'" aria-hidden="true"><b>Memorize</b><b>Observe</b><b>Escolha</b></div>'+
    '<div class="identity-content draw-stage"><div class="draw-grid" style="--draw-swap:'+
    drawSwapDuration(game.draw)+'ms" aria-label="Cartas da casa Estrela">'+cards+'</div></div>'+
    '<div class="dialog-actions identity-actions"><p class="draw-status" id="draw-status" role="status">'+esc(frame.status)+'</p>'+
    '<button type="button" id="draw-confirm" class="btn identity-primary" data-action="draw-confirm" disabled>Confirmar carta</button></div>';
}
function tabButton(text,action,active){
  return '<button type="button" class="option '+(active?'selected':'')+'" aria-pressed="'+active+'" data-action="'+action+'">'+text+'</button>';
}
function rulesContent(){
  if(bookOverview)return '<div class="identity-content mode-picker mode-shelf"><h3 class="picker-heading">Como jogar</h3>'+modeMenu(true)+'</div>'+
    '<div class="identity-actions">'+btn('Regras das cartas','read-cards','identity-primary','cards')+'</div>';

  const oldMatch=screen==='match'&&!followsRegulation(game);
  const rulesVersion=screen==='match'?game.rulesVersion:currentRulesVersion;
  const latest=referenceRules({rulesVersion});
  const layout=screen==='match'?game.layout:currentBoardLayout;
  const classicSafety=latest||layout!==currentBoardLayout?'As saídas e as estrelas do Clássico são seguras.':'As saídas coloridas são as únicas casas seguras da rota comum.';
  const tileList=board=>{
    const geometry=geometryFor({board,layout,rulesVersion});
    const names={card:'Estrela',speed:'Turbo',shield:'Escudo',duel:'Duelo'};
    return '<ul>'+Object.entries(names).map(([role,name])=>{
      const slots=Object.entries(geometry.special).filter(([,value])=>value===role).map(([tile])=>tile);
      return '<li><b>'+name+'</b> · '+slots.join(', ')+'</li>';
    }).join('')+'</ul>';
  };
  const chapters={
    classic:{body:
      '<ol><li>Cada jogador tem quatro peões. Tire 6 para colocar um peão na saída da sua cor. Peões na rota avançam o valor do dado.</li>'+
      '<li>Se houver um único movimento, ele acontece automaticamente. Quando houver opções, toque num peão destacado. Sem movimento, a vez passa, exceto se sair 6.</li>'+
      '<li>Tire 6, capture um peão rival ou leve um peão ao centro para rolar de novo. Os bônus da mesma jogada não se acumulam. A chegada exige o valor exato.</li>'+
      '<li>'+classicSafety+' Em casa desprotegida na rota comum, capture até um peão por adversário. Peões podem dividir a casa.</li></ol>'+
      '<p>Ao levar quatro peões ao centro, você recebe sua colocação e sai dos turnos. A partida termina quando resta um jogador, que recebe o último lugar.</p>'},
    turbo:{body:
      '<p>Tirar 6, capturar ou chegar ao centro concede uma jogada extra. Com os quatro peões na base, a terceira tentativa seguida sem 6 libera um deles.</p>'+
      '<h4>Casas do anel</h4><ul><li><b>Estrela.</b> Memorize quatro cartas diferentes por 2,8 s. Depois de seis trocas, escolha e confirme em até 20 s. Ao fim do tempo, vale a carta marcada ou uma aleatória. Com três na mão, troque uma delas ou recuse a nova.</li>'+
      '<li><b>Turbo.</b> Avance três casas quando couber. Esse avanço ignora capturas e efeitos de casas. Chegar ao centro concede uma jogada extra e pousar num Duelo ocupado inicia o confronto.</li>'+
      '<li><b>Escudo.</b> Protege o peão pelo resto do turno e '+(latest?'pelas próximas '+houseShieldRounds+' rodadas completas':'pelos dois próximos turnos dele')+'. Bloqueios e rolagens extras preservam a proteção.</li>'+
      '<li><b>Duelo.</b> Quem cai na casa confronta os rivais que já estão nela, um por vez. O dado menor volta à base. Empates repetem a rolagem. '+(latest?'Escudos bloqueiam a eliminação. Depois do duelo, valem os bônus já obtidos no turno.':'Escudo e Espelho podem evitar a eliminação.')+'</li></ul>'+
      '<p>As saídas coloridas são seguras. A captura vem antes do efeito da casa. Quando um rival empilha peões, o jogo prefere capturar um peão sem escudo. No Duelo, o confronto decide a jogada.</p>'},
    duplas:{body:
      '<p>As cores opostas jogam juntas, em duas ou três duplas. Valem as regras do Turbo. Aliados não se atacam. A primeira dupla a colocar oito peões no centro vence.</p>'+
      '<h4>Ações da dupla</h4><p>Use os atalhos abaixo do tabuleiro. O botão Dupla mostra a cor do parceiro e abre os detalhes da equipe.</p><ul>'+
      '<li><b>Presente.</b> Envie uma carta se houver espaço na mão do parceiro. Presentear ou proteger o parceiro usa a ação de carta antes da primeira rolagem.</li>'+
      '<li><b>Passe.</b> Uma vez a cada três rodadas, passe o dado após rolar. Seu parceiro escolhe qual peão mover. A jogada encerra seu turno.</li>'+
      '<li><b>Recados.</b> Envie uma mensagem por turno. Os bots podem ajudar com cartas ou proteção quando disponíveis.</li></ul>'+
      '<h4>No tabuleiro</h4><ul><li><b>Fortaleza.</b> Dois parceiros na mesma casa ficam protegidos contra capturas comuns. Procure o anel dourado.</li>'+
      '<li><b>Combo.</b> Se ambos capturarem na mesma rodada, cada um ganha uma rolagem extra.</li>'+
      '<li><b>Ajuda final.</b> Quando seus quatro peões chegarem, use seus turnos para mover os peões do parceiro.</li></ul>'},
    cards:{title:'Cartas do Turbo',body:
      '<ul><li>A mão comporta três cartas. '+(latest?'Todos começam com a mão vazia.':'A sua mão inicial tem '+esc(new Intl.ListFormat('pt-BR').format(starterCards.map(id=>CARD[id].name)))+'.')+'</li>'+
      '<li>Use até uma carta antes da primeira rolagem do turno. '+(latest?'Descarte cartas enquanto aguarda qualquer rolagem do seu turno.':'Descarte cartas nesse mesmo período sem gastar o uso.')+'</li>'+
      '<li>As cartas de movimento atuam no anel. Peões congelados ficam fora da escolha do dono. '+
      (latest?'A Velocidade Máxima ativa o efeito da casa especial onde o peão pousar. As demais cartas de movimento preservam os ocupantes e passam pelas casas sem ativar os efeitos.':'Os ocupantes da casa permanecem no lugar e os efeitos da casa são ignorados.')+'</li>'+
      '<li>Ataques de carta atingem rivais ainda na disputa, fora das saídas seguras e da reta final. Escudo bloqueia ataques. '+(latest?'Espelho rebate uma carta de ataque e dura até '+mirrorRounds+' rodadas completas. Ordem Real tem o jogador como alvo e vale para a próxima rolagem.':'Espelho reflete ataques.')+' A carta usada é consumida.</li>'+
      '<li>Se faltar um alvo válido ou você cancelar a seleção, a carta fica na mão.</li></ul>'+
      '<div class="dialog-actions">'+btn('Ver as 12 cartas','catalog-open','identity-secondary','cards')+'</div>'},
    table:{title:'Tabuleiros e posições',body:
      '<p>O Tradicional tem 52 casas para dois a quatro jogadores. A Estrela tem 78 casas para cinco ou seis. Com cinco jogadores o braço do Roxo fica vazio. Salas online aceitam dois a quatro jogadores ou quatro e seis em Duplas.</p>'+
      '<h4>Ordem das cores</h4><ul>'+[2,3,4,5,6].map(count=>'<li><b>'+count+' jogadores.</b> '+colorsForCount(count).map(color=>color.name).join(' → ')+'</li>').join('')+'</ul>'+
      '<p>A saída Azul é a casa 0. As saídas ficam a cada 13 casas. '+classicSafety+'</p>'+
      '<h4>Casas Turbo no Tradicional</h4>'+tileList('square')+
      '<h4>Casas Turbo na Estrela</h4>'+tileList('hex')+
      '<p>A chegada fica na posição relativa 57 no Tradicional e 83 na Estrela. Use Tab e Enter para jogar com teclado. A barra de espaço rola o dado com o foco fora dos controles.</p>'}
  };
  if(oldMatch)return '<div class="identity-content identity-page"><p>Esta partida começou com as regras anteriores.</p>'+
    '<ul><li>Tire 6 para sair da base ou rolar de novo. Em casa desprotegida, cair sobre um rival envia o peão dele à base.</li>'+
    '<li>No Turbo, a mão comporta cinco cartas. A estrela dá uma carta, o raio aciona um evento e as espadas iniciam um duelo.</li>'+
    '<li>Leve os quatro peões à chegada para vencer.</li></ul></div>';
  const isMode=bookTab==='modes';
  const chaptersNav=[['modes','Modos',11],['cards','Cartas',1],['table','Tabuleiros',6]];
  const tabs='<nav class="identity-chapters" aria-label="Capítulos">'+chaptersNav.map(([id,title,art])=>
    tabButton(impactIcon(art)+title,'rules-'+id,bookTab===id)).join('')+'</nav>';
  const filter=isMode||bookTab==='cards'?modeFilter(bookMode,Object.entries(modes).map(([key,[label]])=>[key,label])):'';
  const spec=variants[bookMode];
  const oldDeck=screen==='match'&&game.mode===bookMode&&spec&&!hasVariantCards(game);
  const variantGuide=oldDeck?'<p>Esta partida começou sem cartas e mantém as regras originais.</p>':
    spec?'<p>'+handGuide+'</p><p><b>Mão inicial</b> · '+variantDecks[bookMode].slice(0,2).map(id=>CARD[id].name).join(' e ')+'.'+
      (bookMode==='tournament'?' A mão é renovada em cada corrida.':bookMode==='survival'?' Cura só entra com duas ou três vidas por peão.':'')+'</p>'+
      '<div class="dialog-actions">'+btn('Ver baralho do modo','catalog-open','identity-secondary','cards')+'</div>':'';
  if(spec)chapters.cards={title:'Cartas do modo',body:variantGuide};
  if(bookMode==='duplas')chapters.cards.title='Cartas em Duplas';
  if(bookMode==='classic')chapters.cards={title:'Clássico',body:'<p>O Clássico segue as regras tradicionais, sem cartas. Troque o modo acima para conhecer os outros baralhos.</p>'};
  const chapter=chapters[isMode?bookMode:bookTab];
  const oldTycoon=bookMode==='tycoon'&&screen==='match'&&game.mode==='tycoon'&&!simpleTycoon(game);
  const extra=isMode&&guides[bookMode]&&!(screen==='match'&&!advanced(game))?'<h4>Jogadas especiais</h4><p>'+guides[oldTycoon?'legacyTycoon':bookMode]+'</p>':'';
  const content=chapter?chapter.body:'<p>'+(oldTycoon?legacyGuide:spec.guide)+'</p><h4>Movimento dos peões</h4><p>'+circuitGuide+
    '</p><h4>Cartas</h4>'+variantGuide;
  const heading=isMode?'<h4 class="book-goal">'+impactIcon(3)+modes[bookMode][1]+'</h4>':'<h3>'+chapter.title+'</h3>';
  return tabs+filter+'<div class="identity-book"><div class="identity-content"><article class="identity-page rules-text">'+heading+
    content+extra+(isMode?'<h4>Mesas casuais</h4><p>Quem começa é sorteado. Segure um peão disponível para ver o destino sem jogar. Solte e toque para confirmar.</p><p>'+({classic:'A captura e a chegada dão outra rolagem.',turbo:'O sorteio reduz a chance de repetir cartas na mão. Ataques fortes e jogadas extras são mais raros.',duplas:'A saída automática espera sua decisão quando há um passe disponível. Cartas repetidas são menos frequentes.',king:'Até a quarta rodada, a Coroa Suprema vale dois pontos. Depois vale três.',survival:'A última vida fica protegida durante as três primeiras rodadas.',tycoon:'Com cinco moedas ou menos, você paga no máximo duas de aluguel.'}[bookMode]||'')+'</p>':'')+'</article></div></div>';
}
function rankSummary(item){
  return Number(item.vitórias)+' '+(item.vitórias===1?'vitória':'vitórias')+' · '+
    Number(item.partidas)+' '+(item.partidas===1?'partida':'partidas');
}
function rankRows(items,ranked=false){
  if(!items.length)return '<p class="progress-notice rank-notice">A classificação aparece depois da primeira partida concluída.</p>';
  const rows=items.map((item,i)=>{
    const points=item.pontos??localPoints(item);
    const {tier}=rankProgress(points);
    return '<tr data-position="'+(i+1)+'"><td><b class="progress-position">'+(i+1)+'º</b></td>'+
      '<th scope="row"><div class="progress-player">'+(ranked?'<img src="'+emblemPath(tier)+'" alt="">':'')+
      '<div><strong>'+esc(item.nome)+'</strong>'+(ranked?'<span>'+tier.name+'</span>':'')+
      '<small>'+rankSummary(item)+'</small></div></div></th>'+
      '<td class="progress-points">'+formatPoints(points)+'</td></tr>';
  }).join('');
  return '<table class="progress-table" aria-label="Classificação"><thead><tr>'+
    '<th scope="col" abbr="Posição">Pos.</th><th scope="col">Jogador</th><th scope="col">Pontos</th></tr></thead>'+
    '<tbody>'+rows+'</tbody></table>';
}
let rankingAbort;
function rankingContent(){
  const local=Object.values(stored('ludo-local-ranking',{})).sort((a,b)=>localPoints(b)-localPoints(a)||b.vitórias-a.vitórias);
  const tabs=localOnly?'':'<nav class="progress-tabs" aria-label="Tipo de classificação">'+
    tabButton('Neste dispositivo','rank-local',tab==='local')+tabButton('Ranqueada','rank-online',tab==='online')+'</nav>';
  if(tab!=='online')return tabs+'<div class="identity-content progress-scroll" id="rank-rows">'+rankRows(local)+'</div>';
  const legacy=boardMode==='legacy';
  const choices=Object.keys(rankedModes).map(id=>'<option value="'+id+'"'+(id===boardMode?' selected':'')+'>'+modes[id][0]+'</option>').join('')+
    (hasLegacy?'<option value="legacy"'+(legacy?' selected':'')+'>Histórico geral</option>':'');
  const points=legacy?legacyRecord?.pontos:rankScores[boardMode]??rankRules.start;
  const filter='<div class="rank-filter">'+(legacy?'<img alt="" src="./assets/icons/trophy.webp">':modeIcon(boardMode))+
    '<select id="rank-filter" aria-label="Classificação por modo">'+choices+'</select>'+
    (validPoints(points)?'<span>Você<strong>'+formatPoints(points)+' pts</strong></span>':'')+'</div>';
  const note=legacy?'<p class="rank-fair">Clássico e Turbo antes da separação das ligas</p>':'';
  return tabs+filter+note+'<div class="identity-content progress-scroll" id="rank-rows" aria-live="polite">'+
    '<p class="progress-notice rank-notice">Carregando classificação…</p></div>'+
    '<div class="dialog-actions identity-actions">'+btn('Abrir ranqueada','rank-play','identity-primary','trophy')+'</div>';
}
function remoteRanking(){
  rankingAbort?.abort();
  const ctrl=new AbortController();
  rankingAbort=ctrl;
  const endpoint=onlineURL();
  fetch(endpoint+'/api/ranked?mode='+encodeURIComponent(boardMode),{signal:ctrl.signal}).then(response=>{
    if(!response.ok)throw Error();
    return response.json();
  }).then(items=>{
    if(!ctrl.signal.aborted&&modal==='ranking'&&tab==='online')$('rank-rows').innerHTML=rankRows(items,true);
  }).catch(()=>{
    if(!ctrl.signal.aborted&&modal==='ranking'&&tab==='online'){
      $('rank-rows').innerHTML='<p class="progress-notice rank-notice">Classificação online indisponível.</p>';
    }
  });
}
function soundSymbol(symbol){
  const path=symbol==='music'?'M9 4L22 1V18a4 4 0 1 1-3-4V7L12 9v10a4 4 0 1 1-3-4Z':
    'M2 8h4l6-5v18l-6-5H2Z M15 8Q19 12 15 16l-1-2q2-2 0-4Z M18 4Q27 12 18 20l-1.5-2Q23 12 16.5 6Z';
  return '<svg class="sound-icon" viewBox="0 0 25 25" aria-hidden="true"><path d="'+path+'"/></svg>';
}
function volumeField(id,label,value,symbol){
  return '<div class="volume-row"><label for="'+id+'">'+soundSymbol(symbol)+label+'</label>'+
    '<input type="range" id="'+id+'" name="'+id+'" min="0" max="100" value="'+value+'" style="--volume:'+value+'%">'+
    '<output for="'+id+'">'+value+'%</output></div>';
}
function settingsContent(){
  const file=document.documentElement.dataset.download;
  const manual=document.documentElement.dataset.manual;
  const downloads=file||manual?'<p class="settings-download">'+
    (manual?'<a class="text-btn" href="'+esc(manual)+'" target="_blank" rel="noopener">Manual do jogo (PDF)</a>':'')+
    (file?'<a class="text-btn" href="'+esc(file)+'" download>Baixar versão offline</a>':'')+'</p>':'';
  return '<form id="settings-form"><div class="identity-content settings-sheet"><h3>Perfil de jogador</h3><div class="settings-identity">'+
    avatar({color:settings.color},wallet.equipped)+'<div><label for="name-input">Nome no jogo</label>'+
    '<input id="name-input" name="name" maxlength="24" required value="'+esc(settings.name)+'"></div></div>'+
    '<a class="rv-link" href="./galeria.html?v=164" target="_blank" rel="noopener">Galeria de efeitos e sons ›</a><fieldset class="audio-sheet"><legend>Som e vibração</legend>'+volumeField('musicVolume','Música',settings.musicVolume,'music')+
    volumeField('effectsVolume','Efeitos',settings.effectsVolume,'sound')+
    '<label class="switch-row"><span id="vibration-label">'+icon('bolt')+'Vibrar ao rolar e capturar</span><span class="switch-toggle">'+
    '<input class="switch" name="vibration" type="checkbox" role="switch" aria-labelledby="vibration-label" '+
    (settings.vibration?'checked':'')+'><span class="switch-status" aria-hidden="true">'+
    '<span class="switch-on">Ligada</span><span class="switch-off">Desligada</span></span></span></label></fieldset>'+
    (isNative?'<div class="settings-server"><label for="server-input">Endereço HTTPS do servidor online</label>'+
      '<input id="server-input" name="server" type="url" value="'+esc(settings.server||'')+'" placeholder="https://seu-servidor.example"></div>':'')+
    (matchStarted?'<p class="quiet-note settings-note">'+
    (kind==='online'?'A partida online continua enquanto este painel estiver aberto.':'Jogo local pausado.')+'</p>':'')+
    downloads+'</div><div class="dialog-actions identity-actions"><button type="submit" class="btn identity-primary">'+
    icon('check')+'Salvar e voltar</button></div></form>';
}
function chatMessages(){
  const chat=room?.chat||localChat;
  return chat.length?chat.map(m=>'<div class="chat-bubble"><b>'+esc(m.name)+'</b><p>'+
    (m.reaction?icon(m.reaction):'')+esc(m.text)+'</p></div>').join(''):
    '<p class="quiet-note chat-empty">As mensagens da mesa aparecem aqui.</p>';
}
function refreshChat(){
  const stream=$('chat-stream');
  const scroll=stream.scrollTop;
  const atEnd=stream.scrollHeight-scroll-stream.clientHeight<8;
  stream.innerHTML=chatMessages();
  paintMenuIcons(stream);icons(stream);
  stream.scrollTop=atEnd?stream.scrollHeight:scroll;
}
function chatContent(){
  return '<div class="chat-stream identity-content" id="chat-stream" role="log" aria-label="Mensagens da mesa" tabindex="0">'+chatMessages()+'</div>'+
    '<div class="chat-controls"><div class="chat-reactions" role="group" aria-label="Reações">'+
    Object.entries(REACTIONS).map(([id,label])=>btn(label,'react-'+id,'identity-secondary',id)).join('')+'</div>'+
    '<form class="chat-form" id="chat-form"><input aria-label="Mensagem" name="text" maxlength="180" placeholder="Escreva uma mensagem…" required>'+
    '<button type="submit" class="btn identity-primary">'+icon('arrow')+'Enviar</button></form>'+
    (room&&!room.game?'<div class="dialog-actions identity-actions">'+btn('Voltar à sala','lobby-open','identity-secondary')+'</div>':'')+'</div>';
}
function emojiRecipients(){
  const viewing=viewer();
  const players=kind==='online'?room.members.filter(player=>player.connected):game.players;
  return players.filter(player=>player.id!==viewing?.id);
}
function emojiRecipientChoices(players,selected){
  const choice=(id,name,label,artwork,rim)=>'<label class="emoji-recipient" title="'+esc(label)+'" style="--recipient-rim:'+rim+'">'+
    '<input type="radio" name="recipient" value="'+esc(id)+'" aria-label="'+esc(label)+'" required'+(id===selected?' checked':'')+'>'+
    artwork+'<span class="emoji-recipient-name">'+esc(name)+'</span></label>';
  const choices=players.map(player=>{
    const color=getColor(player.color);
    return choice(player.id,player.name,player.name+' · '+color.name+(player.bot?' · Bot':''),
      avatar(player),color.hex);
  });
  choices.push(choice('all','Todos','Todos os jogadores · Sua base',
    impactIcon(11),'#30c9ff'));
  const columns=choices.length>4?3:choices.length;
  return '<div class="emoji-recipient-grid" style="--recipient-columns:'+columns+'">'+choices.join('')+'</div>';
}
const selectedEmojiRecipient=form=>form?.querySelector('input[name="recipient"]:checked')?.value??'';
function emojiArt(emoji){
  if(emoji.group==='medal')return '<span class="emoji-art rv-pin"><img alt="" src="./assets/portraits/'+emoji.icon+'.webp"></span>';
  if(emoji.group==='ghost')return ghostArt(emoji===EMOJIS.ghostCheer);
  const {group,region:[left,top,width,height],clip}=emoji;
  const position=[left/(1536-width),top/(1024-height)];
  const size=[1536/width,1024/height];
  const percent=values=>values.map(value=>(100*value).toFixed(3)+'%').join(' ');
  return '<span class="emoji-art" aria-hidden="true" style="background-image:url('+emojiAsset(group)+');'+
    'background-position:'+percent(position)+';background-size:'+percent(size)+';'+
    '--emoji-width:'+width/Math.max(width,height)+';aspect-ratio:'+width+'/'+height+';'+
    (clip?'clip-path:polygon('+clip+');':'')+'"></span>';
}
function emojiHistory(){
  const entries=(room?.emojis??localEmojis).filter(entry=>Object.hasOwn(EMOJIS,entry.emoji)).slice(-6).reverse();
  if(!entries.length)return '<li class="quiet-note">Os emojis da mesa aparecem aqui.</li>';
  const me=viewer()?.id;
  return entries.map(entry=>{
    const from=entry.sender===me?'Você':entry.name;
    const to=entry.recipient===me?'você':entry.recipientName??'todos';
    const emoji=EMOJIS[entry.emoji];
    return '<li><span class="emoji-stamp" role="img" aria-label="'+emoji.name+'">'+emojiArt(emoji)+'</span><div><strong>'+esc(from)+
      '</strong><small>Para '+esc(to)+'</small></div></li>';
  }).join('');
}
function ghostSender(){
  if(kind==='local')return game.players.find(q=>ghost(game,q));
  const q=viewer();
  return ghost(game,q)?q:null;
}
let emojiPage=0;
function emojiChoices(){
  return Object.entries(EMOJIS).filter(([id,item])=>item.group==='medal'?wallet.prizes[id]:item.group!=='ghost'||ghostSender())
    .sort(([,a],[,b])=>Number(b.group==='medal')-Number(a.group==='medal')||Number(b.group==='ghost')-Number(a.group==='ghost')).map(([id,emoji],i)=>'<label class="emoji-choice" '+(Math.floor(i/12)===emojiPage?'':'hidden ')+'title="'+emoji.name+'"><input type="radio" name="emoji" value="'+id+
    '" aria-label="'+emoji.name+'" required>'+emojiArt(emoji)+'</label>').join('');
}
function emojisContent(){
  const players=emojiRecipients();
  const recipient=players.length===1?players[0].id:'all';
  return '<form id="emoji-form"><div class="identity-content table-sheet emoji-sheet">'+
    '<fieldset class="emoji-targets" aria-describedby="emoji-visibility"><legend>Enviar para</legend>'+
    '<div id="emoji-recipients">'+emojiRecipientChoices(players,recipient)+'</div>'+
    '<small class="quiet-note" id="emoji-visibility">Todos na mesa veem a reação.</small></fieldset>'+
    '<fieldset aria-label="Escolha um emoji"><div class="emoji-pages"><button type="button" class="btn" data-action="emoji-prev" aria-label="Anterior">‹</button>'+
    '<strong id="emoji-page" aria-live="polite">Emojis · '+(emojiPage+1)+'/'+Math.ceil(Object.entries(EMOJIS).filter(([id,e])=>e.group==='medal'?wallet.prizes[id]:e.group!=='ghost'||ghostSender()).length/12)+'</strong>'+
    '<button type="button" class="btn" data-action="emoji-next" aria-label="Próxima">›</button></div><div class="emoji-picker" id="emoji-picker">'+emojiChoices()+'</div></fieldset>'+
    '<details class="recent-emojis"><summary>Emojis recentes</summary>'+
    '<ol id="emoji-history" class="emoji-history">'+emojiHistory()+'</ol></details></div>'+
    '<div class="dialog-actions identity-actions"><button type="submit" class="btn identity-primary" disabled>'+icon('arrow')+'Enviar emoji</button></div></form>';
}
function syncEmojiSendButton(){
  const form=$('emoji-form');
  if(!form)return;
  form.querySelector('button[type="submit"]').disabled=emojiSending||!selectedEmojiRecipient(form)||!form.elements.emoji.value;
  for(const fieldset of form.querySelectorAll('fieldset'))fieldset.disabled=emojiSending;
}
function refreshEmojiPanel(updateRecipients=false){
  const form=$('emoji-form');
  if(!form)return;
  if(updateRecipients){
    const panel=$('emoji-recipients');
    const focused=panel.contains(document.activeElement)?document.activeElement.value:null;
    panel.innerHTML=emojiRecipientChoices(emojiRecipients(),selectedEmojiRecipient(form));
    panel.querySelectorAll('[data-pawn-color]').forEach(canvas=>paintPawn(canvas,getColor(canvas.dataset.pawnColor),canvas.classList.contains('setup-icon')?wallet.equipped.pawns:defaults.pawns));
    if(focused){
      const inputs=[...panel.querySelectorAll('input')];
      (inputs.find(input=>input.value===focused)??inputs[0])?.focus({preventScroll:true});
    }
  }
  $('emoji-history').innerHTML=emojiHistory();
  syncEmojiSendButton();
}
function emojiSent(entry){
  const form=$('emoji-form');
  if(form?.elements.emoji.value===entry.emoji&&selectedEmojiRecipient(form)===(entry.recipient??'all')){
    close();
  }
  message('Emoji enviado para '+(entry.recipientName??'todos')+'.');
}
function baseCenter(slots){
  const [x,y]=slots.reduce(([sumX,sumY],[left,top])=>[sumX+left,sumY+top],[0,0]);
  return [x/slots.length,y/slots.length];
}
function showBoardEmoji(entry){
  const emoji=EMOJIS[entry.emoji];
  const sender=game.players.find(p=>p.id===entry.sender);
  const player=entry.recipient==null?sender:game.players.find(p=>p.id===entry.recipient);
  const duration=Math.min(4200,entry.sentAt+boardEmojiLifetime-gameNow());
  if(!emoji||!player||duration<=0)return;
  const {bases}=geometryFor(game);
  const end=seatAnchor(player,baseCenter(bases[player.socket]));
  const start=sender?seatAnchor(sender,baseCenter(bases[sender.socket])):end;
  const dx=end[0]-start[0],dy=end[1]-start[1];
  const distance=Math.hypot(dx,dy);
  const flight=distance===0?840:Math.round(980+370*distance);
  const bubble=document.createElement('span');
  bubble.className='board-emoji';
  bubble.dataset.emoji=entry.emoji;
  bubble.dataset.emojiBase=player.socket;
  bubble.setAttribute('role','img');
  bubble.setAttribute('aria-label',emoji.name+' perto de '+player.name);
  const place=(key,[x,y])=>{
    bubble.style.setProperty('--emoji-'+key+'-x',(100*x)+'%');
    bubble.style.setProperty('--emoji-'+key+'-y',(100*y)+'%');
  };
  place('end',end);
  if(duration>=flight+460){
    const bend=Math.abs(dy)>Math.abs(dx)?(start[0]+end[0]<1?.11:-.11):0;
    const lift=Math.min(.15,.09+distance*.085);
    const arcAt=progress=>{
      const height=4*progress*(1-progress);
      return [start[0]+dx*progress+bend*height,Math.max(.12,start[1]+dy*progress-lift*height)];
    };
    place('start',start);
    place('rise',arcAt(.25));
    place('peak',arcAt(.5));
    place('drop',arcAt(.75));
    bubble.style.setProperty('--emoji-flight',flight+'ms');
    bubble.classList.add('board-emoji-travelling');
  }
  bubble.style.setProperty('--emoji-fade-delay',Math.max(0,duration-360)+'ms');
  bubble.innerHTML=emojiArt(emoji);
  const overlay=$('board-emojis');
  overlay.querySelector('[data-emoji-base="'+player.socket+'"]')?.remove();
  overlay.append(bubble);
  if(canAnimate())react(bubble,emoji.group,flight,duration);
  setTimeout(()=>bubble.remove(),duration);
}
function presentRoomEmojis(before,data,membersChanged){
  const entries=room.emojis??[];
  const previous=before?.emojis??[];
  const historyChanged=entries.at(-1)?.id!==previous.at(-1)?.id;
  if(data.type==='emoji'&&entries.at(-1)?.sender===room.me)emojiSent(entries.at(-1));
  else if(before&&historyChanged){
    const known=new Set(previous.map(entry=>entry.id));
    const incoming=entries.findLast(entry=>entry.sender!==room.me&&!known.has(entry.id)&&Object.hasOwn(EMOJIS,entry.emoji));
    if(incoming)message(incoming.name+' enviou '+EMOJIS[incoming.emoji].name+(incoming.recipient?' para você.':' para todos.'));
  }
  if(modal==='emojis'&&(membersChanged||historyChanged))refreshEmojiPanel(membersChanged);
  const knownBoardEmojis=new Set(before?.boardEmojis?.map(entry=>entry.id));
  for(const entry of room.boardEmojis??[]){
    if(!knownBoardEmojis.has(entry.id))showBoardEmoji(entry);
  }
}
function postEmoji(emoji,recipient){
  if(emojiSending||!Object.hasOwn(EMOJIS,emoji))return;
  const target=recipient==='all'?null:emojiRecipients().find(player=>player.id===recipient);
  if(recipient!=='all'&&!target){refreshEmojiPanel(true);message('Escolha um destinatário disponível.');return;}
  if(kind==='online'){send({type:'emoji',emoji,recipient});return;}
  const sender=EMOJIS[emoji].group==='ghost'?ghostSender():viewer();
  if(!sender)return;
  const entry={emoji,sender:sender.id,name:sender.name,recipient:target?.id??null,recipientName:target?.name??null,sentAt:Date.now()};
  localEmojis.push(entry);
  if(localEmojis.length>20)localEmojis.shift();
  emojiSent(entry);
  showBoardEmoji(entry);
}
function duelContent(){
  const d=game.duel;
  if(!d)return '<p>O duelo terminou.</p>';
  const players=[d.attacker,d.defender].map(id=>game.players.find(p=>p.id===id));
  const actor=actorFor(game);
  const winner=!duelRolling&&d.outcome&&d.a!==d.d?(d.a>d.d?d.attacker:d.defender):null;
  const sides=players.map((p,index)=>{
    const color=getColor(p.color);
    const n=index===0?d.a:d.d;
    const rolling=duelRolling===p.id;
    const active=!d.outcome&&p.id===actor.id;
    const won=p.id===winner;
    const label=p.name+' · '+color.name;
    const state=won?' data-victory':active?' data-turn':'';
    return '<section class="face-off" aria-label="'+esc(label)+'" style="--player:'+color.hex+';--shade:'+color.dark+'"'+state+'>'+
      '<div class="fighter">'+avatar(p)+(won?impactIcon(13):'')+'</div>'+
      '<h3 title="'+esc(label)+'"><span>'+esc(p.name)+'</span></h3>'+
      '<div class="roll-box">'+(n==null?'<b aria-label="Aguardando rolagem">?</b>':diceScene(n,rolling))+'</div></section>';
  });
  const status=duelRolling?'Rolando o dado…':d.final?('Final · '+d.score.join(' × ')+' · '+(d.outcome?esc(d.outcome):'Melhor de três')):
    d.outcome?esc(d.outcome):
    (game.mode==='king'?'Coroa '+d.tile+' · ':game.mode==='survival'?'Duelo Mortal · ':'')+(localActor()&&kind!=='local'?'Sua vez de rolar!':'Vez de <strong>'+esc(actor.name)+'</strong> rolar.');
  return '<div class="identity-content clash"><div class="clash-stage">'+sides[0]+
    '<b aria-label="Versus" class="clash-vs">VS</b>'+sides[1]+'</div></div>'+
    '<div class="dialog-actions identity-actions"><p class="duel-turn" role="status">'+
    icon(winner?'trophy':'dice')+'<span>'+status+'</span></p>'+
    btn(d.repeat?'Repetir duelo':d.outcome?'Continuar':'Rolar no duelo',
      d.outcome?'duel-close':'duel-roll','identity-primary',d.outcome&&!d.repeat?'check':'dice',!localActor()||movementTimer!==null)+'</div>';
}
function matchPodium(entries,headline){
  const rows=entries.slice(0,3).map(({players})=>{
    const pair=players.length===2;
    const portraits=players.map(p=>avatar(p)).join('');
    return {
      name:pair?'Dupla '+players[0].team:players[0].name,
      description:players.map(p=>p.name).join(' e '),
      portrait:pair?'<div class="partners">'+portraits+'</div>':portraits
    };
  });
  return communityUI.matchPodium(rows,headline);
}

function winContent(){
  if(game.event)return cupBoard();
  const order=standing(game);
  const change=room?.options.ranked?room.changes:null;
  const again=room?.options.ranked?btn('Nova ranqueada','rank-again','identity-primary','trophy'):
    kind!=='online'?btn('Revanche','rematch','identity-primary','dice'):
    room.members.some(m=>!m.connected)?btn('Nova partida','back-setup','identity-primary','plus'):
    btn((room.votes?.includes(room.me)?'Aguardando':'Revanche')+' '+(room.votes?.length||0)+'/'+room.members.length,'rematch','identity-primary','dice',room.votes?.includes(room.me));
  const promotion=change&&rankProgress(change.points).tier!==rankProgress(change.points-change.delta).tier;
  const nextTier=promotion?rankProgress(change.points).tier:null;
  const leagueChange=nextTier?'<div class="league-change"><img src="'+emblemPath(nextTier)+'" alt=""><strong>'+
    (change.delta>0?'Promoção para ':'Liga atual · ')+nextTier.name+'</strong></div>':'';
  const detail=lastResult?'<p class="personal-result">'+(lastResult.badges.length?'Recorde pessoal · '+lastResult.badges.join(' · '):
    'Suas capturas · '+lastResult.captures)+' · +'+lastResult.earned+' ★</p>':'';
  const reward=detail+(change?'<p>'+modes[room.options.mode][0]+(change.reason==='abandono'?' · Abandono':'')+'<br>'+(change.delta>=0?'+':'')+change.delta+' pts · Total '+formatPoints(change.points)+' pts</p>'+leagueChange:
    kind==='online'?'':'<p>Você recebeu <strong>'+matchReward()+' fichas</strong> e <strong>'+(matchReward()===40?30:10)+' pontos locais</strong>.</p>');
  const entries=[];
  let rest='';
  if(game.duplas){
    for(let i=0;i<order.length;i+=2){
      const players=order.slice(i,i+2);
      entries.push({players});
    }
    const rows=entries.map(({players},i)=>
      '<tr><td>'+(i+1)+'º</td><th scope="row">'+players.map(p=>esc(p.name)).join(' + ')+'</th></tr>').join('');
    rest='<table class="progress-table team-results" aria-label="Classificação das duplas"><tbody>'+rows+'</tbody></table>';
  }else{
    for(const p of order.filter(player=>!player.withdrawn).slice(0,3))entries.push({players:[p]});
    if(variantOf(game))rest=variantTable();
    else{
      const rows=order.slice(entries.length).map((p,i)=>{
        const place=i+entries.length+1;
        const result=p.withdrawn?'Abandonou':p.captures;
        return '<tr data-position="'+place+'"><td><b class="progress-position">'+(p.withdrawn?'–':place+'º')+'</b></td>'+
          '<th scope="row"><div class="progress-player">'+avatar(p)+'<strong>'+esc(p.name)+'</strong></div></th>'+
          '<td class="progress-points">'+result+'</td></tr>';
      }).join('');
      if(rows)rest='<table class="progress-table" aria-label="Demais colocações"><thead><tr><th scope="col" abbr="Posição">Pos.</th>'+
        '<th scope="col">Jogador</th><th scope="col">Capturas</th></tr></thead><tbody>'+rows+'</tbody></table>';
    }
  }
  const winner=game.duplas?'Dupla '+order[0].team:order[0].name;
  const leader=order[0],skin=playerLooks(leader).pawns;
  const best=order.slice().sort((a,b)=>b.captures-a.captures)[0];
  return '<div class="identity-content progress-scroll"><div class="rv-champion">'+itemPreview(skin)+'<div><strong>'+esc(winner)+'</strong><small>'+(best.captures?'Mais capturas · '+esc(best.name)+' ('+best.captures+')':'Campeão da mesa')+'</small></div></div>'+matchPodium(entries,winner+' venceu!')+
    (reward?'<div class="reward-sheet">'+icon(change?'trophy':'coin')+'<div>'+reward+'</div></div>':'')+
    rest+'</div><div class="dialog-actions identity-actions">'+again+
    btn('Voltar ao início','show-home','identity-secondary')+'</div>';
}

function refreshModal(resetScroll=false){
  const popup=$('dialog');
  if(modal==='shop'||competitionPages.has(modal))popup.removeAttribute('data-arcade');
  const clubView=competitionPages.has(modal)&&!(modal==='online'&&configuring)&&
    !(localOnly&&['ranked','online','friends'].includes(modal));
  popup.toggleAttribute('data-club',clubView);
  if(clubView){
    popup.dataset.panel=modal;
    delete popup.dataset.layout;delete popup.dataset.mode;
    popup.removeAttribute('aria-labelledby');popup.removeAttribute('aria-describedby');
    popup.setAttribute('aria-label',dialogs[modal]);
    $('dialog-body').replaceChildren();
    communityUI.show(modal);
    return;
  }
  communityUI.hide();
  popup.removeAttribute('aria-label');
  popup.setAttribute('aria-labelledby',modal==='shop'?'market-title':'dialog-title');
  if(modal==='shop'){
    const same=popup.open&&popup.dataset.panel==='shop';
    popup.dataset.panel='shop';
    delete popup.dataset.layout;
    delete popup.dataset.mode;
    popup.removeAttribute('aria-describedby');
    if(same)arenaStore.refresh();else arenaStore.show();
    return;
  }
  const types={daily:()=>missionsView(readStats(),wallet),season:()=>seasonView(readStats(),wallet),events:cupHub,cup:cupForm,eventList:cupDirectory,eventScore:cupBoard,records:()=>records(readStats(),modes,recordMode),profile:profileContent,ranked:rankedContent,leagues:leaguesContent,setup:setupContent,online:onlineContent,lobby:lobbyContent,catalog:catalogContent,hand:handContent,players:playersContent,activity:activityContent,emojis:emojisContent,card:cardContent,'card-choice':cardChoiceContent,fortune:fortuneContent,draw:drawContent,rules:rulesContent,ranking:rankingContent,settings:settingsContent,chat:chatContent,duel:duelContent,win:winContent,confirm:confirmContent};
  if(!types[modal])return;
  const draft=modal==='chat'?$('chat-form')?.elements.text.value:null;
  const dialog=$('dialog');
  const body=$('dialog-body');
  const samePanel=dialog.open&&dialog.dataset.panel===modal;
  const focusedCard=samePanel&&modal==='hand'?document.activeElement?.dataset.card:null;
  const scroll=(!resetScroll&&samePanel&&body.querySelector('.identity-content')?.scrollTop)||0;
  const roomDraft=modal==='online'&&samePanel?$('room-input')?.value:null;
  dialog.dataset.panel=modal;
  if(configuring&&(modal==='setup'||modal==='online'))dialog.dataset.mode=setup.mode;
  else delete dialog.dataset.mode;
  const picking=configuring&&(modal==='setup'||modal==='online');
  const back=$('back-dialog');
  back.hidden=!picking&&!trail.length;
  back.title=picking?'Trocar modo':trail.length?'Voltar para '+dialogs[trail.at(-1).name]:'Voltar';
  back.setAttribute('aria-label',back.title);
  const title=modal==='cup'&&cupDraft.preset?'Jogar copa':modal==='win'&&game.event?'Resultado final':picking?(modal==='online'?'Criar sala':'Nova partida'):modal==='card'?CARD[selectedCard.id].name:modal==='card-choice'?CARD[selected.id].name:
    modal==='confirm'&&pendingExit?.playing?'Abandonar partida?':dialogs[modal];
  frame(dialog,{panel:modal,title,mode:picking?setup.mode:null,back:!back.hidden,
    navigate:screen==='home'&&!room,balance:unlimitedCoins?'∞':formatPoints(wallet.coins),
    preset:modal==='cup'&&cupDraft.preset,exchange:modal==='draw'&&game.phase==='exchange'});
  body.innerHTML=types[modal]();
  if(modal==='win')communityUI.mountPodium(body.querySelector('.match-podium'));
  paintMenuIcons(body);
  if(modal==='profile')paintEffects(body);
  if(modal==='win')for(const canvas of body.querySelectorAll('.rv-champion canvas'))paintPawn(canvas,getColor(standing(game)[0].color),canvas.dataset.previewPawn);
  if(modal==='profile'||modal==='season')for(const canvas of body.querySelectorAll('[data-preview-pawn]'))paintPawn(canvas,getColor(settings.color),canvas.dataset.previewPawn);
  $('close-dialog').disabled=modal==='confirm'&&onlineBusy;
  if(modal==='confirm'&&$('exit-note'))dialog.setAttribute('aria-describedby','exit-note');
  else dialog.removeAttribute('aria-describedby');
  const region=body.querySelector('.identity-content');
  if(region)region.scrollTop=scroll;
  if(focusedCard)body.querySelector('[data-card="'+focusedCard+'"]')?.focus({preventScroll:true});
  if(roomDraft&&$('room-input'))$('room-input').value=roomDraft;
  icons(dialog);
  body.querySelectorAll('[data-pawn-color]').forEach(canvas=>paintPawn(canvas,getColor(canvas.dataset.pawnColor),canvas.classList.contains('setup-icon')?wallet.equipped.pawns:defaults.pawns));
  if(modal==='players')body.querySelectorAll('[data-estate]').forEach(canvas=>paintEstate(canvas,Number(canvas.dataset.estate)));
  if(modal==='ranking'&&tab==='online')remoteRanking();
  if(modal==='chat'){
    $('chat-stream').scrollTop=$('chat-stream').scrollHeight;
    if(draft)$('chat-form').elements.text.value=draft;
  }
}
function postChat(text,reaction){
  if(room){send({type:'chat',text,reaction});return;}
  localChat.push({name:viewer()?.name||settings.name,text:reaction?REACTIONS[reaction]:text,reaction});
  if(localChat.length>40)localChat.shift();
  refreshChat();
}

const isNative=!!window.Capacitor?.isNativePlatform?.();
function onlineURL(){
  if(isNative && settings.server){
    const url=new URL(settings.server);
    if(url.protocol==='https:')return url.origin;
  }
  return (!isNative && webOnlineServer)||location.origin;
}
function createRoom(){
  if(onlineBusy)return;
  if(queueMode||liveRanked()){open('ranked');return;}
  if(room&&!room.game){open('lobby');return;}
  if(room?.game&&!room.game.winner){open('online');return;}
  if(room)leaveRoom();
  normalizeSetup(true);
  onlineRequest({type:'create',...setup});
}
function onlineRequest(data){
  if(localOnly||isNative&&!settings.server){send(data);return;}
  if(onlineBusy)return;
  if(data.type==='rank-join'&&room?.game&&!room.game.winner&&!room.options.ranked){
    message('Encerre a partida online para buscar uma ranqueada.');return;
  }
  if(data.type==='rank-join'&&room&&!liveRanked())leaveRoom();
  onlineBusy=true;
  refreshModal();
  send(data);
}

document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button||button.disabled)return;
  if(button.dataset.special){
    if(!localActor()||game.winner||movementTimer!==null||selected)return;
    const id=button.dataset.special;
    if(id==='revolution'){
      if(!revolution(game,actorFor(game)).length)return;
      close();selected={id:'invasion',revolt:true};render();
      document.querySelector('[data-crown]')?.focus({preventScroll:true});
      return;
    }
    const play=specialAction(game,id,button.closest('dialog'));
    if(!play){message('Escolha um valor disponível.');return;}
    if($('team-panel').open)$('team-panel').close();
    if(modal)close();
    take(play);
    return;
  }
  if(button.id==='back-dialog'){backPanel();return;}
  if(button.id==='close-dialog'){
    if(modal==='rules'&&!bookOverview&&!trail.length&&screen==='home')backPanel();
    else dismissDialog();
    return;
  }
  const {open:name,option,value,card,origin,pawn,action,mode}=button.dataset;
  if(name){
    if(name==='season')viewPath('season');
    if(name==='catalog'){catalogMode='all';deckTab='all';}
    if(name==='rules')bookOverview=screen==='home';
    if(name==='rules'&&screen==='match'){
      bookTab='modes';bookMode=game.duplas?'duplas':game.mode;
    }
    if(name==='setup'&&room&&!game.winner&&!room.game){open('lobby');return;}
    if(name==='setup'&&(mode==='classic'||mode==='turbo'))setup.mode=mode;
    open(name);return;
  }
  if((option==='book'||action==='read-cards')&&modal==='rules'){
    bookOverview=false;
    bookTab=option==='book'?'modes':'cards';
    bookMode=option==='book'?value:'turbo';
    refreshModal(true);$('dialog-title').focus();return;
  }
  if(option){
    if((modal==='setup'||modal==='online')&&option==='mode'){
      modeListScroll=$('dialog-body').querySelector('.identity-content').scrollTop;
      if($('room-input'))roomCodeDraft=$('room-input').value;
      setup.mode=value;configuring=true;normalizeSetup(modal==='online'||setup.kind==='online');
      refreshModal(true);$(modal==='shop'?'market-title':'dialog-title').focus({preventScroll:true});return;
    }
    setup[option]=['count','target'].includes(option)?Number(value):value;
    normalizeSetup(modal==='online'||setup.kind==='online');
    refreshModal();
    $('dialog-body').querySelector('[data-option="'+option+'"][data-value="'+value+'"]')?.focus({preventScroll:true});
    return;
  }
  if(card){
    selectedCard={id:card,origin};drill('card',button);return;
  }
  if(button.hasAttribute('data-crown')&&selected&&CARD[selected.id].target==='plot'&&localActor()){
    const index=Number(button.dataset.crown);
    if(selected.revolt){selected=null;take({type:'revolution',tile:index});return;}
    const target=targetsFor(game,selected.id).find(t=>t.index===index);
    if(target)useSelectedCard(selected.id,target);
    return;
  }
  if(pawn){
    if(!localActor()||movementTimer!==null||onlineBusy||button.disabled)return;
    const [player,index]=pawn.split(':'), target={player,index:Number(index)};
    if(game.mode==='survival'){
      const p=game.players.find(q=>q.id===player),x=p.pawns[target.index];
      const choices=selected?activeTarget().filter(t=>t.player===player).map(t=>t.index):movable(game);
      const stack=choices.filter(i=>p.pawns[i].pos===x.pos);
      if(x.pos>=0&&stack.length>1){
        const dialog=$('life-choice');
        dialog.querySelector('form').innerHTML=stack.map(i=>'<button class="btn btn-green" value="'+i+'">Peão '+(i+1)+' · '+p.pawns[i].life+' ♥</button>').join('')+
          '<button class="btn btn-purple" value="">Voltar</button>';
        dialog.returnValue='';
        const serial=game.serial;
        dialog.onclose=()=>{
          if(!dialog.returnValue||game.serial!==serial||!localActor())return;
          const index=Number(dialog.returnValue);
          if(selected)chooseCardPawn({player,index});
          else take({type:'move',index});
        };
        dialog.showModal();
        return;
      }
    }
    if(selected)chooseCardPawn(target);
    else take({type:'move',index:target.index});
    return;
  }
  if(!action)return;
  if(action.startsWith('cup-')){cupAction(action,button);return;}
  if(action.startsWith('card-steps-')){
    if(modal==='card-choice'&&localActor())useSelectedCard('boost',selected.target,null,Number(action.slice(11)));
    return;
  }
  if(action.startsWith('card-player-')){
    if(modal==='card-choice'&&localActor()){
      const rival=game.players[Number(action.slice(12))];
      if(rival)useSelectedCard('comet',{player:rival.id});
    }
    return;
  }
  if(action.startsWith('die-')&&modal==='profile'){
    const die=action.slice(4);
    changeWallet(w=>{if(Object.hasOwn(dice,die)&&(die==='dice-base'||w.prizes[die]))w.prizes.die=die;}).then(()=>{if(modal==='profile')refreshModal()});
    return;
  }
  if(action.startsWith('prize-')){
    const {day,index,pawnId}=button.dataset,kind=action.slice(6);
    button.disabled=true;
    changeWallet(w=>day===calendar().day&&claimPrize(w,readStats(),day,kind,Number(index),pawnId)).then(ids=>{
      if(ids){
        for(const id of ids)if(typeof id==='string'&&id.startsWith('title-')){
          const stats=readStats();stats.prizeTitles??={};stats.prizeTitles[id]=titleName(id);keep(recordKey,stats);
        }
        playSfx('reward');
      }
      if(['season','profile','daily'].includes(modal))refreshModal();
      if(ids)message('Recebeu '+ids.map(rewardName).join(' + ')+'!');
    });
    return;
  }
  if(action==='path-prizes'){viewPath('season');drill('season',button);return;}
  if(action.startsWith('path-')){
    viewPath(action.slice(5));refreshModal(true);
    $('dialog-body').querySelector('[data-action="'+action+'"]')?.focus({preventScroll:true});return;
  }
  if(action.startsWith('claim-')&&modal==='daily'){receiveReward(button);return;}
  if(action.startsWith('wear-')){
    const stats=readStats(),id=action.slice(action.indexOf('-')+1);
    if(id==='none'||progress(stats).medals.some(t=>t.id===id&&t.ready))stats.equippedTitle=id;
    else return;
    keep(recordKey,stats);homeJourney(stats,wallet);refreshModal();
    message(id==='none'?'Título removido':'Título equipado');
    return;
  }
  if(action.startsWith('draw-pick-')){if(localActor())take({type:'draw-pick',index:Number(action.slice(10))});return;}
  if(action.startsWith('draw-swap-')){if(localActor())take({type:'draw-exchange',index:Number(action.slice(10))});return;}
  if(action==='emoji-next'||action==='emoji-prev'){
    const inputs=[...$('emoji-picker').querySelectorAll('label')];
    const pages=Math.ceil(inputs.length/12);
    emojiPage=(emojiPage+(action==='emoji-next'?1:pages-1))%pages;
    inputs.forEach((el,i)=>{el.hidden=Math.floor(i/12)!==emojiPage;el.querySelector('input').checked=false;});
    $('emoji-page').textContent='Emojis · '+(emojiPage+1)+'/'+pages;
    syncEmojiSendButton();return;
  }
  if(action.startsWith('rules-') || action.startsWith('deck-') || ['rank-local','rank-online'].includes(action)){
    if(action.startsWith('rules-'))bookTab=action.slice(6);
    if(action.startsWith('deck-'))deckTab=action.slice(5);
    if(action.startsWith('rank-'))tab=action.slice(5);
    refreshModal(true);
    $('dialog-body').querySelector('[data-action="'+action+'"]')?.focus();
    return;
  }
  if(action.startsWith('react-')){postChat('',action.slice(6));return;}
  if(action.startsWith('rankmode-')){
    updateLeague(action.slice(9));
    refreshModal();
    $('dialog-body').querySelector('[data-action="'+action+'"]')?.focus();
    return;
  }
  switch(action){
    case 'mode-cards':catalogMode=setup.mode;deckTab='all';drill('catalog',button);break;
    case 'mode-help':bookOverview=false;bookMode=setup.mode;bookTab='modes';drill('rules',button);break;
    case 'local-board':tab='local';drill('ranking',button);break;
    case 'start-training':case 'start-friends':
      setup.kind=action==='start-friends'?'local':'bots';open('setup');break;
    case 'rank-again':
      if(room?.options.ranked&&room.game?.winner){
        updateLeague(room.options.mode);
        leaveRoom();returnToLobby();open('ranked');
      }
      break;
    case 'show-home':
      if((room?.options.ranked||room?.options.event)&&room.game?.winner){leaveRoom();returnToLobby();}
      else showScreen('home');
      break;
    case 'show-match':showScreen('match');break;
    case 'pause-local':{
      if(!matchStarted||kind==='online'||game.winner)return;
      const ok=saveLocal();
      returnToLobby();
      message(ok?'Toque em Nova partida para voltar à mesa.':'Partida pausada só nesta aba. Armazenamento indisponível.');
      break;
    }
    case 'setup-start':
      if(setup.kind==='online')createRoom();
      else startLocal();
      break;
    case 'rematch':{
      if(!game.winner||game.event||room?.options.ranked)return;
      if(kind==='online'){onlineRequest({type:'rematch'});return}
      const fresh=createGame({players:game.players,mode:game.duplas?'duplas':game.mode,target:game.target,tuned:true});
      if(kind==='bots')fresh.level=game.level||'normal';
      setup.kind=kind;startLocal(fresh);break;
    }
    case 'back-setup':open('setup');break;
    case 'back-ranked':if(modal==='leagues')drill('ranked',button);else open('ranked');break;
    case 'rank-list':tab='online';drill('ranking',button);break;
    case 'rank-play':
      if(!queueMode&&!liveRanked()&&!onlineBusy)updateLeague(boardMode);
      drill('ranked',button);break;
    case 'open-leagues':drill('leagues',button);break;
    case 'records':recordMode='all';drill('records',button);break;
    case 'deal-open':open('players');break;
    case 'profile-settings':drill('settings',button);break;
    case 'profile-leagues':drill('leagues',button);break;
    case 'profile-shop':drill('shop',button);break;
    case 'rank-search':onlineRequest({type:'rank-join',mode:rankMode});break;
    case 'rank-stop':onlineRequest({type:'rank-cancel',mode:queueMode});break;
    case 'rank-forfeit':if(liveRanked())requestExit();break;
    case 'room-invite':drill('friends',button);break;
    case 'lobby-open':open('lobby');break;
    case 'chat-open':drill('chat',button);break;
    case 'create':createRoom();break;
    case 'lobby-start':send({type:'start'});break;
    case 'leave':requestExit();break;
    case 'confirm-keep':cancelExit();break;
    case 'confirm-leave':confirmExit();break;
    case 'copy-code': {
      const code=room?.code;
      if(!code)break;
      const note=text=>{if(room?.code===code)message(text);};
      if(navigator.clipboard?.writeText)navigator.clipboard.writeText(code).then(()=>note('Código copiado.'),()=>note('Código: '+code));
      else note('Código: '+code);
      break;
    }
    case 'next-stage':
      if(game.phase==='interval'&&(localActor()||kind!=='online'))take({type:action});break;
    case 'invest':case 'buy':case 'skip-buy':
      if(localActor())take({type:action});break;
    case 'roll':if(localActor()){sound('roll');take({type:'roll'});}break;
    case 'second-keep':
    case 'second-retry':if(localActor())take({type:'second-chance',retry:action==='second-retry'});break;
    case 'pass':if(localActor())take({type:'pass'});break;
    case 'duel-open':open('duel');break;
    case 'duel-roll':if(localActor()){sound('roll');take({type:'duelRoll'});}break;
    case 'duel-close':if(localActor()){close();take({type:'duelClose'});}break;
    case 'draw-open':if(localActor())open('draw');break;
    case 'draw-confirm':if(localActor())take({type:'draw-confirm'});break;
    case 'draw-decline':if(localActor())take({type:'draw-exchange',index:null});break;
    case 'fortune-open':if(localActor())open('fortune');break;
    case 'fortune-roll':
      if(localActor()){sound('roll');take({type:'fortune-roll'});}
      break;
    case 'win-open':open('win');break;
    case 'match-rules':
      bookOverview=false;bookMode=game.mode;bookTab='modes';drill('rules',button);break;
    case 'catalog-open':
      catalogMode=modal==='rules'?(bookMode==='classic'?'all':bookMode):(game.duplas?'duplas':game.mode);
      deckTab='all';drill('catalog',button);break;
    case 'card-demo':showCardDemo(button);break;
    case 'catalog-back':case 'hand-back':backPanel();break;
    case 'target-cancel':selected=null;render();break;
    case 'card-cancel':dismissDialog();break;
    case 'card-discard':
      if(movementTimer===null&&localActor()&&canDiscard(game,selectedCard.id)){close();take({type:'discard',id:selectedCard.id});}
      break;
    case 'card-use': {
      const {id}=selectedCard;
      if(movementTimer!==null||!localActor()||!canCard(game,id))return;
      const {target}=cardInfo(id,game);
      if(!target||target==='auto'){useSelectedCard(id);break;}
      close();
      selected={id,source:null};
      const choices=targetsFor(game,id);
      if(target==='plot'){
        render();
        document.querySelector('[data-crown]')?.focus({preventScroll:true});
      }else if(target==='player'){
        if(choices.length===1)useSelectedCard(id,choices[0]);
        else open('card-choice');
      }else if(referenceRules(game)&&choices.length===1&&(target==='own'||target==='pair')){
        const {player,index}=choices[0];
        chooseCardPawn({player,index});
      }else{
        render();
        document.querySelector('.pawn.legal')?.focus();
      }
      break;
    }
  }
});
$('dialog-body').addEventListener('input',e=>{
  if(e.target.type==='range'){
    const percent=volume(e.target.value)+'%';
    e.target.style.setProperty('--volume',percent);
    e.target.nextElementSibling.value=percent;
  }
});
$('dialog-body').addEventListener('change',e=>{
  if(e.target.matches('[data-track]')){chosenTrack=e.target.value;refreshModal();return}
  if(e.target.id==='record-mode'){
    recordMode=e.target.value;refreshModal(true);
    $('record-mode').focus({preventScroll:true});return;
  }
  if(e.target.id==='division-mode'){
    if(!queueMode&&!liveRanked())updateLeague(e.target.value);
    refreshModal(true);
    $('division-mode')?.focus({preventScroll:true});
    return;
  }
  if(e.target.id==='deck-mode'){
    catalogMode=e.target.value;
    deckTab='all';
    refreshModal(true);
    $('deck-mode').focus({preventScroll:true});
  }
  if(e.target.id==='rule-mode'){
    bookMode=e.target.value;
    refreshModal(true);
    $('rule-mode').focus({preventScroll:true});
  }
  if(e.target.id==='rank-filter'){
    boardMode=e.target.value;
    if(!queueMode&&!liveRanked()&&!onlineBusy)updateLeague(boardMode);
    refreshModal(true);
    $('rank-filter').focus({preventScroll:true});
  }
  if(e.target.form?.id==='emoji-form')syncEmojiSendButton();
});
document.addEventListener('submit',e=>{
  const form=e.target;
  if(!['join-form','settings-form','chat-form','emoji-form'].includes(form.id))return;
  e.preventDefault();
  if(form.id==='emoji-form'){
    postEmoji(form.elements.emoji.value,selectedEmojiRecipient(form));return;
  }
  if(form.id==='join-form'){
    // Uma nova tentativa substitui o aviso da sala anterior.
    $('toast').hidden=true;
    if(room?.game?.winner)leaveRoom();
    onlineRequest({type:'join',code:form.elements.code.value.trim().toUpperCase()});return;
  }
  if(form.id==='settings-form'){
    const name=form.elements.name.value.trim();
    if(!name){message('Digite um nome de jogador.');return;}
    const server=form.elements.server?.value.trim();
    if(server){
      try{if(new URL(server).protocol!=='https:')throw Error();}catch{message('Informe um endereço HTTPS válido.');return;}
    }
    Object.assign(settings,{
      name,server,vibration:form.elements.vibration.checked,
      effectsVolume:volume(form.elements.effectsVolume.value),
      musicVolume:volume(form.elements.musicVolume.value)
    });
    mix(settings.effectsVolume);keep('ludo-settings',settings);music();communityUI.presence();
    if(kind!=='online'&&localProfilePlayer())localProfilePlayer().name=name;
    if(trail.length)backPanel();else close();
    render();return;
  }
  const text=form.elements.text.value.trim();
  if(!text)return;
  form.reset();postChat(text,null);
});
// Em alguns navegadores um segundo cancelamento nativo pode ser irrevogável.
$('dialog').addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.isComposing||e.defaultPrevented)return;
  e.preventDefault();
  if(!e.repeat)backPanel();
});
$('dialog').addEventListener('cancel',e=>{
  if(!e.cancelable){close();return;}
  e.preventDefault();backPanel();
});
orientationNotice.addEventListener('cancel',e=>e.preventDefault());
landscapePhone?.addEventListener?.('change',syncPhoneOrientation);
window.screen.orientation?.addEventListener?.('change',syncPhoneOrientation);
function respectMotionPreference(){
  if(canAnimate())return;
  const dialog=$('dialog');
  if(dialog.hasAttribute('data-closing'))close();
  else stopPopupMotion(dialog);
  if(movementTimer===null&&!boardMotion)return;
  const redraw=movementTimer!==null;
  stopPresentation();
  if(redraw&&screen==='match')render();
}
reducedMotion.addEventListener?.('change',respectMotionPreference);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)suspendTable();
  else resumeTable();
  respectMotionPreference();
});
window.addEventListener('pagehide',suspendTable);
window.addEventListener('pageshow',resumeTable);
document.addEventListener('keydown',e=>{
  if(/^[1-4]$/.test(e.key)&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&screen==='match'&&!modal&&!selected&&
      game.phase==='move'&&movementTimer===null&&localActor()&&!document.querySelector('dialog[open]')){
    const piece=pawns.get(current(game).id+':'+(Number(e.key)-1));
    if(piece&&!piece.disabled){e.preventDefault();piece.focus({preventScroll:true});}
  }
  if(movementTimer===null&&!orientationNotice.open&&screen==='match'&&e.code==='Space'&&e.target===document.body&&!modal&&!selected&&game.phase==='roll'&&localActor()){
    e.preventDefault();sound('roll');take({type:'roll'});
  }
});

const competitionPages=new Set(['ranking','friends','events','eventList','online','ranked']);
const communityUI=club($('rivals-menu'),{
  modes,post:postOnline,message,
  state:()=>({offline:localOnly||isNative&&!settings.server,home:screen==='home',room,
    busy:onlineBusy,queue:queueMode,live:liveRanked(),waiting:queueWaiting,rankMode,
    points:leaguePoints(),rules:rankSettings(rankMode),name:settings.name,photo:wallet.equipped.photos,frame:wallet.equipped.frames,
    legacy:hasLegacy,locals:stored('ludo-local-ranking',{})}),
  notify(n){
    const el=$('friend-count');
    el.textContent=n>99?'99+':String(n);el.hidden=!n;
    if(!localOnly)$('social-link').setAttribute('aria-label',n?'Amigos, '+n+' notificações':'Abrir amigos');
  },
  act(action,value){
    const link={dataset:{action}};
    switch(action){
      case 'back':backPanel();break;
      case 'setup':open('setup');break;
      case 'my-profile':profileSection='summary';drill('profile',link);break;
      case 'season':viewPath('season');drill('season',link);break;
      case 'go':open(value);break;
      case 'leagues':drill('leagues',link);break;
      case 'lobby':open('lobby');break;
      case 'match':showScreen('match');break;
      case 'forfeit':if(liveRanked())requestExit();break;
      case 'mode':if(!queueMode&&!liveRanked())updateLeague(value);break;
      case 'rank-play':
        if(!queueMode&&!liveRanked())updateLeague(value);
        open('ranked');break;
      case 'search':onlineRequest({type:'rank-join',mode:rankMode});break;
      case 'stop':onlineRequest({type:'rank-cancel',mode:queueMode});break;
      case 'weekly':{
        const week=weekly();
        cupDraft={mode:week.mode,preset:true,week:week.id,name:'',rounds:3,count:4,listed:true};
        drill('cup',link);break;
      }
      case 'cup':cupAction('cup-mode-'+value,link);break;
      case 'create-cup':cupAction('cup-create',link);break;
      case 'directory':drill('eventList',link);break;
      case 'enter':
        if(queueMode||liveRanked()){open('ranked');return;}
        if(room&&!room.game?.winner){open(room.game?'online':'lobby');return;}
        if(room)leaveRoom();
        onlineRequest({type:'join',code:value});break;
      case 'create-room':case 'quick':
        if(queueMode||liveRanked()){open('ranked');return;}
        if(room?.game?.winner)leaveRoom();
        if(room){open(room.game?'online':'lobby');return;}
        setup.mode=action==='quick'?value.mode:value;
        setup.count=4;normalizeSetup(true);
        if(action==='quick')onlineRequest({type:'create',...setup,inviteTag:value.tag});
        else{configuring=true;refreshModal(true);}
        break;
    }
  }
});
communityUI.presence();
recordPeak();
let displayDay=calendar().day;
function refreshClock(){
  if(document.hidden)return;
  const now=calendar();
  if(now.day!==displayDay){
    displayDay=now.day;homeJourney(readStats(),wallet);
    if(modal==='daily'||modal==='season')refreshModal();
  }
  const today=document.querySelector('[data-daily-time]');
  if(today)today.textContent=remaining(Date.parse(now.day+'T00:00:00-03:00')+86400000);
  const timer=document.querySelector('[data-season-time]');
  if(timer)timer.textContent=remaining(now.end);
  const chip=$('rivals-menu').shadowRoot?.querySelector('.rank-season .countdown');
  if(chip)chip.textContent=seasonLabel();
}
setInterval(refreshClock,30000);
document.addEventListener('visibilitychange',refreshClock);


render();
syncPhoneOrientation();
const startup=$('startup');
const query=new URLSearchParams(location.search);
const openTournament=query.has('torneio')||query.has('eventos');
const openOnline=!localOnly&&query.has('online');
const openSetup=query.has('nova-partida');
const menuLinks=new Map([...(localOnly?[]:[['amigos','friends'],['ranqueada','ranked'],['online','online']]),['torneio','events'],['cartas','catalog'],['regras','rules'],['perfil','profile'],['temporada','season'],['missoes','daily'],['recordes','records'],
  ['ajustes','settings'],['divisoes','leagues'],['ranking','ranking']]);
const linkedMenu=menuLinks.get(query.get('menu'));

if(linkedMenu||query.has('loja')||openTournament||openOnline||openSetup||query.has('modo')||query.has('ranqueada')||stored('ludo-room',null,sessionStore)){
  startup.remove();
}else{
  // O tempo do carregamento já conta para a animação de abertura.
  let introTimer;
  const dismissStartup=()=>{
    clearTimeout(introTimer);
    startup.remove();
    document.removeEventListener('keydown',dismissStartup);
  };
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)dismissStartup();
  else{
    startup.addEventListener('click',dismissStartup,{once:true});
    document.addEventListener('keydown',dismissStartup,{once:true});
    const leave=()=>{
      startup.classList.add('leaving');
      introTimer=setTimeout(dismissStartup,155);
    };
    introTimer=setTimeout(leave,Math.max(0,550-performance.now()));
  }
}
const session=stored('ludo-room',null,sessionStore);
function reconnectNow(){
  if(localOnly||document.hidden||onlineBusy||!(room||reconnect))return;
  clearTimeout(networkTimer);
  send(room?{type:'poll'}:reconnect,true);
}
window.addEventListener('online',reconnectNow);
document.addEventListener('visibilitychange',reconnectNow);
if(!localOnly&&session)send({type:'join',...session},true);
else if(!localOnly&&query.has('ranqueada'))open('ranked');
else{
  const modeParam=new Map([['turbo','turbo'],['classico','classic'],['duplas','duplas'],['rei','king'],['sobrevivencia','survival'],['magnata','tycoon']]).get(query.get('modo'));
  if(query.has('loja'))open('shop');
  else if(linkedMenu){
    bookOverview=linkedMenu==='rules';
    if(linkedMenu==='season')viewPath('season');
    open(linkedMenu);
    if(linkedMenu==='catalog'&&query.has('efeito')){
      const card=catalogCards.find(c=>c.artwork===query.get('efeito'));
      const entry=card&&$('dialog-body').querySelector('[data-card="'+card.id+'"]');
      if(entry){
        selectedCard={id:card.id,origin:'catalog'};
        drill('card',entry);
        showCardDemo($('dialog-body').querySelector('[data-action="card-demo"]'));
      }
    }
  }
  else if(openTournament)open('events');
  else if(openOnline)open('online');
  else if(openSetup)open('setup');
  else if(modeParam){
    setup.mode=modeParam;
    configuring=true;
    open('setup',true);
  }
  if(!localOnly&&!(isNative&&!settings.server))send({type:'profile',mode:rankMode},true);
}
if(!localOnly && !document.documentElement.hasAttribute('data-hosted') && 'serviceWorker'in navigator && !isNative && ['http:','https:'].includes(location.protocol)){
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
