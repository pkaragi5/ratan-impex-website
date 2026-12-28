/**
 * Lightweight static catalogue summary metrics for the Homepage and summary strips.
 * Keeps the full 205-SKU CATALOGUE_PRODUCTS dataset out of the initial "/" entry bundle.
 */
export const TOTAL_CATALOGUE_SKU_COUNT = 205;

export const BRAND_SKU_COUNTS: Readonly<Record<string, number>> = {
  chiko: 1,
  momelto: 16,
  roshen: 31,
  julies: 32,
  nabil: 15,
  'koko-kraft': 11,
  'captain-dolphin': 34,
  'milami-fudge': 6,
  bika: 6,
  alicafe: 18,
  'coco-royal': 28,
  'milami-jelly-drink': 7,
};

export function getBrandSkuCount(brandSlug: string): number {
  return BRAND_SKU_COUNTS[brandSlug] ?? 0;
}
