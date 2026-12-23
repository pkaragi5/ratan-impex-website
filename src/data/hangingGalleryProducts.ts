export interface HangingGalleryProduct {
  id: string;
  brandSlug: string;
  brandName: string;
  slug: string;
  name: string;
  country: string;
  description: string;
  image: string;
}

/**
 * Curated 10-item selection for the homepage Vintage Hanging Tasting Gallery.
 * Decoupled from the full 140+ SKU catalogue so the homepage bundle remains lightweight.
 */
export const HANGING_GALLERY_PRODUCTS: readonly HangingGalleryProduct[] = [
  {
    id: 'roshen__konafetto-hazelnut',
    brandSlug: 'roshen',
    brandName: 'Roshen',
    slug: 'konafetto-hazelnut',
    name: 'Konafetto Hazelnut',
    country: 'Ukraine',
    description: 'Delicate wafer rolls paired with roasted hazelnut praline cream.',
    image: '/products/roshen/konafetto-hazelnut.webp',
  },
  {
    id: 'julies__le-mond-cheddar-cheese-puff-sandwich',
    brandSlug: 'julies',
    brandName: "Julie's",
    slug: 'le-mond-cheddar-cheese-puff-sandwich',
    name: 'Le-Mond Cheddar Cheese Puff Sandwich',
    country: 'Malaysia',
    description:
      'Light, flaky golden puff biscuits layered with a rich, savoury cheddar cheese cream filling.',
    image: '/products/julies/le-mond-cheddar-cheese-puff-sandwich.webp',
  },
  {
    id: 'chiko__cream-fudge',
    brandSlug: 'chiko',
    brandName: 'Chiko',
    slug: 'cream-fudge',
    name: 'Cream Fudge',
    country: 'Poland',
    description:
      'Soft, slow-cooked dairy cream fudge squares wrapped individually inside a clear-window stand-up pouch marked Made in Poland.',
    image: '/assets/hero/milami_cream_fudge.webp',
  },
  {
    id: 'coco-royal__red-grape-basil-seed-drink',
    brandSlug: 'coco-royal',
    brandName: 'Coco Royal',
    slug: 'red-grape-basil-seed-drink',
    name: 'Red Grape Basil Seed Drink',
    country: 'Thailand',
    description:
      'Lightly sweet red grape beverage filled with plump, hydrated basil seeds in a clear glass bottle.',
    image: '/products/coco-royal/red-grape-basil-seed-drink.webp',
  },
  {
    id: 'captain-dolphin__konjac-jelly-cup-mango',
    brandSlug: 'captain-dolphin',
    brandName: 'Captain Dolphin',
    slug: 'konjac-jelly-cup-mango',
    name: 'Konjac Jelly Cup — Mango',
    country: 'Malaysia',
    description: 'Bouncy, refreshing mango konjac jelly packaged in ready-to-serve cups.',
    image: '/products/captain-dolphin/konjac-jelly-cup-mango.webp',
  },
  {
    id: 'milami__juicy-crush-mango',
    brandSlug: 'milami',
    brandName: 'Milami',
    slug: 'juicy-crush-mango',
    name: 'Juicy Crush — Mango',
    country: 'Thailand',
    description:
      'Chilled tropical mango fruit drink suited for supermarket chillers, cafés and wholesale distribution.',
    image: '/products/milami/juicy-crush-mango.webp',
  },
  {
    id: 'koko-kraft__choco-dunes-pistachio-kunafa-milk-chocolate',
    brandSlug: 'koko-kraft',
    brandName: 'Koko Kraft',
    slug: 'choco-dunes-pistachio-kunafa-milk-chocolate',
    name: 'Choco Dunes Pistachio Kunafa Milk Chocolate',
    country: 'Dubai (UAE)',
    description:
      'Signature Choco Dunes chocolate bar pairing roasted pistachio praline and golden kunafa.',
    image: '/products/koko-kraft/choco-dunes-pistachio-kunafa-milk-chocolate.webp',
  },
  {
    id: 'nabil__nutgestive-almond-and-cashew-biscuits',
    brandSlug: 'nabil',
    brandName: 'Nabil',
    slug: 'nutgestive-almond-and-cashew-biscuits',
    name: 'Nutgestive Almond & Cashew Biscuits',
    country: 'Oman',
    description: 'Nut-enriched digestive biscuits baked with roasted almonds and cashews.',
    image: '/products/nahil/nutgestive-almond-and-cashew-biscuits.webp',
  },
  {
    id: 'roshen__special-dark-chocolate-brut-56',
    brandSlug: 'roshen',
    brandName: 'Roshen',
    slug: 'special-dark-chocolate-brut-56',
    name: 'Special Dark Chocolate Brut 56%',
    country: 'Ukraine',
    description: 'Smooth continental dark chocolate crafted with 56% cocoa solids.',
    image: '/products/roshen/special-dark-chocolate-brut-56.webp',
  },
  {
    id: 'bika__mix-n-shake-cheesy-cheese-balls',
    brandSlug: 'bika',
    brandName: 'Bika',
    slug: 'mix-n-shake-cheesy-cheese-balls',
    name: "Mix 'N' Shake Cheesy Cheese Balls",
    country: 'Malaysia',
    description: 'Light, crunchy corn puffs paired with a shake-on cheddar cheese seasoning pack.',
    image: '/products/bika/mix-n-shake-cheesy-cheese-balls.webp',
  },
] as const;
