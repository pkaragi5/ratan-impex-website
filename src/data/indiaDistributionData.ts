export type IndiaGeoRegion =
  | 'North India'
  | 'West India'
  | 'Central India'
  | 'East India'
  | 'Northeast India'
  | 'South India'
  | 'Island Territories';

export type IndiaTerritoryType = 'State' | 'Union Territory';

export interface IndiaRegionRecord {
  id: string;
  name: string;
  territoryType: IndiaTerritoryType;
  region: IndiaGeoRegion;
  anchor: { x: number; y: number };
  regionNote?: string;
}

export const HYDERABAD_ORIGIN = {
  id: 'tg',
  city: 'Hyderabad',
  state: 'Telangana',
  fullName: 'Hyderabad, Telangana',
  addressSummary: 'Goshamahal, Hyderabad 500012',
  x: 214.9,
  y: 467.2,
} as const;

export const INDIA_STATE_METADATA: Record<string, IndiaRegionRecord> = {
  tg: {
    id: 'tg',
    name: 'Telangana',
    territoryType: 'State',
    region: 'South India',
    anchor: { x: 214.9, y: 467.2 },
    regionNote:
      'Headquarters and central dispatch base for Ratan Impex Pvt. Ltd. in Goshamahal, Hyderabad.',
  },
  ap: {
    id: 'ap',
    name: 'Andhra Pradesh',
    territoryType: 'State',
    region: 'South India',
    anchor: { x: 241.1, y: 499.5 },
  },
  ar: {
    id: 'ar',
    name: 'Arunachal Pradesh',
    territoryType: 'State',
    region: 'Northeast India',
    anchor: { x: 553.9, y: 219.7 },
  },
  as: {
    id: 'as',
    name: 'Assam',
    territoryType: 'State',
    region: 'Northeast India',
    anchor: { x: 516.6, y: 267.5 },
  },
  br: {
    id: 'br',
    name: 'Bihar',
    territoryType: 'State',
    region: 'East India',
    anchor: { x: 357.3, y: 281.5 },
  },
  ch: {
    id: 'ch',
    name: 'Chandigarh',
    territoryType: 'Union Territory',
    region: 'North India',
    anchor: { x: 179.5, y: 159.9 },
  },
  ct: {
    id: 'ct',
    name: 'Chhattisgarh',
    territoryType: 'State',
    region: 'Central India',
    anchor: { x: 285.5, y: 380.7 },
  },
  dn: {
    id: 'dn',
    name: 'Dadra and Nagar Haveli',
    territoryType: 'Union Territory',
    region: 'West India',
    anchor: { x: 102.4, y: 405.0 },
  },
  dd: {
    id: 'dd',
    name: 'Daman and Diu',
    territoryType: 'Union Territory',
    region: 'West India',
    anchor: { x: 54.4, y: 390.8 },
  },
  dl: {
    id: 'dl',
    name: 'Delhi',
    territoryType: 'Union Territory',
    region: 'North India',
    anchor: { x: 186.3, y: 210.4 },
  },
  ga: {
    id: 'ga',
    name: 'Goa',
    territoryType: 'State',
    region: 'West India',
    anchor: { x: 122.3, y: 511.8 },
  },
  gj: {
    id: 'gj',
    name: 'Gujarat',
    territoryType: 'State',
    region: 'West India',
    anchor: { x: 75.3, y: 357.4 },
  },
  hr: {
    id: 'hr',
    name: 'Haryana',
    territoryType: 'State',
    region: 'North India',
    anchor: { x: 164.9, y: 199.6 },
  },
  hp: {
    id: 'hp',
    name: 'Himachal Pradesh',
    territoryType: 'State',
    region: 'North India',
    anchor: { x: 187.4, y: 130.4 },
  },
  jk: {
    id: 'jk',
    name: 'Jammu and Kashmir',
    territoryType: 'Union Territory',
    region: 'North India',
    anchor: { x: 173.4, y: 75.8 },
    regionNote:
      'Northern frontier region represented in the cartographic boundary dataset (Jammu & Kashmir and Ladakh).',
  },
  jh: {
    id: 'jh',
    name: 'Jharkhand',
    territoryType: 'State',
    region: 'East India',
    anchor: { x: 356.7, y: 327.5 },
  },
  ka: {
    id: 'ka',
    name: 'Karnataka',
    territoryType: 'State',
    region: 'South India',
    anchor: { x: 157.8, y: 528.1 },
  },
  kl: {
    id: 'kl',
    name: 'Kerala',
    territoryType: 'State',
    region: 'South India',
    anchor: { x: 172.4, y: 619.6 },
  },
  ld: {
    id: 'ld',
    name: 'Lakshadweep',
    territoryType: 'Union Territory',
    region: 'Island Territories',
    anchor: { x: 98.8, y: 627.2 },
  },
  mp: {
    id: 'mp',
    name: 'Madhya Pradesh',
    territoryType: 'State',
    region: 'Central India',
    anchor: { x: 203.7, y: 330.7 },
  },
  mh: {
    id: 'mh',
    name: 'Maharashtra',
    territoryType: 'State',
    region: 'West India',
    anchor: { x: 154.7, y: 421.5 },
  },
  mn: {
    id: 'mn',
    name: 'Manipur',
    territoryType: 'State',
    region: 'Northeast India',
    anchor: { x: 536.8, y: 303.3 },
  },
  ml: {
    id: 'ml',
    name: 'Meghalaya',
    territoryType: 'State',
    region: 'Northeast India',
    anchor: { x: 483.6, y: 282.7 },
  },
  mz: {
    id: 'mz',
    name: 'Mizoram',
    territoryType: 'State',
    region: 'Northeast India',
    anchor: { x: 516.6, y: 337.8 },
  },
  nl: {
    id: 'nl',
    name: 'Nagaland',
    territoryType: 'State',
    region: 'Northeast India',
    anchor: { x: 550.4, y: 268.4 },
  },
  or: {
    id: 'or',
    name: 'Odisha',
    territoryType: 'State',
    region: 'East India',
    anchor: { x: 339.4, y: 396.9 },
  },
  py: {
    id: 'py',
    name: 'Puducherry',
    territoryType: 'Union Territory',
    region: 'South India',
    anchor: { x: 242.5, y: 585.5 },
  },
  pb: {
    id: 'pb',
    name: 'Punjab',
    territoryType: 'State',
    region: 'North India',
    anchor: { x: 149.2, y: 148.9 },
  },
  rj: {
    id: 'rj',
    name: 'Rajasthan',
    territoryType: 'State',
    region: 'West India',
    anchor: { x: 118.1, y: 256.9 },
  },
  sk: {
    id: 'sk',
    name: 'Sikkim',
    territoryType: 'State',
    region: 'Northeast India',
    anchor: { x: 424.1, y: 236.1 },
  },
  tn: {
    id: 'tn',
    name: 'Tamil Nadu',
    territoryType: 'State',
    region: 'South India',
    anchor: { x: 218.5, y: 602.9 },
  },
  tr: {
    id: 'tr',
    name: 'Tripura',
    territoryType: 'State',
    region: 'Northeast India',
    anchor: { x: 493.2, y: 325.1 },
  },
  up: {
    id: 'up',
    name: 'Uttar Pradesh',
    territoryType: 'State',
    region: 'North India',
    anchor: { x: 256.9, y: 252.2 },
  },
  ut: {
    id: 'ut',
    name: 'Uttarakhand',
    territoryType: 'State',
    region: 'North India',
    anchor: { x: 226.0, y: 175.2 },
  },
  wb: {
    id: 'wb',
    name: 'West Bengal',
    territoryType: 'State',
    region: 'East India',
    anchor: { x: 410.3, y: 339.2 },
  },
  an: {
    id: 'an',
    name: 'Andaman and Nicobar Islands',
    territoryType: 'Union Territory',
    region: 'Island Territories',
    anchor: { x: 519.0, y: 595.0 },
  },
};

/**
 * Representative regional directional endpoints originating from Hyderabad across
 * North, West, Central, East, Northeast, South India, and Island territories.
 * These arcs visually illustrate nationwide reach rather than claiming fixed regional depots.
 */
export const NATIONWIDE_CORRIDOR_IDS: readonly string[] = [
  'jk', // Northern reach
  'dl', // North-Central reach
  'rj', // Northwest reach
  'gj', // West coast reach
  'mh', // Western corridor
  'wb', // Eastern reach
  'as', // Northeast gateway
  'ar', // Far Northeast reach
  'ka', // Southern peninsula
  'tn', // Deep South reach
] as const;

export const GEO_REGION_ORDER: readonly IndiaGeoRegion[] = [
  'South India',
  'West India',
  'Central India',
  'North India',
  'East India',
  'Northeast India',
  'Island Territories',
] as const;

/**
 * Computes a clean quadratic Bezier path from Hyderabad to any state anchor point,
 * curving naturally upward/outward for visual separation across the map.
 */
export function buildIndiaArcPath(
  target: { x: number; y: number },
  origin: { x: number; y: number } = HYDERABAD_ORIGIN,
): { d: string; cx: number; cy: number } {
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 1) {
    return {
      d: `M ${origin.x} ${origin.y} Q ${origin.x} ${origin.y - 12} ${target.x} ${target.y}`,
      cx: origin.x,
      cy: origin.y - 12,
    };
  }

  const midX = (origin.x + target.x) / 2;
  const midY = (origin.y + target.y) / 2;
  // Normal perpendicular vector oriented gently northward/outward for dignified editorial arcs
  let nx = -dy / dist;
  let ny = dx / dist;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const archLift = Math.min(68, Math.max(16, dist * 0.16));
  const cx = +(midX + nx * archLift).toFixed(1);
  const cy = +(midY + ny * archLift).toFixed(1);

  return {
    d: `M ${origin.x} ${origin.y} Q ${cx} ${cy} ${target.x} ${target.y}`,
    cx,
    cy,
  };
}
