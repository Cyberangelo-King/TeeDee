import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const nativeScrollTargets = 'dialog, #scene-shell, textarea, select, [contenteditable], [data-lenis-prevent]';

export function mountTeedeeMotion(section: HTMLElement) {
  let lenis: Lenis | undefined;
  let tick: ((time: number) => void) | undefined;
  let removeFocusListener: (() => void) | undefined;
  let removeNativeScrollListener: (() => void) | undefined;
  const context = gsap.context(() => {
    const chapters = section.querySelectorAll<HTMLElement>('[data-walk-chapter]');
    for (const chapter of chapters) {
      const detail = chapter.querySelector<HTMLElement>('[data-walk-diagram]');
      const rule = chapter.querySelector<HTMLElement>('[data-walk-rule]');
      if (!detail || !rule) continue;

      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: chapter,
          start: 'top 91%',
          end: 'center 57%',
          scrub: .32,
          invalidateOnRefresh: true,
        },
      })
        .fromTo(detail, { y: 10 }, { y: 0 }, 0)
        .fromTo(rule, { scaleX: .24 }, { scaleX: 1 }, 0);
    }

    // Native touch and keyboard scrolling, fragment anchors, modal scroll and
    // canvas gestures remain in charge. Only desktop wheel scrolling is eased.
    if (window.matchMedia('(any-pointer: fine)').matches) {
      lenis = new Lenis({
        autoRaf: false,
        smoothWheel: true,
        syncTouch: false,
        anchors: false,
        stopInertiaOnNavigate: true,
        lerp: .13,
        prevent: (node) => node.matches(nativeScrollTargets),
        virtualScroll: () => !document.querySelector('dialog[open]'),
      });
      lenis.on('scroll', () => ScrollTrigger.update());
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);

      // Stop residual wheel travel before focus reveal, keyboard or hash changes.
      const cancel = () => { lenis?.stop(); lenis?.start(); };
      const cancelForKey = (event: KeyboardEvent) => {
        if (['ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', ' '].includes(event.key)) {
          cancel();
        }
      };
      document.addEventListener('focusin', cancel);
      removeFocusListener = () => document.removeEventListener('focusin', cancel);
      window.addEventListener('hashchange', cancel);
      document.addEventListener('keydown', cancelForKey);
      removeNativeScrollListener = () => {
        window.removeEventListener('hashchange', cancel);
        document.removeEventListener('keydown', cancelForKey);
      };
      section.dataset.wheelSmoothing = 'lenis';
    }
  }, section);
  section.dataset.motionState = 'ready';

  return () => {
    removeFocusListener?.();
    removeNativeScrollListener?.();
    if (tick) gsap.ticker.remove(tick);
    lenis?.destroy();
    context.revert();
    delete section.dataset.wheelSmoothing;
    delete section.dataset.motionState;
  };
}
