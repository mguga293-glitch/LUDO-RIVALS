import {sampleEffect,hush} from './som.js';
import {fxColor,paintEffects} from './pawn-fx.js';
import {items, categories, defaults} from './cosmetics.js';

const highlights=['ninja','wizard','pirate','robot-pawn'];
const tabs={featured:'Destaques',pawns:'Peões',photos:'Fotos',frames:'Molduras',effects:'Efeitos'};
const glyphs={featured:9,pawns:26,photos:22,frames:'frame',effects:20};
const single={photos:'Foto',frames:'Moldura',pawns:'Peão',effects:'Movimentação',captures:'Captura'};
// Cada folha tem duas colunas e três linhas. O vínculo é pelo tema e não pela ordem da loja.
const illustrations={
  effects:['phoenix','wisp','shuriken','sakura','ravens'],
  captures:['shark','spring','magic','ninja','hammer','classic']
};
function cover(item){
  const i=illustrations[item.category]?.indexOf(item.theme)??-1;
  if(i<0)return '';
  return '<span class="fx-cover" style="--fx-x:'+(i%2?99.3:.7)+'%;--fx-y:'+(i<2?.5:i<4?50:99.5)+'%" aria-hidden="true"></span>';
}
const tones=['violet','aqua','coral','royal','lime','amber'];
const symbol=n=>n==='frame'?'<i class="arena-icon frame-glyph" aria-hidden="true"></i>':'<i class="arena-icon ico-'+n+'" aria-hidden="true"></i>';
const coin=symbol(5);
const earn='Ganhe 20 fichas ao concluir uma partida local ou 40 ao vencer.';

export function initMarket(root,{state,preview,paint,purchase,back,unlimited,pawnColors,currentColor}) {
  let tab='featured', selected='', busy=false, index=0, savedTop=0, returnId='';
  let group=new URLSearchParams(location.search).get('loja')==='capturas'?'captures':'effects';
  const fxGroups={effects:'Movimentação',captures:'Captura'};
  function switcher(){
    return '<div class="fx-tabs" role="group" aria-label="Tipo de efeito">'+Object.entries(fxGroups).map(([id,title])=>
      '<button data-group="'+id+'" aria-pressed="'+(id===group)+'">'+symbol(id==='effects'?20:24)+title+'</button>').join('')+'</div>';
  }
  let initialTab=new Map([['molduras','frames'],['fotos','photos'],['efeitos','effects'],['capturas','effects'],['peoes','pawns']]).get(new URLSearchParams(location.search).get('loja'))||'featured';
  const productIds=()=>tab==='featured'
    ? [highlights[(index+1)%highlights.length],highlights[(index+2)%highlights.length]]
    : Object.keys(items).filter(id=>items[id].category===(tab==='effects'?group:tab)&&!items[id].off&&(!items[id].reward||state().owned.includes(id)))
      .sort((a,b)=>Number(!!items[b].rank)-Number(!!items[a].rank));
  const type=id=>single[items[id].category];
  const unit=n=>unlimited?'∞':n.toLocaleString('pt-BR');
  const owned=id=>state().owned.includes(id);
  const equipped=id=>state().equipped[items[id].category]===id;
  const locked=id=>!!items[id].rank&&!owned(id);
  const need=id=>items[id].minimum.toLocaleString('pt-BR')+' pts';
  const price=id=>locked(id)?'<img class="unlock-tier" alt="" src="./assets/league-'+items[id].rank+'.webp?v=107">'+need(id):equipped(id)?'Em uso':owned(id)?'Equipar':coin+items[id].price;
  const action=id=>locked(id)?'Desbloqueie com '+need(id):equipped(id)?'Em uso':owned(id)?'Equipar':items[id].price+' fichas';
  const tone=(id,j)=>tones[(highlights.includes(id)?highlights.indexOf(id):j+3)%tones.length];
  function palette(){
    return '<div class="market-colors" role="group" aria-label="Ver o peão em outra cor">'+pawnColors.map(c=>
      '<button type="button" data-sample="'+c.id+'" style="--sample:'+c.hex+'" aria-label="Ver em '+c.name.toLowerCase()+'" aria-pressed="'+(c.id===currentColor())+'"></button>').join('')+'</div>';
  }
  function tile(id,j,feature=false){
    const item=items[id],prop=feature?'data-spot':'data-look';
    return '<button type="button" '+prop+'="'+id+'" aria-label="'+item.name+' · '+type(id)+' · '+action(id)+'" data-family="'+item.category+'" style="'+(item.theme?fxColor(id):'')+'" class="market-tile '+(feature?'market-feature ':'')+tone(id,j)+'">'+
      (feature?'<span class="market-ribbon">Em destaque</span>':'')+
      '<span class="market-picture">'+(cover(item)||preview(id))+'</span>'+
      '<span class="market-category">'+(item.rank?'Patente':type(id))+'</span><strong>'+item.name+'</strong>'+
      '<span class="market-cost '+(locked(id)?'locked':equipped(id)?'wear':owned(id)?'equip':'')+'">'+price(id)+'</span></button>';
  }
  function paging(){
    return '<div class="market-paging" role="group" aria-label="Destaques">'+highlights.map((id,i)=>
      '<button aria-label="Mostrar '+items[id].name+'" data-slide="'+i+'" aria-pressed="'+(i===index)+'"><b></b></button>').join('')+'</div>';
  }
  function grid(){
    const ids=productIds(), sample=tab==='featured';
    return (tab==='effects'?switcher():'')+'<div class="market-scroll'+(sample?' showcase':'')+'" tabindex="-1">'+(sample?
      '<section class="market-slide" aria-label="Peão em destaque">'+tile(highlights[index],index,true)+paging()+'</section>':'')+
      '<div class="market-section"><h3>'+(sample?'Para você':tab==='effects'?'Efeitos':categories[tab])+'</h3>'+
      (sample?'':'<span>'+ids.filter(owned).length+' de '+ids.length+' na coleção</span>')+'</div>'+
      (tab==='frames'?'<p class="collection-note">As seis primeiras molduras são prêmios de divisão. Ao alcançar a patente em qualquer modo, a moldura é sua para sempre.</p>':
       tab==='effects'&&items[state().equipped[group]].off?'<div class="fx-loadout tip"><span>Toque em um efeito para testar no seu peão.</span></div>':
       tab==='effects'?'<div class="fx-loadout"><span>'+(group==='effects'?'Rastro':'Captura')+' em uso</span><strong>'+items[state().equipped[group]].name+'</strong>'+
         '<button data-clear="'+group+'">Desativar</button></div>':'')+
      '<div class="market-grid">'+ids.map((id,j)=>tile(id,j)).join('')+'</div>'+
      (unlimited?'':'<p class="market-hint">'+(sample?'Ganhe fichas jogando partidas locais.':earn)+'</p>')+'</div>'+
      '<nav class="market-tabs rivals-dock" aria-label="Seções da loja">'+Object.entries(tabs).map(([id,label])=>
        '<button data-tab="'+id+'" aria-pressed="'+(tab===id)+'">'+symbol(glyphs[id])+'<span>'+label+'</span></button>').join('')+'</nav>';
  }
  function detail(id){
    if(id==='balance')return '<section class="market-detail"><div class="market-popup aqua">'+
      '<div class="market-view">'+coin+'</div><h3>Suas fichas</h3><p>'+(unlimited?'Você tem fichas ilimitadas.':earn)+'</p>'+
      '<button class="market-buy" data-market-back>Voltar à loja</button></div></section>';
    const it=items[id],lack=unlimited?0:it.price-state().coins,blocked=locked(id)||(!owned(id)&&lack>0);
    const remaining=state().coins-it.price;
    const text=locked(id)?'Alcance '+it.name+' em qualquer modo ('+need(id)+'). A moldura é gratuita e permanente.':
      it.rank?'Você conquistou esta moldura de divisão.':equipped(id)?'Este item já está em uso.':owned(id)?'Já faz parte da sua coleção.':
      blocked?(lack===1?'Falta 1 ficha.':'Faltam '+lack+' fichas.')+' '+earn:
      unlimited?'Fichas ilimitadas.':('Seu saldo será de '+unit(remaining)+' '+(remaining===1?'ficha.':'fichas.'));
    if(it.theme){
      return '<section class="market-detail"><div class="market-popup fx-detail" style="'+fxColor(id)+'">'+
       '<span class="market-ribbon">'+type(id)+'</span><div class="market-view">'+preview(id,true)+'</div>'+
       '<button type="button" data-replay>↻ Repetir com som</button>'+
       '<h3>'+it.name+'</h3><p class="fx-info">'+it.description+'</p>'+
       '<p class="fx-notice">'+text+'</p>'+
       (equipped(id)?'<button class="market-buy" data-clear="'+it.category+'">Desativar</button>':
        blocked?'':'<button class="market-buy" data-buy="'+id+'">'+(owned(id)?'Equipar':'Comprar e usar '+coin+it.price)+'</button>')+
       '<button class="market-back" data-market-back>Voltar à loja</button></div></section>';
    }
    return '<section class="market-detail"><div class="market-popup '+tone(id,0)+'">'+
      '<span class="market-ribbon">'+type(id)+'</span><div class="market-view">'+preview(id)+'</div>'+
      (it.category==='pawns'?palette():'')+
      '<h3>'+it.name+'</h3>'+
      '<p>'+text+'</p>'+
      (equipped(id)||blocked?'':'<button class="market-buy" data-buy="'+id+'">'+(owned(id)?'Equipar':'Comprar e usar '+coin+it.price)+'</button>')+
      '<button class="market-back" data-market-back>'+(equipped(id)||blocked?'Voltar à loja':'Cancelar')+'</button></div></section>';
  }
  function draw(focus='',scroll=null){
    let old=root.querySelector('.market-scroll')?.scrollTop||0;
    const heading=selected==='balance'?'Fichas':selected?'Prévia':'Loja';
    root.innerHTML='<div class="market-bar"><button class="market-return" aria-label="Voltar" data-market-back><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M15 6 5 16l10 10m-9-10h21" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'+
      '<h2 id="market-title" tabindex="-1">'+symbol(0)+heading+'</h2>'+
      '<button aria-label="Saldo de '+unit(state().coins)+' fichas" data-balance>'+coin+unit(state().coins)+'</button></div>'+
      (selected?detail(selected):grid());
    root.querySelectorAll('[data-preview-pawn]').forEach(canvas=>paint(canvas,canvas.hasAttribute('data-rival')?(currentColor()==='red'?'blue':'red'):undefined));
    paintEffects(root);
    const list=root.querySelector('.market-scroll');
    if(list)list.scrollTop=scroll??old;
    if(focus)root.querySelector(focus)?.focus({preventScroll:true});
    const slide=root.querySelector('.market-slide');
    if(slide){
      let x,y,singleTouch=false;
      slide.addEventListener('touchstart',ev=>{
        singleTouch=ev.touches.length===1;
        x=ev.touches[0].clientX;
        y=ev.touches[0].clientY;
      },{passive:true});
      // O navegador pode consumir o próximo toque ao interpretar o gesto como rolagem.
      slide.addEventListener('touchmove',ev=>{
        if(!singleTouch||!ev.cancelable||ev.touches.length!==1)return;
        const point=ev.touches[0];
        if(Math.abs(point.clientX-x)>Math.abs(point.clientY-y)*1.3)ev.preventDefault();
      },{passive:false});
      slide.addEventListener('touchend',ev=>{
        if(!singleTouch||ev.touches.length)return;
        const point=ev.changedTouches[0],d=point.clientX-x;
        if(Math.abs(d)>40&&Math.abs(d)>Math.abs(point.clientY-y)*1.3){
          if(ev.cancelable)ev.preventDefault();
          requestAnimationFrame(()=>{if(slide.isConnected)move(index+(d>0?-1:1));});
        }
      },{passive:false});
    }
  }
  function move(i){
    index=(i+highlights.length)%highlights.length;
    draw('[data-slide="'+index+'"]',0);
  }
  function leave(){
    if(busy)return;
    if(selected)hush();
    if(!selected){back();return;}
    selected='';draw(returnId,savedTop);
  }
  root.addEventListener('click',async e=>{
    const b=e.target.closest('button');
    if(!b||busy)return;
    const d=b.dataset;
    if('replay' in d){hush();sampleEffect(items[selected]);root.querySelector('.fx-sheet')?.play?.(true);return;}
    if(d.group&&Object.hasOwn(fxGroups,d.group)){
      group=d.group;draw('[data-group="'+group+'"]',0);return;
    }
    if(d.clear===group&&tab==='effects'){
      busy=true;
      try{await purchase(defaults[group]);}finally{busy=false;}
      if(selected)leave();else draw('[data-group="'+group+'"]');
      return;
    }
    if(d.sample&&items[selected]?.category==='pawns'){
      const canvas=root.querySelector('.market-view [data-preview-pawn]');
      paint(canvas,d.sample);
      for(const option of root.querySelectorAll('[data-sample]'))option.setAttribute('aria-pressed',String(option===b));
      return;
    }
    if('marketBack' in d){leave();return;}
    if(d.tab&&Object.hasOwn(tabs,d.tab)){
      tab=d.tab;draw('.market-tabs [data-tab="'+tab+'"]',0);return;
    }
    if('slide' in d){move(+d.slide);return;}
    if('balance' in d&&selected){leave();return;}
    if(d.spot||d.look||'balance' in d){
      const id=d.spot||d.look||'balance';
      savedTop=root.querySelector('.market-scroll')?.scrollTop||0;
      returnId=d.spot?'[data-spot]':d.look?'[data-look="'+id+'"]':'[data-balance]';
      selected=id;draw('#market-title');return;
    }
    if(d.buy&&d.buy===selected&&Object.hasOwn(items,d.buy)&&!locked(d.buy)){
      busy=true;b.disabled=true;
      try{await purchase(selected);}finally{busy=false;}
      if(selected===d.buy)leave();
    }
  });
  return {show(){selected='';index=0;tab=initialTab;initialTab='featured';draw('',0);},refresh(){draw();},back:leave};
}
