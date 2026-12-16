import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config/motion';
import { PRODUCTION_SECTION_ENABLED, PRODUCTION_VERTICALS } from '../data/production';
import { audioEngine } from '../engine/AudioEngine';

gsap.registerPlugin(ScrollTrigger);

interface ProductionViewProps {
  onRequestEnquiry: (serviceName: string) => void;
  reducedMotion: boolean;
}

export const ProductionView: React.FC<ProductionViewProps> = ({
  onRequestEnquiry,
  reducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!PRODUCTION_SECTION_ENABLED || reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.production-reveal', {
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

  if (!PRODUCTION_SECTION_ENABLED) {
    return null;
  }

  return (
    <section
      id="section-production"
      ref={sectionRef}
      className="view-production"
      aria-label="Production Capabilities"
      data-no-drag="true"
    >
      <div className="production-inner">
        <div className="production-header production-reveal">
          <div>
            <p className="production-eyebrow">PRODUCTION CAPABILITIES</p>
            <h2 className="production-heading">
              <span className="production-heading__serif">From concept</span>{' '}
              <span className="production-heading__sans">to final frame.</span>
            </h2>
          </div>
          <p className="production-lead">
            Six creative verticals spanning films, events, social media, AI visual experiments, webinars, and podcasts—built for businesses and independent productions alike.
          </p>
        </div>

        <div className="production-grid">
          {PRODUCTION_VERTICALS.map((item) => (
            <article key={item.id} className="production-card production-reveal">
              <div className="production-card__media">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt || item.title}
                    loading="lazy"
                    decoding="async"
                    className="production-card__img"
                  />
                ) : (
                  <div className="production-card__dev-frame" aria-label="Temporary development placeholder">
                    <span className="production-card__dev-tag">
                      DEV PLACEHOLDER · {item.vertical.toUpperCase()} STILL PENDING
                    </span>
                    <span className="production-card__dev-index">{item.index}</span>
                  </div>
                )}
              </div>

              <div className="production-card__body">
                <span className="production-card__scope">{item.scope}</span>
                <h3 className="production-card__title">{item.title}</h3>
                <p className="production-card__summary">{item.summary}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="production-footer production-reveal">
          <button
            type="button"
            className="btn-pill btn-pill--primary"
            onClick={() => {
              audioEngine.playClick();
              onRequestEnquiry('Commercial & Corporate Films');
            }}
          >
            <span>Discuss a production</span>
            <span aria-hidden="true">↘</span>
          </button>
        </div>
      </div>
    </section>
  );
};
