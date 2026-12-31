import {play} from './som.js';
import {inspectMove} from './tactics.js';
import {items} from './cosmetics.js';
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const img=(key)=>'<img alt="" src="./assets/icons/'+key+'.webp">';
export const moments={
 six:['Seis!', 'dice'],combo:['Combo!', 'duel'],finish:['No centro!', 'trophy'],break:['Escudo partido','shield'],
 promote:['Nova divisão','ranked'],victory:['Vitória','trophy'],reward:['Recebido!', 'coin'],hit:['Captura','duel'],step:['Salto','pawn']
};
export function flourish(host,key,caption='',point){
 if(!host||!moments[key])return;
 const node=document.createElement('span');
 node.className='rv-moment rv-'+key;
 node.ariaHidden='true';
 if(point){
   node.style.left=(Math.min(.88,Math.max(.12,point[0]))*100)+'%';
   node.style.top=(Math.min(.9,Math.max(.1,point[1]))*100)+'%';
 }
 const [title,icon]=moments[key];
 const token=key==='break'?'<i></i><i></i>':img(icon);
 node.innerHTML='<span>'+token+'</span>'+Array.from({length:key==='six'?5:8},(_,i)=>
    '<b style="--deg:'+i*47+'deg;--d:'+(i%2?57:40)+'px">'+img(key==='reward'?'coin':'star')+'</b>').join('');
 if(!point||key==='combo'){
   const label=document.createElement('strong');label.textContent=caption||title;node.append(label);
 }
 host.append(node);
 setTimeout(()=>node.remove(),1050);
}
export function feedback(layer,plan,game,cue,delay,vibrate,combo,quiet){
 const stops=[];
 const queue=(t,cb)=>{
   const timer=setTimeout(()=>{if(!document.hidden&&layer.isConnected)cb()},t);
   stops.push(()=>clearTimeout(timer));
 };
 const schedule=(id,at,level,pitch,opts)=>{
   const cancel=play(id,at,level,pitch,{...opts,live:true});
   if(cancel)stops.push(cancel);
 };
 if(cue)schedule(cue.id,delay,1,1,{span:plan.spellSpan});
 if(quiet)return ()=>stops.forEach(f=>f());
 let last=-Infinity,index=0;
 for(const h of plan.landings){
   if(h.takeoff-last<98)continue;
   last=h.takeoff;
   const item=items[h.piece.dataset.effect];
   const span=Math.max(70,h.at-h.takeoff);
   const rate=[1,1.053,.965,1.016][index%4];
   if(h.theme)schedule(h.theme,h.takeoff,index?.62:.79,rate,{span,index});
   else schedule('step',Math.max(0,h.at-20),cue?.32:.57,rate);
   index++;
   if(item?.master)queue(h.at,()=>trailMark(layer,h.point,item.master));
 }
 for(const entry of plan.arrivals)queue(entry.at,()=>{
   play('finish');flourish(layer,'finish','',entry.point);
 });
 for(const e of plan.pawnEffects)if(e.kind==='shield-hit')queue(e.at,()=>{
   play('break');flourish(layer,'break','',[parseFloat(e.piece.style.left)/100,parseFloat(e.piece.style.top)/100]);
 });
 const impacts=plan.pulses.filter(p=>p.kind==='capture');
 const contact=impacts[0];
 if(contact){
   const {at,start,sound,ms}=contact;
   schedule(sound||'hit',at,1,1,{span:ms,lead:at-(start||0)});
 }
 for(const [i,p] of impacts.entries())queue(p.at,()=>{
   if(i===0){
     if(vibrate)navigator.vibrate?.([23,36,32]);
     if(combo>1){play('combo',85,.7);flourish(layer,'combo','Combo ×'+combo)}
   }
   if(p.master)trailMark(layer,p.point,p.master,true);
 });
 return ()=>stops.forEach(f=>f());
}
export function trailMark(host,point,icon,large=false){
 if(reduce())return;
 const tag=document.createElement('span');
 tag.className='rv-seal'+(large?' burst':'');
 tag.style.left=point[0]*100+'%';tag.style.top=point[1]*100+'%';
 const n=large?6:3;
 tag.innerHTML=Array.from({length:n},(_,i)=>'<i style="--dir:'+(i*360/n+24)+'deg"><img alt="" src="./assets/icons/'+icon+'.webp"></i>').join('');
 host.append(tag);setTimeout(()=>tag.remove(),640);
}
export function previewHold(host,state){
 let held,timer,marker,skip,started;
 function end(){
   clearTimeout(timer);marker?.remove();marker=null;held=null;
 }
 host.addEventListener('pointerdown',e=>{
   end();skip=null;
   const el=e.target.closest('button.pawn.legal');
   const g=state();
   if(!el||!g||!e.isPrimary||e.button!==0)return;
   const index=Number(el.dataset.pawn.split(':')[1]);
   held=el;started=[e.clientX,e.clientY];
   timer=setTimeout(()=>{
     if(g!==state()||!held||el.disabled||!el.isConnected)return;
     const move=inspectMove(g,index),[x,y]=move.route.at(-1);
     marker=document.createElement('div');marker.className='rv-target';
     marker.style.left=x*100+'%';marker.style.top=y*100+'%';
     const label=document.createElement('span');label.textContent=move.label;
     marker.append(label);host.append(marker);
     label.style.left=(Math.max(.25,Math.min(.75,x))-x)*host.clientWidth+'px';
     if(y<.16)label.style.top='110%';
     skip=el;
   },300);
 });
 host.addEventListener('contextmenu',e=>{if(held)e.preventDefault()});
 host.addEventListener('pointermove',e=>{
   if(held&&!marker&&Math.hypot(e.clientX-started[0],e.clientY-started[1])>17){skip=held;end()}
 });
 for(const ev of ['pointercancel','pointerup','blur'])window.addEventListener(ev,end,true);
 document.addEventListener('visibilitychange',end);
 host.addEventListener('click',e=>{
   if(skip&&e.target.closest('button.pawn')===skip&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}
   skip=null;
 },true);
 return end;
}
