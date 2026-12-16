import {currentBoardLayout,geometryFor,hexArtwork,tileRole,squareArtwork,squareInset as boardInset} from './game.js';
import {simpleTycoon,treasureAt} from './challenges.js';
import {defaults} from './cosmetics.js';

const steps=(ctx,pts,close=true)=>{
  ctx.beginPath();
  for(const [i,[x,y]] of pts.entries()) i?ctx.lineTo(x,y):ctx.moveTo(x,y);
  if(close)ctx.closePath();
};
function shape(ctx,pts,fill,stroke,width=1){
  steps(ctx,pts);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}
function rect(ctx,x,y,w,h,r,fill,stroke,width=1){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}
function oval(ctx,x,y,rx,ry,fill,stroke,width=1){
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}
function gradient(ctx,x,y,x2,y2,stops){
  const g=ctx.createLinearGradient(x,y,x2,y2);
  stops.forEach(([pos,color])=>g.addColorStop(pos,color));
  return g;
}
function radial(ctx,x,y,r,lightX,lightY,stops){
  const g=ctx.createRadialGradient(lightX,lightY,0,x,y,r);
  stops.forEach(([pos,color])=>g.addColorStop(pos,color));
  return g;
}
function star(ctx,x,y,r,inner=r*.48,n=5,rot=-Math.PI/2){
  steps(ctx,Array.from({length:2*n},(_,i)=>{
    const a=rot+i*Math.PI/n,t=i%2?inner:r;
    return [x+Math.cos(a)*t,y+Math.sin(a)*t];
  }));
}
const iconPaths={
  pawn(c){oval(c,12,8,3.5,3.5,null,c.strokeStyle,1.9);c.beginPath();c.moveTo(9.5,11);c.quadraticCurveTo(9.8,14.5,6.5,17);c.lineTo(6.1,20);c.lineTo(17.9,20);c.lineTo(17.5,17);c.quadraticCurveTo(14.2,14.5,14.5,11);c.stroke();},
  cards(c){c.save();c.translate(7,4);c.rotate(.22);rect(c,2,0,11,15,2,null,c.strokeStyle,1.9);c.restore();rect(c,4,6,11,14,2,null,c.strokeStyle,1.9);star(c,9.5,13,3,1.2,4);c.fill();},
  book(c){c.beginPath();c.moveTo(12,6);c.quadraticCurveTo(6,2,3,5);c.lineTo(3,18);c.quadraticCurveTo(7,16,12,19);c.quadraticCurveTo(17,16,21,18);c.lineTo(21,5);c.quadraticCurveTo(18,2,12,6);c.lineTo(12,19);c.stroke();},
  trophy(c){drawLine(c,[[7,4],[17,4],[17,10],[15,14],[9,14],[7,10],[7,4],[3,4],[3,9],[7,11]]);drawLine(c,[[17,4],[21,4],[21,9],[17,11]]);drawLine(c,[[12,14],[12,20],[7,20],[17,20]]);},
  gear(c){star(c,12,12,9,7,8,0);c.stroke();oval(c,12,12,3.2,3.2,null,c.strokeStyle,1.9);},
  plus(c){drawLine(c,[[5,12],[19,12]]);drawLine(c,[[12,5],[12,19]]);},
  bolt(c){shape(c,[[13,2],[4.5,13],[10,13],[9,22],[20,9],[13.5,9]],c.fillStyle);},
  star(c){star(c,12,12,9);c.fill();},
  shield(c){shape(c,[[12,3],[19,5.5],[18.8,12.5],[16.5,16.5],[12,20.7],[7.5,16.5],[5.2,12.5],[5,5.5]],null,c.strokeStyle,2);drawLine(c,[[8.5,11.7],[11,14.5],[15.7,9.5]]);},
  duel(c){drawLine(c,[[5,4],[20,19],[18,21],[4,6],[5,4]]);drawLine(c,[[4,19],[19,4],[20,6],[6,21],[4,19]]);drawLine(c,[[3,15],[9,21]]);drawLine(c,[[15,21],[21,15]]);},
  people(c){oval(c,9,7.5,3,3,null,c.strokeStyle,2);oval(c,16.5,8.5,2.3,2.3,null,c.strokeStyle,1.7);c.beginPath();c.moveTo(3,19);c.quadraticCurveTo(3,12,9,12);c.quadraticCurveTo(15,12,15,19);c.closePath();c.stroke();c.beginPath();c.moveTo(15,13.5);c.quadraticCurveTo(21,13.5,21,18);c.lineTo(17,18);c.stroke();},
  chat(c){drawLine(c,[[3,5],[21,5],[21,17],[10,17],[6,21],[6,17],[3,17],[3,5]]);[8,12,16].forEach(x=>oval(c,x,11,1,1,c.fillStyle));},
  dice(c){rect(c,3.5,3.5,17,17,4,null,c.strokeStyle,2);[[8,8],[12,12],[16,16],[16,8],[8,16]].forEach(([x,y])=>oval(c,x,y,1.25,1.25,c.fillStyle));},
  pause(c){rect(c,6,5,4,14,1,c.fillStyle);rect(c,14,5,4,14,1,c.fillStyle);},
  close(c){drawLine(c,[[5,5],[19,19]]);drawLine(c,[[19,5],[5,19]]);},
  arrow(c){drawLine(c,[[5,12],[19,12],[13,6]]);drawLine(c,[[19,12],[13,18]]);},
  check(c){drawLine(c,[[5,12],[10,17],[20,7]]);},
  clock(c){oval(c,12,12,8,8,null,c.strokeStyle,2);drawLine(c,[[12,6],[12,12],[16,14]]);}
};
function drawLine(ctx,pts){steps(ctx,pts,false);ctx.stroke();}
const illustratedIcons = {
  home:'home', shop:'shop', pawn:'pawn', cards:'cards', book:'book', trophy:'trophy', coin:'coin',
  gear:'gear', chat:'chat', duel:'duel', bolt:'bolt', heart:'heart', crown:'crown', people:'people',
  pause:'pause', check:'check', flag:'flag', clock:'clock', music:'music', sound:'sound',
  dice:'dice', star:'star', shield:'ranked', ranked:'ranked', plus:'plus', arrow:'arrow', close:'close'
};

export function icons(root=document){
  root.querySelectorAll('[data-icon]:not([data-painted])').forEach(el=>{
    const asset=Object.hasOwn(illustratedIcons,el.dataset.icon)?illustratedIcons[el.dataset.icon]:null;
    if(asset && !el.closest('.player-score')){
      const img=document.createElement('img');
      img.src='./assets/icons/'+asset+(asset==='heart'?'.svg':'.webp');
      img.alt='';
      el.dataset.painted='true';
      el.append(img);
      return;
    }
    const canvas=document.createElement('canvas');
    canvas.width=48;canvas.height=48;
    canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');
    if(el.dataset.icon.startsWith('tile-')){
      boardGlyph(ctx,24,24,19,el.dataset.icon.slice(5),boardColor('blue'),0);
    }else{
      ctx.scale(2,2);
      ctx.strokeStyle=ctx.fillStyle=getComputedStyle(el).color;
      ctx.lineWidth=2;ctx.lineCap='round';ctx.lineJoin='round';
      (iconPaths[el.dataset.icon]||iconPaths.star)(ctx);
    }
    el.dataset.painted='true';
    el.append(canvas);
  });
}

const boardColors={
  blue:{light:'#1ad5ff',hex:'#0088f7',dark:'#034bc4',ink:'#08286c'},
  red:{light:'#ff7076',hex:'#ff293d',dark:'#d40620',ink:'#67101f'},
  green:{light:'#81f541',hex:'#36d718',dark:'#14a12a',ink:'#135b29'},
  yellow:{light:'#fff26b',hex:'#ffcf04',dark:'#ef9700',ink:'#7a4510'},
  purple:{light:'#d5a6ff',hex:'#9d55ef',dark:'#6c22c1',ink:'#421670'},
  orange:{light:'#ffb060',hex:'#ff7627',dark:'#d94216',ink:'#772810'}
};
const boardColor=id=>boardColors[id];
const ivoryTile={light:'#fffdf3',hex:'#fff1d5',dark:'#e6bd87',ink:'#633f2d'};
const specialColors={card:boardColor('yellow'),event:boardColor('green'),duel:boardColor('red'),safe:boardColor('blue')};
function boardStar(ctx,x,y,r,fill,stroke){
  star(ctx,x,y,r);
  ctx.fillStyle=fill;ctx.fill();
  ctx.strokeStyle=stroke;ctx.lineWidth=.09;ctx.stroke();
}

function boardGlyph(ctx,x,y,r,mark,tone,rotation){
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(r,r);
  ctx.lineJoin='round';
  const gold=gradient(ctx,-.25,-.8,.3,.8,[[0,'#fffec8'],[.42,'#ffdf42'],[1,'#f2a10b']]);
  if(mark==='start'){
    ctx.rotate(rotation);
    shape(ctx,[[-.44,-.73],[.72,0],[-.44,.73]],gradient(ctx,-.5,-.7,.6,.5,[[0,tone.light],[.68,tone.hex],[1,tone.dark]]),tone.ink,.105);
    shape(ctx,[[-.34,-.53],[.43,-.09],[-.34,-.45]],'#ffffff70');
  }else if(mark==='safe-star'){
    boardStar(ctx,0,0,.83,'#e3b45a','#855629');
  }else if(mark==='card'){
    boardStar(ctx,0,.05,.98,'#9c4c1390','#8f4b13');
    boardStar(ctx,0,-.04,.94,gold,'#8f4b13');
    boardStar(ctx,-.02,-.08,.68,'#fff6a3','#fff5c8');
  }else if(mark==='event'||mark==='speed'){
    const bolt=[[.05,-.99],[.76,-.93],[.23,-.24],[.63,-.28],[-.56,.98],[-.24,.13],[-.66,.19]];
    shape(ctx,bolt.map(([x,y])=>[x,y+.075]),'#60401590');
    shape(ctx,bolt,gold,'#724011',.13);
    shape(ctx,[[.1,-.89],[.41,-.86],[-.4,.01],[-.49,.05]],'#fff8b6');
  }else if(mark==='safe'||mark==='shield'){
    shape(ctx,[[-.92,-.57],[-.52,-.62],[0,-.93],[.52,-.62],[.92,-.57],[.76,.2],[.47,.61],[0,.94],[-.47,.61],[-.76,.2]],gold,'#553517',.12);
    shape(ctx,[[-.71,-.44],[-.37,-.49],[0,-.72],[.37,-.49],[.71,-.44],[.58,.18],[.32,.5],[0,.75],[-.32,.5],[-.58,.18]],'#167fe2','#285477',.08);
    boardStar(ctx,0,.01,.46,'#fff5a0','#a75c16');
  }else if(mark==='duel'){
    for(const angle of [-.72,.72]){
      ctx.save();ctx.rotate(angle);
      shape(ctx,[[-.24,.39],[-.22,-.69],[0,-1.04],[.22,-.69],[.23,.39]],
        gradient(ctx,-.25,-.14,.25,-.11,[[0,'#fff'],[.44,'#d9e7ee'],[.54,'#9baabc'],[1,'#dde7ef']]),'#563f44',.095);
      rect(ctx,-.1,.3,.2,.57,.075,'#ad4d19','#50301b',.075);
      rect(ctx,-.36,.25,.72,.19,.06,gold,'#805021',.08);
      oval(ctx,0,.89,.16,.12,gold,'#7e4c1d',.08);
      ctx.restore();
    }
  }
  ctx.restore();
}

function boardTile(ctx,x,y,size,tone,mark=null,rotation=0){
  const role=mark==='speed'?'event':mark==='shield'?'safe':mark;
  const color=mark==='start'?ivoryTile:tone??specialColors[role]??ivoryTile;
  const left=x-size/2,top=y-size/2,r=size*.125;
  const shadow=color===ivoryTile?'#957252':color.ink;
  rect(ctx,left,top+size*.03,size,size,r,shadow,'#332238',size*.04);
  rect(ctx,left+size*.022,top+size*.008,size*.956,size*.922,r,
    gradient(ctx,x-size*.24,top,x+size*.3,top+size,[[0,color.light],[.2,color.hex],[.8,color.hex],[1,color.dark]]),shadow,size*.036);
  rect(ctx,left+size*.065,top+size*.047,size*.87,size*.82,r*.74,null,
    gradient(ctx,left,top,x+size*.28,y+size*.42,[[0,'#ffffffb8'],[.5,'#ffffff28'],[1,'#26122118']]),size*.028);
  if(mark)boardGlyph(ctx,x,y-size*.02,size*.343,mark,tone,rotation);
}

function boardMedallion(ctx,x,y,r){
  ctx.save();ctx.translate(x,y);ctx.scale(r,r);
  oval(ctx,.025,.105,1,1,'#2e163977');
  const gold=gradient(ctx,-.7,-.85,.65,.89,[[0,'#fff9a5'],[.14,'#ffde22'],[.52,'#ffcc06'],[.87,'#f7a711'],[1,'#e4770e']]);
  oval(ctx,0,0,1,1,gold,'#6c2b17',.055);
  oval(ctx,0,-.024,.935,.935,null,'#fff6a8',.027);
  oval(ctx,0,0,.793,.793,radial(ctx,0,0,.8,-.25,-.38,[[0,'#ff6681'],[.43,'#ee193b'],[1,'#94102a']]),'#a55016',.058);
  oval(ctx,0,0,.733,.733,null,'#ff8b8866',.022);
  const cup=gradient(ctx,-.46,-.2,.48,.4,[[0,'#f3900b'],[.22,'#ffdf39'],[.38,'#fff9a4'],[.6,'#ffc417'],[1,'#e98b0a']]);
  for(const side of [-1,1]){
    oval(ctx,side*.39,-.14,.17,.205,null,'#7e3e17',.115);
    oval(ctx,side*.39,-.14,.17,.205,null,cup,.072);
  }
  rect(ctx,-.084,.088,.168,.39,.06,cup,'#854016',.04);
  oval(ctx,0,.5,.304,.095,cup,'#854016',.04);
  ctx.beginPath();
  ctx.moveTo(-.373,-.39);
  ctx.bezierCurveTo(-.358,.04,-.203,.235,0,.235);
  ctx.bezierCurveTo(.203,.235,.358,.04,.373,-.39);
  ctx.closePath();
  ctx.fillStyle=cup;ctx.fill();ctx.strokeStyle='#8c3c15';ctx.lineWidth=.045;ctx.stroke();
  rect(ctx,-.4,-.437,.8,.112,.055,cup,'#9b4a13',.038);
  oval(ctx,-.115,-.222,.075,.115,'#fffbc57f');
  ctx.restore();
}

function squareBoard(ctx,game,b){
  const size=750, mid=size/2, margin=size*boardInset, tile=(size-2*margin)/15, baseSize=6*tile;
  const ids=Object.keys(b.colorSockets);
  const inset=margin+6*tile, far=size-inset;
  const gold=(x,y,w)=>gradient(ctx,x,y,x+w*.20,y+w,[
    [0,'#fffdd0'],[.15,'#ffeb5f'],[.37,'#ffbf03'],[.69,'#ffec5f'],[.88,'#ffd12c'],[1,'#eb8401']
  ]);
  const purple=gradient(ctx,15,4,246,746,[
    [0,'#7930ca'],[.025,'#a867ff'],[.075,'#7021d4'],[.43,'#6f18c6'],[.78,'#4e0b8e'],[.98,'#6222b1'],[1,'#3c0b71']
  ]);
  rect(ctx,1.5,1.5,747,747,74,purple,'#310c57',3);
  ctx.save();
  ctx.clip();
  const frameGleam=gradient(ctx,4,68,53,23,[[0,'#fff1ff00'],[.51,'#ffe5ffae'],[1,'#fff1ff00']]);
  shape(ctx,[[6,63],[67,6],[91,7],[12,84]],frameGleam);
  shape(ctx,[[675,7],[691,7],[746,69],[745,83]],gradient(ctx,685,10,742,76,[
    [0,'#ffffff00'],[.48,'#f4c8ffb0'],[1,'#ffffff00']
  ]));
  ctx.restore();
  rect(ctx,8,8,734,734,67,null,'#dab2ff87',2.3);
  rect(ctx,13,13,724,724,63,null,'#2d064490',3.1);
  rect(ctx,21,23,708,704,55,gold(20,23,710),'#54236c',3.2);
  rect(ctx,17,19,716,706,79,gradient(ctx,0,17,250,733,[
    [0,'#fff9e3'],[.14,'#ffe6bd'],[.55,'#e6a864'],[.93,'#ffe8c8'],[1,'#f4c383']
  ]),'#a56c3d',2.7);
  rect(ctx,20,22,710,700,77,null,'#fff9e6',2.6);
  rect(ctx,margin-2,margin-2,size-2*margin+4,size-2*margin+4,29,'#2f124c');

  for(const [socket,id] of ids.entries()){
    const tone=boardColor(id);
    const pockets=b.bases[socket].map(([x,y])=>[size*x,size*y]);
    const bx=(pockets[0][0]+pockets[3][0])/2, by=(pockets[0][1]+pockets[3][1])/2;
    const x=bx-baseSize/2,y=by-baseSize/2;
    const surface=gradient(ctx,x,y,x+baseSize*.65,y+baseSize,[
      [0,tone.light],[.18,tone.hex],[.54,tone.hex],[.90,tone.dark],[1,tone.ink]
    ]);
    rect(ctx,x,y+4,baseSize,baseSize-3,47,tone.ink,'#2c132e',3);
    rect(ctx,x+1,y+1,baseSize-2,baseSize-6,45,surface,'#2c132e',2.9);
    rect(ctx,x+5,y+4,baseSize-10,baseSize-15,42,null,'#ffffff83',1.65);
    rect(ctx,x+8,y+8,baseSize-16,baseSize-20,40,null,tone.light,1.1);
    ctx.save();
    ctx.translate(x+41,y+24);
    ctx.rotate(-.52);
    oval(ctx,0,0,19,6.6,'#fffff0bb');
    ctx.restore();
    oval(ctx,x+20,y+45,4.5,4.5,'#fffff0bb');

    const ring=baseSize-66, rx=bx-ring/2, ry=by-ring/2;
    rect(ctx,rx,ry+6,ring,ring,42,'#29122a6b');
    rect(ctx,rx,ry+3,ring,ring,40,'#c46602','#5f300c',2.8);
    rect(ctx,rx+.5,ry,ring-1,ring,39,gold(rx,ry,ring),'#79400c',2.4);
    ctx.save();
    ctx.clip();
    shape(ctx,[[rx+2,ry+65],[rx+68,ry],[rx+90,ry],[rx+2,ry+86]],'#fffcc8a0');
    shape(ctx,[[rx+ring-84,ry+ring],[rx+ring,ry+ring-86],[rx+ring,ry+ring-67],
      [rx+ring-67,ry+ring]],'#fff8a89a');
    ctx.restore();
    rect(ctx,rx+4,ry+3,ring-8,ring-8,36,null,'#fffbbb',2);
    rect(ctx,rx+15,ry+15,ring-30,ring-30,28,'#78420e','#9b4800',2);
    const tray=gradient(ctx,rx+28,ry+18,rx+ring*.48,ry+ring,[
      [0,tone.dark],[.26,tone.hex],[.56,tone.hex],[1,tone.dark]
    ]);
    rect(ctx,rx+19,ry+19,ring-38,ring-38,24,tray,tone.ink,2.1);
    rect(ctx,rx+21,ry+21,ring-42,ring-42,22,null,tone.light,1.4);
    for(const [px,py] of pockets){
      const well=gradient(ctx,px,py-32,px+19,py+35,[
        [0,tone.ink],[.22,tone.dark],[.83,tone.dark],[1,tone.hex]
      ]);
      rect(ctx,px-33,py-31,66,65,14,tone.light);
      rect(ctx,px-32,py-32,64,64,14,well,tone.ink,1.25);
      rect(ctx,px-31,py-31,62,62,13,null,'#ffffff28',1.1);
    }
  }

  for(const [index,[x,y]] of b.route.entries()){
    const role=tileRole(game,index);
    const tone=role==='start'?boardColor(ids[b.start.indexOf(index)]):null;
    boardTile(ctx,x*size,y*size,tile,tone,role==='start'?null:role);
  }

  const centerEdges=[
    [[inset,inset],[far,inset]],[[far,inset],[far,far]],
    [[far,far],[inset,far]],[[inset,far],[inset,inset]]
  ];
  for(const [socket,id] of ids.entries()){
    const tone=boardColor(id);
    const lane=b.lanes[socket];
    const [ox,oy]=lane[0], [nx,ny]=lane[1];
    const heading=Math.atan2(ny-oy,nx-ox);
    const [tx,ty]=lane.at(-1);
    const side=Math.abs(tx-.5)>Math.abs(ty-.5)?(tx>.5?1:3):(ty>.5?2:0);
    const [a,z]=centerEdges[side];
    const ax=(a[0]+z[0])/2, ay=(a[1]+z[1])/2;
    const enamel=gradient(ctx,ax,ay,mid,mid,[[0,tone.light],[.13,tone.hex],[.81,tone.hex],[1,tone.dark]]);
    shape(ctx,[a,z,[mid,mid]],enamel,tone.ink,2.1);
    shape(ctx,[a,z],null,'#ffffff75',1.65);
    for(const [index,[x,y]] of lane.slice(0,-1).entries()){
      boardTile(ctx,x*size,y*size,tile,tone,index===0?'start':null,heading);
    }
  }
  boardMedallion(ctx,mid,mid,51);

  for(const [x,y] of [[mid,18],[732,mid],[mid,732],[18,mid]]){
    const outline=[[x-2,y-20],[x+2,y-20],[x+22,y],[x+2,y+20],[x-2,y+20],[x-22,y]];
    shape(ctx,outline.map(([u,v])=>[u,v+3]),'#a6601e','#61320a',1.9);
    shape(ctx,outline,gold(x-21,y-20,42),'#80480b',1.9);
    shape(ctx,[[x,y-15],[x+15,y],[x,y+15],[x-15,y]],'#ffbc00','#fff79a',1.8);
    shape(ctx,[[x,y-11],[x+11,y],[x,y+11],[x-11,y]],'#1eaaff','#164680',1.6);
    shape(ctx,[[x,y-10],[x,y],[x-10,y]],'#bffcff');
    shape(ctx,[[x+10,y],[x,y],[x,y+10]],'#075bc6');
  }
}

function hexBoard(ctx,game,b){
  const size=750,center=size/2,xy=coords=>coords.map(v=>v*size);
  const vertices=b.vertices.map(xy);
  const frame=b.outline?.map(xy)??vertices;
  const perimeter=(scale,offsetY=0,points=vertices)=>points.map(([x,y])=>[
    center+(x-center)*scale,center+(y-center)*scale+offsetY
  ]);
  const between=(a,b,ratio=.5)=>[a[0]+(b[0]-a[0])*ratio,a[1]+(b[1]-a[1])*ratio];
  const purple=gradient(ctx,140,46,590,710,[[0,'#e5a8ff'],[.12,'#a658fb'],[.44,'#7b26da'],[.74,'#5415b9'],[1,'#7824d5']]);
  const purpleEdge=gradient(ctx,170,54,495,716,[[0,'#ffddff'],[.26,'#b96bfe'],[.58,'#9f48ea'],[1,'#390978']]);
  const gold=gradient(ctx,200,45,550,708,[[0,'#fff89a'],[.21,'#ffd324'],[.55,'#fff389'],[.77,'#e89b09'],[1,'#ffcb20']]);
  const paper=gradient(ctx,290,50,485,690,[[0,'#fff8e7'],[.51,'#ffe4b6'],[1,'#e5a151']]);
  const floor=radial(ctx,center,center,408,270,241,[[0,'#513ba9'],[.57,'#382879'],[1,'#20173d']]);

  function roundedPolygon(points,radius,fill,stroke,width){
    const toward=(from,to)=>{
      const ratio=radius/Math.hypot(to[0]-from[0],to[1]-from[1]);
      return between(from,to,Math.min(.48,ratio));
    };
    ctx.beginPath();
    for(const [i,corner] of points.entries()){
      const before=toward(corner,points[(i+points.length-1)%points.length]);
      if(i===0)ctx.moveTo(...before);else ctx.lineTo(...before);
      ctx.quadraticCurveTo(...corner,...toward(corner,points[(i+1)%points.length]));
    }
    ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
  const roundedHex=(scale,radius,fill,stroke,width,offsetY=0)=>roundedPolygon(perimeter(scale,offsetY,frame),radius,fill,stroke,width);
  roundedHex(.988,20,'#25105299',null,0,5);
  roundedHex(.996,19,purple,'#280858',5);
  roundedHex(.978,16,null,purpleEdge,4);
  roundedHex(.952,16,gold,'#482181',2.5);
  roundedHex(.937,13,paper,'#c36f27',2);
  roundedHex(.914,10,floor,'#35214c',3);
  roundedHex(.902,9,null,'#9f70d38a',1.6);

  const ordered=Object.keys(b.colorSockets);
  const panelOuter=perimeter(.817),panelInner=perimeter(.239);
  for(const [i,id] of ordered.entries()){
    const color=boardColor(id),next=(i+1)%ordered.length;
    const bounds=[
      between(panelOuter[i],panelOuter[next],.088),between(panelOuter[next],panelOuter[i],.088),
      between(panelInner[next],panelInner[i],.24),between(panelInner[i],panelInner[next],.24)
    ];
    const [px,py]=between(bounds[0],bounds[1]);
    roundedPolygon(bounds,19,gradient(ctx,px,py,center,center,[[0,color.hex],[.57,color.dark],[1,color.ink]]),color.ink,3);
    roundedPolygon(bounds,19,null,'#ffffef30',1.2);
  }
  for(const [i,id] of ordered.entries()){
    const color=boardColor(id);
    const slots=b.bases[i].map(xy);
    const [x,y]=between(slots[0],slots[3]);
    const surface=gradient(ctx,x-51,y-53,x+48,y+53,[[0,color.light],[.38,color.hex],[.74,color.hex],[1,color.dark]]);
    const rim=gradient(ctx,x-39,y-40,x+35,y+45,[[0,'#fff7a7'],[.28,'#ffde1e'],[.53,'#ffed50'],[.77,'#f69703'],[1,'#ffce1d']]);
    const basin=gradient(ctx,x,y-41,x,y+45,[[0,color.dark],[.42,color.hex],[1,color.dark]]);
    rect(ctx,x-55,y-51,110,110,26,'#191033ad');
    rect(ctx,x-54,y-55,108,108,26,surface,color.ink,4);
    rect(ctx,x-50,y-51,100,100,23,null,'#fffdf35d',2);
    rect(ctx,x-45,y-43,90,88,20,'#54231a66');
    rect(ctx,x-45,y-46,90,90,20,rim,'#71401d',2.7);
    rect(ctx,x-41,y-42,82,82,17,null,'#fff4a0c4',1.5);
    rect(ctx,x-39,y-40,78,78,15,basin,color.ink,2.3);
    for(const [px,py] of slots){
      const recess=gradient(ctx,px,py-17,px,py+17,[[0,color.ink],[1,color.dark]]);
      rect(ctx,px-16,py-16,32,32,8,recess,color.light,1.2);
      rect(ctx,px-14.6,py-14.9,29.2,28.8,7,null,'#190d333a',1);
    }
    ctx.save();
    ctx.translate(x-36,y-45);
    ctx.rotate(-Math.PI/5);
    oval(ctx,0,0,9,3,'#fffdecdb');
    oval(ctx,-10,4,2.7,2.2,'#fffdecbd');
    ctx.restore();
    for(const [px,py] of b.lanes[i].slice(0,-1).map(xy))boardTile(ctx,px,py,35,color);
  }
  for(const [i,p] of b.route.entries()){
    const [x,y]=xy(p),socket=b.start.indexOf(i);
    const mark=tileRole(game,i);
    const tone=socket>=0?boardColor(ordered[socket]):null;
    boardTile(ctx,x,y,b.outline?24:34,tone,mark,Math.atan2(center-y,center-x));
  }

  const hub=perimeter(.191);
  shape(ctx,hub,'#272047','#211537',4);
  for(const [i,id] of ordered.entries()){
    const color=boardColor(id);
    const outer=hub[i];
    const from=between(hub[(i+5)%6],outer),to=between(outer,hub[(i+1)%6]);
    const face=gradient(ctx,outer[0],outer[1],center,center,[[0,color.light],[.34,color.hex],[1,color.dark]]);
    shape(ctx,[[center,center],from,outer,to],face,color.ink,2);
  }
  boardMedallion(ctx,center,center,44);

  const jewelFrame=perimeter(.977,0,frame);
  if(b.outline){
    for(const [i,[x,y]] of jewelFrame.entries()){
      if(i%2===0)continue;
      shape(ctx,[[x,y-8],[x+8,y],[x,y+8],[x-8,y]],'#54dbff','#f8cf37',2.2);
    }
    return;
  }
  for(const [i,corner] of jewelFrame.entries()){
    const [x,y]=between(corner,jewelFrame[(i+1)%6]);
    const diamond=(r,fill,edge)=>shape(ctx,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]],fill,edge,2);
    diamond(13.5,gradient(ctx,x,y-12,x,y+13,[[0,'#fff1a0'],[.39,'#ffe32f'],[1,'#d5750a']]),'#8a461d');
    diamond(8,gradient(ctx,x-5,y-7,x+6,y+7,[[0,'#e2ffff'],[.26,'#59dfff'],[.73,'#0485fb'],[1,'#1a4dab']]),'#0667ac');
    shape(ctx,[[x-7,y],[x,y-7],[x+2,y-2],[x,y+2]],'#baf5ff9e');
  }
}

// A moldura, as bases e o medalhão vêm diretamente da ilustração original.
// No tradicional, as nove regiões encaixam nos quatro braços de casas quadradas.
function boardBody(ctx,game,image){
  const {width,height}=ctx.canvas;
  if(game.board==='hex'){
    ctx.drawImage(image,0,0,width,height);
    return;
  }
  const {center,edge,size}=squareArtwork;
  const sx=[0,504,750,size],sy=[0,499,736,size];
  const xs=[0,center[0]-1.5*edge,center[0]+1.5*edge,size];
  const ys=[0,center[1]-1.5*edge,center[1]+1.5*edge,size];
  ctx.save();
  ctx.scale(width/size,height/size);
  rect(ctx,0,0,size,size,114);ctx.clip();
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    ctx.drawImage(image,sx[i],sy[j],sx[i+1]-sx[i],sy[j+1]-sy[j],
      xs[i],ys[j],xs[i+1]-xs[i],ys[j+1]-ys[j]);
  }
  // A taça permanece circular mesmo com as proporções da grade corrigidas.
  ctx.beginPath();ctx.arc(...center,87,0,Math.PI*2);ctx.clip();
  ctx.drawImage(image,center[0]-626,center[1]-618);
  ctx.restore();
}

// A luz atravessa o aro dourado e a face superior das pedras.
function gleam(ctx,x,y,r){
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(r,r);
  ctx.fillStyle=radial(ctx,0,0,1,0,0,[[0,'#ffffffcc'],[.26,'#ffeeb17a'],[1,'#ffe99e00']]);
  ctx.fillRect(-1,-1,2,2);
  star(ctx,0,0,.7,.14,4);ctx.fillStyle='#ffffffdd';ctx.fill();
  ctx.restore();
}
function finishFrame(ctx,game,image){
  const {size,center,edge}=squareArtwork;
  ctx.save();
  ctx.scale(ctx.canvas.width/size,ctx.canvas.height/size);
  if(game.board==='hex'){
    for(const [x,y] of [[627,36],[1118,292],[1141,903],[627,1204],[113,903],[136,292]]){
      gleam(ctx,x-12,y-10,12);
    }
    ctx.restore();
    return;
  }
  const [cx,cy]=center;
  const inset=cx-7.5*edge-3;
  // Recompõe as faixas sob as pedras. A interpolação entre as duas
  // extremidades de cada faixa preserva a gradação de luz da pintura.
  const k=ctx.canvas.width/size;
  const strip=document.createElement('canvas');
  strip.width=2;strip.height=inset;
  const c=strip.getContext('2d');
  for(let i=0;i<4;i++){
    ctx.save();
    ctx.translate(cx,cy);
    ctx.rotate(i*Math.PI/2);
    ctx.translate(-cx,-cy);
    c.save();
    c.translate(1,inset/2);
    c.rotate(-i*Math.PI/2);
    for(const side of [-1,1]){
      const vertical=i%2===1;
      const a=(side+1)/2;
      const w=vertical?inset:1,h=vertical?1:inset;
      const x=vertical?(i===1?size-inset:0):cx+side*56;
      const y=vertical?cy+side*56:(i===2?size-inset:0);
      c.drawImage(ctx.canvas,x*k,y*k,w*k,h*k,vertical?-w/2:a-1,vertical?a-1:-h/2,w,h);
    }
    c.restore();
    ctx.imageSmoothingQuality='low';
    ctx.drawImage(strip,cx-56,0,112,inset);
    ctx.restore();
  }
  // Cada joia fica inteiramente dentro da moldura, sem invadir a pista.
  const half=inset/2;
  for(const [x,y] of [[cx,half],[size-half,cy],[cx,size-half],[half,cy]]){
    ctx.save();
    ctx.translate(x,y);
    if(x!==cx)ctx.rotate(Math.PI/2);
    ctx.scale(.71,.71);
    steps(ctx,[[-40,0],[-3,-31],[3,-31],[40,0],[3,32],[-3,32]]);
    ctx.lineJoin='round';ctx.lineWidth=2.5;ctx.strokeStyle='#753010';
    ctx.shadowColor='#320c4599';ctx.shadowBlur=3;ctx.shadowOffsetY=1.5;ctx.stroke();
    ctx.shadowColor='transparent';ctx.clip();
    ctx.drawImage(image,585,1180,84,68,-42,-34,84,68);
    ctx.restore();
    gleam(ctx,x-9,y-8,10);
  }
  ctx.restore();
}

// As casas compartilham a escala, a orientação de cada braço e o contorno da arte Turbo.
const modeEmblems={king:'crown.webp',tycoon:'coin.webp',survival:'heart.svg'};
const emblemImages=new Map();
function emblemFor(mode){
  if(!modeEmblems[mode])return null;
  if(!emblemImages.has(mode)){
    const icon=new Image();
    icon.src='./assets/icons/'+modeEmblems[mode];
    emblemImages.set(mode,icon);
  }
  return emblemImages.get(mode);
}
const freeTone={
  king:{ink:'#34095b',dark:'#5710ab',hex:'#9439fc',light:'#edbaff'},
  tycoon:{ink:'#03383b',dark:'#007773',hex:'#00c9ae',light:'#aeffeb'},
  survival:{ink:'#2d0844',dark:'#550468',hex:'#9c229c',light:'#ee8cf0'}
};
// Cada braço é uma grade de 6 × 3. A mesma escala vale para todas as casas,
// e o centro usado para pintar cada uma é o mesmo que posiciona o peão.
function tileAngle(game,index){
  if(game.board!=='hex')return 0;
  const arm=Math.floor(index/13)+Number(index%13>=5);
  return hexArtwork.angles[arm%6];
}
function inSquare(ctx,game,point,angle,background,symbol){
  const art=game.board==='hex'?hexArtwork:squareArtwork;
  const scale=art.edge*ctx.canvas.width/art.size/100;
  ctx.save();
  ctx.translate(point[0]*ctx.canvas.width,point[1]*ctx.canvas.height);
  ctx.scale(scale,scale);
  ctx.save();
  ctx.rotate(angle-Math.round(angle/(Math.PI/2))*Math.PI/2);
  background();
  ctx.restore();
  if(symbol)symbol();
  ctx.restore();
}
function atCell(ctx,game,board,index,background,symbol){
  inSquare(ctx,game,board.route[index],tileAngle(game,index),background,symbol);
}
function drawEmblem(ctx,image,size){
  ctx.save();
  ctx.shadowBlur=size*.035;
  ctx.shadowOffsetY=size*.038;
  ctx.shadowColor='#330925a0';
  const scale=size/Math.max(image.naturalWidth,image.naturalHeight);
  const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
  ctx.drawImage(image,-w/2,-h/2,w,h);
  ctx.restore();
}
// Miniaturas no mesmo espaço de 100 unidades usado pelas casas do Turbo.
function estateArt(ctx,n){
  const ink='#461836',glass='#124284',gold='#ffbf19';
  const gloss=(a,b,c)=>gradient(ctx,0,-32,0,31,[[0,a],[.5,b],[1,c]]);
  const wall=gloss('#fff9ec','#ffefb9','#e69849');
  const metal=gloss('#fff6a3','#ffd026','#e8760c');
  const roof=gloss('#ff9480','#eb2b39','#942254');
  ctx.save();
  ctx.lineJoin='round';
  oval(ctx,0,31,36,7,'#3d0e3559');
  if(n<0){
    // Baú com fecho dourado.
    rect(ctx,-36,-26,72,54,13,gloss('#ffb552','#cd5314','#77243c'),ink,6);
    rect(ctx,-36,-1,72,31,6,'#be4c16',ink,5);
    for(const x of [-28,17])rect(ctx,x,-25,11,54,3,metal,'#602127',3);
    rect(ctx,-38,-7,76,11,3,metal,ink,4);
    rect(ctx,-10,-5,20,20,5,'#fff276',ink,4);
    oval(ctx,0,4,4,5,ink);
    rect(ctx,-14,-20,28,5,2,'#ffd476');
  }else if(n===1){
    rect(ctx,-26,-7,52,39,5,wall,ink,5);
    rect(ctx,-8,6,16,25,3,glass,ink,4);
    rect(ctx,14,-29,11,22,2,metal,ink,4);
    shape(ctx,[[-38,-5],[0,-37],[38,-5],[31,3],[0,-20],[-31,3]],roof,ink,5);
    shape(ctx,[[-28,-9],[0,-32],[17,-17],[0,-26]],'#fff4ba');
  }else if(n===2){
    rect(ctx,-27,-30,54,62,4,wall,ink,5);
    rect(ctx,-33,-37,66,13,4,roof,ink,5);
    for(const x of [-18,-5,8])for(const y of [-18,-2])rect(ctx,x,y,10,11,2,glass,ink,2);
    rect(ctx,-9,15,18,16,2,'#2158a4',ink,3);
    rect(ctx,-34,10,68,7,3,metal,ink,3);
  }else{
    const cap=gloss('#92efff','#3350d2','#4b208e');
    rect(ctx,-16,-14,32,45,2,metal,ink,4);
    for(const x of [-26,26,0]){
      const y=x?-7:-20;
      rect(ctx,x-10,y,20,32-y,2,wall,ink,4);
      shape(ctx,[[x-14,y],[x,y-21],[x+14,y]],cap,ink,4);
      oval(ctx,x,y-21,4,4,gold,ink,2);
      rect(ctx,x-3,y+7,6,11,2,glass);
    }
    rect(ctx,-8,12,16,20,6,glass,ink,3);
    rect(ctx,-37,27,74,7,3,metal,ink,3);
  }
  ctx.restore();
}
export function paintEstate(canvas,n){
  const ctx=canvas.getContext('2d');
  ctx.save();ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.translate(canvas.width/2,canvas.height/2);
  ctx.scale(canvas.width/90,canvas.height/90);
  estateArt(ctx,n);
  ctx.restore();
}
function modeArtwork(ctx,game,emblem){
  const board=geometryFor(game);
  const tone=freeTone[game.mode];
  const available=emblem?.naturalWidth>0;
  const modern=simpleTycoon(game);
  if(modern)for(const index of board.route.keys()){
    if(treasureAt(game,index))atCell(ctx,game,board,index,()=>tileFace(ctx,ivoryTile),()=>estateArt(ctx,-1));
  }
  for(const [key,id] of Object.entries(game.plots)){
    const player=game.players.find(p=>p.id===id);
    atCell(ctx,game,board,Number(key),()=>{
      const ownerTone=player?.color==='purple'
        ?{ink:'#510461',dark:'#9700b7',hex:'#d400ed',light:'#ffaafa'}
        :player&&boardColor(player.color);
      const featured=game.supreme===Number(key);
      tileFace(ctx,ownerTone||tone,null,game.offer===Number(key)||featured||game.auction?.tile===Number(key));
      if(player?.armored===Number(key)){
        shape(ctx,[[-18,26],[0,21],[18,26],[14,39],[0,48],[-14,39]],'#34ceff','#27154e',4);
        shape(ctx,[[-7,33],[0,29],[7,33],[0,41]],'#fffbdc',null);
      }else if(player&&game.buildings?.[key]&&!modern){
        const n=game.buildings[key];
        for(let i=0;i<n;i++)oval(ctx,18*(i-(n-1)/2),38,7,7,'#ffe453','#502800',3);
      }else if(player&&!game.buildings?.[key])shape(ctx,[[-14,44],[0,33],[14,44]],'#fffbdc',ownerTone.ink,2);
    },()=>{
      if(modern&&player&&game.buildings?.[key]){
        estateArt(ctx,game.buildings[key]);
      }else if(game.supreme===Number(key)){
        boardStar(ctx,0,0,48,'#fff7a6','#ae5500');
        if(available)drawEmblem(ctx,emblem,65);
      }else if(available)drawEmblem(ctx,emblem,player?66:77);
      else boardStar(ctx,0,0,32,'#fff381','#653c00');
    });
  }
  if(!available)return;
  // Encaixa o emblema do modo dentro do aro dourado.
  const hex=game.board==='hex',scale=ctx.canvas.width/1254;
  ctx.save();
  ctx.scale(scale,scale);
  ctx.translate(hex?628:627,hex?621:627);
  const r=hex?87:65;
  oval(ctx,0,0,r,r,radial(ctx,0,0,r,-r*.18,-r*.27,[[0,tone.light],[.38,tone.hex],[.81,tone.dark],[1,tone.ink]]),'#621609',3);
  oval(ctx,0,0,r-2,r-2,null,'#ffd56877',2);
  drawEmblem(ctx,emblem,1.63*r);
  ctx.restore();
}

// O fundo acompanha a pista. O miolo fica reto e usa a mesma escala nos
// dois eixos, inclusive nas quatro diagonais da estrela.
const swatches={
  square:{
    cream:[245,538,64],blue:[627,317,69],green:[627,917,69],
    red:[936,617,69],yellow:[320,618,70]
  },
  hex:{
    cream:[211,555,58],blue:[211,625,62],orange:[978,625,62],
    green:[451,321,60,-31],yellow:[806,322,60,31],red:[807,924,60,-31],purple:[449,922,60,31]
  }
};
const faceTone={...boardColors,cream:ivoryTile};
// A face ocupa 97% de cada passo, deixando uma junta uniforme. O reflexo
// e a sombra são contínuos nas faixas coloridas e nas casas de conquista.
function tileFace(ctx,tone,paint,offered=false){
  const plain=tone===ivoryTile;
  const depth=plain?'#e9bb8d':tone.dark;
  const shade=gradient(ctx,0,-49,0,49,[
    [0,'#fffceb'],[.065,plain?'#fff6e6':tone.light],[.19,tone.hex],
    [.73,tone.hex],[.91,depth],[1,plain?'#b67854':tone.ink]
  ]);
  rect(ctx,-48.5,-48.5,97,97,12.5,shade);
  ctx.save();
  rect(ctx,-46,-44.5,92,88.5,10,tone.hex);ctx.clip();
  if(paint)paint();
  else{
    ctx.fillStyle=radial(ctx,0,0,72,-10,-20,[[0,tone.light],[.62,tone.hex],[1,tone.dark]]);
    ctx.fillRect(-47,-45,94,90);
  }
  ctx.restore();
  const bevel=gradient(ctx,0,-47,0,46,[
    [0,'#ffffffea'],[.1,'#ffffff55'],[.24,'#ffffff16'],[.67,'#ffffff00'],[1,'#4b0d2225']
  ]);
  rect(ctx,-46.5,-46,93,91,11,null,bevel,2);
  rect(ctx,-38,-46,76,3.5,1.75,gradient(ctx,-38,0,38,0,[[0,'#ffffff00'],[.22,'#ffffffdc'],[.87,'#ffffff25'],[1,'#ffffff00']]));
  if(offered)rect(ctx,-45,-45,90,90,10,null,'#fff378',5);
}
function texture(ctx,image,atlas,color){
  const [x,y,w,rotation=0]=atlas[color];
  tileFace(ctx,faceTone[color],()=>{
    const side=rotation?1.45:1;
    if(rotation)ctx.rotate(-rotation*Math.PI/180);
    ctx.drawImage(image,x-w*side/2,y-w*side/2,w*side,w*side,-46*side,-46*side,92*side,92*side);
  });
}
// Os símbolos vêm da pintura do próprio Turbo.
const turboIcons={
  square:{card:[546,462,65],speed:[546,317,65],shield:[709,317,68],duel:[95,538,65]},
  hex:{card:[415,555,53],speed:[347,695,53],shield:[143,695,56],duel:[76,555,52]}
};
// Contornos em coordenadas de 0 a 100 dos símbolos pintados no Turbo.
// Separar o desenho da face evita levar um pedaço do ladrilho antigo junto.
const iconProfiles={
  card:'M41 10Q50 -2 59 10L69 26L88 29Q104 36 93 49L79 61L84 81Q84 98 68 91L50 82L31 91Q14 97 16 80L20 61L7 48Q-1 32 13 29L32 26Z',
  speed:'M47 6Q49 3 55 3H83Q94 5 86 18L70 38L82 39Q94 42 84 53L30 96Q12 104 17 88L32 63L17 62Q7 60 16 49Z',
  shield:'M49 2Q51 1 54 4Q70 15 90 17Q97 19 96 27C95 63 85 79 51 97Q48 98 45 95C14 76 7 65 5 24Q5 17 13 17Q34 14 49 2Z',
  duel:'M8 7Q11 4 28 10L50 32L72 10Q90 4 93 8L91 29L68 51L72 55Q80 46 86 55Q90 60 83 68L87 73Q99 74 96 88Q92 99 80 95Q75 93 73 82L68 78Q58 90 53 82L54 73L50 69L46 73Q49 88 37 85L32 79L26 82Q24 98 11 96Q0 94 3 80Q4 75 13 74L17 69Q7 57 16 52Q20 49 28 55L32 51L9 30Z'
};
const hexProfiles={
  speed:'M52 3H83Q92 4 86 15L67 38L83 41Q93 45 85 54L29 95Q14 101 17 85L34 60L18 56Q10 52 16 43Z',
  duel:'M11 9Q18 2 33 12L51 29L68 11L82 5Q93 6 92 25L69 48L73 52Q80 47 85 53Q88 57 81 65L84 69Q99 74 91 85Q79 98 73 84L70 78Q56 85 55 75L58 68L51 63L44 69Q49 84 37 81L31 78Q21 97 12 87Q4 82 9 72L18 69L21 65Q14 55 21 50L29 53L35 47L14 30Q8 27 11 9Z'
};
const profilePaths=new Map();
function turboSymbol(ctx,image,board,mark,factor=1){
  const [x,y,w]=turboIcons[board][mark];
  const shapeCode=(board==='hex'&&hexProfiles[mark])||iconProfiles[mark];
  if(!profilePaths.has(shapeCode))profilePaths.set(shapeCode,new Path2D(shapeCode));
  const path=profilePaths.get(shapeCode);
  const size=(board==='hex'?{duel:70,speed:74,card:80,shield:76}:{duel:78,speed:80,card:83,shield:82})[mark];
  ctx.save();
  ctx.scale(size*factor/100,size*factor/100);
  ctx.translate(-50,-50);
  const px=ctx.canvas.width/1254;
  ctx.shadowColor='#2c0c2980';ctx.shadowOffsetY=2*px;ctx.shadowBlur=3*px;
  ctx.fillStyle='#48211e';ctx.fill(path);
  ctx.shadowColor='transparent';
  ctx.clip(path);
  ctx.drawImage(image,x-w/2,y-w/2,w,w,0,0,100,100);
  ctx.restore();
}
function entryArrow(ctx,color,angle){
  const tone=boardColor(color);
  ctx.save();
  ctx.rotate(angle);
  ctx.lineJoin='round';
  ctx.shadowColor='#65300455';ctx.shadowOffsetY=1;ctx.shadowBlur=1.2;
  ctx.beginPath();
  ctx.moveTo(-20,-20);
  ctx.quadraticCurveTo(-20,-26,-14,-23);
  ctx.lineTo(24,-3);ctx.quadraticCurveTo(29,0,24,3);
  ctx.lineTo(-14,23);ctx.quadraticCurveTo(-20,26,-20,20);ctx.closePath();
  ctx.fillStyle=gradient(ctx,-9,-24,3,24,[[0,tone.light],[.46,tone.hex],[1,tone.dark]]);
  ctx.strokeStyle=tone.ink;ctx.lineWidth=2.6;ctx.fill();ctx.stroke();
  ctx.shadowColor='transparent';
  shape(ctx,[[-18,12],[-18,-20],[-15,-21],[19,-3],[-14,-16]],'#ffffff5a');
  ctx.restore();
}

// Acabamento das seis bases. As retas da pista definem as duas laterais
// da base. Só o contorno é novo, sem repetir ou ampliar a textura original.
const starEnamel={
  blue:  ['#006cfa','#00ceff','#003bb1'],
  green: ['#00cc0b','#72ff54','#008309'],
  yellow:['#ffcb00','#fff55a','#e67d00'],
  orange:['#ff7700','#ffbd50','#c64601'],
  red:   ['#fc112c','#ff777c','#c40013'],
  purple:['#d000ee','#ff89ff','#8206bb']
};
function finishStarBases(ctx,colors){
  const {center:[cx,cy],size,edge,angles}=hexArtwork;
  const arm=(a,x,y)=>[cx-x*Math.cos(a)-y*Math.sin(a),cy-x*Math.sin(a)+y*Math.cos(a)];
  ctx.save();
  ctx.scale(ctx.canvas.width/size,ctx.canvas.height/size);
  // Preserva as seis pedras da moldura, incluindo a ponta interna.
  ctx.beginPath();ctx.rect(0,0,size,size);
  for(const [x,y,w,h] of [[136,292,33,33],[627,36,34,38],[1118,292,33,33],
    [1141,903,33,33],[627,1204,34,35],[113,903,33,33]]){
    ctx.moveTo(x-w,y);ctx.lineTo(x,y-h);ctx.lineTo(x+w,y);ctx.lineTo(x,y+h);ctx.closePath();
  }
  ctx.clip('evenodd');
  ctx.lineJoin='round';
  ctx.lineCap='round';
  for(const [i,a] of angles.entries()){
    const b=angles[i+1]??2*Math.PI;
    const [base,light,shade]=starEnamel[colors[i]];
    const rim=1.5*edge+.4;
    // A borda externa é pintada à mão, com curvas mais largas nas laterais.
    const [l,r,rl,rr]=[
      [598,592,18,11],[589,589,12,12],[592,598,11,18],
      [596,582,17,10],[586,586,12,12],[582,596,10,17]
    ][i];
    const left=arm(a,l,-rim),right=arm(b,r,rim);
    const tip=arm((a+b)/2,rim/Math.sin((b-a)/2),0);
    const mid=left.map((x,k)=>(x+right[k])/2);
    ctx.save();
    ctx.beginPath();ctx.moveTo(...mid);
    ctx.arcTo(...left,...tip,rl);
    ctx.arcTo(...tip,...right,8);
    ctx.arcTo(...right,...mid,rr);
    ctx.closePath();
    // Sombra de contato na união com a moldura.
    ctx.strokeStyle='#32172eb3';ctx.lineWidth=3;ctx.stroke();
    ctx.clip();
    // Borda em relevo. A faixa interna se funde com a pintura da base.
    for(const [angle,side] of [[a,-1],[b,1]]){
      const nearSocket=(i===3&&side===1)||(i===5&&side===-1);
      const blend=nearSocket?10:16;
      const from=arm(angle,0,side*rim),to=arm(angle,0,side*(rim+blend));
      const stops=[[0,shade],[.13,base],[.32,base],[.51,base+'ce'],[.77,base+'50'],[1,base+'00']];
      ctx.fillStyle=gradient(ctx,...from,...to,stops);
      ctx.fillRect(0,0,size,size);
    }
    ctx.fillStyle=gradient(ctx,...mid,...mid.map((v,k)=>v+(tip[k]-v)*.042),
      [[0,shade],[.2,base],[.55,base+'75'],[1,base+'00']]);
    ctx.fillRect(0,0,size,size);
    const sheen=(w,stops)=>{
      ctx.strokeStyle=gradient(ctx,...left,...right,stops);
      ctx.lineWidth=w;
      ctx.stroke();
    };
    sheen(13,[[0,light+'33'],[.18,light+'9a'],[.52,light+'67'],[.79,light+'40'],[1,light+'33']]);
    sheen(9,[[0,'#ffffff00'],[.18,'#ffffefac'],[.35,'#ffffff20'],[.53,'#ffffff7f'],[.79,'#ffffff12'],[1,'#ffffff50']]);
    sheen(5,[[0,base],[.23,light],[.5,base],[.8,base],[1,shade]]);
    sheen(2,[[0,shade],[.5,shade+'a0'],[1,shade]]);
    // Reflexo estreito na lateral voltada para a luz, sem tocar nas casas.
    const start=left[0]<right[0]?left:right;
    const sx=tip[0]-start[0],sy=tip[1]-start[1];
    const n=Math.hypot(sx,sy);
    const sign=(mid[0]-start[0])*(-sy)+(mid[1]-start[1])*sx>0?1:-1;
    ctx.translate(start[0]+.68*sx,start[1]+.68*sy);
    ctx.rotate(Math.atan2(sy,sx));
    ctx.scale(1,sign);
    oval(ctx,0,5.5,n*.116,2.3,gradient(ctx,-n*.116,0,n*.116,0,
      [[0,'#ffffff00'],[.41,'#ffffefe3'],[1,'#ffffff00']]));
    ctx.restore();
  }
  ctx.restore();
}

function drawGrid(ctx,image,game){
  const hex=game.board==='hex',board=geometryFor(game);
  const {size,edge,center,radius}=hex?hexArtwork:squareArtwork;
  const atlas=swatches[game.board],arms=hex?6:4;
  const colors=hex?['blue','green','yellow','orange','red','purple']:['red','green','yellow','blue'];
  // Moldura contínua sob as três fileiras de cada braço.
  ctx.save();
  ctx.scale(ctx.canvas.width/size,ctx.canvas.height/size);
  ctx.translate(...center);
  for(let i=0;i<arms;i++){
    ctx.save();
    ctx.rotate(hex?hexArtwork.angles[i]:i*Math.PI/2);
    const x=hex?-radius-edge/2:-7.5*edge;
    const trim=hex?6:2;
    rect(ctx,x-3,-1.5*edge-trim,6*edge+5,3*edge+2*trim,15,'#291829');
    ctx.restore();
  }
  ctx.restore();
  if(hex)finishStarBases(ctx,colors);
  function lane(color){
    texture(ctx,image,atlas,color);
  }
  // As cinco casas centrais coloridas de cada braço terminam junto ao medalhão.
  for(let i=0;i<arms;i++){
    const angle=hex?hexArtwork.angles[i]:0;
    const points=hex?board.lanes[i].slice(0,5):
      board.laneGrid[i].slice(1,6).map(([x,y])=>[(center[0]+(x-7)*edge)/size,(center[1]+(y-7)*edge)/size]);
    for(const point of points)inSquare(ctx,game,point,angle,()=>lane(colors[i]));
  }
  for(const index of board.route.keys()){
    if(treasureAt(game,index)||(game.plots&&Object.hasOwn(game.plots,index)))continue;
    const role=tileRole(game,index),start=board.start.indexOf(index);
    const arrow=board.start.indexOf((index+2)%board.route.length);
    const mark=role==='safe-star'&&game.plots?'card':role==='event'?'speed':role;
    const special=Object.hasOwn(turboIcons[game.board],mark);
    atCell(ctx,game,board,index,()=>{
      if(special){
        const bg={card:'yellow',speed:'green',shield:'blue',duel:'red'}[mark];
        lane(bg);
      }else lane(start>=0?colors[start]:'cream');
    },()=>{
      if(special)turboSymbol(ctx,image,game.board,mark);
      else if(arrow>=0){
        const inward=hex?hexArtwork.angles[arrow]:Math.PI+arrow*Math.PI/2;
        entryArrow(ctx,colors[arrow],inward);
      }else if(role==='safe-star')turboSymbol(ctx,image,game.board,'card',.77);
    });
  }
}
const pendingArt=new WeakMap();
const boardArt={
  square:{source:'./assets/board-tradicional.webp',size:squareArtwork.size},
  hex:{source:'./assets/board-estrela.webp',size:hexArtwork.size}
};
export function preloadBoardArt(board){
  const artwork=boardArt[board];
  if(!artwork.image){
    artwork.image=new Image();
    artwork.image.src=artwork.source;
  }
  return artwork;
}
function drawBoardArtwork(ctx,game,artwork){
  const {image,size}=artwork;
  if(image.naturalWidth!==size||image.naturalHeight!==size)return false;
  const {width,height}=ctx.canvas;
  ctx.clearRect(0,0,width,height);
  boardBody(ctx,game,image);
  drawGrid(ctx,image,game);
  finishFrame(ctx,game,image);
  if(game.plots)modeArtwork(ctx,game,emblemFor(game.mode));
  return true;
}

export function paintBoard(canvas,game){
  pendingArt.delete(canvas);
  const ctx=canvas.getContext('2d');
  const illustrated=game.layout===currentBoardLayout||(game.board==='square'&&game.layout==='reference');
  if(illustrated&&typeof Image!=='undefined'){
    const artwork=preloadBoardArt(game.board);
    const emblem=emblemFor(game.mode);
    if(emblem&&!emblem.complete){
      const repaint=()=>{
        if(pendingArt.get(canvas)===repaint&&artwork.image.complete)drawBoardArtwork(ctx,game,artwork);
      };
      pendingArt.set(canvas,repaint);
      emblem.addEventListener('load',repaint,{once:true});
      if(!artwork.image.complete)artwork.image.addEventListener('load',repaint,{once:true});
      if(artwork.image.complete&&drawBoardArtwork(ctx,game,artwork))return;
    }else if(artwork.image.complete){
      if(drawBoardArtwork(ctx,game,artwork))return;
    }else{
      const draw=()=>{
        if(pendingArt.get(canvas)!==draw)return;
        pendingArt.delete(canvas);
        drawBoardArtwork(ctx,game,artwork);
      };
      pendingArt.set(canvas,draw);
      artwork.image.addEventListener('load',draw,{once:true});
    }
  }
  const board=geometryFor(game);
  ctx.save();ctx.scale(canvas.width/750,canvas.height/750);
  ctx.clearRect(0,0,750,750);ctx.lineJoin='round';
  if(game.board==='hex')hexBoard(ctx,game,board);else squareBoard(ctx,game,board);
  ctx.restore();
  if(game.plots&&typeof Image!=='undefined')modeArtwork(ctx,game,emblemFor(game.mode));
}

const pawnWidth=144,pawnCellHeight=166,pawnHeadroom=28;
const pawnHeight=pawnCellHeight+pawnHeadroom;
const pawnTop=6,pawnBase=152,pawnBaseWidth=98;
function fitPawn(headTop,baseBottom,baseWidth){
  const scaleY=(pawnBase-pawnTop)/(baseBottom-headTop);
  const scaleX=baseWidth?pawnBaseWidth/baseWidth:scaleY;
  return {scaleX,scaleY,x:pawnWidth*(1-scaleX)/2,y:pawnHeadroom+pawnBase-baseBottom*scaleY};
}
const pawnCells={blue:0,red:1,yellow:2,green:3,purple:4,orange:5};
// Recorte da peça, centro e fundo da base no recorte, largura da base.
// Cada coleção segue a ordem azul, vermelho, amarelo, verde, roxo e laranja.
const pawnCollectionTiles={
  football:[
    [61,7,157,236,71.5,231,141],[301,7,158,236,74,231,146],[545,7,158,236,72,231,142],
    [61,263,157,234,71.5,230,141],[301,263,158,235,74,230,146],[545,263,158,235,73,231,144]
  ],
  wizard:[
    [49,5,174,240,84,239,132],[298,5,175,240,84.5,239,133],[545,5,175,240,85.5,239,133],
    [49,262,175,240,84.5,239,133],[298,262,175,240,84,239,134],[545,262,175,240,85,239,134]
  ],
  astronaut:[
    [60,4,159,239,79.5,238,157],[308,4,159,239,79.5,238,157],[556,4,159,239,79.5,238,157],
    [61,261,158,240,79,239,156],[309,261,158,240,79,239,156],[557,261,159,240,79.5,239,157]
  ],
  'robot-pawn':[
    [81,12,159,231,79.5,230,157],[305,12,159,231,79.5,230,157],[529,12,159,231,79.5,230,157],
    [81,269,159,230,79.5,229,157],[305,269,159,230,79.5,229,157],[529,269,159,230,79.5,229,157]
  ],
  'shield-knight':[
    [67,10,173,235,86.5,234,141],[297,10,173,235,86,234,140],[531,11,172,234,85.5,233,141],
    [68,267,173,234,85.5,233,141],[299,267,170,234,83.5,233,141],[532,268,172,234,84.5,233,141]
  ],
  ninja:[
    [56,14,180,228,102,227,146],[281,14,179,228,102,227,146],[505,14,180,228,103,227,146],
    [56,270,180,228,102,227,146],[280,270,181,228,103,227,146],[505,270,180,228,103,227,146]
  ],
  pirate:[
    [73,2,162,247,88.5,246,145],[297,2,162,247,88.5,246,145],[521,2,162,247,89,246,144],
    [73,258,162,247,89,246,144],[297,258,162,247,89,246,144],[521,258,162,247,89,246,144]
  ]
};
const pawnCollectionFiles={football:'football-gold',wizard:'wizard-gold'};
function gridPawnArtwork(src,fits){
  const frames=fits.map(({x,y,scaleX,scaleY},cell)=>[
    (cell%3)*pawnWidth,Math.floor(cell/3)*pawnCellHeight,pawnWidth,pawnCellHeight,
    x,y,pawnWidth*scaleX,pawnCellHeight*scaleY
  ]);
  return {src,width:pawnWidth*3,height:pawnCellHeight*2,canvasHeight:pawnHeight,frames};
}
function collectionPawnArtwork(skin,tiles){
  const baseMargin=pawnCellHeight-pawnBase;
  const tallest=tiles.map(([, , , , ,baseY,baseWidth])=>baseY*pawnBaseWidth/baseWidth);
  const canvasHeight=Math.max(pawnHeight,Math.ceil(Math.max(...tallest))+baseMargin+2);
  const frames=tiles.map(([left,top,width,height,baseX,baseY,baseWidth])=>{
    const scale=pawnBaseWidth/baseWidth;
    return [left,top,width,height,pawnWidth/2-baseX*scale,canvasHeight-baseMargin-baseY*scale,width*scale,height*scale];
  });
  const file=pawnCollectionFiles[skin]??skin;
  return {src:'./assets/peoes/'+file+'.webp',width:768,height:512,canvasHeight,frames};
}
// O topo da cabeça do Real fica sob a coroa. A largura vem da base da peça.
const pawnArtworks=new Map([
  [defaults.pawns,gridPawnArtwork('./assets/peoes-classicos.webp',
    [[6,98],[6,97],[6,99],[3,98],[2,98],[3,99]].map(([top,width])=>fitPawn(top,152,width)))],
  ['crowned',gridPawnArtwork('./assets/peoes-reais.webp',
    [90,90,91,90,92,92].map(width=>fitPawn(25,154,width)))],
  ...Object.entries(pawnCollectionTiles).map(([skin,tiles])=>[skin,collectionPawnArtwork(skin,tiles)])
]);
const drawnPawnFit=fitPawn(9,152);
const drawnPawnFits=new Map([['crystal',fitPawn(6,152)]]);
const hasPawnArtwork=({image,width,height})=>image.naturalWidth===width&&image.naturalHeight===height;

function paintPawnArtwork(canvas,ctx,cell,artwork){
  if(!artwork.image){
    const image=new Image();
    artwork.loaded=new Promise(resolve=>{
      image.onload=resolve;
      image.onerror=resolve;
    });
    artwork.image=image;
    image.src=artwork.src;
  }
  const {image,loaded}=artwork;
  const draw=()=>{
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,...artwork.frames[cell]);
  };
  if(image.complete){
    if(!hasPawnArtwork(artwork))return false;
    draw();
    return true;
  }
  pendingArt.set(canvas,draw);
  loaded.then(()=>{
    if(pendingArt.get(canvas)!==draw)return;
    pendingArt.delete(canvas);
    if(hasPawnArtwork(artwork))draw();
  });
  return false;
}

export function paintPawn(canvas,color,skin=defaults.pawns){
  pendingArt.delete(canvas);
  const artwork=pawnArtworks.get(skin);
  canvas.width=pawnWidth;canvas.height=artwork?.canvasHeight??pawnHeight;
  const ctx=canvas.getContext('2d');
  const cell=pawnCells[color.id];
  if(artwork&&cell!==undefined&&typeof Image!=='undefined'&&paintPawnArtwork(canvas,ctx,cell,artwork))return;

  const {x,y,scaleX,scaleY}=drawnPawnFits.get(skin)??drawnPawnFit;
  ctx.setTransform(2*scaleX,0,0,2*scaleY,x,y+canvas.height-pawnHeight);
  ctx.lineJoin='round';ctx.lineCap='round';
  const ink='#352421';
  const wood=[[0,color.light],[.38,color.hex],[.79,color.dark],[1,color.ink]];

  ctx.save();
  ctx.translate(39,71);ctx.scale(1,.33);
  oval(ctx,0,0,32,32,radial(ctx,0,0,32,-5,-2,[[0,'#27190fde'],[.55,'#2e211563'],[1,'#28161a00']]));
  ctx.restore();

  oval(ctx,36,64,25,11,gradient(ctx,12,60,61,70,wood),ink,2.4);
  oval(ctx,36,60,24,10,radial(ctx,36,60,25,26,56,wood),ink,1.8);
  ctx.beginPath();
  ctx.moveTo(25,30);
  ctx.bezierCurveTo(31,43,22,48,17,56);
  ctx.bezierCurveTo(13,63,24,66,36,66);
  ctx.bezierCurveTo(47,66,59,62,55,56);
  ctx.bezierCurveTo(50,48,41,43,47,30);
  ctx.closePath();
  ctx.fillStyle=gradient(ctx,19,51,54,57,wood);
  ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.moveTo(27,46);ctx.quadraticCurveTo(24,53,21,55);
  ctx.strokeStyle='#fffbda92';ctx.lineWidth=2.7;ctx.stroke();

  oval(ctx,36,24,18.4,18.4,radial(ctx,36,24,18.4,28,15,
    [[0,'#fff5cf'],[.26,color.light],[.53,color.hex],[.88,color.dark],[1,color.ink]]),ink,2.2);
  ctx.beginPath();ctx.ellipse(29,17,6.8,3.6,-.63,0,Math.PI*2);
  ctx.fillStyle='#fffce7b2';ctx.fill();
  ctx.beginPath();ctx.moveTo(44,35);ctx.quadraticCurveTo(47,34,49,30);
  ctx.strokeStyle='#ffe5a454';ctx.lineWidth=1.5;ctx.stroke();
  if(skin==='crowned'){
    shape(ctx,[[22,19],[19,8],[28,11],[35,3],[43,11],[52,7],[49,19],[36,22]],
      gradient(ctx,34,4,38,22,[[0,'#ffed9a'],[.4,'#ffbc3b'],[1,'#a85a25']]),ink,2);
    oval(ctx,35,14,4.1,4.1,radial(ctx,35,14,4.1,33,12,wood),ink,1.2);
  }else if(skin==='crystal'){
    shape(ctx,[[17,25],[22,11],[36,4],[50,11],[55,25],[48,36],[36,44],[23,36]],color.dark,ink,2.2);
    shape(ctx,[[36,5],[46,21],[36,36],[25,21]],gradient(ctx,28,8,46,33,[[0,'#fff7da'],[.38,color.light],[1,color.hex]]),color.dark,1.1);
    shape(ctx,[[22,11],[36,5],[25,21],[18,25]],color.light);
    shape(ctx,[[23,36],[18,25],[25,21],[36,36],[36,43]],color.hex);
  }else if(skin==='knight'){
    shape(ctx,[[17,26],[21,13],[35,7],[51,13],[55,26],[48,38],[24,38]],
      gradient(ctx,22,10,53,34,[[0,'#fff6dc'],[.24,color.light],[.69,color.hex],[1,color.dark]]),ink,2);
    shape(ctx,[[18,25],[54,25],[50,34],[23,34]],
      gradient(ctx,26,25,44,34,[[0,color.hex],[1,color.ink]]),ink,1.6);
    for(const x of [27,33,39,45]) oval(ctx,x,29,1.4,2.4,ink);
  }
}
