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
import { CartonCalculatorPanel } from './CartonCalculatorPanel';
import type { CartonCalculationResult } from '../utils/packingMath';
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
  const [calcSummary, setCalcSummary] = useState<CartonCalculationResult | null>(null);
  const [addedNotice, setAddedNotice] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [stageTilt, setStageTilt] = useState({ rx: 0, ry: 0 });
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const productId = product?.id ?? null;

  useEffect(() => {
    if (!productId) return;
    setQty(1);
    setCalcSummary(null);
    setAddedNotice(null);
    setJustAdded(false);
    setStageTilt({ rx: 0, ry: 0 });
  }, [productId]);

  useEffect(() => {
    if (!justAdded) return;
    const tid = window.setTimeout(() => setJustAdded(false), 1800);
    return () => window.clearTimeout(tid);
  }, [justAdded]);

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

  const hasPackMath = Boolean(product.netWeight || product.packsPerCarton);

  const whatsappText = [
    'Hello Ratan Impex Pvt. Ltd.,',
    'I would like B2B wholesale pricing and carton availability for:',
    `${product.brandName} — ${product.name}`,
    calcSummary
      ? `Packing Order: ${calcSummary.enquirySummaryText} (${calcSummary.perCartonSummary})`
      : product.netWeight
        ? `Net Wt: ${product.netWeight}`
        : null,
    !calcSummary && product.packsPerCarton ? `Carton: ${product.packsPerCarton}` : null,
    !calcSummary ? `Requested Qty: ${qty} ${qty === 1 ? 'carton' : 'cartons'}` : null,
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
    const unitSummary = calcSummary
      ? `${qty} ${qty === 1 ? 'ctn' : 'ctns'} (${calcSummary.totalUnits.toLocaleString()} ${calcSummary.variant.unitNoun}${calcSummary.totalMeasureFormatted ? ` · ${calcSummary.totalMeasureFormatted}` : ''})`
      : `${qty} ${qty === 1 ? 'unit' : 'units'}`;
    setAddedNotice(`Added ${unitSummary} to shortlist (${nextCount} in shortlist)`);
    setJustAdded(true);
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
      className="fixed inset-0 z-50 bg-[#161311]/62 backdrop-blur-md p-4 sm:p-6 flex items-center justify-center overflow-y-auto"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="ri-glass-surface relative w-full max-w-5xl rounded-2xl overflow-hidden my-auto"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product inspection"
          className="ri-glass-control absolute top-4 right-4 z-30 w-10 h-10 rounded-xl text-[#28231F] hover:text-[#651F2D] flex items-center justify-center cursor-pointer"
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
            <div className="relative z-10 flex items-center justify-between gap-4 pb-4 border-b border-[#B49A70]/20">
              {brand?.logo ? (
                <BrandLogoImage
                  src={brand.logo}
                  alt={`${brand.name} emblem`}
                  framedSizeClass="h-8"
                  imgClassName="max-h-8 max-w-[112px] w-auto h-auto object-contain select-none"
                  loading="eager"
                />
              ) : (
                <span className="type-subsection-title text-[#28231F]">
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
          </div>

          {/* Right: Structured B2B Specification & Shortlist Panel */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6 max-h-[82vh] md:max-h-[88vh] overflow-y-auto bg-[#FAF7F1]/75">
            <div className="space-y-4">
              <div className="pr-8 space-y-2">
                <p className="type-kicker-sm text-[#6B5330]">
                  {product.brandName} · {product.country}
                </p>
                <h2
                  id="quick-view-product-title"
                  className="type-subsection-title text-[#28231F]"
                >
                  {product.name}
                </h2>
              </div>

              <p className="type-body-sm text-[#28231F]/84">
                {product.description}
              </p>

              {/* Verified Specifications Ledger */}
              <dl className="border-t border-b border-[#B49A70]/32 divide-y divide-[#B49A70]/20 type-body-sm">
                {specs.map((row) => (
                  <div
                    key={row.label}
                    className="py-2 flex items-baseline justify-between gap-4"
                  >
                    <dt className="text-[#574C45] shrink-0">{row.label}</dt>
                    <dd className="font-medium text-[#28231F] text-right tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {hasPackMath && (
                <CartonCalculatorPanel
                  productName={product.name}
                  netWeight={product.netWeight || ''}
                  packsPerCarton={product.packsPerCarton || ''}
                  quantity={qty}
                  onQuantityChange={setQty}
                  onSummaryChange={setCalcSummary}
                  compact
                />
              )}
            </div>

            {/* B2B Shortlist Confirmation & Actions */}
            <div className="space-y-4 pt-2">
              {addedNotice && (
                <div
                  role="status"
                  className="p-4 rounded-xl bg-[#1D1916] text-[#FAF7F1] border border-[#B49A70]/50 flex items-center justify-between gap-4 type-meta"
                >
                  <span className="inline-flex items-center gap-2 font-medium">
                    <Check className="w-4 h-4 text-[#CDB994] shrink-0" strokeWidth={2} />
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

              <div className="flex flex-wrap items-center gap-2">
                {!hasPackMath && (
                  <div className="inline-flex items-center bg-[#F4EFE5] border border-[#B49A70]/48 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                      className="w-12 h-12 inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] transition-colors cursor-pointer"
                    >
                      <Minus className="w-4 h-4" strokeWidth={1.7} />
                    </button>
                    <span className="w-10 text-center type-mono-index text-[#28231F] tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQty((prev) => prev + 1)}
                      className="w-12 h-12 inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" strokeWidth={1.7} />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  data-state={justAdded ? 'success' : 'idle'}
                  onClick={handleAdd}
                  className="ri-btn-primary flex-1"
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" strokeWidth={2} />
                      <span>Added to Shortlist</span>
                    </>
                  ) : cartEntry ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                      <span>
                        In Shortlist ({cartEntry.quantity}) · Add {qty}{' '}
                        {qty === 1 ? 'Ctn' : 'Ctns'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 shrink-0" strokeWidth={1.7} />
                      <span>
                        Add {qty} {qty === 1 ? 'Carton' : 'Cartons'} to Shortlist
                      </span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackWhatsAppClick('quick_view_modal', `${product.brandName} - ${product.name}`)
                  }
                  className="ri-btn-secondary px-4 py-2"
                >
                  <MessageCircle className="w-4 h-4 text-[#7A633E] shrink-0" strokeWidth={1.6} />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={mailtoUrl}
                  className="ri-btn-secondary px-4 py-2"
                >
                  <Mail className="w-4 h-4 text-[#7A633E] shrink-0" strokeWidth={1.6} />
                  <span>Email Desk</span>
                </a>
              </div>

              <div className="pt-4 border-t border-[#B49A70]/26 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateToDetail(product);
                  }}
                  className="ri-link-editorial cursor-pointer"
                >
                  <span>Full Product Page</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                </button>

                {cartEntry && onOpenShortlist && !addedNotice && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenShortlist();
                    }}
                    className="type-btn-sm text-[#651F2D] hover:text-[#28231F] underline underline-offset-4 cursor-pointer"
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
