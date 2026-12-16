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
  const approvedClients = CLIENT_LOGOS.filter((c) => !c.isPlaceholder && Boolean(c.logoSrc));

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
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

  return (
    <section
      id="section-clients"
      ref={sectionRef}
      className="view-clients"
      aria-label="Our Clients"
      data-no-drag="true"
    >
      <div className="clients-inner">
        <p className="clients-eyebrow clients-reveal">OUR CLIENTS</p>
        <h2 className="clients-heading clients-reveal">Brands we have made work for.</h2>

        {approvedClients.length > 0 ? (
          <ul className="clients-grid clients-reveal">
            {approvedClients.map((client) => (
              <li key={client.id} className="client-logo-card">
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
        ) : (
          <p className="clients-pending clients-reveal">
            Approved client logo assets pending release — placeholder slots are configured in data without displaying fabricated branding.
          </p>
        )}
      </div>
    </section>
  );
};

