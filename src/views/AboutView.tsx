import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config/motion';
import type { RouteId } from '../config/tokens';
import { audioEngine } from '../engine/AudioEngine';

gsap.registerPlugin(ScrollTrigger);

interface AboutViewProps {
  onNavigate: (route: RouteId) => void;
  reducedMotion: boolean;
}

const PILLARS = [
  {
    num: '01',
    title: 'Brand & Growth Systems',
    text: 'Positioning, creative campaigns, social ecosystems, and performance marketing built to cut through noise.',
  },
  {
    num: '02',
    title: 'Interactive Web & Automation',
    text: 'Custom websites, e-commerce architectures, web applications, and workflow automation engineered for precision.',
  },
  {
    num: '03',
    title: 'Cinema & Original Production',
    text: 'Commercial and corporate films, event cinema, studio podcasts, photography, and experimental AI filmmaking.',
  },
];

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
          <p className="about-eyebrow">WHO WE ARE</p>
          <h2 className="about-heading">
            <span className="about-heading__serif">An independent creative studio.</span>{' '}
            <span className="about-heading__sans">From the first idea to the final frame.</span>
          </h2>
          <p className="about-body">
            Aaryavart Ventures is an integrated digital marketing, technology, and creative production company. We partner with ambitious businesses and individual clients—while producing our own independent films and visual experiments.
          </p>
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
          {PILLARS.map((p) => (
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
