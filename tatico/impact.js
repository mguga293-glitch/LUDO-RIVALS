// Modelo A da galeria. Os títulos e comandos continuam sendo elementos interativos.
const pages = new Set(['daily','season','setup','online','ranked','events','catalog','ranking','profile','rules',
  'leagues','records','lobby','eventList','eventScore','win']);
const art = {
  daily:23, season:18, setup:6, online:7, ranked:8, events:9, catalog:1, ranking:3, settings:4, profile:26,
  rules:12, leagues:8, records:14, lobby:16, cup:9, eventList:9, eventScore:19,
  hand:1, players:11, activity:30, emojis:22, chat:21, draw:31, card:1,
  'card-choice':31, fortune:15, duel:24, win:19, confirm:28
};
export const badge=n=>'<i class="arena-icon ico-'+n+'" aria-hidden="true"></i>';
export const mascot=id=>'<span aria-hidden="true" class="mode-glyph" data-art="'+id+'"></span>';

export function frame(dialog, {panel,title,mode,back,navigate,balance,preset,exchange}){
  dialog.setAttribute('data-arcade','');
  const page=pages.has(panel)||panel==='settings';
  dialog.dataset.layout=page?'page':'popup';
  const crest=badge(mode&&panel==='online'?16:preset?9:exchange?1:(art[panel]??26));
  const head=document.getElementById('dialog-head');
  const label=exchange?'Troca de carta':title;
  const key=[panel,mode,label,crest].join('|');
  if(head.dataset.artwork!==key){
    head.dataset.artwork=key;
    head.innerHTML='<span class="impact-crest">'+crest+'</span><h2 id="dialog-title" tabindex="-1"></h2>';
    const h=head.querySelector('h2');
    h.textContent=label;
    h.style.setProperty('--len',String(Math.max(1,label.length)));
  }
  const close=document.getElementById('close-dialog');
  close.hidden=page&&back;
  close.setAttribute('aria-label',page?'Voltar':'Fechar');
  close.title=page?'Voltar':'Fechar';
  const wallet=document.getElementById('impact-wallet');
  wallet.hidden=panel==='profile'||!page||!!mode||panel==='leagues'||!navigate||title.length>10||panel==='setup';
  if(!wallet.hidden){
    wallet.querySelector('span').textContent=balance;
    wallet.setAttribute('aria-label','Loja, saldo de '+balance+' fichas');
  }
  const nav=document.getElementById('impact-nav');
  nav.hidden=panel==='daily'||panel==='season'||panel==='profile'||!page||!navigate||!!mode||panel==='settings'||panel==='leagues'||back;
  if(!nav.hidden){
    if(!nav.childElementCount){
      nav.innerHTML=document.querySelector('#home-screen .lobby-dock').innerHTML;
      // A barra interna mantém o acesso a Amigos (ou Recordes offline).
      const social=document.getElementById('social-link');
      const settings=nav.querySelector('[data-open="settings"]');
      if(social&&settings)settings.replaceWith(social.cloneNode(true));
      for(const el of nav.querySelectorAll('[id]'))el.removeAttribute('id');
      nav.querySelector('[data-open="friends"] b')?.remove();
    }
    const active=nav.querySelector('[data-open="'+panel+'"]')||nav.querySelector('[data-action="show-home"]');
    for(const b of nav.children)b.setAttribute('aria-pressed',String(b===active));
  }
}

export function paintMenuIcons(root){
  const atlas={home:2,shop:0,pawn:26,cards:1,book:12,trophy:3,coin:5,gear:4,chat:21,duel:24,
    bolt:20,crown:13,people:11,dice:6,ranked:8,shield:25};
  for(const el of root.querySelectorAll('[data-icon]:not([data-painted])')){
    const n=atlas[el.dataset.icon];
    if(typeof n!=='number'){
      const paths={check:'M5 16l7 7L27 8',plus:'M16 5v22M5 16h22',arrow:'M4 16h24M17 5l11 11-11 11',close:'M7 7l18 18M25 7 7 25'};
      if(!Object.hasOwn(paths,el.dataset.icon))continue;
      const d=paths[el.dataset.icon];
      el.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'" stroke="#050c24" stroke-width="9"/><path d="'+d+'" stroke="#fff" stroke-width="5"/></svg>';
      el.dataset.painted='true';
      continue;
    }
    el.innerHTML=badge(n);
    el.dataset.painted='true';
  }
}
