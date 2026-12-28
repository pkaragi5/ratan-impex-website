import { useEffect, useMemo } from 'react';
import {
  ArrowRight,
  ClipboardList,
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
  useEffect(() => {
    if (!isOpen) return;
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
      'Hello Ratan Impex Pvt. Ltd.,',
      'I would like to request wholesale pricing, MOQs, and stock availability for the following trade shortlist:',
      '',
      ...items.map((item, idx) => {
        const prod = PRODUCT_BY_ID.get(item.productId);
        const specBits = [prod?.netWeight, prod?.packsPerCarton].filter(Boolean).join(' · ');
        return `${idx + 1}. ${item.brandName} — ${item.productName}${specBits ? ` (${specBits})` : ''} — Qty: ${item.quantity}`;
      }),
      '',
      `Total Products: ${items.length} | Total Units/Cartons: ${totalUnits}`,
      'Please share trade terms and dispatch timelines from Hyderabad.',
    ];
    return lines.join('\n');
  }, [items, totalUnits]);

  const whatsappUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(consolidatedMessage)}`;

  const emailUrl = `${COMPANY_INFO.emailHref}?subject=${encodeURIComponent(
    `Wholesale Trade Shortlist (${items.length} ${items.length === 1 ? 'Product' : 'Products'}) — ${uniqueBrands.slice(0, 3).join(', ')}`,
  )}&body=${encodeURIComponent(consolidatedMessage)}`;

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Trade enquiry shortlist"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#1B090D]/65 backdrop-blur-[3px] flex justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#FFFDF9] border-l border-[#C49A52]/45 shadow-[-18px_0_48px_-14px_rgba(18,6,9,0.45)] flex flex-col"
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 bg-[#280B12] text-[#FFF9F0] border-b border-[#C49A52]/35 flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="type-kicker-sm text-[#DFC28D]">Consolidated B2B Enquiry</p>
            <h2 className="font-display text-2xl font-medium leading-tight text-[#FFF9F0]">
              Enquiry Shortlist
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortlist drawer"
            className="w-10 h-10 rounded-[4px] border border-[#DFC28D]/35 hover:border-[#DFC28D] text-[#FFF9F0] hover:bg-[#FFF9F0]/10 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.7} />
          </button>
        </div>

        {/* Summary Strip */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#F6EFE4] border-b border-[#C49A52]/30 flex items-center justify-between gap-3 type-meta text-[#5F5047]">
            <span className="tabular-nums">
              <strong className="text-[#231510] font-semibold">{items.length}</strong>{' '}
              {items.length === 1 ? 'Product' : 'Products'} ·{' '}
              <strong className="text-[#5A1522] font-semibold">{totalUnits}</strong>{' '}
              {totalUnits === 1 ? 'unit' : 'units'} across{' '}
              <strong className="text-[#231510] font-semibold">{uniqueBrands.length}</strong>{' '}
              {uniqueBrands.length === 1 ? 'brand' : 'brands'}
            </span>
            <button
              type="button"
              onClick={onClearAll}
              className="text-[#7B1E2E] hover:text-[#231510] font-medium underline underline-offset-4 cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4 space-y-4">
              <div className="w-12 h-12 rounded-[4px] bg-[#F6EFE4] border border-[#C49A52]/40 flex items-center justify-center text-[#5A1522]">
                <ClipboardList className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <div className="space-y-1.5 max-w-[30ch]">
                <h3 className="font-display text-2xl font-medium text-[#231510]">
                  Your shortlist is empty
                </h3>
                <p className="type-body-sm text-[#5F5047]">
                  Add products across any of our 12 international brand ranges to request wholesale
                  case pricing and dispatch schedules in one enquiry.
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
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#C49A52]/28">
              {items.map((item) => {
                const prod = PRODUCT_BY_ID.get(item.productId);
                return (
                  <li key={item.productId} className="py-4 first:pt-0 flex items-start gap-3.5">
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
                      className="w-16 h-16 rounded-[4px] bg-[#FFFFFF] border border-[#C49A52]/32 p-1.5 flex items-center justify-center shrink-0 cursor-pointer hover:border-[#5A1522]/60 transition-colors"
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
                        <span className="font-display text-sm font-semibold text-[#5A1522]">
                          {item.brandName.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </button>

                    {/* Item Details + Quantity Stepper */}
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="type-kicker-sm text-[#7B1E2E] truncate">
                            {item.brandName}
                          </p>
                          <p className="font-display text-[17px] font-semibold leading-snug text-[#231510] truncate">
                            {item.productName}
                          </p>
                          {(prod?.netWeight || prod?.packsPerCarton) && (
                            <p className="type-meta text-[#5F5047] tabular-nums truncate">
                              {[prod.netWeight, prod.packsPerCarton].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          aria-label={`Remove ${item.productName}`}
                          onClick={() => onRemoveItem(item.productId)}
                          className="p-1.5 text-[#5F5047] hover:text-[#7B1E2E] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.6} />
                        </button>
                      </div>

                      <div className="inline-flex items-center border border-[#C49A52]/45 rounded-[4px] bg-[#F6EFE4]">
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
                          className="w-8 h-8 inline-flex items-center justify-center text-[#231510] hover:bg-[#ECE0CE] transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3" strokeWidth={1.7} />
                        </button>
                        <span className="w-9 text-center font-mono text-xs font-medium text-[#231510] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${item.productName}`}
                          onClick={() => onUpdateQty(item.productId, item.quantity + 1)}
                          className="w-8 h-8 inline-flex items-center justify-center text-[#231510] hover:bg-[#ECE0CE] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" strokeWidth={1.7} />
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
          <div className="px-6 py-5 bg-[#F6EFE4] border-t border-[#C49A52]/38 space-y-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('shortlist_drawer', uniqueBrands.join(', '))}
              className="ri-btn-primary w-full"
            >
              <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span>Export Shortlist to WhatsApp</span>
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={emailUrl}
                className="ri-btn-secondary px-3 py-2 text-[11px]"
              >
                <Mail className="w-3.5 h-3.5 text-[#5A1522] shrink-0" strokeWidth={1.6} />
                <span>Email Enquiry</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('/contact/');
                }}
                className="ri-btn-secondary px-3 py-2 text-[11px]"
              >
                <span>Trade Form</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#5A1522] shrink-0" strokeWidth={1.6} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
