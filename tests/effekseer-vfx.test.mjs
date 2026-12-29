import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('Arquivos nativos presentes, WebAssembly compilável e texturas válidas',async()=>{
  const base=new URL('../tatico/vendor/effekseer/',import.meta.url);
  const wasm=await readFile(new URL('effekseer.wasm',base));
  const module=await WebAssembly.compile(wasm);
  assert.ok(WebAssembly.Module.exports(module).length>0);
  for(const effect of ['Simple_Ring_Shape1.efk','Blow1.efkefc','Cure1.efkefc']){
    assert.ok((await readFile(new URL('samples/'+effect,base))).length>100);
  }
  for(const texture of ['Particle01.png','Particle02.png','star.png']){
    const png=await readFile(new URL('samples/Texture/'+texture,base));
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  }
});

test('Gerenciador: carregamento sob demanda, coordenadas, limites e cancelamento',async()=>{
  // Dublês de DOM/WebGL/runtime: testa o gerenciador, não a renderização nativa.
  const played=[],frames=new Map(),listeners=new Map();
  let id=0,loads=0,createdCanvas,drawCount=0;
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const reduced={matches:false,addEventListener:(key,fn)=>listeners.set('motion:'+key,fn)};
  const layer={isConnected:true,clientWidth:360,clientHeight:360,append(el){createdCanvas=el}};
  const gl={COLOR_BUFFER_BIT:1,DEPTH_BUFFER_BIT:2,isContextLost:()=>false,
    viewport(){},clearColor(){},clear(){},colorMask(){},depthMask(){}};
  const context={
    init(){},setCameraLookAt(){},setProjectionOrthographic(){},
    loadEffect(path,scale,ok){const effect={path};queueMicrotask(ok);return effect},
    play(effect,x,y,z){
      const handle={effect,point:[x,y,z],exists:true,stopped:false,
        setLocation(...pos){this.point=pos},setScale(){},setAllColor(){},
        stop(){this.exists=false;this.stopped=true}};
      played.push(handle);return handle;
    },
    update(){},draw(){drawCount++}
  };
  globalThis.matchMedia=()=>reduced;
  globalThis.location={search:''};
  globalThis.document={hidden:false,head:{append(script){loads++;queueMicrotask(script.onload)}},
    createElement(tag){return tag==='canvas'?{width:0,height:0,style:{},
      setAttribute(){},addEventListener(key,fn){listeners.set(key,fn)},getContext:()=>gl,remove(){this.removed=true}}:{}},
    addEventListener(key,fn){listeners.set(key,fn)}};
  globalThis.window={devicePixelRatio:3,addEventListener(){},
    effekseer:{initRuntime(path,ok){queueMicrotask(ok)},createContext:()=>context}};
  globalThis.requestAnimationFrame=fn=>{frames.set(++id,fn);return id};
  globalThis.cancelAnimationFrame=id=>frames.delete(id);
  const runFrame=now=>{const fns=[...frames.values()];frames.clear();for(const fn of fns)fn(now)};
  const {prepareBoardVfx,scheduleBoardVfx,pawnAnchor}=await import('../tatico/effekseer-vfx.js');
  assert.equal(loads,0);
  prepareBoardVfx(layer);prepareBoardVfx(layer);
  await wait(5);
  assert.equal(loads,1);
  const cancel=scheduleBoardVfx(layer,'portal',[.25,.75]);
  await wait(5);
  assert.equal(played.length,1);
  assert.deepEqual(played[0].point,[-12,-12,0]);
  runFrame(performance.now());
  assert.equal(drawCount,1);
  assert.equal(createdCanvas.width,540);
  assert.equal(createdCanvas.style.pointerEvents,'none');
  // Expirar um efeito não pode cancelar a segunda ponta do teleporte pendente.
  const delayed=scheduleBoardVfx(layer,'portal',[.8,.2],25);
  runFrame(performance.now()+1000);
  await wait(35);
  assert.equal(played.length,2);
  cancel();delayed();
  assert.equal(frames.size,0);
  assert.ok(played.every(handle=>handle.stopped));
  const canceled=scheduleBoardVfx(layer,'capture',[.5,.5],20);
  canceled();
  await wait(30);
  assert.equal(played.length,2);
  const cleanups=Array.from({length:9},()=>scheduleBoardVfx(layer,'freeze',[.5,.5]));
  await wait(10);
  assert.equal(played.length,7); // no máximo cinco simultâneos
  reduced.matches=true;
  listeners.get('motion:change')();
  assert.ok(played.every(handle=>handle.stopped));
  assert.equal(frames.size,0);
  scheduleBoardVfx(layer,'finish',[.5,.5]);
  await wait(5);assert.equal(played.length,7);
  cleanups.forEach(fn=>fn());
  assert.deepEqual(pawnAnchor({getBoundingClientRect:()=>({left:20,top:10,width:200,height:200})},
    {isConnected:true,getBoundingClientRect:()=>({left:100,top:90,width:40,height:40})}),[.5,.5]);
  reduced.matches=false;
  listeners.get('webglcontextlost')();
  assert.equal(createdCanvas.removed,true);
  scheduleBoardVfx(layer,'start',[.5,.5]);await wait(5);
  assert.equal(played.length,7);
});
