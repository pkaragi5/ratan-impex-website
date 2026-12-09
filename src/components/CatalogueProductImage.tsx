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
    bg: 'bg-[#F8F1E7]',
    border: 'border-[#E5D8C7]',
    monogramBg: 'bg-[#42121F]/8 text-[#42121F]',
    monogramInk: 'text-[#42121F]',
  },
  'Biscuits & Crackers': {
    bg: 'bg-[#FBF3E8]',
    border: 'border-[#E5D8C7]',
    monogramBg: 'bg-[#8C6B35]/10 text-[#8C6B35]',
    monogramInk: 'text-[#6B4907]',
  },
  Beverages: {
    bg: 'bg-[#F6EFE5]',
    border: 'border-[#E5D8C7]',
    monogramBg: 'bg-[#42121F]/8 text-[#42121F]',
    monogramInk: 'text-[#42121F]',
  },
  'Jellies & Desserts': {
    bg: 'bg-[#F8F2E8]',
    border: 'border-[#E5D8C7]',
    monogramBg: 'bg-[#8C6B35]/10 text-[#8C6B35]',
    monogramInk: 'text-[#6B4907]',
  },
  'Savoury Snacks': {
    bg: 'bg-[#F7EFE3]',
    border: 'border-[#E5D8C7]',
    monogramBg: 'bg-[#42121F]/8 text-[#42121F]',
    monogramInk: 'text-[#42121F]',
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
              ? 'bg-[#FBF3E8]'
              : 'bg-[#F4ECE0]'
        } ${className}`}
      >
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
        className="absolute inset-3 border border-[#8C6B35]/18 rounded-[2px] pointer-events-none"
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
              className={`inline-flex items-center justify-center w-12 h-12 rounded-[2px] font-display text-xl font-medium tracking-[0.04em] border border-[#E5D8C7] ${palette.monogramBg}`}
            >
              {getInitials(product.brandName)}
            </span>
            <span className={`font-display text-xl font-medium tracking-[0.02em] ${palette.monogramInk}`}>
              {product.brandName}
            </span>
          </div>
        )}

        {showPendingCaption && (
          <p className="type-kicker-sm text-[#6B5B53]">
            {product.subcategory} · Photo to be updated
          </p>
        )}
      </div>
    </div>
  );
}
