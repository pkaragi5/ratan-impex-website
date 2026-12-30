import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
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
import { BrandLogoImage } from './BrandLogoImage';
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
  const prefersReduced = useReducedMotion() ?? false;
  const [qty, setQty] = useState(1);
  const [addedNotice, setAddedNotice] = useState<string | null>(null);
  const [stageTilt, setStageTilt] = useState({ rx: 0, ry: 0 });
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const productId = product?.id ?? null;

  useEffect(() => {
    if (!productId) return;
    setQty(1);
    setAddedNotice(null);
    setStageTilt({ rx: 0, ry: 0 });
  }, [productId]);

  useEffect(() => {
    if (!productId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [productId]);

  if (!product) return null;

  const brand = getCatalogueBrandBySlug(product.brandSlug);

  const specs: Array<{ label: string; value: string }> = [
    { label: 'Brand House', value: product.brandName },
    ...(product.country ? [{ label: 'Origin', value: product.country }] : []),
    { label: 'Category', value: `${product.category} · ${product.subcategory}` },
    ...(product.flavour ? [{ label: 'Variant / Flavour', value: product.flavour }] : []),
    ...(product.netWeight ? [{ label: 'Net Weight / Volume', value: product.netWeight }] : []),
    ...(product.packsPerCarton ? [{ label: 'Packs / Carton', value: product.packsPerCarton }] : []),
  ];

  const whatsappText = [
    'Hello Ratan Impex Pvt. Ltd.,',
    'I would like B2B wholesale pricing and carton availability for:',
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
    const nextCount = cartEntry ? cartEntry.quantity + qty : qty;
    if (cartEntry) {
      onUpdateEnquiryQty(product.id, nextCount);
    } else {
      onAddToEnquiry(product, qty);
    }
    setAddedNotice(
      `Added ${qty} ${qty === 1 ? 'unit' : 'units'} to shortlist (${nextCount} in shortlist)`,
    );
  };

  const handleStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setStageTilt({ rx: -ny * 5.5, ry: nx * 6.5 });
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-product-title"
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#161311]/76 backdrop-blur-[5px] p-3 sm:p-6 flex items-center justify-center overflow-y-auto"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl bg-[#FAF7F1] border border-[#B49A70]/52 rounded-[2px] overflow-hidden shadow-[0_36px_80px_-20px_rgba(16,13,11,0.6)] my-auto"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product inspection"
          className="absolute top-3.5 right-3.5 z-30 w-10 h-10 rounded-[2px] bg-[#FAF7F1]/95 hover:bg-[#28231F] border border-[#B49A70]/48 text-[#28231F] hover:text-[#FAF7F1] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.7} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Restrained 3D Packaging Inspection Vitrine */}
          <div
            onPointerMove={handleStageMove}
            onPointerLeave={() => setStageTilt({ rx: 0, ry: 0 })}
            className="md:col-span-6 relative bg-[#FFFFFF] border-b md:border-b-0 md:border-r border-[#B49A70]/28 flex flex-col justify-between p-4 sm:p-6 overflow-hidden"
          >
            {/* Subtle corner brand mark & origin hairline */}
            <div className="relative z-10 flex items-center justify-between gap-3 pb-3 border-b border-[#B49A70]/20">
              {brand?.logo ? (
                <BrandLogoImage
                  src={brand.logo}
                  alt={`${brand.name} emblem`}
                  framedSizeClass="h-8 sm:h-9"
                  imgClassName="max-h-9 max-w-[110px] w-auto h-auto object-contain select-none"
                  loading="eager"
                />
              ) : (
                <span className="font-display text-lg font-medium text-[#28231F]">
                  {product.brandName}
                </span>
              )}
              <span className="type-kicker-sm text-[#7A633E]">{product.country}</span>
            </div>

            {/* Perspective Packaging Showcase */}
            <div
              className="relative my-auto py-4"
              style={
                prefersReduced
                  ? undefined
                  : {
                      transform: `perspective(1050px) rotateX(${stageTilt.rx}deg) rotateY(${stageTilt.ry}deg)`,
                      transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }
              }
            >
              <CatalogueProductImage
                product={product}
                brand={brand}
                aspectClass="aspect-[4/3] md:aspect-auto md:h-[340px]"
                priority
                interactiveHover={false}
              />
            </div>

            <div className="relative z-10 pt-3 border-t border-[#B49A70]/20 flex items-center justify-between gap-2 type-meta text-[#645A52]">
              <span>B2B Trade Specification Specimen</span>
              <span className="truncate max-w-[18ch]">{product.subcategory}</span>
            </div>
          </div>

          {/* Right: Structured B2B Specification & Shortlist Panel */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6 max-h-[82vh] md:max-h-[88vh] overflow-y-auto bg-[#FAF7F1]">
            <div className="space-y-4">
              <div className="pr-8 space-y-1.5">
                <p className="type-kicker-sm text-[#7A633E]">
                  {product.brandName} · {product.country}
                </p>
                <h2
                  id="quick-view-product-title"
                  className="font-display text-2xl sm:text-[32px] font-normal leading-[1.1] tracking-[-0.015em] text-[#28231F]"
                >
                  {product.name}
                </h2>
              </div>

              <p className="type-body-sm text-[#28231F]/84 leading-relaxed">
                {product.description}
              </p>

              {/* Verified Specifications Ledger */}
              <dl className="border-t border-b border-[#B49A70]/32 divide-y divide-[#B49A70]/20 text-[13px]">
                {specs.map((row) => (
                  <div
                    key={row.label}
                    className="py-2.5 flex items-baseline justify-between gap-4"
                  >
                    <dt className="text-[#645A52] shrink-0">{row.label}</dt>
                    <dd className="font-medium text-[#28231F] text-right tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* B2B Shortlist Confirmation & Actions */}
            <div className="space-y-3.5 pt-1">
              {addedNotice && (
                <div
                  role="status"
                  className="px-3.5 py-2.5 rounded-[2px] bg-[#1D1916] text-[#FAF7F1] border border-[#B49A70]/50 flex items-center justify-between gap-3 text-xs"
                >
                  <span className="inline-flex items-center gap-2 font-medium">
                    <Check className="w-3.5 h-3.5 text-[#CDB994] shrink-0" strokeWidth={2} />
                    <span>{addedNotice}</span>
                  </span>
                  {onOpenShortlist && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenShortlist();
                      }}
                      className="text-[#CDB994] hover:text-[#FAF7F1] font-semibold underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      View Shortlist
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center bg-[#F4EFE5] border border-[#B49A70]/48 rounded-[2px]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    className="w-10 h-[44px] inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" strokeWidth={1.7} />
                  </button>
                  <span className="w-10 text-center font-mono text-sm font-medium text-[#28231F] tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((prev) => prev + 1)}
                    className="w-10 h-[44px] inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] transition-colors cursor-pointer"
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
                  <MessageCircle className="w-3.5 h-3.5 text-[#7A633E] shrink-0" strokeWidth={1.6} />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={mailtoUrl}
                  className="ri-btn-secondary min-h-[42px] px-3 py-2 text-[11px]"
                >
                  <Mail className="w-3.5 h-3.5 text-[#7A633E] shrink-0" strokeWidth={1.6} />
                  <span>Email Desk</span>
                </a>
              </div>

              <div className="pt-2.5 border-t border-[#B49A70]/26 flex flex-wrap items-center justify-between gap-3">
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

                {cartEntry && onOpenShortlist && !addedNotice && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenShortlist();
                    }}
                    className="font-sans text-xs font-medium text-[#651F2D] hover:text-[#28231F] underline underline-offset-4 cursor-pointer"
                  >
                    Open Shortlist
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
