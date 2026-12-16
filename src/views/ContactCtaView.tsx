import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config/motion';
import { audioEngine } from '../engine/AudioEngine';

gsap.registerPlugin(ScrollTrigger);

interface ContactCtaViewProps {
  onStartEnquiry: () => void;
  reducedMotion: boolean;
}

export const ContactCtaView: React.FC<ContactCtaViewProps> = ({
  onStartEnquiry,
  reducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.contact-cta-reveal', {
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
      id="section-contact-cta"
      ref={sectionRef}
      className="view-contact-cta"
      aria-label="Start a Project"
      data-no-drag="true"
    >
      <div className="contact-cta-inner">
        <h2 className="contact-cta-heading contact-cta-reveal">
          Tell us what you want to make.
        </h2>
        <p className="contact-cta-body contact-cta-reveal">
          A film, a campaign, a product shoot or a full year of content — send us the brief and we will come back with an approach and a number.
        </p>
        <div className="contact-cta-actions contact-cta-reveal">
          <button
            type="button"
            className="btn-pill btn-pill--primary contact-cta-btn"
            onClick={() => {
              audioEngine.playClick();
              onStartEnquiry();
            }}
            onMouseEnter={() => audioEngine.playHover()}
          >
            <span>Send us the brief</span>
            <span aria-hidden="true">↘</span>
          </button>
        </div>
      </div>
    </section>
  );
};

