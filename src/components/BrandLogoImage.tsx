export const NABIL_LOGO_SRC = '/assets/brands/nabil.webp';
export const BIKA_LOGO_SRC = '/assets/aistudio/image_05058d34.webp';
export const ALICAFE_LOGO_SRC = '/assets/aistudio/ALICAFE_logo_c102ded2.webp';
export const MOMELTO_LOGO_SRC = '/assets/aistudio/image_11e5cb32.webp';
export const KOKO_KRAFT_LOGO_SRC = '/assets/brands/koko-kraft.webp';

interface BrandLogoImageProps {
  src: string;
  alt: string;
  imgClassName?: string;
  framedSizeClass?: string;
  interactionClass?: string;
  loading?: 'lazy' | 'eager';
  width?: number;
  height?: number;
}

export function BrandLogoImage({
  src,
  alt,
  imgClassName = 'w-auto h-auto max-h-20 max-w-[80%] object-contain select-none',
  interactionClass = '',
  loading = 'lazy',
  width = 240,
  height = 120,
}: BrandLogoImageProps) {
  const blendOrFrameClass =
    src === MOMELTO_LOGO_SRC
      ? 'mix-blend-multiply'
      : src === ALICAFE_LOGO_SRC
        ? 'rounded-[3px] shadow-[0_2px_10px_rgba(37,32,28,0.08)]'
        : '';

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      draggable={false}
      className={`${imgClassName} ${blendOrFrameClass} ${interactionClass}`.trim()}
    />
  );
}
