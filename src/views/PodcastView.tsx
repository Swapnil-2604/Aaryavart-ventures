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
          {PODCAST_SHOWCASE.videoUrl ? (
            <video
              className="podcast-video"
              src={PODCAST_SHOWCASE.videoUrl}
              poster={PODCAST_SHOWCASE.posterImageUrl}
              controls
              playsInline
              preload="metadata"
            />
          ) : PODCAST_SHOWCASE.posterImageUrl ? (
            <img
              className="podcast-poster"
              src={PODCAST_SHOWCASE.posterImageUrl}
              alt={PODCAST_SHOWCASE.posterAlt || PODCAST_SHOWCASE.title}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="podcast-placeholder" aria-label="Podcast media pending">
              <span className="podcast-placeholder__tag">
                PODCAST MEDIA PENDING · READY FOR STUDIO VIDEO
              </span>
              <svg className="podcast-placeholder__wave" viewBox="0 0 400 180" fill="none" aria-hidden="true">
                {Array.from({ length: 21 }).map((_, idx) => {
                  const h = Math.max(16, 44 + Math.sin(idx * 0.65) * 34 + (idx % 3) * 14);
                  return (
                    <rect
                      key={idx}
                      x={56 + idx * 14}
                      y={90 - h / 2}
                      width="5"
                      height={h}
                      rx="2.5"
                      fill={idx === 10 ? '#FF5500' : 'rgba(244, 241, 236, 0.28)'}
                    />
                  );
                })}
              </svg>
              <span className="podcast-placeholder__meta">16:9 VIDEO PREVIEW SLOT</span>
            </div>
          )}
        </div>

        <div className="podcast-copy podcast-reveal">
          <div className="podcast-brand-row">
            {PODCAST_SHOWCASE.logoUrl && (
              <img
                src={PODCAST_SHOWCASE.logoUrl}
                alt="POS – Piece of Stories logo"
                className="podcast-pos-logo"
                loading="lazy"
                decoding="async"
              />
            )}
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

