// Calendário pessoal, independente dos pontos usados para montar partidas ranqueadas.
export const dailyGoals=[
  {id:'games',label:'Conclua uma partida',goal:1,coins:10,icon:6},
  {id:'captures',label:'Capture dois peões',goal:2,coins:15,icon:24},
  {id:'wins',label:'Vença uma partida',goal:1,coins:20,icon:3}
];
const months='Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro'.split(' ');
const motifs=['Aurora','Maré','Tempestade','Eclipse','Floresta','Cometa','Geada','Trovão','Primavera','Chama','Meteoro','Estrela'];
const offset=3*3600000;
export function calendar(now=Date.now()){
  const date=new Date(now-offset),m=date.getUTCMonth(),y=date.getUTCFullYear();
  return {day:date.toISOString().slice(0,10),id:date.toISOString().slice(0,7),
    name:months[m]+' '+y,motif:motifs[m],end:Date.UTC(y,m+1,1)+offset};
}
export function remaining(end,now=Date.now()){
  const minutes=Math.max(0,Math.ceil((end-now)/60000));
  return [minutes>=1440?Math.floor(minutes/1440)+'d':'',Math.floor(minutes/60)%24+'h',minutes%60+'min'].filter(Boolean).join(' ');
}
export const milestones=[3,8,16];
function seasonalTitle(id,i){
  const [year,month]=id.split('-');
  return ['Faísca','Guardião','Lenda'][i]+' • '+motifs[Number(month)-1]+' '+year.slice(2);
}
export function progress(data,now=Date.now()){
  const season=calendar(now);
  const today=data.daily?.day===season.day?data.daily:{day:season.day,games:0,captures:0,wins:0};
  const stars=data.seasons?.[season.id]||0;
  const all=data.modes?.all||{};
  const medals=[
    ['first','Estreante','Conclua uma partida',all.games,1,6],
    ['hunt','Caçador','Faça 10 capturas',all.captures,10,24],
    ['victor','Invencível','Vença 3 vezes seguidas',all.streak,3,13],
    ['deck','Estrategista','Use 20 cartas',all.cards,20,1],
    ['home','Velocista','Leve 12 peões ao centro',all.arrivals,12,20],
    ['duo','Dupla de ouro','Vença 3 partidas em Duplas',data.modes?.duplas?.wins,3,11],
    ['all','Versátil','Vença nos 6 modos',Object.keys(data.modes||{}).filter(k=>k!=='all'&&k!=='tournament'&&data.modes[k].wins>0).length,6,14]
  ].map(([id,title,hint,n=0,goal,icon])=>({id,title,hint,n,goal,icon,ready:n>=goal}));
  const prizes=[];
  for(const id of [...new Set([season.id,...Object.keys(data.seasons||{}).sort().reverse()])]){
    if(!/^\d{4}-(0[1-9]|1[012])$/.test(id))continue;
    milestones.forEach((goal,i)=>{
      const n=data.seasons?.[id]||0,ready=n>=goal;
      const item={id:id+'-'+goal,title:seasonalTitle(id,i),hint:goal+' estrelas na temporada',n,goal,ready,icon:[20,25,13][i]};
      if(id===season.id)prizes.push(item);
      if(ready)medals.unshift(item);
    });
  }
  for(const [id,title] of Object.entries(data.prizeTitles||{})){
    if(/^title-[a-z-]+$/.test(id)&&typeof title==='string'&&!/[<>&]/.test(title))medals.unshift({id,title,hint:'Título especial',ready:true,n:1,goal:1,icon:13});
  }
  return {season,today,stars,prizes,medals,title:medals.find(t=>t.ready&&t.id===data.equippedTitle)?.title||''};
}
// Chamado apenas quando tally aceita uma nova partida, inclusive após reconexões.
export function recordJourney(data,mode,result,kind,now=Date.now()){
  const {today,season,stars}=progress(data,now);
  const captures=Math.max(0,result.captures||0),win=Number(result.won);
  const earned=1+win+Number(captures>0);
  data.daily={day:today.day,games:today.games+1,captures:today.captures+captures,wins:today.wins+win};
  data.seasons??={};
  data.seasons[season.id]=stars+earned;
  data.matches=[{mode,kind,at:now,won:!!win,captures,earned},...(data.matches||[])].slice(0,12);
  return earned;
}
export function dailyReward(wallet,data,day,id,now=Date.now()){
  const {today}=progress(data,now),goal=dailyGoals.find(m=>m.id===id);
  if(!goal||day!==today.day||today[id]<goal.goal)return 0;
  if(wallet.claims?.day!==day)wallet.claims={day};
  if(wallet.claims[id])return 0;
  wallet.claims[id]=true;
  wallet.coins+=goal.coins;
  return goal.coins;
}
export function personalGap(rows,self,aheadPoints){
  if(!self?.position)return null;
  if(self.position===1)return {leader:true};
  if(Number.isSafeInteger(aheadPoints))return {target:self.position-1,points:Math.max(1,aheadPoints-self.points+1),cutoff:false};
  const target=rows.find(p=>p.position===self.position-1)||rows.at(-1);
  if(!target||target.position>=self.position)return null;
  return {target:target.position,points:Math.max(1,target.points-self.points+1),cutoff:self.position>target.position+1};
}
export function peakRating(data,scores){
  let peak=data.peak;
  for(const [mode,points] of Object.entries(scores)){
    if(Number.isSafeInteger(points)&&points>=0&&(!peak||points>peak.points))peak={mode,points};
  }
  return peak;
}
