import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Calculator, Minus, PackageCheck, Plus } from 'lucide-react';
import {
  calculateCartonTotals,
  parsePackingVariants,
  type CartonCalculationResult,
} from '../utils/packingMath';

interface CartonCalculatorPanelProps {
  productName: string;
  netWeight: string;
  packsPerCarton: string;
  quantity: number;
  onQuantityChange: (nextCartons: number) => void;
  onSummaryChange?: (summary: CartonCalculationResult) => void;
  onConfirmAction?: (summary: CartonCalculationResult) => void;
  confirmActionLabel?: string;
  compact?: boolean;
}

const PRESET_CARTONS = [1, 5, 10, 25, 50] as const;

export function CartonCalculatorPanel({
  productName,
  netWeight,
  packsPerCarton,
  quantity,
  onQuantityChange,
  onSummaryChange,
  onConfirmAction,
  confirmActionLabel,
  compact = false,
}: CartonCalculatorPanelProps) {
  const variants = useMemo(
    () => parsePackingVariants(netWeight, packsPerCarton),
    [netWeight, packsPerCarton],
  );
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [validationNotice, setValidationNotice] = useState<string | null>(null);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setValidationNotice(null);
  }, [netWeight, packsPerCarton]);

  const activeVariant = variants[selectedVariantIdx] ?? variants[0];
  const calc = useMemo(
    () => calculateCartonTotals(activeVariant, quantity, productName),
    [activeVariant, quantity, productName],
  );

  useEffect(() => {
    onSummaryChange?.(calc);
  }, [calc, onSummaryChange]);

  const updateCartons = (raw: number) => {
    if (!Number.isFinite(raw) || raw < 1) {
      setValidationNotice('Minimum calculation is 1 master carton (adjusted to 1).');
      onQuantityChange(1);
      return;
    }
    if (raw > 9999) {
      setValidationNotice('Single estimate is capped at 9,999 master cartons (adjusted to 9,999).');
      onQuantityChange(9999);
      return;
    }
    setValidationNotice(null);
    onQuantityChange(Math.floor(raw));
  };

  return (
    <section
      aria-label="Trade packing and carton math calculator"
      className={`rounded-2xl border border-[#28231F]/14 bg-[#FAF7F1] shadow-[0_12px_28px_-20px_rgba(40,35,31,0.22)] ${
        compact ? 'p-4' : 'p-4 sm:p-6'
      }`}
    >
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#28231F]/10">
        <div className="flex items-center gap-2 min-w-0">
          <Calculator className="w-4 h-4 text-[#6B5330] shrink-0" strokeWidth={1.6} />
          <h3 className="type-kicker text-[#28231F] truncate">
            Trade Carton Calculator
          </h3>
        </div>
        {activeVariant.cartonMeasureFormatted && (
          <span className="type-mono-index text-[#651F2D] tabular-nums shrink-0">
            {activeVariant.cartonMeasureFormatted}
          </span>
        )}
      </div>

      {/* Pack format selector when SKU carries multiple retail sizes */}
      {variants.length > 1 && (
        <div className="mt-4">
          <span className="block type-meta text-[#574C45] mb-2">
            Pack Format Variant
          </span>
          <div
            role="radiogroup"
            aria-label="Pack format variant"
            className="flex flex-wrap gap-2"
          >
            {variants.map((variant, idx) => {
              const isSelected = idx === selectedVariantIdx;
              return (
                <button
                  key={variant.label}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedVariantIdx(idx)}
                  className={`px-4 py-2 rounded-lg border type-btn-sm whitespace-nowrap transition-colors active:scale-[0.985] cursor-pointer tabular-nums ${
                    isSelected
                      ? 'bg-[#28231F] text-[#FAF7F1] border-[#28231F]'
                      : 'bg-[#F4EFE5] text-[#28231F] border-[#28231F]/15 hover:border-[#651F2D]/45 hover:text-[#651F2D]'
                  }`}
                >
                  {variant.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Carton quantity stepper + presets */}
      <div className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <label
            htmlFor={`carton-qty-${productName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
            className="type-meta text-[#574C45]"
          >
            Master Cartons
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {PRESET_CARTONS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => updateCartons(preset)}
                className={`px-2 py-1 rounded-md border type-mono-index tabular-nums whitespace-nowrap transition-colors active:scale-[0.985] cursor-pointer ${
                  calc.cartons === preset
                    ? 'bg-[#651F2D] text-[#FAF7F1] border-[#651F2D]'
                    : 'bg-[#F4EFE5]/80 text-[#574C45] border-[#28231F]/14 hover:border-[#28231F]/35 hover:text-[#28231F]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-stretch rounded-xl border border-[#28231F]/18 bg-[#F4EFE5]/60 overflow-hidden focus-within:ring-2 focus-within:ring-[#651F2D] focus-within:border-[#651F2D]">
          <button
            type="button"
            onClick={() => updateCartons(calc.cartons - 1)}
            disabled={calc.cartons <= 1}
            aria-label="Decrease carton count"
            className="w-12 min-h-[48px] inline-flex items-center justify-center text-[#28231F] hover:bg-[#EAE1D2] disabled:opacity-40 active:scale-[0.985] transition-colors cursor-pointer shrink-0"
          >
            <Minus className="w-4 h-4" />
          </button>
          <div className="flex-1 flex items-center justify-center gap-2 border-x border-[#28231F]/12 bg-[#FAF7F1] px-2">
            <input
              id={`carton-qty-${productName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
              type="number"
              min={1}
              max={9999}
              inputMode="numeric"
              value={calc.cartons}
              onChange={(e) => {
                const rawText = e.target.value.trim();
                if (!rawText) {
                  setValidationNotice('Minimum calculation is 1 master carton.');
                  return;
                }
                const val = Number.parseInt(rawText, 10);
                if (Number.isNaN(val)) {
                  setValidationNotice('Please enter whole carton numbers between 1 and 9,999.');
                  return;
                }
                updateCartons(val);
              }}
              aria-label="Carton count"
              className="w-16 text-center type-mono-index font-semibold text-[#28231F] bg-transparent focus-visible:outline-2 focus-visible:outline-[#651F2D] focus-visible:outline-offset-2 rounded tabular-nums"
            />
            <span className="type-meta text-[#574C45]">
              {calc.cartons === 1 ? 'Carton' : 'Cartons'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => updateCartons(calc.cartons + 1)}
            aria-label="Increase carton count"
            className="w-12 min-h-[48px] inline-flex items-center justify-center text-[#28231F] hover:bg-[#EAE1D2] active:scale-[0.985] transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {validationNotice && (
          <p
            role="status"
            className="mt-2 flex items-start gap-2 type-meta font-medium text-[#651F2D]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.7} />
            <span>{validationNotice}</span>
          </p>
        )}
      </div>

      {/* Live calculation breakdown tiles */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div className="rounded-xl border border-[#28231F]/10 bg-[#F4EFE5]/70 px-4 py-4">
          <span className="block type-meta text-[#574C45]">Total Retail Units</span>
          <span className="mt-2 block type-body font-mono font-semibold text-[#28231F] tabular-nums">
            {calc.totalUnits.toLocaleString()}{' '}
            <span className="type-meta font-medium text-[#574C45]">
              {activeVariant.unitNoun}
            </span>
          </span>
          {calc.totalInnerPieces !== null && activeVariant.innerPieceNoun && (
            <span className="mt-2 block type-mono-index text-[#574C45] tabular-nums">
              {calc.totalInnerPieces.toLocaleString()} {activeVariant.innerPieceNoun} total
            </span>
          )}
        </div>

        <div className="rounded-xl border border-[#28231F]/10 bg-[#F4EFE5]/70 px-4 py-4">
          <span className="block type-meta text-[#574C45]">
            {activeVariant.measureKind === 'volume' ? 'Total Net Volume' : 'Total Net Weight'}
          </span>
          <span className="mt-2 block type-body font-mono font-semibold text-[#651F2D] tabular-nums">
            {calc.totalMeasureFormatted ?? activeVariant.weightLabel}
          </span>
          <span className="mt-2 block type-mono-index text-[#574C45] truncate tabular-nums">
            {activeVariant.unitsPerCarton} {activeVariant.unitNoun} / ctn
          </span>
        </div>
      </div>

      {onConfirmAction && confirmActionLabel && (
        <button
          type="button"
          onClick={() => onConfirmAction(calc)}
          className="ri-btn-primary mt-4 w-full"
        >
          <PackageCheck className="w-4 h-4 shrink-0" />
          <span>{confirmActionLabel}</span>
        </button>
      )}
    </section>
  );
}
