export const samples={
 phoenix:'Bater de asas e brasas',wisp:'Chama flutuante',shuriken:'Duas lâminas girando no ar',sakura:'Pétalas ao vento',ravens:'Asas e grasnado do corvo',
 shark:'Onda, mordida e espuma',spring:'Mola, impacto da luva e recuo',magic:'Puf de cartola',ninja:'Corte de lâmina',hammer:'Martelo no metal e descarga elétrica',classic:'Impacto e clarão solar',
 freeze:'Cristais de gelo',portal:'Vórtice',boost:'Aceleração',duel:'Choque de espadas',strike:'Flecha e acerto',shield:'Barreira',fortune:'Dado e moeda',extra:'Dado duplo',swap:'Troca em estéreo',mirror:'Reflexo de vidro',comet:'A coroa pousa',reservePawn:'Peão saltando',
 armor:'Trava da coroa',invasion:'Portão real',heal:'Bolhas de cura',shelter:'Abrigo abrindo',investment:'Três moedas no cofrinho',insurance:'Papel e carimbo',tax:'Moedas caindo',dash:'Arrancada',reroll:'Dados girando',treasure:'Baú de moedas',
 six:'Seis!',combo:'Combo',finish:'Chegada',break:'Escudo partido',promote:'Subida de divisão',victory:'Vitória',reward:'Prêmio recebido',hit:'Captura',step:'Salto'
};
// Posição e duração em milissegundos, em assets/sons/mesa-163.mp3.
const clips={
 sopro:[60,430.0], leve:[550,405.0], brasa:[1015,650.0], giro:[1725,565.0],
 penugem:[2350,240.0], folha:[2650,442.0], asas:[3152,310.0], grito:[3522,468.0],
 pio:[4050,470.0], jato:[4580,430.0], mergulho:[5070,719.0], luva:[5849,467.0],
 bum:[6376,209.0], mola:[6645,511.0], foice:[7216,148.0], flecha:[7424,359.0],
 aco:[7843,736.0], martelo:[8639,814.0], faisca:[9513,312.0], estalo:[9885,347.0],
 cristal:[10292,576.0], frio:[10928,277.0], neve:[11265,443.0], vidro:[11768,556.0],
 brilho:[12384,1160.0], flor:[13604,692.0], ouro:[14356,268.0], troco:[14684,247.0],
 tesouro:[14991,1068.0], roda:[16119,528.0], dados:[16707,1043.0], dado:[17810,100.0],
 par:[17970,221.0], volta:[18251,372.0], metal:[18683,263.0], fecho:[19006,410.0],
 carimbo:[19476,430.0], folheto:[19966,284.0], gota:[20310,247.0], torcida:[20617,2070.0],
 salto:[22747,869.0], suga:[23676,688.0], corrida:[24424,942.0], rajada:[25426,430.0],
 voo:[25916,327.0], asa:[26303,321.0], reflexo:[26684,872.0], po:[27616,501.0],
 quebra:[28177,913.0], cacos:[29150,400.0], peao:[29610,77.0], salta:[29747,358.0],
 peca:[30165,352.0], coroa:[30577,625.0], toca:[31262,369.0], fogo:[31691,752.0],
 lamina:[32503,287.0], rodopio:[32850,332.0], crista:[33242,416.0], arrebenta:[33718,667.0],
};

// Cada deixa usa o relógio do desenho: fração do ciclo, trecho, intensidade,
// velocidade e posição estéreo. Os ataques antes de zero preparam a captura.
const cards={
 freeze:[[.01,'neve',.45,1.55],[.15,'frio',.82,1.23],[.21,'cristal',.93,1.15],[.34,'cristal',.39,1.74,-.28],[.49,'vidro',.19,1.55,.29]],
 portal:[[0,'suga',.75,1.52,-.31],[.29,'gota',.51,.67,-.23],[.42,'salto',.82,1.69,.34],[.7,'gota',.38,1.42,.25]],
 boost:[[.04,'metal',.29,1.43],[.09,'corrida',.94,1.32,-.14],[.25,'rajada',.31,1.81,.28],[.34,'asa',.26,1.42],[.7,'peao',.47,.92]],
 duel:[[.13,'leve',.51,1.55,-.52],[.2,'foice',.85,.84,.46],[.36,'aco',.89,.92],[.38,'martelo',.33,1.41],[.51,'aco',.37,1.26,.31]],
 strike:[[.095,'folheto',.46,1.42,-.35],[.13,'foice',.83,.87,-.17],[.30,'flecha',.94,1.38,.33],[.36,'peao',.66,.75,.33],[.41,'par',.38,1.45,.4]],
 shield:[[.025,'sopro',.4,1.22],[.12,'fecho',.77,1.32],[.21,'coroa',.49,1.09],[.31,'reflexo',.26,1.57]],
 fortune:[[.01,'roda',.77,1.08,-.21],[.17,'ouro',.44,1.37,.24],[.34,'troco',.38,1.16,.31],[.58,'par',.73,1.1],[.72,'ouro',.68,.83]],
 extra:[[.024,'salta',.61,1.4],[.16,'sopro',.42,1.25],[.38,'dado',.52,1.2],[.49,'dado',.58,1.54],[.64,'par',.87,1.35],[.72,'vidro',.32,1.53]],
 swap:[[.07,'dado',.76,1.18,-.66],[.12,'dado',.72,.85,.66],[.23,'sopro',.57,1.25,-.55],[.26,'leve',.5,1.39,.5],[.6,'peca',.72,.95,-.66],[.67,'salta',.74,1.22,.66]],
 mirror:[[.017,'po',.53,1.24,-.48],[.21,'vidro',.68,.94,.49],[.42,'reflexo',.53,1,-.4],[.57,'vidro',.38,1.19,.45]],
 comet:[[.035,'sopro',.45,.99],[.29,'coroa',.85,.86],[.35,'troco',.46,1.08],[.42,'ouro',.37,.88],[.51,'flor',.23,1.01]],
 reservePawn:[[.06,'peca',.68,1.37],[.18,'leve',.53,1.2],[.62,'salta',.99,.91],[.69,'gota',.32,1.53]],
 armor:[[.06,'metal',.59,.79,-.28],[.21,'metal',.62,1.02,.26],[.34,'fecho',.71,.93],[.47,'coroa',.61,1.19]],
 invasion:[[0,'brasa',.31,.91],[.13,'fecho',.57,1.64],[.38,'foice',.68,.78,-.5],[.51,'aco',.87,.82],[.53,'bum',.64,.85],[.56,'coroa',.47,.76],[.58,'estalo',.25]],
 heal:[[.01,'gota',.64,.6],[.135,'gota',.54,.95,-.32],[.21,'gota',.45,1.57,.25],[.31,'brilho',.32,1.3],[.39,'gota',.45,1.08,.23],[.55,'gota',.44,1.72,-.18]],
 shelter:[[.03,'folha',.56,.78],[.12,'leve',.53,1.12],[.23,'metal',.59,1.24],[.25,'sopro',.35,1.16],[.34,'jato',.19,1.33],[.35,'gota',.28,1.61,-.45],[.52,'gota',.27,1.27,.45],[.63,'gota',.21,1.82,-.41]],
 investment:[[.06,'penugem',.27,1.26],[.39,'ouro',.63,1.27,-.12],[.42,'coroa',.21,1.57],[.52,'troco',.68,1.12],[.66,'ouro',.63,.93,.12],[.7,'coroa',.37,1.42]],
 insurance:[[.045,'folha',.58,1.37],[.14,'folheto',.59,1.08],[.43,'carimbo',.78,1.05],[.48,'bum',.45,1.37],[.67,'peao',.38,1.13]],
 tax:[[.065,'troco',.53,.88,-.7],[.16,'ouro',.49,1.21,.66],[.24,'troco',.53,1.1,-.37],[.3,'leve',.28,1.32,.23],[.45,'tesouro',.59,1.5],[.75,'peao',.51,.77]],
 dash:[[.028,'peao',.53,1.01],[.07,'rajada',.68,1.11],[.25,'leve',.35,1.64],[.55,'par',.6,1.29]],
 reroll:[[0,'volta',.72,1.1],[.28,'dados',.86,1.6],[.74,'par',.43,.87]],
 treasure:[[.009,'metal',.72,.84],[.13,'fecho',.72,1.23],[.24,'peca',.55,.74],[.26,'tesouro',.76,1.24],[.38,'brilho',.27,1.45]]
};
const hits={
 shark:[[-.51,'crista',.69,1.12],[-.09,'mergulho',.77,.91],[.01,'bum',.79,1.31],[.13,'carimbo',.39,1.52],[.27,'arrebenta',.71,1.06]],
 spring:[[-.41,'metal',.45,1.53],[-.215,'luva',.97,1.31],[0,'bum',.63,.86],[.099,'mola',.62,1.09],[.54,'fecho',.28,1.65]],
 magic:[[-.49,'po',.54,1.27],[-.27,'suga',.46,2.1],[-.04,'gota',.9,.84],[.005,'sopro',.48,1.37],[.11,'reflexo',.62,1.27]],
 ninja:[[-.11,'foice',.65,1.4,-.52],[-.03,'aco',.61,1.57,.41],[.09,'foice',.81,1.48,.57],[.18,'aco',.58,1.28,-.44],[.225,'estalo',.29,1.53]],
 hammer:[[-.54,'faisca',.55,.86],[-.29,'sopro',.62,1.24],[-.053,'martelo',.91,.8],[0,'bum',.92,.76],[.04,'estalo',.65,1.01],[.34,'faisca',.37,1.44]],
 classic:[[-.12,'luva',.53,1.61],[-.019,'coroa',.42,1.44],[.02,'brasa',.44,1.64],[.04,'brilho',.45,1.76]]
};
const moments={
 six:[[0,'par',.64,1.18],[.12,'dado',.72,1.3],[.22,'reflexo',.56,1.24]],
 combo:[[0,'luva',.76,1.38],[.23,'luva',.78,1.12],[.39,'brasa',.6,1.35],[.5,'torcida',.26,1.74]],
 finish:[[0,'salta',.84,1.06],[.16,'gota',.46,.89],[.23,'vidro',.42,1.1],[.3,'brilho',.43,1.09]],
 break:[[0,'quebra',.82,1.19],[.17,'cacos',.47,1.42,.34],[.31,'cacos',.31,.86,-.39]],
 promote:[[0,'suga',.47,1.37],[.26,'ouro',.31,1.27],[.44,'coroa',.85,.88],[.49,'brilho',.65,.89],[.78,'troco',.43,.84]],
 victory:[[0,'torcida',.61,1.17],[.16,'coroa',.54,1.03],[.28,'reflexo',.64,.84],[.61,'tesouro',.49,1.25]],
 reward:[[0,'ouro',.55,.98],[.1,'troco',.49,1.04],[.22,'tesouro',.68,1.58],[.32,'flor',.3,1.36]],
 hit:[[0,'peca',.71,.79],[.08,'peao',.71,1.21],[.22,'salta',.56,1.22]],
 step:[[0,'peao',.75,1.05],[.082,'peao',.21,1.23]],
 roll:[[0,'dados',.77,1.87]],coin:[[0,'troco',.68]],secure:[[0,'fecho',.71,1.29]],danger:[[0,'brasa',.71,.76],[.12,'faisca',.51,.79]],
 normal:[[0,'dado',.43,1.1]]
};
function flight(id,index){
 const right=index%2!==0,pan=right?.17:-.17;
 switch(id){
 case 'phoenix':return [[0,right?'asa':'voo',.44,1.22,pan],[.08,'brasa',.62,1.66],[.6,'toca',.41,1.54],[.78,'fogo',.29,1.79]];
 case 'wisp':return [[0,right?'leve':'sopro',.6,1.44,-.39],[.35,'suga',.41,2.12,.39],[.71,'gota',.32,1.4]];
 case 'shuriken':return [[0,'rodopio',.35,1.22,pan],[.01,'lamina',.48,1.9,-pan*2],[.30,'lamina',.36,1.56,pan*2],[.02,'rajada',.43,1.67,pan],[.65,'aco',.19,1.81,-pan]];
 case 'sakura':return [[.02,right?'penugem':'folha',.47,1.41,pan],[.21,right?'flor':'vidro',.43,right?1.39:1.21,-pan],[.71,'penugem',.27,1.22]];
 case 'ravens':return [[0,right?'voo':'asa',.74,1.14,pan],[.08,'asas',.39,1.49,-pan],...(index%4===0?[[.14,index?'pio':'grito',.49,1.16,pan]]:[])];
 }
}


// A mesa agenda o golpe na colisão. Se há pouco tempo para antecipá-lo,
// encurta só a preparação, preservando o som do contato e o recuo.
export function soundPlan(id,{delay=0,span,index=0,lead}={}){
 const hit=Object.hasOwn(hits,id),card=Object.hasOwn(cards,id);
 const parts=hit?hits[id]:card?cards[id]:Object.hasOwn(moments,id)?moments[id]:flight(id,index);
 if(!parts)return [];
 const duration=span??(hit?520:card?880:Object.hasOwn(moments,id)?820:287);
 const before=hit?-Math.min(0,...parts.map(p=>p[0]))*duration:0;
 const anchor=delay+(hit&&lead==null?before:0);
 const available=Math.max(0,Math.min(before,lead??before,anchor));
 return parts.map(([t,key,gain,speed=1,pan=0])=>{
   const [pos,len]=clips[key];
   let time=t<0?anchor+t*duration*available/before:anchor+t*duration;
   // O pico da luva está 148 ms depois do início do sopro. O da flecha
   // está em 159 ms. Estes intervalos pertencem à gravação, não ao vídeo.
   let cut=0;
   const align=(contact,peak,earliest)=>{
     time=contact-peak/speed;
     if(time<earliest){cut=(earliest-time)*speed;time=earliest}
   };
   // A barbatana aparece antes do golpe. Em capturas rápidas, a onda
   // começa no meio da subida, sem atrasar a mordida nem a volta da espuma.
   if(id==='shark'&&key==='crista')align(anchor,367,anchor-available);
   if(id==='spring'&&key==='luva')align(anchor,148,anchor-available);
   if(id==='hammer'&&key==='martelo')align(anchor,41,anchor-available);
   if(id==='strike'&&key==='flecha')align(anchor+.38*duration,159,anchor);
   if(id==='duel'&&key==='aco'&&t<.4)align(anchor+.39*duration,50,anchor);
   return {key,ms:Math.max(0,time),pos:pos+cut,len:len-cut,gain,speed,pan};
 });
}

let context,master,buffer,loading,volume=75,epoch=0;
const active=new Map();
const file=new URL('./assets/sons/mesa-163.mp3',import.meta.url);
let downloaded;
function download(){
 if(!downloaded)downloaded=fetch(file).then(r=>{
   if(!r.ok)throw Error('Banco de sons indisponível');
   return r.arrayBuffer();
 }).catch(()=>{downloaded=null;return null});
 return downloaded;
}
function ready(){
 if(buffer)return Promise.resolve(buffer);
 if(!loading)loading=download().then(bytes=>{
   downloaded=null;
   if(!bytes)throw Error('Falha ao baixar sons');
   return context.decodeAudioData(bytes);
 }).then(decoded=>buffer=decoded).catch(()=>{loading=null;return null});
 return loading;
}
export function mix(n){
 volume=Math.max(0,Math.min(100,Number(n)||0));
 if(master)master.gain.setTargetAtTime(volume/100,context.currentTime,.01);
 if(!volume)hush();
}
export function wakeAudio(){
 if(!volume||typeof window==='undefined')return;
 try{
   if(!context){
     const C=window.AudioContext||window.webkitAudioContext;
     if(!C)return;
     const c=new C({latencyHint:'interactive'});
     const limiter=c.createDynamicsCompressor();
     limiter.threshold.value=-7;limiter.ratio.value=8;limiter.knee.value=7;
     limiter.attack.value=.002;limiter.release.value=.09;
     master=c.createGain();master.gain.value=volume/100;master.connect(limiter);limiter.connect(c.destination);
     context=c;
   }
   if(context.state!=='running')context.resume().catch(()=>{});
   return ready();
 }catch{}
}
function silence(src){
 if(!active.has(src))return;
 const gain=active.get(src),now=context.currentTime;
 gain.gain.setTargetAtTime(0,now,.003);
 src.stop(now+.015);active.delete(src);
}
export function hush(){
 epoch++;
 for(const src of active.keys())silence(src);
}
if(typeof document!=='undefined'){
 window.addEventListener('load',()=>{
   if(volume&&!loading&&!navigator.connection?.saveData)download();
 },{once:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
 for(const type of ['pointerdown','keydown','touchend'])document.addEventListener(type,()=>{
   if(!buffer||context?.state!=='running')wakeAudio();
 },{passive:true});
}
export function play(id,delay=0,level=1,pitch=1,options={}){
 if(!volume||typeof document==='undefined'||document.hidden)return;
 const pending=wakeAudio();
 if(!pending)return;
 const seq=soundPlan(id,{...options,delay}),c=context;
 const start=c.currentTime,ticket=epoch,nodes=[];
 let cancelled=false;
 function schedule(audio){
   if(!audio||cancelled||ticket!==epoch||!volume||document.hidden)return;
   // Alguns decodificadores retêm as amostras de preenchimento do MP3.
   const padding=audio.duration>34.49?1105/32000:0;
   const late=c.currentTime-start;
   if(late>1.2&&options.live)return;
   const t0=late>.12?c.currentTime:start;
   for(const {ms,pos,len,gain,speed,pan} of seq){
     const src=c.createBufferSource(),amp=c.createGain();
     src.buffer=audio;
     src.playbackRate.value=speed*pitch;
     amp.gain.value=gain*level;
     const at=Math.max(c.currentTime,t0+ms/1000);
     if(id==='shuriken'&&pos===clips.rodopio[0]){
       // Alterna as faces das lâminas durante o voo.
       const span=len/(speed*pitch*1000);
       for(let turn=0;turn<=8;turn++){
         const phase=turn/8;
         amp.gain.linearRampToValueAtTime(gain*level*(turn%2?1.6:.12),at+phase*span);
       }
       src.playbackRate.setValueAtTime(speed*pitch*1.17,at);
       src.playbackRate.linearRampToValueAtTime(speed*pitch*.83,at+span);
     }
     src.connect(amp);
     if(pan&&c.createStereoPanner){
       const stereo=c.createStereoPanner();stereo.pan.value=pan;amp.connect(stereo);stereo.connect(master);
     }else amp.connect(master);
     active.set(src,amp);nodes.push(src);
     src.onended=()=>active.delete(src);
     src.start(at,padding+pos/1000,len/1000);
   }
 }
 if(buffer)schedule(buffer);else pending.then(schedule);
 return ()=>{cancelled=true;for(const src of nodes)silence(src)};
}
export function sampleEffect(item){
 if(item.category==='effects'){
   for(let i=0;i<3;i++)play(item.theme,200+i*420,.85,[1,1.05,.97][i],{index:i,span:307});
 }else{
   const classic=item.theme==='classic'||item.theme==='ninja';
   play(item.theme,classic?1347:1380,1,1,{span:classic?800:875,lead:720});
 }
}
