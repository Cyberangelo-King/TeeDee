import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
const nativeTargets = 'dialog, #scene-shell, textarea, select, [contenteditable], [data-lenis-prevent]';
const mediaMobile = '(max-width:760px)';

export function mountTeedeeMotion(root: HTMLElement) {
  let lenis: Lenis | undefined;
  let tick: ((time: number) => void) | undefined;
  let filterObserver: MutationObserver | undefined;
  let refreshFrame = 0;
  let removeNativeListeners: (() => void) | undefined;
  const walkthrough = root.querySelector<HTMLElement>('[data-teedee-walkthrough]');
  const hero = root.querySelector<HTMLElement>('[data-motion-hero]');
  const coarse = () => matchMedia(mediaMobile).matches;
  const requestRefresh = () => {
    if (!refreshFrame) refreshFrame = requestAnimationFrame(() => {
      refreshFrame = 0;
      ScrollTrigger.refresh();
    });
  };

  const context = gsap.context(() => {
    if (hero) {
      const photograph = hero.querySelector<HTMLElement>('.hero-image img');
      const scan = hero.querySelector<HTMLElement>('[data-motion-scan]');
      const headline = hero.querySelector<HTMLElement>('[data-motion-headline]');
      const rail = hero.querySelector<HTMLElement>('[data-motion-rail]');
      if (photograph) {
        gsap.fromTo(photograph,
          { scale: () => coarse() ? 1.08 : 1.09, yPercent: 0 },
          {
            scale: () => coarse() ? 1.17 : 1.24,
            yPercent: () => coarse() ? 6 : 10,
            ease: 'none',
            scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .85, invalidateOnRefresh: true },
          },
        );
      }
      if (!location.hash && scrollY < Math.min(200, innerHeight / 4)) {
        const arrival = gsap.timeline({ defaults: { ease: 'power3.out' } });
        if (headline) arrival.fromTo(headline,
          { y: 22, opacity: .69, clipPath: 'inset(0 0 9% 0)' },
          { y: 0, opacity: 1, clipPath: 'inset(0 0 0% 0)', clearProps: 'clipPath,transform,opacity', duration: .8 }, 0,
        );
        if (rail) arrival.fromTo(rail, { y: 14, opacity: .8 },
          { y: 0, opacity: 1, clearProps: 'transform,opacity', duration: .62 }, .18);
        if (scan) arrival.fromTo(scan, { xPercent: -38, opacity: 0 },
          { xPercent: 52, keyframes: [{ opacity: .8 }, { opacity: 0 }], duration: 1.12, ease: 'power2.inOut' }, 0);
      }
    }

    for (const target of root.querySelectorAll<HTMLElement>('[data-motion-parallax]')) {
      const frame = target.closest<HTMLElement>('[data-motion-frame]') ?? target.parentElement;
      if (!frame) continue;
      gsap.fromTo(target,
        { scale: () => coarse() ? 1.11 : 1.2, yPercent: () => coarse() ? -4 : -7 },
        {
          scale: () => coarse() ? 1.11 : 1.2, yPercent: () => coarse() ? 4 : 7, ease: 'none',
          scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: .7, invalidateOnRefresh: true },
        },
      );
    }
    for (const target of root.querySelectorAll<HTMLElement>('[data-motion-reveal]')) {
      gsap.fromTo(target, { y: () => coarse() ? 16 : 28, opacity: .77 },
        {
          y: 0, opacity: 1, duration: .58, ease: 'power3.out', clearProps: 'transform,opacity',
          scrollTrigger: { trigger: target, start: 'top 94%', once: true },
        },
      );
    }

    if (walkthrough) {
      const chapters = walkthrough.querySelectorAll<HTMLElement>('[data-walk-chapter]');
      for (const chapter of chapters) {
        const copy = chapter.querySelector<HTMLElement>('[data-walk-copy]');
        const diagram = chapter.querySelector<SVGSVGElement>('[data-walk-diagram]');
        const halo = chapter.querySelector<SVGElement>('.diagram-halo');
        const rule = chapter.querySelector<HTMLElement>('[data-walk-rule]');
        if (!copy || !diagram || !rule) continue;
        const activate = () => {
          for (const sibling of chapters) sibling.toggleAttribute('data-walk-current', sibling === chapter);
        };
        const story = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: chapter, start: 'top 91%', end: 'center 49%',
            scrub: .48, invalidateOnRefresh: true,
            onEnter: activate, onEnterBack: activate,
          },
        });
        story.fromTo(copy, { x: () => coarse() ? -8 : -17, opacity: .81 }, { x: 0, opacity: 1 }, 0)
          .fromTo(diagram, { y: () => coarse() ? 20 : 36, rotation: -8, scale: .86 }, { y: 0, rotation: 0, scale: 1 }, 0)
          .fromTo(rule, { scaleX: .06 }, { scaleX: 1 }, .16);
        if (halo) story.fromTo(halo, { scale: .2, opacity: .3 }, { scale: 1, opacity: 1 }, .24);
      }
    }

    const services = root.querySelector<HTMLElement>('[data-motion-services]');
    if (services) {
      for (const [index, service] of [...services.querySelectorAll<HTMLElement>('[data-motion-service]')].entries()) {
        gsap.fromTo(service, { x: () => coarse() ? 6 : (index % 2 ? -16 : 16), y: 13, opacity: .76 },
          {
            x: 0, y: 0, opacity: 1, duration: .48, ease: 'power3.out', clearProps: 'transform,opacity',
            scrollTrigger: { trigger: service, start: 'top 97%', once: true, invalidateOnRefresh: true },
          },
        );
      }
      filterObserver = new MutationObserver(requestRefresh);
      filterObserver.observe(services, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
    }

    // Desktop wheel smoothing only: no interception of native touch, links,
    // keyboard focus, form/modal scrolling, or Three.js explorer gestures.
    if (hero && matchMedia('(any-pointer: fine)').matches) {
      lenis = new Lenis({
        autoRaf: false, smoothWheel: true, syncTouch: false, anchors: false,
        stopInertiaOnNavigate: true, lerp: .13,
        prevent: (node) => node.matches(nativeTargets),
        virtualScroll: () => !document.querySelector('dialog[open]'),
      });
      lenis.on('scroll', () => ScrollTrigger.update());
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      const cancel = () => { lenis?.stop(); lenis?.start(); };
      const cancelForKey = (event: KeyboardEvent) => {
        if (['ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', ' '].includes(event.key)) cancel();
      };
      document.addEventListener('focusin', cancel);
      document.addEventListener('keydown', cancelForKey);
      window.addEventListener('hashchange', cancel);
      removeNativeListeners = () => {
        document.removeEventListener('focusin', cancel);
        document.removeEventListener('keydown', cancelForKey);
        window.removeEventListener('hashchange', cancel);
      };
      (walkthrough ?? root).dataset.wheelSmoothing = 'lenis';
    }
  }, root);

  root.dataset.motionState = 'ready';
  if (walkthrough) walkthrough.dataset.motionState = 'ready';

  return () => {
    if (refreshFrame) cancelAnimationFrame(refreshFrame);
    filterObserver?.disconnect();
    removeNativeListeners?.();
    if (tick) gsap.ticker.remove(tick);
    lenis?.destroy();
    context.revert();
    for (const chapter of root.querySelectorAll('[data-walk-current]')) chapter.removeAttribute('data-walk-current');
    delete (walkthrough ?? root).dataset.wheelSmoothing;
    if (walkthrough) delete walkthrough.dataset.motionState;
    delete root.dataset.motionState;
  };
}
