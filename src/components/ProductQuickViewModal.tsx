import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Mail,
  MessageCircle,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import {
  getCatalogueBrandBySlug,
  type CatalogueProduct,
  type EnquiryCartItem,
} from '../data/catalogue';
import { CatalogueProductImage } from './CatalogueProductImage';
import { trackWhatsAppClick } from '../utils/analytics';

interface ProductQuickViewModalProps {
  product: CatalogueProduct | null;
  cartEntry?: EnquiryCartItem;
  onClose: () => void;
  onAddToEnquiry: (product: CatalogueProduct, quantity?: number) => void;
  onUpdateEnquiryQty: (productId: string, quantity: number) => void;
  onNavigateToDetail: (product: CatalogueProduct) => void;
  onOpenShortlist?: () => void;
}

export function ProductQuickViewModal({
  product,
  cartEntry,
  onClose,
  onAddToEnquiry,
  onUpdateEnquiryQty,
  onNavigateToDetail,
  onOpenShortlist,
}: ProductQuickViewModalProps) {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    setQty(1);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const brand = getCatalogueBrandBySlug(product.brandSlug);

  const specs: Array<{ label: string; value: string }> = [
    { label: 'Brand House', value: product.brandName },
    { label: 'Origin', value: product.country },
    { label: 'Category', value: `${product.category} · ${product.subcategory}` },
    ...(product.flavour ? [{ label: 'Variant / Flavour', value: product.flavour }] : []),
    ...(product.netWeight ? [{ label: 'Net Weight / Volume', value: product.netWeight }] : []),
    ...(product.packsPerCarton ? [{ label: 'Packs / Carton', value: product.packsPerCarton }] : []),
  ];

  const whatsappText = [
    'Hello Ratan Impex Pvt. Ltd.,',
    `I would like B2B wholesale pricing and carton availability for:`,
    `${product.brandName} — ${product.name}`,
    product.netWeight ? `Net Wt: ${product.netWeight}` : null,
    product.packsPerCarton ? `Carton: ${product.packsPerCarton}` : null,
    `Requested Qty: ${qty} ${qty === 1 ? 'carton/unit' : 'cartons/units'}`,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(whatsappText)}`;

  const mailtoUrl = `${COMPANY_INFO.emailHref}?subject=${encodeURIComponent(
    `Trade Enquiry: ${product.brandName} — ${product.name}`,
  )}&body=${encodeURIComponent(whatsappText)}`;

  const handleAdd = () => {
    if (cartEntry) {
      onUpdateEnquiryQty(product.id, cartEntry.quantity + qty);
    } else {
      onAddToEnquiry(product, qty);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-product-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#1B090D]/72 backdrop-blur-[4px] p-3 sm:p-6 flex items-center justify-center overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-[#FFFDF9] border border-[#C49A52]/55 rounded-[6px] overflow-hidden shadow-[0_30px_70px_-20px_rgba(18,6,9,0.55)] my-auto"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product preview"
          className="absolute top-3.5 right-3.5 z-20 w-10 h-10 rounded-[4px] bg-[#FFFDF9]/95 hover:bg-[#5A1522] border border-[#C49A52]/45 text-[#231510] hover:text-[#FFF9F0] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.7} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Pure Studio Packaging Stage */}
          <div className="md:col-span-6 bg-[#FFFFFF] border-b md:border-b-0 md:border-r border-[#C49A52]/28 flex flex-col justify-between">
            <CatalogueProductImage
              product={product}
              brand={brand}
              aspectClass="aspect-[4/3] md:aspect-auto md:h-full md:min-h-[420px]"
              priority
              interactiveHover={false}
            />
          </div>

          {/* Right: Structured B2B Trade Specification & Actions */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6 max-h-[82vh] md:max-h-[85vh] overflow-y-auto">
            <div className="space-y-4">
              <div className="pr-8 space-y-1.5">
                <p className="type-kicker-sm text-[#7B1E2E]">
                  {product.brandName} · {product.country}
                </p>
                <h2
                  id="quick-view-product-title"
                  className="font-display text-2xl sm:text-[30px] font-semibold leading-[1.12] tracking-[-0.015em] text-[#231510]"
                >
                  {product.name}
                </h2>
              </div>

              <p className="type-body-sm text-[#2B1B15]/82">
                {product.description}
              </p>

              {/* Verified Specifications Ledger */}
              <dl className="border-t border-b border-[#C49A52]/32 divide-y divide-[#C49A52]/22 text-[13px]">
                {specs.map((row) => (
                  <div
                    key={row.label}
                    className="py-2.5 flex items-baseline justify-between gap-4"
                  >
                    <dt className="text-[#5F5047] shrink-0">{row.label}</dt>
                    <dd className="font-medium text-[#231510] text-right tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* B2B Trade Controls */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center bg-[#F6EFE4] border border-[#C49A52]/50 rounded-[4px]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    className="w-10 h-[44px] inline-flex items-center justify-center text-[#231510] hover:bg-[#ECE0CE] transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" strokeWidth={1.7} />
                  </button>
                  <span className="w-10 text-center font-mono text-sm font-medium text-[#231510] tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((prev) => prev + 1)}
                    className="w-10 h-[44px] inline-flex items-center justify-center text-[#231510] hover:bg-[#ECE0CE] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.7} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="ri-btn-primary flex-1 min-h-[44px]"
                >
                  {cartEntry ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                      <span>In Shortlist ({cartEntry.quantity}) · Add {qty}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 shrink-0" strokeWidth={1.7} />
                      <span>Add to Shortlist</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackWhatsAppClick('quick_view_modal', `${product.brandName} - ${product.name}`)
                  }
                  className="ri-btn-secondary min-h-[42px] px-3 py-2 text-[11px]"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#5A1522] shrink-0" strokeWidth={1.6} />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={mailtoUrl}
                  className="ri-btn-secondary min-h-[42px] px-3 py-2 text-[11px]"
                >
                  <Mail className="w-3.5 h-3.5 text-[#5A1522] shrink-0" strokeWidth={1.6} />
                  <span>Email Desk</span>
                </a>
              </div>

              <div className="pt-2 border-t border-[#C49A52]/28 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateToDetail(product);
                  }}
                  className="ri-link-editorial cursor-pointer"
                >
                  <span>Full Product Page</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                </button>

                {cartEntry && onOpenShortlist && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenShortlist();
                    }}
                    className="font-sans text-xs font-medium text-[#5A1522] hover:text-[#231510] underline underline-offset-4 cursor-pointer"
                  >
                    Open Shortlist
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
