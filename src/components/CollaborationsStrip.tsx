import React from 'react';
import { COLLABORATIONS } from '../data/collaborations';

/**
 * Minimalist client/collaboration showcase.
 * Renders nothing while COLLABORATIONS is empty (deferred until real logos & permissions exist).
 */
export const CollaborationsStrip: React.FC = () => {
  if (COLLABORATIONS.length === 0) {
    return null;
  }

  return (
    <section className="view-collaborations" aria-label="Brands and Collaborations" data-no-drag="true">
      <div className="collaborations-inner">
        <p className="collaborations-eyebrow">BRANDS &amp; COLLABORATIONS</p>
        <ul className="collaborations-list">
          {COLLABORATIONS.map((item) => (
            <li key={item.id} className="collaborations-item">
              <img src={item.logoSrc} alt={item.alt} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
