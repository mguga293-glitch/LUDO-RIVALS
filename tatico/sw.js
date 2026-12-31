const VERSION='164';
const CACHE='ludo-rivals-v'+VERSION+'-'+self.registration.scope;
const ICONS=[
  'home','shop','cards','trophy','gear','coin','book','people','ranked','dice','music','sound','bolt',
  'close','open-door','check','chat','pawn','duel','crown','pause','flag','clock','plus','arrow','star',
  'table-cards','table-players','table-activity','table-emojis','duel-versus','duel-stand'
];
const FILES=[
  './assets/sons/mesa-163.mp3',
  './assets/efeitos/escudo.webp','./galeria.html','./galeria.js','./rivals.css','./premios.js','./colecao.js','./semana.js','./som.js','./ritmo.js','./assets/peoes/wizard-gold.webp',
  './assets/efeitos/vitrine-movimento.webp','./assets/efeitos/vitrine-captura.webp',
  './capture-art.js','./impactos.webp','./selecionados.js','./arquivo156/partes.webp',
  ...['saltos153','capturas153','cartas153','itens153','rivais','poderes2d','aventura','impacto'].map(name=>'./assets/efeitos/'+name+'.webp'),
  './studio.css','./borders.css','./pawn-fx.js','./illustrated-fx.js','./assets/efeitos/movement147.webp','./rivals-vfx.js','./assets/efeitos/rivals146.webp',
  ...["original","rank-bronze","rank-silver","rank-gold","rank-platinum","rank-diamond","rank-master","sapphire","ruby","amber","rim-dragon","rim-forest","rim-galaxy","rim-ninja","rim-king","rim-knight","rim-guardian","rim-football","rim-wizard","rim-astro","rim-robot","rim-gem","rim-pirate","rim-speed","rim-tide"].map(id=>'./assets/frames/'+id+'.png?v=146'),
  ...["ninja","king","knight","guardian","football","wizard","astro","robot","gem","pirate","blue","speed","dragon","tiger","bandit","loti"].map(id=>'./assets/portraits/'+id+'.webp'),
  './club.js','./club.css','./stadium.css','./inicio.css','./mesa.css','./menus.css','./dock.css','./journey.css','./progression.js','./journey.js','./flair.js','./spell-art.js','./mesa.js',
  './impact.css','./impact.js','./assets/arena/equipe.webp','./market.css','./market.js',...[6,9,10,11,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31].map(id=>'./assets/arena/ico-'+id+'.webp'),'./assets/arena/arena3.webp',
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
  './assets/efeitos/cartas148.webp','./assets/efeitos/cartas151.webp',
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
  ].map(name=>'./assets/cartas/'+name+'.webp?v=146'),
  ...Array.from({length:16},(_,i)=>'./assets/art-'+i+'.webp'),
  ...Array.from({length:16},(_,i)=>'./assets/ui-'+i+'.webp')
];
// A página de entrada sempre consulta a rede para descobrir novas versões.
// Módulos e estilos do site publicado usam a versão como parte da chave.
const scope=self.registration.scope;
const pathFor=file=>new URL(file,scope);
const resources=new Map(FILES.map(file=>{
  const url=pathFor(file);
  if(/\.(css|js)$/.test(url.pathname))url.search='?v='+VERSION;
  return [url.pathname,url.href];
}));

async function install(){
  const cache=await caches.open(CACHE);
  const queue=resources.values();
  // Limita as transferências simultâneas sem bloquear a partida em andamento.
  async function worker(){
    for(const href of queue){
      // Reaproveita downloads do navegador. Atualiza sempre as páginas de entrada.
      const page=href===scope||href.endsWith('.html');
      await cache.add(new Request(href,{cache:page?'reload':'default',priority:'low'}));
    }
  }
  await Promise.all(Array.from({length:6},worker));
  await self.skipWaiting();
}
self.addEventListener('install',e=>e.waitUntil(install()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&(k.startsWith('ludo-tatico-')||k.startsWith('ludo-rivals-'))&&k.endsWith(scope)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));

async function respond(request,key){
  const exact=request.url===key&&request.mode!=='navigate';
  if(exact){
    const hit=await caches.match(key,{cacheName:CACHE}).catch(()=>null);
    if(hit)return hit;
  }
  try{return await fetch(request);}
  catch{
    // Atalhos e a versão local sem parâmetros também funcionam offline.
    return await caches.match(key,{cacheName:CACHE})||Response.error();
  }
}
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||request.headers.has('range'))return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  const key=resources.get(url.pathname);
  if(key)event.respondWith(respond(request,key));
});
