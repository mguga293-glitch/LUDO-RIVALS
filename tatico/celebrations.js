import {getColor} from './game.js';

export function ghostArt(cheer){
  const face=cheer?'<path d="M27 46q5-11 11 0m22 0q6-11 11 0M39 55q10 17 20 0" stroke="#301264" stroke-width="5" fill="none" stroke-linecap="round"/>':
    '<g fill="#321a68"><ellipse cx="34" cy="42" rx="6" ry="10"/><ellipse cx="65" cy="42" rx="6" ry="10"/><ellipse cx="49" cy="64" rx="10" ry="12"/></g>';
  return '<svg class="emoji-art spirit" viewBox="0 0 100 100" aria-hidden="true">'+
    '<path d="M13 48a36 38 0 0 1 74-2q-2 22 8 37-12 10-24 0-11 17-22 1-10 15-22-1-14 10-21-1 9-16 7-34" fill="#bcafff" stroke="#2b106e" stroke-width="5"/>'+
    '<path d="M16 49a34 36 0 0 1 67-4q0 22 5 32-10 4-17-4-12 15-22 0-12 15-22 0-7 6-15 4 4-11 4-28" fill="#f2fcff"/>'+
    '<path d="M25 30Q33 15 50 16" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'+
    '<ellipse cx="23" cy="55" rx="8" ry="5" fill="#ff99bf"/><ellipse cx="76" cy="55" rx="8" ry="5" fill="#ff99bf"/>'+face+
    (cheer?'<path d="M75 28C45 7 75-2 77 10 89-3 103 13 75 28Z" stroke="#8f1748" fill="#ff496d" stroke-width="3"/>':'')+'</svg>';
}

export function react(bubble,group,flight,duration){
  const art=bubble.firstElementChild;
  const delay=bubble.classList.contains('board-emoji-travelling')?flight:0;
  const time=Math.min(1080,duration-delay-320);
  if(time<200)return;
  const frames=group==='ghost'?['translateY(0)','translateY(-14%) rotate(-9deg)','translateY(4%) rotate(9deg)','none']:
    group==='love'?['scale(.9)','scale(1.2)','scale(1)','scale(1.14)','none']:
    group==='feelings'?['rotate(0)','rotate(-18deg)','rotate(15deg)','rotate(-10deg)','none']:
    ['scale(1.2,.8)','translateY(-16%) rotate(12deg)','scale(.88,1.16)','translateY(-8%) rotate(-10deg)','none'];
  art.animate(frames.map(transform=>({transform})),{delay,duration:time,easing:'ease-in-out'});
  for(let i=0;i<6;i++){
    const star=document.createElement('i');
    star.className='cheer-star';
    bubble.append(star);
    const a=i*Math.PI/3,dx=Math.cos(a)*38,dy=Math.sin(a)*35;
    star.animate([{opacity:0,transform:'scale(.25)'},{opacity:1,offset:.35},
      {opacity:0,transform:'translate('+dx+'px,'+dy+'px) rotate(115deg) scale(1.4)'}],
      {duration:time*.8,delay,fill:'both',easing:'ease-out'});
  }
}

// Duas fontes de confetes nos cantos. O canvas some ao fechar a partida.
export function celebrate(dialog,color){
  if(dialog.querySelector('.celebration'))return;
  const layer=document.createElement('canvas');
  layer.setAttribute('aria-hidden','true');layer.className='celebration';
  dialog.append(layer);
  const w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio,2);
  layer.width=w*r;layer.height=h*r;
  const c=layer.getContext('2d');c.scale(r,r);
  const tint=getColor(color);
  const palette=['#ffbc1d','#fff099',tint.light,'#ffffff',tint.hex,'#ffd24e'];
  const pieces=Array.from({length:104},(_,i)=>{
    const sign=i%2?1:-1;
    return {sign,x:w/2-sign*Math.min(w*.49,300),y:h*.82,
      vx:sign*(24+Math.random()*Math.min(w*.89,425)),vy:-h*(1.37+Math.random()*.94),
      size:3+Math.random()*5,delay:i%3*.16+Math.random()*.19,
      spin:Math.random()*12+4,color:palette[i%palette.length],star:i%7===0};
  });
  const begin=performance.now();
  function draw(now){
    const elapsed=(now-begin)/1000;
    if(!dialog.open||dialog.dataset.panel!=='win'||elapsed>2.85||matchMedia('(prefers-reduced-motion: reduce)').matches){layer.remove();return;}
    c.clearRect(0,0,w,h);
    for(const bit of pieces){
      const t=elapsed-bit.delay;
      if(t<0)continue;
      const x=bit.x+bit.vx*(1-Math.exp(-1.15*t))+.013*w*Math.sin(t*bit.spin);
      const y=bit.y+bit.vy*t+1.34*h*t*t;
      c.save();c.translate(x,y);c.rotate(bit.sign*t*bit.spin);
      c.globalAlpha=Math.max(0,Math.min(.92,(2.65-elapsed)*2));
      c.fillStyle=bit.color;
      const s=bit.size;
      if(bit.star){
        c.beginPath();
        for(let i=0;i<10;i++){
          const angle=Math.PI*i/5,radius=i%2?s*.55:s*1.35;
          c.lineTo(radius*Math.cos(angle),radius*Math.sin(angle));
        }
        c.closePath();c.strokeStyle='#bf7506';c.stroke();c.fill();
      }else c.fillRect(-s*.45,-s,s,s*(.4+1.65*Math.abs(Math.cos(bit.spin*t))));
      c.restore();
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
