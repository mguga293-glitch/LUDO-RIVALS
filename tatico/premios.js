// Catálogo comum à coleção, ao servidor e às prévias.
export const tracks={
 'default-pawn':['blue','tide','Pioneiro','wisp','classic','star'],
 ninja:['ninja','ninja','Mestre das Sombras','shuriken','ninja','duel'],
 crowned:['king','king','Soberano','sakura','hammer','crown'],
 crystal:['gem','gem','Coração de Prisma','wisp','magic','star'],
 knight:['knight','knight','Cavaleiro de Honra','phoenix','hammer','duel'],
 football:['football','football','Craque da Mesa','shuriken','spring','trophy'],
 wizard:['wizard','wizard','Arquimago','ravens','magic','star'],
 astronaut:['astro','astro','Viajante Lunar','wisp','shark','bolt'],
 'robot-pawn':['robot','robot','Cérebro de Aço','phoenix','spring','bolt'],
 'shield-knight':['guardian','guardian','Sentinela','ravens','hammer','crown'],
 pirate:['pirate','pirate','Lobo do Mar','ravens','shark','coin'],
 'wizard-gold':['dragon','dragon','Mestre Astral','sakura','magic','crown']
};
export const masteryGoals=[1,3,6,10,15,21,30];
export const passGoals=[1,3,5,8,12,16,20,24,30,36];
export const daily=[30,50,'emo-loti',80,'face-speed',100,'chest'];
export const pass=[50,'emo-tiger','face-tiger','rim-forest','dice-ocean','maestria-mov-pass','maestria-cap-pass','wizard-gold','dice-sun','title-pass'];
export const dice={'dice-ocean':'Dado oceano','dice-sun':'Dado solar','dice-base':'Dado original'};
export const pinFaces={loti:'Axolote',tiger:'Tigre polar'};
export function mastery(pawn){
 const [pic,rim]=tracks[pawn];
 return [50,'emo-'+pic,'face-'+pic,'rim-'+rim,'maestria-mov-'+pawn,'maestria-cap-'+pawn,'title-'+pawn];
}
export function extendShop(items){
 items['wizard-gold']={category:'pawns',name:'Mago dourado',reward:true};
 for(const [id,t] of Object.entries({...tracks,pass:['tiger','forest','Rivals','phoenix','classic','trophy']})){
   const who=id==='pass'?'Rivals':items[id].name;
   for(const [prefix,category,theme] of [['maestria-mov-','effects',t[3]],['maestria-cap-','captures',t[4]]]){
     const base=items[(category==='effects'?'trail-':'hit-')+theme];
     items[prefix+id]={category,theme,master:t[5],reward:true,name:base.name+' · '+who,
       description:base.description+' Edição '+who+' com partículas de conquista.'};
   }
 }
}
export const pinIds=['loti','tiger',...Object.values(tracks).map(t=>t[0])];
export const passTitle='Estrela Rivals';
export const titleName=id=>id==='title-pass'?passTitle:tracks[id.slice(6)]?.[2];
export function nextDay(day){
 const date=new Date(day+'T00:00:00Z');date.setUTCDate(date.getUTCDate()+1);return date.toISOString().slice(0,10);
}
export function calendarState(w,day){
 const s=w.prizes?.login,used=s?.day===day;
 const dayNum=used?s.count:s?.day&&nextDay(s.day)===day?s.count%7:0;
 return {dayNum,used:used||s?.day>day};
}
export function prizeState(w,data,day,kind,i,pawn){
 if(!Number.isInteger(i)||i<0)return;
 const season=day.slice(0,7),p=w.prizes||{};
 if(kind==='daily'){
   const {dayNum,used}=calendarState(w,day);
   if(i>=daily.length)return;
   return {id:daily[i],done:i<dayNum,ready:!used&&i===dayNum,key:day};
 }
 if(kind==='pass'&&i<pass.length){
   const key='pass:'+season+':'+i;
   return {id:pass[i],key,done:!!p[key],ready:(data.seasons?.[season]||0)>=passGoals[i]};
 }
 if(kind==='master'&&Object.hasOwn(tracks,pawn)&&i<masteryGoals.length){
   const key='master:'+pawn+':'+i;
   return {id:mastery(pawn)[i],key,done:!!p[key],ready:w.owned.includes(pawn)&&(data.mastery?.[pawn]||0)>=masteryGoals[i]};
 }
}
export function claimPrize(w,data,day,kind,i,pawn){
 const state=prizeState(w,data,day,kind,i,pawn);
 if(!state?.ready||state.done)return null;
 const p=w.prizes??={};
 if(kind==='daily')p.login={day,count:i+1};
 else p[state.key]=true;
 const result=[];
 for(const id of state.id==='chest'?[150,'rim-galaxy']:[state.id]){
   if(typeof id==='number'){w.coins+=id;result.push(id);continue}
   if(w.owned.includes(id)||p[id]){w.coins+=35;result.push(35);continue}
   if(/^(emo-|title-|dice-)/.test(id))p[id]=true;
   else w.owned.push(id);
   result.push(id);
 }
 return result;
}
