import { useState } from 'react';
import type { CatalogueBrand, CatalogueProduct, MainCatalogueCategory } from '../data/catalogue';
import { BrandLogoImage } from './BrandLogoImage';

interface CatalogueProductImageProps {
  product: Pick<CatalogueProduct, 'name' | 'image' | 'category' | 'subcategory' | 'brandName'>;
  brand?: Pick<CatalogueBrand, 'name' | 'logo' | 'country' | 'accentBg' | 'accentTint'>;
  aspectClass?: string;
  className?: string;
  showPendingCaption?: boolean;
  priority?: boolean;
}

const CATEGORY_SURFACE: Record<
  MainCatalogueCategory,
  { bg: string; border: string; monogramBg: string; monogramInk: string }
> = {
  'Confectionery & Chocolates': {
    bg: 'bg-[#F6EFEA]',
    border: 'border-[#E6D8D0]',
    monogramBg: 'bg-[#42121F]/8 text-[#42121F]',
    monogramInk: 'text-[#42121F]',
  },
  'Biscuits & Crackers': {
    bg: 'bg-[#F8F3E8]',
    border: 'border-[#EAE0CA]',
    monogramBg: 'bg-[#7A5406]/10 text-[#6B4907]',
    monogramInk: 'text-[#6B4907]',
  },
  Beverages: {
    bg: 'bg-[#ECF4F0]',
    border: 'border-[#D5E6DD]',
    monogramBg: 'bg-[#163529]/10 text-[#163529]',
    monogramInk: 'text-[#163529]',
  },
  'Jellies & Desserts': {
    bg: 'bg-[#ECF3F5]',
    border: 'border-[#D4E3E8]',
    monogramBg: 'bg-[#123640]/10 text-[#123640]',
    monogramInk: 'text-[#123640]',
  },
  'Savoury Snacks': {
    bg: 'bg-[#F7F1E5]',
    border: 'border-[#E7DBC4]',
    monogramBg: 'bg-[#5A3409]/10 text-[#5A3409]',
    monogramInk: 'text-[#5A3409]',
  },
};

function getInitials(name: string): string {
  const parts = name
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'RI';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function CatalogueProductImage({
  product,
  brand,
  aspectClass = 'aspect-[4/3]',
  className = '',
  showPendingCaption = true,
  priority = false,
}: CatalogueProductImageProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const palette = CATEGORY_SURFACE[product.category];
  const hasAuthenticImage = Boolean(product.image) && !imgFailed;

  if (hasAuthenticImage && product.image) {
    const isHeroCutout = product.image.startsWith('/assets/hero/');
    const isCatalogueCutout =
      product.image.startsWith('/products/') ||
      (product.image.startsWith('/assets/aistudio/') &&
        !product.image.startsWith('/assets/aistudio/ezgif-frame-'));
    return (
      <div
        className={`relative w-full ${aspectClass} overflow-hidden ${
          isCatalogueCutout
            ? 'bg-white'
            : isHeroCutout
              ? 'bg-[#260B13]'
              : 'bg-[#19060C]'
        } ${className}`}
      >
        {isHeroCutout && (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(66,18,31,0.86) 0%, rgba(25,6,12,0.98) 100%)',
            }}
          />
        )}
        <img
          src={product.image}
          alt={`${product.brandName} — ${product.name}`}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`relative z-10 w-full h-full ${
            isCatalogueCutout
              ? 'object-contain p-4 sm:p-5'
              : isHeroCutout
                ? 'object-contain p-6 sm:p-8'
                : 'object-contain p-4 sm:p-5'
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${aspectClass} overflow-hidden ${palette.bg} ${className} flex flex-col items-center justify-center p-6 text-center select-none`}
    >
      {/* Subtle architectural hairline frame */}
      <div
        aria-hidden="true"
        className="absolute inset-3 border border-[#260B13]/8 rounded-sm pointer-events-none"
      />

      <div className="relative z-10 flex flex-col items-center justify-center gap-3 max-w-[82%]">
        {brand?.logo ? (
          <BrandLogoImage
            src={brand.logo}
            alt={`${brand.name} brand mark`}
            framedSizeClass="h-14 sm:h-16 opacity-95"
            imgClassName="max-h-16 sm:max-h-[72px] max-w-[160px] w-auto h-auto object-contain opacity-90"
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <span
              className={`inline-flex items-center justify-center w-12 h-12 rounded-sm font-display text-xl font-medium tracking-[0.04em] border border-[#260B13]/12 ${palette.monogramBg}`}
            >
              {getInitials(product.brandName)}
            </span>
            <span className={`font-display text-xl font-medium tracking-[0.02em] ${palette.monogramInk}`}>
              {product.brandName}
            </span>
          </div>
        )}

        {showPendingCaption && (
          <p className="type-kicker-sm text-[#260B13]/55">
            {product.subcategory} · Photo to be updated
          </p>
        )}
      </div>
    </div>
  );
}
