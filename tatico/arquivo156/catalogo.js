import {items} from '../cosmetics.js';
import {CARD} from '../game.js';
import {acts} from '../cenas.js?v=152';

export const groups={movimento:[],captura:[],cartas:[]},catalog=new Map();
const experiments=[
 ['trail-phoenix','trail-magma','trail-wisp'],
 ['trail-shuriken','trail-sakura','trail-ravens'],
 ['hit-hammer','hit-plasma','hit-storm']
];
const historic={
 'trail-fire':'Infernal','trail-ninja':'Passo ninja','trail-ice':'Glacial','trail-king':'Realeza',
 'trail-volt':'Alta tensão','trail-space':'Via Láctea','trail-gem':'Diamante','trail-dragon':'Dragão de jade',
 'trail-ghost':'Espectral','hit-king':'Xeque-mate','hit-volt':'Trovoada','hit-dragon':'Fúria do dragão','hit-space':'Buraco negro'
};
const tests={'trail-magma':'Magma','hit-hammer':'Martelo real','hit-plasma':'Plasma','hit-storm':'Tempestade'};
const auras={
 sparks:'Centelhas',frost:'Gelo',turbo:'Faísca Turbo','victory-stars':'Estrelas da vitória',
 'aura-ninja':'Shuriken clássico','aura-king':'Coroas','aura-knight':'Espadas','aura-guardian':'Brasões',
 'aura-football':'Bola de fogo','aura-wizard':'Magia','aura-astro':'Órbita','aura-robot':'Circuitos',
 'aura-gem':'Prismas','aura-pirate':'Dobrões','aura-blue':'Bolhas'
};
const visual=['Impacto','Neon','Lendário'];
const archived=['trail-fire','trail-ninja','hit-volt'];
const status=['trail-phoenix','trail-wisp','trail-shuriken','trail-sakura','trail-ravens','hit-shark','hit-spring','hit-magic','hit-ninja'];
const touches=['freeze','shield','boost','dash',...status];
// Estas edições usam a mesma animação. Mantemos uma entrada por versão visual.
const versions={swap:[149,148]};
for(const id of ['freeze','portal','duel','fortune','extra','mirror','investment','dash','reroll','treasure'])versions[id]=[150,148];
// O identificador da escolha antiga continua válido nos links salvos.
const live157={
 'trail-phoenix':'atual','trail-wisp':'pintura','hit-spring':'atual',
 'hit-hammer':'pintura','hit-classic':'sun',freeze:'arte1',portal:'arte1',
 boost:'atual',extra:'150',swap:'arte1',shelter:'atual',investment:'arte3',insurance:'arte3',
 dash:'atual',reroll:'atual',treasure:'arte1'
};
function register(id,title,tag){
 const group=CARD[id]?'cartas':id.startsWith('hit-')?'captura':'movimento';
 const options=[],study=experiments.findIndex(list=>list.includes(id));
 const add=(code,label,source)=>options.push({code,label,source});
 if(acts[id]){
  add('atual',id==='hit-spring'?'Luva com impacto':'Nova arte 2D','Prévia 2D');
  add('jogo','No jogo','Versão em uso');
  acts[id].forEach((v,i)=>add('arte'+(i+1),v.split('/')[0],'Galeria 2D'));
  visual.forEach((name,i)=>add('estilo'+(i+1),name,'Estilos'));
  if(id==='hit-spring'){
   add('lisa','Sem explosão','Mola ilustrada');
   add('espiral','Mola em código','Experimento');
  }
  if(touches.includes(id))add('153',id==='hit-spring'?'Sem alçapão':'Primeira 2D','Prévia 153');
  if(CARD[id]){
   for(const v of versions[id]||[150,149,148])add(String(v),'Versão '+v,'Arquivo');
   if(['freeze','shield','mirror','boost','portal'].includes(id))add('145','Mesa original','Versão 145');
   add('140','Carta em cena','Primeira edição');
  }else{
   if(id!=='hit-ninja'){
    add('148','Versão 148','Arquivo');
    add('147','Primeiro teste','Estudo 147');
   }
  }
 }
 if(id==='hit-classic')for(const [key,name] of [['sun','Solar'],['ice','Gelo'],['nova','Estelar']])add(key,name,'Captura original');
 if(id in historic)add('148','Última da loja','Versão 148');
 if(study>=0){
  add('pintura','Ilustrada','Estudo de arte');
  add('desenho','Desenho inicial','Estudo de arte');
 }
 if(archived.includes(id))add('146b','Segunda versão','Estudo 146');
 if(archived.includes(id)||id==='trail-sakura'||id==='hit-ninja')add('146','Primeira versão','Estudo 146');
 if(id in auras)add('141','Partículas','Loja original');
 if(live157[id]){
   for(const opt of options){
     if(opt.code==='jogo')Object.assign(opt,{label:'Versão 151',source:'Arquivo'});
     if(opt.code===live157[id])opt.source='No jogo · '+opt.source;
   }
   if(id==='hit-hammer'||id==='hit-classic')tag='No jogo';
 }
 groups[group].push(id);
 catalog.set(id,{id,title,group,tag,options,study,index:study<0?-1:experiments[study].indexOf(id)});
}
for(const id of status)register(id,items[id].name,'No jogo');
for(const id of Object.keys(acts))if(CARD[id])register(id,CARD[id].name,['dash','reroll'].includes(id)?'Torneio':id==='treasure'?'Arquivo':'Carta');
for(const [id,title] of Object.entries(historic))register(id,title,'Retirado');
for(const [id,title] of Object.entries(tests))register(id,title,'Teste');
register('hit-classic','Impacto clássico','Partidas antigas');
for(const [id,title] of Object.entries(auras))register(id,title,'Loja antiga');
export const all=Object.values(groups).flat();
export const total=all.reduce((n,id)=>n+catalog.get(id).options.length,0);
export const option=(id,code)=>catalog.get(id)?.options.find(x=>x.code===code);
export const cardArt=id=>CARD[id]?'./assets/cartas/'+CARD[id].artwork+'.webp':null;
export const title=id=>catalog.get(id).title;
export const groupNames={movimento:'Movimento',captura:'Captura',cartas:'Cartas'};

