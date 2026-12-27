import {
  getCatalogueProductBySlugs,
  type CatalogueProduct,
  type MainCatalogueCategory,
} from './catalogue';

export interface CinematicHeroProduct {
  id: string;
  brandSlug: string;
  productSlug: string;
  brandName: string;
  productName: string;
  category: MainCatalogueCategory;
  country: string;
  description: string;
  imageSrc: string;
  intrinsicWidth: number;
  intrinsicHeight: number;
  productPath: string;
  collectionPath: string;
  /** Real-world plane height in Three.js units (width derived strictly from natural aspect ratio) */
  worldHeight: number;
  /** Layered 3D staged display position inside/emerging from the freight container (bottom-center resting on plinth) */
  targetPos: readonly [number, number, number];
  /** Starting recessed position deeper inside the darkened container before Scene 03 reveal */
  startPos: readonly [number, number, number];
  /** Subtle yaw toward camera (radians) so outer products feel cinematically staged in an arc */
  rotY: number;
  /** Stagger window inside Scene 03 (0..1 local reveal window) */
  revealStart: number;
  revealEnd: number;
  /** Pedestal top height (world Y) so every product sits physically grounded with a contact shadow */
  pedestalTopY: number;
  /** Visible on tablet (5 items) and mobile (4 items) for balanced composition & texture budget */
  showOnTablet: boolean;
  showOnMobile: boolean;
  /** Optional mobile-tailored staged coordinates so 4 products fill narrow portrait framing cleanly */
  mobileTargetPos?: readonly [number, number, number];
  mobileWorldHeight?: number;
}

interface HeroProductSeed {
  brandSlug: string;
  productSlug: string;
  intrinsicWidth: number;
  intrinsicHeight: number;
  worldHeight: number;
  targetPos: readonly [number, number, number];
  startPos: readonly [number, number, number];
  rotY: number;
  revealStart: number;
  revealEnd: number;
  pedestalTopY: number;
  showOnTablet: boolean;
  showOnMobile: boolean;
  mobileTargetPos?: readonly [number, number, number];
  mobileWorldHeight?: number;
}

/**
 * 7 flagship international products spanning Ukraine, Poland, Dubai (UAE),
 * Malaysia, and Thailand — layered across three physical depth tiers inside
 * the illuminated freight container exhibition (NOT a flat grid).
 *
 * All product names, categories, countries, descriptions, images, and routes
 * resolve directly from CATALOGUE_PRODUCTS (zero duplicated data).
 */
const HERO_PRODUCT_SEEDS: readonly HeroProductSeed[] = [
  // Center Hero Focal Piece — Circular Fluted Walnut & Honed-Stone Dais
  {
    brandSlug: 'chiko',
    productSlug: 'chiko-cream-fudge',
    intrinsicWidth: 640,
    intrinsicHeight: 639,
    worldHeight: 1.18,
    targetPos: [0.0, 0.54, 0.42],
    startPos: [0.0, 0.36, -1.65],
    rotY: 0,
    revealStart: 0.0,
    revealEnd: 0.42,
    pedestalTopY: 0.54,
    showOnTablet: true,
    showOnMobile: true,
    mobileTargetPos: [0.0, 0.54, 0.52],
    mobileWorldHeight: 1.12,
  },
  // Inner Left — Tall Dark Chocolate Bar on Mid-Front Stone-Capped Plinth
  {
    brandSlug: 'roshen',
    productSlug: 'roshen-special-brut-dark-chocolate-56',
    intrinsicWidth: 343,
    intrinsicHeight: 627,
    worldHeight: 1.3,
    targetPos: [-0.96, 0.34, 1.04],
    startPos: [-1.42, 0.34, -0.95],
    rotY: 0.12,
    revealStart: 0.12,
    revealEnd: 0.54,
    pedestalTopY: 0.34,
    showOnTablet: true,
    showOnMobile: true,
    mobileTargetPos: [-0.94, 0.34, 1.04],
    mobileWorldHeight: 1.24,
  },
  // Inner Right — Dubai Pistachio Kunafa Luxury Bar on Mid-Front Stone-Capped Plinth
  {
    brandSlug: 'koko-kraft',
    productSlug: 'choco-dunes-pistachio-kunafa',
    intrinsicWidth: 501,
    intrinsicHeight: 234,
    worldHeight: 0.62,
    targetPos: [1.08, 0.34, 1.14],
    startPos: [1.54, 0.34, -0.82],
    rotY: -0.13,
    revealStart: 0.18,
    revealEnd: 0.6,
    pedestalTopY: 0.34,
    showOnTablet: true,
    showOnMobile: true,
    mobileTargetPos: [0.94, 0.34, 1.1],
    mobileWorldHeight: 0.56,
  },
  // Rear-Left Elevated Gallery Plinth — Julie's Malaysian Oat Biscuits (100% unobstructed!)
  {
    brandSlug: 'julies',
    productSlug: 'oat-25-chocolate-hazelnut',
    intrinsicWidth: 541,
    intrinsicHeight: 374,
    worldHeight: 0.88,
    targetPos: [-1.94, 0.94, -0.28],
    startPos: [-2.16, 0.74, -2.05],
    rotY: 0.17,
    revealStart: 0.28,
    revealEnd: 0.72,
    pedestalTopY: 0.94,
    showOnTablet: true,
    showOnMobile: false,
  },
  // Rear-Right Elevated Gallery Plinth — Thai Glass-Bottle Basil Seed Drink
  {
    brandSlug: 'coco-royal',
    productSlug: 'basil-seed-drink-red-grape',
    intrinsicWidth: 174,
    intrinsicHeight: 410,
    worldHeight: 1.38,
    targetPos: [1.78, 0.72, -0.24],
    startPos: [2.1, 0.56, -1.95],
    rotY: -0.18,
    revealStart: 0.34,
    revealEnd: 0.78,
    pedestalTopY: 0.72,
    showOnTablet: true,
    showOnMobile: true,
    mobileTargetPos: [0.0, 0.24, 1.72],
    mobileWorldHeight: 1.06,
  },
  // Outer Left Foreground Plinth — Captain Dolphin Konjac Jelly
  {
    brandSlug: 'captain-dolphin',
    productSlug: 'konjac-jelly-mango',
    intrinsicWidth: 353,
    intrinsicHeight: 366,
    worldHeight: 0.92,
    targetPos: [-2.02, 0.24, 1.56],
    startPos: [-2.3, 0.24, -0.45],
    rotY: 0.2,
    revealStart: 0.44,
    revealEnd: 0.88,
    pedestalTopY: 0.24,
    showOnTablet: false,
    showOnMobile: false,
  },
  // Outer Right Foreground Plinth — Alicafé Signature French Roast (Malaysia)
  {
    brandSlug: 'alicafe',
    productSlug: 'alicafe-signature-french-roast-instant',
    intrinsicWidth: 306,
    intrinsicHeight: 376,
    worldHeight: 1.06,
    targetPos: [2.04, 0.24, 1.56],
    startPos: [2.32, 0.24, -0.45],
    rotY: -0.2,
    revealStart: 0.5,
    revealEnd: 0.94,
    pedestalTopY: 0.24,
    showOnTablet: false,
    showOnMobile: false,
  },
] as const;

function resolveHeroProduct(seed: HeroProductSeed): CinematicHeroProduct | null {
  const product: CatalogueProduct | undefined = getCatalogueProductBySlugs(
    seed.brandSlug,
    seed.productSlug,
  );
  if (!product || !product.image) return null;

  return {
    id: product.id,
    brandSlug: product.brandSlug,
    productSlug: product.slug,
    brandName: product.brandName,
    productName: product.name,
    category: product.category,
    country: product.country,
    description: product.description,
    imageSrc: product.image,
    intrinsicWidth: seed.intrinsicWidth,
    intrinsicHeight: seed.intrinsicHeight,
    productPath: `/our-products/${product.brandSlug}/${product.slug}/`,
    collectionPath: `/our-products/${product.brandSlug}/`,
    worldHeight: seed.worldHeight,
    targetPos: seed.targetPos,
    startPos: seed.startPos,
    rotY: seed.rotY,
    revealStart: seed.revealStart,
    revealEnd: seed.revealEnd,
    pedestalTopY: seed.pedestalTopY,
    showOnTablet: seed.showOnTablet,
    showOnMobile: seed.showOnMobile,
    mobileTargetPos: seed.mobileTargetPos,
    mobileWorldHeight: seed.mobileWorldHeight,
  };
}

export const CINEMATIC_HERO_PRODUCTS: readonly CinematicHeroProduct[] = HERO_PRODUCT_SEEDS
  .map(resolveHeroProduct)
  .filter((item): item is CinematicHeroProduct => item !== null);

