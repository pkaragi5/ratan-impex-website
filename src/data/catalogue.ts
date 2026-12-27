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
  netWeight?: string;
  packsPerCarton?: string;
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
    categoryLabel: 'Cream Fudge Candy',
    logo: '/assets/aistudio/image_eb966933.webp',
    tagline: 'Cream fudge crafted to a traditional Polish dairy recipe.',
    description:
      'Rich, melt-in-the-mouth dairy cream fudge made to Poland’s traditional recipe and packed in 800 g stand-up retail pouches.',
    accentBg: '#3D210B',
    accentTint: '#F6EBD8',
  },
  {
    id: 'momelto',
    slug: 'momelto',
    name: 'Momelto',
    country: 'India',
    mainCategories: ['Confectionery & Chocolates'],
    categoryLabel: 'Molten Bites & Kunafa Bars',
    logo: '/assets/aistudio/image_11e5cb32.webp',
    tagline: 'Made to Melt — Molten Bites pouches, tubes and Arabian Kunafa bars.',
    description:
      'Premium Arabian-inspired confectionery range spanning Molten Bites pouches, 45 g hexagonal tubes, and filled Kunafa chocolate bars across six signature flavours.',
    accentBg: '#3A2810',
    accentTint: '#F7F1E3',
  },
  {
    id: 'roshen',
    slug: 'roshen',
    name: 'Roshen',
    country: 'Ukraine',
    mainCategories: ['Confectionery & Chocolates', 'Jellies & Desserts'],
    categoryLabel: 'Chocolate Bars, Toffees, Wafers & Fruit Jelly',
    logo: '/assets/brands/roshen.webp',
    tagline: 'European chocolates, rolled wafers, cream toffees, candies and fruit jellies.',
    description:
      'Flagship Ukrainian confectionery portfolio covering Konafetto wafers, Johnny Krocker crunch wafers, Bubble & True Dark chocolate bars, classic toffees, hard candies, lollipops and Bonny Fruit natural jellies.',
    accentBg: '#36170E',
    accentTint: '#F4EAE6',
  },
  {
    id: 'julies',
    slug: 'julies',
    name: "Julie's",
    country: 'Malaysia',
    mainCategories: ['Biscuits & Crackers'],
    categoryLabel: 'Sandwich Biscuits, Oat Biscuits & Crackers',
    logo: '/assets/brands/julies.webp',
    tagline: 'Le-Mond puff sandwiches, Oat 25 biscuits, golden crackers and sharing tubs.',
    description:
      "Malaysian bakery favourite spanning Le-Mond pillow and box packs, Oat 25 wholegrain biscuits, oven-baked crackers, savoury and sweet sandwich biscuits, and 360 g sharing tubs.",
    accentBg: '#6B4907',
    accentTint: '#F7EFE0',
  },
  {
    id: 'nabil',
    slug: 'nabil',
    name: 'Nabil',
    country: 'Oman',
    mainCategories: ['Biscuits & Crackers'],
    categoryLabel: 'Digestive Biscuits, Oat Cookies & Maamoul',
    logo: '/assets/brands/nabil.webp',
    tagline: 'Healthy digestives, Relish oat cookies and traditional Maamoul Oman.',
    description:
      'Omani heritage bakery collection featuring Digestive Fibre and Sugar Free lines, Nutgestive Almond & Cashew, nine Relish Oat Cookie flavours, and date-filled Maamoul Oman.',
    accentBg: '#4A2B18',
    accentTint: '#F4ECE4',
  },
  {
    id: 'koko-kraft',
    slug: 'koko-kraft',
    name: 'Koko Kraft',
    country: 'Dubai (UAE)',
    mainCategories: ['Confectionery & Chocolates'],
    categoryLabel: 'Chocolaty Dates & Kunafa Choco Dunes',
    logo: '/assets/brands/koko-kraft.webp',
    tagline: 'Dubai chocolate-enrobed dates and Kunafa Choco Dunes bars.',
    description:
      'Dubai luxury confectionery range combining seven Chocolaty Dates editions with 5 kg bulk Choco Dunes bars in Coconut, Kulfi, Nutty and Pistachio Kunafa.',
    accentBg: '#2F1510',
    accentTint: '#F2E9E5',
  },
  {
    id: 'captain-dolphin',
    slug: 'captain-dolphin',
    name: 'Captain Dolphin',
    country: 'Malaysia',
    mainCategories: ['Jellies & Desserts', 'Beverages'],
    categoryLabel: 'Jellies, Puddings, Konjac & Boba Toppings',
    logo: '/assets/brands/captain-dolphin.webp',
    tagline: 'Nata de coco cup jellies, puddings, konjac jelly drinks, Coco Cube and boba pearls.',
    description:
      'Comprehensive Malaysian jelly and dessert portfolio spanning Nata de Coco cup jellies, fruit puddings, Yogurt Flavour ranges, Konjac Jelly pouches & drinks, Coco Cube, Crystal Bubble and Magic Balls.',
    accentBg: '#123640',
    accentTint: '#E6F1F3',
  },
  {
    id: 'milami-fudge',
    slug: 'milami-fudge',
    name: 'Milami Fudge',
    country: 'PRC',
    mainCategories: ['Confectionery & Chocolates'],
    categoryLabel: 'Top Fruit Soft Fudge Candies',
    logo: '/assets/brands/milami.webp',
    tagline: 'Top Fruit Fudge soft fruit candies in six vibrant flavours.',
    description:
      'Soft, chewy Top Fruit Fudge confectionery packed in 280 g retail pouches across Strawberry, Mixed Fruit, Kiwi, Black Grape, Mango and Green Grape.',
    accentBg: '#6B173D',
    accentTint: '#F7EBF0',
  },
  {
    id: 'bika',
    slug: 'bika',
    name: 'Bika',
    country: 'Malaysia',
    mainCategories: ['Savoury Snacks'],
    categoryLabel: 'Mix ’n Shake & FIKA Cheese Snacks',
    logo: '/assets/aistudio/image_05058d34.webp',
    tagline: 'Interactive Mix ’n Shake canisters and FIKA cheese corn snacks.',
    description:
      'Malaysian extruded savoury snacks featuring Mix ’n Shake seasoned canisters (Mexican BBQ, Super Cheesy, Hot & Spicy) alongside FIKA Cheese Corn Balls and Rings.',
    accentBg: '#5A3409',
    accentTint: '#F6EFE2',
  },
  {
    id: 'alicafe',
    slug: 'alicafe',
    name: 'Alicafé',
    country: 'Malaysia',
    mainCategories: ['Beverages'],
    categoryLabel: 'Coffee, Instant Tea & RTD Coffee',
    logo: '/assets/aistudio/ALICAFE_logo_c102ded2.webp',
    tagline: 'Alicafé instant coffee, AliTEA premix teas and Frenché Roast RTD cans.',
    description:
      'Complete Malaysian beverage range covering 11 Alicafé instant coffee blends, 4 AliTEA premix tea flavours including Cardamom and Ginger, and 3 chilled Frenché Roast 240 ml RTD milk coffee cans.',
    accentBg: '#1C1410',
    accentTint: '#F3EEEA',
  },
  {
    id: 'coco-royal',
    slug: 'coco-royal',
    name: 'Coco Royal',
    country: 'Thailand',
    mainCategories: ['Beverages'],
    categoryLabel: 'Basil Seed Drinks, Coconut Water & Coconut Milk',
    logo: '/assets/brands/coco-royal.webp',
    tagline: '290 ml Thai glass-bottle basil seed drinks, coconut water and coconut milk.',
    description:
      'Extensive 28-flavour Thai tropical beverage portfolio featuring 14 Basil Seed Drinks, Coconut Water with Pulp, and 13 creamy Coconut Milk Drinks with Nata de Coco.',
    accentBg: '#163529',
    accentTint: '#E7F1EC',
  },
  {
    id: 'milami-jelly-drink',
    slug: 'milami-jelly-drink',
    name: 'Milami Jelly Drink',
    country: 'Thailand',
    mainCategories: ['Beverages', 'Jellies & Desserts'],
    categoryLabel: 'Juicy Crush Jelly Drinks',
    logo: '/assets/brands/milami.webp',
    tagline: 'Chilled 320 ml Juicy Crush fruit jelly drinks in seven flavours.',
    description:
      'Refreshing Thai 320 ml Juicy Crush jelly beverages packed in 24-bottle cartons across Grape, Orange, Strawberry, Blueberry, Lychee, Mango and Melon.',
    accentBg: '#561636',
    accentTint: '#F5EAF0',
  },
];

interface RawSkuSeed {
  brandSlug: string;
  subcategory: string;
  category?: MainCatalogueCategory;
  name: string;
  slug: string;
  legacySlugs?: string[];
  flavour?: string;
  netWeight?: string;
  packsPerCarton?: string;
  image: string;
  description: string;
}

const RAW_CATALOGUE_SEEDS: RawSkuSeed[] = [
  {
    "brandSlug": "chiko",
    "subcategory": "Cream Fudge",
    "name": "Chiko Cream Fudge",
    "slug": "chiko-cream-fudge",
    "legacySlugs": [
      "cream-fudge"
    ],
    "flavour": "Dairy Cream Fudge",
    "netWeight": "800 g",
    "packsPerCarton": "10 packs",
    "image": "/products/pdf2026/chiko/chiko-cream-fudge.webp",
    "description": "Poland's traditional recipe soft dairy cream fudge squares packed in an 800 g stand-up pouch."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Molten Bites Pouches",
    "name": "Momelto Molten Bites Pista (Pistachio)",
    "slug": "molten-bites-pistachio",
    "flavour": "Pistachio",
    "netWeight": "200 g / 400 g / 1000 g",
    "packsPerCarton": "200g: 20 pouches · 400g: 10 pouches · 1kg × 8 bags",
    "image": "/products/pdf2026/momelto/molten-bites-pistachio.webp",
    "description": "Indulgent pistachio-flavoured molten chocolate bites available in 200 g, 400 g and 1000 g stand-up pouches."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Molten Bites Pouches",
    "name": "Momelto Molten Bites Coconut with Almond",
    "slug": "molten-bites-coconut-with-almond",
    "flavour": "Coconut with Almond",
    "netWeight": "200 g / 400 g / 1000 g",
    "packsPerCarton": "200g: 20 pouches · 400g: 10 pouches · 1kg × 8 bags",
    "image": "/products/pdf2026/momelto/molten-bites-coconut-with-almond.webp",
    "description": "Creamy coconut and whole almond molten bites packed in 200 g, 400 g and 1000 g pouches."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Molten Bites Pouches",
    "name": "Momelto Molten Bites Luxury Arabian Kunafa",
    "slug": "molten-bites-luxury-arabian-kunafa",
    "flavour": "Luxury Arabian Kunafa",
    "netWeight": "200 g / 400 g / 1000 g",
    "packsPerCarton": "200g: 20 pouches · 400g: 10 pouches · 1kg × 8 bags",
    "image": "/products/pdf2026/momelto/molten-bites-luxury-arabian-kunafa.webp",
    "description": "Crispy kunafa-filled luxury Arabian molten chocolate bites in 200 g, 400 g and 1000 g pouches."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Molten Bites Pouches",
    "name": "Momelto Molten Bites Almond",
    "slug": "molten-bites-almond",
    "flavour": "Almond",
    "netWeight": "200 g / 400 g / 1000 g",
    "packsPerCarton": "200g: 20 pouches · 400g: 10 pouches · 1kg × 8 bags",
    "image": "/products/pdf2026/momelto/molten-bites-almond.webp",
    "description": "Rich chocolate molten bites filled with roasted almond cream in 200 g, 400 g and 1000 g pouches."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Molten Bites Pouches",
    "name": "Momelto Molten Bites Biskoto",
    "slug": "molten-bites-biskoto",
    "flavour": "Biskoto",
    "netWeight": "200 g / 400 g / 1000 g",
    "packsPerCarton": "200g: 20 pouches · 400g: 10 pouches · 1kg × 8 bags",
    "image": "/products/pdf2026/momelto/molten-bites-biskoto.webp",
    "description": "Caramelised spiced biscuit Biskoto molten bites packed in 200 g, 400 g and 1000 g pouches."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Molten Bites Tubes",
    "name": "Momelto Molten Bites Tube — Pistachio",
    "slug": "molten-bites-tube-pistachio",
    "flavour": "Pistachio",
    "netWeight": "45 g",
    "packsPerCarton": "45g × 12 tubes × 12 boxes",
    "image": "/products/pdf2026/momelto/molten-bites-tube-pistachio.webp",
    "description": "Grab-and-go 45 g hexagonal tube of Pistachio Momelto Molten Bites."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Molten Bites Tubes",
    "name": "Momelto Molten Bites Tube — Biskoto",
    "slug": "molten-bites-tube-biskoto",
    "flavour": "Biskoto",
    "netWeight": "45 g",
    "packsPerCarton": "45g × 12 tubes × 12 boxes",
    "image": "/products/pdf2026/momelto/molten-bites-tube-biskoto.webp",
    "description": "Grab-and-go 45 g hexagonal tube of caramelised Biskoto Momelto Molten Bites."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Molten Bites Tubes",
    "name": "Momelto Molten Bites Tube — Coconut with Almond",
    "slug": "molten-bites-tube-coconut-with-almond",
    "flavour": "Coconut with Almond",
    "netWeight": "45 g",
    "packsPerCarton": "45g × 12 tubes × 12 boxes",
    "image": "/products/pdf2026/momelto/molten-bites-tube-coconut-with-almond.webp",
    "description": "Grab-and-go 45 g hexagonal tube of Coconut with Almond Momelto Molten Bites."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Molten Bites Tubes",
    "name": "Momelto Molten Bites Tube — Almond",
    "slug": "molten-bites-tube-almond",
    "flavour": "Almond",
    "netWeight": "45 g",
    "packsPerCarton": "45g × 12 tubes × 12 boxes",
    "image": "/products/pdf2026/momelto/molten-bites-tube-almond.webp",
    "description": "Grab-and-go 45 g hexagonal tube of Almond Momelto Molten Bites."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Molten Bites Tubes",
    "name": "Momelto Molten Bites Tube — Kunafa",
    "slug": "molten-bites-tube-kunafa",
    "flavour": "Kunafa",
    "netWeight": "45 g",
    "packsPerCarton": "45g × 12 tubes × 12 boxes",
    "image": "/products/pdf2026/momelto/molten-bites-tube-kunafa.webp",
    "description": "Grab-and-go 45 g hexagonal tube of Luxury Arabian Kunafa Momelto Molten Bites."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Kunafa Bars",
    "name": "Momelto White Mango Kunafa Bar",
    "slug": "white-mango-kunafa-bar",
    "flavour": "White Chocolate · Mango",
    "netWeight": "50 g / 100 g",
    "packsPerCarton": "50g: 12 pcs × 12 box · 100g: 12 pcs × 6 box",
    "image": "/products/pdf2026/momelto/white-mango-kunafa-bar.webp",
    "description": "White chocolate bar filled with crispy kunafa and tropical mango notes."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Kunafa Bars",
    "name": "Momelto Milk Biskoto Kunafa Bar",
    "slug": "milk-biskoto-kunafa-bar",
    "flavour": "Milk Chocolate · Biskoto",
    "netWeight": "50 g / 100 g",
    "packsPerCarton": "50g: 12 pcs × 12 box · 100g: 12 pcs × 6 box",
    "image": "/products/pdf2026/momelto/milk-biskoto-kunafa-bar.webp",
    "description": "Smooth milk chocolate kunafa bar infused with spiced Biskoto biscuit cream."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Kunafa Bars",
    "name": "Momelto White Strawberry Kunafa Bar",
    "slug": "white-strawberry-kunafa-bar",
    "flavour": "White Chocolate · Strawberry",
    "netWeight": "50 g / 100 g",
    "packsPerCarton": "50g: 12 pcs × 12 box · 100g: 12 pcs × 6 box",
    "image": "/products/pdf2026/momelto/white-strawberry-kunafa-bar.webp",
    "description": "Velvety white chocolate kunafa bar layered with sweet strawberry notes."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Kunafa Bars",
    "name": "Momelto Milk Pistachio Kunafa Bar",
    "slug": "milk-pistachio-kunafa-bar",
    "flavour": "Milk Chocolate · Pistachio",
    "netWeight": "50 g / 100 g",
    "packsPerCarton": "50g: 12 pcs × 12 box · 100g: 12 pcs × 6 box",
    "image": "/products/pdf2026/momelto/milk-pistachio-kunafa-bar.webp",
    "description": "Signature milk chocolate bar with roasted pistachio paste and crispy kunafa."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Kunafa Bars",
    "name": "Momelto Dark Orange Peel Kunafa Bar",
    "slug": "dark-orange-peel-kunafa-bar",
    "flavour": "Dark Chocolate · Orange Peel",
    "netWeight": "50 g / 100 g",
    "packsPerCarton": "50g: 12 pcs × 12 box · 100g: 12 pcs × 6 box",
    "image": "/products/pdf2026/momelto/dark-orange-peel-kunafa-bar.webp",
    "description": "Rich dark chocolate kunafa bar accented with zesty candied orange peel."
  },
  {
    "brandSlug": "momelto",
    "subcategory": "Kunafa Bars",
    "name": "Momelto Milk Hazelnut Kunafa Bar",
    "slug": "milk-hazelnut-kunafa-bar",
    "flavour": "Milk Chocolate · Hazelnut",
    "netWeight": "50 g / 100 g",
    "packsPerCarton": "50g: 12 pcs × 12 box · 100g: 12 pcs × 6 box",
    "image": "/products/pdf2026/momelto/milk-hazelnut-kunafa-bar.webp",
    "description": "Creamy milk chocolate kunafa bar blended with roasted hazelnut praline."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Wafers & Toffees",
    "name": "Konafetto Dark",
    "slug": "konafetto-dark",
    "legacySlugs": [
      "konafetto-hazelnut"
    ],
    "flavour": "Dark Chocolate Wafer",
    "netWeight": "1 kg",
    "packsPerCarton": "5 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/konafetto-dark.webp",
    "description": "Crisp Roshen rolled wafer tubes filled with dark cocoa cream."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Wafers & Toffees",
    "name": "Konafetto Vanilla",
    "slug": "konafetto-vanilla",
    "legacySlugs": [
      "konafetto-condensed-milk"
    ],
    "flavour": "Vanilla Cream Wafer",
    "netWeight": "1 kg",
    "packsPerCarton": "5 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/konafetto-vanilla.webp",
    "description": "Delicate Roshen rolled wafers filled with smooth vanilla milk cream."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Wafers & Toffees",
    "name": "Roshen Chocolate Candy Nut",
    "slug": "roshen-chocolate-candy-nut",
    "legacySlugs": [
      "candy-nut"
    ],
    "flavour": "Caramel & Roasted Peanuts",
    "netWeight": "1 kg",
    "packsPerCarton": "8 bags × 1 ctn",
    "image": "/products/pdf2026/roshen/roshen-chocolate-candy-nut.webp",
    "description": "Soft caramel loaded with crunchy roasted peanuts and finished in chocolate glaze."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Wafers & Toffees",
    "name": "Minky Binky Toffee & Jelly Filling",
    "slug": "minky-binky-toffee-jelly-filling",
    "legacySlugs": [
      "minky-binky"
    ],
    "flavour": "Assorted Fruit Jelly & Toffee",
    "netWeight": "1 kg",
    "packsPerCarton": "6 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/minky-binky-toffee-jelly-filling.webp",
    "description": "Chewy milk toffees with bright fruit jelly centres in assorted flavours."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Wafers & Toffees",
    "name": "Milky Splash Creamy Toffee",
    "slug": "milky-splash-creamy-toffee",
    "legacySlugs": [
      "milky-splash"
    ],
    "flavour": "Creamy Milk Toffee",
    "netWeight": "1 kg",
    "packsPerCarton": "12 pcs × 1 ctn",
    "image": "/products/pdf2026/roshen/milky-splash-creamy-toffee.webp",
    "description": "Soft milk caramel toffees with a smooth, creamy milk filling inside."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Wafers & Toffees",
    "name": "Toffelini",
    "slug": "toffelini",
    "flavour": "Caramel Cream Toffee",
    "netWeight": "1 kg",
    "packsPerCarton": "6 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/toffelini.webp",
    "description": "Smooth caramel toffee candies crafted for retail counters and gifting."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Wafers & Toffees",
    "name": "Peppinez Sour Filled Candies",
    "slug": "peppinez-sour-filled-candies",
    "flavour": "Sour Fruit Filled",
    "netWeight": "900 g",
    "packsPerCarton": "6 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/peppinez-sour-filled-candies.webp",
    "description": "Tangy sour-filled hard candies in vibrant assorted fruit flavours."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Wafers & Toffees",
    "name": "Yogurtini",
    "slug": "yogurtini",
    "flavour": "Fruit Yogurt",
    "netWeight": "1 kg",
    "packsPerCarton": "8 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/yogurtini.webp",
    "description": "Refreshing fruit and yogurt flavoured hard candies from Roshen."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Wafers & Toffees",
    "name": "Fizzy Boom Hard Candy, Fizzy Filling",
    "slug": "fizzy-boom-hard-candy-fizzy-filling",
    "legacySlugs": [
      "fizzy-boom"
    ],
    "flavour": "Cola, Lime & Orange",
    "netWeight": "1 kg",
    "packsPerCarton": "6 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/fizzy-boom-hard-candy-fizzy-filling.webp",
    "description": "Playful sparkling powder-filled hard candies in cola, lime and orange."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Hard Candies & Lollipops",
    "name": "Lolli Pops Mix Assorted",
    "slug": "lolli-pops-mix-assorted",
    "legacySlugs": [
      "lollipops-fruit-assorted"
    ],
    "flavour": "Assorted Fruit",
    "netWeight": "920 g",
    "packsPerCarton": "48 pcs/bag",
    "image": "/products/pdf2026/roshen/lolli-pops-mix-assorted.webp",
    "description": "Colourful fruit-flavoured lollipops packed 48 pieces per bag."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Hard Candies & Lollipops",
    "name": "Lolli Pops Smiley Assorted",
    "slug": "lolli-pops-smiley-assorted",
    "flavour": "Smiley Assorted Fruit",
    "netWeight": "920 g",
    "packsPerCarton": "48 pcs/bag",
    "image": "/products/pdf2026/roshen/lolli-pops-smiley-assorted.webp",
    "description": "Playful smiley-wrapped assorted fruit lollipops packed 48 pieces per bag."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Hard Candies & Lollipops",
    "name": "Bim Bom Hard Candies, Fruit-Berry Filling",
    "slug": "bim-bom-hard-candies-fruit-berry-filling",
    "legacySlugs": [
      "bim-bom"
    ],
    "flavour": "Fruit-Berry Filling",
    "netWeight": "1 kg",
    "packsPerCarton": "6 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/bim-bom-hard-candies-fruit-berry-filling.webp",
    "description": "Translucent hard candies filled with lush fruit and berry jam centres."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Hard Candies & Lollipops",
    "name": "Sweet Drop Candies with Milk",
    "slug": "sweet-drop-candies-with-milk",
    "flavour": "Sweet Milk",
    "netWeight": "1 kg",
    "packsPerCarton": "6 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/sweet-drop-candies-with-milk.webp",
    "description": "Smooth milk-filled sweet drop hard candies in a 1 kg trade pack."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Hard Candies & Lollipops",
    "name": "Coffee-Like Hard Filled Candies",
    "slug": "coffee-like-hard-filled-candies",
    "flavour": "Milk-Coffee Caramel",
    "netWeight": "1 kg",
    "packsPerCarton": "6 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/coffee-like-hard-filled-candies.webp",
    "description": "Aromatic milk-coffee caramel hard candies with rich filled centres."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Hard Candies & Lollipops",
    "name": "Butter Milk Hard Candies",
    "slug": "butter-milk-hard-candies",
    "flavour": "Butter Milk Caramel",
    "netWeight": "1 kg",
    "packsPerCarton": "6 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/butter-milk-hard-candies.webp",
    "description": "Classic creamy butter-milk caramel hard candies in a 1 kg bag."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Hard Candies & Lollipops",
    "name": "Krock Sweets with Peanut Cocoa Coating",
    "slug": "krock-sweets-peanut-cocoa-coating",
    "flavour": "Peanut & Cocoa",
    "netWeight": "0.5 kg",
    "packsPerCarton": "10 Bags",
    "image": "/products/pdf2026/roshen/krock-sweets-peanut-cocoa-coating.webp",
    "description": "Crunchy peanut paste sweets enrobed in rich Roshen cocoa coating."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Hard Candies & Lollipops",
    "name": "Flaksi Coconut Sweets with Wafer Flakes",
    "slug": "flaksi-coconut-sweets-wafer-flakes",
    "flavour": "Coconut & Wafer Flakes",
    "netWeight": "500 g",
    "packsPerCarton": "10 Bags",
    "image": "/products/pdf2026/roshen/flaksi-coconut-sweets-wafer-flakes.webp",
    "description": "Light coconut cream sweets rolled in crispy wafer flakes."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Hard Candies & Lollipops",
    "name": "Flaksi Cocoa Sweets with Wafer Flakes",
    "slug": "flaksi-cocoa-sweets-wafer-flakes",
    "flavour": "Cocoa & Wafer Flakes",
    "netWeight": "500 g",
    "packsPerCarton": "10 Bags",
    "image": "/products/pdf2026/roshen/flaksi-cocoa-sweets-wafer-flakes.webp",
    "description": "Rich cocoa cream sweets finished with crunchy wafer flakes."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Johnny Krocker",
    "name": "Johnny Krocker Wafers, Choc Filling",
    "slug": "johnny-krocker-wafers-choc-filling",
    "legacySlugs": [
      "johnny-krocker-chocolate"
    ],
    "flavour": "Chocolate Filling",
    "netWeight": "1 kg / 350 g",
    "packsPerCarton": "4 packs (1kg) · 12 packs (350g)",
    "image": "/products/pdf2026/roshen/johnny-krocker-wafers-choc-filling.webp",
    "description": "Extra crunchy chocolate-filled wafer candies in 1 kg and 350 g trade packs."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Johnny Krocker",
    "name": "Johnny Krocker Wafers, Peanut",
    "slug": "johnny-krocker-wafers-peanut",
    "flavour": "Peanut Filling",
    "netWeight": "1 kg / 350 g",
    "packsPerCarton": "4 packs (1kg) · 12 packs (350g)",
    "image": "/products/pdf2026/roshen/johnny-krocker-wafers-peanut.webp",
    "description": "Extra crunchy wafers with creamy peanut filling in 1 kg and 350 g packs."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Johnny Krocker",
    "name": "Johnny Krocker Wafers, Milk Filling",
    "slug": "johnny-krocker-wafers-milk-filling",
    "legacySlugs": [
      "johnny-krocker-milk"
    ],
    "flavour": "Milk Cream Filling",
    "netWeight": "1 kg / 350 g",
    "packsPerCarton": "4 packs (1kg) · 12 packs (350g)",
    "image": "/products/pdf2026/roshen/johnny-krocker-wafers-milk-filling.webp",
    "description": "Extra crunchy wafer cubes layered with soft milk cream filling."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Bubble Chocolate",
    "name": "Roshen Bubble Milk Chocolate",
    "slug": "roshen-bubble-milk-chocolate",
    "legacySlugs": [
      "bubble-milk-chocolate",
      "aerated-bubble-milk-chocolate"
    ],
    "flavour": "Aerated Milk Chocolate",
    "netWeight": "80 g",
    "packsPerCarton": "20 pcs/pack",
    "image": "/products/pdf2026/roshen/roshen-bubble-milk-chocolate.webp",
    "description": "Light, melt-in-the-mouth aerated milk chocolate bar."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Bubble Chocolate",
    "name": "Roshen Bubble Caramel Chocolate",
    "slug": "roshen-bubble-caramel-chocolate",
    "legacySlugs": [
      "bubble-caramel-chocolate"
    ],
    "flavour": "Aerated Caramel Chocolate",
    "netWeight": "80 g",
    "packsPerCarton": "20 pcs/pack",
    "image": "/products/pdf2026/roshen/roshen-bubble-caramel-chocolate.webp",
    "description": "Velvety aerated white-caramel chocolate bar with toasted caramel notes."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Bubble Chocolate",
    "name": "Roshen Bubble Dark Chocolate",
    "slug": "roshen-bubble-dark-chocolate",
    "legacySlugs": [
      "bubble-dark-chocolate"
    ],
    "flavour": "Aerated Dark Chocolate",
    "netWeight": "80 g",
    "packsPerCarton": "20 pcs/pack",
    "image": "/products/pdf2026/roshen/roshen-bubble-dark-chocolate.webp",
    "description": "Rich aerated dark chocolate bar with crisp cocoa depth."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Bubble Chocolate",
    "name": "Roshen Bubble White Chocolate",
    "slug": "roshen-bubble-white-chocolate",
    "legacySlugs": [
      "bubble-white-chocolate"
    ],
    "flavour": "Aerated White Chocolate",
    "netWeight": "80 g",
    "packsPerCarton": "20 pcs/pack",
    "image": "/products/pdf2026/roshen/roshen-bubble-white-chocolate.webp",
    "description": "Creamy aerated white chocolate bar with fine cocoa butter finish."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "True Dark Chocolate",
    "name": "Roshen Special Brut Dark Chocolate 56%",
    "slug": "roshen-special-brut-dark-chocolate-56",
    "legacySlugs": [
      "dark-chocolate-56",
      "special-dark-chocolate-brut-56"
    ],
    "flavour": "56% Cocoa Dark Chocolate",
    "netWeight": "85 g",
    "packsPerCarton": "35 pcs/pack",
    "image": "/products/pdf2026/roshen/roshen-special-brut-dark-chocolate-56.webp",
    "description": "Balanced 56% cocoa European dark chocolate tablet."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "True Dark Chocolate",
    "name": "Roshen Special Brut Dark Chocolate 80%",
    "slug": "roshen-special-brut-dark-chocolate-80",
    "legacySlugs": [
      "dark-chocolate-80",
      "special-dark-chocolate-brut-80"
    ],
    "flavour": "80% Cocoa Intense Dark",
    "netWeight": "85 g",
    "packsPerCarton": "35 pcs/pack",
    "image": "/products/pdf2026/roshen/roshen-special-brut-dark-chocolate-80.webp",
    "description": "Intense bitter-sweet 80% cocoa dark chocolate tablet."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "True Dark Chocolate",
    "name": "Roshen Chocolate with Salted Almonds",
    "slug": "roshen-chocolate-with-salted-almonds",
    "flavour": "Dark Chocolate & Salted Almonds",
    "netWeight": "85 g",
    "packsPerCarton": "35 pcs/pack",
    "image": "/products/pdf2026/roshen/roshen-chocolate-with-salted-almonds.webp",
    "description": "True dark chocolate bar studded with crunchy chopped salted almonds."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Fruit Jelly",
    "category": "Jellies & Desserts",
    "name": "Bonny Fruit Mix Citrus",
    "slug": "bonny-fruit-mix-citrus",
    "flavour": "Citrus Juice Mix",
    "netWeight": "200 g",
    "packsPerCarton": "18 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/bonny-fruit-mix-citrus.webp",
    "description": "Natural fruit juice soft jellies in bright orange, lemon and lime flavours."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Fruit Jelly",
    "category": "Jellies & Desserts",
    "name": "Bonny Fruit Mix Berry",
    "slug": "bonny-fruit-mix-berry",
    "flavour": "Mixed Berry Juice",
    "netWeight": "200 g",
    "packsPerCarton": "18 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/bonny-fruit-mix-berry.webp",
    "description": "Natural juice berry fruit jellies with strawberry, raspberry and cherry notes."
  },
  {
    "brandSlug": "roshen",
    "subcategory": "Fruit Jelly",
    "category": "Jellies & Desserts",
    "name": "Bonny Fruit Mix Summer",
    "slug": "bonny-fruit-mix-summer",
    "flavour": "Summer Fruit Mix",
    "netWeight": "200 g",
    "packsPerCarton": "18 packs × 1 ctn",
    "image": "/products/pdf2026/roshen/bonny-fruit-mix-summer.webp",
    "description": "Vibrant summer fruit juice jellies packed in 200 g ribbon pouches."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Le-Mond & Assorted",
    "name": "Le-Mond Cheddar Cheese Sandwich (Pillow Pack)",
    "slug": "le-mond-cheddar-cheese-sandwich-pillow",
    "legacySlugs": [
      "le-mond-cheddar-cheese-puff-sandwich",
      "le-mond-cheddar-cheese-sandwich"
    ],
    "flavour": "Cheddar Cheese",
    "netWeight": "180 g / 90 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/le-mond-cheddar-cheese-sandwich-pillow.webp",
    "description": "Crispy salted puff biscuits sandwiching savoury cheddar cheese cream."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Le-Mond & Assorted",
    "name": "Le-Mond Lemon Puff Sandwich (Pillow Pack)",
    "slug": "le-mond-lemon-puff-sandwich-pillow",
    "legacySlugs": [
      "le-mond-lemon-puff-sandwich"
    ],
    "flavour": "Zesty Lemon",
    "netWeight": "170 g / 85 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/le-mond-lemon-puff-sandwich-pillow.webp",
    "description": "Light flaky puff biscuits filled with refreshing zesty lemon cream."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Le-Mond & Assorted",
    "name": "Le-Mond Chocolate Hazelnut Sandwich (Pillow Pack)",
    "slug": "le-mond-chocolate-hazelnut-sandwich-pillow",
    "legacySlugs": [
      "le-mond-chocolate-hazelnut-puff-sandwich"
    ],
    "flavour": "Chocolate Hazelnut",
    "netWeight": "180 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/le-mond-chocolate-hazelnut-sandwich-pillow.webp",
    "description": "Golden puff biscuits layered with rich chocolate hazelnut cream."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Le-Mond & Assorted",
    "name": "Le-Mond Chocolate Hazelnut Sandwich (Box Pack)",
    "slug": "le-mond-chocolate-hazelnut-sandwich-box",
    "flavour": "Chocolate Hazelnut",
    "netWeight": "54 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/le-mond-chocolate-hazelnut-sandwich-box.webp",
    "description": "Convenient 54 g retail box format of Le-Mond Chocolate Hazelnut Puff Sandwiches."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Le-Mond & Assorted",
    "name": "Le-Mond Cheddar Cheese Sandwich (Box Pack)",
    "slug": "le-mond-cheddar-cheese-sandwich-box",
    "flavour": "Cheddar Cheese",
    "netWeight": "54 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/le-mond-cheddar-cheese-sandwich-box.webp",
    "description": "Convenient 54 g retail box format of Le-Mond Cheddar Cheese Puff Sandwiches."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Le-Mond & Assorted",
    "name": "Le-Mond Lemon Puff Sandwich (Box Pack)",
    "slug": "le-mond-lemon-puff-sandwich-box",
    "flavour": "Zesty Lemon",
    "netWeight": "51 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/le-mond-lemon-puff-sandwich-box.webp",
    "description": "Convenient 51 g retail box format of Le-Mond Lemon Puff Sandwiches."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Le-Mond & Assorted",
    "name": "Biscuit Assorties",
    "slug": "biscuit-assorties",
    "legacySlugs": [
      "assorted-biscuits"
    ],
    "flavour": "Assorted Biscuits",
    "netWeight": "289 g",
    "packsPerCarton": "12 pcs/carton",
    "image": "/products/pdf2026/julies/biscuit-assorties.webp",
    "description": "Celebratory 289 g gift assortment featuring Julie's favourite cream sandwiches and biscuits."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Le-Mond & Assorted",
    "name": "Melodies Assorted Biscuits",
    "slug": "melodies-assorted-biscuits",
    "flavour": "Assorted Cream & Butter Biscuits",
    "netWeight": "210 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/melodies-assorted-biscuits.webp",
    "description": "Curated 210 g family pack of assorted sandwich and cocoa biscuits."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Oat 25 Biscuits",
    "name": "Oat 25 Ten Grains",
    "slug": "oat-25-ten-grains",
    "flavour": "Ten Grains & Oats",
    "netWeight": "200 g (8 pcs) / 75 g (3 pcs)",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/julies/oat-25-ten-grains.webp",
    "description": "Wholesome crunchy oat biscuits baked with 25% Australian oats and ten grains."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Oat 25 Biscuits",
    "name": "Oat 25 Strawberry",
    "slug": "oat-25-strawberry",
    "flavour": "Strawberry & Oats",
    "netWeight": "200 g (8 pcs) / 75 g (3 pcs)",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/julies/oat-25-strawberry.webp",
    "description": "Fruity crunchy oat biscuits baked with real strawberry pieces."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Oat 25 Biscuits",
    "name": "Oat 25 Chocolate Hazelnut",
    "slug": "oat-25-chocolate-hazelnut",
    "flavour": "Chocolate Hazelnut & Oats",
    "netWeight": "75 g (3 pcs/pack)",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/julies/oat-25-chocolate-hazelnut.webp",
    "description": "Rich cocoa and roasted hazelnut oat cookies packed in convenient single-serve pouches."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Oat 25 Biscuits",
    "name": "Oat 25 Rich Tea",
    "slug": "oat-25-rich-tea",
    "legacySlugs": [
      "rich-tea-oat"
    ],
    "flavour": "Rich Tea Oat",
    "netWeight": "200 g (8 pcs/pack)",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/julies/oat-25-rich-tea.webp",
    "description": "Lightly sweetened crisp tea biscuits enriched with wholegrain oats."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Oat 25 Biscuits",
    "name": "Oat 25 Chocolate Chip Cookies",
    "slug": "oat-25-chocolate-chip-cookies",
    "flavour": "Chocolate Chip & Oats",
    "netWeight": "208 g (8 pcs/pack)",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/julies/oat-25-chocolate-chip-cookies.webp",
    "description": "Crunchy oat cookies generously loaded with dark chocolate chips."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Crackers",
    "name": "Sugar Crackers (260g)",
    "slug": "sugar-crackers-260g",
    "legacySlugs": [
      "sugar-crackers"
    ],
    "flavour": "Lightly Sugared Cracker",
    "netWeight": "260 g (10 pcs/pack)",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/julies/sugar-crackers-260g.webp",
    "description": "Crisp oven-baked golden crackers dusted with fine sugar crystals."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Crackers",
    "name": "Wheat Crackers",
    "slug": "wheat-crackers",
    "flavour": "Whole Wheat",
    "netWeight": "250 g (10 pcs/pack)",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/julies/wheat-crackers.webp",
    "description": "Toasted whole-wheat crackers with a wholesome nutty crunch."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Crackers",
    "name": "Golden Crackers (208g / 125g)",
    "slug": "golden-crackers-208g",
    "legacySlugs": [
      "golden-crackers"
    ],
    "flavour": "Classic Golden Cracker",
    "netWeight": "208 g (10 pcs) / 125 g (5 pcs)",
    "packsPerCarton": "12 packs (208g) · 24 packs (125g)",
    "image": "/products/pdf2026/julies/golden-crackers-208g.webp",
    "description": "Iconic flaky golden cream crackers for tea-time and savoury toppings."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Crackers",
    "name": "Butter Crackers",
    "slug": "butter-crackers",
    "flavour": "Rich Butter",
    "netWeight": "250 g (10 pcs/pack)",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/julies/butter-crackers.webp",
    "description": "Fragrant crisp crackers baked with rich butter flavour."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Crackers",
    "name": "Salty Crackers",
    "slug": "salty-crackers",
    "flavour": "Lightly Salted",
    "netWeight": "250 g (10 pcs/pack)",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/julies/salty-crackers.webp",
    "description": "Delicate savoury crackers lightly seasoned with sea salt."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Crackers",
    "name": "Veggie Crackers",
    "slug": "veggie-crackers",
    "flavour": "Garden Vegetables",
    "netWeight": "250 g (10 pcs/pack)",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/julies/veggie-crackers.webp",
    "description": "Crispy savoury crackers baked with real dehydrated vegetable bits."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Crackers",
    "name": "Cheese Crackers (200g)",
    "slug": "cheese-crackers-200g",
    "legacySlugs": [
      "cheese-crackers"
    ],
    "flavour": "Cheddar Cheese",
    "netWeight": "200 g (10 pcs/pack)",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/julies/cheese-crackers-200g.webp",
    "description": "Crisp cheesy crackers baked to a savoury golden finish."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Crackers",
    "name": "Sugar Crackers (132g Upright Pack)",
    "slug": "sugar-crackers-132g-upright",
    "flavour": "Lightly Sugared Cracker",
    "netWeight": "132 g (10 pcs/pack)",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/julies/sugar-crackers-132g-upright.webp",
    "description": "Compact 132 g upright convenience pack of crisp sugar-dusted crackers."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Crackers",
    "name": "Golden Crackers (125g Upright Pack)",
    "slug": "golden-crackers-125g-upright",
    "flavour": "Classic Golden Cracker",
    "netWeight": "125 g (10 pcs/pack)",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/julies/golden-crackers-125g-upright.webp",
    "description": "Compact 125 g upright convenience pack of classic golden crackers."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Sandwich Collection",
    "name": "Peanut Butter Sandwich",
    "slug": "peanut-butter-sandwich",
    "flavour": "Creamy Peanut Butter",
    "netWeight": "180 g / 90 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/peanut-butter-sandwich.webp",
    "description": "Julie's iconic golden baked biscuits paired with rich roasted peanut butter cream."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Sandwich Collection",
    "name": "Cheese Sandwich",
    "slug": "cheese-sandwich",
    "flavour": "Savoury Cheese",
    "netWeight": "168 g / 126 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/cheese-sandwich.webp",
    "description": "Crisp biscuits generously layered with tangy cheddar cheese cream."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Sandwich Collection",
    "name": "Sour Cream & Onion Sandwich",
    "slug": "sour-cream-and-onion-sandwich",
    "flavour": "Sour Cream & Onion",
    "netWeight": "140 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/sour-cream-and-onion-sandwich.webp",
    "description": "Tangy savoury cream sandwich biscuits in convenient 140 g trade packs."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Sandwich Collection",
    "name": "Sweet Chilli Cheese Sandwich",
    "slug": "sweet-chilli-cheese-sandwich",
    "flavour": "Sweet Chilli Cheese",
    "netWeight": "140 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/sweet-chilli-cheese-sandwich.webp",
    "description": "Bold sweet-and-savoury sandwich biscuits in 140 g retail packs."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Sandwich Collection",
    "name": "Banana Sandwich",
    "slug": "banana-sandwich",
    "flavour": "Sweet Banana Cream",
    "netWeight": "100 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/banana-sandwich.webp",
    "description": "Crisp golden biscuits filled with aromatic banana cream."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Sandwich Collection",
    "name": "Orange Sandwich",
    "slug": "orange-sandwich",
    "flavour": "Citrus Orange Cream",
    "netWeight": "100 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/orange-sandwich.webp",
    "description": "Light biscuits layered with zesty sweet orange cream."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Sandwich Collection",
    "name": "Dark Choco Vanilla Sandwich",
    "slug": "dark-choco-vanilla-sandwich",
    "flavour": "Dark Chocolate & Vanilla Cream",
    "netWeight": "120 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/julies/dark-choco-vanilla-sandwich.webp",
    "description": "Crunchy dark cocoa biscuits filled with smooth vanilla cream."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Tubs",
    "name": "Cheese Sticks Tub",
    "slug": "cheese-sticks-tub",
    "flavour": "Savoury Cheese Sticks",
    "netWeight": "360 g",
    "packsPerCarton": "12 tubs",
    "image": "/products/pdf2026/julies/cheese-sticks-tub.webp",
    "description": "Resealable 360 g sharing tub packed with crispy baked cheese sticks."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Tubs",
    "name": "Osborne Crackers Tub",
    "slug": "osborne-crackers-tub",
    "flavour": "Classic Osborne Crackers",
    "netWeight": "360 g",
    "packsPerCarton": "12 tubs",
    "image": "/products/pdf2026/julies/osborne-crackers-tub.webp",
    "description": "Resealable 360 g family tub of classic round Osborne crackers."
  },
  {
    "brandSlug": "julies",
    "subcategory": "Tubs",
    "name": "Cheese Crackers Tub",
    "slug": "cheese-crackers-tub",
    "flavour": "Baked Cheese Crackers",
    "netWeight": "360 g",
    "packsPerCarton": "12 tubs",
    "image": "/products/pdf2026/julies/cheese-crackers-tub.webp",
    "description": "Resealable 360 g sharing tub of golden baked cheese crackers."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Healthy Digestive Biscuits",
    "name": "Digestive Fibre Biscuits",
    "slug": "digestive-fibre-biscuits",
    "legacySlugs": [
      "digestive-original",
      "digestive-original-biscuits"
    ],
    "flavour": "Whole Wheat High Fibre",
    "netWeight": "300 g",
    "packsPerCarton": "24 boxes",
    "image": "/products/pdf2026/nabil/digestive-fibre-biscuits.webp",
    "description": "Crisp high-fibre wheat digestive biscuits baked in Oman in 7 stay-fresh packs."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Healthy Digestive Biscuits",
    "name": "Sugar Free Digestive Biscuits",
    "slug": "sugar-free-digestive-biscuits",
    "legacySlugs": [
      "digestive-sugar-free"
    ],
    "flavour": "Sugar Free Whole Wheat",
    "netWeight": "250 g",
    "packsPerCarton": "24 boxes",
    "image": "/products/pdf2026/nabil/sugar-free-digestive-biscuits.webp",
    "description": "Wholesome sugar-free digestive biscuits in 6 stay-fresh portion packs."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Healthy Digestive Biscuits",
    "name": "Nutgestive Almond + Cashew",
    "slug": "nutgestive-almond-cashew",
    "legacySlugs": [
      "nutgestive-almond-and-cashew",
      "nutgestive-almond-and-cashew-biscuits"
    ],
    "flavour": "Almond & Cashew",
    "netWeight": "40 g (12 pcs/pack)",
    "packsPerCarton": "12 boxes",
    "image": "/products/pdf2026/nabil/nutgestive-almond-cashew.webp",
    "description": "Nutty digestive biscuits enriched with roasted almonds and cashews."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Healthy Digestive Biscuits",
    "name": "Sugar Free Nutgestive Almond + Cashew",
    "slug": "sugar-free-nutgestive-almond-cashew",
    "legacySlugs": [
      "nutgestive-sugar-free"
    ],
    "flavour": "Sugar Free Almond & Cashew",
    "netWeight": "40 g (6 pcs/pack)",
    "packsPerCarton": "8 boxes",
    "image": "/products/pdf2026/nabil/sugar-free-nutgestive-almond-cashew.webp",
    "description": "Sugar-free digestive biscuits baked with crunchy almond and cashew pieces."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Relish Oat Cookies",
    "name": "Relish Cardamom & Oats",
    "slug": "relish-cardamom-and-oats",
    "flavour": "Cardamom & Oats",
    "netWeight": "42 g (12 / 24 pcs)",
    "packsPerCarton": "12 packs (12 pcs) · 6 packs (24 pcs)",
    "image": "/products/pdf2026/nabil/relish-cardamom-and-oats.webp",
    "description": "Fragrant green cardamom and crunchy rolled oat cookies."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Relish Oat Cookies",
    "name": "Relish Chocolate Chip & Oats",
    "slug": "relish-chocolate-chip-and-oats",
    "legacySlugs": [
      "relish-oat-cookies-chocolate-chips-and-oats"
    ],
    "flavour": "Chocolate Chip & Oats",
    "netWeight": "42 g (12 / 24 pcs)",
    "packsPerCarton": "12 packs (12 pcs) · 6 packs (24 pcs)",
    "image": "/products/pdf2026/nabil/relish-chocolate-chip-and-oats.webp",
    "description": "Wholesome oat cookies studded with rich chocolate chips."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Relish Oat Cookies",
    "name": "Relish Cashew, Pistachio & Oats",
    "slug": "relish-cashew-pistachio-and-oats",
    "flavour": "Cashew, Pistachio & Oats",
    "netWeight": "42 g (12 / 24 pcs)",
    "packsPerCarton": "12 packs (12 pcs) · 6 packs (24 pcs)",
    "image": "/products/pdf2026/nabil/relish-cashew-pistachio-and-oats.webp",
    "description": "Crunchy oat biscuits baked with roasted cashews and pistachios."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Relish Oat Cookies",
    "name": "Relish Cashew, Almond & Oats",
    "slug": "relish-cashew-almond-and-oats",
    "flavour": "Cashew, Almond & Oats",
    "netWeight": "42 g (12 / 24 pcs)",
    "packsPerCarton": "12 packs (12 pcs) · 6 packs (24 pcs)",
    "image": "/products/pdf2026/nabil/relish-cashew-almond-and-oats.webp",
    "description": "Rich nutty oat cookies crafted with cashews and almonds."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Relish Oat Cookies",
    "name": "Relish Butter & Oats",
    "slug": "relish-butter-and-oats",
    "flavour": "Butter & Oats",
    "netWeight": "42 g (12 pcs/pack)",
    "packsPerCarton": "12 packs",
    "image": "/products/pdf2026/nabil/relish-butter-and-oats.webp",
    "description": "Classic golden butter cookies blended with hearty natural oats."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Relish Oat Cookies",
    "name": "Relish Coconut & Oats",
    "slug": "relish-coconut-and-oats",
    "flavour": "Coconut & Oats",
    "netWeight": "42 g (12 / 24 pcs)",
    "packsPerCarton": "12 packs (12 pcs) · 6 packs (24 pcs)",
    "image": "/products/pdf2026/nabil/relish-coconut-and-oats.webp",
    "description": "Toasted coconut and natural oat cookies baked to a crisp finish."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Relish Oat Cookies",
    "name": "Relish Ginger, Honey & Oats",
    "slug": "relish-ginger-honey-and-oats",
    "flavour": "Ginger, Honey & Oats",
    "netWeight": "42 g (12 / 24 pcs)",
    "packsPerCarton": "12 packs (12 pcs) · 6 packs (24 pcs)",
    "image": "/products/pdf2026/nabil/relish-ginger-honey-and-oats.webp",
    "description": "Warm spiced ginger and golden honey oat cookies."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Relish Oat Cookies",
    "name": "Relish Coffee & Oats",
    "slug": "relish-coffee-and-oats",
    "flavour": "Roasted Coffee & Oats",
    "netWeight": "42 g (12 / 24 pcs)",
    "packsPerCarton": "12 packs (12 pcs) · 6 packs (24 pcs)",
    "image": "/products/pdf2026/nabil/relish-coffee-and-oats.webp",
    "description": "Aromatic roasted coffee cookies paired with crisp natural oats."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Relish Oat Cookies",
    "name": "Relish Cashew, Almond & Oats (No Added Sugar)",
    "slug": "relish-cashew-almond-oats-no-added-sugar",
    "flavour": "No Added Sugar · Cashew & Almond",
    "netWeight": "40 g (12 pcs/pack)",
    "packsPerCarton": "6 packs",
    "image": "/products/pdf2026/nabil/relish-cashew-almond-oats-no-added-sugar.webp",
    "description": "No-added-sugar oat cookies baked with crunchy cashews and almonds."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Maamoul Oman",
    "name": "Maamoul Oman Date Filled Cookies (16 Pcs Pack)",
    "slug": "maamoul-oman-16-pcs",
    "flavour": "Arabian Date Filled",
    "netWeight": "20 g × 16 pcs",
    "packsPerCarton": "8 Pack × 4 Box",
    "image": "/products/pdf2026/nabil/maamoul-oman-16-pcs.webp",
    "description": "Traditional Omani shortbread cookies filled with soft spiced date paste (16-piece pack)."
  },
  {
    "brandSlug": "nabil",
    "subcategory": "Maamoul Oman",
    "name": "Maamoul Oman Date Filled Cookies (10 Pcs Pack)",
    "slug": "maamoul-oman-10-pcs",
    "flavour": "Arabian Date Filled",
    "netWeight": "20 g × 10 pcs",
    "packsPerCarton": "8 Pack × 6 Box",
    "image": "/products/pdf2026/nabil/maamoul-oman-10-pcs.webp",
    "description": "Traditional Omani date-filled shortbread cookies in a convenient 10-piece retail pack."
  },
  {
    "brandSlug": "koko-kraft",
    "subcategory": "Chocolaty Dates",
    "name": "Chocolaty Dates — Almond (Dark Edition)",
    "slug": "chocolaty-dates-almond-dark-edition",
    "legacySlugs": [
      "chocolaty-dates-almond"
    ],
    "flavour": "Dark Chocolate & Almond",
    "netWeight": "1 kg",
    "packsPerCarton": "10 packs",
    "image": "/products/pdf2026/koko-kraft/chocolaty-dates-almond-dark-edition.webp",
    "description": "Arabian dates stuffed with whole roasted almonds and enrobed in rich dark chocolate."
  },
  {
    "brandSlug": "koko-kraft",
    "subcategory": "Chocolaty Dates",
    "name": "Chocolaty Dates — Lotus Biscuit",
    "slug": "chocolaty-dates-lotus-biscuit",
    "flavour": "Lotus Biscuit & Chocolate",
    "netWeight": "1 kg",
    "packsPerCarton": "10 packs",
    "image": "/products/pdf2026/koko-kraft/chocolaty-dates-lotus-biscuit.webp",
    "description": "Premium chocolate-coated dates filled with caramelised Lotus biscuit notes."
  },
  {
    "brandSlug": "koko-kraft",
    "subcategory": "Chocolaty Dates",
    "name": "Chocolaty Dates — Pista",
    "slug": "chocolaty-dates-pista",
    "flavour": "Pistachio & Chocolate",
    "netWeight": "1 kg",
    "packsPerCarton": "10 packs",
    "image": "/products/pdf2026/koko-kraft/chocolaty-dates-pista.webp",
    "description": "Sweet dates stuffed with crunchy pistachio and coated in silky chocolate."
  },
  {
    "brandSlug": "koko-kraft",
    "subcategory": "Chocolaty Dates",
    "name": "Chocolaty Dates — Orange Peel",
    "slug": "chocolaty-dates-orange-peel",
    "flavour": "Orange Peel & Chocolate",
    "netWeight": "1 kg",
    "packsPerCarton": "10 packs",
    "image": "/products/pdf2026/koko-kraft/chocolaty-dates-orange-peel.webp",
    "description": "Gourmet chocolate-enrobed dates accented with zesty candied orange peel."
  },
  {
    "brandSlug": "koko-kraft",
    "subcategory": "Chocolaty Dates",
    "name": "Chocolaty Dates — Almond (Golden Edition)",
    "slug": "chocolaty-dates-almond-golden-edition",
    "flavour": "Milk Chocolate & Almond",
    "netWeight": "1 kg",
    "packsPerCarton": "10 packs",
    "image": "/products/pdf2026/koko-kraft/chocolaty-dates-almond-golden-edition.webp",
    "description": "Golden-wrapped whole-almond stuffed dates coated in creamy milk chocolate."
  },
  {
    "brandSlug": "koko-kraft",
    "subcategory": "Chocolaty Dates",
    "name": "Chocolaty Dates — Almond (White Edition)",
    "slug": "chocolaty-dates-almond-white-edition",
    "flavour": "White Chocolate & Almond",
    "netWeight": "1 kg",
    "packsPerCarton": "10 packs",
    "image": "/products/pdf2026/koko-kraft/chocolaty-dates-almond-white-edition.webp",
    "description": "Whole roasted almond dates enrobed in smooth white chocolate."
  },
  {
    "brandSlug": "koko-kraft",
    "subcategory": "Chocolaty Dates",
    "name": "Chocolaty Dates — Coconut",
    "slug": "chocolaty-dates-coconut",
    "flavour": "Coconut & Chocolate",
    "netWeight": "1 kg",
    "packsPerCarton": "10 packs",
    "image": "/products/pdf2026/koko-kraft/chocolaty-dates-coconut.webp",
    "description": "Tender dates paired with tropical coconut and silky chocolate coating."
  },
  {
    "brandSlug": "koko-kraft",
    "subcategory": "Choco Dunes",
    "name": "Choco Dunes Coconut",
    "slug": "choco-dunes-coconut",
    "flavour": "Coconut Chocolate Bar",
    "netWeight": "1 × 5 kg",
    "packsPerCarton": "1 Carton",
    "image": "/products/pdf2026/koko-kraft/choco-dunes-coconut.webp",
    "description": "Dubai-crafted chocolate bars filled with creamy shredded coconut."
  },
  {
    "brandSlug": "koko-kraft",
    "subcategory": "Choco Dunes",
    "name": "Choco Dunes Kulfi",
    "slug": "choco-dunes-kulfi",
    "flavour": "Kulfi Chocolate Bar",
    "netWeight": "1 × 5 kg",
    "packsPerCarton": "1 Carton",
    "image": "/products/pdf2026/koko-kraft/choco-dunes-kulfi.webp",
    "description": "Velvety kulfi-flavoured cream centre wrapped in rich milk chocolate."
  },
  {
    "brandSlug": "koko-kraft",
    "subcategory": "Choco Dunes",
    "name": "Choco Dunes Nutty",
    "slug": "choco-dunes-nutty",
    "flavour": "Roasted Nutty Chocolate Bar",
    "netWeight": "1 × 5 kg",
    "packsPerCarton": "1 Carton",
    "image": "/products/pdf2026/koko-kraft/choco-dunes-nutty.webp",
    "description": "Crunchy roasted nut praline chocolate bars in 5 kg bulk trade cartons."
  },
  {
    "brandSlug": "koko-kraft",
    "subcategory": "Choco Dunes",
    "name": "Choco Dunes Pistachio Kunafa",
    "slug": "choco-dunes-pistachio-kunafa",
    "legacySlugs": [
      "choco-dunes-kunafa",
      "choco-dunes-pistachio-kunafa-milk-chocolate",
      "choco-dunes-arabian-kunafa-chocolate"
    ],
    "flavour": "Pistachio Kunafa Chocolate Bar",
    "netWeight": "1 × 5 kg",
    "packsPerCarton": "1 Carton",
    "image": "/products/pdf2026/koko-kraft/choco-dunes-pistachio-kunafa.webp",
    "description": "Signature Dubai pistachio kunafa chocolate bar with toasted kataifi crunch."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Cup Jelly & Pudding",
    "name": "Assorted Jelly (Nata de Coco)",
    "slug": "assorted-jelly-nata-de-coco",
    "legacySlugs": [
      "assorted-jelly-with-nata-de-coco"
    ],
    "flavour": "Assorted Fruit & Nata de Coco",
    "netWeight": "15 g × 20 Cups / 15 g × 100 Cups",
    "packsPerCarton": "24 Packs / 6 Packs",
    "image": "/products/pdf2026/captain-dolphin/assorted-jelly-nata-de-coco.webp",
    "description": "Assorted fruit cup jellies with chewy nata de coco cubes in 20-cup and 100-cup packs."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Cup Jelly & Pudding",
    "name": "Assorted Fruit Shape Pudding",
    "slug": "assorted-fruit-shape-pudding",
    "legacySlugs": [
      "assorted-fruit-shape-pudding-nata-de-coco"
    ],
    "flavour": "Assorted Fruit Pudding",
    "netWeight": "40 g × 40 Cups / 40 g × 24 Pcs",
    "packsPerCarton": "6 Jars / 10 Packs",
    "image": "/products/pdf2026/captain-dolphin/assorted-fruit-shape-pudding.webp",
    "description": "Playful fruit-shaped creamy puddings available in 40-cup display jars and 24-piece packs."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Cup Jelly & Pudding",
    "name": "Lychee Jelly (Nata de Coco)",
    "slug": "lychee-jelly-nata-de-coco",
    "flavour": "Lychee & Nata de Coco",
    "netWeight": "15 g × 20 Cups / 15 g × 100 Cups",
    "packsPerCarton": "24 Packs / 6 Packs",
    "image": "/products/pdf2026/captain-dolphin/lychee-jelly-nata-de-coco.webp",
    "description": "Fragrant lychee fruit jellies with chewy nata de coco cubes."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Cup Jelly & Pudding",
    "name": "Mixed Fruit Jelly with Nata de Coco",
    "slug": "mixed-fruit-jelly-nata-de-coco",
    "flavour": "Mixed Fruit & Nata de Coco",
    "netWeight": "32 g × 12 Cups",
    "packsPerCarton": "24 Bags",
    "image": "/products/pdf2026/captain-dolphin/mixed-fruit-jelly-nata-de-coco.webp",
    "description": "Generous 32 g mixed fruit cup jellies packed with nata de coco."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Cup Jelly & Pudding",
    "name": "Mango Jelly with Nata de Coco",
    "slug": "mango-jelly-nata-de-coco",
    "flavour": "Mango & Nata de Coco",
    "netWeight": "32 g × 12 Cups",
    "packsPerCarton": "24 Bags",
    "image": "/products/pdf2026/captain-dolphin/mango-jelly-nata-de-coco.webp",
    "description": "Tropical ripe mango cup jellies with tender nata de coco pieces."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Cup Jelly & Pudding",
    "name": "Assorted Pudding (3 Cups Set)",
    "slug": "assorted-pudding-3-cups",
    "flavour": "Assorted Fruit Pudding",
    "netWeight": "85 g × 3 Cups",
    "packsPerCarton": "32 Sets",
    "image": "/products/pdf2026/captain-dolphin/assorted-pudding-3-cups.webp",
    "description": "Chilled dessert 3-cup multipack of assorted Captain Dolphin fruit puddings."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Cup Jelly & Pudding",
    "name": "Assorted Pudding (6 Cups Set)",
    "slug": "assorted-pudding-6-cups",
    "flavour": "Assorted Fruit Pudding",
    "netWeight": "85 g × 6 Cups / 130 g × 6 Cups",
    "packsPerCarton": "16 Sets / 12 Sets",
    "image": "/products/pdf2026/captain-dolphin/assorted-pudding-6-cups.webp",
    "description": "Family 6-cup tray of assorted Captain Dolphin fruit puddings in 85 g and 130 g cup sizes."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Konjac Jelly Drinks",
    "category": "Beverages",
    "name": "Konjac Jelly Drink, Peach",
    "slug": "konjac-jelly-drink-peach",
    "flavour": "Peach",
    "netWeight": "130 g",
    "packsPerCarton": "4 boxes",
    "image": "/products/pdf2026/captain-dolphin/konjac-jelly-drink-peach.webp",
    "description": "Refreshing low-calorie squeezable konjac jelly pouch drink in juicy peach flavour."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Konjac Jelly Drinks",
    "category": "Beverages",
    "name": "Konjac Jelly Drink, Lychee",
    "slug": "konjac-jelly-drink-lychee",
    "flavour": "Lychee",
    "netWeight": "130 g",
    "packsPerCarton": "4 boxes",
    "image": "/products/pdf2026/captain-dolphin/konjac-jelly-drink-lychee.webp",
    "description": "Chilled squeezable konjac jelly pouch drink infused with sweet lychee."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Konjac Jelly Drinks",
    "category": "Beverages",
    "name": "Konjac Jelly Drink, Mango",
    "slug": "konjac-jelly-drink-mango",
    "flavour": "Mango",
    "netWeight": "130 g",
    "packsPerCarton": "4 boxes",
    "image": "/products/pdf2026/captain-dolphin/konjac-jelly-drink-mango.webp",
    "description": "Squeezable 130 g konjac jelly drink bursting with tropical mango flavour."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Yogurt Flavour Jelly & Pudding",
    "name": "Jelly, Lychee Yogurt Flavour",
    "slug": "jelly-lychee-yogurt-flavour",
    "flavour": "Lychee Yogurt",
    "netWeight": "32 g × 10 Cups",
    "packsPerCarton": "24 Bags",
    "image": "/products/pdf2026/captain-dolphin/jelly-lychee-yogurt-flavour.webp",
    "description": "Smooth yogurt-style nata de coco cup jelly in fragrant lychee flavour."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Yogurt Flavour Jelly & Pudding",
    "name": "Jelly, Strawberry Yogurt Flavour",
    "slug": "jelly-strawberry-yogurt-flavour",
    "flavour": "Strawberry Yogurt",
    "netWeight": "32 g × 10 Cups",
    "packsPerCarton": "24 Bags",
    "image": "/products/pdf2026/captain-dolphin/jelly-strawberry-yogurt-flavour.webp",
    "description": "Creamy yogurt-flavoured cup jellies with sweet strawberry and nata de coco."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Yogurt Flavour Jelly & Pudding",
    "name": "Jelly, Grape Yogurt Flavour",
    "slug": "jelly-grape-yogurt-flavour",
    "flavour": "Grape Yogurt",
    "netWeight": "32 g × 10 Cups",
    "packsPerCarton": "24 Bags",
    "image": "/products/pdf2026/captain-dolphin/jelly-grape-yogurt-flavour.webp",
    "description": "Refreshing grape yogurt cup jellies with chewy nata de coco."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Yogurt Flavour Jelly & Pudding",
    "name": "Pudding, Apple Yogurt Flavour",
    "slug": "pudding-apple-yogurt-flavour",
    "flavour": "Apple Yogurt",
    "netWeight": "32 g × 10 Cups",
    "packsPerCarton": "24 Bags",
    "image": "/products/pdf2026/captain-dolphin/pudding-apple-yogurt-flavour.webp",
    "description": "Silky yogurt pudding cups infused with crisp green apple and nata de coco."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Yogurt Flavour Jelly & Pudding",
    "name": "Pudding, Original Yogurt Flavour",
    "slug": "pudding-original-yogurt-flavour",
    "flavour": "Original Yogurt",
    "netWeight": "32 g × 10 Cups",
    "packsPerCarton": "24 Bags",
    "image": "/products/pdf2026/captain-dolphin/pudding-original-yogurt-flavour.webp",
    "description": "Classic tangy-sweet original yogurt pudding cups with nata de coco."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Yogurt Flavour Jelly & Pudding",
    "name": "Pudding, Banana Yogurt Flavour",
    "slug": "pudding-banana-yogurt-flavour",
    "flavour": "Banana Yogurt",
    "netWeight": "32 g × 10 Cups",
    "packsPerCarton": "24 Bags",
    "image": "/products/pdf2026/captain-dolphin/pudding-banana-yogurt-flavour.webp",
    "description": "Creamy banana yogurt pudding cups packed 10 cups per bag."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Konjac Jelly",
    "name": "Konjac Jelly, Mango",
    "slug": "konjac-jelly-mango",
    "legacySlugs": [
      "konjac-jelly-cup-mango"
    ],
    "flavour": "Mango",
    "netWeight": "20 g × 15 pcs/pack",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/captain-dolphin/konjac-jelly-mango.webp",
    "description": "15 individually wrapped bite-size mango konjac jelly pouches per pack."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Konjac Jelly",
    "name": "Konjac Jelly, Peach",
    "slug": "konjac-jelly-peach",
    "flavour": "Peach",
    "netWeight": "20 g × 15 pcs/pack",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/captain-dolphin/konjac-jelly-peach.webp",
    "description": "15 bite-size peach konjac jelly treats in a convenient sharing pack."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Konjac Jelly",
    "name": "Konjac Jelly, Grape",
    "slug": "konjac-jelly-grape",
    "flavour": "Grape",
    "netWeight": "20 g × 15 pcs/pack",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/captain-dolphin/konjac-jelly-grape.webp",
    "description": "15 juicy grape bite-size konjac jelly sachets per pack."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Konjac Jelly",
    "name": "Konjac Jelly, Lychee",
    "slug": "konjac-jelly-lychee",
    "flavour": "Lychee",
    "netWeight": "20 g × 15 pcs/pack",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/captain-dolphin/konjac-jelly-lychee.webp",
    "description": "15 sweet lychee bite-size konjac jelly pouches per pack."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Konjac Jelly",
    "name": "Konjac Jelly, Cola",
    "slug": "konjac-jelly-cola",
    "flavour": "Cola",
    "netWeight": "20 g × 15 pcs/pack",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/captain-dolphin/konjac-jelly-cola.webp",
    "description": "15 playful cola-flavoured bite-size konjac jelly pouches per pack."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Konjac Jelly",
    "name": "Konjac Jelly, Calamansi",
    "slug": "konjac-jelly-calamansi",
    "flavour": "Calamansi Citrus",
    "netWeight": "20 g × 15 pcs/pack",
    "packsPerCarton": "24 packs",
    "image": "/products/pdf2026/captain-dolphin/konjac-jelly-calamansi.webp",
    "description": "15 zesty Southeast Asian calamansi lime konjac jelly treats per pack."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Coco Cube",
    "name": "Nata de Coco Coco Cube, Original Flavor",
    "slug": "coco-cube-original",
    "flavour": "Original Coconut",
    "netWeight": "40 g × 5 Pcs",
    "packsPerCarton": "36 Bags",
    "image": "/products/pdf2026/captain-dolphin/coco-cube-original.webp",
    "description": "Chewy original nata de coco dessert cubes in 5-piece convenience bags."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Coco Cube",
    "name": "Nata de Coco Coco Cube, Lychee Flavor",
    "slug": "coco-cube-lychee",
    "flavour": "Lychee",
    "netWeight": "40 g × 5 Pcs",
    "packsPerCarton": "36 Bags",
    "image": "/products/pdf2026/captain-dolphin/coco-cube-lychee.webp",
    "description": "Sweet lychee-infused nata de coco cubes packed 5 pouches per bag."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Coco Cube",
    "name": "Nata de Coco Coco Cube, Grape Flavor",
    "slug": "coco-cube-grape",
    "flavour": "Grape",
    "netWeight": "40 g × 5 Pcs",
    "packsPerCarton": "36 Bags",
    "image": "/products/pdf2026/captain-dolphin/coco-cube-grape.webp",
    "description": "Fruity grape nata de coco cubes packed 5 pouches per bag."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Coco Cube",
    "name": "Nata de Coco Coco Cube, Apple Flavor",
    "slug": "coco-cube-apple",
    "flavour": "Apple",
    "netWeight": "40 g × 5 Pcs",
    "packsPerCarton": "36 Bags",
    "image": "/products/pdf2026/captain-dolphin/coco-cube-apple.webp",
    "description": "Crisp apple-flavoured nata de coco cubes in 5-piece trade bags."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Crystal Bubble",
    "name": "Crystal Bubble, Strawberry",
    "slug": "crystal-bubble-strawberry",
    "flavour": "Strawberry",
    "netWeight": "60 g × 3 Pcs / 60 g × 12 Pcs",
    "packsPerCarton": "24 Bags / 12 Packs",
    "image": "/products/pdf2026/captain-dolphin/crystal-bubble-strawberry.webp",
    "description": "Chewy strawberry crystal boba pearls for bubble tea, desserts and café toppings."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Crystal Bubble",
    "name": "Crystal Bubble, Lychee",
    "slug": "crystal-bubble-lychee",
    "flavour": "Lychee",
    "netWeight": "60 g × 3 Pcs / 60 g × 12 Pcs",
    "packsPerCarton": "24 Bags / 12 Packs",
    "image": "/products/pdf2026/captain-dolphin/crystal-bubble-lychee.webp",
    "description": "Translucent lychee crystal boba toppings for chilled drinks and ice creams."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Crystal Bubble",
    "name": "Crystal Bubble, Apple",
    "slug": "crystal-bubble-apple",
    "flavour": "Apple",
    "netWeight": "60 g × 3 Pcs / 60 g × 12 Pcs",
    "packsPerCarton": "24 Bags / 12 Packs",
    "image": "/products/pdf2026/captain-dolphin/crystal-bubble-apple.webp",
    "description": "Crisp green apple chewy crystal bubble pearls for beverages and desserts."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Crystal Bubble",
    "name": "Crystal Bubble, Grape",
    "slug": "crystal-bubble-grape",
    "flavour": "Grape",
    "netWeight": "60 g × 3 Pcs / 60 g × 12 Pcs",
    "packsPerCarton": "24 Bags / 12 Packs",
    "image": "/products/pdf2026/captain-dolphin/crystal-bubble-grape.webp",
    "description": "Sweet grape crystal bubble toppings ready to serve in drinks and parfaits."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Magic Balls",
    "name": "Magic Balls, Strawberry",
    "slug": "magic-balls-strawberry",
    "flavour": "Strawberry Popping Boba",
    "netWeight": "60 g × 3 Pcs / 60 g × 12 Pcs",
    "packsPerCarton": "24 Bags / 12 Packs",
    "image": "/products/pdf2026/captain-dolphin/magic-balls-strawberry.webp",
    "description": "Juice-filled strawberry popping boba pearls for drinks, yogurts and desserts."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Magic Balls",
    "name": "Magic Balls, Lychee",
    "slug": "magic-balls-lychee",
    "flavour": "Lychee Popping Boba",
    "netWeight": "60 g × 3 Pcs / 60 g × 12 Pcs",
    "packsPerCarton": "24 Bags / 12 Packs",
    "image": "/products/pdf2026/captain-dolphin/magic-balls-lychee.webp",
    "description": "Delicate lychee juice-bursting popping boba pearls for cafés and retail."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Magic Balls",
    "name": "Magic Balls, Apple",
    "slug": "magic-balls-apple",
    "flavour": "Apple Popping Boba",
    "netWeight": "60 g × 3 Pcs / 60 g × 12 Pcs",
    "packsPerCarton": "24 Bags / 12 Packs",
    "image": "/products/pdf2026/captain-dolphin/magic-balls-apple.webp",
    "description": "Refreshing apple popping boba spheres for mocktails, bubble teas and sundaes."
  },
  {
    "brandSlug": "captain-dolphin",
    "subcategory": "Magic Balls",
    "name": "Magic Balls, Grape",
    "slug": "magic-balls-grape",
    "flavour": "Grape Popping Boba",
    "netWeight": "60 g × 3 Pcs / 60 g × 12 Pcs",
    "packsPerCarton": "24 Bags / 12 Packs",
    "image": "/products/pdf2026/captain-dolphin/magic-balls-grape.webp",
    "description": "Vibrant grape popping boba spheres packed in 3-piece and 12-piece formats."
  },
  {
    "brandSlug": "milami-fudge",
    "subcategory": "Top Fruit Fudge",
    "name": "Top Fruit Fudge — Strawberry Flavor",
    "slug": "top-fruit-fudge-strawberry",
    "flavour": "Strawberry",
    "netWeight": "280 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/milami-fudge/top-fruit-fudge-strawberry.webp",
    "description": "Soft chewy strawberry fruit fudge candies packed in a 280 g sharing pouch."
  },
  {
    "brandSlug": "milami-fudge",
    "subcategory": "Top Fruit Fudge",
    "name": "Top Fruit Fudge — Mixed Fruit Flavor",
    "slug": "top-fruit-fudge-mixed-fruit",
    "flavour": "Mixed Fruit",
    "netWeight": "280 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/milami-fudge/top-fruit-fudge-mixed-fruit.webp",
    "description": "Assorted tropical and berry fruit soft fudge candies in a 280 g bag."
  },
  {
    "brandSlug": "milami-fudge",
    "subcategory": "Top Fruit Fudge",
    "name": "Top Fruit Fudge — Kiwi Fruit Flavor",
    "slug": "top-fruit-fudge-kiwi-fruit",
    "flavour": "Kiwi Fruit",
    "netWeight": "280 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/milami-fudge/top-fruit-fudge-kiwi-fruit.webp",
    "description": "Tangy-sweet kiwi fruit soft fudge candies in a 280 g retail pack."
  },
  {
    "brandSlug": "milami-fudge",
    "subcategory": "Top Fruit Fudge",
    "name": "Top Fruit Fudge — Black Grape Flavor",
    "slug": "top-fruit-fudge-black-grape",
    "flavour": "Black Grape",
    "netWeight": "280 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/milami-fudge/top-fruit-fudge-black-grape.webp",
    "description": "Rich black grape soft fruit fudge candies packed 280 g per bag."
  },
  {
    "brandSlug": "milami-fudge",
    "subcategory": "Top Fruit Fudge",
    "name": "Top Fruit Fudge — Mango Flavor",
    "slug": "top-fruit-fudge-mango",
    "flavour": "Mango",
    "netWeight": "280 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/milami-fudge/top-fruit-fudge-mango.webp",
    "description": "Lush ripe mango soft fruit fudge candies in a 280 g pouch."
  },
  {
    "brandSlug": "milami-fudge",
    "subcategory": "Top Fruit Fudge",
    "name": "Top Fruit Fudge — Green Grape Flavor",
    "slug": "top-fruit-fudge-green-grape",
    "flavour": "Green Grape",
    "netWeight": "280 g",
    "packsPerCarton": "24 Packs",
    "image": "/products/pdf2026/milami-fudge/top-fruit-fudge-green-grape.webp",
    "description": "Crisp green grape soft fruit fudge candies in a 280 g pouch."
  },
  {
    "brandSlug": "bika",
    "subcategory": "Mix 'n Shake",
    "name": "Mix 'n Shake Mexican Saucy BBQ",
    "slug": "mix-n-shake-mexican-saucy-bbq",
    "flavour": "Mexican Saucy BBQ",
    "netWeight": "70 g",
    "packsPerCarton": "24 cans",
    "image": "/products/pdf2026/bika/mix-n-shake-mexican-saucy-bbq.webp",
    "description": "Crunchy snack sticks in a shake-to-season canister with smoky Mexican BBQ spice."
  },
  {
    "brandSlug": "bika",
    "subcategory": "Mix 'n Shake",
    "name": "Mix 'n Shake Super Cheesy (70g)",
    "slug": "mix-n-shake-super-cheesy-70g",
    "legacySlugs": [
      "mix-n-shake-cheesy-cheese-balls"
    ],
    "flavour": "Super Cheesy Corn Balls",
    "netWeight": "70 g",
    "packsPerCarton": "24 cans",
    "image": "/products/pdf2026/bika/mix-n-shake-super-cheesy-70g.webp",
    "description": "Crunchy extruded cheese balls paired with rich seasoning in a 70 g shaker canister."
  },
  {
    "brandSlug": "bika",
    "subcategory": "Mix 'n Shake",
    "name": "Mix 'n Shake Sizzling Hot & Spicy",
    "slug": "mix-n-shake-sizzling-hot-and-spicy",
    "flavour": "Sizzling Hot & Spicy",
    "netWeight": "70 g",
    "packsPerCarton": "24 cans",
    "image": "/products/pdf2026/bika/mix-n-shake-sizzling-hot-and-spicy.webp",
    "description": "Fiery hot-and-spicy snack sticks inside an interactive 70 g shaker can."
  },
  {
    "brandSlug": "bika",
    "subcategory": "Mix 'n Shake",
    "name": "Mix 'n Shake Super Cheesy (60g Rings)",
    "slug": "mix-n-shake-super-cheesy-60g",
    "legacySlugs": [
      "mix-n-shake-cheesy-cheese-rings"
    ],
    "flavour": "Super Cheesy Rings",
    "netWeight": "60 g",
    "packsPerCarton": "24 cans",
    "image": "/products/pdf2026/bika/mix-n-shake-super-cheesy-60g.webp",
    "description": "Light cheesy snack rings in a 60 g Mix ’n Shake canister."
  },
  {
    "brandSlug": "bika",
    "subcategory": "FIKA Cheese Snacks",
    "name": "FIKA Cheese Corn Ball",
    "slug": "fika-cheese-corn-ball",
    "flavour": "Cheese Corn Ball",
    "netWeight": "80 g / 60 g",
    "packsPerCarton": "24 cans / 6 bags",
    "image": "/products/pdf2026/bika/fika-cheese-corn-ball.webp",
    "description": "Baked golden cheese corn balls available in 80 g canisters and 60 g packs."
  },
  {
    "brandSlug": "bika",
    "subcategory": "FIKA Cheese Snacks",
    "name": "FIKA Cheese Flavoured",
    "slug": "fika-cheese-flavoured",
    "flavour": "Cheese Flavoured Rings",
    "netWeight": "80 g / 60 g",
    "packsPerCarton": "24 cans / 6 bags",
    "image": "/products/pdf2026/bika/fika-cheese-flavoured.webp",
    "description": "Crunchy savoury cheese-flavoured ring snacks in 80 g canisters and 60 g bags."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Coffee Collection",
    "name": "Alicafe Indulgence Originale Instant",
    "slug": "alicafe-indulgence-originale-instant",
    "flavour": "Originale 3-in-1 Coffee",
    "netWeight": "18 g × 20 sticks",
    "packsPerCarton": "24 packs × 1 ctn",
    "image": "/products/pdf2026/alicafe/alicafe-indulgence-originale-instant.webp",
    "description": "Smooth indulgent 3-in-1 instant coffee blend crafted for rich café aroma."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Coffee Collection",
    "name": "Alicafe Indulgence Salted Caramel Instant",
    "slug": "alicafe-indulgence-salted-caramel-instant",
    "flavour": "Salted Caramel 3-in-1",
    "netWeight": "18 g × 20 sticks",
    "packsPerCarton": "24 packs × 1 ctn",
    "image": "/products/pdf2026/alicafe/alicafe-indulgence-salted-caramel-instant.webp",
    "description": "Velvety instant coffee premix swirled with sweet-savoury salted caramel."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Coffee Collection",
    "name": "Alicafe Indulgence Hazelnut Instant",
    "slug": "alicafe-indulgence-hazelnut-instant",
    "flavour": "Roasted Hazelnut 3-in-1",
    "netWeight": "18 g × 20 sticks",
    "packsPerCarton": "24 packs × 1 ctn",
    "image": "/products/pdf2026/alicafe/alicafe-indulgence-hazelnut-instant.webp",
    "description": "Aromatic roasted hazelnut 3-in-1 instant coffee sticks."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Coffee Collection",
    "name": "Alicafe French Roast Cappuccino Instant (Twin Pack)",
    "slug": "alicafe-french-roast-cappuccino-instant-twin-pack",
    "flavour": "French Roast Cappuccino",
    "netWeight": "25 g × 20 sticks",
    "packsPerCarton": "12 packs × 1 ctn",
    "image": "/products/pdf2026/alicafe/alicafe-french-roast-cappuccino-instant-twin-pack.webp",
    "description": "Frothy French roast cappuccino premix sticks in a value twin pack."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Coffee Collection",
    "name": "Alicafe Creamy White Coffee",
    "slug": "alicafe-creamy-white-coffee",
    "flavour": "Malaysian Creamy White Coffee",
    "netWeight": "30 g × 10 sticks",
    "packsPerCarton": "24 packs × 1 ctn",
    "image": "/products/pdf2026/alicafe/alicafe-creamy-white-coffee.webp",
    "description": "Authentic silky Malaysian-style white coffee premix sticks."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Coffee Collection",
    "name": "Alicafe Black Gold With Ginseng Instant",
    "slug": "alicafe-black-gold-with-ginseng-instant",
    "flavour": "Black Coffee & Ginseng",
    "netWeight": "2.5 g × 40 sticks",
    "packsPerCarton": "20 bags × 1 ctn",
    "image": "/products/pdf2026/alicafe/alicafe-black-gold-with-ginseng-instant.webp",
    "description": "Bold pure black instant coffee enriched with ginseng extract (40 sticks)."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Coffee Collection",
    "name": "Alicafe With Ginseng Instant",
    "slug": "alicafe-with-ginseng-instant",
    "flavour": "5-in-1 Coffee with Ginseng",
    "netWeight": "20 g × 20 sticks",
    "packsPerCarton": "20 bags × 1 ctn",
    "image": "/products/pdf2026/alicafe/alicafe-with-ginseng-instant.webp",
    "description": "Signature Malaysian instant coffee blended with energizing ginseng."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Coffee Collection",
    "name": "Alicafe Classic Instant",
    "slug": "alicafe-classic-instant",
    "flavour": "Classic 3-in-1 Coffee",
    "netWeight": "20 g × 20 sticks",
    "packsPerCarton": "24 packs × 1 ctn",
    "image": "/products/pdf2026/alicafe/alicafe-classic-instant.webp",
    "description": "Everyday balanced 3-in-1 classic instant coffee sticks."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Coffee Collection",
    "name": "Alicafe Signature French Roast Instant",
    "slug": "alicafe-signature-french-roast-instant",
    "flavour": "Signature French Roast",
    "netWeight": "22 g × 30 sticks",
    "packsPerCarton": "12 bags × 1 ctn",
    "image": "/products/pdf2026/alicafe/alicafe-signature-french-roast-instant.webp",
    "description": "Rich dark-roasted French roast 3-in-1 coffee in a 30-stick bag."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Coffee Collection",
    "name": "Alicafe Classic French Roast Coffee Instant",
    "slug": "alicafe-classic-french-roast-coffee-instant",
    "flavour": "Classic French Roast",
    "netWeight": "18.5 g × 20 sticks",
    "packsPerCarton": "20 packs × 1 ctn",
    "image": "/products/pdf2026/alicafe/alicafe-classic-french-roast-coffee-instant.webp",
    "description": "Full-bodied classic French roast 3-in-1 coffee sticks."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Coffee Collection",
    "name": "Alicafe Italian Roast 3 In 1 Instant Coffee",
    "slug": "alicafe-italian-roast-3-in-1-instant-coffee",
    "flavour": "Italian Roast 3-in-1",
    "netWeight": "16.5 g × 30 sticks",
    "packsPerCarton": "16 packs × 1 ctn",
    "image": "/products/pdf2026/alicafe/alicafe-italian-roast-3-in-1-instant-coffee.webp",
    "description": "Intense espresso-inspired Italian roast 3-in-1 instant coffee sticks."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Instant Tea Collection",
    "name": "AliTEA With Ginseng 5 In 1 Instant",
    "slug": "alitea-with-ginseng-5-in-1-instant",
    "flavour": "Milk Tea with Ginseng",
    "netWeight": "20 g × 18 sticks",
    "packsPerCarton": "20 bags × 1 ctn",
    "image": "/products/pdf2026/alicafe/alitea-with-ginseng-5-in-1-instant.webp",
    "description": "Creamy instant 5-in-1 milk tea infused with ginseng extract."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Instant Tea Collection",
    "name": "AliTEA Classic Instant (Free 5 Sticks)",
    "slug": "alitea-classic-instant-free-5-sticks",
    "flavour": "Classic 3-in-1 Milk Tea",
    "netWeight": "20 g × 25+5 sticks",
    "packsPerCarton": "20 packs × 1 ctn",
    "image": "/products/pdf2026/alicafe/alitea-classic-instant-free-5-sticks.webp",
    "description": "Smooth Malaysian-style classic teh tarik 3-in-1 instant tea value pack."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Instant Tea Collection",
    "name": "AliTEA Signature Cardamom Instant",
    "slug": "alitea-signature-cardamom-instant",
    "flavour": "Cardamom Karak Tea",
    "netWeight": "23 g × 20 sticks",
    "packsPerCarton": "30 packs × 1 ctn",
    "image": "/products/pdf2026/alicafe/alitea-signature-cardamom-instant.webp",
    "description": "Aromatic spiced cardamom milk tea premix sticks."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Instant Tea Collection",
    "name": "AliTEA Signature Ginger Tea XTRA VALUE Instant",
    "slug": "alitea-signature-ginger-tea-xtra-value-instant",
    "flavour": "Spiced Ginger Tea",
    "netWeight": "20 g × 20+5 sticks",
    "packsPerCarton": "24 packs × 1 ctn",
    "image": "/products/pdf2026/alicafe/alitea-signature-ginger-tea-xtra-value-instant.webp",
    "description": "Warming signature ginger milk tea premix in an extra-value 20+5 stick pack."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Frenché Roast RTD Coffee",
    "name": "RTD French Roast Originale",
    "slug": "rtd-french-roast-originale",
    "flavour": "Originale Milk Coffee",
    "netWeight": "240 ml",
    "packsPerCarton": "24 cans × 1 carton",
    "image": "/products/pdf2026/alicafe/rtd-french-roast-originale.webp",
    "description": "Ready-to-drink chilled Frenché Roast originale milk coffee in a 240 ml sleek can."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Frenché Roast RTD Coffee",
    "name": "RTD French Roast Tiramisu",
    "slug": "rtd-french-roast-tiramisu",
    "flavour": "Tiramisu Cappuccino",
    "netWeight": "240 ml",
    "packsPerCarton": "24 cans × 1 ctn",
    "image": "/products/pdf2026/alicafe/rtd-french-roast-tiramisu.webp",
    "description": "Ready-to-drink tiramisu cappuccino milk coffee in a 240 ml can."
  },
  {
    "brandSlug": "alicafe",
    "subcategory": "Frenché Roast RTD Coffee",
    "name": "RTD French Roast Salted Caramel",
    "slug": "rtd-french-roast-salted-caramel",
    "flavour": "Salted Caramel Latte",
    "netWeight": "240 ml",
    "packsPerCarton": "24 cans × 1 ctn",
    "image": "/products/pdf2026/alicafe/rtd-french-roast-salted-caramel.webp",
    "description": "Ready-to-drink salted caramel latte milk coffee in a 240 ml can."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, Apple",
    "slug": "basil-seed-drink-apple",
    "flavour": "Apple",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-apple.webp",
    "description": "Refreshing Thai glass-bottle basil seed beverage infused with apple flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, Orange",
    "slug": "basil-seed-drink-orange",
    "flavour": "Orange",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-orange.webp",
    "description": "Refreshing Thai glass-bottle basil seed beverage infused with orange flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, Mix Fruit",
    "slug": "basil-seed-drink-mix-fruit",
    "flavour": "Mix Fruit",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-mix-fruit.webp",
    "description": "Refreshing Thai glass-bottle basil seed beverage infused with mix fruit flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, Mango",
    "slug": "basil-seed-drink-mango",
    "flavour": "Mango",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-mango.webp",
    "description": "Refreshing Thai glass-bottle basil seed beverage infused with mango flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, Lychee",
    "slug": "basil-seed-drink-lychee",
    "flavour": "Lychee",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-lychee.webp",
    "description": "Refreshing Thai glass-bottle basil seed beverage infused with lychee flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, Kiwi",
    "slug": "basil-seed-drink-kiwi",
    "flavour": "Kiwi",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-kiwi.webp",
    "description": "Refreshing Thai glass-bottle basil seed beverage infused with kiwi flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, Passion Fruit",
    "slug": "basil-seed-drink-passion-fruit",
    "flavour": "Passion Fruit",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-passion-fruit.webp",
    "description": "Refreshing Thai glass-bottle basil seed beverage infused with passion fruit flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, Red Grape",
    "slug": "basil-seed-drink-red-grape",
    "legacySlugs": [
      "red-grape-basil-seed-drink"
    ],
    "flavour": "Red Grape",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-red-grape.webp",
    "description": "Refreshing Thai glass-bottle basil seed beverage infused with red grape flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, Pineapple",
    "slug": "basil-seed-drink-pineapple",
    "flavour": "Pineapple",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-pineapple.webp",
    "description": "Refreshing Thai glass-bottle basil seed beverage infused with pineapple flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, Pomegranate",
    "slug": "basil-seed-drink-pomegranate",
    "flavour": "Pomegranate",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-pomegranate.webp",
    "description": "Ruby pomegranate Thai beverage suspended with hydrating basil seeds."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, White Grape",
    "slug": "basil-seed-drink-white-grape",
    "flavour": "White Grape",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-white-grape.webp",
    "description": "Crisp white grape refreshment packed with natural basil seeds in a 290 ml glass bottle."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, Watermelon",
    "slug": "basil-seed-drink-watermelon",
    "flavour": "Watermelon",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-watermelon.webp",
    "description": "Cooling summer watermelon basil seed drink in a 290 ml glass bottle."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, Blueberry",
    "slug": "basil-seed-drink-blueberry",
    "flavour": "Blueberry",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-blueberry.webp",
    "description": "Vibrant blueberry-flavoured Thai basil seed drink in a 290 ml bottle."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Basil Seed Drink",
    "name": "Basil Seed Drink, Strawberry",
    "slug": "basil-seed-drink-strawberry",
    "flavour": "Strawberry",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/basil-seed-drink-strawberry.webp",
    "description": "Sweet strawberry basil seed drink imported from Thailand."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Water",
    "name": "Coconut Water with Pulp",
    "slug": "coconut-water-with-pulp",
    "legacySlugs": [
      "water-pulp"
    ],
    "flavour": "Young Coconut Water & Pulp",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-water-with-pulp.webp",
    "description": "Naturally refreshing Thai coconut water filled with tender coconut pulp pieces."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Milk Drink",
    "name": "Coconut Milk Drink, Mango",
    "slug": "coconut-milk-drink-mango",
    "flavour": "Mango",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-milk-drink-mango.webp",
    "description": "Creamy Thai coconut milk beverage with chewy nata de coco in mango flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Milk Drink",
    "name": "Coconut Milk Drink, Banana",
    "slug": "coconut-milk-drink-banana",
    "flavour": "Banana",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-milk-drink-banana.webp",
    "description": "Creamy Thai coconut milk beverage with chewy nata de coco in banana flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Milk Drink",
    "name": "Coconut Milk Drink, Original",
    "slug": "coconut-milk-drink-original",
    "legacySlugs": [
      "coconut-milk-drink-with-nata-de-coco-original"
    ],
    "flavour": "Original Coconut",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-milk-drink-original.webp",
    "description": "Creamy Thai coconut milk beverage with chewy nata de coco in original coconut flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Milk Drink",
    "name": "Coconut Milk Drink, Melon",
    "slug": "coconut-milk-drink-melon",
    "flavour": "Melon",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-milk-drink-melon.webp",
    "description": "Creamy Thai coconut milk beverage with chewy nata de coco in melon flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Milk Drink",
    "name": "Coconut Milk Drink, Strawberry",
    "slug": "coconut-milk-drink-strawberry",
    "flavour": "Strawberry",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-milk-drink-strawberry.webp",
    "description": "Creamy Thai coconut milk beverage with chewy nata de coco in strawberry flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Milk Drink",
    "name": "Coconut Milk Drink, Pineapple",
    "slug": "coconut-milk-drink-pineapple",
    "flavour": "Pineapple",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-milk-drink-pineapple.webp",
    "description": "Creamy Thai coconut milk beverage with chewy nata de coco in pineapple flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Milk Drink",
    "name": "Coconut Milk Drink, White Peach",
    "slug": "coconut-milk-drink-white-peach",
    "flavour": "White Peach",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-milk-drink-white-peach.webp",
    "description": "Creamy Thai coconut milk beverage with chewy nata de coco in white peach flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Milk Drink",
    "name": "Coconut Milk Drink, Pistachio",
    "slug": "coconut-milk-drink-pistachio",
    "flavour": "Pistachio",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-milk-drink-pistachio.webp",
    "description": "Creamy Thai coconut milk beverage with chewy nata de coco in pistachio flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Milk Drink",
    "name": "Coconut Milk Drink, Blueberry",
    "slug": "coconut-milk-drink-blueberry",
    "flavour": "Blueberry",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-milk-drink-blueberry.webp",
    "description": "Creamy Thai coconut milk beverage with chewy nata de coco in blueberry flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Milk Drink",
    "name": "Coconut Milk Drink, Mocha",
    "slug": "coconut-milk-drink-mocha",
    "flavour": "Mocha",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-milk-drink-mocha.webp",
    "description": "Creamy Thai coconut milk drink with nata de coco in mocha flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Milk Drink",
    "name": "Coconut Milk Drink, Papaya",
    "slug": "coconut-milk-drink-papaya",
    "flavour": "Papaya",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-milk-drink-papaya.webp",
    "description": "Creamy Thai coconut milk drink with nata de coco in papaya flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Milk Drink",
    "name": "Coconut Milk Drink, Chocolate",
    "slug": "coconut-milk-drink-chocolate",
    "flavour": "Chocolate",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-milk-drink-chocolate.webp",
    "description": "Creamy Thai coconut milk drink with nata de coco in chocolate flavour."
  },
  {
    "brandSlug": "coco-royal",
    "subcategory": "Coconut Milk Drink",
    "name": "Coconut Milk Drink, Durian Flavour",
    "slug": "coconut-milk-drink-durian",
    "flavour": "Durian",
    "netWeight": "290 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/coco-royal/coconut-milk-drink-durian.webp",
    "description": "Authentic Southeast Asian durian-flavoured coconut milk drink with nata de coco."
  },
  {
    "brandSlug": "milami-jelly-drink",
    "subcategory": "Juicy Crush Jelly Drinks",
    "name": "Juicy Crush, Grape",
    "slug": "juicy-crush-grape",
    "flavour": "Grape",
    "netWeight": "320 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/milami-jelly-drink/juicy-crush-grape.webp",
    "description": "Chilled Thai grape fruit jelly drink with nata de coco in a 320 ml bottle."
  },
  {
    "brandSlug": "milami-jelly-drink",
    "subcategory": "Juicy Crush Jelly Drinks",
    "name": "Juicy Crush, Orange",
    "slug": "juicy-crush-orange",
    "flavour": "Orange",
    "netWeight": "320 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/milami-jelly-drink/juicy-crush-orange.webp",
    "description": "Chilled Thai orange fruit jelly drink with nata de coco in a 320 ml bottle."
  },
  {
    "brandSlug": "milami-jelly-drink",
    "subcategory": "Juicy Crush Jelly Drinks",
    "name": "Juicy Crush, Strawberry",
    "slug": "juicy-crush-strawberry",
    "flavour": "Strawberry",
    "netWeight": "320 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/milami-jelly-drink/juicy-crush-strawberry.webp",
    "description": "Chilled Thai strawberry fruit jelly drink with nata de coco in a 320 ml bottle."
  },
  {
    "brandSlug": "milami-jelly-drink",
    "subcategory": "Juicy Crush Jelly Drinks",
    "name": "Juicy Crush, Blueberry",
    "slug": "juicy-crush-blueberry",
    "flavour": "Blueberry",
    "netWeight": "320 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/milami-jelly-drink/juicy-crush-blueberry.webp",
    "description": "Chilled Thai blueberry fruit jelly drink with nata de coco in a 320 ml bottle."
  },
  {
    "brandSlug": "milami-jelly-drink",
    "subcategory": "Juicy Crush Jelly Drinks",
    "name": "Juicy Crush, Lychee",
    "slug": "juicy-crush-lychee",
    "flavour": "Lychee",
    "netWeight": "320 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/milami-jelly-drink/juicy-crush-lychee.webp",
    "description": "Chilled Thai lychee fruit jelly drink with nata de coco in a 320 ml bottle."
  },
  {
    "brandSlug": "milami-jelly-drink",
    "subcategory": "Juicy Crush Jelly Drinks",
    "name": "Juicy Crush, Mango",
    "slug": "juicy-crush-mango",
    "flavour": "Mango",
    "netWeight": "320 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/milami-jelly-drink/juicy-crush-mango.webp",
    "description": "Chilled Thai mango fruit jelly drink with nata de coco in a 320 ml bottle."
  },
  {
    "brandSlug": "milami-jelly-drink",
    "subcategory": "Juicy Crush Jelly Drinks",
    "name": "Juicy Crush, Melon",
    "slug": "juicy-crush-melon",
    "flavour": "Melon",
    "netWeight": "320 ml",
    "packsPerCarton": "24 bottles",
    "image": "/products/pdf2026/milami-jelly-drink/juicy-crush-melon.webp",
    "description": "Chilled Thai melon fruit jelly drink with nata de coco in a 320 ml bottle."
  }
];

const brandMap = new Map(CATALOGUE_BRANDS.map((brand) => [brand.slug, brand]));

export const CATALOGUE_PRODUCTS: CatalogueProduct[] = RAW_CATALOGUE_SEEDS.map((seed) => {
  const brand = brandMap.get(seed.brandSlug);
  if (!brand) {
    throw new Error(`Unknown brandSlug in catalogue seed: ${seed.brandSlug}`);
  }
  const id = `${brand.slug}__${seed.slug}`;
  return {
    id,
    slug: seed.slug,
    legacySlugs: seed.legacySlugs,
    brandId: brand.id,
    brandSlug: brand.slug,
    brandName: brand.name,
    name: seed.name,
    category: seed.category ?? brand.mainCategories[0],
    subcategory: seed.subcategory,
    country: brand.country,
    flavour: seed.flavour,
    netWeight: seed.netWeight,
    packsPerCarton: seed.packsPerCarton,
    image: seed.image,
    imageSource: 'Official Ratan Impex Product Catalogue PDF',
    description: seed.description,
    available: true,
  };
});

export function getCatalogueBrandBySlug(slug: string): CatalogueBrand | undefined {
  if (slug === 'milami') {
    return CATALOGUE_BRANDS.find((b) => b.slug === 'milami-jelly-drink');
  }
  return CATALOGUE_BRANDS.find((b) => b.slug === slug);
}

export function getCatalogueBrandByName(name: string): CatalogueBrand | undefined {
  const lower = name.toLowerCase();
  if (lower === 'milami') {
    return CATALOGUE_BRANDS.find((b) => b.slug === 'milami-jelly-drink');
  }
  return CATALOGUE_BRANDS.find((b) => b.name.toLowerCase() === lower);
}

export function getCatalogueProductById(id: string): CatalogueProduct | undefined {
  return CATALOGUE_PRODUCTS.find((item) => item.id === id);
}

export function getCatalogueProductBySlugs(
  brandSlug: string,
  productSlug: string,
): CatalogueProduct | undefined {
  const normalizedBrandSlug = brandSlug === 'milami' ? 'milami-jelly-drink' : brandSlug;
  const product = CATALOGUE_PRODUCTS.find(
    (item) =>
      item.brandSlug === normalizedBrandSlug &&
      (item.slug === productSlug || item.legacySlugs?.includes(productSlug)),
  );
  if (product) return product;

  if (brandSlug === 'milami' && productSlug === 'cream-fudge') {
    const chikoFudge = CATALOGUE_PRODUCTS.find(
      (item) => item.brandSlug === 'chiko' && item.slug === 'chiko-cream-fudge',
    );
    if (chikoFudge) return chikoFudge;
  }

  return undefined;
}

export function getProductsByBrandSlug(brandSlug: string): CatalogueProduct[] {
  const normalizedBrandSlug = brandSlug === 'milami' ? 'milami-jelly-drink' : brandSlug;
  return CATALOGUE_PRODUCTS.filter((item) => item.brandSlug === normalizedBrandSlug);
}

export function getSubcategoriesForBrand(brandSlug?: string): string[] {
  const normalizedBrandSlug = brandSlug === 'milami' ? 'milami-jelly-drink' : brandSlug;
  const subset = CATALOGUE_PRODUCTS.filter((item) => {
    if (normalizedBrandSlug && item.brandSlug !== normalizedBrandSlug) return false;
    return true;
  });
  return Array.from(new Set(subset.map((item) => item.subcategory)));
}
