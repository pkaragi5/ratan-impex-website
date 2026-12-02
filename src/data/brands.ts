import sequenceManifest from './sequenceManifest.json';

export type BrandCategory = 'confectionery' | 'beverages' | 'pending';

export interface ProductSpecs {
  packSize: string;
  caseQuantity: string;
  shelfLife: string;
  countryOfOrigin: string;
  moq: string;
  storageRequirements: string;
}

export interface BrandVariant {
  id: string;
  slug: string;
  name: string;
  note: string;
  description: string;
  sequenceKey?: keyof typeof sequenceManifest;
  keyframeSrc?: string;
  atmosphericSrc?: string;
  specs: ProductSpecs;
}

export interface BrandWorldTheme {
  worldName: string;
  bgColor: string;
  gradient: string;
  accentColor: string;
  secondaryColor: string;
  ingredients: string[];
  atmosphericSrc?: string;
}

export interface BrandItem {
  slug: string;
  name: string;
  category: BrandCategory;
  categoryLabel: string;
  tagline: string;
  summary: string;
  accentBg: string;
  accentInk: string;
  accentHighlight: string;
  hasSuppliedVisuals: boolean;
  heroKeyframeSrc?: string;
  sequenceKey?: keyof typeof sequenceManifest;
  world: BrandWorldTheme;
  variants: BrandVariant[];
  channels: string[];
  isPendingDetails?: boolean;
}

export interface SequenceShowcaseItem {
  id: keyof typeof sequenceManifest;
  brandName: string;
  brandSlug: string;
  productSlug: string;
  productTitle: string;
  subtitle: string;
  accentColor: string;
  surfaceTint: string;
  frames: string[];
  keyframeSrc: string;
}

export const COMPANY_INFO = {
  legalName: 'Ratan Impex Pvt. Ltd.',
  shortName: 'Ratan Impex',
  businessLine: 'Importer and distributor of international confectionery, biscuits and beverages',
  city: 'Hyderabad',
  state: 'Telangana',
  country: 'India',
  foundedYear: 2015,
  distributionReach: 'Delivering across India',
  phoneDisplay: '+91 80747 05165',
  phoneHref: 'tel:+918074705165',
  whatsappHref: 'https://wa.me/918074705165',
  email: 'customercare@ratanimpex.com',
  emailHref: 'mailto:customercare@ratanimpex.com',
  instagramHandle: '@ratanimpexpvtltd',
  instagramHref: 'https://instagram.com/ratanimpexpvtltd',
  addressLines: [
    '5-5-1045/1, Flat No.203, 2nd Floor',
    'Goshamahal, Hyderabad 500012, India',
  ],
  businessHours: 'Monday to Saturday, 10 AM to 6 PM',
} as const;

export const MANDATORY_PLACEHOLDERS = [
  { label: 'FSSAI Number', value: '[ADD]', scope: 'Regulatory & Food Safety' },
  { label: 'GST Number', value: '[ADD]', scope: 'Corporate Tax Registration' },
  { label: 'Distributor Count', value: '[ADD]', scope: 'Distribution Network Scale' },
  { label: 'States Served', value: '[ADD]', scope: 'Geographic Coverage Metrics' },
  { label: 'Testimonials', value: '[ADD]', scope: 'Partner Endorsements' },
  { label: 'Customer Logos', value: '[ADD]', scope: 'Retail & HORECA Partners' },
  { label: 'Press Coverage', value: '[ADD]', scope: 'Media & Trade Publications' },
  { label: 'Vida Product Details', value: '[ADD]', scope: 'SKU & Formulation Specifications' },
] as const;

export const EDITORIAL_IMAGES = {
  warehouseHero: '/src/assets/images/hero_hyderabad_logistics_1796034299210.jpg',
  retailAisle: '/src/assets/images/distribution_retail_aisle_1796034301030.jpg',
  horecaTable: '/src/assets/images/horeca_hospitality_table_1796034300921.jpg',
  coldChainFleet: '/src/assets/images/cold_chain_fleet_1796034302056.jpg',
} as const;

// Generated decorative atmospheric & ingredient environments (strictly separate from supplied product packaging)
export const ATMOSPHERIC_IMAGES = {
  heroBackdrop: '/src/assets/images/hero_ratan_impex_flavours_1796095466451.jpg',
  roshenWorld: '/src/assets/images/world_roshen_chocolate_1796095467530.jpg',
  juliesWorld: '/src/assets/images/world_julies_biscuits_1796095467654.jpg',
  milamiWorld: '/src/assets/images/world_milami_tropical_1796095468392.jpg',
  captainDolphinWorld: '/src/assets/images/world_captain_dolphin_jellies_1796095468373.jpg',
} as const;

const PENDING_SPECS: ProductSpecs = {
  packSize: '[ADD]',
  caseQuantity: '[ADD]',
  shelfLife: '[ADD]',
  countryOfOrigin: '[ADD]',
  moq: '[ADD]',
  storageRequirements: '[ADD]',
};

export const SEQUENCE_SHOWCASES: SequenceShowcaseItem[] = [
  {
    id: 'cocoRoyalRedGrape',
    brandName: 'Coco Royal',
    brandSlug: 'coco-royal',
    productSlug: 'red-grape-basil-seed-drink',
    productTitle: 'Red Grape Basil Seed Drink',
    subtitle: 'Supplied 198-frame product reveal',
    accentColor: '#E5254B',
    surfaceTint: '#2A0B16',
    frames: sequenceManifest.cocoRoyalRedGrape,
    keyframeSrc: '/assets/aistudio/ezgif-frame-198_b0377d01.jpg',
  },
  {
    id: 'chikoCreamFudge',
    brandName: 'Chiko',
    brandSlug: 'chiko',
    productSlug: 'cream-fudge',
    productTitle: 'Milami / Chiko Cream Fudge',
    subtitle: 'Supplied 149-frame product reveal',
    accentColor: '#FFD84A',
    surfaceTint: '#4A2408',
    frames: sequenceManifest.chikoCreamFudge,
    keyframeSrc: '/assets/aistudio/ezgif-frame-149_46b3fc0d.jpg',
  },
  {
    id: 'juliesLemondCheddar',
    brandName: "Julie's",
    brandSlug: 'julies',
    productSlug: 'le-mond-cheddar-cheese-puff-sandwich',
    productTitle: 'Le-mond Cheddar Cheese Puff Sandwich',
    subtitle: 'Supplied 198-frame product reveal',
    accentColor: '#FFD84A',
    surfaceTint: '#3D2705',
    frames: sequenceManifest.juliesLemondCheddar,
    keyframeSrc: '/assets/aistudio/ezgif-frame-198_798efe88.jpg',
  },
  {
    id: 'captainDolphinAssortedJelly',
    brandName: 'Captain Dolphin',
    brandSlug: 'captain-dolphin',
    productSlug: 'assorted-jelly-with-nata-de-coco',
    productTitle: 'Assorted Jelly With Nata-De-Coco',
    subtitle: 'Supplied 149-frame product reveal',
    accentColor: '#7FE0C4',
    surfaceTint: '#112E38',
    frames: sequenceManifest.captainDolphinAssortedJelly,
    keyframeSrc: '/assets/aistudio/ezgif-frame-149_7bdaa5b1.jpg',
  },
];

export const BRANDS: BrandItem[] = [
  {
    slug: 'chiko',
    name: 'Chiko',
    category: 'confectionery',
    categoryLabel: 'Confectionery',
    tagline: 'Cream fudge crafted to a traditional Polish recipe.',
    summary:
      'Rich, melt-in-the-mouth cream fudge made in Poland and packed in co-marked Milami / Chiko clear-window pouches.',
    accentBg: '#251436',
    accentInk: '#FFFFFF',
    accentHighlight: '#FFD84A',
    hasSuppliedVisuals: true,
    heroKeyframeSrc: '/assets/aistudio/ezgif-frame-149_46b3fc0d.jpg',
    sequenceKey: 'chikoCreamFudge',
    world: {
      worldName: 'Confectionery',
      bgColor: '#251436',
      gradient: 'linear-gradient(135deg, #251436 0%, #3E1F2A 55%, #4A2408 100%)',
      accentColor: '#FFD84A',
      secondaryColor: '#FFF5E9',
      ingredients: ['Flowing Caramel', 'Golden Fudge Cubes', 'Polish Dairy Recipe'],
    },
    variants: [
      {
        id: 'chiko-cream-fudge',
        slug: 'cream-fudge',
        name: 'Cream Fudge',
        note: "Made in Poland · Clear-window stand-up pouch (Milami / Chiko co-marked)",
        description:
          "Soft, slow-cooked dairy cream fudge squares wrapped individually inside a clear-window stand-up pouch marked Made in Poland.",
        sequenceKey: 'chikoCreamFudge',
        keyframeSrc: '/assets/aistudio/ezgif-frame-149_46b3fc0d.jpg',
        specs: {
          ...PENDING_SPECS,
          countryOfOrigin: 'Poland (as printed on supplied pack)',
        },
      },
    ],
    channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
  },
  {
    slug: 'coco-royal',
    name: 'Coco Royal',
    category: 'beverages',
    categoryLabel: 'Beverages',
    tagline: 'Basil seed drinks and coconut milk drinks with nata de coco.',
    summary:
      'Chilled tropical drinks featuring Red Grape, Lychee and Pineapple basil seed drinks alongside smooth Coconut Milk with Nata de Coco.',
    accentBg: '#2A0B16',
    accentInk: '#FFFFFF',
    accentHighlight: '#7FE0C4',
    hasSuppliedVisuals: true,
    heroKeyframeSrc: '/assets/aistudio/ezgif-frame-198_b0377d01.jpg',
    sequenceKey: 'cocoRoyalRedGrape',
    world: {
      worldName: 'Tropical Drinks',
      bgColor: '#193529',
      gradient: 'linear-gradient(135deg, #132A21 0%, #2A0B16 55%, #4A1124 100%)',
      accentColor: '#7FE0C4',
      secondaryColor: '#FFD84A',
      ingredients: ['Basil Seeds', 'Red Grape', 'Fresh Lychee', 'Golden Pineapple'],
    },
    variants: [
      {
        id: 'coco-royal-basil-red-grape',
        slug: 'red-grape-basil-seed-drink',
        name: 'Red Grape Basil Seed Drink',
        note: 'Clear glass bottle with hydrated basil seeds',
        description:
          'Lightly sweet red grape drink filled with plump, hydrated basil seeds in a clear glass bottle.',
        sequenceKey: 'cocoRoyalRedGrape',
        keyframeSrc: '/assets/aistudio/ezgif-frame-198_b0377d01.jpg',
        specs: { ...PENDING_SPECS },
      },
      {
        id: 'coco-royal-basil-lychee',
        slug: 'lychee-basil-seed-drink',
        name: 'Lychee Basil Seed Drink',
        note: 'Glass bottle range · Pack photo [ADD]',
        description:
          'Fragrant lychee drink paired with hydrated basil seeds—cool and refreshing straight from the chiller.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.milamiWorld,
        specs: { ...PENDING_SPECS },
      },
      {
        id: 'coco-royal-basil-pineapple',
        slug: 'pineapple-basil-seed-drink',
        name: 'Pineapple Basil Seed Drink',
        note: 'Glass bottle range · Pack photo [ADD]',
        description:
          'Bright, tangy pineapple flavour with hydrated basil seeds made for retail chillers and café counters.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.milamiWorld,
        specs: { ...PENDING_SPECS },
      },
      {
        id: 'coco-royal-nata-de-coco',
        slug: 'coconut-milk-drink-nata-de-coco',
        name: 'Coconut Milk Drink with Nata de Coco',
        note: 'Coco Royal beverage range · Pack photo [ADD]',
        description:
          'Smooth, creamy coconut milk blended with chewy nata de coco cubes.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.milamiWorld,
        specs: { ...PENDING_SPECS },
      },
    ],
    channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
  },
  {
    slug: 'milami',
    name: 'Milami',
    category: 'beverages',
    categoryLabel: 'Beverages & Confectionery',
    tagline: 'Juicy Crush fruit drinks and traditional Cream Fudge.',
    summary:
      'Fruity drinks in Grape, Lychee and Mango Juicy Crush flavours, plus the co-marked Milami / Chiko Cream Fudge pouch.',
    accentBg: '#6B173D',
    accentInk: '#FFFFFF',
    accentHighlight: '#FFD84A',
    hasSuppliedVisuals: false,
    world: {
      worldName: 'Fruit Beverages & Fudge',
      bgColor: '#561636',
      gradient: 'linear-gradient(135deg, #4A1331 0%, #862149 52%, #B55B10 100%)',
      accentColor: '#FFD84A',
      secondaryColor: '#FFF5E9',
      ingredients: ['Purple Grapes', 'Sweet Lychee', 'Ripe Mango', 'Cream Fudge'],
      atmosphericSrc: ATMOSPHERIC_IMAGES.milamiWorld,
    },
    variants: [
      {
        id: 'milami-juicy-crush-grape',
        slug: 'juicy-crush-grape',
        name: 'Juicy Crush Grape',
        note: 'Milami Juicy Crush flavour · Pack photo [ADD]',
        description: 'Sweet purple grape fruit drink suited for supermarket chillers, local stores and wholesale orders.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.milamiWorld,
        specs: { ...PENDING_SPECS },
      },
      {
        id: 'milami-juicy-crush-lychee',
        slug: 'juicy-crush-lychee',
        name: 'Juicy Crush Lychee',
        note: 'Milami Juicy Crush flavour · Pack photo [ADD]',
        description: 'Crisp, floral lychee drink made for warm-weather refreshment across retail and hospitality counters.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.milamiWorld,
        specs: { ...PENDING_SPECS },
      },
      {
        id: 'milami-juicy-crush-mango',
        slug: 'juicy-crush-mango',
        name: 'Juicy Crush Mango',
        note: 'Milami Juicy Crush flavour · Pack photo [ADD]',
        description: 'Ripe, sunny mango drink ready for everyday retail shelves and wholesale distribution.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.milamiWorld,
        specs: { ...PENDING_SPECS },
      },
      {
        id: 'milami-cream-fudge',
        slug: 'cream-fudge',
        name: 'Cream Fudge (Milami / Chiko)',
        note: 'Clear-window pouch displaying both Milami and Chiko marks',
        description:
          "Soft dairy cream fudge made to Poland's traditional recipe, individually wrapped inside a clear-window pouch.",
        sequenceKey: 'chikoCreamFudge',
        keyframeSrc: '/assets/aistudio/ezgif-frame-149_46b3fc0d.jpg',
        specs: {
          ...PENDING_SPECS,
          countryOfOrigin: 'Poland (as printed on supplied pack)',
        },
      },
    ],
    channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
  },
  {
    slug: 'roshen',
    name: 'Roshen',
    category: 'confectionery',
    categoryLabel: 'Confectionery & Wafers',
    tagline: 'Chocolates, Milky Splash, Minky Binky, Candy Nut and Konafetto.',
    summary:
      'Popular European chocolates and sweets including Milky Splash toffees, Minky Binky fruit-filled candies, Candy Nut peanut caramel, Konafetto wafers and chopped almond bars.',
    accentBg: '#36170E',
    accentInk: '#FFFFFF',
    accentHighlight: '#FFD84A',
    hasSuppliedVisuals: false,
    world: {
      worldName: 'Chocolate & Wafers',
      bgColor: '#36170E',
      gradient: 'linear-gradient(135deg, #2A0B16 0%, #3E1C11 55%, #5C2E14 100%)',
      accentColor: '#FFD84A',
      secondaryColor: '#FFF5E9',
      ingredients: ['Creamy Toffee', 'Fruit Jelly', 'Roasted Peanuts', 'Crisp Wafer'],
      atmosphericSrc: ATMOSPHERIC_IMAGES.roshenWorld,
    },
    variants: [
      {
        id: 'roshen-milky-splash',
        slug: 'milky-splash',
        name: 'Roshen Milky Splash',
        note: 'Roshen candy range · Pack photo [ADD]',
        description: 'Soft caramel toffees with a smooth, creamy milk filling inside every twist-wrapped piece.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.roshenWorld,
        specs: { ...PENDING_SPECS },
      },
      {
        id: 'roshen-minky-binky',
        slug: 'minky-binky',
        name: 'Roshen Minky Binky',
        note: 'Roshen candy range · Pack photo [ADD]',
        description: 'Chewy milk toffee sweets with a bright fruit jelly centre inside.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.roshenWorld,
        specs: { ...PENDING_SPECS },
      },
      {
        id: 'roshen-candy-nut',
        slug: 'candy-nut',
        name: 'Roshen Candy Nut',
        note: 'Roshen candy range · Pack photo [ADD]',
        description: 'Soft caramel loaded with crunchy roasted peanuts and finished with a chocolate glaze.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.roshenWorld,
        specs: { ...PENDING_SPECS },
      },
      {
        id: 'roshen-konafetto',
        slug: 'konafetto-wafers',
        name: 'Konafetto Wafers',
        note: 'Roshen wafer line · Pack photo [ADD]',
        description: 'Light, crisp rolled wafer sticks filled with smooth cream for tea-time snacks and gifting.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.roshenWorld,
        specs: { ...PENDING_SPECS },
      },
      {
        id: 'roshen-chopped-almonds',
        slug: 'chopped-almonds',
        name: 'Chocolates & Chopped Almonds',
        note: 'Roshen chocolate line · Pack photo [ADD]',
        description: 'Smooth chocolate bars and chopped almond assortments for gifting shelves and candy counters.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.roshenWorld,
        specs: { ...PENDING_SPECS },
      },
    ],
    channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
  },
  {
    slug: 'julies',
    name: "Julie's",
    category: 'confectionery',
    categoryLabel: 'Biscuits & Savoury',
    tagline: 'Butter crackers, cheddar cheese and lemon puff sandwiches.',
    summary:
      "Crisp tea-time biscuits from Julie's, featuring Le-mond Cheddar Cheese Puff Sandwich, Le-mond Lemon Puff Sandwich and classic Butter Crackers.",
    accentBg: '#7A5406',
    accentInk: '#FFFFFF',
    accentHighlight: '#FFD84A',
    hasSuppliedVisuals: true,
    heroKeyframeSrc: '/assets/aistudio/ezgif-frame-198_798efe88.jpg',
    sequenceKey: 'juliesLemondCheddar',
    world: {
      worldName: 'Biscuits & Crackers',
      bgColor: '#5B3E07',
      gradient: 'linear-gradient(135deg, #4B3308 0%, #8A610C 58%, #3B2705 100%)',
      accentColor: '#FFD84A',
      secondaryColor: '#FFF5E9',
      ingredients: ['Flaky Puff Biscuits', 'Cheddar Cream', 'Zesty Lemon', 'Baked Butter Crackers'],
      atmosphericSrc: ATMOSPHERIC_IMAGES.juliesWorld,
    },
    variants: [
      {
        id: 'julies-lemond-cheddar',
        slug: 'le-mond-cheddar-cheese-puff-sandwich',
        name: 'Le-mond Cheddar Cheese Puff Sandwich',
        note: 'Golden flaky puff sandwiches · 180g (10 convenience packs) as shown on pack',
        description: 'Light, flaky puff biscuits layered with a savoury cheddar cheese cream filling.',
        sequenceKey: 'juliesLemondCheddar',
        keyframeSrc: '/assets/aistudio/ezgif-frame-198_798efe88.jpg',
        specs: {
          ...PENDING_SPECS,
          packSize: '180g / 10 convenience packs (as printed on supplied pack)',
        },
      },
      {
        id: 'julies-lemond-lemon',
        slug: 'le-mond-lemon-puff-sandwich',
        name: 'Le-mond Lemon Puff Sandwich',
        note: 'Julie’s biscuit range · Pack photo [ADD]',
        description: 'Crisp golden puff biscuits sandwiching a bright, tangy lemon cream.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.juliesWorld,
        specs: { ...PENDING_SPECS },
      },
      {
        id: 'julies-butter-crackers',
        slug: 'butter-crackers',
        name: 'Butter Crackers',
        note: 'Julie’s biscuit range · Pack photo [ADD]',
        description: 'Crisp, oven-baked butter crackers made to go alongside daily tea or coffee.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.juliesWorld,
        specs: { ...PENDING_SPECS },
      },
    ],
    channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
  },
  {
    slug: 'captain-dolphin',
    name: 'Captain Dolphin',
    category: 'confectionery',
    categoryLabel: 'Confectionery & Jellies',
    tagline: 'Fruity jellies, nata de coco puddings and konjac jelly.',
    summary:
      'Playful fruit jelly treats including Assorted Fruit Shape Pudding Nata-De-Coco, Assorted Jelly With Nata-De-Coco and Konjac Jelly Grape.',
    accentBg: '#123640',
    accentInk: '#FFFFFF',
    accentHighlight: '#7FE0C4',
    hasSuppliedVisuals: true,
    heroKeyframeSrc: '/assets/aistudio/ezgif-frame-149_7bdaa5b1.jpg',
    sequenceKey: 'captainDolphinAssortedJelly',
    world: {
      worldName: 'Fruit Jellies',
      bgColor: '#123640',
      gradient: 'linear-gradient(135deg, #0E2B36 0%, #1F545E 55%, #4A1C40 100%)',
      accentColor: '#7FE0C4',
      secondaryColor: '#FFD84A',
      ingredients: ['Fruit Shape Pudding', 'Nata de Coco Cubes', 'Grape Konjac', 'Assorted Jellies'],
      atmosphericSrc: ATMOSPHERIC_IMAGES.captainDolphinWorld,
    },
    variants: [
      {
        id: 'cd-assorted-pudding',
        slug: 'assorted-fruit-shape-pudding-nata-de-coco',
        name: 'Assorted Fruit Shape Pudding Nata-De-Coco',
        note: 'Captain Dolphin range · Pack photo [ADD]',
        description: 'Fruit-shaped jelly pudding cups dotted with chewy nata de coco pieces.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.captainDolphinWorld,
        specs: { ...PENDING_SPECS },
      },
      {
        id: 'cd-assorted-jelly',
        slug: 'assorted-jelly-with-nata-de-coco',
        name: 'Assorted Jelly With Nata-De-Coco',
        note: 'Assorted fruit jelly cups with nata de coco · Clear display tray with spoons',
        description: 'Bite-sized assorted fruit jellies with nata de coco cubes for snack aisles and checkout displays.',
        sequenceKey: 'captainDolphinAssortedJelly',
        keyframeSrc: '/assets/aistudio/ezgif-frame-149_7bdaa5b1.jpg',
        specs: { ...PENDING_SPECS },
      },
      {
        id: 'cd-konjac-grape',
        slug: 'konjac-jelly-grape',
        name: 'Konjac Jelly Grape',
        note: 'Captain Dolphin range · Pack photo [ADD]',
        description: 'Juicy, bouncy grape-flavoured konjac jelly in convenient grab-and-go pouches.',
        atmosphericSrc: ATMOSPHERIC_IMAGES.captainDolphinWorld,
        specs: { ...PENDING_SPECS },
      },
    ],
    channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers'],
  },
  {
    slug: 'vida',
    name: 'Vida',
    category: 'pending',
    categoryLabel: 'Details Pending',
    tagline: 'Product information coming soon [ADD].',
    summary:
      'Part of the Ratan Impex Pvt. Ltd. portfolio. Product names, packaging photos and pack specifications are marked [ADD] until confirmed.',
    accentBg: '#1E293B',
    accentInk: '#FFFFFF',
    accentHighlight: '#FFD84A',
    hasSuppliedVisuals: false,
    isPendingDetails: true,
    world: {
      worldName: 'Upcoming Portfolio Details',
      bgColor: '#1E293B',
      gradient: 'linear-gradient(135deg, #14213D 0%, #27354F 100%)',
      accentColor: '#FFD84A',
      secondaryColor: '#FFF5E9',
      ingredients: ['Product Details [ADD]', 'Packaging Visuals [ADD]'],
    },
    variants: [
      {
        id: 'vida-pending',
        slug: 'vida-details-pending',
        name: 'Vida Product Details [ADD]',
        note: 'Product specifications awaiting confirmation from Ratan Impex Pvt. Ltd.',
        description: 'Specifications, ingredients and packaging details for Vida are marked [ADD] until confirmed.',
        specs: { ...PENDING_SPECS },
      },
    ],
    channels: ['Trade Enquiries Open'],
  },
];

export const BUYER_CHANNELS = [
  {
    id: 'retailers',
    number: '01',
    title: 'Retailers & Supermarkets',
    description:
      'Reliable stock replenishment for neighbourhood supermarkets, independent grocers and retail chains looking for popular imported snacks and drinks.',
    image: EDITORIAL_IMAGES.retailAisle,
  },
  {
    id: 'distributors',
    number: '02',
    title: 'Distributors & Wholesalers',
    description:
      'Clear trade pricing and steady carton dispatches from our Hyderabad hub for regional distributors and wholesalers across India.',
    image: EDITORIAL_IMAGES.warehouseHero,
  },
  {
    id: 'horeca',
    number: '03',
    title: 'HORECA Buyers',
    description:
      'Confectionery, biscuits and chilled bottled beverages suited for hotels, cafés, restaurants and hospitality counters.',
    image: EDITORIAL_IMAGES.horecaTable,
  },
  {
    id: 'institutions',
    number: '04',
    title: 'Institutions (Confirmed on Enquiry)',
    description:
      'Institutional supply requests are reviewed individually so we can confirm the right brands, pack sizes and delivery timing upfront.',
    image: EDITORIAL_IMAGES.coldChainFleet,
  },
] as const;

export function getBrandBySlug(slug: string): BrandItem | undefined {
  return BRANDS.find((b) => b.slug === slug);
}

export function getProductBySlugs(
  brandSlug: string,
  productSlug: string,
): { brand: BrandItem; variant: BrandVariant } | undefined {
  const brand = getBrandBySlug(brandSlug);
  if (!brand) return undefined;
  const variant = brand.variants.find((v) => v.slug === productSlug);
  if (!variant) return undefined;
  return { brand, variant };
}

export function getSequenceById(id: keyof typeof sequenceManifest): SequenceShowcaseItem {
  return SEQUENCE_SHOWCASES.find((s) => s.id === id) || SEQUENCE_SHOWCASES[0];
}
