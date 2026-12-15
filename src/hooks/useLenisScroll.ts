import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

export function useLenisScroll(
  containerRef: React.RefObject<HTMLElement | null>,
  enabled: boolean,
  onScroll?: (scrollTop: number, velocity: number) => void
) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!enabled || !el) return;

    const lenis = new Lenis({
      wrapper: el,
      content: el.firstElementChild as HTMLElement | undefined,
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenisRef.current = lenis;

    if (onScroll) {
      lenis.on('scroll', (e: { scroll: number; velocity: number }) => {
        onScroll(e.scroll, e.velocity);
      });
    }

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [containerRef, enabled, onScroll]);

  return lenisRef;
}
