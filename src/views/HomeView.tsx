import React, { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { MOTION } from '../config/motion';
import type { RouteId } from '../config/tokens';
import { audioEngine } from '../engine/AudioEngine';

interface HomeViewProps {
  onNavigate: (route: RouteId) => void;
  reducedMotion: boolean;
  hasInteracted: boolean;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  reducedMotion,
  hasInteracted,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);

  const liquidRef = useRef({
    active: false,
    rafId: 0,
    lastTime: 0,
    elapsed: 0,
    intensity: 0,
    targetIntensity: 0,
    x: 50, // %
    y: 50, // %
    targetX: 50,
    targetY: 50,
    vel: 0,
    lastClientX: 0,
    lastClientY: 0,
    touchTimer: 0,
  });

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;
    gsap.fromTo(
      containerRef.current.children,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.85, stagger: 0.08, ease: MOTION.easeOutExpo }
    );
  }, [reducedMotion]);

  const stopLoop = useCallback(() => {
    const st = liquidRef.current;
    if (st.rafId) {
      cancelAnimationFrame(st.rafId);
      st.rafId = 0;
    }
    if (st.touchTimer) {
      window.clearTimeout(st.touchTimer);
      st.touchTimer = 0;
    }
    const el = titleRef.current;
    if (el) {
      el.classList.remove('is-liquid-active');
      el.style.filter = '';
      el.style.removeProperty('--liq-x');
      el.style.removeProperty('--liq-y');
      el.style.removeProperty('--liq-o');
    }
    dispRef.current?.setAttribute('scale', '0');
    st.active = false;
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      stopLoop();
    }
    return () => stopLoop();
  }, [reducedMotion, stopLoop]);

  const startLoop = useCallback(() => {
    const st = liquidRef.current;
    if (st.rafId || reducedMotion) return;
    st.lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - st.lastTime) / 1000);
      st.lastTime = now;
      st.elapsed += dt;

      const damp = 1 - Math.exp(-8.5 * dt);
      const fadeDamp = 1 - Math.exp(-5.5 * dt);

      st.x += (st.targetX - st.x) * damp;
      st.y += (st.targetY - st.y) * damp;
      st.intensity += (st.targetIntensity - st.intensity) * fadeDamp;
      st.vel *= 1 - Math.exp(-7.0 * dt);

      const el = titleRef.current;
      if (st.intensity <= 0.004 && st.targetIntensity === 0) {
        st.intensity = 0;
        st.rafId = 0;
        stopLoop();
        return;
      }

      if (el) {
        if (!st.active) {
          st.active = true;
          el.classList.add('is-liquid-active');
          el.style.filter = 'url(#hero-liquid-filter)';
        }

        const speedBoost = Math.min(1, st.vel * 0.04);
        const organicWave = 0.9 + 0.1 * Math.sin(st.elapsed * 2.4);
        // Restrained liquid-glass refraction: preserves thin serif strokes & legibility
        const scale = (1.8 + speedBoost * 2.4) * st.intensity * organicWave;

        const freqX = (0.0065 + speedBoost * 0.0035 + Math.sin(st.elapsed * 1.4) * 0.0008).toFixed(4);
        const freqY = (0.012 + speedBoost * 0.0045 + Math.cos(st.elapsed * 1.2) * 0.0008).toFixed(4);

        turbRef.current?.setAttribute('baseFrequency', `${freqX} ${freqY}`);
        dispRef.current?.setAttribute('scale', scale.toFixed(2));

        el.style.setProperty('--liq-x', `${st.x.toFixed(1)}%`);
        el.style.setProperty('--liq-y', `${st.y.toFixed(1)}%`);
        el.style.setProperty('--liq-o', (st.intensity * 0.92).toFixed(3));
      }

      st.rafId = requestAnimationFrame(tick);
    };

    st.rafId = requestAnimationFrame(tick);
  }, [reducedMotion, stopLoop]);

  const updatePointerTarget = (clientX: number, clientY: number) => {
    const el = titleRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(100, ((clientX - rect.left) / Math.max(1, rect.width)) * 100));
    const py = Math.max(0, Math.min(100, ((clientY - rect.top) / Math.max(1, rect.height)) * 100));
    const st = liquidRef.current;
    const dist = Math.hypot(clientX - st.lastClientX, clientY - st.lastClientY);
    st.vel = Math.min(32, st.vel * 0.65 + dist * 0.35);
    st.lastClientX = clientX;
    st.lastClientY = clientY;
    st.targetX = px;
    st.targetY = py;
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLHeadingElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const st = liquidRef.current;
    st.lastClientX = e.clientX;
    st.lastClientY = e.clientY;
    updatePointerTarget(e.clientX, e.clientY);
    st.targetIntensity = 1;
    startLoop();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLHeadingElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    updatePointerTarget(e.clientX, e.clientY);
    liquidRef.current.targetIntensity = 1;
    startLoop();
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLHeadingElement>) => {
    if (e.pointerType === 'touch') return;
    liquidRef.current.targetIntensity = 0;
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLHeadingElement>) => {
    if (reducedMotion || e.touches.length === 0) return;
    const touch = e.touches[0];
    const st = liquidRef.current;
    if (st.touchTimer) window.clearTimeout(st.touchTimer);
    st.lastClientX = touch.clientX;
    st.lastClientY = touch.clientY;
    updatePointerTarget(touch.clientX, touch.clientY);
    st.vel = 14;
    st.targetIntensity = 1;
    startLoop();
    st.touchTimer = window.setTimeout(() => {
      st.targetIntensity = 0;
    }, 480);
  };

  return (
    <section id="section-index" className="view-home" aria-label="Aaryavart Ventures Introduction">
      {/* Lightweight SVG displacement filter (inactive / scale=0 when idle) */}
      <svg className="liquid-filter-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter
            id="hero-liquid-filter"
            x="-12%"
            y="-18%"
            width="124%"
            height="136%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.0065 0.012"
              numOctaves="1"
              seed="3"
              result="noise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div ref={containerRef} className="home-hero">
        <p className="home-hero__eyebrow">MARKETING · TECHNOLOGY · FILMS</p>
        <h1
          ref={titleRef}
          className="home-hero__title"
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onTouchStart={handleTouchStart}
        >
          <span className="home-hero__serif">Crafting the</span>
          <span className="home-hero__sans">unmistakable</span>
        </h1>

        <div className="home-hero__actions">
          <button
            type="button"
            className="btn-pill btn-pill--primary"
            onClick={() => {
              audioEngine.playClick();
              onNavigate('projects');
            }}
            onMouseEnter={() => audioEngine.playHover()}
          >
            <span>View our work</span>
            <span aria-hidden="true">↘</span>
          </button>
        </div>
      </div>

      <p
        className={`home-drag-hint ${hasInteracted ? 'is-dismissed' : ''}`}
        aria-hidden="true"
      >
        DRAG TO ORBIT · MOVE TO EXPLORE
      </p>
    </section>
  );
};
