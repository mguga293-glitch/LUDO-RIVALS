// Acervo de prévias do Ludo Rivals. Reprodução isolada da partida.
export const spells={
 freeze:['#9bfaff','scale(1.25) rotate(-9deg)','ice',-54],
 portal:['#d087ff','rotate(320deg) scale(.88)','ring',250],
 boost:['#ffdb29','translateY(-32%) skew(-10deg)','bolt',-18],
 duel:['#ff5142','rotate(-16deg) translateX(13%)','blade',45],
 strike:['#ff9c4c','translateY(15%) rotate(10deg)','blade',-20],
 shield:['#5de7ff','translateY(-9%) scale(1.15)','ring',0],
 fortune:['#ffe35a','rotateY(360deg) rotate(-6deg)','star',160],
 extra:['#9dff6c','translateY(-22%) rotate(12deg)','bolt',40],
 swap:['#90ffff','rotateY(180deg) translateX(-24%)','ring',180],
 mirror:['#efc9ff','rotateY(-360deg) scale(1.1)','ice',90],
 comet:['#ffbd37','translateX(16%) rotate(-19deg)','star',-95],
 reservePawn:['#7aff9a','translateY(-26%) scale(1.08)','star',25],
 armor:['#ffe44d','rotate(6deg) scale(1.13)','ice',15],
 invasion:['#ffa45c','translateX(-19%) skew(9deg)','blade',-60],
 heal:['#7bff83','translateY(-19%) scale(1.07)','plus',0],
 shelter:['#68c2ff','scaleX(1.16) translateY(-6%)','ring',-130],
 investment:['#ffdf5d','translateY(-26%) rotate(-8deg)','coin',88],
 insurance:['#6fffea','rotateY(28deg) translateY(-8%)','ring',-30],
 tax:['#ffc455','translateY(19%) rotate(13deg)','coin',-66],
 dash:['#6cc4ff','translateX(25%) skew(-12deg)','bolt',110],
 reroll:['#ffae41','rotate(-330deg)','star',-170],
 treasure:['#ffe567','scale(1.24) rotate(12deg)','coin',30]
};
export function announceCard(host,card,art){
  const x=.5,y=.5,crest=true;
  const [color,pose,shape,angle]=spells[card.id];
  // Duelo e Sorte abrem uma janela na mesma jogada. Use o espaço do ícone.
  host.querySelector('.cast')?.remove();
  const cast=document.createElement('span'),picture=new Image();
  cast.className='cast';cast.dataset.spell=card.id;cast.style.setProperty('--tint',color);
  cast.style.left=(x<.35?19:x>.65?81:50)+'%';cast.style.top=y<.5?'17%':'83%';
  if(crest){cast.style.left='50%';cast.style.top='45%';}
  picture.src=art(card);picture.alt=card.name;cast.append(picture);host.append(cast);
  const duration=850;
  picture.animate([{transform:'perspective(180px) scale(.25) rotateY(80deg)'},{transform:'none',offset:.28},
    {transform:pose,offset:.63},{transform:'scale(.82)'}],{duration,easing:'ease-in-out'});
  for(let i=0;i<8;i++){
    const chip=document.createElement('i');chip.className='spark-'+shape;cast.append(chip);
    const a=i*Math.PI/4,d=45+(i%2)*9;
    chip.animate([{opacity:0,transform:'scale(.1)'},{opacity:1,offset:.27},
      {opacity:0,transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(${angle}deg) scale(.35)`}],
      {duration:575,delay:135,easing:'ease-out',fill:'both'});
  }
  cast.animate([{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.68},{opacity:0}],{duration,fill:'both'});
}
