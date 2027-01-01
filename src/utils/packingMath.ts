export interface PackVariantMath {
  /** Short format label for selector pills/tabs, e.g. "200 g" or "15 g × 20 Cups" */
  label: string;
  /** Raw retail unit weight/volume expression */
  weightLabel: string;
  /** Raw carton packing expression */
  packingLabel: string;
  /** Number of trade selling units (packs/boxes/cans/bags) per master carton */
  unitsPerCarton: number;
  /** Plural/singular noun for the carton unit, e.g. "packs", "cans", "boxes", "jars" */
  unitNoun: string;
  /** Optional nested inner retail piece count per box/set, e.g. 16 pcs/pack or 20 sticks/pack */
  innerPiecesPerUnit: number | null;
  /** Noun for inner retail pieces, e.g. "pcs", "sticks", "cups" */
  innerPieceNoun: string | null;
  /** Net weight in grams OR net volume in millilitres for ONE master carton */
  cartonMeasureValue: number | null;
  /** Unit family of cartonMeasureValue */
  measureKind: 'mass' | 'volume' | null;
  /** Single master carton formatted summary weight/volume, e.g. "4.8 kg / ctn" */
  cartonMeasureFormatted: string | null;
}

export interface CartonCalculationResult {
  variant: PackVariantMath;
  cartons: number;
  totalUnits: number;
  totalInnerPieces: number | null;
  totalMeasureFormatted: string | null;
  perCartonSummary: string;
  enquirySummaryText: string;
}

/** Splits variant expressions outside parentheses, preserving compact unit slashes like "pcs/pack" */
function splitOutsideParens(raw: string, separators: string[]): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch === '(') depth += 1;
    else if (ch === ')' && depth > 0) depth -= 1;

    const isSlash = ch === '/';
    const prevSpace = i > 0 && /\s/.test(raw[i - 1]);
    const nextSpace = i + 1 < raw.length && /\s/.test(raw[i + 1]);
    const shouldSplit =
      depth === 0 &&
      separators.includes(ch) &&
      (!isSlash || prevSpace || nextSpace);

    if (shouldSplit) {
      const trimmed = current.trim();
      if (trimmed) parts.push(trimmed);
      current = '';
      continue;
    }
    current += ch;
  }
  const tail = current.trim();
  if (tail) parts.push(tail);
  return parts;
}

/** Converts simple expressions like "25+5" or "18.5" to a number */
function parseNumericExpr(expr: string): number {
  const cleaned = expr.replace(/,/g, '').trim();
  if (cleaned.includes('+')) {
    return cleaned
      .split('+')
      .reduce((sum, token) => sum + (Number.parseFloat(token.trim()) || 0), 0);
  }
  return Number.parseFloat(cleaned) || 0;
}

interface ParsedUnitMeasure {
  valueInBase: number; // grams or ml per single trade selling unit
  kind: 'mass' | 'volume';
  innerCount: number | null;
  innerNoun: string | null;
  isBulkSinglePack: boolean;
}

function parseUnitMeasure(weightRaw: string): ParsedUnitMeasure | null {
  const clean = weightRaw.trim();

  // Pattern A: "1 × 5 kg" or "20 g × 16 pcs" or "20 g × 25+5 sticks" or "15 g × 20 Cups"
  const timesMatch = clean.match(
    /^([\d.+]+)\s*(kg|g|ml|l)?\s*[×x]\s*([\d.+]+)\s*(kg|g|ml|l|[a-zA-Z/]+)?/i,
  );
  if (timesMatch) {
    const firstVal = parseNumericExpr(timesMatch[1]);
    const firstUnit = timesMatch[2]?.toLowerCase() ?? '';
    const secondVal = parseNumericExpr(timesMatch[3]);
    const secondUnit = timesMatch[4]?.toLowerCase() ?? '';

    // Case "1 × 5 kg" -> unit of quantity 1 of a 5 kg block
    if (!firstUnit && (secondUnit === 'kg' || secondUnit === 'g' || secondUnit === 'ml' || secondUnit === 'l')) {
      const kind = secondUnit === 'ml' || secondUnit === 'l' ? 'volume' : 'mass';
      const factor = secondUnit === 'kg' || secondUnit === 'l' ? 1000 : 1;
      return {
        valueInBase: firstVal * secondVal * factor,
        kind,
        innerCount: null,
        innerNoun: null,
        isBulkSinglePack: true,
      };
    }

    // Case "20 g × 16 pcs" / "15 g × 20 Cups" / "20 g × 25+5 sticks"
    if (firstUnit === 'kg' || firstUnit === 'g' || firstUnit === 'ml' || firstUnit === 'l') {
      const kind = firstUnit === 'ml' || firstUnit === 'l' ? 'volume' : 'mass';
      const factor = firstUnit === 'kg' || firstUnit === 'l' ? 1000 : 1;
      const nounRaw = (timesMatch[4] || 'pcs').replace(/\/pack$/i, '').toLowerCase();
      return {
        valueInBase: firstVal * factor * secondVal,
        kind,
        innerCount: secondVal,
        innerNoun: nounRaw,
        isBulkSinglePack: false,
      };
    }
  }

  // Pattern B: "200 g (8 pcs)" or "42 g (12 / 24 pcs)" or "40 g (12 pcs/pack)"
  const parenMatch = clean.match(
    /^([\d.+]+)\s*(kg|g|ml|l)\s*\(([^)]+)\)/i,
  );
  if (parenMatch) {
    const val = parseNumericExpr(parenMatch[1]);
    const unit = parenMatch[2].toLowerCase();
    const kind = unit === 'ml' || unit === 'l' ? 'volume' : 'mass';
    const factor = unit === 'kg' || unit === 'l' ? 1000 : 1;
    const baseVal = val * factor;

    const inside = parenMatch[3];
    const countMatch = inside.match(/([\d.+]+)\s*(pcs|pieces|sticks|cups|bars)?/i);
    if (countMatch) {
      const innerCount = parseNumericExpr(countMatch[1]);
      const perPiece = innerCount > 0 ? baseVal / innerCount : baseVal;
      // When individual piece would be < 10g (e.g. Nabil 40 g (12 pcs/pack)),
      // the outer retail unit contains innerCount pouches of `baseVal` each.
      if (kind === 'mass' && perPiece < 10 && innerCount > 1) {
        return {
          valueInBase: baseVal * innerCount,
          kind,
          innerCount,
          innerNoun: 'pcs',
          isBulkSinglePack: false,
        };
      }
      return {
        valueInBase: baseVal,
        kind,
        innerCount: innerCount > 0 ? innerCount : null,
        innerNoun: 'pcs',
        isBulkSinglePack: false,
      };
    }
  }

  // Pattern C: Plain "800 g", "1 kg", "0.5 kg", "290 ml", "130 g"
  const plainMatch = clean.match(/([\d.+]+)\s*(kg|g|ml|l)\b/i);
  if (plainMatch) {
    const val = parseNumericExpr(plainMatch[1]);
    const unit = plainMatch[2].toLowerCase();
    const kind = unit === 'ml' || unit === 'l' ? 'volume' : 'mass';
    const factor = unit === 'kg' || unit === 'l' ? 1000 : 1;
    return {
      valueInBase: val * factor,
      kind,
      innerCount: null,
      innerNoun: null,
      isBulkSinglePack: false,
    };
  }

  return null;
}

interface ParsedPackingRule {
  unitsPerCarton: number;
  unitNoun: string;
  explicitOverrideInnerCount?: number;
  isInnerPackNotation?: boolean;
}

function normalizeUnitNoun(rawNoun: string | undefined, count: number): string {
  const clean = (rawNoun ?? 'packs').toLowerCase().trim();
  const baseMap: Record<string, [string, string]> = {
    pack: ['pack', 'packs'],
    packs: ['pack', 'packs'],
    pouch: ['pouch', 'pouches'],
    pouches: ['pouch', 'pouches'],
    bag: ['bag', 'bags'],
    bags: ['bag', 'bags'],
    box: ['box', 'boxes'],
    boxes: ['box', 'boxes'],
    can: ['can', 'cans'],
    cans: ['can', 'cans'],
    bottle: ['bottle', 'bottles'],
    bottles: ['bottle', 'bottles'],
    jar: ['jar', 'jars'],
    jars: ['jar', 'jars'],
    tub: ['tub', 'tubs'],
    tubs: ['tub', 'tubs'],
    tube: ['tube', 'tubes'],
    tubes: ['tube', 'tubes'],
    set: ['set', 'sets'],
    sets: ['set', 'sets'],
    pc: ['pc', 'pcs'],
    pcs: ['pc', 'pcs'],
    carton: ['carton', 'cartons'],
    ctn: ['carton', 'cartons'],
  };
  const pair = baseMap[clean];
  if (pair) {
    return count === 1 ? pair[0] : pair[1];
  }
  return clean || (count === 1 ? 'pack' : 'packs');
}

function parsePackingSegment(segRaw: string): ParsedPackingRule {
  let clean = segRaw.trim();
  // Strip optional leading weight prefix like "200g:" or "50g:" or "1kg × "
  clean = clean.replace(/^[\d.]+\s*(?:kg|g|ml|l)\s*:\s*/i, '');
  clean = clean.replace(/^[\d.]+\s*(?:kg|g|ml|l)\s*[×x]\s*/i, '');

  // Handle "48 pcs/bag", "20 pcs/pack", "35 pcs/pack"
  const innerPackMatch = clean.match(/^(\d+)\s*pcs\s*\/\s*(bag|pack|box|carton)/i);
  if (innerPackMatch) {
    const qty = Number.parseInt(innerPackMatch[1], 10);
    const container = innerPackMatch[2].toLowerCase();
    // Roshen 48 pcs/bag is 1 bag containing 48 pieces; 20 pcs/pack or 35 pcs/pack are 20 or 35 bars in 1 trade pack
    if (container === 'bag' && qty >= 30) {
      return {
        unitsPerCarton: 1,
        unitNoun: 'bag',
        explicitOverrideInnerCount: qty,
        isInnerPackNotation: true,
      };
    }
    return {
      unitsPerCarton: qty,
      unitNoun: normalizeUnitNoun('pcs', qty),
      isInnerPackNotation: false,
    };
  }

  // Handle "12 packs (12 pcs)" or "6 packs (24 pcs)"
  let explicitInner: number | undefined;
  const innerParen = clean.match(/\((\d+)\s*pcs\)/i);
  if (innerParen) {
    explicitInner = Number.parseInt(innerParen[1], 10);
  }

  // Remove trailing "× 1 ctn" / "× 1 carton" and parenthetical tags like "(208g)" / "(1kg)"
  const stripped = clean
    .replace(/\s*[×x]\s*1\s*(?:ctn|carton)\b/gi, '')
    .replace(/\([^)]*\)/g, '')
    .trim();

  // Check nested carton packing: "12 tubes × 12 boxes", "12 pcs × 12 box", "8 Pack × 4 Box"
  const nestedMatch = stripped.match(
    /^(\d+)\s*([a-zA-Z]+)?\s*[×x]\s*(\d+)\s*([a-zA-Z]+)?/,
  );
  if (nestedMatch) {
    const a = Number.parseInt(nestedMatch[1], 10) || 1;
    const b = Number.parseInt(nestedMatch[3], 10) || 1;
    const total = a * b;
    return {
      unitsPerCarton: total,
      unitNoun: normalizeUnitNoun(nestedMatch[2] || nestedMatch[4], total),
      explicitOverrideInnerCount: explicitInner,
    };
  }

  // Single count: "24 Packs", "12 boxes", "1 Carton", "10 pouches"
  const singleMatch = stripped.match(/^(\d+)\s*([a-zA-Z]+)?/);
  if (singleMatch) {
    const total = Number.parseInt(singleMatch[1], 10) || 1;
    return {
      unitsPerCarton: total,
      unitNoun: normalizeUnitNoun(singleMatch[2], total),
      explicitOverrideInnerCount: explicitInner,
    };
  }

  return {
    unitsPerCarton: 1,
    unitNoun: 'carton',
    explicitOverrideInnerCount: explicitInner,
  };
}

export function formatMeasure(valueInBase: number, kind: 'mass' | 'volume'): string {
  if (valueInBase >= 1000) {
    const major = valueInBase / 1000;
    const formatted = Number.isInteger(major)
      ? major.toString()
      : major.toFixed(2).replace(/\.?0+$/, '');
    return kind === 'volume' ? `${formatted} L` : `${formatted} kg`;
  }
  const formatted = Number.isInteger(valueInBase)
    ? valueInBase.toString()
    : valueInBase.toFixed(1).replace(/\.0$/, '');
  return kind === 'volume' ? `${formatted} ml` : `${formatted} g`;
}

/** Expands "42 g (12 / 24 pcs)" + "12 packs (12 pcs) · 6 packs (24 pcs)" cleanly */
function expandWeightVariants(netWeightRaw: string, packingSegments: string[]): string[] {
  const topSplit = splitOutsideParens(netWeightRaw, ['/']);
  if (
    topSplit.length === 1 &&
    packingSegments.length > 1 &&
    /\(\s*\d+\s*\/\s*\d+\s*pcs\s*\)/i.test(netWeightRaw)
  ) {
    const basePrefix = netWeightRaw.replace(/\([^)]*\)/g, '').trim();
    const match = netWeightRaw.match(/\((\d+)\s*\/\s*(\d+)\s*pcs\)/i);
    if (match) {
      return [`${basePrefix} (${match[1]} pcs)`, `${basePrefix} (${match[2]} pcs)`];
    }
  }
  return topSplit;
}

export function parsePackingVariants(
  netWeightRaw: string,
  packsPerCartonRaw: string,
): PackVariantMath[] {
  const packingSegments = splitOutsideParens(packsPerCartonRaw, ['·', '/']);
  const weightVariants = expandWeightVariants(netWeightRaw, packingSegments);

  // If 1 weight applies to 2 carton options (e.g., Bika canisters/bags or bulk), create aligned pairs
  const variantCount = Math.max(weightVariants.length, packingSegments.length);
  const results: PackVariantMath[] = [];

  for (let i = 0; i < variantCount; i += 1) {
    const weightStr =
      weightVariants[i] ?? weightVariants[weightVariants.length - 1] ?? netWeightRaw;
    const packStr =
      packingSegments[i] ?? packingSegments[packingSegments.length - 1] ?? packsPerCartonRaw;

    const unitMeasure = parseUnitMeasure(weightStr);
    const packRule = parsePackingSegment(packStr);

    let innerPiecesPerUnit =
      packRule.explicitOverrideInnerCount ?? unitMeasure?.innerCount ?? null;
    let effectiveMeasurePerUnit = unitMeasure?.valueInBase ?? null;

    // Handle "42 g (12 pcs)" vs "42 g (24 pcs)" where unit weight was parsed with outer box override
    if (
      unitMeasure &&
      packRule.explicitOverrideInnerCount &&
      weightStr.includes('(') &&
      !weightStr.includes('×')
    ) {
      const baseMatch = weightStr.match(/^([\d.]+)\s*(kg|g|ml|l)/i);
      if (baseMatch) {
        const pieceG =
          parseNumericExpr(baseMatch[1]) *
          (baseMatch[2].toLowerCase() === 'kg' || baseMatch[2].toLowerCase() === 'l'
            ? 1000
            : 1);
        if (pieceG / packRule.explicitOverrideInnerCount < 10) {
          effectiveMeasurePerUnit = pieceG * packRule.explicitOverrideInnerCount;
          innerPiecesPerUnit = packRule.explicitOverrideInnerCount;
        }
      }
    }

    // Check bulk Roshen lollipop bag ("920 g" / "48 pcs/bag")
    if (packRule.isInnerPackNotation && unitMeasure) {
      effectiveMeasurePerUnit = unitMeasure.valueInBase;
      innerPiecesPerUnit = packRule.explicitOverrideInnerCount ?? null;
    }

    const cartonMeasureValue =
      effectiveMeasurePerUnit !== null
        ? effectiveMeasurePerUnit * packRule.unitsPerCarton
        : null;
    const measureKind = unitMeasure?.kind ?? null;

    const cleanPackingLabel = packStr
      .replace(/^[\d.]+\s*(?:kg|g|ml|l)\s*:\s*/i, '')
      .replace(/^[\d.]+\s*(?:kg|g|ml|l)\s*[×x]\s*/i, '')
      .trim();

    results.push({
      label:
        variantCount > 1
          ? weightVariants.length === variantCount
            ? weightStr
            : `${weightStr} (${cleanPackingLabel})`
          : weightStr,
      weightLabel: weightStr,
      packingLabel: cleanPackingLabel || packStr,
      unitsPerCarton: packRule.unitsPerCarton,
      unitNoun: packRule.unitNoun,
      innerPiecesPerUnit,
      innerPieceNoun: innerPiecesPerUnit ? unitMeasure?.innerNoun || 'pcs' : null,
      cartonMeasureValue,
      measureKind,
      cartonMeasureFormatted:
        cartonMeasureValue !== null && measureKind
          ? `${formatMeasure(cartonMeasureValue, measureKind)} / ctn`
          : null,
    });
  }

  return results;
}

export function calculateCartonTotals(
  variant: PackVariantMath,
  cartons: number,
  productName?: string,
): CartonCalculationResult {
  const safeCartons = Math.max(1, Math.floor(cartons || 1));
  const totalUnits = safeCartons * variant.unitsPerCarton;
  const totalInnerPieces = variant.innerPiecesPerUnit
    ? totalUnits * variant.innerPiecesPerUnit
    : null;
  const totalMeasureFormatted =
    variant.cartonMeasureValue !== null && variant.measureKind
      ? formatMeasure(variant.cartonMeasureValue * safeCartons, variant.measureKind)
      : null;

  const perCartonSummary = variant.cartonMeasureFormatted
    ? `${variant.unitsPerCarton} ${variant.unitNoun} × ${variant.weightLabel} (${variant.cartonMeasureFormatted})`
    : `${variant.unitsPerCarton} ${variant.unitNoun} / ctn`;

  const displayNoun =
    totalUnits === 1 && variant.unitNoun.endsWith('s')
      ? variant.unitNoun.slice(0, -1)
      : variant.unitNoun;

  const summaryParts = [
    `${safeCartons} ${safeCartons === 1 ? 'carton' : 'cartons'}`,
    `${totalUnits.toLocaleString()} ${displayNoun}`,
  ];
  if (totalMeasureFormatted) {
    summaryParts.push(`${totalMeasureFormatted} net`);
  }

  const enquirySummaryText = productName
    ? `${productName} (${variant.weightLabel}) — ${summaryParts.join(' · ')}`
    : `${variant.weightLabel} — ${summaryParts.join(' · ')}`;

  return {
    variant,
    cartons: safeCartons,
    totalUnits,
    totalInnerPieces,
    totalMeasureFormatted,
    perCartonSummary,
    enquirySummaryText,
  };
}
