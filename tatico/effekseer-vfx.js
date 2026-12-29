// Camada opcional e exclusivamente visual. Sem dependência da lógica de jogo.
// API do EffekseerForWebGL (runtime e exemplos fixados em vendor/effekseer).
const root=new URL('./vendor/effekseer/',import.meta.url);
const url=path=>new URL(path,root).href;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const enabled=!new URLSearchParams(location.search).has('vfx-off');
const allowed=()=>enabled&&!reduced.matches&&!document.hidden;
const noop=()=>{};
const LIMIT=5;
const files={
  ring:'Simple_Ring_Shape1.efk',
  burst:'Blow1.efkefc',
  stars:'Cure1.efkefc'
};
// Cor, tamanho e limite de duração são parâmetros de apresentação, não de regras.
const presets={
  start:['stars',[155,239,255,210],.70,480],
  capture:['burst',[255,154,82,225],.95,520],
  portal:['ring',[231,130,255,205],.65,480],
  draw:['stars',[255,219,108,210],.70,520],
  freeze:['burst',[112,240,255,185],.60,430],
  thaw:['burst',[173,235,255,200],.68,500],
  shield:['ring',[255,232,125,210],.65,390],
  'shield-hit':['burst',[255,222,105,220],.70,470],
  'mirror-hit':['ring',[225,196,255,210],.76,520],
  finish:['stars',[255,234,155,220],.85,680],
  turbo:['burst',[255,204,80,180],.45,320]
};
const captureColors={ice:[130,222,255,215],sun:[255,180,75,225],nova:[232,156,255,220]};

let phase='idle',canvas,gl,ctx,host,raf=0,last=0,viewWidth=0,viewHeight=0;
const loaded=new Map(),pending=new Set(),active=new Set();
function surface(layer){
  canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.className='effekseer-layer';
  Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',
    pointerEvents:'none',zIndex:'1001',visibility:'hidden'});
  canvas.addEventListener('webglcontextlost',()=>fail());
  layer.append(canvas);
  host=layer;
  gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:true,premultipliedAlpha:true,
    powerPreference:'low-power',preserveDrawingBuffer:false});
  if(!gl)throw Error('WebGL indisponível');
}
function clear(){
  if(!canvas)return;
  canvas.style.visibility='hidden';
  if(gl&&!gl.isContextLost()){
    gl.depthMask(true);gl.colorMask(true,true,true,true);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  }
}
function stopAll(){
  for(const id of pending)clearTimeout(id);
  pending.clear();
  if(raf)cancelAnimationFrame(raf);
  raf=0;last=0;
  for(const item of active){try{item.handle.stop()}catch{}}
  active.clear();
  try{clear()}catch{}
}
function fail(){
  phase='failed';
  stopAll();
  canvas?.remove();
}
function withTimeout(start){
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error('Tempo de carregamento excedido')),10000);
    const ok=()=>{clearTimeout(timeout);resolve()};
    const error=()=>{clearTimeout(timeout);reject(Error('Effekseer indisponível'))};
    try{start(ok,error)}catch(e){clearTimeout(timeout);reject(e)}
  });
}
function loadScript(){
  return withTimeout((ok,error)=>{
    const script=document.createElement('script');
    script.src=url('effekseer.js');
    script.onload=ok;script.onerror=error;
    document.head.append(script);
  });
}
async function initialize(layer){
  try{
    surface(layer);
    await loadScript();
    const engine=window.effekseer;
    if(!engine)throw Error('Runtime ausente');
    await withTimeout((ok,error)=>engine.initRuntime(url('effekseer.wasm'),ok,error));
    if(phase!=='loading')return;
    ctx=engine.createContext();
    if(!ctx)throw Error('Contexto ausente');
    ctx.init(gl,{instanceMaxCount:1400,squareMaxCount:2200});
    ctx.setCameraLookAt(0,0,40,0,0,0,0,1,0);
    // Não bloquear o tabuleiro se uma textura ou um efeito não carregar.
    phase='ready';
    for(const [key,file] of Object.entries(files)){
      try{
        const effect=ctx.loadEffect(url('samples/'+file),1,()=>{
          if(phase==='ready')loaded.set(key,effect);
        },()=>loaded.delete(key));
      }catch{}
    }
  }catch{fail()}
}
export function prepareBoardVfx(layer){
  if(phase!=='idle'||!allowed()||!layer?.isConnected||!layer.clientWidth)return;
  phase='loading';
  void initialize(layer);
}
function resize(){
  const w=host.clientWidth,h=host.clientHeight;
  if(!w||!h)return false;
  const dpr=Math.min(window.devicePixelRatio||1,1.5,720/Math.max(w,h));
  const bw=Math.max(1,Math.round(w*dpr)),bh=Math.max(1,Math.round(h*dpr));
  if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;}
  const unit=48/Math.min(w,h);
  viewWidth=w*unit;viewHeight=h*unit;
  gl.viewport(0,0,bw,bh);
  ctx.setProjectionOrthographic(viewWidth,viewHeight,1,100);
  return true;
}
function locationOf(point){
  return [(point[0]-.5)*viewWidth,(.5-point[1])*viewHeight,0];
}
function draw(now){
  raf=0;
  try{
    if(!allowed()||!host?.isConnected||!resize()){stopAll();return;}
    const delta=last?Math.min(3,Math.max(.1,(now-last)*.06)):1;
    last=now;
    for(const item of active){
      if(now>=item.until||!item.handle.exists){
        item.handle.stop();active.delete(item);
      }else{
        item.handle.setLocation(...locationOf(item.point));
      }
    }
    if(!active.size){last=0;clear();return;}
    gl.depthMask(true);gl.colorMask(true,true,true,true);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    ctx.update(delta);ctx.draw();
    canvas.style.visibility='visible';
    raf=requestAnimationFrame(draw);
  }catch{fail()}
}
// Usa o centro visual atual do peão quando a carta é resolvida.
export function pawnAnchor(layer,piece){
  const bounds=layer.getBoundingClientRect(),sprite=piece.getBoundingClientRect();
  if(!bounds.width||!bounds.height||!piece.isConnected)return null;
  return [(sprite.left+sprite.width/2-bounds.left)/bounds.width,
    (sprite.top+sprite.height/2-bounds.top)/bounds.height];
}
export function scheduleBoardVfx(layer,kind,anchor,delay=0,{captureStyle}={}){
  if(!allowed()||!Object.hasOwn(presets,kind)||!layer?.isConnected)return noop;
  prepareBoardVfx(layer);
  if(phase==='failed'||layer!==host)return noop;
  const [asset,tint,scale,duration]=presets[kind];
  let item;
  const timer=setTimeout(()=>{
    pending.delete(timer);
    if(phase!=='ready'||!allowed()||!layer.isConnected||active.size>=LIMIT||!loaded.has(asset))return;
    try{
      const point=typeof anchor==='function'?anchor():anchor;
      if(!Array.isArray(point)||point.length!==2||!point.every(Number.isFinite)||
         point.some(v=>v<-.1||v>1.1)||!resize())return;
      const handle=ctx.play(loaded.get(asset),...locationOf(point));
      if(!handle)return;
      item={handle,point:[...point],until:performance.now()+duration};
      active.add(item);
      handle.setScale(scale,scale,scale);
      const color=kind==='capture'&&Object.hasOwn(captureColors,captureStyle)?captureColors[captureStyle]:tint;
      handle.setAllColor(...color);
      if(!raf){last=0;raf=requestAnimationFrame(draw);}
    }catch{fail()}
  },Math.max(0,delay));
  pending.add(timer);
  return ()=>{
    clearTimeout(timer);pending.delete(timer);
    if(item&&active.delete(item)){
      try{item.handle.stop()}catch{}
      if(!active.size){
        if(raf)cancelAnimationFrame(raf);
        raf=0;last=0;try{clear()}catch{}
      }
    }
  };
}
document.addEventListener('visibilitychange',()=>{if(!allowed())stopAll()});
reduced.addEventListener?.('change',()=>{if(!allowed())stopAll()});
window.addEventListener('pagehide',()=>stopAll());
