import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config/motion';
import type { RouteId } from '../config/tokens';
import { audioEngine } from '../engine/AudioEngine';

gsap.registerPlugin(ScrollTrigger);

const HeroStudioCanvas = lazy(() =>
  import('../components/HeroStudioCanvas').then((m) => ({ default: m.HeroStudioCanvas }))
);

function canUseWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

interface HomeViewProps {
  onNavigate: (route: RouteId) => void;
  reducedMotion: boolean;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  reducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);

  const [webglEnabled] = useState(() => canUseWebGL());
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Initial headline entrance + scroll progress tracking for 3D camera
  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      if (!reducedMotion && containerRef.current) {
        gsap.fromTo(
          containerRef.current.children,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, stagger: 0.08, ease: MOTION.easeOutExpo }
        );
      }

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Normalized pointer tracking for subtle 3D studio parallax
  useEffect(() => {
    if (reducedMotion) return;
    const sec = sectionRef.current;
    if (!sec) return;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerRef.current.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerRef.current.y = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const onPointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const t = e.touches[0];
      pointerRef.current.x = (t.clientX / Math.max(1, window.innerWidth) - 0.5) * 1.4;
      pointerRef.current.y = -(t.clientY / Math.max(1, window.innerHeight) - 0.5) * 1.4;
    };

    sec.addEventListener('pointermove', onPointerMove, { passive: true });
    sec.addEventListener('pointerleave', onPointerLeave);
    sec.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      sec.removeEventListener('pointermove', onPointerMove);
      sec.removeEventListener('pointerleave', onPointerLeave);
      sec.removeEventListener('touchmove', onTouchMove);
    };
  }, [reducedMotion]);

  return (
    <section
      id="section-index"
      ref={sectionRef}
      className="view-home"
      aria-label="Aaryavart Ventures Studio"
    >
      {/* Authentic Aaryavart Ventures Studio 3D Parallax & Fallback Layer */}
      <div className="home-backdrop" aria-hidden="true">
        <div className="home-backdrop__media">
          <picture>
            <source
              media="(max-width: 768px)"
              srcSet="/assets/studio/layers/hero-mobile-composite.webp"
              type="image/webp"
            />
            <source srcSet="/assets/studio/hero-studio-interview.webp" type="image/webp" />
            <img
              src="/assets/studio/hero-studio-interview.jpg"
              alt="Aaryavart Ventures podcast and interview production studio"
              width={isMobile ? 1088 : 1688}
              height={isMobile ? 1552 : 932}
              fetchPriority="high"
              decoding="async"
              className="home-backdrop__img"
            />
          </picture>
        </div>

        {webglEnabled && (
          <div className={`home-backdrop__r3f ${canvasReady ? 'is-ready' : ''}`}>
            <Suspense fallback={null}>
              <HeroStudioCanvas
                pointerRef={pointerRef}
                scrollProgressRef={scrollProgressRef}
                reducedMotion={reducedMotion}
                isMobile={isMobile}
                onReady={() => setCanvasReady(true)}
              />
            </Suspense>
          </div>
        )}

        <div className="home-backdrop__grade" />
      </div>

      <div ref={containerRef} className="home-hero">
        <p className="home-hero__eyebrow">MARKETING · TECHNOLOGY · FILMS</p>
        <h1 className="home-hero__title">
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
    </section>
  );
};
