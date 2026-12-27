/*
 * TeeDee — optional, three-second full-screen logo construction.
 * Embedded grid below is generated from the exact, existing 420×214 logo.webp.
 * No network dependency or load gate. On an ordinary connection the entrance
 * starts during the first paint window; a late/hidden/engaged visitor sees the
 * normal page instead. The actual hero is always present underneath.
 */
(() => {
  'use strict';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  const KEY = 'td-fullscreen-entrance-v2';
  const MAX_START = 1800;
  const DURATION = 3000;
  const GRID_W = __GRID_W__, GRID_H = __GRID_H__;
  const PALETTE = '__PALETTE__';
  const RLE = '__RLE__';
  const now = () => performance.now();
  let layer, canvas, context, raf=0, deadline=0, started=0, engaged=false, disposed=false, active=false;
  let voxels=[], width=1, height=1;
  const limit=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const hash=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
  const lite=()=>innerWidth<=760 || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType||'') || (navigator.hardwareConcurrency && navigator.hardwareConcurrency<=4);
  const early=()=>!engaged && !disposed && !document.hidden && !motion.matches && !connection?.saveData &&
    !/^(slow-2g|2g)$/.test(connection?.effectiveType||'') && !location.hash && scrollY<4 &&
    performance.getEntriesByType('navigation')[0]?.type!=='back_forward' && now()<=MAX_START;
  function finish() {
    if(disposed)return;
    disposed=true;active=false;cancelAnimationFrame(raf);clearTimeout(deadline);
    layer?.remove();
    if(canvas){canvas.width=1;canvas.height=1;}
    voxels=[];layer=canvas=context=undefined;
    window.removeEventListener('pointerdown',interact,true);
    window.removeEventListener('touchstart',interact,true);
    window.removeEventListener('keydown',interact,true);
    window.removeEventListener('scroll',interact,true);
    window.removeEventListener('wheel',interact,true);
    window.removeEventListener('focusin',interact,true);
    window.removeEventListener('resize',resize);
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('pagehide',finish);
    motion.removeEventListener?.('change',visibility);
  }
  function interact(event) {
    engaged=true;
    if(event.type==='focusin' && layer?.contains(event.target))return;
    if(event.type==='keydown' && layer?.contains(event.target) && ['Enter',' ','Tab'].includes(event.key)) {
      if(event.key==='Tab') finish();
      return;
    }
    if(event.type==='pointerdown'||event.type==='touchstart') {
      if(layer?.contains(event.target)) return; // explicit button/tap handler
    }
    finish();
  }
  function visibility(){ if(document.hidden||motion.matches)finish(); }
  function size(){
    const rect=canvas.getBoundingClientRect();
    const dpr=Math.min(devicePixelRatio||1,lite()?1:1.5);
    width=Math.max(1,rect.width);height=Math.max(1,rect.height);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    context.setTransform(dpr,0,0,dpr,0,0);
  }
  function resize(){if(active)size();}
  function build(){
    const colors=Uint8Array.from(atob(PALETTE),c=>c.charCodeAt(0));
    const encoded=Uint8Array.from(atob(RLE),c=>c.charCodeAt(0));
    const pixels=new Uint8Array(GRID_W*GRID_H);
    let k=0;
    for(let i=0;i<encoded.length;i+=2) { pixels.fill(encoded[i+1],k,k+encoded[i]);k+=encoded[i]; }
    if(k!==pixels.length)throw Error('Logo grid unavailable');
    const stride=lite()?2:1;
    const color=(r,g,b)=>`rgb(${r},${g},${b})`;
    for(let y=0;y<GRID_H;y+=stride) for(let x=0;x<GRID_W;x+=stride){
      const n=y*GRID_W+x, p=pixels[n];
      if(p===255)continue; // white background is not a voxel
      const r=colors[p*3],g=colors[p*3+1],b=colors[p*3+2];
      const u=(x+stride/2)/GRID_W,v=(y+stride/2)/GRID_H;
      voxels.push({u,v,stride,delay:limit(v*.56+hash(n)*.22+Math.abs(u-.5)*.34),
        c:color(r,g,b),hi:color(Math.min(255,r+40),Math.min(255,g+40),Math.min(255,b+40)),
        sh:color(Math.round(r*.62),Math.round(g*.62),Math.round(b*.62)),
        ox:(hash(n+31)-.5)*.95,oy:(hash(n+71)-.5)*.95,z:.5+hash(n+19)*.8});
    }
  }
  function face(x1,y1,x2,y2,x3,y3,x4,y4,c){
    context.fillStyle=c;context.beginPath();context.moveTo(x1,y1);context.lineTo(x2,y2);context.lineTo(x3,y3);context.lineTo(x4,y4);context.closePath();context.fill();
  }
  function render(timestamp) {
    if(!active||document.hidden||motion.matches){finish();return;}
    const t=limit((timestamp-started)/DURATION);
    context.clearRect(0,0,width,height);
    const w=Math.min(width*.80,height*.76*GRID_W/GRID_H),h=w*GRID_H/GRID_W;
    const left=(width-w)/2,top=(height-h)/2;
    let exact=0;
    const original=document.querySelector('.site-header .brand img');
    if(original?.complete && original.naturalWidth)exact=limit((t-.70)/.15);
    context.globalAlpha=1-exact;
    for(const d of voxels){
      const p=limit((t-d.delay*.27)/.60);
      if(p<=0)continue;
      const v=1-(1-p)**3,rem=1-v;
      const depth=rem*d.z*Math.min(width,height)*.19;
      const pw=w/GRID_W*d.stride*.94,ph=h/GRID_H*d.stride*.94;
      const x=left+d.u*w+d.ox*width*.38*rem+depth*.38-pw/2;
      const y=top+d.v*h+d.oy*height*.38*rem-depth*.72-ph/2;
      const edge=Math.max(0,Math.min(7,depth*.21)),e=-edge*.62;
      if(edge>.25){face(x,y,x+edge,y+e,x+pw+edge,y+e,x+pw,y,d.hi);face(x+pw,y,x+pw+edge,y+e,x+pw+edge,y+ph+e,x+pw,y+ph,d.sh);}
      context.fillStyle=d.c;context.fillRect(x,y,pw+.2,ph+.2);
    }
    if(exact>0){context.globalAlpha=exact;context.drawImage(original,left,top,w,h);}
    context.globalAlpha=1;
    layer.dataset.phase=t<.26?'aligning':t<.7?'constructing':'resolved';
    layer.style.opacity=String(1-limit((t-.88)/.12));
    if(t<1)raf=requestAnimationFrame(render);else finish();
  }
  function begin(){
    if(!early()){finish();return;}
    if(!document.body){raf=requestAnimationFrame(begin);return;}
    try {
      if(sessionStorage.getItem(KEY)){finish();return;}
      build();
      if(!voxels.length){finish();return;}
      // Record only once a capable, early visitor can actually see the intro.
      sessionStorage.setItem(KEY,'1');
      layer=document.createElement('div');layer.id='td-brand-entrance';layer.hidden=true;
      canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
      context=canvas.getContext('2d',{alpha:true});if(!context){finish();return;}
      const skip=document.createElement('button');skip.type='button';skip.className='td-entrance-skip';skip.textContent='Skip intro';
      skip.addEventListener('click',finish);layer.append(canvas,skip);
      layer.addEventListener('click',finish); // a tap anywhere dismisses
      document.body.prepend(layer);layer.hidden=false;
      size();active=true;started=now();raf=requestAnimationFrame(render);
      deadline=setTimeout(finish,DURATION+150);
    } catch {finish();}
  }
  // Record input from first parsing, not just after an external script arrives.
  for(const type of ['pointerdown','touchstart','keydown','scroll','wheel','focusin'])window.addEventListener(type,interact,{capture:true,passive:true});
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',finish);
  motion.addEventListener?.('change',visibility);
  if(early())raf=requestAnimationFrame(begin);else finish();
})();
