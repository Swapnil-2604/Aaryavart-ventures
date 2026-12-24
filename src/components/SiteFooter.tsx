import React from 'react';
import type { RouteId } from '../config/tokens';
import { audioEngine } from '../engine/AudioEngine';
import { CONTACT_INFO } from '../data/contact';
import { BrandMark } from './BrandMark';

interface SiteFooterProps {
  onNavigate: (route: RouteId) => void;
  onScrollToAbout: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ onNavigate, onScrollToAbout }) => {
  const handleNav = (route: RouteId) => {
    audioEngine.playClick();
    onNavigate(route);
  };

  return (
    <footer id="section-footer" className="site-footer" data-no-drag="true">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <p className="site-footer__logo">
            <BrandMark size={28} />
            <span>
              <strong>aaryavart</strong> ventures®
            </span>
          </p>
          <p className="site-footer__tagline">
            Digital Marketing · Technology &amp; Web Development · Films &amp; Creative Production
          </p>
        </div>

        <nav className="site-footer__nav" aria-label="Footer Navigation">
          <button type="button" onClick={() => handleNav('index')}>
            Index
          </button>
          <button type="button" onClick={onScrollToAbout}>
            About
          </button>
          <button type="button" onClick={() => handleNav('divisions')}>
            Services
          </button>
          <button type="button" onClick={() => handleNav('projects')}>
            Projects
          </button>
          <button type="button" onClick={() => handleNav('contact')}>
            Contact
          </button>
        </nav>

        <div className="site-footer__meta">
          <a href={`mailto:${CONTACT_INFO.email}`} className="site-footer__email">
            {CONTACT_INFO.email}
          </a>
          <a href={CONTACT_INFO.phoneHref} className="site-footer__phone">
            {CONTACT_INFO.phoneDisplay}
          </a>
          <span className="site-footer__copy">
            Studio Hours · {CONTACT_INFO.hours}
          </span>
          <span className="site-footer__copy">
            Pimple Saudagar, Pune · ©2026 Aaryavart Ventures. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
};
