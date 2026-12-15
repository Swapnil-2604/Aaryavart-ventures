import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import type { RouteId } from './config/tokens';
import { getProjectSlugFromSearch, pathToRoute, routeToPath } from './config/routes';
import type { ProjectCollection, ProjectDiscipline, ProjectItem } from './data/projects';
import { PROJECTS } from './data/projects';
import { audioEngine } from './engine/AudioEngine';
import { WorldScene } from './engine/WorldScene';
import { usePointer } from './hooks/usePointer';
import { useReducedMotion } from './hooks/useReducedMotion';
import { LoaderEntrance } from './components/LoaderEntrance';
import { CustomCursor } from './components/CustomCursor';
import { HudChrome } from './components/HudChrome';
import { HomeView } from './views/HomeView';

const DivisionsView = lazy(() =>
  import('./views/DivisionsView').then((m) => ({ default: m.DivisionsView }))
);
const ProjectsView = lazy(() =>
  import('./views/ProjectsView').then((m) => ({ default: m.ProjectsView }))
);
const ContactView = lazy(() =>
  import('./views/ContactView').then((m) => ({ default: m.ContactView }))
);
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

export const App: React.FC = () => {
  const glContainerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<WorldScene | null>(null);
  const reducedMotion = useReducedMotion();

  const [sceneReady, setSceneReady] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [route, setRoute] = useState<RouteId>(() =>
    typeof window !== 'undefined' ? pathToRoute(window.location.pathname) : 'index'
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [projectCollection, setProjectCollection] = useState<ProjectCollection | 'all'>('all');
  const [projectFilter, setProjectFilter] = useState<ProjectDiscipline | 'All'>('All');
  const [contactService, setContactService] = useState<string>('Digital Marketing');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(resolveInitialProject);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const handleDragSuccess = useCallback(() => {
    setHasInteracted(true);
  }, []);

  const pointerRef = usePointer(handleDragSuccess);

  useEffect(() => {
    const container = glContainerRef.current;
    if (!container) return;

    const world = new WorldScene(container, pointerRef, reducedMotion, () => {
      setSceneReady(true);
    });
    worldRef.current = world;
    // Sync initial camera to deep-linked route if not index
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

  useEffect(() => {
    worldRef.current?.setRoute(route);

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

    const currentMeta = metaMap[route];
    document.title = currentMeta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', currentMeta.desc);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute(
        'href',
        `https://aaryavartventures.com${routeToPath(route, selectedProject?.slug)}`
      );
    }
  }, [route, selectedProject]);

  // Browser Back / Forward synchronization
  useEffect(() => {
    const onPopState = () => {
      const nextRoute = pathToRoute(window.location.pathname);
      const slug = getProjectSlugFromSearch(window.location.search);
      const nextProject = slug ? PROJECTS.find((p) => p.slug === slug) ?? null : null;
      setRoute(nextRoute);
      setSelectedProject(nextProject);
      setMenuOpen(false);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleEnter = useCallback((withAudio: boolean) => {
    setIsMuted(!withAudio);
    setHasEntered(true);
  }, []);

  const handleNavigate = useCallback(
    (next: RouteId) => {
      const targetPath = routeToPath(next);
      const currentFull = window.location.pathname + window.location.search;
      if (currentFull !== targetPath) {
        window.history.pushState({ route: next }, '', targetPath);
      }
      setSelectedProject(null);
      setRoute(next);
      if (next !== 'projects') {
        setProjectCollection('all');
        setProjectFilter('All');
      }
    },
    []
  );

  const handleSelectProject = useCallback((project: ProjectItem | null) => {
    setSelectedProject(project);
    if (project) {
      const targetPath = routeToPath('projects', project.slug);
      const currentFull = window.location.pathname + window.location.search;
      if (currentFull !== targetPath) {
        window.history.pushState({ route: 'projects', projectSlug: project.slug }, '', targetPath);
      }
    } else {
      const targetPath = routeToPath('projects');
      const currentFull = window.location.pathname + window.location.search;
      if (currentFull !== targetPath) {
        window.history.pushState({ route: 'projects' }, '', targetPath);
      }
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    const muted = audioEngine.toggleMute();
    setIsMuted(muted);
  }, []);

  const handleExploreDivisionProjects = useCallback(
    (filter: ProjectDiscipline) => {
      setProjectCollection('all');
      setProjectFilter(filter);
      const targetPath = routeToPath('projects');
      if (window.location.pathname + window.location.search !== targetPath) {
        window.history.pushState({ route: 'projects' }, '', targetPath);
      }
      setRoute('projects');
    },
    []
  );

  const handleOpenOriginalProductions = useCallback(() => {
    setProjectCollection('original');
    setProjectFilter('All');
    const targetPath = routeToPath('projects');
    if (window.location.pathname + window.location.search !== targetPath) {
      window.history.pushState({ route: 'projects' }, '', targetPath);
    }
    setSelectedProject(null);
    setRoute('projects');
  }, []);

  const handleRequestDivisionEnquiry = useCallback((serviceName: string) => {
    setContactService(serviceName);
    const targetPath = routeToPath('contact');
    if (window.location.pathname + window.location.search !== targetPath) {
      window.history.pushState({ route: 'contact' }, '', targetPath);
    }
    setSelectedProject(null);
    setRoute('contact');
  }, []);

  return (
    <div className={`app-shell route-${route}`}>
      <div ref={glContainerRef} id="gl-container" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      <CustomCursor reducedMotion={reducedMotion} currentRoute={route} />

      {!hasEntered && (
        <LoaderEntrance
          onEnter={handleEnter}
          reducedMotion={reducedMotion}
          sceneReady={sceneReady}
        />
      )}

      {hasEntered && (
        <>
          <HudChrome
            currentRoute={route}
            onNavigate={handleNavigate}
            menuOpen={menuOpen}
            onToggleMenu={() => setMenuOpen((prev) => !prev)}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onOpenOriginalProductions={handleOpenOriginalProductions}
            hideFooter={
              route === 'projects' ||
              Boolean(selectedProject) ||
              menuOpen ||
              (isMobileViewport && (route === 'contact' || route === 'divisions'))
            }
          />

          <main className="stage-overlay">
            {route === 'index' && (
              <HomeView
                onNavigate={handleNavigate}
                reducedMotion={reducedMotion}
                hasInteracted={hasInteracted}
              />
            )}
            <Suspense fallback={null}>
              {route === 'divisions' && (
                <DivisionsView
                  onExploreProjects={handleExploreDivisionProjects}
                  onRequestEnquiry={handleRequestDivisionEnquiry}
                  reducedMotion={reducedMotion}
                />
              )}
              {route === 'projects' && (
                <ProjectsView
                  initialCollection={projectCollection}
                  initialDiscipline={projectFilter}
                  onSelectProject={handleSelectProject}
                  reducedMotion={reducedMotion}
                />
              )}
              {route === 'contact' && <ContactView initialService={contactService} />}
            </Suspense>
          </main>

          <Suspense fallback={null}>
            <MenuDrawer
              isOpen={menuOpen}
              currentRoute={route}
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
        </>
      )}
      <SpeedInsights />
    </div>
  );
};
