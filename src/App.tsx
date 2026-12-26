/**
 * Mulwa Brews — Application Shell, Multi-Page Router & Interactive Cocktail Showcase
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { CocktailShowcase } from './components/CocktailShowcase';
import { FlyingGlass, type ActiveFlight } from './components/FlyingGlass';
import { type PageRoute } from './components/Footer';
import { Navbar } from './components/Navbar';
import { MenuPanel } from './components/OverlayPanels';
import { RouteErrorBoundary } from './components/RouteErrorBoundary';
import {
  resolveSlideDirection,
  stepIndex,
  wrapIndex,
  type SlideDirection,
} from './lib/carousel';
import {
  addItemToCart,
  getCartCount,
  loadCartFromStorage,
  removeCartItem,
  saveCartToStorage,
  updateCartQuantity,
  type CartItem,
} from './lib/cart';
import { DRINK_VISUAL_THEMES } from './lib/drinkPhotos';
import { computeLayout, rgbToCss, type SceneLayout } from './lib/math';
import {
  getCocktailPath,
  getRoutePath,
  parseCurrentLocation,
  type AppLocation,
} from './lib/routes';
import {
  ALL_DRINKS,
  getDrinkBySlug,
  type TeaDefinition,
} from './lib/teas';
type LazyRouteKey = Exclude<PageRoute, 'home'> | 'cocktail-detail';

const ROUTE_LOADERS: Record<LazyRouteKey, () => Promise<Record<string, unknown>>> = {
  'cocktail-detail': () => import('./pages/CocktailDetailPage'),
  cocktails: () => import('./pages/CocktailsPage'),
  story: () => import('./pages/StoryPage'),
  tab: () => import('./pages/TabPage'),
  visit: () => import('./pages/VisitPage'),
  voices: () => import('./pages/VoicesPage'),
};

const routeModulePromises = new Map<LazyRouteKey, Promise<Record<string, unknown>>>();

function loadRouteModule<T>(route: LazyRouteKey, retries = 1): Promise<T> {
  const existing = routeModulePromises.get(route);
  if (existing) {
    return existing as Promise<T>;
  }

  const attempt = (remaining: number): Promise<Record<string, unknown>> =>
    ROUTE_LOADERS[route]().catch((error) => {
      if (remaining > 0) {
        return new Promise<Record<string, unknown>>((resolve, reject) => {
          window.setTimeout(() => {
            attempt(remaining - 1).then(resolve, reject);
          }, 250);
        });
      }
      routeModulePromises.delete(route);
      throw error;
    });

  const promise = attempt(retries);
  routeModulePromises.set(route, promise);
  return promise as Promise<T>;
}

function prefetchRoute(route: PageRoute | 'cocktail-detail'): void {
  if (route === 'home') return;
  loadRouteModule(route, 0).catch(() => {
    // Speculative hover/focus prefetch should never raise an unhandled rejection.
    routeModulePromises.delete(route);
  });
}

const CocktailDetailPage = lazy(() =>
  loadRouteModule<typeof import('./pages/CocktailDetailPage')>('cocktail-detail').then((m) => ({
    default: m.CocktailDetailPage,
  }))
);
const CocktailsPage = lazy(() =>
  loadRouteModule<typeof import('./pages/CocktailsPage')>('cocktails').then((m) => ({
    default: m.CocktailsPage,
  }))
);
const StoryPage = lazy(() =>
  loadRouteModule<typeof import('./pages/StoryPage')>('story').then((m) => ({
    default: m.StoryPage,
  }))
);
const TabPage = lazy(() =>
  loadRouteModule<typeof import('./pages/TabPage')>('tab').then((m) => ({
    default: m.TabPage,
  }))
);
const VisitPage = lazy(() =>
  loadRouteModule<typeof import('./pages/VisitPage')>('visit').then((m) => ({
    default: m.VisitPage,
  }))
);
const VoicesPage = lazy(() =>
  loadRouteModule<typeof import('./pages/VoicesPage')>('voices').then((m) => ({
    default: m.VoicesPage,
  }))
);

const ROUTE_TITLES: Record<PageRoute, string> = {
  home: 'Mulwa Brews — Bar, Kilimani',
  cocktails: 'Cocktails & Zero-Proof Pours — Mulwa Brews',
  story: 'Our Story — Mulwa Brews',
  voices: 'Guest Voices — Mulwa Brews',
  visit: 'Visit & Reserve — Mulwa Brews',
  tab: 'My Tab — Mulwa Brews',
};

const ROUTE_DESCRIPTIONS: Record<PageRoute, string> = {
  home: 'Swipe infinitely through thirty-nine Mulwa Brews botanical cocktails and zero-proof pours with studio photography and fast responsive controls. Build your tab in Kilimani.',
  cocktails: 'Browse thirty-nine botanical cocktails and zero-proof coolers at Mulwa Brews in Kilimani, Nairobi. Filter by style and build your tab.',
  story: 'Learn the craft, Kenyan botanical sourcing, and bar philosophy behind Mulwa Brews on Argwings Kodhek Road, Kilimani — with bar photography and rotating Kenyan newspaper comic panels.',
  voices: 'Read what Nairobi regulars say about Mulwa Brews cocktails, zero-proof pours, and patio nights in Kilimani.',
  visit: 'Find Mulwa Brews on Argwings Kodhek Road, Kilimani, Nairobi. Check opening hours, contact details, and reserve a table.',
  tab: 'Review your selected cocktails, choose a payment method, place your order, and view recent receipts at Mulwa Brews.',
};

export default function App() {
  const [location, setLocation] = useState<AppLocation>(() => parseCurrentLocation());
  const route = location.route;
  const [layout, setLayout] = useState<SceneLayout>(() =>
    computeLayout(
      typeof window !== 'undefined' ? window.innerWidth : 1440,
      typeof window !== 'undefined' ? window.innerHeight : 900
    )
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [activeTeaIndex, setActiveTeaIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<SlideDirection>('next');
  const [transitionSeq, setTransitionSeq] = useState(0);

  const basketRef = useRef<HTMLSpanElement | null>(null);
  const addBtnRef = useRef<HTMLButtonElement | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => loadCartFromStorage());
  const [flights, setFlights] = useState<ActiveFlight[]>([]);
  const flightSeqRef = useRef(0);
  const [basketSquashKey, setBasketSquashKey] = useState(0);
  const [badgePopKey, setBadgePopKey] = useState(0);
  const [badgeIsFirst, setBadgeIsFirst] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [detailBackRoute, setDetailBackRoute] = useState<PageRoute>('cocktails');

  const cartCount = getCartCount(cartItems);
  const currentDrink = ALL_DRINKS[activeTeaIndex] ?? ALL_DRINKS[0];
  const backdropCss =
    DRINK_VISUAL_THEMES[currentDrink.id]?.baseHex ?? rgbToCss(currentDrink.backdrop);

  useEffect(() => {
    saveCartToStorage(cartItems);
  }, [cartItems]);

  // Synchronize document title, description, canonical link, and social tags per route.
  useEffect(() => {
    let title: string;
    let description: string;
    let canonicalPath: string;

    if (location.route === 'cocktail-detail') {
      const drink = (location.drinkSlug && getDrinkBySlug(location.drinkSlug)) || ALL_DRINKS[0];
      title = `${drink.name} — Mulwa Brews`;
      description = `${drink.name} (${drink.glassType}) at Mulwa Brews, Kilimani. ${drink.notes}`;
      canonicalPath = getCocktailPath(drink.slug);
    } else {
      title = ROUTE_TITLES[location.route];
      description = ROUTE_DESCRIPTIONS[location.route];
      canonicalPath = getRoutePath(location.route);
    }

    document.title = title;

    const fullUrl = `${window.location.origin}${canonicalPath}`;
    const setMeta = (selector: string, attrs: Record<string, string>, content: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', { name: 'description' }, description);
    setMeta('meta[property="og:title"]', { property: 'og:title' }, title);
    setMeta('meta[property="og:description"]', { property: 'og:description' }, description);
    setMeta('meta[property="og:url"]', { property: 'og:url' }, fullUrl);
    setMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, title);
    setMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', fullUrl);
  }, [location.route, location.drinkSlug]);

  // Keep body/html background harmonized with active drink or cream subpages.
  useEffect(() => {
    const bg = route === 'home' ? backdropCss : '#fff6ea';
    document.body.style.backgroundColor = bg;
    document.documentElement.style.backgroundColor = bg;
  }, [route, backdropCss]);

  // Clean History API routing with legacy #/... upgrade.
  useEffect(() => {
    const initial = parseCurrentLocation();
    if (window.location.hash && window.location.hash.startsWith('#/')) {
      const cleanPath =
        initial.route === 'cocktail-detail' && initial.drinkSlug
          ? getCocktailPath(initial.drinkSlug)
          : getRoutePath(initial.route === 'cocktail-detail' ? 'cocktails' : initial.route);
      window.history.replaceState(null, '', cleanPath);
    }

    const onPopState = () => {
      const next = parseCurrentLocation();
      setMenuOpen(false);
      setLocation(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: PageRoute) => {
    setMenuOpen(false);
    const targetPath = getRoutePath(nextRoute);
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
    setLocation({ route: nextRoute });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToDrink = useCallback((slug: string, fromRoute?: PageRoute) => {
    setMenuOpen(false);
    const originRoute: PageRoute =
      fromRoute ?? (route === 'cocktail-detail' ? detailBackRoute : route);
    setDetailBackRoute(originRoute);
    const path = getCocktailPath(slug);
    if (window.location.pathname !== path || window.location.hash) {
      window.history.pushState({ fromRoute: originRoute }, '', path);
    }
    setLocation({ route: 'cocktail-detail', drinkSlug: slug });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route, detailBackRoute]);

  const handleSelectHeroDrink = useCallback(
    (idx: number, explicitDirection?: SlideDirection) => {
      const targetIdx = wrapIndex(idx, ALL_DRINKS.length);
      setMenuOpen(false);

      if (targetIdx !== activeTeaIndex) {
        const dir =
          explicitDirection ?? resolveSlideDirection(activeTeaIndex, targetIdx, ALL_DRINKS.length);
        setSlideDirection(dir);
        setActiveTeaIndex(targetIdx);
        setTransitionSeq((seq) => seq + 1);
      }

      if (route !== 'home') {
        window.history.pushState(null, '', getRoutePath('home'));
        setLocation({ route: 'home' });
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [activeTeaIndex, route]
  );

  useEffect(() => {
    const onResize = () => setLayout(computeLayout(window.innerWidth, window.innerHeight));
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Keyboard navigation for switching signature cocktails on home.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      if (route !== 'home' || typing || menuOpen) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSelectHeroDrink(stepIndex(activeTeaIndex, 1, ALL_DRINKS.length), 'next');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSelectHeroDrink(stepIndex(activeTeaIndex, -1, ALL_DRINKS.length), 'prev');
      } else if (e.key === 'Home') {
        e.preventDefault();
        handleSelectHeroDrink(0, 'prev');
      } else if (e.key === 'End') {
        e.preventDefault();
        handleSelectHeroDrink(ALL_DRINKS.length - 1, 'next');
      } else if (/^[1-9]$/.test(e.key)) {
        const target = Number(e.key) - 1;
        if (target < ALL_DRINKS.length) {
          e.preventDefault();
          handleSelectHeroDrink(target);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTeaIndex, handleSelectHeroDrink, menuOpen, route]);

  const incrementCartImmediate = useCallback((drink: TeaDefinition) => {
    setCartItems((prev) => {
      const wasEmpty = getCartCount(prev) === 0;
      setBadgeIsFirst(wasEmpty);
      setBasketSquashKey((k) => k + 1);
      setBadgePopKey((k) => k + 1);
      return addItemToCart(prev, drink.id);
    });
  }, []);

  const handleAddCurrentDrink = useCallback(() => {
    const basketEl = basketRef.current;
    const btnEl = addBtnRef.current;
    if (reducedMotion || !basketEl || !btnEl) {
      incrementCartImmediate(currentDrink);
      return;
    }
    const sourceRect = btnEl.getBoundingClientRect();
    const targetRect = basketEl.getBoundingClientRect();
    flightSeqRef.current += 1;
    setFlights((prev) => [
      ...prev,
      {
        id: flightSeqRef.current,
        tea: currentDrink,
        startRect: sourceRect,
        targetRect,
      },
    ]);
  }, [currentDrink, incrementCartImmediate, reducedMotion]);

  const handleFlightLand = useCallback(
    (flightId: number, tea: TeaDefinition) => {
      setFlights((prev) => prev.filter((f) => f.id !== flightId));
      incrementCartImmediate(tea);
    },
    [incrementCartImmediate]
  );

  const handleClearCart = useCallback(() => {
    setCartItems([]);
    saveCartToStorage([]);
  }, []);

  const isUpright = layout.isUpright;

  return (
    <div
      className={`relative w-full overflow-x-clip transition-colors duration-200 ${
        route === 'home' ? 'h-[100dvh] overflow-hidden' : 'min-h-screen'
      }`}
      style={{ backgroundColor: route === 'home' ? backdropCss : '#fff6ea' }}
    >
      {/* Persistent minimal navigation bar */}
      <Navbar
        layout={layout}
        currentRoute={route}
        menuOpen={menuOpen}
        cartCount={cartCount}
        basketSquashKey={basketSquashKey}
        badgePopKey={badgePopKey}
        badgeIsFirst={badgeIsFirst}
        basketRef={basketRef}
        onNavigate={navigate}
        onPrefetchRoute={prefetchRoute}
        onToggleMenu={() => setMenuOpen((o) => !o)}
      />

      {/* Global Menu Drawer */}
      <MenuPanel
        open={menuOpen}
        currentRoute={route}
        activeTeaIndex={activeTeaIndex}
        cartCount={cartCount}
        navBottom={layout.navBottom}
        isUpright={isUpright}
        onClose={() => setMenuOpen(false)}
        onNavigate={navigate}
        onSelectHeroDrink={handleSelectHeroDrink}
      />

      {route === 'home' ? (
        <>
          <CocktailShowcase
            drinks={ALL_DRINKS}
            activeIndex={activeTeaIndex}
            direction={slideDirection}
            transitionSeq={transitionSeq}
            layout={layout}
            reducedMotion={reducedMotion}
            addBtnRef={addBtnRef}
            onSelectIndex={handleSelectHeroDrink}
            onAddCurrentDrink={handleAddCurrentDrink}
            onNavigateToDrink={(slug) => navigateToDrink(slug, 'home')}
          />
          <FlyingGlass flights={flights} onLand={handleFlightLand} />
        </>
      ) : (
        <RouteErrorBoundary
          resetKey={`${route}:${location.drinkSlug ?? ''}`}
          onGoHome={() => navigate('home')}
        >
          <Suspense fallback={<main className="min-h-[100dvh] w-full" style={{ backgroundColor: '#fff6ea' }} />}>
            {route === 'cocktails' && (
              <CocktailsPage
                onAddDrink={incrementCartImmediate}
                onSelectDrink={navigateToDrink}
                onNavigate={navigate}
              />
            )}
            {route === 'cocktail-detail' && (
              <CocktailDetailPage
                drink={(location.drinkSlug && getDrinkBySlug(location.drinkSlug)) || ALL_DRINKS[0]}
                onAddDrink={(drink, qty) => {
                  setCartItems((prev) => {
                    let next = prev;
                    for (let i = 0; i < qty; i += 1) {
                      next = addItemToCart(next, drink.id);
                    }
                    return next;
                  });
                  setBasketSquashKey((k) => k + 1);
                  setBadgeIsFirst(cartCount === 0);
                  setBadgePopKey((k) => k + 1);
                }}
                onSelectDrink={(slug) => navigateToDrink(slug, detailBackRoute)}
                onNavigate={navigate}
                backRoute={detailBackRoute}
                onBack={() => navigate(detailBackRoute)}
              />
            )}
            {route === 'story' && (
              <StoryPage onNavigate={navigate} onSelectDrink={navigateToDrink} />
            )}
            {route === 'voices' && (
              <VoicesPage onNavigate={navigate} onSelectDrink={navigateToDrink} />
            )}
            {route === 'visit' && <VisitPage onNavigate={navigate} />}
            {route === 'tab' && (
              <TabPage
                items={cartItems}
                onUpdateQty={(id, delta) =>
                  setCartItems((prev) => updateCartQuantity(prev, id, delta))
                }
                onRemove={(id) => setCartItems((prev) => removeCartItem(prev, id))}
                onClearCart={handleClearCart}
                onSelectDrink={navigateToDrink}
                onNavigate={navigate}
              />
            )}
          </Suspense>
        </RouteErrorBoundary>
      )}
    </div>
  );
}
