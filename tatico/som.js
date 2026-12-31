// Sons curtos sintetizados no aparelho. Uma única saída para a mesa e as prévias.
let context,master,grain,volume=75;
const active=new Set();
export function mix(n){
  volume=Math.max(0,Math.min(100,Number(n)||0));
  if(master)master.gain.setTargetAtTime(volume/100,context.currentTime,.012);
}
export function wakeAudio(){
  if(!volume)return;
  try{
    if(!context){
      const C=window.AudioContext||window.webkitAudioContext;
      if(!C)return;
      const c=context=new C();
      const limiter=c.createDynamicsCompressor();
      limiter.threshold.value=-13;limiter.ratio.value=7;limiter.attack.value=.002;
      master=c.createGain();master.gain.value=volume/100;master.connect(limiter);limiter.connect(c.destination);
      grain=c.createBuffer(1,c.sampleRate,c.sampleRate);
      const data=grain.getChannelData(0);
      let seed=631;
      for(let i=0;i<data.length;i++){seed=(Math.imul(seed,16807)>>>0);data[i]=seed/2147483648-1;}
    }
    if(context.state!=='running')context.resume().catch(()=>{});
  }catch{}
}
export function hush(){
  for(const n of active)try{n.stop()}catch{}
  active.clear();
}
if(typeof document!=='undefined'){
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
  for(const type of ['pointerdown','keydown'])document.addEventListener(type,wakeAudio,{passive:true,once:true});
}
export const samples={
 phoenix:'Bater de asas e brasas',wisp:'Chama flutuante',shuriken:'Giro metálico',sakura:'Pétalas ao vento',ravens:'Asas de corvo',
 shark:'Mordida e água',spring:'Soco e mola',magic:'Puf de cartola',ninja:'Corte de lâmina',hammer:'Pancada de metal',classic:'Estalo solar',
 freeze:'Cristais de gelo',portal:'Vórtice',boost:'Aceleração',duel:'Choque de espadas',strike:'Flecha e acerto',shield:'Barreira',fortune:'Roleta',extra:'Dado duplo',swap:'Troca em estéreo',mirror:'Reflexo de vidro',comet:'Selo do rei',reservePawn:'Peão saltando',
 armor:'Trava da coroa',invasion:'Portão real',heal:'Bolhas de cura',shelter:'Abrigo abrindo',investment:'Depósito',insurance:'Carimbo',tax:'Moedas caindo',dash:'Arrancada',reroll:'Dados girando',treasure:'Baú de moedas',
 six:'Seis!',combo:'Combo',finish:'Chegada',break:'Escudo partido',promote:'Subida de divisão',victory:'Vitória',reward:'Prêmio recebido',hit:'Captura',step:'Salto'
};
export function play(id,delay=0,level=1,pitch=1){
 if(!volume||document.hidden||!Object.hasOwn(samples,id))return;
 wakeAudio();
 if(!context||!master)return;
 const c=context,t0=c.currentTime+Math.max(0,delay)/1000,nodes=[];
 // Cada linha controla um gesto sonoro, com ataque curto e queda exponencial.
 function sweep(start,end,ms,gain=.22,offset=0,type='sine',pan=0){
   const t=t0+offset*.001,d=ms*.001,noise=type==='air';
   const src=noise?c.createBufferSource():c.createOscillator(),env=c.createGain();
   let out=src,param;
   if(noise){
     src.buffer=grain;out=c.createBiquadFilter();out.type='bandpass';out.Q.value=.78;
     src.connect(out);param=out.frequency;
   }else{src.type=type;param=src.frequency}
   param.setValueAtTime(start*pitch,t);param.exponentialRampToValueAtTime(end*pitch,t+d);
   env.gain.setValueAtTime(.00001,t);
   env.gain.linearRampToValueAtTime(gain*level,t+Math.min(d*.23,noise?.027:.006));
   env.gain.exponentialRampToValueAtTime(.00005,t+d);
   out.connect(env);
   if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;env.connect(p);p.connect(master)}
   else env.connect(master);
   active.add(src);nodes.push(src);src.onended=()=>active.delete(src);src.start(t);src.stop(t+d+.008);
 }
 const wind=(a,b,d,v=.45,o=0)=>sweep(a,b,d,v,o,'air');
 const thud=(a=190,o=0,v=.46)=>{sweep(a,52,230,v,o,'triangle');wind(2000,120,96,.42,o)};
 const glass=(f,o=0,v=.14,d=315)=>{sweep(f,f*.985,d,v,o);sweep(f*2.58,f*2.49,d*.56,v*.32,o)};
 const coins=(n,o=0)=>{for(let i=0;i<n;i++)glass(1320+(i*391)%800,o+i*72,.135,280)};
 const pop=(f,o=0)=>sweep(f*.5,f,155,.24,o);
 switch(id){
 case 'phoenix':wind(550,3800,210,.64);wind(5200,680,153,.31,60);break;
 case 'wisp':sweep(620,1350,190,.125);sweep(702,940,143,.07,34);break;
 case 'shuriken':wind(7400,1550,136,.42);glass(2190,18,.08,154);break;
 case 'sakura':wind(2700,6500,190,.22);glass(1670,30,.068,248);glass(2160,69,.045,170);break;
 case 'ravens':wind(990,130,157,.76);wind(1780,300,121,.48,83);sweep(345,190,154,.097,0,'triangle');break;
 case 'shark':wind(830,6100,461,.86);thud(163,42);[0,39,115,145].forEach((o,i)=>pop(500+i*164,o+40));break;
 case 'spring':thud(260);sweep(150,760,151,.34,11,'triangle');sweep(705,143,346,.24,107,'triangle');break;
 case 'magic':wind(560,4980,285,.72);pop(890);glass(1570,66);glass(2430,128,.095);break;
 case 'ninja':wind(590,9000,151,.85);wind(7920,410,161,.76,54);glass(2240,63,.13,310);break;
 case 'hammer':thud(148,0,.69);wind(5100,330,204,.8);glass(421,10,.3,545);glass(1128,23,.14,440);break;
 case 'classic':thud(371);wind(4900,530,370,.72);glass(947,35,.18);break;
 case 'freeze':wind(2400,9100,615,.5);[1540,2280,1870,2850,1220].forEach((f,i)=>glass(f,i*64,.113,374));break;
 case 'portal':sweep(160,1250,410,.29);wind(160,4200,526,.5);sweep(1170,139,470,.24,340);break;
 case 'boost':wind(250,8200,625,.9);sweep(89,720,508,.22,0,'triangle');wind(7500,1050,314,.46,293);break;
 case 'duel':for(const o of [0,208]){wind(700,7200,186,.68,o);glass(963,o+56,.21);glass(1560,o+58,.087)}break;
 case 'strike':wind(6200,600,369,.66);sweep(1780,430,263,.113);thud(320,280);break;
 case 'shield':sweep(243,775,340,.22);glass(825,110,.155,590);glass(1240,116,.10,470);break;
 case 'fortune':for(let i=0;i<9;i++)sweep(650+i*72,306,65,.16,i*30+i*i*5,'triangle');glass(1320,612);break;
 case 'extra':pop(735);pop(1050,152);glass(1470,184);break;
 case 'swap':sweep(240,1130,340,.23,0,'sine',-.72);sweep(1130,240,340,.23,133,'sine',.72);pop(810,402);break;
 case 'mirror':glass(1280,0,.16,550);glass(1930,62);glass(1270,178,.12,590);wind(6700,2510,470,.2);break;
 case 'comet':thud(271);[388,581,776].forEach(f=>sweep(f,f*1.01,586,.115,65,'triangle'));break;
 case 'reservePawn':sweep(153,712,248,.24);thud(420,240,.25);break;
 case 'armor':thud(329);thud(246,101);glass(655,121,.22);break;
 case 'invasion':wind(190,1500,560,.78);thud(162,160);thud(227,367);glass(702,387,.16);break;
 case 'heal':pop(691);pop(931,94);pop(1280,190);glass(1380,201,.104,450);break;
 case 'shelter':wind(5500,250,306,.7);sweep(230,66,250,.29,116);pop(628,274);break;
 case 'investment':glass(1350);sweep(640,85,285,.28,58);thud(311,283,.3);break;
 case 'insurance':wind(3500,1060,131);thud(304,129);sweep(435,188,150,.153,200,'triangle');break;
 case 'tax':coins(5);thud(403,371,.18);break;
 case 'dash':wind(550,6600,240,.77);wind(1200,7850,200,.72,123);break;
 case 'reroll':for(let i=0;i<7;i++)thud(384+i%3*133,47*i+i*i*3,.16);break;
 case 'treasure':thud(176);sweep(244,732,280,.18,84);coins(7,170);break;
 case 'six':pop(1080);glass(1515,69);glass(2010,118,.11);break;
 case 'combo':thud(305);sweep(306,1503,346,.24,85,'triangle');glass(1597,255);break;
 case 'finish':sweep(173,807,335,.19);glass(952,150);glass(1427,230,.15,552);break;
 case 'break':wind(5900,1240,338,.75);[1923,1550,2390,1181].forEach((f,i)=>glass(f,i*38,.115,211));break;
 case 'promote':wind(340,6030,700,.56);thud(241,311);[525,786,1051].forEach(f=>glass(f,360,.134,780));break;
 case 'victory':wind(420,4480,660,.52);[352,528,704,880].forEach(f=>glass(f,113,.127,858));coins(4,357);break;
 case 'reward':coins(3);pop(1050,208);break;
 case 'hit':thud();break;
 case 'step':sweep(396,136,112,.17,0,'triangle');break;
 }
 return ()=>{for(const n of nodes)if(active.has(n)&&n.context.currentTime<t0)n.stop()};
}
export function sampleEffect(item){
 if(item.category==='effects')for(let i=0;i<3;i++)play(item.theme,231+i*420,.81,1+.04*i);
 else play(item.theme,item.theme==='classic'?1347:1380);
}
