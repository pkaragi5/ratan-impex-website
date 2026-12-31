import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
} from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import type { CatalogueProduct, EnquiryCartItem } from './data/catalogue';
import {
  initGA4,
  trackBrandShortlistToggle,
  trackPageView,
} from './utils/analytics';
import { applyRouteSeo } from './utils/seo';
import {
  MorphChoreographer,
  type ActiveMorphSession,
} from './navigation/MorphChoreographer';
import {
  captureFrozenOutgoingPage,
  measureMorphNodes,
} from './navigation/morphRegistry';
import {
  getTransitionDirection,
  normalizeRoutePath,
  preloadRouteChunk,
  resolveExhibitionSpace,
  warmPrimaryRouteChunks,
} from './navigation/spatialRoutes';

function lazyWithRetry<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>,
) {
  return lazy<T>(async () => {
    try {
      return await loader();
    } catch (firstErr) {
      await new Promise((resolve) => window.setTimeout(resolve, 350));
      try {
        return await loader();
      } catch {
        throw firstErr;
      }
    }
  });
}

const ProductsPage = lazyWithRetry(() =>
  import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })),
);
const ProductDetailPage = lazyWithRetry(() =>
  import('./pages/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  })),
);
const AboutPage = lazyWithRetry(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const OurTeamPage = lazyWithRetry(() =>
  import('./pages/OurTeamPage').then((m) => ({ default: m.OurTeamPage })),
);
const DistributionPage = lazyWithRetry(() =>
  import('./pages/DistributionPage').then((m) => ({
    default: m.DistributionPage,
  })),
);
const GalleryPage = lazyWithRetry(() =>
  import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage })),
);
const EnquirePage = lazyWithRetry(() =>
  import('./pages/EnquirePage').then((m) => ({ default: m.EnquirePage })),
);
const LegalPage = lazyWithRetry(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })),
);
const EnquiryShortlistDrawer = lazyWithRetry(() =>
  import('./components/EnquiryShortlistDrawer').then((m) => ({
    default: m.EnquiryShortlistDrawer,
  })),
);

interface LocationState {
  pathname: string;
  search: string;
}

const ENQUIRY_STORAGE_KEY = 'ratan_impex_enquiry_list_v1';

function readStoredEnquiryItems(): EnquiryCartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ENQUIRY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is EnquiryCartItem =>
        Boolean(item) &&
        typeof item.productId === 'string' &&
        typeof item.productName === 'string' &&
        typeof item.brandName === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

function normalizePath(rawPath: string): string {
  const clean = rawPath.replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

function readLocation(): LocationState {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '' };
  }
  return {
    pathname: normalizePath(window.location.pathname || '/'),
    search: window.location.search || '',
  };
}

export default function App() {
  const [location, setLocation] = useState<LocationState>(() => readLocation());
  const [shortlistedBrands, setShortlistedBrands] = useState<string[]>([]);
  const [enquiryItems, setEnquiryItems] = useState<EnquiryCartItem[]>(() =>
    readStoredEnquiryItems(),
  );
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [hasOpenedShortlist, setHasOpenedShortlist] = useState(false);

  const [hasNavigatedInSession, setHasNavigatedInSession] = useState(false);
  const [homeNavbarRevealed, setHomeNavbarRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const initialPath = readLocation().pathname;
    if (initialPath !== '/') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [morphSession, setMorphSession] = useState<ActiveMorphSession | null>(null);

  const mainRef = useRef<HTMLElement | null>(null);
  const locationRef = useRef(location);
  locationRef.current = location;

  const transitionLockRef = useRef<{
    active: boolean;
    seq: number;
  }>({ active: false, seq: 0 });

  const handleMorphSettled = useCallback((sessionId: number) => {
    if (transitionLockRef.current.seq !== sessionId) return;
    transitionLockRef.current.active = false;
    setMorphSession(null);
  }, []);

  const executeSpatialRouteSwitch = useCallback(
    (
      nextPath: string,
      nextSearch: string,
      source: 'push' | 'pop',
    ) => {
      const fromPath = locationRef.current.pathname;
      const fromSearch = locationRef.current.search;

      if (nextPath === fromPath && nextSearch === fromSearch) {
        if (source === 'push') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      if (source === 'push' && transitionLockRef.current.active) {
        return;
      }

      const fullUrl = `${nextPath}${nextSearch}`;
      const fromSpace = resolveExhibitionSpace(fromPath);
      const toSpace = resolveExhibitionSpace(nextPath);
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // In-space sub-navigation or reduced motion switches cleanly without spatial flight
      if (reducedMotion || fromSpace === toSpace || !mainRef.current) {
        if (source === 'push') {
          window.history.pushState({}, '', fullUrl);
        }
        setMorphSession(null);
        transitionLockRef.current.active = false;
        setHasNavigatedInSession(true);
        setHomeNavbarRevealed(true);
        setLocation({ pathname: nextPath, search: nextSearch });
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      transitionLockRef.current.active = true;
      transitionLockRef.current.seq += 1;
      const activeSeq = transitionLockRef.current.seq;
      const direction = getTransitionDirection(fromSpace, toSpace);

      if (source === 'push') {
        window.history.pushState({}, '', fullUrl);
      }

      // Preload lazy route chunk BEFORE capturing outgoing DOM / touching scrollY
      // so Suspense never flashes and live outgoing transforms stay intact at moment of flight
      preloadRouteChunk(nextPath).then(() => {
        if (transitionLockRef.current.seq !== activeSeq) return;
        const mainEl = mainRef.current;
        if (!mainEl) {
          transitionLockRef.current.active = false;
          setHasNavigatedInSession(true);
          setHomeNavbarRevealed(true);
          setLocation({ pathname: nextPath, search: nextSearch });
          window.scrollTo({ top: 0, behavior: 'auto' });
          return;
        }

        const outgoingCapture = captureFrozenOutgoingPage(mainEl);

        setMorphSession({
          id: activeSeq,
          fromSpace,
          toSpace,
          direction,
          outgoingCapture,
          toSnapshots: null,
        });

        setHasNavigatedInSession(true);
        setHomeNavbarRevealed(true);
        window.scrollTo({ top: 0, behavior: 'auto' });
        setLocation({ pathname: nextPath, search: nextSearch });
      });
    },
    [],
  );

  // Measure real destination DOM nodes synchronously once incoming page commits past Suspense at scrollY=0
  useLayoutEffect(() => {
    if (!morphSession || morphSession.toSnapshots || !mainRef.current) return;
    const targetEl = mainRef.current;

    const tryMeasure = () => {
      const snapshots = measureMorphNodes(targetEl);
      if (Object.keys(snapshots).length === 0) return false;
      setMorphSession((prev) =>
        prev && prev.id === morphSession.id
          ? { ...prev, toSnapshots: snapshots }
          : prev,
      );
      return true;
    };

    if (tryMeasure()) return;

    const observer = new MutationObserver(() => {
      if (tryMeasure()) observer.disconnect();
    });
    observer.observe(targetEl, { childList: true, subtree: true });

    const fallbackTid = window.setTimeout(() => {
      tryMeasure();
      observer.disconnect();
    }, 600);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackTid);
    };
  }, [morphSession, location.pathname]);

  // Gently warm lazy chunks after initial paint so spatial navigation starts with zero Suspense delay
  useEffect(() => {
    const tid = window.setTimeout(() => {
      warmPrimaryRouteChunks();
    }, 900);
    return () => window.clearTimeout(tid);
  }, []);

  useEffect(() => {
    initGA4();
    const onPopState = () => {
      const next = readLocation();
      executeSpatialRouteSwitch(next.pathname, next.search, 'pop');
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, [executeSpatialRouteSwitch]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ENQUIRY_STORAGE_KEY, JSON.stringify(enquiryItems));
    } catch {
      // ignore storage quota errors
    }
  }, [enquiryItems]);

  useEffect(() => {
    trackPageView(`${location.pathname}${location.search}`);
    applyRouteSeo(location.pathname);
  }, [location.pathname, location.search]);

  const navigate = useCallback(
    (targetUrl: string) => {
      const [rawPath, rawQuery = ''] = targetUrl.split('?');
      const nextPath = normalizeRoutePath(rawPath || '/');
      const nextSearch = rawQuery ? `?${rawQuery}` : '';
      executeSpatialRouteSwitch(nextPath, nextSearch, 'push');
    },
    [executeSpatialRouteSwitch],
  );

  const toggleShortlist = useCallback((brandName: string) => {
    setShortlistedBrands((prev) => {
      const exists = prev.includes(brandName);
      const next = exists
        ? prev.filter((item) => item !== brandName)
        : [...prev, brandName];
      trackBrandShortlistToggle(
        brandName,
        exists ? 'removed' : 'added',
        next.length,
      );
      return next;
    });
  }, []);

  const addToEnquiry = useCallback((product: CatalogueProduct, quantity = 1) => {
    const safeQty = Math.max(1, Math.floor(quantity));
    setEnquiryItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.productId === product.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + safeQty,
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          brandName: product.brandName,
          brandSlug: product.brandSlug,
          category: product.category,
          subcategory: product.subcategory,
          quantity: safeQty,
        },
      ];
    });
    setShortlistedBrands((prev) =>
      prev.includes(product.brandName) ? prev : [...prev, product.brandName],
    );
  }, []);

  const updateEnquiryQty = useCallback((productId: string, quantity: number) => {
    const safeQty = Math.max(1, Math.floor(quantity));
    setEnquiryItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: safeQty } : item,
      ),
    );
  }, []);

  const removeEnquiryItem = useCallback((productId: string) => {
    setEnquiryItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearAllEnquiry = useCallback(() => {
    setShortlistedBrands([]);
    setEnquiryItems([]);
  }, []);

  const openShortlist = useCallback(() => {
    setHasOpenedShortlist(true);
    setShortlistOpen(true);
  }, []);

  const path = location.pathname;

  const renderPage = () => {
    if (path === '/') {
      return (
        <HomePage
          onNavigate={navigate}
          shortlistedBrands={shortlistedBrands}
          onToggleShortlist={toggleShortlist}
          onClearShortlist={clearAllEnquiry}
          enquiryItems={enquiryItems}
          onAddToEnquiry={addToEnquiry}
          onUpdateEnquiryQty={updateEnquiryQty}
          onRemoveEnquiryItem={removeEnquiryItem}
          onOpenShortlist={openShortlist}
          skipOpeningCurtain={hasNavigatedInSession}
          onIntroNavbarVisibilityChange={setHomeNavbarRevealed}
        />
      );
    }

    if (path === '/our-products' || path === '/products') {
      const params = new URLSearchParams(location.search);
      const viewParam = params.get('view') === 'all' ? 'products' : 'brands';
      return (
        <ProductsPage
          onNavigate={navigate}
          enquiryItems={enquiryItems}
          onAddToEnquiry={addToEnquiry}
          onUpdateEnquiryQty={updateEnquiryQty}
          onRemoveEnquiryItem={removeEnquiryItem}
          onOpenShortlist={openShortlist}
          initialBrandSlug={params.get('brand')}
          initialViewMode={viewParam}
          basePath="/our-products"
        />
      );
    }

    if (path.startsWith('/our-products/') || path.startsWith('/products/')) {
      const prefix = path.startsWith('/our-products/') ? '/our-products/' : '/products/';
      const parts = path.replace(prefix, '').split('/').filter(Boolean);
      if (parts.length >= 2) {
        return (
          <ProductDetailPage
            brandSlug={parts[0]}
            productSlug={parts[1]}
            onNavigate={navigate}
            shortlistedBrands={shortlistedBrands}
            onToggleShortlist={toggleShortlist}
            enquiryItems={enquiryItems}
            onAddToEnquiry={addToEnquiry}
            onUpdateEnquiryQty={updateEnquiryQty}
            onOpenShortlist={openShortlist}
            baseSection="our-products"
          />
        );
      }
      if (parts.length === 1) {
        return (
          <ProductsPage
            onNavigate={navigate}
            enquiryItems={enquiryItems}
            onAddToEnquiry={addToEnquiry}
            onUpdateEnquiryQty={updateEnquiryQty}
            onRemoveEnquiryItem={removeEnquiryItem}
            onOpenShortlist={openShortlist}
            initialBrandSlug={parts[0]}
            basePath="/our-products"
          />
        );
      }
    }

    if (path === '/brands') {
      return (
        <ProductsPage
          onNavigate={navigate}
          enquiryItems={enquiryItems}
          onAddToEnquiry={addToEnquiry}
          onUpdateEnquiryQty={updateEnquiryQty}
          onRemoveEnquiryItem={removeEnquiryItem}
          onOpenShortlist={openShortlist}
          basePath="/our-products"
        />
      );
    }

    if (path.startsWith('/brands/')) {
      const parts = path.replace('/brands/', '').split('/').filter(Boolean);
      if (parts.length >= 2) {
        return (
          <ProductDetailPage
            brandSlug={parts[0]}
            productSlug={parts[1]}
            onNavigate={navigate}
            shortlistedBrands={shortlistedBrands}
            onToggleShortlist={toggleShortlist}
            enquiryItems={enquiryItems}
            onAddToEnquiry={addToEnquiry}
            onUpdateEnquiryQty={updateEnquiryQty}
            onOpenShortlist={openShortlist}
            baseSection="our-products"
          />
        );
      }
      if (parts.length === 1) {
        return (
          <ProductsPage
            onNavigate={navigate}
            enquiryItems={enquiryItems}
            onAddToEnquiry={addToEnquiry}
            onUpdateEnquiryQty={updateEnquiryQty}
            onRemoveEnquiryItem={removeEnquiryItem}
            onOpenShortlist={openShortlist}
            initialBrandSlug={parts[0]}
            basePath="/our-products"
          />
        );
      }
    }

    if (path === '/about' || path === '/about-us') {
      return <AboutPage onNavigate={navigate} />;
    }

    if (path === '/our-team' || path === '/team') {
      return <OurTeamPage onNavigate={navigate} />;
    }

    if (path === '/our-network' || path === '/distribution') {
      return <DistributionPage onNavigate={navigate} />;
    }

    if (path === '/gallery') {
      return (
        <GalleryPage
          onNavigate={navigate}
          enquiryItems={enquiryItems}
          onAddToEnquiry={addToEnquiry}
        />
      );
    }

    if (path === '/enquire' || path === '/contact') {
      const params = new URLSearchParams(location.search);
      return (
        <EnquirePage
          shortlistedBrands={shortlistedBrands}
          onClearShortlist={clearAllEnquiry}
          enquiryItems={enquiryItems}
          onAddToEnquiry={addToEnquiry}
          onUpdateEnquiryQty={updateEnquiryQty}
          onRemoveEnquiryItem={removeEnquiryItem}
          onNavigate={navigate}
          initialBrand={params.get('brand')}
          initialProduct={params.get('product')}
          initialBuyerType={params.get('buyerType')}
        />
      );
    }

    if (path === '/privacy-policy') {
      return <LegalPage mode="privacy" onNavigate={navigate} />;
    }

    if (path === '/terms-and-conditions') {
      return <LegalPage mode="terms" onNavigate={navigate} />;
    }

    return (
      <HomePage
        onNavigate={navigate}
        shortlistedBrands={shortlistedBrands}
        onToggleShortlist={toggleShortlist}
        onClearShortlist={clearAllEnquiry}
        enquiryItems={enquiryItems}
        onAddToEnquiry={addToEnquiry}
        onUpdateEnquiryQty={updateEnquiryQty}
        onRemoveEnquiryItem={removeEnquiryItem}
        onOpenShortlist={openShortlist}
        skipOpeningCurtain={hasNavigatedInSession}
        onIntroNavbarVisibilityChange={setHomeNavbarRevealed}
      />
    );
  };

  const isNavbarRevealed = path !== '/' || homeNavbarRevealed;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4EFE5] text-[#28231F] overflow-x-clip">
      <Navbar
        currentPath={path}
        onNavigate={navigate}
        shortlistCount={enquiryItems.length}
        onOpenShortlist={openShortlist}
        isTransitioning={Boolean(morphSession)}
        isRevealed={isNavbarRevealed}
      />
      <main
        ref={mainRef}
        className={`${path === '/' ? 'flex-1' : 'flex-1 pt-16 sm:pt-[74px] lg:pt-[82px]'} ${
          morphSession ? 'ri-morph-incoming-active' : ''
        }`}
      >
        <Suspense
          fallback={<div className="min-h-screen bg-[#F4EFE5]" aria-busy="true" />}
        >
          {renderPage()}
        </Suspense>
      </main>
      {morphSession && (
        <MorphChoreographer
          key={morphSession.id}
          session={morphSession}
          incomingMainEl={mainRef.current}
          onSettled={handleMorphSettled}
        />
      )}
      <Footer onNavigate={navigate} />
      {(shortlistOpen || hasOpenedShortlist) && (
        <Suspense fallback={null}>
          <EnquiryShortlistDrawer
            isOpen={shortlistOpen}
            items={enquiryItems}
            onClose={() => setShortlistOpen(false)}
            onUpdateQty={updateEnquiryQty}
            onRemoveItem={removeEnquiryItem}
            onClearAll={clearAllEnquiry}
            onNavigate={navigate}
          />
        </Suspense>
      )}
    </div>
  );
}
