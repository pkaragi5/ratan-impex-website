import { useEffect, useState } from 'react';
import type { CatalogueBrand, CatalogueProduct } from '../data/catalogue';
import { BrandLogoImage } from './BrandLogoImage';

interface CatalogueProductImageProps {
  product: Pick<CatalogueProduct, 'name' | 'image' | 'category' | 'subcategory' | 'brandName'>;
  brand?: Pick<CatalogueBrand, 'name' | 'logo' | 'country' | 'accentBg' | 'accentTint'>;
  aspectClass?: string;
  className?: string;
  showPendingCaption?: boolean;
  priority?: boolean;
  interactiveHover?: boolean;
}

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
  interactiveHover = true,
}: CatalogueProductImageProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [product.image]);

  const hasAuthenticImage = Boolean(product.image) && !imgFailed;

  if (hasAuthenticImage && product.image) {
    const isHeroCutout = product.image.startsWith('/assets/hero/');
    return (
      <div
        className={`relative w-full ${aspectClass} overflow-hidden bg-[#FFFFFF] flex items-center justify-center ${className}`}
      >
        <img
          key={product.image}
          src={product.image}
          alt={`${product.brandName} — ${product.name}`}
          width={400}
          height={300}
          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 380px"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`relative z-10 w-full h-full object-contain ${
            isHeroCutout ? 'p-6 sm:p-7' : 'p-4 sm:p-5'
          } ${
            interactiveHover
              ? 'transition-transform duration-300 ease-out group-hover:scale-[1.035]'
              : ''
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${aspectClass} overflow-hidden bg-[#F4EFE5] ${className} flex flex-col items-center justify-center p-6 text-center select-none`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-3 border border-[#B49A70]/36 rounded-[2px] pointer-events-none"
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
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-[2px] font-display text-xl font-medium tracking-[0.04em] border border-[#B49A70]/42 bg-[#28231F]/6 text-[#28231F]">
              {getInitials(product.brandName)}
            </span>
            <span className="font-display text-xl font-medium tracking-[0.02em] text-[#28231F]">
              {product.brandName}
            </span>
          </div>
        )}

        {showPendingCaption && (
          <p className="type-kicker-sm text-[#645A52]">
            {product.subcategory}
          </p>
        )}
      </div>
    </div>
  );
}
