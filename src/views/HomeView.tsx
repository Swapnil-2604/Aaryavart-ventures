import React, { useEffect, useRef } from 'react';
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

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;
    gsap.fromTo(
      containerRef.current.children,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.85, stagger: 0.08, ease: MOTION.easeOutExpo }
    );
  }, [reducedMotion]);

  return (
    <section className="view-home" aria-label="Aaryavart Ventures Introduction">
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

      <p
        className={`home-drag-hint ${hasInteracted ? 'is-dismissed' : ''}`}
        aria-hidden="true"
      >
        DRAG TO ORBIT · MOVE TO EXPLORE
      </p>
    </section>
  );
};
