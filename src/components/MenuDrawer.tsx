import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { MOTION } from '../config/motion';
import type { RouteId } from '../config/tokens';
import { CONTACT_INFO } from '../data/contact';
import { audioEngine } from '../engine/AudioEngine';

interface MenuDrawerProps {
  isOpen: boolean;
  currentRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  onClose: () => void;
  reducedMotion: boolean;
}

const MENU_ITEMS: { num: string; id: RouteId; label: string }[] = [
  { num: '01', id: 'index', label: 'Index' },
  { num: '02', id: 'projects', label: 'Projects' },
  { num: '03', id: 'divisions', label: 'Services' },
  { num: '04', id: 'contact', label: 'Contact' },
];

export const MenuDrawer: React.FC<MenuDrawerProps> = ({
  isOpen,
  currentRoute,
  onNavigate,
  onClose,
  reducedMotion,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const el = drawerRef.current;
    if (!el) return;

    if (isOpen) {
      gsap.set(el, { visibility: 'visible' });
      gsap.to(el, {
        x: '0%',
        opacity: 1,
        duration: reducedMotion ? 0.01 : MOTION.drawerDuration,
        ease: MOTION.easeOutExpo,
      });
      if (!reducedMotion) {
        gsap.fromTo(
          itemsRef.current.filter(Boolean),
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.05, delay: 0.1, ease: MOTION.easeOutExpo }
        );
      }
    } else {
      gsap.to(el, {
        x: '100%',
        opacity: 0.92,
        duration: reducedMotion ? 0.01 : 0.48,
        ease: MOTION.easeInOutExpo,
        onComplete: () => {
          if (!isOpen) gsap.set(el, { visibility: 'hidden' });
        },
      });
    }
  }, [isOpen, reducedMotion]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleSelect = (route: RouteId) => {
    audioEngine.playClick();
    onNavigate(route);
    onClose();
  };

  const tabIdx = isOpen ? 0 : -1;

  return (
    <>
      <div
        className={`menu-backdrop ${isOpen ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={drawerRef}
        className="menu-drawer"
        aria-hidden={!isOpen}
        aria-label="Site Menu"
        data-no-drag="true"
      >
      <div className="menu-drawer__inner">
        <nav className="menu-drawer__nav">
          {MENU_ITEMS.map((item, idx) => {
            const active = currentRoute === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  itemsRef.current[idx] = el;
                }}
                type="button"
                tabIndex={tabIdx}
                className={`menu-drawer__item ${active ? 'is-active' : ''}`}
                onClick={() => handleSelect(item.id)}
                onMouseEnter={() => audioEngine.playHover()}
              >
                <span className="menu-drawer__num">{item.num}</span>
                <span className="menu-drawer__label">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="menu-drawer__footer">
          <div className="menu-drawer__contact">
            <a href={`mailto:${CONTACT_INFO.email}`} tabIndex={tabIdx} className="arrow-link">
              ↳ {CONTACT_INFO.email}
            </a>
            <a href={CONTACT_INFO.phoneHref} tabIndex={tabIdx} className="arrow-link">
              ↳ {CONTACT_INFO.phoneDisplay}
            </a>
            <span className="menu-drawer__note">Pune · {CONTACT_INFO.hours}</span>
          </div>
          <div className="menu-drawer__socials">
            <span className="menu-drawer__social-placeholder">↳ INSTAGRAM (SOON)</span>
            <span className="menu-drawer__social-placeholder">↳ LINKEDIN (SOON)</span>
            <span className="menu-drawer__social-placeholder">↳ YOUTUBE (SOON)</span>
          </div>
        </div>
      </div>
    </aside>
    </>
  );
};
