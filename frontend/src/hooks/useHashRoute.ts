import { useCallback, useEffect, useState } from 'react';

//Hash routing without a router library. Hashes use only letters, digits and dashes
//so they survive viewers that filter the URL fragment:
//#mapa          unit map
//#n3-leccion-2  level 3, lesson 2 (0 is theory)
//#n3-resumen    level 3 summary
export type Route =
  | { name: 'home' }
  | { name: 'lesson'; levelId: string; lesson: number }
  | { name: 'summary'; levelId: string };

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#/, '');
  const lesson = /^(n\d+)-leccion-(\d+)$/.exec(h);
  if (lesson) return { name: 'lesson', levelId: lesson[1]!, lesson: Number(lesson[2]) };
  const summary = /^(n\d+)-resumen$/.exec(h);
  if (summary) return { name: 'summary', levelId: summary[1]! };
  return { name: 'home' };
}

export function routeToHash(route: Route): string {
  switch (route.name) {
    case 'lesson':
      return `#${route.levelId}-leccion-${route.lesson}`;
    case 'summary':
      return `#${route.levelId}-resumen`;
    default:
      return '#mapa';
  }
}

export function useHashRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((next: Route) => {
    const hash = routeToHash(next);
    if (window.location.hash !== hash) window.location.hash = hash;
    setRoute(next);
    window.scrollTo({ top: 0 });
  }, []);

  return { route, navigate };
}
