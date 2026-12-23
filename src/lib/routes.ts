/**
 * Mulwa Brews — Clean Path Routing Helpers
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import type { PageRoute } from '../components/Footer';

export interface AppLocation {
  readonly route: PageRoute | 'cocktail-detail';
  readonly drinkSlug?: string;
}

const STATIC_PATHS: Record<PageRoute, string> = {
  home: '/',
  cocktails: '/cocktails',
  story: '/story',
  voices: '/voices',
  visit: '/visit',
  tab: '/tab',
};

export function getRoutePath(route: PageRoute): string {
  return STATIC_PATHS[route];
}

export function getCocktailPath(slug: string): string {
  return `/cocktails/${encodeURIComponent(slug)}`;
}

/**
 * Normalizes a clean pathname (or legacy hash path) into an AppLocation.
 */
export function parsePathToLocation(rawPath: string): AppLocation {
  const cleaned = rawPath
    .split('?')[0]
    .replace(/^#/, '')
    .replace(/\/+$/, '')
    .trim()
    .toLowerCase();

  if (!cleaned || cleaned === '/') {
    return { route: 'home' };
  }

  const normalized = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  const segments = normalized.slice(1).split('/').filter(Boolean);
  const first = segments[0];

  if ((first === 'cocktails' || first === 'drinks' || first === 'menu') && segments[1]) {
    return { route: 'cocktail-detail', drinkSlug: decodeURIComponent(segments[1]) };
  }
  if (first === 'cocktails' || first === 'drinks' || first === 'menu') {
    return { route: 'cocktails' };
  }
  if (first === 'story' || first === 'about') {
    return { route: 'story' };
  }
  if (first === 'voices' || first === 'reviews') {
    return { route: 'voices' };
  }
  if (first === 'visit' || first === 'book' || first === 'contact') {
    return { route: 'visit' };
  }
  if (first === 'tab' || first === 'cart') {
    return { route: 'tab' };
  }

  return { route: 'home' };
}

export function parseCurrentLocation(): AppLocation {
  if (typeof window === 'undefined') return { route: 'home' };
  if (window.location.hash && window.location.hash.startsWith('#/')) {
    return parsePathToLocation(window.location.hash);
  }
  return parsePathToLocation(window.location.pathname);
}
