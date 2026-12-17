import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config/motion';
import type { RouteId } from '../config/tokens';
import { ABOUT_CONTENT } from '../data/about';
import { audioEngine } from '../engine/AudioEngine';

gsap.registerPlugin(ScrollTrigger);

interface AboutViewProps {
  onNavigate: (route: RouteId) => void;
  reducedMotion: boolean;
}

export const AboutView: React.FC<AboutViewProps> = ({ onNavigate, reducedMotion }) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.about-reveal', {
        y: MOTION.revealDistance,
        opacity: 0,
        duration: MOTION.revealDuration,
        stagger: MOTION.revealStagger,
        ease: MOTION.easeOutQuart,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: MOTION.scrollTriggerStart,
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="section-about"
      ref={sectionRef}
      className="view-about"
      aria-label="About Aaryavart Ventures"
      data-no-drag="true"
    >
      <div className="about-inner">
        <div className="about-lead about-reveal">
          <p className="about-eyebrow">{ABOUT_CONTENT.eyebrow}</p>
          <h2 className="about-heading">
            <span className="about-heading__serif">{ABOUT_CONTENT.headlineSerif}</span>{' '}
            <span className="about-heading__sans">{ABOUT_CONTENT.headlineSans}</span>
          </h2>
          <p className="about-body">{ABOUT_CONTENT.summary}</p>

          <div className="about-mission-vision">
            <div>
              <span className="about-mv__label">MISSION</span>
              <p className="about-mv__text">{ABOUT_CONTENT.mission}</p>
            </div>
            <div>
              <span className="about-mv__label">VISION</span>
              <p className="about-mv__text">{ABOUT_CONTENT.vision}</p>
            </div>
          </div>

          <div className="about-media-frame">
            <img
              src={ABOUT_CONTENT.images.clapper}
              alt="Film clapperboard on set at Aaryavart Ventures"
              loading="lazy"
              decoding="async"
              className="about-media-frame__img"
            />
          </div>

          <button
            type="button"
            className="btn-pill btn-pill--ghost"
            onClick={() => {
              audioEngine.playClick();
              onNavigate('divisions');
            }}
          >
            <span>Explore our divisions</span>
            <span aria-hidden="true">↘</span>
          </button>
        </div>

        <div className="about-pillars">
          {ABOUT_CONTENT.reasons.map((p) => (
            <article key={p.num} className="about-pillar about-reveal">
              <span className="about-pillar__num">{p.num}</span>
              <h3 className="about-pillar__title">{p.title}</h3>
              <p className="about-pillar__text">{p.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
