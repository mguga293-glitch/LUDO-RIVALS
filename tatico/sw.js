const CACHE='ludo-rivals-v143-'+self.registration.scope;
const ICONS=[
  'home','shop','cards','trophy','gear','coin','book','people','ranked','dice','music','sound','bolt',
  'close','open-door','check','chat','pawn','duel','crown','pause','flag','clock','plus','arrow','star',
  'table-cards','table-players','table-activity','table-emojis','duel-versus','duel-stand'
];
const FILES=[
  './studio.css','./borders.css','./pawn-fx.js',
  ...["original","rank-bronze","rank-silver","rank-gold","rank-platinum","rank-diamond","rank-master","sapphire","ruby","amber","rim-dragon","rim-forest","rim-galaxy","rim-ninja","rim-king","rim-knight","rim-guardian","rim-football","rim-wizard","rim-astro","rim-robot","rim-gem","rim-pirate","rim-speed","rim-tide"].map(id=>'./assets/frames/'+id+'.png?v=143'),
  ...["ninja","king","knight","guardian","football","wizard","astro","robot","gem","pirate","blue","speed","dragon","tiger","bandit","loti"].map(id=>'./assets/portraits/'+id+'.webp'),
  './club.js','./club.css','./stadium.css','./inicio.css','./mesa.css','./menus.css','./dock.css','./journey.css','./progression.js','./journey.js','./flair.js','./mesa.js',
  './impact.css','./impact.js','./assets/arena/equipe.png','./market.css','./market.js','./assets/arena/arena1.png','./assets/arena/arena2.png','./assets/arena/arena3.png',
  './','./index.html','./tabuleiros.html','./tabuleiros.js','./style.css','./app.js','./events.js','./events.css','./hosting.js','./game.js','./checkpoint.js','./variants.js','./variant-cards.js','./challenges.js','./season-ui.js','./celebrations.js','./season.css','./tactics.js','./assets/icons/heart.svg','./assets/icons/duplas.svg','./art.js','./cosmetics.js','./motion.js','./ranks.js','./manifest.webmanifest',
  './dialogs.css','./dialog-reading-controls.css','./dialog-progress.css','./dialog-table.css','./dialog-menu.css','./navigation.css','./arena.css','./assets/modos.webp','./assets/fredoka.woff2',
  './assets/brand/rivals.webp','./assets/mesa.webp','./assets/lilita-one.woff2','./assets/nunito.woff2','./assets/icon-192.png?v=115','./assets/icon-512.png?v=115',
  './assets/avatar-adventurer.webp',
  './assets/dado-classico.webp','./assets/atividade-icones.webp','./assets/livro-regras.webp',
  ...['faces','reactions','match','love','feelings','actions'].map(name=>'./assets/emojis/'+name+'.webp'),
  ...['emojis-cartas','jogadores-atividade','configuracoes-saida','loja-catalogo','online-ranqueada','classificacao-regras-perfil',
    'casa-estrela','duelo','classificacao-final','copa-rivals','partida-rivals']
    .map(name=>'./assets/paineis/'+name+'.webp'),
  './assets/paineis/online-rivals.webp?v=119',
  './assets/board-tradicional.webp','./assets/board-estrela.webp',
  ...['gelo-fundo','gelo-frente','gelo-rachadura','escudo'].map(name=>'./assets/efeitos/'+name+'.webp'),
  ...['default-pawn','crowned','crystal','knight','football','wizard','astronaut','robot-pawn','shield-knight','ninja','pirate'].map(name=>'./assets/peoes/rivals/'+name+'.webp'),
  ...['arena','ribbon','online','ranked','home','coin','level','shop','cards','trophy','gear','book'].map(name=>'./assets/lobby-'+name+'.webp'),
  ...['close','bot','local','globe','square','hex'].map(name=>'./assets/popup-'+name+'.webp'),
  ...['shop','settings','profile','ranking','ranked','leagues','online','lobby','rules','catalog','chat','duel','win']
    .map(name=>'./assets/dialog-art-'+name+'.webp'),
  ...ICONS.map(name=>'./assets/icons/'+name+'.webp'),
  ...['bronze','silver','gold','platinum','diamond','master'].map(name=>'./assets/league-'+name+'.webp?v=107'),
  ...['pawn','fox','owl','robot'].map(name=>'./assets/avatar-'+name+'.webp'),
  ...[
    'congelamento','teletransporte','velocidade-maxima','duelo-mortal','cacador-implacavel','escudo-de-protecao',
    'sorte-ou-azar','jogada-extra','troca-de-posicao','espelho-magico','ordem-real','peao-extra','verso',
    'coroa-blindada','invasao-real','cura','abrigo','investimento','seguro','imposto','arrancada','segunda-chance','tesouro'
  ].map(name=>'./assets/cartas/'+name+'.webp?v=143'),
  ...Array.from({length:16},(_,i)=>'./assets/art-'+i+'.webp'),
  ...Array.from({length:16},(_,i)=>'./assets/ui-'+i+'.webp')
];
const pathOf=file=>new URL(file,self.registration.scope).pathname;
const paths=new Set(FILES.map(pathOf));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(file=>new Request(new URL(file,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&(k.startsWith('ludo-tatico-')||k.startsWith('ludo-rivals-'))&&k.endsWith(self.registration.scope)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==self.location.origin||!paths.has(url.pathname))return;
  e.respondWith(fetch(e.request).catch(async()=>{
    const cache=await caches.open(CACHE);
    return await cache.match(e.request,{ignoreSearch:true}) || Response.error();
  }));
});
