import sequenceManifest from './sequenceManifest.json';
import {
  CATALOGUE_BRANDS,
  CATALOGUE_PRODUCTS,
  getProductsByBrandSlug,
  type CatalogueBrand,
  type CatalogueProduct,
} from './catalogue';

export type BrandCategory = 'confectionery' | 'beverages' | 'snacks' | 'pending';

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
  subcategory?: string;
  flavour?: string;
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
  country: string;
  logo: string | null;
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
  foundedYear: 2005,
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
  fssaiNumber: '10017047000778',
} as const;

export const MANDATORY_PLACEHOLDERS = [
  { label: 'FSSAI Number', value: '10017047000778', scope: 'Regulatory & Food Safety' },
  { label: 'Distributor Count', value: '150+', scope: 'Distribution Network Scale' },
  { label: 'States Served', value: '25+', scope: 'Geographic Coverage Metrics' },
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
  {
    id: 'roshenKonafettoHazelnut',
    brandName: 'Roshen',
    brandSlug: 'roshen',
    productSlug: 'konafetto-hazelnut',
    productTitle: 'Konafetto Hazelnut',
    subtitle: 'Supplied 250-frame product reveal',
    accentColor: '#C6E36A',
    surfaceTint: '#102819',
    frames: sequenceManifest.roshenKonafettoHazelnut,
    keyframeSrc: '/assets/aistudio/ezgif-frame-250_e96e860b.jpg',
  },
  {
    id: 'nabilRelishChocolateChipsOats',
    brandName: 'Nabil',
    brandSlug: 'nabil',
    productSlug: 'relish-oat-cookies-chocolate-chips-and-oats',
    productTitle: 'Relish Oat Cookies — Chocolate Chips & Oats',
    subtitle: 'Supplied 250-frame product reveal',
    accentColor: '#E8C688',
    surfaceTint: '#2E190D',
    frames: sequenceManifest.nabilRelishChocolateChipsOats,
    keyframeSrc: '/assets/aistudio/ezgif-frame-250_a21feebc.jpg',
  },
];

function mapCatalogueProductToVariant(product: CatalogueProduct): BrandVariant {
  const sequenceKey: BrandVariant['sequenceKey'] =
    product.brandSlug === 'chiko' && product.slug === 'cream-fudge'
      ? 'chikoCreamFudge'
      : product.brandSlug === 'coco-royal' && product.slug === 'red-grape-basil-seed-drink'
        ? 'cocoRoyalRedGrape'
        : product.brandSlug === 'julies' && product.slug === 'le-mond-cheddar-cheese-puff-sandwich'
          ? 'juliesLemondCheddar'
          : product.brandSlug === 'captain-dolphin' && product.slug === 'assorted-jelly-with-nata-de-coco'
            ? 'captainDolphinAssortedJelly'
            : product.brandSlug === 'roshen' && product.slug === 'konafetto-hazelnut'
              ? 'roshenKonafettoHazelnut'
              : product.brandSlug === 'nabil' &&
                  product.slug === 'relish-oat-cookies-chocolate-chips-and-oats'
                ? 'nabilRelishChocolateChipsOats'
                : undefined;

  const CONFIRMED_PACK_SIZES: Record<string, string> = {
    'julies__le-mond-cheddar-cheese-puff-sandwich':
      '180g / 10 convenience packs (as printed on supplied pack)',
    'roshen__konafetto-hazelnut': '156g e (as printed on supplied pack)',
    'alicafe__alicafe-creamy-white-coffee': '30gm × 10 sticks × 24 packs × 1 ctn (300g per pack)',
    'alicafe__alicafe-with-ginseng-instant': '20gm × 20 sticks × 20 bags × 1 ctn (400g per bag)',
    'alicafe__alicafe-classic-french-roast-coffee-instant':
      '18.5gm × 20 sticks × 20 packs × 1 ctn (370g per pack)',
    'alicafe__alicafe-black-gold-with-ginseng-instant':
      '2.5gm × 40 sticks × 20 bags × 1 ctn (100g per bag)',
    'alicafe__alicafe-classic-instant': '20gm × 20 sticks × 24 packs × 1 ctn (400g per pack)',
    'alicafe__alicafe-french-roast-cappuccino-instant-twin-pack':
      '25gm × 20 sticks × 12 packs × 1 ctn',
    'alicafe__alicafe-indulgence-hazelnut-instant':
      '18gm × 20 sticks × 24 packs × 1 ctn (360g per pack)',
    'alicafe__alicafe-indulgence-originale-instant':
      '18gm × 20 sticks × 24 packs × 1 ctn (360g per pack)',
    'alicafe__alicafe-indulgence-salted-caramel-instant':
      '18gm × 20 sticks × 24 packs × 1 ctn (360g per pack)',
    'alicafe__alicafe-italian-roast-3-in-1-instant-coffee':
      '16.5gm × 30 sticks × 16 packs × 1 ctn (495g per pack)',
    'alicafe__alicafe-signature-french-roast-instant':
      '22gm × 30 sticks × 12 bags × 1 ctn (660g per bag)',
    'alicafe__alitea-signature-ginger-tea-xtra-value-instant':
      '20gm × 20+5 sticks × 24 packs × 1 ctn (500g per pack)',
    'alicafe__alitea-signature-cardamom-instant':
      '23gm × 20 sticks × 30 packs × 1 ctn (460g per pack)',
    'alicafe__alitea-classic-instant-free-5-sticks':
      '20gm (Free 5 Sticks) × 25+5 sticks × 20 packs × 1 ctn (600g per pack)',
    'alicafe__alitea-with-ginseng-5-in-1-instant':
      '20gm × 18 sticks × 20 bags × 1 ctn (360g per bag)',
  };

  const packSize = CONFIRMED_PACK_SIZES[product.id] ?? '[ADD]';

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    subcategory: product.subcategory,
    flavour: product.flavour,
    note: product.image
      ? `${product.subcategory} · ${product.country} · Supplied product photo`
      : `${product.subcategory} · ${product.country} · Pack photo to be updated`,
    description: product.description,
    sequenceKey,
    keyframeSrc:
      sequenceKey
        ? SEQUENCE_SHOWCASES.find((s) => s.id === sequenceKey)?.keyframeSrc
        : product.image || undefined,
    specs: {
      ...PENDING_SPECS,
      countryOfOrigin: product.country,
      packSize,
    },
  };
}

function buildBrandTheme(catBrand: CatalogueBrand): Pick<
  BrandItem,
  'category' | 'accentBg' | 'accentInk' | 'accentHighlight' | 'hasSuppliedVisuals' | 'heroKeyframeSrc' | 'sequenceKey' | 'world' | 'channels'
> {
  switch (catBrand.slug) {
    case 'chiko':
      return {
        category: 'confectionery',
        accentBg: '#251436',
        accentInk: '#FFFFFF',
        accentHighlight: '#FFD84A',
        hasSuppliedVisuals: true,
        heroKeyframeSrc: '/assets/aistudio/ezgif-frame-149_46b3fc0d.jpg',
        sequenceKey: 'chikoCreamFudge',
        world: {
          worldName: 'Confectionery & Chocolates',
          bgColor: '#251436',
          gradient: 'linear-gradient(135deg, #251436 0%, #3E1F2A 55%, #4A2408 100%)',
          accentColor: '#FFD84A',
          secondaryColor: '#FFF5E9',
          ingredients: ['Flowing Caramel', 'Golden Fudge Cubes', 'Polish Dairy Recipe'],
        },
        channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
      };
    case 'roshen':
      return {
        category: 'confectionery',
        accentBg: '#102819',
        accentInk: '#FFFFFF',
        accentHighlight: '#C6E36A',
        hasSuppliedVisuals: true,
        heroKeyframeSrc: '/assets/aistudio/ezgif-frame-250_e96e860b.jpg',
        sequenceKey: 'roshenKonafettoHazelnut',
        world: {
          worldName: 'Candies, Chocolate Bars & Wafers',
          bgColor: '#102819',
          gradient: 'linear-gradient(135deg, #0D2114 0%, #173623 55%, #36170E 100%)',
          accentColor: '#FFD84A',
          secondaryColor: '#FFF5E9',
          ingredients: ['Creamy Toffees', 'Aerated Chocolates', 'Konafetto Wafers', 'Fruit Jellies'],
          atmosphericSrc: ATMOSPHERIC_IMAGES.roshenWorld,
        },
        channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
      };
    case 'julies':
      return {
        category: 'confectionery',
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
          ingredients: ['Le-Mond Puff Sandwiches', 'Peanut Butter Sandwiches', 'Butter & Wheat Crackers', 'Oat 25 Biscuits'],
          atmosphericSrc: ATMOSPHERIC_IMAGES.juliesWorld,
        },
        channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
      };
    case 'nabil':
      return {
        category: 'confectionery',
        accentBg: '#4A2B18',
        accentInk: '#FFFFFF',
        accentHighlight: '#C6A46A',
        hasSuppliedVisuals: true,
        heroKeyframeSrc: '/assets/aistudio/ezgif-frame-250_a21feebc.jpg',
        sequenceKey: 'nabilRelishChocolateChipsOats',
        world: {
          worldName: 'Digestives, Oat & Nut Cookies',
          bgColor: '#4A2B18',
          gradient: 'linear-gradient(135deg, #2E190D 0%, #4A2B18 60%, #6D4126 100%)',
          accentColor: '#C6A46A',
          secondaryColor: '#FFF5E9',
          ingredients: ['Digestive Original', 'Digestive Sugar-Free', 'Nutgestive Almond & Cashew', 'Relish Oat Cookies'],
        },
        channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
      };
    case 'captain-dolphin':
      return {
        category: 'confectionery',
        accentBg: '#123640',
        accentInk: '#FFFFFF',
        accentHighlight: '#7FE0C4',
        hasSuppliedVisuals: true,
        heroKeyframeSrc: '/assets/aistudio/ezgif-frame-149_7bdaa5b1.jpg',
        sequenceKey: 'captainDolphinAssortedJelly',
        world: {
          worldName: 'Jellies & Desserts',
          bgColor: '#123640',
          gradient: 'linear-gradient(135deg, #0E2B36 0%, #1F545E 55%, #4A1C40 100%)',
          accentColor: '#7FE0C4',
          secondaryColor: '#FFD84A',
          ingredients: ['Nata de Coco Jellies', 'Konjac Jelly Cups & Pouches', 'Crystal Bubble', 'Magic Balls & Yogurt Jelly'],
          atmosphericSrc: ATMOSPHERIC_IMAGES.captainDolphinWorld,
        },
        channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
      };
    case 'koko-kraft':
      return {
        category: 'confectionery',
        accentBg: '#2F1510',
        accentInk: '#FFFFFF',
        accentHighlight: '#C6A46A',
        hasSuppliedVisuals: false,
        world: {
          worldName: 'Dubai Chocolates & Stuffed Dates',
          bgColor: '#2F1510',
          gradient: 'linear-gradient(135deg, #260B13 0%, #3E1C16 55%, #5C2F22 100%)',
          accentColor: '#C6A46A',
          secondaryColor: '#FFF5E9',
          ingredients: ['Choco Dunes Kunafa', 'Chocolate Bars', 'Luxury Royal Treats', 'Chocolaty Dates'],
        },
        channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
      };
    case 'bika':
      return {
        category: 'snacks',
        accentBg: '#5A3409',
        accentInk: '#FFFFFF',
        accentHighlight: '#FFD84A',
        hasSuppliedVisuals: false,
        world: {
          worldName: 'Savoury Extruded Snacks',
          bgColor: '#5A3409',
          gradient: 'linear-gradient(135deg, #3D2105 0%, #5A3409 60%, #7C4710 100%)',
          accentColor: '#FFD84A',
          secondaryColor: '#FFF5E9',
          ingredients: ["Mix 'N' Shake Canisters", 'Cheesy Cheese Rings & Balls', 'Fika Cheese Corn Snacks'],
        },
        channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers'],
      };
    case 'coco-royal':
      return {
        category: 'beverages',
        accentBg: '#2A0B16',
        accentInk: '#FFFFFF',
        accentHighlight: '#7FE0C4',
        hasSuppliedVisuals: true,
        heroKeyframeSrc: '/assets/aistudio/ezgif-frame-198_b0377d01.jpg',
        sequenceKey: 'cocoRoyalRedGrape',
        world: {
          worldName: 'Tropical Beverages',
          bgColor: '#193529',
          gradient: 'linear-gradient(135deg, #132A21 0%, #2A0B16 55%, #4A1124 100%)',
          accentColor: '#7FE0C4',
          secondaryColor: '#FFD84A',
          ingredients: ['Basil Seed Drinks', 'Coconut Milk with Nata de Coco', 'Water Pulp'],
          atmosphericSrc: ATMOSPHERIC_IMAGES.milamiWorld,
        },
        channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
      };
    case 'alicafe':
      return {
        category: 'beverages',
        accentBg: '#1C1410',
        accentInk: '#FFFFFF',
        accentHighlight: '#C6A46A',
        hasSuppliedVisuals: false,
        world: {
          worldName: 'Coffee & Premix Beverages',
          bgColor: '#1C1410',
          gradient: 'linear-gradient(135deg, #140E0B 0%, #2A1D16 60%, #443025 100%)',
          accentColor: '#C6A46A',
          secondaryColor: '#FFF5E9',
          ingredients: ['Signature Coffee Mixes', 'Retail Multipacks', 'HORECA Supply'],
        },
        channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
      };
    case 'momelto':
      return {
        category: 'confectionery',
        accentBg: '#3A2810',
        accentInk: '#FFFFFF',
        accentHighlight: '#E2BD6B',
        hasSuppliedVisuals: false,
        world: {
          worldName: 'International Portfolio',
          bgColor: '#3A2810',
          gradient: 'linear-gradient(135deg, #261909 0%, #3A2810 60%, #5B401B 100%)',
          accentColor: '#E2BD6B',
          secondaryColor: '#FFF5E9',
          ingredients: ['Trade Assortments', 'Retail Packs', 'Pan-India Supply'],
        },
        channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
      };
    case 'milami':
    default:
      return {
        category: 'beverages',
        accentBg: '#6B173D',
        accentInk: '#FFFFFF',
        accentHighlight: '#FFD84A',
        hasSuppliedVisuals: false,
        world: {
          worldName: 'Juicy Crush Beverages',
          bgColor: '#561636',
          gradient: 'linear-gradient(135deg, #4A1331 0%, #862149 52%, #B55B10 100%)',
          accentColor: '#FFD84A',
          secondaryColor: '#FFF5E9',
          ingredients: ['Strawberry', 'Grape', 'Orange', 'Melon', 'Mango', 'Lychee'],
          atmosphericSrc: ATMOSPHERIC_IMAGES.milamiWorld,
        },
        channels: ['Retailers & Supermarkets', 'Distributors & Wholesalers', 'HORECA Buyers'],
      };
  }
}

export const BRANDS: BrandItem[] = [
  ...CATALOGUE_BRANDS.map((catBrand): BrandItem => {
    const theme = buildBrandTheme(catBrand);
    const variants = getProductsByBrandSlug(catBrand.slug).map(mapCatalogueProductToVariant);
    return {
      slug: catBrand.slug,
      name: catBrand.name,
      country: catBrand.country,
      logo: catBrand.logo,
      category: theme.category,
      categoryLabel: catBrand.categoryLabel,
      tagline: catBrand.tagline,
      summary: catBrand.description,
      accentBg: theme.accentBg,
      accentInk: theme.accentInk,
      accentHighlight: theme.accentHighlight,
      hasSuppliedVisuals: theme.hasSuppliedVisuals,
      heroKeyframeSrc: theme.heroKeyframeSrc,
      sequenceKey: theme.sequenceKey,
      world: theme.world,
      variants,
      channels: theme.channels,
    };
  }),
];

const VIDA_FALLBACK_BRAND: BrandItem = {
  slug: 'vida',
  name: 'Vida',
  country: '[ADD]',
  logo: null,
  category: 'pending',
  categoryLabel: 'Details Pending',
  tagline: 'Product information coming soon [ADD].',
  summary:
    'Part of the Ratan Impex Pvt. Ltd. portfolio. Product names, packaging photos and pack specifications are marked [ADD] until confirmed.',
  accentBg: '#260B13',
  accentInk: '#F5EBDD',
  accentHighlight: '#C6A46A',
  hasSuppliedVisuals: false,
  isPendingDetails: true,
  world: {
    worldName: 'Upcoming Portfolio Details',
    bgColor: '#260B13',
    gradient: 'linear-gradient(135deg, #260B13 0%, #42121F 100%)',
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
};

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
  if (slug === 'vida') return VIDA_FALLBACK_BRAND;
  return BRANDS.find((b) => b.slug === slug);
}

export function getProductBySlugs(
  brandSlug: string,
  productSlug: string,
): { brand: BrandItem; variant: BrandVariant; catalogueProduct?: CatalogueProduct } | undefined {
  const brand = getBrandBySlug(brandSlug);
  if (!brand) return undefined;

  const matchingCatalogueProduct = CATALOGUE_PRODUCTS.find(
    (item) =>
      item.brandSlug === brandSlug &&
      (item.slug === productSlug || item.legacySlugs?.includes(productSlug)),
  );

  if (matchingCatalogueProduct) {
    const variant =
      brand.variants.find((v) => v.id === matchingCatalogueProduct.id) ||
      mapCatalogueProductToVariant(matchingCatalogueProduct);
    return { brand, variant, catalogueProduct: matchingCatalogueProduct };
  }

  // Support Milami co-marked Cream Fudge route gracefully
  if (brandSlug === 'milami' && productSlug === 'cream-fudge') {
    const chiko = getBrandBySlug('chiko');
    if (chiko && chiko.variants[0]) {
      const catProd = CATALOGUE_PRODUCTS.find((p) => p.id === chiko.variants[0].id);
      return { brand, variant: chiko.variants[0], catalogueProduct: catProd };
    }
  }

  const directVariant = brand.variants.find((v) => v.slug === productSlug);
  if (!directVariant) return undefined;
  return { brand, variant: directVariant };
}

export function getSequenceById(id: keyof typeof sequenceManifest): SequenceShowcaseItem {
  return SEQUENCE_SHOWCASES.find((s) => s.id === id) || SEQUENCE_SHOWCASES[0];
}
