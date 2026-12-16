import {createGame,colorsForCount} from './game.js';
import {paintBoard,preloadBoardArt} from './art.js';
const canvas=document.querySelector('canvas'),sample=document.querySelector('input');
const original=document.getElementById('original');
const choices=document.querySelectorAll('[data-mode],[data-count]');
let mode='turbo',count=new URLSearchParams(location.search).get('formato')==='estrela'?6:4;
function compare(reference){
  original.hidden=!reference;
  canvas.style.visibility=reference?'hidden':'visible';
  sample.disabled=reference;
  for(const b of document.querySelectorAll('[data-view]')){
    b.setAttribute('aria-pressed',String(reference===(b.dataset.view==='reference')));
  }
}
function render(){
  if(mode==='tycoon')count=4;
  const players=colorsForCount(count).map(({id,name})=>({color:id,name,id}));
  const g=createGame({players,mode});
  const keys=Object.keys(g.plots??{});
  sample.closest('label').hidden=!keys.length;
  if(keys.length&&sample.checked)players.forEach((p,i)=>{
    const key=keys[Math.floor(i*keys.length/count)];
    g.plots[key]=p.id;
    if(mode==='tycoon'){g.buildings??={};g.buildings[key]=i;}
  });
  const labels=[];
  for(const b of choices){
    if(b.dataset.count)b.disabled=mode==='tycoon'&&Number(b.dataset.count)!==4;
    const active=b.dataset.mode===mode||Number(b.dataset.count)===count;
    if(active)labels.push(b.textContent);
    b.setAttribute('aria-pressed',String(active));
  }
  original.src=preloadBoardArt(g.board).source;
  for(const surface of [canvas,original])surface.classList.toggle('hex',g.board==='hex');
  canvas.setAttribute('aria-label',labels.join(' · '));
  paintBoard(canvas,g);
}
for(const b of choices)b.onclick=()=>{
  if(b.dataset.mode){mode=b.dataset.mode;compare(false);}
  else count=Number(b.dataset.count);
  render();
};
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>compare(b.dataset.view==='reference');
sample.onchange=render;
render();
