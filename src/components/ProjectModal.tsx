import React, { useEffect, useRef } from 'react';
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

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onSelectProject,
  allProjects,
  reducedMotion,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    closeBtnRef.current?.focus();
    if (!overlayRef.current || reducedMotion) return;
    gsap.fromTo(
      overlayRef.current,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.55, ease: MOTION.easeOutExpo }
    );
  }, [project, reducedMotion]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  const currentIndex = allProjects.findIndex((p) => p.id === project.id);
  const nextProject = allProjects[(currentIndex + 1) % allProjects.length];

  return (
    <div
      ref={overlayRef}
      className="project-modal"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      data-no-drag="true"
    >
      <div className="project-modal__header">
        <span className="project-modal__tag">
          {project.aspectLabel} · {project.ownershipType.toUpperCase()} · {project.year}
        </span>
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
      </div>

      <div className="project-modal__body">
        <div className="project-modal__hero-visual">
          <ProjectArtwork project={project} sizes="100vw" />
          <div className="project-modal__hero-meta">
            {project.isPlaceholder && (
              <span className="placeholder-badge">PLACEHOLDER VISUAL — READY FOR PRODUCTION ASSET</span>
            )}
            <span className="project-modal__discipline">{project.discipline}</span>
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
          <div className="project-modal__left">
            <h2 className="project-modal__title">{project.title}</h2>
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

          <div className="project-modal__right">
            <h3 className="project-modal__section-label">SERVICES DELIVERED</h3>
            <ul className="project-modal__deliverables">
              {project.servicesDelivered.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>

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

            {nextProject && nextProject.id !== project.id && (
              <button
                type="button"
                className="project-modal__next"
                onClick={() => {
                  audioEngine.playClick();
                  onSelectProject(nextProject);
                }}
              >
                <span className="project-modal__next-label">NEXT PROJECT ↘</span>
                <span className="project-modal__next-title">{nextProject.title}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
