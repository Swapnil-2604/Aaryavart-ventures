import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config/motion';
import { PODCAST_SHOWCASE } from '../data/podcast';
import { audioEngine } from '../engine/AudioEngine';

gsap.registerPlugin(ScrollTrigger);

interface PodcastViewProps {
  onRequestEnquiry: (serviceName: string) => void;
  reducedMotion: boolean;
}

export const PodcastView: React.FC<PodcastViewProps> = ({
  onRequestEnquiry,
  reducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.podcast-reveal', {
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
      id="section-podcast"
      ref={sectionRef}
      className="view-podcast"
      aria-label="Featured Podcast — POS Piece of Stories"
      data-no-drag="true"
    >
      <div className="podcast-inner">
        <div className="podcast-media podcast-reveal">
          <video
            className="podcast-video"
            src={PODCAST_SHOWCASE.outroVideoUrl}
            poster={PODCAST_SHOWCASE.posterImageUrl}
            controls
            muted
            playsInline
            preload="metadata"
            aria-label={PODCAST_SHOWCASE.posterAlt}
          />
          <span className="podcast-media__caption">{PODCAST_SHOWCASE.outroLabel}</span>
        </div>

        <div className="podcast-copy podcast-reveal">
          <div className="podcast-brand-row">
            <img
              src={PODCAST_SHOWCASE.logoUrl}
              alt="POS – Piece of Stories Podcast logo"
              className="podcast-pos-logo"
              loading="lazy"
              decoding="async"
            />
            <p className="podcast-eyebrow">{PODCAST_SHOWCASE.eyebrow}</p>
          </div>
          <h2 className="podcast-title">{PODCAST_SHOWCASE.title}</h2>
          <p className="podcast-desc">{PODCAST_SHOWCASE.description}</p>
          <div className="podcast-actions">
            <button
              type="button"
              className="btn-pill btn-pill--primary"
              onClick={() => {
                audioEngine.playClick();
                onRequestEnquiry(PODCAST_SHOWCASE.defaultService);
              }}
              onMouseEnter={() => audioEngine.playHover()}
            >
              <span>{PODCAST_SHOWCASE.ctaLabel}</span>
              <span aria-hidden="true">↘</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
