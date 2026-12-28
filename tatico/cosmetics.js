export const categories={photos:'Fotos',frames:'Molduras',pawns:'Peões',effects:'Efeitos'};
export const defaults={photos:'default-photo',frames:'original',pawns:'default-pawn',effects:'no-effect'};
export const items={
  'default-photo':{category:'photos',name:'Peão azul',price:0,asset:'./assets/avatar-pawn.webp'},
  'fox-photo':{category:'photos',name:'Raposa',price:65,asset:'./assets/avatar-fox.webp'},
  'owl-photo':{category:'photos',name:'Coruja',price:95,asset:'./assets/avatar-owl.webp'},
  'robot-photo':{category:'photos',name:'Robô',price:130,asset:'./assets/avatar-robot.webp'},
  original:{category:'frames',name:'Original',price:0},
  sapphire:{category:'frames',name:'Safira',price:60},
  ruby:{category:'frames',name:'Rubi',price:90},
  amber:{category:'frames',name:'Âmbar',price:140},
  'default-pawn':{category:'pawns',name:'Tradicional',price:0},
  crowned:{category:'pawns',name:'Real',price:85,asset:'./assets/ui-8.webp'},
  crystal:{category:'pawns',name:'Cristal',price:110,asset:'./assets/art-3.webp'},
  knight:{category:'pawns',name:'Cavaleiro',price:150,asset:'./assets/art-1.webp'},
  football:{category:'pawns',name:'Futebol',price:120},
  wizard:{category:'pawns',name:'Mago',price:120},
  astronaut:{category:'pawns',name:'Astronauta',price:120},
  'robot-pawn':{category:'pawns',name:'Robô',price:120},
  'shield-knight':{category:'pawns',name:'Cavaleiro com escudo',price:120},
  ninja:{category:'pawns',name:'Ninja',price:120},
  pirate:{category:'pawns',name:'Pirata',price:120},
  'no-effect':{category:'effects',name:'Padrão',price:0},
  sparks:{category:'effects',name:'Centelhas',price:70,asset:'./assets/art-11.webp'},
  frost:{category:'effects',name:'Gelo',price:100,asset:'./assets/art-3.webp'},
  turbo:{category:'effects',name:'Faísca Turbo',price:120,asset:'./assets/ui-7.webp'},
  'victory-stars':{category:'effects',name:'Estrelas da vitória',price:155,asset:'./assets/ui-3.webp'}
};
export const rankTiers=[
  {id:'bronze',name:'Bronze',minimum:0},
  {id:'silver',name:'Prata',minimum:1100},
  {id:'gold',name:'Ouro',minimum:1250},
  {id:'platinum',name:'Platina',minimum:1450},
  {id:'diamond',name:'Diamante',minimum:1700},
  {id:'master',name:'Mestre',minimum:2000}
];

// As seis patentes usam a mesma tabela da tela Divisões. Nenhuma tem preço.
for(const {name,id,minimum} of rankTiers){
  items['rank-'+id]={category:'frames',name,rank:id,minimum};
}
const additions={
 photos:[
  ['ninja','Ninja'],['king','Rei'],['knight','Cavaleiro'],['guardian','Guardião'],
  ['football','Artilheiro'],['wizard','Mago'],['astro','Astronauta'],['robot','Robô Neon'],
  ['gem','Cristal'],['pirate','Pirata'],['blue','Peão feliz'],['speed','Velocista'],
  ['dragon','Dragão'],['tiger','Tigre polar'],['bandit','Guaxinim'],['loti','Axolote']
 ],
 frames:[
  ['ninja','Ninja'],['king','Realeza'],['knight','Cavaleiro'],['guardian','Guardião'],
  ['football','Artilheiro'],['wizard','Feitiço'],['astro','Orbital'],['robot','Robô Neon'],
  ['gem','Prisma'],['pirate','Pirata'],['speed','Velocista'],['tide','Maré azul'],
  ['dragon','Dragão'],['forest','Floresta'],['galaxy','Galáxia']
 ],
 effects:[
  ['ninja','Shuriken'],['king','Coroas'],['knight','Espadas'],['guardian','Brasões'],
  ['football','Bola de fogo'],['wizard','Magia'],['astro','Órbita'],['robot','Circuitos'],
  ['gem','Prismas'],['pirate','Dobrões'],['blue','Bolhas']
 ]
};
for(const [category,rows] of Object.entries(additions)){
 const prefix={photos:'face-',frames:'rim-',effects:'aura-'}[category];
 const price={photos:65,frames:110,effects:85}[category];
 for(const [key,name] of rows)items[prefix+key]={category,name,price,
   ...(category==='photos'?{asset:'./assets/portraits/'+key+'.webp'}:{})};
}
export function unlocks(owned,peak){
 const score=Number.isSafeInteger(peak)?peak:0;
 return [...new Set([...Object.values(defaults),...owned.filter(id=>Object.hasOwn(items,id)&&!items[id].rank),
   ...rankTiers.filter(t=>score>=t.minimum).map(t=>'rank-'+t.id)])];
}
export function wear(state,id,unlimited=false){
 const item=Object.hasOwn(items,id)&&items[id];
 if(!item||state.equipped[item.category]===id)return '';
 if(!state.owned.includes(id)){
   if(item.rank)return 'Alcance a divisão '+item.name+' para liberar.';
   if(!unlimited&&state.coins<item.price)return 'Saldo insuficiente.';
   state.owned.push(id);
   if(!unlimited)state.coins-=item.price;
 }
 state.equipped[item.category]=id;
 return item.name+' em uso.';
}
export function appearance(value){
  const result={};
  for(const [category,initial] of Object.entries(defaults)){
    const id=value?.[category];
    result[category]=typeof id==='string'&&Object.hasOwn(items,id)&&items[id].category===category?id:initial;
  }
  return result;
}
export const rankRules={start:1000,win:30,loss:15};
export function localPoints(record){
  return (record?.partidas??0)*10+(record?.vitórias??0)*20;
}
