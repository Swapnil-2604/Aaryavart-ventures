import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SpeedInsights } from '@vercel/speed-insights/react';
import type { RouteId } from './config/tokens';
import { getProjectSlugFromSearch, pathToRoute, routeToPath } from './config/routes';
import type { ProjectCollection, ProjectDiscipline, ProjectItem } from './data/projects';
import { PROJECTS } from './data/projects';
import { audioEngine } from './engine/AudioEngine';
import { WorldScene } from './engine/WorldScene';
import { usePointer } from './hooks/usePointer';
import { useReducedMotion } from './hooks/useReducedMotion';
import { CustomCursor } from './components/CustomCursor';
import { HudChrome } from './components/HudChrome';
import { HomeView } from './views/HomeView';
import { AboutView } from './views/AboutView';
import { DivisionsView } from './views/DivisionsView';
import { StudioView } from './views/StudioView';
import { ProductionView } from './views/ProductionView';
import { ProjectsView } from './views/ProjectsView';
import { PodcastView } from './views/PodcastView';
import { ClientsView } from './views/ClientsView';
import { ContactCtaView } from './views/ContactCtaView';
import { CollaborationsStrip } from './components/CollaborationsStrip';
import { ContactView } from './views/ContactView';
import { SiteFooter } from './components/SiteFooter';

gsap.registerPlugin(ScrollTrigger);

const MenuDrawer = lazy(() =>
  import('./components/MenuDrawer').then((m) => ({ default: m.MenuDrawer }))
);
const ProjectModal = lazy(() =>
  import('./components/ProjectModal').then((m) => ({ default: m.ProjectModal }))
);

function resolveInitialProject(): ProjectItem | null {
  if (typeof window === 'undefined') return null;
  const slug = getProjectSlugFromSearch(window.location.search);
  if (!slug) return null;
  return PROJECTS.find((p) => p.slug === slug) ?? null;
}

const SECTION_IDS: Record<RouteId, string> = {
  index: 'section-index',
  divisions: 'section-divisions',
  projects: 'section-projects',
  contact: 'section-contact',
};

export const App: React.FC = () => {
  const glContainerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<WorldScene | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const reducedMotion = useReducedMotion();

  const [hasInteracted, setHasInteracted] = useState(false);
  const [activeSection, setActiveSection] = useState<RouteId>(() =>
    typeof window !== 'undefined' ? pathToRoute(window.location.pathname) : 'index'
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [projectCollection, setProjectCollection] = useState<ProjectCollection | 'all'>('all');
  const [projectFilter, setProjectFilter] = useState<ProjectDiscipline | 'All'>('All');
  const [contactService, setContactService] = useState<string>('Digital Marketing');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(resolveInitialProject);

  const handleDragSuccess = useCallback(() => {
    setHasInteracted(true);
  }, []);

  const pointerRef = usePointer(handleDragSuccess);

  // Initialize persistent 3D WebGL world immediately behind Hero
  useEffect(() => {
    const container = glContainerRef.current;
    if (!container) return;

    const world = new WorldScene(container, pointerRef, reducedMotion);
    worldRef.current = world;
    const initialRoute = pathToRoute(window.location.pathname);
    if (initialRoute !== 'index') {
      world.setRoute(initialRoute);
    }

    return () => {
      world.dispose();
      worldRef.current = null;
    };
  }, [pointerRef]);

  useEffect(() => {
    return () => {
      audioEngine.dispose();
    };
  }, []);

  useEffect(() => {
    worldRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  // Window-level Lenis smooth scrolling synced with GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.3,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Pause background page scroll when ProjectModal or MenuDrawer is open
  useEffect(() => {
    if (selectedProject || menuOpen) {
      document.body.style.overflow = 'hidden';
      lenisRef.current?.stop();
    } else {
      document.body.style.overflow = '';
      lenisRef.current?.start();
    }
  }, [selectedProject, menuOpen]);

  const scrollToElement = useCallback(
    (elementId: string, instant = false) => {
      const el = document.getElementById(elementId);
      if (!el) return;
      if (instant || reducedMotion) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
        return;
      }
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { duration: 1.05 });
      } else {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [reducedMotion]
  );

  // Scroll to deep-linked section on initial load
  useEffect(() => {
    const initialRoute = pathToRoute(window.location.pathname);
    if (initialRoute !== 'index') {
      requestAnimationFrame(() => {
        scrollToElement(SECTION_IDS[initialRoute], true);
      });
    }
  }, [scrollToElement]);

  // Active section tracking via IntersectionObserver
  useEffect(() => {
    const ratiosById = new Map<string, number>();
    const idToRoute: Record<string, RouteId> = {
      'section-index': 'index',
      'section-about': 'divisions',
      'section-divisions': 'divisions',
      'section-studio': 'divisions',
      'section-production': 'divisions',
      'section-projects': 'projects',
      'section-podcast': 'divisions',
      'section-clients': 'projects',
      'section-contact-cta': 'contact',
      'section-contact': 'contact',
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratiosById.set(entry.target.id, entry.intersectionRatio);
        });

        let bestRoute: RouteId = 'index';
        let bestRatio = -1;
        ratiosById.forEach((ratio, id) => {
          const route = idToRoute[id];
          if (route && ratio > bestRatio) {
            bestRatio = ratio;
            bestRoute = route;
          }
        });

        if (bestRatio > 0.08) {
          setActiveSection(bestRoute);
        }
      },
      {
        threshold: [0.1, 0.25, 0.45, 0.65],
        rootMargin: '-12% 0px -25% 0px',
      }
    );

    Object.keys(idToRoute).forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Sync 3D camera atmosphere and dynamic SEO metadata to active visible section
  useEffect(() => {
    worldRef.current?.setRoute(activeSection);

    const metaMap: Record<RouteId, { title: string; desc: string }> = {
      index: {
        title: 'Aaryavart Ventures® — Digital Marketing, Technology & Film Production',
        desc: 'Aaryavart Ventures is an integrated digital marketing, web development, and creative film production studio.',
      },
      projects: {
        title: selectedProject
          ? `${selectedProject.title} — Aaryavart Ventures®`
          : 'Projects & Original Productions — Aaryavart Ventures®',
        desc: 'Explore client commissions and original film, technology, and creative production work by Aaryavart Ventures.',
      },
      divisions: {
        title: 'Services & Divisions — Aaryavart Ventures®',
        desc: 'Digital Marketing, Technology & Web Development, and Films & Creative Production by Aaryavart Ventures.',
      },
      contact: {
        title: 'Contact — Aaryavart Ventures®',
        desc: 'Start a digital marketing, web engineering, or film production enquiry with Aaryavart Ventures.',
      },
    };

    const currentMeta = metaMap[activeSection];
    document.title = currentMeta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', currentMeta.desc);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute(
        'href',
        `https://aaryavartventures.com${routeToPath(activeSection, selectedProject?.slug)}`
      );
    }
  }, [activeSection, selectedProject]);

  // Browser Back / Forward synchronization
  useEffect(() => {
    const onPopState = () => {
      const nextRoute = pathToRoute(window.location.pathname);
      const slug = getProjectSlugFromSearch(window.location.search);
      const nextProject = slug ? PROJECTS.find((p) => p.slug === slug) ?? null : null;
      setSelectedProject(nextProject);
      setMenuOpen(false);
      setActiveSection(nextRoute);
      scrollToElement(SECTION_IDS[nextRoute]);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [scrollToElement]);

  const handleNavigate = useCallback(
    (next: RouteId) => {
      const targetPath = routeToPath(next);
      const currentFull = window.location.pathname + window.location.search;
      if (currentFull !== targetPath) {
        window.history.pushState({ route: next }, '', targetPath);
      }
      setSelectedProject(null);
      setActiveSection(next);
      scrollToElement(SECTION_IDS[next]);
    },
    [scrollToElement]
  );

  const handleSelectProject = useCallback((project: ProjectItem | null) => {
    setSelectedProject(project);
    if (project) {
      const targetPath = routeToPath('projects', project.slug);
      if (window.location.pathname + window.location.search !== targetPath) {
        window.history.pushState({ route: 'projects', projectSlug: project.slug }, '', targetPath);
      }
    } else {
      const targetPath = routeToPath('projects');
      if (window.location.pathname + window.location.search !== targetPath) {
        window.history.pushState({ route: 'projects' }, '', targetPath);
      }
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    if (audioEngine.getMuted()) {
      audioEngine.init(true);
      setIsMuted(false);
    } else {
      const muted = audioEngine.toggleMute();
      setIsMuted(muted);
    }
  }, []);

  const handleExploreDivisionProjects = useCallback(
    (filter: ProjectDiscipline) => {
      setProjectCollection('all');
      setProjectFilter(filter);
      handleNavigate('projects');
    },
    [handleNavigate]
  );

  const handleOpenOriginalProductions = useCallback(() => {
    setProjectCollection('original');
    setProjectFilter('All');
    handleNavigate('projects');
  }, [handleNavigate]);

  const handleRequestDivisionEnquiry = useCallback(
    (serviceName: string) => {
      setContactService(serviceName);
      handleNavigate('contact');
    },
    [handleNavigate]
  );

  return (
    <div className={`app-shell route-${activeSection}`}>
      <div ref={glContainerRef} id="gl-container" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      <CustomCursor reducedMotion={reducedMotion} currentRoute={activeSection} />

      <HudChrome
        currentRoute={activeSection}
        onNavigate={handleNavigate}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((prev) => !prev)}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenOriginalProductions={handleOpenOriginalProductions}
        hideFooter={activeSection !== 'index' || Boolean(selectedProject) || menuOpen}
      />

      <main className="stage-overlay">
        <HomeView
          onNavigate={handleNavigate}
          reducedMotion={reducedMotion}
          hasInteracted={hasInteracted}
        />

        <AboutView
          onNavigate={handleNavigate}
          reducedMotion={reducedMotion}
        />

        <DivisionsView
          onExploreProjects={handleExploreDivisionProjects}
          onRequestEnquiry={handleRequestDivisionEnquiry}
          reducedMotion={reducedMotion}
        />

        <StudioView
          onRequestEnquiry={handleRequestDivisionEnquiry}
          reducedMotion={reducedMotion}
        />

        <ProductionView
          onRequestEnquiry={handleRequestDivisionEnquiry}
          reducedMotion={reducedMotion}
        />

        <ProjectsView
          initialCollection={projectCollection}
          initialDiscipline={projectFilter}
          onSelectProject={handleSelectProject}
          reducedMotion={reducedMotion}
        />

        <PodcastView
          onRequestEnquiry={handleRequestDivisionEnquiry}
          reducedMotion={reducedMotion}
        />

        <ClientsView reducedMotion={reducedMotion} />

        <ContactCtaView
          onStartEnquiry={() => handleNavigate('contact')}
          reducedMotion={reducedMotion}
        />

        <CollaborationsStrip />

        <ContactView initialService={contactService} reducedMotion={reducedMotion} />
      </main>

      <SiteFooter
        onNavigate={handleNavigate}
        onScrollToAbout={() => scrollToElement('section-about')}
      />

      <Suspense fallback={null}>
        <MenuDrawer
          isOpen={menuOpen}
          currentRoute={activeSection}
          onNavigate={handleNavigate}
          onClose={() => setMenuOpen(false)}
          reducedMotion={reducedMotion}
        />

        <ProjectModal
          project={selectedProject}
          onClose={() => handleSelectProject(null)}
          onSelectProject={handleSelectProject}
          allProjects={PROJECTS}
          reducedMotion={reducedMotion}
        />
      </Suspense>

      <SpeedInsights />
    </div>
  );
};
