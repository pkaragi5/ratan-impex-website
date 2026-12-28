export type ExhibitionSpaceId =
  | 'home'
  | 'about'
  | 'products'
  | 'team'
  | 'network'
  | 'gallery'
  | 'contact'
  | 'legal';

export type TransitionDirection = 'forward' | 'reverse';
export type TransitionPhase = 'idle' | 'exit' | 'transform' | 'enter';

export interface ExhibitionSpaceMeta {
  id: ExhibitionSpaceId;
  order: number;
  indexLabel: string;
  title: string;
  motifName: string;
  kicker: string;
  surfaceTone: 'ivory' | 'burgundy';
  surfaceColor: string;
  headerBg: string;
}

/** Unified cinematic luxury timing constants (ms) */
export const SPATIAL_TIMINGS = {
  exitMs: 260,
  transformApexMs: 500,
  enterSettleMs: 500,
  reducedMotionMs: 140,
} as const;

export const SPATIAL_EASE_BEZIER = [0.22, 1, 0.36, 1] as const;
export const SPATIAL_EASE_CSS = 'cubic-bezier(0.22, 1, 0.36, 1)';

export const EXHIBITION_SPACES: Readonly<Record<ExhibitionSpaceId, ExhibitionSpaceMeta>> = {
  home: {
    id: 'home',
    order: 1,
    indexLabel: '01',
    title: 'Home',
    motifName: 'Floating Product Passage',
    kicker: 'International Portfolio · Hyderabad',
    surfaceTone: 'ivory',
    surfaceColor: '#FAF8F4',
    headerBg: '#FAF8F4',
  },
  about: {
    id: 'about',
    order: 2,
    indexLabel: '02',
    title: 'About Us',
    motifName: 'Heritage Reveal',
    kicker: 'Ratan Impex Pvt. Ltd. · Founded 2009',
    surfaceTone: 'burgundy',
    surfaceColor: '#4B101D',
    headerBg: '#4B101D',
  },
  products: {
    id: 'products',
    order: 3,
    indexLabel: '03',
    title: 'Our Products',
    motifName: 'Exhibition Assembly',
    kicker: 'Suspended Catalogue Showroom',
    surfaceTone: 'ivory',
    surfaceColor: '#F6EFE4',
    headerBg: '#4B101D',
  },
  team: {
    id: 'team',
    order: 4,
    indexLabel: '04',
    title: 'Our Team',
    motifName: 'Vertical Panels',
    kicker: 'Hyderabad Operations & Leadership',
    surfaceTone: 'burgundy',
    surfaceColor: '#4B101D',
    headerBg: '#4B101D',
  },
  network: {
    id: 'network',
    order: 5,
    indexLabel: '05',
    title: 'Our Network',
    motifName: 'Global Routes',
    kicker: 'Six International Origins · Hyderabad Hub',
    surfaceTone: 'burgundy',
    surfaceColor: '#4B101D',
    headerBg: '#4B101D',
  },
  gallery: {
    id: 'gallery',
    order: 6,
    indexLabel: '06',
    title: 'Gallery',
    motifName: 'Frame Expansion',
    kicker: 'Visual Archive · Packaging & Trade',
    surfaceTone: 'ivory',
    surfaceColor: '#F6EFE4',
    headerBg: '#4B101D',
  },
  contact: {
    id: 'contact',
    order: 7,
    indexLabel: '07',
    title: 'Contact Us',
    motifName: 'Burgundy Passage',
    kicker: 'Hyderabad Trade Desk · Enquiries',
    surfaceTone: 'burgundy',
    surfaceColor: '#4B101D',
    headerBg: '#4B101D',
  },
  legal: {
    id: 'legal',
    order: 8,
    indexLabel: '08',
    title: 'Governance',
    motifName: 'Archival Ledger',
    kicker: 'Corporate Disclosures · Hyderabad',
    surfaceTone: 'ivory',
    surfaceColor: '#F6EFE4',
    headerBg: '#4B101D',
  },
};

export function normalizeRoutePath(rawPath: string): string {
  const [pathOnly] = rawPath.split('?');
  const clean = (pathOnly || '/').replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

export function resolveExhibitionSpace(pathname: string): ExhibitionSpaceId {
  const path = normalizeRoutePath(pathname);
  if (path === '/') return 'home';
  if (path === '/about' || path === '/about-us') return 'about';
  if (
    path === '/our-products' ||
    path.startsWith('/our-products/') ||
    path === '/products' ||
    path.startsWith('/products/') ||
    path === '/brands' ||
    path.startsWith('/brands/')
  ) {
    return 'products';
  }
  if (path === '/our-team' || path === '/team') return 'team';
  if (path === '/our-network' || path === '/distribution') return 'network';
  if (path === '/gallery') return 'gallery';
  if (path === '/enquire' || path === '/contact') return 'contact';
  if (path === '/privacy-policy' || path === '/terms-and-conditions') return 'legal';
  return 'home';
}

export function getTransitionDirection(
  fromSpace: ExhibitionSpaceId,
  toSpace: ExhibitionSpaceId,
): TransitionDirection {
  return EXHIBITION_SPACES[toSpace].order >= EXHIBITION_SPACES[fromSpace].order
    ? 'forward'
    : 'reverse';
}

const preloadedChunkCache = new Map<string, Promise<unknown>>();

function cacheChunk(key: string, loader: () => Promise<unknown>): Promise<unknown> {
  let promise = preloadedChunkCache.get(key);
  if (!promise) {
    promise = loader().catch(() => undefined);
    preloadedChunkCache.set(key, promise);
  }
  return promise;
}

/** Preloads lazy route chunk immediately on navigation intent so Suspense never flashes blank */
export function preloadRouteChunk(targetPath: string): Promise<unknown> {
  const clean = normalizeRoutePath(targetPath);
  const space = resolveExhibitionSpace(clean);

  if (space === 'home') {
    return Promise.resolve();
  }
  if (space === 'about') {
    return cacheChunk('about', () => import('../pages/AboutPage'));
  }
  if (space === 'products') {
    const isDetail =
      (clean.startsWith('/our-products/') && clean.replace('/our-products/', '').split('/').filter(Boolean).length >= 2) ||
      (clean.startsWith('/products/') && clean.replace('/products/', '').split('/').filter(Boolean).length >= 2) ||
      (clean.startsWith('/brands/') && clean.replace('/brands/', '').split('/').filter(Boolean).length >= 2);
    return isDetail
      ? cacheChunk('product-detail', () => import('../pages/ProductDetailPage'))
      : cacheChunk('products', () => import('../pages/ProductsPage'));
  }
  if (space === 'team') {
    return cacheChunk('team', () => import('../pages/OurTeamPage'));
  }
  if (space === 'network') {
    return Promise.all([
      cacheChunk('network', () => import('../pages/DistributionPage')),
      cacheChunk('globe', () => import('../components/DistributionGlobe')),
    ]);
  }
  if (space === 'gallery') {
    return cacheChunk('gallery', () => import('../pages/GalleryPage'));
  }
  if (space === 'contact') {
    return cacheChunk('contact', () => import('../pages/EnquirePage'));
  }
  return cacheChunk('legal', () => import('../pages/LegalPage'));
}

/** Gently warms the lazy chunks for the other primary routes after initial interactive paint */
export function warmPrimaryRouteChunks(): void {
  const paths = [
    '/about-us/',
    '/our-products/',
    '/our-team/',
    '/our-network/',
    '/gallery/',
    '/contact/',
  ];
  for (const p of paths) {
    void preloadRouteChunk(p);
  }
}
