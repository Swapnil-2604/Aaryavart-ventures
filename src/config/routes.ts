import type { RouteId } from './tokens';

const ROUTE_PATHS: Record<RouteId, string> = {
  index: '/',
  projects: '/projects',
  divisions: '/services',
  contact: '/contact',
};

export function routeToPath(route: RouteId, projectSlug?: string | null): string {
  const base = ROUTE_PATHS[route] ?? '/';
  if (route === 'projects' && projectSlug) {
    return `${base}?project=${encodeURIComponent(projectSlug)}`;
  }
  return base;
}

export function pathToRoute(pathname: string): RouteId {
  const clean = pathname.replace(/\/+$/, '') || '/';
  switch (clean) {
    case '/projects':
      return 'projects';
    case '/services':
    case '/divisions':
      return 'divisions';
    case '/contact':
      return 'contact';
    case '/':
    default:
      return 'index';
  }
}

export function getProjectSlugFromSearch(search: string): string | null {
  const params = new URLSearchParams(search);
  return params.get('project');
}
