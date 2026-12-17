import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config/motion';
import { STUDIO_CONTENT } from '../data/studio';
import { audioEngine } from '../engine/AudioEngine';

gsap.registerPlugin(ScrollTrigger);

interface StudioViewProps {
  onRequestEnquiry: (serviceName: string) => void;
  reducedMotion: boolean;
}

export const StudioView: React.FC<StudioViewProps> = ({
  onRequestEnquiry,
  reducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.studio-reveal', {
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
      id="section-studio"
      ref={sectionRef}
      className="view-studio"
      aria-label="Our Studio Facilities"
      data-no-drag="true"
    >
      <div className="studio-inner">
        <div className="studio-header studio-reveal">
          <div>
            <p className="studio-eyebrow">{STUDIO_CONTENT.eyebrow}</p>
            <h2 className="studio-heading">{STUDIO_CONTENT.heading}</h2>
          </div>
          <p className="studio-lead">{STUDIO_CONTENT.subtitle}</p>
        </div>

        <div className="studio-grid">
          {STUDIO_CONTENT.facilities.map((room) => (
            <article key={room.id} className="studio-card studio-reveal">
              <div className="studio-card__media">
                <img
                  src={room.imageUrl}
                  alt={room.imageAlt}
                  loading="lazy"
                  decoding="async"
                  className="studio-card__img"
                />
                <span className="studio-card__index">{room.index}</span>
              </div>
              <div className="studio-card__body">
                <h3 className="studio-card__title">{room.name}</h3>
                <p className="studio-card__desc">{room.description}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="studio-rental studio-reveal">
          <p className="studio-rental__note">{STUDIO_CONTENT.rentalNote}</p>
          <button
            type="button"
            className="btn-pill btn-pill--primary"
            onClick={() => {
              audioEngine.playClick();
              onRequestEnquiry('Photography & Video Production');
            }}
            onMouseEnter={() => audioEngine.playHover()}
          >
            <span>Enquire about studio hire</span>
            <span aria-hidden="true">↘</span>
          </button>
        </div>
      </div>
    </section>
  );
};
