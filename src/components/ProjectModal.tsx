import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MOTION } from '../config/motion';
import type { ProjectItem } from '../data/projects';
import { audioEngine } from '../engine/AudioEngine';
import { ProjectArtwork } from './ProjectArtwork';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  allProjects: ProjectItem[];
  reducedMotion: boolean;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const formatIndex = (idx: number, total: number) =>
  `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onSelectProject,
  allProjects,
  reducedMotion,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const [videoLoading, setVideoLoading] = useState(false);

  useEffect(() => {
    setVideoLoading(Boolean(project?.videoPreviewUrl));
  }, [project?.id, project?.videoPreviewUrl]);

  // Capture opener on open; restore focus on close
  useEffect(() => {
    if (project && !wasOpenRef.current) {
      openerRef.current = document.activeElement as HTMLElement | null;
      wasOpenRef.current = true;
      closeBtnRef.current?.focus();
    } else if (!project && wasOpenRef.current) {
      wasOpenRef.current = false;
      const opener = openerRef.current;
      openerRef.current = null;
      if (opener && opener.isConnected) {
        requestAnimationFrame(() => opener.focus());
      }
    }
  }, [project]);

  useEffect(() => {
    if (!project || !overlayRef.current) return;
    overlayRef.current.scrollTo({ top: 0 });
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.38, ease: MOTION.easeOutQuart }
      );
      gsap.fromTo(
        '.project-modal__hero-visual',
        { opacity: 0, y: 20, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: MOTION.revealDuration, ease: MOTION.easeOutExpo }
      );
      gsap.fromTo(
        '.project-modal__editorial-reveal',
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION.revealDuration,
          stagger: 0.06,
          delay: 0.08,
          ease: MOTION.easeOutQuart,
        }
      );
    }, overlayRef);

    return () => ctx.revert();
  }, [project, reducedMotion]);

  // Escape-to-close + Tab / Shift+Tab focus trap
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && overlayRef.current) {
        const focusables = Array.from(
          overlayRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!overlayRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
          return;
        }

        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const currentIndex = allProjects.findIndex((p) => p.id === project.id);
  const safeIndex = currentIndex >= 0 ? currentIndex : 0;
  const prevIndex = (safeIndex - 1 + allProjects.length) % allProjects.length;
  const nextIndex = (safeIndex + 1) % allProjects.length;
  const prevProject = allProjects[prevIndex];
  const nextProject = allProjects[nextIndex];

  return (
    <div
      ref={overlayRef}
      className="project-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      data-no-drag="true"
    >
      <header className="project-modal__header">
        <div className="project-modal__header-meta">
          <span className="project-modal__index">{formatIndex(safeIndex, allProjects.length)}</span>
          <span className="project-modal__tag">
            {project.discipline.toUpperCase()} · {project.ownershipType.toUpperCase()} · {project.year}
          </span>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          className="hud-circle-btn project-modal__close"
          onClick={() => {
            audioEngine.playClick();
            onClose();
          }}
          aria-label="Close Project Detail"
        >
          ×
        </button>
      </header>

      <div className="project-modal__body">
        <div
          className={`project-modal__hero-visual${
            project.videoAspect === '9/16' ? ' is-vertical-video' : ''
          }`}
        >
          {project.videoPreviewUrl ? (
            <div className="project-modal__video-stage">
              {videoLoading && (
                <span className="project-modal__video-loading" role="status">
                  Loading video…
                </span>
              )}
              <video
                key={project.videoPreviewUrl}
                src={project.videoPreviewUrl}
                poster={project.coverImage}
                controls
                muted
                playsInline
                preload="metadata"
                className={`project-modal__video${
                  project.videoAspect === '9/16' ? ' is-vertical' : ''
                }`}
                onLoadedData={() => setVideoLoading(false)}
                onCanPlay={() => setVideoLoading(false)}
                onError={() => setVideoLoading(false)}
              />
            </div>
          ) : (
            <ProjectArtwork project={project} sizes="(max-width: 768px) 100vw, 1180px" />
          )}
          <div className="project-modal__hero-scrim" aria-hidden="true" />
          <div className="project-modal__hero-meta">
            {project.isPlaceholder && (
              <span className="placeholder-badge">PLACEHOLDER VISUAL — READY FOR PRODUCTION ASSET</span>
            )}
            <span className="project-modal__discipline">{project.aspectLabel}</span>
            {project.externalUrl && (
              <a
                href={project.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="project-modal__ext-link"
              >
                Visit Live Project ↗
              </a>
            )}
          </div>
        </div>

        <div className="project-modal__content">
          <div className="project-modal__left project-modal__editorial-reveal">
            <h2 id="project-modal-title" className="project-modal__title">
              {project.title}
            </h2>
            <p className="project-modal__subtitle">{project.subtitle}</p>
            <p className="project-modal__summary">{project.shortDescription}</p>

            <div className="case-study-grid">
              <div className="case-study-block">
                <h3 className="project-modal__section-label">OVERVIEW</h3>
                <p>{project.caseStudy.overview}</p>
              </div>
              <div className="case-study-block">
                <h3 className="project-modal__section-label">CHALLENGE</h3>
                <p>{project.caseStudy.challenge}</p>
              </div>
              <div className="case-study-block">
                <h3 className="project-modal__section-label">CREATIVE DIRECTION</h3>
                <p>{project.caseStudy.creativeDirection}</p>
              </div>
              <div className="case-study-block">
                <h3 className="project-modal__section-label">EXECUTION</h3>
                <p>{project.caseStudy.execution}</p>
              </div>
            </div>

            {project.galleryImages && project.galleryImages.length > 0 ? (
              <div className="case-study-gallery">
                <h3 className="project-modal__section-label">GALLERY</h3>
                <div className="case-study-gallery__grid">
                  {project.galleryImages.map((img) => (
                    <figure key={img.src} className="case-study-gallery__item">
                      <img src={img.src} alt={img.alt} loading="lazy" decoding="async" />
                      {img.caption && <figcaption>{img.caption}</figcaption>}
                    </figure>
                  ))}
                </div>
              </div>
            ) : (
              <p className="project-modal__notes">{project.productionNotes}</p>
            )}
          </div>

          <aside className="project-modal__right project-modal__editorial-reveal" aria-label="Project Specifications">
            <dl className="project-modal__specs">
              <div className="project-modal__spec-row">
                <dt>DISCIPLINE</dt>
                <dd>{project.discipline}</dd>
              </div>
              <div className="project-modal__spec-row">
                <dt>OWNERSHIP</dt>
                <dd>{project.ownershipType}</dd>
              </div>
              <div className="project-modal__spec-row">
                <dt>YEAR</dt>
                <dd>{project.year}</dd>
              </div>
              {project.categories && project.categories.length > 0 && (
                <div className="project-modal__spec-row">
                  <dt>CATEGORIES</dt>
                  <dd>{project.categories.join(' · ')}</dd>
                </div>
              )}
            </dl>

            <div className="project-modal__rail-section">
              <h3 className="project-modal__section-label">SERVICES DELIVERED</h3>
              <ul className="project-modal__deliverables">
                {project.servicesDelivered.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>

            {project.credits && project.credits.length > 0 && (
              <div className="case-study-credits">
                <h3 className="project-modal__section-label">CREDITS</h3>
                <dl className="credits-list">
                  {project.credits.map((c) => (
                    <div key={`${c.role}-${c.name}`} className="credits-row">
                      <dt>{c.role}</dt>
                      <dd>{c.name}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </aside>
        </div>

        {allProjects.length > 1 && (
          <nav className="project-modal__pager project-modal__editorial-reveal" aria-label="Project Navigation">
            <button
              type="button"
              className="project-modal__next project-modal__prev"
              onClick={() => {
                audioEngine.playClick();
                onSelectProject(prevProject);
              }}
            >
              <div className="project-modal__pager-top">
                <span className="project-modal__next-label">PREVIOUS PROJECT</span>
                <span className="project-modal__pager-num">{formatIndex(prevIndex, allProjects.length)}</span>
              </div>
              <div className="project-modal__pager-bottom">
                <span className="project-modal__pager-arrow project-modal__pager-arrow--prev" aria-hidden="true">
                  ↙
                </span>
                <span className="project-modal__next-title">{prevProject.title}</span>
              </div>
            </button>

            <button
              type="button"
              className="project-modal__next"
              onClick={() => {
                audioEngine.playClick();
                onSelectProject(nextProject);
              }}
            >
              <div className="project-modal__pager-top">
                <span className="project-modal__next-label">NEXT PROJECT</span>
                <span className="project-modal__pager-num">{formatIndex(nextIndex, allProjects.length)}</span>
              </div>
              <div className="project-modal__pager-bottom">
                <span className="project-modal__next-title">{nextProject.title}</span>
                <span className="project-modal__pager-arrow project-modal__pager-arrow--next" aria-hidden="true">
                  ↘
                </span>
              </div>
            </button>
          </nav>
        )}
      </div>
    </div>
  );
};
