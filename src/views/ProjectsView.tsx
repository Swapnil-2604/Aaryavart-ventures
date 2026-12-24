import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  PROJECTS,
  type ProjectCategory,
  type ProjectCollection,
  type ProjectDiscipline,
  type ProjectItem,
} from '../data/projects';
import { MOTION } from '../config/motion';
import { audioEngine } from '../engine/AudioEngine';
import { ProjectArtwork } from '../components/ProjectArtwork';

gsap.registerPlugin(ScrollTrigger);

type FilterKey = ProjectDiscipline | ProjectCategory | 'All';

interface ProjectsViewProps {
  initialCollection?: ProjectCollection | 'all';
  initialDiscipline?: FilterKey;
  onSelectProject: (project: ProjectItem) => void;
  reducedMotion: boolean;
}

const DISCIPLINES: FilterKey[] = [
  'All',
  'Marketing',
  'Technology',
  'Films',
  'Campaigns',
  'Product Shoots',
  'Branding',
  'AI & Experiment',
];

const CATEGORY_ONLY_FILTERS = new Set<FilterKey>(['Campaigns', 'Product Shoots', 'Branding']);

function matchesFilter(project: ProjectItem, filter: FilterKey): boolean {
  if (filter === 'All') return true;
  if (CATEGORY_ONLY_FILTERS.has(filter)) {
    return project.categories.includes(filter as ProjectCategory);
  }
  return project.discipline === filter;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  initialCollection = 'all',
  initialDiscipline = 'All',
  onSelectProject,
  reducedMotion,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [collection, setCollection] = useState<ProjectCollection | 'all'>(initialCollection);
  const [discipline, setDiscipline] = useState<FilterKey>(initialDiscipline);

  useEffect(() => {
    setCollection(initialCollection);
  }, [initialCollection]);

  useEffect(() => {
    setDiscipline(initialDiscipline);
  }, [initialDiscipline]);

  const filtered = useMemo(() => {
    return PROJECTS.filter((p) => {
      const matchCol = collection === 'all' || p.collection === collection;
      const matchDisc = matchesFilter(p, discipline);
      return matchCol && matchDisc;
    });
  }, [collection, discipline]);

  const counts = useMemo(() => {
    const base = PROJECTS.filter((p) => collection === 'all' || p.collection === collection);
    const map: Record<string, number> = { All: base.length };
    DISCIPLINES.slice(1).forEach((d) => {
      map[d] = base.filter((p) => matchesFilter(p, d)).length;
    });
    return map;
  }, [collection]);

  // Scroll-triggered section entrance (heading, filters, then cards)
  useEffect(() => {
    if (reducedMotion || !scrollContainerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.projects-title, .projects-collection-tabs, .projects-filter-bar', {
        y: MOTION.revealDistance,
        opacity: 0,
        duration: MOTION.revealDuration,
        stagger: MOTION.revealStagger,
        ease: MOTION.easeOutQuart,
        scrollTrigger: {
          trigger: scrollContainerRef.current,
          start: MOTION.scrollTriggerStart,
          once: true,
        },
      });
    }, scrollContainerRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  // Smooth layout choreography when filters change
  useEffect(() => {
    if (reducedMotion || !gridRef.current) return;
    const cards = Array.from(gridRef.current.children);
    gsap.fromTo(
      cards,
      { opacity: 0, y: 16, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: MOTION.tabDuration, stagger: 0.04, ease: MOTION.easeOutExpo }
    );
  }, [collection, discipline, reducedMotion]);

  const handleScroll = useCallback(() => {
    if (reducedMotion) return;
    const vh = window.innerHeight;
    cardRefs.current.forEach((card) => {
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const norm = (center - vh / 2) / (vh * 0.65);
      const clamped = Math.max(-1.2, Math.min(1.2, norm));
      const rotateX = clamped * -7.5;
      const scale = 1 - Math.abs(clamped) * 0.03;
      card.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    });
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll, reducedMotion]);

  return (
    <section
      id="section-projects"
      ref={scrollContainerRef}
      className="view-projects"
      aria-label="Selected Projects & Original Productions"
      data-no-drag="true"
    >
      <div className="projects-inner">
        <div className="projects-header">
          <h2 className="projects-title">Selected Projects</h2>

          <div className="projects-filters">
            <div className="projects-collection-tabs" role="tablist" aria-label="Project Collection">
              {(
                [
                  { id: 'all', label: 'All Work' },
                  { id: 'client', label: 'Client Projects' },
                  { id: 'original', label: 'Original Productions' },
                ] as { id: ProjectCollection | 'all'; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={collection === tab.id}
                  className={`collection-pill ${collection === tab.id ? 'is-active' : ''}`}
                  onClick={() => {
                    audioEngine.playClick();
                    setCollection(tab.id);
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="projects-filter-bar" role="group" aria-label="Filter by discipline">
              {DISCIPLINES.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={discipline === d}
                  className={`filter-pill ${discipline === d ? 'is-active' : ''}`}
                  onClick={() => {
                    audioEngine.playClick();
                    setDiscipline(d);
                  }}
                >
                  <span>{d}</span>
                  <span className="filter-pill__count">{counts[d] ?? 0}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div ref={gridRef} className="projects-grid">
          {filtered.map((project, idx) => (
            <button
              key={project.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              type="button"
              className="project-card"
              onClick={() => {
                audioEngine.playClick();
                onSelectProject(project);
              }}
              onMouseEnter={() => audioEngine.playHover()}
            >
              <div className="project-card__media">
                <ProjectArtwork project={project} />
                <span className="project-card__badge">{project.aspectLabel}</span>
              </div>

              <div className="project-card__meta">
                <div>
                  <h2 className="project-card__title">{project.title}</h2>
                  <p className="project-card__subtitle">{project.subtitle}</p>
                </div>
                <span className="project-card__arrow" aria-hidden="true">↘</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
