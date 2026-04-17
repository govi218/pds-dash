/**
 * Minimal hash router for pds-dash
 * Tracks window.location.hash as reactive state
 */

function getRoute(): string {
  const hash = window.location.hash;
  // Strip leading #/ or # to get the route name
  if (hash.startsWith('#/')) return hash.slice(2);
  if (hash.startsWith('#')) return hash.slice(1);
  return '';
}

class Router {
  route = $state(getRoute());

  constructor() {
    window.addEventListener('hashchange', () => {
      this.route = getRoute();
    });
  }

  navigate(path: string): void {
    window.location.hash = `#/${path}`;
  }

  back(): void {
    window.location.hash = '';
  }
}

export const router = new Router();
