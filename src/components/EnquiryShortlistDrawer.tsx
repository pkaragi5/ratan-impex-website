import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ClipboardList,
  Copy,
  Mail,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { CATALOGUE_PRODUCTS, type EnquiryCartItem } from '../data/catalogue';
import { trackWhatsAppClick } from '../utils/analytics';

interface EnquiryShortlistDrawerProps {
  isOpen: boolean;
  items: EnquiryCartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearAll: () => void;
  onNavigate: (path: string) => void;
}

const PRODUCT_BY_ID = new Map(CATALOGUE_PRODUCTS.map((p) => [p.id, p]));

export function EnquiryShortlistDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearAll,
  onNavigate,
}: EnquiryShortlistDrawerProps) {
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setCopiedQuote(false);
      setCopyError(null);
      return;
    }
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
  }, [isOpen, onClose]);

  const totalUnits = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const uniqueBrands = useMemo(
    () => Array.from(new Set(items.map((item) => item.brandName))),
    [items],
  );

  const consolidatedMessage = useMemo(() => {
    const lines = [
      `RATAN IMPEX PVT. LTD. — B2B TRADE QUOTE REQUEST`,
      `FSSAI Lic. ${COMPANY_INFO.fssaiNumber} · Hyderabad National HQ`,
      '--------------------------------------------------',
      'Requested Assortment:',
      '',
      ...items.map((item, idx) => {
        const prod = PRODUCT_BY_ID.get(item.productId);
        const originBit = prod?.country ? `[${prod.country}] ` : '';
        const specBits = [prod?.netWeight, prod?.packsPerCarton].filter(Boolean).join(' · ');
        return `${String(idx + 1).padStart(2, '0')}. ${originBit}${item.brandName} — ${item.productName}${specBits ? ` (${specBits})` : ''} × ${item.quantity} ${item.quantity === 1 ? 'case/unit' : 'cases/units'}`;
      }),
      '',
      '--------------------------------------------------',
      `Summary: ${items.length} ${items.length === 1 ? 'SKU' : 'SKUs'} · ${totalUnits} Total Units/Cartons · ${uniqueBrands.length} Brand ${uniqueBrands.length === 1 ? 'House' : 'Houses'}`,
      'Please share wholesale carton rates, MOQs, and nationwide dispatch schedules from Hyderabad.',
    ];
    return lines.join('\n');
  }, [items, totalUnits, uniqueBrands.length]);

  const whatsappUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(consolidatedMessage)}`;

  const emailUrl = `${COMPANY_INFO.emailHref}?subject=${encodeURIComponent(
    `Wholesale Trade Shortlist (${items.length} ${items.length === 1 ? 'Product' : 'Products'}) — ${uniqueBrands.slice(0, 3).join(', ')}`,
  )}&body=${encodeURIComponent(consolidatedMessage)}`;

  const handleCopyFormalQuote = async () => {
    setCopyError(null);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(consolidatedMessage);
      } else {
        const ta = document.createElement('textarea');
        ta.value = consolidatedMessage;
        ta.setAttribute('readonly', 'true');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(ta);
        if (!copied) {
          throw new Error('Clipboard write blocked');
        }
      }
      setCopiedQuote(true);
      window.setTimeout(() => setCopiedQuote(false), 2400);
    } catch {
      setCopiedQuote(false);
      setCopyError(
        'Clipboard access was blocked by your browser. Use WhatsApp or Email Quote below to send your shortlist directly.',
      );
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Trade enquiry shortlist"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#161311]/55 backdrop-blur-sm flex justify-end p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="ri-glass-surface w-full max-w-md h-full sm:rounded-2xl overflow-hidden flex flex-col"
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-[#1D1916]/94 text-[#FAF7F1] border-b border-[#B49A70]/32 flex items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="type-kicker-sm text-[#CDB994]">Consolidated B2B Quote</p>
            <h2 className="type-subsection-title text-[#FAF7F1]">
              Enquiry Shortlist
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortlist drawer"
            className="w-10 h-10 rounded-xl border border-[#CDB994]/35 hover:border-[#CDB994] text-[#FAF7F1] hover:bg-[#FAF7F1]/10 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 active:scale-[0.985]"
          >
            <X className="w-4 h-4" strokeWidth={1.7} />
          </button>
        </div>

        {/* Summary Strip */}
        {items.length > 0 && (
          <div className="px-6 py-4 bg-[#F4EFE5]/72 border-b border-[#B49A70]/26 flex items-center justify-between gap-4 type-meta text-[#574C45]">
            <span className="tabular-nums">
              <strong className="text-[#28231F] font-semibold">{items.length}</strong>{' '}
              {items.length === 1 ? 'SKU' : 'SKUs'} ·{' '}
              <strong className="text-[#651F2D] font-semibold">{totalUnits}</strong>{' '}
              {totalUnits === 1 ? 'unit' : 'units'} ·{' '}
              <strong className="text-[#28231F] font-semibold">{uniqueBrands.length}</strong>{' '}
              {uniqueBrands.length === 1 ? 'house' : 'houses'}
            </span>
            <button
              type="button"
              onClick={onClearAll}
              className="type-btn-sm text-[#651F2D] hover:text-[#28231F] underline underline-offset-4 whitespace-nowrap cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#F4EFE5] border border-[#B49A70]/42 flex items-center justify-center text-[#6B5330] shadow-xs">
                <ClipboardList className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <div className="space-y-2 max-w-[30ch]">
                <h3 className="type-subsection-title text-[#28231F]">
                  Your shortlist is empty
                </h3>
                <p className="type-body-sm text-[#574C45]">
                  Add products across any of our 12 international brand ranges to export a formal
                  quote or dispatch directly to our Hyderabad WhatsApp Trade Desk.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('/our-products/');
                }}
                className="ri-btn-primary mt-2"
              >
                <span>Explore Our Products</span>
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#B49A70]/28">
              {items.map((item) => {
                const prod = PRODUCT_BY_ID.get(item.productId);
                return (
                  <li key={item.productId} className="py-4 first:pt-0 flex items-start gap-4">
                    {/* Product Packaging Thumbnail */}
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate(
                          prod
                            ? `/our-products/${prod.brandSlug}/${prod.slug}/`
                            : `/our-products/${item.brandSlug}/`,
                        );
                      }}
                      className="w-16 h-16 rounded-xl bg-[#FFFFFF] border border-[#B49A70]/32 p-2 flex items-center justify-center shrink-0 cursor-pointer hover:border-[#28231F]/60 shadow-xs transition-colors"
                    >
                      {prod?.image ? (
                        <img
                          src={prod.image}
                          alt={`${item.brandName} — ${item.productName}`}
                          width={64}
                          height={64}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span className="type-label text-[#28231F]">
                          {item.brandName.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </button>

                    {/* Item Details + Quantity Stepper */}
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="type-kicker-sm text-[#6B5330] truncate">
                            {item.brandName}
                            {prod?.country ? ` · ${prod.country}` : ''}
                          </p>
                          <p className="type-card-title text-[#28231F] truncate">
                            {item.productName}
                          </p>
                          {(prod?.netWeight || prod?.packsPerCarton) && (
                            <p className="type-meta text-[#574C45] tabular-nums truncate">
                              {[prod.netWeight, prod.packsPerCarton].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          aria-label={`Remove ${item.productName}`}
                          onClick={() => onRemoveItem(item.productId)}
                          className="p-2 text-[#574C45] hover:text-[#651F2D] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.6} />
                        </button>
                      </div>

                      <div className="inline-flex items-center border border-[#B49A70]/45 rounded-xl overflow-hidden bg-[#F4EFE5]/88">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${item.productName}`}
                          onClick={() => {
                            if (item.quantity <= 1) {
                              onRemoveItem(item.productId);
                            } else {
                              onUpdateQty(item.productId, item.quantity - 1);
                            }
                          }}
                          className="w-8 h-8 inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] active:scale-95 transition-colors cursor-pointer"
                        >
                          <Minus className="w-4 h-4" strokeWidth={1.7} />
                        </button>
                        <span className="w-10 text-center type-mono-index text-[#28231F] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${item.productName}`}
                          onClick={() => onUpdateQty(item.productId, item.quantity + 1)}
                          className="w-8 h-8 inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] active:scale-95 transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" strokeWidth={1.7} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Consolidated B2B Export Actions */}
        {items.length > 0 && (
          <div className="px-6 py-4 bg-[#F4EFE5]/85 border-t border-[#B49A70]/30 space-y-2">
            {copyError && (
              <p
                role="alert"
                className="p-4 rounded-xl border border-[#651F2D]/40 bg-[#FAF7F1] type-meta text-[#651F2D]"
              >
                {copyError}
              </p>
            )}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('shortlist_drawer', uniqueBrands.join(', '))}
              className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-6 py-2 rounded-xl bg-[linear-gradient(180deg,#752536_0%,#651F2D_54%,#501723_100%)] hover:brightness-105 text-[#FAF7F1] type-btn whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,253,249,0.24),0_10px_22px_-12px_rgba(101,31,45,0.58)] active:scale-[0.985] transition-[filter,transform]"
            >
              <MessageCircle className="w-4 h-4 text-[#E4D5BA] shrink-0" strokeWidth={1.7} />
              <span>One-Click WhatsApp Quote</span>
            </a>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-state={copiedQuote ? 'success' : 'idle'}
                onClick={handleCopyFormalQuote}
                className="ri-btn-secondary w-full px-4 py-2"
              >
                {copiedQuote ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" strokeWidth={2} />
                    <span>Quote Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#7A633E] shrink-0" strokeWidth={1.6} />
                    <span>Copy Quote</span>
                  </>
                )}
              </button>

              <a
                href={emailUrl}
                className="ri-btn-secondary w-full px-4 py-2"
              >
                <Mail className="w-4 h-4 text-[#7A633E] shrink-0" strokeWidth={1.6} />
                <span>Email Quote</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('/contact/');
              }}
              className="ri-btn-primary w-full px-4 py-2"
            >
              <span>Submit via Formal Trade Desk</span>
              <ArrowRight className="w-4 h-4 text-[#CDB994] shrink-0" strokeWidth={1.6} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
