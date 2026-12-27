/**
 * TeeDee Logo Construction — a three-second, bounded brand moment.
 * The actual first-party logo is sampled from the already-rendered header image.
 * No new image request, renderer dependency, scroll lock or hidden hero.
 */
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pointer = matchMedia('(hover: hover) and (pointer: fine)');
const hero = document.querySelector('[data-motion-hero]');
const logo = document.querySelector('.site-header .brand img');
const SESSION_KEY = 'td-brand-construction-v1';
const DURATION = 3000;
const initialNavigation = !location.hash && scrollY < 120;
const connection = navigator.connection;
const lite = () => innerWidth <= 760 || connection?.saveData ||
  /^(slow-2g|2g|3g)$/.test(connection?.effectiveType || '') ||
  (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
const ease = (n) => 1 - (1 - n) ** 3;
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

let art, canvas, ctx, control, dots = [], frame = 0, endTimer = 0;
let started = 0, active = false, automatic = false, resized = false;
let size = {w:1,h:1,dpr:1};
let mounted = false;
function stopConstruction() {
  cancelAnimationFrame(frame);
  clearTimeout(endTimer);
  frame = endTimer = 0;
  active = false;
  if (art) {
    art.hidden = true;
    art.removeAttribute('data-playing');
    art.removeAttribute('data-phase');
    art.style.opacity = '';
  }
  if (canvas) { canvas.width = 1; canvas.height = 1; }
  dots = [];
  if (control) {
    control.textContent = 'Play logo intro';
    control.setAttribute('aria-label','Play TeeDee logo construction');
  }
}
function resize() {
  if (!canvas || !art || art.hidden) return;
  const bounds = canvas.getBoundingClientRect();
  const w = Math.max(1,bounds.width), h = Math.max(1,bounds.height);
  const dpr = Math.min(window.devicePixelRatio || 1,lite()?1:1.5);
  size = {w,h,dpr};
  canvas.width = Math.round(w*dpr);
  canvas.height = Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
function prepareDots() {
  const grid = document.createElement('canvas');
  grid.width = lite() ? 68 : 94;
  grid.height = Math.round(grid.width * logo.naturalHeight / logo.naturalWidth);
  const gridContext = grid.getContext('2d',{willReadFrequently:true});
  if (!gridContext) return [];
  gridContext.drawImage(logo,0,0,grid.width,grid.height);
  const pixels = gridContext.getImageData(0,0,grid.width,grid.height).data;
  const result = [];
  for (let y=0;y<grid.height;y++) for(let x=0;x<grid.width;x++) {
    const i = (y*grid.width+x)*4;
    const [r,g,b,a] = pixels.slice(i,i+4);
    if(a<125 || (Math.min(r,g,b)>241 && Math.max(r,g,b)-Math.min(r,g,b)<12)) continue;
    const n=y*grid.width+x;
    const ux=(x+.5)/grid.width, uy=(y+.5)/grid.height;
    const delay = clamp(uy*.56+hash(n)*.22+(Math.abs(ux-.5)*.34));
    result.push({ux,uy,delay,
      color:`rgb(${r},${g},${b})`,
      highlight:`rgb(${Math.min(255,r+38)},${Math.min(255,g+38)},${Math.min(255,b+38)})`,
      shadow:`rgb(${Math.round(r*.65)},${Math.round(g*.65)},${Math.round(b*.65)})`,
      ox:(hash(n+31)-.5)*.95, oy:(hash(n+71)-.5)*.95, z:.5+hash(n+19)*.8
    });
  }
  return {items:result,gw:grid.width,gh:grid.height};
}
function face(points,color) {
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
  ctx.closePath();ctx.fill();
}
function draw(timestamp) {
  if(!active || document.hidden || motion.matches) { stopConstruction(); return; }
  if(resized){resized=false;resize();}
  const t=clamp((timestamp-started)/DURATION);
  const {w,h}=size;
  const width=Math.min(w*.88,h*.76*logo.naturalWidth/logo.naturalHeight);
  const height=width*logo.naturalHeight/logo.naturalWidth;
  const left=(w-width)/2, top=(h-height)/2;
  ctx.globalAlpha=1;
  ctx.clearRect(0,0,w,h);
  const exact = clamp((t-.69)/.17);
  const built = dots.items;
  const sx=width/dots.gw, sy=height/dots.gh;
  const pixelW=Math.max(1,sx*.92), pixelH=Math.max(1,sy*.92);
  art.dataset.phase = t<.27?'aligning':t<.7?'constructing':'resolved';
  ctx.globalAlpha = 1-exact;
  for(const d of built) {
    const p = clamp((t-d.delay*.29)/.60);
    if(p<=0) continue;
    const v = ease(p), rem=1-v;
    // A shallow isometric projection: objects travel from positive depth and
    // lose the artificial side faces as they register to the exact logo plane.
    const depth=rem*d.z*Math.min(w,h)*.18;
    const x=left+d.ux*width + d.ox*w*.47*rem + depth*.38-pixelW/2;
    const y=top+d.uy*height+d.oy*h*.45*rem-depth*.72-pixelH/2;
    const edge=Math.max(0,Math.min(6,depth*.21));
    const e=-edge*.62;
    if(edge>.25){
      face([x,y,x+edge,y+e,x+pixelW+edge,y+e,x+pixelW,y],d.highlight);
      face([x+pixelW,y,x+pixelW+edge,y+e,x+pixelW+edge,y+pixelH+e,x+pixelW,y+pixelH],d.shadow);
    }
    ctx.fillStyle=d.color;
    ctx.fillRect(x,y,pixelW+.2,pixelH+.2);
  }
  // The end frame is the exact existing logo, not an approximation.
  if(exact>0){ctx.globalAlpha=exact;ctx.drawImage(logo,left,top,width,height);}
  ctx.globalAlpha=1;
  art.style.opacity = String(1-clamp((t-.88)/.12));
  if(t<1) frame=requestAnimationFrame(draw); else stopConstruction();
}
function begin(isAutomatic=false) {
  if(active || !mounted || !logo.complete || !logo.naturalWidth || motion.matches || document.hidden) return;
  if (isAutomatic && (location.hash || scrollY>120 || performance.now()>1800 || connection?.saveData)) return;
  if (isAutomatic) {
    try { if (sessionStorage.getItem(SESSION_KEY)) return; sessionStorage.setItem(SESSION_KEY,'1'); }
    catch { return; } // storage blocked: no repeated automatic runs
  }
  automatic=isAutomatic;
  try {
    dots=prepareDots();
    if(!dots.items?.length) return;
    art.hidden=false; art.style.opacity='1';art.dataset.playing='true';
    resize();
    if (!ctx) throw new Error('Canvas unavailable');
    active=true;
    control.textContent='Skip intro';control.setAttribute('aria-label','Skip TeeDee logo construction');
    started=performance.now();
    frame=requestAnimationFrame(draw);
    // A separate deadline fails open even if animation frames are delayed.
    endTimer=setTimeout(stopConstruction,DURATION+150);
  } catch { stopConstruction(); }
}
function mount() {
  if(mounted || !hero || !logo || !logo.complete || !logo.naturalWidth || motion.matches) return;
  art=document.createElement('div');art.className='td-brand-art';art.hidden=true;art.setAttribute('aria-hidden','true');
  canvas=document.createElement('canvas');art.append(canvas);
  ctx=canvas.getContext('2d',{alpha:true});
  if (!ctx) return;
  control=document.createElement('button');control.type='button';control.className='td-brand-control';control.textContent='Play logo intro';control.setAttribute('aria-label','Play TeeDee logo construction');
  control.addEventListener('click',()=>active?stopConstruction():begin(false));
  hero.append(art);
  (hero.querySelector('.hero-copy') || hero).append(control);mounted=true;
  if(initialNavigation) begin(true);
}
function synchronize() {
  if(motion.matches) { stopConstruction();if(control)control.hidden=true; }
  else { mount(); if(control)control.hidden=false; }
}
if (hero && logo) {
  if(logo.complete && logo.naturalWidth) mount();
  else logo.addEventListener('load',mount,{once:true});
  motion.addEventListener('change',synchronize);
  window.addEventListener('resize',()=>{if(active)resized=true;},{passive:true});
  window.addEventListener('pagehide',stopConstruction);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopConstruction();});
  // Don't launch over a visitor who has already engaged with the page.
  window.addEventListener('scroll',()=>{if(active && automatic && scrollY>160)stopConstruction();},{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && active)stopConstruction();});
}
// Restrained interactive circuit glint, local only. Transforms no controls;
// CSS defaults remain fully legible and the cursor always stays native.
const targets = document.querySelectorAll('.hero, .audience-link, .service-row');
for (const el of targets) {
  let pending=0, px=50, py=50;
  const reset=()=>{ cancelAnimationFrame(pending);pending=0;el.removeAttribute('data-td-glint');el.style.removeProperty('--td-x');el.style.removeProperty('--td-y'); };
  el.addEventListener('pointermove',e=>{
    if(motion.matches || !pointer.matches || e.pointerType!=='mouse')return;
    const b=el.getBoundingClientRect();
    px=clamp((e.clientX-b.left)/b.width)*100;py=clamp((e.clientY-b.top)/b.height)*100;
    if(!pending) pending=requestAnimationFrame(()=>{pending=0;el.style.setProperty('--td-x',`${px}%`);el.style.setProperty('--td-y',`${py}%`);el.setAttribute('data-td-glint','');});
  },{passive:true});
  el.addEventListener('pointerleave',reset);
  motion.addEventListener('change',reset);
  window.addEventListener('pagehide',reset);
}
