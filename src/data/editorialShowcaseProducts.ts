export type ShowcaseDepthTier = 'back' | 'mid' | 'front';
export type ShowcaseFootprint = 'wide' | 'medium' | 'narrow';

export interface EditorialShowcaseProduct {
  id: string;
  brandName: string;
  productName: string;
  category: string;
  country: string;
  imageSrc: string;
  intrinsicWidth: number;
  intrinsicHeight: number;
  productPath: string;
  depthTier: ShowcaseDepthTier;
  /** Physical base silhouette used to size grounded stone contact & cast shadows accurately */
  footprint: ShowcaseFootprint;
  zIndex: number;
  /** CSS placement properties applied to the anchored wrapper on desktop & tablet */
  desktopPlacement: {
    top?: string;
    bottom?: string;
    left?: string;
    right?: string;
    width: string;
  };
  /** Curated mobile placement; omitted items stay hidden on narrow <640px viewports for clean breathing room */
  mobilePlacement?: {
    top?: string;
    bottom?: string;
    left?: string;
    right?: string;
    width: string;
  };
  /** Composited GSAP entrance vector */
  entrance: {
    fromX: number;
    fromY: number;
    fromRotate: number;
    fromScale: number;
    settleRotate: number;
    delay: number;
    duration: number;
  };
  /** Vertical scroll parallax offset (px) when transitioning into the rest of the website */
  parallaxY: number;
  /** Matching slow ambient floating keyframe class from index.css */
  floatClass: string;
  floatDurationSec: number;
}

/**
 * 9 genuine Ratan Impex product cutouts arranged in a curated three-tier
 * Milanese travertine exhibition installation inside the right-hand campaign
 * stage (left 47%–100% on tablet/desktop; two-tier stepped installation in the
 * lower stone stage on mobile):
 *
 *   Back Row   (bottom: 67.8%) — Julie's Le-Mond · Captain Dolphin · Koko Kraft
 *   Middle Row (bottom: 41.0%) — Coco Royal · Chiko Cream Fudge · Bika Mix 'n Shake
 *   Front Row  (bottom: 10.2%) — Nabil Digestive · Roshen Konafetto · Roshen 56% Dark
 *
 * Every product rests upright (0 deg) directly on its honed travertine platform
 * with tailored contact shadows, clean architectural clearance below the upper
 * stone tiers, and direct scroll-driven choreography into the Hanging Tasting Gallery.
 */
export const EDITORIAL_SHOWCASE_PRODUCTS: readonly EditorialShowcaseProduct[] = [
  /* ===================== FRONT ROW — MAIN HERO PLINTH ===================== */
  {
    id: 'roshen__konafetto-dark',
    brandName: 'Roshen',
    productName: 'Konafetto Rolled Wafers (1 kg)',
    category: 'Confectionery',
    country: 'Ukraine',
    imageSrc: '/assets/showcase/roshen-konafetto-1kg.webp',
    intrinsicWidth: 374,
    intrinsicHeight: 680,
    productPath: '/our-products/roshen/konafetto-dark/',
    depthTier: 'front',
    footprint: 'medium',
    zIndex: 34,
    desktopPlacement: {
      bottom: '10.2%',
      left: 'calc(74.8% - var(--ri-width) / 2)',
      width: 'clamp(82px, min(7.7vw, 11.8svh), 114px)',
    },
    mobilePlacement: {
      bottom: '7.5%',
      left: 'calc(49% - var(--ri-m-width) / 2)',
      width: '66px',
    },
    entrance: {
      fromX: 0,
      fromY: 36,
      fromRotate: 0,
      fromScale: 0.94,
      settleRotate: 0,
      delay: 0.08,
      duration: 1.05,
    },
    parallaxY: -54,
    floatClass: 'ri-float-konafetto',
    floatDurationSec: 7.4,
  },
  {
    id: 'nabil__digestive-fibre-biscuits',
    brandName: 'Nabil',
    productName: 'Digestive Rich in Fibre Biscuits',
    category: 'Biscuits',
    country: 'Oman',
    imageSrc: '/assets/showcase/nabil-digestive.webp',
    intrinsicWidth: 740,
    intrinsicHeight: 333,
    productPath: '/our-products/nabil/digestive-fibre-biscuits/',
    depthTier: 'front',
    footprint: 'wide',
    zIndex: 33,
    desktopPlacement: {
      bottom: '10.2%',
      left: 'calc(58.8% - var(--ri-width) / 2)',
      width: 'clamp(138px, min(13.6vw, 22.2svh), 202px)',
    },
    mobilePlacement: {
      bottom: '7.5%',
      left: 'calc(79% - var(--ri-m-width) / 2)',
      width: '112px',
    },
    entrance: {
      fromX: 0,
      fromY: 34,
      fromRotate: 0,
      fromScale: 0.94,
      settleRotate: 0,
      delay: 0.16,
      duration: 1.05,
    },
    parallaxY: -34,
    floatClass: 'ri-float-nutgestive',
    floatDurationSec: 8.6,
  },
  {
    id: 'roshen__roshen-special-brut-dark-chocolate-56',
    brandName: 'Roshen',
    productName: 'Special 56% True Dark Chocolate',
    category: 'Confectionery',
    country: 'Ukraine',
    imageSrc: '/assets/showcase/roshen-dark-56.webp',
    intrinsicWidth: 335,
    intrinsicHeight: 680,
    productPath: '/our-products/roshen/roshen-special-brut-dark-chocolate-56/',
    depthTier: 'front',
    footprint: 'narrow',
    zIndex: 32,
    desktopPlacement: {
      bottom: '10.2%',
      left: 'calc(89.4% - var(--ri-width) / 2)',
      width: 'clamp(64px, min(6.2vw, 9.8svh), 90px)',
    },
    mobilePlacement: {
      bottom: '28.8%',
      left: 'calc(80% - var(--ri-m-width) / 2)',
      width: '54px',
    },
    entrance: {
      fromX: 0,
      fromY: 34,
      fromRotate: 0,
      fromScale: 0.94,
      settleRotate: 0,
      delay: 0.22,
      duration: 1.05,
    },
    parallaxY: -50,
    floatClass: 'ri-float-roshen',
    floatDurationSec: 7.0,
  },

  /* ==================== MIDDLE ROW — BALANCED TERRACE ===================== */
  {
    id: 'coco-royal__coconut-milk-drink-papaya',
    brandName: 'Coco Royal',
    productName: 'Coconut Milk Drink, Papaya',
    category: 'Beverages',
    country: 'Thailand',
    imageSrc: '/assets/aistudio/image_f8aa3da4.webp',
    intrinsicWidth: 617,
    intrinsicHeight: 900,
    productPath: '/our-products/coco-royal/coconut-milk-drink-papaya/',
    depthTier: 'mid',
    footprint: 'narrow',
    zIndex: 26,
    desktopPlacement: {
      bottom: '41.0%',
      left: 'calc(59.2% - var(--ri-width) / 2)',
      width: 'clamp(74px, min(7.3vw, 11.4svh), 104px)',
    },
    mobilePlacement: {
      bottom: '7.5%',
      left: 'calc(20% - var(--ri-m-width) / 2)',
      width: '62px',
    },
    entrance: {
      fromX: 0,
      fromY: 28,
      fromRotate: 0,
      fromScale: 0.94,
      settleRotate: 0,
      delay: 0.28,
      duration: 1.0,
    },
    parallaxY: -48,
    floatClass: 'ri-float-cocoroyal',
    floatDurationSec: 8.1,
  },
  {
    id: 'chiko__chiko-cream-fudge',
    brandName: 'Chiko',
    productName: 'Cream Fudge',
    category: 'Confectionery',
    country: 'Poland',
    imageSrc: '/assets/hero/milami_cream_fudge.webp',
    intrinsicWidth: 609,
    intrinsicHeight: 743,
    productPath: '/our-products/chiko/chiko-cream-fudge/',
    depthTier: 'mid',
    footprint: 'medium',
    zIndex: 27,
    desktopPlacement: {
      bottom: '41.0%',
      left: 'calc(73.8% - var(--ri-width) / 2)',
      width: 'clamp(82px, min(8.2vw, 12.8svh), 118px)',
    },
    mobilePlacement: {
      bottom: '28.8%',
      left: 'calc(51% - var(--ri-m-width) / 2)',
      width: '70px',
    },
    entrance: {
      fromX: 0,
      fromY: 28,
      fromRotate: 0,
      fromScale: 0.94,
      settleRotate: 0,
      delay: 0.34,
      duration: 1.0,
    },
    parallaxY: -46,
    floatClass: 'ri-float-chiko',
    floatDurationSec: 7.9,
  },
  {
    id: 'bika__mix-n-shake-mexican-saucy-bbq',
    brandName: 'Bika',
    productName: "Mix 'n Shake Mexican Saucy BBQ",
    category: 'Snacks',
    country: 'Malaysia',
    imageSrc: '/assets/showcase/bika-bbq.webp',
    intrinsicWidth: 249,
    intrinsicHeight: 680,
    productPath: '/our-products/bika/mix-n-shake-mexican-saucy-bbq/',
    depthTier: 'mid',
    footprint: 'narrow',
    zIndex: 25,
    desktopPlacement: {
      bottom: '41.0%',
      left: 'calc(88.2% - var(--ri-width) / 2)',
      width: 'clamp(42px, min(4.1vw, 6.4svh), 60px)',
    },
    entrance: {
      fromX: 0,
      fromY: 28,
      fromRotate: 0,
      fromScale: 0.94,
      settleRotate: 0,
      delay: 0.4,
      duration: 1.0,
    },
    parallaxY: -36,
    floatClass: 'ri-float-milami',
    floatDurationSec: 7.7,
  },

  /* ==================== BACK ROW — ELEVATED STONE LEDGE ==================== */
  {
    id: 'julies__le-mond-cheddar-cheese-sandwich-pillow',
    brandName: "Julie's",
    productName: 'Le-Mond Cheddar Cheese Sandwich',
    category: 'Biscuits',
    country: 'Malaysia',
    imageSrc: '/products/julies/le-mond-cheddar-cheese-puff-sandwich.webp',
    intrinsicWidth: 628,
    intrinsicHeight: 340,
    productPath: '/our-products/julies/le-mond-cheddar-cheese-sandwich-pillow/',
    depthTier: 'back',
    footprint: 'wide',
    zIndex: 18,
    desktopPlacement: {
      bottom: '67.8%',
      left: 'calc(59.6% - var(--ri-width) / 2)',
      width: 'clamp(98px, min(9.4vw, 15.2svh), 138px)',
    },
    mobilePlacement: {
      bottom: '28.8%',
      left: 'calc(21% - var(--ri-m-width) / 2)',
      width: '92px',
    },
    entrance: {
      fromX: 0,
      fromY: 22,
      fromRotate: 0,
      fromScale: 0.94,
      settleRotate: 0,
      delay: 0.46,
      duration: 0.95,
    },
    parallaxY: -18,
    floatClass: 'ri-float-julies',
    floatDurationSec: 9.0,
  },
  {
    id: 'captain-dolphin__konjac-jelly-mango',
    brandName: 'Captain Dolphin',
    productName: 'Konjac Jelly — Mango',
    category: 'Jelly & Puddings',
    country: 'Malaysia',
    imageSrc: '/products/captain-dolphin/konjac-jelly-cup-mango.webp',
    intrinsicWidth: 542,
    intrinsicHeight: 544,
    productPath: '/our-products/captain-dolphin/konjac-jelly-mango/',
    depthTier: 'back',
    footprint: 'medium',
    zIndex: 19,
    desktopPlacement: {
      bottom: '67.8%',
      left: 'calc(73.6% - var(--ri-width) / 2)',
      width: 'clamp(70px, min(6.9vw, 10.8svh), 100px)',
    },
    entrance: {
      fromX: 0,
      fromY: 22,
      fromRotate: 0,
      fromScale: 0.94,
      settleRotate: 0,
      delay: 0.52,
      duration: 0.95,
    },
    parallaxY: -20,
    floatClass: 'ri-float-dolphin',
    floatDurationSec: 8.8,
  },
  {
    id: 'koko-kraft__choco-dunes-pistachio-kunafa',
    brandName: 'Koko Kraft',
    productName: 'Choco Dunes Pistachio Kunafa',
    category: 'Confectionery',
    country: 'Dubai (UAE)',
    imageSrc: '/products/pdf2026/koko-kraft/choco-dunes-pistachio-kunafa.webp',
    intrinsicWidth: 501,
    intrinsicHeight: 234,
    productPath: '/our-products/koko-kraft/choco-dunes-pistachio-kunafa/',
    depthTier: 'back',
    footprint: 'medium',
    zIndex: 18,
    desktopPlacement: {
      bottom: '67.8%',
      left: 'calc(87.6% - var(--ri-width) / 2)',
      width: 'clamp(100px, min(9.8vw, 15.8svh), 144px)',
    },
    entrance: {
      fromX: 0,
      fromY: 22,
      fromRotate: 0,
      fromScale: 0.94,
      settleRotate: 0,
      delay: 0.58,
      duration: 0.95,
    },
    parallaxY: -22,
    floatClass: 'ri-float-roshen',
    floatDurationSec: 8.4,
  },
] as const;
