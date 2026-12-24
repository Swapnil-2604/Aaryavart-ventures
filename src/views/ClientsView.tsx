import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config/motion';
import { CLIENT_LOGOS } from '../data/clients';

gsap.registerPlugin(ScrollTrigger);

interface ClientsViewProps {
  reducedMotion: boolean;
}

export const ClientsView: React.FC<ClientsViewProps> = ({ reducedMotion }) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (CLIENT_LOGOS.length === 0 || reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.clients-reveal', {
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

  if (CLIENT_LOGOS.length === 0) {
    return null;
  }

  return (
    <section
      id="section-clients"
      ref={sectionRef}
      className="view-clients"
      aria-label="Our Clients"
      data-no-drag="true"
    >
      <div className="clients-inner">
        <div className="clients-header clients-reveal">
          <p className="clients-eyebrow">OUR CLIENTS</p>
          <h2 className="clients-heading">Brands we have made work for.</h2>
        </div>

        <ul className="clients-grid clients-reveal">
          {CLIENT_LOGOS.map((client) => (
            <li
              key={client.id}
              className={`client-logo-card client-logo-card--${client.aspect}`}
            >
              <img
                src={client.logoSrc}
                alt={client.alt}
                loading="lazy"
                decoding="async"
                className="client-logo-card__img"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
