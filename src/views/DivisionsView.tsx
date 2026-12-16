import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config/motion';
import { DIVISIONS, type DivisionItem } from '../data/divisions';
import { audioEngine } from '../engine/AudioEngine';

gsap.registerPlugin(ScrollTrigger);

interface DivisionsViewProps {
  onExploreProjects: (filter: DivisionItem['filterKey']) => void;
  onRequestEnquiry: (serviceName: string) => void;
  reducedMotion?: boolean;
}

export const DivisionsView: React.FC<DivisionsViewProps> = ({
  onExploreProjects,
  onRequestEnquiry,
  reducedMotion = false,
}) => {
  const [activeId, setActiveId] = useState<DivisionItem['id']>(DIVISIONS[0].id);
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const active = DIVISIONS.find((d) => d.id === activeId) ?? DIVISIONS[0];

  // Scroll-triggered section entrance (selector first, then detail panel)
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.divisions-list', {
        y: MOTION.revealDistance,
        opacity: 0,
        duration: MOTION.revealDuration,
        ease: MOTION.easeOutQuart,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: MOTION.scrollTriggerStart,
          once: true,
        },
      });
      gsap.from('.divisions-detail', {
        y: MOTION.revealDistance,
        opacity: 0,
        duration: MOTION.revealDuration,
        delay: 0.1,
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

  // Controlled division switch + progressive capability chip reveal
  useEffect(() => {
    if (reducedMotion || !panelRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.divisions-detail__heading, .divisions-detail__desc',
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: MOTION.tabDuration, stagger: 0.05, ease: MOTION.easeOutExpo }
      );
      gsap.fromTo(
        '.capability-chip',
        { y: 8, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.36, stagger: MOTION.chipStagger, delay: 0.06, ease: MOTION.easeOutQuart }
      );
    }, panelRef);
    return () => ctx.revert();
  }, [activeId, reducedMotion]);

  return (
    <section
      id="section-divisions"
      ref={sectionRef}
      className="view-divisions"
      aria-label="Aaryavart Ventures Divisions"
      data-no-drag="true"
    >
      <div className="divisions-layout">
        <div className="divisions-list" role="tablist" aria-label="Business Divisions">
          <p className="divisions-eyebrow">THREE INTEGRATED DIVISIONS</p>
          {DIVISIONS.map((div) => {
            const isSelected = div.id === active.id;
            return (
              <button
                key={div.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`divisions-tab ${isSelected ? 'is-active' : ''}`}
                onClick={() => {
                  audioEngine.playClick();
                  setActiveId(div.id);
                }}
                onMouseEnter={() => audioEngine.playHover()}
              >
                <span className="divisions-tab__num">{div.index}</span>
                <span className="divisions-tab__titles">
                  <span className="divisions-tab__name">{div.title}</span>
                  <span className="divisions-tab__sub">{div.editorialTitle}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div ref={panelRef} className="divisions-detail" role="tabpanel" aria-label={active.title}>
          <div className="divisions-detail__top">
            <span className="divisions-detail__kicker" style={{ color: active.accentHue }}>
              {active.subtitle}
            </span>
            <span className="divisions-detail__audience">{active.audience}</span>
          </div>
          <h2 className="divisions-detail__heading">{active.title}</h2>
          <p className="divisions-detail__desc">{active.description}</p>

          <div className="divisions-capabilities">
            {active.capabilities.map((cap) => (
              <span key={cap} className="capability-chip">
                {cap}
              </span>
            ))}
          </div>

          <div className="divisions-detail__actions">
            <button
              type="button"
              className="btn-pill btn-pill--primary"
              onClick={() => {
                audioEngine.playClick();
                onExploreProjects(active.filterKey);
              }}
            >
              <span>Explore {active.filterKey} Work</span>
              <span aria-hidden="true">↘</span>
            </button>
            <button
              type="button"
              className="btn-pill btn-pill--ghost"
              onClick={() => {
                audioEngine.playClick();
                onRequestEnquiry(active.defaultContactService);
              }}
            >
              <span>Start {active.filterKey} Enquiry</span>
              <span aria-hidden="true">↘</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
