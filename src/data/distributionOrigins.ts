import { CATALOGUE_BRANDS, getProductsByBrandSlug, type CatalogueBrand } from './catalogue';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface BrandOriginGroup {
  id: string;
  countryLabel: string;
  shortLabel: string;
  regionLabel: string;
  isoNumericId: string;
  highlightColor: string;
  coordinates: GeoPoint;
  brandSlugs: readonly string[];
  brands: Array<{
    brand: CatalogueBrand;
    productCount: number;
    originLabel: string;
  }>;
}

export const HYDERABAD_DESTINATION = {
  city: 'Hyderabad',
  state: 'Telangana',
  country: 'India',
  fullLabel: 'Hyderabad, Telangana, India',
  isoNumericId: '356',
  highlightColor: '#8E2438',
  coordinates: {
    lat: 17.385,
    lng: 78.4867,
  } satisfies GeoPoint,
} as const;

interface OriginSeed {
  id: string;
  countryLabel: string;
  shortLabel: string;
  regionLabel: string;
  isoNumericId: string;
  highlightColor: string;
  coordinates: GeoPoint;
  brandSlugs: readonly string[];
}

const ORIGIN_SEEDS: readonly OriginSeed[] = [
  {
    id: 'malaysia',
    countryLabel: 'Malaysia',
    shortLabel: 'Malaysia',
    regionLabel: 'Southeast Asia',
    isoNumericId: '458',
    highlightColor: '#147C78',
    coordinates: { lat: 3.139, lng: 101.6869 },
    brandSlugs: ['julies', 'captain-dolphin', 'bika', 'alicafe'],
  },
  {
    id: 'thailand',
    countryLabel: 'Thailand',
    shortLabel: 'Thailand',
    regionLabel: 'Southeast Asia',
    isoNumericId: '764',
    highlightColor: '#D69A35',
    coordinates: { lat: 13.7563, lng: 100.5018 },
    brandSlugs: ['coco-royal', 'milami-jelly-drink'],
  },
  {
    id: 'uae-dubai',
    countryLabel: 'United Arab Emirates – Dubai',
    shortLabel: 'Dubai, UAE',
    regionLabel: 'Middle East',
    isoNumericId: '784',
    highlightColor: '#39856B',
    coordinates: { lat: 25.2048, lng: 55.2708 },
    brandSlugs: ['koko-kraft'],
  },
  {
    id: 'oman',
    countryLabel: 'Oman',
    shortLabel: 'Oman',
    regionLabel: 'Middle East',
    isoNumericId: '512',
    highlightColor: '#B96C43',
    coordinates: { lat: 21.4735, lng: 55.9754 },
    brandSlugs: ['nabil'],
  },
  {
    id: 'ukraine',
    countryLabel: 'Ukraine',
    shortLabel: 'Ukraine',
    regionLabel: 'Eastern Europe',
    isoNumericId: '804',
    highlightColor: '#376FA8',
    coordinates: { lat: 49.02, lng: 31.48 },
    brandSlugs: ['roshen'],
  },
  {
    id: 'poland',
    countryLabel: 'Poland',
    shortLabel: 'Poland',
    regionLabel: 'Central Europe',
    isoNumericId: '616',
    highlightColor: '#A93648',
    coordinates: { lat: 52.07, lng: 19.48 },
    brandSlugs: ['chiko'],
  },
] as const;

const BRAND_BY_SLUG = new Map(CATALOGUE_BRANDS.map((brand) => [brand.slug, brand]));

export const BRAND_ORIGIN_GROUPS: BrandOriginGroup[] = ORIGIN_SEEDS.map((seed) => ({
  ...seed,
  brands: seed.brandSlugs
    .map((slug) => BRAND_BY_SLUG.get(slug))
    .filter((brand): brand is CatalogueBrand => Boolean(brand))
    .map((brand) => ({
      brand,
      productCount: getProductsByBrandSlug(brand.slug).length,
      originLabel: seed.countryLabel,
    })),
}));

export const ORIGIN_ISO_IDS = new Set(ORIGIN_SEEDS.map((seed) => seed.isoNumericId));
