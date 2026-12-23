export type MainCatalogueCategory =
  | 'Confectionery & Chocolates'
  | 'Biscuits & Crackers'
  | 'Beverages'
  | 'Jellies & Desserts'
  | 'Savoury Snacks';

export interface CatalogueBrand {
  id: string;
  slug: string;
  name: string;
  country: string;
  mainCategories: MainCatalogueCategory[];
  categoryLabel: string;
  logo: string | null;
  tagline: string;
  description: string;
  accentBg: string;
  accentTint: string;
}

export interface CatalogueProduct {
  id: string;
  slug: string;
  legacySlugs?: string[];
  brandId: string;
  brandSlug: string;
  brandName: string;
  name: string;
  category: MainCatalogueCategory;
  subcategory: string;
  country: string;
  flavour?: string;
  image: string | null;
  imageSource?: string;
  description: string;
  available: boolean;
}

export interface EnquiryCartItem {
  productId: string;
  productName: string;
  brandName: string;
  brandSlug: string;
  category: MainCatalogueCategory;
  subcategory: string;
  quantity: number;
}

export const MAIN_CATALOGUE_CATEGORIES: readonly MainCatalogueCategory[] = [
  'Confectionery & Chocolates',
  'Biscuits & Crackers',
  'Beverages',
  'Jellies & Desserts',
  'Savoury Snacks',
] as const;

export const CATALOGUE_BRANDS: CatalogueBrand[] = [
  {
    id: 'chiko',
    slug: 'chiko',
    name: 'Chiko',
    country: 'Poland',
    mainCategories: ['Confectionery & Chocolates'],
    categoryLabel: 'Confectionery & Chocolates',
    logo: '/assets/aistudio/image_eb966933.webp',
    tagline: 'Cream fudge crafted to a traditional Polish recipe.',
    description:
      'Rich, melt-in-the-mouth cream fudge made in Poland and packed in co-marked Milami / Chiko clear-window pouches.',
    accentBg: '#3D210B',
    accentTint: '#F6EBD8',
  },
  {
    id: 'roshen',
    slug: 'roshen',
    name: 'Roshen',
    country: 'Ukraine',
    mainCategories: ['Confectionery & Chocolates'],
    categoryLabel: 'Confectionery & Chocolates',
    logo: '/assets/brands/roshen.webp',
    tagline: 'Chocolates, cream-filled toffees, candies and rolled wafers.',
    description:
      'International European confectionery range spanning aerated bubble chocolates, Milky Splash and Minky Binky toffees, Candy Nut, and Konafetto wafer lines.',
    accentBg: '#36170E',
    accentTint: '#F4EAE6',
  },
  {
    id: 'julies',
    slug: 'julies',
    name: "Julie's",
    country: 'Malaysia',
    mainCategories: ['Biscuits & Crackers'],
    categoryLabel: 'Biscuits & Crackers',
    logo: '/assets/brands/julies.webp',
    tagline: 'Baked puff sandwiches, butter crackers and oat biscuits.',
    description:
      "Malaysian biscuit craftsmanship featuring the Le-Mond puff sandwich line, Peanut Butter Sandwiches, classic Crackers, and Oat 25 biscuits.",
    accentBg: '#6B4907',
    accentTint: '#F7EFE0',
  },
  {
    id: 'nabil',
    slug: 'nabil',
    name: 'Nabil',
    country: 'Oman',
    mainCategories: ['Biscuits & Crackers'],
    categoryLabel: 'Biscuits & Cookies',
    logo: '/assets/brands/nabil.webp',
    tagline: 'Digestives, nut biscuits and Relish oat cookies.',
    description:
      'Bakery biscuits from Oman covering Digestive ranges, Nutgestive Almond & Cashew varieties, and Relish Oat Cookies in five flavours.',
    accentBg: '#4A2B18',
    accentTint: '#F4ECE4',
  },
  {
    id: 'captain-dolphin',
    slug: 'captain-dolphin',
    name: 'Captain Dolphin',
    country: 'Malaysia',
    mainCategories: ['Jellies & Desserts'],
    categoryLabel: 'Jellies & Desserts',
    logo: '/assets/brands/captain-dolphin.webp',
    tagline: 'Nata de coco jellies, puddings, konjac jelly, crystal bubble and magic balls.',
    description:
      'Comprehensive Malaysian fruit dessert and topping collection spanning nata de coco cup jellies, fruit-shaped puddings, konjac jelly cups & pouches, Crystal Bubble, Magic Balls, and Yogo Snapz yogurt jellies.',
    accentBg: '#123640',
    accentTint: '#E6F1F3',
  },
  {
    id: 'koko-kraft',
    slug: 'koko-kraft',
    name: 'Koko Kraft',
    country: 'Dubai (UAE)',
    mainCategories: ['Confectionery & Chocolates'],
    categoryLabel: 'Chocolates & Premium Confectionery',
    logo: '/assets/brands/koko-kraft.webp',
    tagline: 'Kunafa chocolate dunes, artisan bars, royal treats and chocolaty dates.',
    description:
      'Dubai-crafted luxury confectionery featuring Arabian Kunafa Choco Dunes, gourmet flavoured bars, nutty Royal Treats, and chocolate-enrobed dates.',
    accentBg: '#2F1510',
    accentTint: '#F2E9E5',
  },
  {
    id: 'bika',
    slug: 'bika',
    name: 'Bika',
    country: 'Malaysia',
    mainCategories: ['Savoury Snacks'],
    categoryLabel: 'Savoury Snacks',
    logo: '/assets/aistudio/image_05058d34.webp',
    tagline: "Mix 'N' Shake canisters and Fika cheese corn snacks.",
    description:
      "Malaysian extruded savoury snacks featuring interactive Mix 'N' Shake seasoned canisters and Fika cheese corn balls.",
    accentBg: '#5A3409',
    accentTint: '#F6EFE2',
  },
  {
    id: 'coco-royal',
    slug: 'coco-royal',
    name: 'Coco Royal',
    country: 'Thailand',
    mainCategories: ['Beverages'],
    categoryLabel: 'Beverages',
    logo: '/assets/brands/coco-royal.webp',
    tagline: 'Basil seed drinks, coconut milk drinks with nata de coco and water pulp.',
    description:
      'Thai tropical refreshment portfolio featuring fruit-infused Basil Seed Drinks in glass bottles, creamy Coconut Milk Drinks with Nata de Coco, and Water Pulp.',
    accentBg: '#163529',
    accentTint: '#E7F1EC',
  },
  {
    id: 'milami',
    slug: 'milami',
    name: 'Milami',
    country: 'Thailand',
    mainCategories: ['Beverages'],
    categoryLabel: 'Beverages',
    logo: '/assets/brands/milami.webp',
    tagline: 'Juicy Crush tropical fruit drinks.',
    description:
      'Thai tropical Juicy Crush beverage range in six refreshing fruit flavours tailored for chilled retail counters and hospitality buyers.',
    accentBg: '#561636',
    accentTint: '#F5EAF0',
  },
  {
    id: 'alicafe',
    slug: 'alicafe',
    name: 'Alicafé',
    country: 'International',
    mainCategories: ['Beverages'],
    categoryLabel: 'Beverages, Coffee & Tea',
    logo: '/assets/aistudio/ALICAFE_logo_c102ded2.webp',
    tagline: 'Signature Alicafé premix coffee and Alitéa instant tea collection.',
    description:
      'Alicafé coffee and Alitéa instant tea premix collection available for retail, wholesale and HORECA supply across India through Ratan Impex Pvt. Ltd.',
    accentBg: '#1C1410',
    accentTint: '#F3EEEA',
  },
  {
    id: 'momelto',
    slug: 'momelto',
    name: 'Momelto',
    country: 'International',
    mainCategories: ['Confectionery & Chocolates'],
    categoryLabel: 'International FMCG',
    logo: '/assets/aistudio/image_11e5cb32.webp',
    tagline: 'Curated international FMCG collection available on request.',
    description:
      'Momelto range supplied across India by Ratan Impex Pvt. Ltd. Product assortment and pack specifications available on trade enquiry.',
    accentBg: '#3A2810',
    accentTint: '#F7F1E3',
  },
];

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

interface RawSkuSeed {
  brandSlug: string;
  subcategory: string;
  name: string;
  flavour?: string;
  image?: string | null;
  customSlug?: string;
  legacySlugs?: string[];
  description?: string;
}

const RAW_CATALOGUE_SEEDS: RawSkuSeed[] = [
  // 1. Chiko (Poland) — 1 SKU
  {
    brandSlug: 'chiko',
    subcategory: 'Cream Fudge',
    name: 'Cream Fudge',
    flavour: 'Dairy Cream Fudge',
    image: '/assets/hero/milami_cream_fudge.webp',
    customSlug: 'cream-fudge',
    description:
      'Soft, slow-cooked dairy cream fudge squares wrapped individually inside a clear-window stand-up pouch marked Made in Poland.',
  },

  // 2. Roshen (Ukraine) — 24 SKUs (Candies & Toffees: 10, Chocolate Bars: 6, Wafers & Wafer Products: 8)
  ...[
    { name: 'Milky Splash', flavour: 'Creamy Milk', desc: 'Soft caramel toffees with a smooth, creamy milk filling inside every twist-wrapped piece.' },
    { name: 'Minky Binky', flavour: 'Fruit Jelly Assorted', desc: 'Chewy milk toffee sweets with a bright fruit jelly centre inside.' },
    { name: 'Candy Nut', flavour: 'Caramel & Roasted Peanuts', desc: 'Soft caramel loaded with crunchy roasted peanuts and finished with a chocolate glaze.' },
    { name: 'Toffelini', flavour: 'Caramel Cream', desc: 'Smooth caramel toffee candies from Roshen for everyday candy counters and gifting assortments.' },
    { name: 'Yogurtini', flavour: 'Fruit Yogurt', desc: 'Refreshing fruit and yogurt flavoured hard candies.' },
    { name: 'Crazy Bee Fruity', flavour: 'Assorted Fruit Juice', desc: 'Soft gummy jelly candies with liquid fruit juice centres.' },
    { name: 'Juice Mix', flavour: 'Assorted Fruit', desc: 'Bright assorted fruit hard candies suited for jars and impulse checkouts.' },
    { name: 'Bim Bom', flavour: 'Fruit Filled Caramel', desc: 'Translucent hard candies filled with tropical fruit jam.' },
    { name: 'LolliPops Fruit Assorted', flavour: 'Assorted Fruit', desc: 'Colourful fruit-flavoured lollipops for retail and checkout stands.' },
    { name: 'Fizzy Boom', flavour: 'Cola, Lime & Orange', desc: 'Playful fizzy powder-filled hard candies.' },
  ].map((item) => ({
    brandSlug: 'roshen',
    subcategory: 'Candies & Toffees',
    name: item.name,
    flavour: item.flavour,
    description: item.desc,
  })),
  ...[
    { name: 'Aerated Bubble Milk Chocolate', flavour: 'Milk Chocolate', desc: 'Light, melt-in-the-mouth aerated milk chocolate bar.' },
    { name: 'Aerated Bubble White Chocolate', flavour: 'White Chocolate', desc: 'Velvety aerated white chocolate bar with delicate micro-bubbles.' },
    { name: 'Aerated Bubble Dark Chocolate', flavour: 'Dark Chocolate', desc: 'Balanced bittersweet aerated dark chocolate bar.' },
    { name: 'Aerated Bubble Caramel Chocolate', flavour: 'Caramelised White Chocolate', desc: 'Golden caramelised aerated chocolate bar with rich toffee notes.' },
    { name: 'Special Dark Chocolate Brut 56%', flavour: 'Dark Cocoa 56%', desc: 'Smooth continental dark chocolate crafted with 56% cocoa solids.' },
    { name: 'Special Dark Chocolate Brut 80%', flavour: 'Intense Dark Cocoa 80%', desc: 'Deep, intense 80% cocoa dark chocolate bar for discerning chocolate buyers.' },
  ].map((item) => ({
    brandSlug: 'roshen',
    subcategory: 'Chocolate Bars',
    name: item.name,
    flavour: item.flavour,
    description: item.desc,
  })),
  ...[
    { name: 'Konafetto Milk', flavour: 'Milk Cream', desc: 'Crisp rolled wafer tubes filled with delicate milk cream.' },
    { name: 'Konafetto Choco', flavour: 'Chocolate Cream', desc: 'Crispy wafer tubes filled with rich cocoa cream and chocolate finish.' },
    { name: 'Konafetto Hazelnut', flavour: 'Hazelnut Cream', desc: 'Delicate wafer rolls paired with roasted hazelnut praline cream.' },
    { name: 'Konafetto Coconut', flavour: 'Coconut Cream', desc: 'Tropical coconut cream folded inside light rolled wafers.' },
    { name: 'Johnny Krocker Milk Wafer', flavour: 'Milk Chocolate Glaze', desc: 'Layered crisp wafers filled with milk cream and finished in smooth chocolate glaze.' },
    { name: 'Johnny Krocker Choco Wafer', flavour: 'Cocoa Glaze', desc: 'Chocolate-glazed crispy wafer bars for snack aisles and lunchboxes.' },
    { name: 'Wafer Sandwich Crunch Milk', flavour: 'Milk Cream', desc: 'Crunchy multi-layer wafer sandwiches with creamy milk filling.' },
    { name: 'Wafer Sandwich Crunch Hazelnut', flavour: 'Hazelnut Cream', desc: 'Layered crispy wafer biscuits filled with nut-rich hazelnut cream.' },
  ].map((item) => ({
    brandSlug: 'roshen',
    subcategory: 'Wafers & Wafer Products',
    name: item.name,
    flavour: item.flavour,
    legacySlugs: item.name === 'Konafetto Milk' ? ['konafetto-wafers'] : undefined,
    description: item.desc,
  })),

  // 3. Julie's (Malaysia) — 16 SKUs (Sandwich Biscuits: 8, Crackers: 4, Oat Biscuits: 3, Cookies & Other Biscuits: 1)
  {
    brandSlug: 'julies',
    subcategory: 'Sandwich Biscuits',
    name: 'Le-Mond Cheddar Cheese Puff Sandwich',
    flavour: 'Cheddar Cheese',
    image: '/assets/hero/julies_lemond_cheddar.webp',
    customSlug: 'le-mond-cheddar-cheese-puff-sandwich',
    description:
      'Light, flaky golden puff biscuits layered with a rich, savoury cheddar cheese cream filling.',
  },
  {
    brandSlug: 'julies',
    subcategory: 'Sandwich Biscuits',
    name: 'Le-Mond Lemon Puff Sandwich',
    flavour: 'Lemon',
    customSlug: 'le-mond-lemon-puff-sandwich',
    description:
      'Crisp golden puff biscuits sandwiching a bright, tangy lemon-flavoured cream.',
  },
  {
    brandSlug: 'julies',
    subcategory: 'Sandwich Biscuits',
    name: 'Le-Mond Chocolate Hazelnut Puff Sandwich',
    flavour: 'Chocolate Hazelnut',
    description:
      'Airy puff crackers paired with a smooth chocolate-hazelnut cream centre.',
  },
  {
    brandSlug: 'julies',
    subcategory: 'Sandwich Biscuits',
    name: 'Peanut Butter Sandwich',
    flavour: 'Peanut Butter',
    description:
      "Julie's signature savoury-sweet golden biscuits generously layered with smooth roasted peanut butter cream.",
  },
  {
    brandSlug: 'julies',
    subcategory: 'Sandwich Biscuits',
    name: 'Cheese Sandwich',
    flavour: 'Cheese',
    description: 'Classic crisp round biscuits filled with rich savoury cheese cream.',
  },
  {
    brandSlug: 'julies',
    subcategory: 'Sandwich Biscuits',
    name: 'Lemon Sandwich',
    flavour: 'Lemon',
    description: 'Traditional baked biscuits with a zesty, refreshing lemon cream centre.',
  },
  {
    brandSlug: 'julies',
    subcategory: 'Sandwich Biscuits',
    name: 'Banana Sandwich',
    flavour: 'Banana',
    description: 'Light golden biscuits layered with fragrant tropical banana cream.',
  },
  {
    brandSlug: 'julies',
    subcategory: 'Sandwich Biscuits',
    name: 'Finger Lemon Sandwich',
    flavour: 'Lemon',
    description: 'Crisp finger-shaped biscuits filled with bright lemon cream.',
  },
  ...[
    { name: 'Butter Crackers', flavour: 'Butter', slug: 'butter-crackers', desc: 'Crisp, oven-baked butter crackers made to go alongside daily tea or coffee.' },
    { name: 'Wheat Crackers', flavour: 'Whole Wheat', desc: 'Wholesome, lightly salted crispy wheat crackers for everyday snacking.' },
    { name: 'Sugar Crackers', flavour: 'Lightly Sweetened', desc: 'Classic flaky crackers dusted gently with fine sugar crystals.' },
    { name: 'Golden Crackers', flavour: 'Savory Golden Baked', desc: 'Thin, crisp oven-baked savoury crackers suited for cheeses and spreads.' },
  ].map((item) => ({
    brandSlug: 'julies',
    subcategory: 'Crackers',
    name: item.name,
    flavour: item.flavour,
    customSlug: item.slug,
    description: item.desc,
  })),
  ...[
    { name: 'Oat 25 Ten Grains', flavour: 'Ten Grains & Rolled Oats', desc: 'Wholesome oat biscuits baked with Australian rolled oats and multigrain goodness.' },
    { name: 'Oat 25 Strawberry', flavour: 'Strawberry & Oats', desc: 'Crunchy oat biscuits studded with real strawberry pieces.' },
    { name: 'Oat 25 Chocolate Hazelnut', flavour: 'Chocolate Hazelnut & Oats', desc: 'Nutty chocolate hazelnut chips folded into toasted oat cookies.' },
  ].map((item) => ({
    brandSlug: 'julies',
    subcategory: 'Oat Biscuits',
    name: item.name,
    flavour: item.flavour,
    description: item.desc,
  })),
  ...[
    { name: 'Osborne Crackers', flavour: 'Lightly Salted Biscuit', desc: 'Traditional crisp rectangular tea crackers suited for retail and hospitality counters.' },
  ].map((item) => ({
    brandSlug: 'julies',
    subcategory: 'Cookies & Other Biscuits',
    name: item.name,
    flavour: item.flavour,
    description: item.desc,
  })),

  // 4. Nabil (Oman) — 9 SKUs (Digestive Biscuits: 2, Nut Biscuits: 2, Relish Oat Cookies: 5)
  {
    brandSlug: 'nabil',
    subcategory: 'Digestive Biscuits',
    name: 'Digestive Original Biscuits',
    flavour: 'Whole Wheat Original',
    description: 'Traditional Omani whole-wheat digestive tea biscuits baked for crisp texture.',
  },
  {
    brandSlug: 'nabil',
    subcategory: 'Digestive Biscuits',
    name: 'Digestive Sugar-Free Biscuits',
    flavour: 'Sugar-Free Whole Wheat',
    description: 'Sugar-free whole-wheat digestive biscuits crafted for lighter daily snacking.',
  },
  {
    brandSlug: 'nabil',
    subcategory: 'Nut Biscuits',
    name: 'Nutgestive Almond & Cashew Biscuits',
    flavour: 'Almond & Cashew',
    description: 'Nut-enriched digestive biscuits baked with roasted almonds and cashews.',
  },
  {
    brandSlug: 'nabil',
    subcategory: 'Nut Biscuits',
    name: 'Nutgestive Sugar-Free Almond & Cashew Biscuits',
    flavour: 'Sugar-Free Almond & Cashew',
    description: 'Sugar-free Nutgestive biscuits blending whole wheat with crunchy almonds and cashews.',
  },
  ...[
    'Butter & Oats',
    'Coffee & Oats',
    'Chocolate Chips & Oats',
    'Coconut & Oats',
    'Ginger & Oats',
  ].map((flavour) => ({
    brandSlug: 'nabil',
    subcategory: 'Relish Oat Cookies',
    name: `Relish Oat Cookies — ${flavour}`,
    flavour,
    description: `Crunchy Omani bakery cookies crafted with hearty oats and ${flavour.toLowerCase()}.`,
  })),

  // 5. Captain Dolphin (Malaysia) — 36 SKUs
  {
    brandSlug: 'captain-dolphin',
    subcategory: 'Nata de Coco Jelly',
    name: 'Assorted Jelly with Nata de Coco',
    flavour: 'Assorted Fruit',
    image: '/assets/aistudio/ezgif-frame-149_7bdaa5b1.webp',
    customSlug: 'assorted-jelly-with-nata-de-coco',
    description:
      'Bite-sized assorted fruit jellies with chewy nata de coco cubes for snack aisles and checkout displays.',
  },
  ...['Mango', 'Lychee', 'Strawberry'].map((flavour) => ({
    brandSlug: 'captain-dolphin',
    subcategory: 'Nata de Coco Jelly',
    name: `${flavour} Jelly with Nata de Coco`,
    flavour,
    description: `Refreshing ${flavour.toLowerCase()} fruit jelly cup dotted with tender nata de coco pieces.`,
  })),
  {
    brandSlug: 'captain-dolphin',
    subcategory: 'Puddings & Desserts',
    name: 'Assorted Fruit Shape Pudding with Nata de Coco',
    flavour: 'Assorted Fruit',
    image: '/assets/hero/captain_dolphin_pudding.webp',
    customSlug: 'assorted-fruit-shape-pudding-nata-de-coco',
    description:
      'Fruit-shaped jelly pudding cups dotted with chewy nata de coco pieces in assorted flavours.',
  },
  {
    brandSlug: 'captain-dolphin',
    subcategory: 'Puddings & Desserts',
    name: 'Mango Pudding with Nata de Coco',
    flavour: 'Mango',
    description: 'Smooth mango-flavoured dessert pudding blended with tender nata de coco.',
  },
  {
    brandSlug: 'captain-dolphin',
    subcategory: 'Puddings & Desserts',
    name: 'Coconut Pudding with Nata de Coco',
    flavour: 'Coconut',
    description: 'Creamy coconut dessert pudding cup with chewy nata de coco cubes.',
  },
  ...['Grape', 'Lychee', 'Mango', 'Peach', 'Apple', 'Strawberry', 'Assorted Fruit'].map((flavour) => ({
    brandSlug: 'captain-dolphin',
    subcategory: 'Konjac Jelly Cups',
    name: `Konjac Jelly Cup — ${flavour}`,
    flavour,
    description: `Bouncy, refreshing ${flavour.toLowerCase()} konjac jelly packaged in ready-to-serve cups.`,
  })),
  ...['Grape', 'Lychee', 'Mango', 'Peach'].map((flavour) => ({
    brandSlug: 'captain-dolphin',
    subcategory: 'Konjac Jelly Pouches',
    name: `Konjac Jelly Drink Pouch — ${flavour}`,
    flavour,
    legacySlugs: flavour === 'Grape' ? ['konjac-jelly-grape'] : undefined,
    description: `Juicy, squeezable ${flavour.toLowerCase()} konjac jelly drink in convenient grab-and-go pouches.`,
  })),
  ...['Original', 'Brown Sugar', 'Lychee', 'Mango'].map((flavour) => ({
    brandSlug: 'captain-dolphin',
    subcategory: 'Crystal Bubble',
    name: `Crystal Bubble — ${flavour}`,
    flavour,
    description: `Translucent, chewy ${flavour.toLowerCase()} crystal boba pearls ready for iced beverages, teas and desserts.`,
  })),
  ...['Strawberry', 'Lychee', 'Apple', 'Grape'].map((flavour) => ({
    brandSlug: 'captain-dolphin',
    subcategory: 'Magic Balls',
    name: `Magic Balls Juicy Splash — ${flavour}`,
    flavour,
    description: `Popping ${flavour.toLowerCase()} juicy splash spheres designed for desserts, yogurts and cold drinks.`,
  })),
  ...['Assorted', 'Lychee', 'Mango', 'Melon'].map((flavour) => ({
    brandSlug: 'captain-dolphin',
    subcategory: 'Nata de Coco',
    name: `Nata de Coco Cup — ${flavour}`,
    flavour,
    description: `Traditional chewy ${flavour.toLowerCase()} nata de coco cups ready for chillers and impulse shelves.`,
  })),
  ...['Original', 'Strawberry', 'Mango', 'Peach', 'Blueberry', 'Assorted'].map((flavour) => ({
    brandSlug: 'captain-dolphin',
    subcategory: 'Yogurt Jelly',
    name: `Yogo Snapz Yogurt Jelly — ${flavour}`,
    flavour,
    description: `Smooth, tangy ${flavour.toLowerCase()} yogurt-flavoured jelly cups for family snack aisles.`,
  })),

  // 6. Koko Kraft (Dubai) — 15 SKUs (Choco Dunes: 3, Chocolate Bars: 4, Luxury Royal Treats: 3, Chocolaty Dates: 5)
  {
    brandSlug: 'koko-kraft',
    subcategory: 'Choco Dunes',
    name: 'Choco Dunes Arabian Kunafa Chocolate',
    flavour: 'Arabian Kunafa & Pistachio',
    description: 'Dubai-style crispy toasted kunafa pastry folded into creamy pistachio milk chocolate.',
  },
  {
    brandSlug: 'koko-kraft',
    subcategory: 'Choco Dunes',
    name: 'Choco Dunes Pistachio Kunafa Milk Chocolate',
    flavour: 'Pistachio Kunafa Milk',
    description: 'Signature Choco Dunes chocolate bar pairing roasted pistachio praline and golden kunafa.',
  },
  {
    brandSlug: 'koko-kraft',
    subcategory: 'Choco Dunes',
    name: 'Choco Dunes White Kunafa Chocolate',
    flavour: 'White Chocolate & Kunafa',
    description: 'Velvety white chocolate layered with crunchy caramelised kunafa strands.',
  },
  {
    brandSlug: 'koko-kraft',
    subcategory: 'Chocolate Bars',
    name: 'Nutty Crunch Chocolate Bar',
    flavour: 'Milk Chocolate & Roasted Nuts',
    description: 'Smooth chocolate bar packed with crunchy roasted nuts.',
  },
  {
    brandSlug: 'koko-kraft',
    subcategory: 'Chocolate Bars',
    name: 'Creamy Kulfi Chocolate Bar',
    flavour: 'Saffron Cardamom Kulfi',
    description: 'Gourmet white and milk chocolate inspired by traditional creamy Indian kulfi notes.',
  },
  {
    brandSlug: 'koko-kraft',
    subcategory: 'Chocolate Bars',
    name: 'Coconut Milk Chocolate Bar',
    flavour: 'Toasted Coconut & Milk Chocolate',
    description: 'Rich milk chocolate filled with fragrant shredded coconut.',
  },
  {
    brandSlug: 'koko-kraft',
    subcategory: 'Chocolate Bars',
    name: 'Dark Coated Orange Chocolate Bar',
    flavour: 'Dark Chocolate & Orange',
    description: 'Bittersweet dark chocolate paired with zesty candied orange aroma.',
  },
  {
    brandSlug: 'koko-kraft',
    subcategory: 'Luxury Royal Treats',
    name: 'Luxury Pistachio Royal Treat',
    flavour: 'Pistachio Wafer & Nut Glaze',
    description: 'Crisp wafer roll filled with pistachio cream and coated in roasted pistachio pieces.',
  },
  {
    brandSlug: 'koko-kraft',
    subcategory: 'Luxury Royal Treats',
    name: 'Luxury Almond Royal Treat',
    flavour: 'Almond Cream & Roasted Almonds',
    description: 'Crispy wafer roll enrobed in smooth milk chocolate and crushed roasted almonds.',
  },
  {
    brandSlug: 'koko-kraft',
    subcategory: 'Luxury Royal Treats',
    name: 'Luxury Biskoto Royal Treat',
    flavour: 'Caramelised Biscuit Cream',
    description: 'Golden wafer roll filled with spiced caramelised biscuit spread.',
  },
  ...[
    { name: 'Chocolaty Dates — Milk Chocolate', flavour: 'Milk Chocolate', desc: 'Plump Arabian dates dipped in velvety milk chocolate.' },
    { name: 'Chocolaty Dates — Dark Chocolate', flavour: 'Dark Chocolate', desc: 'Selected pitted dates coated in smooth dark chocolate.' },
    { name: 'Chocolaty Dates — Pistachio', flavour: 'Pistachio & Chocolate', desc: 'Stuffed Arabian dates paired with pistachio and chocolate coating.' },
    { name: 'Chocolaty Dates — Orange Peel', flavour: 'Candied Orange Peel & Chocolate', desc: 'Chocolate-enrobed dates accented with bright candied orange peel.' },
    { name: 'Chocolaty Dates — Tahina & Coconut', flavour: 'Tahina & Toasted Coconut', desc: 'Middle Eastern dates layered with sesame tahina and coconut coating.' },
  ].map((item) => ({
    brandSlug: 'koko-kraft',
    subcategory: 'Chocolaty Dates',
    name: item.name,
    flavour: item.flavour,
    description: item.desc,
  })),

  // 7. Bika (Malaysia) — 5 SKUs (Mix 'N' Shake: 3, Fika Cheese Snacks: 2)
  {
    brandSlug: 'bika',
    subcategory: "Mix 'N' Shake",
    name: "Mix 'N' Shake Cheesy Cheese Rings",
    flavour: 'Cheesy Cheese',
    description: "Crispy corn rings in an interactive canister with a separate cheese seasoning sachet to mix and shake.",
  },
  {
    brandSlug: 'bika',
    subcategory: "Mix 'N' Shake",
    name: "Mix 'N' Shake Cheesy Cheese Balls",
    flavour: 'Cheesy Cheese',
    description: "Light, crunchy corn puffs paired with a shake-on cheddar cheese seasoning pack.",
  },
  {
    brandSlug: 'bika',
    subcategory: "Mix 'N' Shake",
    name: "Mix 'N' Shake Mexican Saucy BBQ",
    flavour: 'Mexican Saucy BBQ',
    description: "Smoky, tangy BBQ seasoned corn snacks in a resealable Mix 'N' Shake canister.",
  },
  {
    brandSlug: 'bika',
    subcategory: 'Fika Cheese Snacks',
    name: 'Fika Cheese Flavoured Corn Balls',
    flavour: 'Rich Cheddar Cheese',
    description: 'Golden baked corn balls coated generously in savoury cheese powder.',
  },
  {
    brandSlug: 'bika',
    subcategory: 'Fika Cheese Snacks',
    name: 'Fika Sizzling Hot & Spicy Corn Snacks',
    flavour: 'Hot & Spicy',
    description: 'Crispy Malaysian corn snacks seasoned with a bold sizzling spice blend.',
  },

  // 8. Coco Royal (Thailand) — 25 SKUs (Basil Seed Drinks: 14, Coconut Milk Drinks with Nata de Coco: 10, Other: 1)
  {
    brandSlug: 'coco-royal',
    subcategory: 'Basil Seed Drinks',
    name: 'Red Grape Basil Seed Drink',
    flavour: 'Red Grape',
    image: '/assets/hero/coco_royal_red_grape.webp',
    customSlug: 'red-grape-basil-seed-drink',
    description:
      'Lightly sweet red grape beverage filled with plump, hydrated basil seeds in a clear glass bottle.',
  },
  ...['Lychee', 'Pineapple', 'Apple', 'Kiwi', 'Mango', 'Strawberry', 'Pomegranate', 'Watermelon', 'Blueberry', 'Orange', 'Mix Fruit', 'White Grape', 'Cocktail'].map((flavour) => ({
    brandSlug: 'coco-royal',
    subcategory: 'Basil Seed Drinks',
    name: `${flavour} Basil Seed Drink`,
    flavour,
    customSlug:
      flavour === 'Lychee'
        ? 'lychee-basil-seed-drink'
        : flavour === 'Pineapple'
          ? 'pineapple-basil-seed-drink'
          : undefined,
    description: `Refreshing Thai ${flavour.toLowerCase()} drink blended with hydrated basil seeds for chillers and cafés.`,
  })),
  ...[
    'Original',
    'Strawberry',
    'Mango',
    'Banana',
    'Papaya',
    'Melon',
    'Pineapple',
    'Chocolate',
    'Mix Fruit',
    'Royal Coconut',
  ].map((flavour) => ({
    brandSlug: 'coco-royal',
    subcategory: 'Coconut Milk Drinks with Nata de Coco',
    name: `Coconut Milk Drink with Nata de Coco — ${flavour}`,
    flavour,
    legacySlugs: flavour === 'Original' ? ['coconut-milk-drink-nata-de-coco'] : undefined,
    description: `Smooth, creamy Thai coconut milk beverage (${flavour}) paired with tender nata de coco cubes.`,
  })),
  {
    brandSlug: 'coco-royal',
    subcategory: 'Other',
    name: 'Water Pulp',
    flavour: 'Natural Coconut Water & Pulp',
    description: 'Refreshing Thai coconut water with natural tender coconut pulp.',
  },

  // 9. Milami (Thailand) — 6 SKUs (Juicy Crush: 6)
  ...['Strawberry', 'Grape', 'Orange', 'Melon', 'Mango', 'Lychee'].map((flavour) => ({
    brandSlug: 'milami',
    subcategory: 'Juicy Crush',
    name: `Juicy Crush — ${flavour}`,
    flavour,
    customSlug: `juicy-crush-${flavour.toLowerCase()}`,
    description: `Chilled tropical ${flavour.toLowerCase()} fruit drink suited for supermarket chillers, cafés and wholesale distribution.`,
  })),

  // 10. Alicafé & Alitéa — 15 SKUs
  {
    brandSlug: 'alicafe',
    subcategory: 'Instant Coffee 3 in 1',
    name: 'Alicafe Creamy White Coffee',
    flavour: '30gm × 10 sticks × 24 packs × 1 ctn',
    customSlug: 'alicafe-creamy-white-coffee',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_2.50.33_PM_edc29ea7.webp',
    description:
      'Alicafé Creamy White Coffee Instant Coffee 3 in 1 — 30gm × 10 sticks × 24 packs × 1 ctn (300g net weight per pack). Smooth, rich creamy white coffee sachet pack supplied for retail, wholesale and HORECA counters across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Instant Coffee 5 in 1',
    name: 'Alicafe With Ginseng Instant',
    flavour: '20gm × 20 sticks × 20 bags × 1 ctn',
    customSlug: 'alicafe-with-ginseng-instant',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_2.50.35_PM_5941f0e0.webp',
    description:
      'Alicafé 5 in 1 Instant Coffee with Essence of Ginseng — 20gm × 20 sticks × 20 bags × 1 ctn (400g net weight per bag). Aromatic instant coffee blend infused with ginseng essence supplied for retail, wholesale and HORECA counters across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Instant Coffee 3 in 1',
    name: 'Alicafe Classic French Roast Coffee Instant',
    flavour: '18.5gm × 20 sticks × 20 packs × 1 ctn',
    customSlug: 'alicafe-classic-french-roast-coffee-instant',
    image: '/assets/aistudio/image_92f0fe19.webp',
    description:
      'Alicafé Classic French Roast 3 in 1 Instant Coffee with microground coffee — 18.5gm × 20 sticks × 20 packs × 1 ctn (370g net weight per pack). Rich roasted coffee premix supplied for retail, wholesale and HORECA counters across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Instant Black Coffee',
    name: 'Alicafe Black Gold With Ginseng Instant',
    flavour: '2.5gm × 40 sticks × 20 bags × 1 ctn',
    customSlug: 'alicafe-black-gold-with-ginseng-instant',
    image: '/assets/aistudio/image_24ab4907.webp',
    description:
      'Alicafé Black Gold Premium Instant Black Coffee with Essence of Ginseng and Columbia Arabica — 2.5gm × 40 sticks × 20 bags × 1 ctn (100g net weight per bag). Supplied for retail, wholesale and HORECA counters across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Instant Coffee 3 in 1',
    name: 'Alicafe Classic Instant',
    flavour: '20gm × 20 sticks × 24 packs × 1 ctn',
    customSlug: 'alicafe-classic-instant',
    image: '/assets/aistudio/image_33e623be.webp',
    description:
      'Alicafé Classic Instant Coffee 3 in 1 — 20gm × 20 sticks × 24 packs × 1 ctn (400g net weight per pack). Smooth, creamy classic 3-in-1 coffee blend supplied for retail, wholesale and HORECA counters across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Cappuccino Instant Coffee',
    name: 'Alicafe French Roast Cappuccino Instant (Twin Pack)',
    flavour: '25gm × 20 sticks × 12 packs × 1 ctn',
    customSlug: 'alicafe-french-roast-cappuccino-instant-twin-pack',
    image: '/assets/aistudio/image_dddc9956.webp',
    description:
      'Alicafé French Roast Cappuccino Instant Coffee with creamer, sugar and choco granules (Twin Pack) — 25gm × 20 sticks × 12 packs × 1 ctn. Supplied for retail, wholesale and HORECA counters across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Indulgence 3 in 1',
    name: 'Alicafe Indulgence Hazelnut Instant',
    flavour: '18gm × 20 sticks × 24 packs × 1 ctn',
    customSlug: 'alicafe-indulgence-hazelnut-instant',
    image: '/assets/aistudio/image_61d01905.webp',
    description:
      'Alicafé Indulgence Hazelnut 3 in 1 Instant Coffee with microground coffee — 18gm × 20 sticks × 24 packs × 1 ctn (360g net weight per pack). Nutty hazelnut roast blend supplied across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Indulgence 3 in 1',
    name: 'Alicafe Indulgence Originale Instant',
    flavour: '18gm × 20 sticks × 24 packs × 1 ctn',
    customSlug: 'alicafe-indulgence-originale-instant',
    image: '/assets/aistudio/image_7b2b789e.webp',
    description:
      'Alicafé Indulgence Originale 3 in 1 Instant Coffee with microground coffee — 18gm × 20 sticks × 24 packs × 1 ctn (360g net weight per pack). Balanced signature blend supplied across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Indulgence 3 in 1',
    name: 'Alicafe Indulgence Salted Caramel Instant',
    flavour: '18gm × 20 sticks × 24 packs × 1 ctn',
    customSlug: 'alicafe-indulgence-salted-caramel-instant',
    image: '/assets/aistudio/image_b1371674.webp',
    description:
      'Alicafé Indulgence Salted Caramel 3 in 1 Instant Coffee with microground coffee — 18gm × 20 sticks × 24 packs × 1 ctn (360g net weight per pack). Rich salted caramel coffee premix supplied across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Instant Coffee 3 in 1',
    name: 'Alicafe Italian Roast 3 In 1 Instant Coffee',
    flavour: '16.5gm × 30 sticks × 16 packs × 1 ctn',
    customSlug: 'alicafe-italian-roast-3-in-1-instant-coffee',
    image: '/assets/aistudio/image_adbad241.webp',
    description:
      'Alicafé Italian Roast 3 in 1 Instant Coffee with microground coffee — 16.5gm × 30 sticks × 16 packs × 1 ctn (495g net weight per pack). Smooth Italian roast premix supplied for retail, wholesale and HORECA counters across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Instant Coffee 3 in 1',
    name: 'Alicafe Signature French Roast Instant',
    flavour: '22gm × 30 sticks × 12 bags × 1 ctn',
    customSlug: 'alicafe-signature-french-roast-instant',
    image: '/assets/aistudio/image_f5470912.webp',
    description:
      'Alicafé Signature French Roast 3 in 1 Instant Coffee with microground coffee — 22gm × 30 sticks × 12 bags × 1 ctn (660g net weight per bag). Rich French roast coffee blend supplied across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Alitéa Instant Tea 3 in 1',
    name: 'AliTEA Signature Ginger Tea XTRA VALUE Instant',
    flavour: '20gm × 20+5 sticks × 24 packs × 1 ctn',
    customSlug: 'alitea-signature-ginger-tea-xtra-value-instant',
    image: '/assets/aistudio/image_300f59f0.webp',
    description:
      'Alitéa Signature Ginger Tea 3 in 1 Instant Tea with Ginger, Creamer and Sugar (Xtra Value 20+5 Free sachets) — 20gm × 25 sticks × 24 packs × 1 ctn. Supplied across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Alitéa Instant Tea 3 in 1',
    name: 'AliTEA Signature Cardamom Instant',
    flavour: '23gm × 20 sticks × 30 packs × 1 ctn',
    customSlug: 'alitea-signature-cardamom-instant',
    image: '/assets/aistudio/image_f1ee2714.webp',
    description:
      'Alitéa Signature Cardamom Tea 3 in 1 Instant Tea with Cardamom, Creamer and Sugar — 23gm × 20 sticks × 30 packs × 1 ctn (460g net weight per pack). Supplied across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Alitéa Instant Tea 3 in 1',
    name: 'AliTEA Classic Instant (Free 5 Sticks)',
    flavour: '20gm × 25+5 sticks × 20 packs × 1 ctn',
    customSlug: 'alitea-classic-instant-free-5-sticks',
    image: '/assets/aistudio/image_85bd2b92.webp',
    description:
      'Alitéa Classic Karak Chai 3 in 1 Instant Tea with Creamer and Sugar (25+5 Free sachets) — 20gm × 30 sticks × 20 packs × 1 ctn. Supplied for retail, wholesale and HORECA counters across India.',
  },
  {
    brandSlug: 'alicafe',
    subcategory: 'Alitéa Instant Tea 5 in 1',
    name: 'AliTEA With Ginseng 5 In 1 Instant',
    flavour: '20gm × 18 sticks × 20 bags × 1 ctn',
    customSlug: 'alitea-with-ginseng-5-in-1-instant',
    image: '/assets/aistudio/image_c07ad9a4.webp',
    description:
      'Alitéa Latte 5 in 1 Instant Tea with Essence of Ginseng — 20gm × 18 sticks × 20 bags × 1 ctn (360g net weight per bag). Supplied across India.',
  },
];

const PDF_PRODUCT_IMAGES: Record<string, string> = {
  'chiko__cream-fudge': '/products/chiko/cream-fudge.webp',
  'roshen__milky-splash': '/products/roshen/milky-splash.webp',
  'roshen__minky-binky': '/products/roshen/minky-binky.webp',
  'roshen__candy-nut': '/products/roshen/candy-nut.webp',
  'roshen__toffelini': '/products/roshen/toffelini.webp',
  'roshen__yogurtini': '/products/roshen/yogurtini.webp',
  'roshen__crazy-bee-fruity': '/products/roshen/crazy-bee-fruity.webp',
  'roshen__juice-mix': '/products/roshen/juice-mix.webp',
  'roshen__bim-bom': '/products/roshen/bim-bom.webp',
  'roshen__lollipops-fruit-assorted': '/products/roshen/lollipops-fruit-assorted.webp',
  'roshen__fizzy-boom': '/products/roshen/fizzy-boom.webp',
  'roshen__aerated-bubble-milk-chocolate': '/products/roshen/aerated-bubble-milk-chocolate.webp',
  'roshen__aerated-bubble-white-chocolate': '/products/roshen/aerated-bubble-white-chocolate.webp',
  'roshen__aerated-bubble-dark-chocolate': '/products/roshen/aerated-bubble-dark-chocolate.webp',
  'roshen__aerated-bubble-caramel-chocolate': '/products/roshen/aerated-bubble-caramel-chocolate.webp',
  'roshen__special-dark-chocolate-brut-56': '/products/roshen/special-dark-chocolate-brut-56.webp',
  'roshen__special-dark-chocolate-brut-80': '/products/roshen/special-dark-chocolate-brut-80.webp',
  'roshen__konafetto-milk': '/products/roshen/konafetto-milk.webp',
  'roshen__konafetto-choco': '/products/roshen/konafetto-choco.webp',
  'roshen__konafetto-hazelnut': '/products/roshen/konafetto-hazelnut.webp',
  'roshen__konafetto-coconut': '/products/roshen/konafetto-coconut.webp',
  'roshen__johnny-krocker-milk-wafer': '/products/roshen/johnny-krocker-milk-wafer.webp',
  'roshen__johnny-krocker-choco-wafer': '/products/roshen/johnny-krocker-choco-wafer.webp',
  'roshen__wafer-sandwich-crunch-milk': '/products/roshen/wafer-sandwich-crunch-milk.webp',
  'roshen__wafer-sandwich-crunch-hazelnut': '/products/roshen/wafer-sandwich-crunch-hazelnut.webp',
  'julies__le-mond-cheddar-cheese-puff-sandwich': '/products/julies/le-mond-cheddar-cheese-puff-sandwich.webp',
  'julies__le-mond-lemon-puff-sandwich': '/products/julies/le-mond-lemon-puff-sandwich.webp',
  'julies__le-mond-chocolate-hazelnut-puff-sandwich': '/products/julies/le-mond-chocolate-hazelnut-puff-sandwich.webp',
  'julies__peanut-butter-sandwich': '/products/julies/peanut-butter-sandwich.webp',
  'julies__cheese-sandwich': '/products/julies/cheese-sandwich.webp',
  'julies__lemon-sandwich': '/products/julies/lemon-sandwich.webp',
  'julies__banana-sandwich': '/products/julies/banana-sandwich.webp',
  'julies__finger-lemon-sandwich': '/products/julies/finger-lemon-sandwich.webp',
  'julies__butter-crackers': '/products/julies/butter-crackers.webp',
  'julies__wheat-crackers': '/products/julies/wheat-crackers.webp',
  'julies__sugar-crackers': '/products/julies/sugar-crackers.webp',
  'julies__golden-crackers': '/products/julies/golden-crackers.webp',
  'julies__oat-25-ten-grains': '/products/julies/oat-25-ten-grains.webp',
  'julies__oat-25-strawberry': '/products/julies/oat-25-strawberry.webp',
  'julies__oat-25-chocolate-hazelnut': '/products/julies/oat-25-chocolate-hazelnut.webp',
  'julies__osborne-crackers': '/products/julies/osborne-crackers.webp',
  'nabil__digestive-original-biscuits': '/products/nahil/digestive-original-biscuits.webp',
  'nabil__digestive-sugar-free-biscuits': '/products/nahil/digestive-sugar-free-biscuits.webp',
  'nabil__nutgestive-almond-and-cashew-biscuits': '/products/nahil/nutgestive-almond-and-cashew-biscuits.webp',
  'nabil__nutgestive-sugar-free-almond-and-cashew-biscuits': '/products/nahil/nutgestive-sugar-free-almond-and-cashew-biscuits.webp',
  'nabil__relish-oat-cookies-butter-and-oats': '/products/nahil/relish-oat-cookies-butter-and-oats.webp',
  'nabil__relish-oat-cookies-coffee-and-oats': '/products/nahil/relish-oat-cookies-coffee-and-oats.webp',
  'nabil__relish-oat-cookies-chocolate-chips-and-oats': '/products/nahil/relish-oat-cookies-chocolate-chips-and-oats.webp',
  'nabil__relish-oat-cookies-coconut-and-oats': '/products/nahil/relish-oat-cookies-coconut-and-oats.webp',
  'nabil__relish-oat-cookies-ginger-and-oats': '/products/nahil/relish-oat-cookies-ginger-and-oats.webp',
  'captain-dolphin__assorted-jelly-with-nata-de-coco': '/products/captain-dolphin/assorted-jelly-with-nata-de-coco.webp',
  'captain-dolphin__mango-jelly-with-nata-de-coco': '/products/captain-dolphin/mango-jelly-with-nata-de-coco.webp',
  'captain-dolphin__lychee-jelly-with-nata-de-coco': '/products/captain-dolphin/lychee-jelly-with-nata-de-coco.webp',
  'captain-dolphin__assorted-fruit-shape-pudding-nata-de-coco': '/products/captain-dolphin/assorted-fruit-shape-pudding-nata-de-coco.webp',
  'captain-dolphin__konjac-jelly-cup-grape': '/products/captain-dolphin/konjac-jelly-cup-grape.webp',
  'captain-dolphin__konjac-jelly-cup-lychee': '/products/captain-dolphin/konjac-jelly-cup-lychee.webp',
  'captain-dolphin__konjac-jelly-cup-mango': '/products/captain-dolphin/konjac-jelly-cup-mango.webp',
  'captain-dolphin__konjac-jelly-cup-peach': '/products/captain-dolphin/konjac-jelly-cup-peach.webp',
  'captain-dolphin__konjac-jelly-drink-pouch-grape': '/products/captain-dolphin/konjac-jelly-drink-pouch-grape.webp',
  'captain-dolphin__konjac-jelly-drink-pouch-lychee': '/products/captain-dolphin/konjac-jelly-drink-pouch-lychee.webp',
  'captain-dolphin__konjac-jelly-drink-pouch-mango': '/products/captain-dolphin/konjac-jelly-drink-pouch-mango.webp',
  'captain-dolphin__konjac-jelly-drink-pouch-peach': '/products/captain-dolphin/konjac-jelly-drink-pouch-peach.webp',
  'captain-dolphin__crystal-bubble-lychee': '/products/captain-dolphin/crystal-bubble-lychee.webp',
  'captain-dolphin__magic-balls-juicy-splash-strawberry': '/products/captain-dolphin/magic-balls-juicy-splash-strawberry.webp',
  'captain-dolphin__magic-balls-juicy-splash-lychee': '/products/captain-dolphin/magic-balls-juicy-splash-lychee.webp',
  'captain-dolphin__magic-balls-juicy-splash-apple': '/products/captain-dolphin/magic-balls-juicy-splash-apple.webp',
  'captain-dolphin__magic-balls-juicy-splash-grape': '/products/captain-dolphin/magic-balls-juicy-splash-grape.webp',
  'captain-dolphin__yogo-snapz-yogurt-jelly-assorted': '/products/captain-dolphin/yogo-snapz-yogurt-jelly-assorted.webp',
  'koko-kraft__choco-dunes-arabian-kunafa-chocolate': '/products/koko-kraft/choco-dunes-arabian-kunafa-chocolate.webp',
  'koko-kraft__choco-dunes-pistachio-kunafa-milk-chocolate': '/products/koko-kraft/choco-dunes-pistachio-kunafa-milk-chocolate.webp',
  'koko-kraft__nutty-crunch-chocolate-bar': '/products/koko-kraft/nutty-crunch-chocolate-bar.webp',
  'koko-kraft__creamy-kulfi-chocolate-bar': '/products/koko-kraft/creamy-kulfi-chocolate-bar.webp',
  'koko-kraft__coconut-milk-chocolate-bar': '/products/koko-kraft/coconut-milk-chocolate-bar.webp',
  'koko-kraft__luxury-pistachio-royal-treat': '/products/koko-kraft/luxury-pistachio-royal-treat.webp',
  'koko-kraft__luxury-almond-royal-treat': '/products/koko-kraft/luxury-almond-royal-treat.webp',
  'koko-kraft__luxury-biskoto-royal-treat': '/products/koko-kraft/luxury-biskoto-royal-treat.webp',
  'koko-kraft__chocolaty-dates-pistachio': '/products/koko-kraft/chocolaty-dates-pistachio.webp',
  'koko-kraft__chocolaty-dates-orange-peel': '/products/koko-kraft/chocolaty-dates-orange-peel.webp',
  'bika__mix-n-shake-cheesy-cheese-rings': '/products/bika/mix-n-shake-cheesy-cheese-rings.webp',
  'bika__mix-n-shake-cheesy-cheese-balls': '/products/bika/mix-n-shake-cheesy-cheese-balls.webp',
  'bika__mix-n-shake-mexican-saucy-bbq': '/products/bika/mix-n-shake-mexican-saucy-bbq.webp',
  'bika__fika-cheese-flavoured-corn-balls': '/products/bika/fika-cheese-flavoured-corn-balls.webp',
  'coco-royal__red-grape-basil-seed-drink': '/products/coco-royal/red-grape-basil-seed-drink.webp',
  'coco-royal__lychee-basil-seed-drink': '/products/coco-royal/lychee-basil-seed-drink.webp',
  'coco-royal__pineapple-basil-seed-drink': '/products/coco-royal/pineapple-basil-seed-drink.webp',
  'coco-royal__apple-basil-seed-drink': '/products/coco-royal/apple-basil-seed-drink.webp',
  'coco-royal__kiwi-basil-seed-drink': '/products/coco-royal/kiwi-basil-seed-drink.webp',
  'coco-royal__mango-basil-seed-drink': '/products/coco-royal/mango-basil-seed-drink.webp',
  'coco-royal__strawberry-basil-seed-drink': '/products/coco-royal/strawberry-basil-seed-drink.webp',
  'coco-royal__pomegranate-basil-seed-drink': '/products/coco-royal/pomegranate-basil-seed-drink.webp',
  'coco-royal__watermelon-basil-seed-drink': '/products/coco-royal/watermelon-basil-seed-drink.webp',
  'coco-royal__blueberry-basil-seed-drink': '/products/coco-royal/blueberry-basil-seed-drink.webp',
  'coco-royal__orange-basil-seed-drink': '/products/coco-royal/orange-basil-seed-drink.webp',
  'coco-royal__mix-fruit-basil-seed-drink': '/products/coco-royal/mix-fruit-basil-seed-drink.webp',
  'coco-royal__white-grape-basil-seed-drink': '/products/coco-royal/white-grape-basil-seed-drink.webp',
  'coco-royal__coconut-milk-drink-with-nata-de-coco-original': '/products/coco-royal/coconut-milk-drink-with-nata-de-coco-original.webp',
  'coco-royal__coconut-milk-drink-with-nata-de-coco-strawberry': '/products/coco-royal/coconut-milk-drink-with-nata-de-coco-strawberry.webp',
  'coco-royal__coconut-milk-drink-with-nata-de-coco-mango': '/products/coco-royal/coconut-milk-drink-with-nata-de-coco-mango.webp',
  'coco-royal__coconut-milk-drink-with-nata-de-coco-banana': '/products/coco-royal/coconut-milk-drink-with-nata-de-coco-banana.webp',
  'coco-royal__coconut-milk-drink-with-nata-de-coco-papaya': '/products/coco-royal/coconut-milk-drink-with-nata-de-coco-papaya.webp',
  'coco-royal__coconut-milk-drink-with-nata-de-coco-melon': '/products/coco-royal/coconut-milk-drink-with-nata-de-coco-melon.webp',
  'coco-royal__coconut-milk-drink-with-nata-de-coco-pineapple': '/products/coco-royal/coconut-milk-drink-with-nata-de-coco-pineapple.webp',
  'coco-royal__coconut-milk-drink-with-nata-de-coco-chocolate': '/products/coco-royal/coconut-milk-drink-with-nata-de-coco-chocolate.webp',
  'coco-royal__water-pulp': '/products/coco-royal/water-pulp.webp',
  'milami__juicy-crush-strawberry': '/products/milami/juicy-crush-strawberry.webp',
  'milami__juicy-crush-grape': '/products/milami/juicy-crush-grape.webp',
  'milami__juicy-crush-orange': '/products/milami/juicy-crush-orange.webp',
  'milami__juicy-crush-melon': '/products/milami/juicy-crush-melon.webp',
  'milami__juicy-crush-mango': '/products/milami/juicy-crush-mango.webp',
  'milami__juicy-crush-lychee': '/products/milami/juicy-crush-lychee.webp',
};

const brandMap = new Map(CATALOGUE_BRANDS.map((brand) => [brand.slug, brand]));
const usedSlugsByBrand = new Map<string, Set<string>>();

export const CATALOGUE_PRODUCTS: CatalogueProduct[] = RAW_CATALOGUE_SEEDS.map((seed, index) => {
  const brand = brandMap.get(seed.brandSlug);
  if (!brand) {
    throw new Error(`Unknown brandSlug in catalogue seed: ${seed.brandSlug}`);
  }

  const baseSlug = seed.customSlug || toSlug(seed.name);
  const existing = usedSlugsByBrand.get(brand.slug) || new Set<string>();
  let uniqueSlug = baseSlug;
  if (existing.has(uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${index + 1}`;
  }
  existing.add(uniqueSlug);
  usedSlugsByBrand.set(brand.slug, existing);

  const id = `${brand.id}__${uniqueSlug}`;
  const pdfImage = PDF_PRODUCT_IMAGES[id];
  const resolvedImage = pdfImage ?? seed.image ?? null;

  return {
    id,
    slug: uniqueSlug,
    legacySlugs: seed.legacySlugs,
    brandId: brand.id,
    brandSlug: brand.slug,
    brandName: brand.name,
    name: seed.name,
    category: brand.mainCategories[0],
    subcategory: seed.subcategory,
    country: brand.country,
    flavour: seed.flavour,
    image: resolvedImage,
    imageSource: pdfImage ? 'Ratan Impex Product Catalogue PDF' : seed.image ? 'Brand Asset' : undefined,
    description:
      seed.description ||
      `${brand.name} ${seed.name} imported by Ratan Impex Pvt. Ltd. for wholesale, retail and hospitality partners across India.`,
    available: true,
  };
});

export function getCatalogueBrandBySlug(slug: string): CatalogueBrand | undefined {
  return CATALOGUE_BRANDS.find((b) => b.slug === slug);
}

export function getCatalogueBrandByName(name: string): CatalogueBrand | undefined {
  return CATALOGUE_BRANDS.find((b) => b.name.toLowerCase() === name.toLowerCase());
}

export function getCatalogueProductBySlugs(
  brandSlug: string,
  productSlug: string,
): { brand: CatalogueBrand; product: CatalogueProduct } | undefined {
  const brand = getCatalogueBrandBySlug(brandSlug);
  if (!brand) return undefined;

  const product = CATALOGUE_PRODUCTS.find(
    (item) =>
      item.brandSlug === brandSlug &&
      (item.slug === productSlug || item.legacySlugs?.includes(productSlug)),
  );
  if (product) return { brand, product };

  // Gracefully support Milami co-marked Cream Fudge route
  if (brandSlug === 'milami' && productSlug === 'cream-fudge') {
    const chikoFudge = CATALOGUE_PRODUCTS.find(
      (item) => item.brandSlug === 'chiko' && item.slug === 'cream-fudge',
    );
    if (chikoFudge) return { brand, product: chikoFudge };
  }

  return undefined;
}

export function getProductsByBrandSlug(brandSlug: string): CatalogueProduct[] {
  return CATALOGUE_PRODUCTS.filter((item) => item.brandSlug === brandSlug);
}

export function getSubcategoriesForFilter(
  category: MainCatalogueCategory | 'All Products',
  brandSlug: string | 'all',
): string[] {
  const subset = CATALOGUE_PRODUCTS.filter((item) => {
    const matchCategory = category === 'All Products' || item.category === category;
    const matchBrand = brandSlug === 'all' || item.brandSlug === brandSlug;
    return matchCategory && matchBrand;
  });
  return Array.from(new Set(subset.map((item) => item.subcategory)));
}
