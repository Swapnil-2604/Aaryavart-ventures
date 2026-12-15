import React, { useEffect, useRef, useState } from 'react';
import { MOTION } from '../config/motion';
import type { RouteId } from '../config/tokens';

interface CustomCursorProps {
  reducedMotion: boolean;
  currentRoute: RouteId;
}

export const CustomCursor: React.FC<CustomCursorProps> = ({ reducedMotion, currentRoute }) => {
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<'idle' | 'hover' | 'view' | 'drag'>('idle');
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    setEnabled(fine);
    if (!fine) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const current = { x: target.x, y: target.y };
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      const el = e.target as HTMLElement | null;
      if (el?.closest('.project-card')) {
        setMode('view');
        setLabel('VIEW');
      } else if (el?.closest('a, button, [role="button"]')) {
        setMode('hover');
        setLabel('');
      } else {
        setMode((prev) => (prev === 'drag' ? 'drag' : 'idle'));
        setLabel((prev) => (prev === 'DRAG' ? 'DRAG' : ''));
      }
    };

    const onDown = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el?.closest('a, button, [role="button"], .project-card, [data-no-drag="true"]')) {
        setMode('drag');
        setLabel('DRAG');
      }
    };

    const onUp = () => {
      setMode('idle');
      setLabel('');
    };

    const loop = () => {
      current.x += (target.x - current.x) * MOTION.cursorLerp;
      current.y += (target.y - current.y) * MOTION.cursorLerp;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [reducedMotion]);

  if (!enabled) return null;

  const isLight = currentRoute === 'projects';

  return (
    <div
      ref={ringRef}
      className={`custom-cursor mode-${mode} ${isLight ? 'is-light' : ''}`}
      aria-hidden="true"
    >
      {label && <span className="custom-cursor__label">{label}</span>}
    </div>
  );
};
