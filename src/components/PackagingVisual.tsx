import { useEffect, useState } from 'react';
import type { BrandItem } from '../data/brands';

interface PackagingVisualProps {
  brand: BrandItem;
  src?: string;
  atmosphericSrc?: string;
  alt: string;
  aspectClass?: string;
}

export function PackagingVisual({
  brand,
  src,
  atmosphericSrc,
  alt,
  aspectClass = 'aspect-[4/3]',
}: PackagingVisualProps) {
  const [failed, setFailed] = useState(false);
  const [atmoFailed, setAtmoFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    setAtmoFailed(false);
  }, [src, atmosphericSrc]);

  if (src && !failed) {
    return (
      <div
        className={`relative w-full ${aspectClass} overflow-hidden rounded-lg bg-white border border-[#E7DDD1]/60`}
      >
        <img
          key={src}
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain p-6"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${aspectClass} overflow-hidden rounded-lg flex flex-col justify-between p-6 border border-[#E7DDD1]/60`}
      style={{
        backgroundColor: brand.accentBg,
        color: brand.accentInk,
      }}
    >
      {atmosphericSrc && !atmoFailed ? (
        <>
          <img
            src={atmosphericSrc}
            alt=""
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setAtmoFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/35"
          />
        </>
      ) : (
        <>
          {/* Subtle geometric accent */}
          <div
            aria-hidden="true"
            className="absolute -right-10 -top-10 w-44 h-44 rounded-full opacity-20 pointer-events-none"
            style={{ backgroundColor: brand.accentHighlight }}
          />
          <div
            aria-hidden="true"
            className="absolute -left-8 -bottom-8 w-32 h-32 rounded-full opacity-15 pointer-events-none"
            style={{ backgroundColor: brand.accentHighlight }}
          />
        </>
      )}

      <div className="relative z-10 flex items-center justify-between gap-2 type-meta text-white/85">
        <span>{brand.categoryLabel}</span>
      </div>

      <div className="relative z-10 space-y-1.5 my-auto py-4">
        <p className="type-subsection-title text-white">
          {brand.name}
        </p>
        <p className="type-body-sm text-white/90 line-clamp-2">{brand.tagline}</p>
      </div>

      <div className="relative z-10 pt-3 border-t border-white/20 flex items-center justify-between type-meta text-white/80">
        <span>
          {brand.isPendingDetails
            ? 'Vida Product Details: [ADD]'
            : 'Pack photo coming soon'}
        </span>
        <span className="type-mono-index">
          {brand.variants.length} item{brand.variants.length > 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
}
