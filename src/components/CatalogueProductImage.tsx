import { useEffect, useState } from 'react';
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
    bg: 'bg-[#F5EBDD]',
    border: 'border-[#C5A36A]/45',
    monogramBg: 'bg-[#54251F]/10 text-[#54251F]',
    monogramInk: 'text-[#54251F]',
  },
  'Biscuits & Crackers': {
    bg: 'bg-[#E8D4B8]/65',
    border: 'border-[#C5A36A]/45',
    monogramBg: 'bg-[#8B4937]/12 text-[#8B4937]',
    monogramInk: 'text-[#8B4937]',
  },
  Beverages: {
    bg: 'bg-[#F5EBDD]',
    border: 'border-[#C5A36A]/45',
    monogramBg: 'bg-[#54251F]/10 text-[#54251F]',
    monogramInk: 'text-[#54251F]',
  },
  'Jellies & Desserts': {
    bg: 'bg-[#E8D4B8]/65',
    border: 'border-[#C5A36A]/45',
    monogramBg: 'bg-[#8B4937]/12 text-[#8B4937]',
    monogramInk: 'text-[#8B4937]',
  },
  'Savoury Snacks': {
    bg: 'bg-[#F5EBDD]',
    border: 'border-[#C5A36A]/45',
    monogramBg: 'bg-[#54251F]/10 text-[#54251F]',
    monogramInk: 'text-[#54251F]',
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

  useEffect(() => {
    setImgFailed(false);
  }, [product.image]);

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
            ? 'bg-[#FFFFFF]'
            : isHeroCutout
              ? 'bg-[#E8D4B8]/55'
              : 'bg-[#F5EBDD]'
        } ${className}`}
      >
        <img
          key={product.image}
          src={product.image}
          alt={`${product.brandName} — ${product.name}`}
          width={400}
          height={300}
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
        className="absolute inset-3 border border-[#C5A36A]/45 rounded-[2px] pointer-events-none"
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
              className={`inline-flex items-center justify-center w-12 h-12 rounded-[2px] font-display text-xl font-medium tracking-[0.04em] border border-[#C5A36A]/50 ${palette.monogramBg}`}
            >
              {getInitials(product.brandName)}
            </span>
            <span className={`font-display text-xl font-medium tracking-[0.02em] ${palette.monogramInk}`}>
              {product.brandName}
            </span>
          </div>
        )}

        {showPendingCaption && (
          <p className="type-kicker-sm text-[#5C5149]">
            {product.subcategory} · Photo to be updated
          </p>
        )}
      </div>
    </div>
  );
}
