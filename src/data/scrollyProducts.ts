import sequenceManifest from './sequenceManifest.json';
import { EDITORIAL_IMAGES } from './brands';

export interface ScrollyProduct {
  id: string;
  brandSlug: string;
  productSlug: string;
  brandName: string;
  name: string;
  shortLabel: string;
  subName: string;
  description: string;
  frames: string[];
  keyframeSrc: string;
  detailImageSrc: string;
  themeColor: string;
  accentTextColor: string;
  gradient: string;
  features: string[];
  stats: { label: string; val: string }[];
  section1: { title: string; subtitle: string };
  section2: { title: string; subtitle: string };
  section3: { title: string; subtitle: string };
  section4: { title: string; subtitle: string };
  detailsSection: { title: string; description: string; imageAlt: string };
  freshnessSection: { title: string; description: string };
  buyNowSection: {
    priceLabel: string;
    unit: string;
    processingParams: string[];
    deliveryPromise: string;
    returnPolicy: string;
  };
}

export const scrollyProducts: ScrollyProduct[] = [
  {
    id: 'coco-royal-red-grape',
    brandSlug: 'coco-royal',
    productSlug: 'red-grape-basil-seed-drink',
    brandName: 'Coco Royal',
    name: 'Red Grape Basil Seed Drink',
    shortLabel: 'Red Grape',
    subName: 'Basil seed refreshment.',
    description: 'Basil Seed Drink · Red Grape Flavour · Glass Bottle',
    frames: sequenceManifest.cocoRoyalRedGrape,
    keyframeSrc: '/assets/aistudio/ezgif-frame-198_b0377d01.jpg',
    detailImageSrc: EDITORIAL_IMAGES.horecaTable,
    themeColor: '#E5254B',
    accentTextColor: '#FFD84A',
    gradient: 'linear-gradient(135deg, #3A0A19 0%, #6F142F 50%, #1F060E 100%)',
    features: ['Basil Seed Drink', 'Red Grape', 'Glass Bottle'],
    stats: [
      { label: 'Range', val: 'Basil Seed' },
      { label: 'Variant', val: 'Red Grape' },
      { label: 'Channel', val: 'Pan-India' },
    ],
    section1: {
      title: 'Coco Royal.',
      subtitle: 'Basil seed drink with Red Grape.',
    },
    section2: {
      title: 'Cool, juicy and full of texture.',
      subtitle: 'Plump hydrated basil seeds suspended in chilled red grape refreshment.',
    },
    section3: {
      title: 'Built for chillers and cafés.',
      subtitle: 'Clear glass bottle packaging that stands out on store shelves and café counters.',
    },
    section4: {
      title: 'Brought to India by Ratan Impex.',
      subtitle: 'Available for retail and wholesale orders.',
    },
    detailsSection: {
      title: 'Refreshing Drinks for Everyday Demand',
      description:
        'Coco Royal brings together tropical coconut milk drinks with nata de coco and fruit basil seed drinks like Red Grape. Supplied in clear glass bottles from our Hyderabad hub.',
      imageAlt: 'Coco Royal Red Grape glass bottle presentation',
    },
    freshnessSection: {
      title: 'Careful Handling from Warehouse to Shelf',
      description:
        'Every carton is packed to protect glass bottles and keep labels clean from arrival to store shelf.',
    },
    buyNowSection: {
      priceLabel: 'Trade Pricing on Enquiry',
      unit: 'Retailers · Wholesalers · HORECA',
      processingParams: ['Imported Beverage', 'Supplied Across India', 'MOQ Confirmed on Enquiry'],
      deliveryPromise:
        'Dispatched across India from Goshamahal, Hyderabad. Call +91 80747 05165 (Mon–Sat, 10 AM–6 PM) for case details.',
      returnPolicy:
        'Batch details and trade terms confirmed clearly before dispatch.',
    },
  },
  {
    id: 'chiko-cream-fudge',
    brandSlug: 'chiko',
    productSlug: 'cream-fudge',
    brandName: 'Chiko',
    name: 'Milami / Chiko Cream Fudge',
    shortLabel: 'Cream Fudge',
    subName: "Poland's traditional recipe.",
    description: "Cream Fudge · Poland's Traditional Recipe · Clear-Window Pouch",
    frames: sequenceManifest.chikoCreamFudge,
    keyframeSrc: '/assets/aistudio/ezgif-frame-149_46b3fc0d.jpg',
    detailImageSrc: EDITORIAL_IMAGES.coldChainFleet,
    themeColor: '#B45309',
    accentTextColor: '#FFD84A',
    gradient: 'linear-gradient(135deg, #5C2E09 0%, #9A4E10 50%, #361804 100%)',
    features: ['Cream Fudge', 'Made in Poland', 'Wrapped Squares'],
    stats: [
      { label: 'Origin', val: 'Poland' },
      { label: 'Style', val: 'Cream Fudge' },
      { label: 'Format', val: 'Window Pack' },
    ],
    section1: {
      title: 'Cream Fudge.',
      subtitle: "Poland's traditional recipe.",
    },
    section2: {
      title: 'Soft, creamy and slowly cooked.',
      subtitle: 'Rich golden fudge cubes, individually wrapped so every piece stays fresh.',
    },
    section3: {
      title: 'Easy to spot on the shelf.',
      subtitle: 'Warm amber stand-up pouch co-marked Milami and Chiko with a clear front window.',
    },
    section4: {
      title: 'Milami & Chiko Cream Fudge.',
      subtitle: 'Supplied across India by Ratan Impex Pvt. Ltd.',
    },
    detailsSection: {
      title: 'Traditional Polish Cream Fudge',
      description:
        "Made to Poland's traditional fudge recipe, each wrapped dairy-caramel cube sits inside a clear-window Milami / Chiko pouch—a popular pick for everyday treats and festive gifting.",
      imageAlt: 'Cream Fudge Poland traditional recipe pouch',
    },
    freshnessSection: {
      title: 'Ready for Store Displays',
      description:
        'The clear front window shows off the individually wrapped fudge pieces right on supermarket and local retail shelves.',
    },
    buyNowSection: {
      priceLabel: 'Trade Pricing on Enquiry',
      unit: 'Retailers · Wholesalers · HORECA',
      processingParams: ['Made in Poland', 'Individually Wrapped', 'Supplied Across India'],
      deliveryPromise:
        'Shipped across India from our Goshamahal, Hyderabad office for retail and wholesale orders.',
      returnPolicy:
        'Call +91 80747 05165 or write to customercare@ratanimpex.com for carton sizes and trade rates.',
    },
  },
  {
    id: 'julies-lemond-cheddar',
    brandSlug: 'julies',
    productSlug: 'le-mond-cheddar-cheese-puff-sandwich',
    brandName: "Julie's",
    name: 'Le-mond Cheddar Cheese Puff Sandwich',
    shortLabel: 'Le-mond Cheddar',
    subName: 'Flaky puff biscuits with cheddar cheese cream.',
    description: 'Cheddar Cheese Puff Sandwich · 180g (10 Convenience Packs)',
    frames: sequenceManifest.juliesLemondCheddar,
    keyframeSrc: '/assets/aistudio/ezgif-frame-198_798efe88.jpg',
    detailImageSrc: EDITORIAL_IMAGES.retailAisle,
    themeColor: '#D97706',
    accentTextColor: '#FFD84A',
    gradient: 'linear-gradient(135deg, #4B3308 0%, #8A610C 58%, #3B2705 100%)',
    features: ['Cheddar Cream', '10 Convenience Packs', 'Tea-Time Favourite'],
    stats: [
      { label: 'Pack Size', val: '180g / 10s' },
      { label: 'Flavour', val: 'Cheddar Cheese' },
      { label: 'Channel', val: 'Pan-India' },
    ],
    section1: {
      title: "Julie's Le-mond.",
      subtitle: 'Light puff biscuits with rich cheddar cheese cream.',
    },
    section2: {
      title: 'Crisp, savoury and baked golden.',
      subtitle: 'Airy oven-baked crackers layered with smooth, real cheddar cheese filling.',
    },
    section3: {
      title: '10 handy packs inside every pouch.',
      subtitle: 'Individually sealed inner packs keep every biscuit crisp from first bite to last.',
    },
    section4: {
      title: "Julie's Le-mond Cheddar Cheese.",
      subtitle: 'Imported and supplied across India by Ratan Impex Pvt. Ltd.',
    },
    detailsSection: {
      title: 'A Consistent Crowd-Pleaser on Biscuit Shelves',
      description:
        "Julie's Le-mond Cheddar Cheese Puff Sandwich pairs light, flaky golden crackers with savoury cheddar cream inside a 180g multipack holding 10 individual convenience packs.",
      imageAlt: "Julie's Le-mond Cheddar Cheese Puff Sandwich 180g pack",
    },
    freshnessSection: {
      title: 'Portion-Sealed for Crispness',
      description:
        'Ten sealed inner packs help supermarkets, neighbourhood grocers and office pantries stock a fast-moving tea-time biscuit with strong repeat demand.',
    },
    buyNowSection: {
      priceLabel: 'Trade Pricing on Enquiry',
      unit: 'Retailers · Wholesalers · HORECA',
      processingParams: ['180g (10 Inner Packs)', 'Supplied Across India', 'MOQ Confirmed on Enquiry'],
      deliveryPromise:
        'Dispatched across India from our Goshamahal, Hyderabad warehouse. Call +91 80747 05165 for carton quantities.',
      returnPolicy:
        'Trade rates, shelf life and case counts confirmed directly with your account contact.',
    },
  },
  {
    id: 'captain-dolphin-assorted-jelly',
    brandSlug: 'captain-dolphin',
    productSlug: 'assorted-jelly-with-nata-de-coco',
    brandName: 'Captain Dolphin',
    name: 'Assorted Jelly With Nata-De-Coco',
    shortLabel: 'Fruit Jelly',
    subName: 'Assorted fruit cups with chewy nata de coco.',
    description: 'Assorted Fruit Jellies · Nata de Coco · Retail Display Tray',
    frames: sequenceManifest.captainDolphinAssortedJelly,
    keyframeSrc: '/assets/aistudio/ezgif-frame-149_7bdaa5b1.jpg',
    detailImageSrc: EDITORIAL_IMAGES.horecaTable,
    themeColor: '#0E7490',
    accentTextColor: '#7FE0C4',
    gradient: 'linear-gradient(135deg, #0E2B36 0%, #1F545E 55%, #4A1C40 100%)',
    features: ['Five Fruit Flavours', 'With Nata de Coco', 'Ready-to-Serve Cups'],
    stats: [
      { label: 'Style', val: 'Fruit Jelly' },
      { label: 'Texture', val: 'Nata de Coco' },
      { label: 'Format', val: 'Multi-Cup Tray' },
    ],
    section1: {
      title: 'Captain Dolphin.',
      subtitle: 'Assorted fruit jellies with nata de coco.',
    },
    section2: {
      title: 'Bright fruit flavours in every cup.',
      subtitle: 'Orange, grape, lychee, mango and strawberry jellies dotted with chewy coconut gel.',
    },
    section3: {
      title: 'Built for impulse and family aisles.',
      subtitle: 'Transparent tray packed with individual cups and spoons—easy to display and easy to share.',
    },
    section4: {
      title: 'Captain Dolphin Fruit Jellies.',
      subtitle: 'Available for wholesale and retail orders across India.',
    },
    detailsSection: {
      title: 'Colourful Shelf Appeal for All Ages',
      description:
        'Captain Dolphin Assorted Jelly With Nata-De-Coco packs five fruit flavours—orange, red grape, lychee, mango and strawberry—with individual spoons inside a clear retail display tray.',
      imageAlt: 'Captain Dolphin Assorted Jelly With Nata-De-Coco tray pack',
    },
    freshnessSection: {
      title: 'Neat Display, Zero Mess',
      description:
        'Foil-sealed cups with included spoons make these jellies popular at supermarket checkouts, family outings and confectionery counters.',
    },
    buyNowSection: {
      priceLabel: 'Trade Pricing on Enquiry',
      unit: 'Retailers · Wholesalers · Confectionery Counters',
      processingParams: ['5 Fruit Flavours', 'Includes Individual Spoons', 'Pan-India Dispatch'],
      deliveryPromise:
        'Supplied nationwide from Hyderabad. Reach our trade desk at +91 80747 05165 or customercare@ratanimpex.com.',
      returnPolicy:
        'Carton packs and order terms confirmed clearly prior to dispatch.',
    },
  },
  {
    id: 'roshen-konafetto-hazelnut',
    brandSlug: 'roshen',
    productSlug: 'konafetto-hazelnut',
    brandName: 'Roshen',
    name: 'Konafetto Hazelnut',
    shortLabel: 'Konafetto Hazelnut',
    subName: 'Crisp wafer rolls filled with rich hazelnut cream.',
    description: 'Crispy Wafer Rolls With Hazelnut Cream Filling · 156g e',
    frames: sequenceManifest.roshenKonafettoHazelnut,
    keyframeSrc: '/assets/aistudio/ezgif-frame-250_e96e860b.jpg',
    detailImageSrc: EDITORIAL_IMAGES.retailAisle,
    themeColor: '#1E5B32',
    accentTextColor: '#E2BD6B',
    gradient: 'linear-gradient(135deg, #0D2415 0%, #1A4228 55%, #2D1810 100%)',
    features: ['Crispy Wafer Rolls', 'Hazelnut Cream Filling', '156g Retail Pack'],
    stats: [
      { label: 'Net Weight', val: '156g e' },
      { label: 'Flavour', val: 'Hazelnut' },
      { label: 'Channel', val: 'Pan-India' },
    ],
    section1: {
      title: 'Roshen Konafetto.',
      subtitle: 'Roasted hazelnut richness inside a delicate crisp wafer.',
    },
    section2: {
      title: 'Silky hazelnut chocolate core.',
      subtitle: 'Golden striped wafer rolls generously filled with smooth nutty cream.',
    },
    section3: {
      title: 'Eye-catching green 156g pack.',
      subtitle: 'Sealed freshness built for supermarket confectionery aisles and gifting counters.',
    },
    section4: {
      title: 'Roshen Konafetto Hazelnut.',
      subtitle: 'Imported and supplied across India by Ratan Impex Pvt. Ltd.',
    },
    detailsSection: {
      title: 'Crispy Rolled Wafers Crafted for Repeat Cravings',
      description:
        'Roshen Konafetto Hazelnut pairs light, crunchy spiral-patterned wafer tubes with a velvety hazelnut-chocolate cream centre inside a distinctive 156g green flowpack.',
      imageAlt: 'Roshen Konafetto Hazelnut 156g wafer roll pack',
    },
    freshnessSection: {
      title: 'Sealed Texture from First Crunch to Last',
      description:
        'Protective sealed flowpacks keep every wafer roll delicate and aromatic across modern trade, gifting assortments and neighbourhood retail.',
    },
    buyNowSection: {
      priceLabel: 'Trade Pricing on Enquiry',
      unit: 'Retailers · Wholesalers · HORECA',
      processingParams: ['156g Retail Pack', 'Hazelnut Cream Wafer', 'Supplied Across India'],
      deliveryPromise:
        'Dispatched nationwide from our Goshamahal, Hyderabad hub. Call +91 80747 05165 for case quantities.',
      returnPolicy:
        'Carton packs, shelf life and trade terms confirmed clearly prior to dispatch.',
    },
  },
  {
    id: 'nabil-relish-chocolate-chips-and-oats',
    brandSlug: 'nabil',
    productSlug: 'relish-oat-cookies-chocolate-chips-and-oats',
    brandName: 'Nabil',
    name: 'Relish Oat Cookies — Chocolate Chips & Oats',
    shortLabel: 'Relish Oat Cookies',
    subName: 'Hearty rolled oats baked with rich chocolate chips.',
    description: 'Relish Oat Cookies · Chocolate Chips & Oats · Omani Bakery Pack',
    frames: sequenceManifest.nabilRelishChocolateChipsOats,
    keyframeSrc: '/assets/aistudio/ezgif-frame-250_a21feebc.jpg',
    detailImageSrc: EDITORIAL_IMAGES.retailAisle,
    themeColor: '#6B3A1E',
    accentTextColor: '#E8C688',
    gradient: 'linear-gradient(135deg, #2E190D 0%, #4A2B18 55%, #6D4126 100%)',
    features: ['Chocolate Chips & Oats', 'Omani Bakery Craft', 'Retail Flowpack'],
    stats: [
      { label: 'Origin', val: 'Oman' },
      { label: 'Flavour', val: 'Choc Chip & Oats' },
      { label: 'Channel', val: 'Pan-India' },
    ],
    section1: {
      title: 'Nabil Relish.',
      subtitle: 'Golden oat cookies studded with dark chocolate chips.',
    },
    section2: {
      title: 'Wholesome oats meet rich cocoa.',
      subtitle: 'Toasted rolled oats and melting chocolate drops baked to a crisp crunch.',
    },
    section3: {
      title: 'Distinctive red bakery pack.',
      subtitle: 'Designed to stand out in biscuit aisles, office pantries and modern retail.',
    },
    section4: {
      title: 'Relish Chocolate Chip & Oats.',
      subtitle: 'Imported and supplied across India by Ratan Impex Pvt. Ltd.',
    },
    detailsSection: {
      title: 'Crunchy Omani Oat Cookies with Strong Repeat Appeal',
      description:
        'Nabil Relish Chocolate Chips & Oats Cookies combine hearty rolled oats with generous chocolate chips inside a vibrant red flowpack crafted for everyday tea and coffee pairings.',
      imageAlt: 'Nabil Relish Chocolate Chips & Oats Cookies pack',
    },
    freshnessSection: {
      title: 'Sealed Bakery Crispness',
      description:
        'Protective sealed packaging locks in roasted oat aroma and crisp cookie texture from our Hyderabad hub to retail shelves nationwide.',
    },
    buyNowSection: {
      priceLabel: 'Trade Pricing on Enquiry',
      unit: 'Retailers · Wholesalers · HORECA',
      processingParams: ['Imported from Oman', 'Oat & Chocolate Chip', 'Supplied Across India'],
      deliveryPromise:
        'Dispatched nationwide from Goshamahal, Hyderabad. Call +91 80747 05165 for carton quantities.',
      returnPolicy:
        'Carton packs, shelf life and trade terms confirmed clearly prior to dispatch.',
    },
  },
];
