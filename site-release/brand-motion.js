/** Optional homepage hover trace; never creates a loading screen. */
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pointer = matchMedia('(hover: hover) and (pointer: fine)');
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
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
