import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MOTION } from '../config/motion';
import { audioEngine } from '../engine/AudioEngine';

interface LoaderEntranceProps {
  onEnter: (withAudio: boolean) => void;
  reducedMotion: boolean;
  sceneReady: boolean;
}

const APERTURE_STAGES = ['01', '02', '03', '04', 'AV'];

export const LoaderEntrance: React.FC<LoaderEntranceProps> = ({
  onEnter,
  reducedMotion,
  sceneReady,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [timerDone, setTimerDone] = useState(false);
  const [apertureRotation, setApertureRotation] = useState(0);
  const [apertureScale, setApertureScale] = useState(1);

  const ready = timerDone && sceneReady;

  useEffect(() => {
    const start = performance.now();
    const duration = reducedMotion ? 400 : 1650;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - pct, 3);
      setProgress(Math.round(eased * 100));
      if (pct < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimerDone(true);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  useEffect(() => {
    if (!ready || reducedMotion) return;
    const onMove = (e: MouseEvent) => {
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      setApertureRotation(nx * 36);
      setApertureScale(1 + Math.abs(ny) * 0.12);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [ready, reducedMotion]);

  const handleEnter = (withAudio: boolean) => {
    audioEngine.init(withAudio);
    if (withAudio) audioEngine.playClick();

    if (reducedMotion || !rootRef.current) {
      onEnter(withAudio);
      return;
    }

    gsap.to(rootRef.current, {
      opacity: 0,
      duration: 0.85,
      ease: MOTION.easeInOutExpo,
      onComplete: () => onEnter(withAudio),
    });
  };

  const stageIdx = Math.min(
    APERTURE_STAGES.length - 1,
    Math.floor((progress / 100) * APERTURE_STAGES.length)
  );

  return (
    <div
      ref={rootRef}
      className="loader-entrance"
      role="dialog"
      aria-label="Enter Aaryavart Ventures Experience"
    >
      {/* Rising warm-sandstone curtain */}
      <div
        className="loader-curtain"
        style={{ transform: `translateY(${100 - progress}%)` }}
      />

      <div className={`loader-content ${ready ? 'is-ready' : ''}`}>
        {!ready ? (
          <div className={`loader-glyph ${progress >= 50 ? 'is-on-sand' : ''}`} aria-hidden="true">
            <span className="loader-glyph__mark">{APERTURE_STAGES[stageIdx]}</span>
            <span className="loader-glyph__pct">{progress}%</span>
          </div>
        ) : (
          <div className="entrance-emblem" aria-hidden="true">
            <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
              {/* Outer architectural monolith ring */}
              <circle
                cx="44"
                cy="44"
                r="38"
                stroke="#141416"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              {/* Kinetic 6-blade cinema aperture */}
              <g
                style={{
                  transform: `rotate(${apertureRotation}deg) scale(${apertureScale})`,
                  transformOrigin: '44px 44px',
                  transition: 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <path
                    key={deg}
                    d="M44 12 L58 30 L44 34 Z"
                    fill="#141416"
                    fillOpacity="0.88"
                    transform={`rotate(${deg} 44 44)`}
                  />
                ))}
              </g>
              {/* Electric-orange optical core */}
              <circle cx="44" cy="44" r="9" fill="#FF5500" />
              <circle cx="44" cy="44" r="3" fill="#FFFFFF" />
            </svg>
          </div>
        )}

        <p className="loader-brand">AARYAVART VENTURES®</p>
        <p className="loader-tagline">
          An integrated digital marketing, technology and film production studio
          <br />
          crafting immersive digital worlds, campaigns and cinema.
        </p>

        {ready && (
          <div className="entrance-actions">
            <button
              type="button"
              className="btn-pill btn-pill--primary"
              onClick={() => handleEnter(true)}
            >
              <span>Enter</span>
              <span aria-hidden="true">↘</span>
            </button>
          </div>
        )}
      </div>

      {ready && (
        <button
          type="button"
          className="entrance-no-audio"
          onClick={() => handleEnter(false)}
        >
          ENTER WITHOUT AUDIO
        </button>
      )}
    </div>
  );
};
