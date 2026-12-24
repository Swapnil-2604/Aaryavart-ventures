import React, { useRef } from 'react';
import type { ProjectItem } from '../data/projects';

interface ProjectArtworkProps {
  project: ProjectItem;
  isHovered?: boolean;
  sizes?: string;
}

const MOTIF_LIGHTING: Record<ProjectItem['motif'], { glowPos: string; angle: string }> = {
  commerce: { glowPos: '78% 22%', angle: '138deg' },
  campaign: { glowPos: '24% 28%', angle: '155deg' },
  cinema: { glowPos: '50% 18%', angle: '165deg' },
  podcast: { glowPos: '82% 72%', angle: '128deg' },
  event: { glowPos: '50% 78%', angle: '148deg' },
  'ai-film': { glowPos: '22% 74%', angle: '132deg' },
  monolith: { glowPos: '72% 30%', angle: '158deg' },
  shader: { glowPos: '32% 24%', angle: '144deg' },
};

export const ProjectArtwork: React.FC<ProjectArtworkProps> = ({
  project,
  isHovered = false,
  sizes = '(max-width: 768px) 100vw, 50vw',
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lighting = MOTIF_LIGHTING[project.motif] ?? { glowPos: '76% 24%', angle: '140deg' };

  const handleMouseEnter = () => {
    if (videoRef.current && project.videoPreviewUrl) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const renderMotifSvg = () => {
    const accent = project.palette[1];
    switch (project.motif) {
      case 'commerce':
        return (
          <svg className="artwork-svg" viewBox="0 0 400 250" fill="none">
            <rect x="70" y="38" width="260" height="174" rx="8" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
            <circle cx="200" cy="125" r="56" stroke={accent} strokeWidth="1.8" strokeDasharray="6 5" />
            <rect x="164" y="89" width="72" height="72" rx="4" stroke="#FFFFFF" strokeOpacity="0.55" transform="rotate(15 200 125)" />
          </svg>
        );
      case 'campaign':
        return (
          <svg className="artwork-svg" viewBox="0 0 400 250" fill="none">
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={120 + i * 52} cy="125" r={36 + i * 10} stroke={i === 2 ? accent : 'rgba(255,255,255,0.25)'} strokeWidth="1.4" />
            ))}
            <line x1="40" y1="125" x2="360" y2="125" stroke="rgba(255,255,255,0.2)" />
          </svg>
        );
      case 'cinema':
        return (
          <svg className="artwork-svg" viewBox="0 0 400 250" fill="none">
            <rect x="44" y="48" width="312" height="154" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
            <line x1="44" y1="86" x2="356" y2="86" stroke="rgba(255,255,255,0.12)" />
            <line x1="44" y1="164" x2="356" y2="164" stroke="rgba(255,255,255,0.12)" />
            <circle cx="200" cy="125" r="34" stroke={accent} strokeWidth="2" />
            <circle cx="200" cy="125" r="6" fill={accent} />
          </svg>
        );
      case 'podcast':
        return (
          <svg className="artwork-svg" viewBox="0 0 400 250" fill="none">
            {Array.from({ length: 19 }).map((_, idx) => {
              const h = Math.max(14, 56 + Math.sin(idx * 0.7) * 40 + (idx % 3) * 12);
              return (
                <rect
                  key={idx}
                  x={78 + idx * 13}
                  y={125 - h / 2}
                  width="5"
                  height={h}
                  rx="2.5"
                  fill={idx === 9 ? accent : 'rgba(255,255,255,0.35)'}
                />
              );
            })}
          </svg>
        );
      case 'event':
        return (
          <svg className="artwork-svg" viewBox="0 0 400 250" fill="none">
            <path d="M90 190 C130 60, 270 60, 310 190" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
            <path d="M130 190 C160 95, 240 95, 270 190" stroke={accent} strokeWidth="1.8" />
            <circle cx="200" cy="96" r="14" stroke="#FFFFFF" strokeOpacity="0.6" />
          </svg>
        );
      case 'ai-film':
        return (
          <svg className="artwork-svg" viewBox="0 0 400 250" fill="none">
            <polygon points="200,34 296,196 104,196" stroke={accent} strokeWidth="1.6" />
            <polygon points="200,72 262,178 138,178" stroke="rgba(255,255,255,0.38)" strokeWidth="1.2" />
            <circle cx="200" cy="142" r="18" fill={accent} fillOpacity="0.85" />
          </svg>
        );
      case 'monolith':
        return (
          <svg className="artwork-svg" viewBox="0 0 400 250" fill="none">
            <rect x="166" y="34" width="68" height="182" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.36)" />
            <rect x="108" y="72" width="42" height="144" stroke="rgba(255,255,255,0.18)" />
            <rect x="250" y="92" width="42" height="124" stroke={accent} strokeWidth="1.5" />
          </svg>
        );
      case 'shader':
      default:
        return (
          <svg className="artwork-svg" viewBox="0 0 400 250" fill="none">
            {[28, 52, 76, 100].map((r, i) => (
              <ellipse
                key={r}
                cx="200"
                cy="125"
                rx={r * 1.45}
                ry={r * 0.72}
                stroke={i === 1 ? accent : 'rgba(255,255,255,0.28)'}
                strokeWidth="1.4"
                transform={`rotate(${i * 14 - 20} 200 125)`}
              />
            ))}
          </svg>
        );
    }
  };

  const isVerticalVideo = project.videoAspect === '9/16';

  return (
    <div
      className={`project-artwork ${isVerticalVideo ? 'project-artwork--vertical' : ''} ${isHovered ? 'is-hovered' : ''}`}
      style={{
        background: `radial-gradient(circle at ${lighting.glowPos}, ${project.palette[1]}5c, transparent 58%), linear-gradient(${lighting.angle}, ${project.palette[0]} 0%, ${project.palette[2]} 100%)`,
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {project.coverImage && (
        <img
          src={project.coverImage}
          srcSet={project.coverSrcSet}
          sizes={sizes}
          alt={project.title}
          loading="lazy"
          decoding="async"
          className={`project-artwork__img${project.coverFit === 'contain' ? ' is-contain' : ''}`}
        />
      )}

      {project.videoPreviewUrl && (
        <video
          ref={videoRef}
          src={project.videoPreviewUrl}
          muted
          loop
          playsInline
          preload="metadata"
          className={`project-artwork__video${isVerticalVideo ? ' is-contain' : ''}`}
        />
      )}

      {project.videoPreviewUrl && (
        <span className="project-artwork__play-badge" aria-hidden="true">
          ▶ {project.videoDuration ?? 'REEL'}
        </span>
      )}

      {!project.coverImage && renderMotifSvg()}
      <div className="project-card__grid-overlay" />
    </div>
  );
};
