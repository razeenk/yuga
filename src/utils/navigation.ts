export interface RouteState {
  page: 'home' | 'register' | 'admin';
  preselectedEventId?: string;
}

export function parseHashRoute(hash: string = window.location.hash): RouteState {
  if (hash.startsWith('#/admin')) {
    return { page: 'admin' };
  }

  if (!hash.startsWith('#/register')) {
    return { page: 'home' };
  }

  const queryIndex = hash.indexOf('?');
  if (queryIndex === -1) {
    return { page: 'register' };
  }

  const params = new URLSearchParams(hash.slice(queryIndex + 1));
  const eventId = params.get('event')?.trim() || undefined;
  return { page: 'register', preselectedEventId: eventId };
}

export function getRegisterHash(eventId?: string): string {
  return eventId ? `#/register?event=${encodeURIComponent(eventId)}` : '#/register';
}

export function navigateToRegister(eventId?: string): void {
  const targetHash = getRegisterHash(eventId);
  if (window.location.hash === targetHash) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  window.location.hash = targetHash;
}

export function navigateToHome(sectionId?: string): void {
  if (window.location.hash.startsWith('#/register') || window.location.hash.startsWith('#/admin')) {
    window.location.hash = sectionId ? `#${sectionId}` : '#home';
    return;
  }

  if (sectionId) {
    const el = document.getElementById(sectionId);
    if (el) {
      const top = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top, behavior: 'smooth' });
      return;
    }
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}
