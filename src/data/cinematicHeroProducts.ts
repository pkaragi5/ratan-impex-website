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
  /** Visible on tablet and mobile for balanced composition */
  showOnTablet: boolean;
  showOnMobile: boolean;
  /** Optional mobile-tailored staged coordinates so all 6 hero products frame cleanly on narrow viewports */
  mobileTargetPos?: readonly [number, number, number];
  mobileWorldHeight?: number;
}

interface HeroProductSeed {
  brandSlug: string;
  productSlug: string;
  /** Local studio packshot override supplied for the 3D container hero */
  imageSrcOverride: string;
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
 * 6 curated flagship international products spanning Ukraine, Oman, Malaysia,
 * and Thailand — staged across six sculpted walnut-and-stone pedestals inside
 * the illuminated Ratan Impex freight container exhibition.
 *
 * Product names, categories, origins, descriptions, and catalogue routes resolve
 * directly from CATALOGUE_PRODUCTS while using the high-resolution studio packshots.
 */
const HERO_PRODUCT_SEEDS: readonly HeroProductSeed[] = [
  // 1. Center Hero Focal Piece — Circular Fluted Walnut & Honed-Stone Dais
  //    Roshen Konafetto Glazed Crispy Rolled Wafers (1 kg Pouch)
  {
    brandSlug: 'roshen',
    productSlug: 'konafetto-dark',
    imageSrcOverride: '/assets/aistudio/image_d30ee229.png',
    intrinsicWidth: 234,
    intrinsicHeight: 432,
    worldHeight: 1.42,
    targetPos: [0.0, 0.54, 0.22],
    startPos: [0.0, 0.36, -1.65],
    rotY: 0,
    revealStart: 0.0,
    revealEnd: 0.42,
    pedestalTopY: 0.54,
    showOnTablet: true,
    showOnMobile: true,
    mobileTargetPos: [0.0, 0.54, 0.28],
    mobileWorldHeight: 1.3,
  },
  // 2. Inner Left Mid-Front Stone-Capped Plinth — Roshen Special 56% True Dark Chocolate
  {
    brandSlug: 'roshen',
    productSlug: 'roshen-special-brut-dark-chocolate-56',
    imageSrcOverride: '/assets/aistudio/image_0517b84e.png',
    intrinsicWidth: 197,
    intrinsicHeight: 406,
    worldHeight: 1.32,
    targetPos: [-0.88, 0.34, 1.08],
    startPos: [-1.34, 0.34, -0.92],
    rotY: 0.12,
    revealStart: 0.1,
    revealEnd: 0.52,
    pedestalTopY: 0.34,
    showOnTablet: true,
    showOnMobile: true,
    mobileTargetPos: [-0.9, 0.34, 1.06],
    mobileWorldHeight: 1.18,
  },
  // 3. Inner Right Mid-Front Wide Stone-Capped Plinth — Nabil Digestive Fibre Biscuits
  {
    brandSlug: 'nabil',
    productSlug: 'digestive-fibre-biscuits',
    imageSrcOverride: '/assets/aistudio/image_b458054d.png',
    intrinsicWidth: 478,
    intrinsicHeight: 202,
    worldHeight: 0.58,
    targetPos: [1.06, 0.34, 1.2],
    startPos: [1.5, 0.34, -0.78],
    rotY: -0.12,
    revealStart: 0.16,
    revealEnd: 0.58,
    pedestalTopY: 0.34,
    showOnTablet: true,
    showOnMobile: true,
    mobileTargetPos: [1.04, 0.34, 1.18],
    mobileWorldHeight: 0.5,
  },
  // 4. Rear-Left Elevated Gallery Plinth — Bika Mix 'n Shake Mexican Saucy BBQ Canister
  {
    brandSlug: 'bika',
    productSlug: 'mix-n-shake-mexican-saucy-bbq',
    imageSrcOverride: '/assets/aistudio/image_4af1b216.png',
    intrinsicWidth: 162,
    intrinsicHeight: 456,
    worldHeight: 1.4,
    targetPos: [-1.62, 0.84, -0.28],
    startPos: [-1.96, 0.66, -2.02],
    rotY: 0.16,
    revealStart: 0.26,
    revealEnd: 0.7,
    pedestalTopY: 0.84,
    showOnTablet: true,
    showOnMobile: true,
    mobileTargetPos: [-1.56, 0.84, -0.26],
    mobileWorldHeight: 1.26,
  },
  // 5. Rear-Right Elevated Gallery Plinth — Coco Royal Coconut Milk Drink, Papaya
  {
    brandSlug: 'coco-royal',
    productSlug: 'coconut-milk-drink-papaya',
    imageSrcOverride: '/assets/aistudio/image_f8aa3da4.png',
    intrinsicWidth: 189,
    intrinsicHeight: 480,
    worldHeight: 1.44,
    targetPos: [1.96, 0.78, -0.26],
    startPos: [2.22, 0.6, -1.96],
    rotY: -0.17,
    revealStart: 0.32,
    revealEnd: 0.76,
    pedestalTopY: 0.78,
    showOnTablet: true,
    showOnMobile: true,
    mobileTargetPos: [1.82, 0.78, -0.24],
    mobileWorldHeight: 1.28,
  },
  // 6. Outer-Left Foreground Low Stone Plinth — Juicy Crush Orange Fruit Drink
  {
    brandSlug: 'milami-jelly-drink',
    productSlug: 'juicy-crush-orange',
    imageSrcOverride: '/assets/aistudio/image_ed2f7a40.png',
    intrinsicWidth: 167,
    intrinsicHeight: 451,
    worldHeight: 1.24,
    targetPos: [-2.02, 0.24, 1.52],
    startPos: [-2.28, 0.24, -0.44],
    rotY: 0.19,
    revealStart: 0.42,
    revealEnd: 0.88,
    pedestalTopY: 0.24,
    showOnTablet: true,
    showOnMobile: true,
    mobileTargetPos: [-1.92, 0.24, 1.46],
    mobileWorldHeight: 1.1,
  },
] as const;

function resolveHeroProduct(seed: HeroProductSeed): CinematicHeroProduct | null {
  const product: CatalogueProduct | undefined = getCatalogueProductBySlugs(
    seed.brandSlug,
    seed.productSlug,
  );
  if (!product) return null;

  return {
    id: product.id,
    brandSlug: product.brandSlug,
    productSlug: product.slug,
    brandName: product.brandName,
    productName: product.name,
    category: product.category,
    country: product.country,
    description: product.description,
    imageSrc: seed.imageSrcOverride || product.image || '',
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
  .filter((item): item is CinematicHeroProduct => item !== null && Boolean(item.imageSrc));
