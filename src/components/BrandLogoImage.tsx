export const NABIL_LOGO_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-12-07_at_2.49.19_PM_2904500d.jpeg';
export const BIKA_LOGO_SRC = '/assets/aistudio/image_05058d34.png';
export const ALICAFE_LOGO_SRC = '/assets/aistudio/ALICAFE_logo_c102ded2.png';
export const MOMELTO_LOGO_SRC = '/assets/aistudio/image_11e5cb32.png';

interface BrandLogoImageProps {
  src: string;
  alt: string;
  imgClassName?: string;
  framedSizeClass?: string;
  interactionClass?: string;
  loading?: 'lazy' | 'eager';
}

export function BrandLogoImage({
  src,
  alt,
  imgClassName = 'w-auto h-auto max-h-20 max-w-[80%] object-contain select-none',
  framedSizeClass = 'h-16 sm:h-20',
  interactionClass = '',
  loading = 'lazy',
}: BrandLogoImageProps) {
  if (src === NABIL_LOGO_SRC) {
    return (
      <span
        className={`relative inline-block overflow-hidden aspect-[1085/655] rounded-[9%] shadow-[0_2px_10px_rgba(38,11,19,0.08)] select-none ${framedSizeClass} ${interactionClass}`}
      >
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          draggable={false}
          className="absolute max-w-none block left-[-8.66%] top-[-17.40%] w-[117.97%] h-[138.17%] select-none"
        />
      </span>
    );
  }

  const blendOrFrameClass =
    src === MOMELTO_LOGO_SRC
      ? 'mix-blend-multiply'
      : src === ALICAFE_LOGO_SRC
        ? 'rounded-[3px] shadow-[0_2px_10px_rgba(38,11,19,0.08)]'
        : '';

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      draggable={false}
      className={`${imgClassName} ${blendOrFrameClass} ${interactionClass}`.trim()}
    />
  );
}
