export interface HangingGalleryProduct {
  /** Handover slot key aligned with CinematicOpeningHero PRODUCT_CHOREOGRAPHY */
  id: string;
  brandSlug: string;
  brandName: string;
  slug: string;
  name: string;
  country: string;
  description: string;
  image: string;
  intrinsicWidth: number;
  intrinsicHeight: number;
}

/**
 * Exact 9-item hero product collection showcased in the homepage Vintage Hanging
 * Tasting Gallery, reusing the identical transparent cutout assets from
 * EDITORIAL_SHOWCASE_PRODUCTS so the Hero and Hanging Gallery form one unified visual story.
 */
export const HANGING_GALLERY_PRODUCTS: readonly HangingGalleryProduct[] = [
  {
    id: 'roshen__konafetto-hazelnut',
    brandSlug: 'roshen',
    brandName: 'Roshen',
    slug: 'konafetto-dark',
    name: 'Konafetto Rolled Wafers (1 kg)',
    country: 'Ukraine',
    description: 'Crisp Roshen rolled wafer tubes filled with dark cocoa cream.',
    image: '/assets/showcase/roshen-konafetto-1kg.webp',
    intrinsicWidth: 374,
    intrinsicHeight: 680,
  },
  {
    id: 'julies__le-mond-cheddar-cheese-puff-sandwich',
    brandSlug: 'julies',
    brandName: "Julie's",
    slug: 'le-mond-cheddar-cheese-sandwich-pillow',
    name: 'Le-Mond Cheddar Cheese Sandwich',
    country: 'Malaysia',
    description: 'Crispy salted puff biscuits sandwiching savoury cheddar cheese cream.',
    image: '/products/julies/le-mond-cheddar-cheese-puff-sandwich.webp',
    intrinsicWidth: 628,
    intrinsicHeight: 340,
  },
  {
    id: 'chiko__cream-fudge',
    brandSlug: 'chiko',
    brandName: 'Chiko',
    slug: 'chiko-cream-fudge',
    name: 'Cream Fudge',
    country: 'Poland',
    description:
      "Poland's traditional recipe soft dairy cream fudge squares packed in an 800 g stand-up pouch.",
    image: '/assets/hero/milami_cream_fudge.webp',
    intrinsicWidth: 609,
    intrinsicHeight: 743,
  },
  {
    id: 'koko-kraft__choco-dunes-pistachio-kunafa-milk-chocolate',
    brandSlug: 'koko-kraft',
    brandName: 'Koko Kraft',
    slug: 'choco-dunes-pistachio-kunafa',
    name: 'Choco Dunes Pistachio Kunafa',
    country: 'Dubai (UAE)',
    description: 'Signature Dubai pistachio kunafa chocolate bar with toasted kataifi crunch.',
    image: '/products/pdf2026/koko-kraft/choco-dunes-pistachio-kunafa.webp',
    intrinsicWidth: 501,
    intrinsicHeight: 234,
  },
  {
    id: 'coco-royal__red-grape-basil-seed-drink',
    brandSlug: 'coco-royal',
    brandName: 'Coco Royal',
    slug: 'coconut-milk-drink-papaya',
    name: 'Coconut Milk Drink, Papaya',
    country: 'Thailand',
    description: 'Creamy Thai coconut milk drink with nata de coco in papaya flavour.',
    image: '/assets/aistudio/image_f8aa3da4.webp',
    intrinsicWidth: 617,
    intrinsicHeight: 900,
  },
  {
    id: 'captain-dolphin__konjac-jelly-cup-mango',
    brandSlug: 'captain-dolphin',
    brandName: 'Captain Dolphin',
    slug: 'konjac-jelly-mango',
    name: 'Konjac Jelly — Mango',
    country: 'Malaysia',
    description: '15 individually wrapped bite-size mango konjac jelly pouches per pack.',
    image: '/products/captain-dolphin/konjac-jelly-cup-mango.webp',
    intrinsicWidth: 542,
    intrinsicHeight: 544,
  },
  {
    id: 'roshen__special-dark-chocolate-brut-56',
    brandSlug: 'roshen',
    brandName: 'Roshen',
    slug: 'roshen-special-brut-dark-chocolate-56',
    name: 'Special 56% True Dark Chocolate',
    country: 'Ukraine',
    description: 'Balanced 56% cocoa European dark chocolate tablet.',
    image: '/assets/showcase/roshen-dark-56.webp',
    intrinsicWidth: 335,
    intrinsicHeight: 680,
  },
  {
    id: 'nabil__nutgestive-almond-and-cashew-biscuits',
    brandSlug: 'nabil',
    brandName: 'Nabil',
    slug: 'digestive-fibre-biscuits',
    name: 'Digestive Rich in Fibre Biscuits',
    country: 'Oman',
    description: 'Crisp high-fibre wheat digestive biscuits baked in Oman in 7 stay-fresh packs.',
    image: '/assets/showcase/nabil-digestive.webp',
    intrinsicWidth: 740,
    intrinsicHeight: 333,
  },
  {
    id: 'bika__mix-n-shake-cheesy-cheese-balls',
    brandSlug: 'bika',
    brandName: 'Bika',
    slug: 'mix-n-shake-mexican-saucy-bbq',
    name: "Mix 'n Shake Mexican Saucy BBQ",
    country: 'Malaysia',
    description:
      'Crunchy snack sticks in a shake-to-season canister with smoky Mexican BBQ spice.',
    image: '/assets/showcase/bika-bbq.webp',
    intrinsicWidth: 249,
    intrinsicHeight: 680,
  },
] as const;
