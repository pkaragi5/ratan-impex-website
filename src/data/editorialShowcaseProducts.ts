export type ShowcaseDepthTier = 'back' | 'mid' | 'front';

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
 * 9 genuine Ratan Impex product cutouts arranged into an asymmetric, layered
 * editorial campaign composition spanning Ukraine, Thailand, Oman, Malaysia,
 * Poland, and Dubai (UAE). Every slug resolves to a live product page.
 */
export const EDITORIAL_SHOWCASE_PRODUCTS: readonly EditorialShowcaseProduct[] = [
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
    zIndex: 32,
    desktopPlacement: {
      top: '18%',
      right: '8%',
      width: 'clamp(132px, 13.5vw, 206px)',
    },
    mobilePlacement: {
      top: '12%',
      right: '-4%',
      width: '104px',
    },
    entrance: {
      fromX: 290,
      fromY: 130,
      fromRotate: 15,
      fromScale: 0.78,
      settleRotate: -3.5,
      delay: 0.06,
      duration: 1.38,
    },
    parallaxY: -54,
    floatClass: 'ri-float-konafetto',
    floatDurationSec: 7.4,
  },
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
    depthTier: 'front',
    zIndex: 31,
    desktopPlacement: {
      top: '16%',
      left: '5.5%',
      width: 'clamp(112px, 11.8vw, 184px)',
    },
    mobilePlacement: {
      top: '13%',
      left: '-3%',
      width: '96px',
    },
    entrance: {
      fromX: -320,
      fromY: -35,
      fromRotate: -16,
      fromScale: 0.82,
      settleRotate: 4.5,
      delay: 0.2,
      duration: 1.46,
    },
    parallaxY: -48,
    floatClass: 'ri-float-cocoroyal',
    floatDurationSec: 8.1,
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
    depthTier: 'mid',
    zIndex: 26,
    desktopPlacement: {
      bottom: '9%',
      right: '4.5%',
      width: 'clamp(185px, 21vw, 310px)',
    },
    mobilePlacement: {
      bottom: '7%',
      right: '-4%',
      width: '176px',
    },
    entrance: {
      fromX: 210,
      fromY: 250,
      fromRotate: 9,
      fromScale: 0.84,
      settleRotate: -4,
      delay: 0.34,
      duration: 1.32,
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
    zIndex: 30,
    desktopPlacement: {
      bottom: '7.5%',
      left: '9.5%',
      width: 'clamp(96px, 9.8vw, 154px)',
    },
    mobilePlacement: {
      bottom: '6.5%',
      left: '2%',
      width: '86px',
    },
    entrance: {
      fromX: -95,
      fromY: 270,
      fromRotate: -12,
      fromScale: 0.86,
      settleRotate: -5.5,
      delay: 0.46,
      duration: 1.26,
    },
    parallaxY: -50,
    floatClass: 'ri-float-roshen',
    floatDurationSec: 7.0,
  },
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
    zIndex: 12,
    desktopPlacement: {
      top: '11%',
      left: '20.5%',
      width: 'clamp(138px, 13.5vw, 206px)',
    },
    mobilePlacement: {
      top: '8.5%',
      left: '31%',
      width: '122px',
    },
    entrance: {
      fromX: -175,
      fromY: -220,
      fromRotate: -18,
      fromScale: 0.72,
      settleRotate: -6.5,
      delay: 0.56,
      duration: 1.5,
    },
    parallaxY: -18,
    floatClass: 'ri-float-julies',
    floatDurationSec: 9.0,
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
    zIndex: 24,
    desktopPlacement: {
      top: '12%',
      right: '2.5%',
      width: 'clamp(78px, 7.6vw, 118px)',
    },
    entrance: {
      fromX: 220,
      fromY: -210,
      fromRotate: 14,
      fromScale: 0.8,
      settleRotate: 6,
      delay: 0.66,
      duration: 1.42,
    },
    parallaxY: -36,
    floatClass: 'ri-float-milami',
    floatDurationSec: 7.7,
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
    depthTier: 'front',
    zIndex: 28,
    desktopPlacement: {
      bottom: '8.5%',
      right: '26.5%',
      width: 'clamp(108px, 10.8vw, 168px)',
    },
    mobilePlacement: {
      bottom: '19%',
      right: '2%',
      width: '88px',
    },
    entrance: {
      fromX: 110,
      fromY: 265,
      fromRotate: 11,
      fromScale: 0.78,
      settleRotate: 5,
      delay: 0.76,
      duration: 1.34,
    },
    parallaxY: -46,
    floatClass: 'ri-float-chiko',
    floatDurationSec: 7.9,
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
    zIndex: 11,
    desktopPlacement: {
      bottom: '14%',
      left: '23.5%',
      width: 'clamp(96px, 9.6vw, 146px)',
    },
    entrance: {
      fromX: -245,
      fromY: 165,
      fromRotate: -15,
      fromScale: 0.74,
      settleRotate: -7,
      delay: 0.86,
      duration: 1.4,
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
    zIndex: 13,
    desktopPlacement: {
      top: '11.5%',
      right: '21.5%',
      width: 'clamp(132px, 12.6vw, 192px)',
    },
    entrance: {
      fromX: 70,
      fromY: -230,
      fromRotate: 16,
      fromScale: 0.7,
      settleRotate: 7.5,
      delay: 0.94,
      duration: 1.46,
    },
    parallaxY: -22,
    floatClass: 'ri-float-roshen',
    floatDurationSec: 8.4,
  },
] as const;
