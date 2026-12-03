export interface ShowcaseSlide {
  id: string;
  indexLabel: string;
  brandSlug: string;
  productSlug: string;
  brandName: string;
  shortLabel: string;
  title: string;
  enquiryProductName: string;
  categoryLabel: string;
  description: string;
  notes: [string, string, string];
  packagingImage: string;
  ingredientImage: string;
  hasPackagingCutout: boolean;
  packPending?: boolean;
  bgColor: string;
  orbPrimary: string;
  orbSecondary: string;
}

export const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: 'coco-royal-red-grape',
    indexLabel: '01',
    brandSlug: 'coco-royal',
    productSlug: 'red-grape-basil-seed-drink',
    brandName: 'Coco Royal',
    shortLabel: 'Red Grape',
    title: 'Red Grape Basil Seed Drink',
    enquiryProductName: 'Red Grape Basil Seed Drink',
    categoryLabel: 'Beverages',
    description:
      'Lightly sweet red grape refreshment suspended with plump, hydrated basil seeds in a clear glass bottle made for retail chillers and café counters.',
    notes: ['Red Grape Flavour', 'Hydrated Basil Seeds', 'Clear Glass Bottle'],
    packagingImage: '/assets/hero/coco_royal_red_grape.png',
    ingredientImage: '/assets/aistudio/ezgif-frame-198_b0377d01.jpg',
    hasPackagingCutout: true,
    bgColor: '#2D0B18',
    orbPrimary: 'rgba(182, 34, 78, 0.24)',
    orbSecondary: 'rgba(198, 164, 106, 0.16)',
  },
  {
    id: 'julies-lemond-cheddar',
    indexLabel: '02',
    brandSlug: 'julies',
    productSlug: 'le-mond-cheddar-cheese-puff-sandwich',
    brandName: "Julie's",
    shortLabel: 'Le-mond Cheddar',
    title: 'Le-mond Cheddar Cheese Puff Sandwich',
    enquiryProductName: 'Le-mond Cheddar Cheese Puff Sandwich',
    categoryLabel: 'Biscuits & Savoury',
    description:
      "Flaky golden puff biscuits layered with smooth cheddar cheese cream inside a 180g multipack holding 10 sealed convenience packs.",
    notes: ['Cheddar Cheese Cream', '180g · 10 Inner Packs', 'Tea-Time Favourite'],
    packagingImage: '/assets/hero/julies_lemond_cheddar.png',
    ingredientImage: '/src/assets/images/world_julies_biscuits_1796095467654.jpg',
    hasPackagingCutout: true,
    bgColor: '#2C170E',
    orbPrimary: 'rgba(217, 152, 54, 0.20)',
    orbSecondary: 'rgba(66, 18, 31, 0.42)',
  },
  {
    id: 'chiko-cream-fudge',
    indexLabel: '03',
    brandSlug: 'chiko',
    productSlug: 'cream-fudge',
    brandName: 'Chiko',
    shortLabel: 'Cream Fudge',
    title: 'Milami / Chiko Cream Fudge',
    enquiryProductName: 'Cream Fudge',
    categoryLabel: 'Confectionery',
    description:
      "Slow-cooked dairy cream fudge crafted to Poland's traditional recipe, individually wrapped and packed in a clear-window Milami / Chiko stand-up pouch.",
    notes: ['Made in Poland', 'Individually Wrapped Cubes', 'Clear-Window Pouch'],
    packagingImage: '/assets/hero/milami_cream_fudge.png',
    ingredientImage: '/assets/aistudio/ezgif-frame-149_46b3fc0d.jpg',
    hasPackagingCutout: true,
    bgColor: '#311610',
    orbPrimary: 'rgba(206, 142, 66, 0.22)',
    orbSecondary: 'rgba(66, 18, 31, 0.38)',
  },
  {
    id: 'captain-dolphin-pudding',
    indexLabel: '04',
    brandSlug: 'captain-dolphin',
    productSlug: 'assorted-fruit-shape-pudding-nata-de-coco',
    brandName: 'Captain Dolphin',
    shortLabel: 'Fruit Pudding',
    title: 'Assorted Fruit Shape Pudding Nata-De-Coco',
    enquiryProductName: 'Assorted Fruit Shape Pudding Nata-De-Coco',
    categoryLabel: 'Confectionery & Jellies',
    description:
      'Colourful fruit-shaped pudding and jelly cups dotted with chewy nata de coco cubes inside a transparent display tray complete with individual spoons.',
    notes: ['Five Fruit Flavours', 'Nata de Coco Cubes', 'Display Tray with Spoons'],
    packagingImage: '/assets/hero/captain_dolphin_pudding.png',
    ingredientImage: '/assets/aistudio/ezgif-frame-149_7bdaa5b1.jpg',
    hasPackagingCutout: true,
    bgColor: '#1F111E',
    orbPrimary: 'rgba(127, 224, 196, 0.16)',
    orbSecondary: 'rgba(198, 164, 106, 0.15)',
  },
  {
    id: 'coco-royal-lychee',
    indexLabel: '05',
    brandSlug: 'coco-royal',
    productSlug: 'lychee-basil-seed-drink',
    brandName: 'Coco Royal',
    shortLabel: 'Lychee Drink',
    title: 'Lychee Basil Seed Drink',
    enquiryProductName: 'Lychee Basil Seed Drink',
    categoryLabel: 'Beverages',
    description:
      'Fragrant lychee refreshment balanced with hydrated basil seeds — cool, lightly floral and popular across retail coolers and hospitality counters.',
    notes: ['Aromatic Lychee', 'Basil Seed Texture', 'Glass Bottle Range'],
    packagingImage: '/assets/hero/milami_juicy_crush.png',
    ingredientImage: '/src/assets/images/world_milami_tropical_1796095468392.jpg',
    hasPackagingCutout: false,
    packPending: true,
    bgColor: '#280E1A',
    orbPrimary: 'rgba(216, 146, 158, 0.18)',
    orbSecondary: 'rgba(198, 164, 106, 0.16)',
  },
  {
    id: 'coco-royal-pineapple',
    indexLabel: '06',
    brandSlug: 'coco-royal',
    productSlug: 'pineapple-basil-seed-drink',
    brandName: 'Coco Royal',
    shortLabel: 'Pineapple Drink',
    title: 'Pineapple Basil Seed Drink',
    enquiryProductName: 'Pineapple Basil Seed Drink',
    categoryLabel: 'Beverages',
    description:
      'Bright tropical pineapple taste blended with gentle basil seeds, built for warm-weather retail demand and chilled supermarket displays.',
    notes: ['Tropical Pineapple', 'Hydrated Basil Seeds', 'Chilled Display Ready'],
    packagingImage: '/src/assets/images/horeca_hospitality_table_1796034300921.jpg',
    ingredientImage: '/src/assets/images/world_milami_tropical_1796095468392.jpg',
    hasPackagingCutout: false,
    packPending: true,
    bgColor: '#291513',
    orbPrimary: 'rgba(212, 168, 84, 0.19)',
    orbSecondary: 'rgba(66, 18, 31, 0.40)',
  },
  {
    id: 'milami-juicy-crush',
    indexLabel: '07',
    brandSlug: 'milami',
    productSlug: 'juicy-crush-mango',
    brandName: 'Milami',
    shortLabel: 'Juicy Crush',
    title: 'Juicy Crush Fruit Beverages',
    enquiryProductName: 'Juicy Crush Mango',
    categoryLabel: 'Beverages',
    description:
      'Fruit-forward beverages in Grape, Lychee and Mango flavours crafted for neighbourhood supermarket chillers, cafés and regional distributors.',
    notes: ['Grape · Lychee · Mango', 'Everyday Retail Velocity', 'Pan-India Dispatch'],
    packagingImage: '/assets/hero/milami_juicy_crush.png',
    ingredientImage: '/src/assets/images/world_milami_tropical_1796095468392.jpg',
    hasPackagingCutout: false,
    packPending: true,
    bgColor: '#31101C',
    orbPrimary: 'rgba(218, 152, 62, 0.20)',
    orbSecondary: 'rgba(134, 33, 73, 0.30)',
  },
  {
    id: 'roshen-confectionery',
    indexLabel: '08',
    brandSlug: 'roshen',
    productSlug: 'candy-nut',
    brandName: 'Roshen',
    shortLabel: 'Roshen Range',
    title: 'Milky Splash, Candy Nut & Konafetto',
    enquiryProductName: 'Roshen Candy Nut',
    categoryLabel: 'Confectionery & Wafers',
    description:
      'European chocolates, creamy Milky Splash toffees, Candy Nut peanut caramel and crisp Konafetto rolled wafers curated for gifting and candy aisles.',
    notes: ['Milky Splash & Candy Nut', 'Konafetto Wafers', 'Chocolate Assortments'],
    packagingImage: '/assets/hero/roshen_confectionery.png',
    ingredientImage: '/src/assets/images/world_roshen_chocolate_1796095467530.jpg',
    hasPackagingCutout: false,
    packPending: true,
    bgColor: '#261010',
    orbPrimary: 'rgba(198, 164, 106, 0.20)',
    orbSecondary: 'rgba(92, 46, 20, 0.32)',
  },
];
