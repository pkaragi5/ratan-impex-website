interface CountryFlagProps {
  countryId: string;
  label: string;
  className?: string;
}

/**
 * Crisp, zero-network inline SVG flags for Ratan Impex's 6 global origin markets
 * and Hyderabad, India destination hub.
 */
export function CountryFlag({ countryId, label, className = 'w-7 h-5' }: CountryFlagProps) {
  const renderSvg = () => {
    switch (countryId) {
      case 'poland':
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full block" aria-hidden="true">
            <rect width="24" height="8" fill="#F8F5F0" />
            <rect y="8" width="24" height="8" fill="#C82032" />
          </svg>
        );
      case 'ukraine':
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full block" aria-hidden="true">
            <rect width="24" height="8" fill="#1F5FB8" />
            <rect y="8" width="24" height="8" fill="#E8C23A" />
          </svg>
        );
      case 'uae-dubai':
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full block" aria-hidden="true">
            <rect x="6" width="18" height="5.34" fill="#1B7A43" />
            <rect x="6" y="5.34" width="18" height="5.34" fill="#F8F5F0" />
            <rect x="6" y="10.68" width="18" height="5.32" fill="#1A1715" />
            <rect width="6.5" height="16" fill="#C82032" />
          </svg>
        );
      case 'oman':
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full block" aria-hidden="true">
            <rect x="6.5" width="17.5" height="5.34" fill="#F8F5F0" />
            <rect x="6.5" y="5.34" width="17.5" height="5.34" fill="#C82032" />
            <rect x="6.5" y="10.68" width="17.5" height="5.32" fill="#1B7A43" />
            <rect width="7" height="16" fill="#C82032" />
            <path d="M2.5 3.6 L4.5 5.6 M4.5 3.6 L2.5 5.6" stroke="#F8F5F0" strokeWidth="0.9" />
          </svg>
        );
      case 'thailand':
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full block" aria-hidden="true">
            <rect width="24" height="2.6" fill="#C82032" />
            <rect y="2.6" width="24" height="2.6" fill="#F8F5F0" />
            <rect y="5.2" width="24" height="5.6" fill="#1E306E" />
            <rect y="10.8" width="24" height="2.6" fill="#F8F5F0" />
            <rect y="13.4" width="24" height="2.6" fill="#C82032" />
          </svg>
        );
      case 'malaysia':
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full block" aria-hidden="true">
            <rect width="24" height="16" fill="#F8F5F0" />
            <rect y="0" width="24" height="1.15" fill="#C82032" />
            <rect y="2.3" width="24" height="1.15" fill="#C82032" />
            <rect y="4.6" width="24" height="1.15" fill="#C82032" />
            <rect y="6.9" width="24" height="1.15" fill="#C82032" />
            <rect y="9.2" width="24" height="1.15" fill="#C82032" />
            <rect y="11.5" width="24" height="1.15" fill="#C82032" />
            <rect y="13.8" width="24" height="1.15" fill="#C82032" />
            <rect width="12" height="8.5" fill="#162B66" />
            <circle cx="5.2" cy="4.25" r="2.2" fill="#E8BE38" />
            <circle cx="6" cy="4.25" r="1.8" fill="#162B66" />
            <circle cx="7.9" cy="4.25" r="1.1" fill="#E8BE38" />
          </svg>
        );
      case 'india':
      default:
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full block" aria-hidden="true">
            <rect width="24" height="5.34" fill="#E57E25" />
            <rect y="5.34" width="24" height="5.34" fill="#F8F5F0" />
            <rect y="10.68" width="24" height="5.32" fill="#1A7A42" />
            <circle cx="12" cy="8" r="1.8" fill="none" stroke="#1E3078" strokeWidth="0.9" />
          </svg>
        );
    }
  };

  return (
    <span
      role="img"
      aria-label={`${label} flag`}
      className={`inline-block shrink-0 overflow-hidden rounded-[2px] ring-1 ring-[#C49A52]/45 shadow-[0_2px_6px_rgba(8,3,2,0.45)] ${className}`}
    >
      {renderSvg()}
    </span>
  );
}
