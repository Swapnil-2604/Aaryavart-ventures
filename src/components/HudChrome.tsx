import React, { useEffect, useRef } from 'react';
import type { RouteId } from '../config/tokens';
import { audioEngine } from '../engine/AudioEngine';
import { BrandMark } from './BrandMark';

interface HudChromeProps {
  currentRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  menuOpen: boolean;
  onToggleMenu: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenOriginalProductions: () => void;
  hideFooter?: boolean;
}

export const HudChrome: React.FC<HudChromeProps> = ({
  currentRoute,
  onNavigate,
  menuOpen,
  onToggleMenu,
  isMuted,
  onToggleMute,
  onOpenOriginalProductions,
  hideFooter = false,
}) => {
  const isLightTheme = currentRoute === 'projects';
  const barRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (isMuted) {
      barRefs.current.forEach((bar) => {
        if (bar) bar.style.transform = 'scaleY(0.25)';
      });
      return;
    }

    let raf = 0;
    const tick = () => {
      const levels = audioEngine.getFrequencyLevels();
      barRefs.current.forEach((bar, i) => {
        if (bar) {
          const val = levels[i] ?? 0.25;
          bar.style.transform = `scaleY(${val.toFixed(2)})`;
        }
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isMuted]);

  const handleNav = (route: RouteId) => {
    audioEngine.playClick();
    onNavigate(route);
  };

  return (
    <>
      <header className={`hud-header ${isLightTheme ? 'is-light' : ''}`}>
        <button
          type="button"
          className="hud-wordmark"
          onClick={() => handleNav('index')}
          onMouseEnter={() => audioEngine.playHover()}
          aria-label="Aaryavart Ventures Home"
        >
          <BrandMark size={24} />
          <span className="hud-wordmark__text">
            <span className="hud-wordmark__bold">aaryavart</span>
            <span className="hud-wordmark__thin">ventures®</span>
          </span>
        </button>

        <nav className="hud-nav" aria-label="Primary Navigation">
          {(
            [
              { id: 'index', label: 'Index' },
              { id: 'projects', label: 'Projects' },
              { id: 'divisions', label: 'Services' },
              { id: 'contact', label: 'Contact' },
            ] as { id: RouteId; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              className={`hud-nav__link ${currentRoute === item.id ? 'is-active' : ''}`}
              onClick={() => handleNav(item.id)}
              onMouseEnter={() => audioEngine.playHover()}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            className={`hud-circle-btn hud-menu-btn ${menuOpen ? 'is-open' : ''}`}
            onClick={() => {
              audioEngine.playClick();
              onToggleMenu();
            }}
            aria-label={menuOpen ? 'Close Menu' : 'Open Menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <span className="hud-menu-x" aria-hidden="true">×</span>
            ) : (
              <span className="hud-menu-dots" aria-hidden="true">
                <i />
                <i />
              </span>
            )}
          </button>
        </nav>
      </header>

      <footer
        className={`hud-footer ${isLightTheme ? 'is-light' : ''} ${hideFooter ? 'is-hidden' : ''}`}
        aria-hidden={hideFooter}
      >
        <div className="hud-footer__left">
          <button
            type="button"
            className={`hud-circle-btn hud-sound-btn ${!isMuted ? 'is-playing' : ''}`}
            onClick={onToggleMute}
            aria-label={isMuted ? 'Enable Ambient Sound' : 'Mute Ambient Sound'}
            title={isMuted ? 'Enable Sound' : 'Mute Sound'}
          >
            <span className="sound-bars" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((idx) => (
                <i
                  key={idx}
                  ref={(el) => {
                    barRefs.current[idx] = el;
                  }}
                />
              ))}
            </span>
          </button>

          <button
            type="button"
            className="hud-pill-outline"
            onClick={() => {
              audioEngine.playClick();
              onOpenOriginalProductions();
            }}
            onMouseEnter={() => audioEngine.playHover()}
          >
            Original Productions
          </button>
        </div>

        <div className="hud-footer__center">
          <span className="hud-world-label">AARYAVART</span>
          <button
            type="button"
            className="hud-circle-btn hud-world-btn"
            onClick={() => handleNav(currentRoute === 'divisions' ? 'index' : 'divisions')}
            onMouseEnter={() => audioEngine.playHover()}
            aria-label="Explore Divisions"
            title="Explore Divisions"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="9" />
              <ellipse cx="12" cy="12" rx="4.2" ry="9" />
              <line x1="3" y1="12" x2="21" y2="12" />
            </svg>
          </button>
          <span className="hud-world-label">WORLD</span>
        </div>

        <div className="hud-footer__right">
          <span>©2026</span>
        </div>
      </footer>
    </>
  );
};
