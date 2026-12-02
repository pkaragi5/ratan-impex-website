interface BrandMarkProps {
  className?: string;
  variant?: 'light' | 'dark' | 'hero';
  idPrefix?: string;
}

export function BrandMark({
  className = 'w-6 h-6 shrink-0',
  variant = 'hero',
  idPrefix = 'ri',
}: BrandMarkProps) {
  const strokeMain = variant === 'dark' ? '#42121F' : '#C6A46A';
  const accentGradStart = variant === 'dark' ? '#9C7B42' : '#C6A46A';
  const accentGradEnd = variant === 'dark' ? '#42121F' : '#E2C99A';
  const monogramStroke = variant === 'dark' ? '#260B13' : '#F5EBDD';
  const gradId = `${idPrefix}-crest-grad`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor={accentGradStart} />
          <stop offset="1" stopColor={accentGradEnd} />
        </linearGradient>
      </defs>

      {/* Outer faceted crest seal */}
      <path
        d="M16 2.5L26.5 7.5V16.8C26.5 22.8 21.8 27.6 16 29.5C10.2 27.6 5.5 22.8 5.5 16.8V7.5L16 2.5Z"
        stroke={`url(#${gradId})`}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />

      {/* Inner hairline diamond apex */}
      <path
        d="M16 5.8L17.4 7.5L16 9.2L14.6 7.5L16 5.8Z"
        fill={strokeMain}
      />

      {/* Architectural 'R' monogram */}
      <path
        d="M12.2 21.8V11.8H16.6C18.5 11.8 19.8 12.9 19.8 14.6C19.8 16.3 18.5 17.4 16.6 17.4H12.2M16.1 17.4L20.1 21.8"
        stroke={monogramStroke}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
